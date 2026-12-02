-- Accounts and profiles. Passwords live in Supabase Auth; this schema never sees them.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  player_id text not null unique,
  username text not null unique check (username ~ '^[a-z][a-z0-9_]{2,19}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 24),
  character jsonb not null default '{}'::jsonb check (jsonb_typeof(character) = 'object' and pg_column_size(character) < 1024),
  xp integer not null default 0 check (xp >= 0),
  created_at timestamptz not null default now()
);

-- A player's own saved progress. Nobody else can read it.
create table public.player_data (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 65536),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.player_data enable row level security;

revoke all on public.profiles, public.player_data from anon, authenticated;
-- Signed-in players can see each other's public profile and change only their name and character.
grant select on public.profiles to authenticated;
grant update (display_name, character) on public.profiles to authenticated;
grant select on public.player_data to authenticated;

create policy "players see profiles" on public.profiles for select to authenticated using (true);
create policy "players edit themselves" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "players read their own data" on public.player_data for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.reserved_name(name text) returns boolean
language sql immutable set search_path = '' as $$
  select name ~ '(alphamulti|alpha_multi)' or name in
    ('admin', 'administrator', 'support', 'help', 'moderator', 'mod', 'system', 'official', 'staff', 'root', 'alpha')
$$;

-- Asked before signing up, so it must work without an account.
create or replace function public.username_available(name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select lower(name) ~ '^[a-z][a-z0-9_]{2,19}$' and not public.reserved_name(lower(name))
     and not exists (select 1 from public.profiles where username = lower(name))
$$;

-- Every new login gets its profile in the same transaction; a bad or taken username cancels the sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  wanted text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  shown text := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  code text;
begin
  if wanted !~ '^[a-z][a-z0-9_]{2,19}$' or public.reserved_name(wanted) then
    raise exception 'username not allowed';
  end if;
  loop
    code := 'AM' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.profiles where player_id = code);
  end loop;
  insert into public.profiles (id, player_id, username, display_name, character)
  values (new.id, code, wanted, left(case when shown = '' then wanted else shown end, 24),
          case when jsonb_typeof(new.raw_user_meta_data -> 'character') = 'object'
               then new.raw_user_meta_data -> 'character' else '{}'::jsonb end);
  insert into public.player_data (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Saves progress for the signed-in player. XP is reported by the app (games run on the phone),
-- so it only ever rises, and by a limited step.
create or replace function public.save_progress(p_xp integer, p_data jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); result integer;
begin
  if me is null then raise exception 'not signed in'; end if;
  update public.profiles set xp = greatest(xp, least(p_xp, xp + 5000)) where id = me returning xp into result;
  update public.player_data set data = coalesce(p_data, '{}'::jsonb), updated_at = now() where user_id = me;
  return result;
end $$;

-- A player can delete their account and everything attached to it.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.handle_new_user(), public.reserved_name(text), public.username_available(text),
  public.save_progress(integer, jsonb), public.delete_my_account() from public, anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.save_progress(integer, jsonb), public.delete_my_account() to authenticated;

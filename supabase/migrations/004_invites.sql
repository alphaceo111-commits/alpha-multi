-- Game-room invitations: a player who has opened an online room can invite friends, who see the invite and join with the code.
create table public.invites (
  id bigint generated always as identity primary key,
  from_user uuid not null references public.profiles(id) on delete cascade,
  to_user uuid not null references public.profiles(id) on delete cascade,
  game text not null check (game in ('pool','ludo','chess','arena')),
  code text not null check (code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$'),
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);
create index invites_to_idx on public.invites (to_user, created_at desc);
alter table public.invites enable row level security;  -- no policies: only the functions below touch it

create function public.send_invite(target uuid, p_game text, p_code text) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  if not public.are_friends(m, target) or public.is_blocked(m, target) then raise exception 'you can only invite friends'; end if;
  if (select count(*) from public.invites where from_user = m and created_at > now() - interval '1 minute') >= 10 then raise exception 'too many invites, wait a minute'; end if;
  delete from public.invites where from_user = m and to_user = target;
  insert into public.invites (from_user, to_user, game, code) values (m, target, p_game, upper(p_code));
end $$;

create function public.my_invites() returns table (id bigint, from_user uuid, username text, display_name text, "character" jsonb, xp integer, game text, code text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.from_user, p.username, p.display_name, p.character, p.xp, i.game, i.code, i.created_at
  from public.invites i join public.profiles p on p.id = i.from_user
  where i.to_user = public.me() and i.created_at > now() - interval '30 minutes' and not public.is_blocked(i.to_user, i.from_user)
  order by i.created_at desc limit 20 $$;

create function public.dismiss_invite(p_id bigint) returns void language sql security definer set search_path = '' as $$
  delete from public.invites where id = p_id and to_user = public.me() $$;

revoke execute on function public.send_invite(uuid, text, text), public.my_invites(), public.dismiss_invite(bigint) from public, anon, authenticated;
grant execute on function public.send_invite(uuid, text, text), public.my_invites(), public.dismiss_invite(bigint) to authenticated;

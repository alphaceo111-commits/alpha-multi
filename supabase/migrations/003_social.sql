-- Friends, following, blocking, presence, private messages and alerts.
-- Nothing here can be changed by writing to a table directly: every action goes through a function that checks who is asking.

alter table public.profiles
  add column if not exists who_can_message text not null default 'everyone' check (who_can_message in ('everyone','friends','nobody')),
  add column if not exists show_activity boolean not null default true;
grant update (who_can_message, show_activity) on public.profiles to authenticated;

create table public.presence (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_seen timestamptz not null default now(),
  activity text check (char_length(activity) <= 40)
);
create table public.blocks (
  blocker uuid not null references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked), check (blocker <> blocked)
);
create table public.friendships (
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  requester uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (user_a, user_b), check (user_a < user_b), check (requester in (user_a, user_b))
);
create table public.follows (
  follower uuid not null references public.profiles(id) on delete cascade,
  followee uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followee), check (follower <> followee)
);
create index follows_followee on public.follows (followee);
create table public.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles(id) on delete cascade,
  recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz, check (sender <> recipient)
);
create index messages_pair on public.messages (recipient, sender, id);
create index messages_sent on public.messages (sender, recipient, id);
create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('friend_request','friend_accept','follow')),
  from_user uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index notifications_user on public.notifications (user_id, id desc);
create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null references public.profiles(id) on delete cascade,
  target uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  created_at timestamptz not null default now()
);

alter table public.presence enable row level security;
alter table public.blocks enable row level security;
alter table public.friendships enable row level security;
alter table public.follows enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
revoke all on public.presence, public.blocks, public.friendships, public.follows, public.messages, public.notifications, public.reports from anon, authenticated;
-- people may read only their own rows; they never write directly
grant select on public.blocks, public.friendships, public.follows, public.messages, public.notifications to authenticated;
create policy own_blocks on public.blocks for select to authenticated using (blocker = (select auth.uid()));
create policy own_friendships on public.friendships for select to authenticated using ((select auth.uid()) in (user_a, user_b));
create policy own_follows on public.follows for select to authenticated using ((select auth.uid()) in (follower, followee));
create policy own_messages on public.messages for select to authenticated using ((select auth.uid()) in (sender, recipient));
create policy own_notifications on public.notifications for select to authenticated using (user_id = (select auth.uid()));

-- ---- helpers (not callable from the app) ----
create function public.is_blocked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks where (blocker = a and blocked = b) or (blocker = b and blocked = a)) $$;
create function public.are_friends(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships where user_a = least(a, b) and user_b = greatest(a, b) and status = 'accepted') $$;
create function public.notify(p_to uuid, p_kind text, p_from uuid) returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, kind, from_user)
  select p_to, p_kind, p_from where not exists (select 1 from public.notifications where user_id = p_to and kind = p_kind and from_user = p_from and read_at is null) $$;
create function public.me() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare u uuid := (select auth.uid());
begin if u is null then raise exception 'not signed in'; end if; return u; end $$;

-- ---- presence ----
create function public.heartbeat(p_activity text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.presence (user_id, last_seen, activity) values (public.me(), now(), nullif(left(trim(coalesce(p_activity, '')), 40), ''))
  on conflict (user_id) do update set last_seen = now(), activity = excluded.activity;
end $$;

-- ---- friends ----
create function public.friend_request(target uuid) returns text language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me(); f public.friendships;
begin
  if target = m then raise exception 'you cannot add yourself'; end if;
  if not exists (select 1 from public.profiles where id = target) or public.is_blocked(m, target) then raise exception 'player not available'; end if;
  select * into f from public.friendships where user_a = least(m, target) and user_b = greatest(m, target);
  if found then
    if f.status = 'accepted' then raise exception 'already friends'; end if;
    if f.requester = m then raise exception 'request already sent'; end if;
    update public.friendships set status = 'accepted' where user_a = f.user_a and user_b = f.user_b;
    perform public.notify(target, 'friend_accept', m); return 'friends';
  end if;
  if (select count(*) from public.friendships where requester = m and created_at > now() - interval '1 hour') >= 30 then raise exception 'too many requests, try later'; end if;
  insert into public.friendships (user_a, user_b, requester) values (least(m, target), greatest(m, target), m);
  perform public.notify(target, 'friend_request', m); return 'pending';
end $$;
create function public.friend_respond(other uuid, accept boolean) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me(); n integer;
begin
  if accept then
    update public.friendships set status = 'accepted' where user_a = least(m, other) and user_b = greatest(m, other) and status = 'pending' and requester = other;
    get diagnostics n = row_count; if n = 0 then raise exception 'no such request'; end if;
    perform public.notify(other, 'friend_accept', m);
  else
    delete from public.friendships where user_a = least(m, other) and user_b = greatest(m, other) and status = 'pending' and requester = other;
    get diagnostics n = row_count; if n = 0 then raise exception 'no such request'; end if;
  end if;
end $$;
create function public.friend_remove(other uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin delete from public.friendships where user_a = least(m, other) and user_b = greatest(m, other); end $$;

-- ---- following (one way) ----
create function public.follow(target uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me(); n integer;
begin
  if target = m then raise exception 'you cannot follow yourself'; end if;
  if not exists (select 1 from public.profiles where id = target) or public.is_blocked(m, target) then raise exception 'player not available'; end if;
  insert into public.follows (follower, followee) values (m, target) on conflict do nothing;
  get diagnostics n = row_count; if n > 0 then perform public.notify(target, 'follow', m); end if;
end $$;
create function public.unfollow(target uuid) returns void language plpgsql security definer set search_path = '' as $$
begin delete from public.follows where follower = public.me() and followee = target; end $$;

-- ---- blocking and reporting ----
create function public.block_user(target uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  if target = m then raise exception 'you cannot block yourself'; end if;
  insert into public.blocks (blocker, blocked) values (m, target) on conflict do nothing;
  delete from public.friendships where user_a = least(m, target) and user_b = greatest(m, target);
  delete from public.follows where (follower = m and followee = target) or (follower = target and followee = m);
end $$;
create function public.unblock_user(target uuid) returns void language plpgsql security definer set search_path = '' as $$
begin delete from public.blocks where blocker = public.me() and blocked = target; end $$;
create function public.report_user(target uuid, reason text) returns void language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me();
begin
  if char_length(trim(coalesce(reason, ''))) < 3 then raise exception 'say what happened'; end if;
  if (select count(*) from public.reports where reporter = m and created_at > now() - interval '1 day') >= 10 then raise exception 'too many reports today'; end if;
  insert into public.reports (reporter, target, reason) values (m, target, left(trim(reason), 500));
end $$;

-- ---- messages ----
create function public.send_message(target uuid, body text) returns bigint language plpgsql security definer set search_path = '' as $$
declare m uuid := public.me(); text_ text := trim(coalesce(body, '')); rule text; id_ bigint;
begin
  if target = m then raise exception 'you cannot message yourself'; end if;
  if char_length(text_) not between 1 and 1000 then raise exception 'message must be 1 to 1000 characters'; end if;
  select who_can_message into rule from public.profiles where id = target;
  if rule is null or public.is_blocked(m, target) then raise exception 'player not available'; end if;
  if rule = 'nobody' or (rule = 'friends' and not public.are_friends(m, target)) then raise exception 'this player is not accepting messages from you'; end if;
  if (select count(*) from public.messages where sender = m and created_at > now() - interval '1 minute') >= 20 then raise exception 'slow down, too many messages'; end if;
  insert into public.messages (sender, recipient, body) values (m, target, text_) returning id into id_;
  return id_;
end $$;
create function public.chat_messages(other uuid, after_id bigint default 0) returns table (id bigint, sender uuid, recipient uuid, body text, created_at timestamptz, read_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select x.id, x.sender, x.recipient, x.body, x.created_at, x.read_at from public.messages x
  where x.id > after_id and ((x.sender = public.me() and x.recipient = other) or (x.sender = other and x.recipient = public.me()))
  order by x.id limit 100 $$;
create function public.mark_read(other uuid) returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin update public.messages set read_at = now() where recipient = public.me() and sender = other and read_at is null; get diagnostics n = row_count; return n; end $$;
create function public.conversations() returns table (other uuid, last_body text, last_at timestamptz, last_mine boolean, unread integer)
language sql stable security definer set search_path = '' as $$
  with mine as (select x.*, case when x.sender = public.me() then x.recipient else x.sender end as o from public.messages x where public.me() in (x.sender, x.recipient)),
  last as (select distinct on (o) o, body, created_at, sender from mine order by o, id desc)
  select l.o, l.body, l.created_at, l.sender = public.me(), (select count(*)::integer from mine k where k.o = l.o and k.recipient = public.me() and k.read_at is null)
  from last l where not public.is_blocked(public.me(), l.o) order by l.created_at desc limit 50 $$;

-- ---- finding and showing players ----
create function public.search_players(q text) returns table (id uuid, player_id text, username text, display_name text, "character" jsonb, xp integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.player_id, p.username, p.display_name, p.character, p.xp
  from public.profiles p, lateral (select replace(replace(replace(lower(trim(q)), '\', '\\'), '%', '\%'), '_', '\_') as e) s
  where char_length(trim(q)) >= 2 and p.id <> public.me() and not public.is_blocked(public.me(), p.id)
    and (p.username like s.e || '%' or lower(p.display_name) like '%' || s.e || '%' or p.player_id = upper(trim(q)))
  order by (p.username = lower(trim(q))) desc, p.username limit 20 $$;
create function public.profile_card(target uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m uuid := public.me(); p public.profiles; f public.friendships; pr public.presence; rel text := 'none'; online boolean;
begin
  select * into p from public.profiles where id = target;
  if not found or (target <> m and exists (select 1 from public.blocks where blocker = target and blocked = m)) then raise exception 'player not found'; end if;
  select * into f from public.friendships where user_a = least(m, target) and user_b = greatest(m, target);
  if found then rel := case when f.status = 'accepted' then 'friends' when f.requester = m then 'request_sent' else 'request_received' end; end if;
  select * into pr from public.presence where user_id = target; online := coalesce(pr.last_seen > now() - interval '90 seconds', false);
  return jsonb_build_object('id', p.id, 'player_id', p.player_id, 'username', p.username, 'display_name', p.display_name, 'character', p.character, 'xp', p.xp,
    'followers', (select count(*) from public.follows where followee = target), 'following', (select count(*) from public.follows where follower = target),
    'friends', (select count(*) from public.friendships where status = 'accepted' and target in (user_a, user_b)),
    'online', online, 'activity', case when online and p.show_activity then pr.activity end,
    'relation', rel, 'i_follow', exists (select 1 from public.follows where follower = m and followee = target), 'follows_me', exists (select 1 from public.follows where follower = target and followee = m),
    'blocked_by_me', exists (select 1 from public.blocks where blocker = m and blocked = target), 'me', target = m);
end $$;
create function public.people(kind text) returns table (id uuid, player_id text, username text, display_name text, "character" jsonb, xp integer, online boolean, activity text, since timestamptz)
language sql stable security definer set search_path = '' as $$
  with ids as (
    select case when f.user_a = public.me() then f.user_b else f.user_a end as pid, f.created_at as since from public.friendships f where kind = 'friends' and f.status = 'accepted' and public.me() in (f.user_a, f.user_b)
    union all select case when f.user_a = public.me() then f.user_b else f.user_a end, f.created_at from public.friendships f where kind = 'incoming' and f.status = 'pending' and f.requester <> public.me() and public.me() in (f.user_a, f.user_b)
    union all select case when f.user_a = public.me() then f.user_b else f.user_a end, f.created_at from public.friendships f where kind = 'outgoing' and f.status = 'pending' and f.requester = public.me()
    union all select x.followee, x.created_at from public.follows x where kind = 'following' and x.follower = public.me()
    union all select x.follower, x.created_at from public.follows x where kind = 'followers' and x.followee = public.me()
    union all select x.blocked, x.created_at from public.blocks x where kind = 'blocked' and x.blocker = public.me())
  select p.id, p.player_id, p.username, p.display_name, p.character, p.xp, coalesce(r.last_seen > now() - interval '90 seconds', false),
    case when r.last_seen > now() - interval '90 seconds' and p.show_activity then r.activity end, i.since
  from ids i join public.profiles p on p.id = i.pid left join public.presence r on r.user_id = p.id
  where kind = 'blocked' or not public.is_blocked(public.me(), p.id) order by 7 desc, p.username limit 200 $$;
create function public.alerts() returns table (id bigint, kind text, from_user uuid, username text, display_name text, "character" jsonb, created_at timestamptz, read_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select n.id, n.kind, n.from_user, p.username, p.display_name, p.character, n.created_at, n.read_at from public.notifications n join public.profiles p on p.id = n.from_user
  where n.user_id = public.me() and not public.is_blocked(public.me(), n.from_user) order by n.id desc limit 50 $$;
create function public.alerts_read() returns void language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now() where user_id = public.me() and read_at is null $$;
create function public.unread_counts() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'alerts', (select count(*) from public.notifications n where n.user_id = public.me() and n.read_at is null and not public.is_blocked(public.me(), n.from_user)),
    'messages', (select count(*) from public.messages x where x.recipient = public.me() and x.read_at is null and not public.is_blocked(public.me(), x.sender)),
    'requests', (select count(*) from public.friendships f where f.status = 'pending' and f.requester <> public.me() and public.me() in (f.user_a, f.user_b))) $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.save_progress(integer, jsonb), public.delete_my_account(),
  public.heartbeat(text), public.friend_request(uuid), public.friend_respond(uuid, boolean), public.friend_remove(uuid), public.follow(uuid), public.unfollow(uuid),
  public.block_user(uuid), public.unblock_user(uuid), public.report_user(uuid, text), public.send_message(uuid, text), public.chat_messages(uuid, bigint), public.mark_read(uuid),
  public.conversations(), public.search_players(text), public.profile_card(uuid), public.people(text), public.alerts(), public.alerts_read(), public.unread_counts() to authenticated;

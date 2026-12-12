-- Marketplace, inventory, equipping, VIP perks, daily rewards, missions, achievements, leaderboards, sponsored events, admin tools.
-- Money rules from 005-007 are untouched: only the server changes balances, VIP is time based, every ledger line is unique(source, ref_id).
create or replace function public.tier_rank(t text) returns int language sql immutable set search_path='' as $$ select case t when 'gold' then 3 when 'silver' then 2 when 'bronze' then 1 else 0 end $$;
create or replace function public.active_tier(p_user uuid) returns text language sql stable security definer set search_path=public as $$
 select tier from public.subscriptions where user_id=p_user and starts_at<=now() and ends_at>now() order by public.tier_rank(tier) desc limit 1 $$;

create table if not exists public.items(id text primary key, kind text not null check(kind in('part','frame','theme','emote')), slot text, value int,
 name text not null, descr text not null default '', price_coins int check(price_coins is null or price_coins>0), vip_tier text check(vip_tier in('bronze','silver','gold')),
 included boolean not null default false, rarity text not null default 'common' check(rarity in('common','rare','epic','legendary')), active boolean not null default true,
 sort int not null default 100, data jsonb not null default '{}',
 check(kind<>'part' or (slot is not null and value is not null)), check(not included or vip_tier is not null));
create table if not exists public.inventory(user_id uuid not null references auth.users(id) on delete cascade, item_id text not null references public.items(id), acquired_at timestamptz not null default now(), source text not null default 'purchase', primary key(user_id,item_id));
create table if not exists public.equipped(user_id uuid not null references auth.users(id) on delete cascade, slot text not null check(slot in('frame','theme','emote')), item_id text not null references public.items(id), primary key(user_id,slot));
create table if not exists public.daily_claims(user_id uuid not null references auth.users(id) on delete cascade, day date not null, streak int not null, coins int not null, primary key(user_id,day));
create table if not exists public.player_stats(user_id uuid primary key references auth.users(id) on delete cascade, matches int not null default 0, wins int not null default 0, last_track timestamptz);
create table if not exists public.match_log(id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, ref text not null, game text not null, won boolean not null, created_at timestamptz not null default now(), unique(user_id,ref));
create index if not exists match_log_week on public.match_log(created_at desc) where won;
create table if not exists public.daily_progress(user_id uuid not null references auth.users(id) on delete cascade, day date not null, matches int not null default 0, wins int not null default 0, games text[] not null default '{}', primary key(user_id,day));
create table if not exists public.mission_defs(id text primary key, title text not null, metric text not null check(metric in('matches','wins','games')), target int not null check(target>0), coins int not null check(coins>=0), sort int not null default 100, active boolean not null default true);
create table if not exists public.mission_claims(user_id uuid not null references auth.users(id) on delete cascade, day date not null, mission_id text not null references public.mission_defs(id), primary key(user_id,day,mission_id));
create table if not exists public.achievement_defs(id text primary key, title text not null, descr text not null, metric text not null check(metric in('matches','wins','level','streak','items')), target int not null check(target>0), coins int not null default 0 check(coins>=0), item_id text references public.items(id), sort int not null default 100, active boolean not null default true);
create table if not exists public.user_achievements(user_id uuid not null references auth.users(id) on delete cascade, ach_id text not null references public.achievement_defs(id), claimed_at timestamptz not null default now(), primary key(user_id,ach_id));
create table if not exists public.vip_perks(tier text primary key check(tier in('bronze','silver','gold')), monthly_coins int not null default 1 check(monthly_coins>0), monthly_item text references public.items(id));
create table if not exists public.sponsors(id uuid primary key default gen_random_uuid(), name text not null, url text, note text, active boolean not null default true, created_at timestamptz not null default now());
create table if not exists public.events(id uuid primary key default gen_random_uuid(), title text not null, descr text not null default '', kind text not null default 'tournament' check(kind in('tournament','sponsored')), sponsor_id uuid references public.sponsors(id), game text,
 starts_at timestamptz not null, ends_at timestamptz not null, prize_coins bigint not null default 0 check(prize_coins>=0), prize_item text references public.items(id), max_players int not null default 100 check(max_players between 2 and 5000),
 status text not null default 'draft' check(status in('draft','live','finished','cancelled')), created_by uuid, created_at timestamptz not null default now(), check(ends_at>starts_at));
create table if not exists public.event_entries(event_id uuid not null references public.events(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, score int not null default 0, joined_at timestamptz not null default now(), rank int, paid_coins bigint not null default 0, primary key(event_id,user_id));
do $$ declare t text; begin foreach t in array array['items','inventory','equipped','daily_claims','player_stats','match_log','daily_progress','mission_defs','mission_claims','achievement_defs','user_achievements','vip_perks','sponsors','events','event_entries'] loop execute format('alter table public.%I enable row level security',t); end loop; end $$;
drop policy if exists inv_own on public.inventory; create policy inv_own on public.inventory for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists eq_own on public.equipped; create policy eq_own on public.equipped for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists items_read on public.items; create policy items_read on public.items for select to authenticated using(active);

-- is this item usable right now? owned or included with the VIP tier, and the tier is still running
create or replace function public.item_usable(p_user uuid,p_item text) returns boolean language plpgsql stable security definer set search_path=public as $$
declare i public.items;
begin select * into i from public.items where id=p_item; if not found then return false; end if;
 if i.vip_tier is not null and public.tier_rank(public.active_tier(p_user))<public.tier_rank(i.vip_tier) then return false; end if;
 if i.included then return true; end if;
 return exists(select 1 from public.inventory where user_id=p_user and item_id=p_item); end $$;
create or replace function public.part_usable(p_user uuid,p_slot text,p_val int) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.items i where i.kind='part' and i.slot=p_slot and i.value=p_val and public.item_usable(p_user,i.id)) $$;

-- the server rule from 002: a part is wearable by level OR because the player owns it (or has VIP that includes it)
create or replace function public.character_rules() returns trigger language plpgsql security definer set search_path='' as $$
declare k text; v jsonb; n integer; need integer; lvl integer := 1 + new.xp / 100;
  sizes jsonb := '{"skin":5,"hair":8,"hairc":8,"face":5,"top":6,"topc":8,"legs":5,"legsc":8,"shoes":4,"shoec":8,"gear":7,"gearc":8}';
  levels jsonb := '{"hair":[1,1,1,1,2,3,4,1],"face":[1,1,1,2,1],"top":[1,1,2,3,5,8],"legs":[1,1,2,3,5],"shoes":[1,2,3,6],"gear":[1,1,2,4,6,10,7]}';
begin
  for k, v in select * from jsonb_each(new.character) loop
    if not sizes ? k then raise exception 'unknown character part: %', k; end if;
    if jsonb_typeof(v) <> 'number' or (v #>> '{}') !~ '^[0-9]{1,3}$' then raise exception 'bad value for %', k; end if;
    n := (v #>> '{}')::integer;
    if n >= (sizes ->> k)::integer then raise exception 'no such item: % %', k, n; end if;
    if levels ? k then need := (levels -> k ->> n)::integer;
      if need > lvl and not public.part_usable(new.id,k,n) then raise exception 'locked: % % needs level % or the item', k, n, need; end if; end if;
  end loop; return new; end $$;
revoke execute on function public.character_rules() from public,anon,authenticated;

-- when VIP ends (or an item is removed) the character must not keep wearing what the player may no longer use
create or replace function public.fix_character() returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); p public.profiles; c jsonb; k text; n int; need int; lvl int; changed boolean:=false;
 levels jsonb := '{"hair":[1,1,1,1,2,3,4,1],"face":[1,1,1,2,1],"top":[1,1,2,3,5,8],"legs":[1,1,2,3,5],"shoes":[1,2,3,6],"gear":[1,1,2,4,6,10,7]}';
begin select * into p from public.profiles where id=uid; if not found then return null; end if; c:=p.character; lvl:=1+p.xp/100;
 for k in select jsonb_object_keys(levels) loop n:=coalesce((c->>k)::int,0); need:=(levels->k->>n)::int;
  if need>lvl and not public.part_usable(uid,k,n) then c:=jsonb_set(c,array[k],'0'::jsonb); changed:=true; end if; end loop;
 if changed then update public.profiles set character=c where id=uid; end if; return c; end $$;

create or replace function public.my_cosmetics() returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('tier',public.active_tier(auth.uid()),
  'frame',(select e.item_id from public.equipped e where e.user_id=auth.uid() and e.slot='frame' and public.item_usable(auth.uid(),e.item_id)),
  'theme',(select jsonb_build_object('id',i.id,'data',i.data) from public.equipped e join public.items i on i.id=e.item_id where e.user_id=auth.uid() and e.slot='theme' and public.item_usable(auth.uid(),e.item_id)),
  'emote',(select jsonb_build_object('id',i.id,'data',i.data) from public.equipped e join public.items i on i.id=e.item_id where e.user_id=auth.uid() and e.slot='emote' and public.item_usable(auth.uid(),e.item_id))) $$;

create or replace function public.catalog() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); ch jsonb;
begin select character into ch from public.profiles where id=uid;
 return coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'kind',i.kind,'slot',i.slot,'value',i.value,'name',i.name,'descr',i.descr,'price',i.price_coins,'vip_tier',i.vip_tier,'included',i.included,'rarity',i.rarity,'data',i.data,
   'owned',exists(select 1 from public.inventory v where v.user_id=uid and v.item_id=i.id),'usable',public.item_usable(uid,i.id),
   'equipped',case when i.kind='part' then coalesce((ch->>i.slot)::int=i.value,false) else exists(select 1 from public.equipped e where e.user_id=uid and e.slot=i.kind and e.item_id=i.id) end) order by i.sort,i.id)
  from public.items i where i.active or exists(select 1 from public.inventory v where v.user_id=uid and v.item_id=i.id)),'[]'::jsonb); end $$;

create or replace function public.buy_item(p_item text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); i public.items;
begin if uid is null then raise exception 'sign in required'; end if;
 select * into i from public.items where id=p_item and active; if not found or i.price_coins is null then raise exception 'not for sale'; end if;
 if i.vip_tier is not null and public.tier_rank(public.active_tier(uid))<public.tier_rank(i.vip_tier) then raise exception 'needs VIP %',i.vip_tier; end if;
 if exists(select 1 from public.inventory where user_id=uid and item_id=p_item) then raise exception 'already owned'; end if;
 perform public.spend_coins(i.price_coins,'item',uid::text||':'||p_item);
 insert into public.inventory(user_id,item_id,source) values(uid,p_item,'purchase');
 return public.my_wallet(); end $$;

create or replace function public.equip_item(p_slot text,p_item text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); i public.items;
begin if uid is null then raise exception 'sign in required'; end if; if p_slot not in('frame','theme','emote') then raise exception 'bad slot'; end if;
 if p_item is null then delete from public.equipped where user_id=uid and slot=p_slot; return public.my_cosmetics(); end if;
 select * into i from public.items where id=p_item; if not found or i.kind<>p_slot then raise exception 'wrong item'; end if;
 if not public.item_usable(uid,p_item) then raise exception 'you do not have this item'; end if;
 insert into public.equipped(user_id,slot,item_id) values(uid,p_slot,p_item) on conflict(user_id,slot) do update set item_id=excluded.item_id;
 return public.my_cosmetics(); end $$;

create or replace function public.public_cosmetics(p_ids uuid[]) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',u,'tier',public.active_tier(u),'frame',(select e.item_id from public.equipped e where e.user_id=u and e.slot='frame' and public.item_usable(u,e.item_id)))),'[]'::jsonb)
 from unnest((select coalesce(p_ids[1:40],'{}')) ) as u $$;

-- daily reward with a streak. The day is the UTC day, decided by the server clock.
create or replace function public.daily_status() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'utc')::date; t public.daily_claims; y public.daily_claims; s int;
begin select * into t from public.daily_claims where user_id=uid and day=d; select * into y from public.daily_claims where user_id=uid and day=d-1;
 s:=case when t.user_id is not null then t.streak when y.user_id is not null then y.streak else 0 end;
 return jsonb_build_object('can_claim',t.user_id is null,'streak',s,'next_coins',20+10*least(greatest(s,0),6),'today',d,'claimed_coins',t.coins); end $$;
create or replace function public.claim_daily() returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'utc')::date; y public.daily_claims; s int; c int;
begin if uid is null then raise exception 'sign in required'; end if;
 if exists(select 1 from public.daily_claims where user_id=uid and day=d) then return jsonb_build_object('granted',false,'reason','already claimed today'); end if;
 select * into y from public.daily_claims where user_id=uid and day=d-1; s:=coalesce(y.streak,0)+1; c:=20+10*least(s-1,6);
 insert into public.daily_claims(user_id,day,streak,coins) values(uid,d,s,c);
 perform public.wallet_apply(uid,'earn','earned',c,'daily',uid::text||':'||d::text);
 return jsonb_build_object('granted',true,'coins',c,'streak',s); end $$;

-- match tracking: drives missions, achievements, weekly ranks and event scores. Rate limited and capped per day.
create or replace function public.track_match(p_game text,p_won boolean,p_ref text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'utc')::date; st public.player_stats; dp public.daily_progress; n int; ev record; got bigint:=0; r jsonb;
begin if uid is null then raise exception 'sign in required'; end if;
 if p_game !~ '^[a-z0-9_-]{2,20}$' or length(coalesce(p_ref,''))<6 then raise exception 'bad match'; end if;
 insert into public.player_stats(user_id) values(uid) on conflict do nothing;
 select * into st from public.player_stats where user_id=uid for update;
 if st.last_track is not null and st.last_track>now()-interval '15 seconds' then return jsonb_build_object('tracked',false,'reason','too fast'); end if;
 select count(*) into n from public.match_log where user_id=uid and created_at>=date_trunc('day',now()); if n>=80 then return jsonb_build_object('tracked',false,'reason','daily limit'); end if;
 insert into public.match_log(user_id,ref,game,won) values(uid,p_ref,p_game,coalesce(p_won,false)) on conflict do nothing; get diagnostics n=row_count;
 if n=0 then return jsonb_build_object('tracked',false,'reason','duplicate'); end if;
 update public.player_stats set matches=matches+1,wins=wins+case when p_won then 1 else 0 end,last_track=now() where user_id=uid;
 insert into public.daily_progress(user_id,day,matches,wins,games) values(uid,d,1,case when p_won then 1 else 0 end,array[p_game])
  on conflict(user_id,day) do update set matches=daily_progress.matches+1,wins=daily_progress.wins+case when p_won then 1 else 0 end,games=case when p_game=any(daily_progress.games) then daily_progress.games else daily_progress.games||p_game end;
 for ev in select e.id from public.events e join public.event_entries x on x.event_id=e.id and x.user_id=uid where e.status='live' and now() between e.starts_at and e.ends_at and (e.game is null or e.game=p_game) loop
  update public.event_entries set score=score+case when p_won then 3 else 1 end where event_id=ev.id and user_id=uid; end loop;
 r:=public.claim_reward('match_complete',p_ref); if coalesce((r->>'granted')::boolean,false) then got:=got+(r->>'coins')::int; end if;
 if p_won then r:=public.claim_reward('match_win',p_ref); if coalesce((r->>'granted')::boolean,false) then got:=got+(r->>'coins')::int; end if; end if;
 return jsonb_build_object('tracked',true,'coins',got); end $$;

create or replace function public.missions() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'utc')::date; dp public.daily_progress;
begin select * into dp from public.daily_progress where user_id=uid and day=d;
 return coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'target',m.target,'coins',m.coins,
  'progress',least(m.target,case m.metric when 'matches' then coalesce(dp.matches,0) when 'wins' then coalesce(dp.wins,0) else coalesce(cardinality(dp.games),0) end),
  'claimed',exists(select 1 from public.mission_claims c where c.user_id=uid and c.day=d and c.mission_id=m.id)) order by m.sort,m.id) from public.mission_defs m where m.active),'[]'::jsonb); end $$;
create or replace function public.claim_mission(p_id text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'utc')::date; m public.mission_defs; dp public.daily_progress; prog int; n int;
begin if uid is null then raise exception 'sign in required'; end if; select * into m from public.mission_defs where id=p_id and active; if not found then raise exception 'unknown mission'; end if;
 select * into dp from public.daily_progress where user_id=uid and day=d;
 prog:=case m.metric when 'matches' then coalesce(dp.matches,0) when 'wins' then coalesce(dp.wins,0) else coalesce(cardinality(dp.games),0) end;
 if prog<m.target then return jsonb_build_object('granted',false,'reason','not finished yet'); end if;
 insert into public.mission_claims(user_id,day,mission_id) values(uid,d,p_id) on conflict do nothing; get diagnostics n=row_count;
 if n=0 then return jsonb_build_object('granted',false,'reason','already claimed'); end if;
 perform public.wallet_apply(uid,'earn','earned',m.coins,'mission',uid::text||':'||p_id||':'||d::text);
 return jsonb_build_object('granted',true,'coins',m.coins); end $$;

create or replace function public.metric_value(p_user uuid,p_metric text) returns int language sql stable security definer set search_path=public as $$
 select case p_metric when 'matches' then coalesce((select matches from public.player_stats where user_id=p_user),0)
  when 'wins' then coalesce((select wins from public.player_stats where user_id=p_user),0)
  when 'level' then coalesce((select 1+xp/100 from public.profiles where id=p_user),1)
  when 'streak' then coalesce((select max(streak) from public.daily_claims where user_id=p_user),0)
  else (select count(*)::int from public.inventory where user_id=p_user) end $$;
create or replace function public.achievements() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'title',a.title,'descr',a.descr,'target',a.target,'coins',a.coins,'item',(select name from public.items where id=a.item_id),
  'progress',least(a.target,public.metric_value(auth.uid(),a.metric)),'claimed',exists(select 1 from public.user_achievements u where u.user_id=auth.uid() and u.ach_id=a.id)) order by a.sort,a.id),'[]'::jsonb) from public.achievement_defs a where a.active $$;
create or replace function public.claim_achievement(p_id text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); a public.achievement_defs; n int;
begin if uid is null then raise exception 'sign in required'; end if; select * into a from public.achievement_defs where id=p_id and active; if not found then raise exception 'unknown achievement'; end if;
 if public.metric_value(uid,a.metric)<a.target then return jsonb_build_object('granted',false,'reason','not reached yet'); end if;
 insert into public.user_achievements(user_id,ach_id) values(uid,p_id) on conflict do nothing; get diagnostics n=row_count;
 if n=0 then return jsonb_build_object('granted',false,'reason','already claimed'); end if;
 if a.coins>0 then perform public.wallet_apply(uid,'earn','earned',a.coins,'achievement',uid::text||':'||p_id); end if;
 if a.item_id is not null then insert into public.inventory(user_id,item_id,source) values(uid,a.item_id,'achievement') on conflict do nothing; end if;
 return jsonb_build_object('granted',true,'coins',a.coins); end $$;

create or replace function public.leaderboard(p_kind text,p_limit int default 30) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare rows jsonb; me jsonb; uid uuid:=auth.uid();
begin
 if p_kind='weekly' then
  with w as (select user_id,count(*)::int v from public.match_log where won and created_at>now()-interval '7 days' group by user_id),
   r as (select w.user_id,w.v,row_number() over(order by w.v desc,w.user_id) rk from w)
  select coalesce(jsonb_agg(jsonb_build_object('rank',r.rk,'id',p.id,'player_id',p.player_id,'username',p.username,'display_name',p.display_name,'character',p.character,'value',r.v) order by r.rk) filter(where r.rk<=least(p_limit,50)),'[]'::jsonb),
   (select jsonb_build_object('rank',r2.rk,'value',r2.v) from r r2 where r2.user_id=uid) into rows,me from r join public.profiles p on p.id=r.user_id;
 else
  with r as (select p.id,p.xp v,row_number() over(order by p.xp desc,p.created_at) rk from public.profiles p)
  select coalesce(jsonb_agg(jsonb_build_object('rank',r.rk,'id',p.id,'player_id',p.player_id,'username',p.username,'display_name',p.display_name,'character',p.character,'value',r.v) order by r.rk) filter(where r.rk<=least(p_limit,50)),'[]'::jsonb),
   (select jsonb_build_object('rank',r2.rk,'value',r2.v) from r r2 where r2.id=uid) into rows,me from r join public.profiles p on p.id=r.id;
 end if;
 return jsonb_build_object('rows',rows,'me',me); end $$;

create or replace function public.vip_monthly_status() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); s public.subscriptions; pk public.vip_perks; got boolean;
begin select * into s from public.subscriptions where user_id=uid and starts_at<=now() and ends_at>now() order by public.tier_rank(tier) desc,ends_at desc limit 1;
 if not found then return jsonb_build_object('active',false); end if; select * into pk from public.vip_perks where tier=s.tier;
 got:=exists(select 1 from public.coin_transactions where source='vip_monthly' and ref_id=uid::text||':'||s.id::text);
 return jsonb_build_object('active',true,'tier',s.tier,'claimed',got,'coins',pk.monthly_coins,'item',(select name from public.items where id=pk.monthly_item)); end $$;
create or replace function public.claim_vip_monthly() returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); s public.subscriptions; pk public.vip_perks;
begin select * into s from public.subscriptions where user_id=uid and starts_at<=now() and ends_at>now() order by public.tier_rank(tier) desc,ends_at desc limit 1;
 if not found then raise exception 'no active VIP'; end if; select * into pk from public.vip_perks where tier=s.tier;
 if exists(select 1 from public.coin_transactions where source='vip_monthly' and ref_id=uid::text||':'||s.id::text) then return jsonb_build_object('granted',false,'reason','already claimed this month'); end if;
 perform public.wallet_apply(uid,'earn','earned',pk.monthly_coins,'vip_monthly',uid::text||':'||s.id::text);
 if pk.monthly_item is not null then insert into public.inventory(user_id,item_id,source) values(uid,pk.monthly_item,'vip') on conflict do nothing; end if;
 return jsonb_build_object('granted',true,'coins',pk.monthly_coins); end $$;

-- events and sponsors
create or replace function public.events_list() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid();
begin return coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'title',e.title,'descr',e.descr,'kind',e.kind,'game',e.game,'starts_at',e.starts_at,'ends_at',e.ends_at,'prize_coins',e.prize_coins,'prize_item',(select name from public.items where id=e.prize_item),
  'status',e.status,'max_players',e.max_players,'sponsor',(select jsonb_build_object('name',s.name,'url',s.url) from public.sponsors s where s.id=e.sponsor_id and s.active),
  'players',(select count(*) from public.event_entries x where x.event_id=e.id),'joined',exists(select 1 from public.event_entries x where x.event_id=e.id and x.user_id=uid),'my_score',(select score from public.event_entries x where x.event_id=e.id and x.user_id=uid),'my_rank',(select rank from public.event_entries x where x.event_id=e.id and x.user_id=uid))
  order by case e.status when 'live' then 0 else 1 end,e.starts_at desc) from public.events e where e.status='live' or (e.status='finished' and e.ends_at>now()-interval '14 days')),'[]'::jsonb); end $$;
create or replace function public.event_board(p_id uuid) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(jsonb_build_object('rank',q.rk,'username',q.username,'display_name',q.display_name,'character',q.character,'score',q.score) order by q.rk),'[]'::jsonb)
 from (select row_number() over(order by x.score desc,x.joined_at) rk,p.username,p.display_name,p.character,x.score from public.event_entries x join public.profiles p on p.id=x.user_id join public.events e on e.id=x.event_id where x.event_id=p_id and e.status in('live','finished') order by x.score desc,x.joined_at limit 20) q $$;
create or replace function public.join_event(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); e public.events; n int;
begin if uid is null then raise exception 'sign in required'; end if; select * into e from public.events where id=p_id for update;
 if not found or e.status<>'live' or now()>=e.ends_at then raise exception 'this event is not open'; end if;
 if exists(select 1 from public.event_entries where event_id=p_id and user_id=uid) then return jsonb_build_object('joined',true); end if;
 select count(*) into n from public.event_entries where event_id=p_id; if n>=e.max_players then raise exception 'this event is full'; end if;
 insert into public.event_entries(event_id,user_id) values(p_id,uid); return jsonb_build_object('joined',true); end $$;

-- admin
create or replace function public.admin_need(p_roles text[]) returns void language plpgsql stable security definer set search_path=public as $$
begin if coalesce(public.admin_role(),'')<>all(p_roles) then raise exception 'not allowed'; end if; end $$;
create or replace function public.admin_items() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','finance','support']);
 return coalesce((select jsonb_agg(to_jsonb(i)||jsonb_build_object('owners',(select count(*) from public.inventory v where v.item_id=i.id),'sold',(select count(*) from public.inventory v where v.item_id=i.id and v.source='purchase')) order by i.kind,i.sort,i.id) from public.items i),'[]'::jsonb); end $$;
create or replace function public.admin_save_item(p jsonb) returns text language plpgsql security definer set search_path=public as $$
declare sizes jsonb:='{"hair":8,"face":5,"top":6,"legs":5,"shoes":4,"gear":7}'; k text:=p->>'kind'; sl text:=p->>'slot'; v int:=nullif(p->>'value','')::int;
begin perform public.admin_need(array['owner']);
 if (p->>'id') !~ '^[a-z0-9_]{3,40}$' then raise exception 'bad id'; end if; if k not in('part','frame','theme','emote') then raise exception 'bad kind'; end if;
 if k='part' and (not sizes ? sl or v is null or v<0 or v>=(sizes->>sl)::int) then raise exception 'unknown character part'; end if;
 insert into public.items(id,kind,slot,value,name,descr,price_coins,vip_tier,included,rarity,active,sort,data)
  values(p->>'id',k,case when k='part' then sl end,case when k='part' then v end,p->>'name',coalesce(p->>'descr',''),nullif(p->>'price_coins','')::int,nullif(p->>'vip_tier',''),coalesce((p->>'included')::boolean,false),coalesce(p->>'rarity','common'),coalesce((p->>'active')::boolean,true),coalesce((p->>'sort')::int,100),coalesce(p->'data','{}'))
  on conflict(id) do update set name=excluded.name,descr=excluded.descr,price_coins=excluded.price_coins,vip_tier=excluded.vip_tier,included=excluded.included,rarity=excluded.rarity,active=excluded.active,sort=excluded.sort,data=excluded.data;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'item_save',p); return 'saved'; end $$;
create or replace function public.admin_rules() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','finance']); return coalesce((select jsonb_agg(to_jsonb(r) order by r.key) from public.coin_reward_rules r),'[]'::jsonb); end $$;
create or replace function public.admin_set_rule(p_key text,p_coins int,p_limit int,p_active boolean) returns text language plpgsql security definer set search_path=public as $$
begin perform public.admin_need(array['owner']); if p_key='rewarded_ad' then raise exception 'ad rewards are managed with ads'; end if;
 if p_coins<0 or p_coins>1000 or p_limit<0 or p_limit>100 then raise exception 'out of range'; end if;
 update public.coin_reward_rules set coins=p_coins,daily_limit=p_limit,active=p_active where key=p_key; if not found then raise exception 'unknown rule'; end if;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'rule_set',jsonb_build_object('key',p_key,'coins',p_coins,'limit',p_limit,'active',p_active)); return 'saved'; end $$;
create or replace function public.admin_find_user(p_name text) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare p public.profiles;
begin perform public.admin_need(array['owner','finance','support']); select * into p from public.profiles where lower(username)=lower(trim(p_name)); if not found then return null; end if;
 return jsonb_build_object('id',p.id,'username',p.username,'display_name',p.display_name,'level',1+p.xp/100,'balance',(select earned+purchased from public.virtual_wallets where user_id=p.id),'tier',public.active_tier(p.id),'items',(select count(*) from public.inventory where user_id=p.id)); end $$;
create or replace function public.admin_grant_coins(p_user uuid,p_coins int,p_note text) returns text language plpgsql security definer set search_path=public as $$
begin perform public.admin_need(array['owner']); if p_coins<1 or p_coins>100000 then raise exception 'out of range'; end if; if length(coalesce(p_note,''))<3 then raise exception 'note required'; end if;
 perform public.wallet_apply(p_user,'adjust','earned',p_coins,'admin_grant',gen_random_uuid()::text);
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'grant_coins',jsonb_build_object('user',p_user,'coins',p_coins,'note',p_note)); return 'granted'; end $$;
create or replace function public.admin_grant_vip(p_user uuid,p_tier text,p_days int,p_note text) returns text language plpgsql security definer set search_path=public as $$
begin perform public.admin_need(array['owner']); if p_tier not in('bronze','silver','gold') or p_days<1 or p_days>365 then raise exception 'out of range'; end if; if length(coalesce(p_note,''))<3 then raise exception 'note required'; end if;
 insert into public.subscriptions(user_id,tier,starts_at,ends_at) values(p_user,p_tier,now(),now()+make_interval(days=>p_days));
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'grant_vip',jsonb_build_object('user',p_user,'tier',p_tier,'days',p_days,'note',p_note)); return 'granted'; end $$;
create or replace function public.admin_revoke_vip(p_user uuid,p_note text) returns text language plpgsql security definer set search_path=public as $$
begin perform public.admin_need(array['owner']); update public.subscriptions set ends_at=now() where user_id=p_user and ends_at>now();
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'revoke_vip',jsonb_build_object('user',p_user,'note',p_note)); return 'revoked'; end $$;
create or replace function public.admin_events() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','support']);
 return jsonb_build_object('events',coalesce((select jsonb_agg(to_jsonb(e)||jsonb_build_object('players',(select count(*) from public.event_entries x where x.event_id=e.id),'sponsor',(select name from public.sponsors where id=e.sponsor_id)) order by e.created_at desc) from public.events e),'[]'::jsonb),
  'sponsors',coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at desc) from public.sponsors s),'[]'::jsonb)); end $$;
create or replace function public.admin_save_sponsor(p jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare i uuid:=nullif(p->>'id','')::uuid;
begin perform public.admin_need(array['owner','support']); if length(trim(coalesce(p->>'name','')))<2 then raise exception 'name required'; end if;
 if i is null then insert into public.sponsors(name,url,note,active) values(trim(p->>'name'),nullif(p->>'url',''),nullif(p->>'note',''),coalesce((p->>'active')::boolean,true)) returning id into i;
 else update public.sponsors set name=trim(p->>'name'),url=nullif(p->>'url',''),note=nullif(p->>'note',''),active=coalesce((p->>'active')::boolean,active) where id=i; end if;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'sponsor_save',p); return i; end $$;
create or replace function public.admin_save_event(p jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare i uuid:=nullif(p->>'id','')::uuid;
begin perform public.admin_need(array['owner','support']);
 if i is null then insert into public.events(title,descr,kind,sponsor_id,game,starts_at,ends_at,prize_coins,prize_item,max_players,status,created_by)
   values(trim(p->>'title'),coalesce(p->>'descr',''),coalesce(p->>'kind','tournament'),nullif(p->>'sponsor_id','')::uuid,nullif(p->>'game',''),(p->>'starts_at')::timestamptz,(p->>'ends_at')::timestamptz,coalesce((p->>'prize_coins')::bigint,0),nullif(p->>'prize_item',''),coalesce((p->>'max_players')::int,100),coalesce(p->>'status','draft'),auth.uid()) returning id into i;
 else if exists(select 1 from public.events where id=i and status in('finished','cancelled')) then raise exception 'this event is closed'; end if;
  update public.events set title=trim(p->>'title'),descr=coalesce(p->>'descr',''),kind=coalesce(p->>'kind',kind),sponsor_id=nullif(p->>'sponsor_id','')::uuid,game=nullif(p->>'game',''),starts_at=(p->>'starts_at')::timestamptz,ends_at=(p->>'ends_at')::timestamptz,prize_coins=coalesce((p->>'prize_coins')::bigint,0),prize_item=nullif(p->>'prize_item',''),max_players=coalesce((p->>'max_players')::int,100),status=coalesce(p->>'status',status) where id=i; end if;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'event_save',p||jsonb_build_object('id',i)); return i; end $$;
create or replace function public.admin_finish_event(p_id uuid,p_cancel boolean default false) returns jsonb language plpgsql security definer set search_path=public as $$
declare e public.events; r record; n int:=0; tot numeric; w numeric[]:=array[5,3,2]; pay bigint; paid bigint:=0;
begin perform public.admin_need(array['owner','support']); select * into e from public.events where id=p_id for update;
 if not found or e.status not in('live','draft') then raise exception 'event cannot be closed'; end if;
 if p_cancel then update public.events set status='cancelled' where id=p_id; insert into public.audit_log(actor,action,detail) values(auth.uid(),'event_cancel',jsonb_build_object('event',p_id)); return jsonb_build_object('status','cancelled'); end if;
 select count(*) into n from (select 1 from public.event_entries where event_id=p_id and score>0 limit 3) q; tot:=(select sum(x) from unnest(w[1:greatest(n,1)]) x);
 for r in select user_id,row_number() over(order by score desc,joined_at) rk from public.event_entries where event_id=p_id and score>0 order by score desc,joined_at limit 3 loop
  pay:=floor(e.prize_coins*w[r.rk]/tot); if pay>0 then perform public.wallet_apply(r.user_id,'earn','earned',pay,'event',p_id::text||':'||r.user_id::text); end if;
  if r.rk=1 and e.prize_item is not null then insert into public.inventory(user_id,item_id,source) values(r.user_id,e.prize_item,'event') on conflict do nothing; end if;
  update public.event_entries set rank=r.rk,paid_coins=pay where event_id=p_id and user_id=r.user_id; paid:=paid+pay; end loop;
 update public.events set status='finished' where id=p_id;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'event_finish',jsonb_build_object('event',p_id,'winners',n,'paid',paid)); return jsonb_build_object('status','finished','winners',n,'paid',paid); end $$;
create or replace function public.admin_audit(p_limit int default 40) returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','finance']); return coalesce((select jsonb_agg(to_jsonb(a)) from (select id,actor,action,detail,at from public.audit_log order by id desc limit least(p_limit,100)) a),'[]'::jsonb); end $$;
create or replace function public.admin_economy() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','finance','support']);
 return jsonb_build_object('players',(select count(*) from public.profiles),'items_bought',(select count(*) from public.inventory where source='purchase'),
  'coins_spent_on_items',(select coalesce(-sum(coins),0) from public.coin_transactions where source='item'),'daily_claims_today',(select count(*) from public.daily_claims where day=(now() at time zone 'utc')::date),
  'matches_today',(select count(*) from public.match_log where created_at>=date_trunc('day',now())),'events_live',(select count(*) from public.events where status='live'),
  'vip',(select coalesce(jsonb_object_agg(t,c),'{}') from (select tier t,count(distinct user_id) c from public.subscriptions where starts_at<=now() and ends_at>now() group by tier) q)); end $$;

-- seed: catalog, perks, missions, achievements
insert into public.items(id,kind,slot,value,name,descr,price_coins,vip_tier,included,rarity,sort,data) values
('p_face_cool','part','face',3,'Cool face','A calm, confident look.',300,null,false,'common',10,'{}'),
('p_top_jacket','part','top',2,'Jacket','Layered jacket.',300,null,false,'common',11,'{}'),
('p_legs_cargo','part','legs',2,'Cargo pants','Pockets everywhere.',400,null,false,'common',12,'{}'),
('p_hair_braids','part','hair',5,'Braids','Long braids.',350,null,false,'common',13,'{}'),
('p_gear_visor','part','gear',3,'Visor','Glowing sport visor.',600,null,false,'rare',14,'{}'),
('p_shoes_plated','part','shoes',3,'Plated boots','Armored boots.',800,null,false,'rare',15,'{}'),
('p_gear_helmet','part','gear',4,'Helmet','Full helmet with a glass visor.',900,null,false,'rare',16,'{}'),
('p_hair_mohawk','part','hair',6,'Mohawk','Bronze VIP style.',null,'bronze',true,'rare',20,'{}'),
('p_top_racer','part','top',3,'Racer suit','Bronze VIP style.',null,'bronze',true,'rare',21,'{}'),
('p_shoes_hitops','part','shoes',2,'Hi-tops','Bronze VIP style.',null,'bronze',true,'rare',22,'{}'),
('p_gear_wings','part','gear',6,'Wings','Silver VIP back gear.',null,'silver',true,'epic',30,'{}'),
('p_top_armor','part','top',4,'Armor top','Silver VIP armor.',null,'silver',true,'epic',31,'{}'),
('p_legs_armor','part','legs',4,'Armor legs','Silver VIP armor.',null,'silver',true,'epic',32,'{}'),
('p_gear_crown','part','gear',5,'Crown','Gold VIP collection.',null,'gold',true,'legendary',40,'{}'),
('p_top_royal','part','top',5,'Royal robe','Gold VIP collection.',null,'gold',true,'legendary',41,'{}'),
('frame_neon','frame',null,null,'Neon frame','Cyan glow around your avatar.',400,null,false,'common',50,'{"style":"neon"}'),
('frame_flame','frame',null,null,'Flame frame','A burning ring.',900,null,false,'rare',51,'{"style":"flame"}'),
('frame_bronze','frame',null,null,'Bronze VIP frame','Included with Bronze VIP.',null,'bronze',true,'rare',52,'{"style":"bronze"}'),
('frame_silver','frame',null,null,'Silver VIP frame','Included with Silver VIP.',null,'silver',true,'epic',53,'{"style":"silver"}'),
('frame_gold','frame',null,null,'Gold VIP frame','Animated shine. Included with Gold VIP.',null,'gold',true,'legendary',54,'{"style":"gold"}'),
('frame_ember','frame',null,null,'Ember frame','Monthly Bronze reward. Yours to keep.',null,null,false,'rare',55,'{"style":"flame"}'),
('frame_flare','frame',null,null,'Flare frame','Monthly Gold package reward. Yours to keep.',null,null,false,'legendary',56,'{"style":"gold"}'),
('theme_sunset','theme',null,null,'Sunset theme','Warm orange and pink app colors.',700,null,false,'rare',60,'{"accent":"#ff8a3d","accent2":"#ff4fa3"}'),
('theme_emerald','theme',null,null,'Emerald theme','Green and blue app colors.',700,null,false,'rare',61,'{"accent":"#34e89e","accent2":"#1fa2ff"}'),
('theme_rose','theme',null,null,'Rose theme','Pink and violet app colors.',700,null,false,'rare',62,'{"accent":"#ff6fa8","accent2":"#8f6bff"}'),
('theme_aurora','theme',null,null,'Aurora theme','Silver VIP room theme.',null,'silver',true,'epic',63,'{"accent":"#7cf7c4","accent2":"#8f6bff"}'),
('theme_royal','theme',null,null,'Royal theme','Gold VIP room theme.',null,'gold',true,'legendary',64,'{"accent":"#ffd25a","accent2":"#b07cff"}'),
('theme_lime','theme',null,null,'Lime theme','Monthly Silver reward. Yours to keep.',null,null,false,'epic',65,'{"accent":"#b8ff5c","accent2":"#2de2ff"}'),
('emote_party','emote',null,null,'Party phrases','Extra quick chat lines in matches.',500,null,false,'common',70,'{"phrases":["Let''s go!","Too easy","Oof","That was close","Respect"]}'),
('emote_pro','emote',null,null,'Pro phrases','Silver VIP quick chat.',null,'silver',true,'epic',71,'{"phrases":["Well played","Clutch!","Run it back","My bad","One more?"]}'),
('emote_royal','emote',null,null,'Royal phrases','Gold VIP quick chat.',null,'gold',true,'legendary',72,'{"phrases":["All hail","Check mate","Long live the crown","Flawless"]}')
on conflict(id) do nothing;
insert into public.vip_perks(tier,monthly_coins,monthly_item) values('bronze',250,'frame_ember'),('silver',600,'theme_lime'),('gold',1500,'frame_flare') on conflict do nothing;
insert into public.mission_defs(id,title,metric,target,coins,sort) values('play3','Play 3 matches','matches',3,30,1),('win1','Win a match','wins',1,30,2),('two_games','Play 2 different games','games',2,30,3) on conflict do nothing;
insert into public.achievement_defs(id,title,descr,metric,target,coins,sort) values
('first_match','First match','Finish your first match.','matches',1,30,1),('matches_25','Regular','Finish 25 matches.','matches',25,100,2),('matches_100','Veteran','Finish 100 matches.','matches',100,300,3),
('first_win','First win','Win a match.','wins',1,50,4),('wins_10','Winner','Win 10 matches.','wins',10,150,5),('wins_50','Champion','Win 50 matches.','wins',50,500,6),
('level_5','Level 5','Reach level 5.','level',5,100,7),('level_10','Level 10','Reach level 10.','level',10,250,8),('streak_7','Seven days','Claim the daily reward 7 days in a row.','streak',7,200,9),('collector_3','Collector','Own 3 marketplace items.','items',3,100,10)
on conflict do nothing;

-- access: clients call only the functions below
do $$ declare f text; begin
 foreach f in array array['catalog()','buy_item(text)','equip_item(text,text)','my_cosmetics()','public_cosmetics(uuid[])','fix_character()','daily_status()','claim_daily()','track_match(text,boolean,text)','missions()','claim_mission(text)','achievements()','claim_achievement(text)','leaderboard(text,int)','vip_monthly_status()','claim_vip_monthly()','events_list()','event_board(uuid)','join_event(uuid)',
  'admin_items()','admin_save_item(jsonb)','admin_rules()','admin_set_rule(text,int,int,boolean)','admin_find_user(text)','admin_grant_coins(uuid,int,text)','admin_grant_vip(uuid,text,int,text)','admin_revoke_vip(uuid,text)','admin_events()','admin_save_sponsor(jsonb)','admin_save_event(jsonb)','admin_finish_event(uuid,boolean)','admin_audit(int)','admin_economy()'] loop
  execute format('revoke all on function public.%s from public,anon',f); execute format('grant execute on function public.%s to authenticated',f); end loop;
 foreach f in array array['tier_rank(text)','active_tier(uuid)','item_usable(uuid,text)','part_usable(uuid,text,int)','metric_value(uuid,text)','admin_need(text[])'] loop
  execute format('revoke all on function public.%s from public,anon,authenticated',f); end loop; end $$;

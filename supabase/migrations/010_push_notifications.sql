-- 010: push notifications backend (applied to the live backend; tested in a rolled-back run)
-- Note: the pre-existing public.notifications table (friend-request alerts) is untouched. Push uses public.push_inbox.
create table if not exists public.notification_prefs(user_id uuid primary key references auth.users(id) on delete cascade, friends_online boolean not null default true, invites boolean not null default true, messages boolean not null default true, events boolean not null default true, wallet boolean not null default true, updated_at timestamptz not null default now());
create table if not exists public.push_inbox(id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, kind text not null, title text not null, body text not null default '', data jsonb not null default '{}', dedupe_key text, campaign_id bigint, created_at timestamptz not null default now(), read_at timestamptz);
create unique index if not exists push_inbox_dedupe on public.push_inbox(user_id,dedupe_key) where dedupe_key is not null;
create index if not exists push_inbox_user on public.push_inbox(user_id,id desc);
create table if not exists public.push_devices(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, secret_hash text not null, provider text not null default 'poll' check(provider in('poll','fcm')), fcm_token text unique, label text not null default 'Android', enabled boolean not null default true, failures int not null default 0, last_seen timestamptz, last_cursor bigint not null default 0, created_at timestamptz not null default now());
create index if not exists push_devices_user on public.push_devices(user_id);
create table if not exists public.push_log(id bigint generated always as identity primary key, device_id uuid not null references public.push_devices(id) on delete cascade, notification_id bigint not null references public.push_inbox(id) on delete cascade, at timestamptz not null default now(), unique(device_id,notification_id));
create table if not exists public.campaigns(id bigint generated always as identity primary key, title text not null, body text not null, kind text not null default 'announcement' check(kind in('announcement','event')), audience text not null default 'all' check(audience in('all','selected')), usernames text[] not null default '{}', scheduled_at timestamptz, status text not null default 'sent' check(status in('scheduled','sent','cancelled')), created_by uuid, created_at timestamptz not null default now(), sent_at timestamptz, recipients int not null default 0);
do $$ declare t text; begin foreach t in array array['notification_prefs','push_inbox','push_devices','push_log','campaigns'] loop execute format('alter table public.%I enable row level security',t); end loop; end $$;
drop policy if exists np_own on public.notification_prefs; create policy np_own on public.notification_prefs for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists pi_own on public.push_inbox; create policy pi_own on public.push_inbox for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists pd_own on public.push_devices; create policy pd_own on public.push_devices for select to authenticated using(user_id=(select auth.uid()));

create or replace function public.pref_ok(p_user uuid,p_kind text) returns boolean language plpgsql stable security definer set search_path=public as $$
declare pr public.notification_prefs;
begin select * into pr from public.notification_prefs where user_id=p_user; if not found then return true; end if;
 return case p_kind when 'friend_online' then pr.friends_online when 'invite' then pr.invites when 'message' then pr.messages when 'wallet' then pr.wallet when 'vip' then pr.wallet else pr.events end; end $$;

create or replace function public.push_notify(p_user uuid,p_kind text,p_title text,p_body text,p_data jsonb,p_dedupe text,p_actor uuid default null,p_campaign bigint default null) returns boolean language plpgsql security definer set search_path=public as $$
declare n int;
begin if p_user is null or not public.pref_ok(p_user,p_kind) then return false; end if;
 if p_actor is not null and public.is_blocked(p_user,p_actor) then return false; end if;
 insert into public.push_inbox(user_id,kind,title,body,data,dedupe_key,campaign_id) values(p_user,p_kind,left(p_title,80),left(coalesce(p_body,''),200),coalesce(p_data,'{}'),p_dedupe,p_campaign) on conflict do nothing; get diagnostics n=row_count; return n>0; end $$;

create or replace function public.push_notify_all(p_kind text,p_title text,p_body text,p_data jsonb,p_dedupe text,p_users uuid[] default null,p_campaign bigint default null) returns int language plpgsql security definer set search_path=public as $$
declare n int;
begin insert into public.push_inbox(user_id,kind,title,body,data,dedupe_key,campaign_id)
  select p.id,p_kind,left(p_title,80),left(coalesce(p_body,''),200),coalesce(p_data,'{}'),p_dedupe||':'||p.id,p_campaign from public.profiles p where (p_users is null or p.id=any(p_users)) and public.pref_ok(p.id,p_kind) on conflict do nothing;
 get diagnostics n=row_count; return n; end $$;

create or replace function public.trg_message() returns trigger language plpgsql security definer set search_path=public as $$
declare nm text;
begin select display_name into nm from public.profiles where id=new.sender;
 perform public.push_notify(new.recipient,'message',coalesce(nm,'New message'),left(new.body,120),jsonb_build_object('t','message','from',new.sender),'msg:'||new.sender||':'||new.recipient||':'||(extract(epoch from now())::bigint/60),new.sender); return new; end $$;
drop trigger if exists notify_message on public.messages; create trigger notify_message after insert on public.messages for each row execute function public.trg_message();

create or replace function public.trg_invite() returns trigger language plpgsql security definer set search_path=public as $$
declare nm text;
begin select display_name into nm from public.profiles where id=new.from_user;
 perform public.push_notify(new.to_user,'invite',coalesce(nm,'A friend')||' invited you to play',initcap(new.game)||'. Tap to join.',jsonb_build_object('t','invite','invite',new.id,'code',new.code,'game',new.game,'from',new.from_user),'inv:'||new.id,new.from_user); return new; end $$;
drop trigger if exists notify_invite on public.invites; create trigger notify_invite after insert on public.invites for each row execute function public.trg_invite();

create or replace function public.trg_presence() returns trigger language plpgsql security definer set search_path=public as $$
declare p public.profiles; f record;
begin if old.last_seen>=now()-interval '3 minutes' then return new; end if;
 select * into p from public.profiles where id=new.user_id; if not found or not p.show_activity then return new; end if;
 for f in select case when user_a=new.user_id then user_b else user_a end as fid from public.friendships where status='accepted' and (user_a=new.user_id or user_b=new.user_id) loop
  perform public.push_notify(f.fid,'friend_online',p.display_name||' is online','Invite them to play!',jsonb_build_object('t','friend','user',p.id),'fo:'||f.fid||':'||p.id||':'||(extract(epoch from now())::bigint/1800),p.id); end loop;
 return new; end $$;
drop trigger if exists notify_presence on public.presence; create trigger notify_presence before update on public.presence for each row execute function public.trg_presence();

create or replace function public.trg_order() returns trigger language plpgsql security definer set search_path=public as $$
declare nm text;
begin if new.status is not distinct from old.status then return new; end if; select name into nm from public.products where id=new.product_id;
 if new.status='paid' then perform public.push_notify(new.user_id,'wallet','Payment received',coalesce(nm,'Your purchase')||' was added to your account.',jsonb_build_object('t','wallet'),'ord:'||new.id||':paid');
 elsif new.status='refunded' then perform public.push_notify(new.user_id,'wallet','Refund processed',coalesce(nm,'Your purchase')||' was refunded.',jsonb_build_object('t','wallet'),'ord:'||new.id||':refund'); end if; return new; end $$;
drop trigger if exists notify_order on public.orders; create trigger notify_order after update of status on public.orders for each row execute function public.trg_order();

create or replace function public.trg_vip() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.push_notify(new.user_id,'vip',initcap(new.tier)||' VIP activated','Active until '||to_char(new.ends_at,'Mon DD, YYYY')||'.',jsonb_build_object('t','vip'),'vip:'||new.id); return new; end $$;
drop trigger if exists notify_vip on public.subscriptions; create trigger notify_vip after insert on public.subscriptions for each row execute function public.trg_vip();

create or replace function public.trg_level() returns trigger language plpgsql security definer set search_path=public as $$
declare l int:=1+new.xp/100;
begin if l>1+old.xp/100 then perform public.push_notify(new.id,'level','Level up! You reached level '||l,'Check Rewards for new unlocks.',jsonb_build_object('t','rewards'),'lv:'||new.id||':'||l); end if; return new; end $$;
drop trigger if exists notify_level on public.profiles; create trigger notify_level after update of xp on public.profiles for each row execute function public.trg_level();

create or replace function public.ach_scan(p_user uuid) returns void language plpgsql security definer set search_path=public as $$
declare a record;
begin for a in select d.id,d.title from public.achievement_defs d where d.active and public.metric_value(p_user,d.metric)>=d.target and not exists(select 1 from public.user_achievements u where u.user_id=p_user and u.ach_id=d.id) loop
  perform public.push_notify(p_user,'achievement','Achievement unlocked: '||a.title,'Claim your reward in Rewards.',jsonb_build_object('t','rewards'),'ach:'||p_user||':'||a.id); end loop; end $$;
create or replace function public.trg_ach() returns trigger language plpgsql security definer set search_path=public as $$
begin perform public.ach_scan(new.user_id); return new; end $$;
drop trigger if exists ach_stats on public.player_stats; create trigger ach_stats after update on public.player_stats for each row execute function public.trg_ach();
drop trigger if exists ach_daily on public.daily_claims; create trigger ach_daily after insert on public.daily_claims for each row execute function public.trg_ach();
drop trigger if exists ach_inv on public.inventory; create trigger ach_inv after insert on public.inventory for each row execute function public.trg_ach();

create or replace function public.trg_event() returns trigger language plpgsql security definer set search_path=public as $$
begin if new.status='live' and (tg_op='INSERT' or old.status is distinct from 'live') then perform public.push_notify_all('event','Tournament: '||new.title,'It is open now. Join and play to win.',jsonb_build_object('t','events'),'ev:'||new.id); end if; return new; end $$;
drop trigger if exists notify_event on public.events; create trigger notify_event after insert or update of status on public.events for each row execute function public.trg_event();

create or replace function public.trg_appupdate() returns trigger language plpgsql security definer set search_path=public as $$
begin if new.enabled and new.latest_code>old.latest_code then perform public.push_notify_all('update','New update is available!','Update Alpha Multi to enjoy new features.',jsonb_build_object('t','update'),'upd'||new.latest_code); end if; return new; end $$;
drop trigger if exists notify_appupdate on public.app_update; create trigger notify_appupdate after update on public.app_update for each row execute function public.trg_appupdate();

create or replace function public.notify_scan(p_user uuid) returns void language plpgsql security definer set search_path=public as $$
declare s public.subscriptions; h int:=extract(hour from now() at time zone 'utc');
begin if h between 5 and 18 and not exists(select 1 from public.daily_claims where user_id=p_user and day=(now() at time zone 'utc')::date) then
  perform public.push_notify(p_user,'daily','Your daily reward is ready','Claim today''s coins in Rewards.',jsonb_build_object('t','rewards'),'daily:'||p_user||':'||(now() at time zone 'utc')::date); end if;
 select * into s from public.subscriptions where user_id=p_user and ends_at>now() and ends_at<now()+interval '3 days' order by ends_at desc limit 1;
 if found and not exists(select 1 from public.subscriptions x where x.user_id=p_user and x.ends_at>s.ends_at) then
  perform public.push_notify(p_user,'vip',initcap(s.tier)||' VIP ends soon','Ends '||to_char(s.ends_at,'Mon DD')||'. Add 30 days in the VIP tab.',jsonb_build_object('t','vip'),'vipexp:'||s.id); end if; end $$;

create or replace function public.campaign_dispatch() returns void language plpgsql security definer set search_path=public as $$
declare c record; n int; ids uuid[];
begin for c in select * from public.campaigns where status='scheduled' and scheduled_at<=now() order by id for update skip locked loop
  ids:=null;
  if c.audience='selected' then select coalesce(array_agg(id),'{}') into ids from public.profiles where lower(username) in (select lower(x) from unnest(c.usernames) x); end if;
  n:=public.push_notify_all(c.kind,c.title,c.body,jsonb_build_object('t','announcement','campaign',c.id),'camp'||c.id,ids,c.id);
  update public.campaigns set status='sent',sent_at=now(),recipients=n where id=c.id; end loop; end $$;

create or replace function public.register_device(p_label text default 'Android') returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); sec text:=encode(extensions.gen_random_bytes(24),'hex'); did uuid; cur bigint;
begin if uid is null then raise exception 'sign in required'; end if;
 delete from public.push_devices where id in(select id from public.push_devices where user_id=uid order by created_at desc offset 4);
 select coalesce(max(id),0) into cur from public.push_inbox where user_id=uid;
 insert into public.push_devices(user_id,secret_hash,label,last_cursor,last_seen) values(uid,encode(extensions.digest(sec,'sha256'),'hex'),left(coalesce(p_label,'Android'),40),cur,now()) returning id into did;
 return jsonb_build_object('device',did,'secret',sec,'cursor',cur); end $$;
create or replace function public.unregister_device(p_device uuid) returns void language sql security definer set search_path=public as $$ delete from public.push_devices where id=p_device and user_id=auth.uid() $$;

create or replace function public.device_poll(p_device uuid,p_secret text,p_after bigint default 0) returns jsonb language plpgsql security definer set search_path=public as $$
declare d public.push_devices; items jsonb; mx bigint;
begin select * into d from public.push_devices where id=p_device;
 if not found then return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if d.secret_hash<>encode(extensions.digest(coalesce(p_secret,''),'sha256'),'hex') then update public.push_devices set failures=failures+1,enabled=case when failures>=4 then false else enabled end where id=p_device; return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if not d.enabled then return jsonb_build_object('ok',false,'reason','revoked'); end if;
 perform public.campaign_dispatch(); perform public.notify_scan(d.user_id); perform public.ach_scan(d.user_id);
 select coalesce(jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'title',n.title,'body',n.body,'data',n.data) order by n.id),'[]'),max(n.id) into items,mx from (select * from public.push_inbox where user_id=d.user_id and id>greatest(p_after,d.last_cursor) order by id limit 20) n;
 insert into public.push_log(device_id,notification_id) select p_device,(x->>'id')::bigint from jsonb_array_elements(items) x on conflict do nothing;
 update public.push_devices set last_seen=now(),failures=0,last_cursor=greatest(last_cursor,coalesce(mx,0)) where id=p_device;
 return jsonb_build_object('ok',true,'items',items); end $$;

create or replace function public.my_notifications(p_limit int default 30) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid();
begin if uid is null then raise exception 'sign in required'; end if; perform public.campaign_dispatch(); perform public.notify_scan(uid); perform public.ach_scan(uid);
 return coalesce((select jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'title',n.title,'body',n.body,'data',n.data,'created_at',n.created_at,'read',n.read_at is not null) order by n.id desc) from (select * from public.push_inbox where user_id=uid order by id desc limit least(p_limit,60)) n),'[]'); end $$;
create or replace function public.mark_notifications_read(p_upto bigint) returns void language sql security definer set search_path=public as $$ update public.push_inbox set read_at=now() where user_id=auth.uid() and id<=p_upto and read_at is null $$;
create or replace function public.my_notif_prefs() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce((select to_jsonb(p)-'user_id'-'updated_at' from public.notification_prefs p where user_id=auth.uid()),'{"friends_online":true,"invites":true,"messages":true,"events":true,"wallet":true}'::jsonb) $$;
create or replace function public.set_notif_prefs(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid();
begin if uid is null then raise exception 'sign in required'; end if;
 insert into public.notification_prefs(user_id,friends_online,invites,messages,events,wallet) values(uid,coalesce((p->>'friends_online')::boolean,true),coalesce((p->>'invites')::boolean,true),coalesce((p->>'messages')::boolean,true),coalesce((p->>'events')::boolean,true),coalesce((p->>'wallet')::boolean,true))
 on conflict(user_id) do update set friends_online=excluded.friends_online,invites=excluded.invites,messages=excluded.messages,events=excluded.events,wallet=excluded.wallet,updated_at=now();
 return public.my_notif_prefs(); end $$;

create or replace function public.admin_send_campaign(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare cid bigint; sch timestamptz:=nullif(p->>'scheduled_at','')::timestamptz; us text[]:=coalesce(array(select jsonb_array_elements_text(coalesce(p->'usernames','[]'))),'{}');
begin perform public.admin_need(array['owner','support']);
 if length(trim(coalesce(p->>'title','')))<2 or length(p->>'title')>60 or length(trim(coalesce(p->>'body','')))<2 or length(p->>'body')>200 then raise exception 'title (2-60) and message (2-200) are required'; end if;
 if coalesce(p->>'audience','all')='selected' and cardinality(us)=0 then raise exception 'add at least one username'; end if;
 insert into public.campaigns(title,body,kind,audience,usernames,scheduled_at,status,created_by) values(trim(p->>'title'),trim(p->>'body'),coalesce(p->>'kind','announcement'),coalesce(p->>'audience','all'),us,coalesce(sch,now()),'scheduled',auth.uid()) returning id into cid;
 perform public.campaign_dispatch();
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'campaign_send',p||jsonb_build_object('campaign',cid));
 return (select jsonb_build_object('id',id,'status',status,'recipients',recipients) from public.campaigns where id=cid); end $$;
create or replace function public.admin_cancel_campaign(p_id bigint) returns text language plpgsql security definer set search_path=public as $$
begin perform public.admin_need(array['owner','support']); update public.campaigns set status='cancelled' where id=p_id and status='scheduled'; if not found then raise exception 'only scheduled campaigns can be cancelled'; end if;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'campaign_cancel',jsonb_build_object('campaign',p_id)); return 'cancelled'; end $$;
create or replace function public.admin_campaigns() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','support','finance']);
 return jsonb_build_object('campaigns',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'title',c.title,'body',c.body,'audience',c.audience,'status',c.status,'scheduled_at',c.scheduled_at,'sent_at',c.sent_at,'recipients',c.recipients,
   'delivered',(select count(distinct l.notification_id) from public.push_log l join public.push_inbox n on n.id=l.notification_id where n.campaign_id=c.id),'read',(select count(*) from public.push_inbox n where n.campaign_id=c.id and n.read_at is not null)) order by c.id desc) from (select * from public.campaigns order by id desc limit 30) c),'[]'),
  'stats',jsonb_build_object('devices',(select count(*) from public.push_devices),'devices_active_5min',(select count(*) from public.push_devices where last_seen>now()-interval '5 minutes'),'devices_disabled',(select count(*) from public.push_devices where not enabled),'failed_polls',(select coalesce(sum(failures),0) from public.push_devices),
   'created_24h',(select count(*) from public.push_inbox where created_at>now()-interval '24 hours'),'delivered_24h',(select count(*) from public.push_log where at>now()-interval '24 hours'),
   'by_kind',(select coalesce(jsonb_object_agg(kind,c),'{}') from (select kind,count(*) c from public.push_inbox where created_at>now()-interval '24 hours' group by kind) q))); end $$;

do $$ declare f text; begin
 foreach f in array array['register_device(text)','unregister_device(uuid)','my_notifications(int)','mark_notifications_read(bigint)','my_notif_prefs()','set_notif_prefs(jsonb)','admin_send_campaign(jsonb)','admin_cancel_campaign(bigint)','admin_campaigns()'] loop
  execute format('revoke all on function public.%s from public,anon',f); execute format('grant execute on function public.%s to authenticated',f); end loop;
 revoke all on function public.device_poll(uuid,text,bigint) from public; grant execute on function public.device_poll(uuid,text,bigint) to anon,authenticated;
 foreach f in array array['pref_ok(uuid,text)','push_notify(uuid,text,text,text,jsonb,text,uuid,bigint)','push_notify_all(text,text,text,jsonb,text,uuid[],bigint)','ach_scan(uuid)','notify_scan(uuid)','campaign_dispatch()','trg_message()','trg_invite()','trg_presence()','trg_order()','trg_vip()','trg_level()','trg_ach()','trg_event()','trg_appupdate()'] loop
  execute format('revoke all on function public.%s from public,anon,authenticated',f); end loop;
end $$;

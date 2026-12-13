-- 011: phones check every ~15 s; the heavier time-based scans (campaigns, reminders, achievements) run at most every 2 minutes per device
alter table public.push_devices add column if not exists last_scan timestamptz;
create or replace function public.device_poll(p_device uuid,p_secret text,p_after bigint default 0) returns jsonb language plpgsql security definer set search_path=public as $$
declare d public.push_devices; items jsonb; mx bigint;
begin select * into d from public.push_devices where id=p_device;
 if not found then return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if d.secret_hash<>encode(extensions.digest(coalesce(p_secret,''),'sha256'),'hex') then update public.push_devices set failures=failures+1,enabled=case when failures>=4 then false else enabled end where id=p_device; return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if not d.enabled then return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if d.last_scan is null or d.last_scan<now()-interval '2 minutes' then
  perform public.campaign_dispatch(); perform public.notify_scan(d.user_id); perform public.ach_scan(d.user_id);
  update public.push_devices set last_scan=now() where id=p_device; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',n.id,'kind',n.kind,'title',n.title,'body',n.body,'data',n.data) order by n.id),'[]'),max(n.id) into items,mx from (select * from public.push_inbox where user_id=d.user_id and id>greatest(p_after,d.last_cursor) order by id limit 20) n;
 insert into public.push_log(device_id,notification_id) select p_device,(x->>'id')::bigint from jsonb_array_elements(items) x on conflict do nothing;
 update public.push_devices set last_seen=now(),failures=0,last_cursor=greatest(last_cursor,coalesce(mx,0)) where id=p_device;
 return jsonb_build_object('ok',true,'items',items); end $$;
revoke all on function public.device_poll(uuid,text,bigint) from public; grant execute on function public.device_poll(uuid,text,bigint) to anon,authenticated;

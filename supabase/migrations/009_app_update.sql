-- 009: remote app-update config (applied to the live backend)
create table if not exists public.app_update(
  id int primary key check(id=1),
  enabled boolean not null default false,
  latest_name text not null default '0.0',
  latest_code int not null default 0,
  min_code int not null default 0,
  url text not null default '',
  notes text not null default '',
  mandatory boolean not null default false,
  message text not null default '',
  updated_at timestamptz not null default now(),
  check(min_code<=latest_code));
alter table public.app_update enable row level security;
insert into public.app_update(id) values(1) on conflict do nothing;

create or replace function public.app_update_config() returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('enabled',enabled,'latest_name',latest_name,'latest_code',latest_code,'min_code',min_code,'url',url,'notes',notes,'mandatory',mandatory,'message',message,'updated_at',updated_at) from public.app_update where id=1 $$;

create or replace function public.admin_get_update() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(array['owner','support']); return (select to_jsonb(a) from public.app_update a where id=1); end $$;

create or replace function public.admin_publish_update(p jsonb) returns text language plpgsql security definer set search_path=public as $$
declare cur public.app_update; lc int:=(p->>'latest_code')::int; mc int:=coalesce((p->>'min_code')::int,0); u text:=trim(coalesce(p->>'url','')); nm text:=trim(coalesce(p->>'latest_name',''));
begin perform public.admin_need(array['owner']); select * into cur from public.app_update where id=1 for update;
 if nm !~ '^[0-9]+(\.[0-9]+){1,3}$' then raise exception 'version name must look like 1.2.0'; end if;
 if lc is null or lc<1 or lc<cur.latest_code then raise exception 'versionCode must be at least the current one (%)',cur.latest_code; end if;
 if mc<0 or mc>lc then raise exception 'minimum versionCode cannot be above the latest'; end if;
 if u !~ '^https://([a-z0-9-]+\.)*(uptodown\.com|aptoide\.com|play\.google\.com)(/|$)' and u !~ '^https://github\.com/alphaceo111-commits/' then raise exception 'the download link must be an https Uptodown, Aptoide, Google Play or the Alpha Multi GitHub page'; end if;
 if length(coalesce(p->>'notes',''))>2000 or length(coalesce(p->>'message',''))>500 then raise exception 'text too long'; end if;
 if coalesce((p->>'mandatory')::boolean,false) and length(trim(coalesce(p->>'message','')))<10 then raise exception 'a mandatory update needs a reason for the players (10+ characters)'; end if;
 update public.app_update set enabled=coalesce((p->>'enabled')::boolean,false),latest_name=nm,latest_code=lc,min_code=mc,url=u,notes=coalesce(p->>'notes',''),mandatory=coalesce((p->>'mandatory')::boolean,false),message=coalesce(p->>'message',''),updated_at=now() where id=1;
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'update_publish',p); return 'published'; end $$;

revoke all on function public.app_update_config() from public; grant execute on function public.app_update_config() to anon,authenticated;
revoke all on function public.admin_get_update() from public,anon; grant execute on function public.admin_get_update() to authenticated;
revoke all on function public.admin_publish_update(jsonb) from public,anon; grant execute on function public.admin_publish_update(jsonb) to authenticated;

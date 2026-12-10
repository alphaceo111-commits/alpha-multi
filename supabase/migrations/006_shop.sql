-- Shop: coin packs and VIP passes paid in TON. The server decides when an order is paid.
create table if not exists public.products(id text primary key, kind text not null check(kind in('coins','vip')), name text not null, coins bigint check(coins>0), tier text check(tier in('bronze','silver','gold')), days int check(days>0), price_usd_cents int not null check(price_usd_cents>0), active boolean not null default true, sort int not null default 0);
alter table public.products enable row level security;
drop policy if exists products_read on public.products; create policy products_read on public.products for select to authenticated using(active);
insert into public.products(id,kind,name,coins,tier,days,price_usd_cents,sort) values
 ('coins_500','coins','500 coins',500,null,null,99,1),('coins_1200','coins','1,200 coins',1200,null,null,199,2),('coins_3500','coins','3,500 coins',3500,null,null,499,3),
 ('coins_8000','coins','8,000 coins',8000,null,null,999,4),('coins_20000','coins','20,000 coins',20000,null,null,1999,5),('coins_55000','coins','55,000 coins',55000,null,null,4999,6),
 ('vip_bronze','vip','Bronze VIP, 30 days',null,'bronze',30,199,10),('vip_silver','vip','Silver VIP, 30 days',null,'silver',30,499,11),('vip_gold','vip','Gold VIP, 30 days',null,'gold',30,999,12) on conflict do nothing;
create table if not exists public.payment_config(key text primary key, value text not null);
alter table public.payment_config enable row level security;
insert into public.payment_config values('ton_treasury','UQCqjfAWfP7dp4G2gVVWkYXTZ2o8tLt0HpxQ8aNF-5YckLD0'),('order_minutes','30'),('underpay_slack_pct','2') on conflict do nothing;
create table if not exists public.orders(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, product_id text not null references public.products(id),
 status text not null default 'pending' check(status in('pending','paid','expired','refunded')), currency text not null default 'TON', usd_cents int not null, rate_usd numeric not null, amount_nano bigint not null check(amount_nano>0),
 memo text not null unique, created_at timestamptz not null default now(), expires_at timestamptz not null, paid_at timestamptz, tx_hash text unique);
create index if not exists orders_user on public.orders(user_id,created_at desc);
alter table public.orders enable row level security; drop policy if exists orders_own on public.orders; create policy orders_own on public.orders for select to authenticated using(user_id=(select auth.uid()));
create table if not exists public.payment_events(id bigint generated always as identity primary key, provider text not null, tx_hash text not null unique, order_id uuid references public.orders(id), amount_nano bigint not null, raw jsonb, at timestamptz not null default now());
alter table public.payment_events enable row level security;
create table if not exists public.subscriptions(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, tier text not null check(tier in('bronze','silver','gold')), starts_at timestamptz not null, ends_at timestamptz not null, order_id uuid unique references public.orders(id));
create index if not exists subs_user on public.subscriptions(user_id,ends_at desc);
alter table public.subscriptions enable row level security; drop policy if exists subs_own on public.subscriptions; create policy subs_own on public.subscriptions for select to authenticated using(user_id=(select auth.uid()));
create table if not exists public.refunds(id uuid primary key default gen_random_uuid(), order_id uuid not null unique references public.orders(id), actor uuid, note text, coins_reversed bigint not null default 0, at timestamptz not null default now());
alter table public.refunds enable row level security;

create or replace function public.order_create(p_user uuid,p_product text,p_rate numeric) returns public.orders language plpgsql security definer set search_path=public as $$
declare pr public.products; o public.orders; n int; mins int;
begin
 select * into pr from public.products where id=p_product and active; if not found then raise exception 'unknown product'; end if;
 if p_rate is null or p_rate<=0 then raise exception 'no rate'; end if;
 update public.orders set status='expired' where user_id=p_user and status='pending' and expires_at<now();
 select count(*) into n from public.orders where user_id=p_user and status='pending'; if n>=5 then raise exception 'too many open orders'; end if;
 select value::int into mins from public.payment_config where key='order_minutes';
 insert into public.orders(user_id,product_id,usd_cents,rate_usd,amount_nano,memo,expires_at)
 values(p_user,pr.id,pr.price_usd_cents,p_rate,ceil(pr.price_usd_cents/100.0/p_rate*1e9),'AM'||upper(substr(md5(gen_random_uuid()::text),1,12)),now()+make_interval(mins=>coalesce(mins,30))) returning * into o;
 return o;
end $$;

create or replace function public.order_settle(p_order uuid,p_tx text,p_amount bigint,p_raw jsonb) returns text language plpgsql security definer set search_path=public as $$
declare o public.orders; pr public.products; slack numeric; base timestamptz; got int;
begin
 select * into o from public.orders where id=p_order for update; if not found then return 'no order'; end if;
 if o.status in('paid','refunded') then return 'already'; end if;
 select value::numeric into slack from public.payment_config where key='underpay_slack_pct';
 if p_amount < o.amount_nano*(1-coalesce(slack,2)/100) then return 'underpaid'; end if;
 if now()>o.expires_at+interval '2 hours' then return 'too late'; end if;
 insert into public.payment_events(provider,tx_hash,order_id,amount_nano,raw) values('ton',p_tx,o.id,p_amount,p_raw) on conflict(tx_hash) do nothing;
 get diagnostics got=row_count; if got=0 then return 'duplicate'; end if;
 update public.orders set status='paid',paid_at=now(),tx_hash=p_tx where id=o.id;
 select * into pr from public.products where id=o.product_id;
 if pr.kind='coins' then perform public.wallet_apply(o.user_id,'purchase','purchased',pr.coins,'order',o.id::text);
 else select greatest(now(),coalesce(max(ends_at),now())) into base from public.subscriptions where user_id=o.user_id;
  insert into public.subscriptions(user_id,tier,starts_at,ends_at,order_id) values(o.user_id,pr.tier,base,base+make_interval(days=>pr.days),o.id); end if;
 return 'paid';
end $$;
revoke all on function public.order_create(uuid,text,numeric),public.order_settle(uuid,text,bigint,jsonb) from public,anon,authenticated;

create or replace function public.vip_status() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce((select jsonb_build_object('active',true,'tier',tier,'ends_at',ends_at,'ad_free',tier in('silver','gold')) from public.subscriptions where user_id=auth.uid() and starts_at<=now() and ends_at>now() order by case tier when 'gold' then 3 when 'silver' then 2 else 1 end desc limit 1),
  jsonb_build_object('active',false,'tier',null,'ad_free',false)) $$;
revoke all on function public.vip_status() from public,anon; grant execute on function public.vip_status() to authenticated;

create or replace function public.admin_refund(p_order uuid,p_note text) returns text language plpgsql security definer set search_path=public as $$
declare o public.orders; pr public.products; w public.virtual_wallets; take bigint;
begin
 if coalesce(public.admin_role(),'') not in('owner','finance') then raise exception 'not allowed'; end if;
 select * into o from public.orders where id=p_order for update; if not found or o.status<>'paid' then return 'not refundable'; end if;
 select * into pr from public.products where id=o.product_id; take:=0;
 if pr.kind='coins' then select * into w from public.virtual_wallets where user_id=o.user_id for update; take:=least(pr.coins,w.purchased);
  if take>0 then perform public.wallet_apply(o.user_id,'refund','purchased',-take,'refund',o.id::text); end if;
 else update public.subscriptions set ends_at=now() where order_id=o.id; end if;
 update public.orders set status='refunded' where id=o.id;
 insert into public.refunds(order_id,actor,note,coins_reversed) values(o.id,auth.uid(),p_note,take);
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'refund',jsonb_build_object('order',o.id,'coins_reversed',take));
 return 'refunded';
end $$;
revoke all on function public.admin_refund(uuid,text) from public,anon; grant execute on function public.admin_refund(uuid,text) to authenticated;

create or replace function public.admin_overview() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
 if public.admin_role() is null then raise exception 'not allowed'; end if;
 return jsonb_build_object(
  'orders_paid',(select count(*) from public.orders where status='paid'),'orders_pending',(select count(*) from public.orders where status='pending' and expires_at>now()),'orders_refunded',(select count(*) from public.orders where status='refunded'),
  'gross_usd_cents',(select coalesce(sum(usd_cents),0) from public.orders where status='paid'),'gross_ton_nano',(select coalesce(sum(e.amount_nano),0) from public.payment_events e join public.orders o on o.id=e.order_id where o.status='paid'),
  'coin_sales_usd_cents',(select coalesce(sum(o.usd_cents),0) from public.orders o join public.products p on p.id=o.product_id where o.status='paid' and p.kind='coins'),
  'vip_sales_usd_cents',(select coalesce(sum(o.usd_cents),0) from public.orders o join public.products p on p.id=o.product_id where o.status='paid' and p.kind='vip'),
  'coins_earned',(select coalesce(sum(total_earned),0) from public.virtual_wallets),'coins_purchased',(select coalesce(sum(total_purchased),0) from public.virtual_wallets),'coins_spent',(select coalesce(sum(total_spent),0) from public.virtual_wallets),
  'coins_outstanding',(select coalesce(sum(earned+purchased),0) from public.virtual_wallets),'vip_active',(select count(distinct user_id) from public.subscriptions where starts_at<=now() and ends_at>now()),
  'by_day',(select coalesce(jsonb_agg(x),'[]') from (select date_trunc('day',paid_at)::date d,count(*) n,sum(usd_cents) usd_cents from public.orders where status='paid' group by 1 order by 1 desc limit 30) x));
end $$;
revoke all on function public.admin_overview() from public,anon; grant execute on function public.admin_overview() to authenticated;

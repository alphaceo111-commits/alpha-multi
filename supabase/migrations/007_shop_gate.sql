-- Sales stay closed to the public until there is something to spend coins on; the owner can test and then open them.
insert into public.payment_config values('sales_open','false') on conflict do nothing;
create or replace function public.shop_status() returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('sales_open',coalesce((select value from public.payment_config where key='sales_open'),'false')='true','role',public.admin_role()) $$;
revoke all on function public.shop_status() from public,anon; grant execute on function public.shop_status() to authenticated;
create or replace function public.order_create(p_user uuid,p_product text,p_rate numeric) returns public.orders language plpgsql security definer set search_path=public as $$
declare pr public.products; o public.orders; n int; mins int;
begin
 if coalesce((select value from public.payment_config where key='sales_open'),'false')<>'true' and not exists(select 1 from public.admin_roles where user_id=p_user) then raise exception 'Sales are not open yet'; end if;
 select * into pr from public.products where id=p_product and active; if not found then raise exception 'unknown product'; end if;
 if p_rate is null or p_rate<=0 then raise exception 'no rate'; end if;
 update public.orders set status='expired' where user_id=p_user and status='pending' and expires_at<now();
 select count(*) into n from public.orders where user_id=p_user and status='pending'; if n>=5 then raise exception 'too many open orders'; end if;
 select value::int into mins from public.payment_config where key='order_minutes';
 insert into public.orders(user_id,product_id,usd_cents,rate_usd,amount_nano,memo,expires_at)
 values(p_user,pr.id,pr.price_usd_cents,p_rate,ceil(pr.price_usd_cents/100.0/p_rate*1e9),'AM'||upper(substr(md5(gen_random_uuid()::text),1,12)),now()+make_interval(mins=>coalesce(mins,30))) returning * into o;
 return o;
end $$;
revoke all on function public.order_create(uuid,text,numeric) from public,anon,authenticated;
create or replace function public.admin_orders(p_limit int default 30) returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
 if public.admin_role() is null then raise exception 'not allowed'; end if;
 return coalesce((select jsonb_agg(x) from (select o.id,o.status,o.product_id,o.usd_cents,o.amount_nano,o.created_at,o.paid_at,p.username from public.orders o left join public.profiles p on p.id=o.user_id order by o.created_at desc limit least(greatest(p_limit,1),100)) x),'[]');
end $$;
revoke all on function public.admin_orders(int) from public,anon; grant execute on function public.admin_orders(int) to authenticated;
create or replace function public.admin_set_sales(p_open boolean) returns boolean language plpgsql security definer set search_path=public as $$
begin
 if coalesce(public.admin_role(),'')<>'owner' then raise exception 'not allowed'; end if;
 update public.payment_config set value=p_open::text where key='sales_open';
 insert into public.audit_log(actor,action,detail) values(auth.uid(),'sales_open',jsonb_build_object('open',p_open)); return p_open;
end $$;
revoke all on function public.admin_set_sales(boolean) from public,anon; grant execute on function public.admin_set_sales(boolean) to authenticated;

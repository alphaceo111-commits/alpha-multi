-- Alpha Coins: one wallet per player, an append-only ledger, admin roles, audit log.
-- Clients can only read their own rows. Every change goes through the functions below.
create table if not exists public.admin_roles(user_id uuid primary key references auth.users(id) on delete cascade, role text not null check(role in('owner','finance','support')), created_at timestamptz not null default now());
alter table public.admin_roles enable row level security;
create or replace function public.admin_role() returns text language sql stable security definer set search_path=public as $$ select role from public.admin_roles where user_id=auth.uid() $$;

create table if not exists public.virtual_wallets(
 user_id uuid primary key references auth.users(id) on delete cascade,
 earned bigint not null default 0 check(earned>=0), purchased bigint not null default 0 check(purchased>=0),
 total_earned bigint not null default 0, total_purchased bigint not null default 0, total_spent bigint not null default 0,
 updated_at timestamptz not null default now());
alter table public.virtual_wallets enable row level security;
drop policy if exists wallet_own on public.virtual_wallets;
create policy wallet_own on public.virtual_wallets for select to authenticated using(user_id=(select auth.uid()));

create table if not exists public.coin_transactions(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 type text not null check(type in('earn','purchase','spend','refund','adjust')),
 bucket text not null check(bucket in('earned','purchased')), coins bigint not null check(coins<>0),
 source text not null, ref_id text not null, status text not null default 'completed' check(status in('completed','reversed')),
 created_at timestamptz not null default now(), unique(source,ref_id));
create index if not exists coin_tx_user on public.coin_transactions(user_id,created_at desc);
alter table public.coin_transactions enable row level security;
drop policy if exists tx_own on public.coin_transactions;
create policy tx_own on public.coin_transactions for select to authenticated using(user_id=(select auth.uid()));

create table if not exists public.coin_reward_rules(key text primary key, coins int not null check(coins>=0), daily_limit int not null default 1 check(daily_limit>=0), active boolean not null default true, note text);
alter table public.coin_reward_rules enable row level security;
drop policy if exists rules_read on public.coin_reward_rules;
create policy rules_read on public.coin_reward_rules for select to authenticated using(true);
insert into public.coin_reward_rules(key,coins,daily_limit,note) values
 ('match_complete',10,10,'Finish any match'),('match_win',20,5,'Win a match'),('daily_mission',30,3,'Daily mission done'),
 ('level_up',50,50,'Reach a new level'),('achievement',40,50,'Achievement milestone'),('rewarded_ad',25,5,'Verified rewarded ad (server-confirmed only)')
 on conflict do nothing;

create table if not exists public.audit_log(id bigint generated always as identity primary key, actor uuid, action text not null, detail jsonb not null default '{}', at timestamptz not null default now());
alter table public.audit_log enable row level security;

-- internal: add or remove coins atomically, idempotent on (source,ref). Not callable by clients.
create or replace function public.wallet_apply(p_user uuid,p_type text,p_bucket text,p_coins bigint,p_source text,p_ref text) returns boolean
language plpgsql security definer set search_path=public as $$
declare ins int;
begin
 insert into public.virtual_wallets(user_id) values(p_user) on conflict do nothing;
 insert into public.coin_transactions(user_id,type,bucket,coins,source,ref_id) values(p_user,p_type,p_bucket,p_coins,p_source,p_ref) on conflict(source,ref_id) do nothing;
 get diagnostics ins=row_count; if ins=0 then return false; end if;
 update public.virtual_wallets set
  earned=earned+case when p_bucket='earned' then p_coins else 0 end,
  purchased=purchased+case when p_bucket='purchased' then p_coins else 0 end,
  total_earned=total_earned+case when p_bucket='earned' and p_coins>0 then p_coins else 0 end,
  total_purchased=total_purchased+case when p_bucket='purchased' and p_coins>0 and p_type='purchase' then p_coins else 0 end,
  total_spent=total_spent+case when p_coins<0 then -p_coins else 0 end, updated_at=now() where user_id=p_user;
 return true;
end $$;
revoke all on function public.wallet_apply(uuid,text,text,bigint,text,text) from public,anon,authenticated;

create or replace function public.my_wallet() returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce((select to_jsonb(w)-'user_id'||jsonb_build_object('balance',w.earned+w.purchased) from public.virtual_wallets w where user_id=auth.uid()),
  jsonb_build_object('earned',0,'purchased',0,'balance',0,'total_earned',0,'total_purchased',0,'total_spent',0)) $$;

-- gameplay reward: amount and daily cap come from the table, never from the client
create or replace function public.claim_reward(p_rule text,p_ref text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare r public.coin_reward_rules; uid uuid:=auth.uid(); n int;
begin
 if uid is null then raise exception 'sign in required'; end if;
 if p_rule='rewarded_ad' then raise exception 'ad rewards are granted only by the server after verification'; end if;
 select * into r from public.coin_reward_rules where key=p_rule and active; if not found then raise exception 'unknown reward'; end if;
 if length(coalesce(p_ref,''))<6 then raise exception 'reference required'; end if;
 select count(*) into n from public.coin_transactions where user_id=uid and source='reward:'||p_rule and created_at>=date_trunc('day',now());
 if n>=r.daily_limit then return jsonb_build_object('granted',false,'reason','daily limit'); end if;
 if not public.wallet_apply(uid,'earn','earned',r.coins,'reward:'||p_rule,uid::text||':'||p_ref) then return jsonb_build_object('granted',false,'reason','already claimed'); end if;
 return jsonb_build_object('granted',true,'coins',r.coins);
end $$;

create or replace function public.spend_coins(p_amount bigint,p_source text,p_ref text) returns jsonb
language plpgsql security definer set search_path=public as $$
declare w public.virtual_wallets; uid uuid:=auth.uid(); fromE bigint; fromP bigint;
begin
 if uid is null then raise exception 'sign in required'; end if; if p_amount<=0 then raise exception 'bad amount'; end if;
 select * into w from public.virtual_wallets where user_id=uid for update;
 if not found or w.earned+w.purchased<p_amount then raise exception 'not enough coins'; end if;
 fromE:=least(w.earned,p_amount); fromP:=p_amount-fromE;
 if fromE>0 then perform public.wallet_apply(uid,'spend','earned',-fromE,p_source,p_ref||':e'); end if;
 if fromP>0 then perform public.wallet_apply(uid,'spend','purchased',-fromP,p_source,p_ref||':p'); end if;
 return public.my_wallet();
end $$;
revoke all on function public.spend_coins(bigint,text,text) from public,anon; revoke all on function public.my_wallet() from public,anon; revoke all on function public.claim_reward(text,text) from public,anon;
revoke all on function public.admin_role() from public,anon;
grant execute on function public.my_wallet(),public.claim_reward(text,text),public.spend_coins(bigint,text,text),public.admin_role() to authenticated;

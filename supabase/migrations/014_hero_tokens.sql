-- 014: signed hero claims for multiplayer rooms.
-- A player asks the server for a token that says "this signed-in player owns hero X, for room R and seat id P".
-- Other players cannot trust what a peer says about itself, so each client asks the server to verify the token.
-- The signing key lives only in a table that no client role can read; it is never sent to any client.
create table if not exists public.app_secrets(name text primary key, value bytea not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated, public;
insert into public.app_secrets(name,value) values('hero_token_key', extensions.gen_random_bytes(32)) on conflict (name) do nothing;

-- internal: builds a token. Not callable by clients.
create or replace function public._hero_token(p_user uuid,p_hero text,p_room text,p_peer text,p_exp bigint) returns text language plpgsql security definer set search_path=public,extensions as $$
declare k bytea; pl text;
begin select value into k from public.app_secrets where name='hero_token_key';
 pl:=p_user::text||'|'||p_hero||'|'||p_room||'|'||p_peer||'|'||p_exp::text;
 return encode(convert_to(pl,'utf8'),'hex')||'.'||encode(extensions.hmac(convert_to(pl,'utf8'),k,'sha256'),'hex'); end $$;
revoke all on function public._hero_token(uuid,text,text,text,bigint) from public,anon,authenticated;

-- the caller's own claim: only for the signed-in player, only for a hero they own and have equipped
create or replace function public.hero_claim(p_room text,p_peer text) returns text language plpgsql security definer set search_path=public,extensions as $$
declare uid uuid:=auth.uid(); h text;
begin if uid is null then raise exception 'sign in required'; end if;
 if coalesce(length(p_room),0) not between 1 and 80 or coalesce(length(p_peer),0) not between 1 and 80 or p_room like '%|%' or p_peer like '%|%' then raise exception 'bad room'; end if;
 select item_id into h from public.equipped where user_id=uid and slot='hero';
 if h is null or not public.item_usable(uid,h) then return null; end if;
 return public._hero_token(uid,h,p_room,p_peer,extract(epoch from now())::bigint+7200); end $$;
revoke all on function public.hero_claim(text,text) from public,anon; grant execute on function public.hero_claim(text,text) to authenticated;

-- any signed-in player may ask the server whether a token is genuine for this room and seat
create or replace function public.verify_hero_claim(p_token text,p_room text,p_peer text) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare k bytea; hx text; sig text; pl text; f text[]; u uuid; i public.items;
begin if auth.uid() is null then raise exception 'sign in required'; end if;
 if p_token is null or length(p_token)>600 or position('.' in p_token)=0 then return jsonb_build_object('ok',false,'reason','malformed'); end if;
 hx:=split_part(p_token,'.',1); sig:=split_part(p_token,'.',2);
 begin pl:=convert_from(decode(hx,'hex'),'utf8'); exception when others then return jsonb_build_object('ok',false,'reason','malformed'); end;
 select value into k from public.app_secrets where name='hero_token_key';
 if encode(extensions.hmac(convert_to(pl,'utf8'),k,'sha256'),'hex')<>sig then return jsonb_build_object('ok',false,'reason','bad_signature'); end if;
 f:=string_to_array(pl,'|'); if array_length(f,1)<>5 then return jsonb_build_object('ok',false,'reason','malformed'); end if;
 if f[5]::bigint<extract(epoch from now())::bigint then return jsonb_build_object('ok',false,'reason','expired'); end if;
 if f[3]<>p_room then return jsonb_build_object('ok',false,'reason','wrong_room'); end if;
 if f[4]<>p_peer then return jsonb_build_object('ok',false,'reason','wrong_peer'); end if;
 u:=f[1]::uuid; select * into i from public.items where id=f[2] and kind='hero';
 if not found or not public.item_usable(u,f[2]) then return jsonb_build_object('ok',false,'reason','not_owned'); end if;
 return jsonb_build_object('ok',true,'user',u,'hero',i.id,'key',i.data->>'hero','name',i.name); end $$;
revoke all on function public.verify_hero_claim(text,text,text) from public,anon; grant execute on function public.verify_hero_claim(text,text,text) to authenticated;

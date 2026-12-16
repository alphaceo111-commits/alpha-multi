-- rolled-back real-database test for migration 013 (run after the migration text in one transaction; ends in an exception so nothing persists)
do $t$ declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); d uuid:=gen_random_uuid(); log text:=''; r jsonb; n int; ok boolean;
begin
 insert into auth.users(id,instance_id,aud,role,email) select x,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',x||'@t.test' from unnest(array[a,b,c,d]) x;
 insert into public.subscriptions(user_id,tier,starts_at,ends_at) values(a,'bronze',now()-interval '1 day',now()+interval '30 days'),(b,'silver',now()-interval '1 day',now()+interval '30 days'),(c,'gold',now()-interval '1 day',now()+interval '30 days');
 select count(*) into n from public.items where kind='hero' and active; log:=log||'heroes='||n||E'\n';
 select count(*) into n from public.items where kind='hero' and price_coins is not null; log:=log||'priced='||n||E'\n';
 log:=log||'tiers b/s/g='||(select count(*) from public.items where kind='hero' and vip_tier='bronze')||'/'||(select count(*) from public.items where kind='hero' and vip_tier='silver')||'/'||(select count(*) from public.items where kind='hero' and vip_tier='gold')||E'\n';
 -- bronze user
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
 r:=public.claim_hero('hero_arthur'); log:=log||'bronze claims bronze: '||(r->>'claimed')||E'\n';
 begin perform public.claim_hero('hero_phantom'); log:=log||'BAD bronze got silver'||E'\n'; exception when others then log:=log||'bronze refused silver: '||sqlerrm||E'\n'; end;
 begin perform public.claim_hero('hero_aegis'); log:=log||'BAD bronze got gold'||E'\n'; exception when others then log:=log||'bronze refused gold: '||sqlerrm||E'\n'; end;
 begin perform public.buy_item('hero_arthur'); log:=log||'BAD bought'||E'\n'; exception when others then log:=log||'coin purchase refused: '||sqlerrm||E'\n'; end;
 r:=public.equip_item('hero','hero_arthur'); log:=log||'equipped='||(r->>'hero')||E'\n';
 r:=public.claim_hero('hero_arthur'); log:=log||'second claim already='||(r->>'already')||E'\n';
 begin perform public.claim_hero('hero_nope'); exception when others then log:=log||'unknown refused: '||sqlerrm||E'\n'; end;
 reset role;
 -- silver user claims silver and bronze, not gold
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
 perform public.claim_hero('hero_victor'); perform public.claim_hero('hero_frost');
 begin perform public.claim_hero('hero_titan'); log:=log||'BAD silver got gold'||E'\n'; exception when others then log:=log||'silver refused gold'||E'\n'; end;
 reset role;
 -- gold user claims every hero
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',c,'role','authenticated')::text,true);
 perform public.claim_hero(id) from public.items where kind='hero'; reset role;
 select count(*) into n from public.inventory where user_id=c and source='vip_claim'; log:=log||'gold owns '||n||E'\n';
 -- no VIP at all
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',d,'role','authenticated')::text,true);
 begin perform public.claim_hero('hero_eren'); log:=log||'BAD no vip'||E'\n'; exception when others then log:=log||'no VIP refused'||E'\n'; end; reset role;
 -- anon cannot claim
 set local role anon; begin perform public.claim_hero('hero_eren'); log:=log||'BAD anon'||E'\n'; exception when others then log:=log||'anon refused'||E'\n'; end; reset role;
 -- PERMANENT: expire gold and bronze VIP, ownership must survive
 update public.subscriptions set ends_at=now()-interval '1 minute' where user_id in(a,c);
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
 log:=log||'after expiry bronze user hero='||coalesce(public.my_cosmetics()->>'hero','NONE')||' tier='||coalesce(public.my_cosmetics()->>'tier','none')||E'\n'; reset role;
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',c,'role','authenticated')::text,true);
 r:=public.equip_item('hero','hero_titan'); log:=log||'expired gold still equips titan='||(r->>'hero')||E'\n';
 begin perform public.claim_hero('hero_aegis'); exception when others then log:=log||'expired gold cannot claim NEW: '||sqlerrm||E'\n'; end; reset role;
 -- other player sees it
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
 log:=log||'public_cosmetics shows='||(public.public_cosmetics(array[c])->0->>'hero')||E'\n'; reset role;
 -- cannot equip unowned
 set local role authenticated; perform set_config('request.jwt.claims',json_build_object('sub',d,'role','authenticated')::text,true);
 begin perform public.equip_item('hero','hero_titan'); log:=log||'BAD equip unowned'||E'\n'; exception when others then log:=log||'equip unowned refused'||E'\n'; end; reset role;
 -- wallet data untouched
 log:=log||'txns='||(select count(*) from public.coin_transactions where user_id in(a,b,c,d))||E'\n';
 raise exception E'RESULT\n%',log;
end $t$;

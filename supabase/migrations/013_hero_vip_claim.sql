-- 013: the 14-hero collection is claimed through VIP and owned permanently.
-- Bronze: Arthur, Eren, Victor, Ji-Hoon. Silver: Iron Phantom, Vortex Queen, Crimson Ronin, Solar Reaper. Gold: the other six.
-- Legacy ids are kept: phantom=Iron Phantom, frost=Vortex Queen, nova=Solar Reaper, cyberwolf=Crimson Ronin.
-- No hero has been bought or equipped yet (checked 2026-12-15), so no player data changes. Wallets, transactions and other products are untouched.
update public.items set name='Iron Phantom',descr='Gunmetal armour with a teal faceplate and drifting phantom wisps. Silver VIP.',vip_tier='silver',price_coins=null,included=false,rarity='epic',sort=205 where id='hero_phantom';
update public.items set name='Vortex Queen',descr='Crowned sorceress in a violet gown, circled by spinning vortex rings. Silver VIP.',vip_tier='silver',price_coins=null,included=false,rarity='epic',sort=206 where id='hero_frost';
update public.items set name='Solar Reaper',descr='Black and gold armour, sun halo and a blazing scythe. Silver VIP.',vip_tier='silver',price_coins=null,included=false,rarity='epic',sort=207 where id='hero_nova';
update public.items set name='Crimson Ronin',descr='Masterless warrior in a straw hat with a katana and crimson sash. Silver VIP.',vip_tier='silver',price_coins=null,included=false,rarity='epic',sort=208 where id='hero_cyberwolf';
update public.items set vip_tier='gold',price_coins=null,included=false,sort=300+sort-100 where id in('hero_aegis','hero_storm','hero_sentinel','hero_mystic','hero_shadow','hero_titan');
update public.items set descr=replace(descr,' Included with Gold VIP.','')||' Gold VIP.' where id in('hero_aegis','hero_storm','hero_sentinel','hero_mystic','hero_shadow') and descr not like '%Gold VIP.';
update public.items set descr='Colossal golden war armour. Gold VIP.' where id='hero_titan';
insert into public.items(id,kind,name,descr,price_coins,vip_tier,included,rarity,active,sort,data) values
('hero_arthur','hero','Arthur Blackwood','Gentleman in a long coat and top hat, cane in hand. Bronze VIP.',null,'bronze',false,'rare',true,201,'{"hero":"arthur"}'),
('hero_eren','hero','Eren Karahan','Street runner in an orange hoodie and a cream scarf. Bronze VIP.',null,'bronze',false,'rare',true,202,'{"hero":"eren"}'),
('hero_victor','hero','Victor Kane','Field veteran with a beret, goggles and a utility vest. Bronze VIP.',null,'bronze',false,'rare',true,203,'{"hero":"victor"}'),
('hero_ji','hero','Ji-Hoon Park','Tech whiz with headphones and a hovering drone. Bronze VIP.',null,'bronze',false,'rare',true,204,'{"hero":"ji"}')
on conflict (id) do nothing;

-- ownership is permanent: a hero is usable when the player owns it, whatever their VIP is now. Tier is checked only when claiming.
create or replace function public.item_usable(p_user uuid, p_item text) returns boolean language plpgsql stable security definer set search_path=public as $$
declare i public.items;
begin select * into i from public.items where id=p_item; if not found then return false; end if;
 if i.kind='hero' then return exists(select 1 from public.inventory where user_id=p_user and item_id=p_item); end if;
 if i.vip_tier is not null and public.tier_rank(public.active_tier(p_user))<public.tier_rank(i.vip_tier) then return false; end if;
 if i.included then return true; end if;
 return exists(select 1 from public.inventory where user_id=p_user and item_id=p_item); end $$;

create or replace function public.claim_hero(p_item text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); i public.items; have text;
begin if uid is null then raise exception 'sign in required'; end if;
 select * into i from public.items where id=p_item and kind='hero' and active;
 if not found or i.vip_tier is null then raise exception 'not a claimable hero'; end if;
 if exists(select 1 from public.inventory where user_id=uid and item_id=p_item) then return jsonb_build_object('claimed',true,'already',true); end if;
 have:=public.active_tier(uid);
 if public.tier_rank(have)<public.tier_rank(i.vip_tier) then raise exception 'needs an active % VIP or higher',i.vip_tier; end if;
 insert into public.inventory(user_id,item_id,source) values(uid,p_item,'vip_claim') on conflict do nothing;
 return jsonb_build_object('claimed',true,'already',false,'hero',p_item); end $$;
revoke all on function public.claim_hero(text) from public,anon; grant execute on function public.claim_hero(text) to authenticated;

-- heroes cannot be bought with coins: every hero has price_coins null, and the existing buy_item already refuses unpriced items ('not for sale'). Wallet code is untouched.

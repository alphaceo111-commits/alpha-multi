-- 012: hero costumes as a new item kind (applied to the live backend; rules tested in a rolled-back run)
alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check check (kind = any (array['part','frame','theme','emote','hero']));
alter table public.items drop constraint if exists items_rarity_check;
alter table public.items add constraint items_rarity_check check (rarity = any (array['common','rare','epic','legendary','mythic']));
alter table public.equipped drop constraint if exists equipped_slot_check;
alter table public.equipped add constraint equipped_slot_check check (slot = any (array['frame','theme','emote','hero']));

insert into public.items(id,kind,name,descr,price_coins,vip_tier,included,rarity,active,sort,data) values
('hero_sentinel','hero','Sentinel','Hexagon-shield guardian in deep blue and steel.',2500,null,false,'rare',true,101,'{"hero":"sentinel"}'),
('hero_cyberwolf','hero','Cyber Wolf','Steel wolf helm with a glowing cyan core and tail.',3000,null,false,'rare',true,102,'{"hero":"cyberwolf"}'),
('hero_frost','hero','Frost Reign','Living ice armour with a crown of crystals.',3000,null,false,'rare',true,103,'{"hero":"frost"}'),
('hero_storm','hero','Stormborn','Silver-haired storm caller crackling with lightning.',5000,null,false,'epic',true,104,'{"hero":"storm"}'),
('hero_mystic','hero','Mystic','Hooded arcane robe with a floating violet orb.',5000,null,false,'epic',true,105,'{"hero":"mystic"}'),
('hero_nova','hero','Nova Blaze','Flame-crowned fighter in molten red.',5000,null,false,'epic',true,106,'{"hero":"nova"}'),
('hero_phantom','hero','Phantom Rush','Black speed suit with golden lightning lines.',5000,null,false,'epic',true,107,'{"hero":"phantom"}'),
('hero_aegis','hero','Aegis Prime','Crimson and gold power armour with a glowing core.',9000,null,false,'legendary',true,108,'{"hero":"aegis"}'),
('hero_shadow','hero','Shadow Vex','Horned night stalker in violet-black. Included with Gold VIP.',null,'gold',true,'legendary',true,109,'{"hero":"shadow"}'),
('hero_titan','hero','Titan Forge','Colossal golden war armour. Needs Gold VIP to buy.',18000,'gold',false,'mythic',true,110,'{"hero":"titan"}')
on conflict (id) do nothing;

create or replace function public.equip_item(p_slot text, p_item text) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); i public.items;
begin if uid is null then raise exception 'sign in required'; end if; if p_slot not in('frame','theme','emote','hero') then raise exception 'bad slot'; end if;
 if p_item is null then delete from public.equipped where user_id=uid and slot=p_slot; return public.my_cosmetics(); end if;
 select * into i from public.items where id=p_item; if not found or i.kind<>p_slot then raise exception 'wrong item'; end if;
 if not public.item_usable(uid,p_item) then raise exception 'you do not have this item'; end if;
 insert into public.equipped(user_id,slot,item_id) values(uid,p_slot,p_item) on conflict(user_id,slot) do update set item_id=excluded.item_id;
 return public.my_cosmetics(); end $$;

create or replace function public.my_cosmetics() returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('tier',public.active_tier(auth.uid()),
  'frame',(select e.item_id from public.equipped e where e.user_id=auth.uid() and e.slot='frame' and public.item_usable(auth.uid(),e.item_id)),
  'hero',(select e.item_id from public.equipped e where e.user_id=auth.uid() and e.slot='hero' and public.item_usable(auth.uid(),e.item_id)),
  'theme',(select jsonb_build_object('id',i.id,'data',i.data) from public.equipped e join public.items i on i.id=e.item_id where e.user_id=auth.uid() and e.slot='theme' and public.item_usable(auth.uid(),e.item_id)),
  'emote',(select jsonb_build_object('id',i.id,'data',i.data) from public.equipped e join public.items i on i.id=e.item_id where e.user_id=auth.uid() and e.slot='emote' and public.item_usable(auth.uid(),e.item_id))) $$;

create or replace function public.public_cosmetics(p_ids uuid[]) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',u,'tier',public.active_tier(u),'frame',(select e.item_id from public.equipped e where e.user_id=u and e.slot='frame' and public.item_usable(u,e.item_id)),'hero',(select e.item_id from public.equipped e where e.user_id=u and e.slot='hero' and public.item_usable(u,e.item_id)))),'[]'::jsonb)
 from unnest((select coalesce(p_ids[1:40],'{}'))) as u $$;

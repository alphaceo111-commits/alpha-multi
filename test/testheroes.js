const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};
const p=await ctx.newPage();let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
const H=[['hero_sentinel','Sentinel','rare',null,'silver'],['hero_aegis','Aegis Prime','legendary',null,'gold'],['hero_titan','Titan Forge','mythic',18000,'gold'],['hero_shadow','Shadow Vex','legendary',null,'gold']];
let bal=3000,owned=new Set(),hero=null,calls=[];
await p.route(/supabase\.co/,async r=>{const req=r.request(),u=req.url(),m=req.method();const j=o=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
 const n=(u.match(/rpc\/(\w+)/)||[])[1];let body={};try{body=JSON.parse(req.postData()||'{}')}catch(e){}if(n)calls.push([n,body]);
 if(n==='my_wallet')return j({balance:bal,earned:0,purchased:0});if(n==='vip_status')return j({active:true,tier:'silver',ends_at:new Date(Date.now()+864e5).toISOString()});if(n==='shop_status')return j({sales_open:false,role:null});
 if(n==='my_cosmetics')return j({tier:null,frame:null,theme:null,emote:null,hero});if(n==='daily_status')return j({can_claim:false,streak:1});
 if(n==='catalog')return j(H.map(([id,name,rarity,price,vip])=>({id,kind:'hero',slot:null,value:null,name,descr:name+' costume.',price,vip_tier:vip||null,rarity,data:{hero:id.slice(5)},owned:owned.has(id),usable:owned.has(id),equipped:hero===id})));
 if(n==='claim_hero'){const t={hero_sentinel:'silver'}[body.p_item]||'gold';if(t==='gold')return r.fulfill({status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({message:'needs an active gold VIP or higher'})});owned.add(body.p_item);return j({claimed:true})}
 if(n==='buy_item'){if(bal<2500)return r.fulfill({status:400,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({message:'not enough coins'})});owned.add(body.p_item);bal-=2500;return j({balance:bal})}
 if(n==='equip_item'){hero=body.p_item;return j({tier:null,frame:null,theme:null,emote:null,hero})}
 if(n==='fix_character')return j(me.character);if(n==='app_update_config')return j({enabled:false,latest_code:0});if(n==='my_notif_prefs')return j({});
 if(u.includes('/profiles'))return j([me]);if(u.includes('/products'))return j([]);return j([])});
await p.addInitScript(m=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m))},me);
await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(4500);
// all fourteen designs draw without errors and look different
const sheet=await p.evaluate(()=>{const ids=Object.keys(AM_HERO),urls=ids.map(k=>amShot(Object.assign({},amUser.character,{hero:k}),'full',.35));const plain=amShot(amUser.character,'full',.35);const box=document.createElement('div');box.id='sheet';box.style.cssText='position:fixed;inset:0;z-index:99999;background:#0b0e1c;display:grid;grid-template-columns:repeat(5,1fr);gap:2px;overflow:auto';for(const u of urls){const i=new Image();i.src=u;i.style.width='100%';box.append(i)}document.body.append(box);return{n:ids.length,distinct:new Set([...urls,plain]).size}});
ok(sheet.n===14&&sheet.distinct===15,'fourteen hero designs render and each differs from the others and from the plain character');await p.setViewportSize({width:1000,height:420});await p.waitForTimeout(500);await p.screenshot({path:'test-out/heroes-sheet.png'});await p.setViewportSize({width:360,height:780});await p.evaluate(()=>document.getElementById('sheet').remove());
// shop
await p.evaluate(()=>{view='profile';render()});await p.waitForTimeout(700);const plainPortrait=await p.evaluate(()=>amPortrait);
await p.evaluate(()=>walOpen('shop'));await p.waitForTimeout(900);await p.tap('[data-wal=filter][data-k=hero]');await p.waitForTimeout(500);
ok(await p.locator('.icard').count()===4&&await p.locator('.icard img.hero-pic').count()===4,'Heroes filter shows the four heroes with full-body pictures');
ok((await p.textContent('.icard.r-mythic')).includes('Titan Forge')&&await p.locator('.icard.r-mythic').count()===1,'mythic rarity has its own style');
await p.tap('.icard:has-text("Sentinel") .iprev');await p.waitForTimeout(500);const img1=await p.getAttribute('.prev .hero-pic','src');ok((await p.textContent('.prev')).includes('rare'),'preview opens with the rarity');
await p.tap('[data-wal=turn]');await p.waitForTimeout(500);ok(await p.getAttribute('.prev .hero-pic','src')!==img1,'Turn shows the back of the hero');
await p.tap('.prev [data-wal=claim]');await p.waitForTimeout(900);ok(calls.some(c=>c[0]==='claim_hero'&&c[1].p_item==='hero_sentinel')&&!calls.some(c=>c[0]==='buy_item'),'claiming calls claim_hero, never buy_item');
ok(await p.locator('.prev [data-wal=equip]').count()===1,'after claiming the button becomes Equip');
await p.tap('.prev [data-wal=equip]');await p.waitForTimeout(1200);ok(calls.some(c=>c[0]==='equip_item'&&c[1].p_slot==='hero'&&c[1].p_item==='hero_sentinel'),'equipping asks the server for the hero slot');
ok(await p.evaluate(()=>amMyLook().hero)==='sentinel','my look now wears Sentinel');
ok(await p.evaluate(p0=>amPortrait!==p0,plainPortrait),'my portrait picture changed to the hero');
await p.tap('.prev [data-wal=closeprev]').catch(()=>{});
// poor player cannot buy another
await p.evaluate(()=>{WAL.prev=null;walPaint()});await p.tap('.icard:has-text("Aegis Prime") .iprev');await p.waitForTimeout(400);ok(await p.locator('.prev [data-wal=buy],.prev [data-wal=claim]').count()===0&&(await p.textContent('.prev')).includes('Gold'),'a Silver VIP sees a Gold hero as locked (no Claim, no Buy)');
await p.tap('.prev [data-wal=closeprev]');await p.tap('.icard:has-text("Titan Forge") .iprev');await p.waitForTimeout(400);ok((await p.textContent('.prev')).includes('Gold')&&await p.locator('.prev [data-wal=buy]').count()===0,'Titan Forge shows it needs Gold VIP and cannot be bought without it');
await p.screenshot({path:'test-out/heroes-preview.png'});
// profile 3D
await p.evaluate(()=>{document.getElementById('shop')&&document.getElementById('shop').remove();view='profile';render()});await p.waitForTimeout(1200);
ok(await p.locator('#am-3d').count()===1,'profile 3D view still mounts with a hero equipped');await p.screenshot({path:'test-out/heroes-profile.png'});
// unequip
await p.evaluate(()=>walOpen('items'));await p.waitForTimeout(700);await p.tap('[data-wal=unequip]');await p.waitForTimeout(900);ok(calls.some(c=>c[0]==='equip_item'&&c[1].p_item===null),'unequip clears the hero on the server');
console.log(fails?'FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0)})();

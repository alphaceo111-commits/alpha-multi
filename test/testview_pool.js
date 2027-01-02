const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
async function pg(init,vp){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});r.fulfill({status:200,contentType:'application/json',headers:h,body:'{}'})});
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());
 if(init)await p.addInitScript(init);await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.amReady===true,{timeout:20000});await p.waitForFunction(()=>!document.querySelector('#gate'),null,{timeout:10000});return p}
const L={width:800,height:360};
const sess="localStorage.setItem('am-session',JSON.stringify({access:'t',refresh:'r',until:Date.now()+3600000,id:'u1',email:'me@example.invalid'}));localStorage.setItem('am-account',JSON.stringify({id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Zelalem',character:{},xp:0}));";
let p=await pg(new Function(sess),L);await p.waitForTimeout(20000);await p.locator('[data-lobby="map"]').first().click();await p.waitForFunction(()=>AMCITY.on,null,{timeout:60000});await p.evaluate(()=>document.querySelector('#ct-skip')?.click());await p.waitForFunction(()=>AMCITY.mode()==='play',null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(600);
p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver|Failed to load/.test(m.text()))console.log('C',m.text().slice(0,200))});
let f=0;const ok=(c,m,d='')=>{console.log(c?'PASS':'FAIL',m,d?'| '+d:'');if(!c)f++};
const tp=(x,z)=>p.evaluate(([x,z])=>{AMCITY.pl().position.set(x,0,z)},[x,z]);
const act=async()=>{await p.evaluate(()=>document.querySelector('#ct-act').dispatchEvent(new Event('pointerdown',{bubbles:true})));await p.waitForTimeout(900)};
const back=async()=>{for(let k=0;k<4&&await p.evaluate(()=>AMCITY.mode()==='clubgame');k++){await p.evaluate(()=>amBack());await p.waitForTimeout(500)}};
for(const [club,game] of [['pool','pool']]){
 await p.evaluate(k=>AMCITY.enter(k),club);await p.waitForTimeout(3500);
 const npcs=await p.evaluate(()=>AMCITY.inn().npc.map(o=>({n:o.name,l:o.level,t:o.table,x:o.x,z:o.z})));
 ok(npcs.length>=2,club+': '+npcs.length+' AI players seated ('+npcs.map(o=>o.n+':'+o.l).join(', ')+')');
 const o=npcs[0];await tp(o.x+(o.x>0?-5:5),o.z+3);await p.waitForTimeout(1200);
 const t=await p.evaluate(()=>document.querySelector('#ct-toast').textContent);ok(/AI\)/.test(t)&&/best enough/.test(t),club+': AI greets: '+t);
 const seat=await p.evaluate(()=>{const I=AMCITY.inn();const s=I.seats.find(s=>!s.npc);return{x:s.x,z:s.z,t:s.table,face:s.face}});
 await tp(seat.x-Math.sin(seat.face)*1.5,seat.z-Math.cos(seat.face)*1.5);await p.waitForTimeout(900);
 ok(/SIT AT/.test(await p.evaluate(()=>document.querySelector('#ct-near').textContent)),club+': sit prompt');
 await act();ok(/SEATED/.test(await p.evaluate(()=>document.querySelector('#ct-near').textContent)),club+': seated at the table');
 await act();await p.waitForTimeout(1500);
 const mounted=await p.evaluate(()=>{const f=document.querySelector('#ct-gameframe'),g=document.querySelector('#ct-gamestage');return{on:AMCITY.on,mode:AMCITY.mode(),frame:!!f,stage:!!g,engine:!!(g&&g.querySelector('.ch3,canvas,button')),html:g?g.innerHTML.slice(0,180):''}});ok(mounted.on&&mounted.mode==='clubgame'&&mounted.frame&&mounted.stage&&mounted.engine,club+': Play opens the real game inside the building while keeping the city active',JSON.stringify(mounted));
 await p.evaluate(()=>{const b=document.querySelector('#ct-gamestage button,.pl-hud button');});
 await p.waitForTimeout(2500);
 // start a match if the setup screen is showing
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Rack them up/.test(b.textContent));b&&b.click()});await p.waitForTimeout(3000);
 console.log('host',await p.evaluate(()=>!!window.amActiveGameHost),await p.evaluate(()=>AMCITY.mode()),await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetWidth).map(b=>b.textContent.trim().slice(0,14)).join('|')));
 const pos=()=>p.evaluate(()=>{const c=window.amActiveGameHost.camera;return[c.position.x,c.position.y,c.position.z].map(v=>+v.toFixed(2))});
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const tap=async()=>{const r=await p.locator('[data-p=view]').first().boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(2600)};
 const s0=await pos();const r0=await p.locator('[data-p=view]').first().boundingBox();console.log('btn',JSON.stringify(r0),await p.evaluate(([x,y])=>{const t=document.elementFromPoint(x,y);return t&&(t.id||t.className||t.tagName)+':'+t.textContent.slice(0,20)},[r0.x+r0.width/2,r0.y+r0.height/2]));await tap();console.log('after tap host',await p.evaluate(()=>!!window.amActiveGameHost),await p.evaluate(()=>AMCITY.mode()));const s1=await pos();ok(dist(s0,s1)>1,'pool in the city: first tap moves the camera '+JSON.stringify([s0,s1]));
 await tap();const s2=await pos();ok(dist(s1,s2)>1,'second tap moves it again');
 await tap();const s3=await pos();ok(dist(s0,s3)<.6,'third tap is back at the seat view '+JSON.stringify(s3));
 ok(await p.evaluate(()=>!!window.amActiveGameHost&&!!document.querySelector('.pl-hud')),'match still running');
}
console.log(f?'FAILED':'ALL PASSED');await b.close();process.exit(f?1:0)})();

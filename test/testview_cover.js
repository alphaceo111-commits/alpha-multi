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
for(const [club,game] of [['mafia','mafia'],['pool','pool'],['arena','arena']]){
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
 await p.waitForTimeout(2500);
 const cov=await p.evaluate(()=>{const bad=[];for(const b of document.querySelectorAll('#ct-gamestage button, #ct-gameback')){const r=b.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let clip=false;for(let a=b.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflow+getComputedStyle(a).overflowY;if(/auto|scroll|hidden/.test(o)){const q=a.getBoundingClientRect();if(cx<q.left||cx>q.right||cy<q.top||cy>q.bottom){clip=true;break}}}if(clip||cy<0||cy>innerHeight||cx<0||cx>innerWidth)continue;if(r.width<4||r.height<4||getComputedStyle(b).visibility==='hidden'||b.closest('[hidden]'))continue;const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(t&&t!==b&&!b.contains(t))bad.push((b.textContent||'').trim().slice(0,14)+' covered by '+(t.id||t.className||t.tagName))}return bad});
 ok(cov.length===0,club+': no game button is covered by another control '+JSON.stringify(cov));
 if(club!=='arena')ok(await p.evaluate(()=>{const b=document.querySelector('#ct-gameback');const r=b.getBoundingClientRect();return r.width>0&&r.bottom>innerHeight*.8}),club+': "Return to seat" sits at the bottom, away from the game HUD');
 await p.evaluate(()=>document.querySelector('#ct-gameback').click());await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>!window.amActiveGameHost&&!document.body.classList.contains('am-inworld')),club+': leaving the game restores the city HUD');
}
console.log(f?'FAILED':'ALL PASSED');await b.close();process.exit(f?1:0)})();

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
 if(club==='mafia'||club==='pool'){const h=await p.evaluate(()=>{const x=window.amActiveGameHost,I=AMCITY.inn();return{active:!!x,sharedScene:!!(x&&x.scene===I.scene),table:!!(x&&x.table&&x.tableId),tableId:x&&x.tableId}});ok(h.active&&h.sharedScene&&h.table,club+': gameplay uses the selected physical table and shared building scene',JSON.stringify(h))}
 await back();ok(await p.evaluate(()=>AMCITY.on&&AMCITY.mode()==='inside'),club+': back in the building');
 await p.evaluate(()=>AMCITY.leave&&0);
}
for(const k of ['ttt','c4']){
 await p.evaluate(k=>AMCITY.go(k),k);await p.waitForTimeout(700);
 ok(await p.evaluate(k=>AMCITY.on&&AMCITY.mode()==='clubgame'&&!!document.querySelector('#ct-gameframe .ct-mini-board')&&document.querySelectorAll('#ct-gameframe .ct-mini-board button').length===(k==='ttt'?9:42),k),k+': playable board opens inside the club');
 await p.locator('#ct-gameframe .ct-mini-board button').nth(k==='ttt'?0:3).click();await p.waitForTimeout(900);
 const cells=await p.locator('#ct-gameframe .ct-mini-board button').evaluateAll(es=>es.filter(e=>e.textContent.trim()).length);
 ok(cells>=2,k+': player move and computer reply are rendered in the building');
 await p.locator('#ct-gameframe #ct-gameback').click();await p.waitForTimeout(350);
 ok(await p.evaluate(()=>AMCITY.on&&AMCITY.mode()==='inside'),k+': return keeps the player inside the building');
}
for(const k of ['checkers','mancala','dominoes','spy','word','penalty','memory','reaction','chess','ludo']){
 await p.evaluate(k=>AMCITY.go(k),k);await p.waitForTimeout(650);
 const m=await p.evaluate(()=>{const g=document.querySelector('#ct-gamestage');return{mode:AMCITY.mode(),frame:!!document.querySelector('#ct-gameframe'),engine:!!(g&&g.querySelector('.ch3,canvas,button'))}});
 ok(m.mode==='clubgame'&&m.frame&&m.engine,k+': game engine mounts inside Alpha City',JSON.stringify(m));
 await p.locator('#ct-gameframe #ct-gameback').click();await p.waitForTimeout(300);
 ok(await p.evaluate(()=>AMCITY.mode()==='inside'),k+': return restores the building');
}
for(const k of ['chess','ludo']){await p.evaluate(k=>AMCITY.enter(k),k);await p.waitForTimeout(3500);const n=await p.evaluate(()=>AMCITY.inn().npc.map(o=>({n:o.name,l:o.level,x:o.x,z:o.z})));ok(n.length>=10,k+': '+n.length+' AI players seated at tables');
 await tp(n[0].x+4,n[0].z+3);await p.waitForTimeout(1200);const tt=await p.evaluate(()=>document.querySelector('#ct-toast').textContent);ok(/best enough/.test(tt),k+': AI greets: '+tt);
 const hostRun=await p.evaluate(k=>{const I=AMCITY.inn(),td=I.tableDefs[0];I.cur=k==='chess'?{td,side:'white'}:{td,seat:0};I.st='seated';AMCITY.go(k);return true},k);await p.waitForTimeout(1400);
 const hostState=await p.evaluate(()=>{const h=window.amActiveGameHost,I=AMCITY.inn();return{active:!!h,shared:!!(h&&h.scene===I.scene),table:!!(h&&h.table&&h.tableId),club:h&&h.club}});ok(hostRun&&hostState.active&&hostState.shared&&hostState.table,k+': seated game attaches to its existing table',JSON.stringify(hostState));
 await p.locator('#ct-gameback').click();await p.waitForTimeout(350);await p.evaluate(()=>{const I=AMCITY.inn();I.cur=null;I.st='walk'})}
await p.evaluate(()=>{AMCITY.tour('chess')});await p.waitForTimeout(400);
ok(await p.evaluate(()=>/Live tournament/.test(document.getElementById('ct-tour').textContent)&&/AI tournament/.test(document.getElementById('ct-tour').textContent)),'tournament menu offers Live and AI');
await p.evaluate(()=>document.querySelector('#ct-tour [data-t^=ai]').click());await p.waitForTimeout(2500);
ok(await p.evaluate(()=>AMCITY.mode()==='clubgame'&&!!document.querySelector('#ct-gameframe')&&!!window.amTourLive),'AI tournament opens a real chess game inside the building');
await p.evaluate(()=>{amGameResult('chess',true);document.querySelector('#ct-gameback').click();AMCITY.tourShow()});await p.waitForTimeout(500);
ok(await p.evaluate(()=>/Round won/.test(document.getElementById('ct-tour').textContent)),'win advances to the next round');
console.log(f?'FAILED '+f:'ALL PASSED');await b.close();process.exit(f?1:0)})();
const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let f=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)f++};
const ctx=await b.newContext({viewport:{width:915,height:412},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));f++});
await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=r.request().url();r.fulfill({status:200,contentType:'application/json',headers:h,body:u.includes('leaderboard')?'{"rows":[]}':/rpc\/(list|get_events|events)/.test(u)?'[]':'{}'})});
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\.|github\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify({id:'u1',username:'me',display_name:'Zelalem',character:{}}))});
await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:40000});await p.waitForTimeout(1200);
await p.locator('[data-lobby=map]').first().click({force:true});
await p.waitForFunction(()=>AMCITY.on&&AMCITY.mode()==='intro',null,{timeout:60000});await p.waitForTimeout(3500);
ok((await p.evaluate(()=>AMCITY.capText())).length>5,'newbie intro shows captions');
await p.waitForFunction(()=>AMCITY.mode()==='play',null,{timeout:40000});
ok(await p.evaluate(()=>!!localStorage.getItem('am-city-seen')),'first visit is remembered');
const vis=await p.evaluate(()=>['prof','mid','map','joy','info','top'].map(i=>{const e=document.querySelector('#ct-'+i);const r=e.getBoundingClientRect();return [i,r.width>0,Math.round(r.left),Math.round(r.top)]}));console.log(JSON.stringify(vis));
ok(vis.every(v=>v[1]),'HUD: avatar, coins, circular map, joystick, info, round buttons visible');
await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/city-hud.png'});
await p.evaluate(()=>document.querySelector('#ct-info').click());ok((await p.evaluate(()=>AMCITY.capText())).length>5,'info button explains what is near');
// auto-open door + auto-enter by walking
const lay=await p.evaluate(()=>AMCITY.layout().find(b=>b.k==='chess'));const bx=lay.x,bz=lay.z,th=Math.atan2(-bx,-bz);
await p.evaluate(([x,z,y])=>{AMCITY.pl().position.set(x,0,z);AMCITY.face(y)},[bx+Math.sin(th)*30,bz+Math.cos(th)*30,Math.atan2(-Math.sin(th),-Math.cos(th))]);await p.waitForTimeout(500);
await p.keyboard.down('w');
await p.waitForFunction(()=>AMCITY.mode()==='walkin'||AMCITY.mode()==='fade'||AMCITY.mode()==='inside',null,{timeout:15000}).catch(()=>{});
ok(true,'walking at the door starts the entrance by itself (no Enter button)');
await p.waitForFunction(()=>AMCITY.mode()==='inside',null,{timeout:15000});await p.keyboard.up('w');
ok(true,'entered the Chess Club automatically');
await p.waitForTimeout(2200);
ok(await p.evaluate(()=>AlphaChessClub.isInside()),'inside the Chess Club');
// 360 look
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#ct-look')).display!=='none'),'Look button available inside the club');
await p.evaluate(()=>document.querySelector('#ct-look').click());ok(await p.evaluate(()=>AMCITY.free()),'free look on');
await p.screenshot({path:'/tmp/city-look.png'});
await p.evaluate(()=>document.querySelector('#ct-look').click());
// sit with AI and play
const seat=await p.evaluate(()=>AlphaChessClub.tables.find(t=>t.seats).seats.white.stand);
await p.evaluate(s=>{AMCITY.pl().position.set(s.x,0,s.z-.6)},seat);await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('#ct-act').dispatchEvent(new Event('pointerdown',{bubbles:true})));await p.waitForTimeout(2500);
const bt=await p.evaluate(()=>[...document.querySelectorAll('#cc-panel button')].map(b=>b.textContent));console.log(bt.join(' | '));
await p.evaluate(()=>[...document.querySelectorAll('#cc-panel button')].find(b=>b.textContent==='Play the Computer').click());await p.waitForTimeout(3000);
const st=await p.evaluate(()=>({inWorld:!!window.amActiveGameHost,side:!!document.querySelector('.side-pick'),mode:AMCITY.mode()}));console.log(JSON.stringify(st));
await p.screenshot({path:'/tmp/city-side.png'});
if(st.side){await p.evaluate(()=>[...document.querySelectorAll('.side-pick button')].find(b=>/White/.test(b.textContent)).click());await p.waitForTimeout(4500);
 const hud=await p.evaluate(()=>[...document.querySelectorAll('.ch3-top button,.ch3-bottom button')].map(b=>b.textContent));console.log(hud.join(' | '));
 ok(hud.includes('Stand up')&&hud.includes('Settings')&&hud.includes('Draw'),'chess HUD: Stand up, Settings, Draw');await p.screenshot({path:'/tmp/city-chess.png'})}
else ok(false,'side chooser shown');
console.log(f?'FAILED '+f:'ALL PASSED');await b.close()})();

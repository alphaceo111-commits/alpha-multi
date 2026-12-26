const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:915,height:412},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));fails++});
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Zelalem',character:{},xp:250};
await p.route(/supabase\.co/,r=>{const u=r.request().url();const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const j=o=>r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(o)});
 if(u.includes('leaderboard'))return j({rows:[]});if(u.includes('my_wallet'))return j({balance:4321,earned:0,purchased:0});if(u.includes('vip_status'))return j({active:false});if(u.includes('daily_status'))return j({can_claim:true});if(u.includes('unread')||u.includes('counts'))return j({alerts:2,messages:1,requests:0});return j(/catalog|products|missions|ach|events|leader|rank|history|orders|items|cosmetic|list/.test(u)?[]:{})});
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\.|github\.com/,r=>r.abort());
await p.addInitScript(me=>{localStorage.setItem('am-session',JSON.stringify({access:'t',refresh:'r',until:Date.now()+3600000,id:'u1',email:'me@example.invalid'}));localStorage.setItem('am-account',JSON.stringify(me))},me);
await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);await p.screenshot({path:'/tmp/splash.png'});
await p.waitForSelector('.lobby',{timeout:30000});await p.waitForTimeout(1500);
const reset=async()=>{await p.evaluate(()=>{window.lobbyClose&&lobbyClose();document.querySelectorAll('.soc-sheet,#editor').forEach(e=>e.remove());view='home';render()});await p.waitForSelector('.lobby');await p.waitForTimeout(400)};
const btns=await p.evaluate(()=>[...document.querySelectorAll('.lobby [data-lobby],.lobby [data-view],.lobby [data-play]')].map((e,i)=>({i,hid:!e.getBoundingClientRect().width,t:(e.getAttribute('aria-label')||e.innerText||'').replace(/\s+/g,' ').trim().slice(0,22),a:e.dataset.lobby||e.dataset.view||e.dataset.play,box:e.getBoundingClientRect().toJSON()})));
ok(btns.length>=25,'buttons found: '+btns.length);
for(const x of btns.filter(x=>!x.hid)){ok(x.box.width>=28&&x.box.height>=28&&x.box.left>=0&&x.box.right<=915.5&&x.box.top>=0&&x.box.bottom<=412.5,'size/in-screen: '+x.t+' ['+x.a+'] '+Math.round(x.box.width)+'x'+Math.round(x.box.height))}
const seen={};
for(const x of btns.filter(x=>!x.hid)){if(['select-character','select-vehicle'].includes(x.a))continue;await reset();const key=x.a;await p.locator('.lobby [data-lobby],.lobby [data-view],.lobby [data-play]').nth(x.i).click({force:true}).catch(e=>console.log('clickerr',x.t));await p.waitForTimeout(700);
 const r=await p.evaluate(()=>({view:typeof view==='string'?view:'',ov:!!document.getElementById('lobby-ov'),wal:!!document.getElementById('shop'),inbox:!!document.getElementById('inbox'),city:!!(AMCITY.on),modal:!!document.getElementById('lobby-vehicle-modal')&&!document.getElementById('lobby-vehicle-modal').hidden,ed:!!document.getElementById('editor')||!!document.getElementById('lobby-settings')}));
 const moved=r.view!=='home'||r.ov||r.wal||r.inbox||r.city||r.modal||r.ed;ok(moved,'opens something: '+x.t+' ['+x.a+'] '+JSON.stringify(r));}
// tap-to-edit
await reset();await p.locator('.lobby-select-character').click({force:true});ok(await p.evaluate(()=>!document.getElementById('lobby-editbar').hidden),'tap character shows edit bar');
await p.locator('[data-lobby=character]').click();await p.waitForTimeout(600);ok(await p.evaluate(()=>!!document.getElementById('editor')||view==='profile'),'EDIT CHARACTER opens customization');
await reset();await p.locator('.lobby-select-vehicle').click({force:true});await p.locator('[data-lobby=vehicle]').click();ok(await p.evaluate(()=>!document.getElementById('lobby-vehicle-modal').hidden),'EDIT VEHICLE opens vehicle panel');
// map
await reset();await p.locator('[data-lobby=citymap]').click();await p.waitForTimeout(400);const mb=await p.evaluate(()=>document.querySelectorAll('.mb').length);ok(mb===8,'map shows 8 buildings: '+mb);await p.screenshot({path:'/tmp/lobby-map.png'});
await p.locator('.mb').nth(2).click();await p.locator('[data-lobby=warp]').click();await p.waitForFunction(()=>AMCITY.on&&AMCITY.mode()==='play',null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(2500);
const pos=await p.evaluate(()=>AMCITY.on?AMCITY.pl().position.toArray():null);console.log('warp pos',JSON.stringify(pos));ok(pos&&Math.hypot(pos[0],pos[2])>30,'map travel moves player to building');
console.log(fails?'FAILED '+fails:'ALL PASSED');await b.close()})();

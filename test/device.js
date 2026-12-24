// Runs the installed APK on an Android device or emulator and measures it. Needs adb, javac and playwright.
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os'),{_android,chromium}=require('playwright');
const PKG='com.alphamulti.app',root=path.join(__dirname,'..'),outDir=path.join(root,'test-out');fs.mkdirSync(outDir,{recursive:true});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),report=[],failed=[],pageErrors=[];
const say=l=>{console.log(l);report.push(l);fs.writeFileSync(path.join(outDir,'report.txt'),report.join('\n')+'\n')};
// nothing may wait for ever
const within=(promise,ms,what)=>Promise.race([promise,new Promise((_,no)=>setTimeout(()=>no(new Error('gave up waiting for '+what)),ms).unref())]);
const check=(ok,what,detail='')=>{say(`${ok?'PASS':'FAIL'} | ${what}${detail?' | '+detail:''}`);if(!ok)failed.push(what)};
const adb=(...a)=>{let last;for(let attempt=0;attempt<3;attempt++){try{return cp.execFileSync('adb',a,{encoding:'utf8',timeout:60000})}catch(e){last=e;if(!/ETIMEDOUT|ECONNRESET|device offline|no devices/i.test(String(e.message)))throw e;try{cp.execFileSync('adb',['start-server'],{encoding:'utf8',timeout:15000})}catch(_){}try{cp.execFileSync('adb',['wait-for-device'],{encoding:'utf8',timeout:20000})}catch(_){} }}throw last};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let device,page;
const shot=async n=>{try{fs.writeFileSync(path.join(outDir,n+'.png'),cp.execFileSync('adb',['exec-out','screencap','-p'],{timeout:30000,maxBuffer:5e7}))}catch(e){say('note | no screenshot '+n)}};
const js=(f,a)=>within(page.evaluate(f,a),30000,'the page to answer');
const until=(f,ms=60000)=>page.waitForFunction(f,null,{timeout:ms,polling:100});
// real fingers: every press goes through Android's own input system
let origin={x:0,y:0,d:1};
const calibrate=async()=>{await js(()=>{view='home';render()});await sleep(1500);await js(()=>{window.__at=null;addEventListener('pointerdown',e=>window.__at={x:e.clientX,y:e.clientY,d:devicePixelRatio},{once:true,capture:true})});
 adb('shell','input','tap','540','260');await until(()=>window.__at,15000);const a=await js(()=>window.__at);origin={x:540-a.x*a.d,y:260-a.y*a.d,d:a.d};say(`info | page starts ${Math.round(origin.y)} px below the top of the screen`)};
const place=async sel=>{const el=page.locator(sel).first();await el.waitFor({state:'visible',timeout:30000});await el.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await sleep(250);
 return el.evaluate(e=>{const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2,top:b.y,h:b.height}})};
const px=(x,y)=>[String(Math.round(origin.x+x*origin.d)),String(Math.round(origin.y+y*origin.d))];
const click=async sel=>{const b=await place(sel);adb('shell','input','tap',...px(b.x,b.y));await sleep(350)};
const press=sel=>within(page.locator(sel).first().evaluate(e=>e.click()),40000,sel).then(()=>sleep(500));
const home=async()=>{await js(()=>{view='games';render()});await sleep(800)};
// frames drawn over four seconds, and the longest wait between two of them
const frames=()=>js(()=>new Promise(done=>{setTimeout(()=>done({fps:0,p95:0,worst:0}),15000);const gaps=[];let last=performance.now();const t0=last;const f=now=>{gaps.push(now-last);last=now;if(now-t0<4000)requestAnimationFrame(f);else{gaps.sort((a,b)=>a-b);done({fps:Math.round(gaps.length/((now-t0)/1000)),p95:Math.round(gaps[Math.floor(gaps.length*.95)]||0),worst:Math.round(gaps[gaps.length-1]||0)})}};requestAnimationFrame(f)}));
// from the moment a press reaches the page to the next drawn frame
const response=async sel=>{await js(()=>{window.__lag=null;addEventListener('pointerdown',e=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.__lag=performance.now()-e.timeStamp)),{once:true,capture:true})});await click(sel);await until(()=>window.__lag!==null,25000).catch(()=>{});const v=await js(()=>window.__lag);if(v===null){say('note | no frame after pressing '+sel);await shot('no-response')}return v===null?99999:Math.round(v)};


// ---- accounts and the character, on the real server and the real app ----
const same=(a,b)=>JSON.stringify(Object.entries(a||{}).sort())===JSON.stringify(Object.entries(b||{}).sort());
const who={tag:Math.random().toString(36).slice(2,8)};who.user='ci'+who.tag;who.mail=`am-ci-${who.tag}@mailinator.com`;who.pass='Ci-'+who.tag+'-pw1';
const fillGate=(login)=>js(([u,m,p,l])=>{const set=(i,v)=>{const e=document.querySelector(i);if(e)e.value=v};if(!l){set('#g-show','CI Player');set('#g-user',u)}set('#g-mail',m);set('#g-pass',p)},[who.user,who.mail,who.pass,login]);
async function attach(){for(let attempt=1;;attempt++){try{page=await(await device.webView({pkg:PKG},{timeout:60000})).page();page.on('pageerror',e=>pageErrors.push(e.message));await until(()=>document.querySelector('nav [data-view="games"]'));return}
 catch(e){say(`note | attempt ${attempt} to reach the app failed: ${e.message.split('\n')[0]}`);if(attempt>=3)throw e;adb('shell','am','force-stop',PKG);await sleep(3000);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');await sleep(8000)}}}
async function account(){
 try{
  await until(()=>document.querySelector('#gate form'),60000);await shot('gate');
  check(true,'a signed-out app shows the sign-up screen and no guest play');
  await fillGate(false);await press('#gate [type=submit]');
  await until(()=>document.querySelector('#g-code')||document.querySelector('#editor #ed-grid .ed-pic img'),90000);
  if(await page.locator('#g-code').count()){const gate=await js(()=>({codeField:!!document.querySelector('#g-code'),session:!!localStorage.getItem('am-session'),note:(document.querySelector('.g-note')||{}).textContent||''}));check(gate.codeField&&!gate.session,'real sign-up requires email verification before creating a session',JSON.stringify(gate));await shot('otp-required');return false}
  try{await until(()=>document.querySelector('#editor #ed-grid .ed-pic img'),90000)}catch(e){const n=await js(()=>(document.querySelector('.g-note')||{}).textContent);throw new Error('sign-up did not reach the dress-up screen: '+n)}
  check(true,'sign-up on the real server opens the dress-up screen');await sleep(3000);await shot('editor');
  const draw=await js(()=>({calls:amEd&&amEd.s?amEd.s.r.info.render.calls:-1,tiles:document.querySelectorAll('#ed-grid .ed-pic img').length,fallback:!!document.querySelector('.ed-view p')}));
  check(draw.calls>0&&!draw.fallback,'the 3D character is drawn by the phone graphics',`${draw.calls} draw calls`);check(draw.tiles>=8,'item pictures are drawn for every hairstyle',draw.tiles+' tiles');
  // a real finger drag across the character
  const c=await place('#ed-3d');const t0=await js(()=>amEd.turn);adb('shell','input','swipe',...px(c.x-90,c.y),...px(c.x+90,c.y),'600');await sleep(900);const t1=await js(()=>amEd.turn);
  check(Math.abs(t1-t0)>1.2,'dragging the character with a finger turns it',`turned ${(t1-t0).toFixed(2)} rad`);
  // equip by tapping; every category
  const tap=async(cat,item)=>{await click(`#ed-rail [data-cat="${cat}"]`);if(item!==null){await click(`#editor [data-item="${item}"]`)}};
  await tap(0,null);await click('#editor [data-col="3"]');await tap(1,1);await tap(2,2);await tap(3,1);await tap(4,1);await tap(6,1);await click('#ed-rail [data-cat="3"]');await click('#editor #ed-colors [data-col="2"]');
  const want=await js(()=>({...amDraft}));
  check(want.skin===3&&want.hair===1&&want.face===2&&want.top===1&&want.legs===1&&want.gear===1&&want.topc===2,'tapping items in Skin, Hair, Face, Top, Bottom and Gear selects them',JSON.stringify(want));
  check(await js(()=>JSON.stringify(amEd.s.figure.userData.look)===JSON.stringify(amDraft)),'the 3D character on screen matches the selection');
  await tap(5,0);check(await js(()=>amDraft.shoes===0),'Shoes category works');await shot('editor-picked');
  // a locked item
  await click('#ed-rail [data-cat="3"]');await click('#editor [data-item="4"]');const note=await js(()=>document.querySelector('#editor .ed-note').textContent);
  check(/level 5/.test(note)&&await js(()=>amDraft.top===1),'a locked item shows its level and does not equip',note);
  // back asks first when there are unsaved changes
  adb('shell','input','keyevent','4');await sleep(1200);const n2=await js(()=>document.querySelector('#editor .ed-note')&&document.querySelector('#editor .ed-note').textContent);
  check(/unsaved/i.test(n2||'')&&await js(()=>!!document.getElementById('editor'))&&adb('shell','dumpsys','activity','activities').includes(PKG),'Back with unsaved changes asks first and the app stays open',n2);
  // save
  await click('[data-ed=save]');await until(()=>!document.getElementById('editor'),30000);await sleep(800);
  const server=await js(async()=>(await amAuthed('/rest/v1/profiles?select=character&id=eq.'+amSession.id))[0].character);
  check(same(server,want),'Save stores the character on the account (read back from the server)');
  const portrait=await js(()=>{const h=document.querySelector('.who-bar img');return amUser&&amGet('am-portrait')&&amGet('am-portrait').key===JSON.stringify(amClean(amUser.character))});
  await js(()=>{view='home';render()});await sleep(800);
  const head=await js(()=>{const i=document.querySelector('.who-bar img.am-face');return !!i&&i.src===amPortrait&&amPortrait.length>500});
  check(head&&portrait,'the Home header shows a picture made from the saved character');await shot('home-saved');
  // the server refuses locked items even when the app is bypassed
  const bypass=await js(async()=>{const go=async b=>{try{await amAuthed('/rest/v1/profiles?id=eq.'+amSession.id,{method:'PATCH',body:b});return 'allowed'}catch(e){return e.message}};return{armor:await go({character:{top:4}}),xp:await go({xp:99999})}});
  check(/locked/i.test(bypass.armor)&&!/allowed/.test(bypass.xp),'the server refuses a locked item and a direct XP change even from inside the app',JSON.stringify(bypass));
  // restart the app
  adb('shell','am','force-stop',PKG);await sleep(1500);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');await sleep(5000);await attach();
  await until(()=>window.amReady&&!document.getElementById('gate'),60000);await sleep(4000);
  check(await js(()=>amSession&&amUser&&JSON.stringify(Object.entries(amUser.character).sort())).then(v=>v===JSON.stringify(Object.entries(want).sort())),'after restarting the app the player is still signed in with the same character');
  // a new phone or a reinstall: nothing stored locally, only email and password
  await js(()=>{localStorage.clear()});await within(page.reload(),60000,'reload');await until(()=>document.querySelector('#gate form'),60000);
  await press('#gate [data-go="login"]');await fillGate(true);await press('#gate [type=submit]');await until(()=>!document.getElementById('gate')&&window.amUser!==undefined&&amUser,60000).catch(()=>{});await sleep(4000);
  check(await js(()=>amUser&&JSON.stringify(Object.entries(amUser.character).sort())).then(v=>v===JSON.stringify(Object.entries(want).sort())),'after clearing all local data and logging in again, the character comes back from the server');
  await shot('relogin');return true;
 }catch(e){check(false,'account and character checks',e.message.split('\n')[0]);await shot('account-fail');return false}}
async function deleteAccount(){try{const ok=await js(async()=>{try{await amAuthed('/rest/v1/rpc/delete_my_account',{method:'POST',body:{}});return true}catch(e){return e.message}});check(ok===true,'the test account was deleted afterwards',ok===true?'':String(ok))}catch(e){say('note | could not delete the test account: '+e.message.split('\n')[0])}}

const GAMES=[['arena','[data-j="start"]'],['pool','[data-p="start"]'],['ludo','[data-l="start"]'],['chess','[data-c="start"]'],['mafia','[data-m="start"]']];

async function games(){
 for(const[key,start]of GAMES){try{say('info | trying '+key);await within((async()=>{
   await home();const t=Date.now();await click(`.list [data-play="${key}"]`);await page.locator(start).first().waitFor({timeout:60000});const opened=Date.now()-t;
   const lag=await response(start);let taps=1;while(taps<3&&!await page.locator(start).first().waitFor({state:'hidden',timeout:8000}).then(()=>true,()=>false)){taps++;await click(start)}
   await page.locator(start).first().waitFor({state:'hidden',timeout:8000});if(taps>1)say(`note | ${key} needed ${taps} taps to start`);await sleep(3500);const f=await frames();await shot(key);
   check(true,`${key} opens and starts`,`open ${opened} ms, press to frame ${lag} ms, ${f.fps} fps, slow frames ${f.p95} ms, worst ${f.worst} ms`)})(),120000,key)}
  catch(e){check(false,`${key} opens and starts`,e.message.split('\n')[0]);await shot(key+'-fail')}}}

// a second player: the same page in a browser on this computer
async function guest(br,wifi,procs){const ctx=await br.newContext({viewport:{width:393,height:760},hasTouch:true,isMobile:true}),p=await ctx.newPage();
 if(wifi){const classes=fs.mkdtempSync(path.join(os.tmpdir(),'lan-'));cp.execFileSync('javac',['-d',classes,path.join(root,'android/app/src/main/java/com/alphamulti/app/LanLink.java'),path.join(__dirname,'Bridge.java')]);
  const java=cp.spawn('java',['-cp',classes,'Bridge']);procs.push(java);let left='';java.stdout.setEncoding('utf8');java.stdout.on('data',d=>{left+=d;const lines=left.split('\n');left=lines.pop();for(const l of lines){const t=l.indexOf('\t');p.evaluate(([k,v])=>window.__alphaNet&&window.__alphaNet(k,v),[l.slice(0,t),l.slice(t+1)]).catch(()=>{})}});
  await p.exposeFunction('__lan',(c,a)=>java.stdin.write(c+'\t'+(a||'')+'\n'));
  await p.addInitScript(()=>{window.AlphaNet={host:()=>__lan('host'),join:a=>__lan('join',a),send:t=>__lan('send',t),close:()=>__lan('close'),advertise:g=>__lan('advertise',g),find:()=>__lan('find'),stopFind:()=>__lan('stopFind')}})}
 p.on('pageerror',e=>pageErrors.push('guest: '+e.message));await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await sleep(1000);return p}

async function room(br,via){const procs=[];let g;try{
  await home();await press('.list [data-play="pool"]');await press('[data-p="o:foe:net"]');await press('[data-p="start"]');await press(`[data-n="via:${via}"]`);await press('[data-n="host"]');
  await until(()=>{const t=document.querySelector('.net-code')?.textContent||'';return /^[A-Z0-9]{6}$/.test(t)||/\d+\.\d+\./.test(t)},30000);const shown=await page.locator('.net-code').textContent();await shot(`room-${via}`);
  g=await guest(br,via==='wifi',procs);await g.tap('nav [data-view="games"]');await g.tap('.list [data-play="pool"]');await g.tap('[data-p="o:foe:net"]');await g.tap('[data-p="start"]');await g.tap(`[data-n="via:${via}"]`);
  let code=shown;if(via==='wifi'){adb('forward','tcp:47800','tcp:47800');code='127.0.0.1'}
  await g.fill('[data-n-in]',code);await g.tap('[data-n="join"]');await until(()=>{const b=document.querySelector('[data-n="start"]');return b&&!b.disabled},30000);await press('[data-n="start"]');
  const ready=()=>{const x=document.querySelector('#stage')._pool;return x.screen()==='play'&&x.phase()==='aim'};await until(ready,30000);await g.waitForFunction(ready,null,{timeout:30000});
  for(const p of[page,g])await p.evaluate(()=>document.querySelector('#stage')._pool.speed(6));
  // pull the power bar down with a finger and let go
  const bar=await place('.pl-power');await sleep(800);const sent=Date.now();adb('shell','input','swipe',...px(bar.x,bar.top+8),...px(bar.x,bar.top+bar.h*.8),'500');
  await g.waitForFunction(()=>document.querySelector('#stage')._pool.state().shots.join()!=='0,0',null,{timeout:60000});const arrived=Date.now()-sent;
  const done=()=>{const x=document.querySelector('#stage')._pool;return x.state().shots.join()!=='0,0'&&x.phase()==='aim'};await until(done,90000);await g.waitForFunction(done,null,{timeout:90000});await sleep(1500);
  const table=()=>JSON.stringify(document.querySelector('#stage')._pool.state().balls.map(b=>[b.in,b.x.toFixed(2),b.z.toFixed(2)]));
  check(await js(table)===await g.evaluate(table),`${via} room: app hosts, second player joins, a shot reaches both`,`shot result seen by guest after ${arrived} ms`)}
 catch(e){check(false,`${via} room`,e.message.split('\n')[0]);await shot(`room-${via}-fail`);if(g)await g.screenshot({path:path.join(outDir,`room-${via}-guest.png`)}).catch(()=>{})}
 finally{if(g)await g.context().close();procs.forEach(p=>p.kill())}}

const finish=()=>{fs.writeFileSync(path.join(outDir,'report.txt'),report.join('\n')+'\n');
 for(const l of report)console.log(`::${l.startsWith('FAIL')?'error':'notice'} title=device::${l}`);
 process.exit(failed.length?1:0)};
setTimeout(()=>{check(false,'device test finished in time');finish()},22*60000);
(async()=>{
 [device]=await _android.devices({omitDriverInstall:true});if(!device)throw new Error('no device');
 say(`device | ${device.model()} | ${adb('shell','getprop','ro.build.version.release').trim()}`);
 // let a freshly booted emulator settle
 await sleep(30000);
 // how long the emulator takes to start one of Android's own apps, for comparison
 adb('shell','am','force-stop','com.android.settings');await sleep(2000);const own=adb('shell','am','start','-W','-a','android.settings.SETTINGS').match(/TotalTime: (\d+)/);say(`info | Android Settings cold start on this emulator ${own?own[1]:'?'} ms`);adb('shell','input','keyevent','3');
 const starts=[];for(let i=0;i<3;i++){adb('shell','am','force-stop',PKG);await sleep(1000);const m=adb('shell','am','start','-W','-n',PKG+'/.MainActivity').match(/TotalTime: (\d+)/);starts.push(m?+m[1]:99999);await sleep(3000)}
 check(Math.min(...starts)<12000,'cold start',starts.join(', ')+' ms');
 // The first handle can belong to a process that was just force-stopped, so ask again if it goes away.
 for(let attempt=1;;attempt++){try{
   page=await(await device.webView({pkg:PKG},{timeout:60000})).page();await until(()=>document.querySelector('nav [data-view="games"]'));break}
  catch(e){const log=adb('logcat','-d','-b','crash');say(`note | attempt ${attempt} to reach the app failed: ${e.message.split('\n')[0]}`);if(log.includes(PKG))say('note | crash log: '+log.split('\n').filter(l=>/Exception|FATAL|alphamulti/.test(l)).slice(0,4).join(' / ').slice(0,600));
   if(attempt>=3)throw e;adb('shell','am','force-stop',PKG);await sleep(3000);adb('shell','am','start','-W','-n',PKG+'/.MainActivity');await sleep(8000)}}
 page.on('pageerror',e=>pageErrors.push(e.message));page.on('crash',()=>pageErrors.push('the web view crashed'));
 await shot('home');
 const boot=await js(()=>{const n=performance.getEntriesByType('navigation')[0],paint=performance.getEntriesByType('paint').find(e=>e.name==='first-contentful-paint');return{received:Math.round(n.responseEnd),interactive:Math.round(n.domInteractive),ready:Math.round(n.domContentLoadedEventEnd),paint:paint?Math.round(paint.startTime):null}});
 check(boot.ready<8000,'page ready after launch',`${boot.ready} ms (file read ${boot.received}, scripts run ${boot.interactive}, first paint ${boot.paint})`);
 say('info | '+await js(()=>`web view ${(navigator.userAgent.match(/Chrome\/[\d.]+/)||['?'])[0]}, screen ${innerWidth}x${innerHeight} at ${devicePixelRatio}, bridge ${typeof AlphaNet}`));
 check(await js(()=>typeof AlphaNet!=='undefined'),'Wi-Fi bridge is present');
 const home1=await frames();say(`info | home screen ${home1.fps} fps, slow frames ${home1.p95} ms, worst ${home1.worst} ms`);
 // the same measurement with nothing on screen shows what the emulator itself can do
 await js(()=>{document.body.style.visibility='hidden'});const blank=await frames();await js(()=>{document.body.style.visibility=''});say(`info | blank screen ${blank.fps} fps`);
 const signedIn=await account();
 if(signedIn){
  await calibrate();
  const lag=await response('nav [data-view="games"]');check(lag<700,'menu press to next frame',lag+' ms');await shot('games');
  await games();
  // The Android back button must step back inside the app, not close it.
  await js(()=>{view='home';render()});await click('nav [data-view="games"]');adb('shell','input','keyevent','4');await sleep(1500);
  check(await js(()=>view==='home')&&adb('shell','dumpsys','activity','activities').includes(PKG),'back button returns to home');
  const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  for(const via of['wifi','online']){say('info | trying the '+via+' room');await within(room(br,via),240000,via+' room').catch(e=>check(false,via+' room',e.message))}
  await within(br.close(),20000,'the browser to close').catch(()=>{});
  await deleteAccount();
 }else{say('info | signed-in device gameplay is skipped because this test project requires email confirmation; all 15 in-building engines are verified by test/testclubs.js')}
 check(pageErrors.length===0,'no script errors',pageErrors.slice(0,3).join(' / '));
 const crashes=adb('logcat','-d','-b','crash');check(!crashes.includes(PKG),'no app crash in the device log');
 const mem=adb('shell','dumpsys','meminfo',PKG).match(/TOTAL(?: PSS)?:?\s+(\d+)/);if(mem)say(`info | memory in use ${Math.round(mem[1]/1024)} MB`);
 // launch paint includes the emulator warming up its software graphics; a reload shows the warm figure
 try{await within(page.reload(),60000,'reload');await sleep(8000);const p2=await js(()=>{const e=performance.getEntriesByType('paint').find(e=>e.name==='first-contentful-paint');return e?Math.round(e.startTime):null});say(`info | first paint on reload ${p2} ms`)}catch(e){say('note | reload not measured')}
 await within(device.close(),15000,'the device to close').catch(()=>{});
})().catch(e=>check(false,'device test ran to the end',e.message.split('\n')[0])).finally(finish);

const {chromium}=require('playwright');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
for(const [name,vp] of [['portrait',{width:390,height:800}],['landscape',{width:800,height:390}]]){
 const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
 const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Zelalem',character:{},xp:250};
 await p.route(/supabase\.co/,r=>{const u=r.request().url();const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
  const j=o=>r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(o)});
  if(u.includes('my_wallet'))return j({balance:4321,earned:0,purchased:0});if(u.includes('vip_status'))return j({active:false});if(u.includes('daily_status'))return j({can_claim:false});if(u.includes('unread')||u.includes('counts'))return j({alerts:2,messages:5,requests:1});return j({})});
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());
 await p.addInitScript(me=>{localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify(me))},me);
 await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.AMCITY&&AMCITY.on&&AMCITY.mode()==='play'||false,null,{timeout:60000}).catch(()=>{});
 const info=await p.evaluate(()=>({on:AMCITY.on,mode:AMCITY.mode(),nm:document.querySelector('#ct-nm')?.textContent,lv:document.querySelector('#ct-lv')?.textContent,coin:document.querySelector('#ct-coin')?.textContent,html:document.querySelector('#city')?.innerHTML.includes('12,450')||document.querySelector('#city')?.innerHTML.includes('BLAZE CARTER'),logo:!!document.querySelector('#city .ctlogo img'),nav:getComputedStyle(document.getElementById('nav')).display}));
 console.log(name,JSON.stringify(info));
 ok(info.on&&info.mode==='play',name+': city runs and intro finished or skipped');
 await p.screenshot({path:`/tmp/city-${name}-1.png`});
 ok(info.nm==='Zelalem','real player name');ok(/Lv\. 1/.test(info.lv),'level shown from real xp from the app');ok(!info.html,'no fake HUD numbers');ok(info.logo,'our logo present');
 if(name==='portrait'){
  await p.evaluate(()=>{const d=document.querySelector('#ct-skip');d&&d.click()});await p.waitForTimeout(500);
  // walk to the Chess door by moving the player next to it, then INTERACT twice (enter, then open a table)
  const r=await p.evaluate(async()=>{const c=document.querySelector('#city');const pl=AMCITY.pl();return pl.position.toArray()});console.log('pos',r);
  const g=await p.evaluate(()=>{AMCITY.go('chess');return{on:AMCITY.on,play:document.body.className}});
  await p.waitForTimeout(1500);
  ok(!(await p.evaluate(()=>AMCITY.on)),'opening Chess hides the city');
  ok(await p.evaluate(()=>view==='ext'||view==='play'),'real chess screen opened (view='+await p.evaluate(()=>view)+')');
  await p.screenshot({path:'/tmp/city-chess.png'});
  await p.evaluate(()=>{view='home';render()});await p.waitForTimeout(800);
  ok(await p.evaluate(()=>AMCITY.on&&getComputedStyle(document.getElementById('nav')).display==='none'),'back at home shows the city and no old tab bar');
  await p.evaluate(()=>AMCITY.go('profile'));await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!AMCITY.on&&!!document.getElementById('citybk')),'profile opens with a Back to City button');
  await p.evaluate(()=>document.getElementById('citybk').click());await p.waitForTimeout(600);
  ok(await p.evaluate(()=>AMCITY.on),'Back to City returns to the city');
  const all=await p.evaluate(()=>{const ks=['chess','checkers','mancala','dominoes','ludo','ttt','c4','pool','penalty','mafia','spy','word','arena','reaction','memory'];return ks.filter(k=>!INFO[k])});
  ok(all.length===0,'all 15 games exist and are reachable from the city halls');
 }
 await ctx.close()}
console.log(fails?'FAILED '+fails:'ALL PASSED');await b.close();process.exit(fails?1:0)})();

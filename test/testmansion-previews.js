// Capture every real Alpha City interior in a clean browser session.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const out=path.resolve('test-out/mansion-previews');fs.mkdirSync(out,{recursive:true});
const buildings=[['chess','01-chess-club'],['ludo','02-ludo-center'],['pool','03-pool-hall'],['mafia','04-mafia-mansion'],['arena','05-jackpot-arena'],['social','06-social-club'],['mall','07-alpha-mall'],['event','08-event-center']];
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width:800,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),errors=[],hashes=[];page.on('pageerror',e=>errors.push(e.message));
 const me={id:'preview-user',player_id:'AM7K2Q9',username:'preview',display_name:'Alpha Preview',character:{},xp:250};
 await page.route(/supabase\.co/,r=>{
  const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
  const j=o=>r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(o)});
  if(u.includes('/rest/v1/profiles'))return j([me]);
  if(u.includes('/rest/v1/player_data'))return j([]);
  if(u.includes('/rest/v1/rpc/'))return j(0);
  if(u.includes('my_wallet'))return j({balance:4321,earned:0,purchased:0});
  if(u.includes('vip_status'))return j({active:false});
  if(u.includes('daily_status'))return j({can_claim:false});
  if(u.includes('unread')||u.includes('counts'))return j({alerts:0,messages:0,requests:0});
  return j({});
 });
 await page.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));
 await page.route(/fonts\./,r=>r.abort());
 await page.addInitScript(me=>{localStorage.setItem('am-session',JSON.stringify({access:'preview-token',refresh:'preview-refresh',until:Date.now()+3600000,id:me.id,email:'preview@example.invalid'}));localStorage.setItem('am-account',JSON.stringify(me))},me);
 for(const [key,file] of buildings){
  await page.goto('http://app.test/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.amReady===true,{timeout:60000});
  const boot=await page.evaluate(()=>({gate:!!document.querySelector('#gate'),account:!!amUser}));
  if(boot.gate||!boot.account)throw new Error('Preview account bootstrap failed for '+key+': '+JSON.stringify(boot));
  await page.evaluate(()=>{view='home';AMCITY.show()});
  await page.waitForTimeout(20000);
  const city=await page.evaluate(()=>({mode:AMCITY.mode(),failed:AMCITY.failed,on:AMCITY.on}));
  if(city.failed||!city.on)throw new Error('Alpha City did not initialize for '+key+': '+JSON.stringify(city));
  await page.evaluate(k=>AMCITY.enter(k),key);
  await page.waitForTimeout(2500);
  const state=await page.evaluate(()=>({mode:AMCITY.mode(),building:AMCITY.inn()?.b?.n||''}));
  if(state.mode!=='inside'||!state.building)throw new Error('Interior did not load for '+key+': '+JSON.stringify(state));
  const visual=await page.evaluate(()=>({gate:!!document.querySelector('#gate'),city:!!document.getElementById('city')?.classList.contains('on'),stage:!!document.querySelector('#ct-c')}));
  if(visual.gate||!visual.city||!visual.stage)throw new Error('Screenshot would not show the real interior for '+key+': '+JSON.stringify(visual));
  const png=path.join(out,file+'.png');await page.screenshot({path:png,animations:'disabled'});hashes.push(crypto.createHash('sha256').update(fs.readFileSync(png)).digest('hex'));
  console.log('PREVIEW',key,JSON.stringify(state));
 }
 if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
 if(new Set(hashes).size!==buildings.length)throw new Error('Some mansion previews are identical; refusing to publish an invalid preview set.');
 await browser.close();
 console.log('Captured '+buildings.length+' real Alpha City building PNG previews in '+out);
})().catch(e=>{console.error(e);process.exit(1)});

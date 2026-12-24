// Render every Alpha City building interior to real PNG previews for review.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const out=path.resolve('test-out/mansion-previews');fs.mkdirSync(out,{recursive:true});
const buildings=[
 ['chess','01-chess-club'],['ludo','02-ludo-center'],['pool','03-pool-hall'],
 ['mafia','04-mafia-mansion'],['arena','05-jackpot-arena'],
 ['social','06-social-club'],['mall','07-alpha-mall'],['event','08-event-center']
];
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width:800,height:360},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=new URL(r.request().url());let body='{}';if(u.pathname==='/rest/v1/profiles')body=JSON.stringify([{id:'preview-user',player_id:'AM7K2Q9',username:'preview',display_name:'Alpha Preview',character:{},xp:0}]);else if(u.pathname==='/rest/v1/player_data')body='[]';else if(u.pathname.startsWith('/rest/v1/rpc/'))body='0';return r.fulfill({status:200,contentType:'application/json',headers:h,body})});
 await page.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));
 await page.route(/fonts\./,r=>r.abort());
 await page.addInitScript(()=>{localStorage.setItem('am-session',JSON.stringify({access:'preview-token',refresh:'preview-refresh',until:Date.now()+3600000,id:'preview-user',email:'preview@example.invalid'}));localStorage.setItem('am-account',JSON.stringify({id:'preview-user',player_id:'AM7K2Q9',username:'preview',display_name:'Alpha Preview',character:{},xp:0}))});
 await page.goto('http://app.test/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.amReady===true,{timeout:60000});
 await page.evaluate(()=>{window.__amcity=AMCITY;AMCITY.show()});
 await page.waitForFunction(()=>window.__amcity&&window.__amcity.on,{timeout:30000});
 await page.waitForFunction(()=>window.__amcity.dbg().ready===true,{timeout:90000});
 await page.waitForFunction(()=>window.__amcity.mode()==='play',{timeout:90000});
 for(const [key,file] of buildings){
  await page.evaluate(k=>window.__amcity.enter(k),key);
  await page.waitForFunction(()=>window.__amcity.mode()==='inside',{timeout:15000});
  await page.waitForTimeout(2200);
  const state=await page.evaluate(()=>({mode:window.__amcity.mode(),building:window.__amcity.inn()?.b?.n||''}));
  if(state.mode!=='inside'||!state.building)throw new Error('Interior did not load: '+key);
  await page.screenshot({path:path.join(out,file+'.png'),animations:'disabled'});
  console.log('PREVIEW',key,JSON.stringify(state));
  await page.waitForTimeout(500);
 }
 if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
 await browser.close();
 console.log('Captured '+buildings.length+' building previews in '+out);
})().catch(e=>{console.error(e);process.exit(1)});

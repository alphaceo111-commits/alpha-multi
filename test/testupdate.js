const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};
const base={enabled:true,latest_name:'1.0.9',latest_code:109,min_code:0,url:'https://alpha-multi.en.uptodown.com/android',notes:'- New shop\n- Faster chess\n- Bug fixes',mandatory:false,message:'',updated_at:new Date().toISOString()};
async function open(cfg,code,keep){const ctx=keep||await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
 await p.route(/supabase\.co/,r=>{const u=r.request().url(),m=r.request().method();const j=o=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
  if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
  if(u.includes('rpc/app_update_config')){if(cfg==='down')return r.abort();return j(cfg)}
  if(u.includes('/rest/v1/profiles'))return j([me]);if(u.includes('rpc/my_wallet'))return j({balance:0,earned:0,purchased:0});return j([])});
 await p.addInitScript(([m,code])=>{localStorage.setItem('am-classic','1');localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m));
  if(code)window.AppInfo={code:()=>code,name:()=>'1.0.'+(code-100),open:u=>{window.__opened=u;return true}}},[me,code]);
 await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(6500);return p}
// 1 optional update
let p=await open(base,102);ok(await p.locator('#upd').count()===1,'optional: popup appears for an older build');
ok((await p.textContent('#upd')).includes('Update Available')&&(await p.textContent('#upd')).includes('1.0.9')&&(await p.textContent('#upd')).includes('New shop'),'optional: shows versions and what is new');
ok(await p.locator('[data-upd=later]').count()===1,'optional: Later is offered');await p.screenshot({path:'test-out/update-optional.png'});
await p.tap('[data-upd=now]');await p.waitForTimeout(300);ok(await p.evaluate(()=>window.__opened)==='https://alpha-multi.en.uptodown.com/android','Update Now opens the official page through the app bridge');
await p.tap('[data-upd=later]');await p.waitForTimeout(300);ok(await p.locator('#upd').count()===0,'Later closes it');
const snooze=await p.evaluate(()=>localStorage.getItem('am-upd-later'));ok(!!snooze,'Later is remembered');
// 2 no repeat
let q=await open(base,102);await q.evaluate(s=>localStorage.setItem('am-upd-later',s),snooze);await q.reload();await q.waitForTimeout(6500);ok(await q.locator('#upd').count()===0,'no repeat popup right after Later');
// manual check ignores snooze and shows the popup
await q.evaluate(()=>{view='profile';render()});await q.waitForTimeout(800);ok(await q.locator('[data-upd=check]').count()===1,'Settings has Check for updates');await q.tap('[data-upd=check]');await q.waitForTimeout(1200);ok(await q.locator('#upd').count()===1,'manual check shows the update');
// 3 current
let c=await open(base,109);ok(await c.locator('#upd').count()===0,'current build: no popup');await c.evaluate(()=>{view='profile';render()});await c.waitForTimeout(800);await c.tap('[data-upd=check]');await c.waitForTimeout(1000);ok((await c.textContent('#upd-line')).includes('latest version'),'manual check says you are up to date');
// 4 newer than server (dev build)
let n=await open(base,150);ok(await n.locator('#upd').count()===0,'newer than server: no popup');
// 5 disabled
let d=await open(Object.assign({},base,{enabled:false}),102);ok(await d.locator('#upd').count()===0,'notifications off: no popup');
// 6 mandatory by flag
let m=await open(Object.assign({},base,{mandatory:true,message:'This update fixes a serious problem with online matches.'}),102);ok(await m.locator('#upd').count()===1,'mandatory: popup appears');ok(await m.locator('[data-upd=later]').count()===0,'mandatory: no Later button');ok((await m.textContent('#upd')).includes('serious problem'),'mandatory: shows the reason');
ok(await m.evaluate(()=>amBack()),'mandatory: back button is blocked');ok(await m.locator('#upd').count()===1,'mandatory: still showing after Back');await m.screenshot({path:'test-out/update-mandatory.png'});
// 7 mandatory by minimum version, not the latest flag
let mm=await open(Object.assign({},base,{min_code:105,message:'This version is too old and no longer works.'}),102);ok(await mm.locator('#upd').count()===1&&await mm.locator('[data-upd=later]').count()===0,'below the minimum version: forced update');
let ok2=await open(Object.assign({},base,{min_code:105}),107);ok(await ok2.locator('#upd').count()===1&&await ok2.locator('[data-upd=later]').count()===1,'above the minimum but behind: optional');
// 8 offline: uses cached config, no crash
const ctx=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});let o1=await open(Object.assign({},base,{mandatory:true,message:'Cached mandatory reason here.'}),102,ctx);await o1.close();
let o2=await open('down',102,ctx);ok(await o2.locator('#upd').count()===1,'network error: cached update config is still honoured, no crash');
// 9 malformed server config
let bad=await open({enabled:true,latest_code:'x'},102);ok(await bad.locator('#upd').count()===0,'malformed config ignored');
// 10 not inside the app (no bridge)
let web=await open(base,0);ok(await web.locator('#upd').count()===0,'outside the Android app: no popup');
console.log(fails?'FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0)})();

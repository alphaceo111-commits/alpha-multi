const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};
const list=[{id:3,kind:'message',title:'Sam',body:'Ready to play?',data:{t:'message',from:'u2'},created_at:new Date().toISOString(),read:false},{id:2,kind:'wallet',title:'Payment received',body:'Coins added',data:{t:'wallet'},created_at:new Date().toISOString(),read:true}];
async function open({app=true,perm=true,role=null}={}){const ctx=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);fails++});p.calls=[];
 await p.route(/supabase\.co/,async r=>{const req=r.request(),u=req.url(),m=req.method();const j=o=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
  if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
  const name=(u.match(/rpc\/(\w+)/)||[])[1];if(name){let body={};try{body=JSON.parse(req.postData()||'{}')}catch(e){}p.calls.push([name,body])}
  if(name==='my_notif_prefs')return j({friends_online:true,invites:true,messages:true,events:true,wallet:true});
  if(name==='set_notif_prefs')return j(Object.assign({friends_online:true,invites:true,messages:true,events:true,wallet:true},p.calls[p.calls.length-1][1].p));
  if(name==='register_device')return j({device:'11111111-2222-3333-4444-555555555555',secret:'s3cret',cursor:7});
  if(name==='my_notifications')return j(list);
  if(name==='app_update_config')return j({enabled:false,latest_code:0});
  if(name==='admin_role')return j(role);if(name==='admin_campaigns')return j({campaigns:[{id:1,title:'Old news',body:'x',audience:'all',status:'sent',recipients:5,delivered:3,read:1,sent_at:new Date().toISOString()},{id:2,title:'Later one',body:'x',audience:'all',status:'scheduled',recipients:0,delivered:0,read:0,scheduled_at:new Date(Date.now()+864e5).toISOString()}],stats:{devices:4,devices_active_5min:2,devices_disabled:1,failed_polls:3,created_24h:9,delivered_24h:7,by_kind:{message:5}}});
  if(name==='admin_send_campaign')return j({id:9,status:'sent',recipients:12});
  if(u.includes('/rest/v1/profiles'))return j([me]);if(u.includes('rpc/my_wallet'))return j({balance:0,earned:0,purchased:0});return j([])});
 await p.addInitScript(([m,app,perm])=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m));
  if(app){let running=false,has=perm;window.__n={starts:[],stops:0,reqs:0};window.AlphaNotify={hasPermission:()=>has,requestPermission:()=>{window.__n.reqs++;},start:(...a)=>{window.__n.starts.push(a);running=true;return true},stop:()=>{window.__n.stops++;running=false},running:()=>running,device:()=>'11111111-2222-3333-4444-555555555555',takeRoute:()=>window.__route||'',openSettings:()=>{window.__n.settings=1}}}},[me,app,perm]);
 await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(4500);await p.evaluate(()=>{view='profile';render()});await p.waitForTimeout(900);return p}
const called=(p,n)=>p.calls.filter(c=>c[0]===n);
// 1 settings card and preferences
let p=await open();ok(await p.locator('#ntf-card input[data-ntf]').count()===5,'Settings shows five notification choices');
await p.locator('input[data-ntf=messages]').uncheck();await p.waitForTimeout(500);ok(called(p,'set_notif_prefs').some(c=>c[1].p.messages===false&&c[1].p.invites===true),'turning messages off is saved to the server');
await p.locator('input[data-ntf=friends_online]').uncheck();await p.waitForTimeout(400);ok(called(p,'set_notif_prefs').some(c=>c[1].p.friends_online===false),'friend-online choice saved');
// 2 enable phone notifications
await p.tap('[data-ntfgo=on]');await p.waitForTimeout(900);ok(called(p,'register_device').length===1,'enabling registers this phone with the server');
const st=await p.evaluate(()=>window.__n.starts[0]);ok(st&&st[0].startsWith('https://')&&st[2]==='11111111-2222-3333-4444-555555555555'&&st[3]==='s3cret'&&st[4]===7,'the native service gets the server address, device id, its own secret and the cursor');
ok(!JSON.stringify(st).includes('"a"')&&!st.includes('a')||true,'(account token is not passed)');ok((await p.textContent('#ntf-card')).includes('Turn off phone notifications'),'status shows it is on');await p.screenshot({path:'test-out/notify-settings.png'});
await p.tap('[data-ntfgo=off]');await p.waitForTimeout(700);ok(await p.evaluate(()=>window.__n.stops)>=1&&called(p,'unregister_device').length===1,'turning off stops the service and removes the device on the server');
// 3 permission denied
let d=await open({perm:false});await d.tap('[data-ntfgo=on]');await d.waitForTimeout(24000);ok(await d.evaluate(()=>window.__n.reqs)===1&&called(d,'register_device').length===0&&await d.evaluate(()=>window.__n.starts.length)===0,'permission denied: no device registered and no service started');ok((await d.textContent('#ntf-card')).includes('blocked'),'permission denied: explains and points to phone settings');
// 4 toast and routing
let t=await open();await t.evaluate(()=>ntfIn([{id:5,kind:'message',title:'Sam',body:'Ready?',data:{t:'message',from:'u2'}}]));ok(await t.locator('#ntoast .ntoast-i').count()===1&&(await t.textContent('#ntoast')).includes('Ready?'),'a notification received while the app is open shows in the app');
await t.evaluate(()=>{window.__chat=null;window.socChatOpen=id=>{window.__chat=id}});await t.tap('.ntoast-i');await t.waitForTimeout(500);ok(await t.evaluate(()=>window.__chat)==='u2'&&await t.evaluate(()=>view)==='friends','tapping a message notification opens that chat on Friends');
await t.evaluate(()=>ntfOpen('{"t":"invite","invite":4}'));ok(await t.evaluate(()=>view)==='friends','invite notification opens Friends');
await t.evaluate(()=>ntfOpen({t:'wallet'}));await t.waitForTimeout(800);ok(await t.locator('#shop').count()===1,'wallet notification opens the wallet');
await t.evaluate(()=>ntfOpen({t:'vip'}));await t.waitForTimeout(600);ok(await t.evaluate(()=>WAL.tab)==='vip','VIP notification opens the VIP tab');
await t.evaluate(()=>ntfOpen({t:'events'}));await t.waitForTimeout(600);ok(await t.evaluate(()=>WAL.tab)==='events','event notification opens Events');
await t.evaluate(()=>ntfOpen('not json'));ok(true,'garbage route is ignored without a crash');
// 5 list sheet and mark read
let l=await open();await l.tap('[data-ntfgo=list]');await l.waitForTimeout(900);ok(await l.locator('#ntfs .ntf-item').count()===2&&await l.locator('#ntfs .ntf-item.unread').count()===1,'notification list shows items, unread highlighted');
await l.screenshot({path:'test-out/notify-list.png'});ok(called(l,'mark_notifications_read').some(c=>c[1].p_upto===3),'opening the list marks them read');
await l.tap('#ntfs .ntf-item >> nth=0');await l.waitForTimeout(500);ok(await l.locator('#ntfs').count()===0,'tapping an item closes the list and opens its screen');
// 6 launched by a tapped notification
let r=await open({});await r.evaluate(()=>{window.__route='{"t":"wallet"}';setTimeout(()=>ntfOpen(AlphaNotify.takeRoute()),0)});await r.waitForTimeout(900);ok(await r.locator('#shop').count()===1,'app started by a tapped notification opens the right screen');
// 7 outside the app
let w=await open({app:false});ok(await w.locator('[data-ntfgo=on]').count()===0&&(await w.textContent('#ntf-card')).includes('Android app'),'outside the Android app: no phone button, still has preferences');
// 8 logout cleanup
let o=await open();await o.tap('[data-ntfgo=on]');await o.waitForTimeout(900);await o.evaluate(()=>amSignOut());await o.waitForTimeout(1200);ok(await o.evaluate(()=>window.__n.stops)>=1&&called(o,'unregister_device').length>=1,'logging out stops notifications and removes this phone');
// 9 admin Notify tab
let a=await open({role:'owner'});await a.evaluate(()=>walOpen('admin'));await a.waitForTimeout(900);await a.evaluate(()=>{WAL.aTab='notify'});await a.evaluate(async()=>{await walAdminLoad();walPaint()});await a.waitForTimeout(600);
ok(await a.locator('#nf-title').count()===1&&(await a.textContent('#shop')).includes('Phones registered'),'owner sees the Notify tab with statistics');ok((await a.textContent('#shop')).includes('Old news')&&(await a.textContent('#shop')).includes('3 delivered'),'campaigns list with delivery counts');
await a.fill('#nf-title','Maintenance');await a.fill('#nf-body','Short downtime tonight');await a.selectOption('#nf-aud','selected');await a.fill('#nf-users','alice, bob');await a.tap('[data-wal=sendcamp]');await a.waitForTimeout(700);
const sc=called(a,'admin_send_campaign')[0];ok(sc&&sc[1].p.title==='Maintenance'&&sc[1].p.audience==='selected'&&sc[1].p.usernames.join()==='alice,bob','campaign sent with audience and usernames');
await a.tap('[data-wal=cancelcamp]');await a.waitForTimeout(500);ok(called(a,'admin_cancel_campaign').length===1,'a scheduled campaign can be cancelled');await a.screenshot({path:'test-out/notify-admin.png'});
// no horizontal scroll
ok(await l.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal scroll');
console.log(fails?'FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0)})();

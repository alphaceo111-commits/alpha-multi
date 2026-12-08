const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:360,height:780},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};await ctx.route(/supabase/,r=>{const n=new URL(r.request().url()).pathname.split('/').pop();if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(n==='profiles'?[me]:n==='unread_counts'?{}:[])})});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(m=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m))},me);
await p.goto('file://'+path.resolve('index.html'));await p.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:15000});await p.waitForTimeout(1500);
for(const k of ['ttt','c4','checkers','mancala','dominoes','spy','word','penalty','memory','reaction']){await p.evaluate(k=>start(k),k);await p.waitForTimeout(700);await p.screenshot({path:`test-out/old/${k}.png`})}
await b.close()})();

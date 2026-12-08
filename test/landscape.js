const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};
for(const [w,h,n] of [[360,780,'port'],[780,360,'land'],[915,412,'land2']]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errs=[];
await ctx.route(/supabase/,r=>{const n=new URL(r.request().url()).pathname.split('/').pop();if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(n==='profiles'?[me]:n==='unread_counts'?{}:[])})});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(m=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m))},me);
await p.goto('file://'+path.resolve('index.html'));await p.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:15000});await p.waitForTimeout(1200);
await p.evaluate(()=>start('arena'));await p.waitForTimeout(900);await p.screenshot({path:`test-out/arena-${n}-lobby.png`});
await p.click('[data-j="start"]');await p.waitForTimeout(3500);await p.screenshot({path:`test-out/arena-${n}-play.png`});
console.log(n,'errors',errs);await ctx.close()}
await b.close()})();

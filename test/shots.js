// Screenshots of every main screen at real Android widths, with a pretend server that returns sample players.
const {chromium}=require('playwright');const path=require('path');const out=path.join(__dirname,'..','test-out','shots');
const U='https://vosquzjdskvtxhknufqp.supabase.co';
const CH=[{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:2,gearc:5},{skin:3,hair:1,hairc:6,face:2,top:2,topc:1,legs:1,legsc:5,shoes:1,shoec:0,gear:0,gearc:0},{skin:0,hair:6,hairc:3,face:3,top:4,topc:6,legs:3,legsc:2,shoes:3,shoec:6,gear:4,gearc:2}];
const me={id:'u1',player_id:'AM7K2Q9',username:'muhammad23',display_name:'Muhammad',character:CH[0],xp:640,who_can_message:'everyone',show_activity:true};
const pals=[['sara','Sara',1,true,'Playing Pool'],['dawit','Dawit',2,true,'In the menus'],['liya','Liya',1,false,null],['abel','Abel',2,true,'Playing Chess']].map(([u,n,c,o,a],i)=>({id:'p'+i,username:u,display_name:n,character:CH[c],xp:120+i*210,online:o,activity:a}));
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 for(const [w,h] of [[360,780],[412,915]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await ctx.route(U+'/**',r=>{const q=r.request().url(),n=new URL(q).pathname.split('/').pop();const ok=o=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
   if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
   if(n==='profiles')return ok(q.includes('id=in')?pals:[me]);if(n==='player_data')return ok([]);
   if(n==='people')return ok(pals);if(n==='unread_counts')return ok({alerts:2,messages:1,requests:1});
   if(n==='my_invites')return ok([{id:1,from_user:'p0',username:'sara',display_name:'Sara',character:CH[1],xp:0,game:'pool',code:'K7M2QX',created_at:new Date().toISOString()}]);
   if(n==='alerts')return ok([{kind:'friend_request',from_user:'p3',display_name:'Abel',character:CH[2],created_at:new Date().toISOString(),read_at:null},{kind:'friend_accept',from_user:'p1',display_name:'Dawit',character:CH[1],created_at:new Date().toISOString(),read_at:null}]);
   if(n==='conversations')return ok([{other:'p0',last_body:'Ready for a rematch?',last_mine:false,unread:1}]);
   return ok(n==='token'?{access_token:'a',refresh_token:'r',expires_in:3600,user:{id:'u1',email:'m@x.com'}}:[])});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(([m])=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m));localStorage.setItem('am-chess-record',JSON.stringify({w:12,l:5,d:2}));localStorage.setItem('am-pool-record',JSON.stringify({w:4,l:3,d:0}))},[me]);
  await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(700);await p.waitForTimeout(450);await p.screenshot({path:`${out}/splash-${w}.png`});
  await p.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:12000});await p.waitForTimeout(1800);
  const shot=async n=>{await p.waitForTimeout(900);await p.screenshot({path:`${out}/${n}-${w}.png`})};
  await shot('home');await p.evaluate(()=>scrollTo(0,700));await shot('home2');await p.evaluate(()=>scrollTo(0,0));
  for(const [v,n] of [['games','games'],['party','party'],['friends','friends'],['profile','profile']]){await p.click(`#nav [data-view="${v}"]`);await shot(n)}
  await p.evaluate(()=>scrollTo(0,500));await shot('profile2');await p.evaluate(()=>scrollTo(0,0));
  await p.click('[data-am="edit"]');await p.waitForSelector('#editor');await shot('editor');
  await p.evaluate(()=>{localStorage.clear()});const p2=await ctx.newPage();await p2.goto('file://'+path.resolve('index.html'));await p2.waitForSelector('#gate',{timeout:12000});await p2.waitForFunction(()=>!document.getElementById('splash'),null,{timeout:12000});await p2.waitForTimeout(900);await p2.screenshot({path:`${out}/login-${w}.png`});
  console.log(w,'errors:',errs.slice(0,3));await ctx.close()}
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});

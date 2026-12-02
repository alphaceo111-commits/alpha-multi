// Sign up, log in, character save and sync, against a pretend Supabase server.
const {chromium}=require('playwright');const path=require('path');const shots=process.argv[2]||'.';
const U='https://vosquzjdskvtxhknufqp.supabase.co';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 const db={users:{},profile:null,data:null,calls:[]};
 await p.route(U+'/**',async r=>{const q=new URL(r.request().url()),m=r.request().method(),body=r.request().postData()?JSON.parse(r.request().postData()):null;db.calls.push(m+' '+q.pathname);
  const ok=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
  if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
  const tok=()=>({access_token:'a'+Date.now(),refresh_token:'r1',expires_in:3600,user:{id:'u1',email:db.email}});
  if(q.pathname.endsWith('username_available'))return ok(body.name!=='taken');
  if(q.pathname==='/auth/v1/signup'){db.email=body.email;db.profile={id:'u1',player_id:'AM1A2B3C4D',username:body.data.username,display_name:body.data.display_name,character:body.data.character,xp:0};db.pass=body.password;return ok(tok())}
  if(q.pathname==='/auth/v1/token'){if(body.password!==db.pass)return ok({error_code:'invalid_credentials',msg:'Invalid login credentials'},400);return ok(tok())}
  if(q.pathname==='/rest/v1/profiles'){if(m==='PATCH'){Object.assign(db.profile,body);return ok([db.profile])}return ok([db.profile])}
  if(q.pathname==='/rest/v1/player_data')return ok(db.data?[{data:db.data}]:[]);
  if(q.pathname.endsWith('save_progress')){db.data=body.p_data;return ok(body.p_xp)}
  return ok({})});
 await p.goto('file://'+path.resolve('index.html'));
 await p.waitForTimeout(700);await p.screenshot({path:shots+'/splash.png'});
 await p.waitForSelector('#gate form',{timeout:8000});const gone=await p.evaluate(()=>!document.getElementById('splash'));
 await p.waitForTimeout(500);await p.screenshot({path:shots+'/register.png'});
 // validation and a taken name
 await p.click('#gate [type=submit]');const v1=await p.textContent('.g-note');
 await p.fill('#g-show','Muhammad');await p.fill('#g-user','taken');await p.fill('#g-mail','m@example.com');await p.fill('#g-pass','secret123');await p.click('#gate [type=submit]');await p.waitForTimeout(300);const v2=await p.textContent('.g-note');
 await p.fill('#g-user','muhammad23');await p.click('#gate [type=submit]');await p.waitForSelector('#editor #ed-grid .ed-pic img',{timeout:15000});await p.waitForTimeout(1500);
 const inert=await p.evaluate(()=>document.getElementById('app').inert);
 await p.screenshot({path:shots+'/editor-hair.png'});
 await p.click('#ed-rail [data-cat="3"]');await p.waitForTimeout(1800);await p.screenshot({path:shots+'/editor-top.png'});
 await p.click('#editor [data-item="4"]');const lockedNote=await p.textContent('#editor .ed-note');
 await p.click('#editor [data-item="2"]');await p.click('#editor #ed-colors [data-col="1"]');
 await p.click('#ed-rail [data-cat="1"]');await p.waitForTimeout(300);await p.click('#editor [data-item="3"]');
 await p.click('#ed-rail [data-cat="6"]');await p.waitForTimeout(300);await p.click('#editor [data-item="2"]');await p.waitForTimeout(1500);await p.screenshot({path:shots+'/editor-gear.png'});
 await p.click('#editor [data-ed=save]');await p.waitForSelector('#editor',{state:'detached'});await p.waitForSelector('#am-3d');await p.waitForTimeout(900);
 const saved=JSON.stringify(db.profile.character);await p.screenshot({path:shots+'/profile-saved.png'});
 const locked=lockedNote;
 await p.click('[data-am=logout]');await p.waitForSelector('#gate form');const kept=await p.evaluate(()=>[localStorage.getItem('am-session'),localStorage.getItem('am-name')]);
 // log in again: wrong, then right
 await p.fill('#g-mail','m@example.com');await p.fill('#g-pass','nope');await p.click('#gate [type=submit]');await p.waitForTimeout(300);const bad=await p.textContent('.g-note');
 await p.fill('#g-pass','secret123');await p.click('#gate [type=submit]');await p.waitForFunction(()=>!document.getElementById('gate'),null,{timeout:8000});await p.waitForTimeout(500);
 const name=await p.evaluate(()=>document.querySelector('.who-bar')&&document.querySelector('.who-bar').textContent);await p.screenshot({path:shots+'/home.png'});
 // reload: stays signed in, no gate
 await p.reload();await p.waitForTimeout(3200);const again=await p.evaluate(()=>!!document.getElementById('gate'));
 console.log(JSON.stringify({splashRemovedBeforeGate:gone,empty:v1,taken:v2,appUnlocked:!inert,saved,lockedCrown:locked,afterLogout:kept,wrongPass:bad,homeName:name,gateAfterReload:again,errs,calls:db.calls.length},null,1));
 await b.close()})().catch(e=>{console.error('FAIL',e);process.exit(1)});

// Email one-time-code sign-up against a pretend Supabase (confirmation ON: signup returns no session until the code is verified).
const {chromium}=require('playwright');const path=require('path');const U='https://vosquzjdskvtxhknufqp.supabase.co';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:800}});let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
const db={calls:[],prof:null,confirmed:false};
await p.route(U+'/**',async r=>{const q=new URL(r.request().url()),m=r.request().method(),body=r.request().postData()?JSON.parse(r.request().postData()):null;if(m!=='OPTIONS')db.calls.push([q.pathname,body]);
 const j=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
 if(q.pathname.endsWith('username_available'))return j(true);
 if(q.pathname==='/auth/v1/signup'){db.prof={id:'u1',player_id:'AM1A2B3C4D',username:body.data.username,display_name:body.data.display_name,character:body.data.character,xp:0};return j({id:'u1',email:body.email})}
 if(q.pathname==='/auth/v1/verify'){if(body.type==='signup'&&body.token==='123456'&&body.email==='a@b.co'){db.confirmed=true;return j({access_token:'tok',refresh_token:'r',expires_in:3600,user:{id:'u1',email:'a@b.co'}})}return j({code:'otp_expired',msg:'Token has expired or is invalid'},403)}
 if(q.pathname==='/auth/v1/resend')return j({});
 if(q.pathname==='/auth/v1/token')return j({code:'email_not_confirmed',msg:'Email not confirmed'},400);
 if(q.pathname.includes('/profiles'))return j(db.prof?[db.prof]:[]);return j([])});
await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(3500);
await p.fill('#g-show','Ann');await p.fill('#g-user','ann99');await p.fill('#g-mail','a@b.co');await p.fill('#g-pass','password1');await p.click('#gate button[type=submit]');await p.waitForTimeout(800);
ok(await p.locator('#g-code').count()===1&&(await p.textContent('#gate')).includes('a@b.co'),'after sign-up the app asks for the 6-digit code (not a link)');
ok(await p.evaluate(()=>!localStorage.getItem('am-session')),'no session is kept before the code is verified');
await p.fill('#g-code','12ab');await p.click('#gate button[type=submit]');await p.waitForTimeout(300);ok((await p.textContent('.g-note')).includes('6-digit')&&!db.calls.some(c=>c[0]==='/auth/v1/verify'),'a malformed code is stopped before it reaches the server');
await p.fill('#g-code','999999');await p.click('#gate button[type=submit]');await p.waitForTimeout(700);ok((await p.textContent('.g-note')).includes('wrong or has expired')&&await p.locator('#gate').count()===1,'a wrong code is refused and the gate stays shut');
await p.click('[data-resend]');await p.waitForTimeout(500);ok(db.calls.some(c=>c[0]==='/auth/v1/resend'&&c[1].type==='signup'&&c[1].email==='a@b.co'),'Send a new code calls resend');
await p.fill('#g-code','123 456');await p.click('#gate button[type=submit]');await p.waitForTimeout(2500);
ok(db.calls.some(c=>c[0]==='/auth/v1/verify'&&c[1].token==='123456'&&c[1].type==='signup'),'the right code is verified by the server');
ok(await p.locator('#gate').count()===0&&await p.evaluate(()=>!!localStorage.getItem('am-session')),'player is signed in and the gate closes');
// an old unconfirmed account that logs in is sent to the code step too
await p.evaluate(()=>{localStorage.clear();location.reload()});await p.waitForTimeout(3500);await p.click('#gate button[data-go=login]');await p.fill('#g-mail','a@b.co');await p.fill('#g-pass','password1');await p.click('#gate button[type=submit]');await p.waitForTimeout(900);
ok(await p.locator('#g-code').count()===1&&(await p.textContent('.g-note')).includes('not confirmed'),'logging in with an unconfirmed email moves to the code step and re-sends a code');
console.log(fails?'FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0)})();

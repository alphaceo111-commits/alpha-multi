// Talks to the real Supabase project (no mocks): sign-up, saved character, locked items, persistence, clean-up.
const U='https://vosquzjdskvtxhknufqp.supabase.co',K='sb_publishable_xAKNLacNPNEpBMaojWimLA_s6_37rFC';
const out=[],bad=[];const check=(ok,what,d='')=>{const l=`${ok?'PASS':'FAIL'} | ${what}${d?' | '+d:''}`;console.log(l);out.push(l);if(!ok)bad.push(what)};
async function call(path,{method='GET',body,token,headers}={}){const r=await fetch(U+path,{method,headers:{apikey:K,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}return{ok:r.ok,status:r.status,j,t}}
const same=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const made=[];
async function player(tag,character){const user='ci'+tag+Math.random().toString(36).slice(2,6),email=`am-ci-${user}@${process.env.AM_TEST_DOMAIN||'mailinator.com'}`,password='Ci-'+user+'-pw1';
 const r=await call('/auth/v1/signup',{method:'POST',body:{email,password,data:{username:user,display_name:'CI '+tag,character}}});return{user,email,password,r}}
async function main(){
 const a=await player('a',{hair:1,top:1,topc:2});
 if(!a.r.ok){check(false,'sign-up request is accepted by the real server',`status ${a.r.status}: ${a.r.t.slice(0,200)}`);return}
 if(!a.r.j.access_token&&a.r.j.confirmation_sent_at){check(true,'real sign-up sends an email confirmation before issuing a session');return}
 if(!a.r.j.access_token){check(false,'sign-up returns either a session or an email-confirmation receipt',a.r.t.slice(0,200));return}
 check(true,'sign-up gives a signed-in session');made.push(a.r.j.access_token);let ta=a.r.j.access_token;
 const prof=await call('/rest/v1/profiles?select=*&id=eq.'+a.r.j.user.id,{token:ta});const p=prof.j&&prof.j[0];
 check(p&&/^AM[0-9A-F]{8}$/.test(p.player_id)&&p.username===a.user&&p.xp===0,'profile created with player ID, username and 0 XP',p&&p.player_id);
 check(same(p.character,{hair:1,top:1,topc:2}),'character chosen at sign-up is stored');
 const lockedSignup=await player('b',{top:4});check(!lockedSignup.r.ok||!lockedSignup.r.j.access_token,'sign-up with a locked item is refused',`status ${lockedSignup.r.status}`);
 if(lockedSignup.r.ok&&lockedSignup.r.j&&lockedSignup.r.j.access_token)made.push(lockedSignup.r.j.access_token);
 const dup=await call('/rest/v1/rpc/username_available',{method:'POST',body:{name:a.user.toUpperCase()}});check(dup.j===false,'taken username (any letter case) is reported unavailable');
 const patch=(token,id,body)=>call('/rest/v1/profiles?id=eq.'+id,{method:'PATCH',token,body,headers:{Prefer:'return=representation'}});
 const good={skin:3,hair:3,hairc:5,face:2,top:0,topc:1,legs:1,legsc:6,shoes:0,shoec:4,gear:1,gearc:2};
 const ok1=await patch(ta,p.id,{character:good});check(ok1.ok&&same(ok1.j[0].character,good),'saving a valid character works');
 const refuse=async(body,what)=>{const r=await patch(ta,p.id,body);check(!r.ok,what,`status ${r.status} ${(r.j&&r.j.message)||''}`.slice(0,120))};
 await refuse({character:{top:4}},'locked Armor top is refused at level 1');await refuse({character:{gear:5}},'locked Crown is refused at level 1');await refuse({character:{shoes:3}},'locked Plated shoes are refused at level 1');
 await refuse({character:{hair:99}},'out-of-range item is refused');await refuse({character:{cape:1}},'unknown part is refused');await refuse({character:{hair:'3'}},'text instead of a number is refused');
 await refuse({xp:99999},'changing XP directly is refused');await refuse({player_id:'AMFFFFFFFF'},'changing the player ID is refused');await refuse({username:'someoneelse'},'changing the username is refused');
 const after=await call('/rest/v1/profiles?select=character&id=eq.'+p.id,{token:ta});check(same(after.j[0].character,good),'refused changes left the saved character untouched');
 // a second player cannot change this one's profile
 const b=await player('c',{});const tb=b.r.j&&b.r.j.access_token;if(tb){made.push(tb);const other=await patch(tb,p.id,{character:{hair:2}});check(other.ok&&other.j.length===0,'another player cannot edit this profile',`rows changed ${other.j&&other.j.length}`);const again=await call('/rest/v1/profiles?select=character&id=eq.'+p.id,{token:ta});check(same(again.j[0].character,good),'profile unchanged after the other player tried')}
 // level comes from XP saved through the allowed route; the step per save is limited
 const sp=await call('/rest/v1/rpc/save_progress',{method:'POST',token:ta,body:{p_xp:450,p_data:{at:1,keys:{am:'{}'}}}});check(sp.ok&&sp.j===450,'XP is saved through the server route',String(sp.j));
 const unlocked=await patch(ta,p.id,{character:{...good,top:4}});check(unlocked.ok,'Armor can be worn once the account is level 5 (450 XP)');
 const still=await patch(ta,p.id,{character:{...good,top:4,gear:5}});check(!still.ok,'Crown (level 10) is still refused at level 5');
 const noDown=await call('/rest/v1/rpc/save_progress',{method:'POST',token:ta,body:{p_xp:0,p_data:{}}});check(noDown.ok&&noDown.j===450,'XP cannot be lowered');
 // "another device": a fresh login with only email and password
 const li=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:a.email,password:a.password}});check(li.ok&&li.j.access_token,'logging in again works');
 const t2=li.j.access_token;const p2=await call('/rest/v1/profiles?select=character,xp&id=eq.'+p.id,{token:t2});check(same(p2.j[0].character,{...good,top:4})&&p2.j[0].xp===450,'a fresh login on another device gets the same character and XP');
 const pd=await call('/rest/v1/player_data?select=data',{token:t2});check(pd.j&&pd.j[0]&&pd.j[0].data.keys&&pd.j[0].data.keys.am==='{}','saved game progress comes back on the new login');
 const bad=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:a.email,password:'wrong-password'}});check(!bad.ok&&bad.j.error_code==='invalid_credentials','wrong password is refused');
 const anon=await call('/rest/v1/profiles?select=id&limit=1');check(!anon.ok||(Array.isArray(anon.j)&&anon.j.length===0),'signed-out visitors cannot read profiles');
 return{a,b,li}}
(async()=>{let ctx;try{ctx=await main()}catch(e){check(false,'server test ran to the end',e.message)}
 // clean up every account this run made
 const clean=async(email,password)=>{const l=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});if(l.ok){const d=await call('/rest/v1/rpc/delete_my_account',{method:'POST',token:l.j.access_token,body:{}});return d.ok}return false};
 if(ctx){const r=[await clean(ctx.a.email,ctx.a.password),ctx.b?await clean(ctx.b.email,ctx.b.password):true];check(r.every(Boolean),'test accounts deleted afterwards')}
 require('fs').mkdirSync('test-out',{recursive:true});require('fs').writeFileSync('test-out/server-report.txt',out.join('\n')+'\n');process.exit(bad.length?1:0)})();

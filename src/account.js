// Accounts, saved progress, character and the opening screen. Every player signs in; there are no guests.
// The key below is Supabase's publishable key: it is meant to ship inside apps. What each player may
// read or change is enforced on the server by row security (supabase/migrations).
const AM_API={url:'https://vosquzjdskvtxhknufqp.supabase.co',key:'sb_publishable_xAKNLacNPNEpBMaojWimLA_s6_37rFC'};
var amPortrait='';
const AM_SAVES=['am','am-xp','am-arena','am-arena-record','am-chess-record','am-chess3d','am-ludo','am-ludo-game','am-ludo-record','am-mafia','am-mafia-game','am-mafia-record','am-pool','am-pool-record','am-vehicle-paint'];
const amGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const amPut=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const amRaw=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
let amSession=amGet('am-session'),amUser=amGet('am-account'),amRefreshing=null,amView=null;

// ---- talking to the server ----
class AmError extends Error{constructor(message,status,code){super(message);this.status=status;this.code=code}}
async function amCall(path,{method='GET',body,token,headers}={}){const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000);let r;
 try{r=await fetch(AM_API.url+path,{method,signal:stop.signal,headers:{apikey:AM_API.key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined})}
 catch(e){throw new AmError('No connection. Check your internet and try again.',0,'offline')}finally{clearTimeout(timer)}
 const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch(e){}
 if(!r.ok)throw new AmError((data&&(data.msg||data.message||data.error_description))||'The server could not do that. Try again.',r.status,data&&(data.error_code||data.code));
 return data}
function amKeep(d){amSession={access:d.access_token,refresh:d.refresh_token,until:Date.now()+(d.expires_in||3600)*1000,id:d.user.id,email:d.user.email};amPut('am-session',amSession)}
async function amToken(){if(!amSession)throw new AmError('Signed out',401,'signed_out');if(Date.now()<amSession.until-60000)return amSession.access;
 // one refresh at a time: a refresh token can only be used once
 amRefreshing=amRefreshing||amCall('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:amSession.refresh}}).then(amKeep).finally(()=>amRefreshing=null);
 await amRefreshing;return amSession.access}
const amAuthed=async(path,opt={})=>amCall(path,{...opt,token:await amToken()});
// the server says this login is no longer good (password changed, account deleted)
const amDead=e=>e.status===401||e.status===403||(e.status===400&&/refresh_token|session|invalid_grant/.test(String(e.code)+e.message));

// ---- profile and saved progress ----
function amShow(p){amUser=p;amPut('am-account',p);playerName=p.display_name;amRaw('am-name',p.display_name);amRaw('am-hue',String(amHue(p.character)));playerHue=amHue(p.character)}
async function amLoadProfile(){const rows=await amAuthed('/rest/v1/profiles?select=*&id=eq.'+amSession.id);if(!Array.isArray(rows))throw new AmError('The profile service returned an invalid response. Your saved profile is still available.',503,'profile_response');if(!rows.length)throw new AmError('This account no longer exists',401,'gone');amShow(rows[0]);return rows[0]}
const amSnapshot=()=>{const keys={};for(const k of AM_SAVES){const v=amRaw(k);if(v!==null)keys[k]=v}return keys};
function amApply(keys){for(const k of AM_SAVES)amRaw(k,k in keys?keys[k]:null);const s=amGet('am')||{};stats=s.stats||{ttt:{w:0,l:0,d:0},c4:{w:0,l:0,d:0}};last=s.last||null;bonus=+(amRaw('am-xp')||0)}
async function amPush(){if(!amSession||!amUser)return;const keys=amSnapshot(),print=JSON.stringify(keys),mark=amGet('am-sync')||{};if(mark.print===print&&mark.id===amSession.id)return;
 const at=Date.now(),level=await amAuthed('/rest/v1/rpc/save_progress',{method:'POST',body:{p_xp:Math.round(xp()),p_data:{at,keys}}});amPut('am-sync',{id:amSession.id,at,print});if(amUser&&typeof level==='number'){amUser.xp=level;amPut('am-account',amUser)}}
// newer progress from another phone replaces this one's; otherwise this phone's is sent up
async function amSync(){const rows=await amAuthed('/rest/v1/player_data?select=data'),remote=(rows[0]||{}).data||{},mark=amGet('am-sync')||{};
 if(remote.keys&&(mark.id!==amSession.id||remote.at>mark.at)){amApply(remote.keys);amPut('am-sync',{id:amSession.id,at:remote.at,print:JSON.stringify(amSnapshot())})}else await amPush()}
function amForget(){amSession=amUser=null;for(const k of['am-session','am-account','am-sync','am-name','am-hue','am-portrait'])amRaw(k,null);amApply({});amPortrait='';playerName='Player';playerHue=210}
async function amSignOut(){try{await amPush()}catch(e){}try{if(typeof ntfLogout==='function')await ntfLogout()}catch(e){}try{await amCall('/auth/v1/logout?scope=local',{method:'POST',token:amSession.access})}catch(e){}amForget();view='home';render();amGate('login','')}
setInterval(()=>{amPush().catch(()=>{})},30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)amPush().catch(()=>{})});

// ---- profile screen ----
let amDraft=null,amNote='';
function amProfileHtml(record){const u=amUser||{display_name:playerName,username:'',player_id:'',character:{}};const level=amLevel();
 return`<section class="am-card"><div class="am-stage"><canvas id="am-3d" aria-label="Your character. Drag to turn."></canvas></div><div class="am-who"><h1>${safe(u.display_name)}</h1><p>@${safe(u.username)}</p><span class="lv"><i>LV</i>${level}</span></div><p class="am-id">Player ID <b>${safe(u.player_id)}</b> <button data-am="copy">Copy</button></p><div class="xpbar" role="img" aria-label="${xp()%100} of 100 XP to next level"><i style="width:${xp()%100}%"></i></div><div class="xpmeta"><span>${xp()} XP</span><span>${100-xp()%100} to level ${level+1}</span></div><button class="play" data-am="edit">Edit character</button></section>
 <p class="am-note" aria-live="polite">${safe(amNote)}</p>
 ${record}
 <h2>Account</h2><label for="am-name">Display name</label><input id="am-name" maxlength="24" value="${safe(u.display_name)}"><button data-am="save-name">Save name</button><p class="am-small">Signed in as ${safe(amSession?amSession.email:'')}</p>
 <h2>Privacy</h2><label for="am-msg">Who can message me</label><select id="am-msg" data-priv="who_can_message">${[['everyone','Everyone'],['friends','Friends only'],['nobody','Nobody']].map(([v,t])=>`<option value="${v}" ${(u.who_can_message||'everyone')===v?'selected':''}>${t}</option>`).join('')}</select><label class="am-check"><input type="checkbox" data-priv="show_activity" ${u.show_activity===false?'':'checked'}> Show what I am playing to others</label>
 <label for="am-newpass">New password</label><input id="am-newpass" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters"><button data-am="password">Change password</button>
 ${typeof ntfCardHtml==='function'?ntfCardHtml():''}
 ${typeof updCardHtml==='function'?updCardHtml():''}
 <div class="row"><button data-am="logout">Log out</button><button data-am="delete" class="am-danger">Delete account</button></div>`}
const amSay=t=>{amNote=t;const n=document.querySelector('.am-note');if(n){n.textContent=t;n.scrollIntoView({block:'nearest'})}};
let amSure=0;
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!t.closest('#app'))return;
 const a=t.dataset.am;if(!a||!amSession)return;const mine='/rest/v1/profiles?id=eq.'+amSession.id,patch=body=>amAuthed(mine,{method:'PATCH',body,headers:{Prefer:'return=representation'}});
 try{t.disabled=true;
  if(a==='copy'){try{await navigator.clipboard.writeText(amUser.player_id);amSay('Player ID copied')}catch(_){amSay('Your Player ID is '+amUser.player_id)}}
  if(a==='edit')amEdOpen();
  if(a==='save-name'){const name=document.getElementById('am-name').value.trim();if(!name)return amSay('Enter a name');amSay('Saving…');amShow((await patch({display_name:name}))[0]);amNote='Name saved';render()}
  if(a==='password'){const p=document.getElementById('am-newpass').value;if(p.length<8)return amSay('Use at least 8 characters');amSay('Saving…');await amAuthed('/auth/v1/user',{method:'PUT',body:{password:p}});document.getElementById('am-newpass').value='';amSay('Password changed')}
  if(a==='logout')await amSignOut();
  if(a==='delete'){if(Date.now()>amSure){amSure=Date.now()+6000;t.textContent='Tap again to delete for ever';amSay('This removes your account, profile and progress. It cannot be undone.')}else{await amAuthed('/rest/v1/rpc/delete_my_account',{method:'POST',body:{}});amForget();view='home';render();amGate('register','Your account was deleted.')}}
 }catch(x){amSay(x.message)}finally{t.disabled=false}});
const amBaseRender=render;
render=function(){if(amView){amView.done();amView=null}if(view!=='profile')amNote='';amBaseRender();if(view==='profile')amMount()};

// ---- sign up and log in ----
const AM_MARK=document.getElementById('am-mark')?document.getElementById('am-mark').innerHTML:'';
let amBusy=false,amStep='register',amPend='';
function amGate(step,note){amStep=step;let g=document.getElementById('gate');if(!g){g=document.createElement('div');g.id='gate';document.body.append(g);g.addEventListener('submit',amSubmit);g.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b)amGate(b.dataset.go,'');const r=e.target.closest('button[data-resend]');if(r)amResend(g)})}
 for(const id of['app','nav'])document.getElementById(id).inert=true;const reg=step==='register';
 if(step==='verify'){g.innerHTML=`<form novalidate>${AM_LOGO}<h1>Enter your code</h1><p>We sent a 6-digit code to <b>${safe(amPend)}</b>. Type it here to finish creating your account.</p>
  <label for="g-code">Verification code</label><input id="g-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456" aria-describedby="g-note">
  <p class="g-note" id="g-note" role="alert">${safe(note)}</p><button class="play" type="submit">Verify</button><button type="button" data-resend="1">Send a new code</button><button type="button" data-go="register">Use a different email</button></form>`;return}
 g.innerHTML=`<form novalidate>${AM_LOGO}<h1>${reg?'Create your player':'Welcome back'}</h1><p>${reg?'One account for every game. Your progress follows you to any phone.':'Log in to your Alpha Multi account.'}</p>
  ${reg?'<label for="g-show">Display name</label><input id="g-show" maxlength="24" autocomplete="name" placeholder="Muhammad"><label for="g-user">Username</label><input id="g-user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="muhammad23">':''}
  <label for="g-mail">Email</label><input id="g-mail" type="email" autocomplete="email" autocapitalize="none" spellcheck="false"><label for="g-pass">Password</label><input id="g-pass" type="password" autocomplete="${reg?'new-password':'current-password'}" placeholder="${reg?'At least 8 characters':''}">
  <p class="g-note" role="alert">${safe(note)}</p><button class="play" type="submit">${reg?'Create account':'Log in'}</button><button type="button" data-go="${reg?'login':'register'}">${reg?'I already have an account':'Create a new account'}</button>
  ${reg?'<p class="am-small">Use an email you own. Password reset by email is not available yet, so keep your password safe.</p>':''}</form>`}
function amOpen(){const g=document.getElementById('gate');if(g)g.remove();for(const id of['app','nav'])document.getElementById(id).inert=false}
async function amResend(g){const n=g.querySelector('.g-note');if(amBusy||!amPend)return;amBusy=true;try{await amCall('/auth/v1/resend',{method:'POST',body:{type:'signup',email:amPend}});n.textContent='A new code is on its way. Check your email.'}catch(x){n.textContent=x.status===429?'Wait a minute before asking for another code.':x.message}finally{amBusy=false}}
async function amSubmit(e){e.preventDefault();if(amBusy)return;const f=e.target,val=id=>{const x=f.querySelector(id);return x?x.value.trim():''},note=f.querySelector('.g-note'),button=f.querySelector('[type=submit]'),tell=t=>note.textContent=t;
 if(amStep==='verify'){const code=val('#g-code').replace(/\s/g,'');if(!/^\d{6,8}$/.test(code))return tell('Enter the 6-digit code from your email.');
  amBusy=true;button.disabled=true;tell('Checking the code…');
  try{const d=await amCall('/auth/v1/verify',{method:'POST',body:{type:'signup',email:amPend,token:code}});if(!d.access_token)return tell('That code did not work. Ask for a new one.');amKeep(d);amPend='';
   await amLoadProfile();await amSync().catch(()=>{});amMakePortrait();view='profile';amNote='';amOpen();render();amEdOpen('Welcome. Make your character, then save.')}
  catch(x){tell(x.status===429?'Too many tries. Wait a minute and try again.':'That code is wrong or has expired. Check it, or ask for a new one.')}
  finally{amBusy=false;button.disabled=false}return}
 const reg=amStep==='register',email=val('#g-mail').toLowerCase(),password=f.querySelector('#g-pass').value,username=val('#g-user').toLowerCase().replace(/^@/,''),shown=val('#g-show');
 if(reg&&!shown)return tell('Enter the name other players will see.');
 if(reg&&!/^[a-z][a-z0-9_]{2,19}$/.test(username))return tell('Username: 3 to 20 letters, numbers or _, starting with a letter.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return tell('Enter a valid email address.');
 if(reg?password.length<8:!password)return tell(reg?'Use a password of at least 8 characters.':'Enter your password.');
 amBusy=true;button.disabled=true;tell(reg?'Creating your account…':'Logging in…');
 try{if(reg){if(!await amCall('/rest/v1/rpc/username_available',{method:'POST',body:{name:username}}))return tell('That username is taken. Try another.');
    const d=await amCall('/auth/v1/signup',{method:'POST',body:{email,password,data:{username,display_name:shown,character:amDefault()}}});
    if(!d.access_token){amPend=email;amBusy=false;return amGate('verify','')}amKeep(d)}
   else{const d=await amCall('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});amForget();amKeep(d)}
  await amLoadProfile();await amSync().catch(()=>{});amMakePortrait();view=reg?'profile':'home';amNote='';amOpen();render();if(reg)amEdOpen('Welcome. Make your character, then save.')}
 catch(x){if(x.code==='email_not_confirmed'){amPend=email;amBusy=false;amCall('/auth/v1/resend',{method:'POST',body:{type:'signup',email}}).catch(()=>{});return amGate('verify','Your email is not confirmed yet. We sent you a new code.')}tell(x.code==='invalid_credentials'?'Wrong email or password.':x.code==='user_already_exists'?'That email already has an account. Log in instead.':x.status===429?'Too many tries. Wait a minute and try again.':/Database error/.test(x.message)?'That username was just taken. Try another.':x.message)}
 finally{amBusy=false;button.disabled=false}}

// ---- opening screen: the bar follows real steps, and nothing waits longer than the animation ----
async function amBoot(){const splash=document.getElementById('splash'),bar=splash&&splash.querySelector('.sp-bar i'),word=splash&&splash.querySelector('.sp-step'),began=window.amStart||performance.now();
 const step=(done,text)=>{if(bar)bar.style.transform=`scaleX(${done})`;if(word)word.textContent=text};
 const tag=splash&&splash.querySelector('.sp-tagline'),PH=['ENTER THE ALPHA WORLD','YOUR CITY. YOUR GAMES. YOUR LEGACY.','CONNECT. COMPETE. DOMINATE.','A NEW WORLD IS WAITING','BUILD YOUR LEGEND'];let pi=0;
 if(splash){const pr=document.createElement('div');pr.className='sp-parts';pr.setAttribute('aria-hidden','true');for(let i=0;i<16;i++){const d=document.createElement('i');d.style.cssText=`left:${(i*37+11)%100}%;--d:${5+(i*7)%6}s;--w:${(i*13)%7-3}vw;animation-delay:-${(i*5)%9}s;width:${2+i%3}px;height:${2+i%3}px`;pr.append(d)}splash.prepend(pr)}
 if(tag){tag.textContent=PH[0];window.amPhT=setInterval(()=>{if(!document.getElementById('splash')){clearInterval(window.amPhT);return}tag.classList.add('sw');setTimeout(()=>{pi=(pi+1)%PH.length;tag.textContent=PH[pi];tag.classList.remove('sw')},220)},1700)}
 const off=typeof navigator!=='undefined'&&navigator.onLine===false;
 step(1/4,off?'Offline: using your saved data':'Preparing your profile');let next=null,note='';
 if(amSession&&amUser){amShow(amUser);
  const fresh=(async()=>{await amLoadProfile();step(2/4,'Syncing your progress');await amSync()})();
  // a slow or missing connection must not keep a signed-in player out
  try{await Promise.race([fresh,new Promise(r=>setTimeout(r,3500))])}catch(e){if(amDead(e)){amForget();next='login';note='Please log in again.'}}
  fresh.then(()=>{amMakePortrait();if(view==='home'||view==='profile')render()}).catch(()=>{})}
 else next=amSession?'login':'register';
 if(amSession&&!amUser){try{await amLoadProfile();next=null}catch(e){note=e.message}}
 if(!next){step(3/4,'Loading your character');await new Promise(r=>setTimeout(r,30));try{if(typeof amBlaze==='function'&&typeof THREE!=='undefined'){amBlaze({}).dispose();amBlazeBike()}}catch(e){}}
 if(next)amGate(next,note);else{amMakePortrait();render()}
 step(1,'Ready to play');const wait=Math.max(0,(matchMedia('(prefers-reduced-motion:reduce)').matches?300:1500)-(performance.now()-began));
 await new Promise(r=>{const t=setTimeout(r,wait);if(splash)splash.onclick=()=>{clearTimeout(t);r()}});
 if(splash){splash.classList.add('gone');setTimeout(()=>splash.remove(),450)}window.amReady=true}
amBoot();

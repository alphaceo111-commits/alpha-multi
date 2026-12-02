// Accounts, saved progress, character and the opening screen. Every player signs in; there are no guests.
// The key below is Supabase's publishable key: it is meant to ship inside apps. What each player may
// read or change is enforced on the server by row security (supabase/migrations).
const AM_API={url:'https://vosquzjdskvtxhknufqp.supabase.co',key:'sb_publishable_xAKNLacNPNEpBMaojWimLA_s6_37rFC'};
var amPortrait='';
const AM_SAVES=['am','am-xp','am-arena','am-arena-record','am-chess-record','am-chess3d','am-ludo','am-ludo-game','am-ludo-record','am-mafia','am-mafia-game','am-mafia-record','am-pool','am-pool-record'];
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
function amShow(p){amUser=p;amPut('am-account',p);playerName=p.display_name;amRaw('am-name',p.display_name);amRaw('am-hue',String(AM_CLOTH_HUE[(p.character||{}).top||0]));playerHue=AM_CLOTH_HUE[(p.character||{}).top||0]}
async function amLoadProfile(){const rows=await amAuthed('/rest/v1/profiles?select=*&id=eq.'+amSession.id);if(!rows.length)throw new AmError('This account no longer exists',401,'gone');amShow(rows[0]);return rows[0]}
const amSnapshot=()=>{const keys={};for(const k of AM_SAVES){const v=amRaw(k);if(v!==null)keys[k]=v}return keys};
function amApply(keys){for(const k of AM_SAVES)amRaw(k,k in keys?keys[k]:null);const s=amGet('am')||{};stats=s.stats||{ttt:{w:0,l:0,d:0},c4:{w:0,l:0,d:0}};last=s.last||null;bonus=+(amRaw('am-xp')||0)}
async function amPush(){if(!amSession||!amUser)return;const keys=amSnapshot(),print=JSON.stringify(keys),mark=amGet('am-sync')||{};if(mark.print===print&&mark.id===amSession.id)return;
 const at=Date.now(),level=await amAuthed('/rest/v1/rpc/save_progress',{method:'POST',body:{p_xp:Math.round(xp()),p_data:{at,keys}}});amPut('am-sync',{id:amSession.id,at,print});if(amUser&&typeof level==='number'){amUser.xp=level;amPut('am-account',amUser)}}
// newer progress from another phone replaces this one's; otherwise this phone's is sent up
async function amSync(){const rows=await amAuthed('/rest/v1/player_data?select=data'),remote=(rows[0]||{}).data||{},mark=amGet('am-sync')||{};
 if(remote.keys&&(mark.id!==amSession.id||remote.at>mark.at)){amApply(remote.keys);amPut('am-sync',{id:amSession.id,at:remote.at,print:JSON.stringify(amSnapshot())})}else await amPush()}
function amForget(){amSession=amUser=null;for(const k of['am-session','am-account','am-sync','am-name','am-hue','am-portrait'])amRaw(k,null);amApply({});amPortrait='';playerName='Player';playerHue=210}
async function amSignOut(){try{await amPush()}catch(e){}try{await amCall('/auth/v1/logout?scope=local',{method:'POST',token:amSession.access})}catch(e){}amForget();view='home';render();amGate('login','')}
setInterval(()=>{amPush().catch(()=>{})},30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)amPush().catch(()=>{})});

// ---- the character ----
const AM_SKIN=['#f6d2b4','#dfac84','#bd8660','#8c5a3c','#5c3825'],AM_HAIRC=['#16110f','#4a2c1d','#9a6a33','#d8b25a','#8c8f99','#7a2f2f'];
const AM_CLOTH=['#2f6df0','#d8434f','#1f9d6c','#e0a030','#7b4ddb','#e8eaf0','#23262f'],AM_CLOTH_HUE=[218,355,155,40,262,210,225];
const AM_LOOKS={skin:{label:'Skin',colors:AM_SKIN},hair:{label:'Hair',names:['Short','Tall','Bun','Long','Cap','None']},hairc:{label:'Hair colour',colors:AM_HAIRC},build:{label:'Build',names:['Slim','Regular','Broad']},
 top:{label:'Top',colors:AM_CLOTH},legs:{label:'Trousers',colors:AM_CLOTH},extra:{label:'Accessory',names:['None','Glasses','Headset','Visor','Crown'],level:[1,1,1,5,10]}};
const amDefault=()=>({skin:2,hair:0,hairc:0,build:1,top:0,legs:6,extra:0});
const amClean=c=>{const d=amDefault();for(const k in d){const n=(AM_LOOKS[k].colors||AM_LOOKS[k].names).length;if(c&&Number.isInteger(c[k])&&c[k]>=0&&c[k]<n)d[k]=c[k]}return d};
function amFigure(look){const c=amClean(look),g=new THREE.Group(),mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const skin=mat(AM_SKIN[c.skin],.6),top=mat(AM_CLOTH[c.top]),legs=mat(AM_CLOTH[c.legs]),hair=mat(AM_HAIRC[c.hairc],.85),dark=mat('#14161d',.4,.3),gold=mat('#e2ac45',.3,.85),wide=[.88,1,1.15][c.build];
 const add=(geo,m,x=0,y=0,z=0,parent=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o};
 const limb=(r1,r2,len,m,x,y,tilt=0)=>{const hold=new THREE.Group();hold.position.set(x,y,0);hold.rotation.z=tilt;g.add(hold);add(new THREE.CylinderGeometry(r1,r2,len,14),m,0,-len/2,0,hold);add(new THREE.SphereGeometry(r1,14,10),m,0,0,0,hold);add(new THREE.SphereGeometry(r2,14,10),m,0,-len,0,hold);return hold};
 for(const s of[-1,1]){limb(.17*wide,.13,.98,legs,s*.19*wide,1.12);add(new THREE.BoxGeometry(.27,.15,.46),dark,s*.19*wide,.08,.07);
  const arm=limb(.12*wide,.085,.82,top,s*.52*wide,1.98,s*.16);add(new THREE.SphereGeometry(.1,12,10),skin,0,-.92,0,arm)}
 const body=add(new THREE.CylinderGeometry(.43*wide,.32*wide,.98,20),top,0,1.6,0);body.scale.z=.62;add(new THREE.CylinderGeometry(.34*wide,.34*wide,.12,20),dark,0,1.1,0).scale.z=.66;
 const sh=add(new THREE.SphereGeometry(.43*wide,20,12),top,0,2.05,0);sh.scale.set(1,.34,.62);add(new THREE.CylinderGeometry(.13,.15,.22,14),skin,0,2.22,0);
 const head=new THREE.Group();head.position.y=2.62;g.add(head);add(new THREE.SphereGeometry(.36,28,20),skin,0,0,0,head).scale.set(.95,1.08,.95);
 for(const s of[-1,1]){add(new THREE.SphereGeometry(.043,10,8),dark,s*.12,.02,.325,head);add(new THREE.BoxGeometry(.12,.028,.04),hair,s*.12,.12,.33,head);add(new THREE.SphereGeometry(.07,10,8),skin,s*.34,-.02,0,head)}
 add(new THREE.SphereGeometry(.05,10,8),skin,0,-.07,.35,head);add(new THREE.BoxGeometry(.14,.028,.03),mat('#8d4a44'),0,-.18,.32,head);
 const cap=(r,cut,m)=>{const o=add(new THREE.SphereGeometry(r,28,14,0,Math.PI*2,0,cut),m,0,.05,-.02,head);o.rotation.x=-.28;return o};
 if(c.hair===0)cap(.385,1.35,hair);if(c.hair===1){cap(.385,1.3,hair);const q=add(new THREE.SphereGeometry(.25,20,14),hair,0,.36,.04,head);q.scale.set(1.1,.85,1)}
 if(c.hair===2){cap(.385,1.4,hair);add(new THREE.SphereGeometry(.15,18,12),hair,0,.35,-.2,head)}if(c.hair===3){cap(.39,1.5,hair);const back=add(new THREE.CylinderGeometry(.33,.27,.6,20,1,false,Math.PI*.55,Math.PI*.9),hair,0,-.22,-.04,head);back.material.side=THREE.DoubleSide}
 if(c.hair===4){const m=mat(AM_CLOTH[c.top]);cap(.4,1.3,m);const brim=add(new THREE.CylinderGeometry(.24,.24,.035,20,1,false,-Math.PI/2,Math.PI),m,0,.2,.28,head);brim.rotation.x=.08}
 if(c.extra===1){for(const s of[-1,1])add(new THREE.TorusGeometry(.083,.014,8,22),dark,s*.12,.02,.365,head);add(new THREE.BoxGeometry(.08,.016,.016),dark,0,.03,.37,head)}
 if(c.extra===2){const band=add(new THREE.TorusGeometry(.4,.028,8,30,Math.PI),dark,0,0,0,head);band.position.y=.03;for(const s of[-1,1])add(new THREE.CylinderGeometry(.11,.11,.09,18),mat('#38e8ff',.3,.4),s*.39,0,0,head).rotation.z=Math.PI/2}
 if(c.extra===3){const v=add(new THREE.CylinderGeometry(.37,.37,.13,28,1,true,-1,2),new THREE.MeshStandardMaterial({color:'#38e8ff',emissive:'#12708a',roughness:.15,metalness:.6,transparent:true,opacity:.85,side:THREE.DoubleSide}),0,.03,.02,head)}
 if(c.extra===4){add(new THREE.CylinderGeometry(.24,.24,.1,24,1,true),gold,0,.42,0,head).material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(new THREE.ConeGeometry(.055,.16,8),gold,Math.sin(a)*.23,.54,Math.cos(a)*.23,head)}}
 return g}
function amStage(canvas,w,h,look){const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(w,h,false);r.outputEncoding=THREE.sRGBEncoding;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,w/h,.1,40);scene.add(new THREE.HemisphereLight('#dfe8ff','#2a1c14',.75));const key=new THREE.DirectionalLight('#fff0d8',.85);key.position.set(2.5,4,4);scene.add(key);const rim=new THREE.DirectionalLight('#38e8ff',.7);rim.position.set(-4,3,-3);scene.add(rim);
 let figure=amFigure(look);scene.add(figure);
 const free=o=>o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});
 return{r,scene,cam,get figure(){return figure},set(l){const turn=figure.rotation.y;scene.remove(figure);free(figure);figure=amFigure(l);figure.rotation.y=turn;scene.add(figure)},draw(){r.render(scene,cam)},done(){free(figure);r.dispose();r.forceContextLoss()}}}
// a small head-and-shoulders picture for the menus
function amMakePortrait(){if(!amUser)return;const key=JSON.stringify(amClean(amUser.character)),old=amGet('am-portrait');if(old&&old.key===key){amPortrait=old.url;return}
 try{const canvas=document.createElement('canvas'),s=amStage(canvas,128,128,amUser.character);s.cam.position.set(0,2.55,2.5);s.cam.lookAt(0,2.46,0);s.figure.rotation.y=.25;s.draw();amPortrait=canvas.toDataURL('image/png');amPut('am-portrait',{key,url:amPortrait});s.done()}catch(e){amPortrait=''}}

// the full-height preview that can be turned with a finger
function amMount(){const canvas=document.getElementById('am-3d');if(!canvas||!amUser)return;const w=canvas.clientWidth||320,h=canvas.clientHeight||340;let s;
 try{s=amStage(canvas,w,h,amUser.character)}catch(e){canvas.replaceWith(Object.assign(document.createElement('p'),{textContent:'3D preview is not available on this phone.'}));return}
 s.cam.position.set(0,1.9,6.9);s.cam.lookAt(0,1.55,0);let raf=0,turn=.35,drag=null,idle=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const frame=t=>{raf=requestAnimationFrame(frame);if(!drag&&!still&&t>idle)turn+=.006;s.figure.rotation.y=turn;s.draw()};raf=requestAnimationFrame(frame);
 canvas.onpointerdown=e=>{drag={x:e.clientX,turn};try{canvas.setPointerCapture(e.pointerId)}catch(_){}};canvas.onpointermove=e=>{if(drag)turn=drag.turn+(e.clientX-drag.x)*.012};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;idle=performance.now()+2500};
 amView={set:l=>s.set(l),done(){cancelAnimationFrame(raf);s.done()},turn:()=>turn}}

// ---- profile screen ----
let amDraft=null,amNote='';
const amLevel=()=>1+(xp()/100|0);
function amLooksHtml(){const c=amDraft;return Object.entries(AM_LOOKS).map(([k,o])=>`<fieldset class="am-look"><legend>${o.label}</legend><div>${(o.colors||o.names).map((v,i)=>{const locked=o.level&&o.level[i]>amLevel();return o.colors?`<button data-look="${k}:${i}" class="am-dot ${c[k]===i?'on':''}" style="--c:${v}" aria-label="${o.label} ${i+1}" aria-pressed="${c[k]===i}"></button>`:`<button data-look="${k}:${i}" class="${c[k]===i?'on':''}" aria-pressed="${c[k]===i}" ${locked?'disabled':''}>${v}${locked?` (level ${o.level[i]})`:''}</button>`}).join('')}</div></fieldset>`).join('')}
function amProfileHtml(record){const u=amUser||{display_name:playerName,username:'',player_id:'',character:{}};amDraft=amDraft||amClean(u.character);const level=amLevel();
 return`<section class="am-card"><canvas id="am-3d" aria-label="Your character. Drag to turn."></canvas><h1>${safe(u.display_name)}</h1><p>@${safe(u.username)}</p><p class="am-id">Player ID <b>${safe(u.player_id)}</b> <button data-am="copy">Copy</button></p><div class="xp" role="img" aria-label="${xp()%100} of 100 XP to next level"><i style="width:${xp()%100}%"></i></div><p>Level ${level}, ${xp()} XP</p></section>
 <p class="am-note" aria-live="polite">${safe(amNote)}</p><h2>Character</h2><div id="am-looks">${amLooksHtml()}</div><button class="play" data-am="save-look">Save character</button><p class="am-small">Your character shows on your profile. Putting it inside each game comes later.</p>
 <h2>Record against the computer</h2>${record}
 <h2>Account</h2><label for="am-name">Display name</label><input id="am-name" maxlength="24" value="${safe(u.display_name)}"><button data-am="save-name">Save name</button><p class="am-small">Signed in as ${safe(amSession?amSession.email:'')}</p>
 <label for="am-newpass">New password</label><input id="am-newpass" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters"><button data-am="password">Change password</button>
 <div class="row"><button data-am="logout">Log out</button><button data-am="delete" class="am-danger">Delete account</button></div>`}
const amSay=t=>{amNote=t;const n=document.querySelector('.am-note');if(n){n.textContent=t;n.scrollIntoView({block:'nearest'})}};
let amSure=0;
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!t.closest('#app'))return;
 if(t.dataset.look&&amDraft){const[k,i]=t.dataset.look.split(':');amDraft[k]=+i;document.getElementById('am-looks').innerHTML=amLooksHtml();amView&&amView.set(amDraft);return}
 const a=t.dataset.am;if(!a||!amSession)return;const mine='/rest/v1/profiles?id=eq.'+amSession.id,patch=body=>amAuthed(mine,{method:'PATCH',body,headers:{Prefer:'return=representation'}});
 try{t.disabled=true;
  if(a==='copy'){try{await navigator.clipboard.writeText(amUser.player_id);amSay('Player ID copied')}catch(_){amSay('Your Player ID is '+amUser.player_id)}}
  if(a==='save-look'){amSay('Saving…');amShow((await patch({character:amDraft}))[0]);amMakePortrait();amSay('Character saved')}
  if(a==='save-name'){const name=document.getElementById('am-name').value.trim();if(!name)return amSay('Enter a name');amSay('Saving…');amShow((await patch({display_name:name}))[0]);amNote='Name saved';render()}
  if(a==='password'){const p=document.getElementById('am-newpass').value;if(p.length<8)return amSay('Use at least 8 characters');amSay('Saving…');await amAuthed('/auth/v1/user',{method:'PUT',body:{password:p}});document.getElementById('am-newpass').value='';amSay('Password changed')}
  if(a==='logout')await amSignOut();
  if(a==='delete'){if(Date.now()>amSure){amSure=Date.now()+6000;t.textContent='Tap again to delete for ever';amSay('This removes your account, profile and progress. It cannot be undone.')}else{await amAuthed('/rest/v1/rpc/delete_my_account',{method:'POST',body:{}});amForget();view='home';render();amGate('register','Your account was deleted.')}}
 }catch(x){amSay(x.message)}finally{t.disabled=false}});
const amBaseRender=render;
render=function(){if(amView){amView.done();amView=null}if(view!=='profile'){amDraft=null;amNote=''}amBaseRender();if(view==='profile')amMount()};

// ---- sign up and log in ----
const AM_MARK=document.getElementById('am-mark')?document.getElementById('am-mark').innerHTML:'';
let amBusy=false,amStep='register';
function amGate(step,note){amStep=step;let g=document.getElementById('gate');if(!g){g=document.createElement('div');g.id='gate';document.body.append(g);g.addEventListener('submit',amSubmit);g.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b)amGate(b.dataset.go,'')})}
 for(const id of['app','nav'])document.getElementById(id).inert=true;const reg=step==='register';
 g.innerHTML=`<form novalidate><svg viewBox="0 0 200 200" aria-hidden="true">${AM_MARK}</svg><h1>${reg?'Create your player':'Welcome back'}</h1><p>${reg?'One account for every game. Your progress follows you to any phone.':'Log in to your Alpha Multi account.'}</p>
  ${reg?'<label for="g-show">Display name</label><input id="g-show" maxlength="24" autocomplete="name" placeholder="Muhammad"><label for="g-user">Username</label><input id="g-user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="muhammad23">':''}
  <label for="g-mail">Email</label><input id="g-mail" type="email" autocomplete="email" autocapitalize="none" spellcheck="false"><label for="g-pass">Password</label><input id="g-pass" type="password" autocomplete="${reg?'new-password':'current-password'}" placeholder="${reg?'At least 8 characters':''}">
  <p class="g-note" role="alert">${safe(note)}</p><button class="play" type="submit">${reg?'Create account':'Log in'}</button><button type="button" data-go="${reg?'login':'register'}">${reg?'I already have an account':'Create a new account'}</button>
  ${reg?'<p class="am-small">Use an email you own. Password reset by email is not available yet, so keep your password safe.</p>':''}</form>`}
function amOpen(){const g=document.getElementById('gate');if(g)g.remove();for(const id of['app','nav'])document.getElementById(id).inert=false}
async function amSubmit(e){e.preventDefault();if(amBusy)return;const f=e.target,val=id=>{const x=f.querySelector(id);return x?x.value.trim():''},note=f.querySelector('.g-note'),button=f.querySelector('[type=submit]'),tell=t=>note.textContent=t;
 const reg=amStep==='register',email=val('#g-mail').toLowerCase(),password=f.querySelector('#g-pass').value,username=val('#g-user').toLowerCase().replace(/^@/,''),shown=val('#g-show');
 if(reg&&!shown)return tell('Enter the name other players will see.');
 if(reg&&!/^[a-z][a-z0-9_]{2,19}$/.test(username))return tell('Username: 3 to 20 letters, numbers or _, starting with a letter.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return tell('Enter a valid email address.');
 if(reg?password.length<8:!password)return tell(reg?'Use a password of at least 8 characters.':'Enter your password.');
 amBusy=true;button.disabled=true;tell(reg?'Creating your account…':'Logging in…');
 try{if(reg){if(!await amCall('/rest/v1/rpc/username_available',{method:'POST',body:{name:username}}))return tell('That username is taken. Try another.');
    const d=await amCall('/auth/v1/signup',{method:'POST',body:{email,password,data:{username,display_name:shown,character:amDefault()}}});
    if(!d.access_token)return tell('The account needs email confirmation before it can sign in. Open the link sent to your email, then log in.');amKeep(d)}
   else{const d=await amCall('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});amForget();amKeep(d)}
  await amLoadProfile();await amSync().catch(()=>{});amMakePortrait();view=reg?'profile':'home';amNote=reg?'Welcome. Now choose how your character looks.':'';amOpen();render()}
 catch(x){tell(x.code==='invalid_credentials'?'Wrong email or password.':x.code==='user_already_exists'?'That email already has an account. Log in instead.':x.status===429?'Too many tries. Wait a minute and try again.':/Database error/.test(x.message)?'That username was just taken. Try another.':x.message)}
 finally{amBusy=false;button.disabled=false}}

// ---- opening screen: the bar follows real steps, and nothing waits longer than the animation ----
async function amBoot(){const splash=document.getElementById('splash'),bar=splash&&splash.querySelector('.sp-bar i'),word=splash&&splash.querySelector('.sp-step'),began=window.amStart||performance.now();
 const step=(done,text)=>{if(bar)bar.style.transform=`scaleX(${done})`;if(word)word.textContent=text};
 step(1/3,'Opening your account');let next=null,note='';
 if(amSession&&amUser){amShow(amUser);
  const fresh=(async()=>{await amLoadProfile();step(2/3,'Getting your progress');await amSync()})();
  // a slow or missing connection must not keep a signed-in player out
  try{await Promise.race([fresh,new Promise(r=>setTimeout(r,3500))])}catch(e){if(amDead(e)){amForget();next='login';note='Please log in again.'}}
  fresh.then(()=>{amMakePortrait();if(view==='home'||view==='profile')render()}).catch(()=>{})}
 else next=amSession?'login':'register';
 if(amSession&&!amUser){try{await amLoadProfile();next=null}catch(e){note=e.message}}
 if(next)amGate(next,note);else{amMakePortrait();render()}
 step(1,'Ready');const wait=Math.max(0,(matchMedia('(prefers-reduced-motion:reduce)').matches?300:2100)-(performance.now()-began));
 await new Promise(r=>{const t=setTimeout(r,wait);if(splash)splash.onclick=()=>{clearTimeout(t);r()}});
 if(splash){splash.classList.add('gone');setTimeout(()=>splash.remove(),450)}window.amReady=true}
amBoot();

// The new look of the menus: home, games library, party and the profile statistics. Real data only.
const GAME = {
  ludo:['Race four tokens home. Roll, capture and block.','#ffb547','Party table'], mafia:['Hidden roles. Talk, bluff and vote before dawn.','#b04dff','Pass the phone'],
  arena:['Jetpack gunfights. Free-for-all, teams, flags and survival.','#ff6a3d','Action'], pool:['Real physics, spin and calls. Run the table.','#2de2a0','Sports'],
  chess:['A full 3D table. Play the computer or a friend, online or nearby.','#8a5cff','Board'], checkers:['Jump, capture and crown your pieces.','#b04dff','Board'],
  ttt:['The fastest duel there is. Three in a row.','#3aa8ff','Quick'], c4:['Drop discs and line up four before your rival.','#4d7cff','Board'],
  mancala:['Sow seeds around the board and capture the most.','#ffb547','Board'], dominoes:['Match the ends and empty your hand first.','#c9b8ff','Board'],
  spy:['One of you is the spy. Ask, answer and find out who.','#2de2a0','Pass the phone'], word:['Crack the hidden word before you run out of tries.','#b04dff','Solo'],
  penalty:['Pick a corner and beat the keeper.','#b8ff5c','Sports'], memory:['Flip cards and find every pair.','#8a5cff','Solo'], reaction:['Tap the instant it turns green.','#b8ff5c','Solo']};
const ROOMS=['pool','ludo','chess','arena'];
const MODEICON={AI:'Computer','Same phone':'1 phone','Wi-Fi':'Wi-Fi',Online:'Online',Solo:'Solo'};
const ico=n=>({home:'<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',games:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
 friends:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14c2.6 0 4.5 1.8 4.5 4.6"/>',
 party:'<path d="M12 3l2.4 5.2 5.6.7-4.1 3.9 1 5.6L12 15.6 7.1 18.4l1-5.6L4 8.9l5.6-.7z"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
 bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',flag:'<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'})[n]||'';
const icon=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico(n)}</svg>`;
const rec=k=>{try{return{w:0,l:0,d:0,...JSON.parse(localStorage.getItem('am-'+k+'-record'))}}catch(e){return{w:0,l:0,d:0}}};
const totals=()=>{const a=['chess','arena','pool','mafia','ludo'].map(rec);return{w:a.reduce((n,r)=>n+r.w,0),g:a.reduce((n,r)=>n+r.w+r.l+r.d,0)}};
// daily goals: counted from the match records and messages sent today on this phone
const today=()=>new Date().toISOString().slice(0,10);
function daily(){let d;try{d=JSON.parse(localStorage.getItem('am-daily'))}catch(e){}const t=totals();if(!d||d.day!==today()){d={day:today(),g0:t.g,w0:t.w,msgs:0};try{localStorage.setItem('am-daily',JSON.stringify(d))}catch(e){}}return{d,t}}
function dailyBump(){const{d}=daily();d.msgs++;try{localStorage.setItem('am-daily',JSON.stringify(d))}catch(e){}}
const goalsHtml=()=>{const{d,t}=daily(),list=[['Play 3 matches',t.g-d.g0,3,'bolt'],['Win a match',t.w-d.w0,1,'flag'],['Message a friend',d.msgs,1,'chat']];
 return`<div class="goals">${list.map(([n,v,max,i])=>{const done=v>=max;return`<div class="goal${done?' done':''}">${icon(i)}<b>${n}</b><span class="gbar"><i style="width:${Math.min(100,v/max*100)}%"></i></span><small>${done?'Done':Math.min(v,max)+' / '+max}</small></div>`}).join('')}</div><p class="note">Counts Chess, Pool, Arena, Ludo and Mafia matches played today on this phone.</p>`};
const tags=k=>INFO[k][2].map(m=>`<i>${MODEICON[m]||m}</i>`).join('');
const gcard=(k,shape)=>{const g=GAME[k];return`<button class="gc ${shape}" style="--ac:${g[1]}" data-play="${k}" aria-label="Play ${INFO[k][0]}. ${INFO[k][2].join(', ')}"><img src="${art(k,shape==='tall'?300:480,shape==='tall'?400:shape==='round'?480:280)}" alt=""><span class="gc-body"><small>${g[2]}</small><b>${INFO[k][0]}</b>${shape==='row'?`<em>${g[0]}</em>`:''}<span class="tags">${tags(k)}</span></span></button>`};
function lobbyCoins(){try{return typeof WAL!=='undefined'&&WAL.w&&WAL.w.balance!=null?Number(WAL.w.balance).toLocaleString('en-US'):'—'}catch(e){return '—'}}
function lobbyVip(){try{return typeof WAL!=='undefined'&&WAL.vip&&WAL.vip.active?String(WAL.vip.tier||'VIP').toUpperCase():'GET VIP'}catch(e){return 'GET VIP'}}
function lobbyCountry(){try{const c=amUser&&(amUser.country_name||amUser.country||amUser.country_code);return c?safe(c):''}catch(e){return ''}}
function lobbyFlag(){try{const c=String(amUser&&(amUser.country_code||amUser.country_iso2)||'').trim().toUpperCase();return /^[A-Z]{2}$/.test(c)?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):''}catch(e){return ''}}
let amLobbyEventsStarted=false;
function lobbyPromoHtml(){const ev=typeof WAL!=='undefined'&&Array.isArray(WAL.events)?WAL.events.find(x=>x&&x.status==='active'&&new Date(x.ends_at).getTime()>Date.now()):null;
 if(!ev)return '<div class="lobby-promo"><small>LIVE ACTIVITIES</small><b>NO LIVE EVENT</b><span>Check current events and tournaments</span><button data-lobby="events">VIEW EVENTS ›</button></div>';
 const left=Math.max(0,Math.floor((new Date(ev.ends_at).getTime()-Date.now())/1000)),hours=Math.floor(left/3600),mins=Math.floor(left%3600/60);
 return `<div class="lobby-promo"><small>LIVE EVENT · ${hours}H ${mins}M LEFT</small><b>${safe(ev.title||'Live event')}</b><span>${safe(ev.descr||'Join the community event')}</span><button data-lobby="tournament">VIEW EVENT ›</button></div>`;
}
async function lobbyLoadEvents(){if(amLobbyEventsStarted||typeof call!=='function'||typeof WAL==='undefined')return;amLobbyEventsStarted=true;try{const e=await call('events_list');WAL.events=Array.isArray(e)?e:[];if(view==='home'){const p=document.querySelector('.lobby-promo');if(p){const n=document.createElement('div');n.innerHTML=lobbyPromoHtml();p.replaceWith(n.firstElementChild)}}}catch(e){WAL.events=[]}}
function homeHtml(level){const country=lobbyCountry(),gain=xp()%100;
 return`<section class="lobby" aria-label="Alpha Multi home lobby">
 <header class="lobby-header">
  <div class="lobby-player"><button class="lobby-profile" data-view="profile" aria-label="Open player profile">${avatar()}<span><b>${safe(playerName)}</b><small>LV. ${level} · ${gain} / 100 XP</small>${lobbyFlag()?`<small>${lobbyFlag()} ${country}</small>`:country?`<small>${country}</small>`:''}</span></button></div>
  <div class="lobby-economy"><button class="lobby-coins" data-lobby="shop"><span>COINS</span><b>${lobbyCoins()}</b><i>＋</i></button><button class="lobby-vip" data-lobby="vip">♛ <span>${lobbyVip()}</span></button></div>
  <div class="lobby-shortcuts"><button class="lobby-map" data-lobby="map" aria-label="Open Alpha City map"><i>⌖</i><small>MAP</small></button><button data-lobby="events">🎁<small>Events</small></button><button data-lobby="ranks">🏆<small>Rank</small></button><button data-view="friends">♟<small>Friends</small></button><button data-lobby="mail">✉<small>Mail</small></button><button data-lobby="notifications">♧<small>Alerts</small></button><button data-lobby="settings">⚙<small>Settings</small></button></div>
 </header>
 <div class="lobby-world">
  <div class="lobby-city-lights" aria-hidden="true"></div><div class="lobby-cityline" aria-hidden="true"></div>
  <canvas id="lobby-stage" aria-label="Your 3D character and selected vehicle on the Alpha Multi showcase stage"></canvas>
  ${amPortrait?`<img class="lobby-fallback" src="${amPortrait}" alt="" aria-hidden="true">`:''}
  <button class="lobby-select-character" data-lobby="select-character" aria-label="Select your character"></button>
  <button class="lobby-select-vehicle" data-lobby="select-vehicle" aria-label="Select your vehicle"></button>
  <div class="lobby-nameplate"><span class="lobby-wolf">✦</span><span><b>${safe(playerName)}</b><small>PLAYER LEVEL ${level}</small></span></div>
  <div class="lobby-editbar" id="lobby-editbar" hidden><button data-lobby="character">EDIT CHARACTER</button><button data-lobby="vehicle">EDIT VEHICLE</button></div>
 </div>
 <aside class="lobby-side lobby-left" aria-label="Player activities"><button data-lobby="events"><i>✦</i><span>Events</span></button><button data-lobby="daily"><i>♛</i><span>Daily Rewards</span></button><button data-lobby="missions"><i>☑</i><span>Missions</span></button><button data-lobby="pass"><i>⬡</i><span>Battle Pass</span></button></aside>
 <aside class="lobby-side lobby-right" aria-label="Featured activities">${lobbyPromoHtml()}<button data-lobby="shop"><i>🛒</i><span>Shop</span></button><button data-lobby="topup"><i>💎</i><span>Top Up</span></button><button data-lobby="redeem"><i>🎁</i><span>Redeem</span></button></aside>
 <footer class="lobby-footer">
  <button class="lobby-chat" data-lobby="mail"><i>💬</i><span><b>WORLD</b> Join your community</span></button>
  <div class="lobby-dock"><button data-lobby="shop"><i>🛒</i><span>Store</span></button><button data-lobby="inventory"><i>🎒</i><span>Inventory</span></button><button data-lobby="collection"><i>▣</i><span>Collection</span></button><button data-lobby="ranks"><i>🏆</i><span>Leaderboard</span></button><button data-view="friends"><i>♟</i><span>Friends</span></button><button data-lobby="more"><i>☷</i><span>More</span></button></div>
  <div class="lobby-play"><button class="lobby-city-select" data-lobby="map"><span>CURRENT CITY</span><b>ALPHA CITY</b><i>⌖</i></button><button class="lobby-play-button" data-lobby="map"><b>PLAY</b><span>ENTER ALPHA CITY</span><i>»</i></button></div>
 </footer>
 <div class="lobby-vehicle-modal" id="lobby-vehicle-modal" hidden><div class="lobby-vehicle-card"><button class="lobby-modal-close" data-lobby="vehicle-close" aria-label="Close">×</button><small>VEHICLE CUSTOMIZATION</small><h2>ALPHA BIKE</h2><p>Choose a paint finish for your selected bike. Your choice is saved with your player progress.</p><div class="lobby-vehicle-swatches"><button data-lobby-paint="blue" style="--paint:#1777d8" aria-label="Blue paint"></button><button data-lobby-paint="purple" style="--paint:#884cff" aria-label="Purple paint"></button><button data-lobby-paint="red" style="--paint:#d83b4b" aria-label="Red paint"></button><button data-lobby-paint="gold" style="--paint:#d9a52c" aria-label="Gold paint"></button><button data-lobby-paint="green" style="--paint:#1eaa78" aria-label="Green paint"></button></div><p class="lobby-vehicle-note" role="status">Paint is cosmetic and does not affect gameplay.</p><button class="lobby-modal-action" data-lobby="vehicle-close">DONE</button></div></div>
 </section>`;}
let amLobbyStage=null,amLobbyRaf=0,amLobbyWalletStarted=false;
function amLobbyDispose(){if(!amLobbyStage)return;cancelAnimationFrame(amLobbyRaf);try{amLobbyStage.done()}catch(e){}amLobbyStage=null}
const AM_LOBBY_PAINTS={blue:'#1777d8',purple:'#884cff',red:'#d83b4b',gold:'#d9a52c',green:'#1eaa78'};
function lobbyVehiclePaint(){try{return amGet('am-vehicle-paint')||'blue'}catch(e){return 'blue'}}
function amLobbyPaintApply(group,key){if(!group)return;const color=AM_LOBBY_PAINTS[key]||AM_LOBBY_PAINTS.blue;group.traverse(o=>{if(!o.isMesh)return;const list=Array.isArray(o.material)?o.material:[o.material];for(const m of list)if(m&&['or','red','yel','blu'].includes(m.name)){m.color.set(color);m.needsUpdate=true}})}
function amLobbyMount(){const canvas=document.getElementById('lobby-stage');if(!canvas)return;
 amLobbyDispose()
 try{const w=Math.max(1,canvas.clientWidth||720),h=Math.max(1,canvas.clientHeight||420),r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.35));r.setSize(w,h,false);r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,w/h,.1,80);scene.add(new THREE.HemisphereLight('#dceaff','#10152b',1.25));const key=new THREE.DirectionalLight('#fff0d8',1.5);key.position.set(-3,7,6);scene.add(key);const rim=new THREE.DirectionalLight('#258cff',1.5);rim.position.set(4,4,-5);scene.add(rim);
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.5,.16,64),new THREE.MeshStandardMaterial({color:'#111a31',metalness:.78,roughness:.28}));platform.position.set(.1,-.14,0);scene.add(platform);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.25,.035,8,96),new THREE.MeshStandardMaterial({color:'#36caff',emissive:'#168cff',emissiveIntensity:1.2,metalness:.6,roughness:.25}));ring.rotation.x=Math.PI/2;ring.position.set(.1,-.045,0);scene.add(ring);
  const figure=amFigure(typeof amMyLook==='function'?amMyLook():(amUser&&amUser.character||amDefault()));figure.scale.setScalar(.9);figure.position.set(-.72,0,0);scene.add(figure);
  let bike=null;try{bike=amBlazeBike();bike.group.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone()});amLobbyPaintApply(bike.group,lobbyVehiclePaint());const bb=new THREE.Box3().setFromObject(bike.group),sz=bb.getSize(new THREE.Vector3()),k=2.65/Math.max(sz.x,sz.z,.1);bike.group.scale.setScalar(k);bike.group.position.set(1.55,-bb.min.y*k+.02,.1);bike.group.rotation.y=2.4;scene.add(bike.group)}catch(e){console.warn('Lobby vehicle preview unavailable',e)}
  cam.position.set(.05,2.65,10.8);cam.lookAt(.1,1.35,0);
  let last=0,disposed=false,userTurn=0,dragX=null;canvas.style.touchAction='none';const down=e=>{dragX=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch(x){}};const move=e=>{if(dragX==null)return;userTurn+=(e.clientX-dragX)*.012;dragX=e.clientX;figure.rotation.y=userTurn;if(bike)bike.group.rotation.y=2.4+userTurn};const up=()=>{dragX=null};canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);const resize=()=>{if(disposed)return;const nw=Math.max(1,canvas.clientWidth||w),nh=Math.max(1,canvas.clientHeight||h);r.setSize(nw,nh,false);cam.aspect=nw/nh;cam.updateProjectionMatrix()};
  const frame=t=>{if(disposed||!canvas.isConnected)return;amLobbyRaf=requestAnimationFrame(frame);const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(dragX==null)figure.rotation.y=userTurn+Math.sin(t/3200)*.13;figure.position.y=Math.sin(t/760)*.025;if(bike)bike.update(dt);r.render(scene,cam)};
  window.addEventListener('resize',resize);amLobbyStage={bike:bike&&bike.group,figure,renderer:r,scene,cam,done(){disposed=true;window.removeEventListener('resize',resize);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);amFree(figure);if(bike){if(bike.mixer)bike.mixer.stopAllAction();bike.group.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(m&&m.dispose)m.dispose()})}platform.geometry.dispose();platform.material.dispose();ring.geometry.dispose();ring.material.dispose();r.dispose();r.forceContextLoss()}};
  amLobbyRaf=requestAnimationFrame(frame);
 }catch(e){console.warn('Lobby 3D stage unavailable',e);canvas.style.display='none';const fallback=document.querySelector('.lobby-fallback');if(fallback)fallback.style.display='block'}
}
function lobbySettingsOpen(){let e=document.getElementById('lobby-settings');if(!e){e=document.createElement('div');e.id='lobby-settings';e.className='soc-sheet';e.setAttribute('role','dialog');e.setAttribute('aria-label','Alpha Multi settings');document.body.append(e)}e.innerHTML=`<header><button data-lobby="settings-close">Back</button><b>Settings</b><span></span></header><div class="shop-body">${typeof ntfCardHtml==='function'?ntfCardHtml():'<p class="soc-empty">Notification settings are unavailable.</p>'}<section class="notice"><h2>Account</h2><p class="sys">Sign out of this Alpha Multi account on this device.</p><button data-lobby="signout">Sign out</button></section></div>`;if(typeof ntfLoadPrefs==='function')ntfLoadPrefs()}
document.addEventListener('click',e=>{const p=e.target.closest('[data-lobby-paint]');if(!p)return;const key=p.dataset.lobbyPaint;if(!AM_LOBBY_PAINTS[key])return;amPut('am-vehicle-paint',key);amLobbyPaintApply(amLobbyStage&&amLobbyStage.bike,key);document.querySelectorAll('[data-lobby-paint]').forEach(x=>x.classList.toggle('selected',x===p));if(typeof amPush==='function')amPush().catch(()=>{})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lobby]');if(!b)return;const a=b.dataset.lobby;
 if(a==='map'){view='city';render();return}
 if(a==='select-character'||a==='select-vehicle'){const bar=document.getElementById('lobby-editbar');if(bar){bar.hidden=false;bar.classList.toggle('vehicle-selected',a==='select-vehicle');bar.classList.toggle('character-selected',a==='select-character')}return}
 if(a==='character'){if(typeof amEdOpen==='function'&&amUser)amEdOpen();else{view='profile';render()}return}
 if(a==='vehicle'){const m=document.getElementById('lobby-vehicle-modal');if(m)m.hidden=false;document.querySelectorAll('[data-lobby-paint]').forEach(x=>x.classList.toggle('selected',x.dataset.lobbyPaint===lobbyVehiclePaint()));return}
 if(a==='vehicle-close'){const m=document.getElementById('lobby-vehicle-modal');if(m)m.hidden=true;return}
 if(a==='shop')return typeof walOpen==='function'?walOpen('shop'):null;
 if(a==='coins'||a==='topup')return typeof walOpen==='function'?walOpen('coins'):null;
 if(a==='vip')return typeof walOpen==='function'?walOpen('vip'):null;
 if(a==='events'||a==='tournament')return typeof walOpen==='function'?walOpen('events'):null;
 if(a==='daily'||a==='missions'||a==='pass'||a==='redeem')return typeof walOpen==='function'?walOpen('rewards'):null;
 if(a==='ranks')return typeof walOpen==='function'?walOpen('ranks'):null;
 if(a==='inventory'||a==='collection')return typeof walOpen==='function'?walOpen('items'):null;
 if(a==='mail')return typeof socInbox==='function'?socInbox():null;
 if(a==='notifications')return typeof ntfList==='function'?ntfList():null;
 if(a==='settings'){lobbySettingsOpen();return}
 if(a==='settings-close'){document.getElementById('lobby-settings')?.remove();return}
 if(a==='signout'){if(typeof amSignOut==='function')amSignOut();return}
 if(a==='more'){view='games';render();return}
});
const gamesHtml=()=>{const filters=['All','AI','Same phone','Wi-Fi','Online','Solo'];if(!filters.includes(cat))cat='All';
 return`<div class="pagehead"><h1>Games</h1><p>${Object.keys(INFO).length} games. Everything except online rooms works without internet.</p></div><div class="chips">${filters.map(f=>`<button data-cat="${f}" class="${f===cat?'on':''}">${MODEICON[f]||f}</button>`).join('')}</div><div class="list">${Object.keys(INFO).filter(k=>cat==='All'||INFO[k][2].includes(cat)).map(k=>gcard(k,'row')).join('')}</div>`};
const partyHtml=()=>`<div class="pagehead"><h1>Party</h1><p>Rooms for friends nearby or far away, and games to pass around one phone.</p></div>
 <section class="panel code"><h2>Join a room</h2><p>Got a code from a friend? Pick the game and type it in.</p><div class="chips" id="code-game">${ROOMS.map((k,i)=>`<button data-codegame="${k}" class="${i===0?'on':''}">${INFO[k][0]}</button>`).join('')}</div>
 <div class="codeline"><input id="room-code" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABC234" aria-label="Room code"><button class="play" data-joincode="1">Join</button></div><p class="note" id="code-note"></p></section>
 <div class="sec"><h2>Host a room</h2></div><div class="shelf wide">${ROOMS.map(k=>gcard(k,'wide')).join('')}</div><p class="note">Open a game, choose Wi-Fi or online, then Host. Invite friends from the room, or share the code.</p>
 <div class="sec"><h2>Pass the phone</h2></div><div class="list">${['mafia','spy','ludo'].map(k=>gcard(k,'row')).join('')}</div>`;
const achievements=()=>{const t=totals(),lv=amLevel?amLevel():1,dressed=(()=>{try{return amUser&&JSON.stringify(amClean(amUser.character))!==JSON.stringify(amDefault())}catch(e){return false}})();
 return[['First win',t.w>=1,'Win any match'],['Ten wins',t.w>=10,'Win 10 matches'],['Level 5',lv>=5,'Reach level 5'],['Level 10',lv>=10,'Reach level 10'],['Styled',dressed,'Change your look']]};
const statsHtml=rows=>{const t=totals(),ach=achievements();
 return`<div class="statrow"><div><b>${amLevel()}</b><small>Level</small></div><div><b>${t.w}</b><small>Wins</small></div><div><b>${t.g}</b><small>Matches</small></div></div>
 <div class="sec"><h2>Achievements</h2></div><div class="ach">${ach.map(([n,ok,h])=>`<div class="${ok?'got':''}">${icon(ok?'flag':'lock')}<b>${n}</b><small>${ok?'Earned':h}</small></div>`).join('')}</div>
 <div class="sec"><h2>Record by game</h2></div><div class="rec">${rows.map(([n,s])=>`<div><b>${n}</b><span class="w">${s.w} W</span><span class="l">${s.l} L</span><span class="d">${s.d} D</span></div>`).join('')}</div>`};
// join a room from the party screen with a code
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.codegame){document.querySelectorAll('#code-game button').forEach(b=>b.classList.toggle('on',b===t));return}
 if(t.dataset.joincode){const game=(document.querySelector('#code-game .on')||{}).dataset?.codegame,code=document.getElementById('room-code').value.toUpperCase().replace(/[^A-Z0-9]/g,''),note=document.getElementById('code-note');
  if(code.length!==6){note.textContent='A room code has 6 characters.';return}note.textContent='';if(typeof socJoin==='function')socJoin({game,code})}});
// tab bar with icons
const navBase=render;render=function(){navBase();const nav=document.getElementById('nav');if(nav)nav.innerHTML=TABS.map(([v,t])=>`<button data-view="${v}" class="${v===view?'on':''}" ${v===view?'aria-current="page"':''}>${icon(v)}<span>${t}</span></button>`).join('');if(typeof socBadge==='function')socBadge();document.body.classList.toggle('lobby-home',view==='home');if(view==='home'&&typeof socHome==='function')socHome();if(view==='home'){amLobbyMount();if(amSession)lobbyLoadEvents();if(amSession&&typeof walLoad==='function'&&!(typeof WAL!=='undefined'&&WAL.w)&&!amLobbyWalletStarted){amLobbyWalletStarted=true;walLoad().then(()=>{if(view==='home')render()})}}};

// the first screen is drawn once every part above has loaded
view='home';render();

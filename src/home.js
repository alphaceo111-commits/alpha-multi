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
function lobbyFlag(){try{const c=String(amUser&&(amUser.country_code||'')).toUpperCase();return/^[A-Z]{2}$/.test(c)?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)))+' ':''}catch(e){return ''}}
function lobbyEvent(){try{const e=(WAL.events||[])[0];if(!e)return{t:'NO LIVE EVENT',s:'Check back soon',c:''};const ms=new Date(e.ends_at)-Date.now(),h=Math.max(0,ms/36e5|0),d=h/24|0;return{t:safe(e.title),s:(e.prize_coins?'Prize '+Number(e.prize_coins).toLocaleString('en-US')+' coins':'Open to all'),c:ms>0?'Ends in '+(d?d+'d '+h%24+'h':h+'h'):'Ended'}}catch(e){return{t:'EVENTS',s:'',c:''}}}
function lobbyBadge(n){return n?`<em class="lb">${n>9?'9+':n}</em>`:''}
function lobbyChatText(){const c=window.socCounts||{};if(c.messages)return`<b>MAIL</b> ${c.messages} new message${c.messages>1?'s':''}`;if(c.alerts)return`<b>ALERTS</b> ${c.alerts} new notification${c.alerts>1?'s':''}`;return`<b>ALPHA CITY</b> Welcome back, ${safe(playerName)}`}
function homeHtml(level){const country=lobbyCountry(),gain=xp()%100,c=window.socCounts||{},ev=lobbyEvent(),daily=!!(typeof WAL!=='undefined'&&WAL.daily&&WAL.daily.can_claim);
 return`<section class="lobby" aria-label="Alpha Multi home lobby">
 <div class="lobby-world">
  <div class="lobby-city-lights" aria-hidden="true"></div><div class="lobby-cityline" aria-hidden="true"></div>
  <canvas id="lobby-stage" aria-label="Your 3D character and vehicle on the Alpha Multi stage"></canvas>
  ${amPortrait?`<img class="lobby-fallback" src="${amPortrait}" alt="" aria-hidden="true">`:''}
  <button class="lobby-select-character" data-lobby="select-character" aria-label="Select your character"></button>
  <button class="lobby-select-vehicle" data-lobby="select-vehicle" aria-label="Select your vehicle"></button>
  <div class="lobby-nameplate"><span class="lobby-wolf">✦</span><span><b>${safe(playerName)}</b><small>PLAYER LEVEL ${level}</small></span></div>
  <div class="lobby-editbar" id="lobby-editbar" hidden><button data-lobby="character">EDIT CHARACTER</button><button data-lobby="vehicle">EDIT VEHICLE</button></div>
 </div>
 <header class="lobby-header">
  <button class="lobby-profile" data-view="profile" aria-label="Open player profile">${avatar()}<span><b>${lobbyFlag()}${safe(playerName)}</b><small>Lv. ${level}${country?' · '+country:''}</small><i class="xpbar"><u style="width:${gain}%"></u></i></span></button>
  <div class="lobby-economy"><button class="lobby-coins" data-lobby="coins" aria-label="Coins, open top up"><i class="coin">●</i><b>${lobbyCoins()}</b><em>＋</em></button><button class="lobby-vip" data-lobby="vip" aria-label="VIP status"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1l5 4 6-1 2 6 6 3-2 6 3 6-6 3-1 6-6-1-5 4-5-4-6 1-2-6-6-3 2-6-3-6 6-3 1-6 6 1z" fill="#ff9a4a"/><path d="M20 5l11 4v13c0 6-5 10-11 13C14 32 9 28 9 22V9z" fill="#7a2fd6" stroke="#ffd9a0" stroke-width="1.2"/><path d="M13 27l7-16 7 16M16 22h8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg> <span>${lobbyVip()}</span></button></div>
  <div class="lobby-utils"><button class="lobby-mapbtn" data-lobby="citymap" aria-label="Open city map"><i>⌖</i><span>MAP</span></button><div class="lobby-mini"><button data-lobby="settings" aria-label="Settings">⚙</button><button data-lobby="mail" aria-label="Notifications">🔔${lobbyBadge((c.alerts||0)+(c.requests||0)+(c.messages||0))}</button><button data-lobby="shop" aria-label="Shop">🛒</button><button data-view="friends" aria-label="Friends">♟</button></div></div>
 </header>
 <aside class="lobby-side lobby-left" aria-label="Player activities"><button data-lobby="events"><i>✦</i><span>Events</span></button><button data-lobby="daily"><i>♛</i><span>Daily Reward</span>${daily?'<em class="lb">!</em>':''}</button><button data-lobby="missions"><i>☑</i><span>Missions</span></button><button data-lobby="pass"><i>⬡</i><span>Battle Pass</span></button></aside>
 <aside class="lobby-side lobby-right" aria-label="Live activities and offers"><button class="lobby-promo" data-lobby="tournament"><small>${WAL&&WAL.events&&WAL.events.length?'LIVE EVENT':'EVENTS'}</small><b>${ev.t}</b><span>${ev.s}</span>${ev.c?`<u>${ev.c}</u>`:''}</button><button data-lobby="shop"><i>🛒</i><span>Shop</span></button><button data-lobby="topup"><i>💎</i><span>Top Up</span></button><button data-lobby="redeem"><i>🎁</i><span>Redeem</span></button></aside>
 <footer class="lobby-footer">
  <button class="lobby-chat" data-lobby="mail"><i>💬</i><span>${lobbyChatText()}</span></button>
  <div class="lobby-dock"><button data-lobby="shop"><i>🛒</i><span>Store</span></button><button data-lobby="inventory"><i>🎒</i><span>Inventory</span></button><button data-lobby="collection"><i>▣</i><span>Collection</span></button><button data-lobby="ranks"><i>🏆</i><span>Leaderboard</span></button><button data-view="friends"><i>♟</i><span>Friends</span></button><button data-lobby="more"><i>☷</i><span>More</span></button></div>
  <div class="lobby-play"><button class="lobby-city-select" data-lobby="cities"><span>SELECT CITY</span><b>ALPHA CITY</b><i>⌄</i></button><button class="lobby-play-button" data-lobby="map"><b>PLAY</b><span>ENTER ALPHA CITY</span><i>»</i></button></div>
 </footer>
 <div class="lobby-vehicle-modal" id="lobby-vehicle-modal" hidden><div class="lobby-vehicle-card"><button class="lobby-modal-close" data-lobby="vehicle-close" aria-label="Close">×</button><small>VEHICLE CUSTOMIZATION</small><h2>ALPHA BIKE</h2><p>Choose a paint finish for your selected bike. Your choice is saved with your player progress.</p><div class="lobby-vehicle-swatches"><button data-lobby-paint="blue" style="--paint:#1777d8" aria-label="Blue paint"></button><button data-lobby-paint="purple" style="--paint:#884cff" aria-label="Purple paint"></button><button data-lobby-paint="red" style="--paint:#d83b4b" aria-label="Red paint"></button><button data-lobby-paint="gold" style="--paint:#d9a52c" aria-label="Gold paint"></button><button data-lobby-paint="green" style="--paint:#1eaa78" aria-label="Green paint"></button></div><p class="lobby-vehicle-note" role="status">Paint is cosmetic and does not affect gameplay.</p><button class="lobby-modal-action" data-lobby="vehicle-close">DONE</button></div></div>
 </section>`;}
let amLobbyStage=null,amLobbyRaf=0,amLobbyWalletStarted=false;
function amLobbyDispose(){if(!amLobbyStage)return;cancelAnimationFrame(amLobbyRaf);try{amLobbyStage.done()}catch(e){}amLobbyStage=null}
const AM_LOBBY_PAINTS={blue:'#1777d8',purple:'#884cff',red:'#d83b4b',gold:'#d9a52c',green:'#1eaa78'};
function lobbyVehiclePaint(){try{return amGet('am-vehicle-paint')||'blue'}catch(e){return 'blue'}}
function amLobbyPaintApply(group,key){if(!group)return;const color=AM_LOBBY_PAINTS[key]||AM_LOBBY_PAINTS.blue;group.traverse(o=>{if(!o.isMesh)return;const list=Array.isArray(o.material)?o.material:[o.material];for(const m of list)if(m&&['or','red','yel','blu'].includes(m.name)){m.color.set(color);m.needsUpdate=true}})}
let amLobbyEventsStarted=false;
async function lobbyLoadEvents(){if(amLobbyEventsStarted||typeof call!=='function'||typeof WAL==='undefined')return;amLobbyEventsStarted=true;try{const e=await call('events_list');WAL.events=Array.isArray(e)?e:[];if(view==='home'&&WAL.events.length)render()}catch(e){WAL.events=[]}}
function amLobbyMount(){const canvas=document.getElementById('lobby-stage');if(!canvas)return;
 amLobbyDispose()
 try{const w=Math.max(1,canvas.clientWidth||720),h=Math.max(1,canvas.clientHeight||420),r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.35));r.setSize(w,h,false);r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,w/h,.1,80);scene.add(new THREE.HemisphereLight('#dceaff','#10152b',1.25));const key=new THREE.DirectionalLight('#fff0d8',1.5);key.position.set(-3,7,6);scene.add(key);const rim=new THREE.DirectionalLight('#258cff',1.5);rim.position.set(4,4,-5);scene.add(rim);
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.5,.16,64),new THREE.MeshStandardMaterial({color:'#111a31',metalness:.78,roughness:.28}));platform.position.set(-1.5,-.14,0);platform.scale.set(1.45,1,1.2);scene.add(platform);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.25,.035,8,96),new THREE.MeshStandardMaterial({color:'#36caff',emissive:'#168cff',emissiveIntensity:1.2,metalness:.6,roughness:.25}));ring.rotation.x=Math.PI/2;ring.position.set(-1.5,-.045,0);ring.scale.set(1.45,1.2,1);scene.add(ring);
  let blz=null,figure=new THREE.Group();try{blz=amBlaze({});const bb=new THREE.Box3().setFromObject(blz.group),k=3.5/Math.max(.1,bb.max.y-bb.min.y);blz.group.scale.setScalar(k);blz.group.position.y=-bb.min.y*k;figure.add(blz.group)}catch(e){console.warn('Blaze unavailable',e)}figure.position.set(.15,0,0);scene.add(figure);
  let bike=null;try{bike=amBlazeBike();const bb=new THREE.Box3().setFromObject(bike.group),sz=bb.getSize(new THREE.Vector3()),k=2.65/Math.max(sz.x,sz.z,.1);bike.group.scale.setScalar(k);bike.group.position.set(-3.4,-bb.min.y*k+.02,.3);bike.group.rotation.y=.9;if(typeof amLobbyPaintApply==='function')amLobbyPaintApply(bike.group,lobbyVehiclePaint());scene.add(bike.group)}catch(e){console.warn('Lobby vehicle preview unavailable',e)}
  let drag=null,spin=0;const down=e=>{drag={x:e.clientX,s:spin};try{canvas.setPointerCapture(e.pointerId)}catch(_){}},move=e=>{if(drag)spin=drag.s+(e.clientX-drag.x)*.012},up=()=>{drag=null};canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  const far=cam.aspect<1?1+(1-cam.aspect)*1.5:1;cam.position.set(-1.2,2.2+(far-1)*2,12.6*far);cam.lookAt(-1.2,1.1,0);
  let last=0,disposed=false;const resize=()=>{if(disposed)return;const nw=Math.max(1,canvas.clientWidth||w),nh=Math.max(1,canvas.clientHeight||h);r.setSize(nw,nh,false);cam.aspect=nw/nh;cam.updateProjectionMatrix()};
  const frame=t=>{if(disposed||!canvas.isConnected)return;amLobbyRaf=requestAnimationFrame(frame);const dt=last?Math.min(.05,(t-last)/1000):0;last=t;figure.rotation.y=(drag?spin:(spin*=.96))+Math.sin(t/3200)*.13;if(blz)blz.update(dt);if(bike)bike.update(dt);r.render(scene,cam)};
  window.addEventListener('resize',resize);amLobbyStage={bike:bike&&bike.group,figure,renderer:r,scene,cam,done(){window.removeEventListener('resize',resize);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);disposed=true;window.removeEventListener('resize',resize);if(blz)blz.dispose();if(bike&&bike.mixer)bike.mixer.stopAllAction();platform.geometry.dispose();platform.material.dispose();ring.geometry.dispose();ring.material.dispose();r.dispose();r.forceContextLoss()}};
  amLobbyRaf=requestAnimationFrame(frame);
 }catch(e){console.warn('Lobby 3D stage unavailable',e);canvas.style.display='none';const fallback=document.querySelector('.lobby-fallback');if(fallback)fallback.style.display='block'}
}
function lobbySettingsOpen(){let e=document.getElementById('lobby-settings');if(!e){e=document.createElement('div');e.id='lobby-settings';e.className='soc-sheet';e.setAttribute('role','dialog');e.setAttribute('aria-label','Alpha Multi settings');document.body.append(e)}e.innerHTML=`<header><button data-lobby="settings-close">Back</button><b>Settings</b><span></span></header><div class="shop-body">${typeof ntfCardHtml==='function'?ntfCardHtml():'<p class="soc-empty">Notification settings are unavailable.</p>'}<section class="notice"><h2>Account</h2><p class="sys">Sign out of this Alpha Multi account on this device.</p><button data-lobby="signout">Sign out</button></section></div>`;if(typeof ntfLoadPrefs==='function')ntfLoadPrefs()}
document.addEventListener('click',e=>{const p=e.target.closest('[data-lobby-paint]');if(!p)return;const key=p.dataset.lobbyPaint;if(!AM_LOBBY_PAINTS[key])return;amPut('am-vehicle-paint',key);amLobbyPaintApply(amLobbyStage&&amLobbyStage.bike,key);document.querySelectorAll('[data-lobby-paint]').forEach(x=>x.classList.toggle('selected',x===p));if(typeof amPush==='function')amPush().catch(()=>{})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lobby]');if(!b)return;const a=b.dataset.lobby;
 if(a==='map'||a==='play'){lobbyClose();view='city';render();return}
 if(a==='citymap'){lobbyMap();return}
 if(a==='cities'){lobbyCities();return}
 if(a==='lobby-x'){lobbyClose();return}
 if(a==='warp'){const k=b.dataset.k;lobbyClose();view='city';render();if(typeof AMCITY!=='undefined')AMCITY.warp(k);return}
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
 if(a==='more'){lobbyOv(`<div class="lobby-card"><button class="lobby-modal-close" data-lobby="lobby-x" aria-label="Close">×</button><small>MORE</small><h2>Menu</h2><button class="lobby-modal-action" data-lobby="profile-page">MY PROFILE</button><button class="lobby-modal-action" data-lobby="join-room">JOIN A ROOM WITH A CODE</button><button class="lobby-modal-action" data-lobby="settings">SETTINGS</button></div>`);return}
 if(a==='profile-page'){lobbyClose();view='profile';render();return}
 if(a==='join-room'){lobbyClose();view='friends';render();return}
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
const navBase=render;render=function(){if(view==='games'||view==='party')view='home';navBase();const nav=document.getElementById('nav');if(nav)nav.innerHTML=[].map(([v,t])=>`<button data-view="${v}" class="${v===view?'on':''}" ${v===view?'aria-current="page"':''}>${icon(v)}<span>${t}</span></button>`).join('');if(typeof socBadge==='function')socBadge();document.body.classList.toggle('lobby-home',view==='home');if(view==='home'&&typeof socHome==='function')socHome();if(view==='home'){amLobbyMount();if(amSession)lobbyLoadEvents();if(amSession&&typeof walLoad==='function'&&!(typeof WAL!=='undefined'&&WAL.w)&&!amLobbyWalletStarted){amLobbyWalletStarted=true;walLoad().then(()=>{if(view==='home')render()})}}};

// the first screen is drawn once every part above has loaded
view='home';render();

function lobbyClose(){const o=document.getElementById('lobby-ov');if(o)o.remove()}
function lobbyOv(h){lobbyClose();const d=document.createElement('div');d.id='lobby-ov';d.className='lobby-ov';d.innerHTML=h;d.addEventListener('click',e=>{if(e.target===d)lobbyClose()});document.body.append(d)}
function lobbyCities(){lobbyOv(`<div class="lobby-card"><button class="lobby-modal-close" data-lobby="lobby-x" aria-label="Close">×</button><small>SELECT CITY</small><h2>Choose your city</h2><div class="lobby-city-row on"><span>ALPHA CITY</span><small>8 buildings · selected</small></div><p>Alpha City is the only city open right now. Your progress and account stay with you when new cities arrive.</p><button class="lobby-modal-action" data-lobby="play">ENTER ALPHA CITY</button></div>`)}
function lobbyMap(){const L=typeof AMCITY!=='undefined'&&AMCITY.layout?AMCITY.layout():[];if(!L.length){lobbyOv('<div class="lobby-card"><button class="lobby-modal-close" data-lobby="lobby-x">×</button><h2>City map</h2><p>The city map is not available on this device.</p></div>');return}
 let me=null;try{me=AMCITY.me()}catch(e){}
 const R=108,sc=v=>v,bl=L.map(b=>`<g class="mb" data-lobby="mapsel" data-k="${b.k}" tabindex="0" role="button" aria-label="${b.n}"><rect x="${b.x-13}" y="${b.z-13}" width="26" height="26" rx="4" fill="${b.c}" fill-opacity=".28" stroke="${b.c}" stroke-width="1.5"/><text x="${b.x}" y="${b.z+1.5}" text-anchor="middle" font-size="9" fill="#fff">${({chess:'♞',ludo:'⚀',pool:'●',mafia:'☠',arena:'⚔',social:'☺',mall:'🛍',event:'★'})[b.k]||'■'}</text><text x="${b.x}" y="${b.z+22}" text-anchor="middle" font-size="5.2" fill="#dfe8ff" font-weight="700">${b.n}</text></g>`).join('');
 const dot=(p,c,t)=>p?`<circle cx="${p[0]}" cy="${p[2]}" r="3.2" fill="${c}" stroke="#fff" stroke-width=".8"/><text x="${p[0]+5}" y="${p[2]+2}" font-size="4.5" fill="#fff">${t}</text>`:'';
 const svg=`<svg viewBox="-${R} -${R} ${R*2} ${R*2}" class="lobby-svg"><defs><clipPath id="lmc"><circle r="${R}"/></clipPath></defs><g clip-path="url(#lmc)"><circle r="${R}" fill="#0b1630"/>
 <g fill="#1d5a3a" fill-opacity=".55"><circle cx="-78" cy="-78" r="22"/><circle cx="78" cy="-78" r="22"/><circle cx="-78" cy="78" r="22"/><circle cx="78" cy="78" r="22"/><circle cx="0" cy="-30" r="6"/><circle cx="0" cy="30" r="6"/><circle cx="-30" cy="0" r="6"/><circle cx="30" cy="0" r="6"/></g>
 <g stroke="#3b4a6e" stroke-width="7" fill="none"><path d="M-95 0H95M0 -95V95"/><circle r="50"/></g><g stroke="#8fa3d0" stroke-width=".6" stroke-dasharray="3 3" fill="none"><path d="M-95 0H95M0 -95V95"/><circle r="50"/></g>
 <circle r="15" fill="#18284b" stroke="#39baff" stroke-width="1.5"/><text y="3" text-anchor="middle" font-size="9" fill="#7edaff">✦</text>${bl}${dot(me&&me.bike,'#ffc84a','Bike')}${dot(me&&me.pl,'#39baff','You')}</g><circle r="${R-.5}" fill="none" stroke="#5ac8ff" stroke-width="1"/></svg>`;
 lobbyOv(`<div class="lobby-card map"><button class="lobby-modal-close" data-lobby="lobby-x" aria-label="Close">×</button><div class="lobby-mapwrap">${svg}</div><div class="lobby-mapinfo" id="lobby-mapinfo"><small>ALPHA CITY</small><h2>Tap a building</h2><p>Green areas, roads, your bike and all 8 buildings. Pick one to travel there.</p></div></div>`)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-lobby=mapsel]');if(!g)return;const b=(AMCITY.layout()).find(x=>x.k===g.dataset.k),i=document.getElementById('lobby-mapinfo');if(!b||!i)return;i.innerHTML=`<small>BUILDING</small><h2>${b.n}</h2><p>${b.d}</p><button class="lobby-modal-action" data-lobby="warp" data-k="${b.k}">GO THERE</button>`});
document.addEventListener('keydown',e=>{if(e.key==='Escape')lobbyClose()});

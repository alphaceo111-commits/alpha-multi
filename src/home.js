// The new look of the menus: home, games library, party and the profile statistics. Real data only.
const GAME = {
  ludo:['Race four tokens home. Roll, capture and block.','#ffb547','Party table'], mafia:['Hidden roles. Talk, bluff and vote before dawn.','#ff4fa3','Pass the phone'],
  arena:['Jetpack gunfights. Free-for-all, teams, flags and survival.','#ff6a3d','Action'], pool:['Real physics, spin and calls. Run the table.','#2de2a0','Sports'],
  chess:['A full 3D table. Play the computer or a friend, online or nearby.','#8f6bff','Board'], checkers:['Jump, capture and crown your pieces.','#ff4fa3','Board'],
  ttt:['The fastest duel there is. Three in a row.','#2de2ff','Quick'], c4:['Drop discs and line up four before your rival.','#4d7cff','Board'],
  mancala:['Sow seeds around the board and capture the most.','#ffb547','Board'], dominoes:['Match the ends and empty your hand first.','#c9b8ff','Board'],
  spy:['One of you is the spy. Ask, answer and find out who.','#2de2a0','Pass the phone'], word:['Crack the hidden word before you run out of tries.','#ff4fa3','Solo'],
  penalty:['Pick a corner and beat the keeper.','#b8ff5c','Sports'], memory:['Flip cards and find every pair.','#8f6bff','Solo'], reaction:['Tap the instant it turns green.','#b8ff5c','Solo']};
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
function homeHtml(level){const gain=xp()%100;
 return`<header class="top">${AM_WORD}<button class="chip" data-view="friends" aria-label="Friends and messages">${icon('friends')}</button></header>
 <section class="hero"><div class="hero-art"></div><div class="hero-id">${avatar()}<div><small>Welcome back</small><b>${safe(playerName)}</b><span class="lv"><i>LV</i>${level}</span></div></div>
  <div class="xpbar" role="img" aria-label="${gain} of 100 XP to level ${level+1}"><i style="width:${gain}%"></i></div><div class="xpmeta"><span>${xp()} XP</span><span>${100-gain} to level ${level+1}</span></div>
  <div class="hero-act"><button class="play" data-play="${FEATURED[feat]}">Play now</button><button data-view="profile">Edit character</button></div></section>
 <div id="home-social"></div>
 <section class="featured" aria-roledescription="carousel">${featured()}</section>
 <div class="sec"><h2>Daily goals</h2></div>${goalsHtml()}
 ${SHELVES.map(([title,shape,list])=>`<div class="sec"><h2>${title}</h2>${shape==='wide'?'<button class="more" data-view="games">All games</button>':''}</div><div class="shelf ${shape}">${list.map(k=>gcard(k,shape)).join('')}</div>`).join('')}`}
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
const navBase=render;render=function(){navBase();const nav=document.getElementById('nav');if(nav)nav.innerHTML=TABS.map(([v,t])=>`<button data-view="${v}" class="${v===view?'on':''}" ${v===view?'aria-current="page"':''}>${icon(v)}<span>${t}</span></button>`).join('');if(typeof socBadge==='function')socBadge();if(view==='home'&&typeof socHome==='function')socHome()};

// the first screen is drawn once every part above has loaded
view='home';render();

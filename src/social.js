// Friends, following, messages and alerts. Every screen here reads and writes the real server through the
// rpc functions in supabase/migrations/003_social.sql; the server decides who may do what.
const rpc=(name,body={})=>amAuthed('/rest/v1/rpc/'+name,{method:'POST',body});
const socLevel=p=>1+((p.xp||0)/100|0),socTime=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
let socTab='friends',socCounts={alerts:0,messages:0,requests:0},socInvites=[],socLoadId=0,socQuery='',socNote='';
const SOC_TABS=[['friends','Friends'],['requests','Requests'],['find','Find'],['following','Following'],['followers','Followers'],['alerts','Alerts']];

// faces are drawn one at a time from the same 3D figure the dress-up screen uses
let socFaceTok=0;
const socFace=c=>`<span class="face" data-ch="${safe(JSON.stringify(c||{}))}"></span>`;
function socFaces(root){const tok=++socFaceTok,list=[...root.querySelectorAll('.face:not([data-done])')];let i=0;
 const next=()=>{if(tok!==socFaceTok||i>=list.length)return;const el=list[i++];try{el.innerHTML=`<img src="${amShot(JSON.parse(el.dataset.ch),'head',.3)}" alt="">`;el.dataset.done=1}catch(e){}setTimeout(next,0)};next()}
const socRow=(p,extra='')=>`<div class="soc-row"><button class="soc-who" data-open="${p.id}">${socFace(p.character)}<span><b>${safe(p.display_name)}</b><small>@${safe(p.username)}, level ${socLevel(p)}</small>${p.online?`<small class="soc-on">${p.activity?safe(p.activity):'Online'}</small>`:''}</span></button>${extra}</div>`;
const socEmpty=t=>`<p class="soc-empty">${t}</p>`;

// ---- room invitations ----
const SOC_GAMES={pool:'Pool',ludo:'Ludo',chess:'Chess',arena:'Jackpot Arena'};
const socInviteHtml=()=>socInvites.length?`<section class="notice"><h2>Game invites</h2>${socInvites.map(i=>`<div class="soc-row"><button class="soc-who" data-open="${i.from_user}">${socFace(i.character)}<span><b>${safe(i.display_name)}</b><small>invites you to ${SOC_GAMES[i.game]||'a game'}, room ${safe(i.code)}</small></span></button><button class="play" data-joininv="${i.id}">Join</button><button data-dropinv="${i.id}" aria-label="Dismiss invite">Dismiss</button></div>`).join('')}</section>`:'';
function socInviteShow(){const e=document.getElementById('soc-invites');if(e){e.innerHTML=socInviteHtml();socFaces(e)}}
function socJoin(inv){NET.pending={game:inv.game,code:inv.code};const launch=document.querySelector(`[data-play="${inv.game}"]`);if(!launch){socSay('Open the game and choose the online room, then type the code '+inv.code);return}
 launch.click();let tries=0;const t=setInterval(()=>{tries++;const online=[...document.querySelectorAll('button')].find(b=>/wi-?fi or online/i.test(b.textContent)&&b.offsetParent);
  if(online){clearInterval(t);online.click();const start=document.querySelector('button[data-p="start"]');if(start)start.click();return}
  if(tries>30){clearInterval(t);NET.pending=null;alert_('Could not open the room. Open the game, choose online and type the code '+inv.code)}},150)}
const alert_=t=>{const n=document.createElement('p');n.className='net-status';n.textContent=t;(document.getElementById('app')||document.body).prepend(n)};
async function socInvitePicker(game,code){let e=document.getElementById('invpick');if(!e){e=document.createElement('div');e.id='invpick';e.className='soc-sheet';e.style.zIndex=80;document.body.append(e)}
 e.dataset.game=game;e.dataset.code=code;e.innerHTML=`<header><button data-sheet="close">Done</button><b>Invite to room ${safe(code)}</b><span></span></header><div class="soc-list"><p class="soc-empty">Loading…</p></div><p class="am-note" id="inv-note"></p>`;
 try{const r=await rpc('people',{kind:'friends'});const list=e.querySelector('.soc-list');if(!list)return;list.innerHTML=r.length?r.map(p=>socRow(p,`<button data-sendinv="${p.id}" class="play">Invite</button>`)).join(''):socEmpty('No friends yet. Add friends first, or share the code '+safe(code)+' yourself.');socFaces(list)}
 catch(x){const l=e.querySelector('.soc-list');if(l)l.innerHTML=socEmpty(amErrText(x))}}

// ---- the Friends page ----
function socPage(){const app=document.getElementById('app');if(!app||view!=='friends')return;const play=app.innerHTML;
 const n=k=>socCounts[k]?`<i class="badge">${socCounts[k]}</i>`:'';
 app.innerHTML=`<div class="pagehead"><h1>Friends</h1><button class="play" data-soc="inbox">Messages${n('messages')}</button></div>
 <div class="soc-tabs" role="tablist">${SOC_TABS.map(([k,l])=>`<button role="tab" aria-selected="${k===socTab}" data-tab="${k}" class="${k===socTab?'on':''}">${l}${k==='requests'?n('requests'):k==='alerts'?n('alerts'):''}</button>`).join('')}</div>
 <div id="soc-invites">${socInviteHtml()}</div><div id="soc-body" aria-live="polite"></div><p class="am-note" id="soc-note">${safe(socNote)}</p>
 <section class="panel code"><h2>Join a room</h2><p>Got a room code from a friend? Pick the game and type it in. To host a game, sit at a table in Alpha City and choose Online.</p><div class="chips" id="code-game">${ROOMS.map((k,i)=>`<button data-codegame="${k}" class="${i===0?'on':''}">${INFO[k][0]}</button>`).join('')}</div><div class="codeline"><input id="room-code" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABC234" aria-label="Room code"><button class="play" data-joincode="1">Join</button></div><p class="note" id="code-note"></p></section>`;
 socFill();socFaces(document.getElementById('soc-invites'))}
const socSay=t=>{socNote=t;const e=document.getElementById('soc-note');if(e)e.textContent=t};
async function socFill(){const body=document.getElementById('soc-body');if(!body)return;const id=++socLoadId;
 const show=h=>{if(id!==socLoadId||!document.getElementById('soc-body'))return;body.innerHTML=h;socFaces(body)};
 if(socTab==='find'){show(`<form class="soc-find" role="search"><label for="soc-q" class="am-small">Username, display name or Player ID</label><div class="row"><input id="soc-q" value="${safe(socQuery)}" maxlength="40" autocapitalize="none" spellcheck="false"><button type="submit" class="play">Search</button></div></form><div id="soc-results"></div><button data-soc="blocked" class="soc-link">Blocked players</button><div id="soc-blocked"></div>`);if(socQuery)socSearch();return}
 body.innerHTML='<p class="soc-empty">Loading…</p>';
 try{
  if(socTab==='friends'){const r=await rpc('people',{kind:'friends'});show(r.length?r.map(p=>socRow(p,`<button data-chat="${p.id}" aria-label="Message ${safe(p.display_name)}">Message</button>`)).join(''):socEmpty('No friends yet. Open Find to look people up by username, name or Player ID.'))}
  if(socTab==='requests'){const[i,o]=await Promise.all([rpc('people',{kind:'incoming'}),rpc('people',{kind:'outgoing'})]);
   show((i.length?`<h2>Received</h2>`+i.map(p=>socRow(p,`<button data-accept="${p.id}" class="play">Accept</button><button data-decline="${p.id}">Decline</button>`)).join(''):'')+(o.length?`<h2>Sent</h2>`+o.map(p=>socRow(p,`<button data-unfriend="${p.id}">Cancel</button>`)).join(''):'')||socEmpty('No pending requests.'))}
  if(socTab==='following'||socTab==='followers'){const r=await rpc('people',{kind:socTab});show(r.length?r.map(p=>socRow(p)).join(''):socEmpty(socTab==='following'?'You are not following anyone yet.':'No followers yet.'))}
  if(socTab==='alerts'){const r=await rpc('alerts');const text={friend_request:'sent you a friend request',friend_accept:'accepted your friend request',follow:'started following you'};
   show(r.length?r.map(a=>`<div class="soc-row ${a.read_at?'':'new'}"><button class="soc-who" data-open="${a.from_user}">${socFace(a.character)}<span><b>${safe(a.display_name)}</b><small>${text[a.kind]||''}, ${socTime(a.created_at)}</small></span></button></div>`).join(''):socEmpty('No alerts.'));
   if(r.some(a=>!a.read_at)){await rpc('alerts_read');socCounts.alerts=0;socBadge()}}
 }catch(x){if(amDead(x)){amForget();amGate('login','Please log in again.');return}if(id===socLoadId&&body.isConnected)body.innerHTML=`<p class="soc-empty">${safe(amErrText(x))}</p><button data-tab="${socTab}">Try again</button>`}}
async function socSearch(){const box=document.getElementById('soc-results');if(!box)return;socQuery=document.getElementById('soc-q').value.trim();
 if(socQuery.length<2){box.innerHTML=socEmpty('Type at least 2 characters.');return}
 box.innerHTML=socEmpty('Searching…');try{const r=await rpc('search_players',{q:socQuery});if(!box.isConnected)return;box.innerHTML=r.length?r.map(p=>socRow(p)).join(''):socEmpty('Nobody found.');socFaces(box)}catch(x){box.innerHTML=socEmpty(amErrText(x))}}
async function socCountsLoad(){if(!amSession||!amUser||document.hidden)return;try{const[c,inv]=await Promise.all([rpc('unread_counts'),rpc('my_invites')]);socCounts=c;const changed=JSON.stringify(inv.map(i=>i.id))!==JSON.stringify(socInvites.map(i=>i.id));socInvites=inv;socBadge();if(changed&&view==='friends')socInviteShow();if(view==='friends'&&!document.getElementById('pcard')&&!document.getElementById('chat')&&!document.getElementById('inbox')){const n=document.querySelector('.soc-tabs');if(n)socPageTabs()}}catch(e){if(amDead(e)){amForget();amGate('login','Please log in again.')}}}
function socPageTabs(){const n=k=>socCounts[k]?`<i class="badge">${socCounts[k]}</i>`:'';document.querySelectorAll('.soc-tabs [data-tab]').forEach(b=>{const k=b.dataset.tab;if(k==='requests'||k==='alerts')b.innerHTML=SOC_TABS.find(t=>t[0]===k)[1]+n(k)});const m=document.querySelector('[data-soc="inbox"]');if(m)m.innerHTML='Messages'+n('messages')}
function socBadge(){const total=(socCounts.alerts||0)+(socCounts.messages||0)+(socCounts.requests||0)+socInvites.length,b=document.querySelector('#nav [data-view="friends"]');if(!b)return;let i=b.querySelector('.badge');if(!total){if(i)i.remove();return}if(!i){i=document.createElement('i');i.className='badge';b.append(i)}i.textContent=total>99?'99+':total;b.setAttribute('aria-label','Friends, '+total+' new')}
const socBase=render;render=function(){socBase();if(view==='friends'&&amUser)socPage();socBadge()};

// ---- another player's profile ----
let socCard=null,socSure=0;
async function socOpen(id){let e=document.getElementById('pcard');if(!e){e=document.createElement('div');e.id='pcard';e.className='soc-sheet';document.body.append(e)}
 e.innerHTML='<header><button data-sheet="close">Back</button></header><p class="soc-empty">Loading…</p>';socCard=id;
 try{const p=await rpc('profile_card',{target:id});if(socCard!==id||!e.isConnected)return;e.dataset.id=id;e.innerHTML=socCardHtml(p);socFaces(e)}
 catch(x){if(e.isConnected)e.innerHTML=`<header><button data-sheet="close">Back</button></header><p class="soc-empty">${safe(/not found/.test(x.message)?'This player could not be found.':amErrText(x))}</p>`}}
function socCardHtml(p){const lv=socLevel(p),rel={none:`<button class="play" data-act="request">Add friend</button>`,request_sent:`<button data-act="unfriend">Cancel friend request</button>`,request_received:`<button class="play" data-act="accept">Accept request</button><button data-act="decline">Decline</button>`,friends:`<button data-act="unfriend">Remove friend</button>`}[p.relation];
 return`<header><button data-sheet="close">Back</button></header><div class="soc-card"><span class="face big" data-ch="${safe(JSON.stringify(p.character||{}))}"></span><h1>${safe(p.display_name)}</h1><p>@${safe(p.username)}</p><p class="am-id">Player ID <b>${safe(p.player_id)}</b></p>
 <p>Level ${lv}, ${p.xp} XP</p><p class="${p.online?'soc-on':'am-small'}">${p.online?(p.activity?safe(p.activity):'Online now'):'Offline'}</p>
 <div class="soc-counts"><div><b>${p.friends}</b><small>Friends</small></div><div><b>${p.followers}</b><small>Followers</small></div><div><b>${p.following}</b><small>Following</small></div></div>
 ${p.me?'<p class="am-small">This is you.</p>':`<div class="soc-actions" data-pid="${p.id}">${p.blocked_by_me?`<button data-act="unblock" class="play">Unblock</button>`:`${rel}<button data-act="${p.i_follow?'unfollow':'follow'}">${p.i_follow?'Unfollow':p.follows_me?'Follow back':'Follow'}</button><button data-act="message" class="play">Message</button><button data-act="block" class="am-danger">Block</button><button data-act="report-open">Report</button>`}</div><div id="soc-report" hidden><label for="soc-why" class="am-small">What happened?</label><input id="soc-why" maxlength="300"><button data-act="report" class="play">Send report</button></div>`}<p class="am-note" id="soc-cardnote"></p></div>`}
const socCardSay=t=>{const n=document.getElementById('soc-cardnote');if(n)n.textContent=t};

// ---- messages ----
let socChat=null;
const socFetchPeople=async ids=>{if(!ids.length)return{};const rows=await amAuthed('/rest/v1/profiles?select=id,username,display_name,character,xp&id=in.('+ids.join(',')+')');return Object.fromEntries(rows.map(r=>[r.id,r]))};
async function socInbox(){let e=document.getElementById('inbox');if(!e){e=document.createElement('div');e.id='inbox';e.className='soc-sheet';document.body.append(e)}
 e.innerHTML='<header><button data-sheet="close">Back</button><b>Messages</b><span></span></header><div class="soc-list"><p class="soc-empty">Loading…</p></div>';
 try{const c=await rpc('conversations'),who=await socFetchPeople(c.map(x=>x.other));if(!e.isConnected)return;const list=e.querySelector('.soc-list');
  list.innerHTML=c.length?c.map(x=>{const p=who[x.other]||{display_name:'Player',username:'',character:{}};return`<div class="soc-row"><button class="soc-who" data-chat="${x.other}">${socFace(p.character)}<span><b>${safe(p.display_name)}</b><small>${x.last_mine?'You: ':''}${safe(x.last_body.slice(0,60))}</small></span></button>${x.unread?`<i class="badge">${x.unread}</i>`:''}</div>`}).join(''):socEmpty('No messages yet. Open a friend and tap Message.');socFaces(list)}
 catch(x){if(e.isConnected)e.querySelector('.soc-list').innerHTML=socEmpty(amErrText(x))}}
async function socChatOpen(id){let e=document.getElementById('chat');if(!e){e=document.createElement('div');e.id='chat';e.className='soc-sheet soc-chat';document.body.append(e)}
 socChat={id,last:0,timer:0,seen:new Set()};e.innerHTML='<header><button data-sheet="close">Back</button><b id="chat-name">…</b><span id="chat-on"></span></header><div class="soc-msgs" id="chat-msgs" aria-live="polite"><p class="soc-empty">Loading…</p></div><p class="am-note" id="chat-note"></p><form id="chat-form"><input id="chat-in" maxlength="1000" autocomplete="off" placeholder="Message" aria-label="Message"><button class="play" type="submit">Send</button></form>';
 try{const p=await rpc('profile_card',{target:id});if(!socChat||socChat.id!==id)return;document.getElementById('chat-name').textContent=p.display_name;document.getElementById('chat-on').textContent=p.online?'Online':'';socChat.blocked=p.blocked_by_me}catch(x){}
 await socChatPoll(true);if(socChat&&socChat.id===id)socChat.timer=setInterval(()=>{if(!document.hidden)socChatPoll(false)},3000)}
async function socChatPoll(first){const c=socChat,box=document.getElementById('chat-msgs');if(!c||!box)return;
 try{const rows=await rpc('chat_messages',{other:c.id,after_id:c.last});if(socChat!==c||!box.isConnected)return;if(first)box.innerHTML='';
  const fresh=rows.filter(r=>!c.seen.has(r.id));for(const r of fresh){c.seen.add(r.id);c.last=Math.max(c.last,r.id);const mine=r.sender!==c.id;box.insertAdjacentHTML('beforeend',`<div class="msg ${mine?'mine':'theirs'}"><span>${safe(r.body)}</span><small>${socTime(r.created_at)}</small></div>`)}
  if(first&&!rows.length)box.innerHTML=socEmpty('Say hello.');if(fresh.length&&box.querySelector('.soc-empty'))box.querySelector('.soc-empty').remove();
  if(fresh.length){box.scrollTop=box.scrollHeight;if(fresh.some(r=>r.sender===c.id)){await rpc('mark_read',{other:c.id});socCountsLoad()}}else if(first)await rpc('mark_read',{other:c.id}).then(()=>socCountsLoad())}
 catch(x){const n=document.getElementById('chat-note');if(n&&socChat===c)n.textContent=x.message}}
async function socSend(f){const c=socChat,input=f.querySelector('#chat-in'),text=input.value.trim(),note=document.getElementById('chat-note'),btn=f.querySelector('button');if(!c||!text)return;
 btn.disabled=true;note.textContent='';try{await rpc('send_message',{target:c.id,body:text});if(typeof dailyBump==='function')dailyBump();input.value='';await socChatPoll(false)}catch(x){note.textContent=amDead(x)?'Please log in again.':x.message}finally{btn.disabled=false;input.focus()}}
function socCloseTop(){for(const id of['invpick','chat','pcard','inbox','ntfs','shop']){const e=document.getElementById(id);if(e){if(id==='chat'&&socChat){clearInterval(socChat.timer);socChat=null}if(id==='pcard')socCard=null;e.remove();if(view==='friends')socCountsLoad();return true}}return false}

// ---- clicks ----
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t||!amSession)return;const d=t.dataset;if(d.tabgo)socTab=d.tabgo;
 if(d.sheet==='close')return socCloseTop();
 if(d.tab&&view==='friends'){socTab=d.tab;socNote='';return render()}
 if(d.soc==='inbox')return socInbox();
 if(d.soc==='blocked'){const box=document.getElementById('soc-blocked');box.innerHTML=socEmpty('Loading…');try{const r=await rpc('people',{kind:'blocked'});box.innerHTML=r.length?r.map(p=>socRow(p,`<button data-unblock="${p.id}">Unblock</button>`)).join(''):socEmpty('You have not blocked anyone.');socFaces(box)}catch(x){box.innerHTML=socEmpty(amErrText(x))}return}
 if(d.sendinv){const pick=document.getElementById('invpick');t.disabled=true;try{await rpc('send_invite',{target:d.sendinv,p_game:pick.dataset.game,p_code:pick.dataset.code});t.textContent='Invited'}catch(x){t.disabled=false;document.getElementById('inv-note').textContent=x.message}return}
 if(d.joininv){const inv=socInvites.find(i=>String(i.id)===d.joininv);if(inv)socJoin(inv);return}
 if(d.dropinv){try{await rpc('dismiss_invite',{p_id:+d.dropinv});socInvites=socInvites.filter(i=>String(i.id)!==d.dropinv);socInviteShow();socBadge()}catch(x){socSay(x.message)}return}
 if(d.open)return socOpen(d.open);
 if(d.chat)return socChatOpen(d.chat);
 const quick=async(name,body,after)=>{t.disabled=true;try{await rpc(name,body);socSay('');await after()}catch(x){socSay(x.message)}finally{t.disabled=false}};
 if(d.accept)return quick('friend_respond',{other:d.accept,accept:true},()=>{socCountsLoad();return socFill()});
 if(d.decline)return quick('friend_respond',{other:d.decline,accept:false},()=>{socCountsLoad();return socFill()});
 if(d.unfriend)return quick('friend_remove',{other:d.unfriend},()=>socFill());
 if(d.unblock)return quick('unblock_user',{target:d.unblock},()=>t.closest('.soc-row').remove());
 if(d.act){const box=t.closest('.soc-actions'),id=box?box.dataset.pid:null,card=document.getElementById('pcard');if(d.act==='report-open'){document.getElementById('soc-report').hidden=false;return}
  if(!id&&d.act!=='report')return;const target=id||(card&&card.dataset.id),reload=()=>socOpen(target);
  try{t.disabled=true;
   if(d.act==='request'){await rpc('friend_request',{target});return reload()}
   if(d.act==='accept'){await rpc('friend_respond',{other:target,accept:true});return reload()}
   if(d.act==='decline'){await rpc('friend_respond',{other:target,accept:false});return reload()}
   if(d.act==='unfriend'){await rpc('friend_remove',{other:target});return reload()}
   if(d.act==='follow'){await rpc('follow',{target});return reload()}
   if(d.act==='unfollow'){await rpc('unfollow',{target});return reload()}
   if(d.act==='unblock'){await rpc('unblock_user',{target});return reload()}
   if(d.act==='message'){return socChatOpen(target)}
   if(d.act==='block'){if(Date.now()>socSure){socSure=Date.now()+5000;t.textContent='Tap again to block';socCardSay('Blocking removes the friendship and follows, and hides you from each other.');return}await rpc('block_user',{target});return reload()}
   if(d.act==='report'){const why=document.getElementById('soc-why').value.trim();if(why.length<3){socCardSay('Say what happened.');return}await rpc('report_user',{target:card.dataset.id,reason:why});document.getElementById('soc-report').hidden=true;socCardSay('Report sent. Thank you.')}
  }catch(x){socCardSay(x.message)}finally{t.disabled=false}}});
document.addEventListener('submit',e=>{if(e.target.id==='chat-form'){e.preventDefault();socSend(e.target)}else if(e.target.closest('.soc-find')){e.preventDefault();socSearch()}});
document.addEventListener('change',async e=>{const el=e.target.closest('[data-priv]');if(!el||!amSession)return;const key=el.dataset.priv,value=el.type==='checkbox'?el.checked:el.value;
 try{const rows=await amAuthed('/rest/v1/profiles?id=eq.'+amSession.id,{method:'PATCH',body:{[key]:value},headers:{Prefer:'return=representation'}});amShow(rows[0]);amSay('Saved')}catch(x){amSay(x.message)}});

// ---- being seen online, and the counts on the tab ----
const socActivity=()=>view==='ext'&&typeof EXT!=='undefined'&&EXT[ext]?'Playing '+EXT[ext][0]:view==='play'&&game?'Playing '+GAMES[game.key].name:'In the menus';
const socBeat=()=>{if(amSession&&amUser&&!document.hidden)rpc('heartbeat',{p_activity:socActivity()}).catch(()=>{})};
setInterval(socBeat,45000);setInterval(socCountsLoad,20000);setTimeout(()=>{socBeat();socCountsLoad()},4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){socBeat();socCountsLoad()}});

// ---- your character in the rooms: shared with the other players and shown on a small strip while a game runs ----
NET.look=()=>amUser&&amUser.character?amClean(amUser.character):null;
NET.heroClaim=(room,peer)=>amSession&&amUser?rpc('hero_claim',{p_room:room,p_peer:peer}).then(t=>typeof t==='string'?t:null).catch(()=>null):Promise.resolve(null);
NET.heroVerify=(tok,room,peer)=>amSession&&amUser?rpc('verify_hero_claim',{p_token:tok,p_room:room,p_peer:peer}).catch(()=>null):Promise.resolve(null);
NET.myHero=()=>{const l=typeof amMyLook==='function'?amMyLook():null;return l&&l.hero?l.hero:null};
NET.clean=c=>c&&typeof c==='object'?amClean(c):null;
let socCardsTimer=0;
function socCards(R){let e=document.getElementById('roomcards');if(!e){e=document.createElement('div');e.id='roomcards';e.setAttribute('aria-hidden','true');document.body.append(e)}
 const mine=R.seat;e.innerHTML=R.players.filter(p=>p.on!==false).map(p=>`<span class="rc${p.seat===mine?' me':''}">${p.ch?socFace(p.ch):''}<small>${safe(p.name)}</small></span>`).join('');socFaces(e);
 clearInterval(socCardsTimer);socCardsTimer=setInterval(()=>{if(R.closed||document.querySelector('.net-panel')||!document.getElementById('roomcards')){clearInterval(socCardsTimer);const x=document.getElementById('roomcards');if(x)x.remove()}},1500)}

// ---- the social part of the Home screen: invitations, friends online and recent activity ----
async function socHome(){const box=document.getElementById('home-social');if(!box||!amSession||!amUser)return;
 const inv=socInviteHtml();box.innerHTML=inv.replace('<section class="notice">','<section class="invites">');socFaces(box);
 try{const[f,a]=await Promise.all([rpc('people',{kind:'friends'}),rpc('alerts')]);if(!box.isConnected||view!=='home')return;
  const on=f.filter(p=>p.online),off=f.filter(p=>!p.online),text={friend_request:'sent you a friend request',friend_accept:'accepted your friend request',follow:'started following you'};
  const pals=[...on,...off].slice(0,12).map(p=>`<button class="pal${p.online?' on':''}" data-open="${p.id}">${socFace(p.character)}<b>${safe(p.display_name)}</b><small>${p.online?(p.activity?safe(p.activity):'Online'):'Offline'}</small></button>`).join('');
  box.innerHTML=inv.replace('<section class="notice">','<section class="invites">')+`<div class="sec"><h2>Friends online</h2><button class="more" data-view="friends">${on.length?on.length+' online':'All friends'}</button></div>`+(f.length?`<div class="pals">${pals}</div>`:`<div class="panel empty"><p>No friends yet. Find players by username or Player ID.</p><button data-view="friends" data-tabgo="find">Find players</button></div>`)
   +(a.length?`<div class="sec"><h2>Recent activity</h2></div><div class="feed">${a.slice(0,3).map(x=>`<button class="soc-who" data-open="${x.from_user}">${socFace(x.character)}<span><b>${safe(x.display_name)}</b><small>${text[x.kind]||''}, ${socTime(x.created_at)}</small></span></button>`).join('')}</div>`:'');socFaces(box)}
 catch(x){}}

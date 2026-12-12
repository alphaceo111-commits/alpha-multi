/*VOICE + IN-GAME CHAT*/
// A small overlay on every game that has a room: quick chat, a text box, and push-to-talk voice.
// Voice goes straight between phones (WebRTC); the room link only carries the set-up messages.
const COMM=(()=>{
 const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
 const S={log:[],unread:0,open:false,mic:null,joined:false,peers:{},greeted:new Set(),talking:new Set(),held:false,toastAt:0,room:null,note:''};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let box=null;
 const R=()=>NET.active&&!NET.active.closed?NET.active:null;
 const others=r=>r.players.filter(p=>p.on&&p.id&&p.id!==r.id);
 const nameOf=(r,id)=>(r.players.find(p=>p.id===id)||{}).name||'Player';
 const quickList=()=>['Good luck!','Nice one!','GG','Rematch?'].concat((typeof WAL!=='undefined'&&WAL.cos&&WAL.cos.emote&&WAL.cos.emote.data&&WAL.cos.emote.data.phrases)||[]).slice(0,9);
 // ---- text ----
 NET.onChat=(n,x)=>{S.log.push([n,x]);if(S.log.length>40)S.log.shift();if(!S.open)S.unread++;S.toastAt=Date.now();S.toast=[n,x];draw()};
 // ---- voice ----
 function peer(r,id){let p=S.peers[id];if(p)return p;const pc=new RTCPeerConnection(ICE);p=S.peers[id]={pc,queue:[],ready:false};
  for(const t of S.mic.getTracks())pc.addTrack(t,S.mic);
  pc.onicecandidate=e=>{if(e.candidate)r.sig(id,{k:'ice',c:e.candidate})};
  pc.ontrack=e=>{let a=p.audio;if(!a){a=p.audio=new Audio();a.autoplay=true}a.srcObject=e.streams[0];const go=()=>a.play().catch(()=>{});go()};
  pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)){hang(id);S.note='Voice could not connect to '+nameOf(r,id)+'. Their network may block it.';draw()}};return p}
 function hang(id){const p=S.peers[id];if(!p)return;try{p.pc.close()}catch(e){}if(p.audio){p.audio.srcObject=null}delete S.peers[id];S.greeted.delete(id)}
 async function call(r,id){const p=peer(r,id);const o=await p.pc.createOffer();await p.pc.setLocalDescription(o);r.sig(id,{k:'offer',s:p.pc.localDescription})}
 async function flush(p){p.ready=true;for(const c of p.queue.splice(0))try{await p.pc.addIceCandidate(c)}catch(e){}}
 NET.onVoice=async(from,d)=>{const r=R();if(!r||!d)return;
  try{
   if(d.k==='hi'){if(!S.joined)return;if(!S.greeted.has(from)){S.greeted.add(from);r.sig(from,{k:'hi'})}if(r.id<from&&!S.peers[from])await call(r,from)}
   else if(d.k==='offer'&&S.joined){const p=peer(r,from);await p.pc.setRemoteDescription(d.s);await flush(p);const a=await p.pc.createAnswer();await p.pc.setLocalDescription(a);r.sig(from,{k:'answer',s:p.pc.localDescription})}
   else if(d.k==='answer'){const p=S.peers[from];if(p){await p.pc.setRemoteDescription(d.s);await flush(p)}}
   else if(d.k==='ice'){const p=S.peers[from];if(p){if(p.ready)await p.pc.addIceCandidate(d.c);else p.queue.push(d.c)}}
   else if(d.k==='talk'){d.on?S.talking.add(from):S.talking.delete(from);draw()}
  }catch(e){}};
 async function join(){const r=R();if(!r||S.joined||S.joining)return;S.joining=true;draw();
  try{S.mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){S.joining=false;S.note='Microphone is blocked. Allow it in the phone settings to use voice.';draw();return}
  S.mic.getAudioTracks().forEach(t=>t.enabled=false);S.joined=true;S.joining=false;S.note='';greet();draw()}
 function greet(){const r=R();if(!r||!S.joined)return;for(const p of others(r)){if(!S.peers[p.id]){r.sig(p.id,{k:'hi'})}}}
 function talk(on){const r=R();if(!r||!S.joined||S.held===on)return;S.held=on;S.mic.getAudioTracks().forEach(t=>t.enabled=on);for(const p of others(r))r.sig(p.id,{k:'talk',on});draw()}
 function reset(){for(const id of Object.keys(S.peers))hang(id);if(S.mic)S.mic.getTracks().forEach(t=>t.stop());Object.assign(S,{mic:null,joined:false,joining:false,held:false,room:null,note:'',unread:0,open:false,log:[],toast:null});S.talking.clear();S.greeted.clear()}
 // ---- screen ----
 const icon=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const CHAT=icon('<path d="M4 5h16v11H9l-5 4z"/>'),MIC=icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>');
 function draw(){const r=R();
  if(!r||!r.started){if(box){box.remove();box=null}if(S.room&&!r)reset();return}
  if(!box){box=document.createElement('div');box.id='comm';box.className='comm';document.body.append(box);
   box.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-c]');if(!b)return;const k=b.dataset.c;
    if(k==='mic'){e.preventDefault();if(!S.joined)join();else talk(true)}});
   const up=()=>{if(S.held)talk(false)};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('pointerleave',e=>{if(e.target.closest&&e.target.closest('[data-c="mic"]'))up()});
   box.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const k=b.dataset.c;
    if(k==='chat'){S.open=!S.open;S.unread=0;draw();if(S.open)setTimeout(()=>box&&box.querySelector('input')?.focus(),50)}
    else if(k==='close'){S.open=false;draw()}
    else if(k==='send'){const i=box.querySelector('input');if(i&&i.value.trim()){r.say(i.value);i.value=''}}
    else if(k==='q'){R()?.say(b.dataset.t)}});
   box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))box.querySelector('[data-c="send"]').click()})}
  S.room=r;const typed=box.querySelector('input')?.value||'';const speaking=[...S.talking].map(id=>nameOf(r,id));
  const toast=!S.open&&S.toast&&Date.now()-S.toastAt<4500?`<div class="comm-toast"><b>${esc(S.toast[0])}</b> ${esc(S.toast[1])}</div>`:'';
  const html=`<div class="comm-bar"><button class="comm-b${S.unread?' hot':''}" data-c="chat" aria-label="Chat">${CHAT}${S.unread?`<i>${S.unread}</i>`:''}</button><button class="comm-b mic${S.joined?' on':''}${S.held?' talk':''}" data-c="mic" aria-label="${S.joined?'Hold to talk':'Join voice chat'}">${MIC}</button></div>
   ${speaking.length?`<div class="comm-say">${speaking.map(esc).join(', ')} talking</div>`:''}${S.held?'<div class="comm-say me">You are talking</div>':''}${S.joined?'':'<div class="comm-hint">Tap the mic to join voice</div>'}${S.note?`<div class="comm-hint warn">${esc(S.note)}</div>`:''}${toast}
   ${S.open?`<div class="comm-panel" role="dialog" aria-label="Room chat"><div class="comm-head"><b>Room chat</b><button data-c="close" aria-label="Close chat">Close</button></div><ul>${S.log.slice(-14).map(([n,x])=>`<li><b>${esc(n)}</b> ${esc(x)}</li>`).join('')||'<li class="none">No messages yet.</li>'}</ul><div class="comm-q">${quickList().map(q=>`<button data-c="q" data-t="${esc(q)}">${esc(q)}</button>`).join('')}</div><div class="comm-in"><input maxlength="200" placeholder="Message the room" aria-label="Message the room"><button class="play" data-c="send">Send</button></div></div>`:''}`;
  if(html===S.last)return;S.last=html;box.innerHTML=html;
  const i=box.querySelector('input');if(i){i.value=typed}
  const ul=box.querySelector('.comm-panel ul');if(ul)ul.scrollTop=ul.scrollHeight}
 setInterval(()=>{const r=R();if(S.joined&&r)greet();if(S.toast&&Date.now()-S.toastAt>4600){S.toast=null}if(!S.held)draw()},1200);
 return S})();

/*NET*/
// ---- rooms shared by every game. The host's phone is the referee; two ways to carry messages ----
const NET={
 RELAYS:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],
 wifiReady:()=>typeof AlphaNet!=='undefined',
 id:()=>Math.random().toString(36).slice(2,10),
 code:()=>Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join(''),
 // ---- a very small MQTT 3.1.1 client, enough to publish and subscribe ----
 str:s=>{const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]},
 packet(head,body){const len=[];let n=body.length;do{let d=n%128;n=n/128|0;if(n)d|=128;len.push(d)}while(n);return new Uint8Array([head,...len,...body])},
 // splits a byte stream back into packets; returns what is left over
 parse(buf,each){let at=0;for(;;){if(buf.length-at<2)break;let n=0,mul=1,i=at+1,d;do{if(i>=buf.length)return buf.slice(at);d=buf[i++];n+=(d&127)*mul;mul*=128}while(d&128&&mul<=2097152);if(buf.length-i<n)break;each(buf[at],buf.subarray(i,i+n));at=i+n}return buf.slice(at)},
 relay(sub,{open,msg,close},which=0){let ws,ping,left=new Uint8Array(0),ready=false,done=false;const T=new TextDecoder();
  const fail=()=>{if(done)return;clearInterval(ping);if(!ready&&which+1<NET.RELAYS.length&&!sub.fixed){done=true;const next=NET.relay(sub,{open,msg,close},which+1);api.send=next.send;api.close=next.close;return}done=true;close(ready?'The connection to the relay was lost':'Could not reach the relay. Check your internet')};
  const api={send(topic,text){if(ready&&ws.readyState===1)ws.send(NET.packet(0x30,[...NET.str(topic),...new TextEncoder().encode(text)]))},close(){done=true;clearInterval(ping);try{ws.close()}catch(e){}}};
  try{ws=new WebSocket(NET.RELAYS[which],'mqtt')}catch(e){setTimeout(fail,0);return api}ws.binaryType='arraybuffer';const timer=setTimeout(()=>{if(!ready){try{ws.close()}catch(e){}fail()}},7000);
  ws.onopen=()=>ws.send(NET.packet(0x10,[...NET.str('MQTT'),4,2,0,45,...NET.str('am'+NET.id())]));
  ws.onmessage=e=>{const add=new Uint8Array(e.data),all=new Uint8Array(left.length+add.length);all.set(left);all.set(add,left.length);
   left=NET.parse(all,(head,body)=>{const type=head>>4;if(type===2){if(body[1]!==0)return fail();ws.send(NET.packet(0x82,[0,1,...NET.str(sub.topic),0]))}
    else if(type===9){ready=true;clearTimeout(timer);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xc0,0])),20000);open()}
    else if(type===3){const n=body[0]*256+body[1];msg(T.decode(body.subarray(2+n)))}})};
  ws.onclose=ws.onerror=()=>{clearTimeout(timer);fail()};return api},
 // ---- same Wi-Fi or hotspot: the installed app carries the messages itself ----
 wifi(host,address,{open,msg,close}){window.__alphaNet=(kind,data)=>{if(kind==='open')open(data);else if(kind==='msg')msg(data);else if(kind==='close')close(data||'The Wi-Fi connection was lost');else if(kind==='found'&&NET.onFound)NET.onFound(JSON.parse(data))};
  const mine=window.__alphaNet;if(host)AlphaNet.host();else AlphaNet.join(address);return{send:(_,text)=>AlphaNet.send(text),close:()=>{if(window.__alphaNet===mine){window.__alphaNet=null;AlphaNet.close()}}}},
 // ---- the room itself ----
 // via: 'online' or 'wifi'. cb: ready(code), players(list), start(options), data(d, seat), gone(seat, why), back(seat), error(text)
 room({via,host,game,code,address,name,max,cb,transport}){const me=NET.id(),room=host?(code||NET.code()):String(code||'').toUpperCase().trim(),base=`alphamulti1/${game}/${room}`,mine=base+(host?'/h':'/g'),theirs=base+(host?'/g':'/h');
  const me_ch=NET.look?NET.look():null,R={id:me,via,host,code:room,game,seat:host?0:-1,players:host?[{id:me,name,seat:0,on:true,ch:me_ch}]:[],started:null,closed:false,max};let link,beat,round=0,heard=Date.now(),welcomed=false;
  const clean=s=>String(s||'Player').replace(/[<>&"]/g,'').slice(0,16)||'Player';
  const post=(d,to)=>{if(link&&!R.closed)link.send(theirs,JSON.stringify({g:game,from:me,to:to||null,...d}))};
  const say=(n,x,seat)=>{post({t:'chat',n,x,s:seat});cb.chat&&cb.chat(n,x,seat);NET.onChat&&NET.onChat(n,x,seat)};
  // hero identity: a peer only ever sends a signed claim. The hero shown is what the server says the claim proves, for this room and this seat id.
  const seen={};const heroOf=p=>p.id===me?(NET.myHero?NET.myHero():null):(p.hc&&seen[p.id+'|'+p.hc]&&seen[p.id+'|'+p.hc]!=='none'?seen[p.id+'|'+p.hc]:null);
  const heroApply=()=>R.players.forEach(p=>{p.hero=heroOf(p)});
  const heroCheck=()=>{heroApply();if(!NET.heroVerify)return;R.players.forEach(p=>{if(p.id===me||!p.hc)return;const k=p.id+'|'+p.hc;if(seen[k])return;seen[k]='wait';NET.heroVerify(p.hc,room,p.id).then(v=>{seen[k]=v&&v.ok&&typeof v.key==='string'?v.key:'none';heroApply();cb.players&&cb.players(R.players)}).catch(()=>{seen[k]='none'})})};
  const roster=()=>{const list=R.players.map(({id,name,seat,on,ch,hc})=>({id,name,seat,on,ch,hc:hc||null}));post({t:'players',list});heroCheck();cb.players&&cb.players(R.players)};
  const drop=p=>{if(!p.on)return;p.on=false;if(!R.started)R.players=R.players.filter(q=>q!==p);cb.gone&&cb.gone(p.seat,'left');roster()};
  function got(text){let m;try{m=JSON.parse(text)}catch(e){return}if(!m||m.g!==game||m.from===me||(m.to&&m.to!==me&&!(host&&m.t==='v')))return;
   if(host){let p=R.players.find(q=>q.id===m.from);
    if(m.t==='join'){if(!p){if(R.started||R.players.length>=max)return post({t:'full'},m.from);let seat=1;while(R.players.some(q=>q.seat===seat))seat++;p={id:m.from,name:clean(m.name),seat,on:true,at:Date.now(),ch:NET.clean?NET.clean(m.ch):null,hc:typeof m.hc==='string'?m.hc.slice(0,600):null,hero:null};R.players.push(p)}else if(typeof m.hc==='string'&&m.hc.length<=600&&m.hc!==p.hc){p.hc=m.hc}const was=p.on;p.on=true;p.at=Date.now();post({t:'welcome',seat:p.seat},m.from);roster();if(R.started){post({t:'start',o:R.started,n:round},m.from);if(!was)cb.back&&cb.back(p.seat)}return}
    if(!p)return;p.at=Date.now();if(!p.on&&m.t!=='bye'){p.on=true;cb.back&&cb.back(p.seat);roster()}
    if(m.t==='hero'){if(typeof m.hc==='string'&&m.hc.length<=600){p.hc=m.hc;roster()}return}
    if(m.t==='v'){if(m.to&&m.to!==me)post({t:'v',d:m.d,f:m.from},m.to);else NET.onVoice&&NET.onVoice(m.from,m.d);return}
    if(m.t==='c'){const x=String(m.x||'').trim().slice(0,200);if(x&&Date.now()-(p.said||0)>500){p.said=Date.now();say(p.name,x,p.seat)}return}
    if(m.t==='bye')drop(p);else if(m.t==='d')cb.data&&cb.data(m.d,p.seat)}
   else{heard=Date.now();
    if(m.t==='welcome'){R.seat=m.seat;welcomed=true}else if(m.t==='full'&&!welcomed)end('That room is full or already playing');
    else if(m.t==='players'){R.players=m.list.map(p=>({id:p.id,name:p.name,seat:p.seat,on:p.on,ch:NET.clean?NET.clean(p.ch):null,hc:typeof p.hc==='string'?p.hc.slice(0,600):null,hero:null}));heroCheck();cb.players&&cb.players(R.players)}
    else if(m.t==='start'){if(m.n!==round){round=m.n;R.started=m.o;cb.start&&cb.start(m.o);typeof socCards==='function'&&socCards(R)}}
    else if(m.t==='chat'){cb.chat&&cb.chat(clean(m.n),String(m.x||'').slice(0,200),m.s);NET.onChat&&NET.onChat(clean(m.n),String(m.x||'').slice(0,200),m.s)}
    else if(m.t==='v'){NET.onVoice&&NET.onVoice(m.f||m.from,m.d)}
    else if(m.t==='bye')end('The host closed the room');else if(m.t==='d')cb.data&&cb.data(m.d,0)}}
  function end(why){if(R.closed)return;R.closed=true;if(NET.active===R)NET.active=null;clearInterval(beat);link&&link.close();cb.error&&cb.error(why)}
  function open(info){if(R.closed)return;if(NET.heroClaim&&!R.claimed){R.claimed=1;NET.heroClaim(room,me).then(t=>{if(!t||R.closed)return;R.hc=t;if(host){R.players[0].hc=t;roster()}else post({t:'hero',hc:t})}).catch(()=>{})}cb.ready&&cb.ready(room,info);if(!host)post({t:'join',name,ch:me_ch,hc:R.hc||null});heard=Date.now();let ticks=0;
   beat=setInterval(()=>{ticks++;if(host){post({t:'ping'});const now=Date.now();for(const p of R.players)if(p.seat&&p.on&&now-p.at>9000)drop(p)}
     else{if(!welcomed){post({t:'join',name,ch:me_ch,hc:R.hc||null});if(ticks>6)end('No room answered. Check the code and that the host is waiting')}else{post({t:'ping'});if(Date.now()-heard>12000)end('Lost contact with the host')}}},1500)}
  R.start=o=>{if(!host)return;R.started=o;post({t:'start',o,n:++round});cb.start&&cb.start(o);typeof socCards==='function'&&socCards(R)};
  R.send=d=>post({t:'d',d});
  R.say=x=>{x=String(x||'').trim().slice(0,200);if(!x||R.closed)return;if(host)say(clean(name),x,0);else post({t:'c',x})};
  R.sig=(to,d)=>{if(R.closed)return;if(host)post({t:'v',d,f:me},to);else post({t:'v',d},to)};
  R.leave=()=>{if(R.closed)return;post({t:'bye'});R.closed=true;if(NET.active===R)NET.active=null;clearInterval(beat);const l=link;setTimeout(()=>l&&l.close(),150)};
  const hooks={open,msg:got,close:end};
  link=transport?transport(mine,hooks):via==='wifi'?NET.wifi(host,address,hooks):NET.relay({topic:mine},hooks);
  R.cb=cb;NET.active=R;return R}};
// ---- the waiting room every game shows ----
function netLobby(box,{game,title,max,min=2,name,options,onStart,onBack}){let log=[],R=null,via=NET.wifiReady()?'wifi':'online',found=[],status='';const before=box.onclick;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const stopSearch=()=>{NET.onFound=null;if(NET.wifiReady())try{AlphaNet.stopFind()}catch(e){}};
 function draw(){const wifi=via==='wifi';let body;
  if(!R)body=`<div class="row"><button data-n="via:wifi" class="${wifi?'on':''}">Same Wi-Fi</button><button data-n="via:online" class="${wifi?'':'on'}">Online</button></div>
   <p class="sys">${wifi?(NET.wifiReady()?'No internet needed. One phone creates the room; the others connect to the same Wi-Fi or to its hotspot.':'Wi-Fi rooms work only in the installed Android app.'):'Needs internet. Names and moves pass through a free public relay with no privacy or uptime guarantee, so play only with people you trust and share nothing personal.'}</p>
   <button data-n="host" class="on" ${wifi&&!NET.wifiReady()?'disabled':''}>Create a room</button>
   <div class="net-join"><input data-n-in maxlength="${wifi?21:6}" placeholder="${wifi?'Host address':'Room code'}" autocapitalize="characters" autocomplete="off" aria-label="${wifi?'Host address':'Room code'}"><button data-n="join" ${wifi&&!NET.wifiReady()?'disabled':''}>Join</button></div>
   ${wifi&&found.length?`<p class="sys">Rooms nearby</p><div class="row">${found.map(f=>`<button data-n="near:${f.address}">${esc(f.address)}</button>`).join('')}</div>`:''}`;
  else body=`${R.host?`<p class="sys">${wifi?'Friends see this room under “Rooms nearby”, or type':'Friends join with the code'}</p><p class="net-code">${esc(R.shown||'…')}</p>`:'<p class="sys">Waiting for the host to start.</p>'}
   <ul class="net-list">${R.players.map(p=>`<li><i class="${p.on?'on':''}"></i>${typeof socFace==='function'&&p.ch?socFace(p.ch):''}${esc(p.name)}${p.seat===0?' <small>host</small>':''}${p.seat===R.seat?' <small>you</small>':''}</li>`).join('')}${Array.from({length:Math.max(0,max-R.players.length)},()=>'<li class="empty"><i></i>Open seat</li>').join('')}</ul>
   <div class="net-chat"><ul id="net-log" aria-live="polite">${log.map(([n,t])=>`<li><b>${esc(n)}</b> ${esc(t)}</li>`).join('')}</ul><div class="row"><input data-n-chat maxlength="200" placeholder="Message the room" aria-label="Message the room"><button data-n="say">Send</button></div></div>
   ${R.host&&via==='online'&&R.shown&&typeof socInvitePicker==='function'&&amUser?`<button data-n="invite">Invite friends</button>`:''}${R.host?`<button data-n="start" class="on" ${R.players.length<min?'disabled':''}>${R.players.length<min?'Waiting for players':'Start the match'}</button>`:''}`;
  const typed=box.querySelector('[data-n-in]')?.value||'',typedChat=box.querySelector('[data-n-chat]')?.value||'';
  box.innerHTML=`<div class="ch3-top"><button data-n="back">Back</button><h1>${title}</h1><span></span></div><div class="net-panel">${body}<p class="net-status" role="status">${esc(status)}</p></div>`;
  const input=box.querySelector('[data-n-in]');if(input)input.value=typed;const ci=box.querySelector('[data-n-chat]');if(ci)ci.value=typedChat;const lg=box.querySelector('#net-log');if(lg)lg.scrollTop=lg.scrollHeight;typeof socFaces==='function'&&socFaces(box)}
 function leave(why){if(R){R.leave();R=null}status=why||'';draw();search()}
 function search(){stopSearch();if(via==='wifi'&&NET.wifiReady()&&!R){found=[];window.__alphaNet=(k,d)=>{if(k!=='found')return;const f=JSON.parse(d);if(f.game===game&&!found.some(x=>x.address===f.address)){found.push(f);if(!R)draw()}};AlphaNet.find()}}
 function make(host,code){stopSearch();status=host?'Creating the room…':'Looking for the room…';
  const room=NET.room({via,host,game,code,address:code,name,max,cb:{
   ready:(c,info)=>{room.shown=via==='wifi'?(info||'this phone'):c;status='';if(via==='wifi'&&host)AlphaNet.advertise(game);if(R===room)draw()},
   chat:(n,t)=>{log.push([n,t]);if(log.length>50)log.shift();const lg=box.querySelector('#net-log');if(lg&&R&&!R.started){lg.insertAdjacentHTML('beforeend',`<li><b>${esc(n)}</b> ${esc(t)}</li>`);lg.scrollTop=lg.scrollHeight}},
   players:()=>{status='';if(R===room&&!room.started)draw()},
   start:o=>{box.onclick=before;stopSearch();onStart(room,o)},
   gone:()=>{},error:why=>{if(R===room){R=null;status=why;draw();search()}}}});R=room;draw()}
 box.onclick=e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled)return;const[a,v,w]=b.dataset.n.split(':');
  if(a==='back'){if(R)return leave();stopSearch();box.onclick=before;return onBack()}
  if(a==='via'){via=v;status='';draw();return search()}
  if(a==='host')return make(true);
  if(a==='join'){const code=box.querySelector('[data-n-in]').value.trim();if(code.length<(via==='wifi'?7:6)){status=via==='wifi'?'Type the address shown on the host phone':'Type the 6-letter code';return draw()}return make(false,code)}
  if(a==='near')return make(false,v+(w?':'+w:''));
  if(a==='say'){const i=box.querySelector('[data-n-chat]');if(R&&i&&i.value.trim()){R.say(i.value);i.value=''}return}
  if(a==='invite')return socInvitePicker(game,R.shown);
  if(a==='start')R.start(options(R.players))};
 box.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('[data-n-chat]')){e.preventDefault();box.querySelector('[data-n=say]').click()}};
 if(NET.pending&&NET.pending.game===game){const c=NET.pending.code;NET.pending=null;via='online';make(false,c)}
 draw();search();
 return()=>{stopSearch();if(R&&!R.started){R.leave();box.onclick=before}}}

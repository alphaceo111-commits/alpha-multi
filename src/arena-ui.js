// ---- Jackpot Arena: lobby, match, controls, results ----
const JALAYOUT={ // each control: centre as a share of the screen
 land:{move:[.12,.72],aim:[.86,.70],jump:[.72,.85],reload:[.95,.45],nade:[.74,.60],swap:[.84,.45],emote:[.31,.88]},
 port:{move:[.20,.82],aim:[.78,.80],jump:[.86,.65],reload:[.12,.66],nade:[.66,.65],swap:[.46,.65],emote:[.29,.66]}};
const JACTL={size:1,alpha:.8,sens:1,swap:false,assist:true,land:{},port:{}};
function jaSound(name,vol=1){if(muted||vol<.03)return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const a=audio,t=a.currentTime;
 if(!a.jaNoise){const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;a.jaNoise=b}
 const env=(node,gain,len,delay=0)=>{const g=a.createGain();g.gain.setValueAtTime(gain*vol,t+delay);g.gain.exponentialRampToValueAtTime(.001,t+delay+len);node.connect(g);g.connect(a.destination)};
 const noise=(freq,len,gain,type='lowpass',delay=0)=>{const s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=a.jaNoise;f.type=type;f.frequency.value=freq;s.connect(f);env(f,gain,len,delay);s.start(t+delay,Math.random()*.4,len+.02)};
 const tone=(f0,f1,len,gain,type='square',delay=0)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t+delay);o.frequency.exponentialRampToValueAtTime(f1,t+delay+len);env(o,gain,len,delay);o.start(t+delay);o.stop(t+delay+len+.02)};
 if(name==='pistol'){noise(2600,.09,.16);tone(340,90,.07,.07)}else if(name==='rifle'){noise(3400,.06,.12);tone(220,70,.05,.07)}
 else if(name==='shotgun'){noise(1500,.22,.3);tone(130,45,.18,.14,'sawtooth')}else if(name==='sniper'){noise(4800,.32,.24,'highpass');tone(500,60,.28,.12,'sawtooth')}
 else if(name==='rocket'){noise(900,.45,.18);tone(90,260,.35,.07,'sawtooth')}else if(name==='boom'){noise(520,.7,.42);tone(110,30,.55,.2,'sine')}
 else if(name==='reload'){noise(5000,.03,.1,'highpass');noise(4000,.04,.11,'highpass',.16)}else if(name==='swap')noise(3000,.05,.08,'highpass');
 else if(name==='hit')tone(900,500,.05,.07,'triangle');else if(name==='hurt')tone(200,100,.1,.1,'sawtooth');else if(name==='kill'){tone(660,660,.07,.09,'triangle');tone(990,990,.12,.09,'triangle',.08)}
 else if(name==='pickup'){tone(500,900,.12,.08,'triangle')}else if(name==='jump')tone(180,320,.09,.04,'sine');else if(name==='bounce')noise(1800,.04,.08);
 else if(name==='flag'){tone(440,440,.12,.1,'triangle');tone(660,660,.2,.1,'triangle',.13)}else if(name==='jet')noise(700,.14,.05,'bandpass')}catch(e){}}
function jarenaGame(el){
 document.body.classList.add('immersive');
 el.innerHTML='<div class="ch3 ja"><canvas aria-label="Arena"></canvas><div class="ch3-ui"></div></div>';
 const root=el.firstChild,cv=root.firstChild,ui=root.lastChild,g=cv.getContext('2d');
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let me='You';try{me=localStorage.getItem('am-name')||'You'}catch(e){}
 let opt={mode:'tdm',map:'foundry',n:6,diff:'normal',look:{body:'#3f7be0',hat:'helmet',skin:1,pack:'#59627a',trim:'#f2b84b'}},ctl=JSON.parse(JSON.stringify(JACTL));
 try{const s=JSON.parse(localStorage.getItem('am-arena'))||{};Object.assign(opt,s.opt);Object.assign(ctl,s.ctl)}catch(e){}
 const store=()=>{try{localStorage.setItem('am-arena',JSON.stringify({opt,ctl}))}catch(e){}};
 const record=()=>{let r={w:0,l:0,d:0,kills:0,games:[]};try{r={...r,...JSON.parse(localStorage.getItem('am-arena-record'))}}catch(e){}return r};
 let net=null,ME=0,humans=[0],inbox={},snapAt=0,evOut=[],closeLobby=null,split=false,view2=null;
 const mineIds=()=>split?humans:[ME];
 let screen='lobby',world=null,raf,last=performance.now(),acc=0,speed=1,dead=false,W=1,H=1,S=1,dpr=1,terrain=null,layers=null,builtMap='',paused=false,result=null,overT=0,time=0;
 let parts=[],texts=[],corpses=[],scorch=[],shake=0,banner=null,flash=0,jetT=0,sheet=null,editing=false,killsInRow=0,rowT=0,hudCache='';
 const cam={x:1200,y:800};
 const keys={},mouse={x:0,y:0,down:false,used:false},sticks={move:{id:null,x:0,y:0},aim:{id:null,x:0,y:0}},held={},edge={};
 const ensure=()=>{if(builtMap!==opt.map){const M=JAMAPS[opt.map];terrain=jaTerrain(M);layers=jaLayers(M.theme);builtMap=opt.map}};
 const NAMES=['Abel','Mimi','Rico','Zed','Nova','Kai','Tigist','Bolt','Sami','Jade','Dani','Rex'];
 // ---- screens ----
 const btn=(a,text,on,extra='')=>`<button data-j="${a}" class="${on?'on':''}" ${extra}>${text}</button>`;
 const group=(title,key,list,cur)=>`<fieldset><legend>${title}</legend>${list.map(([v,l])=>btn(`o:${key}:${v}`,l,String(cur)===String(v),`aria-pressed="${String(cur)===String(v)}"`)).join('')}</fieldset>`;
 const swatches=(title,key,list)=>`<fieldset><legend>${title}</legend>${list.map(([v,label])=>`<button data-j="look:${key}:${v}" class="ja-sw ${String(opt.look[key])===String(v)?'sel':''}" style="background:${key==='skin'?JASKINS[v]:v}" aria-label="${title} ${label}" aria-pressed="${String(opt.look[key])===String(v)}"></button>`).join('')}</fieldset>`;
 let tab='match';
 let lookTouched=false;
 function lobbyHtml(){if(!lookTouched&&typeof amUser!=='undefined'&&amUser&&amUser.character)opt.look={...opt.look,...amFighterLook(amMyLook())};const md=JAMODES[opt.mode],rec=record(),scroll=ui.querySelector('.ja-setup')?.scrollTop||0;
  const match=`${group('Mode','mode',Object.entries(JAMODES).map(([k,v])=>[k,v.name]),opt.mode)}<p class="sys">${md.goal}.</p>${group('Map','map',Object.entries(JAMAPS).map(([k,v])=>[k,v.name]),opt.map)}${opt.mode==='survival'||opt.mode==='training'?'':group('Fighters','n',[4,6,8].map(v=>[v,String(v)]),opt.n)}${opt.mode==='training'?'':group('AI skill','diff',[['easy','Easy'],['normal','Normal'],['hard','Hard']],opt.diff)}`;
  const fighter=`${swatches('Outfit','body',[['#3f7be0','blue'],['#d9534f','red'],['#3f9a62','green'],['#7a54b8','purple'],['#2b2f3d','black'],['#d8d3c4','white']])}${swatches('Trim','trim',[['#f2b84b','gold'],['#38e8ff','cyan'],['#ff4fb8','pink'],['#b5f23d','lime'],['#f4f2ee','white']])}${swatches('Skin','skin',[[0,'1'],[1,'2'],[2,'3'],[3,'4']])}${group('Headgear','hat',['helmet','cap','bandana','goggles','hood','mohawk'].map(v=>[v,v[0].toUpperCase()+v.slice(1)]),opt.look.hat).replace(/o:hat:/g,'look:hat:')}${swatches('Jetpack','pack',[['#59627a','steel'],['#a4573a','copper'],['#3c6e68','teal'],['#8a2f55','wine'],['#c9a23f','brass']])}<p class="sys">Team modes colour your vest blue.</p>`;
  ui.innerHTML=`<div class="ch3-top">${btn('exit','Back')}<h1>Jackpot Arena</h1>${btn('sound',muted?'Sound off':'Sound on')}</div><div class="ja-setup"><div class="row">${btn('duo','2 players, 1 phone')}${btn('online','Wi-Fi or online')}</div><div class="row ja-tabs">${btn('tab:match','Match',tab==='match')}${btn('tab:fighter','Fighter',tab==='fighter')}${btn('controls','Controls')}</div>${tab==='match'?match:fighter}<p class="sys">Enter the arena to play AI on your own. Record: ${rec.w} won, ${rec.l} lost, ${rec.kills} takedowns.</p>${btn('start','Enter the arena',true)}</div>`;
  ui.querySelector('.ja-setup').scrollTop=scroll}
 const orient=()=>W>=H?'land':'port';
 const pos=k=>{const o=orient(),v=ctl[o][k]||JALAYOUT[o][k];return ctl.swap?[1-v[0],v[1]]:v};
 const radius=k=>(k==='move'||k==='aim'?58:30)*ctl.size*Math.min(1,Math.max(.8,Math.min(W,H)/380));
 const place=k=>{const[x,y]=pos(k),r=radius(k);return`left:${Math.max(r+4,Math.min(W-r-4,x*W))-r}px;top:${Math.max(r+4,Math.min(H-r-4,y*H))-r}px;width:${r*2}px;height:${r*2}px`};
 const LABEL={jump:'Jet',reload:'Reload',nade:'Bomb',swap:'Switch',emote:'Emote',move:'Move',aim:'Aim'};
 const halfHtml=n=>`<div class="ja-half p${n}" data-half="${n}">${['move','aim','nade','swap'].map(k=>`<div class="ja-ctl ${k==='move'||k==='aim'?'stick':'key'}" data-k="${k}" data-n="${n}" style="opacity:${ctl.alpha}">${k==='move'||k==='aim'?'<i></i>':''}<span>${LABEL[k]}</span></div>`).join('')}<div class="ja-me"></div></div>`;
 const controlsHtml=()=>split?halfHtml(1)+halfHtml(0):['move','aim','jump','reload','nade','swap','emote'].map(k=>`<div class="ja-ctl ${k==='move'||k==='aim'?'stick':'key'}" data-k="${k}" style="${place(k)};opacity:${ctl.alpha}">${k==='move'||k==='aim'?'<i></i>':''}<span>${LABEL[k]}</span></div>`).join('');
 function matchHtml(){if(split){ui.innerHTML=`<div class="ja-touch">${controlsHtml()}</div><div class="ja-mid"><div class="ja-score" aria-live="polite"></div>${btn('pause','Pause')}</div>`;hudCache='';return}
  ui.innerHTML=`<div class="ja-hud"><div class="ja-bars"><div class="ja-bar hp"><i></i><b></b></div><div class="ja-bar ar"><i></i></div><div class="ja-bar fu"><i></i></div><canvas class="ja-map" width="240" height="110" aria-label="Map"></canvas></div><div class="ja-score" aria-live="polite"></div><div class="ja-right">${btn('pause','Pause')}<ul class="ja-feed"></ul></div><div class="ja-weapon"></div></div><div class="ja-touch">${controlsHtml()}</div>`;hudCache=''}
 function sheetHtml(){const box=ui.querySelector('.sheet');if(box)box.remove();if(!sheet)return;const d=document.createElement('div');d.className='sheet';d.setAttribute('role','dialog');
  if(sheet==='pause')d.innerHTML=`<h2>${net?'Menu':'Paused'}</h2><div class="ja-stack">${btn('resume','Resume',true)}${btn('controls','Controls')}${btn('sound',muted?'Sound off':'Sound on')}${net?'':btn('start','Restart match')}${btn('lobby',world&&world.mode==='training'?'End training':'Leave match')}</div>`;
  else{const range=(k,label,min,max)=>`<label>${label}<input type="range" data-r="${k}" min="${min}" max="${max}" step="0.05" value="${ctl[k]}"></label>`;
   d.innerHTML=`<h2>Controls</h2>${range('size','Button size',.7,1.5)}${range('alpha','Opacity',.3,1)}${range('sens','Stick sensitivity',.6,1.8)}<div class="ja-stack">${btn('swap','Left-handed layout',ctl.swap,`aria-pressed="${ctl.swap}"`)}${btn('assist','Aim assist',ctl.assist,`aria-pressed="${ctl.assist}"`)}${btn('layout','Move the buttons')}${btn('defaults','Reset')}${btn('done','Done',true)}</div><p class="sys">Keyboard: A D to run, W to jump and fly, S to drop, mouse to aim and shoot, R, G, Q, E.</p>`}
  ui.appendChild(d)}
 function editHtml(){ui.innerHTML=`<div class="ja-edit-top"><p>Drag each control where your thumbs want it.</p>${btn('editdone','Done',true)}</div><div class="ja-touch">${controlsHtml()}</div>`}
 function resultHtml(){const w=world,p=w.p[ME],won=JA.won(w,p),list=w.p.filter(q=>!(w.mode==='survival'&&q.team===1)).slice().sort((a,b)=>JA.points(b)-JA.points(a)),mvp=list[0];
  const duoWin=split&&w.winner?(w.winner.id!==undefined?w.p[w.winner.id].name:w.winner.team?'Red team':'Blue team')+' wins':null;const title=duoWin?esc(duoWin):w.mode==='survival'?`You held out for ${w.wave} wave${w.wave>1?'s':''}`:!w.winner?'Draw':won?'Victory':'Defeat';
  ui.innerHTML=`<div class="sheet result ja-result" role="dialog" aria-label="Result"><h2>${title}</h2>${w.md.teams&&w.mode!=='survival'?`<p class="ja-final"><b class="t0">${w.score[0]}</b> to <b class="t1">${w.score[1]}</b></p>`:''}<p>${w.mode==='survival'?`${p.k} raiders stopped in ${w.t/60|0}m ${w.t%60|0}s.`:`Most valuable: <b>${esc(mvp.name)}</b>`} +${result.xp} XP</p><table><tr><th>Fighter</th><th>Kills</th><th>Deaths</th><th>Assists</th>${w.mode==='ctf'?'<th>Flags</th>':''}</tr>${list.map(q=>`<tr class="${mineIds().includes(q.id)?'mine':''}"><td>${w.md.teams?`<i class="dot t${q.team}"></i>`:''}${esc(q.name)}</td><td>${q.k}</td><td>${q.d}</td><td>${q.a}</td>${w.mode==='ctf'?`<td>${q.caps||0}</td>`:''}</tr>`).join('')}</table><div class="row">${split?btn('duo','Rematch',true):net&&!net.host?'<span>The host can start a rematch</span>':btn('start','Rematch',true)}${btn('lobby',net?'Leave room':'Change setup')}${btn('home','Home')}</div></div>`}
 // ---- match flow ----
 function lobby(){{const a=window.amAI;if(a){opt.diff=a.level;window.amAI=null}}if(net){net.leave();net=null}split=false;ME=0;humans=[0];screen='lobby';world=null;paused=false;sheet=null;editing=false;parts=[];texts=[];corpses=[];scorch=[];banner=null;shake=0;ensure();lobbyHtml()}
 const roster=(people,mode,count)=>{const md=JAMODES[mode],names=NAMES.filter(n=>!people.some(h=>h.name===n)).sort(()=>Math.random()-.5),hats=['helmet','cap','bandana','goggles','hood','mohawk'],bodies=['#d9534f','#3f9a62','#7a54b8','#c98a2e','#2e8c8c','#6b6f7c','#a8496f'];
  const list=people.map((h,i)=>({name:h.name,look:h.look||{body:bodies[i%7],hat:hats[i%6],skin:i%4},team:md.teams?i%2:null,seat:h.seat}));
  for(let i=list.length;i<Math.max(count,people.length);i++)list.push({name:names[i%names.length],bot:true,team:md.teams?i%2:null,look:{body:bodies[i%7],hat:hats[(i+2)%6],skin:(i+1)%4,trim:['#f2b84b','#38e8ff','#ff4fb8','#b5f23d'][i%4],pack:'#59627a'}});return list};
 function enter(){screen='play';paused=false;sheet=null;editing=false;result=null;overT=0;acc=0;parts=[];texts=[];corpses=[];scorch=[];shake=0;killsInRow=0;inbox={};evOut=[];
  cam.x=world.p[ME].x;cam.y=world.p[ME].y-80;view2=split?{x:world.p[humans[1]].x,y:world.p[humans[1]].y-80}:null;banner={text:world.md.name,sub:world.md.goal,t:2.4};clearInput();matchHtml();jaSound('flag')}
 function startDuo(){store();split=true;const mode=['ffa','tdm','ctf'].includes(opt.mode)?opt.mode:'ffa';ensure();
  world=JA.create({mode,map:opt.map,difficulty:opt.diff,players:roster([{name:me==='You'?'Player 1':me,look:{...opt.look}},{name:'Player 2'}],mode,opt.n)});ME=0;humans=[0,1];enter()}
 function openLobby(){screen='room';closeLobby=netLobby(ui,{game:'arena',title:'Arena room',max:6,name:me,
   options:people=>{const mode=['ffa','tdm','ctf'].includes(opt.mode)?opt.mode:'tdm';return{mode,map:opt.map,diff:opt.diff,players:roster(people.slice().sort((a,b)=>a.seat-b.seat),mode,opt.n)}},
   onStart:(r,o)=>{net=r;netStart(o);r.cb.start=netStart;r.cb.data=netData;r.cb.gone=seat=>{const i=world&&world.p.findIndex(q=>q.seat===seat);if(i>=0){world.p[i].bot=true;banner={text:`${world.p[i].name} left. AI takes over`,t:2,small:true}}};
     r.cb.back=seat=>{const q=world&&world.p.find(q=>q.seat===seat);if(q)q.bot=false};r.cb.error=why=>{net=null;lobby();const n=document.createElement('p');n.className='net-status';n.textContent=why;ui.querySelector('.ja-setup')?.prepend(n)}},
   onBack:()=>{screen='lobby';lobbyHtml()}})}
 function netStart(o){split=false;net.sentEnd=false;snapAt=0;opt.map=o.map;ensure();world=JA.create({mode:o.mode,map:o.map,difficulty:o.diff,players:o.players});o.players.forEach((q,i)=>world.p[i].seat=q.seat);
  ME=Math.max(0,o.players.findIndex(q=>!q.bot&&q.seat===net.seat));humans=[ME];enter()}
 function netData(d,seat){if(!d||!world)return;
  if(net.host){const q=world.p.find(q=>q.seat===seat);if(q&&d.k==='i'){const old=inbox[q.id]||{};inbox[q.id]={...d.i,jump:d.i.jump||old.jump,reload:d.i.reload||old.reload,swap:d.i.swap||old.swap,nade:d.i.nade||old.nade,emote:d.i.emote||old.emote}}}
  else if(d.k==='s'&&screen==='play'){JA.unpack(world,d);events();world.events=[]}}
 function start(){if(net){if(net.host){const o=net.started;net.start({...o,players:o.players.map(q=>({...q}))})}return}store();ensure();split=false;ME=0;humans=[0];const md=JAMODES[opt.mode];let players=[{name:me,look:{...opt.look},team:md.teams?0:null}];
  const names=NAMES.filter(n=>n!==me).sort(()=>Math.random()-.5),hats=['helmet','cap','bandana','goggles','hood','mohawk'],bodies=['#d9534f','#3f9a62','#7a54b8','#c98a2e','#2e8c8c','#6b6f7c','#a8496f'];
  const bot=(i,team)=>({name:names[i],bot:true,team,look:{body:bodies[i%7],hat:hats[(i+2)%6],skin:(i+1)%4,trim:['#f2b84b','#38e8ff','#ff4fb8','#b5f23d'][i%4],pack:'#59627a'}});
  if(opt.mode==='training'){const M=JAMAPS[opt.map];[1,3,4,5].forEach((s,i)=>players.push({name:`Target ${i+1}`,dummy:true,team:1,spot:M.spawns[s%M.spawns.length],look:{body:'#c9b27a',hat:'cap',skin:0}}))}
  else if(opt.mode!=='survival')for(let i=1;i<opt.n;i++)players.push(bot(i-1,md.teams?i%2:null));
  world=JA.create({mode:opt.mode,map:opt.map,players,difficulty:opt.diff});enter()}
 function finish(){screen='over';const w=world,p=w.p[ME],won=JA.won(w,p),xp=p.k*10+p.a*4+(p.caps||0)*25+(won?40:0)+(w.mode==='survival'?w.wave*10:0);reward(xp);try{matchDone('arena',won)}catch(e){}
  const r=record();if(w.mode!=='survival')r[!w.winner?'d':won?'w':'l']++;r.kills+=p.k;r.bestWave=Math.max(r.bestWave||0,w.wave||0);r.games=[{at:Date.now(),mode:w.mode,map:w.map,k:p.k,d:p.d,a:p.a,won},...r.games].slice(0,20);try{localStorage.setItem('am-arena-record',JSON.stringify(r))}catch(e){}
  result={won,xp};sheet=null;clearInput();resultHtml();sfx(won?'win':'lose');if(won)confetti()}
 function pause(on){if(screen!=='play')return;paused=on&&!net;sheet=on?'pause':null;clearInput();sheetHtml()}
 // ---- input ----
 function clearInput(){for(const k of['move','aim'])sticks[k]={id:null,x:0,y:0};for(const h of duo){h.move={id:null,x:0,y:0};h.aim={id:null,x:0,y:0};h.edge={}}for(const k in held)delete held[k];for(const k in edge)delete edge[k];for(const k in keys)delete keys[k];mouse.down=false;moveKnobs()}
// two players: each end of the phone has its own sticks; the far end reads upside down
 var duo=[0,1].map(()=>({move:{id:null,x:0,y:0},aim:{id:null,x:0,y:0},edge:{}}));
 function duoKnob(n,k){const i=ui.querySelector(`.ja-half.p${n} [data-k="${k}"] i`);if(i)i.style.transform=`translate(${duo[n][k].x*26}px,${duo[n][k].y*26}px)`}
 function duoStick(f,e){const s=duo[f.n][f.k],turn=f.n===1?-1:1,reach=46/ctl.sens;let x=(e.clientX-s.ox)*turn/reach,y=(e.clientY-s.oy)*turn/reach;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}s.x=x;s.y=y;duoKnob(f.n,f.k)}
 function duoDown(e){const box=root.getBoundingClientRect(),n=e.clientY-box.top<H/2?1:0,hit=e.target.closest('.ja-ctl');
  if(hit&&hit.classList.contains('key')){duo[n].edge[hit.dataset.k]=true;buzz(8);return}
  const x=(e.clientX-box.left)/W,k=hit?hit.dataset.k:((n===1?1-x:x)<.5?'move':'aim');if(duo[n][k].id!==null)return;
  let ox=e.clientX,oy=e.clientY;if(hit){const b=hit.getBoundingClientRect();ox=b.left+b.width/2;oy=b.top+b.height/2}duo[n][k]={id:e.pointerId,x:0,y:0,ox,oy};const f={n,k};fingers.set(e.pointerId,f);duoStick(f,e)}
 function moveKnobs(){for(const k of['move','aim']){const i=ui.querySelector(`.ja-ctl[data-k="${k}"] i`);if(i){const r=radius(k)*.55;i.style.transform=`translate(${sticks[k].x*r}px,${sticks[k].y*r}px)`}}}
 const centre=k=>{const n=ui.querySelector(`.ja-ctl[data-k="${k}"]`);if(!n)return null;const b=n.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b.width/2]};
 function stickTo(k,e){const s=sticks[k],reach=radius(k)*.8/ctl.sens;let x=(e.clientX-s.ox)/reach,y=(e.clientY-s.oy)/reach;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}s.x=x;s.y=y;moveKnobs()}
 const fingers=new Map();let dragging=null;
 root.onpointerdown=e=>{if(e.target.closest('button,input,.sheet,.ja-setup'))return;
  const box=root.getBoundingClientRect(),hit=e.target.closest('.ja-ctl');
  if(editing){if(hit){dragging={k:hit.dataset.k,id:e.pointerId,el:hit};try{root.setPointerCapture(e.pointerId)}catch(_){}}return}
  if(screen!=='play'||paused||sheet)return;e.preventDefault();try{root.setPointerCapture(e.pointerId)}catch(_){}
  if(split)return duoDown(e);
  if(e.pointerType==='mouse'&&!hit){mouse.down=true;mouse.used=true;mouse.x=e.clientX-box.left;mouse.y=e.clientY-box.top;return}
  if(hit&&hit.classList.contains('key')){const k=hit.dataset.k;fingers.set(e.pointerId,k);held[k]=true;edge[k]=true;hit.classList.add('down');buzz(8);return}
  // a thumb anywhere on its half takes that stick
  const left=e.clientX-box.left<W/2,k=hit?hit.dataset.k:(left!==ctl.swap?'move':'aim'),c=centre(k);if(sticks[k].id!==null)return;
  const near=c&&Math.hypot(e.clientX-c[0],e.clientY-c[1])<c[2]*1.3;sticks[k]={id:e.pointerId,x:0,y:0,ox:near?c[0]:e.clientX,oy:near?c[1]:e.clientY};
  const node=ui.querySelector(`.ja-ctl[data-k="${k}"]`);if(node&&!near){node.style.left=e.clientX-box.left-c[2]+'px';node.style.top=e.clientY-box.top-c[2]+'px'}fingers.set(e.pointerId,k);stickTo(k,e)};
 root.onpointermove=e=>{const box=root.getBoundingClientRect();
  if(dragging&&dragging.id===e.pointerId){const x=Math.max(.04,Math.min(.96,(e.clientX-box.left)/W)),y=Math.max(.16,Math.min(.95,(e.clientY-box.top)/H));ctl[orient()][dragging.k]=[ctl.swap?1-x:x,y];dragging.el.style.cssText=`${place(dragging.k)};opacity:${ctl.alpha}`;return}
  if(e.pointerType==='mouse'){mouse.x=e.clientX-box.left;mouse.y=e.clientY-box.top;mouse.used=true}
  const k=fingers.get(e.pointerId);if(k==='move'||k==='aim')stickTo(k,e);else if(k&&k.k)duoStick(k,e)};
 root.onpointerup=root.onpointercancel=e=>{if(dragging&&dragging.id===e.pointerId){dragging=null;store();return}if(e.pointerType==='mouse')mouse.down=false;
  const k=fingers.get(e.pointerId);fingers.delete(e.pointerId);if(!k)return;
  if(k.k){duo[k.n][k.k]={id:null,x:0,y:0};return duoKnob(k.n,k.k)}
  if(k==='move'||k==='aim'){sticks[k]={id:null,x:0,y:0};moveKnobs();const n=ui.querySelector(`.ja-ctl[data-k="${k}"]`);if(n)n.style.cssText=`${place(k)};opacity:${ctl.alpha}`}
  else{held[k]=false;ui.querySelector(`.ja-ctl[data-k="${k}"]`)?.classList.remove('down')}};
 const KEY={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'u',ArrowUp:'u',Space:'u',KeyS:'d',ArrowDown:'d',KeyR:'reload',KeyG:'nade',KeyQ:'swap',KeyE:'emote'};
 const onKey=e=>{if(screen!=='play')return;if(e.type==='keydown'&&e.code==='Escape'){editing||pause(!paused);return}const k=KEY[e.code];if(!k||paused)return;e.preventDefault();if(e.type==='keydown'){if(!keys[k])edge[k]=true;keys[k]=true}else keys[k]=false};
 addEventListener('keydown',onKey);addEventListener('keyup',onKey);
 const onHide=()=>{if(document.hidden)pause(true)};document.addEventListener('visibilitychange',onHide);
 function duoInput(n){const h=duo[n],p=world.p[humans[n]],m=h.move,a=h.aim,i={mx:Math.abs(m.x)>.6?Math.sign(m.x):m.x,jet:m.y<-.5,jump:m.y<-.5&&!m.up,drop:m.y>.7};m.up=m.y<-.5;
  if(a.id!==null&&Math.hypot(a.x,a.y)>.18){i.aim=assist(p,Math.atan2(a.y,a.x));i.fire=Math.hypot(a.x,a.y)>.72}i.nade=h.edge.nade;i.swap=h.edge.swap;h.edge={};return i}
 function assist(p,ang){if(!ctl.assist)return ang;let best=.17,to=null;for(const q of world.p){if(q.dead||q.gone||!JA.enemy(world,p,q)||!JA.sees(world,p,q))continue;const want=Math.atan2(q.y-30-(p.y-33),q.x-p.x);const d=Math.abs(Math.atan2(Math.sin(want-ang),Math.cos(want-ang)));if(d<best){best=d;to=want}}return to===null?ang:to}
 function readInput(){const p=world.p[ME],m=sticks.move,a=sticks.aim,i={mx:m.x};
  if(Math.abs(m.x)>.6)i.mx=Math.sign(m.x);if(keys.l)i.mx=-1;if(keys.r)i.mx=1;
  i.jet=m.y<-.5||held.jump||keys.u;i.jump=edge.jump||keys.u&&edge.u||m.y<-.5&&!m.up;m.up=m.y<-.5;i.drop=m.y>.7||keys.d;
  const push=Math.hypot(a.x,a.y);
  if(a.id!==null&&push>.18){i.aim=assist(p,Math.atan2(a.y,a.x));i.fire=push>.72}
  else if(mouse.used&&a.id===null){i.aim=Math.atan2(mouse.y/S+cam.y-H/S/2-(p.y-33),mouse.x/S+cam.x-W/S/2-p.x);i.fire=mouse.down}
  i.reload=edge.reload;i.nade=edge.nade;i.swap=edge.swap;i.emote=edge.emote;for(const k in edge)delete edge[k];return i}
 ui.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const[a,k,v]=b.dataset.j.split(':');sfx('tap');
  if(a==='o'){opt[k]=k==='n'?+v:v;store();ensure();return lobbyHtml()}
  if(a==='look'){lookTouched=true;opt.look[k]=k==='skin'?+v:v;store();return lobbyHtml()}
  if(a==='tab'){tab=k;return lobbyHtml()}
  if(a==='start')return start();if(a==='lobby')return lobby();if(a==='duo')return startDuo();if(a==='online')return openLobby();
  if(a==='sound'){muted=!muted;return screen==='lobby'?lobbyHtml():sheetHtml()}
  if(a==='exit'){view='games';return render()}
  if(a==='home'){view='home';return render()}
  if(a==='pause')return pause(true);if(a==='resume')return pause(false);
  if(a==='controls'){sheet='controls';sheetHtml();if(split)ui.querySelector('[data-j="layout"]')?.remove();return}
  if(a==='done'){sheet=screen==='play'?'pause':null;store();if(screen==='play')matchHtml();return sheetHtml()}
  if(a==='swap'||a==='assist'){ctl[a]=!ctl[a];store();if(screen==='play')matchHtml();return sheetHtml()}
  if(a==='defaults'){ctl=JSON.parse(JSON.stringify(JACTL));store();if(screen==='play')matchHtml();return sheetHtml()}
  if(a==='layout'){editing=true;sheet=null;return editHtml()}
  if(a==='editdone'){editing=false;store();if(screen==='play'){matchHtml();sheet='pause';return sheetHtml()}return lobbyHtml()}};
 ui.oninput=e=>{const k=e.target.dataset.r;if(!k)return;ctl[k]=+e.target.value;store();if(screen==='play'){const t=ui.querySelector('.ja-touch');if(t)t.innerHTML=controlsHtml()}};
 // ---- effects ----
 const spark=(x,y,n,colour,v,life,size=3,grav=900)=>{for(let i=0;i<n&&parts.length<420;i++){const a=Math.random()*7,s=v*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:life*(.5+Math.random()*.7),max:life,c:colour,s:size*(.6+Math.random()*.8),g:grav})}};
 const near=(x,y)=>Math.max(0,1-Math.hypot(x-cam.x,y-cam.y)/1100);
 function events(){const w=world,mids=mineIds();for(const e of w.events){const mine=mids.includes(e.id),byMe=mids.includes(e.by);
  if(e.t==='shot'){jaSound(e.gun,mine?1:near(e.x,e.y)*.6);parts.push({x:e.x+Math.cos(e.a)*10,y:e.y+Math.sin(e.a)*10,vx:0,vy:0,life:.06,max:.06,c:'#fff2b0',s:e.gun==='shotgun'||e.gun==='rocket'?16:10,g:0,flash:true});if(e.gun!=='rocket'&&parts.length<400)parts.push({x:e.x,y:e.y,vx:-Math.cos(e.a)*60+(Math.random()-.5)*80,vy:-220,life:.5,max:.5,c:'#d9a441',s:2.5,g:1200});if(mine){shake=Math.max(shake,e.gun==='sniper'||e.gun==='shotgun'?6:e.gun==='rocket'?7:1.6);if(e.gun!=='rifle')buzz(18)}}
  else if(e.t==='hit'){spark(e.x,e.y,6,mine?'#ff5a5a':'#ffd36a',230,.35,3);if(byMe&&!mine){texts.push({x:e.x+(Math.random()-.5)*20,y:e.y-26,text:String(e.dmg),c:'#ffe27a',life:.7});jaSound('hit')}if(mine){if(!split)flash=.5;shake=Math.max(shake,5);jaSound('hurt');buzz(35)}}
  else if(e.t==='spark')spark(e.x,e.y,4,'#ffe7b0',170,.22,2);
  else if(e.t==='boom'){jaSound('boom',.25+near(e.x,e.y)*.75);spark(e.x,e.y,26,'#ffb03a',460,.45,7,300);spark(e.x,e.y,18,'#fff0a8',300,.28,6,0);spark(e.x,e.y,16,'#3d3a44',150,.95,13,-120);spark(e.x,e.y,14,'#8a6a4a',520,.8,3);parts.push({x:e.x,y:e.y,vx:0,vy:0,life:.3,max:.3,c:'#fff',s:e.r,g:0,ring:true});scorch.push({x:e.x,y:e.y,r:e.r*.35});if(scorch.length>24)scorch.shift();shake=Math.max(shake,14*near(e.x,e.y))}
  else if(e.t==='kill'){const v=w.p[e.id];corpses.push({p:{...v,hurt:0,jetting:false,run:0,ground:true},gun:v.guns[v.cur].k,dir:e.dir||1,t:0});spark(e.x,e.y-30,14,v.look.body||'#fff',280,.6,4);
   if(split){banner={text:`${e.by===null?'':w.p[e.by].name+' took down '}${v.name}`,t:1.2,small:true};if(mine)buzz(80);continue}
   if(e.by===ME&&e.id!==ME){jaSound('kill');buzz(40);killsInRow=rowT>0?killsInRow+1:1;rowT=4;banner={text:killsInRow>1?['','','Double takedown','Triple takedown','Rampage'][Math.min(4,killsInRow)]:`You took down ${v.name}`,t:1.4,small:true}}
   if(e.id===ME){banner={text:e.by===null?'You fell':`${w.p[e.by].name} got you`,sub:w.mode==='survival'?'':'Back in 3 seconds',t:2.2,small:true};buzz(120)}}
  else if(e.t==='reload'&&mine)jaSound('reload');else if(e.t==='swap'&&mine)jaSound('swap');else if(e.t==='jump')jaSound('jump',mine?1:near(e.x,e.y)*.4);else if(e.t==='bounce')jaSound('bounce',near(e.x,e.y));else if(e.t==='throw')jaSound('swap',mine?1:near(e.x,e.y));
  else if(e.t==='pickup'&&mine){jaSound('pickup');texts.push({x:e.x,y:e.y-50,text:JAW[e.kind]?JAW[e.kind].name:{health:'+45 health',armor:'+50 armor',ammo:'Ammo and bomb'}[e.kind],c:'#fff',life:1})}
  else if(e.t==='flag'){const ours=e.team===w.p[ME].team,who=e.by===ME&&!split?'You':e.by===null?'':w.p[e.by].name;jaSound('flag');banner={text:e.what==='captured'?(e.team===0?'Red team scores':'Blue team scores'):`${split?(e.team?'Red':'Blue'):ours?'Your':'Enemy'} flag ${e.what}`,sub:who,t:1.8,small:true}}
  else if(e.t==='wave'){banner={text:`Wave ${e.n}`,sub:'Raiders incoming',t:2};jaSound('flag')}
  else if(e.t==='spawn'&&mine){const c=split&&e.id===humans[1]?view2:cam;c.x=w.p[e.id].x;c.y=w.p[e.id].y-60}}}
 // ---- drawing ----
 function resize(){const r=root.getBoundingClientRect(),d=Math.min(cap,devicePixelRatio||1);if(r.width===W&&r.height===H&&d===dpr)return;const turned=(r.width>=r.height)!==(W>=H);W=r.width;H=r.height;dpr=d;cv.width=W*d;cv.height=H*d;if(turned&&screen==='play'){matchHtml();sheetHtml();clearInput()}}
 function drawLobby(){const M=JAMAPS[opt.map],land=W>=H,s=H/(land?620:900);g.setTransform(dpr,0,0,dpr,0,0);
  const cx=M.w/2+Math.sin(time*.12)*600,vw=W/s,vh=H/s,x=Math.max(0,Math.min(M.w-vw,cx-vw/2)),y=Math.max(0,M.h-vh-40);
  jaSky(g,M.theme,W,H,layers,x,y+vh/2,time,M.w,M.h);g.save();g.scale(s,s);g.translate(-x,-y);g.drawImage(terrain,0,0);g.restore();
  g.fillStyle='#05060c55';g.fillRect(0,0,W,H);
  // your fighter on a lit plinth
  const px=land?W*.26:W/2,py=land?H*.78:H*.34,k=land?H/150:Math.min(H/300,W/150);const glow=g.createRadialGradient(px,py,5,px,py,k*60);glow.addColorStop(0,'#ffe0a088');glow.addColorStop(1,'#ffe0a000');g.fillStyle=glow;g.beginPath();g.ellipse(px,py,k*60,k*20,0,0,7);g.fill();g.fillStyle='#0d0f18';g.beginPath();g.ellipse(px,py+k*3,k*34,k*8,0,0,7);g.fill();g.strokeStyle=opt.look.trim;g.lineWidth=2;g.stroke();
  g.save();g.translate(px,py);g.scale(k,k);const cycle=time%11;jaFighter(g,{x:0,y:0,face:1,aim:Math.sin(time*.8)*.25-.05,ground:true,vx:0,look:opt.look,id:0,emote:cycle>8&&cycle<10?1:0,hurt:0,recoil:cycle>5&&cycle<5.12?.1:0,reload:cycle>6&&cycle<7.3?1:0},time,{gun:'rifle',team:JAMODES[opt.mode].teams?0:undefined});g.restore()}
 function drawSplit(dt){const half=H/2,mainCam={x:cam.x,y:cam.y},keep=shake;
  // far half, turned to face the second player
  Object.assign(cam,view2);drawWorld(dt,humans[1],{h:half,matrix:[-dpr,0,0,-dpr,W*dpr,half*dpr]});view2={x:cam.x,y:cam.y};Object.assign(cam,mainCam);shake=keep;
  drawWorld(0,humans[0],{h:half,matrix:[dpr,0,0,dpr,0,half*dpr]});if(banner){banner.t-=dt;if(banner.t<=0)banner=null}
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#05060c';g.fillRect(0,half-2,W,4)}
 function drawWorld(dt,who,part){const w=world,M=w.M,p=w.p[who??ME],full=H,Hv=part?part.h:H,land=W>=Hv;
  const base=()=>part?g.setTransform(...part.matrix):g.setTransform(dpr,0,0,dpr,0,0);
  g.save();if(part){base();g.beginPath();g.rect(0,0,W,Hv);g.clip()}
  {const H=Hv;S=Math.max(land?W/860:W/540,H/1000,.3);const vw=W/S,vh=H/S;
  const lookx=screen==='play'&&!p.dead?Math.cos(p.aim)*(p.guns[p.cur].k==='sniper'?260:110):0,looky=screen==='play'&&!p.dead?Math.sin(p.aim)*70:0;
  const tx=p.x+lookx,ty=p.y-(land?60:20)+looky,k=Math.min(1,dt*5);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;
  const half=vw/2,halfh=vh/2;cam.x=vw>=M.w?M.w/2:Math.max(half,Math.min(M.w-half,cam.x));
  // portrait leaves room under the ground for the thumbs
  const floor=M.h+(land?0:vh*(part?.12:.2));cam.y=Math.max(halfh,Math.min(floor-halfh,cam.y));
  const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;shake=Math.max(0,shake-dt*34);
  const x0=cam.x-half+sx,y0=cam.y-halfh+sy;
  base();jaSky(g,M.theme,W,H,layers,x0,cam.y,time,M.w,M.h);
  g.save();g.scale(S,S);g.translate(-x0,-y0);
  if(M.theme==='industrial')for(let i=0;i<10;i++){const k2=(time*.14+i/10)%1,bx=260+(i%4)*620;g.globalAlpha=(1-k2)*.22;g.fillStyle='#c9c4d4';g.beginPath();g.arc(bx+k2*120,640-k2*430,14+k2*60,0,7);g.fill();g.globalAlpha=1}
  g.drawImage(terrain,0,0);if(floor>M.h){g.fillStyle=JATHEMES[M.theme].block[1];g.fillRect(0,M.h-1,M.w,floor-M.h+2)}
  for(const c of scorch){const gr=g.createRadialGradient(c.x,c.y,2,c.x,c.y,c.r);gr.addColorStop(0,'#000a');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(c.x-c.r,c.y-c.r,c.r*2,c.r*2)}
  for(const it of w.pickups){if(!it.wait)jaItem(g,it.kind,it.x,it.y,time);else{g.strokeStyle='#ffffff30';g.lineWidth=2;g.beginPath();g.arc(it.x,it.y-14,9,-1.57,-1.57+6.28*(1-it.wait/12));g.stroke()}}
  if(w.mode==='ctf')w.M.bases.forEach(([bx,by],i)=>{g.fillStyle=i?'#ff4d5e44':'#2f86ff44';g.fillRect(bx-46,by-8,92,8)});
  for(const f of w.flags){const fx=f.by!==null?f.x-w.p[f.by].face*14:f.x,fy=f.y-(f.by!==null?18:0),col=f.team?'#ff4d5e':'#2f86ff';g.strokeStyle='#e8e8f0';g.lineWidth=3;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-62);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(fx,fy-62);for(let i=1;i<=4;i++)g.lineTo(fx+i*8,fy-62+Math.sin(time*6+i)*3+i);for(let i=4;i>=0;i--)g.lineTo(fx+i*8,fy-44+Math.sin(time*6+i)*3-i);g.fill()}
  for(const c of corpses){c.t+=dt;jaFighter(g,c.p,time,{gun:c.gun,fall:c.t,dir:c.dir,team:c.p.team??undefined})}corpses=corpses.filter(c=>c.t<2.4);
  for(const q of w.p){if(q.dead||q.gone)continue;const win=w.over&&JA.won(w,q);if(q.protect>0&&q.protect<2)g.globalAlpha=.6+.3*Math.sin(time*20);
   if(q.ground){g.fillStyle='#00000055';g.beginPath();g.ellipse(q.x,q.y,16,4,0,0,7);g.fill()}
   jaFighter(g,q,time,{gun:q.guns[q.cur].k,victory:win,team:w.md.teams&&!q.dummy?q.team:undefined});g.globalAlpha=1;
   if(q.protect>0){g.strokeStyle='#bfe6ff88';g.lineWidth=2;g.beginPath();g.ellipse(q.x,q.y-30,23,36,0,0,7);g.stroke()}
   const foe=JA.enemy(w,p,q);if(q.id!==p.id){g.fillStyle='#0009';g.fillRect(q.x-20,q.y-80,40,5);g.fillStyle=foe?'#ff5a64':'#52d98c';g.fillRect(q.x-20,q.y-80,40*q.hp/q.max,5)}
   g.font='700 11px system-ui,sans-serif';g.textAlign='center';g.fillStyle='#000a';g.fillText(q.id===p.id&&!part?'You':q.name,q.x+1,q.y-85);g.fillStyle=q.id===p.id?'#ffe27a':foe?'#ffc2c6':'#cfe6ff';g.fillText(q.id===p.id&&!part?'You':q.name,q.x,q.y-86)}
  // aim line for the weapon in hand
  if(screen==='play'&&!p.dead&&(part?duo[p.id===humans[1]?1:0].aim.id!==null:sticks.aim.id!==null||mouse.used)){const len=p.guns[p.cur].k==='sniper'?620:150,x1=p.x+Math.cos(p.aim)*len,y1=p.y-33+Math.sin(p.aim)*len,t=JA.wall(w,p.x,p.y-33,x1,y1);g.strokeStyle=p.guns[p.cur].k==='sniper'?'#ff5a6488':'#ffffff55';g.lineWidth=1.5;g.setLineDash([5,7]);g.beginPath();g.moveTo(p.x+Math.cos(p.aim)*34,p.y-33+Math.sin(p.aim)*34);g.lineTo(p.x+(x1-p.x)*t,p.y-33+(y1-p.y+33)*t);g.stroke();g.setLineDash([])}
  for(const b of w.bullets){if(b.gun==='rocket'){g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));g.fillStyle='#d8dde8';g.fillRect(-9,-3.5,17,7);g.fillStyle='#e8384f';g.fillRect(6,-3.5,5,7);g.fillStyle='#ffb03a';g.beginPath();g.moveTo(-9,-4);g.lineTo(-24-Math.random()*8,0);g.lineTo(-9,4);g.fill();g.restore();if(parts.length<400)parts.push({x:b.x,y:b.y,vx:0,vy:-20,life:.45,max:.45,c:'#9b96a4',s:6,g:0})}
   else{const k2=b.gun==='sniper'?.03:.016;g.strokeStyle=b.gun==='sniper'?'#9ff2ff':'#ffe58a';g.lineWidth=b.gun==='shotgun'?2:3;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*k2,b.y-b.vy*k2);g.stroke()}}
  for(const n of w.nades){g.fillStyle='#2f3d28';g.beginPath();g.arc(n.x,n.y,6,0,7);g.fill();g.fillStyle=Math.sin(n.fuse*28)>0?'#ff4d4d':'#7a2020';g.fillRect(n.x-2,n.y-9,4,4)}
  for(const q of w.p)if(q.jetting&&!q.dead&&Math.random()<.5&&parts.length<380)parts.push({x:q.x-q.face*11,y:q.y-4,vx:(Math.random()-.5)*40,vy:130,life:.35,max:.35,c:'#c8c4d0',s:5,g:-200});
  for(const f of parts){f.life-=dt;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const a=Math.max(0,f.life/f.max);g.globalAlpha=a;g.fillStyle=f.c;
   if(f.ring){g.strokeStyle=f.c;g.lineWidth=5*a;g.beginPath();g.arc(f.x,f.y,f.s*(1.15-a),0,7);g.stroke()}else{g.beginPath();g.arc(f.x,f.y,Math.max(.5,f.flash?f.s:f.s*(.4+a*.6)),0,7);g.fill()}g.globalAlpha=1}parts=parts.filter(f=>f.life>0);
  g.font='800 15px system-ui,sans-serif';g.textAlign='center';for(const t of texts){t.life-=dt;t.y-=38*dt;g.globalAlpha=Math.min(1,t.life*2);g.fillStyle='#000';g.fillText(t.text,t.x+1,t.y+1);g.fillStyle=t.c;g.fillText(t.text,t.x,t.y);g.globalAlpha=1}texts=texts.filter(t=>t.life>0);
  g.restore();
  // weather in front of everything
  const fx=JATHEMES[M.theme].fx;if(fx==='rain'){g.strokeStyle='#cfe0ff40';g.lineWidth=1;for(let i=0;i<70;i++){const x=(i*131+time*180)%W,y=(i*97+time*760)%H;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y-14);g.stroke()}}
  else if(fx!=='smoke'&&fx!=='neon'){g.fillStyle=fx==='sand'?'#ffe2a866':fx==='leaves'?'#9fe06a99':'#9fd8ff88';for(let i=0;i<30;i++){const x=(((i*157+time*(fx==='sand'?190:14)-x0*.6)%W)+W)%W,y=(((i*89+time*(fx==='drips'?240:fx==='leaves'?36:8)+Math.sin(time+i)*14-y0*.4)%H)+H)%H;g.fillRect(x,y,fx==='sand'?7:fx==='leaves'?5:2,fx==='leaves'?3:fx==='drips'?6:2)}}
  // arrows to things worth finding off screen
  const point=(tx2,ty2,col)=>{const dx=tx2-cam.x,dy=ty2-cam.y;if(Math.abs(dx)<half-20&&Math.abs(dy)<halfh-20)return;const a=Math.atan2(dy,dx),r=Math.min((W/2-26)/Math.abs(Math.cos(a)||.001),(H/2-26)/Math.abs(Math.sin(a)||.001));g.save();g.translate(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.rotate(a);g.fillStyle=col;g.globalAlpha=.85;g.beginPath();g.moveTo(11,0);g.lineTo(-7,-8);g.lineTo(-7,8);g.fill();g.restore()};
  if(w.mode==='ctf')for(const f of w.flags)point(f.x,f.y-30,f.team?'#ff4d5e':'#2f86ff');
  if(w.mode==='survival'){const left=w.p.filter(q=>q.team===1&&!q.gone);if(left.length<=3)for(const q of left)point(q.x,q.y-30,'#ff4d5e')}
  if(flash>0){flash=Math.max(0,flash-dt*1.8);const r=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);r.addColorStop(0,'#ff000000');r.addColorStop(1,`rgba(230,30,50,${flash})`);g.fillStyle=r;g.fillRect(0,0,W,H)}
  if(banner){if(!part)banner.t-=dt;g.globalAlpha=Math.max(0,Math.min(1,banner.t*2.5));g.textAlign='center';const y=H*(banner.small?.24:.32);g.font=`800 ${banner.small?18:Math.min(34,W/13)}px system-ui,sans-serif`;g.lineWidth=4;g.strokeStyle='#000b';g.strokeText(banner.text,W/2,y);g.fillStyle='#fff';g.fillText(banner.text,W/2,y);if(banner.sub){g.font='600 14px system-ui,sans-serif';g.strokeText(banner.sub,W/2,y+22);g.fillStyle='#ffe27a';g.fillText(banner.sub,W/2,y+22)}g.globalAlpha=1;if(banner.t<=0)banner=null}}
  g.restore()}
 function duoHud(){const w=world,t=Math.ceil(w.time),clock=`${t/60|0}:${String(t%60).padStart(2,'0')}`,a=w.p[humans[0]],b=w.p[humans[1]];
  const score=w.mode==='ffa'?`<b class="t0">${a.k}</b><span>${clock}</span><b class="t1">${b.k}</b>`:`<b class="t0">${w.score[0]}</b><span>${clock}</span><b class="t1">${w.score[1]}</b>`;
  const lines=humans.map(i=>{const p=w.p[i],gun=p.guns[p.cur];return`${esc(p.name)} · ${p.dead?'Back soon':Math.ceil(p.hp)+' health'} · ${JAW[gun.k].name} ${p.reload>0?'reloading':gun.ammo} · ${p.grenades} bombs · fuel ${Math.round(p.fuel)}%`});
  const key=score+lines;if(key===hudCache)return;hudCache=key;const el2=ui.querySelector('.ja-score');if(!el2)return;el2.innerHTML=score;lines.forEach((text,n)=>{const m=ui.querySelector(`.ja-half.p${n} .ja-me`);if(m)m.textContent=text})}
 function hud(){if(screen!=='play'||editing)return;if(split)return duoHud();const w=world,p=w.p[ME],bars=ui.querySelector('.ja-bars');if(!bars)return;const set=(c,v)=>bars.querySelector(c+' i').style.width=Math.max(0,Math.min(100,v))+'%';
  set('.hp',p.hp/p.max*100);set('.ar',p.armor/75*100);set('.fu',p.fuel);
  const map=bars.querySelector('.ja-map'),m=map.getContext('2d'),sx=map.width/w.M.w,sy=map.height/w.M.h;m.clearRect(0,0,240,110);m.fillStyle='#0a0c14aa';m.fillRect(0,0,240,110);m.fillStyle='#8d96b0';for(const[x,y,bw,bh]of w.M.solids)m.fillRect(x*sx,y*sy,Math.max(1,bw*sx),Math.max(1,bh*sy));for(const[x,y,lw]of w.M.ledges)m.fillRect(x*sx,y*sy,lw*sx,1.5);
  // enemies show on the map only when they are firing or close
  for(const q of w.p){if(q.dead||q.gone)continue;const foe=JA.enemy(w,p,q);if(foe&&!(q.recoil>0||Math.hypot(q.x-p.x,q.y-p.y)<500))continue;m.fillStyle=q.id===ME?'#ffe27a':foe?'#ff5a64':'#4fa8ff';m.beginPath();m.arc(q.x*sx,(q.y-26)*sy,q.id===ME?4:3,0,7);m.fill()}
  for(const f of w.flags){m.fillStyle=f.team?'#ff4d5e':'#2f86ff';m.fillRect(f.x*sx-2,f.y*sy-10,6,6)}
  const gun=p.guns[p.cur],t=Math.ceil(w.time),clock=w.md.time?`${t/60|0}:${String(t%60).padStart(2,'0')}`:'';
  const score=w.mode==='ffa'?`<b class="t0">${p.k}</b><span>${clock}</span><b class="t1">${Math.max(...w.p.filter(q=>q.id!==ME).map(q=>q.k))}</b>`:w.mode==='survival'?`<span>Wave ${w.wave||1}</span><span>${w.p.filter(q=>q.team===1&&!q.gone).length} raiders</span>`:w.mode==='training'?'<span>Training</span>':`<b class="t0">${w.score[0]}</b><span>${clock}</span><b class="t1">${w.score[1]}</b>`;
  const weapon=`<strong>${JAW[gun.k].name}</strong><span class="ja-ammo">${p.reload>0?'Reloading':`${gun.ammo} / ${gun.reserve===Infinity?'∞':gun.reserve}`}</span><small>Bombs ${p.grenades}</small>`;
  const feed=w.feed.filter(f=>w.t-f.at<5).slice(-3).map(f=>`<li><b>${f.by===null?'':esc(f.by===ME?'You':w.p[f.by].name)}</b> <em>${f.gun==='grenade'?'Bomb':JAW[f.gun]?JAW[f.gun].name:'Fall'}</em> <b>${esc(f.to===ME?'You':w.p[f.to].name)}</b></li>`).join('');
  const key=score+weapon+feed+Math.ceil(p.hp);if(key===hudCache)return;hudCache=key;
  ui.querySelector('.ja-score').innerHTML=score;ui.querySelector('.ja-weapon').innerHTML=weapon;ui.querySelector('.ja-feed').innerHTML=feed;bars.querySelector('.hp b').textContent=Math.max(0,Math.ceil(p.hp))}
 function advance(dt){if(screen!=='play'||(!net&&(paused||editing||sheet)))return;
  const idle=net&&(sheet||editing);
  if(net&&!net.host){JA.drift(world,Math.min(.1,dt));snapAt+=dt;if(snapAt>(net.via==='wifi'?.033:.08)){snapAt=0;net.send({k:'i',i:idle?{}:readInput()})}rowT=Math.max(0,rowT-dt)}
  else{acc+=Math.min(.1,dt)*speed;let n=0;while(acc>=JA.STEP&&n<5*speed&&!world.over){const before=world.p[ME].jetting,inputs={};
     if(split){inputs[humans[0]]=duoInput(0);inputs[humans[1]]=duoInput(1)}else inputs[ME]=idle?{}:readInput();
     if(net)for(const[id,i]of Object.entries(inbox)){inputs[id]={...i};i.jump=i.reload=i.swap=i.nade=i.emote=false}
     JA.step(world,inputs);events();if(net)evOut.push(...world.events);acc-=JA.STEP;n++;rowT=Math.max(0,rowT-JA.STEP);if(world.p[ME].jetting){jetT-=JA.STEP;if(jetT<=0||!before){jaSound('jet');jetT=.11}}}
   if(acc>.2)acc=0;
   if(net){snapAt+=dt;if(snapAt>(net.via==='wifi'?.05:.1)||world.over&&!net.sentEnd){snapAt=0;net.send(JA.pack(world,evOut.splice(0).slice(-40)));net.sentEnd=world.over}}}
  // a short moment to see the winners celebrate
  if(world.over){overT+=dt*speed;if(overT>2)finish();else if(!banner)banner={text:!world.winner?'Time. Draw':split?'Match over':JA.won(world,world.p[ME])?'Victory':'Defeat',t:2.2}}}
 // phones that cannot keep up draw at a lower resolution
 let cap=2,slowSum=0,slowN=0;
 function pace(gap){if(cap<=1||gap>2500)return;slowSum+=gap;slowN++;if(slowN<20&&slowSum<2000)return;if(slowSum/slowN>34)cap=cap>1.5?1.5:1;slowSum=slowN=0}
 function frame(now){if(dead)return;raf=requestAnimationFrame(frame);if(screen==='play')pace(now-last);const dt=Math.min(.1,(now-last)/1000);last=now;resize();if(!W||!H)return;if(!paused)time+=dt;
  if(screen==='lobby'||screen==='room')return drawLobby();advance(dt);if(split)drawSplit(paused?0:dt);else drawWorld(paused?0:dt);hud()}
 resize();lobby();raf=requestAnimationFrame(frame);
 el._ja={room:()=>net,me:()=>ME,world:()=>world,screen:()=>screen,speed:n=>speed=n,paused:()=>paused,controls:()=>ctl};
 return()=>{dead=true;closeLobby&&closeLobby();net&&net.leave();cancelAnimationFrame(raf);removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);document.removeEventListener('visibilitychange',onHide);root.onpointerdown=root.onpointermove=root.onpointerup=root.onpointercancel=null;ui.onclick=ui.oninput=null;document.body.classList.remove('immersive')}}

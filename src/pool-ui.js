// ---- 3D Pool: the table, the cue, camera, turns and screens ----
const PXTHEMES={lounge:{name:'Luxury lounge',felt:'#0f6b4a',wood:'#4a2413',trim:'#d4a84e',bg:'#100b08',floor:'#1d120c',lamp:'#ffdca8'},
 neon:{name:'Neon club',felt:'#2a1760',wood:'#12121f',trim:'#34e8ff',bg:'#05040e',floor:'#0b0920',lamp:'#c9b0ff'},
 classic:{name:'Classic wood',felt:'#17703a',wood:'#7a4a22',trim:'#e9d9ae',bg:'#15110c',floor:'#33241a',lamp:'#fff0d4'},
 minimal:{name:'Minimal modern',felt:'#5d7486',wood:'#e6e1d8',trim:'#20242b',bg:'#23272e',floor:'#3a4049',lamp:'#ffffff'},
 arena:{name:'Tournament arena',felt:'#1461a8',wood:'#15171c',trim:'#e0303f',bg:'#07090f',floor:'#0e1220',lamp:'#eaf3ff'}};
const PXCOLORS=['#f4f0e4','#f2c022','#1d57c4','#d12f2f','#5b2c90','#ee7a1d','#187a45','#8c1f2b','#15151a'];
function plSound(kind,v=1){if(muted)return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const a=audio,t=a.currentTime,o=a.createOscillator(),g=a.createGain();
 const[f0,f1,len,gain,type]=kind==='hit'?[2400,1100,.045,.16,'triangle']:kind==='rail'?[190,90,.09,.14,'sine']:kind==='cue'?[900,200,.06,.2,'square']:[160,55,.28,.25,'sine'];
 o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(Math.max(.004,gain*Math.min(1,v)),t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len+.02)}catch(e){}}
function pool3dGame(el,host){
 const inWorld=!!(host&&host.kind==='alpha-city-table-host'&&host.scene&&host.camera&&host.renderer&&host.table&&host.table.surface);
 if(!inWorld)document.body.classList.add('immersive');
 el.innerHTML='<div class="ch3 pl"><div class="ch3-view"></div><div class="ch3-ui"></div></div>';
 const root=el.firstChild,holder=root.firstChild,ui=root.lastChild,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let renderer=inWorld?host.renderer:null;if(!inWorld){try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){ui.innerHTML='<div class="sheet"><p>This phone cannot draw the 3D table, so here is the flat one.</p></div>';return poolGame(el)}renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;holder.appendChild(renderer.domElement)}else{root.style.position='absolute';root.style.inset='0';root.style.background='transparent';root.style.pointerEvents='none';holder.style.display='none';ui.style.pointerEvents='none'}
 const dom=renderer.domElement;if(!inWorld)dom.setAttribute('aria-label','Pool table');
 const scene=inWorld?host.scene:new THREE.Scene(),camera=inWorld?host.camera:new THREE.PerspectiveCamera(38,1,.05,40),R=PX.R;
 let me='You';try{me=localStorage.getItem('am-name')||'You'}catch(e){}
 let opt={foe:'ai',game:'eight',diff:'normal',theme:'lounge',guide:true,timer:0};try{Object.assign(opt,JSON.parse(localStorage.getItem('am-pool')))}catch(e){}
 const store=()=>{try{localStorage.setItem('am-pool',JSON.stringify(opt))}catch(e){}};
 const record=()=>{let r={w:0,l:0,rating:1000,potted:0,games:[]};try{r={...r,...JSON.parse(localStorage.getItem('am-pool-record'))}}catch(e){}return r};
 let screen='setup',s=null,names=['',''],kinds=['me','ai'],level='normal',angle=0,power=0,spin=0,view3d='top',zoom=1,orbit=0,phase='aim',strikeT=0,events=[],targets=[],clock=0,acc=0,speed=1,dead=false,raf,last=performance.now(),timers=[],sheet=null,sinking=[],tour=null,room=null,closeLobby=null,pendingState=null,queue=[],result=null,aimSent=0,notice='';
 const later=(f,ms)=>timers.push(setTimeout(()=>!dead&&f(),ms/speed));
 // ---- scene ----
 const world=new THREE.Group();scene.add(world);if(inWorld){const c=host.table.surface.center,sz=host.table.surface.size;world.position.set(c[0],c[1],c[2]);world.scale.setScalar(Math.min(sz[0]/2.04,sz[1]/1.04))}let balls=[],cue,lineA,lineB,ghost,handRing;
 const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const box=(w,h,d,m,x,y,z,cast=false)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=cast;b.receiveShadow=true;world.add(b);return b};
 const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
 function ballTexture(n){return canvas(256,128,g=>{const col=n===0?PXCOLORS[0]:PXCOLORS[n>8?n-8:n];g.fillStyle=n>8?'#f4f0e4':col;g.fillRect(0,0,256,128);if(n>8){g.fillStyle=col;g.fillRect(0,30,256,68)}
   if(!n){g.fillStyle='#c0392b';g.beginPath();g.arc(64,64,6,0,7);g.arc(192,64,6,0,7);g.fill();return}for(const x of[64,192]){g.fillStyle='#f7f4ea';g.beginPath();g.arc(x,64,21,0,7);g.fill();g.fillStyle='#14141a';g.font='bold 27px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,66)}})}
 const ballGeo=new THREE.SphereGeometry(R,32,24),textures=[];
 function build(){while(world.children.length){const o=world.children.pop();o.traverse&&o.traverse(k=>{if(k.geometry&&k.geometry!==ballGeo)k.geometry.dispose();if(k.material){if(k.material.map&&!textures.includes(k.material.map))k.material.map.dispose();k.material.dispose()}});o.parent=null}
  const T=PXTHEMES[opt.theme];if(inWorld){balls=Array.from({length:16},(_,n)=>{textures[n]=textures[n]||ballTexture(n);const m=new THREE.Mesh(ballGeo,new THREE.MeshStandardMaterial({map:textures[n],roughness:.16,metalness:.05}));m.castShadow=true;m.visible=false;world.add(m);return m});cue=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.0065,.012,.9,12),mat('#d9b27a',.4));shaft.rotation.z=Math.PI/2;shaft.position.x=-.45;const grip=new THREE.Mesh(new THREE.CylinderGeometry(.012,.0145,.45,12),mat('#231418',.5));grip.rotation.z=Math.PI/2;grip.position.x=-1.12;const tip=new THREE.Mesh(new THREE.CylinderGeometry(.0066,.0066,.016,10),mat('#2e6fb0',.8));tip.rotation.z=Math.PI/2;tip.position.x=.006;cue.add(shaft,grip,tip);cue.visible=false;world.add(cue);const line=(color,opacity)=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color,transparent:true,opacity}));l.frustumCulled=false;world.add(l);return l};lineA=line('#ffffff',.85);lineB=line('#ffd35c',.95);const ring=(r,color)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r*.82,r,32),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.visible=false;world.add(m);return m};ghost=ring(R,'#ffffff');handRing=ring(R*2.1,'#ffe27a');syncBalls(true);return}
  scene.background=new THREE.Color(T.bg);scene.fog=new THREE.Fog(T.bg,6,13);
  world.add(new THREE.HemisphereLight(0xdfe6ff,0x2a1c12,.55));const sun=new THREE.DirectionalLight(new THREE.Color(T.lamp),.75);sun.position.set(-.5,3,.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1.5,right:1.5,top:1,bottom:-1,near:.5,far:6});sun.shadow.bias=-.0004;world.add(sun);
  for(const x of[-.55,.55]){const l=new THREE.PointLight(new THREE.Color(T.lamp),.35,3);l.position.set(x,.85,0);world.add(l)}
  const felt=canvas(512,256,g=>{g.fillStyle=T.felt;g.fillRect(0,0,512,256);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'#ffffff0b':'#0000000f';g.fillRect(Math.random()*512,Math.random()*256,2,2)}const v=g.createRadialGradient(256,128,40,256,128,300);v.addColorStop(0,'#ffffff16');v.addColorStop(1,'#00000044');g.fillStyle=v;g.fillRect(0,0,512,256);g.strokeStyle='#ffffff40';g.lineWidth=2;g.beginPath();g.moveTo(128,8);g.lineTo(128,248);g.stroke();g.fillStyle='#ffffff66';g.beginPath();g.arc(256+.45*256,128,3,0,7);g.fill()});
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(2.04,1.04),new THREE.MeshStandardMaterial({map:felt,roughness:.95}));bed.rotation.x=-Math.PI/2;bed.receiveShadow=true;world.add(bed);
  const cloth=mat(new THREE.Color(T.felt).multiplyScalar(.82),.9),wood=mat(T.wood,.42,.08),trim=mat(T.trim,.3,.7),dark=mat('#030304',1);
  // cushions stop short of the six pockets
  for(const z of[-1,1]){for(const x of[-.496,.496])box(.87,.045,.038,cloth,x,.022,z*.521,true);box(2.24,.075,.1,wood,0,.02,z*.59,true)}
  for(const x of[-1,1]){box(.038,.045,.86,cloth,x*1.021,.022,0,true);box(.1,.075,1.08,wood,x*1.09,.02,0,true)}
  for(const[px,pz,pr]of PX.POCKETS){const hole=new THREE.Mesh(new THREE.CircleGeometry(pr*.92,24),dark);hole.rotation.x=-Math.PI/2;hole.position.set(px,.002,pz*1.005);world.add(hole);const ring=new THREE.Mesh(new THREE.TorusGeometry(pr*.94,.011,8,24),trim);ring.rotation.x=Math.PI/2;ring.position.set(px,.052,pz*1.012);world.add(ring)}
  for(const z of[-.607,.607])for(const x of[-.75,-.5,-.25,.25,.5,.75])box(.016,.004,.016,trim,x,.06,z).rotation.y=Math.PI/4;
  box(2.2,.16,1.16,wood,0,-.095,0);for(const x of[-.92,.92])for(const z of[-.45,.45])box(.13,.55,.13,wood,x,-.45,z);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(7,48),mat(T.floor,1));floor.rotation.x=-Math.PI/2;floor.position.y=-.73;floor.receiveShadow=true;world.add(floor);
  // room around the table: lamp shades and a ring of soft lights on the walls
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,lamp=box(.1,.34,.03,new THREE.MeshBasicMaterial({color:i%2?T.trim:T.lamp}),Math.cos(a)*5,.35,Math.sin(a)*5);lamp.rotation.y=-a+Math.PI/2}
  balls=Array.from({length:16},(_,n)=>{textures[n]=textures[n]||ballTexture(n);const m=new THREE.Mesh(ballGeo,new THREE.MeshStandardMaterial({map:textures[n],roughness:.16,metalness:.05}));m.castShadow=true;m.visible=false;world.add(m);return m});
  cue=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.0065,.012,.9,12),mat('#d9b27a',.4));shaft.rotation.z=Math.PI/2;shaft.position.x=-.45;const grip=new THREE.Mesh(new THREE.CylinderGeometry(.012,.0145,.45,12),mat('#231418',.5));grip.rotation.z=Math.PI/2;grip.position.x=-1.12;const tip=new THREE.Mesh(new THREE.CylinderGeometry(.0066,.0066,.016,10),mat('#2e6fb0',.8));tip.rotation.z=Math.PI/2;tip.position.x=.006;cue.add(shaft,grip,tip);cue.visible=false;world.add(cue);
  const line=(color,opacity)=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color,transparent:true,opacity}));l.frustumCulled=false;world.add(l);return l};lineA=line('#ffffff',.85);lineB=line('#ffd35c',.95);
  const ring=(r,color)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r*.82,r,32),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.visible=false;world.add(m);return m};ghost=ring(R,'#ffffff');handRing=ring(R*2.1,'#ffe27a');
  syncBalls(true)}
 function syncBalls(reset){const list=s?s.balls:PX.rack('eight',()=>.5);for(const m of balls)if(m)m.visible=false;
  for(const b of list){const m=balls[b.n];if(!m||b.in)continue;m.visible=true;m.scale.setScalar(1);if(reset){m.position.set(b.x,R,b.z);m.rotation.set(-1.2,(b.n*2.1)%6.28,0)}else{const dx=b.x-m.position.x,dz=b.z-m.position.z,d=Math.hypot(dx,dz);if(d>1e-6&&d<.2)m.rotateOnWorldAxis(new THREE.Vector3(dz/d,0,-dx/d),d/R);m.position.set(b.x,R,b.z)}}}
 // ---- camera ----
 const camNow=new THREE.Vector3(0,3,.01),lookNow=new THREE.Vector3(),upNow=new THREE.Vector3(0,0,-1);
 function frameCamera(dt){if(inWorld)return;const w=dom.clientWidth||1,h=dom.clientHeight||1,asp=w/h,tan=Math.tan(camera.fov*Math.PI/360),want=new THREE.Vector3(),look=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),portrait=asp<1;
  if(screen==='setup'){const a=performance.now()/9000;want.set(Math.cos(a)*2.4,1.35,Math.sin(a)*2.4);look.set(0,portrait?-.45:0,0)}
  else if(view3d==='cue'&&s&&!s.balls[0].in){const c=s.balls[0],d=(portrait?.95:.7)*zoom;want.set(c.x-Math.cos(angle)*d,.34*zoom+.06,c.z-Math.sin(angle)*d);look.set(c.x+Math.cos(angle)*.3,0,c.z+Math.sin(angle)*.3)}
  else if(view3d==='angle'){const base=portrait?Math.PI:Math.PI/2,a=base+orbit,d=(portrait?Math.max(1.5/tan,.9/(tan*asp)):Math.max(.75/tan,1.35/(tan*asp)))*zoom;want.set(Math.cos(a)*d*.7,d*.72,Math.sin(a)*d*.7);look.set(0,-.05,0)}
  else{const long=1.2,short=.67,d=(portrait?Math.max(long*1.2/tan,short/(tan*asp)):Math.max(short*1.45/tan,long*1.02/(tan*asp)))*zoom;want.set(0,d,0);if(!portrait)look.z=-.035,want.z=-.035;if(portrait)up.set(1,0,0);else up.set(0,0,-1)}
  const k=Math.min(1,dt*7);camNow.lerp(want,k);lookNow.lerp(look,k);upNow.lerp(up,k).normalize();camera.position.copy(camNow);camera.up.copy(upNow);camera.lookAt(lookNow);
  if(camera.aspect!==asp||dom.width!==Math.round(w*renderer.getPixelRatio())){camera.aspect=asp;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}}
 // ---- screens ----
 const btn=(a,text,on,extra='')=>`<button data-p="${a}" class="${on?'on':''}" ${extra}>${text}</button>`;
 const group=(title,key,list)=>`<fieldset><legend>${title}</legend>${list.map(([v,l])=>btn(`o:${key}:${v}`,l,String(opt[key])===String(v),`aria-pressed="${String(opt[key])===String(v)}"`)).join('')}</fieldset>`;
 function setupHtml(){const r=record(),scroll=ui.querySelector('.ch3-setup')?.scrollTop||0;ui.innerHTML=`<div class="ch3-top">${btn('exit','Back')}<h1>Pool</h1>${btn('sound',muted?'Sound off':'Sound on')}</div><div class="ch3-setup">
  ${group('Play','foe',[['ai','Vs computer'],['two','2 players, 1 phone'],['net','Wi-Fi or online'],['tour','Tournament'],['solo','Practice']])}${opt.foe==='solo'?'':group('Game','game',[['eight','8-ball'],['nine','9-ball']])}${opt.foe==='ai'?group('Computer','diff',[['easy','Easy'],['normal','Normal'],['hard','Hard']]):''}${group('Room','theme',Object.entries(PXTHEMES).map(([k,v])=>[k,v.name]))}${group('Aim line','guide',[[true,'On'],[false,'Off']])}${opt.foe==='solo'?'':group('Shot clock','timer',[[0,'None'],[30,'30 s'],[60,'60 s']])}
  <p class="sys">Rating ${r.rating} · ${r.w} won, ${r.l} lost</p>${btn('start',opt.foe==='net'?'Open the waiting room':opt.foe==='tour'?'Enter the tournament':'Rack them up',true)}</div>`;ui.querySelector('.ch3-setup').scrollTop=scroll}
 const myTurn=()=>s&&!s.over&&kinds[s.turn]==='me';
 const pip=n=>`<i style="background:${n>8?`linear-gradient(#fff 22%,${PXCOLORS[n-8]} 22% 78%,#fff 78%)`:PXCOLORS[n]}">${n}</i>`;
 function playHtml(){ui.innerHTML=`<div class="pl-hud"><div class="pl-top">${btn('menu','Menu')}<div class="pl-players"></div>${btn('view','View')}</div><p class="pl-note" role="status"></p></div>
  <div class="pl-power" data-power role="slider" aria-label="Shot power: drag down and release" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i><span>Pull</span></div>
  <div class="pl-bottom">${btn('spin','Spin: none')}<div class="pl-fine" data-fine aria-label="Fine aim: drag sideways"><span>Fine aim</span></div></div>`;hud()}
 function hud(){const box2=ui.querySelector('.pl-players');if(!box2||!s)return;
  box2.innerHTML=(opt.foe==='solo'?[0]:[0,1]).map(i=>{const left=s.game==='nine'?PX.targets(s,i):s.group[i]?s.balls.filter(b=>!b.in&&b.n&&PX.group(b.n)===s.group[i]).map(b=>b.n):[];const list=s.game==='eight'&&s.group[i]&&!left.length?[8]:left;
   return`<div class="${s.turn===i&&!s.over?'turn':''}"><b>${esc(names[i])}</b><span>${s.game==='nine'?(s.turn===i&&list.length?'Next '+pip(list[0]):''):s.game==='practice'?`${s.potted[0].length} potted`:s.group[i]?list.map(pip).join(''):'Open table'}</span></div>`}).join('');
  const t=opt.timer&&s.game!=='practice'&&phase==='aim'&&!s.over?` (${Math.ceil(clock)} s)`:'';
  const who=s.over?'':phase!=='aim'?'':kinds[s.turn]==='ai'?`${names[s.turn]} is lining up…`:kinds[s.turn]==='remote'?`${names[s.turn]} is aiming…`:s.hand?'Drag the white ball to place it, then aim':'Drag the table to aim, then pull the power bar';
  ui.querySelector('.pl-note').textContent=[notice||s.note,who].filter(Boolean).join(' · ')+t;
  const sp=ui.querySelector('[data-p="spin"]');if(sp)sp.textContent='Spin: '+(spin>0?'follow':spin<0?'draw':'none');
  ui.querySelector('.pl-power').classList.toggle('off',!(myTurn()&&phase==='aim'));ui.querySelector('.pl-bottom').classList.toggle('off',!(myTurn()&&phase==='aim'))}
 function sheetHtml(){ui.querySelector('.sheet')?.remove();if(!sheet)return;const d=document.createElement('div');d.className='sheet';d.setAttribute('role','dialog');
  d.innerHTML=sheet==='lost'?`<h2>${esc(notice)}</h2><div class="pl-stack">${btn('leave','Leave match',true)}</div>`:`<h2>Menu</h2><div class="pl-stack">${btn('close','Resume',true)}${btn('guide',opt.guide?'Aim line on':'Aim line off')}${btn('sound',muted?'Sound off':'Sound on')}${room?'':btn('start','Restart')}${btn('leave','Leave match')}</div><p class="sys">${opt.game==='nine'?'9-ball: always hit the lowest ball first. Whoever pots the 9 on a fair shot wins.':'8-ball: pot your group, then the black 8. Potting the 8 early or on a foul loses.'} A foul gives the other player ball in hand.</p>`;
  ui.appendChild(d)}
 function resultHtml(){const win=result.won,r=record(),p=opt.foe==='solo'?[0]:[0,1];
  ui.innerHTML=`<div class="sheet result pl-result" role="dialog" aria-label="Result"><h2>${s.game==='practice'?'Table cleared':win===null?`${esc(names[s.winner])} wins`:win?'You win':`${esc(names[s.winner])} wins`}</h2><p>${esc(s.note)}</p><table><tr><th></th>${p.map(i=>`<th>${esc(names[i])}</th>`).join('')}</tr>
   <tr><td>Balls potted</td>${p.map(i=>`<td>${s.potted[i].filter(n=>n).length}</td>`).join('')}</tr><tr><td>Shots</td>${p.map(i=>`<td>${s.shots[i]}</td>`).join('')}</tr><tr><td>Potting accuracy</td>${p.map(i=>`<td>${s.shots[i]?Math.round(s.good[i]/s.shots[i]*100):0}%</td>`).join('')}</tr><tr><td>Fouls</td>${p.map(i=>`<td>${s.fouls[i]}</td>`).join('')}</tr></table>
   ${result.delta!==null?`<p>Rating ${r.rating} (${result.delta>=0?'+':''}${result.delta})</p>`:''}${tour?`<p>${tour.round===1&&win?'Final next.':tour.round===2&&win?'You are the champion.':'Knocked out.'}</p>`:''}
   <div class="pl-stack">${tour&&tour.round===1&&win?btn('final','Play the final',true):room?(room.host?btn('again','Rematch',true):'<span class="sys">The host can start a rematch</span>'):btn('start','Rematch',true)}${btn('leave','New game')}${btn('home','Home')}</div></div>`}
 // ---- match ----
 function setup(){{const a=window.amAI;if(a){opt.diff=a.level;window.amAI=null}}if(room){room.leave();room=null}screen='setup';s=null;tour=null;phase='aim';sheet=null;notice='';queue=[];pendingState=null;view3d='top';zoom=1;build();setupHtml()}
 function begin(state,who,labels,lv){s=state;kinds=who;names=labels;level=lv||opt.diff;screen='play';phase='aim';angle=0;power=0;spin=0;sheet=null;events=[];sinking=[];notice='';queue=[];pendingState=null;result=null;clock=opt.timer;zoom=1;orbit=0;view3d='top';syncBalls(true);playHtml();turnStart()}
 function start(){store();
  if(opt.foe==='net')return openLobby();
  if(opt.foe==='tour'){tour={round:1};return begin(PX.create(opt.game),['me','ai'],[me,'Dawit'],'normal')}
  if(opt.foe==='two')return begin(PX.create(opt.game),['me','me'],[me==='You'?'Player 1':me,'Player 2']);
  if(opt.foe==='solo')return begin(PX.create('practice'),['me','me'],[me,'']);
  begin(PX.create(opt.game),['me','ai'],[me,`${opt.diff[0].toUpperCase()+opt.diff.slice(1)} computer`])}
 function openLobby(){screen='lobby';closeLobby=netLobby(ui,{game:'pool',title:'Pool room',max:2,name:me,
   options:()=>({state:PX.create(opt.game),theme:opt.theme,timer:opt.timer}),
   onStart:(r,o)=>{room=r;netStart(o);r.cb.start=netStart;r.cb.data=netData;r.cb.gone=()=>lost('The other player disconnected');r.cb.back=()=>{notice='';sheet=null;sheetHtml();if(room.host&&s&&phase==='aim')room.send({k:'state',s,names,theme:opt.theme});hud()};r.cb.error=why=>lost(why)},
   onBack:()=>{screen='setup';setupHtml()}})}
 function netStart(o){if(o.theme!==opt.theme){opt.theme=o.theme;build()}opt.timer=o.timer;opt.foe='net';opt.game=o.state.game;const kindsN=[0,1].map(i=>i===room.seat?'me':'remote');
   const label=[0,1].map(i=>room.players.find(p=>p.seat===i)?.name||`Player ${i+1}`);begin(JSON.parse(JSON.stringify(o.state)),kindsN,label)}
 function lost(why){if(screen!=='play')return;notice=why;sheet='lost';sheetHtml()}
 // moves from the other phone are played in order, never in the middle of a shot
 function netData(d){if(!d||!s)return;if(d.k==='aim'){if(phase==='aim'&&kinds[s.turn]==='remote'){angle=+d.a||0;power=+d.p||0;if(s.hand&&d.c){s.balls[0].x=+d.c[0];s.balls[0].z=+d.c[1];s.balls[0].in=false;syncBalls(true)}}return}queue.push(d);drain()}
 function drain(){while(queue.length&&phase==='aim'&&screen!=='lobby'){const d=queue.shift();
   if(d.k==='shot'&&kinds[s.turn]==='remote'){if(s.hand&&d.c){s.balls[0].x=+d.c[0];s.balls[0].z=+d.c[1];s.balls[0].in=false}s.hand=false;angle=+d.a;spin=+d.s;shoot(Math.max(.02,Math.min(1,+d.p)),true)}
   else if(d.k==='timeout'&&kinds[s.turn]==='remote'){timeUp(true)}
   else if(d.k==='state'&&room&&!room.host&&Array.isArray(d.s?.balls)){s=d.s;syncBalls(true);if(s.over)return end();hud();turnStart()}}}
 function turnStart(){clock=opt.timer;power=0;if(s.hand&&s.balls[0].in){const c=s.balls[0];c.in=false;c.x=-.5;c.z=0;for(let i=0;!PX.free(s,c.x,c.z)&&i<40;i++)c.z=(i%2?1:-1)*(i+1)*.012;syncBalls(true)}
  // point at a sensible ball to start with
  const on=PX.targets(s);const c=s.balls[0],best=PX.candidates(s)[0];if(best)angle=best.angle;else if(on.length){const b=s.balls.find(q=>q.n===on[0]);angle=Math.atan2(b.z-c.z,b.x-c.x)}hud();
  if(kinds[s.turn]==='ai'&&!s.over)later(()=>{if(screen!=='play'||sheet){later(turnStart,600);return}const shot=PX.plan(s,level);syncBalls(true);const from=angle,diff=Math.atan2(Math.sin(shot.angle-from),Math.cos(shot.angle-from));let k=0;
     const swing=()=>{if(screen!=='play')return;k+=.08;angle=from+diff*Math.min(1,k);power=k>1?Math.min(shot.power,power+shot.power/9):0;if(k<1||power<shot.power-.001)return later(swing,28);s.hand=false;spin=shot.spin;shoot(shot.power)};swing()},650)}
 function shoot(p,remote){if(!s||phase!=='aim'||s.over)return;const c=s.balls[0];
  if(room&&!remote&&kinds[s.turn]==='me')room.send({k:'shot',a:angle,p,s:spin,c:[c.x,c.z]});
  targets=PX.targets(s);events=[];power=p;phase='strike';strikeT=0;s.hand=false;notice='';hud();buzz(20)}
 function timeUp(remote){const p=s.turn;if(room&&!remote){if(kinds[p]!=='me')return;room.send({k:'timeout'})}s.shots[p]++;s.fouls[p]++;s.turn=1-p;s.hand=true;s.kitchen=false;s.note='Time ran out. Ball in hand';s.balls[0].in=true;hud();turnStart()}
 function settle(){phase='aim';const was=s.turn;PX.judge(s,events,targets);syncBalls(true);spin=0;
  if(s.note.startsWith('Foul'))buzz(60);if(room&&room.host)room.send({k:'state',s});
  if(room&&!room.host){notice='';hud();/* the host's table is the true one */ if(!queue.some(d=>d.k==='state')){phase='wait';return}phase='aim';return drain()}
  if(s.over)return end();hud();turnStart();drain()}
 function end(){screen='over';phase='aim';const solo=s.game==='practice',mine=room?room.seat:0,won=solo?true:opt.foe==='two'?null:s.winner===mine;let delta=null;
  const r=record();if(!solo&&won!==null){r[won?'w':'l']++;if(!room){const foe={easy:800,normal:1100,hard:1400}[level],expect=1/(1+10**((foe-r.rating)/400));delta=Math.round(28*((won?1:0)-expect));r.rating+=delta}}r.potted+=s.potted[mine].filter(n=>n).length;r.games=[{at:Date.now(),game:s.game,won},...r.games].slice(0,20);try{localStorage.setItem('am-pool-record',JSON.stringify(r))}catch(e){}
  result={won,delta};reward(solo?15:won?50:15);if(!solo)try{matchDone('pool',won===true)}catch(e){}sfx(won===false?'lose':'win');if(won!==false)confetti();later(()=>{if(screen==='over')resultHtml()},700)}
 // ---- touch ----
 const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-R);
 function onTable(e){const r=dom.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},camera);const p=new THREE.Vector3();return ray.ray.intersectPlane(plane,p)?p:null}
 const touches=new Map();let drag=null,pinch=null;
 const sendAim=()=>{if(room&&myTurn()&&performance.now()-aimSent>(room.via==='wifi'?60:140)){aimSent=performance.now();room.send({k:'aim',a:angle,p:power,c:s.hand?[s.balls[0].x,s.balls[0].z]:null})}};
 dom.onpointerdown=e=>{e.preventDefault();try{dom.setPointerCapture(e.pointerId)}catch(_){}touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2){const[a,b]=[...touches.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:zoom,x:(a.x+b.x)/2,o:orbit};drag=null;return}
  if(screen!=='play'||!myTurn()||phase!=='aim'||sheet)return;const p=onTable(e);if(!p)return;const c=s.balls[0];
  if(s.hand&&Math.hypot(p.x-c.x,p.z-c.z)<R*3.5)drag={mode:'place'};else if(view3d==='cue')drag={mode:'turn',x:e.clientX};else{drag={mode:'aim',x:e.clientX,y:e.clientY};angle=Math.atan2(p.z-c.z,p.x-c.x);sendAim()}};
 dom.onpointermove=e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&touches.size===2){const[a,b]=[...touches.values()];zoom=Math.max(.55,Math.min(1.5,pinch.z*pinch.d/Math.max(30,Math.hypot(a.x-b.x,a.y-b.y))));orbit=pinch.o+((a.x+b.x)/2-pinch.x)*.008;return}
  if(!drag||!s||phase!=='aim')return;const c=s.balls[0];
  if(drag.mode==='turn'){angle+=(e.clientX-drag.x)*.005;drag.x=e.clientX;return sendAim()}
  const p=onTable(e);if(!p)return;if(drag.mode==='place'){if(PX.place(s,p.x,p.z))syncBalls(true)}else angle=Math.atan2(p.z-c.z,p.x-c.x);sendAim()};
 dom.onpointerup=dom.onpointercancel=e=>{touches.delete(e.pointerId);if(touches.size<2)pinch=null;drag=null};
 dom.onwheel=e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.5,zoom*(e.deltaY>0?1.08:.92)))};
 let pull=null,fine=null;
 ui.onpointerdown=e=>{const p=e.target.closest('[data-power]'),f=e.target.closest('[data-fine]');if(!s||!myTurn()||phase!=='aim'||sheet)return;
  if(p){e.preventDefault();pull={y:e.clientY,h:p.getBoundingClientRect().height,id:e.pointerId};try{p.setPointerCapture(e.pointerId)}catch(_){}}
  else if(f){e.preventDefault();fine={x:e.clientX,id:e.pointerId};try{f.setPointerCapture(e.pointerId)}catch(_){}}};
 ui.onpointermove=e=>{if(pull&&pull.id===e.pointerId){power=Math.max(0,Math.min(1,(e.clientY-pull.y)/(pull.h*.8)));sendAim()}else if(fine&&fine.id===e.pointerId){angle+=(e.clientX-fine.x)*.0016;fine.x=e.clientX;sendAim()}};
 ui.onpointerup=e=>{if(pull&&pull.id===e.pointerId){pull=null;if(power>.04)shoot(power);else power=0}fine=null};
 ui.onpointercancel=()=>{pull=fine=null;power=0};
 ui.addEventListener('keydown',onKey);function onKey(e){if(!e.target.closest('[data-power]')||!myTurn()||phase!=='aim')return;if(e.key==='ArrowDown')power=Math.min(1,power+.08);else if(e.key==='ArrowUp')power=Math.max(0,power-.08);else if(e.key==='ArrowLeft')angle-=.01;else if(e.key==='ArrowRight')angle+=.01;else if(e.key==='Enter'&&power>.04)shoot(power);else return;e.preventDefault()}
 ui.onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const[a,k,v]=b.dataset.p.split(':');sfx('tap');
  if(a==='o'){opt[k]=v==='true'?true:v==='false'?false:k==='timer'?+v:v;store();if(k==='theme')build();return setupHtml()}
  if(a==='start')return start();
  if(a==='again'){const o={state:PX.create(opt.game),theme:opt.theme,timer:opt.timer};room.started=o;room.start(o);return}
  if(a==='final'){tour.round=2;return begin(PX.create(opt.game),['me','ai'],[me,'Hana'],'hard')}
  if(a==='leave')return setup();
  if(a==='sound'){muted=!muted;return screen==='setup'?setupHtml():sheetHtml()}
  if(a==='exit'){view='games';return render()}if(a==='home'){view='home';return render()}
  if(a==='menu'){sheet='menu';return sheetHtml()}if(a==='close'){sheet=null;return sheetHtml()}
  if(a==='guide'){opt.guide=!opt.guide;store();return sheetHtml()}
  if(a==='view'){if(inWorld&&host&&host.setView){host.setView((host.getView()+1)%3);return}view3d=view3d==='top'?'angle':view3d==='angle'?'cue':'top';zoom=1;orbit=0;return}
  if(a==='spin'){spin=spin===0?.7:spin>0?-.7:0;return hud()}};
 // ---- loop ----
 let hudAt=0;
 function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;
  if(s&&screen==='play'){
   if(phase==='strike'){strikeT+=dt*speed;if(strikeT>.13){PX.strike(s.balls,angle,power,spin);plSound('cue',.4+power);phase='roll';acc=0}}
   else if(phase==='roll'){acc+=dt*speed;let n=0;while(acc>=PX.STEP&&n<2000){const ev=[];PX.step(s.balls,ev);acc-=PX.STEP;n++;let loud=0;
       for(const x of ev){events.push(x);if(x.t==='hit'&&x.v>loud){loud=x.v;plSound('hit',x.v/2)}else if(x.t==='rail'&&x.v>.25)plSound('rail',x.v/2);else if(x.t==='pot'){plSound('pot');buzz(30);const[px,pz]=PX.POCKETS[x.p];sinking.push({n:x.a,x:px,z:pz,t:0})}}
       if(!PX.moving(s.balls)){syncBalls(false);settle();break}}if(phase==='roll')syncBalls(false)}
   else if(phase==='aim'&&opt.timer&&!sheet&&s.game!=='practice'&&!s.over){clock-=dt;if(clock<=0&&kinds[s.turn]==='me')timeUp()}
   if(phase==='wait'&&queue.length){phase='aim';drain()}
   if(now-hudAt>500){hudAt=now;if(opt.timer&&phase==='aim')hud()}}
  for(const k of sinking){k.t+=dt*speed;const m=balls[k.n];if(m){m.visible=k.t<.35;m.position.set(k.x,R-k.t*.35,k.z);m.scale.setScalar(Math.max(.2,1-k.t*2))}}sinking=sinking.filter(k=>{if(k.t<.35)return true;const m=balls[k.n],b=s&&s.balls.find(q=>q.n===k.n);if(m&&(!b||b.in))m.visible=false;return false});
  // cue, aim lines and ball-in-hand ring
  const aiming=s&&screen==='play'&&(phase==='aim'||phase==='strike')&&!s.over&&!s.balls[0].in;cue.visible=!!aiming;lineA.visible=lineB.visible=false;ghost.visible=false;handRing.visible=!!(aiming&&s.hand&&phase==='aim');
  if(aiming){const c=s.balls[0],pullBack=phase==='strike'?Math.max(0,1-strikeT/.13)*power*.28:power*.28,d=R+.008+pullBack;cue.position.set(c.x-Math.cos(angle)*d,R+.004,c.z-Math.sin(angle)*d);cue.rotation.set(0,-angle,0);cue.rotateZ(-.085);handRing.position.set(c.x,.003,c.z);handRing.scale.setScalar(1+Math.sin(now/220)*.08);
   if(opt.guide&&phase==='aim'&&kinds[s.turn]!=='ai'){const t=PX.trace(s.balls,angle),set=(l,a,b,cc,dd)=>{l.visible=true;const p=l.geometry.attributes.position;p.setXYZ(0,a,R,b);p.setXYZ(1,cc,R,dd);p.needsUpdate=true};set(lineA,c.x,c.z,t.x,t.z);ghost.visible=true;ghost.position.set(t.x,.004,t.z);if(t.ball)set(lineB,t.ball.x,t.ball.z,t.ball.x+t.ox*.28,t.ball.z+t.oz*.28)}}
  const bar=ui.querySelector('.pl-power');if(bar){bar.firstChild.style.height=power*100+'%';bar.setAttribute('aria-valuenow',Math.round(power*100))}
  if(!inWorld){frameCamera(dt);renderer.render(scene,camera)}}
 build();setupHtml();raf=requestAnimationFrame(frame);
 el._pool={state:()=>s,screen:()=>screen,phase:()=>phase,speed:v=>speed=v,opt:()=>opt,aim:()=>angle,room:()=>room,info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})};
 return()=>{dead=true;cancelAnimationFrame(raf);timers.forEach(clearTimeout);closeLobby&&closeLobby();room&&room.leave();ui.onclick=ui.onpointerdown=ui.onpointermove=ui.onpointerup=ui.onpointercancel=null;ui.removeEventListener('keydown',onKey);if(inWorld){world.traverse(o=>{if(o.geometry&&o.geometry!==ballGeo)o.geometry.dispose();if(o.material){const ms=[].concat(o.material);ms.forEach(m=>m&&m.dispose())}});world.parent&&world.parent.remove(world);host.restore&&host.restore();window.amActiveGameHost=null}else{renderer.dispose();renderer.forceContextLoss();document.body.classList.remove('immersive')}delete el._pool}}

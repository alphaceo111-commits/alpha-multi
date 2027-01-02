/*CHESS3D*/
const THEMES={
 lounge:{name:'Dark lounge',bg:0x0b0807,light:'#c9a777',dark:'#4a2c1c',frame:'#241208',table:0x1c0f08,floor:0x120c09,key:0xffd9a8,rim:0x6a4cff,white:0xeadbbd,black:0x35201a,metal:.08},
 palace:{name:'Royal palace',bg:0x160f1f,light:'#ece6da',dark:'#6d1f2c',frame:'#8a6a22',table:0x3a1018,floor:0x241a2e,key:0xfff0d0,rim:0xffb347,white:0xf2ead8,black:0x2a2430,metal:.25},
 neon:{name:'Neon arena',bg:0x03050f,light:'#27406b',dark:'#0b1024',frame:'#070a16',table:0x070a16,floor:0x03050f,key:0x9fd8ff,rim:0xff3fb4,white:0xbff4ff,black:0x7a1f6a,metal:.45},
 forest:{name:'Forest',bg:0x0d1a12,light:'#d8c9a0',dark:'#4d6338',frame:'#3b2a16',table:0x2e2112,floor:0x14241a,key:0xfff4c8,rim:0x5fd08a,white:0xeee3c4,black:0x3b2a1c,metal:.05}};
const sqPos=i=>[(i&7)-3.5,(i>>3)-3.5];
const sqName=i=>String.fromCharCode(97+(i&7))+(8-(i>>3));
function san(st,m){const p=st.b[m.from].toUpperCase(),next=CH.apply(st,m);let s;
 if(m.castle)s=(m.to&7)===6?'O-O':'O-O-O';else{const cap=st.b[m.to]||m.ep;s=p==='P'?'':p;
  if(p!=='P'){const same=CH.moves(st).filter(x=>x.to===m.to&&x.from!==m.from&&st.b[x.from]===st.b[m.from]);if(same.length)s+=!same.some(x=>(x.from&7)===(m.from&7))?sqName(m.from)[0]:!same.some(x=>(x.from>>3)===(m.from>>3))?sqName(m.from)[1]:sqName(m.from)}
  if(cap)s+=(p==='P'?sqName(m.from)[0]:'')+'x';s+=sqName(m.to);if(m.promo)s+='='+m.promo.toUpperCase()}
 if(CH.inCheck(next,next.w))s+=CH.moves(next).length?'+':'#';return s}
function grain(base,seed){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);let r=seed;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 for(let i=0;i<70;i++){g.strokeStyle=R()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';g.lineWidth=.5+R()*2.5;const x=R()*128;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+R()*24-12,40,x+R()*24-12,90,x+R()*20-10,128);g.stroke()}
 return new THREE.CanvasTexture(c)}
// ---- original piece models, turned on a lathe ----
const geoCache={};
function pieceParts(k){if(geoCache[k])return geoCache[k];const L=pts=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),32);
 const base=[[0,0],[.36,0],[.37,.05],[.33,.09],[.33,.12],[.27,.16]],parts=[];
 const add=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>parts.push({geo,p:[x,y,z],r:[rx,ry,rz]});
 if(k==='p'){add(L([...base,[.15,.28],[.11,.46],[.2,.49],[.2,.52],[.09,.55],[0,.55]]));add(new THREE.SphereGeometry(.155,24,18),0,.66,0)}
 if(k==='r'){add(L([...base,[.22,.25],[.19,.6],[.27,.65],[.27,.8],[.19,.8],[.19,.74],[0,.74]]));for(let a=0;a<6;a++)add(new THREE.BoxGeometry(.1,.1,.09),Math.cos(a*Math.PI/3)*.22,.84,Math.sin(a*Math.PI/3)*.22,0,-a*Math.PI/3+Math.PI/2)}
 if(k==='b'){add(L([...base,[.15,.3],[.1,.62],[.21,.66],[.21,.69],[.11,.73],[.17,.85],[.15,.97],[.07,1.07],[0,1.09]]));add(new THREE.SphereGeometry(.055,16,12),0,1.13,0)}
 if(k==='n'){add(L([...base,[.25,.22],[.24,.27],[0,.27]]));const s=new THREE.Shape();[[-.2,0],[.2,0],[.14,.2],[.03,.34],[.12,.38],[.3,.34],[.33,.43],[.17,.6],[.05,.68],[.04,.8],[-.04,.7],[-.15,.66],[-.24,.5],[-.23,.28]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.035,bevelThickness:.04,bevelSegments:3});g.translate(0,0,-.08);add(g,0,.26,0,0,Math.PI/2)}
 if(k==='q'){add(L([...base,[.18,.3],[.11,.75],[.23,.8],[.23,.83],[.13,.87],[.22,1.09],[.15,1.08],[.1,1.14],[0,1.16]]));for(let a=0;a<8;a++)add(new THREE.SphereGeometry(.045,10,8),Math.cos(a*Math.PI/4)*.2,1.12,Math.sin(a*Math.PI/4)*.2);add(new THREE.SphereGeometry(.07,16,12),0,1.21,0)}
 if(k==='k'){add(L([...base,[.19,.3],[.13,.8],[.25,.85],[.25,.89],[.15,.93],[.21,1.15],[.12,1.2],[0,1.2]]));add(new THREE.BoxGeometry(.075,.26,.075),0,1.33,0);add(new THREE.BoxGeometry(.2,.075,.075),0,1.35,0)}
 return geoCache[k]=parts}
function makePiece(code,theme){const w=CH.white(code),t=THEMES[theme],g=new THREE.Group();
 const mat=new THREE.MeshStandardMaterial({color:w?t.white:t.black,roughness:.28,metalness:t.metal});
 if(theme==='neon'){mat.emissive.setHex(w?0x1a5c70:0x4a0a3a)}
 for(const q of pieceParts(code.toLowerCase())){const m=new THREE.Mesh(q.geo,mat);m.position.set(...q.p);m.rotation.set(...q.r);m.castShadow=m.receiveShadow=true;g.add(m)}
 g.scale.setScalar(.98);if(code.toLowerCase()==='n')g.rotation.y=w?-.9:Math.PI-.9;g.userData.code=code;return g}
function buildWorld(scene,theme){const t=THEMES[theme],root=new THREE.Group(),std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.6,...o});
 const mesh=(geo,mat,x,y,z,cast)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!!cast;root.add(m);return m};
 scene.background=new THREE.Color(t.bg);scene.fog=new THREE.Fog(t.bg,22,48);
 const maps=[grain(t.light,7),grain(t.light,91),grain(t.dark,23),grain(t.dark,57)];
 for(let i=0;i<64;i++){const dark=((i>>3)+i)%2,[x,z]=sqPos(i);mesh(new THREE.BoxGeometry(1,.2,1),std(0xffffff,{map:maps[dark*2+(i*7)%2],roughness:.3,metalness:t.metal}),x,-.1,z)}
 const fm=std(0xffffff,{map:grain(t.frame,5),roughness:.35,metalness:t.metal});
 for(const[w,d,x,z]of[[9,.5,0,-4.25],[9,.5,0,4.25],[.5,8,-4.25,0],[.5,8,4.25,0]])mesh(new THREE.BoxGeometry(w,.28,d),fm,x,-.08,z,true);
 // coordinates on the frame
 for(let n=0;n<8;n++)for(const[txt,x,z]of[['abcdefgh'[n],n-3.5,4.25],[String(8-n),-4.25,n-3.5]]){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=theme==='neon'?'#7fe6ff':'#f1dcae';g.font='600 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,32,34);
  const p=mesh(new THREE.PlaneGeometry(.38,.38),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}),x,.065,z);p.rotation.x=-Math.PI/2}
 if(theme==='neon')for(const[w,d,x,z]of[[8.1,.05,0,-4.03],[8.1,.05,0,4.03],[.05,8.1,-4.03,0],[.05,8.1,4.03,0]])mesh(new THREE.BoxGeometry(w,.05,d),new THREE.MeshBasicMaterial({color:t.rim}),x,.07,z);
 mesh(new THREE.BoxGeometry(12.6,.45,10.6),std(t.table,{roughness:.4,map:grain('#999999',11)}),0,-.45,0);
 for(const x of[-5.7,5.7])for(const z of[-4.7,4.7])mesh(new THREE.CylinderGeometry(.28,.2,5,12),std(t.table),x,-3.1,z);
 const floor=mesh(new THREE.PlaneGeometry(90,90),std(t.floor,{roughness:.85}),0,-5.6,0);floor.rotation.x=-Math.PI/2;
 if(theme==='palace')for(let i=-3;i<=3;i++)for(const z of[-17,17]){mesh(new THREE.CylinderGeometry(.7,.85,13,16),std(0xcdbb95,{roughness:.4}),i*5.2,.5,z);mesh(new THREE.BoxGeometry(2,.5,2),std(0xb08a35,{metalness:.7,roughness:.3}),i*5.2,7.2,z)}
 if(theme==='lounge')for(const[x,z]of[[-10,-10],[10,-10],[-10,10],[10,10]]){mesh(new THREE.CylinderGeometry(.08,.08,8,8),std(0x222222),x,-1.6,z);mesh(new THREE.ConeGeometry(1.1,1.4,24,1,true),new THREE.MeshBasicMaterial({color:0xffb866,side:2}),x,3,z)}
 if(theme==='neon'){const grid=new THREE.GridHelper(80,40,0xff3fb4,0x1d3a77);grid.position.y=-5.55;root.add(grid);for(let i=0;i<24;i++){const a=i/24*7*.9,r=19+(i%3)*3;mesh(new THREE.BoxGeometry(.18,5+(i%5)*2,.18),new THREE.MeshBasicMaterial({color:i%2?0x35e0ff:0xff3fb4}),Math.cos(a)*r,-1,Math.sin(a)*r)}}
 if(theme==='forest')for(let i=0;i<46;i++){const a=i*2.4,r=15+(i*7)%16,h=6+(i%5);mesh(new THREE.ConeGeometry(2,h,9),std(i%2?0x1f4a2c:0x2d6138),Math.cos(a)*r,-5.6+h/2+1,Math.sin(a)*r);mesh(new THREE.CylinderGeometry(.3,.4,1.4,8),std(0x4a3320),Math.cos(a)*r,-5,Math.sin(a)*r)}
 scene.add(root);
 const lights=new THREE.Group();lights.add(new THREE.HemisphereLight(0xffffff,t.floor,.5));
 const sun=new THREE.DirectionalLight(t.key,.85);sun.position.set(-5,11,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.bias=-.0008;lights.add(sun);
 const rim=new THREE.PointLight(t.rim,.7,30);rim.position.set(7,4,-6);lights.add(rim);scene.add(lights);return[root,lights]}
// the other player, seated across the table
function makeSitter(color){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,roughness:.7}),skin=new THREE.MeshStandardMaterial({color:0xb98262,roughness:.8});
 const part=(geo,mat,x,y,z)=>{const q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
 part(new THREE.LatheGeometry([[0,0],[1.15,0],[1.0,1],[1.25,2.1],[.9,2.55],[.35,2.7],[0,2.7]].map(p=>new THREE.Vector2(...p)),24),m,0,-1.9,0).scale.z=.65;
 const head=new THREE.Group();head.position.set(0,1.55,0);const face=new THREE.Mesh(new THREE.SphereGeometry(.62,24,18),skin);head.add(face);const hair=new THREE.Mesh(new THREE.SphereGeometry(.66,24,12,0,7,0,1.35),new THREE.MeshStandardMaterial({color:0x1a120d,roughness:.9}));hair.rotation.x=-.35;head.add(hair);
 for(const x of[-.2,.2]){const e=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),new THREE.MeshBasicMaterial({color:0x111111}));e.position.set(x,.03,.58);head.add(e)}g.add(head);
 for(const x of[-1.3,1.3]){const arm=part(new THREE.CylinderGeometry(.24,.2,1.7,12),m,x,-.05,.45);arm.rotation.x=-1.0;part(new THREE.SphereGeometry(.25,14,10),skin,x*.92,-.48,1.15)}
 g.userData.head=head;return g}
let chessEngine=null;
function engineWorker(){try{const src=document.getElementById('main').textContent,code=src.slice(src.indexOf('const CH={'),src.indexOf('function chessGame'));
 return new Worker(URL.createObjectURL(new Blob([code+';onmessage=e=>postMessage(CH.bot(e.data.s,e.data.d))'],{type:'text/javascript'})))}catch(e){return null}}
function knock(kind){if(muted)return;try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume();const n=audio.sampleRate*.09|0,buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(n*.12));
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=kind==='capture'?420:900;v.gain.value=kind==='capture'?.7:.35;src.connect(f);f.connect(v);v.connect(audio.destination);src.start()}catch(e){}}
function chess3dGame(el,host){
 const inWorld=!!(host&&host.kind==='alpha-city-table-host'&&host.scene&&host.camera&&host.renderer&&host.table&&host.table.board);
 if(inWorld)document.body.classList.add('am-inworld');let renderer=inWorld?host.renderer:null;
 if(!inWorld){try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false})}catch(e){document.body.classList.remove('immersive');el.innerHTML='<p>3D is not available on this device, so this is the flat board.</p><div></div>';return chessGame(el.lastChild)}document.body.classList.add('immersive');renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding}
 el.innerHTML='<div class="ch3"><div class="ch3-view"></div><div class="ch3-ui"></div></div>';
 const wrap=el.firstChild,stageBox=wrap.firstChild,ui=wrap.lastChild;
 if(!inWorld){stageBox.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','3D chess table')}
 else{wrap.style.position='absolute';wrap.style.inset='0';wrap.style.background='transparent';wrap.style.pointerEvents='none';stageBox.style.display='none';ui.style.pointerEvents='none';ui.querySelectorAll('*').forEach(n=>n.style.pointerEvents='auto')}
 const scene=inWorld?host.scene:new THREE.Scene(),camera=inWorld?host.camera:new THREE.PerspectiveCamera(40,1,.1,100),board=new THREE.Group(),marks=new THREE.Group(),tweens=[];scene.add(board,marks);
 if(inWorld){const q=host.table.board;board.position.set(q.center.x,q.center.y,q.center.z);board.rotation.y=q.rotationY||0;board.scale.setScalar(q.squareSize||.56);marks.position.copy(board.position);marks.rotation.y=board.rotation.y;marks.scale.copy(board.scale)}
 let opt={foe:'ai',level:2,side:'w',minutes:0,theme:'lounge',turnBoard:false};
 try{Object.assign(opt,JSON.parse(localStorage.getItem('am-chess3d'))||{})}catch(e){}
 let world=null,sitter=null,hist,sans,pieces={},captured=[],sel=-1,phase='setup',sheet=null,clocks,started,result,thinking=false,moving=false,paused=false,snaps=[],rev=null,pendingAI=null,raf,last=performance.now(),worker=engineWorker(),job=0,timers=[];
 const cam={theta:0,phi:.6,zoom:1,goal:{theta:0,phi:.6},view:0};
 const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
 const st=()=>hist[hist.length-1];
 // in a room the host plays White; the other phone's moves are checked before they are played
 let net=null,netNames=[],queue=[],closeLobby=null;
 const myColour=()=>net?net.seat===0:opt.side==='w';
 const aiTurn=()=>(net||opt.foe==='ai')&&st().w!==myColour();
 function drain(){if(!net||moving||phase!=='play')return;const d=queue.shift();if(!d)return;if(d.k==='resign')return finish(myColour()?'w':'b',`${myColour()?'Black':'White'} resigned`);
  if(d.k==='move'&&st().w!==myColour()){const m=CH.moves(st()).find(m=>m.from===d.from&&m.to===d.to&&(m.promo||'')===(d.promo||''));if(m)play(m)}}
 function netStart(o){opt.foe='net';opt.minutes=0;opt.theme=o.theme;opt.side=net.seat===0?'w':'b';netNames=o.names;queue=[];begin()}
 function toSetup(why){if(net){net.leave();net=null}if(opt.foe==='net')opt.foe='ai';phase='setup';hist=null;job++;cam.orbit=false;sheet=null;syncPieces();hud();if(why){const n=document.createElement('p');n.className='net-status';n.textContent=why;ui.querySelector('.ch3-setup')?.prepend(n)}}
 function openLobby(){let me='You';try{me=localStorage.getItem('am-name')||'You'}catch(e){}phase='lobby';closeLobby=netLobby(ui,{game:'chess',title:'Chess room',max:2,name:me,
   options:players=>({theme:opt.theme,names:[0,1].map(i=>players.find(p=>p.seat===i)?.name||'Player')}),
   onStart:(r,o)=>{net=r;netStart(o);r.cb.start=netStart;r.cb.data=d=>{queue.push(d);drain()};r.cb.gone=()=>toSetup('The other player disconnected');r.cb.back=()=>{};r.cb.error=why=>{net=null;toSetup(why)}},
   onBack:()=>{phase='setup';hud()}})}
 const homeTheta=()=>{if(opt.foe==='two'&&opt.turnBoard&&phase==='play')return st().w?0:Math.PI;return myColour()?0:Math.PI};
 const tween=(ms,fn,done)=>tweens.push({t:0,ms,fn,done});
 function setTheme(){if(world)world.forEach(o=>scene.remove(o));if(inWorld){world=null;board.position.set(host.table.board.center.x,host.table.board.center.y,host.table.board.center.z);board.rotation.y=host.table.board.rotationY||0;board.scale.setScalar(host.table.board.squareSize||.56);marks.position.copy(board.position);marks.rotation.y=board.rotation.y;marks.scale.copy(board.scale)}else{world=buildWorld(scene,opt.theme);seat()}syncPieces()}
 function seat(){if(inWorld)return;if(sitter)scene.remove(sitter);sitter=makeSitter(opt.theme==='neon'?0x1f2a55:opt.theme==='palace'?0x4a2a6a:0x23303d);const s=myColour()?-1:1;sitter.position.set(0,.35,s*7);sitter.rotation.y=myColour()?0:Math.PI;scene.add(sitter)}
 function place(i,code){const p=makePiece(code,opt.theme),[x,z]=sqPos(i);p.position.set(x,0,z);board.add(p);pieces[i]=p;return p}
 function syncPieces(){tweens.length=0;moving=false;board.clear();pieces={};captured=[];const last=hist?(rev===null?hist.length-1:rev):0,s=hist?hist[last]:CH.start();s.b.forEach((c,i)=>c&&place(i,c));
  if(hist)for(let n=1;n<=last;n++){const m=sans[n-1].m,prev=hist[n-1],victim=m.ep?(prev.w?'p':'P'):prev.b[m.to];if(victim)toTray(makePiece(victim,opt.theme),false)}mark()}
 function toTray(mesh,animate){const w=CH.white(mesh.userData.code),n=captured.filter(c=>CH.white(c.userData.code)===w).length;captured.push(mesh);if(!mesh.parent)board.add(mesh);const x=(w?-1:1)*(5.05+(n>7?.6:0)),z=(w?1:-1)*(3.6-(n%8)*.58),from=mesh.position.clone();
  const set=k=>{mesh.position.set(from.x+(x-from.x)*k,-.22+Math.sin(k*Math.PI)*2.2,from.z+(z-from.z)*k);mesh.scale.setScalar(.98-.3*k)};if(animate)tween(520,set);else set(1)}
 function flat(geo,color,i,y,opacity=.85){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));const[x,z]=sqPos(i);m.position.set(x,y,z);m.rotation.x=-Math.PI/2;marks.add(m);return m}
 function mark(){marks.clear();for(const k in pieces)if(+k!==sel&&!tweens.length)pieces[k].position.y=0;if(!hist)return;const last=rev===null?hist.length-1:rev,s=hist[last];
  if(last>0){const m=sans[last-1].m;flat(new THREE.PlaneGeometry(.98,.98),0xffd34d,m.from,.006,.22);flat(new THREE.PlaneGeometry(.98,.98),0xffd34d,m.to,.007,.32)}
  if(CH.inCheck(s,s.w))flat(new THREE.RingGeometry(.38,.52,36),0xff2a2a,s.b.indexOf(s.w?'K':'k'),.014).userData.pulse=true;
  if(sel>=0&&rev===null){flat(new THREE.PlaneGeometry(.98,.98),0x39e6b4,sel,.01,.55);for(const m of CH.moves(s).filter(m=>m.from===sel&&(!m.promo||m.promo==='q'))){if(s.b[m.to]||m.ep)flat(new THREE.RingGeometry(.4,.49,4,1,Math.PI/4),0xff5a36,m.to,.016,.95).userData.pulse=true;else flat(new THREE.CircleGeometry(.15,24),0x39e6b4,m.to,.012).userData.pulse=true}}}
 function select(i){if(sel>=0&&pieces[sel]){const p=pieces[sel],y=p.position.y;tween(120,k=>p.position.y=y*(1-k))}sel=i;if(i>=0){const p=pieces[i];tween(140,k=>p.position.y=.32*k);knock('lift')}mark()}
 function play(m){if(rev!==null){rev=null;syncPieces()}const s=st(),notation=san(s,m),next=CH.apply(s,m),mover=pieces[m.from],vi=m.ep?m.to+(s.w?8:-8):m.to,victim=s.b[vi]?pieces[vi]:null;
  if(net&&s.w===myColour())net.send({k:'move',from:m.from,to:m.to,promo:m.promo||''});sel=-1;sheet=null;hist.push(next);sans.push({n:notation,m});snaps.push({w:clocks.w,b:clocks.b});moving=true;delete pieces[m.from];if(victim)delete pieces[vi];pieces[m.to]=mover;
  const glide=(p,to,hop)=>{const a=p.position.clone(),[x,z]=sqPos(to);tween(380,k=>{const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;p.position.set(a.x+(x-a.x)*e,a.y*(1-e)+Math.sin(k*Math.PI)*hop,a.z+(z-a.z)*e)},p===mover?()=>{
    if(victim)toTray(victim,true);knock(victim?'capture':'move');buzz(victim?40:12);if(m.promo){board.remove(mover);place(m.to,next.b[m.to])}mark();after()}:null)};
  marks.clear();if(m.castle){const r=pieces[m.castle[0]];delete pieces[m.castle[0]];pieces[m.castle[1]]=r;glide(r,m.castle[1],.9)}glide(mover,m.to,mover.userData.code.toLowerCase()==='n'?1.3:.45);hud()}
 function after(){moving=false;const s=st(),r=CH.result(s,hist);if(r)return finish(r.startsWith('Checkmate')?(s.w?'b':'w'):'d',r);if(CH.inCheck(s,s.w))sfx('good');if(opt.foe==='two'&&opt.turnBoard)cam.goal.theta=homeTheta();hud();if(aiTurn())think();if(net)drain()}
 function think(){if(net){drain();return}thinking=true;hud();const mine=++job,s=st(),depth=opt.level===1?1:opt.level===2?2:3,t0=performance.now();
  const answer=m=>{if(mine!==job||phase!=='play')return;later(()=>{if(mine!==job||phase!=='play')return;if(paused){pendingAI=m;return}thinking=false;play(m)},Math.max(0,700-(performance.now()-t0)))};
  const local=()=>later(()=>answer(CH.bot(s,depth)),450);
  if(opt.level===1&&Math.random()<.3){const all=CH.moves(s);return answer(all[Math.random()*all.length|0])}
  if(worker){worker.onmessage=e=>answer(e.data);worker.onerror=ev=>{ev.preventDefault();worker=null;local()};worker.postMessage({s,d:depth})}else local()}
 function finish(winner,text){if(phase!=='play')return;phase='over';job++;thinking=false;sheet=null;sel=-1;mark();
  const mine=net?(winner==='d'?'d':winner===(myColour()?'w':'b')?'w':'l'):opt.foe==='ai'?(winner==='d'?'d':winner===opt.side?'w':'l'):null;let gained=0;
  if(mine){try{const r=JSON.parse(localStorage.getItem('am-chess-record'))||{w:0,l:0,d:0};r[mine]++;localStorage.setItem('am-chess-record',JSON.stringify(r))}catch(e){}gained=mine==='w'?[0,40,70,110][opt.level]:mine==='d'?15:5;reward(gained);try{matchDone('chess',mine==='w')}catch(e){}}
  result={winner,text,mine,gained,secs:Math.round((Date.now()-started)/1000),moves:Math.ceil(sans.length/2),checks:sans.filter(x=>/[+#]/.test(x.n)).length};
  if(winner!=='d'){const k=pieces[st().b.indexOf(winner==='w'?'k':'K')];if(k&&/Checkmate/.test(text))tween(900,t=>{k.rotation.z=1.45*t*t;k.position.y=.2*t})}
  const from=cam.theta;cam.orbit=true;sfx(mine==='l'?'lose':'win');if(mine==='w'||(opt.foe==='two'&&winner!=='d'))confetti();ui.innerHTML='';later(()=>{if(phase==='over')hud()},1600)}
 function begin(){try{localStorage.setItem('am-chess3d',JSON.stringify(opt.foe==='net'?{...opt,foe:'ai'}:opt))}catch(e){}hist=[CH.start()];sans=[];sel=-1;result=null;sheet=null;thinking=false;job++;cam.orbit=false;cam.view=0;cam.zoom=1;cam.goal={theta:myColour()?0:Math.PI,phi:.6};clocks={w:opt.minutes*60,b:opt.minutes*60};snaps=[{w:clocks.w,b:clocks.b}];rev=null;paused=false;pendingAI=null;setTheme();phase='versus';hud();
  later(()=>{if(phase!=='versus')return;phase='play';started=Date.now();hud();if(aiTurn())think()},1900)}
 let foeName=null;const names=()=>{let me='You';try{me=localStorage.getItem('am-name')||'You'}catch(e){}if(net)return{me:netNames[net.seat]||me,foe:esc(netNames[1-net.seat]||'Friend')};return opt.foe==='ai'?{me,foe:foeName?foeName+' (AI)':['','Easy AI','Normal AI','Hard AI'][opt.level]}:{me:'Player 1',foe:'Player 2'}};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const fmt=s=>opt.minutes?`${s/60|0}:${String(Math.ceil(s)%60===0&&s%60?59:Math.floor(s%60)).padStart(2,'0')}`:'';
 const btn=(a,label,on,extra='')=>`<button data-c="${a}" class="${on?'on':''}" ${extra}>${label}</button>`;
 function plate(colour,name){const turn=st().w===(colour==='w')&&phase==='play';return`<div class="plate ${turn?'turn':''}"><span class="av ${colour}">${esc(name[0])}</span><span class="who"><b>${esc(name)}</b><small>${colour==='w'?'White':'Black'}${turn?(thinking?', thinking…':', to move'):''}</small></span><span class="time" data-clock="${colour}">${fmt(clocks[colour])}</span></div>`}
 function hud(){if(phase==='side'){const nm=foeName?foeName+' (AI)':'the computer';ui.innerHTML=`<div class="ch3-top">${btn('stand','Stand up')}<span></span><span></span></div><div class="sheet side-pick" role="dialog" aria-label="Choose your pieces"><h2>Choose your side</h2><p>You are playing ${esc(nm)}.</p><div class="row">${btn('pick:w','White',true)}${btn('pick:b','Black')}${btn('pick:r','Random')}</div></div>`;return}
  if(phase==='setup'){const group=(title,key,list)=>`<fieldset><legend>${title}</legend>${list.map(([v,l])=>btn(`o:${key}:${v}`,l,String(opt[key])===String(v),`aria-pressed="${String(opt[key])===String(v)}"`)).join('')}</fieldset>`;
   ui.innerHTML=`<div class="ch3-top">${btn('exit','Back')}<h1>Chess table</h1>${btn('sound',muted?'Sound off':'Sound on')}</div><div class="ch3-setup">${group('Opponent','foe',[['ai','Computer'],['two','2 players, 1 phone']])}${opt.foe==='ai'?group('Strength','level',[[1,'Easy'],[2,'Normal'],[3,'Hard']])+group('Your pieces','side',[['w','White'],['b','Black']]):group('Between turns','turnBoard',[[false,'Keep view'],[true,'Turn the board']])}${group('Clock','minutes',[[0,'None'],[1,'1 min'],[3,'3 min'],[5,'5 min'],[10,'10 min'],[15,'15 min']])}${group('Room','theme',Object.entries(THEMES).map(([k,v])=>[k,v.name]))}${btn('online','Play over Wi-Fi or online')}${btn('start','Sit down and play',true)}</div>`;return}
  const n=names(),me=opt.side,foe=me==='w'?'b':'w';
  if(phase==='versus'){ui.innerHTML=`<div class="versus"><div class="side">${`<span class="av ${me}">${esc(n.me[0])}</span><b>${esc(n.me)}</b>`}</div><strong>VS</strong><div class="side"><span class="av ${foe}">${esc(n.foe[0])}</span><b>${n.foe}</b></div></div>`;return}
  let over='';
  if(phase==='over'){const r=result,who=c=>c===me?n.me:n.foe;over=`<div class="sheet result" role="dialog" aria-label="Result"><h2>${r.winner==='d'?'Draw':r.mine==='w'?'Victory':r.mine==='l'?'Defeat':esc(who(r.winner))+' wins'}</h2><p>${r.text}</p><dl><dt>Time at the table</dt><dd>${r.secs/60|0}m ${r.secs%60}s</dd><dt>Moves</dt><dd>${r.moves}</dd><dt>Checks given</dt><dd>${r.checks}</dd><dt>Pieces captured</dt><dd>${captured.length}</dd>${r.gained?`<dt>XP earned</dt><dd>+${r.gained}</dd>`:''}</dl><div class="row">${net&&!net.host?'<span>The host can start a rematch</span>':btn('rematch','Rematch',true)}${btn('setup',net?'Leave room':'Change opponent')}${btn('home','Home')}</div></div>`}
  const sheets={moves:()=>{const cur=rev===null?sans.length:rev,mv=(i)=>sans[i]?`<button data-c="rev:${i+1}" class="mv ${cur===i+1?'on':''}" aria-label="Show position after ${sans[i].n}">${sans[i].n}</button>`:'';return`<h2>Moves</h2><ol class="movelist">${Array.from({length:Math.ceil(sans.length/2)},(_,r)=>`<li><i>${r+1}.</i>${mv(r*2)}${mv(r*2+1)}</li>`).join('')||'<p>No moves yet.</p>'}</ol><div class="row revnav">${btn('rev:first','⏮',false,'aria-label="Start position"')}${btn('rev:prev','◀',false,'aria-label="Previous move"')}${btn('rev:next','▶',false,'aria-label="Next move"')}${btn('rev:live','⏭',false,'aria-label="Current position"')}</div>${btn('close','Close',true)}`},
   paused:()=>`<h2>Game paused</h2><p>The clocks are stopped.</p>${btn('resume','Resume',true)}`,
   resign:()=>`<h2>Resign the game?</h2><div class="row">${btn('yes-resign','Resign',true)}${btn('close','Keep playing')}</div>`,
   draw:()=>`<h2>${st().w?'White':'Black'} offers a draw</h2><div class="row">${btn('yes-draw','Accept draw',true)}${btn('close','Decline')}</div>`,
   declined:()=>`<h2>Draw declined</h2><p>${n.foe} wants to play on.</p>${btn('close','Continue',true)}`,
   settings:()=>`<h2>Settings</h2><div class="row">${btn('sound',muted?'Sound off':'Sound on')}${btn('moves','Moves')}${btn('flip','Rotate board')}${!net?btn('undo','Undo'):''}${opt.minutes&&!net?btn('pause','Pause'):''}${btn('resign','Resign')}${btn('close','Close',true)}</div>`,
   hint:()=>`<h2>Idea</h2><p>${esc(sheet.text||'')}</p>${btn('close','Got it',true)}`,
   promo:()=>`<h2>Promote your pawn</h2><div class="row promo">${[['q','Queen','♛'],['r','Rook','♜'],['b','Bishop','♝'],['n','Knight','♞']].map(([k,l,g])=>btn('promo:'+k,`<span class="pg">${g}</span>${l}`,k==='q')).join('')}</div>${btn('close','Cancel')}`};
  const two=opt.foe==='two';
  if(inWorld){ui.innerHTML=`<div class="ch3-top">${btn('stand','Stand up')}${plate(foe,n.foe)}${btn('settings','Settings')}</div><div class="ch3-bottom">${plate(me,n.me)}<div class="tools">${btn('camera',['Seat view','Top view','Side view'][cam.view])}${net?'':btn('offer','Draw')}${net||two||opt.minutes?'':btn('hint','Idea')}${opt.minutes&&!net?btn('pause','Pause'):''}</div></div>${reviewBar()}${over||(sheet?`<div class="sheet" role="dialog">${sheets[sheet.kind]()}</div>`:'')}`;return}
  ui.innerHTML=`<div class="ch3-top">${btn('exit','Back')}${plate(foe,n.foe)}${btn('sound',muted?'Sound off':'Sound on')}</div><div class="ch3-bottom">${plate(me,n.me)}<div class="tools">${btn('moves','Moves')}${btn('camera',['Seat view','Top view','Side view'][cam.view])}${btn('flip','Rotate')}${!net?btn('undo','Undo'):''}${opt.minutes&&!net?btn('pause','Pause'):''}${net?'':btn('offer','Draw')}${btn('resign','Resign')}</div></div>${reviewBar()}${over||(sheet?`<div class="sheet" role="dialog">${sheets[sheet.kind]()}</div>`:'')}`}
 let pending=null;
 const reviewBar=()=>rev===null||phase!=='play'?'':`<div class="revbar" role="status">Viewing move ${rev} of ${sans.length}<button data-c="rev:live">Back to game</button></div>`;
 ui.onclick=e=>{const t=e.target.closest('[data-c]');if(!t)return;const[a,k,v]=t.dataset.c.split(':');sfx('tap');
  if(a==='pick'){if(phase!=='side')return;opt.side=k==='r'?(Math.random()<.5?'w':'b'):k;seat();return begin()}
  if(a==='stand'){if(inWorld&&host&&host.returnToSeat){try{host.returnToSeat()}catch(_){}setTimeout(()=>{try{host.standUp&&host.standUp()}catch(_){}},60)}else{view='games';render()}return}
  if(a==='settings'){if(phase==='play'){sheet={kind:'settings'};hud()}return}
  if(a==='hint'){if(phase!=='play'||thinking||aiTurn())return;try{const m=CH.bot(st(),2);if(m){sel=m.from;mark();sheet={kind:'hint',text:'Try '+san(st(),m)+'. The piece is selected for you.'}}}catch(_){}hud();return}
  if(a==='o'){opt[k]=k==='level'||k==='minutes'?+v:k==='turnBoard'?v==='true':v;if(k==='theme')setTheme();if(k==='side'){seat();cam.goal.theta=homeTheta()}hud();return}
  if(a==='online')return openLobby();if(a==='rematch'&&net){const o={theme:opt.theme,names:netNames};net.started=o;return net.start(o)}
  if(a==='start'||a==='rematch')return begin();
  if(a==='setup')return toSetup();
  if(a==='exit'||a==='home'){view=a==='home'?'home':'games';return render()}
  if(a==='sound'){muted=!muted;t.textContent=muted?'Sound off':'Sound on';return}
  if(a==='camera'){cam.view=(cam.view+1)%3;if(inWorld&&host&&host.setView)host.setView(cam.view);cam.goal={theta:homeTheta()+(cam.view===2?1.1:0),phi:[.6,.02,.95][cam.view]};cam.zoom=1;return hud()}
  if(a==='flip'){cam.goal.theta+=Math.PI;return}
  if(phase!=='play')return;
  if(a==='moves')sheet={kind:'moves'};else if(a==='close'){sheet=null;pending=null}else if(a==='resign')sheet={kind:'resign'};
  else if(a==='yes-resign'){if(net)net.send({k:'resign'});const loser=net?(myColour()?'w':'b'):opt.foe==='ai'?opt.side:(st().w?'w':'b');return finish(loser==='w'?'b':'w',`${loser==='w'?'White':'Black'} resigned`)}
  else if(a==='offer'){if(opt.foe==='two')sheet={kind:'draw'};else{if(thinking||aiTurn())return;const mine=CH.evaluate(st());if(mine>=60||(sans.length>60&&Math.abs(mine)<60))return finish('d','Draw agreed');sheet={kind:'declined'}}}
  else if(a==='yes-draw')return finish('d','Draw agreed');
  else if(a==='undo'){if(net||hist.length<2||moving)return;job++;thinking=false;pendingAI=null;pending=null;rev=null;
   if(opt.foe==='two'){hist.pop();sans.pop();snaps.pop()}else do{hist.pop();sans.pop();snaps.pop()}while(hist.length>1&&st().w!==myColour());
   const sn=snaps[snaps.length-1];if(opt.minutes&&sn){clocks.w=sn.w;clocks.b=sn.b}frame.at=Date.now();
   sel=-1;sheet=null;syncPieces();if(aiTurn())think()}
  else if(a==='pause'){if(net||!opt.minutes||paused)return;paused=true;sheet={kind:'paused'}}
  else if(a==='resume'){if(!paused)return;paused=false;sheet=null;frame.at=Date.now();if(pendingAI){const m=pendingAI;pendingAI=null;thinking=false;play(m);return}hud();if(aiTurn()&&!thinking)think();return}
  else if(a==='rev'){const last=sans.length;let n=rev===null?last:rev;if(k==='first')n=0;else if(k==='prev')n=Math.max(0,n-1);else if(k==='next')n=n+1;else if(k==='live')n=last;else n=Math.max(0,Math.min(last,+k));rev=n>=last?null:n;sel=-1;syncPieces()}
  else if(a==='promo'&&pending){const m=pending.find(m=>m.promo===k);pending=null;return play(m)}
  hud()};
 const ptr=new Map();let drag=null,pinch=0;
 // choose the own piece or legal square nearest the finger, so tall pieces never block the one in front
 function pick(e){const r=renderer.domElement.getBoundingClientRect(),s=st(),v=new THREE.Vector3();
  const screen=(i,h)=>{const[x,z]=sqPos(i),p=inWorld?board.localToWorld(new THREE.Vector3(x,h,z)):new THREE.Vector3(x,h,z);p.project(camera);return[r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height]};
  const targets=sel>=0?CH.moves(s).filter(m=>m.from===sel).map(m=>m.to):[],reach=Math.hypot(screen(27,0)[0]-screen(28,0)[0],screen(27,0)[1]-screen(28,0)[1])*.75;let best=-1,bd=reach;
  for(let i=0;i<64;i++){const own=s.b[i]&&CH.white(s.b[i])===s.w;if(!own&&!targets.includes(i))continue;
   const tall=!s.b[i]?[0]:s.b[i].toLowerCase()==='p'?[.1,.45]:[.2,.65];
   for(const h of tall){const[x,y]=screen(i,h),d=Math.hypot(e.clientX-x,e.clientY-y);if(d<bd){bd=d;best=i}}}
  return best}
 function tap(e){if(phase!=='play'||sheet||thinking||aiTurn()||moving||paused||rev!==null)return;const i=pick(e);if(i<0)return select(-1);const s=st(),ms=CH.moves(s).filter(m=>m.from===sel&&m.to===i);
  if(ms.length){if(ms.length>1){pending=ms;sheet={kind:'promo'};return hud()}return play(ms[0])}select(i!==sel&&s.b[i]&&CH.white(s.b[i])===s.w?i:-1)}
 const dom=renderer.domElement,oldHandlers=inWorld?{down:dom.onpointerdown,move:dom.onpointermove,up:dom.onpointerup,cancel:dom.onpointercancel,wheel:dom.onwheel}:null;
 dom.onpointerdown=e=>{if(!inWorld){try{dom.setPointerCapture(e.pointerId)}catch(_){}}ptr.set(e.pointerId,[e.clientX,e.clientY]);drag=ptr.size===1?{x:e.clientX,y:e.clientY,theta:cam.goal.theta,phi:cam.goal.phi,moved:false}:null;if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}};
 dom.onpointermove=e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=Math.max(.65,Math.min(1.5,cam.zoom*pinch/d));pinch=d;return}
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>10)drag.moved=true;if(drag.moved&&!inWorld){cam.goal.theta=drag.theta-dx*.008;cam.goal.phi=Math.max(.02,Math.min(1.15,drag.phi-dy*.006))}};
 dom.onpointerup=e=>{ptr.delete(e.pointerId);if(drag&&!drag.moved)tap(e);drag=null;pinch=0};dom.onpointercancel=e=>{ptr.delete(e.pointerId);drag=null};
 dom.onwheel=e=>{if(inWorld)return;e.preventDefault();cam.zoom=Math.max(.65,Math.min(1.5,cam.zoom*(1+e.deltaY*.001)))};
 let vw=0,vh=0;
 function frame(now){const dt=Math.min(250,now-last);last=now;
  const w=stageBox.clientWidth,h=stageBox.clientHeight;if(!inWorld&&w&&h&&(w!==vw||h!==vh)){vw=w;vh=h;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
  for(const t of tweens.slice()){t.t+=dt;const k=Math.min(1,t.t/t.ms);t.fn(k);if(k===1){const i=tweens.indexOf(t);if(i>=0)tweens.splice(i,1);t.done&&t.done()}}
  if(!inWorld){if(phase==='setup'||cam.orbit)cam.goal.theta+=dt*.00012;
  const e=1-Math.pow(.001,dt/700);cam.theta+=(cam.goal.theta-cam.theta)*e;cam.phi+=(cam.goal.phi-cam.phi)*e;
  const t=Math.tan(camera.fov*Math.PI/360),dist=Math.max(4.85/(t*camera.aspect),5.4/t)*cam.zoom*(phase==='setup'?1.2:1),phi=cam.phi;
  camera.position.set(Math.sin(cam.theta)*Math.sin(phi)*dist,Math.cos(phi)*dist,Math.cos(cam.theta)*Math.sin(phi)*dist);camera.up.set(-Math.sin(cam.theta),0,-Math.cos(cam.theta));
  if(phi>.15)camera.up.set(0,1,0);camera.lookAt(0,phase==='setup'?-2.2:0,0)}
  for(const m of marks.children)if(m.userData.pulse)m.scale.setScalar(1+Math.sin(now/170)*.09);
  if(sitter&&!inWorld){sitter.position.y=.35+Math.sin(now/900)*.04;sitter.userData.head.rotation.x=thinking?.28+Math.sin(now/400)*.05:.12;sitter.userData.head.rotation.y=Math.sin(now/1700)*(thinking?.25:.08);sitter.visible=cam.phi>.35}
  if(phase==='play'&&opt.minutes&&!paused){const c=st().w?'w':'b';const before=Math.ceil(clocks[c]);clocks[c]=Math.max(0,clocks[c]-(Date.now()-(frame.at||Date.now()))/1000);if(Math.ceil(clocks[c])<before&&clocks[c]<=10)sfx('shot');const out=ui.querySelector(`[data-clock="${c}"]`);if(out)out.textContent=fmt(clocks[c]);
    if(!clocks[c]){const other=c==='w'?'b':'w',bare=st().b.filter(p=>p&&CH.white(p)===(other==='w')).length===1;finish(bare?'d':other,bare?'Time ran out, but a lone king cannot win':`${c==='w'?'White':'Black'} ran out of time`)}}
  frame.at=Date.now();if(!inWorld)renderer.render(scene,camera);raf=requestAnimationFrame(frame)}
 const vis=()=>{if(document.hidden&&phase==='play'&&opt.minutes&&!net&&!paused&&!over_()){paused=true;sheet={kind:'paused'};hud()}};const over_=()=>phase==='over';document.addEventListener('visibilitychange',vis);
 setTheme();cam.theta=cam.goal.theta=homeTheta();hud();raf=requestAnimationFrame(frame);
 {const ai=window.amAI;if(ai){opt.level={easy:1,normal:2,hard:3}[ai.level]||2;window.amAI=null}const en=window.amChessEntry;window.amChessEntry=null;if(en==='quick'){opt.foe='ai';opt.minutes=0;if(inWorld){foeName=ai?ai.name:null;phase='side';hud()}else begin()}else if(en==='friend'||en==='private')openLobby()}
 el._chess={room:()=>net,square(i){const[x,z]=sqPos(i),v=inWorld?board.localToWorld(new THREE.Vector3(x,.05,z)):new THREE.Vector3(x,.05,z);v.project(camera);const r=dom.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},state:()=>hist&&st(),phase:()=>phase,dbg:(x,y)=>({sel,sheet,moving,thinking,aiTurn:aiTurn(),theta:cam.theta,goal:cam.goal.theta,at:document.elementFromPoint(x,y).tagName+"."+document.elementFromPoint(x,y).className}),busy:()=>moving||thinking,moves:()=>sans&&sans.map(x=>x.n),clocks:()=>clocks&&{...clocks},snaps:()=>snaps.map(x=>({...x})),rev:()=>rev,paused:()=>paused,sheet:()=>sheet&&sheet.kind,setClock:(c,v)=>{if(clocks)clocks[c]=v},hist:()=>hist&&hist.length,histBoard:n=>hist&&hist[n].b.join(','),shown:()=>{const b=Array(64).fill('');for(const k in pieces)b[k]=pieces[k].userData.code;return b.join(',')},setFen:f=>{hist=[CH.start(f)];sans=[];snaps=[{...clocks}];rev=null;sel=-1;pending=null;sheet=null;syncPieces();hud();if(aiTurn())think()}};
 return()=>{document.removeEventListener('visibilitychange',vis);document.body.classList.remove('am-inworld');closeLobby&&closeLobby();net&&net.leave();cancelAnimationFrame(raf);timers.forEach(clearTimeout);job++;if(worker)worker.terminate();if(inWorld){marks.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m&&m.dispose())});const usedMaterials=new Set();board.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m&&usedMaterials.add(m))});usedMaterials.forEach(m=>m.dispose());board.parent&&board.parent.remove(board);marks.parent&&marks.parent.remove(marks);dom.onpointerdown=oldHandlers.down;dom.onpointermove=oldHandlers.move;dom.onpointerup=oldHandlers.up;dom.onpointercancel=oldHandlers.cancel;dom.onwheel=oldHandlers.wheel;window.amActiveGameHost=null}else{renderer.dispose();renderer.forceContextLoss();document.body.classList.remove('immersive')}delete el._chess}}

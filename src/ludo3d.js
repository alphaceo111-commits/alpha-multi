/*LUDO3D*/
const LR={ // rules with options, built on the shared track data in LU
 defaults:{enter:'6',threeSixes:true,captureBonus:true,homeBonus:true,safeStars:true},
 safe(sq,o){return sq%13===0||(o.safeStars&&sq%13===8)},
 options(t,p,die,o){return[0,1,2,3].filter(i=>{const n=t[p][i];return n===-1?die===6||(o.enter==='1or6'&&die===1):n+die<=56})},
 move(t,p,i,die,o){const n=t[p][i]===-1?0:t[p][i]+die;t[p][i]=n;const captured=[];
  if(n<=50){const sq=LU.square(p,n);if(!LR.safe(sq,o))for(let q=0;q<4;q++)if(q!==p)t[q].forEach((m,j)=>{if(m>=0&&m<=50&&LU.square(q,m)===sq){t[q][j]=-1;captured.push([q,j,m])}})}
  return{captured,finished:n===56,again:die===6||(o.captureBonus&&captured.length>0)||(o.homeBonus&&n===56)}},
 // chance an opponent can land on this track square next turn
 danger(t,p,n,o){if(n<0||n>50)return 0;const sq=LU.square(p,n);if(LR.safe(sq,o))return 0;let d=0;for(let q=0;q<4;q++)if(q!==p)for(const m of t[q]){if(m>=0&&m<=50){const gap=(sq-LU.square(q,m)+52)%52;if(gap>=1&&gap<=6&&m+gap<=50)d++}}return d},
 bot(t,p,die,o,smart){const list=LR.options(t,p,die,o);if(!smart)return list[Math.random()*list.length|0];let best,bv=-1e9;
  for(const i of list){const c=t.map(a=>a.slice()),from=c[p][i],r=LR.move(c,p,i,die,o),n=c[p][i];let v=n*.6+r.captured.reduce((s,x)=>s+60+x[2],0)+(r.finished?70:0)+(from===-1?45:0)+(n>50&&from<=50?30:0)+(n>=0&&n<=50&&LR.safe(LU.square(p,n),o)?18:0)-LR.danger(c,p,n,o)*(25+n*.5)+LR.danger(t,p,from,o)*(20+Math.max(0,from)*.5);if(v>bv){bv=v;best=i}}return best},
 progress:a=>Math.round(a.reduce((s,n)=>s+(n<0?0:n+1),0)/(4*57)*100)};
const LTHEMES={
 wood:{name:'Classic wood',path:'#f3dfb8',line:'#7a5230',edge:'#5a3418',base:'#fff3d8',col:['#c8372d','#238a4c','#e0a100','#2563b8'],table:0x2a170c,bg:0x120b07,metal:.05,rough:.5,wood:true},
 marble:{name:'Marble',path:'#eeeef0',line:'#9a9aa8',edge:'#2a2d38',base:'#fafafc',col:['#a8243b','#0f7a62','#c79316','#27479c'],table:0x15171f,bg:0x0a0b10,metal:.2,rough:.18,veins:true},
 neon:{name:'Neon',path:'#101736',line:'#37e0ff',edge:'#070a18',base:'#0a0f24',col:['#ff3d7f','#2dffa0','#ffe23d','#3da5ff'],table:0x060817,bg:0x02030a,metal:.45,rough:.3,glow:true},
 candy:{name:'Candy',path:'#fff4fb',line:'#f3a6d1',edge:'#ff8fc2',base:'#ffffff',col:['#ff5d73','#33cf8e','#ffc53d','#4cb8ff'],table:0x6d3f8f,bg:0x2c1842,metal:.05,rough:.22},
 gold:{name:'Royal gold',path:'#f7ecd0',line:'#b08a2e',edge:'#8a6a1c',base:'#fff8e4',col:['#8e1b2c','#14563c','#b97f00','#1d2f6f'],table:0x2b0d14,bg:0x15070b,metal:.55,rough:.28}};
const YARDS=[[0,0],[0,9],[9,9],[9,0]],YARD_SPOT=[[1.75,1.75],[1.75,3.25],[3.25,1.75],[3.25,3.25]];
function ludoTexture(th,o){const S=1020,u=S/15,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 g.fillStyle=th.path;g.fillRect(0,0,S,S);
 const cell=(r,cc,fill)=>{g.fillStyle=fill;g.fillRect(cc*u,r*u,u,u);g.strokeStyle=th.line;g.lineWidth=th.glow?3:2.5;g.strokeRect(cc*u+1,r*u+1,u-2,u-2)};
 LU.track.forEach(([r,cc],i)=>{cell(r,cc,i%13===0?th.col[i/13]:th.path);if(i%13===8&&o.safeStars){g.fillStyle=th.line;g.font=`${u*.75}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('★︎',cc*u+u/2,r*u+u/2+3)}if(i%13===0){g.fillStyle='#fff';g.font=`${u*.7}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('★︎',cc*u+u/2,r*u+u/2+3)}});
 LU.home.forEach((l,p)=>l.forEach(([r,cc])=>cell(r,cc,th.col[p])));
 YARDS.forEach(([r,cc],p)=>{g.fillStyle=th.col[p];g.fillRect(cc*u,r*u,6*u,6*u);g.fillStyle=th.base;g.beginPath();g.arc((cc+3)*u,(r+3)*u,2.35*u,0,7);g.fill();g.lineWidth=8;g.strokeStyle=th.line;g.stroke();
  for(const[dr,dc]of YARD_SPOT){g.fillStyle=th.col[p];g.beginPath();g.arc((cc+dc+.5)*u,(r+dr+.5)*u,.55*u,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#0004';g.stroke()}});
 const mid=7.5*u,a=6*u,b=9*u;[[[a,a],[a,b],th.col[0]],[[a,a],[b,a],th.col[1]],[[b,a],[b,b],th.col[2]],[[a,b],[b,b],th.col[3]]].forEach(([p,q,col])=>{g.fillStyle=col;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineTo(mid,mid);g.closePath();g.fill();g.strokeStyle=th.line;g.lineWidth=3;g.stroke()});
 if(th.wood)for(let i=0;i<260;i++){g.strokeStyle=`rgba(90,45,10,${.04+R()*.08})`;g.lineWidth=1+R()*3;const y=R()*S;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(S*.3,y+R()*30-15,S*.6,y+R()*30-15,S,y+R()*24-12);g.stroke()}
 if(th.veins)for(let i=0;i<70;i++){g.strokeStyle=`rgba(70,75,100,${.08+R()*.12})`;g.lineWidth=.5+R()*2;let x=R()*S,y=R()*S;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=R()*90-30;y+=R()*90-45;g.lineTo(x,y)}g.stroke()}
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t}
const FACES=[3,4,1,6,2,5],FACE_NORMALS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function makeDie(){const mats=FACES.map(v=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,128,128);g.strokeStyle='#d8cdb4';g.lineWidth=8;g.strokeRect(4,4,120,120);g.fillStyle=v===1?'#c0262d':'#17151a';
  for(const i of[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][v-1]){g.beginPath();g.arc(30+(i%3)*34,30+(i/3|0)*34,v===1?20:13,0,7);g.fill()}
  return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.25})});
 const d=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.35,1.35),mats);d.castShadow=true;return d}
function dieOrientation(v,yaw){const n=new THREE.Vector3(...FACE_NORMALS[FACES.indexOf(v)]),q=new THREE.Quaternion().setFromUnitVectors(n,new THREE.Vector3(0,1,0));return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw).multiply(q)}
function makeToken(color,th){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,roughness:.2,metalness:th.metal});if(th.glow)m.emissive.set(color).multiplyScalar(.35);
 const body=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.37,0],[.38,.1],[.3,.16],[.18,.3],[.1,.62],[.17,.68],[0,.7]].map(p=>new THREE.Vector2(...p)),28),m),head=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),m);head.position.y=.84;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.35,.035,8,32),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.6}));rim.rotation.x=Math.PI/2;rim.position.y=.09;
 for(const x of[body,head,rim]){x.castShadow=x.receiveShadow=true;g.add(x)}return g}
function ludo3dGame(el,host){
 const inWorld=!!(host&&host.kind==='alpha-city-table-host'&&host.scene&&host.camera&&host.renderer&&host.table&&host.tableId&&window.AlphaLudoCenter);
 let renderer=inWorld?host.renderer:null;
 if(!inWorld){try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){el.innerHTML='<p>3D is not available on this device, so this is the flat board.</p><div></div>';return ludoGame(el.lastChild)}document.body.classList.add('immersive');renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding}
 el.innerHTML='<div class="ch3"><div class="ch3-view"></div><div class="ch3-ui"></div></div>';const wrap=el.firstChild,box=wrap.firstChild,ui=wrap.lastChild,dom=renderer.domElement;
 if(!inWorld){box.appendChild(dom);dom.setAttribute('aria-label','3D Ludo board')}else{wrap.style.position='absolute';wrap.style.inset='0';wrap.style.background='transparent';wrap.style.pointerEvents='none';box.style.display='none';ui.style.pointerEvents='none'}
 const scene=inWorld?host.scene:new THREE.Scene(),camera=inWorld?host.camera:new THREE.PerspectiveCamera(38,1,.1,200),stage=new THREE.Group(),pieces=new THREE.Group(),marks=new THREE.Group(),sparks=new THREE.Group();scene.add(stage,pieces,marks,sparks);if(inWorld)pieces.visible=false;
 let opt={players:4,humans:1,smart:true,theme:'wood',rules:{...LR.defaults}};try{const s=JSON.parse(localStorage.getItem('am-ludo'));if(s)opt={...opt,...s,rules:{...opt.rules,...s.rules}}}catch(e){}
 let t=LU.fresh(),seats=[0,1,2,3],turn=0,die=1,sixes=0,phase='setup',step='roll',msg='',sheet=null,started=0,result=null,log={captures:[0,0,0,0]},tokens=[],tweens=[],timers=[],raf,last=performance.now(),speed=1,job=0;
 const cam={theta:0,phi:.55,zoom:1,goal:{theta:0,phi:.55},top:false};
 if(!inWorld){const hemi=new THREE.HemisphereLight(0xffffff,0x222233,.62),sun=new THREE.DirectionalLight(0xfff2dc,.72);sun.position.set(-8,18,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.bias=-.0006;const rim=new THREE.PointLight(0x7d8cff,.35,60);rim.position.set(12,6,-12);scene.add(hemi,sun,rim)}
 const die3=makeDie(),rest=new THREE.Vector3(0,1.2,0);scene.add(die3);die3.position.copy(rest);die3.quaternion.copy(dieOrientation(6,.4));if(inWorld)die3.visible=false;
 const oldHandlers=inWorld?{down:dom.onpointerdown,move:dom.onpointermove,up:dom.onpointerup,cancel:dom.onpointercancel}:null;
 const hostApi=inWorld?window.AlphaLudoCenter:null,hostTable=inWorld?host.table:null;
 function hostWorld(x,z,y){if(!inWorld)return new THREE.Vector3(x,y||0,z);const row=Math.max(0,Math.min(14,Math.round(z+7))),col=Math.max(0,Math.min(14,Math.round(x+7))),p=hostApi.cellToWorld(host.tableId,row,col);if(!p)return new THREE.Vector3(hostTable.position.x,hostTable.board.center.y+.05,hostTable.position.z);const sc=hostTable.board.cellSize||.32,dx=(x+7-col)*sc,dz=(z+7-row)*sc,c=Math.cos(hostTable.rotationY||0),sn=Math.sin(hostTable.rotationY||0);return new THREE.Vector3(p.x+dx*c+dz*sn,p.y+(y||.03),p.z-dx*sn+dz*c)}
 const names=['Red','Green','Yellow','Blue'];let me='You';try{me=localStorage.getItem('am-name')||'You'}catch(e){}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 // with 2 players, opposite colours sit down; the first seats are people
 const seatList=()=>opt.players===2?[0,2]:opt.players===3?[0,1,2]:[0,1,2,3];
 const humanSeats=()=>{const s=seatList();return opt.humans===2&&s.length===4?[0,2]:s.slice(0,opt.humans)};
 // in a room each colour belongs to one phone; a colour whose phone has gone is played by the host's AI
 let net=null,owner={},gone={},queue=[],roomNames={},closeLobby=null;
 const isBot=p=>net?!!gone[p]:!humanSeats().includes(p);
 const mineTurn=p=>net?!gone[p]&&owner[p]===net.seat:!isBot(p);
 const label=p=>net?(gone[p]?names[p]+' AI':roomNames[p]||names[p]):isBot(p)?names[p]+' AI':opt.humans===1?me:names[p];
 const later=(f,ms)=>{const mine=job,id=setTimeout(()=>{if(mine===job)f()},ms/speed);timers.push(id)};
 const tween=(ms,fn,done)=>tweens.push({t:0,ms:ms/speed,fn,done});
 function buildStage(){if(inWorld){stage.clear();return}const th=LTHEMES[opt.theme];stage.clear();scene.background=new THREE.Color(th.bg);scene.fog=new THREE.Fog(th.bg,50,110);
  const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;stage.add(m);return m},std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:th.rough,metalness:th.metal,...o});
  const side=std(new THREE.Color(th.edge)),top=new THREE.MeshStandardMaterial({map:ludoTexture(th,opt.rules),roughness:th.rough,metalness:th.metal*.4});if(th.glow){top.emissive=new THREE.Color(0x333344);top.emissiveMap=top.map;top.emissive.set(0x777777)}
  add(new THREE.BoxGeometry(15,.5,15),[side,side,top,side,side,side],0,-.25,0);
  for(const[w,d,x,z]of[[16.2,.6,0,-7.8],[16.2,.6,0,7.8],[.6,15,-7.8,0],[.6,15,7.8,0]])add(new THREE.BoxGeometry(w,.8,d),side,x,-.2,z).castShadow=true;
  YARDS.forEach(([r,c],p)=>{const ring=add(new THREE.TorusGeometry(2.4,.16,10,48),std(new THREE.Color(th.col[p])),c-4,.08,r-4);ring.rotation.x=Math.PI/2});
  add(new THREE.CylinderGeometry(14.5,14.5,.8,48),new THREE.MeshStandardMaterial({color:th.table,roughness:.45,metalness:th.metal*.5}),0,-1.1,0);
  add(new THREE.CylinderGeometry(2,3.4,9,24),std(th.table),0,-6,0);const floor=add(new THREE.PlaneGeometry(220,220),new THREE.MeshStandardMaterial({color:th.bg,roughness:.9}),0,-10.5,0);floor.rotation.x=-Math.PI/2;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;add(new THREE.SphereGeometry(.45,12,10),new THREE.MeshBasicMaterial({color:th.col[i%4]}),Math.cos(a)*26,2+(i%3)*2,Math.sin(a)*26)}}
 function cellOf(p,i,n){if(n===-1){const[r,c]=YARDS[p],[dr,dc]=YARD_SPOT[i];return[c+dc-7,r+dr-7]}
  if(n<=50){const[r,c]=LU.track[LU.square(p,n)];return[c-7,r-7]}if(n<56){const[r,c]=LU.home[p][n-51];return[c-7,r-7]}
  const o=[[-1,0],[0,-1],[1,0],[0,1]][p],k=(i-1.5)*.42;return[o[0]*.95+(o[0]?0:k),o[1]*.95+(o[1]?0:k)]}
 // tokens sharing a square shrink and stand side by side
 function layout(){const at={};for(const p of seats)for(let i=0;i<4;i++){const n=t[p][i];if(n<0||n===56){const[x,z]=cellOf(p,i,n),m=tokens[p][i];m.position.set(x,0,z);m.scale.setScalar(n===56?.62:1);continue}const[x,z]=cellOf(p,i,n),k=x+','+z;(at[k]=at[k]||[]).push({p,i,x,z})}
  for(const list of Object.values(at))list.forEach((q,k)=>{const m=tokens[q.p][q.i],many=list.length>1,off=many?[[-.23,-.23],[.23,.23],[.23,-.23],[-.23,.23]][k%4]:[0,0];m.position.set(q.x+off[0],0,q.z+off[1]);m.scale.setScalar(many?.62:.92)});
  syncHostTokens()}
 function syncHostTokens(){if(!inWorld)return;for(const p of seats)for(let i=0;i<4;i++){const q=hostWorld(tokens[p][i].position.x,tokens[p][i].position.z,.045);hostApi.moveToken(host.tableId,['red','green','yellow','blue'][p],i,q)}}
 function buildTokens(){pieces.clear();const th=LTHEMES[opt.theme];tokens=[[],[],[],[]];for(const p of seats)for(let i=0;i<4;i++){const m=makeToken(th.col[p],th);tokens[p][i]=m;pieces.add(m)}layout()}
 const movable=()=>step==='pick'&&mineTurn(turn)?LR.options(t,turn,die,opt.rules):[];
 function mark(){marks.clear();if(phase!=='play')return;for(const i of movable()){const m=tokens[turn][i],r=new THREE.Mesh(new THREE.RingGeometry(.4,.55,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.copy(hostWorld(m.position.x,m.position.z,.07));marks.add(r);
   const n=t[turn][i],to=n<0?0:n+die,[x,z]=cellOf(turn,i,to),d=new THREE.Mesh(new THREE.CircleGeometry(.22,24),new THREE.MeshBasicMaterial({color:LTHEMES[opt.theme].col[turn],transparent:true,opacity:.9,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.copy(hostWorld(x,z,.08));marks.add(d)}}
 function burst(x,z,color,n){for(let k=0;k<n;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),new THREE.MeshBasicMaterial({color:k%3?color:0xffffff,transparent:true}));m.position.copy(hostWorld(x,z,.4));const a=Math.random()*7,v=1+Math.random()*3;m.userData={v:new THREE.Vector3(Math.cos(a)*v,3+Math.random()*5,Math.sin(a)*v),life:900+Math.random()*500};sparks.add(m)}}
 function save(){if(net)return;try{if(phase==='play')localStorage.setItem('am-ludo-game',JSON.stringify({t,seats,turn,die,sixes,step,msg,log,opt,secs:(Date.now()-started)/1000}));else if(phase==='over')localStorage.removeItem('am-ludo-game')}catch(e){}}
 const saved=()=>{try{return JSON.parse(localStorage.getItem('am-ludo-game'))}catch(e){return null}};
 function begin(resume,online){job++;tweens=[];sparks.clear();sheet=null;result=null;cam.goal={theta:0,phi:cam.top?.02:.55};cam.zoom=1;
  if(resume){opt=resume.opt;t=resume.t;seats=resume.seats;turn=resume.turn;die=resume.die;sixes=resume.sixes;step=resume.step==='pick'?'pick':'roll';msg=resume.msg;log=resume.log;started=Date.now()-resume.secs*1000}
  else{try{localStorage.setItem('am-ludo',JSON.stringify(opt))}catch(e){}t=LU.fresh();seats=online||seatList();turn=seats[0];sixes=0;step='roll';die=6;log={captures:[0,0,0,0]};msg=opt.rules.enter==='6'?'Roll a 6 to bring a token out':'Roll a 1 or 6 to bring a token out';started=Date.now()}
  phase='play';buildStage();buildTokens();die3.position.copy(rest);die3.quaternion.copy(dieOrientation(die,.4));hud();mark();auto()}
 function auto(){save();if(phase!=='play'||(sheet&&!net))return;if(isBot(turn)&&(!net||net.host)){if(step==='roll')later(askRoll,550);else if(step==='pick')later(()=>askPick(LR.bot(t,turn,die,opt.rules,opt.smart)),500)}drain()}
 // the host phone throws the die and checks every move; the others ask and then watch
 function askRoll(){if(phase!=='play'||step!=='roll')return;if(!net)return roll();if(net.host){const d=1+(Math.random()*6|0);net.send({k:'rolled',d});roll(d)}else if(mineTurn(turn))net.send({k:'roll'})}
 function askPick(i){if(phase!=='play'||step!=='pick'||!LR.options(t,turn,die,opt.rules).includes(i))return;if(!net)return choose(i);if(net.host){net.send({k:'move',i});choose(i)}else if(mineTurn(turn))net.send({k:'pick',i})}
 function drain(){if(!net||net.host||phase!=='play')return;const d=queue[0];if(!d)return;if(d.k==='rolled'&&step==='roll'){queue.shift();roll(d.d)}else if(d.k==='move'&&step==='pick'){queue.shift();choose(d.i)}}
 function netData(d,seat){if(!d||!net)return;if(net.host){if(owner[turn]!==seat||gone[turn])return;if(d.k==='roll')askRoll();else if(d.k==='pick')askPick(d.i)}else if(d.k==='bot'){gone=d.gone;msg='A player left. The AI is taking over';hud()}else{queue.push(d);drain()}}
 function netStart(o){opt.theme=o.theme;opt.rules=o.rules;opt.smart=true;owner={};gone={};queue=[];roomNames={};o.seats.forEach((p,i)=>{owner[p]=o.players[i].seat;roomNames[p]=o.players[i].name});begin(null,o.seats)}
 function openLobby(){phase='lobby';closeLobby=netLobby(ui,{game:'ludo',title:'Ludo room',max:4,name:me,
   options:players=>({seats:players.length===2?[0,2]:players.length===3?[0,1,2]:[0,1,2,3],players:players.map(p=>({seat:p.seat,name:p.name})).sort((a,b)=>a.seat-b.seat),theme:opt.theme,rules:opt.rules}),
   onStart:(r,o)=>{net=r;netStart(o);r.cb.start=netStart;r.cb.data=netData;
     r.cb.gone=seat=>{for(const p of seats)if(owner[p]===seat)gone[p]=1;msg='A player left. The AI is taking over';r.send({k:'bot',gone});hud();auto()};
     r.cb.back=()=>{};
     r.cb.error=why=>{net=null;toSetup();const n=document.createElement('p');n.className='net-status';n.textContent=why;ui.querySelector('.ch3-setup')?.prepend(n)}},
   onBack:()=>{phase='setup';hud()}})}
 function toSetup(){if(net){net.leave();net=null}job++;tweens=[];phase='setup';result=null;sheet=null;marks.clear();sparks.clear();t=LU.fresh();seats=seatList();buildTokens();hud()}
 function nextTurn(){turn=seats[(seats.indexOf(turn)+1)%seats.length];sixes=0}
 // throw the die: it arcs, bounces on the board and settles showing the result
 function roll(forced){if(phase!=='play'||step!=='roll'||(sheet&&!net))return;step='rolling';die=forced||1+(Math.random()*6|0);sfx('dice');hud();
  const from=new THREE.Vector3((Math.random()-.5)*7,2,5.5),to=new THREE.Vector3((Math.random()-.5)*3,.68,(Math.random()-.5)*3),spin=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),end=dieOrientation(die,Math.random()*6);let hits=0;
  tween(1100,k=>{die3.position.lerpVectors(from,to,1-Math.pow(1-k,2));const seg=k<.5?[0,.5,5]:k<.78?[.5,.78,1.8]:k<.92?[.78,.92,.6]:null;if(seg){const u=(k-seg[0])/(seg[1]-seg[0]);die3.position.y=.68+seg[2]*4*u*(1-u)}else die3.position.y=.68;
    const bounced=k>=.92?3:k>=.78?2:k>=.5?1:0;if(bounced>hits){hits=bounced;knock(bounced===1?'capture':'move');buzz(15)}
    const q=new THREE.Quaternion().setFromAxisAngle(spin,(1-k)*(1-k)*16);die3.quaternion.copy(q.multiply(end))},rolled)}
 function rolled(){die3.quaternion.normalize();const who=label(turn);sixes=die===6?sixes+1:0;
  if(opt.rules.threeSixes&&sixes===3){msg=`${who}: three sixes, turn lost`;nextTurn();step='roll';hud();return later(auto,800)}
  const list=LR.options(t,turn,die,opt.rules);
  if(!list.length){msg=`${who} rolled ${die}. No move`;if(die!==6)nextTurn();step='roll';hud();return later(auto,800)}
  step='pick';msg=`${who} rolled ${die}`;hud();mark();
  if(mineTurn(turn)&&new Set(list.map(i=>t[turn][i])).size===1)later(()=>askPick(list[0]),450);auto()}
 function choose(i){if(phase!=='play'||step!=='pick'||(sheet&&!net)||!LR.options(t,turn,die,opt.rules).includes(i))return;step='moving';marks.clear();hud();
  const p=turn,m=tokens[p][i],from=t[p][i],to=from<0?0:from+die,path=[];if(from<0)path.push(0);else for(let n=from+1;n<=to;n++)path.push(n);m.scale.setScalar(.92);
  const hop=k=>{if(k>=path.length)return land(p,i,from);const a=m.position.clone(),[x,z]=cellOf(p,i,path[k]),high=from<0?3.2:.8;
   tween(from<0?480:170,u=>m.position.set(a.x+(x-a.x)*u,Math.sin(u*Math.PI)*high,a.z+(z-a.z)*u),()=>{knock('move');hop(k+1)})};hop(0)}
 function land(p,i,from){const before=t.map(a=>a.slice()),r=LR.move(t,p,i,die,opt.rules),n=t[p][i],m=tokens[p][i],[x,z]=cellOf(p,i,n),col=LTHEMES[opt.theme].col[p];
  tween(160,u=>m.position.y=Math.sin(u*Math.PI)*.35);
  if(r.captured.length){log.captures[p]+=r.captured.length;msg=`${label(p)} captured ${label(r.captured[0][0])}`;sfx('boom');buzz(70);burst(x,z,LTHEMES[opt.theme].col[r.captured[0][0]],26);
   for(const[q,j]of r.captured){const v=tokens[q][j],a=v.position.clone(),[hx,hz]=cellOf(q,j,-1);tween(700,u=>{v.position.set(a.x+(hx-a.x)*u,Math.sin(u*Math.PI)*4.5,a.z+(hz-a.z)*u);v.rotation.z=u*Math.PI*4},()=>v.rotation.z=0)}}
  else if(r.finished){msg=`${label(p)} brought a token home`;sfx('good');burst(0,0,col,40)}
  else if(n<=50&&LR.safe(LU.square(p,n),opt.rules)&&from>=0){burst(x,z,0xffffff,8)}
  later(()=>{layout();if(LU.won(t,p))return finish(p);
   if(r.again){if(die!==6)sixes=0;msg+=msg.includes('rolled')?'. Roll again':', and rolls again'}else nextTurn();step='roll';hud();auto()},r.captured.length?760:220)}
 function finish(winner){phase='over';step='done';save();const ranking=seats.slice().sort((a,b)=>a===winner?-1:b===winner?1:LR.progress(t[b])-LR.progress(t[a]));
  const mine=net?(owner[winner]===net.seat?'w':'l'):opt.humans===1?(winner===humanSeats()[0]?'w':'l'):null;let gained=0;
  if(mine){try{const r=JSON.parse(localStorage.getItem('am-ludo-record'))||{w:0,l:0,d:0};r[mine]++;localStorage.setItem('am-ludo-record',JSON.stringify(r))}catch(e){}gained=mine==='w'?60:10;reward(gained);try{matchDone('ludo',mine==='w')}catch(e){}}
  result={winner,ranking,gained,secs:Math.round((Date.now()-started)/1000)};sfx(mine==='l'?'lose':'win');if(mine!=='l')confetti();for(let k=0;k<4;k++)later(()=>burst((Math.random()-.5)*8,(Math.random()-.5)*8,LTHEMES[opt.theme].col[winner],40),k*350);cam.goal.phi=.75;hud()}
 const btn=(a,text,on,extra='')=>`<button data-l="${a}" class="${on?'on':''}" ${extra}>${text}</button>`;
 function badge(p){if(!seats.includes(p))return'<span></span>';const th=LTHEMES[opt.theme],home=t[p].filter(n=>n===56).length,active=turn===p&&phase==='play';
  return`<div class="seat ${active?'turn':''}" style="--c:${th.col[p]}"><span class="av">${esc(label(p)[0])}</span><span class="who"><b>${esc(label(p))}</b><small>${home}/4 home, ${LR.progress(t[p])}%</small></span></div>`}
 function hud(){{const a=window.amAI;if(a){opt.smart=a.level!=='easy';window.amAI=null}}const top=`<div class="ch3-top">${btn('exit','Back')}${phase==='setup'?'<h1>Ludo table</h1>':'<span></span>'}${btn('sound',muted?'Sound off':'Sound on')}</div>`;
  if(phase==='setup'){const group=(title,key,list,from=opt)=>`<fieldset><legend>${title}</legend>${list.map(([v,l])=>btn(`o:${key}:${v}`,l,String(from[key])===String(v),`aria-pressed="${String(from[key])===String(v)}"`)).join('')}</fieldset>`;const s=saved();
   ui.innerHTML=`${top}<div class="ch3-setup">${s?btn('resume','Resume your saved game'):''}${group('Players at the board','players',[[2,'2'],[3,'3'],[4,'4']])}${group('People on this phone (AI takes the other seats)','humans',Array.from({length:opt.players+1},(_,i)=>[i,i?String(i):'Watch AI']))}${group('AI skill','smart',[[false,'Easy'],[true,'Smart']])}${group('Board','theme',Object.entries(LTHEMES).map(([k,v])=>[k,v.name]))}
    <details ${sheet?'open':''}><summary>House rules</summary>${group('Leave base with','enter',[['6','6'],['1or6','1 or 6']],opt.rules)}${group('Three sixes lose the turn','threeSixes',[[true,'Yes'],[false,'No']],opt.rules)}${group('Capture gives another roll','captureBonus',[[true,'Yes'],[false,'No']],opt.rules)}${group('Reaching home gives another roll','homeBonus',[[true,'Yes'],[false,'No']],opt.rules)}${group('Star squares are safe','safeStars',[[true,'Yes'],[false,'No']],opt.rules)}</details>${btn('online','Play over Wi-Fi or online')}${btn('start','Start new game',true)}</div>`;return}
  const human=mineTurn(turn)&&phase==='play';
  let over='';if(result){over=`<div class="sheet result" role="dialog" aria-label="Result"><h2>${esc(label(result.winner))} wins</h2><ol class="rank">${result.ranking.map(p=>`<li style="--c:${LTHEMES[opt.theme].col[p]}"><b>${esc(label(p))}</b><span>${LR.progress(t[p])}%, ${log.captures[p]} captures</span></li>`).join('')}</ol><p>Match time ${result.secs/60|0}m ${result.secs%60}s${result.gained?`. You earned ${result.gained} XP`:''}</p><div class="row">${net&&!net.host?'<span>The host can start a rematch</span>':btn('rematch','Rematch',true)}${btn('setup',net?'Leave room':'Change setup')}${btn('home','Home')}</div></div>`}
  const sheets={leave:`<h2>Leave the table?</h2><p>${net?'The AI will take your colour.':'Your game is saved. You can resume it later.'}</p><div class="row">${btn('leave','Leave',true)}${btn('close','Keep playing')}</div>`};
  ui.innerHTML=`${top}<div class="seats upper">${badge(0)}${badge(1)}</div><div class="ludo-bottom"><div class="status" aria-live="polite">${esc(msg)}</div><div class="seats">${badge(3)}${badge(2)}</div><div class="tools">${btn('roll',step==='roll'?(human?'Roll dice':net&&!gone[turn]?'Waiting for '+esc(label(turn)):'AI is rolling'):step==='pick'?(human?'Tap a ringed token':net&&!gone[turn]?esc(label(turn))+' is choosing':'AI is choosing'):step==='rolling'?'Rolling':'Moving',true,human&&step==='roll'?'':'disabled')}${btn('camera',cam.top?'Table view':'Top view')}${btn('new',net?'Leave room':'New game')}</div></div>${over||(sheet?`<div class="sheet" role="dialog">${sheets[sheet]}</div>`:'')}`}
 ui.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const[a,k,v]=b.dataset.l.split(':');sfx('tap');
  if(a==='o'){const rule=k in opt.rules,target=rule?opt.rules:opt;target[k]=k==='players'||k==='humans'?+v:k==='theme'||k==='enter'?v:v==='true';opt.humans=Math.min(opt.humans,opt.players);sheet=rule?'rules':null;
   seats=seatList();t=LU.fresh();buildStage();buildTokens();const scroll=ui.querySelector('.ch3-setup').scrollTop;hud();ui.querySelector('.ch3-setup').scrollTop=scroll;return}
  if(a==='online')return openLobby();if(a==='rematch'&&net){const o={seats,players:seats.map(p=>({seat:owner[p],name:roomNames[p]})),theme:opt.theme,rules:opt.rules};net.started=o;return net.start(o)}
  if(a==='start'||a==='rematch')return begin();if(a==='resume')return begin(saved());
  if(a==='setup'||a==='new')return toSetup();
  if(a==='sound'){muted=!muted;b.textContent=muted?'Sound off':'Sound on';return}
  if(a==='home'||a==='leave'){view=a==='home'?'home':'games';return render()}
  if(a==='exit'){if(phase!=='play'){view='games';return render()}sheet='leave';if(!net)job++;return hud()}
  if(a==='close'&&net){sheet=null;return hud()}
  if(a==='close'){sheet=null;job++;tweens=[];if(step==='rolling'||step==='moving')step='roll';layout();die3.position.copy(rest);hud();mark();return auto()}
  if(a==='camera'){cam.top=!cam.top;cam.goal={theta:0,phi:cam.top?.02:.55};cam.zoom=1;return hud()}
  if(a==='roll'&&mineTurn(turn))askRoll()};
 const ptr=new Map();let drag=null,pinch=0;
 function tap(e){if(phase!=='play'||!mineTurn(turn)||sheet)return;const r=dom.getBoundingClientRect(),near=(pos,lift,worldPos)=>{const p=inWorld?(worldPos?pos.clone():hostWorld(pos.x,pos.z,0)):new THREE.Vector3(pos.x,pos.y+lift,pos.z);if(inWorld&&!worldPos)p.y+=lift;p.project(camera);return Math.hypot(e.clientX-r.left-(p.x+1)/2*r.width,e.clientY-r.top-(1-p.y)/2*r.height)};
  if(step==='roll'){const dp=inWorld?new THREE.Vector3(hostTable.dice.rest.x,hostTable.dice.rest.y,hostTable.dice.rest.z):die3.position;if(near(dp,0,true)<60)askRoll();return}let best=-1,bd=52;for(const i of movable()){const d=Math.min(near(tokens[turn][i].position,.2),near(tokens[turn][i].position,.8));if(d<bd){bd=d;best=i}}if(best>=0)askPick(best)}
 dom.onpointerdown=e=>{if(!inWorld){try{dom.setPointerCapture(e.pointerId)}catch(_){}}ptr.set(e.pointerId,[e.clientX,e.clientY]);drag=ptr.size===1?{x:e.clientX,y:e.clientY,theta:cam.goal.theta,phi:cam.goal.phi,moved:false}:null;if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}};
 dom.onpointermove=e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=Math.max(.6,Math.min(1.4,cam.zoom*pinch/d));pinch=d;return}
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>10)drag.moved=true;if(drag.moved&&!inWorld){cam.goal.theta=drag.theta-dx*.006;cam.goal.phi=Math.max(.02,Math.min(1,drag.phi-dy*.005))}};
 dom.onpointerup=e=>{ptr.delete(e.pointerId);if(drag&&!drag.moved)tap(e);drag=null;pinch=0};dom.onpointercancel=e=>{ptr.delete(e.pointerId);drag=null};
 let vw=0,vh=0;
 function frame(now){const dt=Math.min(250,now-last);last=now;const w=box.clientWidth,h=box.clientHeight;if(!inWorld&&w&&h&&(w!==vw||h!==vh)){vw=w;vh=h;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
  for(const q of tweens.slice()){if(!tweens.includes(q))continue;q.t+=dt;const k=Math.min(1,q.t/q.ms);q.fn(k);if(inWorld)syncHostTokens();if(k===1){const i=tweens.indexOf(q);if(i>=0){tweens.splice(i,1);q.done&&q.done()}}}
  for(const s of sparks.children.slice()){const u=s.userData;u.life-=dt;u.v.y-=12*dt/1000;s.position.addScaledVector(u.v,dt/1000);s.material.opacity=Math.min(1,u.life/400);if(u.life<=0)sparks.remove(s)}
  for(const m of marks.children)m.scale.setScalar(1+Math.sin(now/160)*.12);if(inWorld){if(frame.hostDie!==die){frame.hostDie=die;hostApi.setDiceValue(host.tableId,die,{yaw:hostTable.rotationY})}}else{if(phase==='setup')cam.goal.theta+=dt*.00008;
  const e=1-Math.pow(.001,dt/800);cam.theta+=(cam.goal.theta-cam.theta)*e;cam.phi+=(cam.goal.phi-cam.phi)*e;
  const tn=Math.tan(camera.fov*Math.PI/360),dist=Math.max(8.9/(tn*camera.aspect),10.8/tn)*cam.zoom,phi=cam.phi,aim=phase==='setup'?-6.5:0;
  camera.position.set(Math.sin(cam.theta)*Math.sin(phi)*dist,Math.cos(phi)*dist,Math.cos(cam.theta)*Math.sin(phi)*dist);camera.up.set(-Math.sin(cam.theta),0,-Math.cos(cam.theta));if(phi>.15)camera.up.set(0,1,0);camera.lookAt(0,0,0);if(aim){camera.position.y+=0;camera.lookAt(0,aim,0)}renderer.render(scene,camera)}raf=requestAnimationFrame(frame)}
 seats=seatList();buildStage();buildTokens();if(inWorld){hostApi.resetTokens(host.tableId);hostApi.setDiceValue(host.tableId,die,{yaw:hostTable.rotationY});hostApi.playDiceRoll()}hud();raf=requestAnimationFrame(frame);
 el._ludo={room:()=>net,tapPick:()=>{const m=movable();if(m.length)askPick(m[0])},speed:v=>speed=v,state:()=>({t,turn,die,step,phase,seats}),screen:i=>{const v=tokens[turn][i].position.clone();v.y+=.5;v.project(camera);const r=dom.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}};
 return()=>{job++;closeLobby&&closeLobby();net&&net.leave();cancelAnimationFrame(raf);timers.forEach(clearTimeout);if(inWorld){[stage,pieces,marks,sparks,die3].forEach(g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m&&m.dispose())}));stage.parent&&stage.parent.remove(stage);pieces.parent&&pieces.parent.remove(pieces);marks.parent&&marks.parent.remove(marks);sparks.parent&&sparks.parent.remove(sparks);die3.parent&&die3.parent.remove(die3);dom.onpointerdown=oldHandlers.down;dom.onpointermove=oldHandlers.move;dom.onpointerup=oldHandlers.up;dom.onpointercancel=oldHandlers.cancel;hostApi.resetTokens(host.tableId);window.amActiveGameHost=null}else{renderer.dispose();renderer.forceContextLoss();document.body.classList.remove('immersive')}delete el._ludo}}

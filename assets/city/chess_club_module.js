/* ======================================================================
   ALPHA MULTI - CHESS CLUB INTERIOR (self-contained module)
   Builds the interior only. The real chess game is NOT included: this file
   exposes integration points on window.AlphaChessClub (see bottom).
   ====================================================================== */
(function(){
'use strict';
const T=THREE,PI=Math.PI;
const X0=-50,X1=50,Z0=-62,Z1=22,H=34,STAGE_H=1.4,SEAT_Y=1.2,TOP_Y=2.45,SQ=.56,BOARD_P=5.12,CHAIR_D=3.9;
const EV={SEATED:'alphamulti:chess:seated',STAND:'alphamulti:chess:standup',LAUNCH:'alphamulti:chess:launch',RETURN_CITY:'alphamulti:chess:return-to-city',VIP:'alphamulti:chess:vip-enter'};
const sin=Math.sin,cos=Math.cos;

/* ---------- resource tracking (everything created here is disposed on leave) ---------- */
let own=null;
function newOwn(){return{geos:new Set(),mats:new Set(),texs:new Set(),rts:[],dom:[],off:[]}}
const G=g=>(own.geos.add(g),g),MT=m=>(own.mats.add(m),m),TX=t=>(own.texs.add(t),t);
function cvTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=TX(new T.CanvasTexture(c));t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}t.userData={canvas:c};return t}
const std=(c,o)=>MT(new T.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:0},o||{})));
const bas=(c,o)=>MT(new T.MeshBasicMaterial(Object.assign({color:c},o||{})));
const rnd=(()=>{let s=1234567;return()=>(s=(s*16807)%2147483647)/2147483647})();

/* ---------- geometry helpers ---------- */
function merge(list){ // list of [geometry, Matrix4|null]
 const P=[],N=[],U=[],I=[];let off=0;
 list.forEach(([g0,m])=>{const g=g0.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cnt=p.count;
  for(let i=0;i<cnt*3;i++){P.push(p.array[i]);N.push(n.array[i])}
  for(let i=0;i<cnt*2;i++)U.push(u?u.array[i]:0);
  if(g.index){for(let i=0;i<g.index.count;i++)I.push(g.index.array[i]+off)}else for(let i=0;i<cnt;i++)I.push(i+off);
  off+=cnt;g.dispose();g0.dispose&&0});
 const o=G(new T.BufferGeometry());o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);return o}
const M4=(x,y,z,ry,s)=>{const m=new T.Matrix4();m.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry||0),new T.Vector3(s||1,s||1,s||1));return m};
const lathe=(pts,seg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||12);
const bxg=(w,h,d)=>new T.BoxGeometry(w,h,d);
function uvScale(g,su,sv){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*su,u.getY(i)*sv);return g}
// world matrix as column-major array (translate + rotY + uniform scale), no THREE math needed
function mat(x,y,z,ry,s){s=s||1;const c=cos(ry)*s,n=sin(ry)*s;return[c,0,-n,0, 0,s,0,0, n,0,c,0, x,y,z,1]}
function instanced(geo,material,arrs){const n=arrs.length,m=new T.InstancedMesh(geo,material,Math.max(n,1));arrs.forEach((a,i)=>m.instanceMatrix.array.set(a,i*16));m.count=n;m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;return m}

/* ---------- chess piece geometry (lathe + details), height in board units ---------- */
function pieceGeos(){
 const base=[[0,0],[.21,0],[.23,.025],[.23,.07],[.17,.11]];
 const pawn=merge([[lathe(base.concat([[.1,.2],[.085,.34],[.15,.38],[.15,.41],[.08,.44]]),10),null],[new T.SphereGeometry(.125,10,8),M4(0,.53,0)]]);
 const rookBody=lathe(base.concat([[.14,.18],[.12,.45],[.19,.52],[.19,.62],[.15,.62],[.15,.58],[0,.58]]),10);
 const rl=[[rookBody,null]];[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(q=>rl.push([bxg(.085,.12,.085),M4(q[0]*.135,.67,q[1]*.135)]));
 const rook=merge(rl);
 const bishop=merge([[lathe(base.concat([[.12,.2],[.085,.38],[.15,.44],[.085,.5],[.14,.64],[.1,.78],[.04,.88],[0,.9]]),10),null],[new T.SphereGeometry(.05,8,6),M4(0,.93,0)]]);
 const ql=[[lathe(base.concat([[.14,.2],[.1,.45],[.17,.55],[.12,.62],[.1,.74],[.2,.9],[.19,.95],[.1,.97],[0,.97]]),12),null],[new T.SphereGeometry(.07,8,6),M4(0,1.04,0)]];
 for(let i=0;i<8;i++){const a=i*PI/4;ql.push([new T.ConeGeometry(.036,.14,5),M4(sin(a)*.17,1.0,cos(a)*.17)])}
 const queen=merge(ql);
 const king=merge([[lathe(base.concat([[.14,.2],[.1,.5],[.19,.62],[.12,.7],[.11,.8],[.2,.96],[.19,1.02],[.09,1.04],[0,1.04]]),12),null],[bxg(.05,.26,.05),M4(0,1.17,0)],[bxg(.17,.05,.05),M4(0,1.2,0)]]);
 return{pawn,rook,knight:knightGeo(false),bishop,queen,king}}
function knightShape(){const s=new T.Shape();s.moveTo(-.17,.1);s.lineTo(-.15,.34);s.quadraticCurveTo(-.17,.56,-.08,.7);s.lineTo(-.06,.84);s.lineTo(.02,.76);s.quadraticCurveTo(.05,.84,.09,.76);s.lineTo(.12,.66);s.quadraticCurveTo(.2,.58,.31,.5);s.quadraticCurveTo(.34,.42,.27,.39);s.lineTo(.17,.42);s.quadraticCurveTo(.1,.38,.14,.3);s.quadraticCurveTo(.2,.2,.19,.1);s.closePath();return s}
function knightGeo(hi){const e=new T.ExtrudeGeometry(knightShape(),{depth:hi?.2:.14,bevelEnabled:true,bevelThickness:hi?.05:.02,bevelSize:hi?.04:.02,bevelSegments:hi?3:1,curveSegments:hi?10:5});e.translate(0,.06,hi?-.1:-.07);
 const baseG=lathe([[0,0],[.22,0],[.24,.03],[.24,.08],[.18,.12],[.15,.14],[0,.14]],hi?20:10);return merge([[e,null],[baseG,null]])}

/* ---------- chairs ---------- */
function chairGeos(){ // faces -z, back at +z. seat top = SEAT_Y
 const body=[[bxg(1.8,.34,1.8),M4(0,SEAT_Y-.17-.02,0)],[bxg(1.7,1.6,.28),M4(0,SEAT_Y+.95,.86)]];
 const bm=new T.Matrix4().makeRotationX(-.12);body[1][1]=M4(0,SEAT_Y+.95,.9).multiply(bm);
 const fr=[];[[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]].forEach(p=>fr.push([new T.CylinderGeometry(.07,.05,SEAT_Y-.3,6),M4(p[0],(SEAT_Y-.3)/2,p[1])]));
 fr.push([bxg(1.9,.1,1.9),M4(0,SEAT_Y-.36,0)],[bxg(.1,1.9,.1),M4(.88,SEAT_Y+.9,.92)],[bxg(.1,1.9,.1),M4(-.88,SEAT_Y+.9,.92)],[bxg(1.85,.1,.1),M4(0,SEAT_Y+1.85,.97)]);
 return{body:merge(body),frame:merge(fr)}}

/* ---------- table: pedestal + top ---------- */
function tableGeos(){
 const ped=lathe([[0,0],[1.7,0],[1.7,.12],[1.5,.2],[.9,.28],[.62,.5],[.5,1.0],[.5,1.7],[.8,1.95],[1.3,2.1],[1.4,2.17]],20);
 const top=merge([[bxg(5.8,.28,5.8),M4(0,TOP_Y-.14,0)]]);
 const trim=[];[[0,1],[0,-1]].forEach(q=>trim.push([bxg(5.9,.1,.12),M4(0,TOP_Y-.14,q[1]*2.95)]));[1,-1].forEach(s=>trim.push([bxg(.12,.1,5.9),M4(s*2.95,TOP_Y-.14,0)]));
 trim.push([lathe([[1.72,.0],[1.72,.1],[1.55,.2],[1.5,.2]],20),null]);
 return{ped:merge([[ped,null]]),top,trim:merge(trim)}}

/* ---------- column / chandelier / sofa ---------- */
function columnGeo(){const L=[[lathe([[0,0],[2.0,0],[2.0,.5],[1.6,.7],[1.35,1.0],[1.15,1.4],[1.1,2.0]],14),null],[lathe([[1.1,2],[1.0,6],[.95,H-8],[1.05,H-7]].map(p=>[p[0],p[1]]),14),null]];
 for(let i=0;i<8;i++){const a=i*PI/4;L.push([new T.CylinderGeometry(.13,.13,H-12,5),M4(sin(a)*1.0,2+(H-12)/2,cos(a)*1.0)])}
 L.push([lathe([[1.05,H-7],[1.5,H-6.6],[1.55,H-6.2],[1.9,H-5.6],[2.3,H-5.2],[2.3,H-4.6],[0,H-4.6]],14),null]);return merge(L)}
function chandelierGeos(){const ring=[],cry=[];[[5.2,1],[3.4,.8],[1.8,.6]].forEach((r,i)=>{ring.push([new T.TorusGeometry(r[0],.14,6,28),M4(0,-i*.7,0).multiply(new T.Matrix4().makeRotationX(PI/2))]);
  const n=[20,14,8][i];for(let k=0;k<n;k++){const a=k/n*PI*2,x=sin(a)*r[0],z=cos(a)*r[0];ring.push([new T.CylinderGeometry(.05,.05,.7,5),M4(x,-i*.7+.4,z)]);cry.push([new T.ConeGeometry(.18,.9,5),M4(x,-i*.7-.5,z).multiply(new T.Matrix4().makeRotationX(PI))]);cry.push([new T.SphereGeometry(.13,6,5),M4(x,-i*.7+.85,z)])}});
 for(let k=0;k<4;k++){const a=k*PI/2;ring.push([new T.CylinderGeometry(.06,.06,3.4,4),M4(sin(a)*.9,1.6,cos(a)*.9)])}
 ring.push([new T.CylinderGeometry(.5,.5,.5,10),M4(0,3.3,0)]);return{ring:merge(ring),cry:merge(cry)}}
function sofaGeos(){const b=[[bxg(6.4,1.0,2.6),M4(0,.5,0)],[bxg(6.4,1.8,.7),M4(0,1.3,1.1)],[bxg(.7,1.5,2.6),M4(-3.2,.95,0)],[bxg(.7,1.5,2.6),M4(3.2,.95,0)]];
 const f=[[bxg(6.6,.12,2.8),M4(0,.06,0)],[bxg(.1,.1,.1),M4(3.1,0,1.2)]];return{body:merge(b),frame:merge(f)}}
function giantKingGeo(){const pr=[[0,0],[5.4,0],[5.4,.6],[4.6,1.0],[3.2,1.6],[2.5,3.2],[1.95,6],[1.8,9],[2.1,11.2],[3.5,12],[3.6,12.5],[2.4,13.1],[1.95,14],[2.2,15.2],[2.9,16.1],[3.1,17.4],[2.7,18.6],[1.7,19.4],[.6,19.8],[0,19.9]];
 const L=[[lathe(pr,28),null]];[1.2,4.4,12.4,16.4].forEach(y=>L.push([new T.TorusGeometry(y<10?(y<2?4.6:2.5-(y-4.4)*.05):(y<14?3.4:3.0),.22,6,28),M4(0,y,0).multiply(new T.Matrix4().makeRotationX(PI/2))]));
 L.push([bxg(.8,3.6,.8),M4(0,21.6,0)],[bxg(2.6,.8,.8),M4(0,22.2,0)],[new T.SphereGeometry(.7,10,8),M4(0,19.9,0)]);
 for(let i=0;i<10;i++){const a=i*PI/5;L.push([new T.ConeGeometry(.28,1.0,5),M4(sin(a)*2.6,17.9,cos(a)*2.6)])}
 return merge(L)}
function giantQueen(){const body=lathe([[0,0],[4.2,0],[4.2,.5],[3.4,.9],[2.2,1.5],[1.7,3.5],[1.45,6.5],[1.6,8.5],[2.6,9.3],[2.7,9.8],[1.8,10.4],[1.5,11.4],[2.3,12.6],[3.1,14.2],[3.0,14.8],[1.6,15.2],[0,15.2]],26);
 const trim=[];[.9,9.4,14.8].forEach((y,i)=>trim.push([new T.TorusGeometry([3.6,2.7,3.0][i],.16,6,26),M4(0,y,0).multiply(new T.Matrix4().makeRotationX(PI/2))]));
 for(let i=0;i<12;i++){const a=i*PI/6;trim.push([new T.ConeGeometry(.22,1.3,5),M4(sin(a)*2.9,15.6,cos(a)*2.9)],[new T.SphereGeometry(.22,6,5),M4(sin(a)*2.9,16.4,cos(a)*2.9)])}
 trim.push([new T.SphereGeometry(.8,10,8),M4(0,15.8,0)]);return{body:G(body),trim:merge(trim)}}
/* ---------- procedural textures ---------- */
const FONT='"Orbitron","Rajdhani",system-ui,sans-serif',SERIF='Georgia,"Times New Roman",serif',GLYPH='"Noto Sans Symbols 2","Segoe UI Symbol","DejaVu Sans","Apple Symbols",serif';
const GOLD_S='#d9a83a';
let LOGO=null;const logoWaiters=[];
function getLogo(){if(LOGO)return LOGO;const el=document.getElementById('logoimg');LOGO=(el&&el.complete&&el.naturalWidth)?el:null;return LOGO}
function withLogo(tex,draw){const go=()=>{draw();tex.needsUpdate=true};if(getLogo())go();else{const src=window.ALPHA_LOGO_URL;if(!src)return;const im=new Image();im.onload=()=>{LOGO=im;if(own)go()};im.src=src}}
function marbleVeins(g,w,h,n,gold){for(let i=0;i<n;i++){let x=rnd()*w,y=rnd()*h,a=rnd()*6.28;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(rnd()-.5)*1.3;x+=cos(a)*(w*.05+rnd()*w*.06);y+=sin(a)*(w*.05+rnd()*w*.06);g.lineTo(x,y)}
  g.strokeStyle=gold&&rnd()<.3?'rgba(217,168,58,'+(.1+rnd()*.12)+')':'rgba(210,210,225,'+(.04+rnd()*.09)+')';g.lineWidth=.5+rnd()*1.6;g.stroke()}}
function floorTex(){return cvTex(2048,2048,(g,W,Hh)=>{
 g.fillStyle='#0a0a0f';g.fillRect(0,0,W,Hh);marbleVeins(g,W,Hh,170,true);
 g.save();g.scale(W/100,Hh/84);g.translate(50,62);g.lineJoin='round';
 const gl=(a,w)=>{g.strokeStyle='rgba(217,168,58,'+a+')';g.lineWidth=w};
 // grid of large marble slabs in lobby + hall
 gl(.22,.07);for(let x=-48;x<=48;x+=12){g.beginPath();g.moveTo(x,-34);g.lineTo(x,20);g.stroke()}for(let z=-34;z<=20;z+=12){g.beginPath();g.moveTo(-48,z);g.lineTo(48,z);g.stroke()}
 // lobby panel + border
 gl(.7,.18);g.strokeRect(-46,7,92,13);gl(.4,.07);g.strokeRect(-45,8,90,11);
 // threshold line
 gl(.6,.2);g.beginPath();g.moveTo(-50,5.5);g.lineTo(50,5.5);g.stroke();
 // central medallion (checker ring + star)
 const cx=0,cz=-14;for(let i=0;i<40;i++){const a0=i/40*PI*2,a1=(i+1)/40*PI*2;g.beginPath();g.arc(cx,cz,15,a0,a1);g.arc(cx,cz,12.2,a1,a0,true);g.closePath();g.fillStyle=i%2?'rgba(30,30,38,.95)':'rgba(190,181,160,.82)';g.fill()}
 gl(.85,.22);[15.2,12,6.5,1.5].forEach(r=>{g.beginPath();g.arc(cx,cz,r,0,PI*2);g.stroke()});gl(.4,.1);
 for(let i=0;i<16;i++){const a=i*PI/8;g.beginPath();g.moveTo(cx+cos(a)*1.5,cz+sin(a)*1.5);g.lineTo(cx+cos(a)*(i%2?9:12),cz+sin(a)*(i%2?9:12));g.stroke()}
 // aisle carpet to stage
 g.fillStyle='rgba(90,10,18,.92)';g.fillRect(-2.6,-40,5.2,14.5);gl(.85,.12);g.strokeRect(-2.6,-40,5.2,14.5);
 // arena apron
 g.fillStyle='rgba(8,8,14,.9)';g.beginPath();g.arc(0,-49,23,0,PI*2);g.fill();gl(.8,.2);g.beginPath();g.arc(0,-49,22.6,0,PI*2);g.stroke();gl(.35,.08);g.beginPath();g.arc(0,-49,19.5,0,PI*2);g.stroke();
 // VIP floor: black with gold diamond lattice
 g.save();g.beginPath();g.rect(24,-62,26,28);g.clip();g.fillStyle='#07060a';g.fillRect(24,-62,26,28);gl(.28,.07);for(let k=-60;k<60;k+=4){g.beginPath();g.moveTo(24,-62+k);g.lineTo(50,-36+k);g.moveTo(24,-36-k);g.lineTo(50,-62-k);g.stroke()}g.restore();gl(.9,.22);g.strokeRect(24.4,-61.6,25.2,27.2);
 // training room: warm herringbone parquet
 g.save();g.beginPath();g.rect(-50,-62,26,28);g.clip();g.fillStyle='#24160d';g.fillRect(-50,-62,26,28);for(let x=-50;x<-24;x+=1.6)for(let z=-62;z<-34;z+=1.6){g.fillStyle=((x*7+z*3)|0)%2?'rgba(96,58,30,.55)':'rgba(60,34,18,.6)';const v=((x/1.6+z/1.6)|0)&1;if(v)g.fillRect(x,z,1.5,.7);else g.fillRect(x,z,.7,1.5)}g.restore();gl(.85,.2);g.strokeRect(-49.6,-61.6,25.2,27.2);
 g.restore()},false)}
function panelTex(){return cvTex(512,512,(g,w,h)=>{g.fillStyle='#14141a';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#1b1b23');gr.addColorStop(.5,'#202029');gr.addColorStop(1,'#1b1b23');g.fillStyle=gr;g.fillRect(40,30,w-80,h-60);
 g.strokeStyle='rgba(217,168,58,.85)';g.lineWidth=3;g.strokeRect(40,30,w-80,h-60);g.strokeStyle='rgba(217,168,58,.35)';g.lineWidth=1.5;g.strokeRect(54,44,w-108,h-88);
 g.fillStyle='rgba(217,168,58,.9)';g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,10,w,4);g.fillRect(0,h-14,w,4)},true)}
function ceilTex(){return cvTex(512,512,(g,w,h)=>{g.fillStyle='#0d0d12';g.fillRect(0,0,w,h);g.fillStyle='#17171e';g.fillRect(24,24,w-48,h-48);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.strokeStyle='rgba(217,168,58,.35)';g.lineWidth=2;g.strokeRect(46,46,w-92,h-92);g.beginPath();g.arc(w/2,h/2,70,0,6.3);g.stroke()},true)}
function windowTex(){return cvTex(256,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#060a1c');gr.addColorStop(.6,'#142046');gr.addColorStop(1,'#2a3566');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+(.2+rnd()*.5)+')';g.fillRect(rnd()*w,rnd()*h*.45,1.5,1.5)}
 for(let i=0;i<14;i++){const bw=14+rnd()*26,bh=60+rnd()*200,x=i*(w/13)-8;g.fillStyle='#0a0d22';g.fillRect(x,h-bh,bw,bh);for(let k=0;k<26;k++){if(rnd()<.45){g.fillStyle=rnd()<.7?'rgba(255,210,140,.75)':'rgba(140,190,255,.7)';g.fillRect(x+3+rnd()*(bw-8),h-bh+6+rnd()*(bh-12),2.5,2.5)}}}})}
function boardTex(kind){const S=1024,B=64,Q=112;return cvTex(S,S,g=>{
 const wood=kind==='wood';g.fillStyle=wood?'#2e1b0e':'#0b0b0f';g.fillRect(0,0,S,S);
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const x=B+c*Q,y=B+r*Q,dark=(c+r)%2===1;
  if(wood){g.fillStyle=dark?'#6a3f20':'#dcb97c';g.fillRect(x,y,Q,Q);for(let k=0;k<9;k++){g.strokeStyle=dark?'rgba(30,14,4,.28)':'rgba(120,80,30,.22)';g.lineWidth=1;g.beginPath();const yy=y+rnd()*Q;g.moveTo(x,yy);g.bezierCurveTo(x+Q*.3,yy+(rnd()-.5)*8,x+Q*.6,yy+(rnd()-.5)*8,x+Q,yy+(rnd()-.5)*6);g.stroke()}}
  else{g.fillStyle=dark?'#17171d':'#e9e4d8';g.fillRect(x,y,Q,Q);g.strokeStyle=dark?'rgba(217,168,58,.22)':'rgba(120,110,100,.3)';g.lineWidth=1.2;for(let k=0;k<3;k++){g.beginPath();g.moveTo(x+rnd()*Q,y);g.lineTo(x+rnd()*Q,y+Q);g.stroke()}}}
 g.strokeStyle=GOLD_S;g.lineWidth=4;g.strokeRect(B-2,B-2,8*Q+4,8*Q+4);g.lineWidth=2;g.strokeRect(14,14,S-28,S-28);
 g.fillStyle=GOLD_S;g.font='700 30px '+SERIF;g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<8;i++){const L='abcdefgh'[i];g.fillText(L,B+i*Q+Q/2,S-B/2+1);g.fillText(L,B+i*Q+Q/2,B/2)}for(let i=0;i<8;i++){g.fillText(String(8-i),B/2,B+i*Q+Q/2);g.fillText(String(8-i),S-B/2,B+i*Q+Q/2)}})}
function screenTex(w,h,draw){const t=cvTex(w,h,(g)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#05060f');gr.addColorStop(1,'#0c1330');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=Math.max(3,w/200);g.strokeRect(6,6,w-12,h-12);draw(g,w,h)});return t}
function txt(g,s,x,y,sz,col,font){g.fillStyle=col||'#fff';g.font='800 '+sz+'px '+(font||FONT);g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function drawLogoOn(g,x,y,w,h){const L=getLogo();if(L)g.drawImage(L,x,y,w,h)}
function welcomeScreen(ann){const t=screenTex(1024,512,(g,w,h)=>{});t.userData.ann=ann;const draw=()=>{const ann=t.userData.ann,c=t.userData.canvas,g=c.getContext('2d'),w=1024,h=512;g.clearRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#05060f');gr.addColorStop(1,'#0c1330');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);
  drawLogoOn(g,28,36,300,200);txt(g,'ALPHA MULTI',640,76,54,GOLD_S);txt(g,'CHESS CLUB',640,134,64,'#fff');txt(g,'Welcome. Think. Move. Win.',640,190,26,'#cfd6ff','Rajdhani,system-ui');
  g.strokeStyle='rgba(217,168,58,.5)';g.lineWidth=2;g.beginPath();g.moveTo(40,262);g.lineTo(984,262);g.stroke();
  g.textAlign='left';ann.slice(0,3).forEach((a,i)=>{g.fillStyle=GOLD_S;g.font='800 26px '+FONT;g.fillText(a[0],48,300+i*64);g.fillStyle='#e7ecff';g.font='700 24px Rajdhani,system-ui';g.fillText(a[1],48,330+i*64)})};
 t.userData.redraw=()=>{draw();t.needsUpdate=true};draw();withLogo(t,draw);return t}
function artTex(kind){return cvTex(512,640,(g,w,h)=>{g.fillStyle='#0c0c11';g.fillRect(0,0,w,h);const gr=g.createRadialGradient(w/2,h*.45,20,w/2,h*.45,w*.7);gr.addColorStop(0,'#2b2418');gr.addColorStop(1,'#0c0c11');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle=GOLD_S;g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.lineWidth=2;g.strokeRect(30,30,w-60,h-60);g.save();g.translate(w/2,h*.48);g.shadowColor='rgba(217,168,58,.8)';g.shadowBlur=18;g.fillStyle='#e8c15a';g.strokeStyle='#fff3c8';g.lineWidth=3;
 if(kind==='knight'){g.scale(520,-520);g.translate(0,-.45);g.beginPath();g.moveTo(-.17,.1);g.lineTo(-.15,.34);g.quadraticCurveTo(-.17,.56,-.08,.7);g.lineTo(-.06,.84);g.lineTo(.02,.76);g.quadraticCurveTo(.05,.84,.09,.76);g.lineTo(.12,.66);g.quadraticCurveTo(.2,.58,.31,.5);g.quadraticCurveTo(.34,.42,.27,.39);g.lineTo(.17,.42);g.quadraticCurveTo(.1,.38,.14,.3);g.quadraticCurveTo(.2,.2,.19,.1);g.closePath();g.fill();g.fillRect(-.24,.0,.5,.1);g.fillRect(-.28,-.06,.58,.06)}
 else if(kind==='crown'){g.scale(1,1);g.beginPath();g.moveTo(-150,80);g.lineTo(-170,-70);g.lineTo(-85,0);g.lineTo(0,-110);g.lineTo(85,0);g.lineTo(170,-70);g.lineTo(150,80);g.closePath();g.fill();g.fillRect(-160,96,320,34)}
 else{g.font='360px '+GLYPH;g.textAlign='center';g.textBaseline='middle';g.fillText(kind==='queen'?'\u265B':kind==='rook'?'\u265C':'\u265A',0,0)}
 g.restore();txt(g,kind==='knight'?'STRATEGY':kind==='crown'?'PRESTIGE':kind==='queen'?'POWER':kind==='rook'?'FOUNDATION':'LEGACY',w/2,h-70,34,GOLD_S)})}
function diagramTex(){return cvTex(512,640,(g,w,h)=>{g.fillStyle='#0d0f16';g.fillRect(0,0,w,h);g.strokeStyle=GOLD_S;g.lineWidth=5;g.strokeRect(10,10,w-20,h-20);txt(g,'ITALIAN GAME',w/2,52,34,GOLD_S);txt(g,'1.e4 e5 2.Nf3 Nc6 3.Bc4',w/2,92,22,'#dfe6ff','Rajdhani,system-ui');
 const s=52,ox=48,oy=122;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#5b6d94':'#d9dfee';g.fillRect(ox+c*s,oy+r*s,s,s)}
 const P={e4:'\u2659',f3:'\u2658',c4:'\u2657',a2:'\u2659',b2:'\u2659',c2:'\u2659',d2:'\u2659',f2:'\u2659',g2:'\u2659',h2:'\u2659',a1:'\u2656',b1:'\u2658',c1:'\u2657',d1:'\u2655',e1:'\u2654',h1:'\u2656',
  a7:'\u265F',b7:'\u265F',c7:'\u265F',d7:'\u265F',e5:'\u265F',f7:'\u265F',g7:'\u265F',h7:'\u265F',a8:'\u265C',c8:'\u265D',d8:'\u265B',e8:'\u265A',f8:'\u265D',g8:'\u265E',h8:'\u265C',c6:'\u265E'};
 g.font='40px '+GLYPH;g.textAlign='center';g.textBaseline='middle';for(const k in P){const c='abcdefgh'.indexOf(k[0]),r=8-+k[1];g.fillStyle=P[k].charCodeAt(0)<0x265a?'#fff':'#0b0b10';g.strokeStyle=P[k].charCodeAt(0)<0x265a?'#222':'#ddd';g.lineWidth=1;g.fillText(P[k],ox+c*s+s/2,oy+r*s+s/2+2)}
 txt(g,'TRAINING DIAGRAM',w/2,h-56,22,'#9fb0e8')})}
function analysisScreen(){return screenTex(1024,512,(g,w,h)=>{txt(g,'ANALYSIS BOARD',w/2,54,44,GOLD_S);g.fillStyle='#10162e';g.fillRect(60,100,300,300);const s=300/8;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#34406a':'#c9d0e6';g.fillRect(60+c*s,100+r*s,s,s)}
 g.fillStyle='#0a0e22';g.fillRect(400,100,40,300);g.fillStyle='#e7ecff';g.fillRect(400,250,40,150);txt(g,'ENGINE: NOT CONNECTED',720,150,30,'#cfd6ff');txt(g,'Review and training tools',720,210,26,'#9fb0e8','Rajdhani,system-ui');txt(g,'appear here when the chess service is linked.',720,250,24,'#9fb0e8','Rajdhani,system-ui');
 for(let i=0;i<4;i++){g.fillStyle='rgba(217,168,58,.25)';g.fillRect(470,300+i*26,500,16)}})}
function arenaScreen(){return screenTex(1024,512,(g,w,h)=>{txt(g,'ALPHA MULTI CHAMPIONSHIP',w/2,70,54,GOLD_S);const s=230,ox=w/2-s/2,oy=130;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#2a3566':'#cfd6ee';g.fillRect(ox+c*s/8,oy+r*s/8,s/8,s/8)}
 txt(g,'NO MATCH IN PROGRESS',w/2,400,38,'#fff');txt(g,'Live games from the championship table will be shown here',w/2,448,24,'#9fb0e8','Rajdhani,system-ui')})}
function emblemTex(){const t=cvTex(512,342,()=>{});const draw=()=>{const g=t.userData.canvas.getContext('2d');g.clearRect(0,0,512,342);const L=getLogo();if(L)g.drawImage(L,0,0,512,342)};t.userData.redraw=()=>{draw();t.needsUpdate=true};withLogo(t,draw);return t}
/* ---------- layout data (pure data, no THREE) : table registry & integration points ---------- */
const STAGE={x:0,z:-49,r:11};
const MODES={casual:['quick','friend','private','practice'],vip:['friend','private','quick'],train:['practice','friend'],champ:['tournament']};
function defineTables(){
 const L=[],add=(zone,group,n,x,z,rot)=>{const y0=zone==='champ'?STAGE_H:0,s=sin(rot),c=cos(rot);
  const seat=(sg)=>{const k=sg*CHAIR_D,cx=x+s*k,cz=z+c*k,ou=[s*sg,c*sg];return{chair:{x:cx,y:y0,z:cz},player:{x:cx+ou[0]*.1,y:y0,z:cz+ou[1]*.1},face:sg>0?rot+PI:rot,stand:{x:cx+ou[0]*2.6,y:y0,z:cz+ou[1]*2.6},
    camera:{pos:{x:cx+ou[0]*5.2,y:y0+7.8,z:cz+ou[1]*5.2},target:{x,y:y0+TOP_Y,z}}}};
  L.push({id:'CC-'+({casual:'CAS',vip:'VIP',train:'TRN',champ:'CHM'})[zone]+'-'+String(n).padStart(2,'0'),zone,group,position:{x,y:y0,z},rotationY:rot,
   interaction:{x,z,radius:6.3,prompt:zone==='train'?'PRACTICE CHESS':zone==='champ'?'JOIN TOURNAMENT':'PLAY CHESS'},
   seats:{white:seat(1),black:seat(-1)},
   board:{center:{x,y:y0+TOP_Y,z},rotationY:rot,files:8,ranks:8,squareSize:SQ,size:SQ*8,whiteSide:'seat.white'},
   entryTypes:MODES[zone],status:'free'})};
 [[-30,-4],[-42,-4],[-30,-20],[-42,-20]].forEach((p,i)=>add('casual','casL',i+1,p[0],p[1],0));
 [[30,-4],[42,-4],[30,-20],[42,-20]].forEach((p,i)=>add('casual','casR',i+5,p[0],p[1],0));
 [[32,-43],[42,-43],[32,-54],[42,-54]].forEach((p,i)=>add('vip','vip',i+1,p[0],p[1],0));
 [[-31,-40],[-43,-40],[-31,-48],[-43,-48],[-31,-56],[-43,-56]].forEach((p,i)=>add('train','train',i+1,p[0],p[1],PI/2));
 add('champ','champ',1,STAGE.x,STAGE.z,0);
 return L}
const TABLE_DEFS=defineTables();
const GROUPS={casL:{x:-36,z:-12,r:52},casR:{x:36,z:-12,r:52},vip:{x:37,z:-48,r:42},train:{x:-37,z:-48,r:42},champ:{x:0,z:-49,r:75}};
const AUDIO_EMITTERS=[{id:'ambient-music-lobby',type:'music',x:0,y:22,z:12,radius:70},{id:'hall-room-tone',type:'ambience',x:0,y:12,z:-14,radius:80},{id:'arena-audience',type:'crowd',x:0,y:8,z:-49,radius:34},
 {id:'vip-lounge-music',type:'music',x:37,y:12,z:-48,radius:26},{id:'training-room-quiet',type:'ambience',x:-37,y:10,z:-48,radius:26},{id:'entrance-door-chime',type:'sfx',x:0,y:8,z:22,radius:20},
 {id:'footsteps-marble',type:'sfx',x:0,y:0,z:0,radius:0,note:'follows player; wood variant in training room'},{id:'chair-move',type:'sfx',x:0,y:0,z:0,radius:0,note:'plays at seat position on sit/stand'}];

/* ---------- build ---------- */
function build(b){
 own=newOwn();
 const sc=new T.Scene();sc.background=new T.Color(0x07070b);
 const I={scene:sc,b,custom:true,w:50,tables:[],spin:[],door:null,st:'walk',own,tableDefs:TABLE_DEFS.map(t=>JSON.parse(JSON.stringify(t))),groups:{},colC:[],colA:[],gateBox:null,vipOpen:false,points:[],doorT:0,env:null,cur:null,time:0};
 const A=(o)=>(sc.add(o),o),mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);return A(o)};
 /* materials */
 const gold=std(0xd9a83a,{metalness:.8,roughness:.32,emissive:0x2a1c04,emissiveIntensity:.7}),silver=std(0xd8dce6,{metalness:.85,roughness:.3,emissive:0x10121a,emissiveIntensity:.5}),
  bmarble=std(0x0e0e13,{roughness:.16,metalness:.25}),leather=std(0x17110f,{roughness:.5,metalness:.05}),walnut=std(0x3a2214,{roughness:.4,metalness:.05}),
  glass=MT(new T.MeshStandardMaterial({color:0x9fc0e0,roughness:.05,metalness:.3,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide})),
  warm=bas(0xffdca0),crystal=bas(0xfff1cf);
 const envMats=[gold,silver,bmarble,leather,walnut];
 /* lights (6 total) */
 A(new T.HemisphereLight(0xfff0d8,0x1a1a24,.95));
 const lt=(c,i,d,x,y,z)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);A(l);return l};
 lt(0xffd08a,1.15,60,0,16,13);lt(0xffe2b0,1.5,95,0,24,-14);lt(0xffc47a,.95,42,37,14,-48);lt(0xfff0dc,.9,42,-37,14,-48);
 const sp=new T.SpotLight(0xdfe8ff,2.4,70,.62,.55,1.2);sp.position.set(0,32,-46);sp.target.position.set(0,STAGE_H,-49);A(sp);A(sp.target);
 /* floor */
 const fmat=std(0xffffff,{map:floorTex(),roughness:.22,metalness:.12});envMats.push(fmat);
 const fl=mesh(G(new T.PlaneGeometry(100,84)),fmat,0,0,-20);fl.rotation.x=-PI/2;
 /* shell */
 const pt=panelTex(),wmat=std(0xffffff,{map:pt,roughness:.5,metalness:.35}),wslab=(w,h,d,x,y,z,su,sv)=>{const g=G(uvScale(new T.BoxGeometry(w,h,d),su,sv));return mesh(g,wmat,x,y,z)};
 wslab(100,H,1,0,H/2,Z0-.5,10,2);wslab(1,H,84,X0-.5,H/2,-20,8.4,2);wslab(1,H,84,X1+.5,H/2,-20,8.4,2);wslab(44,H,1,-28,H/2,Z1+.5,4.4,2);wslab(44,H,1,28,H/2,Z1+.5,4.4,2);wslab(12,H-14,1,0,14+(H-14)/2,Z1+.5,1.2,1);
 const ceil=mesh(G(uvScale(new T.PlaneGeometry(100,84),10,8.4)),std(0xffffff,{map:ceilTex(),roughness:.7}),0,H,-20);ceil.rotation.x=PI/2;
 // cove light strips + gold cornice
 const cov=[[bxg(100,.3,.6),M4(0,H-1.4,Z0+.5)],[bxg(.6,.3,84),M4(X0+.5,H-1.4,-20)],[bxg(.6,.3,84),M4(X1-.5,H-1.4,-20)],[bxg(100,.3,.6),M4(0,H-1.4,Z1-.5)]];mesh(merge(cov),warm);
 const corn=[[bxg(100,.9,.9),M4(0,H-.5,Z0+.5)],[bxg(.9,.9,84),M4(X0+.5,H-.5,-20)],[bxg(.9,.9,84),M4(X1-.5,H-.5,-20)],[bxg(100,.9,.9),M4(0,H-.5,Z1-.5)],[bxg(100,.7,.5),M4(0,.35,Z0+.3)],[bxg(.5,.7,84),M4(X0+.3,.35,-20)],[bxg(.5,.7,84),M4(X1-.3,.35,-20)]];mesh(merge(corn),gold);
 // windows (night skyline, muted) + gold frames
 const wt=windowTex(),wm=bas(0xbfc8e8,{map:wt}),wf=[];const wz=[14,0,-14,-28,-42,-56];
 wz.forEach(z=>[-1,1].forEach(s=>{const x=s*49.4;const w=mesh(G(new T.PlaneGeometry(9,18)),wm,x,13,z);w.rotation.y=-s*PI/2;
  wf.push([bxg(.5,.5,9.6),M4(x,22.2,z)],[bxg(.5,.5,9.6),M4(x,3.9,z)],[bxg(.5,18.4,.4),M4(x,13,z-4.6)],[bxg(.5,18.4,.4),M4(x,13,z+4.6)],[bxg(.4,18,.2),M4(x,13,z)],[bxg(.4,.2,9),M4(x,13,z)])}));
 mesh(merge(wf),gold);
 // entrance doors
 const df=[[bxg(.9,14.4,1.4),M4(-6.4,7.2,Z1+.5)],[bxg(.9,14.4,1.4),M4(6.4,7.2,Z1+.5)],[bxg(13.8,.9,1.4),M4(0,14.2,Z1+.5)]];mesh(merge(df),std(0x0b0b0e,{metalness:.7,roughness:.35}));
 mesh(merge([[bxg(.25,14,1.5),M4(-5.9,7,Z1+.5)],[bxg(.25,14,1.5),M4(5.9,7,Z1+.5)],[bxg(12.2,.25,1.5),M4(0,13.8,Z1+.5)]]),gold);
 const dpg=G(new T.BoxGeometry(5.8,13.4,.16)),dpl=[];[-1,1].forEach(s=>{const d=new T.Group();d.position.set(s*2.95,6.9,Z1-.3);const p=new T.Mesh(dpg,glass);d.add(p);const fr=new T.Mesh(G(merge([[bxg(5.9,.3,.3),M4(0,6.6,0)],[bxg(5.9,.3,.3),M4(0,-6.6,0)],[bxg(.3,13.4,.3),M4(-2.8,0,0)],[bxg(.3,13.4,.3),M4(2.8,0,0)]])),gold);d.add(fr);A(d);dpl.push({g:d,s});});I.doorPanels=dpl;
 const out=mesh(G(new T.PlaneGeometry(60,40)),bas(0x30385c,{map:wt}),0,16,Z1+14);out.rotation.y=PI;
 /* columns */
 const cg=G(columnGeo()),cpos=[];[2,-10,-22,-34].forEach(z=>[-21,21].forEach(x=>{cpos.push(mat(x,0,z,0,1));I.colC.push([x,z,2.4])}));[[-34,17],[34,17],[-46,17],[46,17]].forEach(p=>{cpos.push(mat(p[0],0,p[1],0,.9));I.colC.push([p[0],p[1],2.2])});
 A(instanced(cg,gold,cpos));
 /* chandeliers */
 const ch=chandelierGeos(),CH=[[0,30,-14,1.9],[0,29,13,1.1],[-36,29,-12,1],[36,29,-12,1],[37,27,-48,.9],[-37,26,-48,.7]],chR=[],chC=[],chain=[];
 CH.forEach(c=>{chR.push([ch.ring,M4(c[0],c[1],c[2],0,c[3])]);chC.push([ch.cry,M4(c[0],c[1],c[2],0,c[3])]);for(let k=0;k<3;k++){const a=k*2.094+.5,rr=1.0*c[3];chain.push([new T.CylinderGeometry(.06,.06,H-c[1],4),M4(c[0]+sin(a)*rr,c[1]+(H-c[1])/2,c[2]+cos(a)*rr)])}});
 mesh(merge(chR),gold);mesh(merge(chC),crystal);mesh(merge(chain),gold);
 // recessed lights
 const rg=G(new T.CircleGeometry(.8,10));rg.rotateX(PI/2);const rl=[];[-42,-28,-14,0,14,28,42].forEach(x=>[18,6,-6,-18,-30].forEach(z=>rl.push(mat(x,H-.06,z,0,1))));A(instanced(rg,bas(0xfff0d0),rl));
 /* reception */
 const rc={x:0,z:4},rs=new T.Shape(),R1=7.6,R0=5.6,a0=-150*PI/180,a1=-30*PI/180;rs.absarc(0,0,R1,a0,a1,false);rs.absarc(0,0,R0,a1,a0,true);rs.closePath();
 const dg=G(new T.ExtrudeGeometry(rs,{depth:3.6,bevelEnabled:false,curveSegments:24}));const desk=mesh(dg,bmarble,rc.x,0,rc.z);desk.rotation.x=-PI/2;
 const ts=new T.Shape();ts.absarc(0,0,R1+.1,a0,a1,false);ts.absarc(0,0,R1-.35,a1,a0,true);ts.closePath();const tg=G(new T.ExtrudeGeometry(ts,{depth:.18,bevelEnabled:false,curveSegments:24}));const dt=mesh(tg,gold,rc.x,3.6,rc.z);dt.rotation.x=-PI/2;
 const us=new T.Shape();us.absarc(0,0,R1+.12,a0,a1,false);us.absarc(0,0,R1-.1,a1,a0,true);us.closePath();const ug=G(new T.ExtrudeGeometry(us,{depth:.22,bevelEnabled:false,curveSegments:24}));const ud=mesh(ug,warm,rc.x,.25,rc.z);ud.rotation.x=-PI/2;
 for(let a=-150;a<=-30;a+=10){const r=a*PI/180;I.colC.push([rc.x+cos(r)*6.6,rc.z-sin(r)*6.6,1.9])}
 const emb=emblemTex(),empl=(w,h,x,y,z,ry)=>{const m=new T.Mesh(G(new T.PlaneGeometry(w,h)),bas(0xffffff,{map:emb,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);return m};
 empl(4.6,3.07,0,2.2,rc.z+R1+.02,0);                       // gold emblem on desk front
 empl(14,9.3,0,25,Z1-.12,PI);empl(20,13.3,0,26,Z0+.15,0);  // big wall emblems
 // hanging welcome displays behind the desk
 const ws=welcomeScreen([['TODAY','Welcome to the Alpha Multi Chess Club'],['TOURNAMENTS','Schedule appears here when the event service is live'],['FEATURED PLAYERS','Leaderboard feed not connected yet']]);I.welcome=ws;
 const sg=(w,h,tex,x,y,z,ry)=>{const m=new T.Mesh(G(new T.PlaneGeometry(w,h)),bas(0xffffff,{map:tex}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);const f=new T.Mesh(G(merge([[bxg(w+.5,.35,.4),M4(0,h/2+.1,-.25)],[bxg(w+.5,.35,.4),M4(0,-h/2-.1,-.25)],[bxg(.35,h+.5,.4),M4(-w/2-.1,0,-.25)],[bxg(.35,h+.5,.4),M4(w/2+.1,0,-.25)],[bxg(w,h,.3),M4(0,0,-.2)]])),std(0x0b0b0e,{metalness:.6,roughness:.4}));f.position.set(x,y,z);f.rotation.y=ry||0;A(f);return m};
 sg(14,7,ws,0,17,0,0);
 sg(7,7,screenTex(512,512,(g,w,h)=>{txt(g,'TOURNAMENTS',w/2,60,38,GOLD_S);txt(g,'Event schedule',w/2,200,30,'#e7ecff','Rajdhani,system-ui');txt(g,'is shown here once the',w/2,250,28,'#9fb0e8','Rajdhani,system-ui');txt(g,'tournament service is live.',w/2,290,28,'#9fb0e8','Rajdhani,system-ui')}),-11,17,0,0);
 sg(7,7,screenTex(512,512,(g,w,h)=>{txt(g,'FEATURED PLAYERS',w/2,60,34,GOLD_S);txt(g,'Top players appear here',w/2,200,30,'#e7ecff','Rajdhani,system-ui');txt(g,'when rankings are',w/2,250,28,'#9fb0e8','Rajdhani,system-ui');txt(g,'connected.',w/2,290,28,'#9fb0e8','Rajdhani,system-ui')}),11,17,0,0);
 for(let i=-1;i<=1;i+=2)mesh(G(new T.CylinderGeometry(.06,.06,H-20,4)),gold,i*7.6,(H+20)/2,0);
 /* sculptures */
 const kg=G(giantKingGeo());
 const ped=(r,h,x,z,y)=>mesh(G(new T.CylinderGeometry(r,r*1.06,h,28)),bmarble,x,(y||0)+h/2,z);
 ped(8.6,.6,0,-14);ped(7.3,.6,0,-14,.6);ped(6.2,1.2,0,-14,1.2);mesh(G(new T.TorusGeometry(8.6,.16,6,40)),gold,0,.62,-14).rotation.x=PI/2;mesh(G(new T.TorusGeometry(6.2,.16,6,40)),gold,0,2.42,-14).rotation.x=PI/2;
 mesh(kg,gold,0,2.4,-14);I.colC.push([0,-14,9.0]);
 const small=[[-16,16],[16,16]];small.forEach(p=>{ped(2.1,2.4,p[0],p[1]);mesh(G(new T.TorusGeometry(2.1,.1,6,20)),gold,p[0],2.4,p[1]).rotation.x=PI/2;const k=new T.Mesh(kg,gold);k.position.set(p[0],2.4,p[1]);k.scale.setScalar(.42);A(k);I.colC.push([p[0],p[1],2.6])});
 const gq=giantQueen();ped(5,1,-15.5,-33.5);const q=mesh(gq.body,bmarble,-15.5,1,-33.5);const qt=mesh(gq.trim,gold,-15.5,1,-33.5);I.colC.push([-15.5,-33.5,5.2]);
 const kn=G(knightGeo(true));[[-17,0,0],[17,0,PI]].forEach(p=>{ped(3.2,1.6,p[0],p[1]);const k=new T.Mesh(kn,silver);k.position.set(p[0],1.6,p[1]);k.rotation.y=p[2];k.scale.setScalar(13);A(k);I.colC.push([p[0],p[1],3.4])});
 /* display cases with large pieces */
 const PG=pieceGeos();own.pg=PG;Object.values(PG).forEach(G);
 const cases=[[-38,15,'queen'],[38,15,'rook'],[-47,10,'knight'],[47,10,'bishop'],[-47,-12,'king'],[47,-12,'queen'],[-47,-28,'rook'],[47,-28,'knight']],cgl=G(new T.BoxGeometry(4,9.5,4));
 cases.forEach(c=>{const wall=Math.abs(c[0])>40;mesh(G(new T.CylinderGeometry(1.8,2,1.6,16)),bmarble,c[0],.8,c[1]);const pcs=new T.Mesh(PG[c[2]],c[2]==='rook'||c[2]==='bishop'?silver:gold);pcs.position.set(c[0],1.6,c[1]);pcs.scale.setScalar(5.2);if(c[2]==='knight')pcs.rotation.y=c[0]<0?0:PI;A(pcs);
  mesh(cgl,glass,c[0],5.4,c[1]);mesh(G(merge([[bxg(4.2,.3,4.2),M4(0,10.2,0)],[bxg(.2,9.4,.2),M4(-2,5.4,-2)],[bxg(.2,9.4,.2),M4(2,5.4,-2)],[bxg(.2,9.4,.2),M4(-2,5.4,2)],[bxg(.2,9.4,.2),M4(2,5.4,2)]])),gold,c[0],0,c[1]);I.colC.push([c[0],c[1],2.8])});
 /* wall artwork (front wall) */
 const arts=[['knight',-18],['crown',-30],['queen',-42],['rook',18],['king',30],['knight',42]];arts.forEach(a=>{const t=artTex(a[0]),m=new T.Mesh(G(new T.PlaneGeometry(7.5,9.4)),bas(0xffffff,{map:t}));m.position.set(a[1],12,Z1-.1);m.rotation.y=PI;A(m)});
 // gold frames for the art
 mesh(merge(arts.flatMap(a=>[[bxg(8.2,.35,.3),M4(a[1],17,Z1-.2)],[bxg(8.2,.35,.3),M4(a[1],7,Z1-.2)],[bxg(.35,10.4,.3),M4(a[1]-3.95,12,Z1-.2)],[bxg(.35,10.4,.3),M4(a[1]+3.95,12,Z1-.2)]])),gold);
 /* ---- area signs ---- */
 const sign2=(text,x,y,z,w,ry)=>{const t=cvTex(1024,160,(g,ww,hh)=>{g.fillStyle='#0b0b0f';g.fillRect(0,0,ww,hh);g.strokeStyle=GOLD_S;g.lineWidth=8;g.strokeRect(6,6,ww-12,hh-12);txt(g,text,ww/2,hh/2+3,66,GOLD_S)});const m=new T.Mesh(G(new T.PlaneGeometry(w,w*160/1024)),bas(0xffffff,{map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);return m};
 sign2('PROFESSIONAL ARENA',0,25,-37.3,14);sign2('CASUAL CHESS',-36,23,-4,11);sign2('CASUAL CHESS',36,23,-4,11);sign2('VIP LOUNGE',38,17.5,-33.4,9);sign2('TRAINING ROOM',-38,17.5,-33.4,10);sign2('RECEPTION',0,22.6,10,9);
 [-36,36].forEach(x=>{[-3,3].forEach(d=>mesh(G(new T.CylinderGeometry(.05,.05,H-23,4)),gold,x+d*1.7,(H+23)/2,-4))});
 /* ===== STAGE / ARENA ===== */
 const stT=cvTex(1024,1024,(g,w,h)=>{g.fillStyle='#0c0c12';g.fillRect(0,0,w,h);marbleVeins(g,w,h,70,true);g.strokeStyle=GOLD_S;[.98,.9,.55].forEach((f,i)=>{g.lineWidth=i?4:10;g.beginPath();g.arc(w/2,h/2,w/2*f,0,6.3);g.stroke()});for(let i=0;i<16;i++){const a=i*PI/8;g.lineWidth=3;g.beginPath();g.moveTo(w/2+cos(a)*w*.28,h/2+sin(a)*h*.28);g.lineTo(w/2+cos(a)*w*.44,h/2+sin(a)*h*.44);g.stroke()}});
 const stage=mesh(G(new T.CircleGeometry(STAGE.r,48)),std(0xffffff,{map:stT,roughness:.2,metalness:.2}),STAGE.x,STAGE_H+.02,STAGE.z);stage.rotation.x=-PI/2;envMats.push(stage.material);
 mesh(G(new T.CylinderGeometry(STAGE.r,STAGE.r+.2,STAGE_H,48)),bmarble,STAGE.x,STAGE_H/2,STAGE.z);mesh(G(new T.TorusGeometry(STAGE.r,.18,6,48)),gold,STAGE.x,STAGE_H,STAGE.z).rotation.x=PI/2;
 [[13.4,.47],[12.5,.93],[11.7,1.4]].forEach(s=>{const o=mesh(G(new T.CylinderGeometry(s[0],s[0],s[1],24,1,false,-.55,1.1)),bmarble,STAGE.x,s[1]/2,STAGE.z)});
 for(let a=0;a<44;a++){const th=a/44*PI*2,dd=Math.min(th,PI*2-th);if(dd<.62)continue;I.colC.push([STAGE.x+sin(th)*11.9,STAGE.z+cos(th)*11.9,1.3])}
 // light truss + beams over stage
 const tr=[[new T.TorusGeometry(9,.22,6,36),M4(0,27,STAGE.z).multiply(new T.Matrix4().makeRotationX(PI/2))]];for(let i=0;i<8;i++){const a=i*PI/4;tr.push([new T.CylinderGeometry(.5,.8,1.4,8),M4(sin(a)*9,26.2,STAGE.z+cos(a)*9)])}mesh(merge(tr),gold);
 const bg=G(new T.ConeGeometry(2.8,25,16,1,true));bg.translate(0,-12.5,0);const bl=[];for(let i=0;i<8;i++){const a=i*PI/4;bl.push(mat(sin(a)*9*.55,26.0,STAGE.z+cos(a)*9*.55,0,1))}
 A(instanced(bg,bas(0xdfe8ff,{transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false}),bl));
 // big arena screens
 const ana=analysisScreen();sg(22,11,arenaScreen(),0,16,Z0+.4,0);sg(10,6,ana,-23.4,12,STAGE.z,PI/2);sg(10,6,ana,23.4,12,STAGE.z,-PI/2);
 // audience blocks
 const seatsA=[],tier=[],aud=[];[-1,1].forEach(s=>{[0,1,2].forEach(r=>{const x=s*(15.4+r*2.6),y=r*.8;tier.push([bxg(2.6,y+.8,18),M4(x+(s>0?-.2:.2),(y+.8)/2,-49)]);for(let k=0;k<5;k++){const z=-57+k*3.6;aud.push(mat(x,y+.8,z,s>0?PI/2:-PI/2,.82))}});I.colA.push([s>0?13.8:-22.6,-58.5,s>0?22.6:-13.8,-39.5])});
 mesh(merge(tier),std(0x15151b,{roughness:.8}),0,0,0);const chairG=chairGeos();G(chairG.body);G(chairG.frame);
 /* ===== tables ===== */
 const gp={ped:{w:[],m:[]},top:{w:[],m:[]},brd:{w:[],m:[]},trim:[],lamp:[],cone:[]},chairs=[],pieceGroups={},pset={};
 const tgeo=tableGeos();Object.values(tgeo).forEach(G);
 const bgW=G(new T.PlaneGeometry(BOARD_P,BOARD_P));bgW.rotateX(-PI/2);
 const lampG=G(merge([[new T.CylinderGeometry(.03,.03,16,4),M4(0,8,0)],[new T.ConeGeometry(1.0,.9,14,1,true),M4(0,.0,0)],[new T.SphereGeometry(.22,6,5),M4(0,-.2,0)]]));
 const coneG=G(new T.ConeGeometry(2.9,8.2,16,1,true));coneG.translate(0,-4.1,0);
 const pg={};Object.keys(PG).forEach(k=>pg[k]=PG[k]);
 const woodW=std(0xe9d3a3,{roughness:.4,metalness:.05}),woodB=std(0x2a1a12,{roughness:.35,metalness:.1});envMats.push(woodW,woodB);
 const sets={casL:[woodW,woodB],casR:[woodW,woodB],train:[woodW,woodB],vip:[silver,gold],champ:[silver,gold]};
 const placed={};const lay=[['pawn',8,[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5].map(f=>[f,1])],['rook',2,[[-3.5,0],[3.5,0]]],['knight',2,[[-2.5,0],[2.5,0]]],['bishop',2,[[-1.5,0],[1.5,0]]],['queen',1,[[-.5,0]]],['king',1,[[.5,0]]]];
 I.tableDefs.forEach(td=>{const x=td.position.x,z=td.position.z,y0=td.position.y,rot=td.rotationY,s=sin(rot),c=cos(rot),vip=td.zone==='vip'||td.zone==='champ',wood=!vip;
  gp.ped[wood?'w':'m'].push(mat(x,y0,z,rot));gp.top[wood?'w':'m'].push(mat(x,y0,z,rot));gp.brd[wood?'w':'m'].push(mat(x,y0+TOP_Y+.004,z,rot));gp.trim.push(mat(x,y0,z,rot));
  gp.lamp.push(mat(x,y0+TOP_Y+8.6+(td.zone==='champ'?3:0),z,0));gp.cone.push(mat(x,y0+TOP_Y+8.2+(td.zone==='champ'?3:0),z,0));
  [1,-1].forEach(sg2=>{const k=sg2*CHAIR_D;chairs.push(mat(x+s*k,y0,z+c*k,sg2>0?rot:rot+PI,td.zone==='champ'?1.12:1))});
  // pieces: board-local (white at +z), world = table pos + R(rot)*local
  const grp=pieceGroups[td.group]||(pieceGroups[td.group]={});
  ['w','b'].forEach(side=>lay.forEach(L=>{const key=L[0]+side;const arr=grp[key]||(grp[key]=[]);
   L[2].forEach(p=>{const lx=p[0]*SQ,lz=(side==='w'?1:-1)*(3.5-p[1])*SQ,wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;let ry=rot+(side==='w'?0:PI);if(L[0]==='knight')ry=rot+(side==='w'?PI/2:-PI/2);
    arr.push(mat(wx,y0+TOP_Y+.02,wz,ry,1))})}));
  I.tables.push({label:td.id,x,z,r:3.4,def:td});
  I.colC.push([x,z,3.35]);[1,-1].forEach(sg2=>I.colC.push([x+s*sg2*CHAIR_D,z+c*sg2*CHAIR_D,1.15]));
 });
 const pedG=tgeo.ped,topG=tgeo.top;
 [['w',walnut],['m',bmarble]].forEach(([k,m])=>{A(instanced(pedG,m,gp.ped[k]));A(instanced(topG,m,gp.top[k]))});
 A(instanced(tgeo.trim,gold,gp.trim));
 const bw=boardTex('wood'),bm=boardTex('marble');A(instanced(bgW,std(0xffffff,{map:bw,roughness:.45}),gp.brd.w));A(instanced(bgW,std(0xffffff,{map:bm,roughness:.25,metalness:.1}),gp.brd.m));
 A(instanced(chairG.body,leather,chairs.concat(aud)));A(instanced(chairG.frame,gold,chairs.concat(aud)));
 A(instanced(lampG,gold,gp.lamp));A(instanced(coneG,bas(0xffe2a8,{transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false}),gp.cone));
 Object.keys(pieceGroups).forEach(gk=>{const g=pieceGroups[gk],ms=[],ss=sets[gk];I.groups[gk]=ms;Object.keys(g).forEach(key=>{const type=key.slice(0,-1),side=key.slice(-1),m=instanced(pg[type],ss[side==='w'?0:1],g[key]);ms.push(m);A(m)});});
 /* ===== VIP + training partitions ===== */
 const gl=[],fr=[];const pane=(x,z,w,d)=>{const m=new T.Mesh(G(new T.BoxGeometry(w,18,d)),glass);m.position.set(x,9,z);A(m)};
 pane(24,-48,.2,28);pane(-24,-48,.2,28);pane(29,-34,10,.2);pane(46,-34,8,.2);pane(-46,-34,8,.2);pane(-29,-34,10,.2);
 [[24,-48,.5,28,0],[-24,-48,.5,28,0],[29,-34,10,.5,1],[46,-34,8,.5,1],[-46,-34,8,.5,1],[-29,-34,10,.5,1]].forEach(f=>{const w=f[2],d=f[3];fr.push([bxg(w,.5,d),M4(f[0],18,f[1])],[bxg(w,.5,d),M4(f[0],.25,f[1])]);const len=f[4]?w:d,n=Math.round(len/5);for(let i=0;i<=n;i++){const o=-len/2+i*len/n;fr.push([f[4]?bxg(.35,18,.5):bxg(.5,18,.35),M4(f[4]?f[0]+o:f[0],9,f[4]?f[1]:f[1]+o)])}});
 // gate frame
 fr.push([bxg(.6,18,.7),M4(34,9,-34)],[bxg(.6,18,.7),M4(42,9,-34)],[bxg(8.6,.6,.7),M4(38,17.7,-34)]);fr.push([bxg(.6,18,.7),M4(-34,9,-34)],[bxg(.6,18,.7),M4(-42,9,-34)],[bxg(8.6,.6,.7),M4(-38,17.7,-34)]);
 mesh(merge(fr),gold);
 I.colA.push([23.7,-62,24.3,-34],[-24.3,-62,-23.7,-34],[24,-34.3,34,-33.7],[42,-34.3,50,-33.7],[-50,-34.3,-42,-33.7],[-34,-34.3,-24,-33.7]);
 // VIP gate (sliding glass), closed until permitted
 const gate=[];[-1,1].forEach(s=>{const g=new T.Mesh(G(new T.BoxGeometry(3.9,16,.14)),glass);g.position.set(38+s*2,8,-34);A(g);gate.push({m:g,s})});I.gate=gate;I.gateBox=[34,-34.4,42,-33.6];I.colA.push(I.gateBox);
 const rope=G(new T.CylinderGeometry(.08,.08,3.9,6));[-1,1].forEach(s=>{const r=new T.Mesh(rope,MT(new T.MeshStandardMaterial({color:0x7a0a1a,roughness:.7})));r.position.set(38+s*2,2.6,-32.8);r.rotation.z=PI/2;A(r)});
 // VIP lounge furnishings
 const sf=sofaGeos();G(sf.body);G(sf.frame);const sofas=[mat(48.4,0,-40,PI/2,1),mat(48.4,0,-48,PI/2,1),mat(48.4,0,-56,PI/2,1),mat(27,0,-58.5,0,.8)];A(instanced(sf.body,std(0x1b1626,{roughness:.55}),sofas));A(instanced(sf.frame,gold,sofas));
 [-40,-48,-56].forEach(zc=>I.colA.push([46.8,zc-3.6,50,zc+3.6]));I.colA.push([24.4,-60.5,29.9,-56.4]);
 [[26,-37.5],[48,-37.5]].forEach(p=>{ped(1.6,2,p[0],p[1]);const k=new T.Mesh(kg,gold);k.position.set(p[0],2,p[1]);k.scale.setScalar(.28);A(k);I.colC.push([p[0],p[1],2])});
 [[37,-48.5]].forEach(p=>{mesh(G(new T.CylinderGeometry(1.4,1.6,1.4,18)),bmarble,p[0],.7,p[1]);mesh(G(new T.CylinderGeometry(1.45,1.45,.1,18)),gold,p[0],1.45,p[1]);I.colC.push([p[0],p[1],1.8])});
 // training room displays
 const dgt=diagramTex();[-40,-48,-56].forEach(z=>{const m=new T.Mesh(G(new T.PlaneGeometry(6.4,8)),bas(0xffffff,{map:dgt}));m.position.set(-49.35,10,z);m.rotation.y=PI/2;A(m)});
 [-42,-30].forEach(x=>{sg(12,6,ana,x,13,Z0+.4,0)});
 const lesson=screenTex(512,640,(g,w,h)=>{txt(g,'HOW TO PLAY',w/2,56,40,GOLD_S);['Pawn: forward 1 (2 first move), captures diagonally','Rook: any distance, straight','Bishop: any distance, diagonal','Knight: L-shape, jumps pieces','Queen: rook + bishop','King: one square any direction','Check, checkmate, castling, en passant'].forEach((s,i)=>txt(g,s,w/2,130+i*62,22,'#dfe6ff','Rajdhani,system-ui'))});
 const lm=new T.Mesh(G(new T.PlaneGeometry(7,8.75)),bas(0xffffff,{map:lesson}));lm.position.set(-23.6,10,-40);lm.rotation.y=PI/2*-1;A(lm);
 /* ===== environment reflections (rendered once) ===== */
 I.envMats=envMats;
 return I}
/* ---------- runtime ---------- */
let CUR=null,PANEL=null,AUD=null,GAME=null,fpsAcc=0,fpsN=0,lowDone=false,stepAcc=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm3=t=>t*t*(3-2*t);
const ENTRY_LABEL={quick:'Play the Computer',friend:'Play With Friend',private:'Private Room',tournament:'Tournament',practice:'Practice'};
function groundY(x,z){const dx=x-STAGE.x,dz=z-STAGE.z,d=Math.hypot(dx,dz);if(d<11.7)return STAGE_H;const th=Math.atan2(dx,dz);if(Math.abs(th)<.55){if(d<12.5)return STAGE_H*.66;if(d<13.4)return STAGE_H*.33}return 0}
function collide(p,r,I){for(let pass=0;pass<2;pass++){
 for(const c of I.colC){const dx=p.x-c[0],dz=p.z-c[1],d=Math.hypot(dx,dz),m=c[2]+r;if(d<m){if(d>1e-4){p.x=c[0]+dx/d*m;p.z=c[1]+dz/d*m}else p.x+=m}}
 const boxes=I.gateBox&&!I.vipOpen?I.colA:I.colA.filter(b=>b!==I.gateBox);
 for(const b of boxes){const cx=clamp(p.x,b[0],b[2]),cz=clamp(p.z,b[1],b[3]),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
  if(d<r){if(d>1e-4){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const l=p.x-b[0],rr=b[2]-p.x,t=p.z-b[1],bt=b[3]-p.z,m=Math.min(l,rr,t,bt);if(m===l)p.x=b[0]-r;else if(m===rr)p.x=b[2]+r;else if(m===t)p.z=b[1]-r;else p.z=b[3]+r}}}}
 p.x=clamp(p.x,X0+2,X1-2);p.z=clamp(p.z,Z0+2,Z1-1)}

/* ---------- procedural audio (original, generated with WebAudio) ---------- */
function makeAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;let ctx;try{ctx=new AC()}catch(e){return null}
 const out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination);const nodes=[];
 const noiseBuf=(()=>{const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})();
 const noise=(loop)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=!!loop;return s};
 // soft ambient pad (slowly breathing chord)
 const pad=ctx.createGain();pad.gain.value=.05;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=850;pad.connect(lp);lp.connect(out);
 [[110,'sine'],[164.8,'sine'],[220,'triangle'],[277.2,'sine'],[329.6,'sine']].forEach((f,i)=>{const o=ctx.createOscillator();o.type=f[1];o.frequency.value=f[0];o.detune.value=(i-2)*4;const g=ctx.createGain();g.gain.value=.22;const l=ctx.createOscillator();l.frequency.value=.05+i*.017;const lg=ctx.createGain();lg.gain.value=.12;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(pad);o.start();l.start();nodes.push(o,l)});
 // room tone
 const rt=noise(true),rf=ctx.createBiquadFilter();rf.type='bandpass';rf.frequency.value=260;rf.Q.value=.6;const rg=ctx.createGain();rg.gain.value=.018;rt.connect(rf);rf.connect(rg);rg.connect(out);rt.start();nodes.push(rt);
 // audience murmur (gain follows proximity to the arena)
 const cr=noise(true),cf=ctx.createBiquadFilter();cf.type='bandpass';cf.frequency.value=620;cf.Q.value=.5;const cg=ctx.createGain();cg.gain.value=0;cr.connect(cf);cf.connect(cg);cg.connect(out);cr.start();nodes.push(cr);
 const env=(g,t,a,d,peak)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const A={ctx,muted:false,
  step(wood){const t=ctx.currentTime,s=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='highpass';f.frequency.value=wood?900:1900;s.connect(f);f.connect(g);g.connect(out);env(g,t,.003,.07,.05);s.start(t,Math.random(),.1);
   const o=ctx.createOscillator(),og=ctx.createGain();o.frequency.value=wood?110:150;o.connect(og);og.connect(out);env(og,t,.004,.09,.04);o.start(t);o.stop(t+.12)},
  chair(){const t=ctx.currentTime,s=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(160,t+.35);s.connect(f);f.connect(g);g.connect(out);env(g,t,.03,.32,.09);s.start(t,Math.random(),.4)},
  blip(up){const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(up?560:760,t);o.frequency.linearRampToValueAtTime(up?820:520,t+.09);o.connect(g);g.connect(out);env(g,t,.01,.14,.05);o.start(t);o.stop(t+.2)},
  chime(){const t=ctx.currentTime;[784,1175].forEach((fr,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=fr;o.connect(g);g.connect(out);env(g,t+i*.12,.01,.9,.035);o.start(t+i*.12);o.stop(t+1.3)})},
  update(px,pz){const d=Math.hypot(px-STAGE.x,pz-STAGE.z);cg.gain.value=clamp(1-d/34,0,1)*.035;pad.gain.value=.05*(1-clamp((Math.hypot(px+37,pz+48)<18?1:0)*.6,0,1))},
  setMuted(m){A.muted=!!m;out.gain.value=m?0:.55},
  dispose(){try{nodes.forEach(n=>{try{n.stop()}catch(e){}});ctx.close()}catch(e){}}};
 return A}

/* ---------- UI panel (entry types) ---------- */
function ensureStyle(){if(document.getElementById('cc-style'))return;const s=document.createElement('style');s.id='cc-style';
 s.textContent='#cc-panel{position:fixed;right:max(14px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);z-index:45;width:236px;padding:12px;border:1.5px solid #d9a83a;border-radius:14px;background:linear-gradient(#14110c,#09080a);color:#f5ecd6;font-family:Rajdhani,system-ui,sans-serif;font-weight:700;box-shadow:0 0 22px rgba(217,168,58,.25);display:none}'+
 '#cc-panel h4{margin:0 0 2px;font:800 14px Orbitron,sans-serif;color:#d9a83a;letter-spacing:.08em}#cc-panel .s{font-size:13px;color:#b9ab86;margin-bottom:8px}'+
 '#cc-panel button{display:block;width:100%;margin:5px 0;padding:9px 10px;border-radius:10px;border:1px solid #d9a83a;background:#1d1810;color:#f5ecd6;font:700 15px Rajdhani,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'+
 '#cc-panel button.p{background:linear-gradient(#e7c25e,#b88a22);color:#1b1305}#cc-panel .m{min-height:34px;font-size:13px;color:#ffcf66;margin-top:4px}'+
 '@media (max-height:430px){#cc-panel{width:210px;padding:8px}#cc-panel button{padding:6px 8px;margin:3px 0;font-size:14px}#cc-panel .s{margin-bottom:4px}}';document.head.appendChild(s)}
function panel(){if(PANEL)return PANEL;ensureStyle();const d=document.createElement('div');d.id='cc-panel';d.addEventListener('pointerdown',e=>e.stopPropagation());(document.getElementById('stage')||document.body).appendChild(d);own.dom.push(d);PANEL=d;return d}
function hidePanel(){if(PANEL)PANEL.style.display='none'}
function showPanel(I,td,seated){const d=panel();d.innerHTML='';const h=document.createElement('h4');h.textContent=td.zone==='champ'?'CHAMPIONSHIP TABLE':'CHESS TABLE';const s=document.createElement('div');s.className='s';s.textContent=td.id+(seated?' · seated':'');d.append(h,s);
 td.entryTypes.forEach((k,i)=>{const b=document.createElement('button');b.textContent=ENTRY_LABEL[k];if(i===0)b.className='p';b.addEventListener('click',()=>launch(I,td,k));d.appendChild(b)});
 const msg=document.createElement('div');msg.className='m';msg.id='cc-msg';d.appendChild(msg);
 const st=document.createElement('button');st.textContent=seated?'Stand up':'Close';st.addEventListener('click',()=>seated?standUp(I):closeTournament(I));d.appendChild(st);d.style.display='block'}
function setMsg(t){const m=document.getElementById('cc-msg');if(m)m.textContent=t}

/* ---------- launch / integration ---------- */
function ctxFor(I,td,entry){const side=I.cur&&I.cur.side||'white';return{tableId:td.id,zone:td.zone,entryType:entry,seat:side,table:td,seatInfo:td.seats[side],board:td.board,camera:td.seats[side].camera,
 returnToClub:()=>returnToClub(),returnToCity:()=>returnToCity(),standUp:()=>standUp(I)}}
function launch(I,td,entry){const ctx=ctxFor(I,td,entry);if(AUD)AUD.blip(true);
 const ev=new CustomEvent(EV.LAUNCH,{detail:ctx,cancelable:true});window.dispatchEvent(ev);let handled=ev.defaultPrevented;
 if(GAME&&typeof GAME.launch==='function'){try{const r=GAME.launch(ctx);if(r!==false)handled=true}catch(e){console.error('[AlphaChessClub] game launch failed',e)}}
 setMsg(handled?'Launching '+ENTRY_LABEL[entry]+'...':'Chess game service is not connected yet. Launch event sent for '+td.id+' ('+ENTRY_LABEL[entry]+').')}
function closeTournament(I){hidePanel();I.st='walk';refreshPrompt(I,true)}
function sitDown(I,td){const side=I.nearSide||'white',seat=td.seats[side];I.cur={td,side};I.st='toSeat';I.stT=0;I.from={x:pl.position.x,y:pl.position.y,z:pl.position.z,face};I.to=seat;hidePanel();if(AUD)AUD.chair();
 td.status='seated';const near=$('near');near.style.display='block';near.textContent=td.id+' - '+side.toUpperCase()+' SEAT'}
function standUp(I){if(!I.cur||I.st==='standing'||I.st==='walk')return;const{td,side}=I.cur,seat=td.seats[side];hidePanel();BZ.hold=null;I.st='standing';I.stT=0;I.from={x:pl.position.x,y:pl.position.y,z:pl.position.z};I.to={x:seat.stand.x,y:seat.stand.y,z:seat.stand.z};if(AUD)AUD.chair();
 window.dispatchEvent(new CustomEvent(EV.STAND,{detail:{tableId:td.id,seat:side}}))}
function returnToClub(){const I=CUR;if(!I)return;if(I.st==='seated')standUp(I);else{hidePanel();I.st='walk'}}
function returnToCity(){if(!CUR)return;window.dispatchEvent(new CustomEvent(EV.RETURN_CITY,{detail:{}}));if(typeof leaveBuilding==='function')leaveBuilding()}
function openVip(I){if(I.vipOpen)return;const ok=API.config.vipAllowed();if(!ok){toast('VIP Lounge is for members only');return}I.vipOpen=true;if(AUD)AUD.chime();window.dispatchEvent(new CustomEvent(EV.VIP,{detail:{}}));toast('Welcome to the VIP Lounge')}

/* ---------- interaction points ---------- */
function buildPoints(I){const P=[];
 P.push({id:'exit',x:0,z:21.2,r:2.4,prompt:'LEAVE CHESS CLUB',act:'EXIT',run:()=>{if(AUD)AUD.blip(false);returnToCity()}});
 I.tableDefs.forEach(td=>{P.push({id:td.id,x:td.position.x,z:td.position.z,r:td.interaction.radius,prompt:td.interaction.prompt,act:td.zone==='train'?'PRACTICE':td.zone==='champ'?'JOIN':'PLAY',td,
  run:()=>{if(td.zone==='champ'){I.st='panel';showPanel(I,td,false);if(AUD)AUD.blip(true)}else sitDown(I,td)}})});
 [[-17.8,-49],[17.8,-49]].forEach((p,i)=>P.push({id:'watch'+i,x:p[0],z:p[1],r:6,prompt:'WATCH MATCH',act:'WATCH',run:()=>{window.dispatchEvent(new CustomEvent(EV.LAUNCH,{detail:{kind:'watch',tableId:I.tableDefs[I.tableDefs.length-1].id,entryType:'watch'},cancelable:true}));toast(GAME&&GAME.watch?'Opening match...':'No live match is connected to the arena yet')}}));
 P.push({id:'vip',x:38,z:-31.5,r:4.4,prompt:'ENTER VIP LOUNGE',act:'ENTER',show:()=>!I.vipOpen,run:()=>openVip(I)});
 return P}
function refreshPrompt(I,force){const p=I.hot,a=$('act'),nr=$('near');if(I.st!=='walk')return;
 if(p!==I.shown||force){I.shown=p;if(p){a.textContent=p.act;a.classList.add('hot');nr.style.display='block';nr.style.borderColor='#d9a83a';nr.textContent=p.prompt}else{a.textContent='INTERACT';a.classList.remove('hot');nr.style.display='none'}}}

/* ---------- per-frame step (replaces the generic interior step) ---------- */
function step(dt,ts){const I=CUR;if(!I)return;const p=pl.position;I.time+=dt;
 // adaptive quality: one-way drop to pixel ratio 1 if the device struggles
 if(!lowDone){fpsAcc+=dt;fpsN++;if(fpsN>=120){if(fpsAcc/fpsN>.036&&ren.getPixelRatio()>1){ren.setPixelRatio(1);onResize()}lowDone=true}}
 let mv=0;
 if(I.st==='walk'){
  let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);const m=Math.min(1,Math.hypot(ix,iy));
  if(m>.08){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),rx=-Math.cos(camYaw),rz=Math.sin(camYaw);let dx=fx*iy+rx*ix,dz=fz*iy+rz*ix;const dl=Math.hypot(dx,dz);dx/=dl;dz/=dl;const spd=(m>.55?10:4.6)*dt;mv=m>.55?1:.5;
   p.x+=dx*spd;p.z+=dz*spd;let da=Math.atan2(dx,dz)-face;da=Math.atan2(Math.sin(da),Math.cos(da));face+=da*Math.min(1,dt*12);
   stepAcc+=spd;if(stepAcc>2.7){stepAcc=0;if(AUD)AUD.step(p.x<-24&&p.z<-34)}}
  collide(p,1.1,I);const gy=groundY(p.x,p.z);p.y+=(gy-p.y)*Math.min(1,dt*14);
  // nearest interaction point
  let best=null,bd=1e9;for(const q of I.points){if(q.show&&!q.show())continue;const d=Math.hypot(p.x-q.x,p.z-q.z)-q.r;if(d<0&&d<bd){bd=d;best=q}}
  if(best&&best.td){const td=best.td,wp=td.seats.white.chair,bp=td.seats.black.chair;I.nearSide=Math.hypot(p.x-wp.x,p.z-wp.z)<=Math.hypot(p.x-bp.x,p.z-bp.z)?'white':'black'}
  I.hot=best;refreshPrompt(I);
 }else if(I.st==='toSeat'||I.st==='standing'){
  I.stT+=dt/(I.st==='toSeat'?.8:.6);const k=sm3(Math.min(1,I.stT));const to=I.to;const tx=to.player?to.player.x:to.x,tz=to.player?to.player.z:to.z,ty=to.player?to.player.y:to.y;
  p.x=I.from.x+(tx-I.from.x)*k;p.z=I.from.z+(tz-I.from.z)*k;p.y=I.from.y+(ty-I.from.y)*k;
  if(I.st==='toSeat'){let da=to.face-I.from.face;da=Math.atan2(Math.sin(da),Math.cos(da));face=I.from.face+da*k;mv=0}else{const sf=I.cur.td.seats[I.cur.side];let df=Math.atan2(sf.stand.x-sf.chair.x,sf.stand.z-sf.chair.z)-face;df=Math.atan2(Math.sin(df),Math.cos(df));face+=df*Math.min(1,dt*6);mv=.5}
  if(I.stT>=1){if(I.st==='toSeat'){I.st='seated';BZ.hold='chess_idle';const td=I.cur.td;showPanel(I,td,true);window.dispatchEvent(new CustomEvent(EV.SEATED,{detail:ctxFor(I,td,null)}));const a=$('act');a.textContent='STAND';a.classList.add('hot');$('near').textContent=td.id+' - SEATED'}
   else{I.st='walk';I.cur.td.status='free';I.cur=null;I.shown=undefined;camYaw=face+PI;refreshPrompt(I,true)}}
 }
 if(I.st==='seated'){face=I.cur.td.seats[I.cur.side].face;mv=0}
 pl.rotation.y=face;blazeAnim(dt,mv,ts);
 // doors: automatic glass
 const near=Math.hypot(p.x,p.z-Z1)<10,tgt=near?3.1:0;I.doorT+=(tgt-I.doorT)*Math.min(1,dt*4);I.doorPanels.forEach(d=>d.g.position.x=d.s*(2.95+I.doorT));
 if(I.gate){const gt=I.vipOpen?1:0;I.gateT=(I.gateT||0)+(gt-(I.gateT||0))*Math.min(1,dt*3);I.gate.forEach(g=>g.m.position.x=38+g.s*(2+I.gateT*2.1))}
 // zone LOD: instanced piece sets only draw near the player
 for(const k in I.groups){const z=GROUPS[k],vis=Math.hypot(p.x-z.x,p.z-z.z)<z.r;I.groups[k].forEach(m=>m.visible=vis)}
 if(AUD)AUD.update(p.x,p.z);
 // camera
 let cp,ct;
 if(I.st==='seated'||(I.st==='toSeat'&&I.stT>.4)){const cm=I.cur.td.seats[I.cur.side].camera;tmp.set(cm.pos.x,cm.pos.y,cm.pos.z);tmp2.set(cm.target.x,cm.target.y+.4,cm.target.z);cam.position.lerp(tmp,Math.min(1,dt*3.2));I.look=I.look||new V();I.look.lerp(tmp2,Math.min(1,dt*4));cam.lookAt(I.look)}
 else{const d=13,cpch=camPitch,fx=Math.sin(camYaw),fz=Math.cos(camYaw);tmp.set(clamp(p.x-fx*d*Math.cos(cpch),X0+1.5,X1-1.5),clamp(p.y+3.5+d*Math.sin(cpch),2.5,H-4),clamp(p.z-fz*d*Math.cos(cpch),Z0+1.5,Z1-1));cam.position.lerp(tmp,Math.min(1,dt*8));I.look=I.look||new V();tmp2.set(p.x,p.y+3.5,p.z);I.look.lerp(tmp2,Math.min(1,dt*10));cam.lookAt(I.look)}
 ren.render(I.scene,cam)}

function onAct(){const I=CUR;if(!I)return;if(I.st==='seated'){standUp(I);return}if(I.st!=='walk'){if(I.st==='panel')closeTournament(I);return}
 if(!I.hot){toast('Walk to a table, the arena or the exit');return}I.hot.run()}

/* ---------- lifecycle ---------- */
function enter(I){CUR=I;I.st='walk';I.hot=null;I.shown=undefined;
 // static reflection probe rendered once (gives gold/marble/glass something to reflect)
 const plv=pl.visible;pl.visible=false;try{const rt=new T.WebGLCubeRenderTarget(128,{format:T.RGBFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});own.rts.push(rt);const cc=new T.CubeCamera(1,160,rt);cc.position.set(0,12,-14);I.scene.add(cc);cc.update(ren,I.scene);I.scene.remove(cc);I.env=rt;
  I.envMats.forEach(m=>{m.envMap=rt.texture;m.envMapIntensity=m.metalness>.5?1.0:.55;m.needsUpdate=true})}catch(e){console.warn('[AlphaChessClub] env probe skipped',e)}pl.visible=plv;
 I.points=buildPoints(I);pl.position.set(0,0,18.4);face=PI;camYaw=PI;camPitch=.5;pl.rotation.y=face;BZ.hold=null;
 cam.position.set(0,9,21);I.look=new V(0,3.5,14);cam.lookAt(I.look);near=null;nearIn=null;
 AUD=makeAudio();if(AUD){own.off.push(()=>{AUD&&AUD.dispose();AUD=null});AUD.chime()}
 const resume=()=>{if(AUD&&AUD.ctx.state==='suspended')AUD.ctx.resume()};addEventListener('pointerdown',resume);own.off.push(()=>removeEventListener('pointerdown',resume));resume();
 lowDone=false;fpsAcc=0;fpsN=0;stepAcc=0;
 window.dispatchEvent(new CustomEvent('alphamulti:chess:enter',{detail:{tables:API.tables.map(t=>t.id)}}))}
function leave(I){hidePanel();BZ.hold=null;I.st='walk';if(I.cur){I.cur.td.status='free';I.cur=null}CUR=null;window.dispatchEvent(new CustomEvent('alphamulti:chess:exit',{detail:{}}))}
function dispose(I){own.off.forEach(f=>{try{f()}catch(e){}});own.dom.forEach(d=>d.remove());PANEL=null;
 I.scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){o.geometry&&own.geos.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m)own.mats.add(m)})}});
 own.mats.forEach(m=>{['map','envMap','emissiveMap','alphaMap','roughnessMap'].forEach(k=>{if(m[k]&&m[k].isTexture&&!m[k].isCubeTexture&&!(m[k]&&m[k].isWebGLCubeRenderTarget))own.texs.add(m[k])});m.dispose()});
 own.texs.forEach(t=>{const c=t.userData&&t.userData.canvas;t.dispose();if(c){c.width=c.height=1}});own.geos.forEach(g=>g.dispose());own.rts.forEach(r=>r.dispose());
 I.scene.children.slice().forEach(ch=>I.scene.remove(ch));I.dead=true;own=null}

/* ---------- public integration API ---------- */
const API={version:'1.0.0',events:EV,config:{vipAllowed:()=>true},
 get tables(){return CUR?CUR.tableDefs:TABLE_DEFS},layout:{bounds:{x0:X0,x1:X1,z0:Z0,z1:Z1,height:H},stage:STAGE,entryTypes:ENTRY_LABEL},audioEmitters:AUDIO_EMITTERS,
 getTable(id){return(CUR?CUR.tableDefs:TABLE_DEFS).find(t=>t.id===id)||null},
 registerGame(h){GAME=h||null},returnToClub,returnToCity,standUp:()=>CUR&&standUp(CUR),isInside:()=>!!CUR,
 setAnnouncements(list){/* list: [[title,text],...] up to 3, shown on the reception display */if(CUR&&CUR.welcome&&Array.isArray(list)){CUR.welcome.userData.ann=list.map(a=>[String(a[0]),String(a[1])]);CUR.welcome.userData.redraw()}},
 setMuted(m){if(AUD)AUD.setMuted(m)},
 _build(b){const I=build(b);I.step=step;I.act=onAct;I.enter=()=>enter(I);I.leave=()=>leave(I);I.dispose=()=>dispose(I);return I}};
window.AlphaChessClub=API;
})();

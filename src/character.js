// The character: a stylized 3D figure built from shapes, the dress-up screen, and the little pictures of each item.
const AM_SKIN=['#fbd9c0','#f1b98f','#d69a6b','#a8693f','#6e4128'],AM_HAIRC=['#1a1412','#5a3522','#b9792f','#f1c75b','#d6d9e4','#c8384a','#7a4df0','#2fc3e8'];
const AM_CLOTH=['#2f6df0','#e0384a','#22a06b','#f0b429','#8b5cf6','#f2f4f8','#252833','#ff6fa8'],AM_HUE=[218,355,155,40,262,210,225,330];
// items are [name, level needed, optional picture framing]
const AM_CAT=[
 {id:'skin',label:'Skin',ckey:'skin',colors:AM_SKIN,focus:'head'},
 {id:'hair',label:'Hair',key:'hair',ckey:'hairc',colors:AM_HAIRC,focus:'head',shot:'head',items:[['Short',1],['Spiky',1],['Bun',1],['Pigtails',1],['Long',2],['Braids',3],['Mohawk',4],['Bald',1]]},
 {id:'face',label:'Face',key:'face',focus:'head',shot:'head',items:[['Smile',1],['Grin',1],['Wink',1],['Cool',2],['Calm',1]]},
 {id:'top',label:'Top',key:'top',ckey:'topc',colors:AM_CLOTH,focus:'top',shot:'top',items:[['Tee',1],['Hoodie',1],['Jacket',2],['Racer',3],['Armor',5],['Royal',8]]},
 {id:'legs',label:'Bottom',key:'legs',ckey:'legsc',colors:AM_CLOTH,focus:'legs',shot:'legs',items:[['Jeans',1],['Shorts',1],['Cargo',2],['Skirt',3],['Armor',5]]},
 {id:'shoes',label:'Shoes',key:'shoes',ckey:'shoec',colors:AM_CLOTH,focus:'feet',shot:'feet',items:[['Sneakers',1],['Boots',2],['Hi-tops',3],['Plated',6]]},
 {id:'gear',label:'Gear',key:'gear',ckey:'gearc',colors:AM_CLOTH,focus:'head',shot:'head',items:[['None',1],['Glasses',1],['Headset',2],['Visor',4],['Helmet',6],['Crown',10],['Wings',7,'back']]}];
const AM_SIZE={};for(const c of AM_CAT){if(c.key)AM_SIZE[c.key]=c.items.length;if(c.ckey)AM_SIZE[c.ckey]=c.colors.length}
const amDefault=()=>({skin:2,hair:0,hairc:0,face:0,top:0,topc:3,legs:0,legsc:6,shoes:0,shoec:5,gear:0,gearc:0});
const amClean=c=>{const d=amDefault();for(const k in d)if(c&&Number.isInteger(c[k])&&c[k]>=0&&c[k]<AM_SIZE[k])d[k]=c[k];return d};
// the 2D arena fighter wears this player's colours, skin and a hat that matches the hairstyle
const amFighterLook=c=>{const hk=c&&c.hero&&AM_HERO[c.hero];c=amClean(c);const l={body:AM_CLOTH[c.topc],trim:AM_CLOTH[c.legsc],skin:[0,1,2,3,3][c.skin],hat:['cap','bandana','hood','mohawk','goggles','helmet','cap','mohawk'][c.hair],pack:AM_HAIRC[c.hairc]};
 if(hk)Object.assign(l,{body:hk.suit,trim:hk.trim,pack:hk.glow,hat:AM_HERO_HAT[hk.helm]||'helmet',aura:hk.aura,cape:hk.cape?hk.suit:''});return l};
const amHue=c=>AM_HUE[amClean(c).topc];
const AM_FOCUS={full:{y:1.85,d:9.6},head:{y:2.95,d:4.3},top:{y:1.95,d:6.4},legs:{y:.95,d:6.4},feet:{y:.3,d:4.8}};
const AM_SHOT={full:{y:1.85,d:10.4},head:{y:2.95,d:3.7},top:{y:1.95,d:5.8},legs:{y:.95,d:5.8},feet:{y:.3,d:3.7},back:{y:2.2,d:5.8}};
const amFree=o=>o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});

function amFigure(look){
 const c=look&&look.hero?amHeroBase(look):amClean(look),g=new THREE.Group(),PI=Math.PI;
 const M=(col,r=.6,m=0)=>new THREE.MeshStandardMaterial({color:col,roughness:r,metalness:m}),sh=(col,k)=>'#'+new THREE.Color(col).multiplyScalar(k).getHexString();
 const TCOL=c.top===4?'#262b38':AM_CLOTH[c.topc],LCOL=c.legs===4?'#262b38':AM_CLOTH[c.legsc],SCOL=c.shoes===3?'#262b38':AM_CLOTH[c.shoec],GCOL=AM_CLOTH[c.gearc];
 const skin=M(AM_SKIN[c.skin],.5),hair=M(AM_HAIRC[c.hairc],.35,.1),top=M(TCOL,.65,c.top===4?.6:0),topD=M(sh(TCOL,.68)),legs=M(LCOL,.65,c.legs===4?.6:0),shoe=M(SCOL,.5,c.shoes===3?.6:0),gear=M(GCOL,.4,c.gear===4?.6:.1);
 skin.emissive=new THREE.Color(AM_SKIN[c.skin]).multiplyScalar(.12);
 const dark=M('#14161e',.45,.3),metal=M('#2e3340',.35,.8),white=M('#f4f6fb',.5),gold=M('#e8b04a',.3,.85),glow=new THREE.MeshStandardMaterial({color:'#9ff7ff',emissive:'#2be4ff',emissiveIntensity:1.3,roughness:.3});
 const put=(geo,m,x=0,y=0,z=0,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
 const sph=(r,w=22,h=16)=>new THREE.SphereGeometry(r,w,h),cyl=(a,b,h,s=20)=>new THREE.CylinderGeometry(a,b,h,s),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ring=(r,t,arc=PI*2)=>new THREE.TorusGeometry(r,t,8,28,arc);
 const arms=[];
 for(const s of[-1,1]){
  const leg=new THREE.Group();leg.position.set(s*.21,1.3,0);g.add(leg);
  if(c.legs===1){put(cyl(.19,.175,.52),legs,0,-.26,0,leg);put(cyl(.145,.135,.6),skin,0,-.82,0,leg)}
  else if(c.legs===3)put(cyl(.16,.14,1.1),skin,0,-.55,0,leg);
  else put(cyl(.19,.155,1.1),legs,0,-.55,0,leg);
  if(c.legs===2)put(box(.07,.24,.17),M(sh(LCOL,.72)),s*.165,-.5,0,leg);
  if(c.legs===4){put(box(.26,.22,.06),metal,0,-.62,.15,leg);put(box(.15,.04,.02),glow,0,-.62,.19,leg)}
  const foot=new THREE.Group();foot.position.set(s*.2,.1,.06);g.add(foot);
  if(c.shoes===1)put(cyl(.175,.195,.46),shoe,0,.24,-.06,foot);if(c.shoes===2)put(cyl(.165,.185,.34),shoe,0,.17,-.06,foot);
  put(box(.3,.16,.44),shoe,0,0,0,foot);put(sph(.15),shoe,0,0,.22,foot).scale.set(1.05,.9,1);put(box(.34,.06,.6),c.shoes===3?dark:white,0,-.09,.08,foot);
  if(c.shoes===3)put(box(.2,.04,.02),glow,0,.02,.3,foot);
  if(c.shoes===1)put(cyl(.2,.2,.05),dark,0,.46,-.06,foot);
  const arm=new THREE.Group();arm.position.set(s*.54,2.22,0);arm.rotation.z=s*.1;g.add(arm);arms.push(arm);
  const L=.82,sl=c.top===0?.3:.78;put(sph(.15),top,0,0,0,arm);put(cyl(.14,.125,sl),top,0,-sl/2,0,arm);if(sl<L)put(cyl(.115,.105,L-sl),skin,0,-sl-(L-sl)/2,0,arm);put(sph(.115),skin,0,-L-.03,0,arm);
  if(c.top===4){put(cyl(.13,.13,.05),glow,0,-.55,0,arm)}if(c.top===5)put(cyl(.13,.13,.07),gold,0,-.74,0,arm);
 }
 put(sph(.36),legs,0,1.32,0).scale.set(1.05,.75,.8);if(c.legs===3)put(cyl(.3,.52,.5),legs,0,1.14,0);
 const body=put(cyl(.4,.34,.9),top,0,1.85,0);body.scale.z=.76;put(sph(.4),top,0,2.28,0).scale.set(1,.42,.76);put(cyl(.1,.12,.2),skin,0,2.45,0);
 if(c.top===1){const hd=put(ring(.3,.11),top,0,2.36,-.15);hd.rotation.x=-.5;put(box(.34,.2,.08),topD,0,1.56,.26);for(const s of[-1,1])put(cyl(.012,.012,.28,6),white,s*.08,2.12,.3)}
 if(c.top===2){put(box(.09,.86,.03),white,0,1.85,.29);for(const s of[-1,1]){const k=put(box(.18,.1,.05),topD,s*.1,2.36,.2);k.rotation.z=s*.5}put(cyl(.32,.32,.08),topD,0,1.42,0).scale.z=.76}
 if(c.top===3){for(const s of[-1,1])put(box(.07,.86,.03),white,s*.13,1.85,.29);put(box(.72,.07,.03),white,0,2.06,.28)}
 if(c.top===4){put(sph(.34),metal,0,1.98,.08).scale.set(1,.85,.55);for(const s of[-1,1]){put(box(.16,.04,.03),glow,s*.15,2.1,.3);put(sph(.21),metal,s*.5,2.3,0)}put(cyl(.33,.33,.08),dark,0,1.5,0).scale.z=.76}
 if(c.top===5){put(ring(.2,.04),gold,0,2.38,0).rotation.x=PI/2;put(cyl(.33,.33,.09),gold,0,1.5,0).scale.z=.76;for(const y of[1.7,1.92,2.14])put(sph(.032),gold,0,y,.285);put(box(.8,1.2,.04),topD,0,1.7,-.3);for(const s of[-1,1])put(sph(.19),gold,s*.5,2.3,0)}
 if(c.gear===6){for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.2,2.15,-.32);w.rotation.y=s*.5;g.add(w);for(let i=0;i<4;i++){const f=put(box(.12,.95-i*.14,.03),i%2?white:gear,s*(.18+i*.13),.25-i*.06,0,w);f.rotation.z=-s*(.35+i*.22)}}}
 const head=new THREE.Group();head.position.y=2.98;g.add(head);
 put(sph(.62),skin,0,0,0,head).scale.set(1,.95,.95);for(const s of[-1,1])put(sph(.09),skin,s*.6,-.02,0,head);put(sph(.045),skin,0,-.07,.6,head);
 const eyes=[],iris=M('#4a3426',.3),eye=(x,k=1)=>{const e=new THREE.Group();e.position.set(x,.03,.52);head.add(e);put(sph(.1),white,0,0,0,e).scale.set(.85,1.2*k,.5);put(sph(.066),iris,0,-.005,.03,e).scale.set(.9,1.15*k,.5);put(sph(.037),dark,0,-.005,.05,e).scale.set(1,1.1*k,.5);put(sph(.022),white,.027,.035*k,.066,e);eyes.push(e)},arc=(x,y,r,up)=>{const a=put(ring(r,.02,PI),dark,x,y,.57,head);a.rotation.z=up?0:PI;return a};
 if(c.face===2){eye(-.2);arc(.2,.03,.07,true)}else eye(-.2,c.face===3?.55:1),eye(.2,c.face===3?.55:1);
 if(c.face===0||c.face===2)arc(0,-.14,.1,false);if(c.face===1){put(new THREE.CircleGeometry(.11,18,PI,PI),dark,0,-.2,.56,head);put(box(.15,.03,.01),white,0,-.205,.567,head)}
 if(c.face===3){const m=arc(.04,-.17,.07,false);m.rotation.z=PI+.25}if(c.face===4)put(sph(.03),dark,0,-.24,.56,head).scale.set(1.3,1,.4);
 for(const s of[-1,1]){const b=put(box(.15,.026,.03),hair,s*.2,c.face===3?.15:.19,.55,head);b.rotation.z=c.face===3?s*.3:s*-.08;const bl=put(new THREE.CircleGeometry(.075,14),new THREE.MeshBasicMaterial({color:'#ff7f9a',transparent:true,opacity:.5}),s*.34,-.1,.5,head);bl.rotation.y=s*.65}
 const capOn=c.gear!==4&&c.hair!==7;
 if(capOn){const cap=put(new THREE.SphereGeometry(.665,28,16,0,PI*2,0,1.5),hair,0,.02,-.04,head);cap.rotation.x=-.25;for(const x of[-.26,0,.26])put(sph(.2),hair,x,.42,.46,head).scale.set(1,.5,.55);
  if(c.hair===1)for(let i=0;i<7;i++){const a=(i-3)*.42,k=put(new THREE.ConeGeometry(.12,.4,10),hair,Math.sin(a)*.5,.6,Math.cos(a)*.3-.05,head);k.rotation.z=-Math.sin(a)*.8;k.rotation.x=Math.cos(a)*.2}
  if(c.hair===2)put(sph(.25),hair,0,.74,-.12,head);
  if(c.hair===3)for(const s of[-1,1]){put(sph(.2),hair,s*.66,.12,-.1,head);put(cyl(.12,.03,.6,10),hair,s*.68,-.28,-.1,head)}
  if(c.hair===4){put(sph(.62),hair,0,-.34,-.3,head).scale.set(1.06,1.15,.6);for(const s of[-1,1])put(cyl(.1,.07,.9,10),hair,s*.58,-.3,-.05,head)}
  if(c.hair===5)for(const s of[-1,1])for(let i=0;i<4;i++)put(sph(.17-i*.02),hair,s*(.6+i*.02),-.12-i*.27,-.08,head);
  if(c.hair===6)for(let i=0;i<5;i++){const k=put(new THREE.ConeGeometry(.1,.38-Math.abs(i-2)*.05,8),hair,0,.64-Math.abs(i-2)*.05,.4-i*.2,head);k.rotation.x=(i-2)*.28}}
 if(c.gear===1){for(const s of[-1,1])put(ring(.13,.02),gear,s*.2,.03,.58,head);put(box(.1,.02,.02),gear,0,.04,.59,head)}
 if(c.gear===2){const b=put(ring(.68,.035,PI),gear,0,0,0,head);for(const s of[-1,1])put(cyl(.16,.16,.12),gear,s*.67,0,0,head).rotation.z=PI/2;put(cyl(.014,.014,.55,6),dark,-.5,-.2,.3,head).rotation.z=-.9;put(sph(.035),glow,-.32,-.3,.52,head)}
 if(c.gear===3)put(new THREE.CylinderGeometry(.66,.66,.22,28,1,true,-1.15,2.3),new THREE.MeshStandardMaterial({color:GCOL,emissive:GCOL,emissiveIntensity:.7,roughness:.2,metalness:.3,transparent:true,opacity:.85,side:THREE.DoubleSide}),0,.05,0,head);
 if(c.gear===4){put(sph(.72),gear,0,.04,-.02,head).scale.set(1,.98,1.02);put(new THREE.CylinderGeometry(.725,.725,.34,28,1,true,-1.15,2.3),new THREE.MeshStandardMaterial({color:'#7df3ff',emissive:'#2be4ff',emissiveIntensity:1.1,roughness:.2,side:THREE.DoubleSide}),0,.03,0,head);put(box(.08,.12,.9),dark,0,.7,-.05,head);for(const s of[-1,1])put(cyl(.15,.15,.1),dark,s*.7,0,0,head).rotation.z=PI/2}
 if(c.gear===5){put(new THREE.CylinderGeometry(.3,.27,.14,24,1,true),gold,0,.66,0,head).material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i/6*PI*2;put(new THREE.ConeGeometry(.06,.2,8),gold,Math.sin(a)*.29,.8,Math.cos(a)*.29,head)}}
 const fx=look&&look.hero?amHero(g,head,arms,look.hero):null;
 g.userData={arms,eyes,head,look:c,fx};return g}

// ---- a live scene, used by the profile card and the dress-up screen ----
function amStage(canvas,w,h,look,opt={}){const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});canvas.addEventListener('webglcontextlost',e=>e.preventDefault());r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(w,h,false);r.outputEncoding=THREE.sRGBEncoding;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,w/h,.1,60);scene.add(new THREE.HemisphereLight('#e4ecff','#3a2a22',.95));const key=new THREE.DirectionalLight('#fff0d8',.95);key.position.set(3,5,5);scene.add(key);const rim=new THREE.DirectionalLight('#38e8ff',.9);rim.position.set(-4,3,-4);scene.add(rim);
 let ringMat=null,sparks=null;
 if(opt.platform){const pl=new THREE.Group();const disc=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.05,.14,40),new THREE.MeshStandardMaterial({color:'#1a1f33',roughness:.4,metalness:.7}));disc.position.y=-.07;pl.add(disc);const rg=new THREE.Mesh(new THREE.TorusGeometry(.98,.03,8,56),new THREE.MeshStandardMaterial({color:'#9ff7ff',emissive:'#2be4ff',emissiveIntensity:1.4}));rg.rotation.x=Math.PI/2;pl.add(rg);scene.add(pl);ringMat=rg.material;const N=26,pos=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*6.283,rad=.5+Math.random()*.9;pos.set([Math.cos(a)*rad,Math.random()*3.4,Math.sin(a)*rad],i*3)}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));sparks=new THREE.Points(pg,new THREE.PointsMaterial({color:'#9ff7ff',size:.06,transparent:true,opacity:.75,depthWrite:false}));scene.add(sparks)}
 const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d'),gr=sx.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=gr;sx.fillRect(0,0,64,64);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;scene.add(shadow);
 let figure=amFigure(look);scene.add(figure);const f={y:AM_FOCUS.full.y,d:AM_FOCUS.full.d},to={...f};let bounce=-9;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 return{r,get figure(){return figure},focus(n){Object.assign(to,AM_FOCUS[n]||AM_FOCUS.full)},set(l){const t=figure.rotation.y;scene.remove(figure);amFree(figure);figure=amFigure(l);figure.rotation.y=t;scene.add(figure);bounce=performance.now()},
  draw(t){const k0=1-Math.pow(.0005,Math.min(.25,(t-(f.t||t))/1000));f.t=t;f.y+=(to.y-f.y)*k0;f.d+=(to.d-f.d)*k0;cam.position.set(0,f.y+.1,f.d);cam.lookAt(0,f.y,0);if(!still){const a=figure.userData.arms;a[0].rotation.z=-.1-Math.sin(t/620)*.04;a[1].rotation.z=.1+Math.sin(t/620+1)*.04;figure.position.y=Math.sin(t/700)*.025;const k=(t-bounce)/1000,u=figure.userData;if(u.fx)for(const f of u.fx)f(t);figure.scale.setScalar(k<.45?1+Math.sin(k/.45*Math.PI)*.05:1);u.head.rotation.y=Math.sin(t/1500)*.1;u.head.rotation.x=Math.sin(t/1100)*.03+(k<.4?Math.sin(k/.4*Math.PI)*.12:0);const ph=t%3400,bl=ph<150?Math.max(.1,Math.abs(ph-75)/75):1;for(const e of u.eyes)e.scale.y=bl;if(sparks){sparks.rotation.y=t/5000;sparks.position.y=Math.sin(t/900)*.05}if(ringMat)ringMat.emissiveIntensity=1.3+Math.sin(t/450)*.35}r.render(scene,cam)},done(){amFree(figure);shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();if(sparks){sparks.geometry.dispose();sparks.material.dispose()}r.dispose();r.forceContextLoss()}}}

// ---- small pictures of one item on the current character ----
let amShotKit=null;const amShotCache=new Map();
function amShot(look,shot,turn=0){const c=amClean(look),hk=look&&look.hero||'',id=JSON.stringify(c)+hk+shot+turn;if(amShotCache.has(id))return amShotCache.get(id);
 if(!amShotKit){const canvas=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(176,176,false);r.setPixelRatio(1);r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60);scene.add(new THREE.HemisphereLight('#e4ecff','#3a2a22',.95));const k=new THREE.DirectionalLight('#fff0d8',.95);k.position.set(3,5,5);scene.add(k);const rm=new THREE.DirectionalLight('#38e8ff',.7);rm.position.set(-4,3,-4);scene.add(rm);canvas.addEventListener('webglcontextlost',e=>e.preventDefault());amShotKit={canvas,r,scene,cam}}
 const{r,scene,cam}=amShotKit,F=AM_SHOT[shot],fig=amFigure(hk?Object.assign({},c,{hero:hk}):c);fig.rotation.y=turn;scene.add(fig);cam.position.set(0,F.y+.1,F.d);cam.lookAt(0,F.y,0);r.render(scene,cam);const url=amShotKit.canvas.toDataURL('image/png');scene.remove(fig);amFree(fig);amShotCache.set(id,url);if(amShotCache.size>240)amShotCache.delete(amShotCache.keys().next().value);return url}
function amBlazeHead(){const cv=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
 try{r.setSize(176,176,false);r.setPixelRatio(1);r.outputEncoding=THREE.sRGBEncoding;const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.05,60);
  sc.add(new THREE.HemisphereLight('#e4ecff','#3a2a22',1));const k=new THREE.DirectionalLight('#fff0d8',1);k.position.set(2,4,5);sc.add(k);const rm=new THREE.DirectionalLight('#38e8ff',.6);rm.position.set(-4,3,-4);sc.add(rm);
  const B=amBlaze({});sc.add(B.group);B.group.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(B.group),h=bb.max.y-bb.min.y,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,cy=bb.max.y-h*.092;
  cam.position.set(cx,cy+h*.01,cz+h*.78);cam.lookAt(cx,cy,cz);r.render(sc,cam);const url=cv.toDataURL('image/png');
  sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});B.dispose();return url}finally{r.dispose();try{r.forceContextLoss()}catch(e){}}}
function amMakePortrait(){if(!amUser)return;let lk='';try{lk=localStorage.getItem('am-blaze-look')||''}catch(e){}const key='blaze1'+lk,old=amGet('am-portrait');if(old&&old.key===key){amPortrait=old.url;return}
 try{amPortrait=amBlazeHead();amPut('am-portrait',{key,url:amPortrait})}catch(e){amPortrait=''}}

// the picture on the profile page that can be turned with a finger
function amMountBlaze(canvas){if(typeof amBlaze!=='function')return null;let r,raf=0,blz;try{const w=Math.max(1,canvas.clientWidth||320),h=Math.max(1,canvas.clientHeight||340);r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.35));r.setSize(w,h,false);r.outputEncoding=THREE.sRGBEncoding;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,w/h,.1,60);sc.add(new THREE.HemisphereLight('#dceaff','#10152b',1.25));const k1=new THREE.DirectionalLight('#fff0d8',1.5);k1.position.set(-3,7,6);sc.add(k1);const rm=new THREE.DirectionalLight('#258cff',1.4);rm.position.set(4,4,-5);sc.add(rm);
 const pf=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.6,.12,48),new THREE.MeshStandardMaterial({color:'#111a31',metalness:.78,roughness:.28}));pf.position.y=-.06;sc.add(pf);
 const fig=new THREE.Group();blz=amBlaze({});const bb=new THREE.Box3().setFromObject(blz.group),k=3.4/Math.max(.1,bb.max.y-bb.min.y);blz.group.scale.setScalar(k);blz.group.position.y=-bb.min.y*k;fig.add(blz.group);sc.add(fig);cam.position.set(0,2.2,7.4);cam.lookAt(0,1.75,0);
 let turn=.3,drag=null,idle=0,last=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const frame=t=>{if(!canvas.isConnected)return;raf=requestAnimationFrame(frame);const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!drag&&!still&&t>idle)turn+=.006;fig.rotation.y=turn;blz.update(dt);r.render(sc,cam)};raf=requestAnimationFrame(frame);
 canvas.onpointerdown=e=>{drag={x:e.clientX,turn};try{canvas.setPointerCapture(e.pointerId)}catch(_){}};canvas.onpointermove=e=>{if(drag)turn=drag.turn+(e.clientX-drag.x)*.012};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;idle=performance.now()+2500};
 return{set(){},done(){cancelAnimationFrame(raf);try{blz.dispose()}catch(_){}pf.geometry.dispose();pf.material.dispose();r.dispose();r.forceContextLoss()}}}catch(e){console.warn('Blaze profile stage unavailable',e);try{cancelAnimationFrame(raf);r&&r.dispose()}catch(_){}return null}}
function amMount(){const canvas=document.getElementById('am-3d');if(!canvas||!amUser||document.getElementById('editor'))return;const w=canvas.clientWidth||320,h=canvas.clientHeight||340;let s;{const bz=amMountBlaze(canvas);if(bz){amView=bz;return}}
 try{s=amStage(canvas,w,h,amMyLook(),{platform:true})}catch(e){canvas.replaceWith(Object.assign(document.createElement('p'),{textContent:'3D preview is not available on this phone.'}));return}
 let raf=0,turn=.35,drag=null,idle=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const frame=t=>{raf=requestAnimationFrame(frame);if(!drag&&!still&&t>idle)turn+=.006;s.figure.rotation.y=turn;s.draw(t)};raf=requestAnimationFrame(frame);
 canvas.onpointerdown=e=>{drag={x:e.clientX,turn};try{canvas.setPointerCapture(e.pointerId)}catch(_){}};canvas.onpointermove=e=>{if(drag)turn=drag.turn+(e.clientX-drag.x)*.012};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;idle=performance.now()+2500};
 amView={set:l=>s.set(l),done(){cancelAnimationFrame(raf);s.done()}}}

// ---- the dress-up screen ----
let amCat=1,amEd=null,amSureBack=0,amFillTok=0;
const amLevel=()=>1+(xp()/100|0),amCatNow=()=>AM_CAT[amCat];
function amEdOpenOld(note){if(!amUser||document.getElementById('editor'))return;if(amView){amView.done();amView=null}
 amDraft=amClean(amUser.character);amCat=1;amSureBack=0;const e=document.createElement('div');e.id='editor';
 e.innerHTML=`<header><button data-ed="back">Back</button><b>Your character</b><span>Level ${amLevel()}</span></header><div class="ed-view"><canvas id="ed-3d" aria-label="Your character. Drag to turn."></canvas></div><div id="ed-rail" role="group" aria-label="Categories"></div><div id="ed-grid" role="group"></div><div id="ed-colors"></div><p class="ed-note" aria-live="polite">${safe(note||'')}</p><div class="ed-actions"><button data-ed="reset">Reset</button><button class="play" data-ed="save">Save character</button></div>`;
 document.body.append(e);const canvas=e.querySelector('#ed-3d');let s;
 try{s=amStage(canvas,canvas.clientWidth||320,canvas.clientHeight||300,amDraft,{platform:true})}catch(x){canvas.replaceWith(Object.assign(document.createElement('p'),{textContent:'3D preview is not available on this phone.'}))}
 amEd={s,raf:0,turn:.4,drag:null,idle:0};
 if(s){const st=amEd,still=matchMedia('(prefers-reduced-motion:reduce)').matches;const frame=t=>{st.raf=requestAnimationFrame(frame);if(!st.drag&&!still&&t>st.idle)st.turn+=.007;s.figure.rotation.y=st.turn;s.draw(t)};st.raf=requestAnimationFrame(frame);
  canvas.onpointerdown=ev=>{st.drag={x:ev.clientX,turn:st.turn};try{canvas.setPointerCapture(ev.pointerId)}catch(_){}};canvas.onpointermove=ev=>{if(st.drag)st.turn=st.drag.turn+(ev.clientX-st.drag.x)*.012};canvas.onpointerup=canvas.onpointercancel=()=>{st.drag=null;st.idle=performance.now()+2500};s.focus('head')}
 amEdDraw()}
function amEdClose(){if(!amEd)return;amFillTok++;cancelAnimationFrame(amEd.raf);if(amEd.s)amEd.s.done();amEd=null;const e=document.getElementById('editor');if(e)e.remove();amDraft=null;render()}
function amEdBack(){const dirty=JSON.stringify(amDraft)!==JSON.stringify(amClean(amUser.character));if(dirty&&Date.now()>amSureBack){amSureBack=Date.now()+5000;amEdSay('You have unsaved changes. Tap Back again to leave without saving.');return}amEdClose()}
const amEdSay=t=>{const n=document.querySelector('#editor .ed-note');if(n)n.textContent=t};
function amEdDraw(){const cat=amCatNow(),lv=amLevel(),rail=document.getElementById('ed-rail'),grid=document.getElementById('ed-grid'),cols=document.getElementById('ed-colors');
 rail.innerHTML=AM_CAT.map((c,i)=>`<button data-cat="${i}" class="${i===amCat?'on':''}" aria-pressed="${i===amCat}">${c.label}</button>`).join('');
 const on=rail.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
 grid.innerHTML=cat.items?cat.items.map((it,i)=>{const locked=it[1]>lv,sel=amDraft[cat.key]===i;return`<button class="ed-tile ${sel?'on':''} ${locked?'locked':''}" data-item="${i}" aria-pressed="${sel}" aria-label="${it[0]}${locked?', unlocks at level '+it[1]:''}"><span class="ed-pic"></span><span class="ed-name">${it[0]}</span>${locked?`<span class="ed-lock"><svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><rect x="1" y="6" width="10" height="8" rx="2" fill="currentColor"/><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg> Level ${it[1]}</span>`:''}${sel?'<span class="ed-check" aria-hidden="true"></span>':''}</button>`}).join(''):
  cat.colors.map((c,i)=>`<button class="ed-tile ed-swatch ${amDraft[cat.ckey]===i?'on':''}" data-col="${i}" style="--c:${c}" aria-pressed="${amDraft[cat.ckey]===i}" aria-label="${cat.label} ${i+1}">${amDraft[cat.ckey]===i?'<span class="ed-check" aria-hidden="true"></span>':''}</button>`).join('');
 cols.innerHTML=cat.items&&cat.ckey?`<span>${cat.label} colour</span><div>${cat.colors.map((c,i)=>`<button class="am-dot ${amDraft[cat.ckey]===i?'on':''}" data-col="${i}" style="--c:${c}" aria-pressed="${amDraft[cat.ckey]===i}" aria-label="${cat.label} colour ${i+1}"></button>`).join('')}</div>`:'';
 if(amEd&&amEd.s)amEd.s.focus(cat.focus);
 // fill the little pictures one at a time so the screen stays responsive
 if(cat.items){const tok=++amFillTok,tiles=[...grid.querySelectorAll('.ed-tile')];let n=0;const next=()=>{if(tok!==amFillTok||n>=tiles.length)return;const i=n++,it=cat.items[i];try{const url=amShot({...amDraft,[cat.key]:i},it[2]||cat.shot,it[2]==='back'?2.7:.35);tiles[i].querySelector('.ed-pic').innerHTML=`<img src="${url}" alt="">`}catch(e){}setTimeout(next,0)};next()}}
document.addEventListener('click',async e=>{const b=e.target.closest('#editor button');if(!b||!amEd)return;const d=b.dataset;amSureBack=0;
 if(d.cat){amCat=+d.cat;return amEdDraw()}
 if(d.item!==undefined){const cat=amCatNow(),it=cat.items[+d.item];if(it[1]>amLevel())return amEdSay(`${it[0]} unlocks at level ${it[1]}. Play games to earn XP.`);amDraft[cat.key]=+d.item;amEdSay('');if(amEd.s)amEd.s.set(amDraft);return amEdDraw()}
 if(d.col!==undefined){const cat=amCatNow();amDraft[cat.ckey]=+d.col;if(amEd.s)amEd.s.set(amDraft);return amEdDraw()}
 if(d.ed==='reset'){amDraft=amClean(amUser.character);if(amEd.s)amEd.s.set(amDraft);return amEdDraw()}
 if(d.ed==='back')return amEdBack();
 if(d.ed==='save'){b.disabled=true;b.textContent='Saving…';amEdSay('');try{const rows=await amAuthed('/rest/v1/profiles?id=eq.'+amSession.id,{method:'PATCH',body:{character:amDraft},headers:{Prefer:'return=representation'}});amShow(rows[0]);amMakePortrait();amNote='Character saved';amEdClose()}catch(x){if(amDead(x)){amEdClose();amForget();amGate('login','Please log in again.');return}amEdSay(/locked/.test(x.message)?'The server says that item is still locked on your account.':x.message);b.disabled=false;b.textContent='Save character'}}});

// ---- Blaze editor: recolor Blaze's jacket, trim, pants, accent, skin and hair ----
function amEdOpen(note){if(document.getElementById('editor'))return;if(typeof amBlaze!=='function'||!amUser)return amEdOpenOld(note);if(amView){amView.done();amView=null}
 let look=Object.assign({},amBlazeLook()),slot=0;const e=document.createElement('div');e.id='editor';e.className='ed-blaze';
 const sw=()=>{const [n]=AM_BLAZE_SLOTS[slot];return AM_BLAZE_SWATCH[n].map(h=>`<button class="sw${look[n]===h?' on':''}" data-c="${h}" style="background:${h}" aria-label="${n} ${h}"></button>`).join('')};
 const paint=()=>{e.querySelector('.tabs').innerHTML=AM_BLAZE_SLOTS.map(([n],i)=>`<button data-s="${i}" class="${i===slot?'on':''}">${n}</button>`).join('');e.querySelector('.sws').innerHTML=sw()};
 e.innerHTML=`<canvas aria-label="Blaze. Drag to turn."></canvas><div class="panel"><h2>Edit Blaze</h2>${note?`<p>${safe(note)}</p>`:''}<div class="tabs"></div><div class="sws"></div><div class="row"><button data-a="reset">Reset</button><button class="play" data-a="done">Save</button></div></div>`;document.body.append(e);paint();
 const cv=e.querySelector('canvas'),W=cv.clientWidth||520,H=cv.clientHeight||360;let r,raf=0,blz,turn=.3,drag=null,last=0;
 try{r=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.35));r.setSize(W,H,false);r.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.1,60);sc.add(new THREE.HemisphereLight('#dceaff','#10152b',1.3));const k1=new THREE.DirectionalLight('#fff0d8',1.5);k1.position.set(-3,7,6);sc.add(k1);
  const fig=new THREE.Group();blz=amBlaze({});const bb=new THREE.Box3().setFromObject(blz.group),k=3.6/Math.max(.1,bb.max.y-bb.min.y);blz.group.scale.setScalar(k);blz.group.position.y=-bb.min.y*k;fig.add(blz.group);sc.add(fig);cam.position.set(0,2.2,7.8);cam.lookAt(0,1.85,0);
  const frame=t=>{if(!e.isConnected)return;raf=requestAnimationFrame(frame);const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!drag)turn+=.005;fig.rotation.y=turn;blz.update(dt);r.render(sc,cam)};raf=requestAnimationFrame(frame);
  cv.onpointerdown=ev=>{drag={x:ev.clientX,turn};try{cv.setPointerCapture(ev.pointerId)}catch(_){}};cv.onpointermove=ev=>{if(drag)turn=drag.turn+(ev.clientX-drag.x)*.012};cv.onpointerup=cv.onpointercancel=()=>{drag=null}}catch(err){console.warn('Blaze editor 3D unavailable',err)}
 const close=()=>{cancelAnimationFrame(raf);try{blz&&blz.dispose();r&&(r.dispose(),r.forceContextLoss())}catch(_){}e.remove();render()};
 e.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;
  if(t.dataset.s!=null){slot=+t.dataset.s;paint();return}
  if(t.dataset.c){look[AM_BLAZE_SLOTS[slot][0]]=t.dataset.c;if(blz)blz.repaint(look);paint();return}
  if(t.dataset.a==='reset'){look={};if(blz)blz.repaint({});paint();return}
  if(t.dataset.a==='done'){amBlazeSaveLook(look);try{amMakePortrait()}catch(e){}close()}})}

// ---- Hero costumes: original designs drawn over the player's character (suit, helmet, cape, props, aura) ----
// Which hero a player may wear is decided by the server (items kind 'hero', equip_item). This file only draws it.
const AM_HERO={
 aegis:{suit:'#b3202c',trim:'#f0b53a',glow:'#8ff6ff',helm:'visor',shoulder:'pad',emblem:'core',aura:'#ffcf6b'},
 sentinel:{suit:'#1f3f94',trim:'#dfe7f5',glow:'#79c8ff',helm:'cowl',shoulder:'pad',emblem:'chevron',shield:1,aura:'#6fb8ff'},
 storm:{suit:'#17285c',trim:'#7fdcff',glow:'#7fe7ff',helm:'mask',hair:'#eaf3ff',shoulder:'spike',emblem:'bolt',aura:'#52d9ff'},
 mystic:{suit:'#4b2a86',trim:'#c6a4ff',glow:'#b56bff',helm:'hood',robe:1,orb:1,aura:'#9a5cff'},
 shadow:{suit:'#14121f',trim:'#7a3dff',glow:'#b26bff',helm:'horn',cape:1,shoulder:'spike',emblem:'rune',aura:'#7a3dff'},
 titan:{suit:'#c89a2c',trim:'#fff0b0',glow:'#ffcf5a',helm:'horn',shoulder:'big',emblem:'core',bulk:1.14,aura:'#ffbe3a'},
 // Silver (legacy ids kept: nova=Solar Reaper, frost=Vortex Queen, phantom=Iron Phantom, cyberwolf=Crimson Ronin)
 nova:{suit:'#1b1510',trim:'#f2b632',glow:'#ffc43a',helm:'solarhelm',shoulder:'big',emblem:'sun',scythe:1,halo:1,aura:'#ffb62a'},
 frost:{suit:'#3d2a78',trim:'#7fe9d8',glow:'#9d7bff',helm:'crown',robe:1,shoulder:'crystal',emblem:'core',vortex:1,aura:'#8a6bff'},
 phantom:{suit:'#4a525e',trim:'#2fd6c4',glow:'#2fd6c4',helm:'irondome',shoulder:'pad',emblem:'visorline',wisp:1,aura:'#2fd6c4'},
 cyberwolf:{suit:'#8e1220',trim:'#1a1a1f',glow:'#ff4a4a',helm:'kasa',shoulder:'pad',emblem:'sash',katana:1,scarf:'#d8202f',aura:'#ff3b3b'},
 // Bronze (human characters, no powers)
 arthur:{suit:'#3b2f2a',trim:'#c9a24a',glow:'#e8d9a0',helm:'tophat',coat:1,cane:1,emblem:'buttons',aura:'#c9a24a'},
 eren:{suit:'#b5471c',trim:'#f1e6d0',glow:'#ffb25a',helm:'hoodie',scarf:'#f1e6d0',emblem:'none',gloves:1,aura:'#ff9a3a'},
 victor:{suit:'#3f5a3a',trim:'#a9a56a',glow:'#d8d27a',helm:'beret',vest:1,emblem:'none',goggles:1,aura:'#9bb06a'},
 ji:{suit:'#20202e',trim:'#ff5fb0',glow:'#46e0ff',helm:'phones',emblem:'none',drone:1,aura:'#46e0ff'}};
const AM_HERO_HAT={solarhelm:'helmet',crown:'mohawk',irondome:'helmet',kasa:'hood',tophat:'helmet',hoodie:'hood',beret:'bandana',phones:'bandana',visor:'helmet',cowl:'helmet',mask:'bandana',hood:'hood',horn:'helmet',flame:'mohawk',crystal:'mohawk',wolf:'hood'};
const amHeroKey=id=>typeof id==='string'&&AM_HERO[id.replace(/^hero_/,'')]?id.replace(/^hero_/,''):'';
// the look of the signed-in player, wearing the hero they equipped (if any)
const amMyLook=()=>{const k=amHeroKey(typeof WAL!=='undefined'&&WAL.cos&&WAL.cos.hero);return k?Object.assign({},amUser&&amUser.character,{hero:k}):(amUser&&amUser.character)};
// under a costume the base character is plain (own skin and face only) so no shirt, shoes or hair poke through
const amHeroBase=look=>Object.assign(amClean(look),{hair:0,top:0,legs:0,shoes:0,gear:0,topc:6,legsc:6,shoec:6,gearc:0});
function amHero(g,head,arms,id){const h=AM_HERO[id];if(!h)return;const PI=Math.PI,B=h.bulk||1;
 const M=(c,r=.5,m=.4,e)=>{const x=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});if(e){x.emissive=new THREE.Color(e);x.emissiveIntensity=1.25}return x};
 const fx=[],suit=M(h.suit,.45,.5),trim=M(h.trim,.28,.85),glow=M(h.glow,.3,0,h.glow),dark=M('#101219',.5,.4);
 const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
 const sph=r=>new THREE.SphereGeometry(r,20,14),cyl=(a,b,l,s=18)=>new THREE.CylinderGeometry(a,b,l,s),box=(w,l,d)=>new THREE.BoxGeometry(w,l,d),cone=(r,l,s=10)=>new THREE.ConeGeometry(r,l,s);
 const cap=(r,t=1.2,m=suit,y=.02,z=-.04)=>{const o=add(new THREE.SphereGeometry(r,28,16,0,PI*2,0,t),m,0,y,z,head);o.rotation.x=-.2;return o};
 // body
 add(cyl(.43*B,.37*B,.92),suit,0,1.85,0).scale.z=.8;add(sph(.43*B),suit,0,2.28,0).scale.set(1,.45,.8);add(sph(.37*B),suit,0,1.32,0).scale.set(1.1,.78,.85);add(cyl(.38*B,.38*B,.09),trim,0,1.5,0).scale.z=.8;
 if(h.robe){add(cyl(.42,.78,1.35,26),suit,0,.95,0);add(cyl(.79,.79,.06,26),trim,0,.3,0)}
 else for(const s of[-1,1]){add(cyl(.2*B,.165*B,1.1),suit,s*.21,.75,0);add(cyl(.19*B,.2*B,.46),trim,s*.2,.33,.02);add(box(.37,.22,.74),trim,s*.2,.1,.17);add(box(.4,.07,.78),dark,s*.2,-.04,.15)}
 for(const k of[0,1]){const a=arms[k],s=k?1:-1;add(cyl(.155*B,.135*B,.8),suit,0,-.4,0,a);add(cyl(.145*B,.125*B,.26),trim,0,-.7,0,a);
  if(h.shoulder==='pad')add(sph(.24*B),trim,s*.02,.04,0,a).scale.set(1,.8,1);
  if(h.shoulder==='big')add(sph(.34),trim,s*.04,.06,0,a).scale.set(1.05,.8,1.05);
  if(h.shoulder==='spike'){const c=add(cone(.1,.42),trim,s*.12,.2,0,a);c.rotation.z=-s*.7}
  if(h.shoulder==='crystal')for(let i=0;i<3;i++){const c=add(cone(.07,.34+i*.06),M('#dff6ff',.15,.1,'#7fdcff'),s*(.1+i*.07),.18-i*.02,0,a);c.rotation.z=-s*(.5+i*.3)}}
 // chest emblem
 if(h.emblem==='core'){fx.push(t=>{glow.emissiveIntensity=1.25+Math.sin(t/320)*.55});add(sph(.1),glow,0,2.12,.3);const r=add(new THREE.TorusGeometry(.16,.025,8,24),trim,0,2.12,.31);r.rotation.y=0}
 if(h.emblem==='chevron')for(const s of[-1,1]){const c=add(box(.28,.07,.03),glow,s*.12,2.1,.3);c.rotation.z=s*-.5}
 if(h.emblem==='bolt'){const arcs=[];for(let i=0;i<4;i++)arcs.push(add(box(.025,.55,.025),glow,0,1.9,0));fx.push(t=>{arcs.forEach((a,i)=>{const on=Math.sin(t/(70+i*23)+i*5)>.35;a.visible=on;if(on){const ang=t/400+i*1.6;a.position.set(Math.cos(ang)*.62,1.3+((t/90+i*7)%12)*.12,Math.sin(ang)*.5);a.rotation.z=Math.sin(t/37+i)*.9}})});for(const[x,y,r]of[[.04,2.2,.5],[-.04,2.06,-.5],[.04,1.92,.5]]){const c=add(box(.2,.06,.03),glow,x,y,.3);c.rotation.z=r}}
 if(h.emblem==='rune'){add(new THREE.TorusGeometry(.13,.022,8,6),glow,0,2.1,.3);add(box(.03,.22,.02),glow,0,2.1,.31)}
 if(h.stripes){for(const s of[-1,1]){add(box(.04,.9,.02),glow,s*.2,1.85,.31);add(box(.03,.9,.02),glow,s*.2,.8,.18)}}
 // head
 const eyeband=(w=.62,y=.04,c=glow)=>add(new THREE.CylinderGeometry(.665,.665,.2,28,1,true,-1.1,2.2),new THREE.MeshStandardMaterial({color:h.glow,emissive:h.glow,emissiveIntensity:.9,roughness:.25,transparent:true,opacity:.78,side:THREE.DoubleSide}),0,y,0,head);
 if(h.helm==='visor'){cap(.7,1.25);eyeband();add(box(.07,.2,.62),trim,0,.74,-.05,head)}
 if(h.helm==='cowl'){cap(.7,1.25);eyeband(.6,.02);for(const s of[-1,1]){const w=add(box(.06,.42,.3),trim,s*.64,.22,0,head);w.rotation.z=-s*.4}add(box(.5,.05,.04),trim,0,.42,.64,head)}
 if(h.helm==='mask'){cap(.69,1.1,dark);eyeband();if(h.hair)for(let i=0;i<7;i++){const a=(i-3)*.4,k=add(cone(.12,.45),M(h.hair,.4,.1),Math.sin(a)*.5,.64,Math.cos(a)*.28-.05,head);k.rotation.z=-Math.sin(a)*.8}}
 if(h.helm==='hood'){const c=cap(.76,1.75,suit,-.02,-.08);add(cone(.5,.9,16),suit,0,-.2,-.5,head).rotation.x=-.9;eyeband(.6,.0)}
 if(h.helm==='horn'){cap(.7,1.25);eyeband();for(const s of[-1,1]){const c=add(cone(.11,.62,10),trim,s*.42,.66,.0,head);c.rotation.z=-s*.55}}
 if(h.helm==='flame'){cap(.69,1.15,M('#5a1410',.5,.3));eyeband();for(let i=0;i<6;i++){const a=(i-2.5)*.38,f=add(cone(.1,.5+(i%2)*.2),M('#ff7a1a',.3,0,'#ff5a00'),Math.sin(a)*.5,.78,Math.cos(a)*.22-.05,head);f.rotation.z=-Math.sin(a)*.5;fx.push(t=>{f.scale.y=1+Math.sin(t/110+i*1.7)*.28;f.scale.x=1+Math.cos(t/90+i)*.12})}}
 if(h.helm==='crystal'){cap(.69,1.15,M('#8fcdf0',.2,.4));eyeband();for(let i=0;i<5;i++){const a=(i-2)*.5,k=add(cone(.09,.5+(i%2)*.25),M('#e8fbff',.12,.1,'#7fdcff'),Math.sin(a)*.5,.75,Math.cos(a)*.2-.05,head);k.rotation.z=-Math.sin(a)*.5;fx.push(t=>{k.material.emissiveIntensity=.6+Math.sin(t/260+i*1.3)*.5})}}
 if(h.helm==='wolf'){cap(.7,1.2);eyeband();for(const s of[-1,1]){const e=add(cone(.14,.45,6),suit,s*.4,.66,-.05,head);e.rotation.z=-s*.25;add(cone(.07,.3,6),glow,s*.4,.62,-.0,head).rotation.z=-s*.25}add(box(.38,.2,.34),suit,0,-.2,.6,head);add(sph(.05),glow,0,-.12,.78,head)}
 // new emblems
 if(h.emblem==='sun'){fx.push(t=>{glow.emissiveIntensity=1.25+Math.sin(t/300)*.5});const r=add(new THREE.TorusGeometry(.17,.03,8,24),glow,0,2.12,.31);for(let i=0;i<8;i++){const a=i*PI/4,c=add(cone(.04,.14,6),glow,Math.cos(a)*.26,2.12+Math.sin(a)*.26,.31);c.rotation.z=a-PI/2}}
 if(h.emblem==='visorline'){add(box(.5,.04,.03),glow,0,2.2,.3);add(box(.04,.7,.03),glow,0,1.85,.31)}
 if(h.emblem==='sash'){const b=add(box(.14,1.15,.04),M('#d8202f',.6,.1),0,1.85,.33);b.rotation.z=.6}
 if(h.emblem==='buttons')for(let i=0;i<4;i++)add(sph(.035),trim,.07,2.2-i*.2,.34);
 if(h.coat){add(cyl(.46,.7,1.3,26),suit,0,1.0,0).scale.z=.85;add(box(.06,1.2,.03),trim,0,1.05,.4);for(const s of[-1,1])add(box(.16,.3,.05),trim,s*.2,2.38,.33).rotation.z=s*.5}
 if(h.vest){add(box(.7,.8,.1),M('#2c3f29',.7,.1),0,1.9,.36);for(const s of[-1,1])add(box(.18,.22,.08),M('#26361f',.7,.1),s*.2,1.75,.43)}
 if(h.scarf){const sc=add(cyl(.34,.34,.12,20),M(h.scarf,.7,.05),0,2.5,0);const tail=add(box(.18,.8,.05),M(h.scarf,.7,.05),.22,2.1,-.3);fx.push(t=>{tail.rotation.x=.25+Math.sin(t/260)*.18;tail.rotation.z=Math.sin(t/400)*.12})}
 if(h.gloves)for(const k of[0,1])add(sph(.17),M('#2a1a12',.6,.2),0,-.82,0,arms[k]);
 // new helms
 if(h.helm==='solarhelm'){cap(.7,1.25,suit);eyeband();for(const s of[-1,1]){const c=add(cone(.09,.5,8),trim,s*.4,.62,0,head);c.rotation.z=-s*.9}}
 if(h.helm==='crown'){cap(.68,1.0,M('#2a1c58',.5,.3));eyeband();for(let i=0;i<5;i++){const a=(i-2)*.42,c=add(cone(.08,.5+(i===2?.25:0),6),trim,Math.sin(a)*.5,.74,Math.cos(a)*.3-.04,head);c.rotation.z=-Math.sin(a)*.4;add(sph(.045),glow,Math.sin(a)*.54,1.0+(i===2?.13:0),Math.cos(a)*.3-.04,head)}}
 if(h.helm==='irondome'){cap(.72,1.45,suit);add(box(.78,.09,.1),glow,0,.04,.62,head);add(box(.3,.34,.2),dark,0,-.3,.58,head)}
 if(h.helm==='kasa'){add(cone(.95,.45,22),M('#2a211a',.8,.1),0,.72,-.02,head);add(cyl(.5,.66,.16,20),dark,0,.45,-.02,head);add(box(.76,.12,.1),dark,0,.05,.6,head)}
 if(h.helm==='tophat'){add(cyl(.95*.7,.95*.7,.07,24),suit,0,.62,0,head);add(cyl(.46,.46,.6,22),suit,0,.95,0,head);add(cyl(.47,.47,.1,22),trim,0,.74,0,head);add(box(.2,.05,.06),dark,0,.1,.66,head)}
 if(h.helm==='hoodie'){cap(.76,1.7,suit,-.02,-.08);add(cone(.46,.7,14),suit,0,-.2,-.5,head).rotation.x=-.9;add(box(.5,.05,.04),trim,0,.52,.62,head)}
 if(h.helm==='beret'){const b=add(sph(.62),M('#8b1d1d',.8,0),.12,.62,-.02,head);b.scale.set(1.05,.35,1);add(cyl(.04,.04,.12,6),dark,.12,.8,-.02,head);cap(.62,.7,dark,.1,-.02)}
 if(h.helm==='phones'){for(const s of[-1,1])add(cyl(.22,.22,.12,18),dark,s*.7,0,0,head).rotation.z=PI/2;add(new THREE.TorusGeometry(.7,.04,8,24,PI),dark,0,0,0,head);for(const s of[-1,1])add(cyl(.12,.12,.04,14),glow,s*.77,0,0,head).rotation.z=PI/2}
 if(h.goggles){add(new THREE.TorusGeometry(.2,.04,8,16),dark,-.22,.65,.5,head);add(new THREE.TorusGeometry(.2,.04,8,16),dark,.22,.65,.5,head);add(sph(.14),M('#7ac7e0',.1,.5,'#3a8fb0'),-.22,.65,.52,head).scale.z=.3;add(sph(.14),M('#7ac7e0',.1,.5,'#3a8fb0'),.22,.65,.52,head).scale.z=.3}
 // new props and effects
 if(h.scythe){const grp=new THREE.Group();grp.position.set(.1,-.9,.3);arms[1].add(grp);add(cyl(.045,.045,2.8,8),M('#3b2a18',.6,.3),0,.5,0,grp);const bl=add(new THREE.TorusGeometry(.6,.09,8,24,PI*.7),glow,-.6,1.85,0,grp);bl.rotation.z=.15;add(cone(.1,.35,6),trim,-1.0,2.25,0,grp).rotation.z=.9;fx.push(t=>{glow.emissiveIntensity=1.25+Math.sin(t/260)*.5})}
 if(h.halo){const hr=add(new THREE.TorusGeometry(.95,.06,10,40),glow,0,3.2,-.55);hr.rotation.x=.15;fx.push(t=>{hr.rotation.z=t/900})}
 if(h.vortex){const rings=[];for(let i=0;i<3;i++){const r=add(new THREE.TorusGeometry(.75+i*.18,.025,8,36),glow,0,1.0+i*.55,0);r.rotation.x=PI/2;rings.push(r)}fx.push(t=>rings.forEach((r,i)=>{r.rotation.z=t/(500-i*90)*(i%2?-1:1);r.position.y=1.0+i*.55+Math.sin(t/600+i)*.06}))}
 if(h.wisp){const ws=[];for(let i=0;i<5;i++)ws.push(add(sph(.09),M(h.glow,.3,0,h.glow),0,0,0));fx.push(t=>ws.forEach((w,i)=>{const a=t/500+i*1.26;w.position.set(Math.cos(a)*.7,.4+((t/18+i*40)%110)/50,Math.sin(a)*.6);w.scale.setScalar(.6+Math.sin(t/200+i)*.3)}))}
 if(h.katana){const k=add(box(.05,1.7,.09),M('#cfd6df',.2,.9),.3,1.9,-.45);k.rotation.z=-.75;add(box(.07,.35,.1),dark,.3+.92*Math.sin(.75)*-1,1.9-.8,-.45).rotation.z=-.75}
 if(h.cane){const c=add(cyl(.03,.03,1.5,8),M('#2a1a10',.5,.4),0,-1.0,.3,arms[1]);add(sph(.07),trim,0,-.25,.3,arms[1])}
 if(h.drone){const d=add(sph(.12),glow,0,3.1,0);const r=add(new THREE.TorusGeometry(.2,.02,8,20),trim,0,3.1,0);r.rotation.x=PI/2;fx.push(t=>{d.position.set(Math.cos(t/700)*.8,3.0+Math.sin(t/300)*.1,Math.sin(t/700)*.5);r.position.copy(d.position);r.rotation.z=t/80})}
 // capes, props, tail
 if(h.cape){const c=add(box(.95,1.55,.05),M(h.suit,.7,.1),0,1.75,-.38);c.rotation.x=.12;fx.push(t=>{c.rotation.x=.12+Math.sin(t/650)*.07});add(box(.95,.05,.12),trim,0,2.5,-.34)}
 if(h.tail){const t=add(cone(.1,.9,8),suit,0,1.0,-.55);t.rotation.x=-2.5;fx.push(tt=>{t.rotation.z=Math.sin(tt/500)*.35})}
 if(h.shield){const s=add(cyl(.5,.5,.07,6),M('#dfe7f5',.3,.8),0,-.92,.3,arms[0]);s.rotation.x=PI/2;add(cyl(.34,.34,.08,6),M(h.suit,.4,.6),0,-.92,.31,arms[0]).rotation.x=PI/2;add(sph(.07),glow,0,-.92,.36,arms[0])}
 if(h.orb){const o=add(sph(.15),glow,0,-1.05,.28,arms[1]),rg=add(new THREE.TorusGeometry(.24,.015,8,28),trim,0,-1.05,.28,arms[1]);rg.rotation.x=PI/2.3;fx.push(t=>{o.position.y=-1.05+Math.sin(t/500)*.07;rg.position.y=o.position.y;rg.rotation.z=t/500})}
 // aura
 const au=add(new THREE.SphereGeometry(1.5,24,16),new THREE.MeshBasicMaterial({color:h.aura,transparent:true,opacity:.07,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}),0,1.9,0);au.scale.set(.85,1.75,.85);fx.push(t=>{au.material.opacity=.075+Math.sin(t/700)*.035});
 return fx}

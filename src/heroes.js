// ---- Hero costumes: original designs drawn over the player's character (suit, helmet, cape, props, aura) ----
// Which hero a player may wear is decided by the server (items kind 'hero', equip_item). This file only draws it.
const AM_HERO={
 aegis:{suit:'#b3202c',trim:'#f0b53a',glow:'#8ff6ff',helm:'visor',shoulder:'pad',emblem:'core',aura:'#ffcf6b'},
 sentinel:{suit:'#1f3f94',trim:'#dfe7f5',glow:'#79c8ff',helm:'cowl',shoulder:'pad',emblem:'chevron',shield:1,aura:'#6fb8ff'},
 storm:{suit:'#17285c',trim:'#7fdcff',glow:'#7fe7ff',helm:'mask',hair:'#eaf3ff',shoulder:'spike',emblem:'bolt',aura:'#52d9ff'},
 mystic:{suit:'#4b2a86',trim:'#c6a4ff',glow:'#b56bff',helm:'hood',robe:1,orb:1,aura:'#9a5cff'},
 shadow:{suit:'#14121f',trim:'#7a3dff',glow:'#b26bff',helm:'horn',cape:1,shoulder:'spike',emblem:'rune',aura:'#7a3dff'},
 titan:{suit:'#c89a2c',trim:'#fff0b0',glow:'#ffcf5a',helm:'horn',shoulder:'big',emblem:'core',bulk:1.14,aura:'#ffbe3a'},
 nova:{suit:'#c4301e',trim:'#ffb347',glow:'#ff8a2a',helm:'flame',shoulder:'pad',emblem:'core',aura:'#ff7a1a'},
 frost:{suit:'#5aa7d9',trim:'#eaf9ff',glow:'#9fe9ff',helm:'crystal',shoulder:'crystal',emblem:'core',aura:'#8fe3ff'},
 phantom:{suit:'#15161c',trim:'#ffd23a',glow:'#ffd23a',helm:'mask',stripes:1,aura:'#ffd23a'},
 cyberwolf:{suit:'#3a4252',trim:'#9fb3c8',glow:'#35e8ff',helm:'wolf',tail:1,shoulder:'pad',emblem:'core',aura:'#35e8ff'}};
const AM_HERO_HAT={visor:'helmet',cowl:'helmet',mask:'bandana',hood:'hood',horn:'helmet',flame:'mohawk',crystal:'mohawk',wolf:'hood'};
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
 // capes, props, tail
 if(h.cape){const c=add(box(.95,1.55,.05),M(h.suit,.7,.1),0,1.75,-.38);c.rotation.x=.12;fx.push(t=>{c.rotation.x=.12+Math.sin(t/650)*.07});add(box(.95,.05,.12),trim,0,2.5,-.34)}
 if(h.tail){const t=add(cone(.1,.9,8),suit,0,1.0,-.55);t.rotation.x=-2.5;fx.push(tt=>{t.rotation.z=Math.sin(tt/500)*.35})}
 if(h.shield){const s=add(cyl(.5,.5,.07,6),M('#dfe7f5',.3,.8),0,-.92,.3,arms[0]);s.rotation.x=PI/2;add(cyl(.34,.34,.08,6),M(h.suit,.4,.6),0,-.92,.31,arms[0]).rotation.x=PI/2;add(sph(.07),glow,0,-.92,.36,arms[0])}
 if(h.orb){const o=add(sph(.15),glow,0,-1.05,.28,arms[1]),rg=add(new THREE.TorusGeometry(.24,.015,8,28),trim,0,-1.05,.28,arms[1]);rg.rotation.x=PI/2.3;fx.push(t=>{o.position.y=-1.05+Math.sin(t/500)*.07;rg.position.y=o.position.y;rg.rotation.z=t/500})}
 // aura
 const au=add(new THREE.SphereGeometry(1.5,24,16),new THREE.MeshBasicMaterial({color:h.aura,transparent:true,opacity:.07,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false}),0,1.9,0);au.scale.set(.85,1.75,.85);fx.push(t=>{au.material.opacity=.075+Math.sin(t/700)*.035});
 return fx}

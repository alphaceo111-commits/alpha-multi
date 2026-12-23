/*MAFIA3D*/
// ---- rules: every action is checked here, the screens only ask ----
const MX={
 info:{Mafia:{col:'#ff4d4d',goal:'Remove townspeople at night. Win when the Mafia are as many as everyone else.',night:'Choose who to remove'},
  Detective:{col:'#5db4ff',goal:'Check one player each night. Help the town find every Mafia member.',night:'Choose who to investigate'},
  Doctor:{col:'#4fe0a0',goal:'Protect one player each night. The same player cannot be protected twice in a row.',night:'Choose who to protect'},
  Civilian:{col:'#ffc861',goal:'Listen, question and vote out every Mafia member.',night:''}},
 maxMafia:n=>n>=10?3:n>=7?2:1,
 create({names,mafia,detective=true,doctor=true,reveal=true,rng=Math.random}){const n=names.length,m=Math.max(1,Math.min(mafia||MX.maxMafia(n),MX.maxMafia(n))),roles=Array(m).fill('Mafia');
  if(detective)roles.push('Detective');if(doctor)roles.push('Doctor');while(roles.length<n)roles.push('Civilian');
  for(let i=n-1;i>0;i--){const j=rng()*(i+1)|0;[roles[i],roles[j]]=[roles[j],roles[i]]}
  return{p:names.map((name,i)=>({name,role:roles[i],alive:true})),round:1,phase:'night',reveal,acts:{},votes:{},lastSave:null,checks:[],log:[],winner:null}},
 alive:s=>s.p.map((_,i)=>i).filter(i=>s.p[i].alive),
 targets(s,i){const me=s.p[i];if(!me||!me.alive)return[];const a=MX.alive(s);
  if(s.phase==='vote')return a.filter(j=>j!==i);if(s.phase!=='night')return[];
  if(me.role==='Mafia')return a.filter(j=>s.p[j].role!=='Mafia');
  if(me.role==='Doctor')return a.filter(j=>j!==s.lastSave);
  if(me.role==='Detective')return a.filter(j=>j!==i&&!s.checks.some(c=>c.who===j));return[]},
 act(s,i,j){if(s.phase!=='night'||!MX.targets(s,i).includes(j))return false;s.acts[i]=j;return true},
 vote(s,i,j){if(s.phase!=='vote'||!s.p[i].alive)return false;if(j!==null&&!MX.targets(s,i).includes(j))return false;s.votes[i]=j;return true},
 // mafia: the most chosen target; a human mafia member's choice breaks ties
 resolveNight(s,lead){if(s.phase!=='night')return null;const count={};let doc=null,det=null;
  for(const[i,j]of Object.entries(s.acts)){const r=s.p[i].role;if(r==='Mafia')count[j]=(count[j]||0)+(+i===lead?100:1);else if(r==='Doctor')doc={by:+i,j};else if(r==='Detective')det={by:+i,j}}
  const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0],kill=top?+top[0]:null,saved=kill!==null&&doc&&doc.j===kill,victim=kill!==null&&!saved?kill:null;
  s.lastSave=doc?doc.j:null;if(det)s.checks.push({by:det.by,who:det.j,mafia:s.p[det.j].role==='Mafia',round:s.round});
  if(victim!==null)s.p[victim].alive=false;s.log.push({round:s.round,time:'night',kill,saved:!!saved,victim,doc,det});s.acts={};s.winner=MX.winner(s);s.phase=s.winner?'over':'day';return{victim,saved:!!saved,target:kill}},
 startVote(s){if(s.phase!=='day')return false;s.votes={};s.phase='vote';return true},
 tally(votes){const c={};for(const v of Object.values(votes))if(v!==null)c[v]=(c[v]||0)+1;const list=Object.entries(c).map(([k,v])=>[+k,v]).sort((a,b)=>b[1]-a[1]);
  return{list,out:!list.length||(list[1]&&list[1][1]===list[0][1])?null:list[0][0]}},
 resolveVote(s){if(s.phase!=='vote')return null;const t=MX.tally(s.votes);if(t.out!==null)s.p[t.out].alive=false;
  s.log.push({round:s.round,time:'day',out:t.out,votes:{...s.votes},list:t.list});s.winner=MX.winner(s);if(s.winner)s.phase='over';else{s.phase='night';s.round++}return t},
 winner(s){const a=MX.alive(s),m=a.filter(i=>s.p[i].role==='Mafia').length;return!m?'Town':m>=a.length-m?'Mafia':null},
 scores(s){const sc=s.p.map(()=>0),mafia=i=>s.p[i].role==='Mafia';
  for(const e of s.log){if(e.time==='night'){if(e.saved&&e.doc)sc[e.doc.by]+=4;if(e.det&&mafia(e.det.j))sc[e.det.by]+=3}
   else for(const[i,j]of Object.entries(e.votes)){if(j===null)continue;if(mafia(+i)){if(!mafia(j)&&e.out===j)sc[i]+=2}else if(mafia(j))sc[i]+=e.out===j?3:1}}
  s.p.forEach((p,i)=>{if((p.role==='Mafia')===(s.winner==='Mafia'))sc[i]+=2;if(p.alive)sc[i]+=mafia(i)?3:1});return sc}};
// ---- AI players: each one only knows what its own role is allowed to know ----
const MA={
 types:[{key:'Bold',talk:.95,bar:.35,follow:.1,noise:.25},{key:'Careful',talk:.6,bar:.95,follow:.2,noise:.15},{key:'Logical',talk:.75,bar:.7,follow:.15,noise:.08},
  {key:'Nervous',talk:.7,bar:.6,follow:.55,noise:.45},{key:'Quiet',talk:.35,bar:.75,follow:.35,noise:.2},{key:'Friendly',talk:.8,bar:.9,follow:.4,noise:.25}],
 create(s,rng=Math.random){const n=s.p.length;return{rng,type:s.p.map((_,i)=>MA.types[(i+(rng()*6|0))%6]),sus:s.p.map(()=>s.p.map(()=>rng()*.3)),said:[],claims:{},heat:Array(n).fill(0)}},
 team:(s,i)=>s.p.map((_,j)=>j).filter(j=>j!==i&&s.p[i].role==='Mafia'&&s.p[j].role==='Mafia'),
 pick(m,list){return list[m.rng()*list.length|0]},
 best(list,f){let b=null,v=-1e9;for(const x of list){const y=f(x);if(y>v){v=y;b=x}}return b},
 // how much player i suspects j, including what i knows for certain
 score(s,m,i,j){const me=s.p[i];let v=m.sus[i][j];
  if(me.role==='Mafia')return s.p[j].role==='Mafia'?-5+m.heat[j]*.2:v+m.heat[j]*.8;
  if(me.role==='Detective'){const c=s.checks.find(c=>c.by===i&&c.who===j);if(c)return c.mafia?9:-5}
  return v+m.heat[j]*m.type[i].follow},
 night(s,m,i){const list=MX.targets(s,i);if(!list.length)return null;const me=s.p[i],claimed=list.find(j=>m.claims[j]&&j!==i);
  if(me.role==='Mafia')return claimed!==undefined&&m.rng()<.85?claimed:MA.best(list,j=>{const against=m.said.filter(x=>x.by===j&&x.kind==='accuse'&&s.p[x.at].role==='Mafia').length;return against*.7+m.rng()-m.heat[j]*.5});
  if(me.role==='Doctor'){if(claimed!==undefined&&m.rng()<.7)return claimed;if(list.includes(i)&&m.rng()<.3)return i;return MA.best(list,j=>m.rng()-m.sus[i][j]*.4)}
  return MA.best(list,j=>m.sus[i][j]+m.heat[j]*.4+m.rng()*.4)},
 vote(s,m,i){const list=MX.targets(s,i);if(!list.length)return null;const t=m.type[i];
  const j=MA.best(list,j=>MA.score(s,m,i,j)+m.rng()*t.noise);
  return MA.score(s,m,i,j)<t.bar*.45&&m.rng()<.5?null:j},
 // a public statement changes what everyone else thinks
 hear(s,m,line){const{by,kind,at}=line;m.said.push({...line,round:s.round});
  if(kind==='claim'){m.claims[by]={at,mafia:line.mafia}}
  s.p.forEach((p,i)=>{if(i===by)return;const trust=1/(1+Math.max(0,m.sus[i][by]));
   if(kind==='accuse'){if(i===at)m.sus[i][by]+=.6;else m.sus[i][at]+=.16*trust}
   if(kind==='trust'){if(i===at)m.sus[i][by]-=.3;else m.sus[i][at]-=.12*trust}
   if(kind==='claim'){const rivals=Object.keys(m.claims).length>1?.45:1;
    if(i===at){if(line.mafia!==(p.role==='Mafia'))m.sus[i][by]+=3;return}
    m.sus[i][at]+=(line.mafia?2.2:-1.2)*trust*rivals;if(p.role==='Detective')m.sus[i][by]+=2.5;if(rivals<1)m.sus[i][by]+=.5}});
  if(kind==='accuse')m.heat[at]=Math.min(1.5,m.heat[at]+.25);if(kind==='claim'&&line.mafia)m.heat[at]=Math.min(2,m.heat[at]+.9)},
 // learn from what really happened
 learn(s,m){const e=s.log[s.log.length-1];if(!e)return;const gone=e.time==='night'?e.victim:e.out;
  if(e.time==='night'){if(gone!==null)for(const x of m.said)if(x.at===gone&&x.kind==='accuse')s.p.forEach((_,i)=>m.sus[i][x.by]+=.22)}
  else if(gone!==null&&s.reveal){const bad=s.p[gone].role==='Mafia';
   s.p.forEach((_,i)=>{for(const[v,j]of Object.entries(e.votes))if(+v!==i&&j!==null){if(j===gone)m.sus[i][v]+=bad?-.7:.28;else if(bad)m.sus[i][v]+=.2}
    for(const x of m.said)if(x.at===gone&&x.by!==i){if(x.kind==='trust'&&bad)m.sus[i][x.by]+=.7;if(x.kind==='accuse'&&bad)m.sus[i][x.by]-=.4;if(x.kind==='claim')m.sus[i][x.by]+=x.mafia===bad?-2:2.5}})}
  m.heat=m.heat.map(()=>0)},
 // what AI player i says now; returns null to stay quiet
 speak(s,m,i){const me=s.p[i];if(!me.alive)return null;const n=j=>s.p[j].name,r=m.round=s.round,today=m.said.filter(x=>x.round===r),mine=today.filter(x=>x.by===i),t=m.type[i];
  if(mine.length>=2)return null;
  const say=(kind,at,options,extra={})=>({by:i,kind,at,text:MA.pick(m,options),...extra});
  if(me.role==='Detective'&&!m.claims[i]){const hit=s.checks.find(c=>c.by===i&&c.mafia&&s.p[c.who].alive);
   if(hit&&m.rng()<.8)return say('claim',hit.who,[`I am the Detective. I checked ${n(hit.who)}: Mafia.`,`Listen. I'm the Detective, and ${n(hit.who)} is Mafia.`],{mafia:true});
   const clean=s.checks.find(c=>c.by===i&&!c.mafia&&s.p[c.who].alive&&m.heat[c.who]>.6);
   if(clean&&m.rng()<.6)return say('claim',clean.who,[`Stop. I'm the Detective. ${n(clean.who)} is innocent.`],{mafia:false})}
  const attack=today.filter(x=>x.at===i&&x.by!==i&&s.p[x.by].alive&&x.kind!=='trust').pop();
  if(attack&&!mine.some(x=>x.kind==='defend'||x.re===attack.by)){
   if(attack.kind==='claim'&&attack.mafia&&me.role==='Mafia'&&!m.claims[i]&&m.rng()<.25)return say('claim',attack.by,[`${n(attack.by)} is lying. I am the real Detective, and ${n(attack.by)} is Mafia!`],{mafia:true,re:attack.by});
   return m.rng()<.5?say('accuse',attack.by,[`Why me, ${n(attack.by)}? You look nervous yourself.`,`That's wrong, ${n(attack.by)}. I think you're pushing this to hide.`],{re:attack.by})
    :say('defend',null,[`It's not me. Check your facts.`,`I swear I'm with the town.`,t.key==='Nervous'?`W-what? I haven't done anything!`:`Vote me out and you lose one of your own.`],{re:attack.by})}
  if(m.rng()>t.talk)return null;
  const others=MX.alive(s).filter(j=>j!==i),j=MA.best(others,j=>MA.score(s,m,i,j)+m.rng()*t.noise),v=MA.score(s,m,i,j);
  if(v>t.bar&&!mine.some(x=>x.at===j)){const reasons=[],last=s.log.filter(e=>e.time==='day').pop(),night=s.log.filter(e=>e.time==='night').pop();
   if(last&&last.out!==null&&last.votes[j]===last.out&&s.reveal&&s.p[last.out].role!=='Mafia')reasons.push(`${n(j)} voted out ${n(last.out)}, who was innocent.`);
   if(night&&night.victim!==null&&m.said.some(x=>x.by===j&&x.at===night.victim&&x.kind==='accuse'))reasons.push(`${n(j)} went after ${n(night.victim)}, and now ${n(night.victim)} is dead.`);
   if(r>1&&!m.said.some(x=>x.by===j&&x.round===r))reasons.push(`${n(j)}, you've said nothing today. Why?`);
   return say('accuse',j,reasons.length?reasons:t.key==='Logical'?[`By elimination, ${n(j)} is my top suspect.`]:t.key==='Nervous'?[`I might be wrong, but ${n(j)} scares me.`]:[`I don't trust ${n(j)}.`,`My vote is leaning to ${n(j)}.`,`Something is off about ${n(j)}.`])}
  const safe=MA.best(others,j=>-MA.score(s,m,i,j)+m.rng()*.2);
  if(t.key==='Friendly'&&!mine.length&&m.rng()<.5)return say('trust',safe,[`I believe ${n(safe)} is on our side.`,`Let's not rush. ${n(safe)} seems honest.`]);
  if(mine.length)return null;const night=s.log.filter(e=>e.time==='night').pop();
  return say('talk',null,night&&night.victim!==null?[`Poor ${n(night.victim)}. Who wanted them gone?`,`Think. Why ${n(night.victim)}?`]:night&&night.saved?[`Somebody survived last night. Good work, Doctor.`]:[`We need more to go on.`,`Everyone speak up.`])},
 // read what a person typed: names plus a few plain words
 read(s,by,text){const low=' '+text.toLowerCase().replace(/[^a-z0-9ሀ-፿' ]+/g,' ')+' ';
  const at=s.p.findIndex((p,j)=>j!==by&&p.alive&&low.includes(' '+p.name.toLowerCase()+' '));if(at<0)return{by,kind:'talk',at:null,text};
  const clean=/\b(not mafia|innocent|clean|safe|trust)\b/.test(low);
  if(/\bi(?: am|'m|m)? (?:the )?detective\b/.test(low))return{by,kind:'claim',at,mafia:!clean,text};
  if(clean&&!/\b(don't|dont|not) trust\b/.test(low))return{by,kind:'trust',at,text};
  if(/\b(mafia|sus|suspect|vote|lying|liar|killer|guilty|trust|him|her)\b/.test(low))return{by,kind:'accuse',at,text};
  return{by,kind:'talk',at,text}}};
/*MAFIA-UI*/
const MNAMES=['Hana','Dawit','Selam','Yonas','Marta','Kidus','Liya','Nahom','Ruth','Samuel','Eden','Bereket','Sara'];
const MCOATS=['#b8433f','#3f6fb8','#4f8a53','#8a5aa8','#c08a2e','#2e8c8c','#a8496f','#6b6f7c','#8c5a36','#46569c','#7d8a2c','#a35a2c'];
function mfGlow(color){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,color);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
function mfLabel(text,sub,color){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.font='700 38px system-ui,sans-serif';const w=Math.min(250,g.measureText(text).width+34);
 g.fillStyle='rgba(6,8,16,.78)';g.fillRect(128-w/2,4,w,50);g.fillStyle=color;g.fillRect(128-w/2,50,w,4);g.fillStyle='#fff';g.fillText(text,128,29,236);if(sub){g.font='600 26px system-ui,sans-serif';g.lineWidth=5;g.strokeStyle='#05060a';g.strokeText(sub,128,76);g.fillStyle=color;g.fillText(sub,128,76)}
 const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(2.1,.79,1);s.renderOrder=5;return s}
// a townsperson: coat, face, and a hat or hair that tells them apart
function mfPerson(i,coat){const g=new THREE.Group(),body=new THREE.Group(),std=(c,r=.75)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const add=(geo,mat,x,y,z,to=body)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;to.add(m);return m};
 const cm=std(coat),skin=std(['#c98e6a','#8d5a3b','#a8704c','#e0ac86','#6f452e'][i%5]),dark=std('#17131a'),hairm=std(['#17100c','#3b2414','#0e0d12','#6a4a2a'][i%4]);
 add(new THREE.LatheGeometry([[0,0],[.43,0],[.36,.45],[.27,.95],[.3,1.2],[.17,1.34],[0,1.35]].map(p=>new THREE.Vector2(...p)),20),cm,0,.22,0);
 for(const x of[-.14,.14])add(new THREE.CylinderGeometry(.09,.08,.3,10),dark,x,.15,0);
 for(const x of[-.34,.34]){const a=add(new THREE.CylinderGeometry(.08,.07,.7,10),cm,x,1.07,0);a.rotation.z=x>0?.18:-.18;add(new THREE.SphereGeometry(.085,10,8),skin,x*1.19,.72,0)}
 const head=new THREE.Group();head.position.y=1.82;body.add(head);add(new THREE.SphereGeometry(.27,24,18),skin,0,0,0,head);
 for(const x of[-.09,.09])add(new THREE.SphereGeometry(.033,8,6),dark,x,.02,.255,head);
 const style=i%4;
 if(style===0){add(new THREE.CylinderGeometry(.4,.4,.04,24),dark,0,.17,0,head);add(new THREE.CylinderGeometry(.22,.25,.28,24),dark,0,.32,0,head);add(new THREE.CylinderGeometry(.255,.255,.07,24),cm,0,.22,0,head)}
 if(style===1){add(new THREE.SphereGeometry(.3,20,14,0,7,0,1.5),hairm,0,.02,-.02,head).rotation.x=-.3;add(new THREE.SphereGeometry(.15,14,10),hairm,0,.14,-.28,head)}
 if(style===2){add(new THREE.SphereGeometry(.33,18,14),hairm,0,.1,-.09,head)}
 if(style===3){add(new THREE.SphereGeometry(.29,20,12,0,7,0,1.3),cm,0,.04,0,head);add(new THREE.CylinderGeometry(.2,.2,.03,20),cm,0,.14,.2,head)}
 add(new THREE.TorusGeometry(.2,.055,8,20),std(MCOATS[(i+5)%12]),0,1.55,0).rotation.x=Math.PI/2;
 g.add(body);g.userData={body,head};return g}
function mfGrave(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x6d7384,roughness:.95});const add=(geo,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
 add(new THREE.BoxGeometry(.7,.75,.18),0,.45,0);add(new THREE.CylinderGeometry(.35,.35,.18,24,1,false,-Math.PI/2,Math.PI),0,.825,0).rotation.x=-Math.PI/2;add(new THREE.BoxGeometry(.95,.14,.5),0,.07,0);
 for(const[w,h,y]of[[.07,.4,.68],[.26,.07,.76]]){const c=new THREE.Mesh(new THREE.BoxGeometry(w,h,.03),new THREE.MeshStandardMaterial({color:0x353947}));c.position.set(0,y,.1);g.add(c)}return g}
function mfTown(scene){const root=new THREE.Group(),std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
 let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const add=(geo,mat,x,y,z,cast)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=!!cast;root.add(m);return m};
 // cobbled square
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#34343f';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<17;x++){const v=70+R()*55|0;g.fillStyle=`rgb(${v},${v},${v+10})`;g.beginPath();g.ellipse(x*16-(y%2)*8+R()*2,y*16+8,7+R()*1.2,6+R()*1.2,R(),0,7);g.fill()}
 const cob=new THREE.CanvasTexture(c);cob.wrapS=cob.wrapT=THREE.RepeatWrapping;cob.repeat.set(5,5);
 add(new THREE.CircleGeometry(13,64),std(0xffffff,{map:cob,roughness:.75}),0,0,0).rotation.x=-Math.PI/2;
 add(new THREE.PlaneGeometry(120,120),std(0x14161f),0,-.05,0).rotation.x=-Math.PI/2;
 // well in the middle
 const stone=std(0x74747f);add(new THREE.CylinderGeometry(.95,1.05,.7,24,1,true),std(0x74747f,{side:THREE.DoubleSide}),0,.35,0,true);add(new THREE.TorusGeometry(.97,.1,8,32),stone,0,.72,0).rotation.x=Math.PI/2;
 add(new THREE.CircleGeometry(.9,24),std(0x0b1b2c,{roughness:.15,metalness:.4}),0,.5,0).rotation.x=-Math.PI/2;
 for(const x of[-.82,.82])add(new THREE.BoxGeometry(.13,1.7,.13),std(0x4a3222),x,1.3,0,true);const roof=add(new THREE.ConeGeometry(1.35,.7,4),std(0x5a2d28),0,2.45,0,true);roof.rotation.y=Math.PI/4;
 // houses around the square
 const windows=[],smoke=[],walls=['#6a5348','#4f5a70','#6b6258','#573f4a','#4c6159','#6e5a3c'],puff=mfGlow('rgba(200,205,220,.5)');
 function facade(base,floors){const w=document.createElement('canvas'),e=document.createElement('canvas');w.width=e.width=128;w.height=e.height=floors*64;const a=w.getContext('2d'),b=e.getContext('2d');a.fillStyle=base;a.fillRect(0,0,128,w.height);b.fillStyle='#000';b.fillRect(0,0,128,w.height);
  for(let i=0;i<90;i++){a.fillStyle=`rgba(0,0,0,${R()*.18})`;a.fillRect(R()*128,R()*w.height,10+R()*20,4)}
  for(let f=0;f<floors;f++)for(let k=0;k<3;k++){const x=13+k*39,y=f*64+16,door=f===floors-1&&k===1,lit=R()<.5;a.fillStyle='#1c150f';a.fillRect(x-3,y-3,30,door?51:38);a.fillStyle=door?'#3d2618':lit?'#ffd187':'#232c40';a.fillRect(x,y,24,door?48:32);if(!door){if(lit){b.fillStyle='#ffb64d';b.fillRect(x,y,24,32)}a.fillStyle=b.fillStyle='#1c150f';for(const t of[a,b]){t.fillRect(x+11,y,2,32);t.fillRect(x,y+15,24,2)}}}
  return[new THREE.CanvasTexture(w),new THREE.CanvasTexture(e)]}
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2+.1,rad=14.5+R()*2,floors=2+(R()*2|0),w=4+R()*1.4,h=floors*1.7,[map,glow]=facade(walls[k%walls.length],floors);
  const house=new THREE.Group();house.position.set(Math.sin(a)*rad,0,Math.cos(a)*rad);house.rotation.y=a+Math.PI;root.add(house);
  const wall=std(0xffffff,{map,emissive:0xffffff,emissiveMap:glow,emissiveIntensity:1}),side=std(new THREE.Color(walls[k%walls.length]));windows.push(wall);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,3),[side,side,side,side,wall,side]);b.position.y=h/2;b.castShadow=b.receiveShadow=true;house.add(b);
  const shape=new THREE.Shape();shape.moveTo(-w/2-.25,0);shape.lineTo(w/2+.25,0);shape.lineTo(0,1.3+R());const rg=new THREE.ExtrudeGeometry(shape,{depth:3.4,bevelEnabled:false});const rf=new THREE.Mesh(rg,std(k%2?0x4a2a30:0x2c3346));rf.position.set(0,h,-1.7);rf.castShadow=true;house.add(rf);
  if(k%3===0){const ch=new THREE.Mesh(new THREE.BoxGeometry(.4,1.2,.4),side);ch.position.set(w*.28,h+1,0);house.add(ch);const p=new THREE.Vector3(w*.28,h+1.7,0).applyAxisAngle(new THREE.Vector3(0,1,0),house.rotation.y).add(house.position);
   for(let q=0;q<3;q++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));root.add(s);smoke.push({s,p,o:q/3})}}}
 // trees behind the houses
 for(let k=0;k<30;k++){const a=k*2.4,r=21+R()*10,h=4+R()*4;add(new THREE.ConeGeometry(1.4+R(),h,8),std(0x142a22),Math.sin(a)*r,h/2+.6,Math.cos(a)*r)}
 // street lamps
 const lamps=[],halo=mfGlow('rgba(255,190,100,.85)');
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.52,x=Math.sin(a)*8.6,z=Math.cos(a)*8.6;add(new THREE.CylinderGeometry(.07,.11,3.4,8),std(0x15161c),x,1.7,z,true);add(new THREE.ConeGeometry(.35,.28,6),std(0x15161c),x,3.72,z);
  const bulb=add(new THREE.SphereGeometry(.17,12,10),new THREE.MeshBasicMaterial({color:0xffd9a0}),x,3.45,z);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,3.45,z);s.scale.set(2.6,2.6,1);root.add(s);
  let light=null;if(k%2===0){light=new THREE.PointLight(0xffa850,1,13,1.6);light.position.set(x*.92,3.3,z*.92);root.add(light)}lamps.push({bulb,s,light})}
 // fog drifting over the ground
 const mist=[],fogTex=mfGlow('rgba(150,170,215,.35)');for(let k=0;k<16;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,transparent:true,depthWrite:false}));s.scale.set(8,2.2,1);root.add(s);mist.push({s,a:R()*7,r:4+R()*8,v:(R()-.5)*.06})}
 const pts=[];for(let k=0;k<260;k++){const a=R()*7,e=.12+R()*1.3;pts.push(Math.cos(a)*Math.cos(e)*70,Math.sin(e)*70,Math.sin(a)*Math.cos(e)*70)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xdfe6ff,size:.35,transparent:true,fog:false}));root.add(stars);
 const moon=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,18),new THREE.MeshBasicMaterial({color:0xeaf0ff,fog:false}));moon.position.set(-24,24,-48);root.add(moon);
 const hemi=new THREE.HemisphereLight(0x7f95d8,0x1a1420,.5),sun=new THREE.DirectionalLight(0x9fb4ff,.6);sun.position.set(-9,16,-6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11});sun.shadow.bias=-.001;root.add(hemi,sun);
 scene.add(root);scene.background=new THREE.Color();scene.fog=new THREE.Fog(0x000000,16,52);
 const col=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
 let day=0;
 return{set(target,dt){day+=(target-day)*Math.min(1,dt*1.6);const d=day;scene.background.copy(col(0x070b1c,0x93b4d6,d));scene.fog.color.copy(scene.background);scene.fog.near=16+d*10;scene.fog.far=52+d*30;
   hemi.color.copy(col(0x7f95d8,0xdcecff,d));hemi.groundColor.copy(col(0x1a1420,0x7a6550,d));hemi.intensity=.36+d*.3;sun.color.copy(col(0x9fb4ff,0xffe3b5,d));sun.intensity=.42+d*.4;sun.position.set(-9+d*20,16,-6+d*14);
   for(const w of windows)w.emissiveIntensity=1-d*.95;for(const l of lamps){l.s.material.opacity=1-d;l.bulb.material.color.copy(col(0xffd9a0,0x777777,d));if(l.light)l.light.intensity=(1-d)*1.15}
   stars.material.opacity=1-d;moon.visible=d<.6;for(const m of mist)m.s.material.opacity=1-d*.85},
  tick(t){for(const m of mist){const a=m.a+t*m.v;m.s.position.set(Math.sin(a)*m.r,.4,Math.cos(a)*m.r)}for(const q of smoke){const k=(t*.12+q.o)%1;q.s.position.set(q.p.x+k*.8,q.p.y+k*2.6,q.p.z);q.s.scale.setScalar(.4+k*1.4);q.s.material.opacity=(1-k)*.6}
   lamps.forEach((l,i)=>l.s.scale.setScalar(2.6+Math.sin(t*7+i*3)*.08+Math.sin(t*17+i)*.05))}}}
const MICON={Mafia:'<path d="M18 40h44l-6-22c-1-4-5-3-8-2s-5 2-8 2-5-1-8-2-7-2-8 2z"/><rect x="8" y="40" width="64" height="6" rx="3"/><path d="M20 56c8-4 14-2 20 2 6-4 12-6 20-2-4 10-14 10-20 3-6 7-16 7-20-3z"/>',
 Detective:'<circle cx="34" cy="34" r="19" fill="none" stroke="currentColor" stroke-width="7"/><path d="M47 47l18 18" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>',
 Doctor:'<path d="M31 12h18v19h19v18H49v19H31V49H12V31h19z"/>',
 Civilian:'<path d="M40 12l30 26h-8v30H46V50H34v18H18V38h-8z"/>'};
const mfIcon=r=>`<svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">${MICON[r]}</svg>`;
function mafia3dGame(el,host){
 const inWorld=!!(host&&host.kind==='alpha-city-table-host'&&host.scene&&host.camera&&host.renderer&&host.table&&host.table.r);
 let renderer=inWorld?host.renderer:null;
 if(!inWorld){try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){el.innerHTML='<p>3D is not available on this device, so this is the one-phone card game.</p><div></div>';return mafiaGame(el.lastChild)}document.body.classList.add('immersive');renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding}
 el.innerHTML='<div class="ch3 mf"><div class="ch3-view"></div><div class="ch3-ui"></div></div>';const wrap=el.firstChild,box=wrap.firstChild,ui=wrap.lastChild,dom=renderer.domElement;
 if(!inWorld){box.appendChild(dom);dom.setAttribute('aria-label','Town square')}else{wrap.style.position='absolute';wrap.style.inset='0';wrap.style.background='transparent';wrap.style.pointerEvents='none';box.style.display='none';ui.style.pointerEvents='none'}
 const scene=inWorld?host.scene:new THREE.Scene(),camera=inWorld?host.camera:new THREE.PerspectiveCamera(46,1,.1,200),town=inWorld?{set(){},tick(){}}:mfTown(scene),crowd=new THREE.Group();scene.add(crowd);
 if(inWorld){crowd.position.set(host.table.x,3.08,host.table.z);crowd.scale.setScalar(Math.min(1.15,host.table.r/5.4))}
 const spot=new THREE.SpotLight(0xfff0d0,inWorld?.55:0,30,.28,.5);spot.position.set(inWorld?host.table.x:0,13,inWorld?host.table.z:0);if(inWorld)spot.target.position.set(host.table.x,3.1,host.table.z);scene.add(spot,spot.target);
 const oldHandlers=inWorld?{down:dom.onpointerdown,move:dom.onpointermove,up:dom.onpointerup,cancel:dom.onpointercancel,wheel:dom.onwheel}:null;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let me='You',hue=210;try{me=localStorage.getItem('am-name')||'You';hue=+localStorage.getItem('am-hue')||210}catch(e){}
 let opt={players:8,mafia:2,detective:true,doctor:true,reveal:true,talk:90};try{Object.assign(opt,JSON.parse(localStorage.getItem('am-mafia'))||{})}catch(e){}
 let s=null,m=null,screen='lobby',chat=[],sel=null,sheet=null,queue=[],clock=0,limit=0,speaking=-1,speakT=0,msg='',started=0,result=null,speed=1,folks=[],tweens=[],raf,last=performance.now(),nextTalk=0,draft='',dead=false,elapsed=0;
 const cam={a:0,goal:0,drag:0,focus:null,look:new THREE.Vector3(0,1,0),pos:new THREE.Vector3(0,9,14)};
 const coat=i=>i===0?new THREE.Color().setHSL(hue/360,.6,.45):new THREE.Color(MCOATS[(i-1)%12]);
 const css=i=>'#'+coat(i).getHexString();
 const spotOf=(i,n)=>{const a=i/n*Math.PI*2,r=3.2+n*.14;return[Math.sin(a)*r,Math.cos(a)*r,a]};
 const names=()=>[me==='You'?'Player':me,...MNAMES.filter(x=>x.toLowerCase()!==me.toLowerCase()).slice(0,opt.players-1)];
 const later=(f,ms)=>queue.push({t:ms,f});
 const tween=(ms,fn,done)=>tweens.push({t:0,ms,fn,done});
 // ---- characters ----
 function build(list){crowd.clear();tweens=[];folks=list.map((name,i)=>{const g=new THREE.Group(),n=list.length,[x,z,a]=spotOf(i,n);g.position.set(x,0,z);g.rotation.y=a+Math.PI;
   const person=mfPerson(i,coat(i)),grave=mfGrave(),ring=new THREE.Mesh(new THREE.RingGeometry(.55,.7,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;ring.visible=false;grave.visible=false;
   const hit=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,2.6,8),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=1.3;hit.userData.i=i;
   const bubble=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex,transparent:true,depthTest:false}));bubble.position.y=3.2;bubble.scale.set(.75,.6,1);bubble.visible=false;
   g.add(person,grave,ring,hit,bubble);crowd.add(g);return{g,person,grave,ring,hit,bubble,name,label:null,key:'',gone:false}});labels()}
 const bubbleTex=(()=>{const c=document.createElement('canvas');c.width=80;c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.ellipse(40,28,36,24,0,0,7);g.fill();g.beginPath();g.moveTo(30,46);g.lineTo(24,62);g.lineTo(46,50);g.fill();g.fillStyle='#1a1d2b';for(const x of[24,40,56]){g.beginPath();g.arc(x,28,5,0,7);g.fill()}return new THREE.CanvasTexture(c)})();
 const mate=i=>s&&s.p[0].role==='Mafia'&&s.p[i].role==='Mafia';
 const shownRole=i=>{if(!s)return'';if(screen==='over'||i===0&&screen!=='reveal')return s.p[i].role;if(mate(i))return'Mafia';if(!s.p[i].alive&&s.reveal)return s.p[i].role;const c=s.p[0].role==='Detective'&&s.checks.find(c=>c.by===0&&c.who===i);return c?(c.mafia?'Mafia':'Not Mafia'):''};
 function labels(){folks.forEach((f,i)=>{const votes=s&&s.phase==='vote'||screen==='verdict'?Object.values(screen==='verdict'?s.log[s.log.length-1].votes:s.votes).filter(v=>v===i).length:0;
   let sub=votes?`${votes} vote${votes>1?'s':''}`:shownRole(i)||(!s?(i?'AI':'You'):'');const color=votes?'#ff8a5c':MX.info[sub]?MX.info[sub].col:css(i);
   const key=f.name+sub+color;if(f.key===key)return;f.key=key;if(f.label){f.g.remove(f.label);f.label.material.map.dispose();f.label.material.dispose()}f.label=mfLabel(`${i+1} ${i===0?'You':f.name}`,sub,color);f.label.position.y=2.55;f.g.add(f.label)})}
 function fall(i,animate){const f=folks[i];if(f.gone)return;f.gone=true;const done=()=>{f.person.visible=false;f.grave.visible=true;if(animate)tween(600,k=>f.grave.position.y=-1.2*(1-k))};
  if(!animate){done();return}tween(1100,k=>{f.person.rotation.x=-Math.PI/2*Math.min(1,k*k*1.6);f.person.position.y=-k*k*.6},done);cam.focus=i;later(()=>{if(cam.focus===i)cam.focus=null},2600)}
 // ---- saving ----
 function save(){try{if(s&&screen!=='over')localStorage.setItem('am-mafia-game',JSON.stringify({s,ai:{sus:m.sus,said:m.said,claims:m.claims,heat:m.heat,type:m.type.map(t=>t.key)},chat,opt,screen,clock,limit,msg,elapsed}));else localStorage.removeItem('am-mafia-game')}catch(e){}}
 const saved=()=>{try{return JSON.parse(localStorage.getItem('am-mafia-game'))}catch(e){return null}};
 // ---- flow ----
 function lobby(){screen='lobby';s=m=null;sel=null;sheet=null;queue=[];chat=[];result=null;cam.focus=null;build(names());hud()}
 function start(){try{localStorage.setItem('am-mafia',JSON.stringify(opt))}catch(e){}s=MX.create({names:names(),mafia:opt.mafia,detective:opt.detective,doctor:opt.doctor,reveal:opt.reveal});m=MA.create(s);chat=[];elapsed=0;queue=[];sel=null;sheet=null;result=null;build(s.p.map(p=>p.name));screen='reveal';msg='';sfx('dice');save();hud()}
 function resume(){const d=saved();if(!d)return;s=d.s;opt=d.opt;chat=d.chat;msg=d.msg;elapsed=d.elapsed||0;m=MA.create(s);Object.assign(m,{sus:d.ai.sus,said:d.ai.said,claims:d.ai.claims,heat:d.ai.heat,type:d.ai.type.map(k=>MA.types.find(t=>t.key===k))});
  queue=[];sheet=null;sel=null;build(s.p.map(p=>p.name));s.p.forEach((p,i)=>p.alive||fall(i,false));screen=d.screen;clock=d.clock;limit=d.limit;labels();if(screen==='night')return night();if(screen==='day')nextTalk=1500;if(screen==='vote')aiVotes();
  if(screen==='dawn'||screen==='verdict')later(s.phase==='over'?finish:screen==='dawn'?day:night,2500);hud()}
 const you=()=>s.p[0];
 function night(){screen='night';sel=null;cam.focus=null;queue=[];speaking=-1;msg=`Night ${s.round}`;knock('lift');save();labels();hud();
  // the player is asked only when their role acts; otherwise the night plays out
  if(!you().alive||!MX.targets(s,0).length)later(endNight,3800)}
 function endNight(){if(screen!=='night')return;const lead=you().alive&&you().role==='Mafia'?0:undefined;
  for(const i of MX.alive(s))if(i!==0||!you().alive){const j=MA.night(s,m,i);if(j!==null)MX.act(s,i,j)}
  const checked=you().role==='Detective'&&s.acts[0]!==undefined,r=MX.resolveNight(s,lead);MA.learn(s,m);screen='dawn';sel=null;
  const lines=[];if(r.victim!==null){lines.push(`${r.victim===0?'You':s.p[r.victim].name} did not survive the night.${s.reveal?` ${r.victim===0?'You':'They'} were ${article(s.p[r.victim].role)}.`:''}`);fall(r.victim,true);sfx('lose');buzz(90)}else{lines.push(r.saved?'There was an attack, but the Doctor saved them.':'Everyone made it through the night.');sfx('good')}
  msg=lines.join(' ');chat.push({sys:`Morning ${s.round}. ${msg}`});
  if(checked){const c=s.checks[s.checks.length-1];chat.push({sys:`Only you see this: ${s.p[c.who].name} is ${c.mafia?'in the Mafia':'not in the Mafia'}.`,secret:true})}
  labels();save();hud();later(s.phase==='over'?finish:day,4200)}
 const article=r=>r==='Mafia'?'Mafia':r==='Civilian'?'a Civilian':'the '+r;
 function day(){screen='day';cam.focus=null;limit=clock=opt.talk;nextTalk=1200;draft='';sel=null;save();hud()}
 function say(line){chat.push({by:line.by,text:line.text});speaking=line.by;speakT=2200;MA.hear(s,m,line);knock('lift');drawChat()}
 function aiTalk(){const speakers=MX.alive(s).filter(i=>i!==0),last=chat.filter(c=>c.by!==undefined).pop(),today=m.said.filter(x=>x.round===s.round);
  // whoever was just named gets to answer first
  const named=today.length?today[today.length-1].at:null,order=speakers.slice().sort(()=>Math.random()-.5);if(named!==null&&speakers.includes(named))order.unshift(named);
  for(const i of order){if(last&&last.by===i)continue;const line=MA.speak(s,m,i);if(line&&!chat.slice(-10).some(c=>c.text===line.text)){say(line);return}}}
 function toVote(){if(screen!=='day'||!MX.startVote(s))return;screen='vote';sel=null;speaking=-1;limit=clock=30;sheet=null;msg='Who leaves the town?';sfx('good');save();hud();aiVotes()}
 function aiVotes(){const order=MX.alive(s).filter(i=>i!==0&&s.votes[i]===undefined);order.sort(()=>Math.random()-.5);order.forEach((i,k)=>later(()=>{if(screen!=='vote')return;MX.vote(s,i,MA.vote(s,m,i));knock('move');labels();hud();closeVote()},1400+k*800));closeVote()}
 function myVote(j){if(screen!=='vote'||!you().alive||s.votes[0]!==undefined||!MX.vote(s,0,j))return;sel=null;knock('capture');buzz(20);labels();hud();closeVote()}
 function closeVote(){if(screen==='vote'&&MX.alive(s).every(i=>s.votes[i]!==undefined))later(countVote,900)}
 function countVote(){if(screen!=='vote')return;queue=[];const t=MX.resolveVote(s);MA.learn(s,m);screen='verdict';sel=null;
  if(t.out!==null){msg=`${t.out===0?'You are':s.p[t.out].name+' is'} voted out.${s.reveal?` ${t.out===0?'You':'They'} were ${article(s.p[t.out].role)}.`:''}`;later(()=>{fall(t.out,true);sfx('boom');buzz(80)},1300);cam.focus=t.out}else{msg=t.list.length?'The vote is tied. Nobody leaves.':'Nobody voted. Nobody leaves.'}
  chat.push({sys:`Vote ${s.log.filter(e=>e.time==='day').length}. ${msg}`});labels();save();hud();later(s.phase==='over'?finish:night,6000)}
 function finish(){screen='over';queue=[];cam.focus=null;const won=(you().role==='Mafia')===(s.winner==='Mafia'),sc=MX.scores(s),mvp=sc.indexOf(Math.max(...sc)),gained=won?70:20;reward(gained);try{matchDone('mafia',won)}catch(e){}
  let rec={w:0,l:0,d:0,games:[]};try{rec={...rec,...JSON.parse(localStorage.getItem('am-mafia-record'))}}catch(e){}rec[won?'w':'l']++;rec.games=[{at:Date.now(),role:you().role,won,rounds:s.round},...rec.games].slice(0,20);try{localStorage.setItem('am-mafia-record',JSON.stringify(rec))}catch(e){}
  result={won,mvp,gained,rec};save();labels();s.p.forEach((p,i)=>p.alive||fall(i,false));sfx(won?'win':'lose');if(won)confetti();hud()}
 // ---- screen ----
 const btn=(a,text,on,extra='')=>`<button data-m="${a}" class="${on?'on':''}" ${extra}>${text}</button>`;
 const dot=i=>`<span class="av" style="background:${css(i)}">${esc(s?s.p[i].name[0]:folks[i].name[0])}</span>`;
 const picks=(list,chosen)=>`<div class="picks">${list.map(j=>`<button data-m="sel:${j}" class="${chosen===j?'on':''}" aria-pressed="${chosen===j}">${dot(j)}${esc(s.p[j].name)}</button>`).join('')}</div>`;
 const chatHtml=()=>chat.slice(-30).map(c=>c.sys?`<p class="sys ${c.secret?'secret':''}">${esc(c.sys)}</p>`:`<p><b style="color:#${coat(c.by).clone().lerp(new THREE.Color(0xffffff),.5).getHexString()}">${esc(c.by===0?'You':s.p[c.by].name)}</b> ${esc(c.text)}</p>`).join('');
 function drawChat(){const c=ui.querySelector('.mf-chat');if(c){c.innerHTML=chatHtml();c.scrollTop=c.scrollHeight}}
 const timeText=()=>{const v=Math.max(0,Math.ceil(clock));return`${v/60|0}:${String(v%60).padStart(2,'0')}`};
 const title=()=>screen==='night'?`Night ${s.round}`:screen==='dawn'?'Morning':screen==='day'?`Day ${s.round}`:screen==='vote'?'The vote':screen==='verdict'?'Judgement':screen==='over'?'Game over':'';
 function hud(){const keep=ui.querySelector('.mf-input');const hadFocus=keep&&document.activeElement===keep;
  if(screen==='lobby'){const group=(t,key,list)=>`<fieldset><legend>${t}</legend>${list.map(([v,l])=>btn(`o:${key}:${v}`,l,String(opt[key])===String(v),`aria-pressed="${String(opt[key])===String(v)}"`)).join('')}</fieldset>`;
   const mx=MX.maxMafia(opt.players),scroll=ui.querySelector('.ch3-setup')?.scrollTop||0,civ=opt.players-opt.mafia-opt.detective-opt.doctor;
   ui.innerHTML=`<div class="ch3-top">${btn('exit','Back')}<h1>Mafia</h1>${btn('sound',muted?'Sound off':'Sound on')}</div><div class="ch3-setup">${saved()?btn('resume','Resume your saved match'):''}<p>You and ${opt.players-1} AI townspeople. Works without internet.</p>${group('Townspeople','players',[6,7,8,9,10,12].map(v=>[v,String(v)]))}${group('Mafia','mafia',Array.from({length:mx},(_,i)=>[i+1,String(i+1)]))}${group('Detective','detective',[[true,'In'],[false,'Out']])}${group('Doctor','doctor',[[true,'In'],[false,'Out']])}${group('Show role when someone leaves','reveal',[[true,'Yes'],[false,'No']])}${group('Discussion time','talk',[[60,'1 min'],[90,'90 sec'],[180,'3 min']])}<p>${opt.mafia} Mafia, ${civ} Civilian${civ===1?'':'s'}${opt.detective?', Detective':''}${opt.doctor?', Doctor':''}</p>${btn('party','Friends in the same room? Pass one phone')}${btn('start','Start match',true)}</div>`;ui.querySelector('.ch3-setup').scrollTop=scroll;return}
  const top=`<div class="ch3-top">${btn('exit','Back')}<div class="mf-head"><h1>${title()}</h1>${screen==='day'||screen==='vote'?`<span class="mf-time">${timeText()}</span>`:''}<small>${MX.alive(s).length} alive</small></div>${btn('sound',muted?'Sound off':'Sound on')}</div>`;
  if(screen==='reveal'){const r=you().role,i=MX.info[r],team=MA.team(s,0);
   ui.innerHTML=`${top}<div class="mf-reveal"><button class="mf-card ${sheet==='flip'?'open '+r:''}" data-m="flip" ${sheet==='flip'?`style="--r:${i.col}"`:''} aria-label="${sheet==='flip'?'Your role is '+r:'Reveal your secret role'}">${sheet==='flip'?`${mfIcon(r)}<strong>${r}</strong><span>${i.goal}</span>${team.length?`<em>Your Mafia team: ${team.map(j=>esc(s.p[j].name)).join(', ')}</em>`:''}`:'<strong>Your secret role</strong><span>Tap to turn the card. Keep it to yourself.</span>'}</button>${sheet==='flip'?btn('begin','Enter the night',true):''}</div>`;return}
  if(screen==='over'){const r=result,sc=MX.scores(s),nm=i=>i===0?'You':esc(s.p[i].name);
   const timeline=s.log.map(e=>e.time==='night'?`<li>Night ${e.round}: ${e.victim!==null?nm(e.victim)+(e.victim===0?' were':' was')+' removed':e.saved?'the Doctor saved '+(e.kill===0?'you':nm(e.kill)):'a quiet night'}</li>`:`<li>Day ${e.round}: ${e.out!==null?nm(e.out)+(e.out===0?' were':'')+' voted out':'no one voted out'}</li>`).join('');
   ui.innerHTML=`<div class="sheet result mf-result" role="dialog" aria-label="Result"><h2>${s.winner==='Town'?'The town wins':'The Mafia win'}</h2><p>${r.won?'You are on the winning side.':'Your side lost this one.'} +${r.gained} XP</p><p><b>Most valuable:</b> ${nm(r.mvp)} (${s.p[r.mvp].role}, ${sc[r.mvp]} points)</p><ul class="mf-roles">${s.p.map((p,i)=>`<li>${dot(i)}<span><b>${nm(i)}</b><small style="color:${MX.info[p.role].col}">${p.role}${p.alive?'':', out'}</small></span></li>`).join('')}</ul><h3>What happened</h3><ol>${timeline}</ol><p>Match: ${s.round} round${s.round>1?'s':''}, ${elapsed/60|0}m ${elapsed%60|0}s. Your record: ${r.rec.w} won, ${r.rec.l} lost.</p><div class="row">${btn('rematch','Rematch',true)}${btn('lobby','New game')}${btn('home','Home')}</div></div>`;return}
  const role=you().role,chip=`<button class="mf-me" data-m="role" style="--r:${MX.info[role].col}">${mfIcon(role)}<span>${you().alive?role:'You are out, watching'}</span></button>`;
  let panel='';
  if(screen==='night'){const list=you().alive?MX.targets(s,0):[];
   panel=list.length?`<h2>${MX.info[role].night}</h2>${role==='Mafia'&&MA.team(s,0).length?`<p class="sys">Team: ${MA.team(s,0).map(j=>esc(s.p[j].name)+(s.p[j].alive?'':' (out)')).join(', ')}. Your choice leads.</p>`:''}${picks(list,sel)}${btn('confirm',sel===null?'Tap a person':`Confirm ${esc(s.p[sel].name)}`,true,sel===null?'disabled':'')}`
    :`<h2>The town is asleep</h2><p>${you().alive?'You have nothing to do tonight. Wait for morning.':'Watch what happens.'}</p>${you().alive?'':btn('fast',speed>1?'Normal speed':'Speed up')}`}
  else if(screen==='dawn'||screen==='verdict')panel=`<h2 aria-live="polite">${esc(msg)}</h2>${chat.length&&chat[chat.length-1].secret?`<p class="sys secret">${esc(chat[chat.length-1].sys)}</p>`:''}${screen==='verdict'?`<p class="sys">${Object.entries(s.log[s.log.length-1].votes).map(([i,j])=>`${+i===0?'You':esc(s.p[i].name)}: ${j===null?'skip':j===0?'you':esc(s.p[j].name)}`).join(' · ')}</p>`:''}${btn('next','Continue',true)}`;
  else if(screen==='day'){panel=`<div class="mf-chat" role="log">${chatHtml()}</div>`;
   if(you().alive){panel+=sel!==null?`<div class="mf-say"><b>About ${esc(s.p[sel].name)}:</b>${btn('accuse','I suspect them')}${btn('trust','I trust them')}${role==='Detective'&&s.checks.some(c=>c.by===0&&c.who===sel)?btn('claim','Reveal my check'):''}${btn('sel:'+sel,'Cancel')}</div>`
     :`<p class="sys">Tap a person to speak about them, or type below.</p><div class="mf-say">${btn('deny',"It's not me")}</div>`;
    panel+=`<form class="mf-form"><input class="mf-input" maxlength="120" placeholder="Say something to the town" aria-label="Message" value="${esc(draft)}"><button type="submit">Send</button></form>`}
   else panel+=btn('fast',speed>1?'Normal speed':'Speed up');
   panel+=btn('tovote','Start the vote',true)}
  else if(screen==='vote'){const voted=!you().alive||s.votes[0]!==undefined;
   panel=`<h2>${esc(msg)}</h2><p class="sys">${Object.keys(s.votes).length} of ${MX.alive(s).length} have voted</p>${voted?`<p>${you().alive?(s.votes[0]===null?'You skipped.':`You voted for ${esc(s.p[s.votes[0]].name)}.`):'You are watching.'}</p>`:`${picks(MX.targets(s,0),sel)}<div class="row">${btn('confirm',sel===null?'Tap a person':`Vote out ${esc(s.p[sel].name)}`,true,sel===null?'disabled':'')}${btn('skip','Skip vote')}</div>`}`}
  const sheets={leave:`<h2>Leave the match?</h2><p>It is saved. You can resume it later.</p><div class="row">${btn('leave','Leave',true)}${btn('close','Keep playing')}</div>`,role:`<h2 style="color:${MX.info[role].col}">${role}</h2><p>${MX.info[role].goal}</p>${MA.team(s,0).length?`<p>Team: ${MA.team(s,0).map(j=>esc(s.p[j].name)).join(', ')}</p>`:''}${s.checks.filter(c=>c.by===0).map(c=>`<p>${esc(s.p[c.who].name)}: ${c.mafia?'Mafia':'not Mafia'}</p>`).join('')}${btn('close','Close',true)}`};
  ui.innerHTML=`${top}${chip}<div class="mf-panel ${screen}">${panel}</div>${sheets[sheet]?`<div class="sheet" role="dialog">${sheets[sheet]}</div>`:''}`;
  const c=ui.querySelector('.mf-chat');if(c)c.scrollTop=c.scrollHeight;if(hadFocus)ui.querySelector('.mf-input')?.focus()}
 function choose(j){if(!s||sheet)return;const ok=screen==='night'?you().alive&&MX.targets(s,0).includes(j):screen==='vote'?you().alive&&s.votes[0]===undefined&&MX.targets(s,0).includes(j):screen==='day'?you().alive&&j!==0&&s.p[j].alive:false;if(!ok)return;sel=sel===j?null:j;knock('move');hud()}
 function speak(kind){if(screen!=='day'||!you().alive)return;const n=sel===null?'':s.p[sel].name;
  if(kind==='accuse')say({by:0,kind,at:sel,text:`I suspect ${n}.`});
  else if(kind==='trust')say({by:0,kind,at:sel,text:`I trust ${n}.`});
  else if(kind==='claim'){const c=s.checks.find(c=>c.by===0&&c.who===sel);if(!c)return;say({by:0,kind,at:sel,mafia:c.mafia,text:`I am the Detective. ${n} is ${c.mafia?'Mafia':'not Mafia'}.`})}
  else say({by:0,kind:'defend',at:null,text:"It's not me."});
  sel=null;nextTalk=Math.min(nextTalk,1100);hud()}
 ui.onsubmit=e=>{e.preventDefault();const i=ui.querySelector('.mf-input'),text=i.value.trim();if(!text||screen!=='day'||!you().alive)return;i.value=draft='';say(MA.read(s,0,text));nextTalk=Math.min(nextTalk,1100)};
 ui.oninput=e=>{if(e.target.classList.contains('mf-input'))draft=e.target.value};
 ui.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const[a,k,v]=b.dataset.m.split(':');sfx('tap');
  if(a==='o'){opt[k]=v==='true'?true:v==='false'?false:+v;opt.mafia=Math.min(opt.mafia,MX.maxMafia(opt.players));build(names());return hud()}
  if(a==='start'||a==='rematch')return start();if(a==='resume')return resume();if(a==='lobby')return lobby();
  if(a==='sound'){muted=!muted;return hud()}
  if(a==='home'){view='home';return render()}
  if(a==='exit'){if(screen==='lobby'||screen==='over'){view='games';return render()}sheet='leave';return hud()}
  if(a==='leave'){save();view='games';return render()}
  if(a==='close'){sheet=null;return hud()}
  if(a==='party'){dispose();document.body.classList.remove('immersive');el.innerHTML='';passStop=mafiaGame(el);return}
  if(a==='flip'){if(sheet!=='flip'){sheet='flip';sfx(you().role==='Mafia'?'lose':'good');buzz(35);hud()}return}
  if(a==='begin'){sheet=null;return night()}
  if(a==='role'){sheet='role';return hud()}
  if(a==='sel')return choose(+k);
  if(a==='confirm'){if(sel===null)return;if(screen==='night'){if(MX.act(s,0,sel)){knock('capture');endNight()}}else myVote(sel);return}
  if(a==='skip')return myVote(null);
  if(a==='accuse'||a==='trust'||a==='claim'||a==='deny')return speak(a);
  if(a==='tovote')return toVote();
  if(a==='fast'){speed=speed>1?1:3;return hud()}
  if(a==='next'){queue=[];s.p.forEach((p,i)=>p.alive||fall(i,false));cam.focus=null;if(s.phase==='over')return finish();return screen==='dawn'?day():night()}};
 // ---- input on the square ----
 const ray=new THREE.Raycaster();let down=null;
 dom.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,a:cam.drag,moved:false};try{dom.setPointerCapture(e.pointerId)}catch(_){}};
 dom.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.hypot(dx,e.clientY-down.y)>8)down.moved=true;if(down.moved&&!inWorld)cam.drag=down.a-dx*.008};
 dom.onpointerup=e=>{if(down&&!down.moved){const r=dom.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},camera);const h=ray.intersectObjects(folks.map(f=>f.hit))[0];if(h)choose(h.object.userData.i)}down=null};
 // ---- loops: the rules run on a steady clock, drawing runs on frames ----
 let wall=performance.now();
 const beat=setInterval(()=>{const now=performance.now(),dt=Math.min(1000,now-wall);wall=now;if(dead||document.hidden||sheet==='leave'||sheet==='role'||!s)return;const d=dt*speed;
  if(speakT>0){speakT-=d;if(speakT<=0)speaking=-1}
  if(screen!=='lobby'&&screen!=='reveal'&&screen!=='over')elapsed+=dt/1000;
  const due=[];for(const q of queue){q.t-=d;if(q.t<=0)due.push(q)}if(due.length){queue=queue.filter(q=>q.t>0);due.forEach(q=>q.f())}
  if(screen==='day'||screen==='vote'){clock-=d/1000;const t=ui.querySelector('.mf-time');if(t)t.textContent=timeText();
   if(screen==='day'){nextTalk-=d;if(nextTalk<=0){nextTalk=2300+Math.random()*1800;aiTalk()}if(clock<=0)toVote()}
   else if(clock<=0){for(const i of MX.alive(s))if(s.votes[i]===undefined)MX.vote(s,i,i===0?null:MA.vote(s,m,i));countVote()}}},150);
 function frame(now){if(dead)return;raf=requestAnimationFrame(frame);const dt=Math.min(.25,(now-last)/1000);last=now;const t=now/1000,w=inWorld?window.innerWidth:box.clientWidth,h=inWorld?window.innerHeight:box.clientHeight;if(!w||!h)return;
  if(!inWorld){const size=renderer.getSize(new THREE.Vector2());if(size.x!==w||size.y!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
  for(const q of tweens.slice()){q.t+=dt*1000*speed;const k=Math.min(1,q.t/q.ms);q.fn(k);if(k>=1){tweens.splice(tweens.indexOf(q),1);q.done&&q.done()}}
  const light=screen==='day'||screen==='vote'||screen==='verdict'||screen==='dawn'?(screen==='vote'||screen==='verdict'?.55:1):screen==='over'?.35:0;town.set(light,dt);town.tick(t);
  // the camera keeps the whole circle in view above whatever panel is open
  const n=folks.length,radius=3.2+n*.14,panel=ui.querySelector('.mf-panel,.ch3-setup'),covered=panel?Math.min(.62,panel.offsetHeight/h):0,aspect=camera.aspect,free=1-covered;
  const fit=(radius+1.1)/Math.min(.42*aspect,.52*free)*1.06,dist=Math.max(11,Math.min(34,fit));
  if(screen==='lobby'&&!down)cam.drag+=dt*.07;
  const want=new THREE.Vector3(),look=new THREE.Vector3(0,.9,0);
  if(!inWorld){if(cam.focus!==null&&folks[cam.focus]){const p=folks[cam.focus].g.position;look.set(p.x,1.2,p.z);want.set(p.x*-.55,7.5,p.z*-.55);spot.target.position.copy(p);spot.position.set(p.x*.5,10,p.z*.5);spot.intensity=screen==='night'?2.4:1}
  else{spot.intensity*=.9;const el_=.62;want.set(Math.sin(cam.drag)*Math.cos(el_)*dist,Math.sin(el_)*dist,Math.cos(cam.drag)*Math.cos(el_)*dist)}
  const k=Math.min(1,dt*3.2);cam.pos.lerp(want,k);cam.look.lerp(look,k);camera.position.copy(cam.pos);camera.lookAt(cam.look);
  const shift=cam.focus!==null?covered*.4:covered*.5;camera.setViewOffset(w,h,0,Math.round(h*shift)-(screen==='lobby'?0:Math.round(h*.02)),w,h)}
  folks.forEach((f,i)=>{const alive=!s||s.p[i].alive,talk=speaking===i;if(!f.gone){f.person.userData.body.position.y=Math.sin(t*1.6+i*1.7)*.018+(talk?Math.abs(Math.sin(t*9))*.07:0);f.person.userData.head.rotation.y=Math.sin(t*.6+i*2.1)*.35;f.person.userData.head.rotation.x=screen==='night'&&i!==0?.35:0}
   f.bubble.visible=talk&&alive;const chosen=sel===i,voter=screen==='vote'&&s.votes[i]!==undefined;
   const can=s&&alive&&((screen==='night'&&you().alive&&MX.targets(s,0).includes(i))||(screen==='vote'&&you().alive&&s.votes[0]===undefined&&i!==0));
   f.ring.visible=chosen||talk||can||(!s&&i===0)||voter;f.ring.material.color.set(chosen?MX.info[you()?you().role:'Civilian'].col:talk?0xffffff:voter&&!can?0x4fe0a0:!s?0x4aa3ff:0xaab4d0);f.ring.material.opacity=chosen?1:can?.35+.25*Math.sin(t*4):.8;f.ring.scale.setScalar(chosen?1.2:1)});
  if(!inWorld)renderer.render(scene,camera)}
 let passStop=null;
 function dispose(){dead=true;cancelAnimationFrame(raf);clearInterval(beat);ui.onclick=ui.onsubmit=ui.oninput=null;if(inWorld){crowd.traverse(o=>{if(o.geometry)o.geometry.dispose();const mats=o.material?[].concat(o.material):[];for(const q of mats){if(q.map&&q.map!==bubbleTex)q.map.dispose();if(q.emissiveMap)q.emissiveMap.dispose();q.dispose()}});bubbleTex.dispose();scene.remove(crowd,spot,spot.target);host.restore&&host.restore();window.amActiveGameHost=null}else{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();const mats=o.material?[].concat(o.material):[];for(const q of mats){if(q.map)q.map.dispose();if(q.emissiveMap)q.emissiveMap.dispose();q.dispose()}});renderer.dispose();renderer.forceContextLoss&&renderer.forceContextLoss()}}
 lobby();raf=requestAnimationFrame(frame);
 el._mafia={speed:n=>speed=n,state:()=>s,screen:()=>screen,ai:()=>m,chat:()=>chat,skip:()=>{clock=0}};
 return()=>{if(passStop)passStop();else{if(s&&screen!=='over')save();dispose()}if(inWorld){dom.onpointerdown=oldHandlers.down;dom.onpointermove=oldHandlers.move;dom.onpointerup=oldHandlers.up;dom.onpointercancel=oldHandlers.cancel}if(!inWorld)document.body.classList.remove('immersive')}}

/*JACKPOT ARENA*/
// ---- simulation: no drawing here, so whole matches can be run and tested without a screen ----
const JAW={
 pistol:{name:'Sidearm',dmg:18,rate:.26,mag:12,reserve:Infinity,reload:1,speed:1500,spread:.03,life:.55,pellets:1,range:520},
 rifle:{name:'Rifle',dmg:12,rate:.11,mag:30,reserve:120,reload:1.5,speed:1750,spread:.055,life:.6,pellets:1,range:650},
 shotgun:{name:'Shotgun',dmg:10,rate:.75,mag:6,reserve:24,reload:1.7,speed:1300,spread:.17,life:.26,pellets:7,range:260},
 sniper:{name:'Longshot',dmg:80,rate:1.15,mag:4,reserve:12,reload:2,speed:3000,spread:.004,life:.7,pellets:1,range:1300},
 rocket:{name:'Launcher',dmg:75,rate:.95,mag:2,reserve:8,reload:2.2,speed:720,spread:.01,life:2.5,pellets:1,range:700,blast:115}};
const JAMODES={
 ffa:{name:'Free for all',goal:'First to 15 takedowns',limit:15,time:180},
 tdm:{name:'Team deathmatch',goal:'First team to 25 takedowns',limit:25,time:240,teams:true},
 ctf:{name:'Capture the flag',goal:'First team to 3 captures',limit:3,time:300,teams:true},
 survival:{name:'Survival',goal:'One life. Hold out against waves',limit:0,time:0,teams:true},
 training:{name:'Training',goal:'Targets and every weapon, no timer',limit:0,time:0,teams:true}};
const JAMAPS=(()=>{const W=2400,H=1100,F=1000;
 // each map is written as its left half, then mirrored so both teams get the same ground
 const mirror=list=>list.flatMap(r=>{const q=[W-r[0]-r[2],...r.slice(1)];return q[0]===r[0]?[r]:[r,q]});
 const make=(name,theme,solids,ledges,spawns,pickups)=>({name,theme,w:W,h:H,solids:[[0,F,W,H-F],...mirror(solids)],ledges:mirror(ledges),
  spawns:spawns.flatMap(([x,y])=>[[x,y],[W-x,y]]),bases:[[110,F],[W-110,F]],pickups:pickups.flatMap(([x,y,k])=>x===W/2?[[x,y,k]]:[[x,y,k],[W-x,y,k]])});
 return{
  foundry:make('Foundry','industrial',[[420,880,200,120],[1090,780,220,220],[720,930,90,70]],[[180,740,300],[640,640,260],[1010,520,380],[300,440,240],[760,330,200]],
   [[150,F],[520,880],[330,740],[880,640]],[[1200,520,'rocket'],[880,F,'health'],[420,440,'sniper'],[330,740,'shotgun'],[520,880,'armor'],[1200,780,'ammo']]),
  dunes:make('Dune Outpost','dunes',[[330,920,300,80],[420,840,120,80],[900,860,160,140],[1150,700,100,40],[1180,940,40,60]],[[150,660,220],[620,700,220],[820,500,200],[1080,360,240]],
   [[130,F],[480,840],[250,660],[980,860]],[[1200,700,'sniper'],[760,F,'shotgun'],[920,500,'rocket'],[250,660,'health'],[1200,360,'armor'],[1100,F,'ammo']]),
  canopy:make('Canopy','jungle',[[560,900,70,100],[1160,820,80,180]],[[120,820,260],[430,680,240],[200,520,220],[520,390,260],[820,560,240],[760,800,220],[1050,650,300],[960,270,480],[300,250,200]],
   [[160,F],[250,820],[310,520],[650,390]],[[1200,270,'rocket'],[1200,650,'armor'],[940,560,'shotgun'],[400,250,'sniper'],[870,800,'health'],[900,F,'ammo']]),
  skyline:make('Neon Skyline','city',[[260,820,220,180],[640,720,180,280],[1000,860,120,140],[1130,640,140,360]],[[60,640,200],[430,560,230],[810,480,200],[1050,340,300],[600,300,160]],
   [[120,F],[370,820],[730,720],[160,640]],[[1200,340,'sniper'],[900,480,'rocket'],[730,720,'armor'],[940,F,'health'],[540,560,'shotgun'],[1200,640,'ammo']]),
  shaft:make('Deep Shaft','cave',[[0,0,2400,90],[380,760,420,50],[1000,880,400,120],[980,520,440,50],[300,400,300,50],[700,90,60,180],[560,810,50,70]],[[110,860,200],[100,620,230],[840,660,170],[660,430,200],[1060,280,280]],
   [[130,F],[500,760],[200,620],[450,400]],[[1200,880,'shotgun'],[1200,520,'rocket'],[590,760,'health'],[1200,280,'armor'],[450,400,'sniper'],[700,F,'ammo']]),
  ridge:make('Fort Ridge','military',[[300,860,60,140],[300,860,300,40],[760,900,130,100],[860,820,60,80],[1100,740,200,260],[1170,660,60,80]],[[80,700,240],[430,640,260],[800,560,200],[160,430,200],[560,400,220],[1040,460,320]],
   [[130,F],[450,F],[200,700],[560,640]],[[1200,460,'sniper'],[680,F,'rocket'],[450,860,'armor'],[450,F,'shotgun'],[900,560,'health'],[1200,660,'ammo']])}})();
const JA={
 STEP:1/60,
 gun:k=>({k,ammo:JAW[k].mag,reserve:JAW[k].reserve}),
 create({mode='ffa',map='foundry',players,difficulty='normal',rng=Math.random}){const M=JAMAPS[map],md=JAMODES[mode];
  const w={mode,map,M,md,difficulty,rng,t:0,time:md.time,score:[0,0],over:false,winner:null,bullets:[],nades:[],events:[],feed:[],wave:0,waveT:1.5,
   pickups:M.pickups.map(([x,y,kind])=>({x,y,kind,wait:0})),flags:mode==='ctf'?M.bases.map(([x,y],i)=>({team:i,x,y,home:true,by:null,idle:0})):[],p:[]};
  players.forEach(o=>JA.add(w,o));w.p.forEach(p=>JA.spawn(w,p));return w},
 add(w,o){const p={id:w.p.length,name:o.name,team:o.team??null,bot:!!o.bot,dummy:!!o.dummy,look:o.look||{},w:26,h:52,x:0,y:0,vx:0,vy:0,hp:100,max:o.max||(w.mode==='ctf'?160:100),armor:0,fuel:100,grenades:2,guns:[],cur:0,reload:0,cool:0,aim:0,face:1,ground:false,dead:0,k:0,d:0,a:0,hits:{},recoil:0,hurt:0,emote:0,protect:0,run:0,jetting:false,gone:false,spot:o.spot||null,
   ai:{target:null,think:0,seen:0,err:0,strafe:1,stuck:0,lx:0,ly:0,escape:0,dir:1,nade:3,goal:null}};w.p.push(p);return p},
 enemy:(w,a,b)=>a!==b&&(a.team===null||a.team!==b.team),
 spawn(w,p){const M=w.M;let at=p.spot;
  if(!at){let list=M.spawns;if(w.md.teams&&w.mode!=='survival'&&w.mode!=='training'){list=list.filter(([x])=>p.team===0?x<M.w/2:x>M.w/2)}
   // the spawn furthest from any living enemy, with a little chance mixed in
   let best=-1;for(const s of list){let near=2000;for(const q of w.p)if(!q.dead&&!q.gone&&q!==p&&q.hp>0&&JA.enemy(w,p,q))near=Math.min(near,Math.hypot(q.x-s[0],q.y-s[1]));const v=near*(.7+w.rng()*.6);if(v>best){best=v;at=s}}}
  p.x=at[0];p.y=at[1];p.vx=p.vy=0;p.hp=p.max;p.armor=w.mode==='survival'&&p.team===0?75:0;p.fuel=100;p.grenades=2;p.dead=0;p.reload=0;p.cool=.2;p.hits={};p.protect=p.bot&&w.mode==='survival'?.4:1.5;p.emote=0;
  p.guns=w.mode==='survival'&&p.bot&&w.wave<3?[JA.gun('pistol')]:w.mode==='training'&&!p.dummy?Object.keys(JAW).map(JA.gun).map(g=>(g.reserve=Infinity,g)):[JA.gun('pistol'),JA.gun('rifle')];p.cur=p.guns.length>1&&w.mode!=='training'?1:0;p.face=p.x<M.w/2?1:-1;p.aim=p.face>0?0:Math.PI},
 // ---- geometry ----
 blocked(w,x,y,hw,h){for(const s of w.M.solids)if(x+hw>s[0]&&x-hw<s[0]+s[2]&&y>s[1]&&y-h<s[1]+s[3])return s;return null},
 // first point where a moving point meets a box, as a fraction of the way, or 1
 cut(x0,y0,x1,y1,bx,by,bw,bh){const dx=x1-x0,dy=y1-y0;let a=0,b=1;for(const[p,q]of[[-dx,x0-bx],[dx,bx+bw-x0],[-dy,y0-by],[dy,by+bh-y0]]){if(p===0){if(q<0)return 1}else{const r=q/p;if(p<0){if(r>a)a=r}else if(r<b)b=r}if(a>b)return 1}return a},
 wall(w,x0,y0,x1,y1){let t=1;for(const s of w.M.solids){const k=JA.cut(x0,y0,x1,y1,s[0],s[1],s[2],s[3]);if(k<t)t=k}return t},
 sees(w,a,b){return JA.wall(w,a.x,a.y-36,b.x,b.y-30)===1},
 move(w,p,dt,drop){const M=w.M,hw=p.w/2;let bumped=false;
  p.x+=p.vx*dt;let s=JA.blocked(w,p.x,p.y,hw,p.h);if(s){p.x=p.vx>0?s[0]-hw-.01:s[0]+s[2]+hw+.01;p.vx=0;bumped=true}
  if(p.x<hw){p.x=hw;bumped=true}if(p.x>M.w-hw){p.x=M.w-hw;bumped=true}
  const before=p.y;p.y+=p.vy*dt;p.ground=false;p.head=false;s=JA.blocked(w,p.x,p.y,hw,p.h);
  if(s){if(p.vy>=0){p.y=s[1]-.01;p.ground=true}else{p.y=s[1]+s[3]+p.h+.01;p.head=true}p.vy=0}
  if(p.vy>=0&&!drop)for(const l of M.ledges)if(p.x+hw>l[0]&&p.x-hw<l[0]+l[2]&&before<=l[1]+.02&&p.y>=l[1]){p.y=l[1]-.01;p.vy=0;p.ground=true;break}
  if(p.y-p.h<0){p.y=p.h;p.vy=0;p.head=true}
  // standing still on something counts as ground
  if(!p.ground&&p.vy>=0){if(JA.blocked(w,p.x,p.y+1.5,hw,p.h)||(!drop&&M.ledges.some(l=>p.x+hw>l[0]&&p.x-hw<l[0]+l[2]&&Math.abs(p.y-l[1])<1.5)))p.ground=true}
  return bumped},
 // ---- fighting ----
 emit(w,t,o){w.events.push({t,...o})},
 hurt(w,v,from,dmg,gun){if(v.dead||v.gone||w.over||v.protect>0)return;if(from&&from!==v&&!JA.enemy(w,from,v))return;
  if(w.mode==='survival'&&from&&from.team===1&&v.team===0)dmg*=Math.min(.8,.2+w.wave*.06);
  const soak=Math.min(v.armor,dmg*.6);v.armor-=soak;v.hp-=dmg-soak;v.hurt=.18;v.emote=0;if(from&&from!==v)v.hits[from.id]=w.t;
  JA.emit(w,'hit',{x:v.x,y:v.y-30,dmg:Math.round(dmg),id:v.id,by:from?from.id:null});if(v.hp<=0)JA.kill(w,v,from,gun)},
 kill(w,v,from,gun){v.hp=0;v.d++;v.dead=w.mode==='training'?2:3;const killer=from&&from!==v?from:null;
  if(killer){killer.k++;if(w.mode==='tdm')w.score[killer.team]++}
  for(const[id,at]of Object.entries(v.hits))if((!killer||+id!==killer.id)&&w.t-at<5&&w.p[id])w.p[id].a++;
  for(const f of w.flags)if(f.by===v.id){f.by=null;f.x=v.x;f.y=v.y;f.idle=12;JA.emit(w,'flag',{what:'dropped',team:f.team,by:v.id})}
  w.feed.push({at:w.t,by:killer?killer.id:null,to:v.id,gun});if(w.feed.length>6)w.feed.shift();JA.emit(w,'kill',{x:v.x,y:v.y,id:v.id,by:killer?killer.id:null,gun,dir:from?Math.sign(v.x-from.x)||1:1});
  if(w.mode==='survival'){if(v.bot)v.gone=true}},
 blast(w,x,y,r,dmg,from,gun){JA.emit(w,'boom',{x,y,r});for(const q of w.p){if(q.dead||q.gone)continue;const dx=q.x-x,dy=q.y-26-y,d=Math.hypot(dx,dy);if(d>r+14)continue;if(JA.wall(w,x,y-3,q.x,q.y-26)<.9)continue;
   const k=1-Math.max(0,d-24)/(r*1.35);if(q===from||!from||JA.enemy(w,from,q)){q.vx+=dx/(d||1)*420*k;q.vy+=(dy/(d||1)*300-180)*k;q.push=.25}JA.hurt(w,q,from,dmg*k*(q===from?.45:1),gun)}},
 fire(w,p){const g=p.guns[p.cur],W=JAW[g.k];if(p.cool>0||p.reload>0)return false;if(g.ammo<=0){JA.reload(w,p);return false}
  g.ammo--;p.cool=W.rate*(w.mode==='survival'&&p.bot&&p.team===1?2.4:1);p.recoil=.12;p.protect=0;const mx=p.x+Math.cos(p.aim)*26,my=p.y-33+Math.sin(p.aim)*26;
  for(let i=0;i<W.pellets;i++){const a=p.aim+(w.rng()-.5)*2*W.spread,v=W.speed*(W.pellets>1?.85+w.rng()*.3:1);
   // bullets start at the chest so a gun pressed to a wall cannot shoot through it
   w.bullets.push({x:p.x,y:p.y-33,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:W.life,by:p.id,gun:g.k,dmg:W.dmg})}
  p.vx-=Math.cos(p.aim)*(g.k==='shotgun'?90:g.k==='rocket'?70:0);JA.emit(w,'shot',{x:mx,y:my,a:p.aim,gun:g.k,id:p.id});if(g.ammo===0)JA.reload(w,p);return true},
 reload(w,p){const g=p.guns[p.cur],W=JAW[g.k];if(p.reload>0||g.ammo>=W.mag||g.reserve<=0)return false;p.reload=W.reload;JA.emit(w,'reload',{id:p.id,x:p.x,y:p.y});return true},
 swap(w,p){if(p.guns.length<2)return;for(let i=1;i<=p.guns.length;i++){const n=(p.cur+i)%p.guns.length,g=p.guns[n];if(g.ammo>0||g.reserve>0){p.cur=n;break}}p.reload=0;p.cool=Math.max(p.cool,.25);JA.emit(w,'swap',{id:p.id,x:p.x,y:p.y})},
 throwNade(w,p){if(p.grenades<=0||p.cool>.3)return false;p.grenades--;p.protect=0;w.nades.push({x:p.x,y:p.y-38,vx:Math.cos(p.aim)*720+p.vx*.4,vy:Math.sin(p.aim)*720-120,fuse:1.5,by:p.id});JA.emit(w,'throw',{id:p.id,x:p.x,y:p.y});return true},
 take(w,p,it){const k=it.kind;
  if(k==='health'){if(p.hp>=p.max)return false;p.hp=Math.min(p.max,p.hp+45)}
  else if(k==='armor'){if(p.armor>=75)return false;p.armor=Math.min(75,p.armor+50)}
  else if(k==='ammo'){if(p.grenades>=3&&p.guns.every(g=>g.reserve>=JAW[g.k].reserve))return false;p.grenades=Math.min(3,p.grenades+1);for(const g of p.guns)g.reserve=JAW[g.k].reserve}
  else{const own=p.guns.findIndex(g=>g.k===k);if(own>=0){const g=p.guns[own];if(g.reserve>=JAW[k].reserve&&g.ammo>=JAW[k].mag)return false;p.guns[own]=JA.gun(k)}
   else{if(p.guns.length<3)p.guns.push(JA.gun(k)),p.cur=p.guns.length-1;else{const i=p.cur===0?2:p.cur;p.guns[i]=JA.gun(k);p.cur=i}p.reload=0}}
  JA.emit(w,'pickup',{id:p.id,x:it.x,y:it.y,kind:k});return true},
 // ---- one fixed step ----
 step(w,inputs={},dt=JA.STEP){w.events=[];if(w.over)return w;w.t+=dt;
  for(const p of w.p){if(p.gone)continue;
   if(p.dead){p.dead-=dt;if(p.dead<=0){if(w.mode!=='survival'){JA.spawn(w,p);JA.emit(w,'spawn',{id:p.id,x:p.x,y:p.y})}else p.dead=1}continue}
   const i=p.dummy?{}:p.bot?JA.bot(w,p,dt):inputs[p.id]||{};
   p.cool=Math.max(0,p.cool-dt);p.recoil=Math.max(0,p.recoil-dt);p.hurt=Math.max(0,p.hurt-dt);p.protect=Math.max(0,p.protect-dt);p.emote=Math.max(0,p.emote-dt);p.push=Math.max(0,(p.push||0)-dt);
   if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;const g=p.guns[p.cur],n=Math.min(JAW[g.k].mag-g.ammo,g.reserve);g.ammo+=n;g.reserve-=n}}
   if(i.aim!==undefined&&i.aim!==null){p.aim=i.aim;p.face=Math.cos(i.aim)>=0?1:-1}else if(Math.abs(i.mx||0)>.2){p.face=Math.sign(i.mx);p.aim=p.face>0?0:Math.PI}
   const mx=Math.max(-1,Math.min(1,i.mx||0)),top=(w.mode==='survival'&&p.bot?230:300),want=Math.abs(mx)<.15?0:mx*top;
   if(!p.push)p.vx+=(want-p.vx)*Math.min(1,dt*(p.ground?14:6));
   if(i.jump&&p.ground){p.vy=-540;p.ground=false;JA.emit(w,'jump',{id:p.id,x:p.x,y:p.y})}
   p.jetting=!!i.jet&&p.fuel>0&&!p.ground;if(i.jet&&p.ground&&!i.jump&&p.fuel>0){p.vy=-260;p.jetting=true}
   if(p.jetting){p.vy-=2900*dt;if(p.vy<-390)p.vy=-390;p.fuel=Math.max(0,p.fuel-dt*(w.mode==='training'?0:40))}else p.fuel=Math.min(100,p.fuel+dt*(p.ground?45:i.jet?0:14));
   p.vy=Math.min(900,p.vy+1500*dt);const bumped=JA.move(w,p,dt,i.drop);p.bumped=bumped;p.run=p.ground&&Math.abs(p.vx)>25?p.run+Math.abs(p.vx)*dt:0;
   if(i.swap)JA.swap(w,p);if(i.reload)JA.reload(w,p);if(i.nade)JA.throwNade(w,p);if(i.emote&&p.ground)p.emote=2;
   if(i.fire){p.emote=0;JA.fire(w,p)}
   const g=p.guns[p.cur];if(g.ammo===0&&p.reload<=0){if(g.reserve>0)JA.reload(w,p);else JA.swap(w,p)}
   for(const it of w.pickups)if(!it.wait&&!p.dummy&&Math.abs(it.x-p.x)<30&&Math.abs(it.y-p.y)<46&&!(w.mode==='survival'&&p.bot)&&JA.take(w,p,it))it.wait=w.mode==='training'?3:12}
  for(const it of w.pickups)it.wait=Math.max(0,it.wait-dt);
  // bullets sweep their whole path so nothing fast can skip past a body or a wall
  const keep=[];for(const b of w.bullets){const x1=b.x+b.vx*dt,y1=b.y+b.vy*dt,from=w.p[b.by];let t=JA.wall(w,b.x,b.y,x1,y1),hit=null;
   for(const q of w.p){if(q.dead||q.gone||q.id===b.by||!JA.enemy(w,from,q))continue;const k=JA.cut(b.x,b.y,x1,y1,q.x-q.w/2-2,q.y-q.h,q.w+4,q.h);if(k<t){t=k;hit=q}}
   if(t<1){const x=b.x+(x1-b.x)*t,y=b.y+(y1-b.y)*t;if(b.gun==='rocket')JA.blast(w,x-b.vx*.004,y-b.vy*.004,JAW.rocket.blast,b.dmg,from,'rocket');
    else if(hit)JA.hurt(w,hit,from,b.dmg*(y<hit.y-hit.h+14?1.35:1),b.gun);else JA.emit(w,'spark',{x,y});continue}
   b.x=x1;b.y=y1;b.life-=dt;if(b.life>0&&x1>-50&&x1<w.M.w+50&&y1>-50&&y1<w.M.h)keep.push(b);else if(b.gun==='rocket')JA.blast(w,b.x,b.y,JAW.rocket.blast,b.dmg,from,'rocket')}
  w.bullets=keep;
  w.nades=w.nades.filter(n=>{n.vy+=1500*dt;n.fuse-=dt;const nx=n.x+n.vx*dt;if(JA.blocked(w,nx,n.y+4,4,8)||nx<4||nx>w.M.w-4)n.vx*=-.5;else n.x=nx;
   const ny=n.y+n.vy*dt,onLedge=n.vy>0&&w.M.ledges.some(l=>n.x>l[0]&&n.x<l[0]+l[2]&&n.y+4<=l[1]&&ny+4>=l[1]);
   if(onLedge||JA.blocked(w,n.x,ny+4,4,8)){if(Math.abs(n.vy)>120)JA.emit(w,'bounce',{x:n.x,y:n.y});n.vy*=-.42;n.vx*=.72}else n.y=ny;
   if(n.fuse<=0){JA.blast(w,n.x,n.y,135,95,w.p[n.by],'grenade');return false}return true});
  if(w.mode==='ctf')JA.flagStep(w,dt);
  if(w.mode==='survival')JA.waves(w,dt);
  if(w.md.time){w.time=Math.max(0,w.time-dt)}
  JA.judge(w);return w},
 flagStep(w,dt){for(const f of w.flags){
   if(f.by!==null){const c=w.p[f.by];f.x=c.x;f.y=c.y;const own=w.flags[c.team],base=w.M.bases[c.team];
    if(own.home&&Math.abs(c.x-base[0])<46&&Math.abs(c.y-base[1])<70){w.score[c.team]++;c.k+=0;c.caps=(c.caps||0)+1;f.by=null;f.home=true;[f.x,f.y]=w.M.bases[f.team];JA.emit(w,'flag',{what:'captured',team:f.team,by:c.id})}continue}
   if(!f.home){f.idle-=dt;if(f.idle<=0){f.home=true;[f.x,f.y]=w.M.bases[f.team];JA.emit(w,'flag',{what:'returned',team:f.team,by:null});continue}}
   for(const p of w.p){if(p.dead||p.gone||Math.abs(p.x-f.x)>30||Math.abs(p.y-f.y)>50)continue;
    if(p.team!==f.team){f.by=p.id;f.home=false;JA.emit(w,'flag',{what:'taken',team:f.team,by:p.id});break}
    else if(!f.home){f.home=true;[f.x,f.y]=w.M.bases[f.team];JA.emit(w,'flag',{what:'returned',team:f.team,by:p.id});break}}}},
 waves(w,dt){const left=w.p.filter(p=>p.team===1&&!p.gone).length;if(left)return;w.waveT-=dt;if(w.waveT>0)return;w.wave++;w.waveT=3;const n=Math.min(7,w.wave+1),me=w.p[0];
  if(w.wave>1){me.hp=Math.min(me.max,me.hp+40);me.grenades=Math.min(3,me.grenades+1);for(const g of me.guns)g.reserve=JAW[g.k].reserve}
  for(let i=0;i<n;i++){const q=JA.add(w,{name:`Raider ${w.p.length}`,team:1,bot:true,max:Math.min(100,45+w.wave*7),look:{body:'#5b2330',hat:['bandana','hood','cap'][i%3],skin:i%4}});JA.spawn(w,q)}JA.emit(w,'wave',{n:w.wave})},
 judge(w){const end=winner=>{w.over=true;w.winner=winner;JA.emit(w,'end',{})},md=w.md;
  if(w.mode==='survival'){if(w.p[0].dead)end({team:1});return}if(w.mode==='training')return;
  if(w.mode==='ffa'){const top=w.p.reduce((a,b)=>b.k>a.k?b:a);if(top.k>=md.limit)return end({id:top.id});if(w.time<=0){const best=w.p.filter(p=>p.k===top.k);end(best.length>1?null:{id:top.id})}return}
  for(const t of[0,1])if(w.score[t]>=md.limit)return end({team:t});if(w.time<=0)end(w.score[0]===w.score[1]?null:{team:w.score[0]>w.score[1]?0:1})},
 won:(w,p)=>!!w.winner&&(w.winner.id!==undefined?w.winner.id===p.id:w.winner.team===p.team),
 points:p=>p.k*100+p.a*40+(p.caps||0)*300-p.d*10,
 // ---- routes: spots a body can stand or hover, joined wherever it can travel in a straight line ----
 graphs:new WeakMap(),
 clear(w,x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/14)||1;for(let i=0;i<=n;i++){const k=i/n;if(JA.blocked(w,x0+(x1-x0)*k,y0+(y1-y0)*k-.5,14,53))return false}return true},
 graph(w){let G=JA.graphs.get(w.M);if(G)return G;const M=w.M,nodes=[];
  const add=(x,y)=>{if(x<16||x>M.w-16||y<56||y>M.h||JA.blocked(w,x,y-.5,14,53)||nodes.some(n=>Math.abs(n.x-x)<40&&Math.abs(n.y-y)<30))return;nodes.push({x,y,to:[]})};
  const along=(x0,x1,y)=>{const n=Math.max(1,Math.ceil((x1-x0)/150));for(let i=0;i<=n;i++)add(x0+(x1-x0)*i/n,y-.5)};
  for(const[x,y,bw,bh]of M.solids){along(x+16,x+bw-16,y);for(const cx of[x-30,x+bw+30]){add(cx,y-24);add(cx,y+bh+70)}}
  for(const[x,y,lw]of M.ledges){along(x+14,x+lw-14,y);add(x-30,y-20);add(x+lw+30,y-20)}
  for(const a of nodes)for(const b of nodes){if(a===b)continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<430&&JA.clear(w,a.x,a.y,b.x,b.y))a.to.push([nodes.indexOf(b),d+Math.max(0,a.y-b.y)*.5])}
  JA.graphs.set(M,nodes);return nodes},
 route(w,from,goal){const N=JA.graph(w),gy=Math.min(goal.y,w.M.h);if(JA.clear(w,from.x,from.y,goal.x,gy)&&Math.hypot(goal.x-from.x,gy-from.y)<430)return[{x:goal.x,y:gy}];
  const nearest=(x,y)=>{const list=N.map((n,i)=>[i,Math.hypot(n.x-x,n.y-y)]).sort((a,b)=>a[1]-b[1]);for(let k=0;k<Math.min(12,list.length);k++){const n=N[list[k][0]];if(JA.clear(w,x,y,n.x,n.y))return list[k][0]}return list[0][0]};
  const start=nearest(from.x,from.y),end=nearest(goal.x,gy-1),cost=Array(N.length).fill(Infinity),back=Array(N.length).fill(-1),done=[];cost[start]=0;
  for(;;){let u=-1;for(let i=0;i<N.length;i++)if(!done[i]&&cost[i]<(u<0?Infinity:cost[u]))u=i;if(u<0||u===end)break;done[u]=true;
   for(const[v,d]of N[u].to)if(cost[u]+d<cost[v]){cost[v]=cost[u]+d;back[v]=u}}
  const path=[{x:goal.x,y:gy}];if(cost[end]<Infinity)for(let u=end;u>=0;u=back[u])path.unshift(N[u]);return path},
 // ---- what the host tells the other phones, many times a second ----
 pack(w,events=[]){const n=v=>Math.round(v*10)/10;return{k:'s',t:n(w.t),time:n(w.time),sc:w.score,over:w.over,win:w.winner,
  p:w.p.map(p=>[n(p.x),n(p.y),Math.round(p.vx),Math.round(p.vy),Math.ceil(p.hp),Math.ceil(p.armor),Math.round(p.fuel),Math.round(p.aim*100)/100,p.face,(p.ground?1:0)|(p.jetting?2:0)|(p.gone?4:0)|(p.dead?8:0),n(p.reload),n(p.protect),p.cur,p.guns.map(g=>[g.k,g.ammo,g.reserve===Infinity?-1:g.reserve]),p.k,p.d,p.a,p.grenades,n(p.recoil),n(p.emote),p.caps||0,Math.round(p.run)]),
  b:w.bullets.map(b=>[Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.gun]),g:w.nades.map(g=>[Math.round(g.x),Math.round(g.y),Math.round(g.vx),Math.round(g.vy),n(g.fuse)]),
  it:w.pickups.map(i=>Math.ceil(i.wait)),f:w.flags.map(f=>[Math.round(f.x),Math.round(f.y),f.by,f.home]),feed:w.feed.slice(-4),ev:events}},
 unpack(w,d){w.t=d.t;w.time=d.time;w.score=d.sc;w.over=d.over;w.winner=d.win;
  d.p.forEach((a,i)=>{const p=w.p[i];if(!p)return;const far=Math.hypot(p.x-a[0],p.y-a[1])>90;p.x=far?a[0]:p.x+(a[0]-p.x)*.55;p.y=far?a[1]:p.y+(a[1]-p.y)*.55;
   [p.vx,p.vy,p.hp,p.armor,p.fuel,p.aim,p.face]=a.slice(2,9);p.ground=!!(a[9]&1);p.jetting=!!(a[9]&2);p.gone=!!(a[9]&4);p.dead=a[9]&8?1:0;p.hurt=Math.max(0,(p.hurt||0)-.05);
   p.reload=a[10];p.protect=a[11];p.cur=a[12];p.guns=a[13].map(([k,ammo,reserve])=>({k,ammo,reserve:reserve<0?Infinity:reserve}));[p.k,p.d,p.a,p.grenades,p.recoil,p.emote,p.caps,p.run]=a.slice(14)});
  w.bullets=d.b.map(([x,y,vx,vy,gun])=>({x,y,vx,vy,gun}));w.nades=d.g.map(([x,y,vx,vy,fuse])=>({x,y,vx,vy,fuse}));d.it.forEach((v,i)=>w.pickups[i]&&(w.pickups[i].wait=v));
  d.f.forEach(([x,y,by,home],i)=>w.flags[i]&&Object.assign(w.flags[i],{x,y,by,home}));w.feed=d.feed;w.events=d.ev;for(const e of d.ev)if(e.t==='hit'&&w.p[e.id])w.p[e.id].hurt=.18},
 // between messages, carry everything on in the direction it was going
 drift(w,dt){w.events=[];if(w.over)return;for(const p of w.p){if(p.dead||p.gone)continue;const hw=p.w/2,x=p.x+p.vx*dt,y=p.y+(p.ground?0:p.vy*dt);if(!JA.blocked(w,x,p.y,hw,p.h))p.x=x;if(!JA.blocked(w,p.x,y,hw,p.h))p.y=y;p.recoil=Math.max(0,p.recoil-dt);p.hurt=Math.max(0,p.hurt-dt);if(p.ground&&Math.abs(p.vx)>25)p.run+=Math.abs(p.vx)*dt}
  for(const b of w.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt}for(const g of w.nades){g.x+=g.vx*dt;g.y+=g.vy*dt}w.time=Math.max(0,w.time-dt)},
 // ---- opponents ----
 skill:{easy:{react:.75,err:.19,lead:0,nade:.1,burst:.55},normal:{react:.42,err:.1,lead:.5,nade:.3,burst:.8},hard:{react:.2,err:.045,lead:.95,nade:.55,burst:1}},
 bot(w,p,dt){const a=p.ai,S=JA.skill[w.difficulty],out={mx:0};a.think-=dt;a.escape=Math.max(0,a.escape-dt);a.nade=Math.max(0,a.nade-dt);
  if(a.think<=0){a.think=.25+w.rng()*.2;a.err=(w.rng()-.5)*2*S.err;if(w.rng()<.3)a.strafe*=-1;
   let best=null,bd=1e9;for(const q of w.p){if(q.dead||q.gone||!JA.enemy(w,p,q))continue;const d=Math.hypot(q.x-p.x,q.y-p.y)+(JA.sees(w,p,q)?0:600);if(d<bd){bd=d;best=q}}
   if(a.target!==(best?best.id:null)){a.target=best?best.id:null;a.seen=0}
   // where to go: health when hurt, a better gun nearby, the flag job, otherwise the enemy
   let goal=null;const near=f=>w.pickups.filter(it=>!it.wait&&f(it)).sort((x,y)=>Math.hypot(x.x-p.x,x.y-p.y)-Math.hypot(y.x-p.x,y.y-p.y))[0];
   if(w.mode!=='survival'){if(p.hp<45){const h=near(it=>it.kind==='health');if(h)goal=h}if(!goal&&p.guns.length<3){const g=near(it=>JAW[it.kind]);if(g&&Math.hypot(g.x-p.x,g.y-p.y)<420)goal=g}}
   if(w.mode==='ctf'){const own=w.flags[p.team],theirs=w.flags[1-p.team],base=w.M.bases[p.team];
    if(theirs.by===p.id)goal={x:base[0],y:base[1]};else if(own.by!==null)goal=w.p[own.by];else if(!own.home&&Math.abs(own.x-p.x)<900)goal=own;
    else if(p.id%3!==2)goal=theirs.by===null?theirs:w.p[theirs.by];else goal={x:base[0]+(p.team?-1:1)*(200+a.strafe*150),y:base[1]}}
   a.goal=goal}
  const t=a.target!==null?w.p[a.target]:null,live=t&&!t.dead&&!t.gone,see=live&&JA.sees(w,p,t),dist=live?Math.hypot(t.x-p.x,t.y-p.y):1e9;
  a.seen=see?a.seen+dt:Math.max(0,a.seen-dt*2);
  // pick the gun that suits the distance
  const g=p.guns[p.cur];if(live&&p.reload<=0&&w.rng()<dt*2){const fit=k=>k==='pistol'?1:k==='shotgun'?(dist<230?5:0):k==='sniper'?(dist>520?5:1):k==='rocket'?(dist>180&&dist<650?4:0):3;
   let bi=p.cur,bs=g.ammo||g.reserve?fit(g.k):-1;p.guns.forEach((q,i)=>{if((q.ammo||q.reserve)&&fit(q.k)>bs){bs=fit(q.k);bi=i}});if(bi!==p.cur){p.cur=bi;p.reload=0;p.cool=.3}}
  const W=JAW[p.guns[p.cur].k],range=Math.min(W.range,780);
  let goal=a.goal||(live?t:{x:w.M.w/2,y:w.M.h-100});const carrying=w.flags.some(f=>f.by===p.id);
  let gx=goal.x,gy=goal.y;const dx=gx-p.x,dy=gy-p.y;
  const dueling=see&&!carrying&&(goal===t||!a.goal)&&dist<range*.75;
  if(dueling){a.path=null;const keep=p.guns[p.cur].k==='shotgun'?90:p.guns[p.cur].k==='sniper'?520:240;out.mx=dist<keep*.6?-Math.sign(t.x-p.x):dist>keep*1.3?Math.sign(t.x-p.x):a.strafe*.7;
   out.jet=(t.y<p.y-70&&p.fuel>15)||(w.difficulty!=='easy'&&p.hurt>0&&p.fuel>40);if(p.ground&&w.rng()<dt*(w.difficulty==='easy'?.2:.7))out.jump=true}
  else{a.repath=(a.repath||0)-dt;if(!a.path||a.repath<=0){a.repath=.8+w.rng()*.4;a.path=JA.route(w,p,{x:gx,y:gy})}
   // skip ahead to the furthest point that can be reached directly
   const path=a.path;while(path.length>1&&(Math.hypot(path[0].x-p.x,path[0].y-p.y)<26||JA.clear(w,p.x,p.y,path[1].x,path[1].y)&&Math.abs(path[0].y-p.y)<40))path.shift();
   const n=path[0],nx=n.x-p.x,ny=n.y-p.y;out.mx=Math.abs(nx)<8?0:Math.sign(nx)*(Math.abs(nx)<40?.5:1);
   if(ny<-6){out.jet=p.fuel>2;if(ny<-40&&!JA.clear(w,p.x,p.y,n.x,n.y)&&JA.blocked(w,p.x+Math.sign(nx)*20,p.y-4,p.w/2,p.h-6))out.mx=0}
   else if(ny<30&&!p.ground&&p.vy>60&&Math.abs(nx)>60)out.jet=p.fuel>2;
   if(ny>40&&p.ground)out.drop=true;if(p.bumped&&p.fuel>3)out.jet=true;
   // wait on the ground for fuel before a long climb
   if(p.ground&&ny<-40&&p.fuel<Math.min(90,12-ny*.18)){out.jet=false;out.mx=0}}
  a.stuck+=dt;if(a.stuck>1.1){if(Math.hypot(p.x-a.lx,p.y-a.ly)<26&&!dueling&&(Math.abs(dx)>60||Math.abs(dy)>60)){a.escape=.9;a.dir=w.rng()<.5?-1:1}a.stuck=0;a.lx=p.x;a.ly=p.y;a.path=null}
  if(a.escape>0){a.path=null;out.mx=a.dir;out.jet=p.fuel>5;out.drop=false}
  if(live){const tt=dist/W.speed*S.lead,tx=t.x+t.vx*tt,ty=t.y-30+t.vy*tt*.4;let aim=Math.atan2(ty-(p.y-33),tx-p.x)+a.err;if(W===JAW.rocket)aim=Math.atan2(t.y-8-(p.y-33),tx-p.x)+a.err;
   if(see)out.aim=aim;else if(out.mx)out.aim=out.mx>0?0:Math.PI;
   if(see&&a.seen>S.react+(w.mode==='survival'&&p.team===1?.4:0)&&dist<range&&(w.rng()<S.burst||p.guns[p.cur].k!=='rifle'))out.fire=!(W===JAW.rocket&&dist<150);
   if(p.grenades&&a.nade<=0&&dist>170&&dist<430&&a.seen>S.react){a.nade=4;if(w.rng()<S.nade){out.nade=true;out.aim=Math.atan2(ty-p.y+33-dist*.28,tx-p.x);out.fire=false}}}
  const own=p.guns[p.cur];if(!see&&own.ammo<JAW[own.k].mag*.4)out.reload=true;return out}};
/*ARENA-UI*/

/*POOL*/
// ---- table physics, rules and the computer player: no drawing, so it can be tested on its own ----
const PX={
 L:1,W:.5,R:.0285,STEP:1/240,
 POCKETS:[[-1.012,-.512,.066],[0,-.53,.056],[1.012,-.512,.066],[-1.012,.512,.066],[0,.53,.056],[1.012,.512,.066]],
 ball:(n,x,z)=>({n,x,z,vx:0,vz:0,in:false,spin:0,dx:0,dz:0}),
 rack(game,rng=Math.random){const R=PX.R,gap=R*2+.0004,balls=[PX.ball(0,-.5,0)],spot=.45,row=R*Math.sqrt(3)+.0004;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rng()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  if(game==='nine'){const rest=shuffle([2,3,4,5,6,7,8]),rows=[1,2,3,2,1];let k=0;
   rows.forEach((n,r)=>{for(let i=0;i<n;i++){const centre=r===2&&i===1,num=r===0?1:centre?9:rest[k++];balls.push(PX.ball(num,spot+r*row,(i-(n-1)/2)*gap))}})}
  else{const solids=shuffle([1,2,3,4,5,6,7]),stripes=shuffle([9,10,11,12,13,14,15]),back=[solids.pop(),stripes.pop()];shuffle(back);const rest=shuffle([...solids,...stripes]);let k=0,c=0;
   for(let r=0;r<5;r++)for(let i=0;i<=r;i++){const num=r===2&&i===1?8:r===4&&(i===0||i===4)?back[c++]:rest[k++];balls.push(PX.ball(num,spot+r*row,(i-r/2)*gap))}}
  return balls.sort((a,b)=>a.n-b.n)},
 moving:balls=>balls.some(b=>!b.in&&(b.vx||b.vz)),
 // strike the cue ball; power 0..1, spin -1 (draw) .. 1 (follow)
 strike(balls,angle,power,spin=0){const c=balls[0],v=.25+power*4.3;c.dx=Math.cos(angle);c.dz=Math.sin(angle);c.vx=c.dx*v;c.vz=c.dz*v;c.spin=spin*v*.42},
 step(balls,events,dt=PX.STEP){const R=PX.R,L=PX.L,W=PX.W;
  for(const b of balls){if(b.in||(!b.vx&&!b.vz))continue;b.x+=b.vx*dt;b.z+=b.vz*dt;
   const v=Math.hypot(b.vx,b.vz),next=v-(.16+v*.34)*dt;if(next<=.006){b.vx=b.vz=0}else{b.vx*=next/v;b.vz*=next/v}}
  // ball against ball
  for(let i=0;i<balls.length;i++){const a=balls[i];if(a.in)continue;for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.in)continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;if(d2>=4*R*R||!d2)continue;
    const d=Math.sqrt(d2),nx=dx/d,nz=dz/d,over=2*R-d;a.x-=nx*over/2;a.z-=nz*over/2;b.x+=nx*over/2;b.z+=nz*over/2;
    const rel=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(rel<=0)continue;const k=rel*.975;a.vx-=k*nx;a.vz-=k*nz;b.vx+=k*nx;b.vz+=k*nz;
    events.push({t:'hit',a:a.n,b:b.n,v:rel});
    // follow or draw takes hold when the cue ball first meets another ball
    if(a.n===0&&a.spin){a.vx+=a.dx*a.spin;a.vz+=a.dz*a.spin;a.spin=0}}}
  // cushions and pockets
  for(const b of balls){if(b.in)continue;
   for(let p=0;p<6;p++){const[px,pz,pr]=PX.POCKETS[p];if((b.x-px)**2+(b.z-pz)**2<pr*pr){PX.pot(b,p,events);break}}
   if(b.in)continue;const ax=Math.abs(b.x),az=Math.abs(b.z);
   if(ax>L-R&&az<W-.07&&b.vx*b.x>0){b.x=Math.sign(b.x)*(L-R);events.push({t:'rail',a:b.n,v:Math.abs(b.vx)});b.vx*=-.78;b.vz*=.96;if(b.n===0)b.spin*=.6}
   if(az>W-R&&ax<L-.07&&ax>.062&&b.vz*b.z>0){b.z=Math.sign(b.z)*(W-R);events.push({t:'rail',a:b.n,v:Math.abs(b.vz)});b.vz*=-.78;b.vx*=.96;if(b.n===0)b.spin*=.6}
   if(Math.abs(b.x)>L+.006||Math.abs(b.z)>W+.006){let best=0,d=9;PX.POCKETS.forEach(([px,pz],p)=>{const k=Math.hypot(b.x-px,b.z-pz);if(k<d){d=k;best=p}});PX.pot(b,best,events)}}},
 pot(b,p,events){b.in=true;b.vx=b.vz=0;events.push({t:'pot',a:b.n,p})},
 // run a whole shot to rest
 simulate(balls,angle,power,spin){PX.strike(balls,angle,power,spin);const events=[];for(let i=0;i<240*30&&PX.moving(balls);i++)PX.step(balls,events);return events},
 clone:balls=>balls.map(b=>({...b})),
 // ---- rules ----
 create(game,rng=Math.random){return{game,balls:PX.rack(game,rng),turn:0,group:[null,null],hand:game!=='practice',kitchen:true,over:false,winner:null,shots:[0,0],potted:[[],[]],fouls:[0,0],good:[0,0],note:'Break the rack'}},
 group:n=>n===8||n===0?null:n<8?'solid':'stripe',
 // the balls a player is allowed to strike first
 targets(s,p=s.turn){const on=s.balls.filter(b=>b.n&&!b.in).map(b=>b.n);if(s.game==='nine')return on.length?[Math.min(...on)]:[];if(s.game==='practice')return on;
  const g=s.group[p];if(!g)return on.filter(n=>n!==8);const mine=on.filter(n=>PX.group(n)===g);return mine.length?mine:on.filter(n=>n===8)},
 // judge a finished shot from its events
 judge(s,events,targets){const p=s.turn,o=1-p,pots=events.filter(e=>e.t==='pot').map(e=>e.a),scratch=pots.includes(0),firstHit=events.find(e=>e.t==='hit'&&(e.a===0||e.b===0)),first=firstHit?(firstHit.a===0?firstHit.b:firstHit.a):null,
   after=firstHit?events.slice(events.indexOf(firstHit)+1).some(e=>e.t==='rail'||e.t==='pot'):false,breaking=s.shots[0]+s.shots[1]===0;s.shots[p]++;s.kitchen=false;
  let foul=null;if(scratch)foul='The cue ball dropped';else if(first===null)foul='No ball was hit';else if(s.game!=='practice'&&!targets.includes(first))foul='Wrong ball hit first';else if(s.game!=='practice'&&!after)foul='Nothing reached a cushion';
  const objects=pots.filter(n=>n);s.potted[p].push(...objects);if(objects.length&&!foul)s.good[p]++;
  const cue=s.balls[0],respot=b=>{b.in=false;b.vx=b.vz=0;let x=.45;while(s.balls.some(q=>q!==b&&!q.in&&Math.hypot(q.x-x,q.z)<2*PX.R)&&x<PX.L-PX.R)x+=PX.R;b.x=x;b.z=0};
  const win=(who,note)=>{s.over=true;s.winner=who;s.note=note};
  if(s.game==='practice'){if(scratch){respot(cue);cue.x=-.5;s.hand=true;s.kitchen=false}s.note=objects.length?`Potted ${objects.join(', ')}`:foul||'Take your next shot';if(!s.balls.some(b=>b.n&&!b.in))win(0,'Table cleared');return{foul,pots}}
  if(s.game==='nine'){const nine=pots.includes(9);if(nine&&!foul)return win(p,'The 9 ball is down'),{foul,pots};if(nine)respot(s.balls.find(b=>b.n===9))}
  else{if(pots.includes(8)){if(breaking){respot(s.balls.find(b=>b.n===8))}else{const clear=targets.length===1&&targets[0]===8;if(clear&&!foul)win(p,'The 8 ball is down');else win(o,clear?'The 8 ball dropped on a foul':'The 8 ball dropped too early');return{foul,pots}}}
   if(!s.group[p]&&!foul&&!breaking){const g=objects.map(PX.group).find(Boolean);if(g){s.group[p]=g;s.group[o]=g==='solid'?'stripe':'solid'}}}
  const g=s.group[p],kept=s.game==='nine'||!g?objects.some(n=>n!==8):objects.some(n=>PX.group(n)===g);
  if(foul){s.fouls[p]++;s.turn=o;s.hand=true;if(scratch){respot(cue);cue.x=-.5}s.note=`Foul: ${foul.toLowerCase()}. Ball in hand`}
  else if(kept){s.note='Shoot again'}else{s.turn=o;s.note=''}
  return{foul,pots}},
 free:(s,x,z)=>Math.abs(x)<=PX.L-PX.R&&Math.abs(z)<=PX.W-PX.R&&(!s.kitchen||x<=-.5)&&!s.balls.some(b=>b.n&&!b.in&&Math.hypot(b.x-x,b.z-z)<2*PX.R+.002)&&!PX.POCKETS.some(([px,pz,pr])=>Math.hypot(x-px,z-pz)<pr+PX.R),
 place(s,x,z){if(!s.hand||!PX.free(s,x,z))return false;const c=s.balls[0];c.x=x;c.z=z;c.in=false;return true},
 // ---- aim help: where the cue ball first meets something ----
 trace(balls,angle){const c=balls[0],dx=Math.cos(angle),dz=Math.sin(angle),R=PX.R;let t=9,ball=null;
  for(const b of balls){if(!b.n||b.in)continue;const rx=b.x-c.x,rz=b.z-c.z,along=rx*dx+rz*dz;if(along<=0)continue;const off=rx*rx+rz*rz-along*along;if(off>=4*R*R)continue;const k=along-Math.sqrt(4*R*R-off);if(k<t){t=k;ball=b}}
  let wall=9;if(dx>0)wall=Math.min(wall,(PX.L-R-c.x)/dx);else if(dx<0)wall=Math.min(wall,(-PX.L+R-c.x)/dx);if(dz>0)wall=Math.min(wall,(PX.W-R-c.z)/dz);else if(dz<0)wall=Math.min(wall,(-PX.W+R-c.z)/dz);
  if(wall<t){t=wall;ball=null}const x=c.x+dx*t,z=c.z+dz*t;if(!ball)return{x,z,ball:null};const ox=ball.x-x,oz=ball.z-z,n=Math.hypot(ox,oz);return{x,z,ball,ox:ox/n,oz:oz/n}},
 // ---- computer player ----
 clear(balls,x0,z0,x1,z1,skip){const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz)||1;return!balls.some(b=>{if(b.in||skip.includes(b.n))return false;const k=Math.max(0,Math.min(1,((b.x-x0)*dx+(b.z-z0)*dz)/(len*len)));return Math.hypot(b.x-x0-dx*k,b.z-z0-dz*k)<2*PX.R-.002})},
 candidates(s){const c=s.balls[0],out=[],R=PX.R;for(const n of PX.targets(s)){const b=s.balls.find(q=>q.n===n);PX.POCKETS.forEach(([px,pz],p)=>{
    const tx=px*.97,tz=pz*.95,ux=tx-b.x,uz=tz-b.z,d2=Math.hypot(ux,uz),gx=b.x-ux/d2*2*R,gz=b.z-uz/d2*2*R,ax=gx-c.x,az=gz-c.z,d1=Math.hypot(ax,az),cut=(ax*ux+az*uz)/(d1*d2||1);
    if(cut<.3||Math.abs(gx)>PX.L-R+.005||Math.abs(gz)>PX.W-R+.005||!PX.clear(s.balls,c.x,c.z,gx,gz,[0,n])||!PX.clear(s.balls,b.x,b.z,tx,tz,[0,n]))return;
    out.push({n,p,angle:Math.atan2(az,ax),power:Math.min(.85,.16+(d1+d2/Math.max(.35,cut))*.17),score:cut*2-d1*.35-d2*.7-((p===1||p===4)?.25:0)})})}
  return out.sort((a,b)=>b.score-a.score)},
 // work out the result of one possible shot without touching the real table
 value(s,shot){const t={...s,balls:PX.clone(s.balls),group:[...s.group],potted:[[],[]],shots:[...s.shots],fouls:[0,0],good:[0,0]},targets=PX.targets(s),events=PX.simulate(t.balls,shot.angle,shot.power,shot.spin||0),r=PX.judge(t,events,targets);
  if(t.over)return t.winner===s.turn?1000:-1000;if(r.foul)return-60;return(t.turn===s.turn?40+r.pots.length*8+PX.candidates(t).slice(0,1).reduce((a,c)=>a+c.score*6,0):0)},
 plan(s,level='normal',rng=Math.random){const err={easy:.035,normal:.013,hard:.002}[level];
  if(s.hand){const c=s.balls[0];let best=null;const tries=level==='easy'?1:14;
   for(let i=0;i<tries*3&&(!best||i<tries);i++){const x=s.kitchen?-.5-rng()*.3:rng()*1.8-.9,z=rng()*.86-.43;if(!PX.free(s,x,z))continue;c.x=x;c.z=z;c.in=false;const top=PX.candidates(s)[0],v=top?top.score:-9;if(!best||v>best.v)best={x,z,v}}
   if(best){c.x=best.x;c.z=best.z;c.in=false}}
  let shot=null;const breaking=s.shots[0]+s.shots[1]===0&&s.game!=='practice';
  if(breaking){const c=s.balls[0],first=s.balls.filter(b=>b.n&&!b.in).sort((a,b)=>a.x-b.x)[0];shot={angle:Math.atan2(first.z-c.z,first.x-c.x),power:.95,spin:0}}
  else{const list=PX.candidates(s);
   if(level==='hard'){let best=-1e9;for(const k of list.slice(0,6))for(const[power,spin]of[[k.power,0],[Math.min(1,k.power*1.3),-.6],[k.power,.5]]){const v=PX.value(s,{angle:k.angle,power,spin})+k.score;if(v>best){best=v;shot={angle:k.angle,power,spin}}}
    if(best<10){for(let i=0;i<60;i++){const k={angle:rng()*Math.PI*2,power:.25+rng()*.6,spin:0},v=PX.value(s,k);if(v>best){best=v;shot=k}}}}
   else if(list.length){const k=level==='easy'?list[rng()*Math.min(3,list.length)|0]:list[0];shot={angle:k.angle,power:k.power,spin:0}}
   if(!shot){const c=s.balls[0];let best=null;for(const n of PX.targets(s)){const b=s.balls.find(q=>q.n===n),d=Math.hypot(b.x-c.x,b.z-c.z);if(!best||d<best.d)best={d,angle:Math.atan2(b.z-c.z,b.x-c.x),open:PX.clear(s.balls,c.x,c.z,b.x,b.z,[0,n])};if(best.open)break}
    shot={angle:best?best.angle:0,power:.45,spin:0}}}
  return{angle:shot.angle+(rng()-.5)*2*err,power:Math.max(.12,Math.min(1,shot.power*(1+(rng()-.5)*err*5))),spin:shot.spin||0}}};
/*POOL-UI*/

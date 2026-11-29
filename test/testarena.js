// whole matches between AI players on every map and mode, no screen
const fs=require('fs'),assert=require('assert'),src=fs.readFileSync(__dirname+'/../src/arena.js','utf8');
const{JA,JAW,JAMAPS,JAMODES}=new Function(src.slice(0,src.indexOf('/*ARENA-UI*/'))+';return{JA,JAW,JAMAPS,JAMODES}')();
let seed=5;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
const roster=(mode,n)=>Array.from({length:n},(_,i)=>({name:'B'+i,bot:true,team:mode==='ffa'?null:mode==='survival'?0:i%2}));
function run(map,mode,diff='normal',secs=320){const w=JA.create({mode,map,difficulty:diff,rng,players:roster(mode,mode==='survival'?1:6)}),stuck=w.p.map(()=>({x:0,y:0,t:0,max:0}));const count={};
 for(let i=0;i<secs*60&&!w.over;i++){JA.step(w);for(const e of w.events)count[e.t+(e.what?':'+e.what:'')]=(count[e.t+(e.what?':'+e.what:'')]||0)+1;
  for(const p of w.p){if(p.gone||p.dead)continue;assert(isFinite(p.x)&&isFinite(p.y),'position broke');assert(p.x>=0&&p.x<=w.M.w&&p.y<=w.M.h&&p.y>=0,`left the map ${map} ${p.x} ${p.y}`);
   assert(!JA.blocked(w,p.x,p.y-.5,p.w/2-1,p.h-2),`inside a wall on ${map} at ${p.x|0},${p.y|0}`)}}
 return{w,count}}
// no spawn, base or pickup may be buried
for(const[k,M]of Object.entries(JAMAPS)){const w={M};for(const[x,y]of[...M.spawns,...M.bases,...M.pickups]){assert(!JA.blocked(w,x,y-1,13,50),`${k}: point ${x},${y} is inside a wall`);
  assert(M.solids.some(s=>x>=s[0]&&x<=s[0]+s[2]&&s[1]===y)||M.ledges.some(l=>x>=l[0]&&x<=l[0]+l[2]&&l[1]===y),`${k}: point ${x},${y} floats`)}}
for(const map of Object.keys(JAMAPS))for(const mode of['ffa','tdm','ctf']){const{w,count}=run(map,mode,'normal',320);assert(w.over,'never ended');
 console.log(map.padEnd(8),mode,'secs',w.t|0,'kills',count.kill||0,'score',w.score.join('-'),'top',Math.max(...w.p.map(p=>p.k)),'cap',count['flag:captured']||0,'taken',count['flag:taken']||0,'nades',count.throw||0)}
for(const d of['easy','normal','hard']){const{w}=run('foundry','survival',d,400);console.log('survival',d,'wave',w.wave,'kills',w.p[0].k,'over',w.over,w.t|0)}
// a wall stops bullets; spawn protection and friendly fire hold
{const w=JA.create({mode:'tdm',map:'foundry',rng,players:[{name:'a',team:0},{name:'b',team:1},{name:'c',team:0}]});const[a,b,c]=w.p;
 Object.assign(a,{x:1000,y:1000});Object.assign(b,{x:1400,y:1000,protect:0});Object.assign(c,{x:900,y:1000,protect:0});
 for(let i=0;i<40;i++)JA.step(w,{0:{aim:0,fire:true}});assert.equal(b.hp,100,'shot through the tower');
 for(let i=0;i<40;i++)JA.step(w,{0:{aim:Math.PI,fire:true}});assert.equal(c.hp,100,'friendly fire');
 b.x=800;b.protect=0;for(let i=0;i<60;i++)JA.step(w,{0:{aim:Math.PI,fire:true}});assert(b.hp<100,'enemy never hit');
 const g=a.guns[a.cur];g.ammo=3;JA.reload(w,a);a.reload=.01;JA.step(w);assert.equal(g.ammo,JAW[g.k].mag)}
console.log('arena rules OK')

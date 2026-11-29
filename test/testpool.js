const fs=require('fs'),assert=require('assert'),src=fs.readFileSync(__dirname+'/../src/pool.js','utf8');
const PX=new Function(src.slice(0,src.indexOf('/*POOL-UI*/'))+';return PX')();
let seed=3;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
function match(game,l0,l1){const s=PX.create(game,rng);let n=0;while(!s.over&&n<250){n++;const targets=PX.targets(s),shot=PX.plan(s,s.turn?l1:l0,rng);s.hand=false;const ev=PX.simulate(s.balls,shot.angle,shot.power,shot.spin);
  assert(!PX.moving(s.balls),'never settled');for(const b of s.balls){assert(isFinite(b.x)&&isFinite(b.z));if(!b.in)assert(Math.abs(b.x)<1.01&&Math.abs(b.z)<.52,'ball left the table '+b.x+' '+b.z)}PX.judge(s,ev,targets)}return{s,n}}
for(const game of['eight','nine'])for(const[a,b]of[['easy','easy'],['normal','normal'],['hard','easy']]){let done=0,shots=0,w0=0,t=Date.now();const N=a==='hard'?4:12;for(let i=0;i<N;i++){const{s,n}=match(game,a,b);if(s.over){done++;if(s.winner===0)w0++}shots+=n}
 console.log(game,a,'v',b,'finished',done+'/'+N,'avg shots',shots/N|0,'first player won',w0,'ms/shot',((Date.now()-t)/shots).toFixed(0))}
// rules
{const s=PX.create('eight',rng);assert.equal(s.balls.length,16);for(const a of s.balls)for(const b of s.balls)if(a!==b)assert(Math.hypot(a.x-b.x,a.z-b.z)>=2*PX.R,'rack overlaps');
 s.shots=[1,0];let r=PX.judge(s,[],PX.targets(s));assert(r.foul);assert.equal(s.turn,1);assert(s.hand);
 s.group=['stripe','solid'];s.turn=1;PX.judge(s,[{t:'hit',a:0,b:8},{t:'pot',a:8}],PX.targets(s,1));assert(s.over&&s.winner===0,'early 8 loses')}
{const s=PX.create('nine',rng);assert.equal(s.balls.length,10);s.shots=[1,0];PX.judge(s,[{t:'hit',a:0,b:1},{t:'pot',a:9}],PX.targets(s));assert(s.over&&s.winner===0)}
console.log('pool rules OK')

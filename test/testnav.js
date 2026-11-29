const fs=require('fs'),src=fs.readFileSync(__dirname+'/../src/arena.js','utf8');
const{JA,JAMAPS}=new Function(src.slice(0,src.indexOf('/*ARENA-UI*/'))+';return{JA,JAMAPS}')();
let seed=9;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;let fail=0;
for(const map of Object.keys(JAMAPS))for(const team of[0,1]){const w=JA.create({mode:'ctf',map,rng,players:[{name:'a',bot:true,team},{name:'z',team:1-team}]});const p=w.p[0],foe=w.p[1];foe.dead=1e9;
 let took=0,cap=0,i=0;for(;i<60*90&&!cap;i++){JA.step(w);for(const e of w.events){if(e.what==='taken'&&!took)took=w.t;if(e.what==='captured')cap=w.t}}
 if(!cap)fail++;console.log(map.padEnd(8),team,'took',took.toFixed(0),'captured',cap.toFixed(0),cap?'':`stuck at ${p.x|0},${p.y|0} goal ${p.ai.goal&&[p.ai.goal.x|0,p.ai.goal.y|0]} next ${p.ai.path&&JSON.stringify(p.ai.path.slice(0,2).map(n=>[n.x|0,n.y|0]))} fuel ${p.fuel|0}`)}
console.log('failed routes',fail)

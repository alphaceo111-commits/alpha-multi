// rules and AI, many full matches without a screen
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../src/mafia3d.js','utf8');
const{MX,MA}=new Function(src.slice(0,src.indexOf('/*MAFIA-UI*/'))+';return{MX,MA}')();
const assert=require('assert');let seed=7;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
const stats={},N=600;
for(const players of[6,7,8,9,10,12])for(let g=0;g<N;g++){const names=Array.from({length:players},(_,i)=>'P'+i),s=MX.create({names,detective:rng()<.9,doctor:rng()<.9,reveal:rng()<.8,rng}),m=MA.create(s,rng);
 assert.equal(s.p.filter(p=>p.role==='Mafia').length,MX.maxMafia(players));let rounds=0;
 while(s.phase!=='over'){assert(++rounds<=players+2,'match never ends');
  for(const i of MX.alive(s)){assert(!MX.act(s,i,i)||s.p[i].role==='Doctor');const j=MA.night(s,m,i);if(j!==null)assert(MX.act(s,i,j),'AI made an illegal night move')}
  MX.resolveNight(s);MA.learn(s,m);if(s.phase==='over')break;
  for(let k=0;k<3;k++)for(const i of MX.alive(s)){const l=MA.speak(s,m,i);if(l){assert(typeof l.text==='string'&&!l.text.includes('undefined'),l.text);if(l.at!==null)assert(s.p[l.at].alive);MA.hear(s,m,l)}}
  assert(MX.startVote(s));for(const i of MX.alive(s))assert(MX.vote(s,i,MA.vote(s,m,i)),'AI made an illegal vote');MX.resolveVote(s);MA.learn(s,m)}
 assert(s.winner==='Town'||s.winner==='Mafia');MX.scores(s);const k=stats[players]=stats[players]||{town:0,n:0};k.n++;if(s.winner==='Town')k.town++}
// illegal requests are refused
const s=MX.create({names:['a','b','c','d','e','f','g','h'],rng});const maf=s.p.findIndex(p=>p.role==='Mafia'),civ=s.p.findIndex(p=>p.role==='Civilian'),doc=s.p.findIndex(p=>p.role==='Doctor');
assert(!MX.act(s,civ,maf));assert(!MX.act(s,maf,s.p.findIndex((p,i)=>p.role==='Mafia'&&i!==maf)));assert(!MX.vote(s,civ,maf));assert(MX.act(s,doc,civ));MX.resolveNight(s);assert(!MX.act(s,maf,civ));s.phase='night';assert(!MX.act(s,doc,civ),'same save twice');
assert.equal(MX.tally({0:1,1:0}).out,null);assert.equal(MX.tally({0:1,2:1,1:null}).out,1);
const t={p:['Me','Hana','Dawit'].map(name=>({name,alive:true}))};
assert.equal(MA.read(t,0,'I think Hana is mafia').kind,'accuse');assert.equal(MA.read(t,0,'i trust Dawit').kind,'trust');assert.equal(MA.read(t,0,"I don't trust Dawit").kind,'accuse');assert.equal(MA.read(t,0,'I am the detective, Hana is innocent').mafia,false);assert.equal(MA.read(t,0,'hello all').kind,'talk');
console.log('town win rate by size',Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,(v.town/v.n*100|0)+'%'])));console.log('mafia rules OK,',N*6,'matches');

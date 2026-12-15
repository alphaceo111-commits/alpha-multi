const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1400,height:560}});const p=await ctx.newPage();let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Me',character:{skin:1,hair:3,hairc:2,face:1,top:3,topc:4,legs:2,legsc:1,shoes:2,shoec:3,gear:0,gearc:0},xp:0,who_can_message:'everyone',show_activity:true};
await p.route(/supabase\.co/,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'[]'}));
await p.addInitScript(m=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u1',email:'m@x.com'}));localStorage.setItem('am-account',JSON.stringify(m))},me);
await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(4000);
const ORDER=['arthur','eren','victor','ji','phantom','frost','nova','cyberwolf','aegis','storm','sentinel','mystic','shadow','titan'];
const r=await p.evaluate(([O,C])=>{const keys=Object.keys(AM_HERO),urls=O.map(k=>amShot(Object.assign({},C,{hero:k}),'full',.35)),back=O.map(k=>amShot(Object.assign({},C,{hero:k}),'full',.35+.5));
 const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;background:#10131c;display:grid;grid-template-columns:repeat(7,1fr);z-index:9999;overflow:auto';d.innerHTML=O.map((k,i)=>`<div style="text-align:center;color:#fff;font:12px sans-serif"><img src="${urls[i]}" style="width:100%"><br>${k}</div>`).join('');document.body.appendChild(d);
 return{keys:keys.length,all:O.every(k=>keys.includes(k)),distinct:new Set(urls).size,blank:urls.filter(u=>u.length<2000).length}},[ORDER,me.character]);
ok(r.keys===14&&r.all,'AM_HERO has exactly the 14 agreed designs');ok(r.distinct===14,'all 14 renders are different images');ok(r.blank===0,'no render is blank');
await p.waitForTimeout(800);await p.screenshot({path:process.env.OUT||'heroes14.png'});
// animation: each hero draws live effects without errors
const an=await p.evaluate(([O,C])=>O.map(k=>{const f=amFigure(Object.assign({},C,{hero:k}));return (f.userData.fx||[]).length}),[ORDER,me.character]);
ok(an.every(n=>n>=1),'every hero has live effects '+an.join(','));
console.log(fails?'FAILED':'ALL PASS');await b.close();process.exit(fails?1:0)})();

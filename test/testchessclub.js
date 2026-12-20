const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
async function pg(init,vp){const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});r.fulfill({status:200,contentType:'application/json',headers:h,body:'{}'})});
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());
 if(init)await p.addInitScript(init);await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});return p}
const L={width:800,height:360};
const sess="localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify({id:'u1',username:'me',display_name:'Zelalem',character:{}}));";
let p=await pg(new Function(sess),L);await p.waitForTimeout(20000);
p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver|Failed to load/.test(m.text()))console.log('C',m.text().slice(0,200))});
await p.evaluate(()=>AMCITY.enter('chess'));await p.waitForTimeout(4000);await p.screenshot({path:'/tmp/chess1.png'});
console.log(JSON.stringify(await p.evaluate(()=>({pl:AMCITY.pl().position.toArray(),inside:AlphaChessClub.isInside(),tables:AlphaChessClub.tables.length}))));
let f=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)f++};
ok(await p.evaluate(()=>AlphaChessClub.isInside()),'Chess Club interior is built by the module');
const tabs=await p.evaluate(()=>AlphaChessClub.tables.length);ok(tabs>=10,'club has '+tabs+' tables');
const seat=await p.evaluate(()=>AlphaChessClub.tables.find(t=>t.seats).seats.white.stand);
await p.evaluate(s=>{AMCITY.pl().position.set(s.x,0,s.z-.6)},seat);await p.waitForTimeout(900);
ok(/PLAY CHESS/i.test(await p.evaluate(()=>document.querySelector('#ct-near').textContent)),'table shows the PLAY CHESS prompt');
await p.evaluate(()=>document.querySelector('#ct-act').dispatchEvent(new Event('pointerdown',{bubbles:true})));await p.waitForTimeout(2500);
const btn=await p.evaluate(()=>[...document.querySelectorAll('#cc-panel button')].map(b=>b.textContent));
ok(['Play the Computer','Play With Friend','Private Room','Practice'].every(x=>btn.includes(x)),'seated: panel offers '+btn.join(', '));
const phaseOf=()=>p.evaluate(()=>{const e=document.querySelector('.ch3');const h=e&&(e.parentElement._chess||e._chess);return h?h.phase():null});
for(const [label,want] of [['Play the Computer','play'],['Practice','setup'],['Play With Friend','lobby'],['Private Room','lobby']]){
 await p.evaluate(l=>{[...document.querySelectorAll('#cc-panel button')].find(b=>b.textContent===l).click()},label);await p.waitForTimeout(2500);
 ok(await p.evaluate(()=>view==='ext'&&!AMCITY.on),label+': opens the real Chess game');
 const ph=await phaseOf();ok(ph===want,label+': chess is in the "'+want+'" screen (got '+ph+')');
 for(let k=0;k<3&&!await p.evaluate(()=>AMCITY.on);k++){await p.evaluate(()=>amBack());await p.waitForTimeout(1200)}
 ok(await p.evaluate(()=>AMCITY.on&&AlphaChessClub.isInside()),label+': leaving the game returns to the Chess Club');
 await p.waitForTimeout(500);
 if(!await p.evaluate(()=>{const d=document.getElementById('cc-panel');return d&&d.style.display!=='none'})){await p.evaluate(()=>document.querySelector('#ct-act').dispatchEvent(new Event('pointerdown',{bubbles:true})));await p.waitForTimeout(2200)}}
console.log(f?'FAILED '+f:'ALL PASSED');await b.close();process.exit(f?1:0)})();
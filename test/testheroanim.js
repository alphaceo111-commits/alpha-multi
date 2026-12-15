const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:360,height:780}})).newPage();let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};p.on('pageerror',e=>{console.log('ERR',e.message);fails++});
await p.route(/supabase\.co/,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'[]'}));
await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{const out={};const ch={skin:1,hair:0,hairc:2,face:1,top:0,topc:3,legs:0,legsc:6,shoes:0,shoec:5,gear:0,gearc:0};
 for(const k of Object.keys(AM_HERO)){const cv=document.createElement('canvas');cv.width=cv.height=200;document.body.append(cv);const s=amStage(cv,200,200,{...ch,hero:k},{});const fx=s.figure.userData.fx.length;let e=null;try{for(let t=1000;t<1400;t+=100)s.draw(t)}catch(x){e=x.message}
  const a=cv.toDataURL();s.draw(1530);const bb=cv.toDataURL();out[k]={fx,e,moves:a!==bb};s.done&&s.done();cv.remove()}return out});
const ks=Object.keys(r);ok(ks.every(k=>r[k].fx>=1),'every hero has at least one live effect ('+ks.map(k=>k+':'+r[k].fx).join(' ')+')');ok(ks.every(k=>!r[k].e),'animating all fourteen heroes raises no errors');ok(ks.every(k=>r[k].moves),'every hero changes from frame to frame (idle animation plus effects)');
console.log(fails?'FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0)})();

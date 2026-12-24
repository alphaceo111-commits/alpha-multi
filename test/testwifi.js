// two pages play over the app's real Java networking (the same LanLink class the APK ships)
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os'),{chromium}=require('playwright');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'lan-'));
cp.execFileSync('javac',['-d',out,path.join(__dirname,'../android/app/src/main/java/com/alphamulti/app/LanLink.java'),path.join(__dirname,'Bridge.java')],{stdio:'inherit'});
const html=fs.readFileSync(__dirname+'/../index.html','utf8'),procs=[],errs=[];let br;
async function phone(name){const ctx=await br.newContext({viewport:{width:393,height:760},hasTouch:true,isMobile:true}),p=await ctx.newPage(),java=cp.spawn('java',['-Dalpha.ip=127.0.0.1','-cp',out,'Bridge']);procs.push(java);
 let left='';java.stdout.setEncoding('utf8');java.stdout.on('data',d=>{left+=d;const lines=left.split('\n');left=lines.pop();for(const l of lines){const t=l.indexOf('\t');p.evaluate(([k,v])=>window.__alphaNet&&window.__alphaNet(k,v),[l.slice(0,t),l.slice(t+1)]).catch(()=>{})}});
 await p.exposeFunction('__lan',(c,a)=>java.stdin.write(c+'\t'+(a||'')+'\n'));
 await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=new URL(r.request().url());let body='{}';if(u.pathname==='/rest/v1/profiles')body=JSON.stringify([{id:name==='Abebe'?'u1':'u2',player_id:name==='Abebe'?'AM7K2Q9':'AM7K2Q8',username:name.toLowerCase(),display_name:name,character:{},xp:0}]);else if(u.pathname==='/rest/v1/player_data')body='[]';else if(u.pathname.startsWith('/rest/v1/rpc/'))body='0';return r.fulfill({status:200,contentType:'application/json',headers:h,body})});
 await p.addInitScript(n=>{const id=n==='Abebe'?'u1':'u2';localStorage.setItem('am-name',n);localStorage.setItem('am-session',JSON.stringify({access:'t',refresh:'r',until:Date.now()+3600000,id,email:n.toLowerCase()+'@example.invalid'}));localStorage.setItem('am-account',JSON.stringify({id,player_id:n==='Abebe'?'AM7K2Q9':'AM7K2Q8',username:n.toLowerCase(),display_name:n,character:{}}));window.AlphaNet={host:()=>__lan('host'),join:a=>__lan('join',a),send:t=>__lan('send',t),close:()=>__lan('close'),advertise:g=>__lan('advertise',g),find:()=>__lan('find'),stopFind:()=>__lan('stopFind')}},name);
 p.on('pageerror',e=>errs.push(name+': '+e.message));await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.amReady===true,{timeout:15000});await p.waitForFunction(()=>!document.querySelector('#gate'),null,{timeout:10000});await p.waitForSelector('nav [data-view="games"]',{state:'visible',timeout:10000});return p}
const enter=async p=>{await p.tap('nav [data-view="games"]');await p.tap('.list [data-play="pool"]');await p.waitForTimeout(2000);await p.tap('[data-p="o:foe:net"]');await p.tap('[data-p="start"]');await p.tap('[data-n="via:wifi"]')};
(async()=>{br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let ok=false;
 try{const h=await phone('Abebe'),g=await phone('Sara');await enter(h);await h.tap('[data-n="host"]');await h.waitForFunction(()=>/\d+\.\d+/.test(document.querySelector('.net-code')?.textContent||''),null,{timeout:15000});const address=await h.textContent('.net-code');
  await enter(g);const near=await g.waitForSelector('[data-n^="near:"]',{timeout:5000}).catch(()=>null);console.log('host shows',address,'| found by search:',!!near);
  if(near)await g.tap('[data-n^="near:"]');else{await g.fill('[data-n-in]',address);await g.tap('[data-n="join"]')}
  await h.waitForSelector('[data-n="start"]:not([disabled])',{timeout:15000});await h.tap('[data-n="start"]');
  for(const p of[h,g])await p.waitForFunction(()=>document.querySelector('#stage')._pool.screen()==='play'&&document.querySelector('#stage')._pool.phase()==='aim',null,{timeout:30000});
  for(const p of[h,g])await p.evaluate(()=>document.querySelector('#stage')._pool.speed(6));
  await h.locator('.pl-power').focus();for(let i=0;i<8;i++)await h.keyboard.press('ArrowDown');await h.keyboard.press('Enter');
  for(const p of[h,g])await p.waitForFunction(()=>{const x=document.querySelector('#stage')._pool;return x.state().shots.join()!=='0,0'&&x.phase()==='aim'},null,{timeout:60000});
  const snap=p=>p.evaluate(()=>JSON.stringify(document.querySelector('#stage')._pool.state().balls.map(b=>[b.in,b.x.toFixed(2),b.z.toFixed(2)])));
  await g.waitForTimeout(1500);ok=await snap(h)===await snap(g);console.log('tables match over Wi-Fi code:',ok)}
 catch(e){console.log('FAIL',e.message.slice(0,500))}
 console.log('errors',errs);await br.close();procs.forEach(p=>p.kill());process.exit(ok&&!errs.length?0:1)})();

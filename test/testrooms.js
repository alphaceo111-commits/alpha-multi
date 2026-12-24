// two or more browser pages play each other through a stand-in relay (the real one is not reachable from here)
const fs=require('fs'),{chromium}=require('playwright');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const subs=new Map();
const packet=(head,body)=>{const len=[];let n=body.length;do{let d=n%128;n=n/128|0;if(n)d|=128;len.push(d)}while(n);return Buffer.concat([Buffer.from([head,...len]),body])};
function broker(ws){let left=Buffer.alloc(0);ws.onMessage(m=>{left=Buffer.concat([left,Buffer.from(m)]);for(;;){if(left.length<2)return;let n=0,mul=1,i=1,d;do{if(i>=left.length)return;d=left[i++];n+=(d&127)*mul;mul*=128}while(d&128);if(left.length<i+n)return;const head=left[0],body=left.subarray(i,i+n);left=left.subarray(i+n);
 const t=head>>4;if(t===1)ws.send(Buffer.from([0x20,2,0,0]));else if(t===8){const l=body.readUInt16BE(2),topic=body.subarray(4,4+l).toString();(subs.get(topic)||subs.set(topic,new Set()).get(topic)).add(ws);ws.send(Buffer.from([0x90,3,0,1,0]))}
 else if(t===3){const l=body.readUInt16BE(0),topic=body.subarray(2,2+l).toString();for(const s of subs.get(topic)||[])try{s.send(packet(0x30,Buffer.from(body)))}catch(e){}}else if(t===12)ws.send(Buffer.from([0xd0,0]))}});
 ws.onClose(()=>{for(const s of subs.values())s.delete(ws)})}
let br;const errs=[];
async function phone(name){const ctx=await br.newContext({viewport:{width:393,height:760},hasTouch:true,isMobile:true});await ctx.routeWebSocket(/emqx|hivemq/,broker);const p=await ctx.newPage();p.on('pageerror',e=>{errs.push(name+': '+e.message);console.log('PAGEERR',name,e.message)});
 await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=new URL(r.request().url());let body='{}';if(u.pathname==='/rest/v1/profiles')body=JSON.stringify([{id:name==='Abebe'?'u1':'u2',player_id:name==='Abebe'?'AM7K2Q9':'AM7K2Q8',username:name.toLowerCase(),display_name:name,character:{},xp:0}]);else if(u.pathname==='/rest/v1/player_data')body='[]';else if(u.pathname.startsWith('/rest/v1/rpc/'))body='0';return r.fulfill({status:200,contentType:'application/json',headers:h,body})});await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await p.addInitScript(n=>{const id=n==='Abebe'?'u1':'u2',player_id=n==='Abebe'?'AM7K2Q9':'AM7K2Q8',user={id,player_id,username:n.toLowerCase(),display_name:n,character:{},xp:0};localStorage.setItem('am-name',n);localStorage.setItem('am-session',JSON.stringify({access:'t',refresh:'r',until:Date.now()+3600000,id,email:n.toLowerCase()+'@example.invalid'}));localStorage.setItem('am-account',JSON.stringify(user))},name);await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.amReady===true,{timeout:15000});await p.waitForFunction(()=>!document.querySelector('#gate'),null,{timeout:10000});await p.waitForSelector('nav [data-view="games"]',{state:'visible',timeout:10000});return p}
const open=async(p,game)=>{await p.tap('nav [data-view="games"]');await p.tap(`.list [data-play="${game}"]`);await p.waitForTimeout(2000)};
async function join(h,g,entry){await entry(h);await entry(g);await h.tap('[data-n="via:online"]').catch(()=>{});await h.tap('[data-n="host"]');await h.waitForFunction(()=>/^[A-Z0-9]{6}$/.test(document.querySelector('.net-code')?.textContent||''),null,{timeout:15000});
 const code=await h.textContent('.net-code');await g.tap('[data-n="via:online"]').catch(()=>{});await g.fill('[data-n-in]',code);await g.tap('[data-n="join"]');await h.waitForSelector('[data-n="start"]:not([disabled])',{timeout:15000});await h.screenshot({path:__dirname+'/../test-out/r-lobby.png'});await h.tap('[data-n="start"]')}
const S=(p,f)=>p.evaluate(f);
const wait=(p,f,a)=>p.waitForFunction(f,a,{timeout:90000});
const tests={
 async pool(h,g){await join(h,g,async p=>{await open(p,'pool');await p.tap('[data-p="o:foe:net"]');await p.tap('[data-p="start"]')});
  for(const p of[h,g])await wait(p,()=>document.querySelector('#stage')._pool.screen()==='play'&&document.querySelector('#stage')._pool.phase()==='aim');
  const pull=async p=>{await p.locator('.pl-power').focus();for(let i=0;i<8;i++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')};
  for(const p of[h,g])await S(p,()=>document.querySelector('#stage')._pool.speed(6));
  let turns=[];for(let n=0;n<4;n++){await wait(h,()=>document.querySelector('#stage')._pool.phase()==='aim');await wait(g,()=>document.querySelector('#stage')._pool.phase()==='aim');
   const turn=await S(h,()=>document.querySelector('#stage')._pool.state().turn);turns.push(turn);const shooter=turn===0?h:g,before=await S(h,()=>JSON.stringify(document.querySelector('#stage')._pool.state().shots));await pull(shooter);
   await wait(h,b=>{const x=document.querySelector('#stage')._pool;return JSON.stringify(x.state().shots)!==b&&x.phase()==='aim'},before);await h.waitForTimeout(1200)}
  await g.waitForTimeout(1500);const snap=p=>S(p,()=>{const s=document.querySelector('#stage')._pool.state();return JSON.stringify([s.turn,s.balls.map(b=>[b.in,b.x.toFixed(2),b.z.toFixed(2)])])});
  console.log('pool: shooters',turns.join(''),'tables match',await snap(h)===await snap(g))},
 async ludo(h,g){await join(h,g,async p=>{await open(p,'ludo');await p.tap('[data-l="online"]')});
  for(const p of[h,g])await wait(p,()=>document.querySelector('#stage')._ludo.room());await h.waitForTimeout(1500);
  const key=p=>S(p,()=>{const x=document.querySelector('#stage')._ludo;return JSON.stringify([x.state().turn,x.state().t,x.state().step])});
  for(let n=0;n<40;n++){for(const p of[h,g]){const b=p.locator('button[data-l="roll"]:not([disabled])');if(await b.count()&&await b.isVisible())await b.tap().catch(()=>{});else await S(p,()=>document.querySelector('#stage')._ludo.tapPick&&document.querySelector('#stage')._ludo.tapPick())}await h.waitForTimeout(900)}
  await h.screenshot({path:__dirname+'/../test-out/r-ludo-h.png'});await g.screenshot({path:__dirname+'/../test-out/r-ludo-g.png'});await h.waitForTimeout(3000);console.log('ludo match',await key(h)===await key(g));console.log('ludo host',await key(h));console.log('ludo guest',await key(g))},
 async chess(h,g){await join(h,g,async p=>{await open(p,'chess');await p.tap('[data-c="online"]')});
  for(const p of[h,g])await wait(p,()=>document.querySelector('#stage')._chess.room());await h.waitForTimeout(2500);
  const sq=n=>(8-n[1])*8+n.charCodeAt(0)-97,tapSq=async(p,n)=>{const[x,y]=await S(p,`document.querySelector('#stage')._chess.square(${sq(n)})`);await p.touchscreen.tap(x,y)};
  const move=async(p,from,to)=>{await tapSq(p,from);await p.waitForTimeout(700);await tapSq(p,to);await p.waitForTimeout(3000)};
  await move(h,'e2','e4');await move(g,'e7','e5');await move(h,'g1','f3');
  const a=await S(h,()=>document.querySelector('#stage')._chess.moves().join(' ')),b=await S(g,()=>document.querySelector('#stage')._chess.moves().join(' '));await h.screenshot({path:__dirname+'/../test-out/r-chess-h.png'});await g.screenshot({path:__dirname+'/../test-out/r-chess-g.png'});console.log('chess host:',a,'| guest:',b)},
 async arena(h,g){await join(h,g,async p=>{await open(p,'arena');await p.tap('[data-j="online"]')});
  for(const p of[h,g])await wait(p,()=>document.querySelector('#stage')._ja.world());await h.waitForTimeout(2500);
  const cdp=await g.context().newCDPSession(g),x0=await S(h,()=>document.querySelector('#stage')._ja.world().p[document.querySelector('#stage')._ja.world().p.findIndex(q=>q.seat===1)].x);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:80,y:620}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:140,y:620}]});await h.waitForTimeout(2500);
  const x1=await S(h,()=>document.querySelector('#stage')._ja.world().p[document.querySelector('#stage')._ja.world().p.findIndex(q=>q.seat===1)].x);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await h.waitForTimeout(1500);
  const read=p=>S(p,()=>{const j=document.querySelector('#stage')._ja,w=j.world();return{me:j.me(),time:Math.round(w.time),score:w.score,pos:w.p.map(q=>[Math.round(q.x),Math.round(q.y)])}});
  const a=await read(h),b=await read(g);console.log('arena: guest moved on host',Math.round(x1-x0),'host',JSON.stringify(a),'guest',JSON.stringify(b));await h.screenshot({path:__dirname+'/../test-out/r-arena-h.png'});await g.screenshot({path:__dirname+'/../test-out/r-arena-g.png'})}
};
(async()=>{br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const failures=[];const failures=[];for(const name of process.argv.slice(2).length?process.argv.slice(2):Object.keys(tests)){const h=await phone('Abebe'),g=await phone('Sara');
  try{await tests[name](h,g);await g.context().close();await h.waitForTimeout(11000);await h.screenshot({path:__dirname+`/../test-out/r-${name}-left.png`});console.log(name,'OK')}catch(e){failures.push(name+': '+e.message);console.log(name,'FAIL',e.message.slice(0,500));await h.screenshot({path:__dirname+'/../test-out/r-fail-h.png'});await g.screenshot({path:__dirname+'/../test-out/r-fail-g.png'}).catch(()=>{})}
  await h.context().close();subs.clear()}
 console.log('errors',errs);await br.close();if(failures.length||errs.length){console.error('MULTIPLAYER TEST FAILURES',failures,errs);process.exit(1)}})();

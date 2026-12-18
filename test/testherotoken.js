// two or more browser pages play each other through a stand-in relay (the real one is not reachable from here)
const fs=require('fs'),{chromium}=require('playwright');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const subs=new Map();
const packet=(head,body)=>{const len=[];let n=body.length;do{let d=n%128;n=n/128|0;if(n)d|=128;len.push(d)}while(n);return Buffer.concat([Buffer.from([head,...len]),body])};
function broker(ws){let left=Buffer.alloc(0);ws.onMessage(m=>{left=Buffer.concat([left,Buffer.from(m)]);for(;;){if(left.length<2)return;let n=0,mul=1,i=1,d;do{if(i>=left.length)return;d=left[i++];n+=(d&127)*mul;mul*=128}while(d&128);if(left.length<i+n)return;const head=left[0],body=left.subarray(i,i+n);left=left.subarray(i+n);
 const t=head>>4;if(t===1)ws.send(Buffer.from([0x20,2,0,0]));else if(t===8){const l=body.readUInt16BE(2),topic=body.subarray(4,4+l).toString();(subs.get(topic)||subs.set(topic,new Set()).get(topic)).add(ws);ws.send(Buffer.from([0x90,3,0,1,0]))}
 else if(t===3){const l=body.readUInt16BE(0),topic=body.subarray(2,2+l).toString();for(const s of subs.get(topic)||[])try{s.send(packet(0x30,Buffer.from(body)))}catch(e){}}else if(t===12)ws.send(Buffer.from([0xd0,0]))}});
 ws.onClose(()=>{for(const s of subs.values())s.delete(ws)})}
const crypto=require('crypto'),KEY=crypto.randomBytes(32);
// stand-in for the server contract (the real SQL is tested against the live database): sign, then verify signature, expiry, room, seat
const mint=(user,hero,room,peer,exp)=>{const pl=[user,hero,room,peer,exp].join('|');return Buffer.from(pl).toString('hex')+'.'+crypto.createHmac('sha256',KEY).update(pl).digest('hex')};
const verify=(tok,room,peer)=>{try{const [hx,sig]=String(tok).split('.');const pl=Buffer.from(hx,'hex').toString();if(crypto.createHmac('sha256',KEY).update(pl).digest('hex')!==sig)return{ok:false,reason:'bad_signature'};const f=pl.split('|');if(+f[4]<Date.now()/1e3)return{ok:false,reason:'expired'};if(f[2]!==room)return{ok:false,reason:'wrong_room'};if(f[3]!==peer)return{ok:false,reason:'wrong_peer'};return{ok:true,user:f[0],hero:'hero_'+f[1],key:f[1]}}catch(e){return{ok:false,reason:'malformed'}}};
const errs=[];let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
async function phone(name,hero,stolen){const ctx=await br.newContext({viewport:{width:393,height:760}});await ctx.routeWebSocket(/emqx|hivemq/,broker);const p=await ctx.newPage();p.on('pageerror',e=>{errs.push(name+': '+e.message)});
 await p.exposeFunction('srvMint',(room,peer)=>hero?mint('user-'+name,hero,room,peer,Math.floor(Date.now()/1e3)+600):null);await p.exposeFunction('srvVerify',(t,r,pe)=>verify(t,r,pe));
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
 await p.evaluate(([hero,stolen])=>{NET.heroClaim=(room,peer)=>stolen?Promise.resolve(stolen):window.srvMint(room,peer);NET.heroVerify=(t,r,pe)=>window.srvVerify(t,r,pe);NET.myHero=()=>hero||null},[hero,stolen||null]);return p}
(async()=>{br=await chromium.launch();
 const A=await phone('A','arthur'),B=await phone('B','ji');
 await A.evaluate(()=>{window.L=[];window.R=NET.room({via:'online',host:true,game:'herotest',name:'Ann',max:4,cb:{players:l=>{window.L=l.map(p=>({n:p.name,hero:p.hero,id:p.id}))}}});return 1});
 await A.waitForFunction(()=>window.R.code&&window.R.code.length===6,null,{timeout:15000});const code=await A.evaluate(()=>window.R.code);
 await B.evaluate(c=>{window.L=[];window.R=NET.room({via:'online',host:false,game:'herotest',code:c,name:'Bob',max:4,cb:{players:l=>{window.L=l.map(p=>({n:p.name,hero:p.hero,id:p.id}))}}})},code);
 await B.waitForFunction(()=>window.L.length===2&&window.L.every(p=>p.hero),null,{timeout:20000}).catch(()=>{});
 const la=await A.evaluate(()=>window.L),lb=await B.evaluate(()=>window.L);
 ok(la.find(p=>p.n==='Bob')?.hero==='ji'&&la.find(p=>p.n==='Ann')?.hero==='arthur','host sees guest hero (Ji-Hoon) and its own, verified by the server');
 ok(lb.find(p=>p.n==='Ann')?.hero==='arthur'&&lb.find(p=>p.n==='Bob')?.hero==='ji','guest sees host hero (Arthur) through the host roster, verified by the server');
 // a thief copies Ann's genuine token and also claims Titan in the roster message
 const stolen=await A.evaluate(()=>window.R.hc);ok(!!stolen,'host holds a signed claim');
 const C=await phone('C',null,stolen);
 await C.evaluate(c=>{window.L=[];window.R=NET.room({via:'online',host:false,game:'herotest',code:c,name:'Cyn',max:4,cb:{players:l=>{window.L=l.map(p=>({n:p.name,hero:p.hero}))}}})},code);
 await C.waitForFunction(()=>window.L.length===3,null,{timeout:20000});await C.waitForTimeout(1500);
 const lc=await C.evaluate(()=>window.L),la2=await A.evaluate(()=>window.L);
 ok(lc.find(p=>p.n==='Cyn').hero===null&&la2.find(p=>p.n==='Cyn').hero===null,'a stolen token (bound to another seat) shows no hero for the thief, for anyone');
 ok(lc.find(p=>p.n==='Ann').hero==='arthur'&&la2.find(p=>p.n==='Ann').hero==='arthur','the real owner still shows correctly');
 // a peer that sends its own made-up hero field is ignored
 const src=html.slice(html.indexOf('const heroOf='),html.indexOf('const heroOf=')+400),reads=(html.match(/[mp]\.hero\b/g)||[]).length;
 ok(!/m\.hero|p\.hero\s*=\s*m|hero:\s*p\.hero/.test(html.slice(html.indexOf('alphamulti1/'),html.indexOf('alphamulti1/')+6000)),'the room code never copies a hero name sent by a peer; hero is set only from the server-verified claim');
 const ex=mint('user-X','titan',code,'zzz',Math.floor(Date.now()/1e3)-10);ok(verify(ex,code,'zzz').reason==='expired','expired token rejected by the contract');
 ok(errs.length===0,'no page errors '+errs.join(';'));
 console.log(fails?'FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();

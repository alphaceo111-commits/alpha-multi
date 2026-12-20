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
 await p.route('https://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await ctx.route('https://vosquzjdskvtxhknufqp.supabase.co/**',r=>{const u=r.request().url();const me={id:'u-'+name,player_id:'AM'+name,username:name.toLowerCase(),display_name:name,character:{},xp:0};r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(/profiles/.test(u)?[me]:/rpc/.test(u)?(/unread/.test(u)?{alerts:0,messages:0,requests:0}:[]):/token/.test(u)?{access_token:'a',refresh_token:'r',expires_in:3600,user:{id:me.id,email:'x@y.z'}}:[])})});await p.addInitScript(n=>{localStorage.setItem('am-classic','1');localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u-'+n,email:'x@y.z'}));localStorage.setItem('am-account',JSON.stringify({id:'u-'+n,player_id:'AM'+n,username:n.toLowerCase(),display_name:n,character:{top:3,hair:2,skin:1},xp:0}))},name);await p.addInitScript(n=>localStorage.setItem('am-name',n),name);await p.goto('https://app.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);return p}
const open=async(p,game)=>{await p.tap('nav [data-view="games"]');await p.tap(`.list [data-play="${game}"]`);await p.waitForTimeout(2000)};
(async()=>{br=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const h=await phone('Hosty'),g=await phone('Guesty');const bad=[];const ck=(o,w)=>{console.log((o?'PASS':'FAIL')+' | '+w);if(!o)bad.push(w)};
 for(const p of[h,g]){await p.context().grantPermissions(['microphone'],{origin:'https://app.test'}).catch(()=>{});await open(p,'chess');await p.tap('[data-c="online"]')}
 await h.tap('[data-n="host"]');await h.waitForFunction(()=>/^[A-Z0-9]{6}$/.test(document.querySelector('.net-code')?.textContent||''),null,{timeout:15000});
 const code=await h.textContent('.net-code');await g.fill('[data-n-in]',code);await g.tap('[data-n="join"]');await h.waitForSelector('[data-n="start"]:not([disabled])',{timeout:15000});
 ck(await h.evaluate(()=>!document.getElementById('comm')),'no chat overlay in the waiting room');
 await h.tap('[data-n="start"]');for(const p of[h,g])await p.waitForSelector('#comm',{timeout:15000});ck(true,'chat and voice buttons appear once the match starts, on both phones');
 // text during play
 await g.tap('#comm [data-c="chat"]');await g.fill('#comm input','gl hf');await g.tap('#comm [data-c="send"]');
 await h.waitForFunction(()=>document.querySelector('#comm')?.textContent.includes('gl hf')||document.querySelector('#comm .comm-b i'),null,{timeout:8000});ck(true,'host is told about the guest message during play');
 await h.tap('#comm [data-c="chat"]');await h.waitForFunction(()=>document.querySelector('#comm .comm-panel')?.textContent.includes('gl hf'),null,{timeout:5000});ck(true,'host reads it in the chat panel');
 await h.tap('#comm [data-c="q"]');await g.waitForFunction(()=>document.querySelector('#comm')?.textContent.includes('Good luck')||document.querySelector('#comm .comm-b i'),null,{timeout:8000});ck(true,'quick chat reaches the guest');
 for(const p of[h,g])await p.tap('#comm [data-c="close"]').catch(()=>{});
 // voice
 for(const p of[h,g])await p.dispatchEvent('#comm [data-c="mic"]','pointerdown');
 await h.waitForFunction(()=>COMM.joined,null,{timeout:8000});await g.waitForFunction(()=>COMM.joined,null,{timeout:8000});ck(true,'both phones joined voice (microphone granted)');
 const link=p=>p.evaluate(()=>Object.values(COMM.peers).map(x=>x.pc.connectionState+'/'+x.pc.iceConnectionState).join(','));
 let st='';for(let i=0;i<30;i++){await h.waitForTimeout(500);st=await link(h);if(/connected/.test(st)&&await link(g).then(s=>/connected/.test(s)))break}
 ck(/connected/.test(st),'voice link connected between the two phones: '+st+' / '+await link(g));
 await h.dispatchEvent('#comm [data-c="mic"]','pointerdown');await g.waitForFunction(()=>COMM.talking.size===1,null,{timeout:6000});ck(true,'guest sees that the host is talking');
 await g.waitForTimeout(2500);
 const rx=await g.evaluate(async()=>{let n=0;for(const x of Object.values(COMM.peers)){const s=await x.pc.getStats();s.forEach(r=>{if(r.type==='inbound-rtp'&&r.kind==='audio')n+=r.bytesReceived||0})}return n});ck(rx>2000,'audio bytes arrive on the guest ('+rx+')');
 await h.dispatchEvent('#comm [data-c="mic"]','pointerup');await g.waitForFunction(()=>COMM.talking.size===0,null,{timeout:6000});ck(true,'talking stops when the button is released');
 await g.screenshot({path:__dirname+'/../test-out/voice-guest.png'});
 console.log(bad.length?'FAILED':'ALL PASSED',errs.slice(0,3));await br.close();process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});

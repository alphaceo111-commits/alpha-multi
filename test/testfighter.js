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
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await ctx.route('https://vosquzjdskvtxhknufqp.supabase.co/**',r=>{const u=r.request().url();const me={id:'u-'+name,player_id:'AM'+name,username:name.toLowerCase(),display_name:name,character:{},xp:0};r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(/profiles/.test(u)?[me]:/rpc/.test(u)?(/unread/.test(u)?{alerts:0,messages:0,requests:0}:[]):/token/.test(u)?{access_token:'a',refresh_token:'r',expires_in:3600,user:{id:me.id,email:'x@y.z'}}:[])})});await p.addInitScript(n=>{localStorage.setItem('am-session',JSON.stringify({access:'a',refresh:'r',until:Date.now()+36e5,id:'u-'+n,email:'x@y.z'}));localStorage.setItem('am-account',JSON.stringify({id:'u-'+n,player_id:'AM'+n,username:n.toLowerCase(),display_name:n,character:{top:3,hair:2,skin:1},xp:0}))},name);await p.addInitScript(n=>localStorage.setItem('am-name',n),name);await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);return p}
const open=async(p,game)=>{await p.tap('nav [data-view="games"]');await p.tap(`.list [data-play="${game}"]`);await p.waitForTimeout(2000)};
(async()=>{br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const h=await phone('Hosty');await open(h,'arena');await h.waitForTimeout(1500);
 const look=await h.evaluate(()=>JSON.stringify(amFighterLook({top:3,topc:1,legsc:3,skin:4,hair:2,hairc:6})));console.log(look);
 const synced=await h.evaluate(()=>typeof amFighterLook==='function');console.log('mapping present',synced);
 await h.screenshot({path:__dirname+'/../test-out/r-arena.png'});console.log(errs.slice(0,3));await br.close()})();

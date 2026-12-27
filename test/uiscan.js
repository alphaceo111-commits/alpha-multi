const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const res=[];
for(const vp of [{width:915,height:412},{width:640,height:360},{width:1280,height:800}]){
const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const p=await ctx.newPage();
await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=r.request().url();r.fulfill({status:200,contentType:'application/json',headers:h,body:u.includes('leaderboard')?'{"rows":[]}':/rpc\/(list|get_events|events)/.test(u)?'[]':'{}'})});
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\.|github\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify({id:'u1',username:'me',display_name:'Zelalem',character:{}}))});
await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:60000});await p.waitForTimeout(1200);
for(const v of ['home','games','profile','friends','party']){await p.evaluate(v=>{view=v;render()},v);await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const W=innerWidth,H=innerHeight;const small=[],clip=[],txt=[];document.querySelectorAll('button,a,[role=button],[data-view],[data-play],input,select').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;if(r.width<36||r.height<36)small.push((e.getAttribute('aria-label')||e.innerText||e.id||e.className).toString().trim().slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height));if(r.right>W+1||r.left<-1||r.bottom>H+400)clip.push((e.innerText||e.id).toString().slice(0,20))});
  document.querySelectorAll('*').forEach(e=>{if(e.children.length)return;const r=e.getBoundingClientRect();if(!r.width||!e.textContent.trim())return;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible'&&getComputedStyle(e).textOverflow!=='ellipsis')txt.push(e.textContent.trim().slice(0,24))});
  return{small:small.slice(0,12),nSmall:small.length,clip:clip.slice(0,6),hscroll:document.documentElement.scrollWidth>W+1,textClip:txt.slice(0,5)}});
 res.push(vp.width+'x'+vp.height+' '+v+' '+JSON.stringify(r))}
await ctx.close()}
console.log(res.join('\n'));await b.close()})();

const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const br=await chromium.launch(),errs=[];const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const ctx=await br.newContext({viewport:{width:393,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
await p.tap('nav [data-view="games"]');await p.tap('.list [data-play="arena"]');await p.waitForTimeout(1000);await p.screenshot({path:__dirname+'/../test-out/d-lobby.png'});await p.tap('[data-j="duo"]');await p.waitForTimeout(1500);
const pos=()=>p.evaluate(()=>{const w=document.querySelector('#stage')._ja.world();return[w.p[0].x,w.p[1].x,w.p[0].bot||false,w.p[1].bot||false]});
const cdp=await ctx.newCDPSession(p),t=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});const a=await pos();
// both thumbs at once: bottom player pushes right; top player pushes towards their own right (screen left)
await t('touchStart',[{x:60,y:720,id:1}]);await t('touchStart',[{x:60,y:720,id:1},{x:333,y:80,id:2}]);await t('touchMove',[{x:110,y:720,id:1},{x:283,y:80,id:2}]);await p.waitForTimeout(1200);await p.screenshot({path:__dirname+'/../test-out/d-play.png'});const b=await pos();await t('touchEnd',[]);
console.log('player1 dx',Math.round(b[0]-a[0]),'player2 dx',Math.round(b[1]-a[1]),'bots',b.slice(2));
await p.tap('[data-j="pause"]');await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/../test-out/d-pause.png'});console.log('errors',errs);await br.close()})();

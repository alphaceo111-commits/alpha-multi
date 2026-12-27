const {chromium}=require('playwright');const fs=require('fs');fs.mkdirSync(__dirname+'/../test-out/lobby-previews',{recursive:true});
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
let fails=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fails++};
for(const [name,vp] of [['portrait',{width:390,height:800}],['landscape',{width:800,height:390}]]){
 const ctx=await b.newContext({viewport:vp,isMobile:true,hasTouch:true});const p=await ctx.newPage();
 p.on('pageerror',e=>{console.log('ERR',e.stack||e.message);fails++});p.on('console',m=>{if(m.type()==='error')console.log('BROWSER ERROR',m.text())});
 const me={id:'u1',player_id:'AM7K2Q9',username:'me',display_name:'Zelalem',country_code:'ET',character:{},xp:250};
 await p.route(/supabase\.co/,r=>{const u=r.request().url();const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
  const j=o=>r.fulfill({status:200,contentType:'application/json',headers:h,body:JSON.stringify(o)});
  if(u.includes('my_wallet'))return j({balance:4321,earned:0,purchased:0});if(u.includes('vip_status'))return j({active:false});if(u.includes('daily_status'))return j({can_claim:false});if(u.includes('unread')||u.includes('counts'))return j({alerts:2,messages:5,requests:1});return j({})});
 await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\./,r=>r.abort());
 await p.addInitScript(me=>{localStorage.setItem('am-session',JSON.stringify({access:'t',refresh:'r',until:Date.now()+3600000,id:'u1',email:'me@example.invalid'}));localStorage.setItem('am-account',JSON.stringify(me));localStorage.setItem('am-xp','250')},me);
 await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});
 await p.waitForSelector('.lobby',{timeout:30000});await p.waitForFunction(()=>window.amReady===true,null,{timeout:20000});
 await p.waitForSelector('#splash',{state:'detached',timeout:5000}).catch(()=>{});await p.waitForTimeout(500);
 const lobby=await p.evaluate(()=>({visible:getComputedStyle(document.querySelector('.lobby')).display!=='none',stage:!!document.querySelector('#lobby-stage'),cityOn:!!(window.AMCITY&&AMCITY.on),profile:document.querySelector('.lobby-profile')?.innerText,play:!!document.querySelector('.lobby-play-button')}));
 console.log(name,'lobby',JSON.stringify(lobby));
 const stage=await p.evaluate(()=>{const box=new THREE.Box3().setFromObject(amLobbyStage.figure),size=box.getSize(new THREE.Vector3());let meshes=0,visibleMeshes=0;amLobbyStage.figure.traverse(o=>{if(o.isMesh){meshes++;if(o.visible&&o.material&&(!Array.isArray(o.material)||o.material.some(m=>m.visible!==false&&m.opacity>0)))visibleMeshes++}});return {figureVisible:amLobbyStage.figure.visible,visibleMeshes,display:getComputedStyle(document.querySelector('#lobby-stage')).display,width:document.querySelector('#lobby-stage').width,height:document.querySelector('#lobby-stage').height,figure:amLobbyStage?.figure?.children.length||0,meshes,size:[size.x,size.y,size.z],calls:amLobbyStage?.renderer?.info?.render?.calls||0,bike:!!amLobbyStage?.bike}});console.log(name,'3D stage',JSON.stringify(stage));ok(stage.display!=='none'&&stage.width>0&&stage.height>0&&stage.figure>0&&stage.bike,name+': 3D character and vehicle are mounted');
 ok(lobby.visible&&lobby.stage&&!lobby.cityOn,name+': character-first lobby is the landing page');
 ok(lobby.play,name+': Play button is present');
 const hud=await p.evaluate(()=>({mapRight:!!document.querySelector('.lobby-utils .lobby-mapbtn'),flag:document.querySelector('.lobby-profile')?.innerText.includes('🇪🇹'),vip:document.querySelector('.lobby-vip')?.innerText,live:document.querySelector('.lobby-promo')?.innerText,drag:getComputedStyle(document.querySelector('#lobby-stage')).touchAction}));
 ok(hud.mapRight,name+': circular map is in the top-right shortcut group');ok(hud.flag,name+': country flag is shown from the profile');ok(/GET VIP/.test(hud.vip||''),name+': inactive VIP status is not misrepresented');ok(/NO LIVE EVENT/.test(hud.live||''),name+': no fabricated tournament is shown when there is no event');ok(hud.drag==='none',name+': character stage supports touch drag inspection');
 await p.screenshot({path:__dirname+`/../test-out/lobby-previews/lobby-${name}.png`});
 await p.locator('.lobby-select-character').click();await p.locator('#lobby-editbar [data-lobby="character"]').click();await p.waitForSelector('#editor canvas',{timeout:7000});ok(await p.locator('#editor [data-a="done"]').count()===1&&await p.locator('#editor .sw').count()>=8,name+': Edit Character opens the Blaze editor');await p.locator('#editor [data-a="done"]').click();await p.waitForSelector('#editor',{state:'detached',timeout:7000});
 await p.locator('[data-lobby="settings"]').click();await p.waitForSelector('#lobby-settings [data-lobby="signout"]',{timeout:5000});ok(await p.locator('#lobby-settings [data-ntfgo="list"]').count()>0,name+': Settings opens real notification controls');await p.locator('#lobby-settings [data-lobby="settings-close"]').click();
 await p.locator('.lobby-select-vehicle').click();await p.locator('#lobby-editbar [data-lobby="vehicle"]').click();await p.waitForSelector('#lobby-vehicle-modal:not([hidden])',{timeout:5000});await p.locator('[data-lobby-paint="purple"]').click();const paint=await p.evaluate(()=>({saved:amGet('am-vehicle-paint'),swatch:document.querySelector('[data-lobby-paint="purple"]').classList.contains('selected'),materials:(()=>{const a=[];amLobbyStage.bike.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(m&&['or','red','yel','blu'].includes(m.name))a.push(m.color.getHexString())});return a})()}));ok(paint.saved==='purple'&&paint.swatch&&paint.materials.includes('884cff'),name+': Edit Vehicle changes the 3D bike paint and saves the choice',JSON.stringify(paint));await p.locator('#lobby-vehicle-modal .lobby-modal-action').click();
 
 await p.locator('.lobby-play-button').click();
 await p.waitForFunction(()=>AMCITY&&AMCITY.on&&AMCITY.mode()==='intro',null,{timeout:20000});await p.evaluate(()=>document.querySelector('#ct-skip')?.click());await p.waitForFunction(()=>AMCITY.mode()==='play',null,{timeout:5000}).catch(()=>{});
 const info=await p.evaluate(()=>({on:AMCITY.on,mode:AMCITY.mode(),nm:document.querySelector('#ct-nm')?.textContent,lv:document.querySelector('#ct-lv')?.textContent,logo:!!document.querySelector('#city .ctlogo img'),nav:getComputedStyle(document.getElementById('nav')).display,back:document.querySelector('#citybk')?.textContent}));
 console.log(name,'city',JSON.stringify(info));
 ok(info.on&&info.mode==='play',name+': Map opens the 3D city');
 ok(info.nm==='Zelalem','real player name');ok(/Lv\. 3/.test(info.lv||''),'level shown from real XP');ok(info.logo,'Alpha Multi city logo present');ok(info.back==='◀ Lobby','city has a Lobby return button');
 await p.screenshot({path:__dirname+`/../test-out/lobby-previews/city-${name}.png`});
 if(name==='portrait'){
  await p.waitForTimeout(500);
  await p.evaluate(()=>AMCITY.go('chess'));await p.waitForTimeout(1500);
  ok(!(await p.evaluate(()=>AMCITY.on)),'opening Chess hides the city');
  ok(await p.evaluate(()=>view==='ext'||view==='play'),'real Chess screen opened');
  await p.screenshot({path:__dirname+'/../test-out/lobby-previews/lobby-chess.png'});
  await p.evaluate(()=>{view='home';render()});await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!!document.querySelector('.lobby')&&!AMCITY.on),'returning from Chess restores the character lobby');
  await p.locator('[data-lobby="map"]').first().click();await p.waitForTimeout(700);
  ok(await p.evaluate(()=>AMCITY.on),'Map can be reopened after returning from a game');
  await p.locator('#citybk').click();await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!!document.querySelector('.lobby')&&!AMCITY.on),'Lobby return button closes the city');
  const all=await p.evaluate(()=>{const ks=['chess','checkers','mancala','dominoes','ludo','ttt','c4','pool','penalty','mafia','spy','word','arena','reaction','memory'];return ks.filter(k=>!INFO[k])});
  ok(all.length===0,'all 15 games remain registered after the lobby change');
 }
 await ctx.close()}
console.log(fails?'FAILED '+fails:'ALL PASSED');await b.close();process.exit(fails?1:0)})();

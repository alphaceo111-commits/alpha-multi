// Alpha City: the 3D main menu. Scene by the owner (assets/city/alpha-multi-city.html), wired to real data and real games.
const AMCITY=(()=>{
const CI={
chat:'<svg viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#fff"/><circle cx="8" cy="10.5" r="1.4" fill="#2f6bff"/><circle cx="12" cy="10.5" r="1.4" fill="#2f6bff"/><circle cx="16" cy="10.5" r="1.4" fill="#2f6bff"/></svg>',
bell:'<svg viewBox="0 0 24 24"><path d="M12 2.5a6 6 0 0 0-6 6v4.2L4 16.5v1.3h16v-1.3l-2-3.8V8.5a6 6 0 0 0-6-6z" fill="#fff"/><path d="M9.5 19.5a2.6 2.6 0 0 0 5 0z" fill="#fff"/></svg>',
coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff6c8" stroke="#b86e00" stroke-width="2"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="#e59a12" stroke-width="2"/><path d="M12 8v8M9.6 10.2h3.6a1.6 1.6 0 0 1 0 3.2H9.6" stroke="#b86e00" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
gear:'<svg viewBox="0 0 24 24"><path d="M10.2 2.5h3.6l.6 2.6 1.9.8 2.3-1.4 2.5 2.5-1.4 2.3.8 1.9 2.6.6v3.6l-2.6.6-.8 1.9 1.4 2.3-2.5 2.5-2.3-1.4-1.9.8-.6 2.6h-3.6l-.6-2.6-1.9-.8-2.3 1.4-2.5-2.5 1.4-2.3-.8-1.9-2.6-.6v-3.6l2.6-.6.8-1.9-1.4-2.3 2.5-2.5 2.3 1.4 1.9-.8z" fill="#fff"/><circle cx="12" cy="12" r="3.4" fill="#5b6a99"/></svg>',
trophy:'<svg viewBox="0 0 24 24"><path d="M7 3h10v6a5 5 0 0 1-10 0z" fill="#fff"/><path d="M7 5H3.5c0 3 1.4 4.6 3.7 5M17 5h3.5c0 3-1.4 4.6-3.7 5" stroke="#fff" stroke-width="1.8" fill="none"/><rect x="10.6" y="13.5" width="2.8" height="4" fill="#fff"/><rect x="7.5" y="17.5" width="9" height="3" rx="1" fill="#fff"/></svg>',
target:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#fff"/><circle cx="12" cy="12" r="6.2" fill="#2fbf6a"/><circle cx="12" cy="12" r="3.4" fill="#fff"/><circle cx="12" cy="12" r="1.4" fill="#d83a3a"/></svg>',
bars:'<svg viewBox="0 0 24 24"><rect x="3" y="12" width="5" height="9" rx="1.2" fill="#fff"/><rect x="9.5" y="4" width="5" height="17" rx="1.2" fill="#fff"/><rect x="16" y="9" width="5" height="12" rx="1.2" fill="#fff"/></svg>',
up:'<svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v8h-6v-8H4z" fill="#fff"/></svg>'};
const CSS=`#city{--bg:#0e0826;--pnl:rgba(18,12,48,.78);--cy:#3aa8ff;--mg:#b04dff;--gd:#ffc933;--tx:#f3f0ff;color-scheme:dark}
#city,#city *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none;touch-action:none}
#city canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#city .ov{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .8s}
#city #ct-splash{background:radial-gradient(circle at 50% 45%,#2a1065,#0e0826 70%);z-index:30}
#city .logo{font-family:Orbitron,sans-serif;font-weight:900;font-size:clamp(34px,9vw,76px);letter-spacing:.12em;display:flex;gap:.04em}
#city .logo span{opacity:0;transform:translateY(24px) scale(.6);animation:ctli .6s forwards;background:linear-gradient(var(--cy),var(--mg));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(58,168,255,.6))}
@keyframes ctli{to{opacity:1;transform:none}}
#city .sub{margin-top:10px;letter-spacing:.5em;font-size:14px;opacity:0;animation:ctli .8s 1.3s forwards;color:#b9a8ff}
#city #ct-load{background:linear-gradient(160deg,#160a3d,#0e0826 60%,#2a0a3a);z-index:20;opacity:0;pointer-events:none}
#city #ct-load.on{opacity:1;pointer-events:auto}
#city .lb{width:min(60vw,480px);height:12px;border-radius:8px;background:#ffffff18;overflow:hidden;border:1px solid #ffffff30;margin-top:18px}
#city #ct-bar{height:100%;width:0;background:linear-gradient(90deg,var(--cy),var(--mg));transition:width .25s}
#city #ct-tip{margin-top:10px;font-size:15px;color:#b9a8ff}
#city .big{font-family:Orbitron,sans-serif;font-weight:800;font-size:clamp(22px,5vw,38px);letter-spacing:.1em}
#city #ct-hud{position:fixed;inset:0;z-index:10;pointer-events:none;opacity:0;transition:opacity 1s;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
#city #ct-hud.on{opacity:1}
#city #ct-hud>*{pointer-events:auto;position:absolute}
#city .pnl{background:linear-gradient(var(--pnl),rgba(8,5,28,.82));border:1.5px solid rgba(58,168,255,.5);border-radius:14px;backdrop-filter:blur(6px);box-shadow:0 0 14px rgba(58,168,255,.18)}
#city #ct-prof{top:10px;left:12px;display:flex;gap:9px;align-items:center;padding:6px 14px 6px 6px;min-width:190px}
#city .av{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ff8a00,#ff2d55);display:grid;place-items:center;font-family:Orbitron;font-size:15px;border:2px solid var(--gd)}
#city .nm{font-size:17px;line-height:1}
#city .lv{font-size:12px;color:var(--gd)}
#city .xp{width:120px;height:7px;background:#ffffff1f;border-radius:5px;margin-top:4px;overflow:hidden}
#city .xp i{display:block;height:100%;width:64%;background:linear-gradient(90deg,var(--gd),#ff8a00)}
#city #ct-top{top:10px;right:12px;display:flex;gap:7px;align-items:center}
#city .ib{width:42px;height:42px;display:grid;place-items:center;font-size:19px;position:relative;padding:0;color:inherit;font:inherit;font-size:19px}
#city .ib b{position:absolute;top:-4px;right:-4px;background:var(--mg);border-radius:9px;font-size:11px;padding:0 5px}
#city .coin{padding:0 12px;height:42px;display:flex;align-items:center;gap:6px;font-size:17px;color:var(--gd)}
#city #ct-side{left:12px;top:88px;display:flex;flex-direction:column;gap:7px}
#city .sb{width:60px;height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;gap:1px;color:inherit;padding:0;font-family:inherit;font-weight:700}
#city .sb span{font-size:20px}
#city #ct-near{top:12px;left:50%;transform:translateX(-50%);padding:6px 20px;font-family:Orbitron;font-size:14px;display:none;border-color:var(--gd);pointer-events:none}
#city #ct-toast{top:64px;left:50%;transform:translateX(-50%);padding:8px 18px;display:none;pointer-events:none;font-size:15px;text-align:center}
#city #ct-map{top:62px;right:12px;width:104px;height:104px;border-radius:50%;opacity:0;transition:opacity .6s;position:absolute;pointer-events:none}
#city #ct-joy{left:26px;bottom:22px;width:150px;height:150px;border-radius:50%;background:radial-gradient(#ffffff0d,#ffffff04);border:2px solid #ffffff40}
#city #ct-knob{position:absolute;left:50px;top:50px;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7ff4ff,#0090b0);border:2px solid #fff8;box-shadow:0 0 14px var(--cy)}
#city .gb{border-radius:50%;border:3px solid #ffffffaa;color:#fff;font-family:Orbitron;font-weight:800;display:grid;place-items:center;cursor:pointer}
#city #ct-act{right:34px;bottom:30px;width:92px;height:92px;font-size:14px;background:radial-gradient(circle at 35% 30%,#6c5a9e,#2a1f55);opacity:.85}
#city #ct-act.hot{background:radial-gradient(circle at 35% 30%,#ffe27a,#ff8a00);color:#2a1100;opacity:1;animation:ctpl 1s infinite;border-color:#fff}
@keyframes ctpl{50%{box-shadow:0 0 0 12px #ffc93333,0 0 24px #ffc933}}
#city #ct-jump{right:140px;bottom:22px;width:62px;height:62px;font-size:11px;background:radial-gradient(circle at 35% 30%,#3de0ff,#0a5a8a)}
#city #ct-skip{right:14px;bottom:14px;padding:8px 16px;font-family:inherit;color:#fff;font-size:15px;display:none}
#city #ct-fade{background:#05020f;z-index:40;opacity:0;pointer-events:none;transition:opacity .5s}
#city #ct-int{background:radial-gradient(circle at 50% 30%,#2a1065,#0a0620);z-index:35;opacity:0;pointer-events:none;gap:14px;text-align:center;padding:20px}
#city #ct-int.on{opacity:1;pointer-events:auto}
#city .row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
#city .btn{padding:12px 20px;font-size:17px;font-family:inherit;color:#fff;cursor:pointer;border-radius:12px}
#city .btn.p{background:linear-gradient(var(--cy),#0090b0);border-color:#fff;color:#00222b}

@keyframes ctrh{0%,85%{opacity:1}100%{opacity:0;visibility:hidden}}
#city #ct-stage{position:fixed;inset:0;overflow:hidden}

#city.sm #ct-side{top:78px}
#city.sm .sb{height:46px}
#city.sm #ct-joy{width:130px;height:130px;bottom:14px}
#city.sm #ct-knob{left:40px;top:40px}
#city{position:fixed;inset:0;z-index:40;background:#0e0826;display:none;overscroll-behavior:contain}
#city.on{display:block}
#city #ct-stage{position:absolute;inset:0;overflow:hidden}
#city .ctlogo{width:min(52vw,360px);margin-bottom:10px}
#city .ctlogo img{width:100%;height:auto;display:block;border-radius:16px;box-shadow:0 0 36px #3aa8ff55}
#city #ct-bfr,#city #ct-bms,#city #ct-bnt,#city #ct-bst,#city #ct-coin,#city .sb{color:var(--tx);font:inherit}
#city .av{background-size:cover;background-position:center}
#city #ct-hud.on,#city .ov.on,#city.on{background-color:transparent;color:inherit;border:0;box-shadow:none}
#city.on{background-color:#0e0826}
#city .sb{font-size:10px;letter-spacing:0;overflow:hidden;white-space:nowrap}
#city #ct-hud>#ct-map{inset:62px 12px auto auto;margin:0}

/* game-style buttons: chunky, bevelled, colour-coded, with a hard ledge underneath */
#city .gbtn{--t:#8fd0ff;--m:#3d86ff;--b:#2a4fd6;--d:#14246b;position:relative;border:2px solid #0a1030;border-radius:15px;padding:0;color:#fff;font:700 13px/1 var(--display,'Chakra Petch',system-ui);letter-spacing:.03em;text-shadow:0 2px 0 #0007;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;
 background:linear-gradient(180deg,var(--t) 0,var(--m) 46%,var(--b) 100%);box-shadow:inset 0 2px 0 #ffffffa8,inset 0 -3px 0 #00000033,0 4px 0 var(--d),0 7px 10px #0009;transition:transform .08s,box-shadow .08s,filter .15s}
#city .gbtn:active{transform:translateY(3px);box-shadow:inset 0 2px 0 #ffffff80,inset 0 -2px 0 #00000033,0 1px 0 var(--d),0 2px 4px #0009}
#city .gbtn svg{width:24px;height:24px;filter:drop-shadow(0 2px 0 #0006);flex:none}
#city .gbtn.blue{--t:#8fd0ff;--m:#3d86ff;--b:#2a4fd6;--d:#14246b}
#city .gbtn.gold{--t:#fff0a0;--m:#ffc02e;--b:#ee8a0c;--d:#7a3f00;color:#3a1c00;text-shadow:0 1px 0 #fff8}
#city .gbtn.orange{--t:#ffd0a0;--m:#ff8a3d;--b:#e5521a;--d:#7a240a}
#city .gbtn.violet{--t:#dcb0ff;--m:#9a5cff;--b:#6a2fd6;--d:#321070}
#city .gbtn.green{--t:#b4ffc8;--m:#34d27a;--b:#16a058;--d:#0a5a30}
#city .gbtn.silver{--t:#f6f9ff;--m:#b4c2e6;--b:#7b8bb8;--d:#323f66;color:#10183a;text-shadow:0 1px 0 #fff8}
#city .gbtn.sq{width:44px;height:44px}
#city .gbtn.pill{height:44px;padding:0 16px 0 10px;font-size:17px;min-width:96px}
#city .gbtn.side{width:62px;height:50px;flex-direction:column;gap:2px;font-size:10.5px;padding-top:2px}
#city .gbtn.side i,#city .gbtn.round i{font-style:normal}
#city .gbtn.round{border-radius:50%;flex-direction:column;gap:0}
#city #ct-act.gbtn,#city #ct-jump.gbtn{background:linear-gradient(180deg,var(--t) 0,var(--m) 46%,var(--b) 100%);border:2px solid #0a1030}
#city #ct-act.gbtn:not(.hot){filter:saturate(.75) brightness(.92)}
#city #ct-jump.gbtn{width:62px;height:62px;font-size:11px}#city #ct-jump svg{width:22px;height:22px}
#city #ct-act.gbtn{width:92px;height:92px;font-size:16px}#city #ct-act.gbtn.hot{filter:brightness(1.12) saturate(1.2);animation:ctpulse 1s ease-in-out infinite}
@keyframes ctpulse{50%{transform:scale(1.07)}}
#city .gbtn b{position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;border-radius:10px;background:#ff3b4e;border:2px solid #fff;color:#fff;font:800 11px/16px var(--display,system-ui);text-align:center;padding:0 4px;box-shadow:0 2px 0 #7a0a18;text-shadow:none}
#city .btn.pnl{background:linear-gradient(180deg,#8fd0ff,#3d86ff 46%,#2a4fd6);border:2px solid #0a1030;color:#fff;text-shadow:0 2px 0 #0007;font-weight:700;border-radius:15px;box-shadow:inset 0 2px 0 #ffffffa8,0 4px 0 #14246b,0 7px 10px #0009}
#city .btn.pnl.p{background:linear-gradient(180deg,#fff0a0,#ffc02e 46%,#ee8a0c);color:#3a1c00;text-shadow:0 1px 0 #fff8;box-shadow:inset 0 2px 0 #fffc,0 4px 0 #7a3f00,0 7px 10px #0009}
#city .btn.pnl:active{transform:translateY(3px)}
#city #ct-prof{border-radius:16px}
#city #ct-near{font-family:inherit;font-weight:700;letter-spacing:.03em}
#city .gb{box-shadow:none}
#city .btn.p{background:linear-gradient(180deg,#d8e4ff,#6cc4ff 25%,#4d7dff 62%,#8a4dff);color:#050a24;border:0;text-shadow:0 1px 0 #ffffff66}
#nav,body.incity #coinpill{display:none!important}
#citybk{position:fixed;z-index:60;left:max(10px,env(safe-area-inset-left,0px));top:max(8px,env(safe-area-inset-top,0px));padding:8px 16px}
`;
let root=null,api=null,started=false,failed=false;
function cityName(){return(amUser&&amUser.display_name)||playerName||'Player'}
  const $=id=>root.querySelector("#ct-"+id),wait=ms=>new Promise(r=>setTimeout(r,ms||30));
  const setP=(p,t)=>{$("bar").style.width=p+"%";$("pct").textContent=Math.round(p)+"%";if(t)$("tip").textContent=t};
  let ride=null,bikeG=null,BIKE=null,scene,cam,ren,pl,sun,legs=[],arms=[],cars=[],doors=[],cols=[],mode="load",introT=0,wp=0,face=Math.PI,camYaw=Math.PI,camPitch=.5,phase=0,vy=0,near=null,jx=0,jy=0,ready=false;
  const keys={},P=[[25,90],[25,25],[10,8]],V=THREE.Vector3,ADS=[['ALPHA COINS','#ffc933'],['TOURNAMENT NIGHT','#ff2d9a'],['JACKPOT LIVE','#ff8a00'],['PLAY WITH FRIENDS','#00e5ff']],bea=[],GG=new THREE.CircleGeometry(6,16),GM=new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending});
  const M=(c,e,ei)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,emissiveIntensity:ei==null?1:ei,roughness:.75});
  function box(w,h,d,mat,x,y,z,par){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;(par||scene).add(m);return m}
  function cyl(r,h,mat,x,y,z,par,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||14),mat);m.position.set(x,y+h/2,z);m.castShadow=true;(par||scene).add(m);return m}
  function sign(text,color,sx,sy){const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.font="900 50px Orbitron,sans-serif";g.textAlign="center";g.textBaseline="middle";g.shadowColor=color;g.shadowBlur=20;g.fillStyle="#fff";g.fillText(text,256,48);g.fillText(text,256,48);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));s.scale.set(sx||24,sy||4.5,1);return s}
  function wmat(lit,h){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.fillStyle="#0f1230";g.fillRect(0,0,64,64);for(let y=4;y<64;y+=16)for(let x=4;x<64;x+=16){g.fillStyle=Math.random()<.65?lit:"#1b2045";g.fillRect(x,y,8,10)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,Math.max(1,h/8));return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.9,roughness:.8})}
  const B=[
  {n:"CHESS CLUB",c:"#00e5ff",p:[-1,-1],k:"chess",d:"Tables, rooms and friendly matches."},
  {n:"LUDO CENTER",c:"#ffd400",p:[0,-1],k:"ludo",d:"Colorful boards and multiplayer rooms."},
  {n:"POOL HALL",c:"#2cff8a",p:[1,-1],k:"pool",d:"Billiards tables and matchmaking."},
  {n:"MAFIA MANSION",c:"#ff2d55",p:[-1,0],k:"mafia",d:"Join a Mafia session."},
  {n:"JACKPOT ARENA",c:"#ff8a00",p:[1,0],k:"arena",d:"Fight in front of the crowd."},
  {n:"SOCIAL CLUB",c:"#c06bff",p:[-1,1],k:"social",d:"Meet friends, chat and hang out."},
  {n:"ALPHA MALL",c:"#4da3ff",p:[0,1],k:"mall",d:"Characters, clothing and marketplace."},
  {n:"EVENT CENTER",c:"#ff4fd8",p:[1,1],k:"event",d:"Tournaments and sponsored events."}];
  function mkBuilding(b){const g=new THREE.Group(),col=new THREE.Color(b.c),h={chess:18,ludo:12,pool:12,mafia:16,arena:14,social:14,mall:14,event:12}[b.k];
   const ac=M(col,col,.9);box(24,h,24,wmat(b.c,h),0,0,0,g);box(25,.8,25,M(0x1a1740),0,h,0,g);box(25,.5,25,ac,0,h+.8,0,g);
   const ed=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(24.3,h,24.3)),new THREE.LineBasicMaterial({color:col}));ed.position.y=h/2;g.add(ed);
   box(11,.6,5,ac,0,7.4,14,g);const gl=new THREE.Mesh(new THREE.CircleGeometry(8,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.set(0,.15,17);g.add(gl);
   box(6,7,.6,M(col,col,1.4),0,0,12.1,g);
   const k=b.k;
   if(k==="chess"){const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d");for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?"#fff":"#111";x.fillRect(i*32,j*32,32,32)}const m=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,h-4,12.2);g.add(m);[-11,11].forEach(sx=>{cyl(2.6,h+8,M(0xe9f9ff),sx,0,10,g);box(5.6,1.6,5.6,ac,sx,h+8,10,g)})}
   if(k==="ludo"){["#ff3b3b","#2cff8a","#ffd400","#3d8bff"].forEach((cc,i)=>box(6,6,6,M(cc,cc,.5),(i%2?4:-4)*1.6,h+1.3,(i<2?-1:1)*4,g))}
   if(k==="pool"){const d=new THREE.Mesh(new THREE.SphereGeometry(12,18,8,0,6.283,0,1.571),M(0x0f8f4a,0x0a6a30,.6));d.scale.y=.5;d.position.y=h+1.2;g.add(d);const s=new THREE.Mesh(new THREE.SphereGeometry(3,12,10),M(0x111111,0xffffff,.1));s.position.y=h+8;g.add(s)}
   if(k==="mafia"){const r=new THREE.Mesh(new THREE.ConeGeometry(17,10,4),M(0x3a0612,0x500010,.5));r.rotation.y=Math.PI/4;r.position.y=h+6;r.castShadow=true;g.add(r);[-8,-3,3,8].forEach(x=>cyl(1,h-3,M(0xffc933,0xffc933,.4),x,0,13.2,g))}
   if(k==="arena"){const t=new THREE.Mesh(new THREE.TorusGeometry(13,1.2,8,28),ac);t.rotation.x=Math.PI/2;t.position.y=h+3;g.add(t);[[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>cyl(.8,h+10,ac,p[0],0,p[1],g,8))}
   if(k==="social"){cyl(4,h+16,M(0x4a2a8a,col,.4),-6,0,-4,g);const s=new THREE.Mesh(new THREE.SphereGeometry(3.4,14,10),ac);s.position.set(-6,h+19,-4);g.add(s)}
   if(k==="mall"){box(16,5,16,M(0x1a4a8a,col,.5),0,h+1.3,0,g);[-9,9].forEach(x=>cyl(1.6,h+4,ac,x,0,12.4,g))}
   if(k==="event"){const d=new THREE.Mesh(new THREE.SphereGeometry(10,18,10,0,6.283,0,1.571),M(0xff4fd8,0xff2d9a,.7));d.position.y=h+1.2;g.add(d);[-8,8].forEach(x=>{const b2=new THREE.Mesh(new THREE.ConeGeometry(3.5,28,10,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,side:2,depthWrite:false}));b2.position.set(x,h+14,6);b2.rotation.z=x>0?-.35:.35;g.add(b2)})}
   upgrade(g,b,h,ac,col);const s=sign(b.n,b.c);s.position.set(0,h+(k==="chess"||k==="social"||k==="mafia"?15:7),8);g.add(s);return g}
  function upgrade(g,b,h,ac,col){const k=b.k,dk=M(0x15183a),mt=M(0x2a2f5e,col,.12),gd=M(0xffc933,0xffc933,.6),A=(w,hh,d,m,x,y,z)=>box(w,hh,d,m,x,y,z,g),S=(r,m,x,y,z)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),m);s.position.set(x,y,z);g.add(s);return s},L=(pts,m,x,y,z,sc)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),16),m);o.position.set(x,y,z);o.scale.setScalar(sc||1);o.castShadow=true;g.add(o);return o};
   A(26,.7,26,mt,0,0,0);A(12,.3,3,mt,0,0,13.4);A(10,.3,2,mt,0,.3,13.1);[-10,-7,7,10].forEach(x=>A(.5,h-1,.8,ac,x,.5,12.3));
   [[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>{if(k!=='mafia'&&k!=='ludo')A(1.6,h+1,1.6,dk,p[0]*1.02,0,p[1]*1.02)});
   if(k==='chess'){const wm=M(0xe9fbff,col,.35),bm=M(0x14182e,col,.2),kp=[[0,0],[3,0],[3,.8],[1.6,1.6],[1.4,5],[2.2,5.6],[2.2,6.6],[1.2,7.2],[1.4,8.2],[0,8.4]],pp=[[0,0],[2,0],[2,.6],[.9,1.2],[.8,2.6],[1.4,3],[1.4,3.5],[.8,3.9],[1.1,4.6],[.9,5.4],[0,5.6]];
    L(kp,wm,0,h+1.3,-4,1.4);A(.7,3,.7,gd,0,h+13,-4);A(2,.7,.7,gd,0,h+14.5,-4);L(pp,wm,-8.5,.7,15.8,1);L(pp,bm,8.5,.7,15.8,1);
    [-11,11].forEach(x=>{for(let i=0;i<4;i++){const a=i*1.571;A(1.4,1.4,1.4,wm,x+Math.sin(a)*2.2,h+9.6,10+Math.cos(a)*2.2)}})}
   if(k==='ludo'){const dg=new THREE.Group();dg.position.set(0,h+1.3,0);dg.rotation.y=.5;g.add(dg);const w=M(0xffffff,0xffffff,.25),bl=M(0x111111);box(5,5,5,w,0,0,0,dg);[[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2],[0,0]].forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),bl);s.position.set(p[0],5.05,p[1]);dg.add(s)});[[-1.3,1.3],[0,0],[1.3,-1.3]].forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),bl);s.position.set(p[0],2.5+p[1],2.55);dg.add(s)});
    [['#ff3b3b',-11,-11],['#2cff8a',11,-11],['#ffd400',-11,11],['#3d8bff',11,11]].forEach(t=>{const m=M(t[0],t[0],.6);A(3.6,h+3,3.6,m,t[1],0,t[2]);const c=new THREE.Mesh(new THREE.ConeGeometry(2.8,3.5,4),m);c.position.set(t[1],h+4.8,t[2]);c.rotation.y=.785;g.add(c)})}
   if(k==='pool'){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(32,32,26,0,6.3);x.fill();x.fillStyle='#000';x.font='bold 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('8',32,34);
    S(4.5,M(0x0a0a0a,0x222222,.3),0,h+10.7,0);const pc=new THREE.Mesh(new THREE.CircleGeometry(2.4,20),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));pc.position.set(0,h+10.7,4.52);g.add(pc);
    ['#ffd400','#3d8bff','#ff3b3b','#a040ff','#ff8a00','#2cff8a'].forEach((cc,i)=>S(1.3,M(cc,cc,.5),-9+i*3.6,h+2.4,12.4));
    [.75,-.75].forEach(a=>{const m=cyl(.22,22,M(0xffe0a0,0xffa000,.8),0,0,0,g,6);m.position.set(0,h/2,12.5);m.rotation.z=a})}
   if(k==='mafia'){const tm=M(0x3a0f1c),rm=M(0x500010,0xff2d55,.4);[[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>{cyl(2.6,h+6,tm,p[0],0,p[1],g,12);const c=new THREE.Mesh(new THREE.ConeGeometry(3.3,5,12),rm);c.position.set(p[0],h+8.5,p[1]);g.add(c);S(.5,gd,p[0],h+11.4,p[1])});
    for(let x=-12;x<=12.1;x+=1.6)if(Math.abs(x)>3.2)cyl(.12,3,M(0x222222),x,0,18,g,5);A(8.8,.2,.2,gd,-7.6,2.8,18);A(8.8,.2,.2,gd,7.6,2.8,18);[-3.2,3.2].forEach(x=>{A(.9,4,.9,gd,x,0,18);S(.7,M(0xffe2a0,0xffe2a0,1.2),x,4.6,18)})}
   if(k==='arena'){L([[0,0],[2.2,0],[2.2,.6],[.7,1.4],[.6,4],[2.8,5.2],[3.8,8.6],[3.5,9],[0,9]],gd,0,h+1.3,0,1.1);
    [-5.5,5.5].forEach(x=>A(2,17,2,mt,x,0,13.4));A(14,2,2.4,ac,0,17,13.4);A(11,.4,2,dk,0,16.6,13.4);[-9.5,9.5].forEach(x=>A(3,4,2.5,ac,x,0,15.6));
    [[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>A(3.2,1.6,.6,M(0xffffff,0xffffff,1.5),p[0],h+10.4,p[1]))}
   if(k==='social'){const bm=M(col,col,.9),e=S(1,bm,0,10.2,12.7);e.scale.set(6,3.2,1);[-2,0,2].forEach(x=>S(.55,M(0xffffff,0xffffff,1),x,10.2,13.6));
    A(20,.5,20,M(0x1f6a3a),0,h+.8,0);[[6,-6],[8,2],[0,6],[-9,7],[9,8],[3,0]].forEach(p=>{cyl(.3,2,M(0x4a2f2a),p[0],h+1.3,p[1],g,6);S(1.8,M(0x16a085,0x0b6a58,.5),p[0],h+4,p[1])});
    for(let i=0;i<11;i++){const c=i%2?0xff4fd8:0xffffff;S(.35,new THREE.MeshBasicMaterial({color:c}),-11+i*2.2,h+2.2,12.4)}}
   if(k==='mall'){A(18,11,4.5,new THREE.MeshStandardMaterial({color:col,transparent:true,opacity:.28,emissive:col,emissiveIntensity:.25,depthWrite:false}),0,0,14.4);[-9,-3,3,9].forEach(x=>A(.35,11,.35,ac,x,0,16.5));A(18.5,.4,4.7,ac,0,11,14.4);
    [[-11,-11],[11,-11],[-11,11],[11,11]].forEach(p=>{cyl(.15,9,M(0xdddddd),p[0],h+1.3,p[1],g,6);const f=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.8),new THREE.MeshBasicMaterial({color:col,side:2}));f.position.set(p[0]+1.7,h+9.5,p[1]);g.add(f)});A(1.2,15,3,ac,-13.2,0,8)}
   if(k==='event'){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,256,0);gr.addColorStop(0,'#ff2d9a');gr.addColorStop(1,'#6a2cff');x.fillStyle=gr;x.fillRect(0,0,256,64);x.fillStyle='#fff';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('LIVE EVENTS',128,34);
    const sc=new THREE.Mesh(new THREE.PlaneGeometry(15,3.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sc.position.set(0,9.9,12.3);g.add(sc);
    [14.5,17.5].forEach(z=>{const t=new THREE.Mesh(new THREE.TorusGeometry(10,.35,6,24,Math.PI),ac);t.position.set(0,0,z);g.add(t)});
    [-11.5,11.5].forEach(x=>{cyl(.5,18,dk,x,0,11.5,g,8);A(3,2,1,M(0xffffff,0xffffff,1.5),x,18,11.5)})}}
  async function init(){
   setP(5,"Booting engine");
   ren=new THREE.WebGLRenderer({canvas:$("c"),antialias:false,powerPreference:"high-performance"});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;
   scene=new THREE.Scene();scene.background=new THREE.Color(0x140b33);scene.fog=new THREE.Fog(0x140b33,70,290);
   cam=new THREE.PerspectiveCamera(60,1,.5,900);
   {const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#05021a');gr.addColorStop(.35,'#1a0b4a');gr.addColorStop(.5,'#a02a8a');gr.addColorStop(.58,'#ff6a7a');gr.addColorStop(1,'#ff6a7a');g.fillStyle=gr;g.fillRect(0,0,4,256);
   const sky=new THREE.Mesh(new THREE.SphereGeometry(600,16,12),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky);
   const sp=[];for(let i=0;i<500;i++){const a=Math.random()*6.283,e=.15+Math.random()*1.3;sp.push(Math.cos(a)*Math.cos(e)*550,Math.sin(e)*550,Math.sin(a)*Math.cos(e)*550)}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false})));
   const mn=new THREE.Mesh(new THREE.SphereGeometry(24,16,12),new THREE.MeshBasicMaterial({color:0xfff4d6,fog:false}));mn.position.set(-300,230,-420);scene.add(mn)}
   scene.add(new THREE.HemisphereLight(0x8a7bff,0x1a1040,1));
   sun=new THREE.DirectionalLight(0xffb27a,.9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-70;sc.right=sc.top=70;sc.far=240;scene.add(sun,sun.target);
   onResize();addEventListener("resize",onResize);
   try{await Promise.race([document.fonts.ready,wait(1500)])}catch(e){}
   setP(18,"Laying roads");await wait();
   const gr=new THREE.Mesh(new THREE.PlaneGeometry(520,520),M(0x0c0f26));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
   const dash=new THREE.InstancedMesh(new THREE.BoxGeometry(4,.05,.4),new THREE.MeshBasicMaterial({color:0xffd966}),120),dm=new THREE.Object3D();let n=0;
   [-125,-75,-25,25,75,125].forEach(l=>{for(let t=-170;t<170&&n<120;t+=17){dm.position.set(t,.06,l);dm.rotation.y=0;dm.updateMatrix();dash.setMatrixAt(n++,dm.matrix)}});
   dash.count=n;scene.add(dash);
   const dash2=new THREE.InstancedMesh(new THREE.BoxGeometry(.4,.05,4),new THREE.MeshBasicMaterial({color:0xffd966}),120);n=0;
   [-125,-75,-25,25,75,125].forEach(l=>{for(let t=-170;t<170&&n<120;t+=17){dm.position.set(l,.06,t);dm.updateMatrix();dash2.setMatrixAt(n++,dm.matrix)}});dash2.count=n;scene.add(dash2);
   setP(34,"Raising the skyline");await wait();
   const walk=M(0x343a6b),ms={30:wmat("#ff2d9a",30),50:wmat("#00e5ff",50),70:wmat("#ffc933",70)},hs=[30,50,70];
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*50,z=j*50;box(40,.3,40,walk,x,0,z);
    if(Math.abs(i)>1||Math.abs(j)>1){const hh=hs[(Math.abs(i*7+j*3))%3];box(24,hh,24,ms[hh],x,.3,z);box(25,.6,25,M(0x1a1740),x,hh+.3,z);
    const k=Math.abs(i*5+j*11)%6;box(16,6,16,M(0x181b3d,0x101030,.5),x,hh+.9,z);const CR=[0xff2d9a,0x00e5ff,0xffc933][Math.abs(i+j)%3];box(17,.5,17,M(CR,CR,1),x,hh+6.9,z);cyl(.25,12,M(0x444a7a),x,hh+7.4,z,null,6);const bc=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),new THREE.MeshBasicMaterial({color:0xff3030}));bc.position.set(x,hh+20.4,z);scene.add(bc);bea.push(bc);
    if(k<4){const ad=sign(ADS[k][0],ADS[k][1],22,4.2);ad.position.set(i?x-Math.sign(i)*13.5:x,hh*(.5+(k%2)*.22),i?z:z-Math.sign(j)*13.5);scene.add(ad)}}}
   setP(52,"Building the game districts");await wait();
   const bs=[];B.forEach(b=>{const g=mkBuilding(b),x=b.p[0]*50,z=b.p[1]*50,th=Math.atan2(-x,-z);g.position.set(x,.3,z);g.rotation.y=th;scene.add(g);
    cols.push({x,z,c:Math.cos(th),s:Math.sin(th)});doors.push({b,x:x+Math.sin(th)*18,z:z+Math.cos(th)*18})});
   // plaza
   cyl(16,.5,M(0x0b3b4f,0x00a0c0,.25),0,.3,0,null,32);const ring=new THREE.Mesh(new THREE.TorusGeometry(15,.35,8,40),M(0x00e5ff,0x00e5ff,1.5));ring.rotation.x=Math.PI/2;ring.position.y=.9;scene.add(ring);
   cyl(2.2,7,M(0x241a6a,0xff2d9a,.4),0,.8,0);const orb=new THREE.Mesh(new THREE.SphereGeometry(2.6,16,12),M(0x00e5ff,0x00e5ff,1.2));orb.position.y=11;scene.add(orb);const holo=new THREE.Mesh(new THREE.OctahedronGeometry(4.2),new THREE.MeshBasicMaterial({color:0x00e5ff,wireframe:true}));holo.position.y=11;scene.add(holo);window.holo=holo;window.orb=orb;
   const as=logoSign();as.position.set(0,24,0);scene.add(as);cols.push({r:5});
   setP(68,"Planting trees and lights");await wait();
   const tg=new THREE.CylinderGeometry(.4,.5,3,6),cg=new THREE.SphereGeometry(2.2,8,6),pg=new THREE.CylinderGeometry(.18,.22,8,6),lg=new THREE.SphereGeometry(.7,8,6),tm=M(0x4a2f2a),cm=M(0x16a085,0x0b6a58,.5),pm=M(0x23284f),lm=new THREE.MeshBasicMaterial({color:0xffe2a0});
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>{const x=i*50+q[0]*17,z=j*50+q[1]*17;
    if(Math.abs(i)+Math.abs(j)>0||Math.random()<.5){const t=new THREE.Mesh(tg,tm);t.position.set(x,1.8,z);scene.add(t);const c=new THREE.Mesh(cg,cm);c.position.set(x,4.6,z);scene.add(c)}
    const p=new THREE.Mesh(pg,pm);p.position.set(x+q[0]*2.6,4.3,z+q[1]*2.6);scene.add(p);const l=new THREE.Mesh(lg,lm);l.position.set(x+q[0]*2.6,8.4,z+q[1]*2.6);scene.add(l);const gd=new THREE.Mesh(GG,GM);gd.rotation.x=-Math.PI/2;gd.position.set(x+q[0]*2.6,.45,z+q[1]*2.6);scene.add(gd)});
   setP(82,"Starting traffic");await wait();
   const cc=[0xff2d55,0x00e5ff,0xffc933,0xc06bff,0x2cff8a,0xff8a00,0x4da3ff,0xffffff];
   for(let i=0;i<10;i++){const g=new THREE.Group(),col=cc[i%8];box(2.4,1.1,5,M(col,col,.25),0,.4,0,g);box(2,.9,2.6,M(0x1a1f44),0,1.4,-.3,g);box(2,.3,.2,new THREE.MeshBasicMaterial({color:0xfff2b0}),0,.8,2.55,g);
    const ax=i%2?"x":"z",line=[-25,25,-75,75][i%4]+(i%3?2.5:-2.5),dr=i%3?1:-1;scene.add(g);cars.push({g,ax,line,dr,sp:11+Math.random()*7,t:-160+Math.random()*320})}
   {const X={peds:[],drones:[],trains:[],beams:[],rings:[]};window.X=X;
   const gl=[-75,-25,25,75],cwA=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.05,3.5),new THREE.MeshBasicMaterial({color:0xdfe6ff}),200),cwB=new THREE.InstancedMesh(new THREE.BoxGeometry(3.5,.05,.9),new THREE.MeshBasicMaterial({color:0xdfe6ff}),200),o=new THREE.Object3D();let na=0,nb=0;
   gl.forEach(Xc=>gl.forEach(Zc=>{[-7.5,7.5].forEach(s=>{for(let q=-4.5;q<=4.6;q+=1.8){o.position.set(Xc+q,.07,Zc+s);o.updateMatrix();cwA.setMatrixAt(na++,o.matrix);o.position.set(Xc+s,.07,Zc+q);o.updateMatrix();cwB.setMatrixAt(nb++,o.matrix)}})}));cwA.count=na;cwB.count=nb;scene.add(cwA,cwB);
   B.forEach(bd=>{const c=new THREE.Color(bd.c);box(36,.08,36,M(c.clone().multiplyScalar(.22),c,.16),bd.p[0]*50,.3,bd.p[1]*50)});
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const ls=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(40,.3,40)),new THREE.LineBasicMaterial({color:0x00e5ff}));ls.position.set(i*50,.15,j*50);scene.add(ls)}
   cyl(6.5,.7,M(0x0a4a8a,0x00b0ff,.7),0,.3,0,null,28);
   for(let i=0;i<6;i++){const a2=i*1.047,g=new THREE.Group(),w=M(0x6a4a2a);box(3.4,.4,1,w,0,.9,0,g);box(3.4,.9,.25,w,0,1.3,-.5,g);g.position.set(Math.sin(a2)*11,.3,Math.cos(a2)*11);g.rotation.y=a2+Math.PI;scene.add(g)}
   for(let i=0;i<12;i++){const a2=i*.5236,s=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),M(i%2?0xff4fd8:0xffd400,i%2?0xff4fd8:0xffd400,.8));s.position.set(Math.sin(a2)*8.8,.9,Math.cos(a2)*8.8);scene.add(s)}
   const pc=[0xff4fd8,0x00e5ff,0xffc933,0x2cff8a,0xff8a00,0xffffff];
   for(let n=0;n<16;n++){const g=new THREE.Group(),c=pc[n%6];box(.6,.9,.4,M(0x1b1f3b),0,0,0,g);box(.8,1.5,.5,M(c,c,.3),0,.9,0,g);const h=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),M(0xf1c27d));h.position.y=2.8;g.add(h);g.scale.setScalar(1.4);scene.add(g);const ix=n%9,i=ix%3-1,j=Math.floor(ix/3)-1;X.peds.push({g,x:i*50,z:j*50,s:Math.random()*100,sp:2+Math.random()*1.6,d:n%2?1:-1,c:i===0&&j===0})}
   [[75,1],[-75,-1]].forEach(([z,d])=>{box(340,.7,3.4,M(0x2a2a5a,0x00e5ff,.35),0,26,z);for(let x=-150;x<=150;x+=50)cyl(.8,26,M(0x23284f),x,0,z,null,8);const g=new THREE.Group();for(let k=0;k<3;k++){box(8,3,3.4,M(0xeaf4ff,0xffffff,.15),k*8.8,26.7,0,g);box(7.2,.8,3.5,new THREE.MeshBasicMaterial({color:0x00e5ff}),k*8.8,28.2,0,g)}g.position.z=z;scene.add(g);X.trains.push({g,d,x:-200+Math.random()*100})});
   for(let i=0;i<9;i++){const c=[0x00e5ff,0xff2d9a,0xffc933][i%3],m=new THREE.Mesh(new THREE.SphereGeometry(.9,8,6),new THREE.MeshBasicMaterial({color:c})),hl=new THREE.Mesh(new THREE.SphereGeometry(2.6,8,6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));m.add(hl);scene.add(m);X.drones.push({m,r:45+i*9,h:36+(i%4)*7,sp:.12+(i%3)*.05,a:i*.7})}
   [[50,0,'#ff8a00'],[50,50,'#ff4fd8'],[-50,-50,'#00e5ff']].forEach(([x,z,c])=>{const o1=new THREE.Group(),o2=new THREE.Group(),m=new THREE.Mesh(new THREE.ConeGeometry(7,130,12,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.14,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=Math.PI;m.position.y=65;o2.rotation.z=.28;o2.add(m);o1.add(o2);o1.position.set(x,16,z);scene.add(o1);X.beams.push(o1)});
   [7,9.5].forEach((r,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.18,8,40),new THREE.MeshBasicMaterial({color:i?0xff2d9a:0x00e5ff}));t.position.y=11;scene.add(t);X.rings.push(t)})}
   setP(92,"Creating your character");await wait();
   pl=makePlayer();makeBike();
   pl.position.set(P[0][0],0,P[0][1]);pl.rotation.y=Math.PI;scene.add(pl);
   setP(100,"Ready");await wait(300);ready=true}
  function onResize(){const st=$('stage'),w=st.clientWidth,h=st.clientHeight;root.classList.toggle('sm',h<=420);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function collide(p,r){cols.forEach(c=>{if(c.r){const dx=p.x,dz=p.z,d=Math.hypot(dx,dz),m=c.r+r+1.5;if(d<m&&d>0){p.x=dx/d*m;p.z=dz/d*m}return}
   const dx=p.x-c.x,dz=p.z-c.z;let lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;const L=12+r;
   if(Math.abs(lx)<L&&Math.abs(lz)<L){const ox=L-Math.abs(lx),oz=L-Math.abs(lz);if(ox<oz)lx=Math.sign(lx||1)*L;else lz=Math.sign(lz||1)*L;p.x=c.x+lx*c.c+lz*c.s;p.z=c.z-lx*c.s+lz*c.c}})}
  const sm=t=>t*t*(3-2*t),tmp=new V(),tmp2=new V();
  function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(e._t);e._t=setTimeout(()=>e.style.display="none",2600)}

  function makeBike(){try{const bk=amBlazeBike(),g=new THREE.Group(),bb=new THREE.Box3().setFromObject(bk.group),sz=bb.getSize(new THREE.Vector3()),k=4.6/Math.max(sz.x,sz.z,.1);bk.group.scale.setScalar(k);bk.group.position.y=-bb.min.y*k;g.add(bk.group);g.position.set(12,0,13);g.rotation.y=2.4;scene.add(g);bikeG=g;BIKE={x:12,z:13,b:{n:'Motorcycle',c:'#ffc02e'},ride:true}}catch(e){console.warn('bike',e)}}

  const BS={ctx:null,buf:{},src:null,gain:null,on:false,last:0};
  function bsCtx(){if(BS.ctx)return BS.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{BS.ctx=new AC()}catch(e){return null}
   Object.keys(AM_BIKE_SFX).forEach(k=>{const bin=atob(AM_BIKE_SFX[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);try{BS.ctx.decodeAudioData(u.buffer,b=>{BS.buf[k]=b},()=>{})}catch(e){}});return BS.ctx}
  function bsOnce(k,vol){const x=BS.ctx;if(!x||!BS.buf[k])return;const s=x.createBufferSource(),g=x.createGain();s.buffer=BS.buf[k];g.gain.value=vol;s.connect(g);g.connect(x.destination);s.start()}
  function bsStart(){const x=bsCtx();if(!x)return;if(x.state==='suspended')x.resume();bsOnce('approach',.7);BS.on=true;BS.t0=performance.now()+1200}
  function bsTick(sp){const x=BS.ctx;if(!x||!BS.on)return;if(!BS.src&&BS.buf.idle&&performance.now()>BS.t0){const s=x.createBufferSource(),g=x.createGain();s.buffer=BS.buf.idle;s.loop=true;g.gain.value=.4;s.connect(g);g.connect(x.destination);s.start();BS.src=s;BS.gain=g}
   if(BS.src){const f=Math.min(1,Math.abs(sp)/22);BS.src.playbackRate.value=.75+f*1.1;BS.gain.gain.value=.3+f*.5}
   if(BS.fast&&Math.abs(sp)<1.5){bsOnce('stop',.7);BS.fast=false}if(Math.abs(sp)>9)BS.fast=true}
  function bsStop(){BS.on=false;BS.fast=false;if(BS.src){try{BS.src.stop()}catch(e){}BS.src=null}}
  function rideOn(){bsStart();ride={sp:0,h:bikeG.rotation.y};near=null;const a=$('act'),j=$('jump');a.textContent='Get off';a.classList.remove('hot');$('near').style.display='none';const i=j.querySelector('i');if(i)i.textContent='Brake';toast('Left stick: steer and throttle. Brake stops you.')}
  function rideOff(){if(Math.abs(ride.sp)>6){toast('Slow down to get off');return}bsStop();const h=ride.h;pl.position.set(bikeG.position.x-Math.cos(h)*2.6,0,bikeG.position.z+Math.sin(h)*2.6);BIKE.x=bikeG.position.x;BIKE.z=bikeG.position.z;ride=null;vy=0;near=null;const j=$('jump'),i=j.querySelector('i');if(i)i.textContent='Jump';$('act').textContent='Interact';bikeG.rotation.z=0}
  function rideStep(dt){let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);ix=Math.max(-1,Math.min(1,ix));iy=Math.max(-1,Math.min(1,iy));
   if(iy>.08)ride.sp+=18*iy*dt;else if(iy<-.08)ride.sp+=(ride.sp>.5?-34:-12)*(-iy)*dt;ride.sp*=1-Math.min(1,.5*dt);if(Math.abs(iy)<.08)ride.sp*=1-Math.min(1,1.6*dt);ride.sp=Math.max(-7,Math.min(22,ride.sp));
   ride.h-=ix*Math.min(1,Math.abs(ride.sp)/5)*1.8*dt*(ride.sp>=0?1:-1);
   const g=bikeG;g.position.x+=Math.sin(ride.h)*ride.sp*dt;g.position.z+=Math.cos(ride.h)*ride.sp*dt;collide(g.position,2.4);g.position.x=Math.max(-150,Math.min(150,g.position.x));g.position.z=Math.max(-150,Math.min(150,g.position.z));
   g.rotation.y=ride.h;g.rotation.z+=(-ix*Math.min(1,Math.abs(ride.sp)/20)*.35-g.rotation.z)*Math.min(1,dt*6);
   pl.position.set(g.position.x,1.05,g.position.z);face=ride.h;
   let da=ride.h-camYaw;da=Math.atan2(Math.sin(da),Math.cos(da));camYaw+=da*Math.min(1,dt*2.5);camPitch+=(.32-camPitch)*Math.min(1,dt*2);
   bsTick(ride.sp);return 0}
  function endIntro(){mode="play";$("hud").classList.add("on");$("skip").style.display="none";toast("Welcome to Alpha City, "+cityName())}
  let IN=null,nearIn=null,chessTx=null;const ICACHE={};

  let logoTx=null;const LOGO=()=>{if(!logoTx){const cv=document.createElement('canvas');cv.width=768;cv.height=512;logoTx=new THREE.CanvasTexture(cv);const im=new Image();im.onload=()=>{cv.getContext('2d').drawImage(im,0,0,768,512);logoTx.needsUpdate=true};im.src=AM_LOGO_SRC}return logoTx};
  const TAG={chess:['Think · Move · Win','#ffd36a'],ludo:['Roll · Play · Enjoy','#6fd8ff'],pool:['Aim · Shoot · Win','#ffffff'],mafia:['Plan · Trust · Eliminate','#ffcf8a'],arena:['Fight · Win · Be a Legend','#ffd36a'],social:['Meet · Chat · Make Friends','#e0b8ff'],mall:['Shop · Customize · Shine','#ffd36a'],event:['Compete · Earn · Be the Best','#ffd36a']};
  function banner(title,tag,tc){const c=document.createElement('canvas');c.width=1024;c.height=200;const x=c.getContext('2d');x.fillStyle='rgba(8,6,24,.72)';x.beginPath();x.roundRect(8,8,1008,184,34);x.fill();x.strokeStyle=tc;x.lineWidth=4;x.stroke();
   const gr=x.createLinearGradient(0,30,0,120);gr.addColorStop(0,'#fff6c8');gr.addColorStop(.5,'#ffc02e');gr.addColorStop(1,'#d9780a');x.font='800 84px "Chakra Petch",Orbitron,sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#000';x.shadowBlur=10;x.shadowOffsetY=4;x.fillStyle=gr;x.fillText(title,512,84);x.shadowBlur=0;x.shadowOffsetY=0;x.font='600 38px "Chakra Petch",sans-serif';x.fillStyle=tc;x.fillText(tag,512,152);
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));s.scale.set(26,5.1,1);return s}
  function floorTex(k){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
   if(k==='chess'){for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#f1e6c8':'#16120c';x.fillRect(i*32,j*32,32,32)}}
   else if(k==='ludo'){const cl=['#ff3b3b','#ffd400','#2cff8a','#3d8bff'];for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=cl[(i+j*3)%4];x.globalAlpha=(i+j)%2?.9:.55;x.fillRect(i*32,j*32,32,32)}}
   else if(k==='mafia'){x.fillStyle='#2a0a10';x.fillRect(0,0,256,256);x.strokeStyle='#8a1a2a';x.lineWidth=3;for(let i=0;i<256;i+=64){x.strokeRect(i+4,4,56,248)}}
   else if(k==='pool'){x.fillStyle='#14101e';x.fillRect(0,0,256,256);x.strokeStyle='#3a2a6a';x.lineWidth=2;for(let i=0;i<256;i+=64){x.strokeRect(i,0,64,256)}}
   else{x.fillStyle='#120e2a';x.fillRect(0,0,256,256);x.strokeStyle='#2c2a7a';x.lineWidth=2;x.strokeRect(0,0,256,256)}
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(k==='chess'||k==='ludo'?5:6,k==='chess'||k==='ludo'?4:5);return t}
  function screen(g,x,y,z,ry,w){const m=new THREE.Mesh(new THREE.PlaneGeometry(w||7,(w||7)*.667),new THREE.MeshBasicMaterial({map:LOGO()}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);const f=new THREE.Mesh(new THREE.PlaneGeometry((w||7)+.5,(w||7)*.667+.5),new THREE.MeshBasicMaterial({color:0x6cc4ff}));f.position.set(x,y,z-.04*Math.cos(ry||0));f.rotation.y=ry||0;g.add(f)}
  function chandelier(g,x,z,col){const r=new THREE.Mesh(new THREE.TorusGeometry(2,.14,6,20),M(0xffd36a,0xffb030,1.2));r.rotation.x=Math.PI/2;r.position.set(x,9,z);g.add(r);cyl(.05,1.6,M(0xffd36a),x,9,z,g,4);for(let i=0;i<8;i++){const a=i*.785,s=new THREE.Mesh(new THREE.SphereGeometry(.2,6,5),new THREE.MeshBasicMaterial({color:0xfff0b0}));s.position.set(x+Math.cos(a)*2,8.9,z+Math.sin(a)*2);g.add(s)}}
  function decor(I,k,col,g,fl){
   fl.material=new THREE.MeshStandardMaterial({map:floorTex(k),roughness:.4,metalness:.2});
   const gold=M(0xffc02e,0xb87000,.5);
   screen(g,-12,7,-15.6,0,7);screen(g,12,7,-15.6,0,7);
   if(k==='chess'){const pod=cyl(4.2,.8,M(0xe8d8a8),0,0,-11,g,24);const king=new THREE.Group();king.position.set(0,.8,-11);g.add(king);cyl(1.3,1,gold,0,0,0,king,16);cyl(.8,5,gold,0,1,0,king,16);cyl(1.3,.5,gold,0,6,0,king,16);const sp=new THREE.Mesh(new THREE.SphereGeometry(1,12,10),gold);sp.position.y=7.6;king.add(sp);box(.4,1.6,.4,gold,0,8.4,0,king);box(1.4,.4,.4,gold,0,9.3,0,king);
    [-7,7].forEach(x=>{const n=new THREE.Group();n.position.set(x,.8,-11);g.add(n);cyl(1.2,.8,gold,0,0,0,n,14);const h=box(1.4,3.6,2.2,gold,0,.8,0,n);h.rotation.z=x<0?.25:-.25;box(1,1,1.8,gold,x<0?-.6:.6,4,.5,n)});chandelier(g,-8,-3,col);chandelier(g,8,-3,col)}
  if(k==='ludo'){const dice=new THREE.Mesh(new THREE.BoxGeometry(4.4,4.4,4.4),M(0xffffff,0x888888,.2));dice.position.set(0,6.2,-10);g.add(dice);I.spin.push(dice);cyl(3.4,1,M(0x2a2460,0x6a3cff,.8),0,0,-10,g,24);
    ['#ff3b3b','#2cff8a','#ffd400','#3d8bff'].forEach((c,i)=>{const x=-9+i*6,m=M(c,c,.5);cyl(.9,1.8,m,x,0,-10+(i%2?3:-3),g,14);const s=new THREE.Mesh(new THREE.SphereGeometry(.85,12,10),m);s.position.set(x,2.5,-10+(i%2?3:-3));g.add(s)})}
  if(k==='pool'){const b8=new THREE.Mesh(new THREE.SphereGeometry(3,18,14),M(0x080810,0x111133,.5));b8.position.set(0,5,-12);g.add(b8);const c8=document.createElement('canvas');c8.width=c8.height=64;const a=c8.getContext('2d');a.fillStyle='#fff';a.beginPath();a.arc(32,32,24,0,7);a.fill();a.fillStyle='#000';a.font='bold 38px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('8',32,34);const p=new THREE.Mesh(new THREE.CircleGeometry(1.7,20),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c8)}));p.position.set(0,5,-9);g.add(p);
    [-9,9].forEach(x=>[-8,1].forEach(z=>{const l=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.4,16,1,true),new THREE.MeshBasicMaterial({color:0xffe9a0,side:2}));l.position.set(x,8.4,z);g.add(l);const lg=new THREE.PointLight(0xffe9a0,.7,18);lg.position.set(x,7.5,z);g.add(lg)}))}
  if(k==='mafia'){g.background=new THREE.Color(0x14040a);chandelier(g,0,-4,col);const pc=document.createElement('canvas');pc.width=256;pc.height=320;const a=pc.getContext('2d');a.fillStyle='#2a0a10';a.fillRect(0,0,256,320);a.fillStyle='#0a0204';a.beginPath();a.arc(128,170,60,0,7);a.fill();a.fillRect(70,220,116,100);a.beginPath();a.ellipse(128,112,100,22,0,0,7);a.fill();a.fillRect(80,60,96,52);a.strokeStyle='#ffc02e';a.lineWidth=8;a.strokeRect(4,4,248,312);const p=new THREE.Mesh(new THREE.PlaneGeometry(5,6.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc)}));p.position.set(0,6,-15.6);g.add(p);
    [-17,17].forEach(x=>{box(2,9,9,M(0x3a1a0c),x,0,-6,g);for(let i=0;i<4;i++)box(1.8,.2,8.6,gold,x,1.6+i*2,-6,g)});}
  if(k==='arena'){[[-6,-6],[6,-6],[-6,6],[6,6]].forEach(p=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.7,2.2,8),new THREE.MeshBasicMaterial({color:0xff7a1a}));f.position.set(p[0],5.4,-3+p[1]);g.add(f);I.flame=(I.flame||[]);I.flame.push(f)})}
  if(k==='social'){screen(g,0,7.5,-15.6,0,12);[-16,16].forEach(x=>{cyl(.9,1,M(0x6a4a2a),x,0,4,g,10);const t=new THREE.Mesh(new THREE.SphereGeometry(1.8,10,8),M(0x2cc06a));t.position.set(x,3.3,4);g.add(t)})}
  if(k==='mall'){const cap=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,7,20,1,true),new THREE.MeshBasicMaterial({color:0x6cc4ff,transparent:true,opacity:.22,side:2,depthWrite:false}));cap.position.set(0,3.9,-11);g.add(cap);cyl(3.2,.6,M(0x6cc4ff,0x3aa8ff,1),0,0,-11,g,24);
    const fg=new THREE.Group();fg.position.set(0,.8,-11);g.add(fg);const hm=M(0x9fe0ff,0x3aa8ff,.9);box(1.6,2.4,1,hm,0,1.8,0,fg);box(.6,2,.6,hm,-.6,0,0,fg);box(.6,2,.6,hm,.6,0,0,fg);const hd=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8),hm);hd.position.y=4.7;fg.add(hd);I.spin.push(fg);
    [[-15,'FASHION'],[15,'MARKET']].forEach(([x,t])=>{box(.6,6,14,M(0x1a1a4a,0x6a3cff,.3),x,0,-6,g);const s=sign(t,'#ffd36a',7,1.6);s.position.set(x*.94,7,-6);g.add(s)})}
  if(k==='event'){box(14,.5,6,M(0xb0121c,0x600008,.6),0,.8,-10,g);const tr=new THREE.Group();tr.position.set(0,.8,-12);g.add(tr);cyl(1.2,.5,gold,0,0,0,tr,14);cyl(.3,2,gold,0,.5,0,tr,8);const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.5,.7,2.2,14),gold);cup.position.y=3.6;tr.add(cup);I.spin.push(tr);screen(g,0,8.5,-15.6,0,9);
    for(let r=0;r<3;r++)for(let i=-3;i<=3;i++)box(2,.9+r*.2,1.4,M(0x3a1060),i*3,0,2+r*2.4,g)}
  const bn=banner(I.b.n,TAG[k][0],TAG[k][1]);bn.position.set(0,10.6,-15.2);g.add(bn)}

  window.ALPHA_LOGO_URL=AM_LOGO_SRC;const BZ={hold:null};const blazeAnim=(dt,mv)=>animPlayer(mv,dt);
/* ======================================================================
   ALPHA MULTI - CHESS CLUB INTERIOR (self-contained module)
   Builds the interior only. The real chess game is NOT included: this file
   exposes integration points on window.AlphaChessClub (see bottom).
   ====================================================================== */
(function(){
'use strict';
const T=THREE,PI=Math.PI;
const X0=-50,X1=50,Z0=-62,Z1=22,H=34,STAGE_H=1.4,SEAT_Y=1.2,TOP_Y=2.45,SQ=.56,BOARD_P=5.12,CHAIR_D=3.9;
const EV={SEATED:'alphamulti:chess:seated',STAND:'alphamulti:chess:standup',LAUNCH:'alphamulti:chess:launch',RETURN_CITY:'alphamulti:chess:return-to-city',VIP:'alphamulti:chess:vip-enter'};
const sin=Math.sin,cos=Math.cos;

/* ---------- resource tracking (everything created here is disposed on leave) ---------- */
let own=null;
function newOwn(){return{geos:new Set(),mats:new Set(),texs:new Set(),rts:[],dom:[],off:[]}}
const G=g=>(own.geos.add(g),g),MT=m=>(own.mats.add(m),m),TX=t=>(own.texs.add(t),t);
function cvTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=TX(new T.CanvasTexture(c));t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}t.userData={canvas:c};return t}
const std=(c,o)=>MT(new T.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:0},o||{})));
const bas=(c,o)=>MT(new T.MeshBasicMaterial(Object.assign({color:c},o||{})));
const rnd=(()=>{let s=1234567;return()=>(s=(s*16807)%2147483647)/2147483647})();

/* ---------- geometry helpers ---------- */
function merge(list){ // list of [geometry, Matrix4|null]
 const P=[],N=[],U=[],I=[];let off=0;
 list.forEach(([g0,m])=>{const g=g0.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cnt=p.count;
  for(let i=0;i<cnt*3;i++){P.push(p.array[i]);N.push(n.array[i])}
  for(let i=0;i<cnt*2;i++)U.push(u?u.array[i]:0);
  if(g.index){for(let i=0;i<g.index.count;i++)I.push(g.index.array[i]+off)}else for(let i=0;i<cnt;i++)I.push(i+off);
  off+=cnt;g.dispose();g0.dispose&&0});
 const o=G(new T.BufferGeometry());o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);return o}
const M4=(x,y,z,ry,s)=>{const m=new T.Matrix4();m.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry||0),new T.Vector3(s||1,s||1,s||1));return m};
const lathe=(pts,seg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||12);
const bxg=(w,h,d)=>new T.BoxGeometry(w,h,d);
function uvScale(g,su,sv){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*su,u.getY(i)*sv);return g}
// world matrix as column-major array (translate + rotY + uniform scale), no THREE math needed
function mat(x,y,z,ry,s){s=s||1;const c=cos(ry)*s,n=sin(ry)*s;return[c,0,-n,0, 0,s,0,0, n,0,c,0, x,y,z,1]}
function instanced(geo,material,arrs){const n=arrs.length,m=new T.InstancedMesh(geo,material,Math.max(n,1));arrs.forEach((a,i)=>m.instanceMatrix.array.set(a,i*16));m.count=n;m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;return m}

/* ---------- chess piece geometry (lathe + details), height in board units ---------- */
function pieceGeos(){
 const base=[[0,0],[.21,0],[.23,.025],[.23,.07],[.17,.11]];
 const pawn=merge([[lathe(base.concat([[.1,.2],[.085,.34],[.15,.38],[.15,.41],[.08,.44]]),10),null],[new T.SphereGeometry(.125,10,8),M4(0,.53,0)]]);
 const rookBody=lathe(base.concat([[.14,.18],[.12,.45],[.19,.52],[.19,.62],[.15,.62],[.15,.58],[0,.58]]),10);
 const rl=[[rookBody,null]];[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(q=>rl.push([bxg(.085,.12,.085),M4(q[0]*.135,.67,q[1]*.135)]));
 const rook=merge(rl);
 const bishop=merge([[lathe(base.concat([[.12,.2],[.085,.38],[.15,.44],[.085,.5],[.14,.64],[.1,.78],[.04,.88],[0,.9]]),10),null],[new T.SphereGeometry(.05,8,6),M4(0,.93,0)]]);
 const ql=[[lathe(base.concat([[.14,.2],[.1,.45],[.17,.55],[.12,.62],[.1,.74],[.2,.9],[.19,.95],[.1,.97],[0,.97]]),12),null],[new T.SphereGeometry(.07,8,6),M4(0,1.04,0)]];
 for(let i=0;i<8;i++){const a=i*PI/4;ql.push([new T.ConeGeometry(.036,.14,5),M4(sin(a)*.17,1.0,cos(a)*.17)])}
 const queen=merge(ql);
 const king=merge([[lathe(base.concat([[.14,.2],[.1,.5],[.19,.62],[.12,.7],[.11,.8],[.2,.96],[.19,1.02],[.09,1.04],[0,1.04]]),12),null],[bxg(.05,.26,.05),M4(0,1.17,0)],[bxg(.17,.05,.05),M4(0,1.2,0)]]);
 return{pawn,rook,knight:knightGeo(false),bishop,queen,king}}
function knightShape(){const s=new T.Shape();s.moveTo(-.17,.1);s.lineTo(-.15,.34);s.quadraticCurveTo(-.17,.56,-.08,.7);s.lineTo(-.06,.84);s.lineTo(.02,.76);s.quadraticCurveTo(.05,.84,.09,.76);s.lineTo(.12,.66);s.quadraticCurveTo(.2,.58,.31,.5);s.quadraticCurveTo(.34,.42,.27,.39);s.lineTo(.17,.42);s.quadraticCurveTo(.1,.38,.14,.3);s.quadraticCurveTo(.2,.2,.19,.1);s.closePath();return s}
function knightGeo(hi){const e=new T.ExtrudeGeometry(knightShape(),{depth:hi?.2:.14,bevelEnabled:true,bevelThickness:hi?.05:.02,bevelSize:hi?.04:.02,bevelSegments:hi?3:1,curveSegments:hi?10:5});e.translate(0,.06,hi?-.1:-.07);
 const baseG=lathe([[0,0],[.22,0],[.24,.03],[.24,.08],[.18,.12],[.15,.14],[0,.14]],hi?20:10);return merge([[e,null],[baseG,null]])}

/* ---------- chairs ---------- */
function chairGeos(){ // faces -z, back at +z. seat top = SEAT_Y
 const body=[[bxg(1.8,.34,1.8),M4(0,SEAT_Y-.17-.02,0)],[bxg(1.7,1.6,.28),M4(0,SEAT_Y+.95,.86)]];
 const bm=new T.Matrix4().makeRotationX(-.12);body[1][1]=M4(0,SEAT_Y+.95,.9).multiply(bm);
 const fr=[];[[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]].forEach(p=>fr.push([new T.CylinderGeometry(.07,.05,SEAT_Y-.3,6),M4(p[0],(SEAT_Y-.3)/2,p[1])]));
 fr.push([bxg(1.9,.1,1.9),M4(0,SEAT_Y-.36,0)],[bxg(.1,1.9,.1),M4(.88,SEAT_Y+.9,.92)],[bxg(.1,1.9,.1),M4(-.88,SEAT_Y+.9,.92)],[bxg(1.85,.1,.1),M4(0,SEAT_Y+1.85,.97)]);
 return{body:merge(body),frame:merge(fr)}}

/* ---------- table: pedestal + top ---------- */
function tableGeos(){
 const ped=lathe([[0,0],[1.7,0],[1.7,.12],[1.5,.2],[.9,.28],[.62,.5],[.5,1.0],[.5,1.7],[.8,1.95],[1.3,2.1],[1.4,2.17]],20);
 const top=merge([[bxg(5.8,.28,5.8),M4(0,TOP_Y-.14,0)]]);
 const trim=[];[[0,1],[0,-1]].forEach(q=>trim.push([bxg(5.9,.1,.12),M4(0,TOP_Y-.14,q[1]*2.95)]));[1,-1].forEach(s=>trim.push([bxg(.12,.1,5.9),M4(s*2.95,TOP_Y-.14,0)]));
 trim.push([lathe([[1.72,.0],[1.72,.1],[1.55,.2],[1.5,.2]],20),null]);
 return{ped:merge([[ped,null]]),top,trim:merge(trim)}}

/* ---------- column / chandelier / sofa ---------- */
function columnGeo(){const L=[[lathe([[0,0],[2.0,0],[2.0,.5],[1.6,.7],[1.35,1.0],[1.15,1.4],[1.1,2.0]],14),null],[lathe([[1.1,2],[1.0,6],[.95,H-8],[1.05,H-7]].map(p=>[p[0],p[1]]),14),null]];
 for(let i=0;i<8;i++){const a=i*PI/4;L.push([new T.CylinderGeometry(.13,.13,H-12,5),M4(sin(a)*1.0,2+(H-12)/2,cos(a)*1.0)])}
 L.push([lathe([[1.05,H-7],[1.5,H-6.6],[1.55,H-6.2],[1.9,H-5.6],[2.3,H-5.2],[2.3,H-4.6],[0,H-4.6]],14),null]);return merge(L)}
function chandelierGeos(){const ring=[],cry=[];[[5.2,1],[3.4,.8],[1.8,.6]].forEach((r,i)=>{ring.push([new T.TorusGeometry(r[0],.14,6,28),M4(0,-i*.7,0).multiply(new T.Matrix4().makeRotationX(PI/2))]);
  const n=[20,14,8][i];for(let k=0;k<n;k++){const a=k/n*PI*2,x=sin(a)*r[0],z=cos(a)*r[0];ring.push([new T.CylinderGeometry(.05,.05,.7,5),M4(x,-i*.7+.4,z)]);cry.push([new T.ConeGeometry(.18,.9,5),M4(x,-i*.7-.5,z).multiply(new T.Matrix4().makeRotationX(PI))]);cry.push([new T.SphereGeometry(.13,6,5),M4(x,-i*.7+.85,z)])}});
 for(let k=0;k<4;k++){const a=k*PI/2;ring.push([new T.CylinderGeometry(.06,.06,3.4,4),M4(sin(a)*.9,1.6,cos(a)*.9)])}
 ring.push([new T.CylinderGeometry(.5,.5,.5,10),M4(0,3.3,0)]);return{ring:merge(ring),cry:merge(cry)}}
function sofaGeos(){const b=[[bxg(6.4,1.0,2.6),M4(0,.5,0)],[bxg(6.4,1.8,.7),M4(0,1.3,1.1)],[bxg(.7,1.5,2.6),M4(-3.2,.95,0)],[bxg(.7,1.5,2.6),M4(3.2,.95,0)]];
 const f=[[bxg(6.6,.12,2.8),M4(0,.06,0)],[bxg(.1,.1,.1),M4(3.1,0,1.2)]];return{body:merge(b),frame:merge(f)}}
function giantKingGeo(){const pr=[[0,0],[5.4,0],[5.4,.6],[4.6,1.0],[3.2,1.6],[2.5,3.2],[1.95,6],[1.8,9],[2.1,11.2],[3.5,12],[3.6,12.5],[2.4,13.1],[1.95,14],[2.2,15.2],[2.9,16.1],[3.1,17.4],[2.7,18.6],[1.7,19.4],[.6,19.8],[0,19.9]];
 const L=[[lathe(pr,28),null]];[1.2,4.4,12.4,16.4].forEach(y=>L.push([new T.TorusGeometry(y<10?(y<2?4.6:2.5-(y-4.4)*.05):(y<14?3.4:3.0),.22,6,28),M4(0,y,0).multiply(new T.Matrix4().makeRotationX(PI/2))]));
 L.push([bxg(.8,3.6,.8),M4(0,21.6,0)],[bxg(2.6,.8,.8),M4(0,22.2,0)],[new T.SphereGeometry(.7,10,8),M4(0,19.9,0)]);
 for(let i=0;i<10;i++){const a=i*PI/5;L.push([new T.ConeGeometry(.28,1.0,5),M4(sin(a)*2.6,17.9,cos(a)*2.6)])}
 return merge(L)}
function giantQueen(){const body=lathe([[0,0],[4.2,0],[4.2,.5],[3.4,.9],[2.2,1.5],[1.7,3.5],[1.45,6.5],[1.6,8.5],[2.6,9.3],[2.7,9.8],[1.8,10.4],[1.5,11.4],[2.3,12.6],[3.1,14.2],[3.0,14.8],[1.6,15.2],[0,15.2]],26);
 const trim=[];[.9,9.4,14.8].forEach((y,i)=>trim.push([new T.TorusGeometry([3.6,2.7,3.0][i],.16,6,26),M4(0,y,0).multiply(new T.Matrix4().makeRotationX(PI/2))]));
 for(let i=0;i<12;i++){const a=i*PI/6;trim.push([new T.ConeGeometry(.22,1.3,5),M4(sin(a)*2.9,15.6,cos(a)*2.9)],[new T.SphereGeometry(.22,6,5),M4(sin(a)*2.9,16.4,cos(a)*2.9)])}
 trim.push([new T.SphereGeometry(.8,10,8),M4(0,15.8,0)]);return{body:G(body),trim:merge(trim)}}
/* ---------- procedural textures ---------- */
const FONT='"Orbitron","Rajdhani",system-ui,sans-serif',SERIF='Georgia,"Times New Roman",serif',GLYPH='"Noto Sans Symbols 2","Segoe UI Symbol","DejaVu Sans","Apple Symbols",serif';
const GOLD_S='#d9a83a';
let LOGO=null;const logoWaiters=[];
function getLogo(){if(LOGO)return LOGO;const el=document.getElementById('logoimg');LOGO=(el&&el.complete&&el.naturalWidth)?el:null;return LOGO}
function withLogo(tex,draw){const go=()=>{draw();tex.needsUpdate=true};if(getLogo())go();else{const src=window.ALPHA_LOGO_URL;if(!src)return;const im=new Image();im.onload=()=>{LOGO=im;if(own)go()};im.src=src}}
function marbleVeins(g,w,h,n,gold){for(let i=0;i<n;i++){let x=rnd()*w,y=rnd()*h,a=rnd()*6.28;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(rnd()-.5)*1.3;x+=cos(a)*(w*.05+rnd()*w*.06);y+=sin(a)*(w*.05+rnd()*w*.06);g.lineTo(x,y)}
  g.strokeStyle=gold&&rnd()<.3?'rgba(217,168,58,'+(.1+rnd()*.12)+')':'rgba(210,210,225,'+(.04+rnd()*.09)+')';g.lineWidth=.5+rnd()*1.6;g.stroke()}}
function floorTex(){return cvTex(2048,2048,(g,W,Hh)=>{
 g.fillStyle='#0a0a0f';g.fillRect(0,0,W,Hh);marbleVeins(g,W,Hh,170,true);
 g.save();g.scale(W/100,Hh/84);g.translate(50,62);g.lineJoin='round';
 const gl=(a,w)=>{g.strokeStyle='rgba(217,168,58,'+a+')';g.lineWidth=w};
 // grid of large marble slabs in lobby + hall
 gl(.22,.07);for(let x=-48;x<=48;x+=12){g.beginPath();g.moveTo(x,-34);g.lineTo(x,20);g.stroke()}for(let z=-34;z<=20;z+=12){g.beginPath();g.moveTo(-48,z);g.lineTo(48,z);g.stroke()}
 // lobby panel + border
 gl(.7,.18);g.strokeRect(-46,7,92,13);gl(.4,.07);g.strokeRect(-45,8,90,11);
 // threshold line
 gl(.6,.2);g.beginPath();g.moveTo(-50,5.5);g.lineTo(50,5.5);g.stroke();
 // central medallion (checker ring + star)
 const cx=0,cz=-14;for(let i=0;i<40;i++){const a0=i/40*PI*2,a1=(i+1)/40*PI*2;g.beginPath();g.arc(cx,cz,15,a0,a1);g.arc(cx,cz,12.2,a1,a0,true);g.closePath();g.fillStyle=i%2?'rgba(30,30,38,.95)':'rgba(190,181,160,.82)';g.fill()}
 gl(.85,.22);[15.2,12,6.5,1.5].forEach(r=>{g.beginPath();g.arc(cx,cz,r,0,PI*2);g.stroke()});gl(.4,.1);
 for(let i=0;i<16;i++){const a=i*PI/8;g.beginPath();g.moveTo(cx+cos(a)*1.5,cz+sin(a)*1.5);g.lineTo(cx+cos(a)*(i%2?9:12),cz+sin(a)*(i%2?9:12));g.stroke()}
 // aisle carpet to stage
 g.fillStyle='rgba(90,10,18,.92)';g.fillRect(-2.6,-40,5.2,14.5);gl(.85,.12);g.strokeRect(-2.6,-40,5.2,14.5);
 // arena apron
 g.fillStyle='rgba(8,8,14,.9)';g.beginPath();g.arc(0,-49,23,0,PI*2);g.fill();gl(.8,.2);g.beginPath();g.arc(0,-49,22.6,0,PI*2);g.stroke();gl(.35,.08);g.beginPath();g.arc(0,-49,19.5,0,PI*2);g.stroke();
 // VIP floor: black with gold diamond lattice
 g.save();g.beginPath();g.rect(24,-62,26,28);g.clip();g.fillStyle='#07060a';g.fillRect(24,-62,26,28);gl(.28,.07);for(let k=-60;k<60;k+=4){g.beginPath();g.moveTo(24,-62+k);g.lineTo(50,-36+k);g.moveTo(24,-36-k);g.lineTo(50,-62-k);g.stroke()}g.restore();gl(.9,.22);g.strokeRect(24.4,-61.6,25.2,27.2);
 // training room: warm herringbone parquet
 g.save();g.beginPath();g.rect(-50,-62,26,28);g.clip();g.fillStyle='#24160d';g.fillRect(-50,-62,26,28);for(let x=-50;x<-24;x+=1.6)for(let z=-62;z<-34;z+=1.6){g.fillStyle=((x*7+z*3)|0)%2?'rgba(96,58,30,.55)':'rgba(60,34,18,.6)';const v=((x/1.6+z/1.6)|0)&1;if(v)g.fillRect(x,z,1.5,.7);else g.fillRect(x,z,.7,1.5)}g.restore();gl(.85,.2);g.strokeRect(-49.6,-61.6,25.2,27.2);
 g.restore()},false)}
function panelTex(){return cvTex(512,512,(g,w,h)=>{g.fillStyle='#14141a';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#1b1b23');gr.addColorStop(.5,'#202029');gr.addColorStop(1,'#1b1b23');g.fillStyle=gr;g.fillRect(40,30,w-80,h-60);
 g.strokeStyle='rgba(217,168,58,.85)';g.lineWidth=3;g.strokeRect(40,30,w-80,h-60);g.strokeStyle='rgba(217,168,58,.35)';g.lineWidth=1.5;g.strokeRect(54,44,w-108,h-88);
 g.fillStyle='rgba(217,168,58,.9)';g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,10,w,4);g.fillRect(0,h-14,w,4)},true)}
function ceilTex(){return cvTex(512,512,(g,w,h)=>{g.fillStyle='#0d0d12';g.fillRect(0,0,w,h);g.fillStyle='#17171e';g.fillRect(24,24,w-48,h-48);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.strokeStyle='rgba(217,168,58,.35)';g.lineWidth=2;g.strokeRect(46,46,w-92,h-92);g.beginPath();g.arc(w/2,h/2,70,0,6.3);g.stroke()},true)}
function windowTex(){return cvTex(256,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#060a1c');gr.addColorStop(.6,'#142046');gr.addColorStop(1,'#2a3566');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+(.2+rnd()*.5)+')';g.fillRect(rnd()*w,rnd()*h*.45,1.5,1.5)}
 for(let i=0;i<14;i++){const bw=14+rnd()*26,bh=60+rnd()*200,x=i*(w/13)-8;g.fillStyle='#0a0d22';g.fillRect(x,h-bh,bw,bh);for(let k=0;k<26;k++){if(rnd()<.45){g.fillStyle=rnd()<.7?'rgba(255,210,140,.75)':'rgba(140,190,255,.7)';g.fillRect(x+3+rnd()*(bw-8),h-bh+6+rnd()*(bh-12),2.5,2.5)}}}})}
function boardTex(kind){const S=1024,B=64,Q=112;return cvTex(S,S,g=>{
 const wood=kind==='wood';g.fillStyle=wood?'#2e1b0e':'#0b0b0f';g.fillRect(0,0,S,S);
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const x=B+c*Q,y=B+r*Q,dark=(c+r)%2===1;
  if(wood){g.fillStyle=dark?'#6a3f20':'#dcb97c';g.fillRect(x,y,Q,Q);for(let k=0;k<9;k++){g.strokeStyle=dark?'rgba(30,14,4,.28)':'rgba(120,80,30,.22)';g.lineWidth=1;g.beginPath();const yy=y+rnd()*Q;g.moveTo(x,yy);g.bezierCurveTo(x+Q*.3,yy+(rnd()-.5)*8,x+Q*.6,yy+(rnd()-.5)*8,x+Q,yy+(rnd()-.5)*6);g.stroke()}}
  else{g.fillStyle=dark?'#17171d':'#e9e4d8';g.fillRect(x,y,Q,Q);g.strokeStyle=dark?'rgba(217,168,58,.22)':'rgba(120,110,100,.3)';g.lineWidth=1.2;for(let k=0;k<3;k++){g.beginPath();g.moveTo(x+rnd()*Q,y);g.lineTo(x+rnd()*Q,y+Q);g.stroke()}}}
 g.strokeStyle=GOLD_S;g.lineWidth=4;g.strokeRect(B-2,B-2,8*Q+4,8*Q+4);g.lineWidth=2;g.strokeRect(14,14,S-28,S-28);
 g.fillStyle=GOLD_S;g.font='700 30px '+SERIF;g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<8;i++){const L='abcdefgh'[i];g.fillText(L,B+i*Q+Q/2,S-B/2+1);g.fillText(L,B+i*Q+Q/2,B/2)}for(let i=0;i<8;i++){g.fillText(String(8-i),B/2,B+i*Q+Q/2);g.fillText(String(8-i),S-B/2,B+i*Q+Q/2)}})}
function screenTex(w,h,draw){const t=cvTex(w,h,(g)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#05060f');gr.addColorStop(1,'#0c1330');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=Math.max(3,w/200);g.strokeRect(6,6,w-12,h-12);draw(g,w,h)});return t}
function txt(g,s,x,y,sz,col,font){g.fillStyle=col||'#fff';g.font='800 '+sz+'px '+(font||FONT);g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function drawLogoOn(g,x,y,w,h){const L=getLogo();if(L)g.drawImage(L,x,y,w,h)}
function welcomeScreen(ann){const t=screenTex(1024,512,(g,w,h)=>{});t.userData.ann=ann;const draw=()=>{const ann=t.userData.ann,c=t.userData.canvas,g=c.getContext('2d'),w=1024,h=512;g.clearRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#05060f');gr.addColorStop(1,'#0c1330');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(217,168,58,.9)';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);
  drawLogoOn(g,28,36,300,200);txt(g,'ALPHA MULTI',640,76,54,GOLD_S);txt(g,'CHESS CLUB',640,134,64,'#fff');txt(g,'Welcome. Think. Move. Win.',640,190,26,'#cfd6ff','Rajdhani,system-ui');
  g.strokeStyle='rgba(217,168,58,.5)';g.lineWidth=2;g.beginPath();g.moveTo(40,262);g.lineTo(984,262);g.stroke();
  g.textAlign='left';ann.slice(0,3).forEach((a,i)=>{g.fillStyle=GOLD_S;g.font='800 26px '+FONT;g.fillText(a[0],48,300+i*64);g.fillStyle='#e7ecff';g.font='700 24px Rajdhani,system-ui';g.fillText(a[1],48,330+i*64)})};
 t.userData.redraw=()=>{draw();t.needsUpdate=true};draw();withLogo(t,draw);return t}
function artTex(kind){return cvTex(512,640,(g,w,h)=>{g.fillStyle='#0c0c11';g.fillRect(0,0,w,h);const gr=g.createRadialGradient(w/2,h*.45,20,w/2,h*.45,w*.7);gr.addColorStop(0,'#2b2418');gr.addColorStop(1,'#0c0c11');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle=GOLD_S;g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.lineWidth=2;g.strokeRect(30,30,w-60,h-60);g.save();g.translate(w/2,h*.48);g.shadowColor='rgba(217,168,58,.8)';g.shadowBlur=18;g.fillStyle='#e8c15a';g.strokeStyle='#fff3c8';g.lineWidth=3;
 if(kind==='knight'){g.scale(520,-520);g.translate(0,-.45);g.beginPath();g.moveTo(-.17,.1);g.lineTo(-.15,.34);g.quadraticCurveTo(-.17,.56,-.08,.7);g.lineTo(-.06,.84);g.lineTo(.02,.76);g.quadraticCurveTo(.05,.84,.09,.76);g.lineTo(.12,.66);g.quadraticCurveTo(.2,.58,.31,.5);g.quadraticCurveTo(.34,.42,.27,.39);g.lineTo(.17,.42);g.quadraticCurveTo(.1,.38,.14,.3);g.quadraticCurveTo(.2,.2,.19,.1);g.closePath();g.fill();g.fillRect(-.24,.0,.5,.1);g.fillRect(-.28,-.06,.58,.06)}
 else if(kind==='crown'){g.scale(1,1);g.beginPath();g.moveTo(-150,80);g.lineTo(-170,-70);g.lineTo(-85,0);g.lineTo(0,-110);g.lineTo(85,0);g.lineTo(170,-70);g.lineTo(150,80);g.closePath();g.fill();g.fillRect(-160,96,320,34)}
 else{g.font='360px '+GLYPH;g.textAlign='center';g.textBaseline='middle';g.fillText(kind==='queen'?'\u265B':kind==='rook'?'\u265C':'\u265A',0,0)}
 g.restore();txt(g,kind==='knight'?'STRATEGY':kind==='crown'?'PRESTIGE':kind==='queen'?'POWER':kind==='rook'?'FOUNDATION':'LEGACY',w/2,h-70,34,GOLD_S)})}
function diagramTex(){return cvTex(512,640,(g,w,h)=>{g.fillStyle='#0d0f16';g.fillRect(0,0,w,h);g.strokeStyle=GOLD_S;g.lineWidth=5;g.strokeRect(10,10,w-20,h-20);txt(g,'ITALIAN GAME',w/2,52,34,GOLD_S);txt(g,'1.e4 e5 2.Nf3 Nc6 3.Bc4',w/2,92,22,'#dfe6ff','Rajdhani,system-ui');
 const s=52,ox=48,oy=122;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#5b6d94':'#d9dfee';g.fillRect(ox+c*s,oy+r*s,s,s)}
 const P={e4:'\u2659',f3:'\u2658',c4:'\u2657',a2:'\u2659',b2:'\u2659',c2:'\u2659',d2:'\u2659',f2:'\u2659',g2:'\u2659',h2:'\u2659',a1:'\u2656',b1:'\u2658',c1:'\u2657',d1:'\u2655',e1:'\u2654',h1:'\u2656',
  a7:'\u265F',b7:'\u265F',c7:'\u265F',d7:'\u265F',e5:'\u265F',f7:'\u265F',g7:'\u265F',h7:'\u265F',a8:'\u265C',c8:'\u265D',d8:'\u265B',e8:'\u265A',f8:'\u265D',g8:'\u265E',h8:'\u265C',c6:'\u265E'};
 g.font='40px '+GLYPH;g.textAlign='center';g.textBaseline='middle';for(const k in P){const c='abcdefgh'.indexOf(k[0]),r=8-+k[1];g.fillStyle=P[k].charCodeAt(0)<0x265a?'#fff':'#0b0b10';g.strokeStyle=P[k].charCodeAt(0)<0x265a?'#222':'#ddd';g.lineWidth=1;g.fillText(P[k],ox+c*s+s/2,oy+r*s+s/2+2)}
 txt(g,'TRAINING DIAGRAM',w/2,h-56,22,'#9fb0e8')})}
function analysisScreen(){return screenTex(1024,512,(g,w,h)=>{txt(g,'ANALYSIS BOARD',w/2,54,44,GOLD_S);g.fillStyle='#10162e';g.fillRect(60,100,300,300);const s=300/8;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#34406a':'#c9d0e6';g.fillRect(60+c*s,100+r*s,s,s)}
 g.fillStyle='#0a0e22';g.fillRect(400,100,40,300);g.fillStyle='#e7ecff';g.fillRect(400,250,40,150);txt(g,'ENGINE: NOT CONNECTED',720,150,30,'#cfd6ff');txt(g,'Review and training tools',720,210,26,'#9fb0e8','Rajdhani,system-ui');txt(g,'appear here when the chess service is linked.',720,250,24,'#9fb0e8','Rajdhani,system-ui');
 for(let i=0;i<4;i++){g.fillStyle='rgba(217,168,58,.25)';g.fillRect(470,300+i*26,500,16)}})}
function arenaScreen(){return screenTex(1024,512,(g,w,h)=>{txt(g,'ALPHA MULTI CHAMPIONSHIP',w/2,70,54,GOLD_S);const s=230,ox=w/2-s/2,oy=130;for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(c+r)%2?'#2a3566':'#cfd6ee';g.fillRect(ox+c*s/8,oy+r*s/8,s/8,s/8)}
 txt(g,'NO MATCH IN PROGRESS',w/2,400,38,'#fff');txt(g,'Live games from the championship table will be shown here',w/2,448,24,'#9fb0e8','Rajdhani,system-ui')})}
function emblemTex(){const t=cvTex(512,342,()=>{});const draw=()=>{const g=t.userData.canvas.getContext('2d');g.clearRect(0,0,512,342);const L=getLogo();if(L)g.drawImage(L,0,0,512,342)};t.userData.redraw=()=>{draw();t.needsUpdate=true};withLogo(t,draw);return t}
/* ---------- layout data (pure data, no THREE) : table registry & integration points ---------- */
const STAGE={x:0,z:-49,r:11};
const MODES={casual:['quick','friend','private','practice'],vip:['friend','private','quick'],train:['practice','friend'],champ:['tournament']};
function defineTables(){
 const L=[],add=(zone,group,n,x,z,rot)=>{const y0=zone==='champ'?STAGE_H:0,s=sin(rot),c=cos(rot);
  const seat=(sg)=>{const k=sg*CHAIR_D,cx=x+s*k,cz=z+c*k,ou=[s*sg,c*sg];return{chair:{x:cx,y:y0,z:cz},player:{x:cx+ou[0]*.1,y:y0,z:cz+ou[1]*.1},face:sg>0?rot+PI:rot,stand:{x:cx+ou[0]*2.6,y:y0,z:cz+ou[1]*2.6},
    camera:{pos:{x:cx+ou[0]*5.2,y:y0+7.8,z:cz+ou[1]*5.2},target:{x,y:y0+TOP_Y,z}}}};
  L.push({id:'CC-'+({casual:'CAS',vip:'VIP',train:'TRN',champ:'CHM'})[zone]+'-'+String(n).padStart(2,'0'),zone,group,position:{x,y:y0,z},rotationY:rot,
   interaction:{x,z,radius:6.3,prompt:zone==='train'?'PRACTICE CHESS':zone==='champ'?'JOIN TOURNAMENT':'PLAY CHESS'},
   seats:{white:seat(1),black:seat(-1)},
   board:{center:{x,y:y0+TOP_Y,z},rotationY:rot,files:8,ranks:8,squareSize:SQ,size:SQ*8,whiteSide:'seat.white'},
   entryTypes:MODES[zone],status:'free'})};
 [[-30,-4],[-42,-4],[-30,-20],[-42,-20]].forEach((p,i)=>add('casual','casL',i+1,p[0],p[1],0));
 [[30,-4],[42,-4],[30,-20],[42,-20]].forEach((p,i)=>add('casual','casR',i+5,p[0],p[1],0));
 [[32,-43],[42,-43],[32,-54],[42,-54]].forEach((p,i)=>add('vip','vip',i+1,p[0],p[1],0));
 [[-31,-40],[-43,-40],[-31,-48],[-43,-48],[-31,-56],[-43,-56]].forEach((p,i)=>add('train','train',i+1,p[0],p[1],PI/2));
 add('champ','champ',1,STAGE.x,STAGE.z,0);
 return L}
const TABLE_DEFS=defineTables();
const GROUPS={casL:{x:-36,z:-12,r:52},casR:{x:36,z:-12,r:52},vip:{x:37,z:-48,r:42},train:{x:-37,z:-48,r:42},champ:{x:0,z:-49,r:75}};
const AUDIO_EMITTERS=[{id:'ambient-music-lobby',type:'music',x:0,y:22,z:12,radius:70},{id:'hall-room-tone',type:'ambience',x:0,y:12,z:-14,radius:80},{id:'arena-audience',type:'crowd',x:0,y:8,z:-49,radius:34},
 {id:'vip-lounge-music',type:'music',x:37,y:12,z:-48,radius:26},{id:'training-room-quiet',type:'ambience',x:-37,y:10,z:-48,radius:26},{id:'entrance-door-chime',type:'sfx',x:0,y:8,z:22,radius:20},
 {id:'footsteps-marble',type:'sfx',x:0,y:0,z:0,radius:0,note:'follows player; wood variant in training room'},{id:'chair-move',type:'sfx',x:0,y:0,z:0,radius:0,note:'plays at seat position on sit/stand'}];

/* ---------- build ---------- */
function build(b){
 own=newOwn();
 const sc=new T.Scene();sc.background=new T.Color(0x07070b);
 const I={scene:sc,b,custom:true,w:50,tables:[],spin:[],door:null,st:'walk',own,tableDefs:TABLE_DEFS.map(t=>JSON.parse(JSON.stringify(t))),groups:{},colC:[],colA:[],gateBox:null,vipOpen:false,points:[],doorT:0,env:null,cur:null,time:0};
 const A=(o)=>(sc.add(o),o),mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);return A(o)};
 /* materials */
 const gold=std(0xd9a83a,{metalness:.8,roughness:.32,emissive:0x2a1c04,emissiveIntensity:.7}),silver=std(0xd8dce6,{metalness:.85,roughness:.3,emissive:0x10121a,emissiveIntensity:.5}),
  bmarble=std(0x0e0e13,{roughness:.16,metalness:.25}),leather=std(0x17110f,{roughness:.5,metalness:.05}),walnut=std(0x3a2214,{roughness:.4,metalness:.05}),
  glass=MT(new T.MeshStandardMaterial({color:0x9fc0e0,roughness:.05,metalness:.3,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide})),
  warm=bas(0xffdca0),crystal=bas(0xfff1cf);
 const envMats=[gold,silver,bmarble,leather,walnut];
 /* lights (6 total) */
 A(new T.HemisphereLight(0xfff0d8,0x1a1a24,.95));
 const lt=(c,i,d,x,y,z)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);A(l);return l};
 lt(0xffd08a,1.15,60,0,16,13);lt(0xffe2b0,1.5,95,0,24,-14);lt(0xffc47a,.95,42,37,14,-48);lt(0xfff0dc,.9,42,-37,14,-48);
 const sp=new T.SpotLight(0xdfe8ff,2.4,70,.62,.55,1.2);sp.position.set(0,32,-46);sp.target.position.set(0,STAGE_H,-49);A(sp);A(sp.target);
 /* floor */
 const fmat=std(0xffffff,{map:floorTex(),roughness:.22,metalness:.12});envMats.push(fmat);
 const fl=mesh(G(new T.PlaneGeometry(100,84)),fmat,0,0,-20);fl.rotation.x=-PI/2;
 /* shell */
 const pt=panelTex(),wmat=std(0xffffff,{map:pt,roughness:.5,metalness:.35}),wslab=(w,h,d,x,y,z,su,sv)=>{const g=G(uvScale(new T.BoxGeometry(w,h,d),su,sv));return mesh(g,wmat,x,y,z)};
 wslab(100,H,1,0,H/2,Z0-.5,10,2);wslab(1,H,84,X0-.5,H/2,-20,8.4,2);wslab(1,H,84,X1+.5,H/2,-20,8.4,2);wslab(44,H,1,-28,H/2,Z1+.5,4.4,2);wslab(44,H,1,28,H/2,Z1+.5,4.4,2);wslab(12,H-14,1,0,14+(H-14)/2,Z1+.5,1.2,1);
 const ceil=mesh(G(uvScale(new T.PlaneGeometry(100,84),10,8.4)),std(0xffffff,{map:ceilTex(),roughness:.7}),0,H,-20);ceil.rotation.x=PI/2;
 // cove light strips + gold cornice
 const cov=[[bxg(100,.3,.6),M4(0,H-1.4,Z0+.5)],[bxg(.6,.3,84),M4(X0+.5,H-1.4,-20)],[bxg(.6,.3,84),M4(X1-.5,H-1.4,-20)],[bxg(100,.3,.6),M4(0,H-1.4,Z1-.5)]];mesh(merge(cov),warm);
 const corn=[[bxg(100,.9,.9),M4(0,H-.5,Z0+.5)],[bxg(.9,.9,84),M4(X0+.5,H-.5,-20)],[bxg(.9,.9,84),M4(X1-.5,H-.5,-20)],[bxg(100,.9,.9),M4(0,H-.5,Z1-.5)],[bxg(100,.7,.5),M4(0,.35,Z0+.3)],[bxg(.5,.7,84),M4(X0+.3,.35,-20)],[bxg(.5,.7,84),M4(X1-.3,.35,-20)]];mesh(merge(corn),gold);
 // windows (night skyline, muted) + gold frames
 const wt=windowTex(),wm=bas(0xbfc8e8,{map:wt}),wf=[];const wz=[14,0,-14,-28,-42,-56];
 wz.forEach(z=>[-1,1].forEach(s=>{const x=s*49.4;const w=mesh(G(new T.PlaneGeometry(9,18)),wm,x,13,z);w.rotation.y=-s*PI/2;
  wf.push([bxg(.5,.5,9.6),M4(x,22.2,z)],[bxg(.5,.5,9.6),M4(x,3.9,z)],[bxg(.5,18.4,.4),M4(x,13,z-4.6)],[bxg(.5,18.4,.4),M4(x,13,z+4.6)],[bxg(.4,18,.2),M4(x,13,z)],[bxg(.4,.2,9),M4(x,13,z)])}));
 mesh(merge(wf),gold);
 // entrance doors
 const df=[[bxg(.9,14.4,1.4),M4(-6.4,7.2,Z1+.5)],[bxg(.9,14.4,1.4),M4(6.4,7.2,Z1+.5)],[bxg(13.8,.9,1.4),M4(0,14.2,Z1+.5)]];mesh(merge(df),std(0x0b0b0e,{metalness:.7,roughness:.35}));
 mesh(merge([[bxg(.25,14,1.5),M4(-5.9,7,Z1+.5)],[bxg(.25,14,1.5),M4(5.9,7,Z1+.5)],[bxg(12.2,.25,1.5),M4(0,13.8,Z1+.5)]]),gold);
 const dpg=G(new T.BoxGeometry(5.8,13.4,.16)),dpl=[];[-1,1].forEach(s=>{const d=new T.Group();d.position.set(s*2.95,6.9,Z1-.3);const p=new T.Mesh(dpg,glass);d.add(p);const fr=new T.Mesh(G(merge([[bxg(5.9,.3,.3),M4(0,6.6,0)],[bxg(5.9,.3,.3),M4(0,-6.6,0)],[bxg(.3,13.4,.3),M4(-2.8,0,0)],[bxg(.3,13.4,.3),M4(2.8,0,0)]])),gold);d.add(fr);A(d);dpl.push({g:d,s});});I.doorPanels=dpl;
 const out=mesh(G(new T.PlaneGeometry(60,40)),bas(0x30385c,{map:wt}),0,16,Z1+14);out.rotation.y=PI;
 /* columns */
 const cg=G(columnGeo()),cpos=[];[2,-10,-22,-34].forEach(z=>[-21,21].forEach(x=>{cpos.push(mat(x,0,z,0,1));I.colC.push([x,z,2.4])}));[[-34,17],[34,17],[-46,17],[46,17]].forEach(p=>{cpos.push(mat(p[0],0,p[1],0,.9));I.colC.push([p[0],p[1],2.2])});
 A(instanced(cg,gold,cpos));
 /* chandeliers */
 const ch=chandelierGeos(),CH=[[0,30,-14,1.9],[0,29,13,1.1],[-36,29,-12,1],[36,29,-12,1],[37,27,-48,.9],[-37,26,-48,.7]],chR=[],chC=[],chain=[];
 CH.forEach(c=>{chR.push([ch.ring,M4(c[0],c[1],c[2],0,c[3])]);chC.push([ch.cry,M4(c[0],c[1],c[2],0,c[3])]);for(let k=0;k<3;k++){const a=k*2.094+.5,rr=1.0*c[3];chain.push([new T.CylinderGeometry(.06,.06,H-c[1],4),M4(c[0]+sin(a)*rr,c[1]+(H-c[1])/2,c[2]+cos(a)*rr)])}});
 mesh(merge(chR),gold);mesh(merge(chC),crystal);mesh(merge(chain),gold);
 // recessed lights
 const rg=G(new T.CircleGeometry(.8,10));rg.rotateX(PI/2);const rl=[];[-42,-28,-14,0,14,28,42].forEach(x=>[18,6,-6,-18,-30].forEach(z=>rl.push(mat(x,H-.06,z,0,1))));A(instanced(rg,bas(0xfff0d0),rl));
 /* reception */
 const rc={x:0,z:4},rs=new T.Shape(),R1=7.6,R0=5.6,a0=-150*PI/180,a1=-30*PI/180;rs.absarc(0,0,R1,a0,a1,false);rs.absarc(0,0,R0,a1,a0,true);rs.closePath();
 const dg=G(new T.ExtrudeGeometry(rs,{depth:3.6,bevelEnabled:false,curveSegments:24}));const desk=mesh(dg,bmarble,rc.x,0,rc.z);desk.rotation.x=-PI/2;
 const ts=new T.Shape();ts.absarc(0,0,R1+.1,a0,a1,false);ts.absarc(0,0,R1-.35,a1,a0,true);ts.closePath();const tg=G(new T.ExtrudeGeometry(ts,{depth:.18,bevelEnabled:false,curveSegments:24}));const dt=mesh(tg,gold,rc.x,3.6,rc.z);dt.rotation.x=-PI/2;
 const us=new T.Shape();us.absarc(0,0,R1+.12,a0,a1,false);us.absarc(0,0,R1-.1,a1,a0,true);us.closePath();const ug=G(new T.ExtrudeGeometry(us,{depth:.22,bevelEnabled:false,curveSegments:24}));const ud=mesh(ug,warm,rc.x,.25,rc.z);ud.rotation.x=-PI/2;
 for(let a=-150;a<=-30;a+=10){const r=a*PI/180;I.colC.push([rc.x+cos(r)*6.6,rc.z-sin(r)*6.6,1.9])}
 const emb=emblemTex(),empl=(w,h,x,y,z,ry)=>{const m=new T.Mesh(G(new T.PlaneGeometry(w,h)),bas(0xffffff,{map:emb,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);return m};
 empl(4.6,3.07,0,2.2,rc.z+R1+.02,0);                       // gold emblem on desk front
 empl(14,9.3,0,25,Z1-.12,PI);empl(20,13.3,0,26,Z0+.15,0);  // big wall emblems
 // hanging welcome displays behind the desk
 const ws=welcomeScreen([['TODAY','Welcome to the Alpha Multi Chess Club'],['TOURNAMENTS','Schedule appears here when the event service is live'],['FEATURED PLAYERS','Leaderboard feed not connected yet']]);I.welcome=ws;
 const sg=(w,h,tex,x,y,z,ry)=>{const m=new T.Mesh(G(new T.PlaneGeometry(w,h)),bas(0xffffff,{map:tex}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);const f=new T.Mesh(G(merge([[bxg(w+.5,.35,.4),M4(0,h/2+.1,-.25)],[bxg(w+.5,.35,.4),M4(0,-h/2-.1,-.25)],[bxg(.35,h+.5,.4),M4(-w/2-.1,0,-.25)],[bxg(.35,h+.5,.4),M4(w/2+.1,0,-.25)],[bxg(w,h,.3),M4(0,0,-.2)]])),std(0x0b0b0e,{metalness:.6,roughness:.4}));f.position.set(x,y,z);f.rotation.y=ry||0;A(f);return m};
 sg(14,7,ws,0,17,0,0);
 sg(7,7,screenTex(512,512,(g,w,h)=>{txt(g,'TOURNAMENTS',w/2,60,38,GOLD_S);txt(g,'Event schedule',w/2,200,30,'#e7ecff','Rajdhani,system-ui');txt(g,'is shown here once the',w/2,250,28,'#9fb0e8','Rajdhani,system-ui');txt(g,'tournament service is live.',w/2,290,28,'#9fb0e8','Rajdhani,system-ui')}),-11,17,0,0);
 sg(7,7,screenTex(512,512,(g,w,h)=>{txt(g,'FEATURED PLAYERS',w/2,60,34,GOLD_S);txt(g,'Top players appear here',w/2,200,30,'#e7ecff','Rajdhani,system-ui');txt(g,'when rankings are',w/2,250,28,'#9fb0e8','Rajdhani,system-ui');txt(g,'connected.',w/2,290,28,'#9fb0e8','Rajdhani,system-ui')}),11,17,0,0);
 for(let i=-1;i<=1;i+=2)mesh(G(new T.CylinderGeometry(.06,.06,H-20,4)),gold,i*7.6,(H+20)/2,0);
 /* sculptures */
 const kg=G(giantKingGeo());
 const ped=(r,h,x,z,y)=>mesh(G(new T.CylinderGeometry(r,r*1.06,h,28)),bmarble,x,(y||0)+h/2,z);
 ped(8.6,.6,0,-14);ped(7.3,.6,0,-14,.6);ped(6.2,1.2,0,-14,1.2);mesh(G(new T.TorusGeometry(8.6,.16,6,40)),gold,0,.62,-14).rotation.x=PI/2;mesh(G(new T.TorusGeometry(6.2,.16,6,40)),gold,0,2.42,-14).rotation.x=PI/2;
 mesh(kg,gold,0,2.4,-14);I.colC.push([0,-14,9.0]);
 const small=[[-16,16],[16,16]];small.forEach(p=>{ped(2.1,2.4,p[0],p[1]);mesh(G(new T.TorusGeometry(2.1,.1,6,20)),gold,p[0],2.4,p[1]).rotation.x=PI/2;const k=new T.Mesh(kg,gold);k.position.set(p[0],2.4,p[1]);k.scale.setScalar(.42);A(k);I.colC.push([p[0],p[1],2.6])});
 const gq=giantQueen();ped(5,1,-15.5,-33.5);const q=mesh(gq.body,bmarble,-15.5,1,-33.5);const qt=mesh(gq.trim,gold,-15.5,1,-33.5);I.colC.push([-15.5,-33.5,5.2]);
 const kn=G(knightGeo(true));[[-17,0,0],[17,0,PI]].forEach(p=>{ped(3.2,1.6,p[0],p[1]);const k=new T.Mesh(kn,silver);k.position.set(p[0],1.6,p[1]);k.rotation.y=p[2];k.scale.setScalar(13);A(k);I.colC.push([p[0],p[1],3.4])});
 /* display cases with large pieces */
 const PG=pieceGeos();own.pg=PG;Object.values(PG).forEach(G);
 const cases=[[-38,15,'queen'],[38,15,'rook'],[-47,10,'knight'],[47,10,'bishop'],[-47,-12,'king'],[47,-12,'queen'],[-47,-28,'rook'],[47,-28,'knight']],cgl=G(new T.BoxGeometry(4,9.5,4));
 cases.forEach(c=>{const wall=Math.abs(c[0])>40;mesh(G(new T.CylinderGeometry(1.8,2,1.6,16)),bmarble,c[0],.8,c[1]);const pcs=new T.Mesh(PG[c[2]],c[2]==='rook'||c[2]==='bishop'?silver:gold);pcs.position.set(c[0],1.6,c[1]);pcs.scale.setScalar(5.2);if(c[2]==='knight')pcs.rotation.y=c[0]<0?0:PI;A(pcs);
  mesh(cgl,glass,c[0],5.4,c[1]);mesh(G(merge([[bxg(4.2,.3,4.2),M4(0,10.2,0)],[bxg(.2,9.4,.2),M4(-2,5.4,-2)],[bxg(.2,9.4,.2),M4(2,5.4,-2)],[bxg(.2,9.4,.2),M4(-2,5.4,2)],[bxg(.2,9.4,.2),M4(2,5.4,2)]])),gold,c[0],0,c[1]);I.colC.push([c[0],c[1],2.8])});
 /* wall artwork (front wall) */
 const arts=[['knight',-18],['crown',-30],['queen',-42],['rook',18],['king',30],['knight',42]];arts.forEach(a=>{const t=artTex(a[0]),m=new T.Mesh(G(new T.PlaneGeometry(7.5,9.4)),bas(0xffffff,{map:t}));m.position.set(a[1],12,Z1-.1);m.rotation.y=PI;A(m)});
 // gold frames for the art
 mesh(merge(arts.flatMap(a=>[[bxg(8.2,.35,.3),M4(a[1],17,Z1-.2)],[bxg(8.2,.35,.3),M4(a[1],7,Z1-.2)],[bxg(.35,10.4,.3),M4(a[1]-3.95,12,Z1-.2)],[bxg(.35,10.4,.3),M4(a[1]+3.95,12,Z1-.2)]])),gold);
 /* ---- area signs ---- */
 const sign2=(text,x,y,z,w,ry)=>{const t=cvTex(1024,160,(g,ww,hh)=>{g.fillStyle='#0b0b0f';g.fillRect(0,0,ww,hh);g.strokeStyle=GOLD_S;g.lineWidth=8;g.strokeRect(6,6,ww-12,hh-12);txt(g,text,ww/2,hh/2+3,66,GOLD_S)});const m=new T.Mesh(G(new T.PlaneGeometry(w,w*160/1024)),bas(0xffffff,{map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;A(m);return m};
 sign2('PROFESSIONAL ARENA',0,25,-37.3,14);sign2('CASUAL CHESS',-36,23,-4,11);sign2('CASUAL CHESS',36,23,-4,11);sign2('VIP LOUNGE',38,17.5,-33.4,9);sign2('TRAINING ROOM',-38,17.5,-33.4,10);sign2('RECEPTION',0,22.6,10,9);
 [-36,36].forEach(x=>{[-3,3].forEach(d=>mesh(G(new T.CylinderGeometry(.05,.05,H-23,4)),gold,x+d*1.7,(H+23)/2,-4))});
 /* ===== STAGE / ARENA ===== */
 const stT=cvTex(1024,1024,(g,w,h)=>{g.fillStyle='#0c0c12';g.fillRect(0,0,w,h);marbleVeins(g,w,h,70,true);g.strokeStyle=GOLD_S;[.98,.9,.55].forEach((f,i)=>{g.lineWidth=i?4:10;g.beginPath();g.arc(w/2,h/2,w/2*f,0,6.3);g.stroke()});for(let i=0;i<16;i++){const a=i*PI/8;g.lineWidth=3;g.beginPath();g.moveTo(w/2+cos(a)*w*.28,h/2+sin(a)*h*.28);g.lineTo(w/2+cos(a)*w*.44,h/2+sin(a)*h*.44);g.stroke()}});
 const stage=mesh(G(new T.CircleGeometry(STAGE.r,48)),std(0xffffff,{map:stT,roughness:.2,metalness:.2}),STAGE.x,STAGE_H+.02,STAGE.z);stage.rotation.x=-PI/2;envMats.push(stage.material);
 mesh(G(new T.CylinderGeometry(STAGE.r,STAGE.r+.2,STAGE_H,48)),bmarble,STAGE.x,STAGE_H/2,STAGE.z);mesh(G(new T.TorusGeometry(STAGE.r,.18,6,48)),gold,STAGE.x,STAGE_H,STAGE.z).rotation.x=PI/2;
 [[13.4,.47],[12.5,.93],[11.7,1.4]].forEach(s=>{const o=mesh(G(new T.CylinderGeometry(s[0],s[0],s[1],24,1,false,-.55,1.1)),bmarble,STAGE.x,s[1]/2,STAGE.z)});
 for(let a=0;a<44;a++){const th=a/44*PI*2,dd=Math.min(th,PI*2-th);if(dd<.62)continue;I.colC.push([STAGE.x+sin(th)*11.9,STAGE.z+cos(th)*11.9,1.3])}
 // light truss + beams over stage
 const tr=[[new T.TorusGeometry(9,.22,6,36),M4(0,27,STAGE.z).multiply(new T.Matrix4().makeRotationX(PI/2))]];for(let i=0;i<8;i++){const a=i*PI/4;tr.push([new T.CylinderGeometry(.5,.8,1.4,8),M4(sin(a)*9,26.2,STAGE.z+cos(a)*9)])}mesh(merge(tr),gold);
 const bg=G(new T.ConeGeometry(2.8,25,16,1,true));bg.translate(0,-12.5,0);const bl=[];for(let i=0;i<8;i++){const a=i*PI/4;bl.push(mat(sin(a)*9*.55,26.0,STAGE.z+cos(a)*9*.55,0,1))}
 A(instanced(bg,bas(0xdfe8ff,{transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false}),bl));
 // big arena screens
 const ana=analysisScreen();sg(22,11,arenaScreen(),0,16,Z0+.4,0);sg(10,6,ana,-23.4,12,STAGE.z,PI/2);sg(10,6,ana,23.4,12,STAGE.z,-PI/2);
 // audience blocks
 const seatsA=[],tier=[],aud=[];[-1,1].forEach(s=>{[0,1,2].forEach(r=>{const x=s*(15.4+r*2.6),y=r*.8;tier.push([bxg(2.6,y+.8,18),M4(x+(s>0?-.2:.2),(y+.8)/2,-49)]);for(let k=0;k<5;k++){const z=-57+k*3.6;aud.push(mat(x,y+.8,z,s>0?PI/2:-PI/2,.82))}});I.colA.push([s>0?13.8:-22.6,-58.5,s>0?22.6:-13.8,-39.5])});
 mesh(merge(tier),std(0x15151b,{roughness:.8}),0,0,0);const chairG=chairGeos();G(chairG.body);G(chairG.frame);
 /* ===== tables ===== */
 const gp={ped:{w:[],m:[]},top:{w:[],m:[]},brd:{w:[],m:[]},trim:[],lamp:[],cone:[]},chairs=[],pieceGroups={},pset={};
 const tgeo=tableGeos();Object.values(tgeo).forEach(G);
 const bgW=G(new T.PlaneGeometry(BOARD_P,BOARD_P));bgW.rotateX(-PI/2);
 const lampG=G(merge([[new T.CylinderGeometry(.03,.03,16,4),M4(0,8,0)],[new T.ConeGeometry(1.0,.9,14,1,true),M4(0,.0,0)],[new T.SphereGeometry(.22,6,5),M4(0,-.2,0)]]));
 const coneG=G(new T.ConeGeometry(2.9,8.2,16,1,true));coneG.translate(0,-4.1,0);
 const pg={};Object.keys(PG).forEach(k=>pg[k]=PG[k]);
 const woodW=std(0xe9d3a3,{roughness:.4,metalness:.05}),woodB=std(0x2a1a12,{roughness:.35,metalness:.1});envMats.push(woodW,woodB);
 const sets={casL:[woodW,woodB],casR:[woodW,woodB],train:[woodW,woodB],vip:[silver,gold],champ:[silver,gold]};
 const placed={};const lay=[['pawn',8,[-3.5,-2.5,-1.5,-.5,.5,1.5,2.5,3.5].map(f=>[f,1])],['rook',2,[[-3.5,0],[3.5,0]]],['knight',2,[[-2.5,0],[2.5,0]]],['bishop',2,[[-1.5,0],[1.5,0]]],['queen',1,[[-.5,0]]],['king',1,[[.5,0]]]];
 I.tableDefs.forEach(td=>{const x=td.position.x,z=td.position.z,y0=td.position.y,rot=td.rotationY,s=sin(rot),c=cos(rot),vip=td.zone==='vip'||td.zone==='champ',wood=!vip;
  gp.ped[wood?'w':'m'].push(mat(x,y0,z,rot));gp.top[wood?'w':'m'].push(mat(x,y0,z,rot));gp.brd[wood?'w':'m'].push(mat(x,y0+TOP_Y+.004,z,rot));gp.trim.push(mat(x,y0,z,rot));
  gp.lamp.push(mat(x,y0+TOP_Y+8.6+(td.zone==='champ'?3:0),z,0));gp.cone.push(mat(x,y0+TOP_Y+8.2+(td.zone==='champ'?3:0),z,0));
  [1,-1].forEach(sg2=>{const k=sg2*CHAIR_D;chairs.push(mat(x+s*k,y0,z+c*k,sg2>0?rot:rot+PI,td.zone==='champ'?1.12:1))});
  // pieces: board-local (white at +z), world = table pos + R(rot)*local
  const grp=pieceGroups[td.group]||(pieceGroups[td.group]={});
  ['w','b'].forEach(side=>lay.forEach(L=>{const key=L[0]+side;const arr=grp[key]||(grp[key]=[]);
   L[2].forEach(p=>{const lx=p[0]*SQ,lz=(side==='w'?1:-1)*(3.5-p[1])*SQ,wx=x+lx*c+lz*s,wz=z-lx*s+lz*c;let ry=rot+(side==='w'?0:PI);if(L[0]==='knight')ry=rot+(side==='w'?PI/2:-PI/2);
    arr.push(mat(wx,y0+TOP_Y+.02,wz,ry,1))})}));
  I.tables.push({label:td.id,x,z,r:3.4,def:td});
  I.colC.push([x,z,3.35]);[1,-1].forEach(sg2=>I.colC.push([x+s*sg2*CHAIR_D,z+c*sg2*CHAIR_D,1.15]));
 });
 const pedG=tgeo.ped,topG=tgeo.top;
 [['w',walnut],['m',bmarble]].forEach(([k,m])=>{A(instanced(pedG,m,gp.ped[k]));A(instanced(topG,m,gp.top[k]))});
 A(instanced(tgeo.trim,gold,gp.trim));
 const bw=boardTex('wood'),bm=boardTex('marble');A(instanced(bgW,std(0xffffff,{map:bw,roughness:.45}),gp.brd.w));A(instanced(bgW,std(0xffffff,{map:bm,roughness:.25,metalness:.1}),gp.brd.m));
 A(instanced(chairG.body,leather,chairs.concat(aud)));A(instanced(chairG.frame,gold,chairs.concat(aud)));
 A(instanced(lampG,gold,gp.lamp));A(instanced(coneG,bas(0xffe2a8,{transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false}),gp.cone));
 Object.keys(pieceGroups).forEach(gk=>{const g=pieceGroups[gk],ms=[],ss=sets[gk];I.groups[gk]=ms;Object.keys(g).forEach(key=>{const type=key.slice(0,-1),side=key.slice(-1),m=instanced(pg[type],ss[side==='w'?0:1],g[key]);ms.push(m);A(m)});});
 /* ===== VIP + training partitions ===== */
 const gl=[],fr=[];const pane=(x,z,w,d)=>{const m=new T.Mesh(G(new T.BoxGeometry(w,18,d)),glass);m.position.set(x,9,z);A(m)};
 pane(24,-48,.2,28);pane(-24,-48,.2,28);pane(29,-34,10,.2);pane(46,-34,8,.2);pane(-46,-34,8,.2);pane(-29,-34,10,.2);
 [[24,-48,.5,28,0],[-24,-48,.5,28,0],[29,-34,10,.5,1],[46,-34,8,.5,1],[-46,-34,8,.5,1],[-29,-34,10,.5,1]].forEach(f=>{const w=f[2],d=f[3];fr.push([bxg(w,.5,d),M4(f[0],18,f[1])],[bxg(w,.5,d),M4(f[0],.25,f[1])]);const len=f[4]?w:d,n=Math.round(len/5);for(let i=0;i<=n;i++){const o=-len/2+i*len/n;fr.push([f[4]?bxg(.35,18,.5):bxg(.5,18,.35),M4(f[4]?f[0]+o:f[0],9,f[4]?f[1]:f[1]+o)])}});
 // gate frame
 fr.push([bxg(.6,18,.7),M4(34,9,-34)],[bxg(.6,18,.7),M4(42,9,-34)],[bxg(8.6,.6,.7),M4(38,17.7,-34)]);fr.push([bxg(.6,18,.7),M4(-34,9,-34)],[bxg(.6,18,.7),M4(-42,9,-34)],[bxg(8.6,.6,.7),M4(-38,17.7,-34)]);
 mesh(merge(fr),gold);
 I.colA.push([23.7,-62,24.3,-34],[-24.3,-62,-23.7,-34],[24,-34.3,34,-33.7],[42,-34.3,50,-33.7],[-50,-34.3,-42,-33.7],[-34,-34.3,-24,-33.7]);
 // VIP gate (sliding glass), closed until permitted
 const gate=[];[-1,1].forEach(s=>{const g=new T.Mesh(G(new T.BoxGeometry(3.9,16,.14)),glass);g.position.set(38+s*2,8,-34);A(g);gate.push({m:g,s})});I.gate=gate;I.gateBox=[34,-34.4,42,-33.6];I.colA.push(I.gateBox);
 const rope=G(new T.CylinderGeometry(.08,.08,3.9,6));[-1,1].forEach(s=>{const r=new T.Mesh(rope,MT(new T.MeshStandardMaterial({color:0x7a0a1a,roughness:.7})));r.position.set(38+s*2,2.6,-32.8);r.rotation.z=PI/2;A(r)});
 // VIP lounge furnishings
 const sf=sofaGeos();G(sf.body);G(sf.frame);const sofas=[mat(48.4,0,-40,PI/2,1),mat(48.4,0,-48,PI/2,1),mat(48.4,0,-56,PI/2,1),mat(27,0,-58.5,0,.8)];A(instanced(sf.body,std(0x1b1626,{roughness:.55}),sofas));A(instanced(sf.frame,gold,sofas));
 [-40,-48,-56].forEach(zc=>I.colA.push([46.8,zc-3.6,50,zc+3.6]));I.colA.push([24.4,-60.5,29.9,-56.4]);
 [[26,-37.5],[48,-37.5]].forEach(p=>{ped(1.6,2,p[0],p[1]);const k=new T.Mesh(kg,gold);k.position.set(p[0],2,p[1]);k.scale.setScalar(.28);A(k);I.colC.push([p[0],p[1],2])});
 [[37,-48.5]].forEach(p=>{mesh(G(new T.CylinderGeometry(1.4,1.6,1.4,18)),bmarble,p[0],.7,p[1]);mesh(G(new T.CylinderGeometry(1.45,1.45,.1,18)),gold,p[0],1.45,p[1]);I.colC.push([p[0],p[1],1.8])});
 // training room displays
 const dgt=diagramTex();[-40,-48,-56].forEach(z=>{const m=new T.Mesh(G(new T.PlaneGeometry(6.4,8)),bas(0xffffff,{map:dgt}));m.position.set(-49.35,10,z);m.rotation.y=PI/2;A(m)});
 [-42,-30].forEach(x=>{sg(12,6,ana,x,13,Z0+.4,0)});
 const lesson=screenTex(512,640,(g,w,h)=>{txt(g,'HOW TO PLAY',w/2,56,40,GOLD_S);['Pawn: forward 1 (2 first move), captures diagonally','Rook: any distance, straight','Bishop: any distance, diagonal','Knight: L-shape, jumps pieces','Queen: rook + bishop','King: one square any direction','Check, checkmate, castling, en passant'].forEach((s,i)=>txt(g,s,w/2,130+i*62,22,'#dfe6ff','Rajdhani,system-ui'))});
 const lm=new T.Mesh(G(new T.PlaneGeometry(7,8.75)),bas(0xffffff,{map:lesson}));lm.position.set(-23.6,10,-40);lm.rotation.y=PI/2*-1;A(lm);
 /* ===== environment reflections (rendered once) ===== */
 I.envMats=envMats;
 return I}
/* ---------- runtime ---------- */
let CUR=null,PANEL=null,AUD=null,GAME=null,fpsAcc=0,fpsN=0,lowDone=false,stepAcc=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm3=t=>t*t*(3-2*t);
const ENTRY_LABEL={quick:'Play the Computer',friend:'Play With Friend',private:'Private Room',tournament:'Tournament',practice:'Practice'};
function groundY(x,z){const dx=x-STAGE.x,dz=z-STAGE.z,d=Math.hypot(dx,dz);if(d<11.7)return STAGE_H;const th=Math.atan2(dx,dz);if(Math.abs(th)<.55){if(d<12.5)return STAGE_H*.66;if(d<13.4)return STAGE_H*.33}return 0}
function collide(p,r,I){for(let pass=0;pass<2;pass++){
 for(const c of I.colC){const dx=p.x-c[0],dz=p.z-c[1],d=Math.hypot(dx,dz),m=c[2]+r;if(d<m){if(d>1e-4){p.x=c[0]+dx/d*m;p.z=c[1]+dz/d*m}else p.x+=m}}
 const boxes=I.gateBox&&!I.vipOpen?I.colA:I.colA.filter(b=>b!==I.gateBox);
 for(const b of boxes){const cx=clamp(p.x,b[0],b[2]),cz=clamp(p.z,b[1],b[3]),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
  if(d<r){if(d>1e-4){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const l=p.x-b[0],rr=b[2]-p.x,t=p.z-b[1],bt=b[3]-p.z,m=Math.min(l,rr,t,bt);if(m===l)p.x=b[0]-r;else if(m===rr)p.x=b[2]+r;else if(m===t)p.z=b[1]-r;else p.z=b[3]+r}}}}
 p.x=clamp(p.x,X0+2,X1-2);p.z=clamp(p.z,Z0+2,Z1-1)}

/* ---------- procedural audio (original, generated with WebAudio) ---------- */
function makeAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;let ctx;try{ctx=new AC()}catch(e){return null}
 const out=ctx.createGain();out.gain.value=.55;out.connect(ctx.destination);const nodes=[];
 const noiseBuf=(()=>{const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})();
 const noise=(loop)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=!!loop;return s};
 // soft ambient pad (slowly breathing chord)
 const pad=ctx.createGain();pad.gain.value=.05;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=850;pad.connect(lp);lp.connect(out);
 [[110,'sine'],[164.8,'sine'],[220,'triangle'],[277.2,'sine'],[329.6,'sine']].forEach((f,i)=>{const o=ctx.createOscillator();o.type=f[1];o.frequency.value=f[0];o.detune.value=(i-2)*4;const g=ctx.createGain();g.gain.value=.22;const l=ctx.createOscillator();l.frequency.value=.05+i*.017;const lg=ctx.createGain();lg.gain.value=.12;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(pad);o.start();l.start();nodes.push(o,l)});
 // room tone
 const rt=noise(true),rf=ctx.createBiquadFilter();rf.type='bandpass';rf.frequency.value=260;rf.Q.value=.6;const rg=ctx.createGain();rg.gain.value=.018;rt.connect(rf);rf.connect(rg);rg.connect(out);rt.start();nodes.push(rt);
 // audience murmur (gain follows proximity to the arena)
 const cr=noise(true),cf=ctx.createBiquadFilter();cf.type='bandpass';cf.frequency.value=620;cf.Q.value=.5;const cg=ctx.createGain();cg.gain.value=0;cr.connect(cf);cf.connect(cg);cg.connect(out);cr.start();nodes.push(cr);
 const env=(g,t,a,d,peak)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const A={ctx,muted:false,
  step(wood){const t=ctx.currentTime,s=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='highpass';f.frequency.value=wood?900:1900;s.connect(f);f.connect(g);g.connect(out);env(g,t,.003,.07,.05);s.start(t,Math.random(),.1);
   const o=ctx.createOscillator(),og=ctx.createGain();o.frequency.value=wood?110:150;o.connect(og);og.connect(out);env(og,t,.004,.09,.04);o.start(t);o.stop(t+.12)},
  chair(){const t=ctx.currentTime,s=noise(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(160,t+.35);s.connect(f);f.connect(g);g.connect(out);env(g,t,.03,.32,.09);s.start(t,Math.random(),.4)},
  blip(up){const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(up?560:760,t);o.frequency.linearRampToValueAtTime(up?820:520,t+.09);o.connect(g);g.connect(out);env(g,t,.01,.14,.05);o.start(t);o.stop(t+.2)},
  chime(){const t=ctx.currentTime;[784,1175].forEach((fr,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=fr;o.connect(g);g.connect(out);env(g,t+i*.12,.01,.9,.035);o.start(t+i*.12);o.stop(t+1.3)})},
  update(px,pz){const d=Math.hypot(px-STAGE.x,pz-STAGE.z);cg.gain.value=clamp(1-d/34,0,1)*.035;pad.gain.value=.05*(1-clamp((Math.hypot(px+37,pz+48)<18?1:0)*.6,0,1))},
  setMuted(m){A.muted=!!m;out.gain.value=m?0:.55},
  dispose(){try{nodes.forEach(n=>{try{n.stop()}catch(e){}});ctx.close()}catch(e){}}};
 return A}

/* ---------- UI panel (entry types) ---------- */
function ensureStyle(){if(document.getElementById('cc-style'))return;const s=document.createElement('style');s.id='cc-style';
 s.textContent='#cc-panel{position:fixed;right:max(14px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);z-index:45;width:236px;padding:12px;border:1.5px solid #d9a83a;border-radius:14px;background:linear-gradient(#14110c,#09080a);color:#f5ecd6;font-family:Rajdhani,system-ui,sans-serif;font-weight:700;box-shadow:0 0 22px rgba(217,168,58,.25);display:none}'+
 '#cc-panel h4{margin:0 0 2px;font:800 14px Orbitron,sans-serif;color:#d9a83a;letter-spacing:.08em}#cc-panel .s{font-size:13px;color:#b9ab86;margin-bottom:8px}'+
 '#cc-panel button{display:block;width:100%;margin:5px 0;padding:9px 10px;border-radius:10px;border:1px solid #d9a83a;background:#1d1810;color:#f5ecd6;font:700 15px Rajdhani,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'+
 '#cc-panel button.p{background:linear-gradient(#e7c25e,#b88a22);color:#1b1305}#cc-panel .m{min-height:34px;font-size:13px;color:#ffcf66;margin-top:4px}'+
 '@media (max-height:430px){#cc-panel{width:210px;padding:8px}#cc-panel button{padding:6px 8px;margin:3px 0;font-size:14px}#cc-panel .s{margin-bottom:4px}}';document.head.appendChild(s)}
function panel(){if(PANEL)return PANEL;ensureStyle();const d=document.createElement('div');d.id='cc-panel';d.addEventListener('pointerdown',e=>e.stopPropagation());(document.getElementById('stage')||document.body).appendChild(d);own.dom.push(d);PANEL=d;return d}
function hidePanel(){if(PANEL)PANEL.style.display='none'}
function showPanel(I,td,seated){const d=panel();d.innerHTML='';const h=document.createElement('h4');h.textContent=td.zone==='champ'?'CHAMPIONSHIP TABLE':'CHESS TABLE';const s=document.createElement('div');s.className='s';s.textContent=td.id+(seated?' · seated':'');d.append(h,s);
 td.entryTypes.forEach((k,i)=>{const b=document.createElement('button');b.textContent=ENTRY_LABEL[k];if(i===0)b.className='p';b.addEventListener('click',()=>launch(I,td,k));d.appendChild(b)});
 const msg=document.createElement('div');msg.className='m';msg.id='cc-msg';d.appendChild(msg);
 const st=document.createElement('button');st.textContent=seated?'Stand up':'Close';st.addEventListener('click',()=>seated?standUp(I):closeTournament(I));d.appendChild(st);d.style.display='block'}
function setMsg(t){const m=document.getElementById('cc-msg');if(m)m.textContent=t}

/* ---------- launch / integration ---------- */
function ctxFor(I,td,entry){const side=I.cur&&I.cur.side||'white';return{tableId:td.id,zone:td.zone,entryType:entry,seat:side,table:td,seatInfo:td.seats[side],board:td.board,camera:td.seats[side].camera,
 returnToClub:()=>returnToClub(),returnToCity:()=>returnToCity(),standUp:()=>standUp(I)}}
function launch(I,td,entry){const ctx=ctxFor(I,td,entry);if(AUD)AUD.blip(true);
 const ev=new CustomEvent(EV.LAUNCH,{detail:ctx,cancelable:true});window.dispatchEvent(ev);let handled=ev.defaultPrevented;
 if(GAME&&typeof GAME.launch==='function'){try{const r=GAME.launch(ctx);if(r!==false)handled=true}catch(e){console.error('[AlphaChessClub] game launch failed',e)}}
 setMsg(handled?'Launching '+ENTRY_LABEL[entry]+'...':'Chess game service is not connected yet. Launch event sent for '+td.id+' ('+ENTRY_LABEL[entry]+').')}
function closeTournament(I){hidePanel();I.st='walk';refreshPrompt(I,true)}
function sitDown(I,td){const side=I.nearSide||'white',seat=td.seats[side];I.cur={td,side};I.st='toSeat';I.stT=0;I.from={x:pl.position.x,y:pl.position.y,z:pl.position.z,face};I.to=seat;hidePanel();if(AUD)AUD.chair();
 td.status='seated';const near=$('near');near.style.display='block';near.textContent=td.id+' - '+side.toUpperCase()+' SEAT'}
function standUp(I){if(!I.cur||I.st==='standing'||I.st==='walk')return;const{td,side}=I.cur,seat=td.seats[side];hidePanel();BZ.hold=null;I.st='standing';I.stT=0;I.from={x:pl.position.x,y:pl.position.y,z:pl.position.z};I.to={x:seat.stand.x,y:seat.stand.y,z:seat.stand.z};if(AUD)AUD.chair();
 window.dispatchEvent(new CustomEvent(EV.STAND,{detail:{tableId:td.id,seat:side}}))}
function returnToClub(){const I=CUR;if(!I)return;if(I.st==='seated')standUp(I);else{hidePanel();I.st='walk'}}
function returnToCity(){if(!CUR)return;window.dispatchEvent(new CustomEvent(EV.RETURN_CITY,{detail:{}}));if(typeof leaveBuilding==='function')leaveBuilding()}
function openVip(I){if(I.vipOpen)return;const ok=API.config.vipAllowed();if(!ok){toast('VIP Lounge is for members only');return}I.vipOpen=true;if(AUD)AUD.chime();window.dispatchEvent(new CustomEvent(EV.VIP,{detail:{}}));toast('Welcome to the VIP Lounge')}

/* ---------- interaction points ---------- */
function buildPoints(I){const P=[];
 P.push({id:'exit',x:0,z:21.2,r:2.4,prompt:'LEAVE CHESS CLUB',act:'EXIT',run:()=>{if(AUD)AUD.blip(false);returnToCity()}});
 I.tableDefs.forEach(td=>{P.push({id:td.id,x:td.position.x,z:td.position.z,r:td.interaction.radius,prompt:td.interaction.prompt,act:td.zone==='train'?'PRACTICE':td.zone==='champ'?'JOIN':'PLAY',td,
  run:()=>{if(td.zone==='champ'){I.st='panel';showPanel(I,td,false);if(AUD)AUD.blip(true)}else sitDown(I,td)}})});
 [[-17.8,-49],[17.8,-49]].forEach((p,i)=>P.push({id:'watch'+i,x:p[0],z:p[1],r:6,prompt:'WATCH MATCH',act:'WATCH',run:()=>{window.dispatchEvent(new CustomEvent(EV.LAUNCH,{detail:{kind:'watch',tableId:I.tableDefs[I.tableDefs.length-1].id,entryType:'watch'},cancelable:true}));toast(GAME&&GAME.watch?'Opening match...':'No live match is connected to the arena yet')}}));
 P.push({id:'vip',x:38,z:-31.5,r:4.4,prompt:'ENTER VIP LOUNGE',act:'ENTER',show:()=>!I.vipOpen,run:()=>openVip(I)});
 return P}
function refreshPrompt(I,force){const p=I.hot,a=$('act'),nr=$('near');if(I.st!=='walk')return;
 if(p!==I.shown||force){I.shown=p;if(p){a.textContent=p.act;a.classList.add('hot');nr.style.display='block';nr.style.borderColor='#d9a83a';nr.textContent=p.prompt}else{a.textContent='INTERACT';a.classList.remove('hot');nr.style.display='none'}}}

/* ---------- per-frame step (replaces the generic interior step) ---------- */
function step(dt,ts){const I=CUR;if(!I)return;const p=pl.position;I.time+=dt;
 // adaptive quality: one-way drop to pixel ratio 1 if the device struggles
 if(!lowDone){fpsAcc+=dt;fpsN++;if(fpsN>=120){if(fpsAcc/fpsN>.036&&ren.getPixelRatio()>1){ren.setPixelRatio(1);onResize()}lowDone=true}}
 let mv=0;
 if(I.st==='walk'){
  let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);const m=Math.min(1,Math.hypot(ix,iy));
  if(m>.08){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),rx=-Math.cos(camYaw),rz=Math.sin(camYaw);let dx=fx*iy+rx*ix,dz=fz*iy+rz*ix;const dl=Math.hypot(dx,dz);dx/=dl;dz/=dl;const spd=(m>.55?10:4.6)*dt;mv=m>.55?1:.5;
   p.x+=dx*spd;p.z+=dz*spd;let da=Math.atan2(dx,dz)-face;da=Math.atan2(Math.sin(da),Math.cos(da));face+=da*Math.min(1,dt*12);
   stepAcc+=spd;if(stepAcc>2.7){stepAcc=0;if(AUD)AUD.step(p.x<-24&&p.z<-34)}}
  collide(p,1.1,I);const gy=groundY(p.x,p.z);p.y+=(gy-p.y)*Math.min(1,dt*14);
  // nearest interaction point
  let best=null,bd=1e9;for(const q of I.points){if(q.show&&!q.show())continue;const d=Math.hypot(p.x-q.x,p.z-q.z)-q.r;if(d<0&&d<bd){bd=d;best=q}}
  if(best&&best.td){const td=best.td,wp=td.seats.white.chair,bp=td.seats.black.chair;I.nearSide=Math.hypot(p.x-wp.x,p.z-wp.z)<=Math.hypot(p.x-bp.x,p.z-bp.z)?'white':'black'}
  I.hot=best;refreshPrompt(I);
 }else if(I.st==='toSeat'||I.st==='standing'){
  I.stT+=dt/(I.st==='toSeat'?.8:.6);const k=sm3(Math.min(1,I.stT));const to=I.to;const tx=to.player?to.player.x:to.x,tz=to.player?to.player.z:to.z,ty=to.player?to.player.y:to.y;
  p.x=I.from.x+(tx-I.from.x)*k;p.z=I.from.z+(tz-I.from.z)*k;p.y=I.from.y+(ty-I.from.y)*k;
  if(I.st==='toSeat'){let da=to.face-I.from.face;da=Math.atan2(Math.sin(da),Math.cos(da));face=I.from.face+da*k;mv=0}else{const sf=I.cur.td.seats[I.cur.side];let df=Math.atan2(sf.stand.x-sf.chair.x,sf.stand.z-sf.chair.z)-face;df=Math.atan2(Math.sin(df),Math.cos(df));face+=df*Math.min(1,dt*6);mv=.5}
  if(I.stT>=1){if(I.st==='toSeat'){I.st='seated';BZ.hold='chess_idle';const td=I.cur.td;showPanel(I,td,true);window.dispatchEvent(new CustomEvent(EV.SEATED,{detail:ctxFor(I,td,null)}));const a=$('act');a.textContent='STAND';a.classList.add('hot');$('near').textContent=td.id+' - SEATED'}
   else{I.st='walk';I.cur.td.status='free';I.cur=null;I.shown=undefined;camYaw=face+PI;refreshPrompt(I,true)}}
 }
 if(I.st==='seated'){face=I.cur.td.seats[I.cur.side].face;mv=0}
 pl.rotation.y=face;blazeAnim(dt,mv,ts);
 // doors: automatic glass
 const near=Math.hypot(p.x,p.z-Z1)<10,tgt=near?3.1:0;I.doorT+=(tgt-I.doorT)*Math.min(1,dt*4);I.doorPanels.forEach(d=>d.g.position.x=d.s*(2.95+I.doorT));
 if(I.gate){const gt=I.vipOpen?1:0;I.gateT=(I.gateT||0)+(gt-(I.gateT||0))*Math.min(1,dt*3);I.gate.forEach(g=>g.m.position.x=38+g.s*(2+I.gateT*2.1))}
 // zone LOD: instanced piece sets only draw near the player
 for(const k in I.groups){const z=GROUPS[k],vis=Math.hypot(p.x-z.x,p.z-z.z)<z.r;I.groups[k].forEach(m=>m.visible=vis)}
 if(AUD)AUD.update(p.x,p.z);
 // camera
 let cp,ct;
 if(I.st==='seated'||(I.st==='toSeat'&&I.stT>.4)){const cm=I.cur.td.seats[I.cur.side].camera;tmp.set(cm.pos.x,cm.pos.y,cm.pos.z);tmp2.set(cm.target.x,cm.target.y+.4,cm.target.z);cam.position.lerp(tmp,Math.min(1,dt*3.2));I.look=I.look||new V();I.look.lerp(tmp2,Math.min(1,dt*4));cam.lookAt(I.look)}
 else{const d=13,cpch=camPitch,fx=Math.sin(camYaw),fz=Math.cos(camYaw);tmp.set(clamp(p.x-fx*d*Math.cos(cpch),X0+1.5,X1-1.5),clamp(p.y+3.5+d*Math.sin(cpch),2.5,H-4),clamp(p.z-fz*d*Math.cos(cpch),Z0+1.5,Z1-1));cam.position.lerp(tmp,Math.min(1,dt*8));I.look=I.look||new V();tmp2.set(p.x,p.y+3.5,p.z);I.look.lerp(tmp2,Math.min(1,dt*10));cam.lookAt(I.look)}
 ren.render(I.scene,cam)}

function onAct(){const I=CUR;if(!I)return;if(I.st==='seated'){standUp(I);return}if(I.st!=='walk'){if(I.st==='panel')closeTournament(I);return}
 if(!I.hot){toast('Walk to a table, the arena or the exit');return}I.hot.run()}

/* ---------- lifecycle ---------- */
function enter(I){CUR=I;I.st='walk';I.hot=null;I.shown=undefined;
 // static reflection probe rendered once (gives gold/marble/glass something to reflect)
 const plv=pl.visible;pl.visible=false;try{const rt=new T.WebGLCubeRenderTarget(128,{format:T.RGBFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});own.rts.push(rt);const cc=new T.CubeCamera(1,160,rt);cc.position.set(0,12,-14);I.scene.add(cc);cc.update(ren,I.scene);I.scene.remove(cc);I.env=rt;
  I.envMats.forEach(m=>{m.envMap=rt.texture;m.envMapIntensity=m.metalness>.5?1.0:.55;m.needsUpdate=true})}catch(e){console.warn('[AlphaChessClub] env probe skipped',e)}pl.visible=plv;
 I.points=buildPoints(I);pl.position.set(0,0,18.4);face=PI;camYaw=PI;camPitch=.5;pl.rotation.y=face;BZ.hold=null;
 cam.position.set(0,9,21);I.look=new V(0,3.5,14);cam.lookAt(I.look);near=null;nearIn=null;
 AUD=makeAudio();if(AUD){own.off.push(()=>{AUD&&AUD.dispose();AUD=null});AUD.chime()}
 const resume=()=>{if(AUD&&AUD.ctx.state==='suspended')AUD.ctx.resume()};addEventListener('pointerdown',resume);own.off.push(()=>removeEventListener('pointerdown',resume));resume();
 lowDone=false;fpsAcc=0;fpsN=0;stepAcc=0;
 window.dispatchEvent(new CustomEvent('alphamulti:chess:enter',{detail:{tables:API.tables.map(t=>t.id)}}))}
function leave(I){hidePanel();BZ.hold=null;I.st='walk';if(I.cur){I.cur.td.status='free';I.cur=null}CUR=null;window.dispatchEvent(new CustomEvent('alphamulti:chess:exit',{detail:{}}))}
function dispose(I){own.off.forEach(f=>{try{f()}catch(e){}});own.dom.forEach(d=>d.remove());PANEL=null;
 I.scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){o.geometry&&own.geos.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m)own.mats.add(m)})}});
 own.mats.forEach(m=>{['map','envMap','emissiveMap','alphaMap','roughnessMap'].forEach(k=>{if(m[k]&&m[k].isTexture&&!m[k].isCubeTexture&&!(m[k]&&m[k].isWebGLCubeRenderTarget))own.texs.add(m[k])});m.dispose()});
 own.texs.forEach(t=>{const c=t.userData&&t.userData.canvas;t.dispose();if(c){c.width=c.height=1}});own.geos.forEach(g=>g.dispose());own.rts.forEach(r=>r.dispose());
 I.scene.children.slice().forEach(ch=>I.scene.remove(ch));I.dead=true;own=null}

/* ---------- public integration API ---------- */
const API={version:'1.0.0',events:EV,config:{vipAllowed:()=>true},
 get tables(){return CUR?CUR.tableDefs:TABLE_DEFS},layout:{bounds:{x0:X0,x1:X1,z0:Z0,z1:Z1,height:H},stage:STAGE,entryTypes:ENTRY_LABEL},audioEmitters:AUDIO_EMITTERS,
 getTable(id){return(CUR?CUR.tableDefs:TABLE_DEFS).find(t=>t.id===id)||null},
 registerGame(h){GAME=h||null},returnToClub,returnToCity,standUp:()=>CUR&&standUp(CUR),isInside:()=>!!CUR,
 setAnnouncements(list){/* list: [[title,text],...] up to 3, shown on the reception display */if(CUR&&CUR.welcome&&Array.isArray(list)){CUR.welcome.userData.ann=list.map(a=>[String(a[0]),String(a[1])]);CUR.welcome.userData.redraw()}},
 setMuted(m){if(AUD)AUD.setMuted(m)},
 _build(b){const I=build(b);I.step=step;I.act=onAct;I.enter=()=>enter(I);I.leave=()=>leave(I);I.dispose=()=>dispose(I);return I}};
window.AlphaChessClub=API;
})();

  function buildInterior(b){if(ICACHE[b.n])return ICACHE[b.n];if(b.k==='chess'&&window.AlphaChessClub)return ICACHE[b.n]=AlphaChessClub._build(b);
   const g=new THREE.Scene(),col=new THREE.Color(b.c),ac=M(col,col,1),dk=M(0x1a1740),k=b.k,I={scene:g,b,tables:[],spin:[],w:k==='arena'?13:18};g.background=new THREE.Color(0x0a0620);
   g.add(new THREE.HemisphereLight(0xaab0ff,0x221144,1));const p1=new THREE.PointLight(col,1.4,70);p1.position.set(0,11,0);g.add(p1);const p2=new THREE.PointLight(0xffffff,.6,60);p2.position.set(0,11,-9);g.add(p2);
   const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,32),M(0x151236));fl.rotation.x=-Math.PI/2;g.add(fl);const gr=new THREE.GridHelper(40,20,col,0x2a2460);gr.scale.z=.8;gr.position.y=.03;g.add(gr);
   box(40,14,.6,dk,0,0,-16,g);box(.6,14,32,dk,-20,0,0,g);box(.6,14,32,dk,20,0,0,g);[-20,20].forEach(x=>box(.8,.6,32,ac,x,10,0,g));box(40,.6,.8,ac,0,10,-16,g);
   [-3.4,3.4].forEach(x=>box(.8,9,.8,ac,x,0,16,g));box(7.6,.8,.8,ac,0,9,16,g);
   const ex=sign('EXIT','#ffffff',8,1.6);ex.position.set(0,10.6,16);g.add(ex);const gl=new THREE.Mesh(new THREE.CircleGeometry(4,20),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.set(0,.06,14.5);g.add(gl);
   const T=(x,z,r,label,fn)=>{fn(x,z);I.tables.push({x,z,r,label})};
   const chess=(x,z)=>{cyl(.5,3,dk,x,0,z,g);box(5,.4,5,M(0x2a2460),x,3,z,g);if(!chessTx){const c=document.createElement('canvas');c.width=c.height=64;const a=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){a.fillStyle=(i+j)%2?'#eee':'#222';a.fillRect(i*8,j*8,8,8)}chessTx=new THREE.CanvasTexture(c)}const m=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:chessTx}));m.rotation.x=-Math.PI/2;m.position.set(x,3.42,z);g.add(m);[-3.2,3.2].forEach(dz=>box(2,2,1.2,ac,x,0,z+dz,g))};
   const ludo=(x,z)=>{cyl(.6,3,dk,x,0,z,g);box(5.6,.5,5.6,M(0x2a2460),x,3,z,g);['#ff3b3b','#2cff8a','#ffd400','#3d8bff'].forEach((c,i)=>box(2.3,.2,2.3,M(c,c,.6),x+(i%2?1.4:-1.4),3.5,z+(i<2?-1.4:1.4),g))};
   const pool=(x,z)=>{[[-4,-2],[4,-2],[-4,2],[4,2]].forEach(l=>box(.6,2.2,.6,dk,x+l[0],0,z+l[1],g));box(9,.8,5,M(0x0f8f4a,0x0a6a30,.5),x,2.2,z,g);const w=M(0x5a3a1a);box(9.8,.7,.5,w,x,3,z-2.7,g);box(9.8,.7,.5,w,x,3,z+2.7,g);box(.5,.7,5.6,w,x-4.9,3,z,g);box(.5,.7,5.6,w,x+4.9,3,z,g);const s=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),M(0xffffff));s.position.set(x-2,3.35,z);g.add(s)};
   const round=(x,z)=>{cyl(5,.6,M(0x3a0612,0xff2d55,.3),x,3,z,g,24);cyl(1,3,dk,x,0,z,g);for(let i=0;i<8;i++){const a=i*.785;box(1.6,1.8,1.6,dk,x+Math.sin(a)*6.4,0,z+Math.cos(a)*6.4,g)}};
   const ring=(x,z)=>{cyl(8,1,M(0x2a2460,col,.3),x,0,z,g,28);const t=new THREE.Mesh(new THREE.TorusGeometry(7.6,.18,6,28),ac);t.rotation.x=Math.PI/2;t.position.set(x,3.3,z);g.add(t);[[-6,-6],[6,-6],[-6,6],[6,6]].forEach(p=>cyl(.35,3.4,ac,x+p[0],1,z+p[1],g,8))};
   const stand=(x,z)=>{cyl(1.8,3,dk,x,0,z,g);const cb=box(1.8,1.8,1.8,ac,x,4,z,g);I.spin.push(cb)};
   const sofa=(x,z)=>{const s=M(0x5a2a8a);box(7,1.2,2.6,s,x,0,z,g);box(7,1.8,.7,s,x,.8,z-1.4,g)};
   if(k==='chess')[-12,0,12].forEach((x,i)=>[-9,0].forEach((z,j)=>T(x,z,3.2,'Chess Table '+(i+j*3+1),chess)));
   if(k==='ludo')[-9,9].forEach((x,i)=>[-8,1].forEach((z,j)=>T(x,z,3.4,'Ludo Table '+(i+j*2+1),ludo)));
   if(k==='pool')[-9,9].forEach((x,i)=>[-8,1].forEach((z,j)=>T(x,z,5,'Pool Table '+(i+j*2+1),pool)));
   if(k==='mafia')T(0,-4,6.8,'Mafia Session Table',round);
   if(k==='arena'){T(0,-3,9,'Jackpot Ring',ring);[0,1,2].forEach(i=>[-1,1].forEach(s=>box(2,1.4*(i+1),24,M(0x2a2460,col,.15),s*(15+i*2),0,-2,g)))}
   if(k==='social'){T(-11,-8,3.5,'Friends Lounge',sofa);T(11,-8,3.5,'Voice Chat Lounge',sofa);T(0,-3,2.6,'Friends List',stand)}
   if(k==='mall'){T(-10,-6,2.6,'Characters',stand);T(0,-6,2.6,'Clothing',stand);T(10,-6,2.6,'Marketplace',stand)}
   if(k==='event'){box(18,1,8,M(0x2a2460,col,.3),0,0,-11,g);T(-8,0,2.6,'Tournaments',stand);T(8,0,2.6,'Sponsored Events',stand)}
   decor(I,k,col,g,fl);ICACHE[b.n]=I;return I}
  function enterInterior(b,door){const I=IN=buildInterior(b);I.door=door;scene.remove(pl);I.scene.add(pl);pl.position.set(0,0,8);face=Math.PI;camYaw=Math.PI;camPitch=.55;pl.rotation.y=face;cam.position.set(0,8.6,15);cam.fov=72;cam.updateProjectionMatrix();near=null;nearIn=null;$('act').textContent='Interact';$('act').classList.remove('hot');$('near').style.display='none';$('map').style.opacity=0;$('fade').style.opacity=0;mode='inside';if(I.enter){cam.fov=60;cam.updateProjectionMatrix();I.enter()}toast('Welcome to '+b.n)}
  AlphaChessClub.config.vipAllowed=()=>!!(typeof WAL!=='undefined'&&WAL&&WAL.vip&&WAL.vip.active);
  AlphaChessClub.registerGame({launch(ctx){const e=ctx.entryType;if(e==='tournament'){walOpen('events');return true}window.amChessEntry=e;amCityGo('chess');return true}});
  addEventListener('alphamulti:chess:launch',e=>{if(e.detail&&e.detail.kind==='watch'){toast('Watching live matches is not available yet');e.preventDefault()}});
  function leaveBuilding(){const d=IN.door;if(IN.leave)IN.leave();cam.fov=60;cam.updateProjectionMatrix();mode='fade';$('ft').textContent='Alpha City';$('fade').style.opacity=1;nearIn=null;setTimeout(()=>{IN.scene.remove(pl);if(IN.dispose){IN.dispose();delete ICACHE[IN.b.n]}scene.add(pl);pl.position.set(d.x,0,d.z);face=Math.atan2(-d.x,-d.z);camYaw=face;pl.rotation.y=face;cam.position.set(d.x-Math.sin(face)*15,10,d.z-Math.cos(face)*15);near=null;$('near').style.display='none';$('act').textContent='Interact';$('act').classList.remove('hot');mode='play';$('fade').style.opacity=0;toast('Back in Alpha City')},700)}
  function inAct(){if(IN.act)return IN.act();if(!nearIn){toast('Walk to a table or the exit');return}if(nearIn==='exit'){leaveBuilding();return}const t=nearIn,b=IN.b;mode='panel';$('it').textContent=t.label;$('it').style.color=b.c;panelFor(b);$('int').classList.add('on')}
  function insideStep(dt,ts){if(IN.step)return IN.step(dt,ts);const I=IN,b=I.b;let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);if(mode==='panel')ix=iy=0;const m=Math.min(1,Math.hypot(ix,iy));let mv=0;
   if(m>.08){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),rx=-Math.cos(camYaw),rz=Math.sin(camYaw);let dx=fx*iy+rx*ix,dz=fz*iy+rz*ix;const dl=Math.hypot(dx,dz);dx/=dl;dz/=dl;const sp=(m>.55?8:4)*dt;mv=m>.55?1:.5;pl.position.x+=dx*sp;pl.position.z+=dz*sp;let da=Math.atan2(dx,dz)-face;da=Math.atan2(Math.sin(da),Math.cos(da));face+=da*Math.min(1,dt*12)}
   const p=pl.position;I.tables.forEach(t=>{const dx=p.x-t.x,dz=p.z-t.z,d=Math.hypot(dx,dz),mn=t.r+1.1;if(d<mn&&d>0){p.x=t.x+dx/d*mn;p.z=t.z+dz/d*mn}});p.x=Math.max(-I.w,Math.min(I.w,p.x));p.z=Math.max(-14,Math.min(17,p.z));
   let nd=null,bd=1e9;I.tables.forEach(t=>{const k=Math.hypot(p.x-t.x,p.z-t.z)-t.r;if(k<2.6&&k<bd){bd=k;nd=t}});if(Math.hypot(p.x,p.z-15)<4)nd='exit';
   if(mode==='inside'&&nd!==nearIn){nearIn=nd;const a=$('act'),nr=$('near');if(nd){a.textContent=nd==='exit'?'Exit':'Open';a.classList.add('hot');nr.style.display='block';nr.style.borderColor=b.c;nr.textContent=nd==='exit'?'Leave '+b.n:nd.label}else{a.textContent='Interact';a.classList.remove('hot');nr.style.display='none'}}
   pl.rotation.y=face;animPlayer(mv,dt,ts);
   I.spin.forEach((s,i)=>{s.rotation.y=ts/700+i;if(s.isMesh)s.rotation.x=ts/1100});(I.flame||[]).forEach((f,i)=>{f.scale.y=1+Math.sin(ts/90+i*2)*.25});
   tmp.set(Math.max(-12,Math.min(12,p.x*.8)),8.6,Math.min(15.3,p.z+8.5));cam.position.lerp(tmp,Math.min(1,dt*6));cam.lookAt(p.x*.9,3.4,p.z-9);ren.render(I.scene,cam)}
  function sqP(s,h){const L=8*h;s=((s%L)+L)%L;const sd=Math.floor(s/(2*h)),u=s%(2*h)-h;return sd===0?[u,-h]:sd===1?[h,u]:sd===2?[-u,h]:[-h,-u]}
  function cityAnim(ts,dt){const X=window.X;if(!X)return;
   X.peds.forEach(p=>{p.s+=p.sp*dt*p.d;const f=s=>p.c?[Math.cos(s/13.5)*13.5,Math.sin(s/13.5)*13.5]:sqP(s,15.5),a=f(p.s),b=f(p.s+p.d*.5);p.g.position.set(p.x+a[0],.3+Math.abs(Math.sin(p.s*2.2))*.18,p.z+a[1]);p.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])});
   X.trains.forEach(t=>{t.x+=22*dt*t.d;if(t.x>200)t.x=-200;if(t.x<-200)t.x=200;t.g.position.x=t.x});
   X.drones.forEach(d=>{d.a+=d.sp*dt;d.m.position.set(Math.cos(d.a)*d.r,d.h+Math.sin(ts/600+d.a*3)*2,Math.sin(d.a)*d.r)});
   X.beams.forEach((b,i)=>b.rotation.y=ts/1800*(i%2?1:-1)+i);X.rings.forEach((r,i)=>{r.rotation.x=ts/1000*(i?1:-1);r.rotation.y=ts/1300})}
  let last=0,active=false,looping=false;
  function loop(ts){if(!active){looping=false;return}requestAnimationFrame(loop);if(!ready)return;const dt=Math.min((ts-last)/1000||.016,.05);last=ts;if(mode==='inside'||mode==='panel'){insideStep(dt,ts);return}
   let mv=0;
   if(mode==="intro"){introT+=dt;let st=12*dt;while(st>0&&wp<P.length){const t=P[wp],dx=t[0]-pl.position.x,dz=t[1]-pl.position.z,d=Math.hypot(dx,dz);if(d<=st){pl.position.x=t[0];pl.position.z=t[1];st-=d;wp++}else{pl.position.x+=dx/d*st;pl.position.z+=dz/d*st;face=Math.atan2(dx,dz);st=0}}
    mv=1;camYaw=face;if(wp>=P.length)endIntro()}
   else if(mode==="play"&&ride){mv=rideStep(dt)}
   else if(mode==="play"){let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);const m=Math.min(1,Math.hypot(ix,iy));
    if(m>.08){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),rx=-Math.cos(camYaw),rz=Math.sin(camYaw);let dx=fx*iy+rx*ix,dz=fz*iy+rz*ix;const dl=Math.hypot(dx,dz);dx/=dl;dz/=dl;const sp=(m>.55?10:4.5)*dt*(m>.55?1:1);mv=m>.55?1:.5;
     pl.position.x+=dx*sp*(m>.55?1:1)*(m>.55?1:1);pl.position.z+=dz*sp;let da=Math.atan2(dx,dz)-face;da=Math.atan2(Math.sin(da),Math.cos(da));face+=da*Math.min(1,dt*12)}
    vy-=26*dt;pl.position.y=Math.max(0,pl.position.y+vy*dt);if(pl.position.y===0)vy=0;
    collide(pl.position,1.2);pl.position.x=Math.max(-150,Math.min(150,pl.position.x));pl.position.z=Math.max(-150,Math.min(150,pl.position.z));
    let nd=null,bd=9;doors.forEach(d=>{const k=Math.hypot(pl.position.x-d.x,pl.position.z-d.z);if(k<bd){bd=k;nd=d}});if(BIKE&&!ride){const kb=Math.hypot(pl.position.x-bikeG.position.x,pl.position.z-bikeG.position.z);BIKE.x=bikeG.position.x;BIKE.z=bikeG.position.z;if(kb<5&&kb<bd)nd=BIKE}
    if(nd!==near){near=nd;const a=$("act"),nr=$("near");if(near){a.textContent=near.ride?"Ride":"Enter";a.classList.add("hot");nr.style.display="block";nr.style.borderColor=near.b.c;nr.textContent=near.ride?"Ride the motorcycle":"Enter "+near.b.n}else{a.textContent="Interact";a.classList.remove("hot");nr.style.display="none"}}}
   pl.rotation.y=face;animPlayer(mv,dt,ts);
   
   cityAnim(ts,dt);bea.forEach((b,i)=>b.visible=((ts/700+i)%2)<1.3);if(window.holo){holo.rotation.y=ts/900;holo.rotation.x=ts/1400;orb.position.y=11+Math.sin(ts/700)*.8}
   cars.forEach(c=>{c.t+=c.sp*dt*c.dr;if(c.t>170)c.t=-170;if(c.t<-170)c.t=170;if(c.ax==="x"){c.g.position.set(c.t,0,c.line);c.g.rotation.y=c.dr>0?Math.PI/2:-Math.PI/2}else{c.g.position.set(c.line,0,c.t);c.g.rotation.y=c.dr>0?0:Math.PI}});
   // camera
   const d=15,cp=camPitch,fx=Math.sin(camYaw),fz=Math.cos(camYaw);
   tmp.set(pl.position.x-fx*d*Math.cos(cp),pl.position.y+3+d*Math.sin(cp)+2,pl.position.z-fz*d*Math.cos(cp));tmp2.set(pl.position.x,pl.position.y+3.5,pl.position.z);
   if(mode==="intro"){const k=sm(Math.min(introT/5.5,1)),a=.6+introT*.1,av=new V(Math.sin(a)*135,75,Math.cos(a)*135);cam.position.lerpVectors(av,tmp,k);const lk=new V(0,12,0).lerp(tmp2,k);cam.lookAt(lk)}
   else{cam.position.lerp(tmp,Math.min(1,dt*8));cam.lookAt(tmp2)}
   if(mode==='play'){window.mapT=(window.mapT||0)+1;if(mapT%6===0){const mp=$('map'),m=mp.getContext('2d'),f=v=>52+v*.33;mp.style.opacity=1;m.clearRect(0,0,104,104);m.fillStyle='#0a0620dd';m.fillRect(0,0,104,104);m.strokeStyle='#ffffff30';m.strokeRect(f(-25),f(-25),f(25)-f(-25),f(25)-f(-25));m.fillStyle='#00e5ff';m.fillRect(f(0)-2,f(0)-2,4,4);doors.forEach(d=>{m.fillStyle=d.b.c;m.fillRect(f(d.x)-3,f(d.z)-3,6,6)});m.fillStyle='#fff';m.beginPath();m.arc(f(pl.position.x),f(pl.position.z),3.5,0,6.3);m.fill()}}
   sun.position.set(pl.position.x+50,90,pl.position.z+35);sun.target.position.copy(pl.position);
   ren.render(scene,cam)}
  function wire(){
  // controls
  const PT=()=>false;
  addEventListener('orientationchange',()=>setTimeout(()=>{if(ren)onResize()},300));
  const joy=$("joy"),kn=$("knob");let jid=null;
  function jm(e){const r=joy.getBoundingClientRect();let x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);if(PT()){const t=x;x=y;y=-t}const R=r.width/3,l=Math.hypot(x,y);if(l>R){x=x/l*R;y=y/l*R}kn.style.transform=`translate(${x}px,${y}px)`;jx=x/R;jy=-y/R}
  joy.addEventListener("pointerdown",e=>{jid=e.pointerId;joy.setPointerCapture(jid);jm(e)});joy.addEventListener("pointermove",e=>{if(e.pointerId===jid)jm(e)});
  const jr=e=>{if(e.pointerId===jid){jid=null;jx=jy=0;kn.style.transform=""}};joy.addEventListener("pointerup",jr);joy.addEventListener("pointercancel",jr);
  let lid=null,lx=0,ly=0;
  $("c").addEventListener("pointerdown",e=>{lid=e.pointerId;lx=e.clientX;ly=e.clientY;$("c").setPointerCapture(lid)});
  $("c").addEventListener("pointermove",e=>{if(e.pointerId!==lid||(mode!=="play"&&!(mode==="inside"&&IN&&IN.step)))return;let ddx=e.clientX-lx,ddy=e.clientY-ly;if(PT()){const t=ddx;ddx=ddy;ddy=-t}camYaw-=ddx*.006;camPitch=Math.max(.15,Math.min(1.1,camPitch+ddy*.004));lx=e.clientX;ly=e.clientY});
  $("c").addEventListener("pointerup",()=>lid=null);
  addEventListener("keydown",e=>{if(!active)return;keys[e.key.length>1?e.key:e.key.toLowerCase()]=1;if(e.code==="Space"){e.preventDefault();doJump()}if(e.key==="e"||e.key==="Enter")doAct()});addEventListener("keyup",e=>{keys[e.key.length>1?e.key:e.key.toLowerCase()]=0});
  function doJump(){if(ride){ride.sp*=.35;return}if(mode==="play"&&pl.position.y<.05)vy=10}
  function doAct(){if(mode==='inside'){inAct();return}if(mode!=="play")return;if(ride){rideOff();return}if(!near){toast("Walk up to a building or the motorcycle");return}if(near.ride){rideOn();return}
   const b=near.b;mode="fade";$("ft").textContent=b.n;$("fade").style.opacity=1;
   setTimeout(()=>{enterInterior(b,near);return;$("it").textContent=b.n;$("it").style.color=b.c;$("id").textContent=b.d+" In the real app this screen is your existing "+b.n.toLowerCase()+" with live rooms.";$("im").textContent="";$("int").classList.add("on");$("fade").style.opacity=0},900)}
  $("act").addEventListener("pointerdown",e=>{e.stopPropagation();doAct()});$("jump").addEventListener("pointerdown",e=>{e.stopPropagation();doJump()});
  $("leave").addEventListener("click",()=>{$("int").classList.remove("on");mode="inside"});$("acts").addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g){const k=g.dataset.go;$("int").classList.remove("on");mode="inside";amCityGo(k)}});
  $("skip").addEventListener("click",()=>{const f=P[P.length-1];pl.position.set(f[0],0,f[1]);wp=P.length;camYaw=face=Math.atan2(-f[0],-f[1]);introT=9;endIntro()});
  
  }
function logoSign(){const c=document.createElement('canvas');c.width=768;c.height=512;const g=c.getContext('2d');
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));s.scale.set(30,20,1);
 const img=new Image();img.onload=()=>{g.drawImage(img,0,0,768,512);s.material.map.needsUpdate=true};img.src=AM_LOGO_SRC;return s}
let blaze=null,cur='';
function makePlayer(){const g=new THREE.Group();blaze=amBlaze({});const bb=new THREE.Box3().setFromObject(blaze.group),h=Math.max(.1,bb.max.y-bb.min.y),k=5/h;blaze.group.scale.setScalar(k);blaze.group.position.y=-bb.min.y*k;g.add(blaze.group);cur='';blaze.play('idle');
 const t=sign(cityName().slice(0,18),'#3aa8ff',6,1.1);t.position.y=6.3;g.add(t);return g}
function animPlayer(mv,dt){if(ride)mv=0;if(!blaze)return;const want=BZ.hold||(mv>0?'arena_run':'idle');if(want!==cur){cur=want;blaze.play(want,{fade:.2})}blaze.update(dt)}
const GO={chess:'Chess',checkers:'Checkers',mancala:'Mancala',dominoes:'Dominoes',ludo:'Ludo',ttt:'Tic-Tac-Toe',c4:'Connect Four',pool:'Pool',penalty:'Penalty Shootout',mafia:'Mafia',spy:'Spy Game',word:'Word Guess',arena:'Jackpot Arena',reaction:'Reaction Speed',memory:'Memory Match'};
const HALL={chess:['chess','checkers','mancala','dominoes'],ludo:['ludo','ttt','c4'],pool:['pool','penalty'],mafia:['mafia','spy','word'],arena:['arena','reaction','memory']};
const btn=(k,t,p)=>`<button class="btn pnl${p?' p':''}" data-go="${k}">${t}</button>`;
function panelFor(b){const k=b.k;$('id').textContent=b.d;$('im').textContent='';const a=$('acts');let h='';
 if(HALL[k])h=HALL[k].map((g,i)=>btn(g,'Play '+GO[g],!i)).join('');
 else if(k==='social')h=btn('profile','Profile',1)+btn('inbox','Messages');
 else if(k==='mall')h=btn('shop','Shop',1)+btn('items','My items')+btn('vip','VIP');
 else if(k==='event')h=btn('events','Live events',1)+btn('ranks','Ranks')+btn('rewards','Missions and rewards');
 a.innerHTML=h}
function leaveCity(){hide()}
function amCityGo(k){
 if(GO[k]){const t=document.createElement('button');t.dataset.play=k;t.style.display='none';document.body.append(t);hide();t.click();t.remove();return}
 if(['profile'].includes(k)){hide();view=k;render();return}
 if(k==='inbox'){socInbox();return}
 if(['shop','items','events','ranks','rewards','vip'].includes(k)){walOpen(k);return}}

function refresh(){if(!root)return;const lv=1+(xp()/100|0),xpv=xp()%100;$('nm').textContent=cityName();$('lv').textContent='LV '+lv;$('xpb').style.width=xpv+'%';
 const av=$('av');if(amPortrait){av.style.backgroundImage=`url(${amPortrait})`;av.textContent=''}else{av.style.backgroundImage='';av.textContent=cityName().slice(0,2).toUpperCase()}
 const c=window.socCounts||{};const nm=$('nms'),nn=$('nnt');nm.textContent=c.messages||'';nm.style.display=c.messages?'':'none';const al=(c.alerts||0)+(c.requests||0);nn.textContent=al||'';nn.style.display=al?'':'none';
 $('cn').textContent=((WAL&&WAL.w&&WAL.w.balance!=null)?Number(WAL.w.balance).toLocaleString('en-US'):'—')}
function mount(){if(root)return;root=document.createElement('div');root.id='city';root.innerHTML=`<style>${CSS}</style>`+`<div id="ct-stage"><canvas id="ct-c"></canvas>
<div id="ct-load" class="ov on"><div class="ctlogo">${AM_LOGO}</div><div class="big">ENTERING ALPHA CITY</div><div class="lb"><div id="ct-bar"></div></div><div id="ct-tip">Starting up</div><div id="ct-pct" style="margin-top:6px;font-size:14px">0%</div></div>
<div id="ct-hud">
 <div id="ct-prof" class="pnl"><div class="av" id="ct-av"></div><div><div class="nm" id="ct-nm"></div><div class="lv" id="ct-lv"></div><div class="xp"><i id="ct-xpb"></i></div></div></div>
 <div id="ct-top"><button class="gbtn blue sq" id="ct-bms" aria-label="Messages">${CI.chat}<b id="ct-nms"></b></button><button class="gbtn orange sq" id="ct-bnt" aria-label="Notifications">${CI.bell}<b id="ct-nnt"></b></button><button class="gbtn gold pill" id="ct-coin" aria-label="Wallet">${CI.coin}<span id="ct-cn">0</span></button><button class="gbtn silver sq" id="ct-bst" aria-label="Profile and settings">${CI.gear}</button></div>
 <div id="ct-side"><button class="gbtn violet side" id="ct-sev">${CI.trophy}<i>Events</i></button><button class="gbtn green side" id="ct-smi">${CI.target}<i>Missions</i></button><button class="gbtn orange side" id="ct-srk">${CI.bars}<i>Ranks</i></button></div>
 <canvas id="ct-map" class="pnl" width="104" height="104"></canvas><div id="ct-near" class="pnl"></div><div id="ct-toast" class="pnl"></div>
 <div id="ct-joy"><div id="ct-knob"></div></div>
 <div id="ct-jump" class="gbtn blue round">${CI.up}<i>Jump</i></div><div id="ct-act" class="gbtn gold round">Interact</div>
 <button id="ct-skip" class="pnl">Skip intro</button>
</div>
<div id="ct-int" class="ov"><div class="big" id="ct-it"></div><div id="ct-id" style="max-width:520px;color:#c8bbff;font-size:17px"></div>
<div class="row" id="ct-acts"></div>
<button class="btn pnl" id="ct-leave" style="border-color:var(--mg)">Back to room</button><div id="ct-im" style="color:var(--gd);min-height:22px"></div></div>
<div id="ct-fade" class="ov"><div class="big" id="ct-ft"></div></div>
</div>`;document.body.append(root);wire();
 $('bms').onclick=()=>socInbox();$('bnt').onclick=()=>ntfList();$('coin').onclick=()=>walOpen('shop');
 $('sev').onclick=()=>walOpen('events');$('smi').onclick=()=>walOpen('rewards');$('srk').onclick=()=>walOpen('ranks');
 $('bst').onclick=()=>{hide();view='profile';render()}}
async function start(){if(started)return;started=true;try{await init();mode='intro';introT=0;wp=0;pl.position.set(P[0][0],0,P[0][1]);$('load').classList.remove('on')}catch(e){failed=true;console.error('city',e);hide();render()}}
function show(){mount();if(ride)bsStart();root.classList.add('on');document.body.classList.add('incity');active=true;refresh();if(typeof walLoad==='function'&&!(WAL&&WAL.w))walLoad().then(refresh).catch(()=>{});if(typeof socCountsLoad==='function')socCountsLoad().then(refresh).catch(()=>{});
 if(!started){$('load').classList.add('on');start()}if(!looping){looping=true;last=0;requestAnimationFrame(loop)}if(ren)onResize()}
function hide(){active=false;bsStop();if(root)root.classList.remove('on');document.body.classList.remove('incity')}
return{snd:()=>({ctx:!!BS.ctx,bufs:Object.keys(BS.buf),on:BS.on,src:!!BS.src}),ride:()=>ride,bike:()=>bikeG&&bikeG.position.toArray(),setRide:()=>{if(BIKE){pl.position.set(bikeG.position.x+1,0,bikeG.position.z+1);rideOn()}},enter:k=>{const b=B.find(x=>x.k===k);if(b){mode='inside';enterInterior(b,{x:0,z:30})}},sc:()=>scene,dbg:()=>({cam:cam.position.toArray(),pl:pl.position.toArray(),mode,kids:scene.children.length,w:ren.domElement.width,h:ren.domElement.height,ready}),show,hide,refresh,get on(){return active},get failed(){return failed},mode:()=>mode,pl:()=>pl,go:amCityGo};
})();
let amClassic=(()=>{try{return localStorage.getItem('am-classic')==='1'}catch(e){return false}})();
(function(){const base=render;let hold=null;
 render=function(){if(view==='games'&&!amClassic&&amSession&&amUser&&typeof THREE!=='undefined'&&!AMCITY.failed)view='home';const want=view==='home'&&!amClassic&&amSession&&amUser&&!document.getElementById('gate')&&typeof THREE!=='undefined'&&!(AMCITY.failed);
  if(want){base();AMCITY.show();const a=document.getElementById('app');if(a)a.style.visibility='hidden'}
  else{AMCITY.hide();const a=document.getElementById('app');if(a)a.style.visibility='';base()}
  let bk=document.getElementById('citybk');const need=view!=='home'&&view!=='play'&&view!=='ext'&&amSession&&amUser&&!amClassic&&!AMCITY.failed&&!document.getElementById('gate');
  if(need&&!bk){bk=document.createElement('button');bk.id='citybk';bk.textContent='◀ City';bk.onclick=()=>{view='home';render()};document.body.append(bk)}else if(!need&&bk)bk.remove()};
 setInterval(()=>{if(AMCITY.on)AMCITY.refresh()},4000);
})();

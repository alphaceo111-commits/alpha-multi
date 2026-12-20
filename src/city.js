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
  function rideOn(){ride={sp:0,h:bikeG.rotation.y};near=null;const a=$('act'),j=$('jump');a.textContent='Get off';a.classList.remove('hot');$('near').style.display='none';const i=j.querySelector('i');if(i)i.textContent='Brake';toast('Left stick: steer and throttle. Brake stops you.')}
  function rideOff(){if(Math.abs(ride.sp)>6){toast('Slow down to get off');return}const h=ride.h;pl.position.set(bikeG.position.x-Math.cos(h)*2.6,0,bikeG.position.z+Math.sin(h)*2.6);BIKE.x=bikeG.position.x;BIKE.z=bikeG.position.z;ride=null;vy=0;near=null;const j=$('jump'),i=j.querySelector('i');if(i)i.textContent='Jump';$('act').textContent='Interact';bikeG.rotation.z=0}
  function rideStep(dt){let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);ix=Math.max(-1,Math.min(1,ix));iy=Math.max(-1,Math.min(1,iy));
   if(iy>.08)ride.sp+=18*iy*dt;else if(iy<-.08)ride.sp+=(ride.sp>.5?-34:-12)*(-iy)*dt;ride.sp*=1-Math.min(1,.5*dt);if(Math.abs(iy)<.08)ride.sp*=1-Math.min(1,1.6*dt);ride.sp=Math.max(-7,Math.min(22,ride.sp));
   ride.h-=ix*Math.min(1,Math.abs(ride.sp)/5)*1.8*dt*(ride.sp>=0?1:-1);
   const g=bikeG;g.position.x+=Math.sin(ride.h)*ride.sp*dt;g.position.z+=Math.cos(ride.h)*ride.sp*dt;collide(g.position,2.4);g.position.x=Math.max(-150,Math.min(150,g.position.x));g.position.z=Math.max(-150,Math.min(150,g.position.z));
   g.rotation.y=ride.h;g.rotation.z+=(-ix*Math.min(1,Math.abs(ride.sp)/20)*.35-g.rotation.z)*Math.min(1,dt*6);
   pl.position.set(g.position.x,1.05,g.position.z);face=ride.h;
   let da=ride.h-camYaw;da=Math.atan2(Math.sin(da),Math.cos(da));camYaw+=da*Math.min(1,dt*2.5);camPitch+=(.32-camPitch)*Math.min(1,dt*2);
   return 0}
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
  function buildInterior(b){if(ICACHE[b.n])return ICACHE[b.n];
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
  function enterInterior(b,door){const I=IN=buildInterior(b);I.door=door;scene.remove(pl);I.scene.add(pl);pl.position.set(0,0,8);face=Math.PI;camYaw=Math.PI;camPitch=.55;pl.rotation.y=face;cam.position.set(0,8.6,15);cam.fov=72;cam.updateProjectionMatrix();near=null;nearIn=null;$('act').textContent='Interact';$('act').classList.remove('hot');$('near').style.display='none';$('map').style.opacity=0;$('fade').style.opacity=0;mode='inside';toast('Welcome to '+b.n)}
  function leaveBuilding(){const d=IN.door;cam.fov=60;cam.updateProjectionMatrix();mode='fade';$('ft').textContent='Alpha City';$('fade').style.opacity=1;nearIn=null;setTimeout(()=>{IN.scene.remove(pl);scene.add(pl);pl.position.set(d.x,0,d.z);face=Math.atan2(-d.x,-d.z);camYaw=face;pl.rotation.y=face;cam.position.set(d.x-Math.sin(face)*15,10,d.z-Math.cos(face)*15);near=null;$('near').style.display='none';$('act').textContent='Interact';$('act').classList.remove('hot');mode='play';$('fade').style.opacity=0;toast('Back in Alpha City')},700)}
  function inAct(){if(!nearIn){toast('Walk to a table or the exit');return}if(nearIn==='exit'){leaveBuilding();return}const t=nearIn,b=IN.b;mode='panel';$('it').textContent=t.label;$('it').style.color=b.c;panelFor(b);$('int').classList.add('on')}
  function insideStep(dt,ts){const I=IN,b=I.b;let ix=jx+((keys.d||keys.ArrowRight)?1:0)-((keys.a||keys.ArrowLeft)?1:0),iy=jy+((keys.w||keys.ArrowUp)?1:0)-((keys.s||keys.ArrowDown)?1:0);if(mode==='panel')ix=iy=0;const m=Math.min(1,Math.hypot(ix,iy));let mv=0;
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
  $("c").addEventListener("pointermove",e=>{if(e.pointerId!==lid||mode!=="play")return;let ddx=e.clientX-lx,ddy=e.clientY-ly;if(PT()){const t=ddx;ddx=ddy;ddy=-t}camYaw-=ddx*.006;camPitch=Math.max(.15,Math.min(1.1,camPitch+ddy*.004));lx=e.clientX;ly=e.clientY});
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
function animPlayer(mv,dt){if(ride)mv=0;if(!blaze)return;const want=mv>0?'arena_run':'idle';if(want!==cur){cur=want;blaze.play(want,{fade:.2})}blaze.update(dt)}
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
function show(){mount();root.classList.add('on');document.body.classList.add('incity');active=true;refresh();if(typeof walLoad==='function'&&!(WAL&&WAL.w))walLoad().then(refresh).catch(()=>{});if(typeof socCountsLoad==='function')socCountsLoad().then(refresh).catch(()=>{});
 if(!started){$('load').classList.add('on');start()}if(!looping){looping=true;last=0;requestAnimationFrame(loop)}if(ren)onResize()}
function hide(){active=false;if(root)root.classList.remove('on');document.body.classList.remove('incity')}
return{ride:()=>ride,bike:()=>bikeG&&bikeG.position.toArray(),setRide:()=>{if(BIKE){pl.position.set(bikeG.position.x+1,0,bikeG.position.z+1);rideOn()}},enter:k=>{const b=B.find(x=>x.k===k);if(b){mode='inside';enterInterior(b,{x:0,z:30})}},sc:()=>scene,dbg:()=>({cam:cam.position.toArray(),pl:pl.position.toArray(),mode,kids:scene.children.length,w:ren.domElement.width,h:ren.domElement.height,ready}),show,hide,refresh,get on(){return active},get failed(){return failed},mode:()=>mode,pl:()=>pl,go:amCityGo};
})();
let amClassic=(()=>{try{return localStorage.getItem('am-classic')==='1'}catch(e){return false}})();
(function(){const base=render;let hold=null;
 render=function(){const want=view==='home'&&!amClassic&&amSession&&amUser&&!document.getElementById('gate')&&typeof THREE!=='undefined'&&!(AMCITY.failed);
  if(want){base();AMCITY.show();const a=document.getElementById('app');if(a)a.style.visibility='hidden'}
  else{AMCITY.hide();const a=document.getElementById('app');if(a)a.style.visibility='';base()}
  let bk=document.getElementById('citybk');const need=view!=='home'&&view!=='play'&&view!=='ext'&&amSession&&amUser&&!amClassic&&!AMCITY.failed&&!document.getElementById('gate');
  if(need&&!bk){bk=document.createElement('button');bk.id='citybk';bk.textContent='◀ City';bk.onclick=()=>{view='home';render()};document.body.append(bk)}else if(!need&&bk)bk.remove()};
 setInterval(()=>{if(AMCITY.on)AMCITY.refresh()},4000);
})();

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
up:'<svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v8h-6v-8H4z" fill="#fff"/></svg>',
iGift:'<svg viewBox="0 0 48 48"><defs><linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffc23a"/><stop offset="1" stop-color="#e8920c"/></linearGradient><linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a7a"/><stop offset="1" stop-color="#c4161f"/></linearGradient></defs><rect x="6" y="19" width="36" height="9" rx="2" fill="url(#gG)" stroke="#8a4b00" stroke-width="1.5"/><rect x="9" y="28" width="30" height="16" rx="2" fill="url(#gG)" stroke="#8a4b00" stroke-width="1.5"/><rect x="21" y="19" width="6" height="25" fill="url(#gR)"/><path d="M24 19c-7-1-12-5-9-9 3-3 8 2 9 9zM24 19c7-1 12-5 9-9-3-3-8 2-9 9z" fill="url(#gR)" stroke="#7a0a12" stroke-width="1.3"/></svg>',
iTrophy:'<svg viewBox="0 0 48 48"><defs><linearGradient id="tG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#ffc431"/><stop offset="1" stop-color="#d98400"/></linearGradient></defs><path d="M14 5h20v13a10 10 0 0 1-20 0z" fill="url(#tG)" stroke="#8a4b00" stroke-width="1.6"/><path d="M14 9H6c0 8 3 12 9 13M34 9h8c0 8-3 12-9 13" fill="none" stroke="#e8a010" stroke-width="3" stroke-linecap="round"/><rect x="21" y="28" width="6" height="8" fill="url(#tG)" stroke="#8a4b00" stroke-width="1.3"/><rect x="14" y="36" width="20" height="7" rx="2" fill="url(#tG)" stroke="#8a4b00" stroke-width="1.5"/><path d="M19 9v10" stroke="#fff8" stroke-width="2.4" stroke-linecap="round"/></svg>',
iMail:'<svg viewBox="0 0 48 48"><defs><linearGradient id="mG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c6e6"/></linearGradient></defs><rect x="5" y="11" width="38" height="27" rx="4" fill="url(#mG)" stroke="#44537f" stroke-width="1.6"/><path d="M6 14l18 14 18-14" fill="none" stroke="#5a6aa0" stroke-width="2.4" stroke-linejoin="round"/></svg>',
iBell:'<svg viewBox="0 0 48 48"><defs><linearGradient id="bG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#ffc431"/><stop offset="1" stop-color="#d98400"/></linearGradient></defs><path d="M24 5a13 13 0 0 0-13 13v8l-4 6v2h34v-2l-4-6v-8A13 13 0 0 0 24 5z" fill="url(#bG)" stroke="#8a4b00" stroke-width="1.6"/><path d="M18 38a6 6 0 0 0 12 0z" fill="#e8920c" stroke="#8a4b00" stroke-width="1.4"/></svg>',
iGear:'<svg viewBox="0 0 48 48"><defs><linearGradient id="sG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#d6def2"/><stop offset="1" stop-color="#8c9ac0"/></linearGradient></defs><path d="M20 4h8l1.2 5 3.6 1.5 4.4-2.8 5.6 5.6-2.8 4.4L41 21.2l5 1.2v8l-5 1.2-1.5 3.6 2.8 4.4-5.6 5.6-4.4-2.8-3.6 1.5-1.2 5h-8l-1.2-5-3.6-1.5-4.4 2.8-5.6-5.6 2.8-4.4L7 31.6l-5-1.2v-8l5-1.2 1.5-3.6-2.8-4.4 5.6-5.6 4.4 2.8L14.8 9z" transform="translate(-1 -1.5) scale(.96)" fill="url(#sG)" stroke="#3d4a75" stroke-width="1.6"/><circle cx="24" cy="24" r="6.5" fill="#26305e" stroke="#3d4a75" stroke-width="1.4"/></svg>',
iTarget:'<svg viewBox="0 0 48 48"><defs><linearGradient id="tgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7affb0"/><stop offset="1" stop-color="#12a050"/></linearGradient></defs><circle cx="24" cy="24" r="19" fill="#fff" stroke="#2a4a6a" stroke-width="1.6"/><circle cx="24" cy="24" r="13" fill="url(#tgG)"/><circle cx="24" cy="24" r="7" fill="#fff"/><circle cx="24" cy="24" r="3.2" fill="#e03a3a"/><path d="M24 24L40 8" stroke="#ffc431" stroke-width="3" stroke-linecap="round"/></svg>',
iBars:'<svg viewBox="0 0 48 48"><defs><linearGradient id="rG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd49a"/><stop offset="1" stop-color="#e5521a"/></linearGradient></defs><rect x="5" y="24" width="10" height="18" rx="2" fill="url(#rG)" stroke="#6a2208" stroke-width="1.4"/><rect x="19" y="8" width="10" height="34" rx="2" fill="url(#rG)" stroke="#6a2208" stroke-width="1.4"/><rect x="33" y="17" width="10" height="25" rx="2" fill="url(#rG)" stroke="#6a2208" stroke-width="1.4"/></svg>',
iCoin:'<svg viewBox="0 0 48 48"><defs><linearGradient id="cG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc82e"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs><circle cx="24" cy="24" r="20" fill="url(#cG)" stroke="#8a4b00" stroke-width="2.4"/><circle cx="24" cy="24" r="14" fill="none" stroke="#b86e00" stroke-width="2.4"/><path d="M24 14v20M19 19.5h8.5a4 4 0 0 1 0 8H19" stroke="#8a4b00" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg>',
iShield:'<svg viewBox="0 0 48 48"><defs><linearGradient id="vG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b58cff"/><stop offset=".5" stop-color="#7a4dff"/><stop offset="1" stop-color="#4a1fb0"/></linearGradient><linearGradient id="vgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#e0900c"/></linearGradient></defs><path d="M24 3l18 6v14c0 11-8 18-18 22C14 41 6 34 6 23V9z" fill="url(#vG)" stroke="url(#vgG)" stroke-width="3"/><path d="M14 33L24 12l10 21h-5l-5-11-5 11z" fill="#fff"/><path d="M19 28h10" stroke="#3aa8ff" stroke-width="2.6"/></svg>',
iPin:'<svg viewBox="0 0 48 48"><defs><linearGradient id="pG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#aebbe0"/></linearGradient></defs><path d="M24 3c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16z" fill="url(#pG)" stroke="#2c3a6a" stroke-width="2"/><circle cx="24" cy="19" r="6.5" fill="#26305e"/></svg>',
iCrown:'<svg viewBox="0 0 48 32"><defs><linearGradient id="crG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#ffc431"/><stop offset="1" stop-color="#d98400"/></linearGradient></defs><path d="M4 26L2 8l12 9L24 3l10 14 12-9-2 18z" fill="url(#crG)" stroke="#8a4b00" stroke-width="2" stroke-linejoin="round"/><rect x="4" y="26" width="40" height="4" rx="1.5" fill="#e8920c" stroke="#8a4b00" stroke-width="1.4"/></svg>',
iChat:'<svg viewBox="0 0 48 48"><path d="M7 7h34a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H22l-10 8v-8H7a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4z" fill="#fff" stroke="#44537f" stroke-width="1.8"/><circle cx="16" cy="20.5" r="2.6" fill="#3a6bff"/><circle cx="24" cy="20.5" r="2.6" fill="#3a6bff"/><circle cx="32" cy="20.5" r="2.6" fill="#3a6bff"/></svg>'};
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
#city .ctlogo img{width:100%;height:auto;display:block;filter:drop-shadow(0 0 24px #3aa8ff66)}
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
#city #ct-grade{position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(4,3,18,.55) 100%),linear-gradient(180deg,rgba(106,44,255,.10),rgba(47,139,255,.04))}
#city #ct-hud>*{z-index:3}
#city #ct-near{top:max(56px,calc(env(safe-area-inset-top,0px) + 52px))}
#city #ct-toast{top:max(96px,calc(env(safe-area-inset-top,0px) + 92px))}
#city #ct-prof{top:max(8px,env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));display:flex;gap:10px;align-items:center;padding:5px 18px 5px 5px;min-width:0;border-radius:14px 24px 24px 14px;background:linear-gradient(180deg,rgba(26,34,84,.92),rgba(6,8,30,.94));border:1.5px solid #9fb0dc;box-shadow:0 0 0 1px #070a22,0 3px 10px #000a,inset 0 1px 0 #ffffff48}
#city #ct-prof .av{width:48px;height:48px;border-radius:12px;border:2px solid #d6def2;background-color:#1a2250;font:700 15px var(--display,system-ui);box-shadow:0 0 8px #3aa8ff66}
#city #ct-prof .nmr{display:flex;align-items:center;gap:6px}
#city #ct-prof .nm{font:700 16px/1 var(--display,'Chakra Petch',system-ui);color:#fff;max-width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 2px #000}
#city .crown{display:none;width:21px;height:15px}#city .crown.on{display:block}#city .crown svg{width:100%;height:100%;display:block;filter:drop-shadow(0 1px 1px #0008)}
#city #ct-prof .lv{font:600 12px/1 var(--display,system-ui);color:#dbe6ff;margin-top:4px}
#city #ct-prof .xp{width:128px;height:8px;margin-top:5px;border-radius:5px;background:#070a22;border:1px solid #5d6ea6;overflow:hidden}
#city #ct-prof .xp i{display:block;height:100%;background:linear-gradient(90deg,#3aa8ff,#8a5cff);box-shadow:0 0 6px #3aa8ffaa}
#city #ct-mid{position:absolute;top:max(10px,env(safe-area-inset-top,0px));left:calc(max(10px,env(safe-area-inset-left,0px)) + 232px);display:flex;gap:8px}
#city .cpill{position:relative;height:38px;display:flex;align-items:center;gap:8px;padding:0 6px 0 38px;border-radius:19px;color:#fff;background:linear-gradient(180deg,rgba(26,34,84,.94),rgba(6,8,30,.96));border:1.5px solid #9fb0dc;box-shadow:0 0 0 1px #070a22,0 3px 8px #000a,inset 0 1px 0 #ffffff40;font:700 16px/1 var(--display,'Chakra Petch',system-ui);text-shadow:0 1px 2px #000;cursor:pointer}
#city .cpill>svg{position:absolute;left:-4px;top:50%;width:40px;height:40px;transform:translateY(-50%);filter:drop-shadow(0 2px 2px #0009)}
#city .cpill u{text-decoration:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:linear-gradient(180deg,#fff0a0,#ffc02e 50%,#ee8a0c);border:1.5px solid #7a3f00;color:#4a2400;font:800 20px/1 system-ui;text-shadow:none;box-shadow:inset 0 1px 0 #fffc}
#city .cpill.vip{padding:0 14px 0 34px;color:#ffd75a;letter-spacing:.04em;border-color:#b58cff}
#city .cpill.vip.on{box-shadow:0 0 0 1px #070a22,0 0 12px #b58cffcc,inset 0 1px 0 #ffffff40}
#city #ct-top{top:max(4px,env(safe-area-inset-top,0px));right:max(8px,env(safe-area-inset-right,0px));left:auto;display:flex;gap:0;align-items:flex-start}
#city .hb{position:relative;width:50px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:2px 0 0;background:none;border:0;color:#fff;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}
#city .hb svg{width:34px;height:34px;filter:drop-shadow(0 2px 2px #000a)}
#city .hb i{font:700 11px/1.1 var(--display,'Chakra Petch',system-ui);font-style:normal;text-shadow:0 1px 2px #000,0 0 4px #000}
#city .hb:active{transform:scale(.92)}
#city .hb b{position:absolute;top:0;right:4px;min-width:17px;height:17px;border-radius:9px;background:#ff3b4e;border:1.5px solid #fff;color:#fff;font:800 10px/14px system-ui;text-align:center;padding:0 3px}
#city #ct-map{top:64px;right:max(10px,env(safe-area-inset-right,0px));inset:64px max(10px,env(safe-area-inset-right,0px)) auto auto}
#city #ct-hud>#ct-map{inset:64px max(10px,env(safe-area-inset-right,0px)) auto auto;margin:0}
#city #ct-map.off{display:none}
#city #ct-chat{position:absolute;left:196px;bottom:max(16px,env(safe-area-inset-bottom,0px));height:38px;max-width:min(300px,calc(100vw - 600px));display:flex;align-items:center;gap:8px;padding:0 16px 0 8px;border-radius:19px;color:#fff;background:linear-gradient(180deg,rgba(26,34,84,.8),rgba(6,8,30,.86));border:1.5px solid #9fb0dc66;font:600 14px/1 var(--display,system-ui);cursor:pointer;text-shadow:0 1px 2px #000}
#city #ct-chat svg{width:26px;height:26px;flex:none}
#city #ct-chat span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#city #ct-mapb{position:absolute;right:max(252px,calc(env(safe-area-inset-right,0px) + 240px));bottom:max(26px,env(safe-area-inset-bottom,0px));width:52px;display:flex;flex-direction:column;align-items:center;gap:0;background:none;border:0;color:#fff;cursor:pointer;font:inherit}
#city #ct-mapb svg{width:38px;height:38px;filter:drop-shadow(0 2px 2px #000a)}
#city #ct-mapb i{font:700 11px/1 var(--display,system-ui);font-style:normal;text-shadow:0 1px 2px #000}
#city #ct-mapb.dim{opacity:.55}
#city #ct-act.gbtn{width:auto;min-width:148px;height:56px;border-radius:30px;right:max(16px,env(safe-area-inset-right,0px));bottom:max(22px,env(safe-area-inset-bottom,0px));display:flex;align-items:center;justify-content:center;gap:10px;padding:0 24px;font:800 22px/1 var(--display,'Chakra Petch',system-ui);color:#fff;text-shadow:0 2px 0 #7a3000,0 0 6px #7a3000;background:linear-gradient(180deg,#ffe27a 0,#ffb21e 45%,#f07a08 100%);border:3px solid #3a1c00;box-shadow:0 0 0 2px #ffcf5a,0 0 14px #ff9a1ecc,inset 0 2px 0 #fff9,inset 0 -3px 0 #b34f00}
#city #ct-act.gbtn::after{content:"";border-left:15px solid #fff;border-top:10px solid transparent;border-bottom:10px solid transparent;filter:drop-shadow(0 2px 0 #7a3000)}
#city #ct-act.gbtn:not(.hot){filter:saturate(.55) brightness(.8)}
#city #ct-jump.gbtn{width:58px;height:58px;right:max(176px,calc(env(safe-area-inset-right,0px) + 176px));bottom:max(24px,env(safe-area-inset-bottom,0px))}
@media (max-width:760px){#city #ct-chat span{display:none}#city #ct-chat{padding:0 8px}#city .cpill.vip span{display:none}#city .cpill.vip{padding:0 8px 0 34px}#city .hb{width:44px}#city .hb svg{width:30px;height:30px}#city .hb i{font-size:10px}#city #ct-mid{left:calc(max(10px,env(safe-area-inset-left,0px)) + 214px)}}
#city .hb,#city #ct-mapb{box-shadow:none!important;background:none!important;border:0!important;border-radius:0!important}
#city #ct-chat{box-shadow:0 3px 8px #0008!important}
#city #ct-act.gbtn:not(.hot){filter:saturate(.7) brightness(.9)}
#city.sm #ct-prof .av{width:42px;height:42px}#city.sm #ct-prof .xp{width:110px}
`;
let root=null,api=null,started=false,failed=false;
function cityName(){return(amUser&&amUser.display_name)||playerName||'Player'}
  const $=id=>root.querySelector("#ct-"+id),wait=ms=>new Promise(r=>setTimeout(r,ms||30));
  /* ===== ALPHA WOLF BRAND LAYER =====
     Single source of truth for the Alpha Wolf emblem (drawWolf / WOLF outline). Every logo in the city and UI is produced here.
     NOTE: the official logo file was not in the project, so this is a vector reconstruction of "Alpha symbol + wolf head".
     To use the official artwork later, set ALPHA_LOGO_IMAGE to an <img>/canvas in wolfCanvas() and every surface updates. */
  const BR={black:0x07060f,mid:0x0b0a1f,silver:0xc9d2de,steel:0x8d99ab,blue:0x2f8bff,sky:0x5cc8ff,purple:0x6a2cff,deep:0x3a1a8a,gold:0xd9a93a},
   BC={black:'#07060f',mid:'#0b0a1f',silver:'#c9d2de',steel:'#8d99ab',blue:'#2f8bff',sky:'#5cc8ff',purple:'#6a2cff',deep:'#3a1a8a',gold:'#d9a93a'};
  let ALPHA_LOGO_IMAGE=null;
  const RND=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  // wolf head silhouette, left half from top-centre down to the chin (200x200 design space, y down)
  const WOLF_L=[[100,34],[68,32],[34,2],[14,64],[26,100],[16,122],[36,128],[40,152],[70,176],[100,198]];
  const WOLF=WOLF_L.concat(WOLF_L.slice(1,-1).reverse().map(p=>[200-p[0],p[1]]));
  function wolfPath(g,k,ox,oy){g.beginPath();WOLF.forEach((p,i)=>{const x=ox+p[0]*k,y=oy+p[1]*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}
  function drawWolf(g,cx,cy,s,o){o=o||{};const k=s/200,ox=cx-100*k,oy=cy-100*k;g.save();
   if(ALPHA_LOGO_IMAGE){const iw=ALPHA_LOGO_IMAGE.naturalWidth||ALPHA_LOGO_IMAGE.width,ih=ALPHA_LOGO_IMAGE.naturalHeight||ALPHA_LOGO_IMAGE.height,w=s*(o.fit?1.04:1.28),h=w*ih/iw;g.drawImage(ALPHA_LOGO_IMAGE,cx-w/2,cy-h/2,w,h);g.restore();return}
   if(o.glow){g.shadowColor=o.glow;g.shadowBlur=s*.12}
   // head body
   let gr=g.createLinearGradient(0,oy,0,oy+200*k);gr.addColorStop(0,'#f3f6fb');gr.addColorStop(.45,'#aeb9c9');gr.addColorStop(1,'#5b667a');
   wolfPath(g,k,ox,oy);g.fillStyle=gr;g.fill();g.shadowBlur=0;
   // inner ears (deep purple)
   [1,-1].forEach(sd=>{const X=x=>ox+(sd>0?x:200-x)*k,Y=y=>oy+y*k;g.beginPath();g.moveTo(X(62),Y(36));g.lineTo(X(34),Y(12));g.lineTo(X(24),Y(60));g.lineTo(X(46),Y(64));g.closePath();
    const eg=g.createLinearGradient(X(30),Y(10),X(50),Y(64));eg.addColorStop(0,'#7a3cff');eg.addColorStop(1,'#2b1370');g.fillStyle=eg;g.fill()});
   // cheek fur shading
   [1,-1].forEach(sd=>{const X=x=>ox+(sd>0?x:200-x)*k,Y=y=>oy+y*k;g.beginPath();g.moveTo(X(26),Y(100));g.lineTo(X(60),Y(118));g.lineTo(X(40),Y(152));g.lineTo(X(36),Y(128));g.lineTo(X(16),Y(122));g.closePath();g.fillStyle='rgba(60,50,120,.55)';g.fill()});
   // ALPHA "A" cut into the face (negative space), blue crossbar
   g.lineCap='butt';g.lineJoin='miter';g.strokeStyle=BC.black;g.lineWidth=13*k;
   g.beginPath();g.moveTo(ox+58*k,oy+158*k);g.lineTo(ox+100*k,oy+52*k);g.lineTo(ox+142*k,oy+158*k);g.stroke();
   g.strokeStyle=BC.blue;g.lineWidth=7*k;if(o.glow){g.shadowColor=BC.sky;g.shadowBlur=s*.06}
   g.beginPath();g.moveTo(ox+75*k,oy+120*k);g.lineTo(ox+125*k,oy+120*k);g.stroke();g.shadowBlur=0;
   // eyes
   [1,-1].forEach(sd=>{const X=x=>ox+(sd>0?x:200-x)*k,Y=y=>oy+y*k;g.beginPath();g.moveTo(X(50),Y(80));g.lineTo(X(80),Y(94));g.lineTo(X(74),Y(104));g.lineTo(X(46),Y(92));g.closePath();
    g.fillStyle=BC.sky;if(o.glow){g.shadowColor=BC.blue;g.shadowBlur=s*.05}g.fill();g.shadowBlur=0});
   // nose
   g.beginPath();g.moveTo(ox+88*k,oy+170*k);g.lineTo(ox+112*k,oy+170*k);g.lineTo(ox+100*k,oy+190*k);g.closePath();g.fillStyle=BC.black;g.fill();
   // gold rim
   wolfPath(g,k,ox,oy);g.lineJoin='round';g.lineWidth=Math.max(1.5,3.2*k);g.strokeStyle=BC.gold;g.stroke();
   g.restore()}
  const LOGO_CACHE={};
  function wolfCanvas(size,glow){const key=size+(glow?'g':'');if(LOGO_CACHE[key])return LOGO_CACHE[key];const c=document.createElement('canvas');c.width=c.height=size;drawWolf(c.getContext('2d'),size/2,size/2,size*(glow?.86:.96),{glow:glow?BC.blue:0,fit:1});return LOGO_CACHE[key]=c}
  /* ---- materials & textures ---- */
  const PM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.6},o||{}));
  const EM=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||1.4,roughness:.4,metalness:.1});
  const BM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const ADD=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.25,depthWrite:false,blending:THREE.AdditiveBlending,side:2});
  const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const TX=(c,rx,ry)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry||rx);t.anisotropy=2;return t};
  function inst(geo,mat,list,cast){const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();
   list.forEach((e,i)=>{o.position.set(e[0],e[1],e[2]);o.rotation.set(0,e[3]||0,0);const s=e[4]==null?1:e[4];Array.isArray(s)?o.scale.set(s[0],s[1],s[2]):o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(e[5]!=null&&m.setColorAt)m.setColorAt(i,new THREE.Color(e[5]))});
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.castShadow=!!cast;scene.add(m);return m}
  const FAC={};
  // PBR-style facade: dark metal-glass base map + emissive lit windows, per accent colour and height
  function facade(kind,h,seed){const key=kind+'|'+Math.round(h/6)+'|'+(seed||0);if(FAC[key])return FAC[key];
   const r=RND(h*7+(seed||0)*131+kind.length*17),pal={blue:['#5cc8ff','#2f8bff','#bfe6ff'],purple:['#9a6bff','#6a2cff','#d0b8ff'],gold:['#ffd27a','#d9a93a','#fff0c8']}[kind]||[kind,kind,'#ffffff'];
   const a=cvs(128,128),e=cvs(128,128),ga=a.getContext('2d'),ge=e.getContext('2d');
   ga.fillStyle='#0b0d1f';ga.fillRect(0,0,128,128);ge.fillStyle='#000';ge.fillRect(0,0,128,128);
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*32+4,Y=y*32+5;const gg=ga.createLinearGradient(X,Y,X+24,Y+22);gg.addColorStop(0,'#1d2a55');gg.addColorStop(1,'#0e1230');ga.fillStyle=gg;ga.fillRect(X,Y,24,22);
    if(r()<.62){ge.fillStyle=pal[(r()*3)|0];ge.globalAlpha=.55+r()*.45;ge.fillRect(X,Y,24,22);ge.globalAlpha=1}}
   ga.fillStyle='#38405f';for(let y=0;y<4;y++)ga.fillRect(0,y*32,128,3);ga.fillStyle='#8d99ab';for(let x=0;x<4;x++)ga.fillRect(x*32,0,2,128);
   const mp=TX(a,3,Math.max(1,h/8)),em=TX(e,3,Math.max(1,h/8));
   return FAC[key]=new THREE.MeshStandardMaterial({map:mp,emissiveMap:em,emissive:0xffffff,emissiveIntensity:.95,roughness:.32,metalness:.6})}
  function asphaltTex(){const c=cvs(256,256),g=c.getContext('2d'),r=RND(9);g.fillStyle='#171a30';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=20+r()*34|0;g.fillStyle=`rgb(${v},${v+3},${v+22})`;g.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}
   return TX(c,130,130)}
  function paveTex(stone){const c=cvs(128,128),g=c.getContext('2d'),r=RND(stone?4:5);g.fillStyle=stone?'#262a44':'#2d3256';g.fillRect(0,0,128,128);
   for(let i=0;i<900;i++){const v=(stone?40:50)+r()*22|0;g.fillStyle=`rgb(${v},${v+4},${v+30})`;g.fillRect(r()*128,r()*128,2,2)}
   g.strokeStyle=stone?'#59627f':'#414a78';g.lineWidth=2;g.strokeRect(1,1,126,126);g.beginPath();g.moveTo(64,0);g.lineTo(64,128);g.moveTo(0,64);g.lineTo(128,64);g.stroke();
   if(stone){g.strokeStyle='#d9a93a';g.lineWidth=1.5;g.strokeRect(10,10,108,108)}
   return TX(c,stone?8:10,stone?8:10)}
  function plazaTex(){const c=cvs(512,512),g=c.getContext('2d');g.fillStyle='#0d1030';g.fillRect(0,0,512,512);const r=RND(3);for(let i=0;i<2500;i++){const v=22+r()*20|0;g.fillStyle=`rgb(${v},${v+4},${v+34})`;g.fillRect(r()*512,r()*512,2,2)}
   g.translate(256,256);[240,200,150,92].forEach((R,i)=>{g.strokeStyle=i%2?BC.silver:BC.blue;g.lineWidth=i%2?2:4;g.globalAlpha=.8;g.beginPath();g.arc(0,0,R,0,6.283);g.stroke()});g.globalAlpha=1;
   g.strokeStyle=BC.gold;g.lineWidth=2;for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.moveTo(Math.cos(a)*100,Math.sin(a)*100);g.lineTo(Math.cos(a)*190,Math.sin(a)*190);g.stroke()}
   return new THREE.CanvasTexture(c)}
  /* ---- lettering and sign plates ---- */
  function letters(text,w,h,col,glow){const c=cvs(1024,Math.round(1024*h/w)),g=c.getContext('2d');g.font='900 '+Math.round(c.height*.62)+'px Orbitron,sans-serif';g.textAlign='center';g.textBaseline='middle';
   let fs=c.height*.62;while(g.measureText(text).width>c.width*.94&&fs>10){fs-=4;g.font='900 '+fs+'px Orbitron,sans-serif'}
   const gr=g.createLinearGradient(0,c.height*.15,0,c.height*.85);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,col||'#c9d2de');gr.addColorStop(1,'#7b879a');
   g.shadowColor=glow||BC.blue;g.shadowBlur=c.height*.16;g.fillStyle=gr;g.fillText(text,c.width/2,c.height/2+2);g.shadowBlur=0;g.fillText(text,c.width/2,c.height/2+2);
   const t=new THREE.CanvasTexture(c);return t}
  function letterMesh(text,w,h,col,glow,dbl){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:letters(text,w,h,col,glow),transparent:true,depthWrite:false,fog:false,side:dbl?2:0}));return m}
  function letterSprite(text,w,h,col,glow){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:letters(text,w,h,col,glow),transparent:true,depthWrite:false,fog:false}));s.scale.set(w,h,1);return s}
  // facade sign plate: midnight panel, silver rim, accent underline, wolf at left
  function plate(text,accent,w,h){const c=cvs(1024,Math.round(1024*h/w)),g=c.getContext('2d'),H=c.height;
   const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#14142e');bg.addColorStop(1,'#05040f');g.fillStyle=bg;g.fillRect(0,0,1024,H);
   g.strokeStyle='#c9d2de';g.lineWidth=7;g.strokeRect(5,5,1014,H-10);g.fillStyle=accent;g.fillRect(14,H-26,996,10);g.fillStyle=BC.gold;g.fillRect(14,H-12,996,3);
   drawWolf(g,H*.52,H*.47,H*.78,{glow:BC.blue});
   let fs=H*.5;g.font='900 '+fs+'px Orbitron,sans-serif';const tw=1024-H*1.05-50;while(g.measureText(text).width>tw&&fs>10){fs-=3;g.font='900 '+fs+'px Orbitron,sans-serif'}
   g.textAlign='left';g.textBaseline='middle';const gr=g.createLinearGradient(0,H*.2,0,H*.7);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#9aa6b8');g.shadowColor=accent;g.shadowBlur=H*.12;g.fillStyle=gr;g.fillText(text,H*1.05,H*.47);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),fog:false}));return m}
  function logoPlane(s,glow,dbl){return new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wolfCanvas(512,glow!==false)),transparent:true,depthWrite:false,side:dbl?2:0,fog:false}))}
  // extruded 3D wolf head (same outline as the emblem) for the monument
  function wolfSolid(h,depth,mat,inlay){const sh=new THREE.Shape();WOLF.forEach((p,i)=>{const x=(p[0]-100)*h/200,y=(100-p[1])*h/200;i?sh.lineTo(x,y):sh.moveTo(x,y)});
   const geo=new THREE.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:true,bevelThickness:depth*.12,bevelSize:h*.01,bevelSegments:2,curveSegments:2}),g=new THREE.Group(),m=new THREE.Mesh(geo,mat);m.castShadow=true;g.add(m);
   const k=h/200,P=(x,y)=>[(x-100)*k,(100-y)*k];
   const legL=new THREE.Shape([P(52,158),P(94,52),P(106,52),P(64,158)].map(p=>new THREE.Vector2(p[0],p[1]))),legR=new THREE.Shape([P(148,158),P(106,52),P(94,52),P(136,158)].map(p=>new THREE.Vector2(p[0],p[1])));
   const dk=new THREE.MeshStandardMaterial({color:0x07060f,roughness:.35,metalness:.7});[legL,legR].forEach(s=>{const e=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:depth*.3,bevelEnabled:false}),dk);e.position.z=depth*1.12;g.add(e)});
   const bar=new THREE.Mesh(new THREE.BoxGeometry(50*k,6*k,depth*.3),EM(BR.blue,1.8));bar.position.set(0,-20*k,depth*1.2);g.add(bar);
   [1,-1].forEach(sd=>{const e=new THREE.Shape([[50,80],[80,94],[74,104],[46,92]].map(p=>{const q=P(p[0],p[1]);return new THREE.Vector2(sd*q[0],q[1])}));const ey=new THREE.Mesh(new THREE.ShapeGeometry(e),new THREE.MeshBasicMaterial({color:BR.sky,side:2}));ey.position.z=depth*1.15;g.add(ey)});
   return g}
  /* ---- digital billboards: screens hold slide textures; AlphaScreens is the hook for future dynamic content (no network, no fake live data) ---- */
  const SCREENS=[],SLIDE={};
  function slide(id,draw){const c=cvs(512,256),g=c.getContext('2d'),bg=g.createLinearGradient(0,0,512,256);bg.addColorStop(0,'#07060f');bg.addColorStop(1,'#1a0f45');g.fillStyle=bg;g.fillRect(0,0,512,256);
   g.strokeStyle='#c9d2de';g.lineWidth=4;g.strokeRect(4,4,504,248);draw(g);return SLIDE[id]=new THREE.CanvasTexture(c)}
  function txt(g,t,x,y,sz,col,al){g.font='900 '+sz+'px Orbitron,sans-serif';g.textAlign=al||'left';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y)}
  function makeSlides(){
   slide('brand',g=>{drawWolf(g,110,128,190,{glow:BC.blue});txt(g,'ALPHA',270,100,54,'#fff');txt(g,'MULTI',270,160,54,BC.sky);g.fillStyle=BC.gold;g.fillRect(270,196,200,4)});
   slide('wolf',g=>{const r=g.createRadialGradient(256,128,10,256,128,230);r.addColorStop(0,'rgba(106,44,255,.7)');r.addColorStop(1,'rgba(7,6,15,0)');g.fillStyle=r;g.fillRect(0,0,512,256);drawWolf(g,256,128,230,{glow:BC.blue})});
   slide('tournament',g=>{txt(g,'TOURNAMENTS',256,70,42,'#fff','center');g.fillStyle=BC.purple;g.fillRect(60,108,392,4);txt(g,'Schedules appear here',256,150,22,BC.silver,'center');txt(g,'Content slot - connect your event data',256,190,15,BC.steel,'center');drawWolf(g,52,52,60);drawWolf(g,460,52,60)});
   slide('event',g=>{txt(g,'EVENT CENTER',256,70,40,'#fff','center');g.fillStyle=BC.gold;g.fillRect(60,108,392,4);txt(g,'Upcoming events appear here',256,150,22,BC.silver,'center');txt(g,'Content slot - connect your event data',256,190,15,BC.steel,'center')});
   slide('character',g=>{g.fillStyle='#1b1040';g.fillRect(300,10,200,236);g.fillStyle='#ff8a00';g.beginPath();g.arc(400,100,36,0,6.3);g.fill();g.fillStyle='#2a1a6a';g.beginPath();g.ellipse(400,220,70,80,0,Math.PI,0);g.fill();g.strokeStyle='#ff8a00';g.lineWidth=3;g.beginPath();g.ellipse(400,220,70,80,0,Math.PI,0);g.stroke();
    txt(g,'CHARACTER',30,80,16,BC.steel);txt(g,'BLAZE',30,125,46,'#fff');txt(g,'CARTER',30,172,46,'#ff8a00');txt(g,'Placeholder artwork',30,214,14,BC.steel)});
   B.forEach(b=>slide(b.k,g=>{g.fillStyle=b.c;g.globalAlpha=.9;g.fillRect(20,20,8,216);g.globalAlpha=1;txt(g,b.n,44,92,b.n.length>12?34:40,'#fff');txt(g,b.d,44,150,17,BC.silver);txt(g,'ALPHA MULTI',44,214,16,b.c);drawWolf(g,430,70,80);
    g.strokeStyle=b.c;g.lineWidth=5;if(b.k==='chess'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2){g.fillStyle=b.c;g.fillRect(360+i*18,140+j*18,18,18)}}else if(b.k==='ludo'){['#ff3b3b','#2cff8a','#ffd400','#3d8bff'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(366+(i%2)*38,150+(i>>1)*38,34,34)})}else if(b.k==='pool'){g.beginPath();g.arc(420,190,38,0,6.3);g.stroke();txt(g,'8',420,192,40,b.c,'center')}else if(b.k==='mafia'){g.beginPath();g.moveTo(420,140);g.lineTo(460,190);g.lineTo(420,240);g.lineTo(380,190);g.closePath();g.stroke()}else if(b.k==='arena'){g.beginPath();g.arc(420,190,38,0,6.3);g.moveTo(382,190);g.lineTo(458,190);g.moveTo(420,152);g.lineTo(420,228);g.stroke()}else if(b.k==='social'){g.strokeRect(372,150,70,44);g.strokeRect(396,176,70,44)}else if(b.k==='mall'){g.strokeRect(380,160,80,70);g.beginPath();g.arc(420,160,18,Math.PI,0);g.stroke()}else{g.beginPath();for(let i=0;i<10;i++){const a=i*.628-1.57,r=i%2?18:40;g.lineTo(420+Math.cos(a)*r,190+Math.sin(a)*r)}g.closePath();g.stroke()}}));
  }
  function screen(id,w,h,slides,fr){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({map:SLIDE[slides[0]],fog:false,toneMapped:false}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.z=.32;g.add(m);
   const f=PM(BR.black,{metalness:.8,roughness:.3});[[0,h/2+.4,w+1.2,.8],[0,-h/2-.4,w+1.2,.8]].forEach(a=>{const b=new THREE.Mesh(new THREE.BoxGeometry(a[2],a[3],.7),f);b.position.set(a[0],a[1],0);g.add(b)});
   [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.8,h+1.6,.7),f);b.position.set(s*(w/2+.4),0,0);g.add(b)});
   const gl=new THREE.Mesh(new THREE.BoxGeometry(w+1.4,.16,.2),EM(BR.blue,1.6));gl.position.set(0,h/2+.86,.3);g.add(gl);const gl2=gl.clone();gl2.position.y=-h/2-.86;g.add(gl2);
   const S={id,g,mat,slides,i:0,t:Math.random()*4,dyn:false};SCREENS.push(S);return S}
  window.AlphaScreens={ids:()=>SCREENS.map(s=>s.id),
   // future dynamic content: pass a canvas, image, video element or THREE.Texture. Rotation pauses for that screen. Nothing is fetched here.
   setContent(id,src){const s=SCREENS.find(q=>q.id===id);if(!s)return false;const t=src&&src.isTexture?src:(src instanceof HTMLVideoElement?new THREE.VideoTexture(src):new THREE.CanvasTexture(src));s.mat.map=t;s.mat.needsUpdate=true;s.dyn=true;return true},
   setSlides(id,list){const s=SCREENS.find(q=>q.id===id);if(!s)return false;s.slides=list;s.dyn=false;return true}};
  function screensTick(ts){SCREENS.forEach(s=>{if(s.dyn||s.slides.length<2)return;const n=Math.floor((ts/1000+s.t)/6)%s.slides.length;if(n!==s.i){s.i=n;s.mat.map=SLIDE[s.slides[n]]}})}
  /* ---- vehicles (visual only; none are drivable) ---- */
  const VG={wheel:new THREE.CylinderGeometry(.42,.42,.34,14),hub:new THREE.CylinderGeometry(.24,.24,.36,10),box:new THREE.BoxGeometry(1,1,1)};
  let VM=null;function vmats(){if(VM)return VM;const dec=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wolfCanvas(128,false)),transparent:true,depthWrite:false});return VM={tire:PM(0x0a0a10,{metalness:.1,roughness:.8}),hub:PM(BR.silver,{metalness:.95,roughness:.2}),glass:PM(0x0a1030,{metalness:.9,roughness:.08}),head:BM(0xeaf6ff),tail:BM(0xff2840),dec,black:PM(BR.black,{metalness:.8,roughness:.25}),silver:PM(BR.silver,{metalness:.9,roughness:.25}),gold:PM(BR.gold,{metalness:.9,roughness:.3}),glow:new THREE.MeshBasicMaterial({color:BR.blue,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending})}}
  function vb(g,w,h,d,m,x,y,z,rx){const o=new THREE.Mesh(VG.box,m);o.scale.set(w,h,d);o.position.set(x,y,z);if(rx)o.rotation.x=rx;g.add(o);return o}
  function wheels(g,xs,zs,r){const V=vmats();xs.forEach(x=>zs.forEach(z=>{const w=new THREE.Mesh(VG.wheel,V.tire);w.rotation.z=Math.PI/2;w.position.set(x,.42*(r||1),z);w.scale.set(r||1,1,r||1);g.add(w);const hb=new THREE.Mesh(VG.hub,V.hub);hb.rotation.z=Math.PI/2;hb.position.set(x+Math.sign(x)*.02,.42*(r||1),z);hb.scale.set(r||1,1,r||1);g.add(hb)}))}
  function decal(g,s,x,y,z,rx,ry){const d=new THREE.Mesh(new THREE.PlaneGeometry(s,s),vmats().dec);d.position.set(x,y,z);d.rotation.set(rx||0,ry||0,0);g.add(d)}
  function underglow(g,w,l,c){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),c?new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}):vmats().glow);m.rotation.x=-Math.PI/2;m.position.y=.1;g.add(m)}
  function sportsCar(acc){const V=vmats(),g=new THREE.Group(),ac=EM(acc,.9),body=PM(BR.black,{metalness:.85,roughness:.22});
   vb(g,2.3,.55,4.8,body,0,.62,0);vb(g,2,.45,1.5,body,0,.95,1.5,-.22);vb(g,1.7,.55,1.9,V.glass,0,1.1,-.35);vb(g,1.8,.14,1.8,body,0,1.42,-.4);
   vb(g,.16,.05,4.6,ac,.45,.92,.1);vb(g,.16,.05,4.6,ac,-.45,.92,.1);vb(g,2.3,.08,.5,V.silver,0,.38,2.45);vb(g,2.2,.12,.5,body,0,1.15,-2.4);[-1,1].forEach(s=>vb(g,.1,.35,.4,body,s*.9,1,-2.35));
   vb(g,.7,.14,.1,V.head,.7,.78,2.42);vb(g,.7,.14,.1,V.head,-.7,.78,2.42);vb(g,1.8,.12,.1,V.tail,0,.8,-2.42);wheels(g,[-1.1,1.1],[-1.5,1.5]);decal(g,1,0,1.01,.9,-Math.PI/2+.22,0);underglow(g,2.6,5);return g}
  function luxCar(acc){const V=vmats(),g=new THREE.Group(),body=PM(0x14162e,{metalness:.9,roughness:.2});
   vb(g,2.4,.8,5.6,body,0,.7,0);vb(g,2.1,.7,3,V.glass,0,1.4,-.2);vb(g,2,.12,3.1,body,0,1.8,-.2);vb(g,2.42,.08,5.4,V.gold,0,.85,0);vb(g,1.2,.5,.1,V.silver,0,.7,2.82);
   vb(g,.7,.16,.1,V.head,.8,.95,2.82);vb(g,.7,.16,.1,V.head,-.8,.95,2.82);vb(g,2,.14,.1,V.tail,0,.95,-2.82);wheels(g,[-1.15,1.15],[-1.75,1.75]);decal(g,.7,0,1.12,2.2,-Math.PI/2+.05,0);underglow(g,2.6,5.8,BR.purple);return g}
  function cityBus(){const V=vmats(),g=new THREE.Group(),body=PM(0xdfe6f2,{metalness:.7,roughness:.3});
   vb(g,2.7,2.7,10.5,body,0,1.9,0);vb(g,2.74,.9,9.8,V.glass,0,2.45,0);vb(g,2.74,.35,10.6,EM(BR.blue,1),0,1.15,0);vb(g,2.4,.35,.1,EM(BR.purple,1.6),0,3.05,5.28);
   vb(g,2.2,.5,.1,V.head,0,.85,5.28);vb(g,2.2,.2,.1,V.tail,0,1.1,-5.28);wheels(g,[-1.3,1.3],[-3.4,3.4],1.1);[-1,1].forEach(s=>decal(g,2.2,s*1.38,1.9,-1,0,s*Math.PI/2));underglow(g,2.8,10.8);return g}
  function bike(acc){const V=vmats(),g=new THREE.Group();[1.1,-1.1].forEach(z=>{const w=new THREE.Mesh(VG.wheel,V.tire);w.rotation.z=Math.PI/2;w.scale.set(1.05,.7,1.05);w.position.set(0,.44,z);g.add(w)});
   vb(g,.4,.5,1.6,PM(BR.black,{metalness:.85,roughness:.25}),0,.75,0);vb(g,.46,.28,.8,EM(acc,.9),0,1.05,.25);vb(g,.8,.08,.08,V.silver,0,1.15,.85);vb(g,.3,.2,.1,V.head,0,.95,1.3);vb(g,.3,.08,.1,V.tail,0,.9,-.9);vb(g,.3,.1,.7,V.black,0,1.0,-.45);underglow(g,.8,2.2);return g}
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
   const ac=PM(col,{emissive:col,emissiveIntensity:.5,metalness:.55,roughness:.4});box(24,h,24,facade(b.c,h,1),0,0,0,g);box(25,.8,25,M(0x1a1740),0,h,0,g);box(25,.5,25,ac,0,h+.8,0,g);
   const ed=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(24.3,h,24.3)),new THREE.LineBasicMaterial({color:col}));ed.position.y=h/2;g.add(ed);
   box(11,.6,5,ac,0,7.4,14,g);const gl=new THREE.Mesh(new THREE.CircleGeometry(8,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.set(0,.15,17);g.add(gl);
   box(6,7,.6,M(col,col,.85),0,0,12.1,g);
   const k=b.k;
   if(k==="chess"){const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d");for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?"#fff":"#111";x.fillRect(i*32,j*32,32,32)}const m=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,h-4,12.2);g.add(m);[-11,11].forEach(sx=>{cyl(2.6,h+8,M(0xe9f9ff),sx,0,10,g);box(5.6,1.6,5.6,ac,sx,h+8,10,g)})}
   if(k==="ludo"){["#ff3b3b","#2cff8a","#ffd400","#3d8bff"].forEach((cc,i)=>box(6,6,6,M(cc,cc,.5),(i%2?4:-4)*1.6,h+1.3,(i<2?-1:1)*4,g))}
   if(k==="pool"){const d=new THREE.Mesh(new THREE.SphereGeometry(12,18,8,0,6.283,0,1.571),M(0x0f8f4a,0x0a6a30,.6));d.scale.y=.5;d.position.y=h+1.2;g.add(d);const s=new THREE.Mesh(new THREE.SphereGeometry(3,12,10),M(0x111111,0xffffff,.1));s.position.y=h+8;g.add(s)}
   if(k==="mafia"){const r=new THREE.Mesh(new THREE.ConeGeometry(17,10,4),M(0x3a0612,0x500010,.5));r.rotation.y=Math.PI/4;r.position.y=h+6;r.castShadow=true;g.add(r);[-8,-3,3,8].forEach(x=>cyl(1,h-3,M(0xffc933,0xffc933,.4),x,0,13.2,g))}
   if(k==="arena"){const t=new THREE.Mesh(new THREE.TorusGeometry(13,1.2,8,28),ac);t.rotation.x=Math.PI/2;t.position.y=h+3;g.add(t);[[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>cyl(.8,h+10,ac,p[0],0,p[1],g,8))}
   if(k==="social"){cyl(4,h+16,M(0x4a2a8a,col,.4),-6,0,-4,g);const s=new THREE.Mesh(new THREE.SphereGeometry(3.4,14,10),ac);s.position.set(-6,h+19,-4);g.add(s)}
   if(k==="mall"){box(16,5,16,M(0x1a4a8a,col,.5),0,h+1.3,0,g);[-9,9].forEach(x=>cyl(1.6,h+4,ac,x,0,12.4,g))}
   if(k==="event"){const d=new THREE.Mesh(new THREE.SphereGeometry(10,18,10,0,6.283,0,1.571),M(0xff4fd8,0xff2d9a,.7));d.position.y=h+1.2;g.add(d);[-8,8].forEach(x=>{const b2=new THREE.Mesh(new THREE.ConeGeometry(3.5,28,10,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,side:2,depthWrite:false}));b2.position.set(x,h+14,6);b2.rotation.z=x>0?-.35:.35;g.add(b2)})}
   upgrade(g,b,h,ac,col);brandBuilding(g,b,h,col);return g}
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

  const GC={};
  function bx(w,h,d,mat,x,y,z,par,cast){const k=w+'|'+h+'|'+d,m=new THREE.Mesh(GC[k]||(GC[k]=new THREE.BoxGeometry(w,h,d)),mat);m.position.set(x,y+h/2,z);if(cast)m.castShadow=true;(par||scene).add(m);return m}
  function cn(r,h,mat,x,y,z,par,seg,r2){const m=new THREE.Mesh(new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||16),mat);m.position.set(x,y+h/2,z);(par||scene).add(m);return m}
  function beamAt(x,y,z,c,len,tilt){const o1=new THREE.Group(),o2=new THREE.Group(),m=new THREE.Mesh(new THREE.ConeGeometry(len/18,len,12,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.14,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=Math.PI;m.position.y=len/2;o2.rotation.z=tilt==null?.28:tilt;o2.add(m);o1.add(o2);o1.position.set(x,y,z);scene.add(o1);X.beams.push(o1);return o1}
  function tower(i,j){const x=i*50,z=j*50,hs=[30,50,70],a=Math.abs(i*7+j*3),hh=hs[a%3]+(a*13%5)*3,v=(a+Math.abs(i*j))%4,kind=['blue','purple','gold'][(Math.abs(i)+Math.abs(j))%3],fm=facade(kind,hh,v),
    steel=PM(0x1a1d3a,{metalness:.9,roughness:.28}),silver=PM(BR.silver,{metalness:.95,roughness:.22}),accE=EM(kind==='gold'?BR.gold:kind==='purple'?BR.purple:BR.blue,1.5),det=new THREE.Group();det.position.set(x,.3,z);
    bx(26,2.6,26,steel,0,0,0,det);bx(26.2,.5,26.2,EM(BR.gold,.9),0,2.6,0,det);let top=hh,tw=24;
    if(v===0){bx(24,hh,24,fm,0,2.6,0,det,true).receiveShadow=true;bx(18,hh*.3,18,fm,0,hh+2.6,0,det);bx(11,hh*.18,11,fm,0,hh*1.3+2.6,0,det);top=hh*1.48+2.6;bx(12,.5,12,accE,0,top,0,det);[[-12,-12],[12,-12],[-12,12],[12,12]].forEach(p=>bx(.9,hh+1,.9,silver,p[0],2.6,p[1],det))}
    else if(v===1){bx(22,hh,22,fm,0,2.6,0,det,true).receiveShadow=true;bx(23,.7,23,silver,0,hh+2.6,0,det);top=hh+3.3;tw=22;const sp=new THREE.Mesh(new THREE.ConeGeometry(2.4,26,8),silver);sp.position.y=top+13;det.add(sp);bx(5,.5,5,accE,0,top,0,det);top+=26}
    else if(v===2){for(let s=0;s<3;s++){const m=bx(21-s*2,hh/3,21-s*2,fm,0,2.6+s*hh/3,0,det,s===0);m.rotation.y=s*.16;bx(22-s*2,.35,22-s*2,accE,0,2.6+(s+1)*hh/3-.2,0,det).rotation.y=s*.16}tw=21;top=hh+2.6}
    else{[-7,7].forEach((tx,q)=>{const th=hh*(q?.85:1);bx(10,th,22,fm,tx,2.6,0,det,true);bx(10.4,.6,22.4,silver,tx,th+2.6,0,det)});bx(5,3,6,PM(0x2a3a7a,{metalness:.9,roughness:.1,transparent:true,opacity:.7}),0,hh*.55,0,det);bx(5.2,.3,6.2,accE,0,hh*.55+3,0,det);bx(5.2,.3,6.2,accE,0,hh*.55,0,det);top=hh+3.2;tw=24}
    const hv=PM(0x2a2f55,{metalness:.7,roughness:.5});[[-4,-5,3,2],[4,5,2.4,1.6],[-3,6,2,2]].forEach(q=>{if(v!==1)bx(q[2],1.4,q[3],hv,q[0]*(v===0?.6:1),top,q[1]*(v===0?.6:1),det)});
    const mast=cn(.18,9,silver,v===3?-7:0,top,0,det,6);const bc=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),new THREE.MeshBasicMaterial({color:0xff3050}));bc.position.set(v===3?-7:0,top+9.4,0);det.add(bc);bea.push(bc);
    if(hh>=50&&a%2===0){const sg=-Math.sign(i),s=screen('t'+i+'_'+j,14,6.6,[['tournament','brand','wolf','event'][a%4],B[(a+i+4)%8].k,'brand'],0);s.g.position.set(sg*(tw/2+.3),hh*.55,0);s.g.rotation.y=sg*Math.PI/2;det.add(s.g)}
    const low=new THREE.Mesh(GC.lb||(GC.lb=new THREE.BoxGeometry(24,1,24)),fm);low.scale.y=hh+2.6;low.position.y=(hh+2.6)/2;const sm=new THREE.Group();sm.position.set(x,.3,z);sm.add(low);
    const lod=new THREE.LOD();lod.addLevel(det,0);lod.addLevel(sm,150);scene.add(lod)}
  function lampSet(list,logoList){const pole=inst(new THREE.CylinderGeometry(.16,.22,8,6),PM(BR.silver,{metalness:.95,roughness:.3}),list.map(p=>[p[0],4.3,p[1]])),
    head=inst(GC.lh||(GC.lh=new THREE.BoxGeometry(1.5,.24,.6)),EM(0xcfe6ff,1.8),list.map(p=>[p[0],8.3,p[1],p[2]||0])),
    col=inst(new THREE.CylinderGeometry(.3,.3,.3,8),PM(BR.gold,{metalness:.9,roughness:.3}),list.map(p=>[p[0],1.6,p[1]])),
    gl=inst(new THREE.CircleGeometry(6,16).rotateX(-Math.PI/2),GM,list.map(p=>[p[0],.45,p[1]]));
    if(logoList){const lm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wolfCanvas(128,false)),transparent:true,depthWrite:false}),logoList.length),o=new THREE.Object3D();logoList.forEach((p,i)=>{o.position.set(p[0],3.4,p[1]);o.rotation.y=p[2];o.updateMatrix();lm.setMatrixAt(i,o.matrix)});lm.frustumCulled=false;scene.add(lm)}}
  async function init(){
   setP(5,"Booting engine");
   ren=new THREE.WebGLRenderer({canvas:$("c"),antialias:false,powerPreference:"high-performance"});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;
   scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0824);scene.fog=new THREE.Fog(0x171048,70,300);
   cam=new THREE.PerspectiveCamera(60,1,.5,900);
   {const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#03020c');gr.addColorStop(.35,'#0c0b34');gr.addColorStop(.5,'#2b1a82');gr.addColorStop(.58,'#3a72e6');gr.addColorStop(1,'#3a72e6');g.fillStyle=gr;g.fillRect(0,0,4,256);
   const sky=new THREE.Mesh(new THREE.SphereGeometry(600,16,12),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky);
   const sp=[],r=RND(77);for(let i=0;i<500;i++){const a=r()*6.283,e=.15+r()*1.3;sp.push(Math.cos(a)*Math.cos(e)*550,Math.sin(e)*550,Math.sin(a)*Math.cos(e)*550)}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false})));
   const mn=new THREE.Mesh(new THREE.SphereGeometry(24,16,12),new THREE.MeshBasicMaterial({color:0xdfe9ff,fog:false}));mn.position.set(-300,230,-420);scene.add(mn)}
   // reflections: small procedural environment (one-time PMREM) so metals/glass pick up the blue/purple city glow
   try{const es=new THREE.Scene(),ec=cvs(4,256),eg=ec.getContext('2d'),gr=eg.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#0a0830');gr.addColorStop(.5,'#2a1a7a');gr.addColorStop(.62,'#3a6fe0');gr.addColorStop(1,'#10103a');eg.fillStyle=gr;eg.fillRect(0,0,4,256);
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,12),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ec),side:THREE.BackSide})));
    [[BR.sky,0,14],[BR.purple,1.6,22],[0xffffff,3.2,10],[BR.gold,4.8,18],[BR.blue,6,26]].forEach(q=>{const m=new THREE.Mesh(new THREE.BoxGeometry(16,3,1),new THREE.MeshBasicMaterial({color:new THREE.Color(q[0]).multiplyScalar(2)}));m.position.set(Math.cos(q[1])*38,q[2],Math.sin(q[1])*38);m.lookAt(0,q[2],0);es.add(m)});
    const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){console.warn('env map skipped',e)}
   scene.add(new THREE.HemisphereLight(0x6d86ff,0x140a34,.8));
   sun=new THREE.DirectionalLight(0xb9c9ff,.85);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-70;sc.right=sc.top=70;sc.far=240;scene.add(sun,sun.target);
   const rim=new THREE.DirectionalLight(0x7a3cff,.35);rim.position.set(-60,40,-80);scene.add(rim);
   onResize();addEventListener("resize",onResize);
   try{await Promise.race([document.fonts.ready,wait(1500)]);await Promise.race([document.fonts.load('900 40px Orbitron'),wait(800)])}catch(e){}
   makeSlides();const X={peds:[],drones:[],trains:[],beams:[],rings:[],fountains:[],pulse:[]};window.X=X;
   setP(18,"Laying roads");await wait();
   const L6=[-125,-75,-25,25,75,125],gm=new THREE.Mesh(new THREE.PlaneGeometry(520,520),new THREE.MeshStandardMaterial({map:asphaltTex(),roughness:.55,metalness:.15}));gm.rotation.x=-Math.PI/2;gm.receiveShadow=true;scene.add(gm);
   const walk=new THREE.MeshStandardMaterial({map:paveTex(false),roughness:.6,metalness:.2}),stone=new THREE.MeshStandardMaterial({map:paveTex(true),roughness:.45,metalness:.3});
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)bx(40,.3,40,(i===0&&Math.abs(j)>=2)?stone:walk,i*50,0,j*50).receiveShadow=true;
   { // gold centre dashes (skipping intersections), silver edge lines, curb light strips
    const dl=[];L6.forEach(l=>{for(let t=-170;t<170;t+=17){if(L6.some(c=>Math.abs(t-c)<8))continue;dl.push([t,.06,l,0,[1,1,1]]);dl.push([l,.06,t,Math.PI/2,[1,1,1]])}});
    inst(new THREE.BoxGeometry(4,.05,.35),BM(BR.gold),dl);
    const el=[];L6.forEach(l=>{for(let c=-150;c<=150;c+=50)[-4.4,4.4].forEach(s=>{el.push([c,.06,l+s,0,[38,1,1]]);el.push([l+s,.06,c,0,[1,1,1]].concat([]));el[el.length-1][3]=Math.PI/2;el[el.length-1][4]=[38,1,1]})});
    inst(new THREE.BoxGeometry(1,.05,.22),BM(0xaab6c8),el);
    const cu=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*50,z=j*50;cu.push([x,.3,z-20,0,[40,1,1]],[x,.3,z+20,0,[40,1,1]],[x-20,.3,z,Math.PI/2,[40,1,1]],[x+20,.3,z,Math.PI/2,[40,1,1]])}
    inst(new THREE.BoxGeometry(1,.1,.3),EM(BR.blue,1.2),cu)}
   { // intersections: subtle paving ring, crosswalks, signals, street signs
    const ic=cvs(128,128),ig=ic.getContext('2d');ig.translate(64,64);ig.strokeStyle=BC.blue;ig.lineWidth=4;ig.globalAlpha=.7;ig.beginPath();ig.arc(0,0,52,0,6.3);ig.stroke();ig.strokeStyle=BC.purple;ig.lineWidth=3;ig.beginPath();ig.arc(0,0,40,0,6.3);ig.stroke();ig.strokeStyle=BC.gold;ig.globalAlpha=.8;ig.lineWidth=2;ig.beginPath();ig.moveTo(0,-30);ig.lineTo(24,0);ig.lineTo(0,30);ig.lineTo(-24,0);ig.closePath();ig.stroke();
    const il=[];L6.forEach(a=>L6.forEach(b=>il.push([a,.08,b,0,9.2])));inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(ic),transparent:true,depthWrite:false}),il);
    const gl=[-75,-25,25,75],cw=[];gl.forEach(Xc=>gl.forEach(Zc=>[-7.5,7.5].forEach(s=>{for(let q=-4.5;q<=4.6;q+=1.8){cw.push([Xc+q,.07,Zc+s,0]);cw.push([Xc+s,.07,Zc+q,Math.PI/2])}})));
    inst(new THREE.BoxGeometry(.9,.05,3.5),BM(0xdfe6ff),cw);
    const sg=(on)=>{const c=cvs(64,128),g=c.getContext('2d');g.fillStyle='#07060f';g.fillRect(0,0,64,128);[['#ff3030',on===0],['#ffb020',false],['#30ff90',on===2]].forEach((q,i)=>{g.fillStyle=q[1]?q[0]:'#2a2a3a';g.beginPath();g.arc(32,24+i*40,15,0,6.3);g.fill()});return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})};
    const sp=[],sh1=[],sh2=[];gl.forEach(Xc=>gl.forEach(Zc=>[[1,1],[-1,-1]].forEach(q=>{const px=Xc+q[0]*5.9,pz=Zc+q[1]*5.9;sp.push([px,3.6,pz]);sh1.push([px,6.9,pz,0]);sh2.push([px+q[0]*.0,6.9,pz,Math.PI/2])})));
    inst(new THREE.CylinderGeometry(.14,.18,7,6),PM(0x2a2f55,{metalness:.8,roughness:.4}),sp);const hg=new THREE.BoxGeometry(.7,1.9,.7);inst(hg,sg(2),sh1);inst(hg,sg(0),sh2);
    const nm=['ALPHA AVE','CHAMPION ST','WOLF WAY','SILVER RD','MIDNIGHT ST','ROYAL BLVD'];
    [[25,75],[-25,75],[75,25],[-75,-25],[25,-75],[-75,75],[75,-75],[-25,-25]].forEach((p,n)=>{const g=new THREE.Group(),pl2=cn(.1,4,PM(BR.silver),0,0,0,g,6),b=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture((()=>{const c=cvs(256,64),k=c.getContext('2d');k.fillStyle='#0b2a6a';k.fillRect(0,0,256,64);k.strokeStyle='#c9d2de';k.lineWidth=4;k.strokeRect(2,2,252,60);k.font='800 28px Orbitron,sans-serif';k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.fillText(nm[n%6],128,34);return c})()),side:2}));b.position.y=4.2;g.add(b);g.position.set(p[0]+5.8,.3,p[1]+(n%2?5.8:-5.8));g.rotation.y=n%2?0:Math.PI/2;scene.add(g)})}
   setP(34,"Raising the skyline");await wait();
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if(Math.abs(i)>1||Math.abs(j)>1){if(i===0)continue;tower(i,j)}}
   setP(52,"Building the game districts");await wait();
   B.forEach(b=>{const g=mkBuilding(b),x=b.p[0]*50,z=b.p[1]*50,th=Math.atan2(-x,-z);g.position.set(x,.3,z);g.rotation.y=th;scene.add(g);
    cols.push({x,z,c:Math.cos(th),s:Math.sin(th)});doors.push({b,x:x+Math.sin(th)*18,z:z+Math.cos(th)*18});
    const c=new THREE.Color(b.c);bx(36,.08,36,M(c.clone().multiplyScalar(.22),c,.16),x,.3,z)});
   // ---- plaza: Giant Alpha Wolf monument ----
   const pz=new THREE.Mesh(new THREE.CircleGeometry(16,48),new THREE.MeshBasicMaterial({map:plazaTex()}));pz.rotation.x=-Math.PI/2;pz.position.y=.82;scene.add(pz);cn(16,.5,PM(0x0b0e2a),0,.3,0,null,40);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(15.2,.3,8,48),EM(BR.blue,1.6));ring.rotation.x=Math.PI/2;ring.position.y=.9;scene.add(ring);
   cn(6.6,.7,PM(0x14162e,{metalness:.8,roughness:.3}),0,.8,0,null,28);cn(5.2,.8,PM(BR.silver,{metalness:.9,roughness:.25}),0,1.5,0,null,28);cn(4.4,.2,EM(BR.gold,1),0,2.3,0,null,28);cn(3.6,1.2,PM(0x14162e,{metalness:.8,roughness:.3}),0,2.5,0,null,28);
   {const mon=new THREE.Group(),tx=new THREE.CanvasTexture(wolfCanvas(1024,false));mon.position.set(0,13,0);
    [0,Math.PI].forEach(r=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));p.rotation.y=r;p.position.z=r?-.06:.06;mon.add(p)});scene.add(mon);window.mon=mon;
    const back=new THREE.Mesh(new THREE.TorusGeometry(8.6,.22,8,48),EM(BR.purple,1.4));back.position.set(0,13,-.6);scene.add(back);X.pulse.push(back.material)}
   cols.push({r:5});
   [[7,BR.sky],[9.5,BR.purple]].forEach((q,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(q[0]+.8,.16,8,40),new THREE.MeshBasicMaterial({color:q[1]}));t.position.y=11;scene.add(t);X.rings.push(t)});
   {const as=logoSign();as.position.set(0,26,0);scene.add(as)}
   // plaza benches (instanced) + bollards
   {const bl=[],ba=[];for(let i=0;i<6;i++){const a=i*1.047+.52;bl.push([Math.sin(a)*11.6,.8,Math.cos(a)*11.6,a+Math.PI]);}
    inst(new THREE.BoxGeometry(3.6,.3,1),PM(0x6a4a2a,{roughness:.7,metalness:.1}),bl.map(b=>[b[0],1.3,b[2],b[3]]));inst(new THREE.BoxGeometry(3.6,.8,.2),PM(0x6a4a2a,{roughness:.7,metalness:.1}),bl.map(b=>[b[0]-Math.sin(b[3])*0*0+Math.sin(b[3]+Math.PI)*.0,1.85,b[2],b[3]]));
    inst(new THREE.BoxGeometry(3.8,.9,.2),PM(BR.silver,{metalness:.9,roughness:.3}),bl.map(b=>[b[0],.95,b[2],b[3]]));
    const bo=[];for(let i=0;i<24;i++){const a=i*Math.PI/12;if(Math.abs(Math.sin(a))<.12&&Math.cos(a)<0)continue;bo.push([Math.sin(a)*17.4,1.35,Math.cos(a)*17.4])}
    inst(new THREE.CylinderGeometry(.28,.28,1.1,8),PM(BR.silver,{metalness:.9,roughness:.3}),bo);inst(new THREE.CylinderGeometry(.3,.3,.12,8),EM(BR.blue,2),bo.map(b=>[b[0],1.8,b[2]]));
    const tot=new THREE.Group();bx(.6,6,2.4,PM(BR.black,{metalness:.8,roughness:.3}),0,0,0,tot);const dr=cvs(256,512),dg=dr.getContext('2d');dg.fillStyle='#07060f';dg.fillRect(0,0,256,512);dg.strokeStyle=BC.silver;dg.lineWidth=5;dg.strokeRect(3,3,250,506);drawWolf(dg,128,52,70);dg.font='800 20px Orbitron,sans-serif';dg.textAlign='left';dg.fillStyle=BC.sky;dg.fillText('DIRECTORY',46,108);dg.font='700 19px Rajdhani,sans-serif';B.forEach((b,i)=>{dg.fillStyle=b.c;dg.fillRect(20,140+i*44,10,26);dg.fillStyle='#fff';dg.fillText(b.n,42,160+i*44)});
    const dp=new THREE.Mesh(new THREE.PlaneGeometry(2.2,4.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(dr)}));dp.position.set(.35,3.2,0);dp.rotation.y=Math.PI/2;tot.add(dp);tot.position.set(-13.6,.82,3);scene.add(tot);cols.push({r:1.2,x:-13.6,z:3,rr:1})}
   setP(68,"Planting trees and lights");await wait();
   // ---- landscaping (instanced), branded streetlights ----
   {const r=RND(21),tl=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>{if(Math.abs(i)+Math.abs(j)>0||r()<.5)tl.push([i*50+q[0]*16,0,j*50+q[1]*16])});
    for(let z=84;z<=138;z+=9){if(Math.abs(z-106)<10)continue;[-15,15].forEach(x=>tl.push([x,0,z]))}
    for(let z=-84;z>=-138;z-=9)[-15,15].forEach(x=>tl.push([x,0,z]));
    const tint=[0x0b4f4c,0x153f66,0x2e1870,0x0a4234];
    inst(new THREE.CylinderGeometry(.35,.5,3.4,6),PM(0x4a2f2a,{metalness:0,roughness:.9}),tl.map(p=>[p[0],2,p[2]]));
    const fl=PM(0xffffff,{metalness:0,roughness:.8,emissive:0x04141a,emissiveIntensity:.35,envMapIntensity:.4});
    inst(new THREE.IcosahedronGeometry(2.5,1),fl,tl.map((p,n)=>[p[0],4.6,p[2],n,[1,.9,1],tint[n%4]]),true);inst(new THREE.IcosahedronGeometry(1.7,1),fl,tl.map((p,n)=>[p[0],6.6,p[2],n,1,tint[(n+1)%4]]));
    const cy=[];[[-22,146],[22,146],[-26,132],[26,132],[-9,146],[9,146]].forEach(p=>cy.push([p[0],4.5,p[1]]));
    inst(new THREE.ConeGeometry(1.7,9,8),PM(0xffffff,{metalness:0,roughness:.8,emissive:0x04141a,emissiveIntensity:.35,envMapIntensity:.4}),cy.map((p,n)=>[p[0],p[1],p[2],0,1,tint[n%4]]));
    const hd=[];[-8,8].forEach(x=>{for(let z=-134;z<=134;z+=12){if(Math.abs(z)<68||Math.abs(z-106)<10)continue;hd.push([x,.8,z])}});
    inst(new THREE.BoxGeometry(1.4,1.1,8),PM(0x0b3a28,{metalness:0,roughness:.9,emissive:0x02140d,emissiveIntensity:.4,envMapIntensity:.4}),hd);
    const pl=[];[-1,1].forEach(s=>{for(let z=86;z<=136;z+=10){if(Math.abs(z-106)<10)continue;pl.push([s*11,.3,z])}});
    inst(new THREE.BoxGeometry(2.2,.7,2.2),PM(0x20244a,{metalness:.7,roughness:.4}),pl);inst(new THREE.BoxGeometry(2.3,.12,2.3),EM(BR.gold,.8),pl.map(p=>[p[0],.95,p[2]]));inst(new THREE.IcosahedronGeometry(.9,1),EM(BR.purple,.7),pl.map(p=>[p[0],1.5,p[2]]));
    const lp=[],lg=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>lp.push([i*50+q[0]*18.6,j*50+q[1]*18.6,Math.PI/2*(q[0]>0?1:-1)]));
    for(let z=80;z<=140;z+=12)[-19,19].forEach(x=>{lp.push([x,z,0]);if(z%24===8)lg.push([x+(x>0?-.35:.35),z,x>0?-Math.PI/2:Math.PI/2])});
    for(let z=-80;z>=-140;z-=12)[-19,19].forEach(x=>lp.push([x,z,0]));
    lampSet(lp,lg);
    // barriers at the edge of the map + wolf-striped
    const bc=cvs(128,32),bg=bc.getContext('2d');bg.fillStyle='#e8eef8';bg.fillRect(0,0,128,32);bg.fillStyle=BC.blue;for(let x=-32;x<128;x+=32){bg.beginPath();bg.moveTo(x,32);bg.lineTo(x+16,0);bg.lineTo(x+32,0);bg.lineTo(x+16,32);bg.fill()}
    const bl=[];L6.forEach(l=>{[-3.4,0,3.4].forEach(o=>{bl.push([l+o,.9,-150,0],[l+o,.9,150,0],[-150,.9,l+o,Math.PI/2],[150,.9,l+o,Math.PI/2])})});
    inst(new THREE.BoxGeometry(3.1,1.1,.8),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(bc),roughness:.6,metalness:.2}),bl)}
   setP(76,"Gateway and landmarks");await wait();
   // ---- ICONIC CITY ENTRANCE: monumental Alpha Wolf gateway ----
   {const G=new THREE.Group();G.position.set(0,.3,140);scene.add(G);const blk=PM(0x10132c,{metalness:.9,roughness:.25}),sil=PM(BR.silver,{metalness:.95,roughness:.2}),gold=PM(BR.gold,{metalness:.9,roughness:.28});
    [-1,1].forEach(s=>{const x=s*17;bx(9,6,9,sil,x,0,0,G,true);bx(7.4,30,7.4,blk,x,6,0,G,true);bx(6.2,12,6.2,blk,x,36,0,G,true);bx(.5,36,.3,gold,x-s*3.7,6,4,G);bx(.5,36,.3,gold,x-s*3.7,6,-4,G);
     [[0,4.05],[0,-4.05]].forEach(q=>{bx(.6,26,.2,EM(BR.blue,1.5),x+s*1.2,8,q[1],G);bx(.6,26,.2,EM(BR.purple,1.5),x-s*1.2,8,q[1],G)});
     const ear=new THREE.Mesh(new THREE.ConeGeometry(4,15,4),sil);ear.position.set(x+s*.8,55.5,0);ear.rotation.y=Math.PI/4;ear.rotation.z=-s*.12;ear.castShadow=true;G.add(ear);
     const ec=new THREE.Mesh(new THREE.ConeGeometry(2.2,9,4),EM(BR.purple,1.2));ec.position.set(x+s*.8,53.5,3.2);ec.rotation.y=Math.PI/4;ec.rotation.z=-s*.12;G.add(ec);cols.push({r:5.2,x:x,z:140})});
    bx(34,7,8,blk,0,31,0,G,true);bx(34.4,.7,8.4,gold,0,31,0,G);bx(34.4,.7,8.4,gold,0,37.3,0,G);bx(26,.3,.3,EM(BR.blue,2),0,30.6,3.4,G);bx(26,.3,.3,EM(BR.blue,2),0,30.6,-3.4,G);
    [1,-1].forEach(s=>{const t=letterMesh("ALPHA MULTI",28,4,'#e8eef8',BC.blue,false);t.position.set(0,34.6,s*4.15);if(s<0)t.rotation.y=Math.PI;G.add(t)});
    bx(4,12,2.4,sil,0,37.5,0,G,true);
    [1,-1].forEach(s=>{const e=logoPlane(24,true);e.position.set(0,54,s*1.6);if(s<0)e.rotation.y=Math.PI;G.add(e)});bx(3,2,3,blk,0,49.4,0,G);
    const h1=new THREE.Mesh(new THREE.TorusGeometry(14.2,.5,8,56),EM(BR.blue,1.8)),h2=new THREE.Mesh(new THREE.TorusGeometry(16.2,.25,8,56),EM(BR.purple,1.8));[h1,h2].forEach(h=>{h.position.set(0,54,0);G.add(h);X.pulse.push(h.material)});
    [[-9,BR.blue],[9,BR.purple],[-23,BR.purple],[23,BR.blue],[-3,BR.sky],[3,BR.gold]].forEach(q=>{const b=beamAt(q[0],.3,140+(q[0]>0?-1:1)*5,q[1],90,q[0]>0?.2:-.2);b.userData.slow=1});
    const mat=logoPlane(15,true);mat.rotation.x=-Math.PI/2;mat.position.set(0,.4,126);scene.add(mat);
    const w2=new THREE.Mesh(new THREE.RingGeometry(8.5,9,40),BM(BR.blue,{transparent:true,opacity:.7,side:2}));w2.rotation.x=-Math.PI/2;w2.position.set(0,.38,126);scene.add(w2)}
   // ---- ALPHA MULTI central tower (north terminus) ----
   {const T=new THREE.Group();T.position.set(0,.3,-150);scene.add(T);const blk=PM(0x10132c,{metalness:.9,roughness:.25}),sil=PM(BR.silver,{metalness:.95,roughness:.2});
    bx(28,6,28,blk,0,0,0,T,true);bx(28.4,.6,28.4,EM(BR.gold,1),0,5.8,0,T);bx(19,52,19,facade('blue',52,7),0,6,0,T,true);bx(14.5,42,14.5,facade('purple',42,8),0,58,0,T,true);bx(10,34,10,facade('blue',34,9),0,100,0,T,true);
    [[-9.6,-9.6],[9.6,-9.6],[-9.6,9.6],[9.6,9.6]].forEach(p=>bx(1.1,58,1.1,sil,p[0],6,p[1],T));
    [[58,15],[100,11],[134,0]].forEach(q=>{if(q[1])bx(q[1]+.6,.7,q[1]+.6,EM(BR.gold,1.6),0,q[0]-.3,0,T)});
    const sp=new THREE.Mesh(new THREE.ConeGeometry(2.4,34,6),sil);sp.position.y=151;T.add(sp);const bc=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xff3050}));bc.position.y=169;T.add(bc);bea.push(bc);
    const bk=bx(17,17,.4,PM(BR.black,{metalness:.8,roughness:.3}),0,32,9.55,T),lg=logoPlane(15,true);lg.position.set(0,40.5,9.9);T.add(lg);bx(15,.4,.2,EM(BR.blue,2),0,31.4,9.8,T);
    const lt=letterMesh("ALPHA MULTI",16,2,'#e8eef8',BC.blue);lt.position.set(0,76,7.5);T.add(lt);
    beamAt(0,134,-150,BR.sky,120,0);beamAt(0,134,-150,BR.purple,120,.4);cols.push({r:15,x:0,z:-150})}
   // ---- championship monument, fountains, signature sculptures ----
   {const C=new THREE.Group();C.position.set(0,.3,104);scene.add(C);const gold=PM(BR.gold,{metalness:.95,roughness:.22}),sil=PM(BR.silver,{metalness:.95,roughness:.22});
    cn(7,.5,PM(0x14162e,{metalness:.8,roughness:.3}),0,0,0,C,32);cn(5.6,.5,sil,0,.5,0,C,32);cn(4.2,.5,gold,0,1,0,C,32);cn(2.2,2.5,PM(0x14162e,{metalness:.8,roughness:.3}),0,1.5,0,C,16);
    const cup=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.9,0],[.9,.5],[.35,1.1],[.35,4.2],[1.2,5.6],[3,8.6],[3.2,9.4],[2.7,9.4],[0,7.8]].map(p=>new THREE.Vector2(p[0]*.8,p[1]*.8)),24),gold);cup.position.y=4;cup.castShadow=true;C.add(cup);
    [-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.TorusGeometry(1.6,.2,8,16,Math.PI),gold);h.position.set(s*2.9,9.6,0);h.rotation.z=s>0?-Math.PI/2:Math.PI/2;C.add(h)});
    const st=new THREE.Mesh(new THREE.OctahedronGeometry(1.1),EM(BR.sky,1.6));st.position.y=13.6;C.add(st);window.champStar=st;
    const lg=logoPlane(2.8,true);lg.position.set(0,2.8,2.25);C.add(lg);cols.push({r:6.4,x:0,z:104});
    for(let i=0;i<10;i++){const a=i*.628;const r=bx(.3,6,.3,EM(i%2?BR.blue:BR.purple,1.2),Math.sin(a)*6.6,0,Math.cos(a)*6.6,C)}
    [-13,13].forEach(fx=>{const F=new THREE.Group();F.position.set(fx,.3,104);scene.add(F);cn(5.6,.9,sil,0,0,0,F,28);const wt=new THREE.Mesh(new THREE.CircleGeometry(5,28),new THREE.MeshBasicMaterial({color:0x2f8bff,transparent:true,opacity:.8}));wt.rotation.x=-Math.PI/2;wt.position.y=.85;F.add(wt);
     cn(.6,3.2,sil,0,.8,0,F,10);cn(2,.3,gold,0,3.4,0,F,16);const pa=new Float32Array(150*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pa,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0xbfe6ff,size:.5,transparent:true,opacity:.9,depthWrite:false}));pts.frustumCulled=false;F.add(pts);X.fountains.push({pa,pg,y0:3.7});
     cn(5.5,.12,EM(BR.blue,1.4),0,.9,0,F,28);cols.push({r:6,x:fx,z:104})});
    [-14,14].forEach(sx=>{const S=new THREE.Group();S.position.set(sx,.3,117);scene.add(S);cn(1.8,.6,PM(0x14162e,{metalness:.8,roughness:.3}),0,0,0,S,12);for(let k=0;k<16;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.5-k*.04,.13,6,18),k%3?PM(BR.silver,{metalness:.95,roughness:.2}):gold);r.position.y=.9+k*.55;r.rotation.x=Math.PI/2+Math.sin(k*.5)*.5;r.rotation.y=k*.45;S.add(r)}const o=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),EM(BR.blue,1.8));o.position.y=10.2;S.add(o);cols.push({r:2.2,x:sx,z:117})})}
   // ---- skybridges over the avenue roads (futuristic pedestrian bridges) + restyled viaduct ----
   [-1,1].forEach(s=>{const Br=new THREE.Group();Br.position.set(s*29,0,100);scene.add(Br);const sil=PM(BR.silver,{metalness:.95,roughness:.22});bx(20,.6,4.6,sil,0,8.4,0,Br);bx(20,1,.3,new THREE.MeshStandardMaterial({color:BR.blue,transparent:true,opacity:.35,metalness:.9,roughness:.1}),0,9,2.2,Br);bx(20,1,.3,new THREE.MeshStandardMaterial({color:BR.blue,transparent:true,opacity:.35,metalness:.9,roughness:.1}),0,9,-2.2,Br);bx(20,.2,.2,EM(BR.sky,2),0,8.2,2.4,Br);bx(20,.2,.2,EM(BR.purple,2),0,8.2,-2.4,Br);
    const ar=new THREE.Mesh(new THREE.TorusGeometry(10,.32,8,28,Math.PI),sil);ar.scale.y=.45;ar.position.set(0,8.7,2.3);Br.add(ar);const ar2=ar.clone();ar2.position.z=-2.3;Br.add(ar2);
    const ps=new THREE.Mesh(new THREE.ConeGeometry(1.4,8,4),sil);ps.position.set(-s*8.8,4,0);ps.rotation.y=Math.PI/4;Br.add(ps)});
   [[75,1],[-75,-1]].forEach(([z,d])=>{const sil=PM(BR.silver,{metalness:.95,roughness:.22}),blk=PM(0x14162e,{metalness:.85,roughness:.3});bx(340,.9,3.8,blk,0,25.6,z);bx(340,.2,.3,EM(BR.blue,1.8),0,25.5,z+1.9);bx(340,.2,.3,EM(BR.purple,1.8),0,25.5,z-1.9);
    for(let x=-150;x<=150;x+=50){const p=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.4,26,8),sil);p.position.set(x,13,z);p.castShadow=true;scene.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,.3,8),EM(BR.blue,1.4));b.position.set(x,.4,z);scene.add(b)}
    const g=new THREE.Group();for(let k=0;k<3;k++){bx(8,3,3.4,PM(0xe8eef8,{metalness:.8,roughness:.25}),k*8.8,26.5,0,g);bx(7.2,.8,3.5,BM(BR.sky),k*8.8,28.2,0,g);bx(7,.9,3.5,PM(0x0a1030,{metalness:.9,roughness:.1}),k*8.8,27.3,0,g)}g.position.z=z;scene.add(g);X.trains.push({g,d,x:-200+Math.random()*100})});
   // ---- digital billboards: ground-standing giants near the avenue ----
   [[-12.5,86,'brand'],[12.5,86,'wolf']].forEach((q,n)=>{const S=screen('giant'+n,16,8,[q[2],'tournament','event','character'],0);S.g.position.set(q[0],13,q[1]);S.g.rotation.y=Math.PI;scene.add(S.g);[-1,1].forEach(s=>bx(.8,13,.8,PM(BR.black,{metalness:.8,roughness:.3}),q[0]+s*6.6,.3,q[1]));bx(15.5,.5,1,PM(BR.silver,{metalness:.9,roughness:.25}),q[0],17.6,q[1]-.3)});
   setP(82,"Starting traffic");await wait();
   // ---- Alpha Multi vehicle fleet (visual only) ----
   {const ty=['sport','lux','bus','bike','sport','lux','sport','bike','bus','lux','sport','bike'],ac=[BR.blue,BR.purple,BR.gold,BR.sky,BR.purple,BR.gold,BR.blue,BR.blue,BR.purple,BR.sky,BR.gold,BR.purple];
    ty.forEach((k,i)=>{const g=k==='sport'?sportsCar(ac[i]):k==='lux'?luxCar(ac[i]):k==='bus'?cityBus():bike(ac[i]);const ax=i%2?"x":"z",line=[-25,25,-75,75][i%4]+(i%3?2.5:-2.5),dr=i%3?1:-1;scene.add(g);cars.push({g,ax,line,dr,sp:(k==='bus'?8:k==='bike'?17:11)+Math.random()*7,t:-160+Math.random()*320})})}
   {const gl=[-75,-25,25,75];
   for(let n=0;n<16;n++){const g=new THREE.Group(),c=[0x2f8bff,0x6a2cff,0xd9a93a,0x5cc8ff,0xc9d2de,0x9a6bff][n%6];box(.6,.9,.4,M(0x1b1f3b),0,0,0,g);box(.8,1.5,.5,M(c,c,.3),0,.9,0,g);const h=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),M(0xf1c27d));h.position.y=2.8;g.add(h);g.scale.setScalar(1.4);scene.add(g);const ix=n%9,i=ix%3-1,j=Math.floor(ix/3)-1;X.peds.push({g,x:i*50,z:j*50,s:Math.random()*100,sp:2+Math.random()*1.6,d:n%2?1:-1,c:i===0&&j===0})}
   for(let i=0;i<9;i++){const c=[BR.sky,BR.purple,BR.gold][i%3],m=new THREE.Mesh(new THREE.SphereGeometry(.9,8,6),new THREE.MeshBasicMaterial({color:c})),hl=new THREE.Mesh(new THREE.SphereGeometry(2.6,8,6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));m.add(hl);scene.add(m);X.drones.push({m,r:45+i*9,h:36+(i%4)*7,sp:.12+(i%3)*.05,a:i*.7})}
   [[50,0,'#ff8a00'],[50,50,'#ff4fd8'],[-50,-50,'#00e5ff']].forEach(([x,z,c])=>beamAt(x,16,z,c,130,.28))}
   setP(92,"Creating your character");await wait();
   pl=makePlayer();makeBike();
   pl.position.set(P[0][0],0,P[0][1]);pl.rotation.y=Math.PI;scene.add(pl);
   setP(100,"Ready");await wait(300);ready=true}
  function brandBuilding(g,b,h,col){const k=b.k,yo={arena:2.4,pool:1.8}[k]||0,sil=PM(BR.silver,{metalness:.95,roughness:.25}),pt=plate(b.n,b.c,16,3.1);pt.position.set(0,h+4.2+yo,10.8);g.add(pt);
   [-7.6,7.6].forEach(x=>bx(.4,3.6+yo,.4,sil,x,h+.8,10.8,g));bx(16.4,.2,.3,EM(col,1.6),0,h+2.55+yo,10.8,g);
   const alt=k==='event'||k==='social'||k==='pool',bd=logoPlane(2.6,true);bd.position.set(alt?-9.3:0,alt?9.9:9.6,12.45);g.add(bd);
   const mt=logoPlane(5.4,false);mt.rotation.x=-Math.PI/2;mt.position.set(0,.17,19.4);g.add(mt);
   if(b.p[0]===0){bx(11,11,.3,PM(BR.black,{metalness:.8,roughness:.3}),0,h*.25,-12.2,g);const lp=logoPlane(9,true);lp.rotation.y=Math.PI;lp.position.set(0,h*.25+5.5,-12.45);g.add(lp);bx(11,.3,.3,EM(col,1.6),0,h*.25+11,-12.3,g)}
   const hv=PM(0x2a2f55,{metalness:.7,roughness:.5});if(k!=='mall'&&k!=='mafia')bx(2.6,1.2,2,hv,-9,h+1.3,-8,g);bx(.5,6,.5,sil,10.5,h+1.3,-10,g);bx(2,.2,2,EM(col,1.2),10.5,h+7.3,-10,g)}
  function onResize(){const st=$('stage'),w=st.clientWidth,h=st.clientHeight;root.classList.toggle('sm',h<=420);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function collide(p,r){cols.forEach(c=>{if(c.r){const cx=c.x||0,cz=c.z||0,dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),m=c.r+r+(c.rr?0:1.5);if(d<m&&d>0){p.x=cx+dx/d*m;p.z=cz+dz/d*m}return}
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
  function iscreen(g,x,y,z,ry,w){const m=new THREE.Mesh(new THREE.PlaneGeometry(w||7,(w||7)*.667),new THREE.MeshBasicMaterial({map:LOGO()}));m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);const f=new THREE.Mesh(new THREE.PlaneGeometry((w||7)+.5,(w||7)*.667+.5),new THREE.MeshBasicMaterial({color:0x6cc4ff}));f.position.set(x,y,z-.04*Math.cos(ry||0));f.rotation.y=ry||0;g.add(f)}
  function chandelier(g,x,z,col){const r=new THREE.Mesh(new THREE.TorusGeometry(2,.14,6,20),M(0xffd36a,0xffb030,1.2));r.rotation.x=Math.PI/2;r.position.set(x,9,z);g.add(r);cyl(.05,1.6,M(0xffd36a),x,9,z,g,4);for(let i=0;i<8;i++){const a=i*.785,s=new THREE.Mesh(new THREE.SphereGeometry(.2,6,5),new THREE.MeshBasicMaterial({color:0xfff0b0}));s.position.set(x+Math.cos(a)*2,8.9,z+Math.sin(a)*2);g.add(s)}}
  function decor(I,k,col,g,fl){
   fl.material=new THREE.MeshStandardMaterial({map:floorTex(k),roughness:.4,metalness:.2});
   const gold=M(0xffc02e,0xb87000,.5);
   iscreen(g,-12,7,-15.6,0,7);iscreen(g,12,7,-15.6,0,7);
   if(k==='chess'){const pod=cyl(4.2,.8,M(0xe8d8a8),0,0,-11,g,24);const king=new THREE.Group();king.position.set(0,.8,-11);g.add(king);cyl(1.3,1,gold,0,0,0,king,16);cyl(.8,5,gold,0,1,0,king,16);cyl(1.3,.5,gold,0,6,0,king,16);const sp=new THREE.Mesh(new THREE.SphereGeometry(1,12,10),gold);sp.position.y=7.6;king.add(sp);box(.4,1.6,.4,gold,0,8.4,0,king);box(1.4,.4,.4,gold,0,9.3,0,king);
    [-7,7].forEach(x=>{const n=new THREE.Group();n.position.set(x,.8,-11);g.add(n);cyl(1.2,.8,gold,0,0,0,n,14);const h=box(1.4,3.6,2.2,gold,0,.8,0,n);h.rotation.z=x<0?.25:-.25;box(1,1,1.8,gold,x<0?-.6:.6,4,.5,n)});chandelier(g,-8,-3,col);chandelier(g,8,-3,col)}
  if(k==='ludo'){const dice=new THREE.Mesh(new THREE.BoxGeometry(4.4,4.4,4.4),M(0xffffff,0x888888,.2));dice.position.set(0,6.2,-10);g.add(dice);I.spin.push(dice);cyl(3.4,1,M(0x2a2460,0x6a3cff,.8),0,0,-10,g,24);
    ['#ff3b3b','#2cff8a','#ffd400','#3d8bff'].forEach((c,i)=>{const x=-9+i*6,m=M(c,c,.5);cyl(.9,1.8,m,x,0,-10+(i%2?3:-3),g,14);const s=new THREE.Mesh(new THREE.SphereGeometry(.85,12,10),m);s.position.set(x,2.5,-10+(i%2?3:-3));g.add(s)})}
  if(k==='pool'){const b8=new THREE.Mesh(new THREE.SphereGeometry(3,18,14),M(0x080810,0x111133,.5));b8.position.set(0,5,-12);g.add(b8);const c8=document.createElement('canvas');c8.width=c8.height=64;const a=c8.getContext('2d');a.fillStyle='#fff';a.beginPath();a.arc(32,32,24,0,7);a.fill();a.fillStyle='#000';a.font='bold 38px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText('8',32,34);const p=new THREE.Mesh(new THREE.CircleGeometry(1.7,20),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c8)}));p.position.set(0,5,-9);g.add(p);
    [-9,9].forEach(x=>[-8,1].forEach(z=>{const l=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.4,16,1,true),new THREE.MeshBasicMaterial({color:0xffe9a0,side:2}));l.position.set(x,8.4,z);g.add(l);const lg=new THREE.PointLight(0xffe9a0,.7,18);lg.position.set(x,7.5,z);g.add(lg)}))}
  if(k==='mafia'){g.background=new THREE.Color(0x14040a);chandelier(g,0,-4,col);const pc=document.createElement('canvas');pc.width=256;pc.height=320;const a=pc.getContext('2d');a.fillStyle='#2a0a10';a.fillRect(0,0,256,320);a.fillStyle='#0a0204';a.beginPath();a.arc(128,170,60,0,7);a.fill();a.fillRect(70,220,116,100);a.beginPath();a.ellipse(128,112,100,22,0,0,7);a.fill();a.fillRect(80,60,96,52);a.strokeStyle='#ffc02e';a.lineWidth=8;a.strokeRect(4,4,248,312);const p=new THREE.Mesh(new THREE.PlaneGeometry(5,6.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc)}));p.position.set(0,6,-15.6);g.add(p);
    [-17,17].forEach(x=>{box(2,9,9,M(0x3a1a0c),x,0,-6,g);for(let i=0;i<4;i++)box(1.8,.2,8.6,gold,x,1.6+i*2,-6,g)});}
  if(k==='arena'){[[-6,-6],[6,-6],[-6,6],[6,6]].forEach(p=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.7,2.2,8),new THREE.MeshBasicMaterial({color:0xff7a1a}));f.position.set(p[0],5.4,-3+p[1]);g.add(f);I.flame=(I.flame||[]);I.flame.push(f)})}
  if(k==='social'){iscreen(g,0,7.5,-15.6,0,12);[-16,16].forEach(x=>{cyl(.9,1,M(0x6a4a2a),x,0,4,g,10);const t=new THREE.Mesh(new THREE.SphereGeometry(1.8,10,8),M(0x2cc06a));t.position.set(x,3.3,4);g.add(t)})}
  if(k==='mall'){const cap=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,7,20,1,true),new THREE.MeshBasicMaterial({color:0x6cc4ff,transparent:true,opacity:.22,side:2,depthWrite:false}));cap.position.set(0,3.9,-11);g.add(cap);cyl(3.2,.6,M(0x6cc4ff,0x3aa8ff,1),0,0,-11,g,24);
    const fg=new THREE.Group();fg.position.set(0,.8,-11);g.add(fg);const hm=M(0x9fe0ff,0x3aa8ff,.9);box(1.6,2.4,1,hm,0,1.8,0,fg);box(.6,2,.6,hm,-.6,0,0,fg);box(.6,2,.6,hm,.6,0,0,fg);const hd=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8),hm);hd.position.y=4.7;fg.add(hd);I.spin.push(fg);
    [[-15,'FASHION'],[15,'MARKET']].forEach(([x,t])=>{box(.6,6,14,M(0x1a1a4a,0x6a3cff,.3),x,0,-6,g);const s=sign(t,'#ffd36a',7,1.6);s.position.set(x*.94,7,-6);g.add(s)})}
  if(k==='event'){box(14,.5,6,M(0xb0121c,0x600008,.6),0,.8,-10,g);const tr=new THREE.Group();tr.position.set(0,.8,-12);g.add(tr);cyl(1.2,.5,gold,0,0,0,tr,14);cyl(.3,2,gold,0,.5,0,tr,8);const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.5,.7,2.2,14),gold);cup.position.y=3.6;tr.add(cup);I.spin.push(tr);iscreen(g,0,8.5,-15.6,0,9);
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
   X.beams.forEach((b,i)=>b.rotation.y=ts/1800*(i%2?1:-1)+i);X.rings.forEach((r,i)=>{r.rotation.x=ts/1000*(i?1:-1);r.rotation.y=ts/1300});
   X.pulse.forEach(q=>q.emissiveIntensity=1.5+Math.sin(ts/600)*.6);if(window.champStar)champStar.rotation.y=ts/700;
   X.fountains.forEach(f=>{const n=f.pa.length/3;for(let k=0;k<n;k++){const t=(ts/1000*.8+k/n)%1,a=k*2.399,r=t*4.4*(.45+(k%4)*.18);f.pa[k*3]=Math.cos(a)*r;f.pa[k*3+1]=3.6+7.2*t-9.9*t*t;f.pa[k*3+2]=Math.sin(a)*r}f.pg.attributes.position.needsUpdate=true});screensTick(ts)}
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
   if(mode==='play'){window.mapT=(window.mapT||0)+1;if(mapT%6===0){const mp=$('map'),m=mp.getContext('2d'),f=v=>52+v*.33;mp.style.opacity=1;m.clearRect(0,0,104,104);m.fillStyle='#07060fdd';m.fillRect(0,0,104,104);m.strokeStyle='#c9d2de55';m.strokeRect(f(-25),f(-25),f(25)-f(-25),f(25)-f(-25));m.fillStyle='#2f8bff';m.fillRect(f(0)-2,f(0)-2,4,4);m.fillStyle='#d9a93a';m.fillRect(f(-8),f(140)-1.5,f(8)-f(-8),3);m.fillRect(f(-4),f(-150)-2,f(4)-f(-4),4);doors.forEach(d=>{m.fillStyle=d.b.c;m.fillRect(f(d.x)-3,f(d.z)-3,6,6)});m.fillStyle='#e8eef8';m.beginPath();m.arc(f(pl.position.x),f(pl.position.z),3.5,0,6.3);m.fill()}}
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

function refresh(){if(!root)return;const lv=1+(xp()/100|0),xpv=xp()%100;$('nm').textContent=cityName();$('lv').textContent='Lv. '+lv;$('xpb').style.width=xpv+'%';
 const av=$('av');if(amPortrait){av.style.backgroundImage=`url(${amPortrait})`;av.textContent=''}else{av.style.backgroundImage='';av.textContent=cityName().slice(0,2).toUpperCase()}
 const c=window.socCounts||{};const nm=$('nms'),nn=$('nnt');nm.textContent=c.messages||'';nm.style.display=c.messages?'':'none';const al=(c.alerts||0)+(c.requests||0);nn.textContent=al||'';nn.style.display=al?'':'none';
 $('cn').textContent=((WAL&&WAL.w&&WAL.w.balance!=null)?Number(WAL.w.balance).toLocaleString('en-US'):'—');
 const vp=!!(WAL&&WAL.vip&&WAL.vip.active);$('crown').classList.toggle('on',vp);$('vip').classList.toggle('on',vp)}
function mount(){if(root)return;root=document.createElement('div');root.id='city';root.innerHTML=`<style>${CSS}</style>`+`<div id="ct-stage"><canvas id="ct-c"></canvas>
<div id="ct-load" class="ov on"><div class="ctlogo">${AM_LOGO}</div><div class="big">ENTERING ALPHA CITY</div><div class="lb"><div id="ct-bar"></div></div><div id="ct-tip">Starting up</div><div id="ct-pct" style="margin-top:6px;font-size:14px">0%</div></div>
<div id="ct-hud">
<div id="ct-grade"></div>
 <div id="ct-prof" class="pnl"><div class="av" id="ct-av"></div><div class="pi"><div class="nmr"><span class="nm" id="ct-nm"></span><span class="crown" id="ct-crown">${CI.iCrown}</span></div><div class="lv" id="ct-lv"></div><div class="xp"><i id="ct-xpb"></i></div></div></div>
 <div id="ct-mid"><button class="cpill" id="ct-coin" aria-label="Coins and shop">${CI.iCoin}<span id="ct-cn">0</span><u>+</u></button><button class="cpill vip" id="ct-vip" aria-label="VIP">${CI.iShield}<span>VIP</span></button></div>
 <div id="ct-top"><button class="hb" id="ct-sev" aria-label="Events">${CI.iGift}<i>Events</i></button><button class="hb" id="ct-srk" aria-label="Rank">${CI.iTrophy}<i>Rank</i></button><button class="hb" id="ct-smi" aria-label="Missions">${CI.iTarget}<i>Missions</i></button><button class="hb" id="ct-bms" aria-label="Mail">${CI.iMail}<i>Mail</i><b id="ct-nms"></b></button><button class="hb" id="ct-bnt" aria-label="Alerts">${CI.iBell}<i>Alerts</i><b id="ct-nnt"></b></button><button class="hb" id="ct-bst" aria-label="Settings">${CI.iGear}<i>Settings</i></button></div>
 <button id="ct-chat" aria-label="Open messages">${CI.iChat}<span>Welcome to Alpha Multi!</span></button>
 <button id="ct-mapb" aria-label="Show or hide the map">${CI.iPin}<i>Map</i></button>
 <canvas id="ct-map" class="pnl" width="104" height="104"></canvas><div id="ct-near" class="pnl"></div><div id="ct-toast" class="pnl"></div>
 <div id="ct-joy"><div id="ct-knob"></div></div>
 <div id="ct-jump" class="gbtn blue round">${CI.up}<i>Jump</i></div><div id="ct-act" class="gbtn gold">Interact</div>
 <button id="ct-skip" class="pnl">Skip intro</button>
</div>
<div id="ct-int" class="ov"><div class="big" id="ct-it"></div><div id="ct-id" style="max-width:520px;color:#c8bbff;font-size:17px"></div>
<div class="row" id="ct-acts"></div>
<button class="btn pnl" id="ct-leave" style="border-color:var(--mg)">Back to room</button><div id="ct-im" style="color:var(--gd);min-height:22px"></div></div>
<div id="ct-fade" class="ov"><div class="big" id="ct-ft"></div></div>
</div>`;document.body.append(root);wire();
 $('bms').onclick=()=>socInbox();$('bnt').onclick=()=>ntfList();$('coin').onclick=()=>walOpen('shop');
 $('sev').onclick=()=>walOpen('events');$('smi').onclick=()=>walOpen('rewards');$('srk').onclick=()=>walOpen('ranks');
 $('bst').onclick=()=>{hide();view='profile';render()};
 $('vip').onclick=()=>walOpen('vip');$('chat').onclick=()=>socInbox();
 $('mapb').onclick=()=>{const m=$('map');m.classList.toggle('off');$('mapb').classList.toggle('dim',m.classList.contains('off'))}}
function loadLogo(){return new Promise(r=>{const i=new Image();i.onload=()=>{ALPHA_LOGO_IMAGE=i;r()};i.onerror=()=>r();i.src=AM_LOGO_SRC})}
async function start(){if(started)return;started=true;try{await loadLogo();await init();mode='intro';introT=0;wp=0;pl.position.set(P[0][0],0,P[0][1]);$('load').classList.remove('on')}catch(e){failed=true;console.error('city',e);hide();render()}}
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

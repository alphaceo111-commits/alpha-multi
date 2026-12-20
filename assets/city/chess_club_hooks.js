/* One-time hooks to connect chess_club_module.js to the existing city script.
   Add the module in its own <script> AFTER the main game script. Then make these 8 edits in the main script: */

// 1) buildInterior: first line after the cache check
//    if(b.k==='chess'&&window.AlphaChessClub)return ICACHE[b.n]=AlphaChessClub._build(b);

// 2) enterInterior: after  mode='inside';
//    if(I.enter)I.enter();

// 3) leaveBuilding: after  const d=IN.door;
//    if(IN.leave)IN.leave();

// 4) leaveBuilding setTimeout: after  IN.scene.remove(pl);
//    if(IN.dispose){IN.dispose();delete ICACHE[IN.b.n]}

// 5) inAct: first statement
//    if(IN.act)return IN.act();

// 6) insideStep: first statement
//    if(IN.step)return IN.step(dt,ts);

// 7) camera drag handler: allow inside buildings
//    if(e.pointerId!==lid||(mode!=="play"&&mode!=="inside"))return;

// 8) blazeAnim: let the module hold the seated animation
//    const want=BZ.hold||(mv?'arena_run':'idle');

// Also set before three.js loads:  window.ALPHA_LOGO_URL = "<data URL or path of the logo>";
//   and keep a hidden <img id="logoimg"> (optional; the module falls back to ALPHA_LOGO_URL).

// Game integration (your real chess game):
//   AlphaChessClub.registerGame({ launch(ctx){ /* ctx.tableId, ctx.seat, ctx.entryType, ctx.board, ctx.camera, ctx.returnToClub() */ return true; } });
//   window.addEventListener('alphamulti:chess:launch', e => e.detail /* same ctx; call e.preventDefault() if handled */);

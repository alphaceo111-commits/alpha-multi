# Priority bug: screen-view switching did nothing (fixed 2027-01-02)

**Broken controls:** the **View / Seat view** button at the Chess table and the **View** button at the Pool table when played inside Alpha City (seated at a table in the building). In the normal full-screen games the same buttons work.

**Cause (three parts):**
1. `chess3d.js` and `pool-ui.js` only move their own camera when they own the renderer. Inside the city the city owns the camera, so the button changed its label/state and nothing moved (`if(!inWorld){...camera.position...}`).
2. While a table game runs, the city renders the seat with `step(0, ts)`: a time step of 0, so even a camera target change could never lerp.
3. Only Chess added the `am-inworld` class, so at the Pool (and Mafia/Arena) tables the city's own **Return to seat** header overlapped the game's top-right HUD. The tap on Pool's View hit Return to seat and left the game.

**Fix (`src/city.js`, `src/chess3d.js`, `src/pool-ui.js`):** the city now provides seat camera views (seat, top, side) through `host.setView/getView`; the seat camera code applies them and keeps easing when the time step is 0; Chess and Pool call the host in the city; every in-world table game now gets the `am-inworld` class so Return to seat sits at the bottom centre and the city HUD is hidden, and leaving restores it.

**Tests (all pass):** `test/testview.js` (Chess: 6 taps, camera position really changes, returns to the seat, game keeps running), `test/testview_pool.js` (Pool: same), `test/testview_cover.js` (Mafia, Pool, Arena: no game button covered, Return to seat placement, HUD restored). Full-screen Chess and Pool View buttons were also checked by screenshot difference (each tap changes 16-47% of pixels; three taps return to the identical picture).
**Not tested:** real Android device. Ludo, Mafia and Arena have no view button.

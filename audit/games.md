# Games inventory (static, from src/shell.js INFO and the module files)
Only inventory is audited here. Rule and AI repairs are Step 2.
| Game | Modes listed | Presentation in code | Notes |
|---|---|---|---|
| Chess | AI, same phone, Wi-Fi, online | WebGL (chess3d.js); in-city table host | Most complete. Side pick and in-world HUD added v1.0.200 |
| Ludo | AI, same phone, Wi-Fi, online | WebGL (ludo3d.js) | Club module in city |
| Pool | AI, same phone, Wi-Fi, online | WebGL (pool-ui.js, pool.js) | Shooters tested by testrooms |
| Jackpot Arena | AI, same phone, Wi-Fi, online | arena.js, arena-ui.js, arena-art.js | Renderer type not confirmed |
| Mafia | AI, same phone | WebGL (mafia3d.js) | Roles held on the client (see G-3) |
| Checkers, Tic-Tac-Toe, Connect Four, Mancala, Dominoes | AI / same phone | No WebGL renderer found; DOM or 2D | Not 3D (G-1) |
| Spy Game, Word Guess, Memory Match, Reaction Speed, Penalty Shootout | same phone / solo / AI | No WebGL renderer found | Not 3D (G-1) |
## Findings
| ID | Problem | Severity | Evidence | Fix (Step 2) |
|---|---|---|---|---|
| G-1 | 10 of 15 games have no WebGL renderer, against the full-3D requirement | High | grep THREE.WebGLRenderer in src/ finds chess3d, ludo3d, mafia3d, pool-ui, city, home, character, shell(preview), tune | Rebuild each as its own 3D module |
| G-2 | Only 4 games list online play; Mafia, Spy, Dominoes etc. have no online rooms | Medium | INFO table | Add per game |
| G-3 | Hidden information (Mafia roles, Spy word) lives in the client | High | mafia3d.js runs the game in the browser | Server-side role assignment |
| G-4 | Standalone game screens (non-city) still exist and exit to the lobby | Medium | `view='play'` flow in shell.js | Keep until each game is moved into its building |
| G-5 | 7 planned games (Quiz Battle, Capture the Flag, Survival, Mini Racing, Carrom, Bowling, Rock Paper Scissors) do not exist | n/a | not in INFO | Step 2 |

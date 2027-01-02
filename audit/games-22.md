# Step 2, stage 1 — 22-game audit (first pass)
Date 2027-01-01. Evidence: source reading plus a launch test of all 15 registered games (all open, no page errors). Nothing here says a game is playable to the brief.

## Catalogue reconciliation
- Registered in the app today: **15** (chess, ludo, checkers, ttt, c4, mancala, dominoes, mafia, spy, word, arena, penalty, pool, memory, reaction).
- **Missing from the brief's 22 (7):** Quiz Battle, Capture the Flag, Survival, Mini Racing, Carrom, Bowling, Rock Paper Scissors. None exist.
- **Jackpot:** the only Jackpot in the app is *Jackpot Arena* (a fighter/flying arena with hero tokens), not an outdoor-city machine game. The brief's Game 12 is *Jetpack Arena*. Owner must decide before any rename: (a) Jackpot Arena stays as Game 12 and a new outdoor Jackpot is added, or (b) other. Fictional points only, no real money.
- Nothing has been renamed or removed.

## Per-game table (details in audit/games/<game>.md)
| Game | Presentation | Modes today | Launch | Main gaps |
|---|---|---|---|---|
| Chess | 3D (chess3d.js) | AI, same phone, Wi-Fi, online | opens | Step 2 done: promotion picker, 1/3/5/10/15 min clocks + pause, move list with review, undo (offline only). See audit/chess-tests.md. Original gap list was partly wrong: m |
| Ludo | 3D (ludo3d.js) | AI, same phone, Wi-Fi, online | opens | dice/capture/exact-home/extra-turn rules not yet tested; token overlap and animation correctness unverified |
| Checkers | DOM grid (no canvas) | AI, same phone | opens | not 3D; no online; variant not documented; no stats/rematch check |
| Tic-Tac-Toe | DOM grid | AI, same phone | opens | not 3D; no medium; no online/private rooms; no themes/win-line animation |
| Connect Four | DOM grid | AI, same phone | opens | not 3D; no disc-drop animation verified; no online; no stats |
| Mancala | DOM | AI, same phone | opens | not 3D; capture/extra-turn rules not yet probed; no online |
| Dominoes | DOM | AI only | opens | not 3D; no same-phone/online; scoring variants not verified |
| Mafia | 3D (mafia3d.js) | AI, same phone | opens | hidden info on client; no online, no real discussion/voting between humans; night/day 3D not visually verified |
| Spy Game | DOM | same phone | opens | not 3D; no AI, no online; secret stays on one device (ok for pass-and-play) |
| Word Guess | DOM | solo | opens | not 3D; no categories/difficulty/timer/multiplayer verified |
| Jackpot Arena | 3D (arena.js/arena-ui.js/arena-art.js) | AI, same phone, Wi-Fi, online | opens | NAME QUESTION: catalogue calls it Jackpot Arena ("Fly, aim, survive"); brief has both Jetpack Arena and a separate outdo |
| Penalty Shootout | DOM | AI only | opens | not 3D; keeper decision vs scripted not verified; no local 2P/online |
| Pool | 3D (pool.js physics, pool-ui.js) | AI, same phone, Wi-Fi, online | opens | 8-ball foul/group rules not yet verified by probe; ball-spin unverified |
| Memory Match | DOM | solo | opens | not 3D; no AI/multiplayer; themes/difficulty unverified |
| Reaction Speed | DOM | solo | opens | not 3D; no multiplayer; online anti-cheat n/a until online exists |

## Cross-cutting findings
1. **3D:** 5 of 15 are real 3D (Chess, Ludo, Mafia, Jackpot Arena, Pool). 10 are DOM/2D. The brief asks for 3D everywhere.
2. **Online/private rooms:** only Chess, Ludo, Pool, Jackpot Arena list Wi-Fi/online. All others are offline only.
3. **Hidden information** (Mafia roles) runs on the client; online versions need server-authoritative state.
4. **Legacy engines live in src/base.html** (ttt, c4, chess rules, checkers, mancala, dominoes, penalty, word, memory, reaction). They are the logic to keep; 3D views should reuse them, not rewrite them.
5. Only launch is tested. No rules probes exist yet except chess/ludo/pool club tests.

## Proposed repair order (needs owner OK)
1. Rules probes for every existing engine (fast, finds real bugs first).
2. Move DOM games into 3D one at a time, board games first (Checkers, TTT, Connect Four, Mancala, Dominoes), reusing the existing engines.
3. Chess: DONE in Step 2 (tests: audit/chess-tests.md).
4. Missing 7, simplest first (Rock Paper Scissors, Quiz Battle, Bowling, Carrom), then Capture the Flag, Mini Racing, Survival.
5. Outdoor Jackpot city after the naming decision.
6. Online rooms per game with a server-side rules check (migration 015+).

## Not yet investigated
Textures/audio inventory per game, physics detail beyond Pool, Android memory per game, multiplayer reconnection, localization, analytics.

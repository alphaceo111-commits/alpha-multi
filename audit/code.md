# Code and architecture audit
Build: python3 build.py concatenates src/base.html and the parts into one 5.3 MB index.html (blaze-data 2.0 MB, art 0.6 MB, city 0.33 MB, sfx 0.29 MB, brand 0.23 MB). All code shares one global scope.
## Measured
Lobby ready in about 0.75 s. Heap 23 to 47 MB over 3 lobby to city cycles with no runaway growth. Window listeners +2 per cycle (small creep).
## Findings
| ID | Problem | Severity | Evidence | Fix |
|---|---|---|---|---|
| C-1 | One global scope, no modules, no types; any rename can collide silently | High | build.py | Migrate part by part to ES modules and TypeScript with Vite; keep build.py output until parity |
| C-2 | city.js is 2300+ lines mixing HUD, doors, intro, club modules, tournaments | Medium | wc | Split into city-core, city-hud, clubs, tournament |
| C-3 | 5 separate render loops (lobby, city, chess, ludo, pool...) each with own start and stop | Medium | requestAnimationFrame in each module | Shared loop manager with dispose |
| C-4 | 97 addEventListener against 30 removeEventListener in the bundle | Medium | grep | Audit each global listener; most are on DOM that is removed |
| C-5 | Embedded base64 art makes every start parse 5.3 MB | Medium | file sizes | Move art and the Blaze GLB to separate files, loaded on demand |
| C-6 | Tests rely on internal globals (AMCITY, view) | Low | test/*.js | Add a documented test API |
| C-7 | No lint, no type check, no unit tests; only browser tests | Medium | repo | Add ESLint and Vitest for rules |
| C-8 | innerHTML used 115 times; user text goes through safe() | Low | grep | Spot-check for missing safe() |
| Plan | See ../docs/ARCHITECTURE.md | | | |

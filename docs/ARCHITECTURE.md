# Architecture: target and current mapping
Target (from the owner's master structure): shared platform core plus independent game modules, TypeScript, Three.js, Rapier, Supabase, authoritative servers for fast games.
Current: one concatenated JavaScript bundle. This table maps what exists to the target, so nothing is lost in a refactor.
| Target area | Today |
|---|---|
| core (engine, lifecycle, resources, errors) | shell.js, parts of home.js; per-module loops |
| ui (design system, screens, navigation) | theme.css, style.css, home.js (lobby), shell.js (pages), social.js, wallet.js |
| characters and vehicles | blaze.js, blaze-data.js, character.js, city.js (ride) |
| world | city.js (Alpha City, 8 buildings, club modules) |
| games | chess3d.js, ludo3d.js, mafia3d.js, pool*.js, arena*.js, plus small games in shell.js and art.js |
| multiplayer, networking | net.js, voice.js, AlphaNet.java (LAN), Supabase RPC |
| backend | supabase migrations 001-014 |
| notifications | notify.js, NotifyService.java |
| economy | wallet.js, payment tables |
Migration order that keeps the app buildable: 1. add Vite and TypeScript beside build.py; 2. move tests to run against both builds; 3. convert one leaf module at a time (blaze, then home, then social); 4. split city.js; 5. give each game its own folder and lifecycle (init, start, pause, resume, finish, dispose).

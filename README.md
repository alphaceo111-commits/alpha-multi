# Alpha Multi

Mobile-first multi-game app. Open `index.html` in a browser to play.

## Build

    python3 build.py

- `src/base.html`: app shell and the 2D games
- `src/chess3d.js`: 3D chess
- `src/ludo3d.js`: 3D Ludo
- `src/shell.js`: home, navigation, library, profile
- `src/style.css`: styles
- `vendor/`: three.js r128 (MIT)

## Status

Playable offline against AI or on one phone. Online and local Wi-Fi multiplayer are not built yet.

## Plan

Ludo, then Mafia, then Jackpot Arena, then 3D Pool. Online play needs a game server (Convex planned).
Never commit passwords or secret keys.

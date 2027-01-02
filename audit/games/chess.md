# Chess — audit and test report (Step 2, stage 1)
Status: **NOT COMPLETE.** Only a launch smoke test has run. Gameplay, physics, AI strength, saving, reconnection, Android memory are untested.

| Item | Finding |
|---|---|
| Modes in catalogue | AI, same phone, Wi-Fi, online |
| Presentation | 3D (chess3d.js) |
| Launch test (1000x450 landscape, Chromium) | opens, side/strength chooser; no page errors |
| Rules / engine (from code) | CH engine in base.html: legal moves, castling, en passant, stalemate, 50-move, repetition, insufficient material, alpha-beta bot; city table HUD has resign/draw/hint |
| Gaps against the 22-game brief | CORRECTION (Step 2): the first audit wrongly listed promotion choice, clocks, move list and undo as missing. chess3d.js already had a promotion sheet, a 5/10 min clock, a SAN list and AI-only undo. Step 2 verified them with tests and added 1/3/15 min controls, pause, move-review, timed undo and two-player undo. Rules are perft-tested (testrules). Details: audit/chess-tests.md |

Tests still to write: launch, controls, rules probe, AI legal-move probe, win/loss/draw, restart, pause, save, performance on a phone.

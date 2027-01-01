# Chess — audit and test report (Step 2, stage 1)
Status: **NOT COMPLETE.** Only a launch smoke test has run. Gameplay, physics, AI strength, saving, reconnection, Android memory are untested.

| Item | Finding |
|---|---|
| Modes in catalogue | AI, same phone, Wi-Fi, online |
| Presentation | 3D (chess3d.js) |
| Launch test (1000x450 landscape, Chromium) | opens, side/strength chooser; no page errors |
| Rules / engine (from code) | CH engine in base.html: legal moves, castling, en passant, stalemate, 50-move, repetition, insufficient material, alpha-beta bot; city table HUD has resign/draw/hint |
| Gaps against the 22-game brief | Promotion piece choice, timed chess/time controls, move history list, undo, multiple AI levels beyond Easy/Normal/Hard mapping not verified; rules not yet perft-tested |

Tests still to write: launch, controls, rules probe, AI legal-move probe, win/loss/draw, restart, pause, save, performance on a phone.

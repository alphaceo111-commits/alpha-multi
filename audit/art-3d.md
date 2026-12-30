# Art, 3D, character and vehicle audit
Assets: assets/alpha-logo-*.png, icon-512.png, blaze/, city/; Blaze body and bike GLB embedded as base64 in blaze-data.js (2.0 MB). three.js r128 in vendor/, no GLTFLoader file, no Rapier.
## Character and vehicle capability (from city.js and blaze.js)
| Capability | In code? |
|---|---|
| Blaze clips idle, walk, run, jump, sit, face expressions | Yes (clip names from the GLB) |
| Walk and run blending | Partial (fade 0.25 s) |
| Seat and stand at a club table | Yes (toSeat and standing states) |
| Bike ride mode | Yes (rideStep) |
| Mount animation, seated pose with hands on bars and feet on pegs | Not verified; no mount clip logic found |
| Lean in turns, acceleration response | Not verified |
| Crash, fall, ragdoll, get up | No |
| Collision with buildings | Yes (simple collide()) |
| Physics engine | No (hand-written) |
| Colour customization | Yes (Blaze editor, vehicle paint) |
## Findings
| ID | Problem | Severity | Fix |
|---|---|---|---|
| R-1 | No crash, fall or get-up for the bike | High | Add state machine, clips and collision triggers |
| R-2 | Mount and seated pose unverified | High | Test on device, author clips |
| R-3 | Building facades and interiors are simple generated geometry | Medium | Tripo GLB props, optimised, loaded on demand |
| R-4 | 2.0 MB base64 character data parsed at start | Medium | Ship as a .glb file |
| R-5 | City FPS unknown on a phone (11 to 13 under software GL) | Unknown | Measure on device |
| R-6 | Logo and icon assets exist at one size each | Low | Generate full density set |

# Alpha Multi: Step 1 audit (2026-12-27)

Method: source inspection, Supabase advisors, and measured runs in Playwright with software WebGL (so FPS in the 3D city is not a phone figure). Scripts: `test/perf.js`, `test/uiscan.js`, `test/testflow.js`.

## A. Findings
| ID | Area | Finding | Severity | Evidence | Fix | Status |
|---|---|---|---|---|---|---|
| F1 | Lobby UI | Mini buttons (Settings, Notifications, Shop, Friends) were 34 px wide | Medium | uiscan 915x412 and 640x360 | min 40 px | Fixed |
| F2 | Profile UI | Notification checkboxes 22x22 | Low | uiscan, all sizes | 26 px box, 48 px row | Fixed |
| F3 | City | Double entry flow (Enter button) conflicted with auto doors | Medium | design brief | Auto doors and scripted entry | Fixed v1.0.200 |
| F4 | Android | Orientation: sensor landscape allowed flips; now fixed landscape | Low | manifest | landscape | Fixed |
| F5 | Android | `minifyEnabled false`; APK is larger than needed | Low | build.gradle | enable R8 with keep rules after device test | Open |
| F6 | Android | JS bridges (AlphaNet, AppInfo, AlphaNotify) exposed to the page; page only loads the bundled host and external links open outside | Low | MainActivity | keep; allow-list already enforced by `shouldOverrideUrlLoading` | Accepted |
| F7 | Backend | 87 SECURITY DEFINER functions are callable by `authenticated`, 3 by `anon` | Medium | Supabase advisor | review each for internal auth checks; revoke EXECUTE where not needed (needs owner approval) | Open |
| F8 | Backend | Leaked-password protection is off | Medium | advisor | owner enables in Supabase Auth settings | Open (owner) |
| F9 | Backend | 24 tables have RLS enabled with no policy (deny-all, RPC-only access) | Info | advisor | by design; document | Accepted |
| F10 | Backend | 19 foreign keys without an index | Low | advisor | add indexes in migration 015 after review | Open |
| F11 | Performance | Lobby to city cycles: heap 23 to 33-47 MB, window listeners +2 per cycle, no runaway growth in 3 cycles | Low | perf.js | recheck on device over a long session | Monitor |
| F12 | Performance | City FPS 11-13 under software GL | Unknown | perf.js | must measure on a real phone; not a valid result | Open |
| F13 | Code | Single `index.html` bundle of 5.3 MB, 2300-line city module | Medium | wc | split city.js into modules (build.py PARTS) | Open |
| F14 | Games | Many games are single-file engines that share a UI shell; per-game 3D status unverified | High | not audited yet | Step 2 | Open |
| F15 | Secrets | No service-role or secret key in the repo; only the public anon config | n/a | grep | none | OK |

Startup: lobby ready in about 0.75 s from page load (mocked network, software GL).

## B. UI/UX system
Existing tokens live in `src/theme.css`. Rules for the redesign: one accent, one radius scale, 40 px minimum touch size (48 px for primary), landscape-first layout, SVG icons only. Lobby and city HUD already follow it.

## C. Assets
Keep: Blaze character, bike, logo, key art. Improve: building facades and interiors (next stage). New: per-game 3D props via Tripo, exported as GLB and optimised before use.

## D. Architecture
Split `city.js` (door system, HUD, intro, club host) into parts; give every game one lifecycle (init, start, pause, resume, finish, dispose); keep one render loop per active scene.

## E. Security and performance
See F5-F12. Hidden-information games (Mafia roles, Spy, Quiz) need server-side role assignment in Step 2.

## F. Roadmap
1. Owner decisions on F7, F8, F10 (production data).
2. Live table flow in the Chess Club (local or online, invite, scripted arrival).
3. Real-device FPS and memory run.
4. R8 minify test.
5. Step 2, game by game.

## Addendum 2026-12-27 (visual check of every main screen, landscape 915x412)
The first pass above was measurements only. A visual check of Games, Friends, Party and Profile found:
| ID | Screen | Problem | Severity | Status |
|---|---|---|---|---|
| V1 | Games, Friends, Party, Profile | Old portrait layout: 720 px column, bottom tab bar covering the content | High | Fixed: left rail, full-width grid |
| V2 | Profile | Generic cartoon avatar instead of Blaze | High | Fixed: Blaze on the profile stage |
| V3 | Profile | "Edit character" still opens the old cartoon dress-up editor, not Blaze | High | Open |
| V4 | Friends | With an empty or malformed server reply the tab shows a raw "Cannot read properties of undefined (reading 'id')" | Medium | Open |
| V5 | Games | Games tiles are screenshots; 8 of 15 titles unverified as real 3D | High | Open (Step 2 audit) |
| V6 | All pages | The "Lobby" button floats over page content at top-left | Low | Open |
Not yet audited by screen: wallet, shop, settings, login/register, notifications, tournaments, mail, daily/missions panels, each game's own screens. The full static reports (games, UI, code, Android and backend, art and 3D) were started but failed on a usage limit and are not written.

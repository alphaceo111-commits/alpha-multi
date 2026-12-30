# Android and backend audit
## Android (static)
Manifest: landscape locked, allowBackup false, INTERNET, WIFI, RECORD_AUDIO, POST_NOTIFICATIONS, FOREGROUND_SERVICE (specialUse), BOOT_COMPLETED. WebView: JS on, file and content access off, bundled index.html served by request intercept, external links open outside. Bridges: AlphaNet (LAN host, join, send, find), AppInfo, AlphaNotify.
| ID | Problem | Severity | Fix |
|---|---|---|---|
| A-1 | minifyEnabled false | Low | Enable R8, test on a device |
| A-2 | BootReceiver exported=true | Low | Confirm it only reacts to BOOT_COMPLETED and add an intent filter check |
| A-3 | Bridge methods are callable by any page loaded in the WebView; page origin is fixed to the bundled host | Low | Keep navigation locked |
| A-4 | No real-device test of lifecycle, keyboard, audio focus | Medium | Manual device matrix |
| A-5 | Signing keys come from CI secrets, none in repo | OK | |
## Backend (live read-only queries, project vosquzjdskvtxhknufqp)
43 public tables, all with RLS on; 20 policies; 114 SECURITY DEFINER functions; 0 storage buckets. The 24 tables with no policy are reachable only through functions. Admin functions check roles inside (admin_need, admin_role), so the advisor warnings for them are false alarms.
| ID | Problem | Severity | Needs owner OK |
|---|---|---|---|
| B-1 | track_match(game, won, ref) takes the win from the client; limited to one call per 15 s and a daily cap, but a player can still claim wins | High | Yes (changes economy logic) |
| B-2 | Leaked-password protection is off | Medium | Yes (Auth setting) |
| B-3 | 19 foreign keys without an index | Low | Yes (migration 015) |
| B-4 | about 28 non-admin SECURITY DEFINER functions reachable by signed-in users have no auth.uid() or admin check in the body (social and read helpers, e.g. people, search_players, send_message) | Medium | Review each; some may rely on RLS-free reads of public data |
| B-5 | Online rooms are peer sessions through net.js, not server-validated turns | High | Step 2 (authoritative design) |
| B-6 | No room, turn, mafia or quiz tables exist; only match_log | High | Step 2 |

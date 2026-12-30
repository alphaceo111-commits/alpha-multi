# UI and UX audit
Screens in the app after this pass: Lobby (home), Alpha City HUD, Friends, Profile, Wallet (Shop, Items, Rewards, Ranks, Events, VIP, Coins, History), Messages, Settings, Login/Register gate, Select City, City map, More menu, Blaze editor, vehicle paint, standalone game screens.
## Design system as found
theme.css tokens (accent #3aa8ff to #8a5cff), Space Grotesk-style display font, slanted clip-path buttons, plus separate CSS in style.css (lobby, key art) and a third CSS block inside city.js. Three visual dialects: old slanted buttons, lobby HUD pills, city round buttons.
## Findings
| ID | Screen | Problem | Severity | Status |
|---|---|---|---|---|
| U-1 | Games, Party, Home tabs | Old portrait pages and bottom tab bar | High | Removed 2026-12-27 |
| U-2 | Profile | Old cartoon avatar and editor | High | Fixed: Blaze and Blaze color editor |
| U-3 | Wallet | Daily, Missions, Battle Pass, Tournament, Redeem and Top Up buttons all open the same Wallet page on one tab; there is no screen of its own | Medium | Open |
| U-4 | Wallet, Messages, Settings, Friends | Old full-width panel style with slanted tabs; does not match the lobby HUD | Medium | Open |
| U-5 | Friends, Messages | Raw JavaScript error text shown to the player | Medium | Fixed: friendly message |
| U-6 | Login gate | Not re-checked in landscape after the lobby redesign | Medium | Open |
| U-7 | Many | Emoji used as dock icons (Store, Inventory, etc.) | Low | Open: replace with SVG |
| U-8 | Lobby mini buttons, notification checkboxes | Touch targets under 40 px | Medium | Fixed |
| U-9 | All pages | "Lobby" back button floats over the page header | Low | Open |
| U-10 | Wallet | No bespoke empty or loading states ("Loading..." text only) | Low | Open |

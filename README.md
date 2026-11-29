# Alpha Multi

Mobile-first multi-game app for Android, and a single web page (`index.html`).

## Play together

| Game | One phone | Same Wi-Fi or hotspot (app only) | Online |
|---|---|---|---|
| 3D Pool | take turns | yes | yes |
| Ludo | take turns | yes | yes |
| Chess | take turns | yes | yes |
| Jackpot Arena | split screen | yes | yes |
| Mafia | pass the phone | not built | not built |

The phone that creates a room is the referee. Online rooms pass messages through a free public MQTT relay
(`broker.emqx.io`, with `broker.hivemq.com` as a fallback). There is no account, no privacy guarantee and no
uptime guarantee: play with people you trust and share nothing personal. A dedicated server would replace it later.

There are no accounts, friend lists or chat.

## Build

    python3 build.py                    # index.html and the app's copy of it
    gradle -p android assembleDebug     # needs the Android SDK

Each push to `main` builds the APK in GitHub Actions, tests it on an emulator and, if the tests pass,
publishes a pre-release. The latest report and screenshots are on the `test-results` branch.

## Layout

- `src/`: the app and games
- `android/`: the Android wrapper and local network code
- `test/`: rule tests, two-player tests and the device test
- `vendor/`: three.js r128 (MIT)

## Not done yet

- Nothing has been tested on a physical phone by the developer.
- Releases use a temporary debug signing key. Add a private release key as a repository secret before public
  distribution, and never commit it.

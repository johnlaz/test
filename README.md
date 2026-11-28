# Wiggle Room

Camera-powered movement games for kids. A phone does the body tracking and drives the TV. Working title, v1.0.0.

![How it works](docs/how-it-works.svg)

## Layout

    index.html   landing page
    app/         the app (single-file index.html, manifest, service worker, icons, screenshots)
    docs/        README art

## Run it

Upload everything to a GitHub Pages repo, then open `https://<user>.github.io/<repo>/app/`. The camera needs https (or localhost).

## TV setup

1. Open the app on the phone. iPhone: Share, then Add to Home Screen. Android Chrome: menu, then Install app.
2. Press Play once on Wi-Fi so the tracking engine downloads.
3. Connect a USB-C hub with HDMI and power pass-through. Use screen mirroring. Set the TV to Game Mode.
4. Phone sideways just above or below the TV, back camera toward the players.
5. Before handing over: turn on Do Not Disturb (notifications show on the TV), unlock rotation, keep the phone charging, and use Guided Access (iPhone) or App pinning (Android).

Video output works on most Galaxy S flagships and on iPhones with USB-C (Lightning iPhones need Apple's Digital AV Adapter). Most Galaxy A models have no wired video output.

## How to play

- Reach out and hold a hand over a button to select it. Hands resting on the tummy or at the sides do nothing.
- Only raised, moving hands score in games.
- Grown-ups menu: press and hold with a finger for 2 seconds (home screen or game menu).
- "Try with touch" plays without a camera, for testing.

## Privacy and the tracking engine

- Frames are processed on the device. Nothing is recorded or uploaded. Scores and settings stay in local storage.
- The engine is MediaPipe Tasks Vision **pinned to 0.10.32**, loaded from jsDelivr, with the pose "lite" model from Google's model storage. Both are cached for offline use.
- The 1.x releases report usage metrics to Google. Do not upgrade without reviewing that. The page's Content-Security-Policy also limits outbound connections.
- To self-host the model, place `pose_landmarker_lite.task` in `app/`.

## Releasing

Change `VERSION` in `app/index.html` and `SHELL` in `app/sw.js` together.

## Credits

Fredoka font (SIL OFL 1.1). MediaPipe (Apache 2.0). All game art and sound are drawn and synthesized in code.

© 2026 LAZLAB Creations · lazlab.io@gmail.com

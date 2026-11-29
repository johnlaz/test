# Wiggle Room

Your body is the controller. Movement games for kids, played on the TV with just a phone.

Camera-powered movement games for kids. A phone does the body tracking and drives the TV. Working title, v1.4.0.

![How it works](docs/how-it-works.svg)

## Games

| Game | What the child does | Needs |
|---|---|---|
| Fruit Splash | swipes fruit | hands |
| Bubble Buddies | pops bubbles | hands |
| Scrub & Find | brushes sand off dinosaur bones, or washes mud off hidden pictures | hands |
| Star Hop | steps, jumps, ducks | whole body |
| Freeze Dance | dances, then holds still | whole body |
| Balloon Keep-Up | bats balloons | hands |
| Super Goalie | blocks shots | hands and stepping |
| Copy the Animal | matches arm poses | arms |
| Letter Pop | finds the letter or number called out and rests a hand on it | hands |
| Shape Rush | fits the cutout in a foam wall before it arrives: arm shapes, a sideways lean, squats | whole body |

Two players can play together in the hand games (Fruit Splash, Bubble Buddies, Scrub & Find, Balloon Keep-Up, Letter Pop). Whole-body games follow one child.

Every finished round with a score earns stars and a sticker (32 to collect). Each game speeds up or slows down a little to suit the child.

## Wiggle Mix

The big button at the top of the menu plays four games in a row, alternating hand games and whole-body games, with a countdown and a picture of what to do between them. It waits if nobody is in view, can be stopped at any point, and ends with a summary of stars and stickers. A stretch break that falls due mid-mix happens first, then the mix carries on.

## Scrub & Find

Dino Dig and Muddy Wash take turns. Moving an open hand across the screen brushes sand or wipes mud; a forearm helps too. A hand held still does nothing. If a child stalls, a "Here!" ring points at what is left. On touch, drag a finger.

## Layout

    index.html   landing page
    app/         the app (single-file index.html, manifest, service worker, icons, screenshots)
    docs/        README and landing page art

## Run it

Upload everything to a GitHub Pages repo, then open `https://<user>.github.io/<repo>/app/`. The camera needs https (or localhost).

## TV setup

1. Open the app on the phone. iPhone: Share, then Add to Home Screen. Android Chrome: menu, then Install app.
2. Press Play once on Wi-Fi so the tracking engine downloads.
3. Connect a USB-C hub with HDMI and power pass-through. Use screen mirroring. Set the TV to Game Mode. A wire has much less delay than wireless casting (AirPlay, Chromecast).
4. Phone sideways just above or below the TV, back camera toward the players.
5. Before handing over: turn on Do Not Disturb (notifications show on the TV), unlock rotation, keep the phone charging, and use Guided Access (iPhone) or App pinning (Android).

Video output works on most Galaxy S flagships and on iPhones with USB-C (Lightning iPhones need Apple's Digital AV Adapter). Most Galaxy A models have no wired video output.

## Laptop or PC (not yet tried on real hardware)

Connect to the TV by HDMI, centre a wide-angle USB webcam just above or below the screen, and open the app in an up-to-date Chrome or Edge with hardware acceleration on. Pick the webcam in Grown-ups. Built-in laptop webcams often see a narrower area, so players have to stand farther back.

## How to play

- Reach out and hold a hand over a button to select it. Hands resting on the tummy or at the sides do nothing.
- Games are built so that standing still, holding one pose or leaving arms out does not score. In Super Goalie the hand has to move to the ball. Wild flailing can still earn a few points in Balloon Keep-Up.
- The menu shows six games per page. The big arrows turn pages, as does a finger swipe.
- During a game, a yellow border and "Take a step back" or "Come this way" appear if a player stays too close or near the edge of the picture.
- Hand games draw a ribbon behind each moving hand.
- Grown-ups menu: press and hold with a finger for 2 seconds (home screen or game menu).
- Grown-ups menu also sets: Letter Pop letters or numbers, self-adjusting difficulty, and the spoken voice. Voices come from the phone; iPhone can download better "Enhanced" voices in its accessibility settings.
- "See the games" browses and tries the games by touch, with no camera or setup. Swipe or use the arrows to turn pages.
- Speed meter (Grown-ups): screen and tracking frame rate, delay, whether tracking runs in the background, and the "wiggle" movement reading used by Freeze Dance.

## Shape Rush

Eight wall shapes: Big T, Big V, Cactus, Rocket, Up and Down, Airplane (lean), Frog Squat, Duck Under. The hole is drawn from the same angles that are scored, with the child's own figure inside it. The shape counts if it is there as the wall arrives. A miss costs no points. The youngest setting gives more time, more slack and accepts left/right mirrored. Leg poses (such as standing on one foot) are not tracked. Touch practice: tap the wall. Clear enough floor to squat and lean.

## Two copies

`johnlaz/wiggle` is the released copy; `johnlaz/test` is for trying changes. They share one web address, so each keeps its own offline files, and the copy served from `/test/` keeps its own settings and stickers.

## Speed

Body tracking runs in a background thread, so a slow model frame does not stall the graphics. If a browser cannot do that, the app falls back to running it on the page. If tracking stops, the app restarts it. Hands are predicted slightly ahead to hide camera delay. "Watch for other people" (Grown-ups) is on Auto: the app looks for extra people on menus and for a short while after seeing one. "Always" keeps the player locked during games too, at some cost in speed.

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

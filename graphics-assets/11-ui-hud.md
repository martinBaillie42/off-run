# 11. UI and HUD (`index.html`, `style.css`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

## Title screen

- [ ] OFF-RUN logo and オフ・ラン kana
- [ ] Add-to-home-screen plate under START: the tip on iOS, the INSTALL button on Android

## Driving (HUD and controls)

- [x] HUD: score, time, speed, gear, revs, stage, lap (`#hud` in `index.html`; `.hud-top`, `.hud-box` and `.hud-led` in `style.css`; `updateHud()` and `setFigure()` in `js/main.js`): the readouts sit on slim LED screens like the arches' (`drawArch`) in slanted graphite housings you can see the sky through, with a warm rim, a lighter band along the top and an ink outline. The score's housing has a signal-red edge on the left, with the leading zeros unlit. The middle housing holds the amber timer (red and blinking from 10 s left) and, beside it, the speed in MPH, the gear on a lit amber chip and a 16-cell rev bar lit cyan, white, amber and red (`REV_CELLS`). The stage's housing has a red edge on the right and holds the stage number on a white plate, the region's name in the guide signs' lettering and the lap time, always on one line. The top row is a grid that keeps the timer centred over the road; on the narrowest phones (640 and 667 wide) the timer gives way to the left to make room for the stage's line. The phone sizes are in `@media (max-height: 430px), (max-width: 799px)`, so a window under 800 wide gets them too and the line stays on screen. Each character of a figure is in a cell of its own (`setFigure`), each digit's cell as wide as a 0, so the digits hold their places and the housings their size as the figures change, whatever widths the font gives its digits (iOS's Futura gives them different ones, and tabular-nums doesn't change that). There's no pause button: a tap on any of the three housings pauses. (It was briefly lettering with nothing behind it and no speedometer, kept behind a dev mode switch for comparing; the screens won and the lettering and the switch are gone.)
- [x] Near-miss / chain popup (`#near`, `callout()`): under the timer on an ink plate edged in the callout's colour: paper capitals with a hard drop shadow, the chain multiplier on a chip lit in the callout's colour, and the points bigger and glowing in it. Amber for near misses, red for crashes, cyan for the wrong-way bonus. It punches in and fades (`nearPop`).
- [x] Fork route labels (`#fork`, `.fsign`): dark-green guide signs like the roadside ones (`drawSign`), each region's name in title case beside an arrow bending off toward its branch. The branch you're lined up for lights up in an amber LED frame and the other dims. They hang from the timer either side of the near-miss callout, level with it.
- [x] Centre messages (countdown, checkpoint, etc.) (`#msg`, `showMsg(text, ms, look)`): the words alone, with nothing behind them, slanted as they slide in from the left. White-hot heavy italic letters ringed and haloed in their arch's LED colour, with an ink outline and a hard drop shadow so they read over any sky: countdown and CHECKPOINT amber, GO! and stage names cyan, GOAL! pink, TIME UP, WIPEOUT! and warnings red. A message too long for one line wraps into lines of even length. (They used to sit on an LED screen with chevrons or chequered flags either side, which hid too much of the road.)
- [x] Touch buttons: GAS, BRAKE, steer left / right (`.pbtn`, `.pfill`): glass buttons with a hard sheen that fill with flat colour as you press and glow while held, labelled in English. GAS is cyan and BRAKE red (they used to be the other way round), and the steer buttons amber. There's no pause button: a tap on the HUD's housings pauses.

## Shared by several screens

- [ ] Title, pause and results panels
- [ ] Buttons: big button and chips (title, pause, ROUTE MAP and results screens)
- [ ] Route map (pause, results and title ROUTE MAP screens): stage plates painted with each region's sky and ground, named, joined by the roads between them

## Rotate-your-phone screen

- [ ] Rotate-your-phone screen (↻ icon)

# 11. UI and HUD (`index.html`, `style.css`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

## Title screen

- [ ] OFF-RUN logo and オフ・ラン kana
- [ ] Add-to-home-screen plate under START: the tip on iOS, the INSTALL button on Android

## Driving (HUD and controls)

- [x] HUD: score, time, stage, lap (`#hud` in `index.html`; `.hud-top` and `.ink` in `style.css`; `updateHud()` in `js/main.js`): lettering with nothing behind it, so the sky shows through, lit like the centre messages: a white-hot core ringed in an arch's LED colour, an ink outline, a hard drop shadow and a soft glow. The score is cyan, at the left. The timer is the biggest figure, amber in the middle over the road (red and blinking from 10 s left). At the right, the stage number sits on a white plate like the car's race number, beside the region's name in title case in the guide signs' lettering, with the lap time in cyan under them. Nothing is labelled, and there's no katakana. The top row is a grid that keeps the timer centred over the road and lets it give way to the left only on the narrowest phones. The phone sizes are in `@media (max-height: 430px)`. (It used to be a row of LED screens in graphite housings, with a speedometer, gear and rev bar, which hid too much of the sky. The speed, gear and revs are no longer shown, except on dev mode's other HUD, below.)
- [x] Dev mode's other HUD (DEV MODE's HUD switch, `screens` in `DEV_DEFAULTS` and `renderDev()`; every rule starting `#hud.screens` in `style.css`): the slim see-through screens the lettering was chosen against, kept for comparing. Off by default, and RESET ALL or DEV MODE OFF switch it off. The readouts sit on slim LED screens like the arches' (`drawArch`) in slanted graphite housings you can see the sky through, with a warm rim, a lighter band along the top and an ink outline. The score's housing has a signal-red edge on the left, with the leading zeros unlit. The middle housing holds the amber timer and, beside it, the speed in MPH, the gear on a lit amber chip and a 16-cell rev bar lit cyan, white, amber and red (`REV_CELLS`). The stage's housing has a red edge on the right and holds the stage number, the region's name and the lap time, always on one line: on the narrowest phones (640 and 667 wide) the timer gives way to the left to make room, and a window under 800 wide gets the phone sizes so the line stays on screen. Each character of a figure is in a cell of its own (`setFigure` in `js/main.js`), each digit's cell as wide as a 0, so the digits hold their places and the housings their size as the figures change, whatever widths the font gives its digits (iOS's Futura gives them different ones, and tabular-nums doesn't change that). The callouts sit on an ink plate edged in their colour. There's no pause button: a tap on any of the three housings pauses. The pedals and steer buttons are the same as with the lettering.
- [x] Near-miss / chain popup (`#near`, `callout()`): lettering under the timer with nothing behind it: paper capitals in an ink outline with a hard drop shadow, the chain multiplier on a chip lit in the callout's colour, and the points bigger and glowing in it. Amber for near misses, red for crashes, cyan for the wrong-way bonus. It punches in and fades (`nearPop`). (It used to sit on an ink plate.)
- [x] Fork route labels (`#fork`, `.fsign`): dark-green guide signs like the roadside ones (`drawSign`), each region's name in title case beside an arrow bending off toward its branch. The branch you're lined up for lights up in an amber LED frame and the other dims. They hang from the timer either side of the near-miss callout, level with it.
- [x] Centre messages (countdown, checkpoint, etc.) (`#msg`, `showMsg(text, ms, look)`): the words alone, with nothing behind them, slanted as they slide in from the left. White-hot heavy italic letters ringed and haloed in their arch's LED colour, with an ink outline and a hard drop shadow so they read over any sky: countdown and CHECKPOINT amber, GO! and stage names cyan, GOAL! pink, TIME UP, WIPEOUT! and warnings red. A message too long for one line wraps into lines of even length. (They used to sit on an LED screen with chevrons or chequered flags either side, which hid too much of the road.)
- [x] Touch buttons: GAS, BRAKE, steer left / right, pause (`.pbtn`, `.pfill`, `#pauseBtn`): glass buttons with a hard sheen that fill with flat colour as you press and glow while held, labelled in English. GAS is cyan and BRAKE red (they used to be the other way round), and the steer buttons amber. The pause button is a smaller glass disc at the top right that fills red as you press it (dev mode's other HUD has none: a tap on its housings pauses).

## Shared by several screens

- [ ] Title, pause and results panels
- [ ] Buttons: big button and chips (title, pause, ROUTE MAP and results screens)
- [ ] Route map (pause, results and title ROUTE MAP screens): stage plates painted with each region's sky and ground, named, joined by the roads between them

## Rotate-your-phone screen

- [ ] Rotate-your-phone screen (↻ icon)

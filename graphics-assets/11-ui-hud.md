# 11. UI and HUD (`index.html`, `style.css`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

## Title screen

- [ ] OFF-RUN logo and オフ・ラン kana
- [ ] Add-to-home-screen plate under START: the tip on iOS, the INSTALL button on Android

## Driving (HUD and controls)

- [x] HUD: score, time, stage, lap (`#hud` in `index.html`; `.hud-block` and `.led` in `style.css`; `updateHud()` in `js/main.js`): each readout is a small LED screen like the arches' (`drawArch`): a slanted graphite housing round a navy face with a faint grid of LEDs and hard sheen bands, the digits glowing in the arches' LED colours. The score's leading zeros stay unlit, TIME glows amber (red and blinking from 10 s left), the stage number sits on an amber chip, and each label has its katakana beside it. The top row is a grid that keeps TIME and SPEED centred over the road and lets them give way to the left only on the narrowest phones. The phone sizes are in `@media (max-height: 430px)`.
- [x] Speedometer, gear, rev bar (`#speedo`, `.gearbox`, `#rev`): the speed in white-hot cyan LEDs, the gear on a lit amber indicator, and the rev bar a bar graph of 16 LED cells like the electronic meters of 1980s Japanese cars, lit in flat steps of cyan, white, amber and red, with the redline's cells dimly red when off. `updateHud()` lights whole cells (`REV_CELLS`) through `clip-path`.
- [x] Near-miss / chain popup (`#near`, `callout()`): an ink plate under the TIME and SPEED housing, edged in the callout's colour, with the chain multiplier on a lit chip and the points glowing. Amber for near misses, red for crashes, cyan for the wrong-way bonus. It punches in and fades (`nearPop`).
- [x] Fork route labels (`#fork`, `.fsign`): dark-green guide signs like the roadside ones (`drawSign`), each region's name in title case beside an arrow bending off toward its branch. The branch you're lined up for lights up in an amber LED frame and the other dims. They sit either side of the near-miss tag, level with it.
- [x] Centre messages (countdown, checkpoint, etc.) (`#msg`, `showMsg(text, ms, look)`): the words alone, with nothing behind them, slanted as they slide in from the left. White-hot heavy italic letters ringed and haloed in their arch's LED colour, with an ink outline and a hard drop shadow so they read over any sky: countdown and CHECKPOINT amber, GO! and stage names cyan, GOAL! pink, TIME UP, WIPEOUT! and warnings red. A message too long for one line wraps into lines of even length. (They used to sit on an LED screen with chevrons or chequered flags either side, which hid too much of the road.)
- [x] Touch buttons: GAS, BRAKE, steer left / right, pause (`.pbtn`, `.pfill`, `#pauseBtn`): glass buttons with a hard sheen that fill with flat colour as you press and glow while held, with the katakana under the English. GAS is cyan and BRAKE red (they used to be the other way round), and the steer buttons amber. The pause button is a small graphite housing like the HUD's.

## Shared by several screens

- [ ] Title, pause and results panels
- [ ] Buttons: big button and chips (title, pause, ROUTE MAP and results screens)
- [ ] Route map (pause, results and title ROUTE MAP screens): stage plates painted with each region's sky and ground, named, joined by the roads between them

## Rotate-your-phone screen

- [ ] Rotate-your-phone screen (↻ icon)

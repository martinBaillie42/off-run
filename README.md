# Off-Run

A sunset arcade road racer that runs in the browser. It uses plain HTML, CSS and JavaScript with no build step and no external assets. All graphics, music and sound are generated in code, so it's ready for GitHub Pages and plays well on an iPhone. The art has a mature, cel-animated anime look: hard two-tone shading with thin linework, painted cloud skies, film grain, and speed lines when you're flat out.

## Play

- **Goal:** reach each checkpoint before the timer runs out. Each checkpoint adds time.
- **Roads:** US highways, so you drive on the right. Each stage mixes 2-lane roads (one lane each way, dashed yellow centre), 4-lane undivided roads, divided highways (2 + 2 with a central barrier) and freeways (3 + 3 with a central barrier).
- **Traffic:** cars and semis mostly keep to their lanes. Ordinary traffic never fills every lane at once, so there's always a way through. Faster drivers now and then overtake slower ones, either in the next lane or, on 2-lane roads, by pulling into the oncoming lane. Overtakes can block the road for a moment, but they're quick, and drivers hurry to finish and pull back in when you come up fast behind them.
- **Crashes:** hit an oncoming car, or a lorry from any direction, and you wipe out (the lorry doesn't budge). Rear-end a car going your way and you lose almost all your speed while it gets knocked off the road. Even a side-swipe costs you real speed, unless you're on turbo: then you barge the car off the road and keep going. Scraping the central barrier slows you down.
- **Turbo:** hold turbo for a big burst of speed (it counts as gas too, so you can move your thumb straight across from GAS). The gauge flashes when it's at least three-quarters full, which is what you need to start a boost; once going it can run all the way down. The gauge refills slowly, gets a little for each car you pass, more for near misses, and gets a big top-up at each checkpoint.
- **Squeezing through:** there's just room to slip between two cars in adjacent lanes, and they'll flinch aside a little as you come through. Lorries don't budge, so two side by side are a wall.
- **Near misses:** pass a car close enough to swap paint for turbo and points. Oncoming cars and lorries are worth more, and near misses in quick succession chain into a multiplier.
- **Shoulder:** the rumble strip at the road edge is drivable. It holds you to about 80% of top speed. Beyond it is proper off-road, which slows you hard.
- **Routes:** just before every checkpoint the road forks. Take the **left** or **right** lanes of your side as you pass the signs to choose the next stage. Right-hand routes are tougher. There are 5 stages and 15 themed regions.
- **Don't:** hit traffic or roadside objects, or take curves too fast. The road pushes you outward.

### Controls

| | Keyboard / gamepad | iPhone (touch) |
|---|---|---|
| Steer | ← → / A D / stick | **Tilt** the phone (the only touch steering) |
| Gas | ↑ / W / Space / A button | GAS button (right, below TURBO) |
| Brake | ↓ / S / B button | BRAKE button (right, below GAS) |
| Turbo | Shift / X / X button or RB | TURBO button (right side, above GAS) |
| Pause | P / Esc | ❚❚ button |
| Music | M | Pause menu |

The title screen lets you pick one of three original radio stations and switch music and sound effects.

### Experiment: pedal sliders

Tap **PEDALS (TEST)** on the title screen (or open the game with `?pedals=1`) to try analogue pedals on touch. GAS becomes a slider on the right and BRAKE a slider on the left. The higher your thumb sits on the track, the harder you press. GAS stays where you leave it when you lift your thumb (slide it to the bottom to close it); BRAKE springs back. Part throttle accelerates more gently and settles at a lower speed. You can brake with the gas open, but the brake bites less the more gas you're giving it: full strength with the gas closed, 30% with it wide open. There's no turbo button: with the gas wide open, turbo kicks in by itself when you reach top speed and runs while the gas stays open and the gauge lasts. The car also accelerates about 60% quicker in this mode. The choice is remembered on that device. Tap the button again, or use `?pedals=0`, to turn it off. On iPhone the home-screen app keeps its settings separately from Safari, so switch it on from inside whichever one you play in.

### iPhone tips

- The game is landscape only. Holding the phone upright shows a rotate screen and pauses the race. On Android the first tap also goes full-screen and locks to landscape.
- In Safari, tap **Share → Add to Home Screen** and launch from the icon to get full-screen play with no browser bars.
- Tilt steering asks for motion-sensor permission on your first tap. If that tap is START, the race waits until you allow it. You need to allow it to steer. Turn the phone like a wheel or tip it like a tray: it steers from how far the screen is tipped from level.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(The game uses ES modules, so open it through a local server rather than via `file://`.)

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys automatically on every push to `main`.

1. Merge this code into `main`.
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main`, or run the workflow by hand from the **Actions** tab. The game will be live at `https://<user>.github.io/<repo>/`.

Alternatively, choose **Deploy from a branch** and pick the branch and `/ (root)`. The site is fully static, so that works too.

## Code layout

- `index.html`, `style.css`: page, HUD, menus and touch controls
- `js/main.js`: track generation, physics, traffic, pseudo-3D renderer, input and game flow
- `js/art.js`: themes, plus procedurally drawn sprites, cars, skies and parallax layers
- `js/audio.js`: WebAudio engine sound, sound effects and procedural music

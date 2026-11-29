# Off-Run

A sunset arcade road racer that runs in the browser. It uses plain HTML, CSS and JavaScript with no build step and no external assets. All graphics, music and sound are generated in code, so it's ready for GitHub Pages and plays well on an iPhone. The art has a mature, cel-animated anime look: hard two-tone shading with thin linework, painted cloud skies, film grain, and speed lines when you're flat out.

## Play

- **Goal:** reach each checkpoint before the timer runs out. Each checkpoint adds time.
- **Roads:** US highways, so you drive on the right. Each stage mixes 2-lane roads (one lane each way, dashed yellow centre), 4-lane undivided roads, divided highways (2 + 2 with a central barrier) and freeways (3 + 3 with a central barrier).
- **Traffic:** cars and semis mostly keep to their lanes. Faster drivers now and then overtake slower ones, either in the next lane or, on 2-lane roads, by pulling into the oncoming lane.
- **Crashes:** hit an oncoming car, or a lorry from any direction, and you wipe out (the lorry doesn't budge). Rear-end a car going your way and you lose almost all your speed while it gets knocked off the road. Even a side-swipe costs you real speed. Scraping the central barrier slows you down.
- **Turbo:** tap turbo once for a big burst of speed; it holds the gas for you and stays on until you press gas or brake (or the tank runs dry). The gauge flashes when it's at least three-quarters full, which is what you need to start a boost; once going it can run all the way down. The gauge refills slowly, gets a little for each car you pass, and gets a big top-up at each checkpoint.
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

# Off-Run

A sunset arcade road racer that runs in the browser. It uses plain HTML, CSS and JavaScript with no build step and no external assets. All graphics, music and sound are generated in code, so it's ready for GitHub Pages and plays well on an iPhone.

## Play

- **Goal:** reach each checkpoint before the timer runs out. Each checkpoint adds time.
- **Routes:** just before every checkpoint the road forks. Keep **left** or **right** as you pass the signs to choose the next stage. Right-hand routes are tougher. There are 5 stages and 15 themed regions.
- **Don't:** hit traffic or roadside objects, or take curves too fast. The road pushes you outward.

### Controls

| | Keyboard / gamepad | iPhone (touch) |
|---|---|---|
| Steer | ← → / A D / stick | ◀ ▶ buttons (left side) or **tilt** |
| Gas | ↑ / W / Space / A button | GAS button, or **Auto-gas** (default on touch) |
| Brake | ↓ / S / B button | BRAKE button |
| Pause | P / Esc | ❚❚ button |
| Music | M | Pause menu |

The title screen lets you pick one of three original radio stations and switch auto-gas, tilt steering, music and sound effects.

### iPhone tips

- Play in landscape for the widest view. Portrait also works.
- In Safari, tap **Share → Add to Home Screen** and launch from the icon to get full-screen play with no browser bars.
- Tilt steering asks for motion-sensor permission the first time you turn it on.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(The game uses ES modules, so open it through a local server rather than via `file://`.)

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys automatically on every push to `master`.

1. Merge this code into `master`.
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `master`, or run the workflow by hand from the **Actions** tab. The game will be live at `https://<user>.github.io/<repo>/`.

Alternatively, choose **Deploy from a branch** and pick the branch and `/ (root)`. The site is fully static, so that works too.

## Code layout

- `index.html`, `style.css`: page, HUD, menus and touch controls
- `js/main.js`: track generation, physics, traffic, pseudo-3D renderer, input and game flow
- `js/art.js`: themes, plus procedurally drawn sprites, cars, skies and parallax layers
- `js/audio.js`: WebAudio engine sound, sound effects and procedural music

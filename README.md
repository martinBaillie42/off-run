# Off-Run

A sunset arcade road racer that runs in the browser. It uses plain HTML, CSS and JavaScript with no build step and no external assets. All graphics, music and sound are generated in code, so it's ready for GitHub Pages and plays well on an iPhone. The art has a mature, cel-animated anime look: hard two-tone shading with thin linework, painted cloud skies, film grain, and speed lines when you're flat out. Your car is an original red race-prepped coupe drawn like a cel-shaded anime CG car: ink outlines, glossy paint with hard reflections, a big rear wing and glowing LED tail lights. Traffic is drawn the same way: original, unbadged sedans, minivans, sports cars, pickups and semis with glossy paint, reflective glass, chrome and glowing LED lamps. The roads are drawn like the CG roads of a Japanese street-racing anime and finished to match: deep asphalt that catches the sky in the distance and has been patched and laid with tyre marks, crisp white paint with long dashes, orange no-passing lines and arrow-feather chevrons through the bends, concrete gutters and curbs, and white guardrails. The course furniture is finished the same way, with Japanese fittings: dark-green direction signs and lane gantries on galvanised steel, yellow water-filled cushion drums at the nose of each fork, and truss arches with glowing LED screens at the start, checkpoints and goal.

## Play

- **Goal:** reach each checkpoint before the timer runs out. Each checkpoint adds time.
- **Roads:** US highways, so you drive on the right, but painted the Japanese way. Each stage mixes 2-lane roads (one lane each way: a white dashed centre line on the straights, a solid orange no-passing line through the bends), 4-lane undivided roads (double orange centre line), divided highways (2 + 2 with a central barrier) and freeways (3 + 3 with a central barrier), plus 4 + 4 superhighways leading up to some forks. Arrow-shaped chevrons painted on the road, closing up as you go, warn of a sharp bend ahead.
- **Traffic:** cars and semis mostly keep to their lanes. Ordinary traffic never fills every lane at once, so there's always a way through. Drivers don't sit in queues: anyone stuck behind someone slower overtakes when there's room (patient drivers just wait a little longer), on the left or, if that's blocked, on the right, and on 2-lane roads by pulling into the oncoming lane. Only the quickest drivers keep to the fast (inside) lane, so dawdlers don't hold everyone up there. Drivers never pull out in front of you: nobody changes into your lane if you're close behind or would catch them within a few seconds. Come up on a car going at least 60% faster than it and it moves over to the lane on its right, if there's room. Once it starts moving over it finishes, and it won't pull back into your lane until you're past it. Overtakes can block the road for a moment, but they're quick, and drivers hurry to finish and pull back in when you come up fast behind them.
- **Crashes:** hit an oncoming car, or a lorry from any direction, and you wipe out (the lorry doesn't budge). Rear-end a car going your way and you lose almost all your speed while it gets knocked off the road. Even a side-swipe costs you real speed, unless you're on turbo: then you barge the car off the road and keep going. Scraping the central barrier slows you down.
- **Turbo:** hold turbo for a big burst of speed (it counts as gas too, so you can move your thumb straight across from GAS). The gauge flashes when it's at least three-quarters full, which is what you need to start a boost; once going it can run all the way down. The gauge refills slowly, gets a little for each car you pass, more for near misses, and gets a big top-up at each checkpoint.
- **Squeezing through:** there's just room to slip between two cars in adjacent lanes, and they'll flinch aside a little as you come through. Lorries don't budge, so two side by side are a wall.
- **Near misses:** pass a car close enough to swap paint for turbo and points. Oncoming cars and lorries are worth more, and near misses in quick succession chain into a multiplier.
- **Scoring:** near misses 500 (1000 for oncoming cars and lorries) times the chain multiplier, +100 for each car you overtake, and −1000 for every collision (traffic, roadside objects, the crash cushion at a fork). You also score steadily for distance covered. The score can go below zero.
- **Shoulder:** the shoulder beyond the edge line is drivable. It holds you to about 80% of top speed. It's styled for the road and region: paved with rumble grooves and a concrete gutter on divided highways and freeways, edged with a raised concrete curb in town, and on smaller roads a concrete gutter along the road edge, then gravel, dirt, sand or slush. Beyond it is proper off-road, which slows you hard.
- **Routes:** before every checkpoint your side of the road physically splits in two, always into two lanes each way, so neither route is ever a single lane. To get there, either the road picks up extra lanes on the right, one at a time, until there are four your way, or the stage's second half is a 4 + 4 superhighway that arrives already wide. Which one you get varies from stage to stage. Overhead gantries show where each set of lanes goes, then a hatched gore opens between them with a crash cushion at its nose. Past it the two branches spread apart, with grass, scenery and guardrails between them, so pick your lanes before the nose. Right-hand routes are tougher. There are 5 stages and 15 themed regions.
- **Route map:** the mini map at the top left shows the stage you're on and the two stages its fork leads to (or the goal), lights up the branch you're lined up for as the fork comes up, and keeps only the one you took once you're past it. Tap it (or press P) to pause on the full map: every stage by name, painted in its region's colours, with your route so far lit, the stage you're on marked YOU, and the stages you can no longer reach faded. The title screen's **ROUTE MAP** button shows it before you start.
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

Tap **PEDALS (TEST)** on the title screen (or open the game with `?pedals=1`) to try analogue pedals on touch. GAS becomes a slider on the right and BRAKE a slider on the left. The higher your thumb sits on the track, the harder you press. GAS stays where you leave it when you lift your thumb (slide it to the bottom to close it); BRAKE springs back. Part throttle accelerates more gently and settles at a lower speed. You can brake with the gas open, and the brake works at full strength however much gas you're giving it. There's no turbo: instead the gas alone takes you up to what used to be turbo top speed. The car also accelerates about 60% quicker in this mode. The choice is remembered on that device. Tap the button again, or use `?pedals=0`, to turn it off. On iPhone the home-screen app keeps its settings separately from Safari, so switch it on from inside whichever one you play in.

### Phone tips

- The game is landscape only. Holding the phone upright shows a rotate screen and pauses the race. On Android the first tap also goes full-screen and locks to landscape.
- To check you're on the latest version, look at the small **BUILD** line at the bottom of the title screen (also in the pause menu). It shows the commit's short ID and time; compare it with the latest commit on `main`. The game checks for a new version whenever you're on the title or results screen and reloads onto it.
- In Safari, tap **Share → Add to Home Screen** and launch from the icon to get full-screen play with no browser bars. The title screen says so under START.
- In Chrome on Android, tap **INSTALL** under START to add the game to your home screen. The button shows up once Chrome offers to install the game, which can take a little while on a first visit, and stays away once it's installed.
- The game works offline. Once you've opened it with a connection (from the home-screen icon, since that keeps its own storage apart from Safari), it keeps a copy on the phone and launches without network. Each new version is saved the next time you open it online.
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
- `tools/shots.js`, `tools/sheet.html`: screenshots, sprite sheets and a smoke test for checking changes (see `GRAPHICS_ASSETS.md`; not deployed)

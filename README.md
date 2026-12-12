# Off-Run

A sunset arcade road racer that runs in the browser. It uses plain HTML, CSS and JavaScript with no build step and no external assets. All graphics, music and sound are generated in code, so it's ready for GitHub Pages and plays well on an iPhone. The art has a mature, cel-animated anime look: hard two-tone shading with thin linework, painted cloud skies and speed lines when you're flat out. Your car is an original red race-prepped coupe drawn like a cel-shaded anime CG car: ink outlines, glossy paint with hard reflections, a big rear wing and glowing LED tail lights. Traffic is drawn the same way: original, unbadged sedans, minivans, sports cars, pickups and semis with glossy paint, reflective glass, chrome and glowing LED lamps. The roads are drawn like the CG roads of a Japanese street-racing anime and finished to match: deep asphalt that catches the sky in the distance and has been patched and laid with tyre marks, crisp white paint with long dashes, orange no-passing lines and arrow-feather chevrons through the bends, concrete gutters and curbs, and white guardrails. The course furniture is finished the same way, with Japanese fittings: dark-green direction signs and lane gantries on galvanised steel, yellow water-filled cushion drums at the nose of each fork, and truss arches with glowing LED screens at the start, checkpoints and goal.

## Play

- **Goal:** reach each checkpoint before the timer runs out. Each checkpoint adds time.
- **Roads:** US highways, so you drive on the right, but painted the Japanese way. Each stage mixes 2-lane roads (one lane each way: a white dashed centre line on the straights, a solid orange no-passing line through the bends), 4-lane undivided roads (double orange centre line), divided highways (2 + 2 with a central barrier) and freeways (3 + 3 with a central barrier), plus 4 + 4 superhighways leading up to some forks. Arrow-shaped chevrons painted on the road, closing up as you go, warn of a sharp bend ahead.
- **Traffic:** cars and semis mostly keep to their lanes. Ordinary traffic never fills every lane at once, so there's always a way through. 2-lane roads carry much lighter traffic, and it's spread out rather than bunched into queues: when a wider road narrows, the extra cars leave out of sight instead of all squeezing into one lane. Drivers don't sit in queues: anyone stuck behind someone slower overtakes when there's room (patient drivers just wait a little longer), on the left or, if that's blocked, on the right, and on 2-lane roads by pulling into the oncoming lane. Only the quickest drivers keep to the fast (inside) lane, so dawdlers don't hold everyone up there. Drivers never pull out in front of you: nobody changes into your lane if you're close behind or would catch them within a few seconds. Come up on a car going at least 60% faster than it and it moves over to the lane on its right, if there's room. Once it starts moving over it finishes, and it won't pull back into your lane until you're past it. Overtakes can block the road for a moment, but they're quick, and drivers hurry to finish and pull back in when you come up fast behind them.
- **Crashes:** head-on hits, lorry hits and rear-end collisions cut your speed to 10% or less. Your car coasts at that speed for three quarters of a second with the gas pedal disabled. You can still steer and brake. Head-on hits fling the other car, and lorries keep driving through an impact. Rear-end a car going your way and it'll lose power and coast forward. It can hit other traffic and blocks the lane when it stops. Side-swipes and barrier scrapes also cost speed.
- **Squeezing through:** there's just room to slip between two cars in adjacent lanes, and they'll flinch aside a little as you come through. Lorries don't budge, so two side by side are a wall.
- **Near misses:** pass a car close enough to swap paint for points. Oncoming cars and lorries are worth more, and near misses in quick succession chain into a multiplier.
- **Scoring:** near misses 500 (1000 for oncoming cars and lorries) times the chain multiplier, +100 for each car you overtake, another +100 for a clean pass on the right (undertaking), a wrong-way bonus for getting to the end of a stretch of divided road on the oncoming side of the central reservation without hitting a vehicle (10 points per segment of it, so a long stretch is worth thousands; very short stretches don't count), and −1000 for every collision (traffic, roadside objects, the crash cushion at a fork). You also score steadily for distance covered, at twice the rate on the oncoming side of the road. The score can go below zero.
- **Shoulder:** carry speed across the edge line to pass about one fast car or two slower vehicles close together. Stay on the shoulder and your speed drops to 36 on the speedometer. The surface varies by road and region, from paved shoulders with rumble grooves to gravel, dirt, sand, or slush. Beyond the shoulder, you slow more quickly to 27, below the cruising speed of the slowest lorry.
- **Routes:** before every checkpoint your side of the road physically splits in two, always into two lanes each way, so neither route is ever a single lane. To get there, either the road picks up extra lanes on the right, one at a time, until there are four your way, or the stage's second half is a 4 + 4 superhighway that arrives already wide. Which one you get varies from stage to stage. Overhead gantries show where each set of lanes goes, then a hatched gore opens between them with a crash cushion at its nose. Past it the two branches spread apart, with grass, scenery and guardrails between them, so pick your lanes before the nose. Right-hand routes are tougher. There are 5 stages and 15 themed regions.
- **Route map:** pause (or press P) to see the full map, which reads the way you drive, from stage 1 at the bottom to the goal at the top, with each fork's left road running straight up (it carries straight on) and the right road bending away: every stage by name, painted in its region's colours, with your route so far lit, the stage you're on marked YOU, and the stages you can no longer reach faded. The title screen's **ROUTE MAP** button shows it before you start.
- **Handling:** the car carries its momentum sideways, and the faster you go, the more it drifts. At speed it takes a moment to answer the wheel, slides on after you straighten up and runs wide in bends, so steer the other way to catch a slide. The tyres squeal when you're sliding and smoke when you're sliding hard.
- **Don't:** hit traffic or roadside objects, or take curves too fast. The road pushes you outward.

### Controls

| | Keyboard / gamepad | iPhone (touch) |
| --- | --- | --- |
| Steer | ← → / A D / stick | **Tilt** the phone, or ◀ ▶ buttons (bottom left) |
| Gas | ↑ / W / Space / A button or RT | GAS button (round, bottom right, above BRAKE) |
| Brake | ↓ / S / B button or LT | BRAKE button (round, bottom-right corner) |
| Pause | P / Esc | ❚❚ button |
| Music | M | Pause menu |

GAS and BRAKE are on/off: hold to press, let go to release. You can hold both at once, and the brake always wins at full strength. Each touch presses the nearest button within reach, so a slightly missed thumb still counts.

The title screen lets you pick one of three original radio stations and switch music and sound effects. On touch it also has **STEER: TILT / BUTTONS**, which picks tilt steering or round ◀ ▶ buttons in the bottom-left corner (hold to steer, let go to straighten up). The choice is remembered, and you can change it from the pause menu too.

### Phone tips

- The game is landscape only. Holding the phone upright shows a rotate screen and pauses the race. On Android the first tap also goes full-screen and locks to landscape.
- To check you're on the latest version, look at the small **BUILD** line at the bottom of the title screen (also in the pause menu). It shows the commit's short ID and time; compare it with the latest commit on `main`. The game checks for a new version whenever you're on the title or results screen and reloads onto it.
- In Safari, tap **Share → Add to Home Screen** and launch from the icon to get full-screen play with no browser bars. The title screen says so under START.
- In Chrome on Android, tap **INSTALL** under START to add the game to your home screen. The button shows up once Chrome offers to install the game, which can take a little while on a first visit, and stays away once it's installed.
- The game works offline. Once you've opened it with a connection (from the home-screen icon, since that keeps its own storage apart from Safari), it keeps a copy on the phone and launches without network. Each new version is saved the next time you open it online.
- Tilt steering asks for motion-sensor permission on your first tap. If that tap is START, the race waits until you allow it. You need to allow it to steer by tilt; with STEER set to BUTTONS nothing is asked. Turn the phone like a wheel or tip it like a tray: it steers from how far the screen is tipped from level.

## Dev / tester mode

A hidden screen for testing. To open it, tap the OFF-RUN logo on the title screen 5 times quickly, type `DEV` on the title screen, or load the page with `?dev`. While it's on, a DEV button appears on the title screen and the pause menu. Each setting shows its default next to it:

- **Dev mode** ON/OFF, at the top. Switching it OFF puts every setting back to the normal game's and hides the DEV buttons until it's unlocked again the same way. Done from the pause menu, the clock and traffic go back to normal at once, and the rest from the next start.

- **Timer** on/off. It defaults to ON from stage 1 and OFF when you pick a later stage (you can turn it back on).
- **Traffic** on/off.
- **Start time** (normally 60 s). It and the checkpoint times are greyed out and can't be changed while the timer is off, since they aren't used then.
- **All times**: a percentage (default 100%) that scales the start time and every checkpoint time together, rounded to whole seconds. When it isn't 100%, each time shows what it becomes, e.g. 60→54s.
- **Time added at each checkpoint**, set separately for each stage. The defaults go down by stage: +58 s into stage 2, +56 s into stage 3, +54 s into stage 4 and +52 s into stage 5.
- **Start at**: tap any stage on the map to start the run there. **Play** is THIS STAGE ONLY (the run ends at that stage's checkpoint) or ON TO THE GOAL.

Timer and traffic changes made from the pause menu apply straight away. The other settings apply from the next start or restart. A run that uses any setting other than its default doesn't count towards the best score.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(The game uses ES modules, so open it through a local server rather than via `file://`.)

To play on a phone on the same Wi-Fi, serve it over HTTPS instead. iOS only gives a secure page access to tilt steering and the screen wake lock:

```sh
node tools/serve-https.mjs
```

It prints an `https://` address to play at and an `http://` setup page. The first time, open the setup page on the phone and follow its three steps to trust the local certificate. After that the `https://` address just works.

## Code quality checks

The game itself has no build step and no dependencies. Node.js (22 or later) is only needed for the dev tools:

```sh
npm ci          # install the dev tools (once, and after package-lock.json changes)
npm run check   # the lint checks: run before committing
npm run lint:js # ESLint on the JavaScript (eslint.config.mjs)
npm run lint:md # markdownlint on the Markdown files (.markdownlint-cli2.jsonc)
npm run smoke   # play through every stage in headless Chromium; fails on any page error
```

Add `-- --fix` to either lint script to fix what can be fixed automatically, e.g. `npm run lint:md -- --fix`.

The smoke test needs Playwright, which isn't in `package.json`: it comes preinstalled in Claude Code cloud sessions, and elsewhere you install it with `npm install --no-save playwright && npx playwright install chromium`. It's left out so that `npm ci` never replaces the cloud sessions' copy with one whose browser isn't downloaded.

The **Checks** workflow (`.github/workflows/ci.yml`) runs `npm run check` and the smoke test on every pull request, and the deploy only goes ahead if both pass. Both are required before a pull request can merge into `main`. In Claude Code cloud sessions (web and mobile) the hook in `.claude/settings.json` runs `npm ci` at the start, so the checks can be run there too.

Once a month Dependabot (`.github/dependabot.yml`) opens up to two pull requests to update the dev tools and the GitHub Actions; merge them once the checks pass. It doesn't update the Playwright version pinned in `ci.yml` (`PLAYWRIGHT_VERSION`), so bump that by hand now and then.

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` runs the checks, then deploys, on every push to `main`.

1. Merge this code into `main`.
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main`, or run the workflow by hand from the **Actions** tab. The game will be live at `https://<user>.github.io/<repo>/`.

Alternatively, choose **Deploy from a branch** and pick the branch and `/ (root)`. The site is fully static, so that works too, but it skips the checks and the build stamping.

## Code layout

- `index.html`, `style.css`: page, HUD, menus and touch controls
- `js/main.js`: track generation, physics, traffic, pseudo-3D renderer, input and game flow
- `js/art.js`: themes, plus procedurally drawn sprites, cars, skies and parallax layers
- `js/audio.js`: WebAudio engine sound, sound effects and procedural music
- `tools/shots.js`, `tools/sheet.html`: screenshots, sprite sheets and a smoke test for checking changes (see `GRAPHICS_ASSETS.md`; not deployed)
- `package.json`, `eslint.config.mjs`, `.markdownlint-cli2.jsonc`: dev tools and their settings (not deployed)

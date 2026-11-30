# Graphics assets

Every graphic Off-Run uses, grouped by type. Nearly all of them are drawn in code at load time (`js/art.js`, finished by the cel-shading pass in `js/style.js`) or every frame (`js/main.js`). The only image files are the app icons.

**Tracking:** tick a box when that asset is done: change `- [ ]` to `- [x]`. GitHub renders these as checkboxes, and in an issue or PR description you can click them.

The name in brackets is the function or file that draws the asset today.

## 1. Image files

- [ ] App icon 180×180: `icons/icon-180.png` (Apple touch icon)
- [ ] App icon 192×192: `icons/icon-192.png` (favicon, web manifest)
- [ ] App icon 512×512: `icons/icon-512.png` (web manifest)
- [ ] `smoke.png` (900×450) in the repo root. Nothing in the code references it; probably a test screenshot.

## 2. Player car

Original red race-prepped coupe, rear view. `drawPlayer()` / `playerSprites()` makes 6 frames: 3 steering poses × brake lights off/on.

- [ ] Straight, brakes off (`0:0`)
- [ ] Straight, braking (`0:1`)
- [ ] Turning left, brakes off (`-1:0`)
- [ ] Turning left, braking (`-1:1`)
- [ ] Turning right, brakes off (`1:0`)
- [ ] Turning right, braking (`1:1`)
- [ ] Ground shadow (`carShadow`)
- [ ] Tyres (`carTires`)
- [ ] Body shell: paint, glass, roof, rear wing, diffuser, number plate, race number, livery stripes (`carShell`, `raceNumber`)
- [ ] LED tail lights and brake glow (`carGlow`)
- [ ] Exhaust positions (`PLAYER_EXHAUSTS`, used for effects)

## 3. Traffic vehicles

Five original, unbadged models, each with a rear view (traffic going your way) and a front view with lit headlamps (oncoming traffic). They're drawn like the cel-shaded CG cars of a modern racing anime: ink outlines, flat paint tones with a hard sky reflection and a dark horizon line, specular streaks, glass with hard-edged reflections, chrome, and glowing LED lamps. Like the player car they get their own finish (`vehicle`) instead of the cel-shading pass, with half- and quarter-size copies for distant cars (`mipFor`). `carModels()` paints them in 16 colour combinations.

- [x] Sedan, rear (`drawSedan`)
- [x] Sedan, front (`drawSedanFront`)
- [x] Van, rear (`drawVan`)
- [x] Van, front (`drawVanFront`)
- [x] Sport car, rear (`drawSport`)
- [x] Sport car, front (`drawSportFront`)
- [x] Pickup, rear (`drawPickup`)
- [x] Pickup, front (`drawPickupFront`)
- [x] Semi / lorry, rear (`drawTruck`)
- [x] Semi / lorry, front (`drawTruckFront`)
- [x] Headlamps (shared by the sedan and van, `headlamp`; the others have their own)
- [x] Ground shadow and tyres (shared, `tShadow`, `tTire`; all-terrain tyres on the pickup, `atTire`)
- [x] Paint, glass and trim (shared, `paintOf`, `paintBody`, `rimLight`, `windscreen`, `chromeBar`, `plate`)
- [x] Light glow (shared, `bloom`, `lensStreak`)
- [x] Colour palette: 16 model/colour pairs (`carModels` specs)

## 4. Roadside scenery sprites

Drawn by `getSprite()`; which ones appear depends on the region's `objects` list.

### Trees and plants
- [ ] Palm tree (`drawPalm`)
- [ ] Pine tree (`drawPine(false)`)
- [ ] Snowy pine (`drawPine(true)`)
- [ ] Broadleaf tree, recoloured per region: orange, gold, red, pink, pale pink, green (`drawTree`)
- [ ] Bush (`drawBush`)
- [ ] Cactus (`drawCactus`)
- [ ] Dead tree (`drawDeadTree`)
- [ ] Wheat (`drawWheat`)

### Rocks
- [ ] Rock, 3 variants (`drawRock`, seeds 1–3)
- [ ] Lava rock, 2 variants (`drawRock(…, true)`, seeds 3–4)

### Buildings and structures
- [ ] City building, 6 variants (`drawBuilding`, seeds 0–5)
- [ ] Street lamp, magenta neon (`drawLamp('#ff2bd6')`)
- [ ] Street lamp, cyan neon (`drawLamp('#2ae8ff')`)
- [ ] Power pylon (`drawPylon`)
- [ ] Windmill (`drawWindmill`)
- [ ] Beach umbrella, 3 variants (`drawUmbrella`)

### Billboards (`drawBillboard`)
- [ ] OFF-RUN
- [ ] VAPOR COLA
- [ ] SUN FM 88.8
- [ ] TURBO GAS
- [ ] ★ MOTEL ★
- [ ] DRIVE ON

## 5. Course furniture sprites

- [ ] START arch (`drawArch('START')`)
- [ ] CHECKPOINT arch (`drawArch('CHECKPOINT')`)
- [ ] GOAL arch (`drawArch('GOAL')`)
- [ ] Fork direction sign, left (`drawSign(-1, label)`)
- [ ] Fork direction sign, right (`drawSign(1, label)`)
- [ ] Overhead lane gantry (`drawGantry`)
- [ ] Crash cushion at the gore nose (`drawCushion`)

## 6. Road surface (drawn every frame in `js/main.js`)

- [ ] Asphalt, alternating bands per region (`theme.road`)
- [ ] Lane dividers, dashed (`theme.lane`)
- [ ] Centre line: dashed yellow, 2-lane roads
- [ ] Centre line: double, 4-lane undivided roads
- [ ] Edge lines and thin ink road-edge lines
- [ ] Central concrete barrier (`BARRIER_H`)
- [ ] Shoulder: paved, with rumble-strip grooves (divided highways and freeways)
- [ ] Shoulder: concrete curb (town)
- [ ] Shoulder: gravel / dirt / sand / slush (smaller roads, by region; `theme.verge`)
- [ ] Fork gore: painted hatched area between solid lines
- [ ] Gore island with grass
- [ ] Steel guardrails with posts (`RAIL_H`)
- [ ] Grass bands per region (`theme.grass`)
- [ ] Water beside the road (Sunset Coast, Palm Lagoon, …; `theme.water`)
- [ ] Neon grid ground (Midnight Grid; `theme.grid`)
- [ ] Distance fog (`theme.fog`)

## 7. Skies (`drawSky`, `animeClouds`)

- [ ] Three-colour gradient sky (per region)
- [ ] Sun with glow
- [ ] Striped retro sun (Sunset Coast, Midnight Grid)
- [ ] Moon with glow
- [ ] Stars
- [ ] Aurora bands (Aurora Night)
- [ ] Painted cumulus clouds and cirrus streaks (`animeClouds` in `style.js`)
- [ ] Sky overscan fill (`fillSkyOverscan`)

## 8. Parallax background layers (`makeLayer`, 1024×220, tiling)

- [ ] Mountains (with optional glowing edge)
- [ ] Hills
- [ ] Dunes
- [ ] Snowy peaks
- [ ] Volcano (with lava edge)
- [ ] Forest
- [ ] City skyline with lit windows
- [ ] Mesas
- [ ] Islands

## 9. Regions (colour themes)

Each region combines a sky, two parallax layers, ground colours and scenery. Tick when the whole region looks right.

- [ ] Sunset Coast
- [ ] Desert Dunes
- [ ] Pine Ridge
- [ ] Neon City
- [ ] Palm Lagoon
- [ ] Autumn Valley
- [ ] Snow Pass
- [ ] Volcano Road
- [ ] Red Canyon
- [ ] Aurora Night
- [ ] Cherry Hills
- [ ] Midnight Grid
- [ ] Golden Plains
- [ ] Crystal Lake
- [ ] Storm Coast

## 10. Particles and effects

- [ ] Off-road dust / water spray (`spawnDust`)
- [ ] Sparks (collisions, barrier scrapes; `sparks`)
- [ ] Crash smoke (`smoke`)
- [ ] Confetti (finish; `confetti`)
- [ ] Rain streaks (Storm Coast; `drawRain`)
- [ ] Lightning / impact screen flash (`flash`)
- [ ] Screen shake (`shake`)
- [ ] Speed lines at top speed and on turbo (`postFrame`)
- [ ] Vignette (`postFrame`)
- [ ] Film grain (`postFrame`)
- [ ] Cel-shading and ink-line pass on all sprites and layers (`animeSprite`, `fxSprite`, `fxLayer`)

## 11. UI and HUD (`index.html`, `style.css`)

- [ ] OFF-RUN logo and オフ・ラン kana (title screen)
- [ ] Title, pause and results panels
- [ ] Buttons: big button and chips
- [ ] HUD: score, time, stage, lap
- [ ] Speedometer, gear, rev bar
- [ ] Turbo gauge (with ready flash)
- [ ] Near-miss / chain popup
- [ ] Fork route labels (left / right)
- [ ] Centre messages (countdown, checkpoint, etc.)
- [ ] Route map (pause and results screens)
- [ ] Touch buttons: GAS, BRAKE, TURBO, pause
- [ ] Pedal sliders (test mode)
- [ ] GAS zone buttons 1–5
- [ ] Rotate-your-phone screen (↻ icon)

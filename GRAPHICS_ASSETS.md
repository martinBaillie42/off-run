# Graphics assets

Every graphic Off-Run uses, grouped by type. Nearly all of them are drawn in code at load time (`js/art.js`, finished by the cel-shading pass in `js/style.js`) or every frame (`js/main.js`). The only image files are the app icons.

Each group has its own file in `graphics-assets/`. Open only the ones you need, and in a long one only the section you need. Skies go one step further: each finished sky style has its own file in `graphics-assets/skies/`.

**Tracking:** in a group's file, tick a box when that asset is done: change `- [ ]` to `- [x]`. GitHub renders these as checkboxes, and in an issue or PR description you can click them. When a group's status changes, update it in the table below too.

The name in brackets is the function or file that draws the asset today.

## Style references

[Style references](graphics-assets/style-references.md): the target look (the MF Ghost anime) and the in-game assets that already set it. Read it before restyling anything.

[Style sources](graphics-assets/style-sources.md): the sources behind the look, with notes. It's long, so don't read it whole: search it to check a fact, and append any new reference you use to the end.

## Asset groups

| # | Group | Status |
|---|-------|--------|
| 1 | [Image files](graphics-assets/01-image-files.md): app icons | Not started |
| 2 | [Player car](graphics-assets/02-player-car.md) | Done |
| 3 | [Traffic vehicles](graphics-assets/03-traffic-vehicles.md) | Done |
| 4 | [Roadside scenery sprites](graphics-assets/04-roadside-scenery.md): trees, rocks, buildings, billboards | Done |
| 5 | [Course furniture sprites](graphics-assets/05-course-furniture.md): arches, signs, gantry | Done |
| 6 | [Road surface](graphics-assets/06-road-surface.md): asphalt, markings, shoulders, barriers | Done |
| 7 | [Skies](graphics-assets/07-skies.md): gradients, sun, moon, clouds | In progress: Sunset Coast, Desert Dunes, Pine Ridge, Neon City, Crystal Lake, Palm Lagoon, Autumn Valley, Snow Pass, Red Canyon, Volcano Road, Cherry Hills, Aurora Night, Midnight Grid and Golden Plains done |
| 8 | [Parallax background layers](graphics-assets/08-parallax-layers.md) | Done |
| 9 | [Regions](graphics-assets/09-regions.md): colour themes | Not started |
| 10 | [Particles and effects](graphics-assets/10-particles-effects.md): dust, sparks, post-processing | Not started |
| 11 | [UI and HUD](graphics-assets/11-ui-hud.md) | Not started |

## Checking your work

`tools/shots.js` takes screenshots of the game in headless Chromium, so you can see a change in place without playing to it. It needs no web server: it serves the repo's files itself. It seeds `Math.random`, so the same seed always builds the same track. It pauses the game for each shot, finds landmarks by sprite name, and fails if the page logs an error.

```sh
node tools/shots.js start gantry-45 cushion arch:CHECKPOINT-20   # stage 1, at each landmark
node tools/shots.js --list                                       # every sprite on the stage, by segment
node tools/shots.js --stage 5 --theme "neon city" arch:GOAL-20   # another stage, repainted as region 3
node tools/shots.js --route RRRR --dpr 2 --hud start             # right at each fork, phone density, with the HUD
node tools/shots.js --sheet furniture                            # sprites on their own, at four sizes (tools/sheet.html)
node tools/shots.js --sheet scenery traffic player 'sign:1:Pine Ridge'
node tools/shots.js --smoke                                      # drive to the goal and race again
```

`node tools/shots.js --help` lists every option. Screenshots go to `off-run-shots` in the system temp folder (`--out` changes that), so they don't end up in the repo. Look at them before calling a restyle done, at a few distances and in a few regions.

It needs Playwright, which is preinstalled in Claude Code cloud sessions. Elsewhere, run `npm install --no-save playwright && npx playwright install chromium` first.

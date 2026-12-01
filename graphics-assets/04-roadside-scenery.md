# 4. Roadside scenery sprites

[← Graphics assets](../GRAPHICS_ASSETS.md)

Drawn by `getSprite()`; which ones appear depends on the region's `objects` list.

### Trees and plants

Painted the way anime backgrounds paint trees, to sit with the MF Ghost look (see [Style references](style-references.md)). Leaves come in clumps, each built up in flat tones from the road's blue-grey shade to a lit tone, with a ragged edge between light and shade, sky caught along the tops and a sliver of warm rim light on the side away from the light. Lower clumps lie over the dark undersides of the ones above. Trunks, limbs and cactus stems are lit as if round. Like the course furniture, they get their own finish (`inkFinish`) instead of the cel-shading pass: an ink outline, a contact shadow, and smaller copies for when they're far off (`mipFor`). Each is drawn to real size (`RU_M` metres to a road unit), so it sits with the cars. Helpers: `plantTones` (the tones), `limb` (trunks and limbs lit as if round), `leafy` and `leafMass` (leaf clumps), and `frond`, `tierPts` and `column` (palm fronds, conifer tiers, cactus stems).

They're lit from the upper left in every region. Like the other roadside sprites, they aren't darkened at night or in the rain.

- [x] Palm tree (`drawPalm`): a coconut palm about 10 m tall, its ringed trunk leaning over to a crown of arching feather fronds, with a bunch of coconuts and two dead fronds hanging below
- [x] Pine tree (`drawPine(false)`): a conifer about 12 m tall, like the cedars along Hakone's old roads. A bare red-brown trunk stands under a narrow cone of drooping boughs in uneven tiers, each edged with needle tufts and shading the tier below.
- [x] Snowy pine (`drawPine(true)`): the same, with snow along the tops of the boughs, blue where the tier above shades it, and drifted round the foot
- [x] Broadleaf tree, recoloured per region: orange, gold, red, pink, pale pink, green (`drawTree`). A trunk forks into crooked limbs under a dome of leaf clumps, and the limbs show in the gaps. Each colour has its own crown. The pinks are cherries in blossom, like the ones along the Hakone Turnpike, with a cherry's dark, banded bark and a wider, lower crown.
- [x] Bush (`drawBush`): a mound of leaf clumps about 1.4 m tall
- [x] Cactus (`drawCactus`): a saguaro about 7 m tall, a ribbed column with two arms that curve out and up from it
- [x] Dead tree (`drawDeadTree`): about 6 m tall, a gnarled trunk splitting into bare, weathered limbs and twigs
- [x] Wheat (`drawWheat`): a patch of ripe wheat about 1 m tall, its stalks fanning out under a crowd of slender golden ears

### Rocks
- [ ] Rock, 3 variants (`drawRock`, seeds 1–3)
- [ ] Lava rock, 2 variants (`drawRock(…, true)`, seeds 3–4)

### Buildings and structures

Finished like the plants (`inkFinish`) and drawn to real size, to sit with the MF Ghost look (see [Style references](style-references.md)). The buildings and pylons only stand in regions at night, so they're painted as they look then.

- **Buildings:** the walls sink into the night's violet (`nightTones`). The windows are lit warm, cool, pink, violet or a television's blue (`LIGHTS`), and glass that isn't lit is dark with the sky in it (`NIGHT_GLASS`).
- **Signs:** mostly in katakana, as on a Japanese city's streets of bars and shops, and a few in Latin letters (GAME, HOTEL). The katakana are drawn as strokes (`KANA`, `kanaStrokes`), so they don't need a font with Japanese in it. Writing across a face reads left to right on either side of the road (`K.lr`).
- **Glows:** windows and signs glow by `softGlows`, a cheaper way to do it than `bloom` on a sprite this big.
- **Pylons:** they stand dark against the glowing horizon, which lights their edges.

Buildings and lamps face the road: a building shows its face along the road in perspective, and a lamp's arm reaches out over the road. So each is drawn once for each side (`getSprite(key, side)`), with the light still from the upper left. The biggest pieces are spaced out along each side of the road (`GAP` in `js/main.js`): pylons at least 150 segments apart (about 64 m), windmills at least 90 (about 38 m).

Helpers: `lifeSize` (real size), `quadPath` and `fillAt` (faces), `boxSign` and `neonText` (signs), `softGlows` (glows on a big sprite), and `clothTones` (dyed cloth, for the umbrellas).

The game doesn't darken roadside sprites at night or in the rain. That's why the buildings and pylons are painted dark already, while the lamps, windmill and umbrellas are lit as by day.

- [x] City building, 6 variants (`drawBuilding`, seeds 0–5; each drawn by its entry in `TOWERS`), 13 to 35 m tall, with aerials, air conditioners and water tanks on the roofs and fronts:
  - a narrow building of small bars and clubs, their signs stacked up the side (カラオケ, スナック, バー and others)
  - an office block, bands of windows between aluminium spandrels, its lit floors in cool fluorescent light
  - a ramen shop with two floors of flats over it, red paper lanterns either side of the door under its sign (ラーメン), and an indigo curtain over the door
  - a block of flats, balconies along the road behind frosted glass rails
  - a games arcade, GAME in neon across the front with running lights round it, a screen along the road, and a bright way in
  - a tall, thin hotel, most of its rooms lit, HOTEL down a red sign at the corner and ホテル on the roof
- [x] Street lamp, magenta neon (`drawLamp('#ff2bd6')`): a tapered galvanised pole about 10 m tall, bending over at the top into an arm that reaches out over the road to a slim LED lantern. The lens, its bloom and a faint cone of light below it take the neon colour.
- [x] Street lamp, cyan neon (`drawLamp('#2ae8ff')`): the same in cyan
- [x] Power pylon (`drawPylon`): a lattice steel tower 60 m tall, like those that carry Japan's high-voltage lines. It has three crossarms a side for two circuits and a peak for the earth wires, and is banded red and white for aircraft, with red warning lights on top and halfway up.
- [x] Windmill (`drawWindmill`): a Dutch stage mill like those built in Japan's flower parks. A brick base carries a stage round its waist, and a thatched octagonal body tapers up to a boat-shaped cap. It has four lattice sails 12.6 m long, their cloths furled.
- [x] Beach umbrella, 3 variants (`drawUmbrella`): a canopy 2.2 m across, in eight panels of red and white, blue and white, or yellow and orange, as on a Japanese beach in summer. It has a scalloped valance and a leaning pole, and is seen almost from the side as a shallow dome. The dyed cloth turns warmer in the sun rather than paler (`clothTones`), so the red stays red.

### Billboards (`drawBillboard`)
- [ ] OFF-RUN
- [ ] VAPOR COLA
- [ ] SUN FM 88.8
- [ ] TURBO GAS
- [ ] ★ MOTEL ★
- [ ] DRIVE ON

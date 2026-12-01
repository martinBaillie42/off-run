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

Painted the way anime backgrounds paint rocks, to sit with the MF Ghost look (see [Style references](style-references.md)). Each boulder is built of lumps of rock, ellipsoids cut by planes, so it has flat faces and sharp edges as well as rounded ones. It's painted a pixel at a time in flat tones, from the road's blue-grey shade through the face to a lit tone. The faces turned up catch the sky, a sliver of warm rim light runs down the edge away from the light, and the ground lights the shade under the overhangs. The faces are chipped into facets, so the edge between light and shade is broken, and the sharp edges catch the light (shallow ones don't, or they'd read as glass). Cracks are dark with a lit lip, and so are the creases where one lump meets another. Like the plants they get `inkFinish` and are drawn to real size.

Each region has its own stone (`STONES`):

- **Desert Dunes:** buff sandstone in beds, some of the partings between them weathered into rows of honeycomb pits
- **Red Canyon:** red sandstone in bold bands, now and then a buff one, broken into blocks
- **Pine Ridge and Crystal Lake:** grey andesite, like the boulders round Hakone, with moss on its tops
- **Snow Pass:** the andesite under snow, blue in the shade and drifted round the foot
- **Storm Coast:** dark stone wet with the rain, the sky shining on its tops
- **Volcano Road:** black basalt full of gas holes, and lumps of lava

Painting a pixel at a time is slow next to drawing with paths, so `rockPixels` paints each pixel once and only samples it again where the colour steps from one tone to the next. Each pixel's choices (tone, lump, layer, pit, snow and so on) are packed into a number, and a step is where two neighbours' numbers differ. A boulder paints in about the time a tree does, or about twice that for the first in a session, before the browser has optimised the code.

Helpers: `rockLumps` (the three shapes), `rockLump` and `traceLump` (lumps of rock and the rays through them), `rockModel` (a rock ready to paint), `rockSample` (the colour where a ray meets it), `rockPixels` (paints it and smooths the steps), `stoneTones` (a stone's tones), and `cellGrid` and `nearCell` (facets, and the lava's plates).

They're lit from the upper left in every region. Like the other roadside sprites, they aren't darkened at night or in the rain, so Volcano Road's basalt is painted dark already.

- [x] Rock, 3 shapes, each in its region's stone (`drawRock(shape, stone)`, keys `rock:stone:shape`, such as `rock:sandstone:2`):
  - a big rounded boulder about 1.5 m tall, a second lump grown into its side and a stone at its foot
  - a long, low boulder about 3 m long, split in two along a crack, the halves fallen a little apart
  - a tall block about 1.8 m tall, leaning over, with stones round its foot
- [x] Lava rock, 2 variants (`drawRock(1 or 2, 'lava')`, keys `lavarock:3` and `lavarock:4`): the first two shapes in a dark crust split into plates by cracks that glow white-hot at the heart, through orange to red at the edges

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

Finished like the buildings (`inkFinish`) and drawn to real size, to sit with the MF Ghost look (see [Style references](style-references.md)). Each is a roadside billboard (野立看板) like those in the fields along Japan's country roads:

- **Board:** 6.4 × 3.2 m in a galvanised steel frame, its top 5.8 m up.
- **Stand:** two square posts with a girt and crossed rods between them, set in concrete footings.
- **Lamps:** three floodlights on gooseneck arms over the top, their lenses turned to the board so only a sliver shows from the road. A box on the right-hand post holds their power supply and timer.
- **Permit label:** stuck in the bottom corner, as the permit rules require.

Sunset Coast and Desert Dunes have them by day (`billboard:day`). The game doesn't darken roadside sprites, so Neon City has its own copy for the night (`billboard:night`). There the steel sinks into the night's violet (`nightTones`) and the face shows only where the floodlights' pools of light fall on it, in hard steps from bright under each lamp to dim violet between them. The neon is lit and the lamps bloom. The final stage's goal approach is lined with the OFF-RUN board, by day or by night to suit the region.

Each face is painted like a poster in flat colours. The words are in heavy italic letters outlined in ink, with a hard drop shadow and their tops lit, and the name is in katakana too. Joins between the panels, grime run down from the top and, by day, the sky's sheen lie over each face.

Helpers: `bbWord` and `fitWord` (lettering), `kanaAt` (katakana, drawn as strokes from `KANA`), `neonTube` (neon, lit at night and pale glass by day), and `starPath`, `flamePath` and `arrowUp` (shapes).

- [x] Billboard, 6 faces, each by day and at night (`drawBillboard(face, night)`, keys `billboard:day:N` and `billboard:night:N`; each face drawn by its entry in `BILLBOARDS`):
  - OFF-RUN: the game's own, lettered like the title screen's logo, yellow over a red slash with オフ・ラン beneath. It's pink with raked stripes, and a band of chequers runs along the foot.
  - VAPOR COLA: a soft drink on navy, its can beaded with condensation and rising out of a wave in rings of light, with コーラ under the name
  - SUN FM 88.8: a radio station on Japan's FM band, on amber. A striped sun like the Sunset Coast's sends out waves, with サンエフエム beneath it.
  - TURBO GAS: a petrol station, a flame in a white disc beside the name and セルフ for self-service. A white band along the foot says it's open 24 hours, 2 km ahead.
  - ★ MOTEL ★: a motel's neon sign. MOTEL, モーテル, VACANCY and two stars are painted under the tubes, so it reads by day, and a tube runs round the edge.
  - DRIVE ON: a road running away to the hills under a low sun, a red car heading off down the left-hand lane, with ドライブ beside the words

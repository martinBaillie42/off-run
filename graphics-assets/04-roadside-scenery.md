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

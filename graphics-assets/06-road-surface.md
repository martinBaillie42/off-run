# 6. Road surface (drawn every frame in `js/main.js`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

Styled after the CG roads of the MF Ghost anime (see [Style references](style-references.md)): Japanese road markings and roadside details, finished to match the player car (flat tones, a sky reflection fading in smoothly on the far asphalt, ink edges, rim light on concrete and steel, blue-grey shade).

- [x] Asphalt laid in slabs of uneven tone per region, a shade deeper by day (`theme.road`), with a sky reflection in the distance that fades in smoothly toward the horizon (`theme.sheen`; stronger at night and in the rain). It's graded within each segment and worked out from the true distance, not the segment count, so it doesn't come in bands or judder in motion
- [x] Asphalt wear: oil down each lane, patched repairs sealed along their sides, grain streaks. Nothing crosses the road: close up at speed, a thin dark mark across it flickers like a glitch (sealed cracks and seams across the patch ends were taken out for that)
- [x] Tyre marks through the bends
- [x] Lane dividers: long dashes, smeared by motion blur at speed (`theme.lane`)
- [x] Centre line, 2-lane roads: white dashes on the straights, solid orange (no passing) through the bends
- [x] Centre line, 4-lane undivided roads: double orange
- [x] Road studs along the centre line (glowing at night)
- [x] Arrow-feather slow-down chevrons before sharp bends
- [x] Edge lines and thin ink road-edge lines
- [x] Central concrete barrier: New Jersey profile, rim-lit top, precast joints, amber reflectors (`BARRIER_H`)
- [x] Shoulder: paved, with rumble-strip grooves and a concrete gutter (divided highways and freeways)
- [x] Shoulder: raised concrete curb with a rim-lit edge (town)
- [x] Shoulder: concrete U-gutter, then gravel / dirt / sand / slush (smaller roads, by region; `theme.verge`)
- [x] Fork gore: diagonal zebra stripes between solid lines
- [x] Gore island with grass and a cel shadow along its shoulders
- [x] White steel guardrails with posts and amber reflectors (`RAIL_H`)
- [x] Grass bands per region, with a cel shadow along the shoulder and tufts (`theme.grass`)
- [x] Water beside the road, with a sea wall, surf and sun glitter (Sunset Coast, Palm Lagoon, …; `theme.water`)
- [x] Neon grid ground, glowing close up (Midnight Grid; `theme.grid`)
- [x] Distance fog (`theme.fog`)

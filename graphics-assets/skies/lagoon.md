# Sky: Lagoon (`skyStyle: 'lagoon'`, Palm Lagoon)

[← Skies](../07-skies.md)

Builds on the alpine. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [alpine](alpine.md), [desert](desert.md), [lake](lake.md), [sunset](sunset.md).

Painted the way anime backgrounds paint a hot summer sky over a tropical sea, to sit with Palm Lagoon's islands, palms and turquoise water (see [Style references](../style-references.md)).

- **Gradient:** made the alpine's way, from a deep blue overhead, deepened toward ultramarine, through the region's blues to a pale band along the horizon, here the haze of the humid sea air. Palm Lagoon's own blues are brighter than Pine Ridge's and lean toward cyan, and the stops sit a little lower, so the deeper blues reach a little further down. The sky glows white around the sun in a wider, stronger ellipse than the alpine's.
- **Sun:** high on the left, where the scene's light comes from, a little further in from the edge than the alpine's. It's about a twelfth larger than the alpine's. Its disc turns only a tenth of the way from white to pale yellow toward the bottom, and its bloom reaches seven radii, against the alpine's six, so the disc is lost in its own light.
- **Clouds:** trade-wind cumulus, the fair-weather clouds of a tropical sea. They're small and flat-based, with their tops at much the same height, and they fill the lower third of the sky in six rows close together, from a tenth of the way up the sky to a third, out to the horizon. Each is 1.7 to 2.8 times as wide as it's tall.
  - **Shape:** as for the desert, mounds without towers. The lumps are a little smaller for the cloud's height than the desert's, and the domes step down a little faster.
  - **Light:** as for the desert.
  - **Tones:** the alpine's cool tones, from Palm Lagoon's own colours, with the lit tone and the highlight turned three-tenths of the way toward the sun's pale yellow. It's the warmth of a summer sun, and the way anime painters set a summer cloud off against the blue: a very light yellow rather than plain white.
  - **The lagoon's light:** the sunlight thrown back up off the shallow water tints the undersides of the clouds turquoise. It falls on the faces of the lumps that are turned down toward the water and a little toward you, low on each cloud, and fades as it goes up, gone a third of the way up. So along each base it rises in soft arches under the lumps, not as a flat band. Its tone is the shade turned nearly halfway to the region's water colour, lighter than the deep tone, as it's light, not shadow.
  - **Brush** and **top edge:** as for the desert.
  - **Haze:** the far rows sink further into the haze than the alpine's, into the humid haze over the sea.
  - **Spacing:** as for the desert, with one change. Each cloud's base strays above or below its row by up to a tenth of the row's height, so the near rows scatter and the far ones, low in the sky, stay nearly level.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.
- **Other regions:** like the alpine's, the style takes its colours from the region's own, and the lagoon's light takes its colour from the region's water. In `SKIES`, `heaps.sea` gives the clouds the water's light, `heaps.warm` warms their lit faces toward the sun's second colour, and `heaps.spread` sets how far each row's bases stray.

In a headless browser at phone density, the sky took about 125 to 140 ms to paint the first time and mostly 33 to 80 ms after that, now and then 90 to 220 ms. It takes longest at a 4:3 tablet's size, where the sky is tallest. Timed in turn with the lake's, in the same way, the two took about as long at a phone's size and a 16:9 screen's, but at the tablet's the lagoon took about half as long again: a median of about 67 ms against 44. At a density of 1 it took 12 to 38 ms, and 46 to 56 ms the first time.

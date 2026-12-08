# Sky: Midnight (`skyStyle: 'midnight'`, Midnight Grid)

[← Skies](../07-skies.md)

Builds on the sunset and the aurora. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [sunset](sunset.md), [aurora](aurora.md).

A synthwave night, the 1980s' idea of the future: the striped retro sun, the neon grid and a sky running from purple to hot pink (see [Style references](../style-references.md)). Over it is a clear summer night, painted the way anime backgrounds paint a starry sky: the Milky Way, Amanogawa, the River of Heaven of the Tanabata story, with the Perseids falling. The Milky Way is light, so like the aurora it's painted as light added to the sky, and the game's flat tones are kept for its brightest star clouds.

- **Gradient:** from a violet-black overhead (a night sky is never painted black, as with the night city) through violet and the region's purple, turned toward the sun's pink, to the region's hot pink along the horizon. As in the sunset, the warm colours sit high, so they show above the mountains. The sky glows wide around the sun, gold close to it and the sun's pink further out. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** the region's striped retro sun, as in the sunset, but bigger and higher. Its radius is about a third of the sky's height (at most an eighth of its width, which on a tablet is the smaller), and its centre is two-fifths of the way down. About two-thirds of it stands above the crest, so its stripes show. They start a third of its radius above its middle and thicken as they go down. The old sky's sun sat so low that its stripes were hidden behind the mountains.
  - **Bloom:** its bloom reaches past the top of the sky, so it's painted with the gradient and glow, under the stars, rather than over them as in the other skies (see Tilt).
- **Stars:** a clear night far from the city, so stars fill the top half of the sky, spread evenly down it as the aurora's are. The bigger ones are tinted cyan, pink and lavender, the region's neon colours. The brightest is up on the right, with a glint.
- **Milky Way:** it rises from behind the mountains to the left of the sun and arcs up and out past the sky's left side. It's widest and brightest low down, at its core.
  - **Light:** its light is added to the sky in a violet-blue, levelling off rather than burning out where it's brightest. Across the band it's brightest in the middle, with a faint halo round it, and its edges are ragged.
  - **Star clouds:** the light comes in lumps at three sizes, as the real band breaks into star clouds.
  - **Rift:** a dark rift of dust runs along the band, off its middle, as the Great Rift splits the summer Milky Way from Cygnus to Sagittarius. The Great Rift is a string of overlapping dust clouds whose width varies, so this one wanders, swells and pinches into gaps. Its edges are ragged, and it's darker in some places than in others. Dark wisps lie among the star clouds, fewer out in the halo.
  - **Tones:** the game's flat tones are kept for the brightest star clouds: a lavender and, where they're brightest, a paler core, the region's cyan lane colour mixed with white. Their borders are made ragged by the brush, in strokes along the band.
  - **Its own stars:** faint stars crowd it where it's bright, about 1,400 to 10,000 square units, fewer where it's fainter, the way a painter sprays them on with an airbrush.
  - **Fading:** low down it fades into the glow along the horizon. Above about seven-eighths of the way up the sky it fades into the gradient, all of it by the top.
- **Meteors:** two meteors streak down the right of the sky, each pointing back to a radiant up past the sky's top right corner. They're the Perseids, which peak on 12 and 13 August and are best seen after midnight. Each is white and brightest at its head and fades along its tail through a pale cyan, in a fainter, wider glow. Their light is added to the sky. They balance the Milky Way on the left.
- **What didn't work:**
  - A straight band looked like a searchlight's beam. The band is an arc now.
  - A small, bright core with a long tail looked like a comet. The core is longer now, and the band's brightness more even along it.
  - A rift painted as a smooth dark line looked like a road, or a crack. Its edges are ragged now, it pinches into gaps and its darkness varies. At a tablet's size it still read as a smooth ribbon, so it now wanders and swells at a smaller scale too.
  - The dark wisps left holes in the halo outside the band. They now thin out away from its middle.
  - Cut off where it got far from the middle, the band ended in a hard, dark edge. It now fades out smoothly by four band widths out.
  - The paler tone made small, crisp spots, like eyes. It now needs less light to show and covers less of what's behind it, so its patches are broader and softer.
  - At first the arc ran on round its circle, and a second piece of band showed to the right of the sun. It now stops a little past each end.
  - Painted over the stars, as the other skies' blooms are, the sun's bloom was cut off at the top of the sky's canvas. When the scene tilted, it ended there in a hard, straight edge.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the Milky Way runs on into them, mirrored at the sides. It leaves the sky through its left side rather than its top, so it runs on there, and like the aurora it fades into the gradient toward the top, where the corners show only the gradient's top colour. The sun's bloom is painted with the gradient and glow (`skyBase`), which fill the corners too, so it runs on past the top.
- **Other regions:** `milky` in a style's settings paints the Milky Way (see `skyMilkyWay`), with the arc, rift, colours and tones its settings give. `meteors` paints meteors (see `skyMeteors`). `bloom` in the glow's settings paints the sun's bloom with the gradient and glow (see `sunBloom`). A style without them paints as before. The gradient's `void`, `violet` and `synth` are the midnight's, mixed from the region's colours.

The sky was timed in a headless browser in landscape, at sizes from a wide phone's to a 4:3 tablet's:

- At phone density the first paint took about 60 to 95 ms and later paints 45 to 70 ms, the most at the tablet's size. That's about as long as the aurora's.
- At a density of 1 it took 45 to 75 ms the first time and 30 to 60 ms after that. That's not much quicker than at phone density, because most of the time goes on working out the band's light, which is done on the same grid at both densities.
- Worked out at every pixel, the band took 280 to 450 ms at phone density. Two changes brought that down: working its light out every two units each way and filling in between, and laying its stars straight onto its pixels rather than drawing each as a dot.
- The old sky took 1 to 6 ms in the same runs.

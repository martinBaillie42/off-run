# Sky: Volcano (`skyStyle: 'volcano'`, Volcano Road)

[← Skies](../07-skies.md)

Builds on the sunset. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [sunset](sunset.md), [desert](desert.md), [night city](city.md).

Painted the way anime backgrounds paint the sky over an eruption at night, to sit with the volcano in front of it (see [Style references](../style-references.md)). Its cloud is the eruption's own ash, spread over the sky and heaped underneath in pouches, the way mammatus have been seen hanging under the ash clouds of eruptions.

- **Gradient:** from a dark plum overhead (never black, as with the night city) through the region's dark red and red-orange to the eruption's glow along the horizon, an orange mixed from the region's red-orange. As with the sunset, the region's own sky colours aren't changed. There's no sun or moon.
- **No stars:** the ash cloud covers the sky above the glow, so the old sky's stars are gone.
- **Clouds:** the ash cloud. Its base is a plane seen in perspective, like the sunset's deck, and it covers the sky from its far edge to the top. The far edge wanders between about a third and a half of the way up the sky. Pouches hang from the base on a staggered lattice, each nudged from its place and made bigger or smaller. Overhead they're broad bulges, and toward the horizon they hang in rows, each over the next.
  - **Pouches:** each is the lower half of an ellipsoid, with six to nine smaller lumps bulging out round its lower half, so its outline is bumpy. The desert's clouds are built of lumps the same way.
  - **Light:** the eruption's glow lights them from straight below, the faces turned down most. Each lump is shaded partly as a ball and partly as part of its pouch. It's never much darker than the pouch, so the pouch reads as one mass. The pouches around shade each one near the base, and one pouch gets a little more light than the next. The glow fades by about two-thirds from the far edge up to the top of the sky.
  - **Tones:** the flat tones of the volcano's plume in the mountains behind:
    - a dark maroon along the tops of the pouches and between them
    - a reddish grey
    - the glow: orange low down, then red, then a dull red overhead
    - where the glow is strongest, the pale yellow of the hottest lava
  - **Brush:** as for the desert, the borders between the tones are ragged. So are the pouches' outlines, so they never show a clean arc.
  - **Haze:** the clouds low down, below about half way up the sky, sink partway into the glow along the horizon, the lit parts less.
  - **Top:** above about seven-eighths of the way up, it all sinks into the gradient's dark plum, all of it by the top.
- **No round pouches:** on the first try the pouches were smooth half-domes. They looked like circles with hard rims, so now they're built of lumps and their outlines are roughened.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient, and the clouds run on into them, mirrored at the sides. Above the sky's top, the corners show only the gradient's top colour. That's why the cloud sinks into it at the top: without that, its base ended there in a hard, straight edge.
- **Other regions:** `ash` in a style's settings paints an ash cloud (see `skyAsh`), in the colours its settings give. A style without it paints as before. The gradient's `soot`, `smolder` and `ember` are the volcano's, mixed from the region's colours.

The sky was timed in a headless browser at phone density, at sizes from a phone's to a 4:3 tablet's:

- The first paint took about 105 to 175 ms, and the second 95 to 185 ms. Later paints took 65 to 140 ms, the most at the tablet's size.
- Painted alongside the winter's in the same runs, it took about a third longer the first time and about twice as long after that. The ash cloud covers most of the sky that shows, and every pixel of it has to find the pouch, lump or base it shows.
- Splitting the work on each row into two small functions (`meet` and `tones`) halved the first paint, as the browser optimises small functions sooner.
- At a density of 1 it took 26 to 77 ms, and 59 to 68 ms the first time.
- The old sky took 1 to 11 ms in the same runs.

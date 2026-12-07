# Sky: Aurora (`skyStyle: 'aurora'`, Aurora Night)

[← Skies](../07-skies.md)

Builds on the night city and the sunset. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [night city](city.md), [sunset](sunset.md).

Painted the way anime backgrounds paint the northern lights over snowy mountains on a clear night, to sit with the peaks and pines in front of it (see [Style references](../style-references.md)). The aurora is light, so it's painted as light added to the sky, the way digital painters lay a glow on a layer of its own. The game's flat tones are kept for its brightest part, along its lower border.

- **Gradient:** from a deep blue overhead (never black, as with the night city) through the region's blues to the aurora's green glow on the sky along the horizon, a teal mixed from the region's horizon colour. The sky glows faintly around the moon in the cold blue of moonlight. As with the sunset, the region's own sky colours aren't changed.
- **Moon:** a thin crescent high on the left in clear sky, about two-thirds the size of the night city's full moon. It's lit from below and to the left, by the sun under the horizon, so its horns point up and to the right, away from the sun. The lit limb is a warm white, turning greyer toward the terminator, which bulges toward the limb. The rest of the disc is faint with earthshine, in an ashen blue, and a soft bloom around it leans toward the lit side.
- **Stars:** a dark night far from any town, so they fill the top two-thirds of the sky, spread evenly down it rather than crowded overhead as the night city's are. The bigger ones are tinted from blue-white to pale orange. The moon washes out only those close to it, as a crescent is far fainter than the full moon. The brightest is at the top right, with a glint. The aurora hides the faint stars behind its brighter parts.
- **Big Dipper:** its seven stars laid out as they are on the sky, between the moon and the middle, each with a small glint, the brighter the bigger. Behind the aurora they're dimmed by at most half, so the shape still reads.
- **Aurora:** curtains of light hanging from a lower border about 100 km up, the green rays reaching about half as high again and the red glow higher still. Each curtain's lower border is a curve on the ground plan, seen in perspective, and the curtain is laid on the sky along it a ray at a time.
  - **Curtains:** one main curtain sweeps from far off and low on the left, about halfway up the sky, to near and high on the right, seven-tenths of the way up, then falls away again past the edge. It brightens at a turn just left of the middle, where it runs toward you and its rays pile up, as a curtain does where it's folded and seen edge on. A dimmer curtain lies far off, low across the sky, in patches. In landscape it glows behind the peaks, with only its taller rays showing above them. On a screen stood on end, where the sky is taller and the peaks sit lower, it fills the sky between the main curtain and the mountains.
  - **Light:** the curtains' light is added to the sky. Where they pile up, it levels off rather than burning out. Up each ray the green is brightest just above the sharp lower border and fades upward. Along the curtain, rays come and go, in two sizes, the brighter ones taller, and it brightens and dims in patches. The lower border is a little ragged.
  - **Border band and tones:** a band along the lower border, about a seventh of the rays' height thick and fading upward, carries the game's flat tones: a brighter green and, where it's brightest, a paler core, the region's mint lane colour mixed with white. The band goes with the curtain's patches and folds but not its rays, so the tones' upper borders run along the curtain. They're made ragged only by the brush, in strokes up the rays.
  - **Pink:** a pink fringe (nitrogen's) under the border shows only where the curtain is brightest.
  - **Red:** above the green, a faint magenta red (oxygen's, higher up). Its light comes slowly and the rays' detail is lost in it, so it's laid on a coarse grid and blurred. It goes with the patches but not the rays.
  - **Glow:** a soft glow of the green, also on the coarse grid and blurred, lights the sky around the curtains.
  - **Top:** above about seven-eighths of the way up the sky it all fades into the gradient, all of it by the top.
- **What didn't work:**
  - On the first try the green was cut into three opaque flat tones over its glow. The tones' borders up the rays made a wall of spikes like grass. Painting it as light, with the tones only along the border, fixed that.
  - Cut from a band of even strength, the tones broke into bars like a barcode. The band now fades up from the border.
  - A curtain folded into an S looked boxy, its folds' steps too regular, and several curtains side by side looked like a fence. One long sweep with one bright turn reads best.
  - A border that wandered more looked like a rope. It now wanders by under a hundredth of its height.
  - With fine brush strokes, the band's upper edge looked furry. The strokes are broader now.
  - A far curtain as bright as the main one made the sky low down a teal wall. Now it's dimmer and patchy, brightest in the middle.
  - At first the Big Dipper's stars were drawn like the others, as dots, and the shape was lost among them. Now each has a glint.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient, and the aurora runs on into them, mirrored at the sides. Above the sky's top, the corners show only the gradient's top colour. That's why the aurora fades into it at the top: without that, the rays ended there in a hard, straight edge.
- **Other regions:** `aurora` in a style's settings paints the northern lights (see `skyAurora`), with the curtains, colours and tones its settings give. A style without it paints as before. `phase` in a moon's settings paints a crescent (see `crescentDisc`) in place of the full moon. `band` spreads the stars down the sky, `tints` colours the bigger ones and `dipper` adds the Big Dipper (see `skyStars`). The gradient's `polar`, `moonlit` and `airglow` are the aurora's, mixed from the region's colours.

The sky was timed in a headless browser, at sizes from a phone's to a 4:3 tablet's:

- At phone density the first paint took about 60 to 100 ms, and later paints 25 to 100 ms, the most at the tablet's size and on a screen stood on end. In the same runs the volcano's took 50 to 145 ms and the night city's 35 to 130 ms.
- At a density of 1 it took 30 to 55 ms the first time and 10 to 40 ms after that.
- Before it was sped up it took about 105 to 220 ms at phone density in landscape. Most of the time goes on laying the rays on the sky and then on working out each pixel the aurora covers. Moving the inner loops into small functions (`green` and `row`), which the browser optimises sooner, looking values up in tables in place of working them out, and skipping the rows below the lowest the aurora reaches brought it down.
- The old sky took 1 to 6 ms in the same runs.

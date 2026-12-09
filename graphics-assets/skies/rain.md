# Sky: Rain (`skyStyle: 'rain'`, Storm Coast)

[← Skies](../07-skies.md)

Builds on the sunset. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [sunset](sunset.md), [volcano](volcano.md).

Painted the way anime backgrounds paint a wet, windy day, to sit with the stormy coast in front of it (see [Style references](../style-references.md)): a low, dark overcast of nimbostratus, ransōun, the rain cloud (amagumo), raining steadily, with ragged scud under it and grey curtains of rain hanging from it. The cloud atlas calls nimbostratus a grey layer, often dark, made diffuse by the rain falling from it and thick enough to hide the sun, with low, ragged cloud often below it. As background painters paint a rainy day, it's all in greys, darker overhead and paler low down, and the gaps between the clouds let paler sky show through.

- **Gradient:** from the region's dark slate overhead through its middle grey to a paler band about three-quarters of the way down, where the rain veils the distance (the middle grey turned a little over halfway to the palest), and the region's palest grey along the horizon. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** hidden behind the cloud, high on the left. Only a soft, pale glow shows where it is, in a wide ellipse: a pale grey by it (the region's palest turned a quarter of the way to white), fading out through the region's greys. The region has no sun of its own, so the style names the glow's colours. The light on the clouds leans toward it.
- **Clouds:** the nimbostratus, on a plane seen in perspective like the sunset's deck, drawn out across the sky into long, dark swells about four and a half times as wide as they're deep, and warped, so they bend and run into each other. Banks of more and less cloud come and go across the sky. The cloud covers most of the sky overhead, thins out below about three-quarters of the way up and is mostly gone below half way, so the paler sky shows in the gaps between the swells and in a band over the crests.
  - **Light:** from above, leaning toward the hidden sun. As with the sunset's deck, each part gets less of it the more cloud lies between it and the light, so the swells are lit along their tops and dark underneath.
  - **Tones:** four flat tones, each partly see-through, so the sky shows faintly through them:
    - the core, where the cloud is thickest: the body's slate, laid on thicker
    - the body, a slate darker than the region's darkest grey
    - the lit tone, a wet grey, turning to the gleam nearer the sun
    - the gleam, a pale rim along the tops
  - **Brush:** as for the sunset, the borders between the tones are ragged.
  - **Scud:** ragged shreds under the deck, in the same perspective, smaller than its swells and drawn out with the wind. They're only below about seven-tenths of the way up the sky, more of them lower down. They're a dark grey, more solid than the deck, and their tops are lit from straight above in a paler grey.
  - **Rain:** grey curtains hang from the swells and slant down to the left, as the game's rain does, a little steeper. They thin to a third as they fall a third of the sky's height, come and go across the sky in bands along the slant, and are streaked along it. They're laid over the sky behind the clouds, and show only below about seven-tenths of the way up, fading in down to three-fifths.
  - **Haze:** below half way up the sky it all sinks into the sky behind it, all of it by a quarter of the way up, where the rain veils the distance.
  - **Top:** as for the volcano, above about seven-eighths of the way up it all sinks into the gradient's top colour, all of it by the top.
- **No rain or lightning of its own:** the game's rain falls over the sky, and its lightning flashes the whole screen, so the sky paints neither.
- **No contour bands:** on the first try the cloud was one layer cut into tones by its thickness, and the borders between the tones ran across the sky like the contour lines on a map. Now it's built of masses with edges of their own, with the paler sky between them.
- **No rain higher up:** shafts of rain fixed in place hid behind the mountains, and curtains in the gaps higher up looked like sunbeams. Now they hang from the cloud above them and show only low down.
- **No black scud:** painted nearly black, the scud read as holes in the sky, so now it's a dark grey with lit tops.
- **No solid top:** with the cloud covering the top of the sky completely, the top was one flat grey. Now the swells part here and there even overhead, and their cores are darker.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them, mirrored at the sides. As with the volcano, above the sky's top the corners show only the gradient's top colour, which is why the cloud sinks into it at the top.
- **Other regions:** `nimbus` in a style's settings paints nimbostratus, with scud and curtains of rain (`skyNimbus`). A style without it paints as before. A `veiled` sun is hidden behind the cloud, so `sunDisc` skips it and only its glow shows, and the glow's `sun` names the colours to glow in, for a region with no sun of its own. `drizzle` (for the gradient), `gleam`, `slate`, `wet`, `scud`, `scudLit` and `curtain` are new colours in `skyNamed`, mixed from the region's greys.

The sky was timed in a headless browser at phone density, at sizes from a phone's to a 4:3 tablet's:

- The first paint took about 85 to 135 ms, the most at the tablet's size, and the second 85 to 150 ms. Later paints took 45 to 90 ms.
- Painted alongside the alpine's in the same runs, it took no longer: the alpine's took 90 to 185 ms the first time and mostly 40 to 130 ms after that.
- Splitting each step's work into small functions, a row at a time (and for the pixels, a cell at a time), more than halved the first paint, which had taken 185 to 315 ms, as the browser optimises small functions sooner. The volcano's split did the same.
- At a density of 1 it took 70 to 95 ms the first time and mostly 30 to 60 ms after that, more than the alpine's (45 to 70 ms, then 12 to 51 ms). Its clouds are worked out at as many points at a density of 1 as at 2, so only the painting of the pixels gets cheaper.
- The old sky took 2 to 6 ms in the same runs.

# Sky: Sunset (`skyStyle: 'sunset'`, Sunset Coast)

[← Skies](../07-skies.md)

Painted the way anime backgrounds paint a sunset sky, to sit with the MF Ghost look and the mountains in front of it (see [Style references](../style-references.md)).

- **Gradient:** soft, as if airbrushed, from the deep violet overhead through magenta and coral to the orange along the horizon. Its warm colours sit higher than in the old sky, so they show above the mountains. The sky glows warmest in a wide ellipse around the sun, gold close to it and the sun's pink further out. The region's own sky colours aren't changed, because the fog, the rim light, the road's sheen, the mountains' tones and the route map read them.
- **Sun:** the region's striped retro sun, set on the mountains' crest. It's gold at the top, turning orange and then pink toward the bottom, with a bloom around it. Its stripes start above its middle and thicken as they go down. On a portrait screen it's kept to under a third of the screen's width.
- **Clouds:** a deck of altocumulus seen in perspective. The clouds are broad overhead and flatter and closer together toward the horizon, and the sky is kept clear around the sun.
  - **Light:** the sun lights them from below, and each part gets less light the more cloud lies between it and the sun.
  - **Tones:** three flat tones. The body is violet: the sky's colour deepened toward the far mountains' violet. The underside is lit rose, orange and, nearest the sun, gold. A pale rim runs along the thin edges turned to the sun.
  - **Brush:** the borders between the tones are ragged, the way a background painter's brush leaves them.
  - **Haze:** the clouds low down, level with the sun, are darker and sink into the glow.
- **Cirrus:** patches of streaks higher up, catching the light.
- **Stars:** the first stars come out overhead, where the sky is darkest, and fade toward the glow. The evening star, the brightest of them, is up to the side of the sun, with a glint.
- **Tilt:** when the scene turns to stay level with the real horizon, the screen's corners show past the sky's canvas. They're filled with the same gradient and glow, and the clouds run on into them mirrored, so the deck doesn't end at a slanting edge (`fillSkyOverscan` in `js/main.js`).

In a headless browser at phone density, the sky took about 105 ms to paint the first time (much of that is the browser compiling the code) and 22 to 37 ms after that. The old sky took 2 to 5 ms. At a density of 1 it took 15 to 30 ms, and about 60 ms the first time.

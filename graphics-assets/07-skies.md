# 7. Skies (`drawSky`, `paintSky`, `animeClouds`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

Each region's sky is painted into a canvas as wide as the screen and as tall as the sky above the horizon (`drawSky` in `js/art.js`), the first time the region is drawn and again whenever the window changes size (`sky` in `js/main.js`). The sky stays put while the parallax layers slide across it, and in landscape only about its top half shows above the mountains.

Skies are restyled a region at a time. A region with a `skyStyle` in `THEMES` gets a sky painted the anime way (`paintSky`). The others still have the old sky (see below).

### Sunset

Painted the way anime backgrounds paint a sunset sky, to sit with the MF Ghost look and the mountains in front of it (see [Style references](style-references.md)).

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

### Desert

Painted the way anime backgrounds paint a hot afternoon sky, to sit with the mesas and dunes in front of it (see [Style references](style-references.md)).

- **Gradient:** from a deep orange overhead through gold to a pale haze of dust along the horizon. The sky glows around the sun in an ellipse nearly as tall as it's wide. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** high on the left, where the light on the mesas comes from. It's white-hot: its disc turns only a quarter of the way from cream to gold toward the bottom, a wide bloom spreads around it, and a white glare blurs its edge, the way the eye loses the edge of a blazing sun.
- **Clouds:** broad cumulus with flat bases, floating over the mesas. They float at one height, so in perspective they fall into rows: the near ones higher in the sky and bigger, the far ones lower and smaller, down behind the mesas. Each is two to three times as wide as it's tall.
  - **Shape:** each cloud is a heap of rounded domes on a flat base. The tallest dome is a little off the middle, and lower ones step down to either side, overlapping. The domes are filled with lumps, the way a painter builds a cloud out of balls, and smaller lumps bulge out of their outlines, most of all toward the top.
  - **Light:** the sun lights them from where it stands, a little from in front, so the faces turned toward it are lit. Each lump is shaded partly as a ball and partly as part of its dome and its cloud, so the cloud reads as one rounded mass. Lumps cast short shadows on the lumps beside and below them, and the light falls off toward the base, which is in shade.
  - **Tones:** five flat tones: a dusky mauve at the base, a rose-grey shade, a warm gold half-tone lit by the sky, the lit cream and a near-white highlight on the faces turned to the sun.
  - **Brush:** the borders between the tones and the edges of the shadows are ragged.
  - **Haze:** the far clouds, and any cloud low in the sky, sink into the haze.
  - **Spacing:** each row reaches a little past the screen's sides, with sky between its clouds. A cloud right in front of a nearer one is left out, so clouds don't stack up into a tower. The sky is kept open below the sun: a cloud there has its top lowered a little or is left out.
  - **Portrait:** on a screen stood on end the clouds are sized for half its width, so a few still fit across.
  - **Top edge:** a cloud that would reach out of the top of the sky is shrunk toward its base, so it never ends in a flat cut when the scene tilts.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.

In a headless browser at phone density, the sky took about 90 to 105 ms to paint the first time and about 40 to 70 ms after that, nearly twice as long as the sunset. At a density of 1 it took 11 to 33 ms, and about 50 ms the first time. The old sky took 2 to 5 ms.

### Alpine

Painted the way anime backgrounds paint a clear midsummer sky over the mountains, to sit with the snowy peaks and the pine forest in front of it (see [Style references](style-references.md)).

- **Gradient:** from a deep blue overhead, deepened toward ultramarine the way the sky darkens at altitude, through the region's blues to a pale band along the horizon. The sky glows white around the sun in an ellipse nearly as tall as it's wide, a little smaller than the desert's. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** high on the left, where the light on the peaks comes from. It's smaller than the desert's: four-fifths of its size in landscape, and half on a screen stood on end. Its disc turns only about a seventh of the way from white to cream toward the bottom. Its bloom reaches six radii, where the desert's reaches four, and its glare is twice as strong, so the disc is nearly lost in its own light, the way the sun looks in a clear mountain sky.
- **Clouds:** towering cumulus building over the range, flat-based like the desert's but much taller for their width: each is only about 1.2 to 1.7 times as wide as it's tall. They float in two rows close together, low in the sky, so their bases sit behind the peaks and their tops tower over them. The sky overhead is clear.
  - **Shape:** as for the desert, a heap of rounded domes on a flat base, filled with lumps. The tallest domes are towers: narrower than the rest, reaching 0.4 to 0.5 of their height to either side against 0.6 to 0.78, with their round tops on taller feet (the top half of the dome is round, against the top four-fifths). The domes either side step down faster than the desert's, into mounds. The lumps are smaller for the cloud's height than the desert's, so the tops look like cauliflower.
  - **Light:** as for the desert.
  - **Tones:** five flat tones, mixed from the region's own sky and sun colours: a slate blue at the base, a shade in the sky's blue (the skylight that fills a cloud's shadows), a pale blue half-tone lit by the sky, the lit tone, nearly white, and a brilliant white highlight on the faces turned to the sun.
  - **Brush**, **haze**, **spacing** and **top edge:** as for the desert.
  - **Portrait:** on a screen stood on end the clouds are sized for 0.8 of its width, where the desert's take half, so they still tower over the peaks, which are sized for the screen's height.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.
- **Other regions:** the style's colours all come from the region's own sky and sun colours, so another region under a clear blue sky gets its own blues from it. It can use the style as it is (`skyStyle: 'alpine'`), or a copy of its settings with its own sun, seed and clouds, as the lake below is. In `SKIES`, `palette: 'cool'` gives clouds the blue sky's tones, `cap` and `half` make the tallest domes towers, and `narrow` sets how wide the clouds are on a portrait screen.

In a headless browser at phone density, the sky took about 65 to 115 ms to paint the first time and about 30 to 55 ms after that. Painted alongside the desert's in the same runs, it took about as long the first time and about a fifth longer after that. At a density of 1 it took 21 to 24 ms, and about 40 to 55 ms the first time. The old sky took 1 to 7 ms.

### Lake

The alpine's sky on a still, clear day, to sit with Crystal Lake's peaks, which are snowier than Pine Ridge's (see [Style references](style-references.md)).

- **Gradient, sun and glow:** as for the alpine, in Crystal Lake's own colours. Its blues lean toward periwinkle and are paler along the horizon, and the sun's disc stays white all the way down.
- **Clouds:** cumulus towering like the alpine's, but floating higher. Crystal Lake's snow reaches further down the peaks than Pine Ridge's and is whiter, and the alpine's clouds, with their bases hidden behind the peaks, would run together with it into a white wall. So these clouds' flat bases stand clear of all but the highest peaks, with blue sky between the clouds and the snow.
  - **Size and spacing:** a little smaller than the alpine's, about nine-tenths of their height, and about a quarter farther apart. Two to four show across a landscape screen, and one or two on a screen stood on end.
  - **Haze:** the far clouds sink less into the haze than the alpine's, as the air over the lake is clear.
  - **Shape, light, tones, brush, top edge and portrait:** as for the alpine.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.

In a headless browser at phone density, the sky took about 85 to 90 ms to paint the first time and mostly 20 to 50 ms after that. Painted alongside the alpine's in the same runs, it took about as long the first time and a little less after that, as it has fewer clouds. At a density of 1 it took 8 to 27 ms, and 30 to 38 ms the first time.

### Lagoon

Painted the way anime backgrounds paint a hot summer sky over a tropical sea, to sit with Palm Lagoon's islands, palms and turquoise water (see [Style references](style-references.md)).

- **Gradient:** made the alpine's way, from a deep blue overhead, deepened toward ultramarine, through the region's blues to a pale band along the horizon, here the haze of the humid sea air. Palm Lagoon's own blues are brighter than Pine Ridge's and lean toward cyan, and the stops sit a little lower, so the deeper blues reach a little further down. The sky glows white around the sun in a wider, stronger ellipse than the alpine's. On a screen stood on end the glow is sized for 0.6 of the screen's width instead of its height, so it doesn't wash the whole sky out to white.
- **Sun:** high on the left, where the scene's light comes from, a little further in from the edge than the alpine's. It's a little larger than the alpine's: about a twelfth larger in landscape and a ninth on a screen stood on end. Its disc turns only a tenth of the way from white to pale yellow toward the bottom, and its bloom reaches seven radii, against the alpine's six, so the disc is lost in its own light.
- **Clouds:** trade-wind cumulus, the fair-weather clouds of a tropical sea. They're small and flat-based, with their tops at much the same height, and they fill the lower third of the sky in six rows close together, from a tenth of the way up the sky to a third, out to the horizon. Each is 1.7 to 2.8 times as wide as it's tall.
  - **Shape:** as for the desert, mounds without towers. The lumps are a little smaller for the cloud's height than the desert's, and the domes step down a little faster.
  - **Light:** as for the desert.
  - **Tones:** the alpine's cool tones, from Palm Lagoon's own colours, with the lit tone and the highlight turned three-tenths of the way toward the sun's pale yellow. It's the warmth of a summer sun, and the way anime painters set a summer cloud off against the blue: a very light yellow rather than plain white.
  - **The lagoon's light:** the sunlight thrown back up off the shallow water tints the undersides of the clouds turquoise. It falls on the faces of the lumps that are turned down toward the water and a little toward you, low on each cloud, and fades as it goes up, gone a third of the way up. So along each base it rises in soft arches under the lumps, not as a flat band. Its tone is the shade turned nearly halfway to the region's water colour, lighter than the deep tone, as it's light, not shadow.
  - **Brush** and **top edge:** as for the desert.
  - **Haze:** the far rows sink further into the haze than the alpine's, into the humid haze over the sea.
  - **Spacing:** as for the desert, with one change. Each cloud's base strays above or below its row by up to a tenth of the row's height, so the near rows scatter and the far ones, low in the sky, stay nearly level.
  - **Portrait:** on a screen stood on end the clouds are sized for 0.7 of its width, between the desert's half and the alpine's 0.8.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.
- **Other regions:** like the alpine's, the style takes its colours from the region's own, and the lagoon's light takes its colour from the region's water. In `SKIES`, `heaps.sea` gives the clouds the water's light, `heaps.warm` warms their lit faces toward the sun's second colour, `heaps.spread` sets how far each row's bases stray, and `glow.narrow` sizes the glow for part of a portrait screen's width.

In a headless browser at phone density, the sky took about 90 to 110 ms to paint the first time and mostly 35 to 85 ms after that, now and then up to about 165 ms. Timed in turn with the lake's, in the same way, the two took about as long, within the noise between runs. At a density of 1 it took 13 to 49 ms, and 55 to 68 ms the first time.

### Night city

Painted the way anime backgrounds paint a clear night over a great city, to sit with the skyline in front of it (see [Style references](style-references.md)).

- **Gradient:** from a deep indigo overhead (a night sky is never painted black) through the region's purples to the glow of the city's light along the horizon. The glow's colour mixes the orange of sodium lamps, the white of LEDs and the region's pink neon. The sky glows faintly around the moon, pale lavender close to it and the blue of moonlight further out, in an ellipse a little wider than it's tall. As with the sunset, the region's own sky colours aren't changed.
- **Moon:** a full moon high on the right, a little larger than the alpine's sun. On a screen stood on end it's kept to a tenth of the screen's width. It's a warm white, lit from the upper left, turning lavender toward its lower edge. Its seas are one flat tone of pale violet-grey with ragged edges, laid out as they are on the full moon, where in Japan they're seen as a rabbit pounding rice cakes. A pale bloom lies close around it, and a soft glare blurs its edge.
- **Stars:** only a few show through the city's light, overhead where the sky is darkest, fading toward the glow. The moon washes out those near it. The brightest is up on the left, with a glint.
- **Clouds:** a deck of altocumulus like the sunset's, seen in perspective, from just under a third of the way up the sky to near the top, which is left clear. The sky is kept clearer around the moon than around the sunset's sun.
  - **Light:** the city lights them from below. Each part gets less light the more cloud lies under it, and the light falls off faster than the sunset's, so only the undersides glow.
  - **Tones:** flat tones. The body is the sky's colour deepened toward the far skyline's violet, as for the sunset, but bluer: lighter than the sky overhead and darker than the glow. The city's light on the undersides goes by the height: a hot pink low down, over the skyline, then rose, then mauve overhead. Where the light is strongest, it turns halfway to the pale pink of the city's light.
  - **Moonlight:** the moon silvers the edges turned toward it, in a line of its pale lavender with a fainter moonlit band inside it. The line is brightest and widest near the moon, whole within two and a half of its radii and gone by seven.
  - **Brush:** as for the sunset.
  - **Haze:** the clouds low down, below about two-fifths of the way up the sky, sink into the glow along the horizon.
- **No cirrus:** at night its streaks looked like vapour trails, so the style leaves it out.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.

In a headless browser at phone density, the sky took about 70 to 105 ms to paint the first time (the most on a screen on its side, which is wider) and about 25 to 60 ms after that, about as long as the alpine's. At a density of 1 it took 26 to 39 ms, and about 60 to 95 ms the first time. The old sky took 2 to 9 ms.

Helpers:

- `paintSky` paints a sky, and `SKIES` holds each style's settings.
- `skyBase` paints the gradient and glow, past the canvas's edges too. `skyStops` gives the gradient's colours.
- `sunDisc` paints the sun, with the glare of the desert's, the alpine's and the lake's, `moonDisc` the full moon, and `skyStars` the stars.
- `skyClouds` paints the sunset's clouds and the night city's. It uses `cloudGrid` for the deck's shape and the cirrus, `cloudLight` for the light on the deck and `paintClouds` for the tones.
- `skyHeaps` paints the cumulus: the desert's, in warm tones, and the alpine's and the lake's towers and the lagoon's trade-wind cumulus, in a blue sky's cool tones.

### Regions

- [x] **Sunset Coast:** the sunset above (`skyStyle: 'sunset'`)
- [x] **Desert Dunes:** the desert above (`skyStyle: 'desert'`)
- [x] **Pine Ridge:** the alpine above (`skyStyle: 'alpine'`)
- [x] **Neon City:** the night city above (`skyStyle: 'city'`)
- [x] **Palm Lagoon:** the lagoon above (`skyStyle: 'lagoon'`)
- [ ] **Autumn Valley:** sun
- [ ] **Snow Pass:** sun
- [ ] **Volcano Road:** stars
- [ ] **Red Canyon:** sun
- [ ] **Aurora Night:** moon, stars and aurora bands
- [ ] **Cherry Hills:** sun
- [ ] **Midnight Grid:** striped retro sun and stars
- [ ] **Golden Plains:** sun
- [x] **Crystal Lake:** the lake above (`skyStyle: 'lake'`)
- [ ] **Storm Coast:** overcast, in the rain

### The old sky

The regions without a `skyStyle` still have:

- a three-colour gradient
- a sun with a glow, or, in Midnight Grid, the striped retro sun
- a moon with a glow
- stars
- aurora bands (Aurora Night)
- painted cumulus banks and cirrus streaks (`fxSky` and `animeClouds` in `js/style.js`)
- the same gradient past the canvas's edges when the scene is tilted (`fillSkyOverscan`)

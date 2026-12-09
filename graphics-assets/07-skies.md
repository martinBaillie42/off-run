# 7. Skies (`drawSky`, `paintSky`, `animeClouds`)

[← Graphics assets](../GRAPHICS_ASSETS.md)

Each region's sky is painted into a canvas as wide as the screen and as tall as the sky above the horizon (`drawSky` in `js/art.js`), the first time the region is drawn and again whenever the window changes size (`sky` in `js/main.js`). The sky stays put while the parallax layers slide across it, and in landscape only about its top half shows above the mountains.

Skies were restyled a region at a time, and now every region has a `skyStyle` in `THEMES`, so each gets a sky painted the anime way (`paintSky`). The old sky (see below) is only a fallback for a region without one.

### Styles

Each finished style has its own file in `skies/`. Open only the one you are working on, and the one it builds on if you are carrying its look over.

- **[Sunset](skies/sunset.md)** (`'sunset'`, Sunset Coast): a sunset: striped retro sun on the crest, altocumulus deck lit from below.
- **[Desert](skies/desert.md)** (`'desert'`, Desert Dunes): a hot afternoon: high white sun, rows of flat-based cumulus built of lumps, warm tones. Builds on the sunset.
- **[Alpine](skies/alpine.md)** (`'alpine'`, Pine Ridge): a clear midsummer day: deep blue, towering cumulus in cool tones mixed from the region's colours. Builds on the desert.
- **[Lake](skies/lake.md)** (`'lake'`, Crystal Lake): the alpine on a still, clear day: higher, smaller, sparser cumulus, clear air. Builds on the alpine.
- **[Lagoon](skies/lagoon.md)** (`'lagoon'`, Palm Lagoon): a hot tropical day: trade-wind cumulus in rows, undersides tinted by the turquoise water. Builds on the alpine.
- **[Night city](skies/city.md)** (`'city'`, Neon City): a clear night: full moon, few stars, altocumulus lit from below by the city. Builds on the sunset.
- **[Autumn](skies/autumn.md)** (`'autumn'`, Autumn Valley): an autumn evening: low sun, fish-scale cirrocumulus (uroko-gumo) lit from the side. Builds on the sunset.
- **[Winter](skies/winter.md)** (`'winter'`, Snow Pass): a clear winter day after snow: low sun, lens clouds (tsurushi-gumo) with iridescence. Builds on the alpine.
- **[Canyon](skies/canyon.md)** (`'canyon'`, Red Canyon): a monsoon afternoon: high white sun, a far-off thunderstorm (cumulonimbus) with its anvil and virga, small cumulus, a milky band of dust low down. Builds on the alpine.
- **[Volcano](skies/volcano.md)** (`'volcano'`, Volcano Road): an eruption at night: the plume's ash spread over the sky, heaped in pouches (mammatus) lit from below by the glow. Builds on the sunset.
- **[Spring](skies/spring.md)** (`'spring'`, Cherry Hills): a spring dawn: the sun just up over the crest, thin purplish streaks trailing over the mountains' rim, as the Pillow Book's do (tanabiku), lit from below. Builds on the sunset.
- **[Aurora](skies/aurora.md)** (`'aurora'`, Aurora Night): a clear night far north: the northern lights, curtains of green rays with magenta tops and a bright lower border, a crescent moon with earthshine, stars down to the peaks and the Big Dipper. Builds on the night city.
- **[Midnight](skies/midnight.md)** (`'midnight'`, Midnight Grid): a synthwave night: the striped retro sun, big and lifted so its stripes show above the crest, the summer Milky Way (Amanogawa) arcing up on the left with its dark rift, stars tinted in neon colours and two Perseid meteors. Builds on the sunset and the aurora.
- **[Plains](skies/plains.md)** (`'plains'`, Golden Plains): a clear summer day: white cirrus streaks (sujigumo) swept across the deep blue as if with a brush, fanning out in perspective, and a contrail. Builds on the alpine.
- **[Rain](skies/rain.md)** (`'rain'`, Storm Coast): a wet, windy day: a low, dark overcast of nimbostratus (ransōun) in long swells lit along their tops, the sun hidden behind it, ragged scud under it and grey curtains of rain hanging from it. Builds on the sunset.

Helpers:

- `paintSky` paints a sky, and `SKIES` holds each style's settings.
- `skyBase` paints the gradient, and the glow in the styles that have one, past the canvas's edges too. In the midnight it also paints the sun's bloom (`sunBloom`), which reaches past the canvas's top. `skyStops` gives the gradient's colours, picked from those `skyNamed` mixes from the region's own. A style can name one of those for the glow, in place of the horizon's colour (the canyon's), or two in place of the sun's, where the sun is hidden behind the cloud (the rain's).
- `sunDisc` paints the sun, with its bloom (`sunBloom`) unless `skyBase` has painted it, and its glare in the styles that have one, `moonDisc` the full moon, or the aurora's crescent with `crescentDisc`, and `skyStars` the stars. `starGlint` gives the brightest a glint, and `bigDipper` adds the aurora's Big Dipper. The rain's sun is hidden behind the cloud, so only its glow is painted.
- `skyClouds` paints the sunset's clouds, the night city's, the autumn's and the spring's. It uses `cloudGrid` for the deck's shape and the cirrus, `scaleGrid` for the autumn's fish scales or `trailGrid` for the spring's trailing streaks, `cloudLight` for the light on the deck (for the spring's, the light comes along the deck from the sun on the horizon) and `paintClouds` for the tones.
- `skyHeaps` paints the cumulus: the desert's, in warm tones, and the alpine's and the lake's towers and the lagoon's trade-wind cumulus, in a blue sky's cool tones. It also paints the canyon's storm, with its anvil and rain, in a storm's tones.
- `skyLens` paints the winter's lens clouds.
- `skyAsh` paints the volcano's ash cloud.
- `skyAurora` paints the aurora's northern lights, each curtain along a curve that `crPoint` gives.
- `skyMilkyWay` paints the midnight's Milky Way, and `skyMeteors` its meteors.
- `skyWisps` paints the plains' cirrus and contrail.
- `skyNimbus` paints the rain's nimbostratus, with the scud under it and the curtains of rain hanging from it.

### Regions

- [x] **Sunset Coast:** [the sunset](skies/sunset.md) (`skyStyle: 'sunset'`)
- [x] **Desert Dunes:** [the desert](skies/desert.md) (`skyStyle: 'desert'`)
- [x] **Pine Ridge:** [the alpine](skies/alpine.md) (`skyStyle: 'alpine'`)
- [x] **Neon City:** [the night city](skies/city.md) (`skyStyle: 'city'`)
- [x] **Palm Lagoon:** [the lagoon](skies/lagoon.md) (`skyStyle: 'lagoon'`)
- [x] **Autumn Valley:** [the autumn](skies/autumn.md) (`skyStyle: 'autumn'`)
- [x] **Snow Pass:** [the winter](skies/winter.md) (`skyStyle: 'winter'`)
- [x] **Red Canyon:** [the canyon](skies/canyon.md) (`skyStyle: 'canyon'`)
- [x] **Volcano Road:** [the volcano](skies/volcano.md) (`skyStyle: 'volcano'`)
- [x] **Aurora Night:** [the aurora](skies/aurora.md) (`skyStyle: 'aurora'`)
- [x] **Cherry Hills:** [the spring](skies/spring.md) (`skyStyle: 'spring'`)
- [x] **Midnight Grid:** [the midnight](skies/midnight.md) (`skyStyle: 'midnight'`)
- [x] **Golden Plains:** [the plains](skies/plains.md) (`skyStyle: 'plains'`)
- [x] **Crystal Lake:** [the lake](skies/lake.md) (`skyStyle: 'lake'`)
- [x] **Storm Coast:** [the rain](skies/rain.md) (`skyStyle: 'rain'`)

### The old sky

No region uses it now, as every one has a `skyStyle`, but `drawSky` still paints it for a region without one:

- a three-colour gradient
- a sun with a glow
- stars
- painted cumulus banks and cirrus streaks (`fxSky` and `animeClouds` in `js/style.js`)
- the same gradient past the canvas's edges when the scene is tilted (`fillSkyOverscan`)

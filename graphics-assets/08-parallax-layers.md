# 8. Parallax background layers (`makeLayer`, 1024×220, tiling)

[← Graphics assets](../GRAPHICS_ASSETS.md)

Each region has a far layer and a near one (`far` and `near` in `THEMES`), tiled along the horizon behind the road (`drawBackground` in `js/main.js`). The near layer slides faster as the road turns and is drawn about half the far one's size.

### Mountains and hills

Painted the way anime backgrounds paint distant land, to sit with the MF Ghost look (see [Style references](style-references.md)). A layer is a few ranges, one behind another, each a height map seen from the side.

- **Light:** like the roadside sprites, they're lit from the upper left. The tones are flat, from a deep tone and the road's blue-grey shade up to a lit tone tinted by the region's light (its sun, or at night the glow of its sky), with a ragged edge between light and shade.
- **Rim:** a ridge against the sky, or in front of the range behind it, catches a rim of the region's light, the same as the road's rim light (`theme.rgb.rim`), and dimmer in the rain. In a region with a glowing edge (`edge`), the rim takes the edge's colour, and the edge glows along the crest.
- **Haze:** the farther ranges, and the foot of each, sink into the haze of the horizon, which is thicker in the rain.
- **Tiling:** everything repeats every 1024 units, so the tiles join without a seam.
- **Resolution:** the near layer is painted at half the far one's resolution, since it's drawn at about half the size.

Like the old layers, each is painted the first time its region is drawn. In a headless browser at phone density, a layer took 20 to 95 ms, about two thirds as long as the old layers on the whole. Only Golden Plains' far hills took longer than before.

Helpers: `landLayer` (paints a layer), `landTones` (the tones), `keyLight` (the light on a slope), `tnoise` (noise that repeats across the layer), and `LAND` (each style's ranges).

### Mesas and dunes

The desert's land, painted the same way and lit, rimmed and hazed like the mountains. Each face of a cliff and each slope of a dune takes one flat tone, so the edges between them stay sharp.

- **Mesas:** each range is a row of places across the layer, each holding a mesa, a butte or a spire, or nothing. A butte may have a spire standing off one end, like the thumbs of the Mitten Buttes. A range's mesas and buttes stand at about one height, as if cut from the same bed of rock, and its spires are worn lower.
- **Cliffs:** they're sheer, broken along joints into flat faces and alcoves, with promontories and bays. Round some corners the top has broken back in a step, leaving a ledge below it, and the spires' tops are broken back in steps. Each face is lit by the way it faces, and the line between two faces is ragged, the way the rock breaks. A band of paler caprock runs along the top, and dark streaks of varnish run down from it, in clusters where the rain pours over the rim. The right-hand edge of a cliff catches the region's rim light all the way down.
- **Talus:** each cliff stands on a concave slope of fallen rock over shale banded with paler beds, heaped higher under some joints than others.
- **Dunes:** the wind blows from the left. Each dune rises in a long windward slope to a sharp crest, steepest just below it, and drops down a straight slip face, as steep as loose sand will lie. The crests wander back from the road and rise as they go, so the slopes face the road.
- **Colours:** from the region's colour, the mesas get four: the shale, the sandstone of the cliffs, the paler caprock and the shale's paler beds. Red rock and sand glow orange in the sun rather than turning pale (`warm` in `LAND`).
- **Near layer:** the mesas have ranges of their own, lower and broken into more pieces.

In a headless browser at phone density, a layer took 15 to 135 ms, a little over half as long as the old layers on the whole. Red Canyon's far mesas took about as long as before.

Helpers: `mesaSites` (a range's mesas, buttes and spires), `mesaRows` and `duneRows` (a range of mesas or dunes in the height map), and `landLayer`, `landTones` and `LAND`, as above.

### Snowy peaks and forest

The high mountains and the conifer forests at their feet, painted the same way and lit, rimmed and hazed like the mountains.

- **Peaks:** higher than the mountains, with sharper crests drawn up into their peaks and rougher ridgelines, and more spurs down their faces (`sharp`, `peak`, `rough` and `spurs` in `LAND`).
- **Snow:** it lies above a ragged snowline and runs on down the gullies between the spurs, while the spurs stand bare. It only runs down from the snow above it, so no patch lies alone below bare rock. Each region can set its own snowline (`snowline`, a fraction of the layer's height; lower means more snow).
- **Snow tones:** white in the sun, warmed a little by the region's light (at night, by the glow of its sky), and in the shade the blue of the sky overhead (`snowTones`).
- **Forest:** two ranges of hills crowded with conifers. Each tree is a narrow spire lit by its own shape, and darker toward its foot, down in the shade of the trees around it (`spire`, `solid` and `shadow` in `LAND`). The points catch the rim light, dimly at night: a moon's rim on so many points would only scratch the dark (`rim`).

In a headless browser at phone density, a peaks layer took 115 to 165 ms, about four fifths as long as the old layers, and a forest layer 45 to 70 ms, under half as long.

Helpers: `snowTones` (the snow's tones), and `landLayer`, `landTones` and `LAND`, as above.

### Islands

Islands out on a tropical sea, like those off Okinawa and the Yaeyamas, painted the same way and lit, rimmed and hazed like the mountains.

- **Islands:** three ranges. In front are small, steep islets wooded to the top, like those in Kabira Bay, some with a smaller islet off one end. Behind them are larger islands of low hills, and far off is one long, high island in the haze. Each island stands a little higher toward one end, with knolls and saddles across it, and the far island's ridges are sharper.
- **Sea:** much of each range is open sea, so the sky shows through between the islands down to the horizon.
- **Coasts:** each coast is partly beach and partly cliff, and more of it is cliff on the islets. A beach is white sand, with the woods starting behind it. A cliff is pale limestone, higher in some places than others, with a dark notch cut by the waves at its foot. The woods hang down over its top, further in some places than others. The line between two faces of a cliff is ragged, and stains run down from the woods.
- **Woods:** round tree crowns cover the land, as on the hills, and grow lower toward the beaches and the edges of the cliffs. The far island has none: it's too hazy to show them.
- **Sand and rock:** pale colours of their own, lit in tones of their own (`sand`, `rock` and `stone` in `LAND`).
- **Rim:** an island in front of another catches the rim light along its edge.

In a headless browser at phone density, the layer took 75 to 120 ms, about half as long again as the old layer (45 to 80 ms).

Helpers: `isleSites` (a range's islands: their coasts and heights, and which stretches are cliff and which are beach) and `isleRows` (a range of islands in the height map, and what each point is: sea, sand, the top of a cliff or land), and `landLayer`, `landTones` and `LAND`, as above.

### Volcano

Volcano Road's volcano, erupting at night, painted the same way and lit, rimmed and hazed like the mountains.

- **Ranges:** three. Low ridges stand in front, the volcano rises behind them out of a range of low ground, and far off is a hazy range of older, worn volcanoes, shaped like mountains. The spurs on the low ranges are gentler (`amp` in `LAND`).
- **Cone:** a stratovolcano, its flanks concave, steep under the summit and spreading into a broad apron at its foot. Gullies cut it all the way round, sharp at the bottom with broad ridges between, the way rain and rockfall carve a cone of ash and lava. On the lit flank they show mostly as fine lines of rim light, so they're cut deep. `cone` in `LAND` sets how high the rim stands, how far out the foot spreads, how wide the crater is, and how many gullies there are and how deep they're cut.
- **Crater:** the back of the rim stands higher than the front, so the far wall, lit by the lava below, glows over the front rim. The front rim is breached, facing the road, where the lava pours out.
- **Lava:** it runs down from the breach, finding the gullies as it goes and splitting in two partway down, and from a vent lower down the flank, off to one side. It's painted in five flat tones by its heat: white and yellow at the vents, cooling to orange and red, and the dark of its crust, which drifts on it in patches. It spreads where the slope eases and at its toe. The white, yellow and orange are the colours of the glowing cracks in the lava rocks by the road.
- **Glow:** the land beside the lava and the crater's walls are lit by its glow, in bands of flat tones that brighten toward it. A soft glow spreads from the lava over the land around it, and the lava shines through the haze more than the land does.
- **Plume:** a plume of ash rises from inside the crater, bending over in the wind and spreading as it drifts off, until it thins away. It's in three flat tones, the way anime paints smoke: orange along the bottom from the glow in the crater (dull red farther off), a reddish grey a little lighter than the night sky, and dark along the top. A glow over the crater lights it from below. It stays below the top of the layer.
- **Edge:** the region's glowing edge runs along the skyline, and the ridges' rims take its colour, as on the mountains.

In a headless browser at phone density, the layer took about 100 to 200 ms, about as long as the old layer (75 to 220 ms).

Helpers: `coneRows` (the volcano in a range's height map, its lava, and the glow on the land around the lava), `ashPlume` (the plume), `lavaGlow` (the lava's soft glow, and the glow over the crater), `LAVA_T`, `LAVA_C`, `LAVA_E`, `GLOW_T` and `GLOW_C` (the lava's tones and the glow's), and `landLayer`, `landTones` and `LAND`, as above.

### City skyline

Neon City's skyline at night, painted the way anime backgrounds paint a city after dark, to sit with the roadside buildings (see [Style references](style-references.md)). A layer is a few rows of buildings, one behind another: three in the far layer and two, nearer and bigger, in the near one.

- **Buildings:** each stands square-on, in flat tones of the region's colour, a little different from one building to the next. There are five kinds: offices, flats, hotels, glass towers and older blocks. Each has its own floor height and spacing of windows, and its own share of lit windows and mix of lights (`CITY_KINDS`).
- **Heights:** the towers stand together in districts, a few across the layer, and now and then one stands out at the back. Tall ones step back as they rise, once or twice, to a narrower tier over the middle or flush with one side, and some tops are cut on a slant.
- **Side faces:** each building turns a side face to the nearest vanishing point (there's one every 512 units). Like the roadside sprites, a face turned left is lit and one turned right is in shade. Its top and floors fall toward the horizon, and its windows close up with depth.
- **Windows:** floor by floor and bay by bay, each one lit or dark glass. The lights are the roadside buildings' warm and cool lights of homes, hotels and offices, with now and then a pink, violet or television blue (`LIGHTS`). An office lights a floor at a time, in runs of windows. Flats have the parapets of their balconies in a band along each floor. Many buildings have shops along the foot, lit most of the way.
- **Glass towers:** a curtain wall of deep blue glass, dimly lit. Some are crowned with the region's neon, in a band or in fins, and some have neon down their corners.
- **Roofs:** plant rooms, water tanks and masts, and here and there a sign on legs, its word in katakana (`kanaStrokes`). A sign is either neon tubes on a dark panel or a lit panel with dark letters. On the near layer, blade signs hang down some of the fronts.
- **Red lights:** a building 60 m tall or more carries red aviation lights at the corners of its top, or one in the middle of a narrow top. The tallest, 150 m or more, carry them every 45 m or less down their sides too, and a mast that reaches 60 m has one on its tip.
- **Glow:** every light blooms (`emGlow`, shared with the volcano's lava). The far layer's windows are smaller and closer together, so it blooms less (`glow` in `CITY`).
- **Rim:** the right-hand edge of a building against the sky or a farther row catches the region's rim light, as the land does, and its top catches a little of it.
- **Haze:** the farther rows, and the foot of each, sink into the haze of the horizon. The lights shine through it, taking half as much.
- **Tiling and resolution:** as for the land: everything repeats every 1024 units, and the near layer is painted at half the far one's resolution.

In a headless browser at phone density, a far layer took 115 to 130 ms and a near layer 30 to 45 ms. That's a little over half as long as the old layers on the whole: those took 150 to 180 ms and 110 to 120 ms.

Helpers: `cityLayer` (paints a layer), `CITY` (each layer's rows), `CITY_KINDS` (the kinds of building), `CITY_GLOW` and `SHOP_LIGHTS` (the lights and how brightly they bloom), `ROOF_WORDS`, `BLADE_WORDS`, `SIGN_TUBES` and `SIGN_PANELS` (the signs), `winCover` (how much of a pixel a row of windows covers), `segDist` (a sign's strokes), and `emGlow` (the bloom).

### Styles

- [x] Mountains (with optional glowing edge): three ranges, each higher than the one in front. Their peaks are sharpened, and their faces are ridged by spurs that fan out down the slopes, so the light falls on them in angular shapes.
  - **Sunset Coast:** violet, under a pink glowing edge
  - **Autumn Valley:** mauve, in the evening light
  - **Cherry Hills:** lilac, under a pink sky
  - **Midnight Grid:** dark violet, under a cyan glowing edge (it has no near layer)
  - **Storm Coast:** slate, hazy in the rain, with a dimmer rim
- [x] Hills: two ranges of rounded hills with knolls on their slopes, wooded with tree crowns that break up the edge between light and shade. The woods and their colours come in patches. `cover` sets how much of the land is wooded, `crowns` adds colours to the woods, and `conifer` makes the crowns pointed. As a far layer, hills are painted smaller and hazier.
  - **Sunset Coast:** dark violet woods in front of the mountains
  - **Autumn Valley:** woods in orange, gold and red
  - **Snow Pass:** snowy slopes, with dark conifers scattered over them
  - **Volcano Road:** bare, near-black hills
  - **Cherry Hills:** green woods full of cherries in blossom
  - **Golden Plains:** wooded green hills far off, and golden fields with scattered trees in front
  - **Storm Coast:** dark slate woods, hazy in the rain
- [x] Dunes: three ranges, each higher than the one in front, with lit windward slopes and slip faces in shade, divided by sharp crests that wander back from the road.
  - **Desert Dunes:** golden sand, in front of the mesas
- [x] Snowy peaks: three ranges of sharp peaks, each higher than the one in front, with snow above a ragged snowline that runs on down the gullies between bare spurs. The snow is white in the sun and blue in the shade.
  - **Pine Ridge:** blue rock under a clear sky, with snow on the upper slopes and down the gullies
  - **Snow Pass:** pale blue-grey rock, with snow down to a low snowline (`snowline: 0.26`)
  - **Aurora Night:** dark blue-green rock, the snow pale cyan in the moonlight (`snowline: 0.3`)
  - **Crystal Lake:** blue-violet rock, snowy from a little lower than Pine Ridge (`snowline: 0.34`)
- [x] Volcano (with lava edge): a volcano erupting at night, risen out of low ground, with low ridges in front and a hazy range of older volcanoes behind. Gullies cut its flanks all the way round, and lava pours from a breach in the crater's rim and from a vent lower down, glowing on the land beside it and on the plume of ash over the crater.
  - **Volcano Road:** dark red-brown rock, under the region's orange glowing edge
- [x] Forest: two ranges of hills crowded with conifer spires, each lit by its own shape and darker at its foot.
  - **Pine Ridge:** dark green, at the foot of the peaks
  - **Aurora Night:** near-black, with a dim rim in the moonlight
  - **Crystal Lake:** green, along the lake
- [x] City skyline with lit windows: rows of offices, flats, hotels, glass towers and older blocks, three in the far layer and two in the near one, each square-on with its side face turned to the nearest vanishing point. The windows are lit floor by floor, the towers step back as they rise, and the roofs carry plant rooms, masts, signs in katakana and red aviation lights. The lights bloom, and the farther rows sink into the glowing haze.
  - **Neon City:** violet blocks, with cyan neon on the far towers and pink on the near ones, and blade signs down the near fronts
- [x] Mesas: mesas, buttes and spires on slopes of banded shale and talus, in three ranges. The nearest is low, with more spires, and the farthest is a hazy line of broad mesas. As a near layer, two ranges, lower and broken into more pieces.
  - **Desert Dunes:** rust red, behind the dunes. The region's colour for them is deeper than before (`#a65234`, was `#c96a3a`), so they stand out against the pale horizon.
  - **Red Canyon:** red rock, far and near, under a blue sky
- [x] Islands: three ranges of islands with open sea between them: steep wooded islets in front, islands of low hills behind, and one long, high island far off. Each coast is partly white beach and partly pale limestone cliff, with a dark notch at the waterline.
  - **Palm Lagoon:** green woods, white sand and pale rock under a clear sky (it has no near layer). The region's colour for them is greener than before (`#3a8f52`, was the teal `#2f8f78`), so the woods turn yellow-green in the sun.

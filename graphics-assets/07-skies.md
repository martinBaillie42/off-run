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

### Autumn

Painted the way anime backgrounds paint an autumn evening, to sit with the valley's red and gold trees and the mountains in front of it (see [Style references](style-references.md)). In Japan fish scales, uroko-gumo, and sardines, iwashi-gumo, are the clouds of an autumn sky: cirrocumulus, high up, in rows of small cloudlets.

- **Gradient:** from an indigo overhead, the region's violet deepened as the evening comes on, through the violet, a dusky rose and the region's orange to apricot and the pale gold along the horizon. The sky glows warm around the sun in an ellipse about twice as wide as it's tall, smaller than the sunset's: pale gold close to it and peach further out. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** low on the left above the mountains, the side the light on the trees and the mountains comes from. It's a little larger than the desert's. Its disc turns from cream at the top to peach toward the bottom. Its bloom reaches three and a half radii, and its glare is a little weaker than the desert's: an evening sun, lower and less blinding.
- **Clouds:** fish scales, a field of small rounded cloudlets in rows, on a deck seen in perspective like the sunset's, from two-fifths of the way up the sky to the top. They're bigger overhead and smaller, flatter and closer together toward the horizon, and they fade out where their rows would be only a few pixels apart.
  - **Rows:** the rows run a little askew and wave. Every other row is shifted by half a cloudlet, give or take, and each cloudlet is nudged from its place and made a little bigger or smaller, so the pattern doesn't look ruled. Where the cloudlets are big they run together into clumps, with lumpy edges.
  - **Sheets:** the field comes in sheets that point toward the sun, the way bands of cloud seem to meet at a point on the horizon in perspective. Where a sheet thins out, its cloudlets shrink and go, and the sky is kept clear around the sun.
  - **Light:** the low sun lights them from the side. Each cloudlet is shaded only by itself, not by the cloudlets between it and the sun, so the small ones are lit nearly all over and the bigger clumps fall into shade on their far sides.
  - **Tones:** three flat tones, as for the sunset. The shade is a soft violet: the sky's colour behind it turned toward a misty mauve. The lit tone goes with the distance from the sun: gold near it, then orange, then the evening's pink further off. A pale rim runs along the edges turned to the sun.
  - **Brush:** as for the sunset.
  - **Haze:** as for the sunset, the clouds low down are darker and sink into the glow, below about three-fifths of the way up the sky.
- **No birds:** crows flying home to roost and a line of wild geese belong to an autumn evening in Japan (see the references), but the sky is painted once and stays still, so they'd hang frozen in it.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored. The clouds thin out toward the top of the sky, so they don't end in a hard edge.
- **Other regions:** any deck can use the fish scales: `scales` in a style's `deck` paints them in place of the noise. `own`, `body`, `shade`, `tint` and `near` are new deck settings any style can use too; a deck without them paints as before.

In a headless browser at phone density, at sizes from a phone's to a 4:3 tablet's, the sky took about 75 to 125 ms to paint the first time and about 20 to 65 ms after that, the most at the tablet's size, where the sky is tallest. Painted alongside the sunset's in the same runs, it took about as long at a phone's size and a 16:9 screen's, and about a quarter longer at the tablet's. At a density of 1 it took 13 to 55 ms, and 60 to 110 ms the first time. The old sky took 1 to 9 ms.

### Winter

Painted the way anime backgrounds paint a clear winter's day in the mountains after a snowfall, yukibare, to sit with Snow Pass's white peaks and snowy pines (see [Style references](style-references.md)). Its clouds are lens clouds, tsurushi-gumo: smooth lenses that stand still over and downwind of high mountains when a strong wind blows across them.

- **Gradient:** from a deep, cold blue overhead, the region's blue deepened the way the sky deepens in the dry, clean air of a clear winter's day, through the region's blues to a pale band along the horizon. The deeper blues reach halfway down the sky, further than the alpine's, so the white peaks stand out against blue. The sky glows white around the sun in a tighter, fainter ellipse than the alpine's, about three-quarters of its size, as there's little haze in the air to spread the sun's light. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** on the left, where the light on the peaks and the snow comes from, and lower than the alpine's: about a quarter of the way down the sky, against a sixth, as the winter sun stands low even at noon. It's a little smaller than the alpine's, by about a twelfth. Its disc turns only a tenth of the way from white to the region's blue-white toward the bottom, so it's white all the way down. Its bloom reaches five radii, against the alpine's six, and its glare is as strong as the alpine's.
- **Clouds:** lens clouds in three rows across the sky over the range, from a little over halfway up the sky to about seven-tenths, with one big pile among them about two-thirds of the way across, standing over the range the way the pile in the atlas's photograph stands over Monte Fitz Roy (see the references). The clouds float at much the same height, so in perspective the near rows are higher in the sky, with bigger clouds, and the far ones lower, smaller and hazier. Most are single lenses, with sky between each and the next. The others are piles of two to four layers, as the wave lifts one damp layer of air after another: one cloud in ten is a pile in the farthest row, and one in two in the nearest. The big pile has four layers, the bottom one nearly as long as the sky is tall.
  - **Shape:** each layer is long, thin and smooth, with sharp edges. A pile's bottom layer is 8 to 12 times as long as it's thick, a single lens up to nearly twice as thin, and the farthest row's clouds up to three-tenths thinner again. A single lens is nearly as full below its middle as above, and a layer in a pile is domed on top and flatter below. Each end of a layer is either drawn out into a long tip or left fuller, the end downwind more often drawn out: in a pile, the end downwind two times in three and the end upwind one in three, and in a single lens three times in four and three in five. A layer with one fuller end is thickest a little toward it. Its middle line bows a little, so its tips bend up or down by up to a quarter of its thickness.
  - **Piles:** each layer stands on the one below with seven-tenths to all of its underside tucked in behind that one's top, so there's no sky between them. Each layer above the bottom one is from three-quarters as long as that one to about a sixth longer, and as thick or up to four-tenths thinner, so each is about as long as the one below. The top one is often shorter and thinner: seven-tenths as long to about as long, and half to three-quarters as thick. Each layer is shifted downwind of the one below by the same step, up to a sixteenth of the bottom layer's length, and stands up to about a seventh of it to one side or the other of that besides, so the ends stick out of the pile unevenly. The layers don't get steadily shorter going up, and no short layer sits on the middle of a long one: piled like that, they read as a pagoda or a flying saucer.
  - **Light:** each layer is shaded as a long, rounded body of its own. The light comes from the sun's side, and from above even where a layer stands higher on the screen than the sun, as the sun stands above the clouds. It lights the top of each layer and the end turned to the sun, and the underside is in shade.
  - **Crease:** where a layer comes up in front of the one above, a crease of shade runs along the one above, just over the edge of the one in front, a little wider toward that one's tips.
  - **Backlight:** near the sun the clouds are lit from behind. Their bodies dim, and a silver lining runs along the edges turned to the sun. The backlight is whole within three of the sun's radii and gone by nine.
  - **Iridescence:** inside the silver lining, bands of pastel pink and green run along the edge: the iridescence, saiun, of thin cloud near the sun, long taken in Japan as a lucky sign. It's whole within four radii, gone by ten, and strongest on the edges turned to the sun.
  - **Thin ends:** where a layer thins out into its tips it's glassy: lit through, white near the sun, with the sky showing through it, the more so toward the very tip.
  - **Tones:** five flat tones, mixed from the region's own sky and sun colours like the alpine's: a slate blue for the deepest shade, a periwinkle shade and a pale blue half-tone, each turned a little toward violet, as shadows on snow are, then the lit tone, nearly white, and a white highlight. The silver lining is in the highlight and the crease in the shade.
  - **Brush:** the borders between the tones are ragged, the brush running along the layers.
  - **Haze:** the far rows sink into the haze, the farthest two-fifths of the way toward the sky behind it and the middle one a fifth.
  - **Spacing:** each row reaches a little past the screen's sides. A cloud is left out if it would come within about two and a half radii of the sun's middle, or where it would crowd one already placed, the big pile first and then the rows from near to far, so the clouds don't run together.
  - **Peaks:** the farthest row stands just above the highest crests, so now and then, as the mountains slide past, a crest hides the bottom of a far cloud.
  - **Top edge:** as for the desert.
- **No rim or snow's light:** a first try had a bright rim along every edge turned to the light, and the light thrown up off the snow paling each lens's bottom edge, the way snow blink brightens the undersides of clouds over snow. They outlined each lens like a plate, and in the photograph over Monte Fitz Roy the undersides are a soft grey-blue right to their edges, so both have gone. Only the silver lining near the sun is left.
- **No cap clouds:** kasa-gumo, the cap cloud that sits on a peak, belongs with the lens clouds, but the sky stays put while the peaks slide across it, so a cap would slide off its peak.
- **No halo or sun dogs:** they're made by ice crystals in the sky around the sun, in a veil of high cloud or as diamond dust in very cold air, and there's neither. Diamond dust, like falling snow, would hang frozen in the sky, as the autumn's birds would.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored.
- **Other regions:** like the alpine's, the style takes its colours from the region's own sky and sun colours. `lens` in a style's settings paints lens clouds (see `skyLens`); a style without it paints as before. The gradient's `frost` and `cold` are the winter's deep blues, mixed from the region's top colour.

In a headless browser at phone density, at sizes from a phone's to a 4:3 tablet's, the sky took about 50 to 205 ms to paint the first time and mostly 20 to 75 ms after that, now and then 95 to 215 ms. Painted alongside the alpine's in the same runs, it took a little less the first time and about two-thirds to three-quarters as long after that. At a density of 1 it took 10 to 45 ms, and 33 to 80 ms the first time. The old sky took 5 to 36 ms in the same runs.

Helpers:

- `paintSky` paints a sky, and `SKIES` holds each style's settings.
- `skyBase` paints the gradient and glow, past the canvas's edges too. `skyStops` gives the gradient's colours, picked from those `skyNamed` mixes from the region's own.
- `sunDisc` paints the sun, with its glare in the styles that have one, `moonDisc` the full moon, and `skyStars` the stars.
- `skyClouds` paints the sunset's clouds, the night city's and the autumn's. It uses `cloudGrid` for the deck's shape and the cirrus, or `scaleGrid` for the autumn's fish scales, `cloudLight` for the light on the deck and `paintClouds` for the tones.
- `skyHeaps` paints the cumulus: the desert's, in warm tones, and the alpine's and the lake's towers and the lagoon's trade-wind cumulus, in a blue sky's cool tones.
- `skyLens` paints the winter's lens clouds.

### Regions

- [x] **Sunset Coast:** the sunset above (`skyStyle: 'sunset'`)
- [x] **Desert Dunes:** the desert above (`skyStyle: 'desert'`)
- [x] **Pine Ridge:** the alpine above (`skyStyle: 'alpine'`)
- [x] **Neon City:** the night city above (`skyStyle: 'city'`)
- [x] **Palm Lagoon:** the lagoon above (`skyStyle: 'lagoon'`)
- [x] **Autumn Valley:** the autumn above (`skyStyle: 'autumn'`)
- [x] **Snow Pass:** the winter above (`skyStyle: 'winter'`)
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

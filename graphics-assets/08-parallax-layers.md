# 8. Parallax background layers (`makeLayer`, 1024×220, tiling)

[← Graphics assets](../GRAPHICS_ASSETS.md)

Each region has a far layer and a near one (`far` and `near` in `THEMES`), tiled along the horizon behind the road (`drawBackground` in `js/main.js`). The near layer slides faster as the road turns and is drawn about half the far one's size. The styles not yet restyled are still filled with a gradient and run through `fxLayer`.

### Mountains and hills

Painted the way anime backgrounds paint distant land, to sit with the MF Ghost look (see [Style references](style-references.md)). A layer is a few ranges, one behind another, each a height map seen from the side.

- **Light:** like the roadside sprites, they're lit from the upper left. The tones are flat, from a deep tone and the road's blue-grey shade up to a lit tone tinted by the region's light (its sun, or at night the glow of its sky), with a ragged edge between light and shade.
- **Rim:** a ridge against the sky, or in front of the range behind it, catches a rim of the region's light, the same as the road's rim light (`theme.rgb.rim`), and dimmer in the rain. In a region with a glowing edge (`edge`), the rim takes the edge's colour, and the edge glows along the crest.
- **Haze:** the farther ranges, and the foot of each, sink into the haze of the horizon, which is thicker in the rain.
- **Tiling:** everything repeats every 1024 units, so the tiles join without a seam.
- **Resolution:** the near layer is painted at half the far one's resolution, since it's drawn at about half the size.

Like the old layers, each is painted the first time its region is drawn. In a headless browser at phone density, a layer took 20 to 95 ms, about two thirds as long as the old layers on the whole. Only Golden Plains' far hills took longer than before.

Helpers: `landLayer` (paints a layer), `landTones` (the tones), `keyLight` (the light on a slope), `tnoise` (noise that repeats across the layer), and `LAND` (each style's ranges).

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
- [ ] Dunes
- [ ] Snowy peaks
- [ ] Volcano (with lava edge)
- [ ] Forest
- [ ] City skyline with lit windows
- [ ] Mesas
- [ ] Islands

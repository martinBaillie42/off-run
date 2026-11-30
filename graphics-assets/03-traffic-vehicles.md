# 3. Traffic vehicles

[← Graphics assets](../GRAPHICS_ASSETS.md)

Five original, unbadged models, each with a rear view (traffic going your way) and a front view with lit headlamps (oncoming traffic). They're drawn like the CG cars of the MF Ghost anime (see [Style references](style-references.md)): ink outlines, flat paint tones with a hard sky reflection and a dark horizon line, specular streaks, glass with hard-edged reflections, chrome, and glowing LED lamps. Like the player car they get their own finish (`vehicle`) instead of the cel-shading pass, with half- and quarter-size copies for distant cars (`mipFor`). `carModels()` paints them in 16 colour combinations.

- [x] Sedan, rear (`drawSedan`)
- [x] Sedan, front (`drawSedanFront`)
- [x] Van, rear (`drawVan`)
- [x] Van, front (`drawVanFront`)
- [x] Sport car, rear (`drawSport`)
- [x] Sport car, front (`drawSportFront`)
- [x] Pickup, rear (`drawPickup`)
- [x] Pickup, front (`drawPickupFront`)
- [x] Semi / lorry, rear (`drawTruck`)
- [x] Semi / lorry, front (`drawTruckFront`)
- [x] Headlamps (shared by the sedan and van, `headlamp`; the others have their own)
- [x] Ground shadow and tyres (shared, `tShadow`, `tTire`; all-terrain tyres on the pickup, `atTire`)
- [x] Paint, glass and trim (shared, `paintOf`, `paintBody`, `rimLight`, `windscreen`, `chromeBar`, `plate`)
- [x] Light glow (shared, `bloom`, `lensStreak`)
- [x] Colour palette: 16 model/colour pairs (`carModels` specs)

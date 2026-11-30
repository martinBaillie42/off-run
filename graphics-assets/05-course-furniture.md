# 5. Course furniture sprites

[← Graphics assets](../GRAPHICS_ASSETS.md)

Styled after the CG roadside furniture of the MF Ghost anime (see [Style references](style-references.md)), with Japanese fittings: dark-green expressway guide signs with white lettering, galvanised steel, a lattice-truss gantry and water-filled cushion drums. Like the traffic they get their own finish (`inkFinish`) instead of the cel-shading pass: flat tones, a band of sky on lit faces, the road's blue-grey shade on faces turned away, a warm rim light, an ink outline, contact shadows and LED glow, with smaller copies for when they're far off (`mipFor`). Each is drawn to real size (`RU_M` metres to a road unit), so it sits with the cars.

- [x] START arch (`drawArch('START', span)`): aluminium box-truss towers on ballast blocks, a truss beam 7 m up with an LED screen hung from it, and cyan chevron banners. It stands 24 segments up the road (`START_AT` in `js/main.js`), so you see all of it from the grid.
- [x] CHECKPOINT arch (`drawArch('CHECKPOINT', span)`): the same in amber
- [x] GOAL arch (`drawArch('GOAL', span)`): the same in pink, with chequered banners
- [x] Fork direction sign, left (`drawSign(-1, label)`): a green panel on two posts, the place name beside an arrow bending off to the left
- [x] Fork direction sign, right (`drawSign(1, label)`)
- [x] Overhead lane gantry (`drawGantry`): a lattice-truss beam on round posts, with a panel for each branch giving its destination over an arrow for each of its lanes
- [x] Crash cushion at the gore nose (`drawCushion`): yellow cushion drums banded with black chevrons, and behind them a black arrow board pointing both ways with an amber flasher at each end
- [x] Arch sizes: each arch spans the road it stands on and its shoulders (`archSpan` in `js/main.js`)
- [x] Materials and parts (shared, `tones`, `coolOf`, `GALV`, `ALU`, `CONCRETE`, `fTube`, `fBox`, `boxTruss`, `chevron`)
- [x] Sign panels: inset white border, sky sheen, place names in title case (shared, `signPanel`, `signSheen`)

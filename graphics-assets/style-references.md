# Style references

[← Graphics assets](../GRAPHICS_ASSETS.md)

The target look is the MF Ghost anime: road-race scenes rendered in CG and finished to sit with hand-drawn animation. Match new art to the assets already done in that style:

- **Player car** ([section 2](02-player-car.md); `carShell`, `carGlow` in `js/art.js`): ink outlines, flat paint tones with a hard horizon reflection, sharp specular streaks, a warm rim light, cool shade.
- **Traffic** ([section 3](03-traffic-vehicles.md); `vehicle`, `paintOf`, `paintBody` in `js/art.js`): the player car's look carried over to everyday vehicles, with paint tones worked out from one colour (a sky band and a dark horizon line), glass with hard-edged reflections, chrome trim, and glowing LED lamps (`bloom`).
- **Road surface** ([section 6](06-road-surface.md); `drawSegment` in `js/main.js`): Japanese road markings and roadside details, a hard sky reflection on the far asphalt, rim light on concrete and steel, blue-grey shade (`cool()`).

Sources so far. The notes are summaries, not quotes. Add any new reference you use here.

- [CGWorld: making the CG of MF Ghost, part 1](https://cgworld.jp/article/316anime-mfg01.html) and [part 2](https://cgworld.jp/article/316anime-mfg02.html) (Japanese). From search snippets only: the road races are fully CG, and the cars get gradients and reflections rather than flat cel shading, so they don't look detached from the backgrounds. The articles themselves haven't been read: cgworld.jp couldn't be reached from the cloud environment.
- [Motor1: MF Ghost is the Initial D sequel](https://www.motor1.com/news/559129/initial-d-sequel-mf-ghost/). The cars are CG, with extra lines that imitate hand-drawn animation.
- [MF Ghost courses (fan wiki)](https://shapes.inc/fandom/mf-ghost/courses). The races run on public roads around Odawara and Hakone; the opening round climbs the Hakone Turnpike. Fan-maintained, so check it before relying on it.
- [Converging chevron report, Appendix 13](https://www.eng.mu.edu/drakopoa/web_documents/Chevron_report/APPX_13.pdf). Converging chevron road markings come from Japan. They're the basis for the slow-down chevrons before sharp bends.
- [Osaka University thesis on curve markings](https://app.hus.osaka-u.ac.jp/wp-content/uploads/2024/03/Bachelor_2014_Iio.pdf). Japanese markings before and in bends (wide and narrow chevrons, optical dots) and how drivers respond to them.

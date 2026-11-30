# Style references

[← Graphics assets](../GRAPHICS_ASSETS.md)

The target look is the MF Ghost anime: road-race scenes rendered in CG and finished to sit with hand-drawn animation. Match new art to the assets already done in that style:

- **Player car** ([section 2](02-player-car.md); `carShell`, `carGlow` in `js/art.js`): ink outlines, flat paint tones with a hard horizon reflection, sharp specular streaks, a warm rim light, cool shade.
- **Traffic** ([section 3](03-traffic-vehicles.md); `vehicle`, `paintOf`, `paintBody` in `js/art.js`): the player car's look carried over to everyday vehicles, with paint tones worked out from one colour (a sky band and a dark horizon line), glass with hard-edged reflections, chrome trim, and glowing LED lamps (`bloom`).
- **Road surface** ([section 6](06-road-surface.md); `drawSegment` in `js/main.js`): Japanese road markings and roadside details, a hard sky reflection on the far asphalt, rim light on concrete and steel, blue-grey shade (`cool()`).
- **Course furniture** ([section 5](05-course-furniture.md); `inkFinish`, `signPanel`, `boxTruss` in `js/art.js`): the traffic's finish carried over to the arches, signs, gantry and crash cushion, with the road's blue-grey shade on steel and concrete. Japanese fittings (dark-green guide signs with white lettering, galvanised steel, water-filled cushion drums), drawn to real size.

Sources so far. The notes are summaries, not quotes. Add any new reference you use here.

- [CGWorld: making the CG of MF Ghost, part 1](https://cgworld.jp/article/316anime-mfg01.html) and [part 2](https://cgworld.jp/article/316anime-mfg02.html) (Japanese). From search snippets only: the road races are fully CG, and the cars get gradients and reflections rather than flat cel shading, so they don't look detached from the backgrounds. The articles themselves haven't been read: cgworld.jp couldn't be reached from the cloud environment.
- [Motor1: MF Ghost is the Initial D sequel](https://www.motor1.com/news/559129/initial-d-sequel-mf-ghost/). The cars are CG, with extra lines that imitate hand-drawn animation.
- [MF Ghost courses (fan wiki)](https://shapes.inc/fandom/mf-ghost/courses). The races run on public roads around Odawara and Hakone; the opening round climbs the Hakone Turnpike. Fan-maintained, so check it before relying on it.
- [Converging chevron report, Appendix 13](https://www.eng.mu.edu/drakopoa/web_documents/Chevron_report/APPX_13.pdf). Converging chevron road markings come from Japan. They're the basis for the slow-down chevrons before sharp bends.
- [Osaka University thesis on curve markings](https://app.hus.osaka-u.ac.jp/wp-content/uploads/2024/03/Bachelor_2014_Iio.pdf). Japanese markings before and in bends (wide and narrow chevrons, optical dots) and how drivers respond to them.
- [Road signs in Japan (Wikipedia)](https://en.wikipedia.org/wiki/Road_signs_in_Japan). From search snippets only: guide signs on expressways are dark green with white lettering (ordinary roads use dark blue), and since 2014 the English place names have been set in Vialog. The fork signs and gantry panels follow the colours; Vialog isn't available in a browser, so they use Helvetica or Arial.
- [MLIT guidance on installing road signs (PDF, Japanese)](https://www.mlit.go.jp/road/sign/kijyun/pdf/20150416hyoushikisetti.pdf). From a search summary only, which may mix in other MLIT documents: direction-and-lane signs (sign 107-A/B) are put on gantries directly over the lanes, and where lanes are recommended for a route, arrows show each lane's way. The basis for the gantry's panels with an arrow per lane.
- [Traffic News: the mystery objects in the middle of the road (Japanese)](https://trafficnews.jp/post/132587). From search snippets only: cushion drums stand at forks and other accident black spots, usually patterned with red-and-white chequers or black V chevrons, and come as triangular prisms as well as cylinders. They hold 20-litre water bags, about 200 litres in a cylinder, and work better in groups. The basis for the drums' black chevron bands.
- [Best Car Web: the yellow cylinders at expressway entrances and exits (Japanese)](https://bestcarweb.jp/?p=409974). From search snippets only: the drums are mostly polyethylene, and the water bags inside absorb a crash's energy.
- [NEXCO East: glossary of road safety facilities](https://www.e-nexco.co.jp/en/activity/word_data/wording/safty_facility/). From search snippets only: a cushion drum is a yellow plastic container, usually holding a bag of water, put there to soften impacts. The English text is garbled in places.

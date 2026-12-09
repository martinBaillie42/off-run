// Procedural art for Off-Run: themes, roadside sprites, cars and parallax layers.
// Everything is drawn with canvas primitives at load time, so the game ships no image assets.

import { fxTheme, fxSprite, fxSky, RES } from './style.js?v=__BUILD__';

const TAU = Math.PI * 2;

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Art is drawn in logical units onto a canvas RES times larger, unless raw (already in pixels).
function canvas(w, h, raw = false) {
  const s = raw ? 1 : RES;
  const c = document.createElement('canvas');
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  const g = c.getContext('2d');
  if (s !== 1) g.scale(s, s);
  return [c, g];
}

// k < 1 darkens, k > 1 lightens
export function shade(h, k) {
  const c = hex(h).map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

export const THEMES = [
  { name: 'SUNSET COAST', sky: ['#160b38', '#6b1d6e', '#ff8a5c'], sun: { c1: '#fff27a', c2: '#ff3d7f', r: 0.2, stripes: true }, skyStyle: 'sunset',
    far: { style: 'mountains', color: '#4b2370', edge: '#ff6fb5' }, near: { style: 'hills', color: '#2a1748' },
    grass: ['#e8c27e', '#ddb46e'], water: { side: 1, c: ['#5b4bd1', '#5143be'] }, road: ['#4a4458', '#433e50'],
    verge: ['#c9ad7f', '#c2a576'], lane: '#ffffff', objects: [['palm', 6], ['umbrella', 1.2], ['billboard:day', 0.4]], density: 0.55 },
  { name: 'DESERT DUNES', sky: ['#ff9a3c', '#ffc36b', '#ffe7b0'], sun: { c1: '#fffbe0', c2: '#ffd56b', r: 0.13 }, skyStyle: 'desert',
    far: { style: 'mesa', color: '#a65234' }, near: { style: 'dunes', color: '#e09a4f' },
    grass: ['#eab56a', '#e2ab5f'], road: ['#7a6a5c', '#73645a'], verge: ['#c99a5c', '#c39257'], lane: '#fff3d6',
    objects: [['cactus', 5], ['rock:sandstone', 3], ['deadtree', 1], ['billboard:day', 0.3]], density: 0.4 },
  { name: 'PINE RIDGE', sky: ['#3a78c9', '#79b4e8', '#cfe8f5'], sun: { c1: '#ffffff', c2: '#fff6c4', r: 0.08 }, skyStyle: 'alpine',
    far: { style: 'peaks', color: '#5a7fa8', snow: '#eef6ff' }, near: { style: 'forest', color: '#2f5d3a' },
    grass: ['#4f9a3f', '#468d37'], road: ['#5c5f66', '#55585f'], verge: ['#8e8a7e', '#878377'], lane: '#ffffff',
    objects: [['pine', 7], ['rock:mossy', 1], ['bush', 2]], density: 0.7 },
  { name: 'NEON CITY', sky: ['#05010f', '#1d0638', '#5a0f6b'], stars: 0.6, moon: true, skyStyle: 'city',
    far: { style: 'city', color: '#1c0f3a', lit: '#5af2ff' }, near: { style: 'city', color: '#120826', lit: '#ff4fd8' },
    grass: ['#1a1030', '#150c28'], road: ['#2a2638', '#25213a'], verge: ['#4a4558', '#454153'], paved: true, lane: '#ff7cf0',
    objects: [['building', 6], ['lamp', 3], ['billboard:night', 1]], density: 0.8, fog: '#3a0c50' },
  { name: 'PALM LAGOON', sky: ['#1fa2ff', '#7fd3ff', '#d9f6ff'], sun: { c1: '#ffffff', c2: '#fffbd1', r: 0.09 }, skyStyle: 'lagoon',
    far: { style: 'islands', color: '#3a8f52' }, near: null,
    grass: ['#f3e3b0', '#ead79f'], water: { side: -1, c: ['#1ccfd6', '#17bcc8'] }, road: ['#6c6a73', '#64626b'],
    verge: ['#e6d3a0', '#dfcb96'], lane: '#ffffff', objects: [['palm', 6], ['umbrella', 2], ['bush', 1]], density: 0.6 },
  { name: 'AUTUMN VALLEY', sky: ['#5a3f8f', '#e3885b', '#ffd29a'], sun: { c1: '#fff1c1', c2: '#ff9e5e', r: 0.15 }, skyStyle: 'autumn',
    far: { style: 'mountains', color: '#8a4f6b' }, near: { style: 'hills', color: '#a35a2c', crowns: ['#c4642c', '#d49a3c', '#963524'] },
    grass: ['#b07a2e', '#a46f27'], road: ['#5e5458', '#575053'], verge: ['#8a6a48', '#836344'], lane: '#ffffff',
    objects: [['tree:#e8692c', 4], ['tree:#f2b33d', 4], ['tree:#b8322a', 2], ['bush', 1]], density: 0.7 },
  { name: 'SNOW PASS', sky: ['#7d9bc2', '#b9cde3', '#eef3fa'], sun: { c1: '#ffffff', c2: '#f3f7ff', r: 0.07 }, skyStyle: 'winter',
    far: { style: 'peaks', color: '#8aa0bf', snow: '#ffffff', snowline: 0.26 }, near: { style: 'hills', color: '#dfe8f2', cover: 0.22, conifer: true, crowns: ['#4d6b6e'] },
    grass: ['#f4f8fc', '#e6eef6'], road: ['#59606b', '#525862'], verge: ['#c9d2dc', '#c1cad5'], lane: '#ffffff',
    objects: [['snowpine', 7], ['rock:snowy', 1]], density: 0.6, fog: '#eef3fa' },
  { name: 'VOLCANO ROAD', sky: ['#12030a', '#4a0a12', '#c2321c'], stars: 0.2, skyStyle: 'volcano',
    far: { style: 'volcano', color: '#2a0f12', edge: '#ff5a1f' }, near: { style: 'hills', color: '#1a0a0c', cover: 0 },
    grass: ['#2a1a1a', '#241616'], road: ['#3a3436', '#343032'], verge: ['#3e3434', '#383030'], lane: '#ffb300',
    objects: [['rock:basalt', 4], ['lavarock', 2], ['deadtree', 2]], density: 0.5, fog: '#6a1410' },
  { name: 'RED CANYON', sky: ['#3b6fb6', '#87b5e0', '#f5d6a8'], sun: { c1: '#ffffff', c2: '#ffe9b0', r: 0.09 }, skyStyle: 'canyon',
    far: { style: 'mesa', color: '#a8452a' }, near: { style: 'mesa', color: '#7e2f1d' },
    grass: ['#c45a32', '#b8522c'], road: ['#6b5a55', '#63534f'], verge: ['#a2563a', '#9a5036'], lane: '#ffffff',
    objects: [['rock:redstone', 4], ['cactus', 2], ['bush', 1]], density: 0.45 },
  { name: 'AURORA NIGHT', sky: ['#020814', '#07203a', '#0f3b4a'], stars: 1, aurora: true, moon: true, skyStyle: 'aurora',
    far: { style: 'peaks', color: '#0d2233', snow: '#9fd6e0', snowline: 0.3 }, near: { style: 'forest', color: '#061a1c' },
    grass: ['#0d2a26', '#0b2420'], road: ['#2c3338', '#272d32'], verge: ['#3a4a4c', '#354446'], lane: '#bfffee',
    objects: [['snowpine', 5], ['pine', 3]], density: 0.7, fog: '#0f3b4a' },
  { name: 'CHERRY HILLS', sky: ['#ffb3c7', '#ffd6e0', '#fff0f3'], sun: { c1: '#ffffff', c2: '#fff0f5', r: 0.1 }, skyStyle: 'spring',
    far: { style: 'mountains', color: '#b58ac9' }, near: { style: 'hills', color: '#7fbf6a', crowns: ['#f0a6c2', '#f7cfdd'] },
    grass: ['#8fd06f', '#84c464'], road: ['#6e6670', '#676069'], verge: ['#a59a8c', '#9e9385'], lane: '#ffffff',
    objects: [['tree:#ff9ec4', 6], ['tree:#ffd1e3', 2], ['bush', 2]], density: 0.65 },
  { name: 'MIDNIGHT GRID', sky: ['#000000', '#14002e', '#ff2a8a'], sun: { c1: '#ffd319', c2: '#ff2975', r: 0.24, stripes: true }, stars: 0.8, skyStyle: 'midnight',
    far: { style: 'mountains', color: '#0d0221', edge: '#2de2e6' }, near: null,
    grass: ['#0d0221', '#0d0221'], grid: '#ff2bd6', road: ['#26104a', '#211042'], verge: ['#1d0d3a', '#1a0b35'], paved: true, lane: '#2de2e6',
    objects: [['pylon', 4], ['lamp', 1]], density: 0.35, fog: '#2a0640' },
  { name: 'GOLDEN PLAINS', sky: ['#2f80d1', '#8cc4f0', '#fff1c9'], sun: { c1: '#ffffff', c2: '#fff4c0', r: 0.1 }, skyStyle: 'plains',
    far: { style: 'hills', color: '#8fae6a', cover: 0.6 }, near: { style: 'hills', color: '#c9a64a', cover: 0.1, crowns: ['#5f9440'] },
    grass: ['#e2be55', '#d8b24a'], road: ['#62626a', '#5b5b63'], verge: ['#b39a62', '#ab935c'], lane: '#ffffff',
    objects: [['wheat', 5], ['tree:#5a9e3a', 1], ['windmill', 0.6]], density: 0.55 },
  { name: 'CRYSTAL LAKE', sky: ['#4a6fd6', '#9ab8f2', '#e1ecff'], sun: { c1: '#ffffff', c2: '#f0f6ff', r: 0.08 }, skyStyle: 'lake',
    far: { style: 'peaks', color: '#6680b8', snow: '#ffffff', snowline: 0.34 }, near: { style: 'forest', color: '#2a5a3c' },
    grass: ['#3f8f4a', '#378342'], water: { side: 1, c: ['#2f7fd0', '#2a73c0'] }, road: ['#5a5d66', '#53565f'],
    verge: ['#878a86', '#80837f'], lane: '#ffffff', objects: [['pine', 5], ['rock:mossy', 2]], density: 0.6 },
  { name: 'STORM COAST', sky: ['#2a2f3a', '#4b5566', '#8a95a6'], rain: true, skyStyle: 'rain',
    far: { style: 'mountains', color: '#3a4250' }, near: { style: 'hills', color: '#2b3340' },
    grass: ['#5a6b5a', '#526252'], water: { side: -1, c: ['#3d5468', '#364c5e'] }, road: ['#3f4249', '#3a3d43'],
    verge: ['#4c5052', '#474b4d'], lane: '#ffffff', objects: [['palm', 3], ['rock:wet', 3], ['lamp', 1]], density: 0.5 },
];

// Route pyramid: stage row -> theme indices. Keep LEFT at a fork to stay on the same column,
// keep RIGHT to move one column to the right (harder roads).
export const PYRAMID = [
  [0],
  [1, 2],
  [3, 4, 5],
  [7, 8, 10, 6],
  [11, 14, 12, 13, 9],
];

const mixRgb = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const WHITE = [255, 255, 255];

for (const t of THEMES) {
  t.fog = t.fog || t.sky[2];
  fxTheme(t);
  // Night (a starry sky) lights the road furniture with the region's neon or lava glow instead of
  // the sun, and its asphalt reflects that glow; rain leaves the road wet and shiny.
  t.night = (t.stars || 0) > 0.1;
  const sky = hex(t.sky[2]);
  // daylight asphalt a shade deeper, so the white paint stands out
  const road = t.road.map((h) => (t.night ? hex(h) : mixRgb(hex(h), [28, 28, 38], 0.14)));
  t.rgb = {
    road,
    verge: t.verge.map(hex),
    // paved shoulder: the road surface a shade lighter
    pave: road.map((c) => c.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.1)))),
    lane: hex(t.lane),
    grass: t.grass.map(hex),
    water: t.water ? t.water.c.map(hex) : null,
    fog: hex(t.fog),
    grid: t.grid ? hex(t.grid) : null,
    // rim light on the top edges of curbs, barriers and guardrails (and glints on water)
    rim: t.night ? mixRgb(hex(t.lane), WHITE, 0.4) : mixRgb(t.sun ? hex(t.sun.c2) : sky, WHITE, 0.5),
    // what the far asphalt reflects
    sheen: t.night ? sky : mixRgb(sky, WHITE, t.rain ? 0.2 : 0.15),
  };
  // how strongly it reflects it: from SHEEN[0] segments ahead, and more from SHEEN[1]
  t.sheen = t.rain ? [0.3, 0.2] : t.night ? [0.2, 0.15] : [0.14, 0.12];
}

// ---------------------------------------------------------------------------
// Sprites. Each sprite: { img, ww (world width), cw (collision width fraction), anchor }
// ---------------------------------------------------------------------------

const cache = new Map();

// Each sprite as drawn, shared by its right- and left-hand copies: every drawing is seeded, so
// the two would come out the same, and drawing it once halves the time and memory it takes.
// Buildings and street lamps face the road, so those are drawn for each side.
const drawn = new Map();
const SIDED = new Set(['building', 'lamp']);

export function getSprite(key, side = 1) {
  const ck = key + (side < 0 ? '|L' : '');
  if (cache.has(ck)) return cache.get(ck);
  const dk = SIDED.has(key.split(':')[0]) ? ck : key;
  let s = drawn.get(dk);
  if (!s) {
    s = drawKey(key, side < 0 ? -1 : 1);
    if (!s.mips) s = { ...s, img: fxSprite(s.img) }; // furniture brings its own finish
    drawn.set(dk, s);
  }
  s = { ...s, anchor: s.anchor ?? (side < 0 ? -1 : 0) };
  cache.set(ck, s);
  return s;
}

function drawKey(key, side) {
  let s;
  const [type, a, b] = key.split(':');
  switch (type) {
    case 'palm': s = drawPalm(); break;
    case 'pine': s = drawPine(false); break;
    case 'snowpine': s = drawPine(true); break;
    case 'cactus': s = drawCactus(); break;
    case 'rock': s = drawRock(+(b || 1), a); break;
    case 'lavarock': s = drawRock(+(a || 3) - 2, 'lava'); break;
    case 'bush': s = drawBush(); break;
    case 'tree': s = drawTree(a); break;
    case 'building': s = drawBuilding(+(a || 0), side); break;
    case 'lamp': s = drawLamp(a || '#ff2bd6', side); break;
    case 'pylon': s = drawPylon(); break;
    case 'billboard': s = drawBillboard(+(b || 0), a === 'night'); break;
    case 'sign': s = drawSign(+a, b); break;
    case 'arch': s = drawArch(a, +(b || 6.44)); break;
    case 'cushion': s = drawCushion(); break;
    case 'gantry': s = drawGantry(a, b, +key.split(':')[3]); break;
    case 'umbrella': s = drawUmbrella(+(a || 0)); break;
    case 'deadtree': s = drawDeadTree(); break;
    case 'wheat': s = drawWheat(); break;
    case 'windmill': s = drawWindmill(); break;
    default: s = drawBush('#ff00ff');
  }
  return s;
}

// Forgets the fork signs and gantries drawn so far. Each names the places at its fork, so a long
// session would otherwise keep every one it has passed.
export function dropForkSigns() {
  for (const m of [cache, drawn]) for (const k of m.keys()) if (k.startsWith('sign:') || k.startsWith('gantry:')) m.delete(k);
}

// Picks a concrete sprite key for a theme object type (adds variants).
export function variantKey(type, r) {
  if (type === 'building') return 'building:' + Math.floor(r() * 6);
  if (type.startsWith('rock:')) return type + ':' + (1 + Math.floor(r() * 3)); // rock:stone:shape
  if (type === 'lavarock') return 'lavarock:' + (3 + Math.floor(r() * 2));
  if (type.startsWith('billboard')) return type + ':' + Math.floor(r() * BILLBOARDS.length); // billboard:day|night:face
  if (type === 'umbrella') return 'umbrella:' + Math.floor(r() * 3);
  if (type === 'lamp') return 'lamp:' + (r() < 0.5 ? '#ff2bd6' : '#2ae8ff');
  return type;
}

// ---------------------------------------------------------------------------
// Player car: an original race-prepped coupe, drawn like a cel-shaded anime CG car: crisp ink
// outlines, flat paint tones with a hard horizon reflection, sharp specular streaks, a warm rim
// light from the sun ahead, burnt-titanium exhausts and glowing LED lights. It gets its own
// finish instead of fxSprite (which would strip the soft shadow and light glow) and is drawn at
// twice the usual resolution, as it's the biggest thing on screen. The car is drawn in a 160 x 74
// frame, with PAD spare on each side for the turning car's flank and the glow of its lights.
// ---------------------------------------------------------------------------

const PD = 2; // extra detail for the player car
const PAD = 5;
// The sprite is this much wider than the car's nominal width (PLAYER_WW), so draw it that much wider.
export const PLAYER_OVERSCAN = (160 + PAD * 2) / 160;
const CAR = {
  ink: '#1e1628',
  top: '#f23a3c', // upward-facing paint, lit by the sky
  paint: '#d3121e', // rear-facing paint
  side: '#a1101b', // the side of the car, seen when turning
  spec: '#fff4ec', // specular streaks
  rim: '#ffcdb8', // warm rim light along the top edges
  low: '#c6aad4', // multiplied in below the horizon reflection
  shade: '#9a92c2', // multiplied in on surfaces turned away
  black: '#1c1824', blackLit: '#463f55', blackHi: '#615a72',
  smoke: '#2a1424', // smoked lens of the light band
  white: '#f7f3fb',
  cyan: '#2ae8ff',
  glass: '#211b35',
};
// Boost flames come out of these (fractions of the sprite's width and height).
export const PLAYER_EXHAUSTS = [37.2, 122.8].map((x) => [(x + PAD) / (160 + PAD * 2), 64.6 / 74]);

// Smooth path through points (Catmull-Rom). A point [x, y, 1] is a hard corner.
function curve(g, pts, closed = true) {
  const n = pts.length;
  const P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
  }
  if (closed) g.closePath();
}
// A left half (top centre, down the left side, to bottom centre) mirrored into a whole outline.
const sym = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y, k]) => [160 - x, y, k])];
const flipX = (pts) => pts.map(([x, y, k]) => [160 - x, y, k]);
function fillC(g, pts, col, closed = true) {
  g.fillStyle = col;
  g.beginPath();
  curve(g, pts, closed);
  g.fill();
}
function inkC(g, pts, w = 0.45, closed = true, col = CAR.ink) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineJoin = g.lineCap = 'round';
  g.beginPath();
  curve(g, pts, closed);
  g.stroke();
}
function rrect(g, x, y, w, h, r, col, line = 0) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (col) {
    g.fillStyle = col;
    g.fill();
  }
  if (line) {
    g.strokeStyle = CAR.ink;
    g.lineWidth = line;
    g.stroke();
  }
}

const CAR_BODY = sym([
  [80, 26.6], [45.2, 26.6, 1], [37, 27.5], [25, 28.7], [14.5, 30.8], [8.0, 33.6], [4.4, 37.4],
  [2.6, 42], [2.2, 46.5], [2.6, 50.6], [3.8, 53.6, 1], [6.6, 54.6], [30.6, 54.6, 1],
  [32.6, 56.0], [33.6, 60.2], [35.4, 62.8], [39.6, 63.8, 1], [80, 63.9],
]);
// where the body stops facing up (trunk lid, fender tops) and starts facing us
const CAR_CREST = [[0, 44.5, 1], [2.4, 42.4], [5.8, 38.0], [14, 34.6], [28, 32.2], [44, 31.0], [80, 30.7]];
// the top edge of the whole shell, haunch to roof, for the rim light
const CAR_TOPLINE = [[2.4, 43.5], [3.0, 40], [4.4, 37.4], [8.0, 33.6], [14.5, 30.8], [25, 28.7], [34, 27.9],
  [38.6, 25.4], [42.8, 21.0], [48.2, 13.8], [53.6, 7.1], [57.6, 6.0], [70, 6.0]];
const CAR_ROOF = sym([[80, 6.0], [57.6, 6.0], [53.6, 7.1], [48.2, 13.8], [42.8, 21.0], [38.6, 25.4], [34, 28.2, 1], [80, 28.2]]);
const CAR_GLASS = sym([[80, 9.6], [59.0, 9.6], [56.2, 10.5], [51.2, 17.0], [47.4, 22.8], [46.8, 25.2], [48.8, 26.2, 1], [80, 26.2]]);
const CAR_TAIL = [[4.0, 38.0, 1], [8.6, 35.6], [24, 34.6], [48.2, 34.3, 1], [48.2, 37.1, 1], [26, 38.6], [12, 40.6], [4.9, 43.4, 1]];
const CAR_TAIL_IN = [[7.2, 39.2, 1], [12, 37.5], [26, 36.6], [47.4, 36.1, 1], [47.4, 36.6, 1], [26, 37.9], [12, 39.6], [7.8, 41.6, 1]];
const CAR_LED = [[6.0, 39.8], [10.6, 37.3], [26, 35.9], [47.6, 35.4]];
const CAR_SLASH = [[1.5, 45.2, 1], [33.5, 41.8, 1], [37.4, 44.0, 1], [1.5, 48.8, 1]];
const CAR_PIN = [[1.5, 50.0, 1], [38.0, 45.0, 1], [38.8, 45.6, 1], [1.5, 50.9, 1]];
const CAR_DIFF = sym([[80, 61.0], [43.6, 61.0, 1], [40.0, 62.2, 1], [41.4, 67.6, 1], [80, 67.6]]);
const CAR_WING = [[14, 17.6, 1], [80, 18.4], [146, 17.6, 1], [146, 23.0, 1], [80, 23.8], [14, 23.0, 1]];
const CAR_WING_TOP = [[14, 17.6, 1], [80, 18.4], [146, 17.6, 1], [146, 20.0, 1], [80, 20.8], [14, 20.0, 1]];
const CAR_PLATE = [[11.4, 13.4, 1], [15.2, 14.0, 1], [15.4, 27.6, 1], [11.8, 28.6, 1]];

// Bold italic race number, drawn as shapes so it doesn't depend on fonts. Only 0 and 7 have
// shapes (any other character draws as a 7).
function raceNumber(g, str, cx, cy, h) {
  const w = h * 0.68, gap = h * 0.14, total = str.length * w + (str.length - 1) * gap;
  g.save();
  g.translate(cx - total / 2, cy - h / 2);
  g.transform(1, 0, -0.2, 1, h * 0.1, 0); // italic
  for (const ch of str) {
    g.beginPath();
    if (ch === '0') {
      g.roundRect(0, 0, w, h, w * 0.4);
      g.roundRect(w * 0.31, h * 0.21, w * 0.38, h * 0.58, w * 0.14);
      g.fill('evenodd');
    } else {
      g.rect(0, 0, w, h * 0.22);
      g.moveTo(w * 0.6, h * 0.22);
      g.lineTo(w, h * 0.22);
      g.lineTo(w * 0.46, h);
      g.lineTo(w * 0.07, h);
      g.closePath();
      g.fill();
    }
    g.translate(w + gap, 0);
  }
  g.restore();
}

function carShadow(g) {
  g.save();
  g.translate(80, 69.9);
  g.scale(1, 0.048);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 80);
  gr.addColorStop(0, 'rgba(12,6,20,0.62)');
  gr.addColorStop(0.7, 'rgba(12,6,20,0.5)');
  gr.addColorStop(1, 'rgba(12,6,20,0)');
  g.fillStyle = gr;
  g.fillRect(-80, -80, 160, 160);
  g.restore();
}

function carTires(g, turn) {
  for (const sd of [-1, 1]) {
    const w = 26.6, x = sd < 0 ? 4.6 : 160 - 4.6 - w, y = 48.5, h = 23.1;
    // the outside of the turn shows a sliver of sidewall
    if (turn && sd === -turn) rrect(g, sd > 0 ? x + w - 3 : x - 0.6, y + 3, 3.6, h - 4.5, 1.6, '#34303d', 0.45);
    rrect(g, x, y, w, h, 4.6, '#1b1821');
    g.fillStyle = '#2b2733'; // bulging sidewalls
    g.fillRect(x, y + 4, 2.6, h - 8);
    g.fillRect(x + w - 2.6, y + 4, 2.6, h - 8);
    g.fillStyle = '#3a3546'; // tread catching the light
    g.fillRect(x + 2.6, 60.4, w - 5.2, 1.7);
    g.fillStyle = '#0f0d14'; // grooves
    for (const f of [0.3, 0.5, 0.7]) g.fillRect(x + w * f - 0.45, y, 0.9, h - 1.2);
    rrect(g, x, y, w, h, 4.6, null, 0.45);
  }
}

function carShell(g, turn, brake) {
  const C = CAR;
  const both = (pts, fn) => { fn(pts); fn(flipX(pts)); };
  // The outside of the turn shows a little of the car's side: window and flank.
  if (turn) {
    const f = turn < 0 ? (p) => p : flipX;
    fillC(g, f([[106, 6.6, 1], [110.4, 8.0, 1], [127.2, 26.6, 1], [122, 27.6, 1]]), C.glass);
    fillC(g, f([[150, 33.4, 1], [156.6, 37.0], [159.7, 42.0], [159.8, 50.4], [158.2, 54.0, 1], [150, 54.6, 1]]), C.paint);
    fillC(g, f([[150, 33.4, 1], [156.6, 37.0], [159.7, 42.0], [158.4, 43.0], [154, 38.4, 1]]), C.top);
    fillC(g, f([[150, 48.6, 1], [159.8, 47.0, 1], [159.8, 50.4], [158.2, 54.0, 1], [150, 54.6, 1]]), C.side);
  }
  // Mirrors (their glass faces back at us).
  for (const x of [20.2, 127]) {
    rrect(g, x, 24.0, 12.8, 5.2, 2, C.paint);
    rrect(g, x + 1.2, 25.1, 10.4, 3.2, 1.2, '#a7b3dd');
    g.fillStyle = '#6c74a6';
    g.fillRect(x + 1.2, 26.8, 10.4, 1.5);
    rrect(g, x, 24.0, 12.8, 5.2, 2, null, 0.45);
  }

  // Greenhouse: C-pillars and roof face up, so they're lit. Then the rear window.
  fillC(g, CAR_ROOF, C.top);
  fillC(g, CAR_GLASS, C.glass);
  g.save();
  g.beginPath();
  curve(g, CAR_GLASS);
  g.clip();
  // through the tint: roll-cage hoop, passenger headrest, driver's helmet with a stripe
  inkC(g, [[57, 27], [57, 15.5], [103, 15.5], [103, 27]], 1.2, false, '#3e3658');
  rrect(g, 89, 14.6, 9.4, 9.6, 3, '#3a3252');
  g.fillStyle = '#d8d0e8';
  g.beginPath();
  g.arc(65, 17.6, 5.3, 0, TAU);
  g.fill();
  g.fillStyle = C.paint;
  g.fillRect(63.9, 12, 2.2, 11);
  g.fillStyle = 'rgba(24,18,46,0.5)';
  g.fillRect(40, 8, 80, 20);
  // hard-edged sky reflections
  fillC(g, [[60.5, 8, 1], [70, 8, 1], [59, 28, 1], [49.5, 28, 1]], 'rgba(214,206,255,0.24)');
  fillC(g, [[73, 8, 1], [75.6, 8, 1], [64.6, 28, 1], [62, 28, 1]], 'rgba(214,206,255,0.3)');
  fillC(g, [[95, 8, 1], [97, 8, 1], [86, 28, 1], [84, 28, 1]], 'rgba(214,206,255,0.16)');
  // sunstrip
  g.fillStyle = C.white;
  g.fillRect(40, 9.6, 80, 2.9);
  g.fillStyle = C.ink;
  g.font = 'italic bold 2.3px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('OFF-RUN  RACING', 80, 11.15);
  g.restore();
  inkC(g, CAR_GLASS, 0.5);
  // roof spoiler lip with the third brake light, and a shark-fin antenna
  fillC(g, [[56.4, 7.9, 1], [103.6, 7.9, 1], [102.4, 9.9, 1], [57.6, 9.9, 1]], C.black);
  g.fillStyle = brake ? '#ffd8cc' : '#5e0e20';
  g.fillRect(69, 8.5, 22, 0.9);
  const fin = [[77.6, 6.2, 1], [79.0, 3.7], [80.9, 3.5], [82.4, 6.2, 1]];
  fillC(g, fin, C.top);
  inkC(g, fin, 0.4);

  // Body.
  fillC(g, CAR_BODY, C.paint);
  g.save();
  g.beginPath();
  curve(g, CAR_BODY);
  g.clip();
  both(CAR_SLASH, (p) => fillC(g, p, C.white));
  // shading, multiplied in so it falls on the livery too
  g.globalCompositeOperation = 'multiply';
  fillC(g, sym([[80, 48.0], [40, 48.1], [16, 48.8], [6, 50.0], [0, 51.5, 1], [0, 80, 1], [80, 80]]), C.low);
  both([[0, 38, 1], [4.2, 40.2], [5.6, 45], [6.4, 50], [7.4, 56.5], [0, 60, 1]], (p) => fillC(g, p, C.shade));
  fillC(g, sym([[80, 55.6], [36, 55.0], [12, 54.2], [0, 53.4, 1], [0, 80, 1], [80, 80]]), C.shade);
  fillC(g, [[26, 32.4], [44, 31.0], [80, 30.7], [116, 31.0], [134, 32.4], [134, 34.2], [116, 32.6], [80, 32.3], [44, 32.6], [26, 34.2]], C.shade);
  g.globalCompositeOperation = 'source-over';
  // top surfaces: trunk lid and the tops of the rear fenders
  fillC(g, [[0, 0, 1], ...CAR_CREST, ...flipX(CAR_CREST).reverse(), [160, 0, 1]], C.top);
  both(CAR_PIN, (p) => fillC(g, p, C.cyan));
  // lower valance in black, edged with a cyan pinstripe
  g.fillStyle = C.black;
  g.fillRect(30, 56.4, 100, 10);
  g.fillStyle = C.cyan;
  g.fillRect(30, 56.1, 100, 0.6);
  // trunk-lid shut lines
  g.globalAlpha = 0.38;
  both([[45.4, 26.7, 1], [44.0, 30.9, 1], [48.2, 34.3, 1]], (p) => inkC(g, p, 0.35, false));
  both([[48.2, 37.1, 1], [50.0, 41.8, 1], [80, 41.8, 1]], (p) => inkC(g, p, 0.35, false));
  g.globalAlpha = 1;
  g.restore();
  // ink where the body meets the tires
  both([[3.8, 53.6, 1], [6.6, 54.6], [30.6, 54.6, 1], [32.6, 56.0], [33.6, 60.2], [35.4, 62.8], [39.6, 63.8, 1], [80, 63.9]], (p) => inkC(g, p, 0.45, false));

  // Rim light and specular streaks along the top of the shell (one clip for body + roof).
  g.save();
  g.beginPath();
  curve(g, CAR_BODY);
  curve(g, CAR_ROOF);
  g.clip();
  inkC(g, CAR_TOPLINE, 1.3, false, C.spec);
  inkC(g, flipX(CAR_TOPLINE), 1.1, false, C.rim);
  g.restore();
  fillC(g, [[6.6, 37.2, 1], [14, 34.1], [22, 32.5], [31, 31.3, 1], [22, 33.2], [14, 35.1]], C.spec);
  fillC(g, [[133, 31.6, 1], [140, 32.8], [147, 34.8, 1], [140, 33.5]], C.spec);
  fillC(g, [[47, 30.5, 1], [70, 30.2], [92, 30.5, 1], [70, 31.0]], C.spec);
  fillC(g, [[96, 30.55, 1], [100, 30.4], [104, 30.6, 1], [100, 30.95]], C.spec);
  fillC(g, [[61, 6.9, 1], [75, 6.7], [89, 6.9, 1], [75, 7.3]], C.spec);

  // Lights: smoked full-width band, wraparound clusters, LED signature.
  rrect(g, 47.6, 34.3, 64.8, 2.8, 0.6, brake ? '#ff7a66' : C.smoke);
  g.fillStyle = brake ? '#fffaf4' : '#ff3c50';
  g.fillRect(48.4, brake ? 35.2 : 35.45, 63.2, brake ? 0.9 : 0.4);
  rrect(g, 47.6, 34.3, 64.8, 2.8, 0.6, null, 0.7);
  for (const f of [(p) => p, flipX]) {
    fillC(g, f(CAR_TAIL), brake ? '#ff7a66' : '#4e0816');
    fillC(g, f(CAR_TAIL_IN), brake ? '#fff1e6' : '#7a1022');
    inkC(g, f(CAR_LED), brake ? 1.1 : 0.8, false, brake ? '#ffffff' : '#ff3a4e');
    inkC(g, f(CAR_TAIL), 0.75);
  }

  // Race number board.
  rrect(g, 66.6, 43.4, 26.8, 9.8, 1.4, C.white);
  g.fillStyle = '#ddd5ea';
  g.fillRect(66.8, 50.6, 26.4, 2.4);
  g.fillStyle = C.paint;
  raceNumber(g, '07', 80.6, 48.6, 7.2);
  g.fillStyle = C.ink;
  raceNumber(g, '07', 80, 48.3, 7.2);
  rrect(g, 66.6, 43.4, 26.8, 9.8, 1.4, null, 0.45);

  // Sponsor-style decals on the valance (made up).
  g.fillStyle = C.white;
  g.fillRect(43, 57.6, 13, 2.6);
  g.fillStyle = C.ink;
  g.font = 'bold 1.9px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('SUNSET', 49.5, 58.95);
  g.fillStyle = '#ffd23a';
  g.fillRect(104, 57.6, 13, 2.6);
  for (let i = 0; i < 4; i++) {
    const x = 106 + i * 2.6;
    fillC(g, [[x, 58.0, 1], [x + 1.4, 58.9, 1], [x, 59.8, 1], [x - 0.6, 59.8, 1], [x + 0.8, 58.9, 1], [x - 0.6, 58.0, 1]], C.ink);
  }

  // Diffuser with strakes, a rain light, and burnt-titanium exhaust tips.
  fillC(g, CAR_DIFF, C.black);
  for (const x of [48, 56.5, 65, 94, 102.5, 111]) {
    g.fillStyle = C.blackHi;
    g.fillRect(x, 61.3, 0.7, 6.1);
    g.fillStyle = '#0b0910';
    g.fillRect(x + 0.7, 61.3, 0.5, 6.1);
  }
  g.fillStyle = brake ? '#ffb4a6' : '#5e0e20';
  g.fillRect(77.2, 62.4, 5.6, 2.8);
  inkC(g, CAR_DIFF, 0.45);
  for (const [fx, fy] of PLAYER_EXHAUSTS) {
    const x = fx * 160, y = fy * 74, r = 3.6;
    g.fillStyle = '#6a58dc';
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = '#e9b44c';
    g.beginPath();
    g.arc(x, y, r, Math.PI, TAU);
    g.fill();
    g.fillStyle = '#4f8bf2';
    g.fillRect(x - r, y - 0.5, r * 2, 1.0);
    g.fillStyle = '#0c0a12';
    g.beginPath();
    g.arc(x, y + 0.2, r * 0.66, 0, TAU);
    g.fill();
    g.strokeStyle = C.ink;
    g.lineWidth = 0.45;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
  }

  // Rear wing: struts, main plane (lit top surface, black trailing face), end plates.
  for (const x of [53.8, 103]) {
    g.fillStyle = C.black;
    g.fillRect(x, 22.4, 3.2, 6.8);
    g.fillStyle = C.blackHi;
    g.fillRect(x + 0.5, 22.4, 0.7, 6.8);
    g.strokeStyle = C.ink;
    g.lineWidth = 0.4;
    g.strokeRect(x, 22.4, 3.2, 6.8);
  }
  fillC(g, CAR_WING, C.black);
  fillC(g, CAR_WING_TOP, C.blackLit);
  fillC(g, [[19, 18.4, 1], [50, 18.75], [79, 19.1, 1], [50, 19.3]], '#857c9c');
  g.fillStyle = C.white;
  g.font = 'italic bold 1.9px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('OFF-RUN', 80, 22.3);
  inkC(g, CAR_WING, 0.45);
  for (const f of [(p) => p, flipX]) {
    fillC(g, f(CAR_PLATE), C.black);
    fillC(g, f([[12.6, 15.6, 1], [13.6, 15.7, 1], [13.8, 25.8, 1], [12.8, 26.0, 1]]), C.paint);
    inkC(g, f(CAR_PLATE), 0.45);
  }
  // a glint where the sun catches the left shoulder
  fillC(g, [[11.4, 31.4, 1], [11.9, 34.1, 1], [14.6, 34.6, 1], [11.9, 35.1, 1], [11.4, 37.8, 1], [10.9, 35.1, 1], [8.2, 34.6, 1], [10.9, 34.1, 1]], '#ffffff');
}

// LED glow: soft bloom on the lights, and anamorphic streaks when braking.
function carGlow(g, brake, k) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.shadowColor = brake ? 'rgba(255,26,44,1)' : 'rgba(255,36,60,0.5)';
  g.shadowBlur = (brake ? 9 : 3.5) * k;
  g.fillStyle = brake ? 'rgba(255,50,40,0.3)' : 'rgba(255,50,70,0.15)';
  for (const f of [(p) => p, flipX]) {
    g.beginPath();
    curve(g, f(brake ? CAR_TAIL : CAR_TAIL_IN));
    g.fill();
  }
  g.fillRect(48.4, brake ? 34.6 : 35.3, 63.2, brake ? 2.2 : 0.7);
  if (brake) {
    g.fillRect(69, 8.5, 22, 0.9);
    g.fillRect(77.2, 62.4, 5.6, 2.8);
  }
  g.restore();
  if (!brake) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  // [from, brightest, to, y]: each fades out before the edge of the sprite
  for (const [x0, xp, x1, y] of [[-3, 22, 58, 37.3], [102, 138, 163, 37.3], [62, 80, 98, 8.95]]) {
    const p = (xp - x0) / (x1 - x0);
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgba(255,60,90,0)');
    gr.addColorStop(Math.max(0, p - 0.12), 'rgba(255,90,90,0.55)');
    gr.addColorStop(p, 'rgba(255,244,236,1)');
    gr.addColorStop(Math.min(1, p + 0.12), 'rgba(255,90,90,0.55)');
    gr.addColorStop(1, 'rgba(255,60,90,0)');
    g.fillStyle = gr;
    g.fillRect(x0, y - 0.25, x1 - x0, 0.5);
  }
  g.restore();
}

// turn: -1, 0, 1 (the body rolls away from the turn)  brake: bool
function drawPlayer(turn, brake) {
  const W = 160, H = 74;
  const roll = (g) => {
    g.translate(80, 60);
    g.rotate(-turn * 0.042);
    g.translate(-80, -60);
  };
  // the car itself, opaque
  const [a, ga] = canvas((W + PAD * 2) * PD, H * PD);
  ga.scale(PD, PD);
  ga.translate(PAD, 0);
  carTires(ga, turn);
  ga.save();
  roll(ga);
  carShell(ga, turn, brake);
  ga.restore();
  // its silhouette in ink, for the outline
  const k = a.width / (W + PAD * 2);
  const [t, gt] = canvas(a.width, a.height, true);
  gt.drawImage(a, 0, 0);
  gt.globalCompositeOperation = 'source-in';
  gt.fillStyle = CAR.ink;
  gt.fillRect(0, 0, t.width, t.height);
  // ground shadow, outline, car, light glow
  const [c, g] = canvas(a.width, a.height, true);
  g.setTransform(k, 0, 0, k, k * PAD, 0);
  carShadow(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const r = 0.8 * k;
  for (let i = 0; i < 16; i++) g.drawImage(t, Math.cos((i / 16) * TAU) * r, Math.sin((i / 16) * TAU) * r);
  g.drawImage(a, 0, 0);
  g.setTransform(k, 0, 0, k, k * PAD, 0);
  roll(g);
  carGlow(g, brake, k);
  return c;
}

let playerCache = null;
export function playerSprites() {
  if (playerCache) return playerCache;
  playerCache = {};
  for (const t of [-1, 0, 1]) for (const b of [0, 1]) playerCache[t + ':' + b] = drawPlayer(t, !!b);
  return playerCache;
}
export const PLAYER_WW = 880;

// ---------------------------------------------------------------------------
// Traffic: original, unbadged everyday vehicles drawn like the cel-shaded CG cars of a modern
// racing anime: true-to-life proportions, flat paint tones with a hard sky reflection on the top
// surfaces and a dark horizon line across the body, sharp specular streaks, tinted glass with
// hard-edged reflections, ink outlines and glowing LED lights. Like the player car they get their
// own finish instead of fxSprite. Each is drawn in a W x H frame whose bottom is the ground, with
// TPAD spare at the sides and top for the outline and the glow of the lights; main.js draws the
// sprite `over` times wider than its world width, so the vehicle itself stays ww wide.
// ---------------------------------------------------------------------------

const TD = 1.5; // extra detail for traffic sprites
const TPAD = 6;

const mirrorX = (W) => (pts) => pts.map(([x, y, k]) => [W - x, y, k]);
// A left half (top centre, down the left side, to bottom centre) mirrored into a whole outline.
const symW = (W, half) => [...half, ...half.slice(1, -1).reverse().map(([x, y, k]) => [W - x, y, k])];

function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hsl2rgb([h, s, l]) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => {
    t = (t + 1) % 1;
    return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p);
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
// Flat paint tones from a body colour. Lit tones are lightened in HSL so reds stay red (not
// pink); dark and grey paints mirror more of the sky, as gloss does.
function paintOf(col) {
  const b = hex(col);
  const [h, s, l] = rgb2hsl(b);
  const lum = (0.3 * b[0] + 0.59 * b[1] + 0.11 * b[2]) / 255;
  const mix = (a, c, t) => a.map((v, i) => v + (c[i] - v) * t);
  const css = (c) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
  const lit = (k, sk) => mix(hsl2rgb([h, s * (1 - k * 0.15), l + (1 - l) * k]), [214, 226, 255], sk);
  const gloss = (1 - lum) * (1 - s * 0.85); // how much of the sky a dark or grey paint mirrors
  return {
    face: col, // surfaces facing us
    top: css(lit(0.22, 0.05 + 0.3 * gloss)), // surfaces facing up, lit by the sky
    hi: css(lit(0.5, 0.12 + 0.4 * gloss)), // a hard patch of brighter sky on them
    sky: css(lit(0.11, 0.03 + 0.25 * gloss)), // sky band just under a crest
    side: css(mix(hsl2rgb([h, Math.min(1, s * 1.05), l * 0.66]), [44, 34, 90], 0.18)), // turned away
    deep: css(mix(hsl2rgb([h, s, l * 0.42]), [30, 22, 40], 0.3)), // the horizon line and creases
    spec: css(mix(b, [255, 251, 246], 0.88)),
  };
}

const GL = {
  tint: '#1a1729', // glass seen from behind
  wind: '#27304e', // a windscreen faces the sky, so it reads lighter
  inner: '#2e2a48', // headrests and seats through the glass
  sky: 'rgba(196,210,255,0.2)',
  streak: 'rgba(228,234,255,0.34)',
  mirror: '#a7b3dd', mirrorLo: '#6c74a6',
};
const TRIM = { black: '#1c1824', lit: '#3a3448', hi: '#5a536b', chrome: '#e6e8f2', chromeMid: '#9aa0b8', chromeLo: '#565b74' };

function tShadow(g, cx, cy, rx, ry, a = 0.62) {
  g.save();
  g.translate(cx, cy);
  g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, `rgba(12,6,20,${a})`);
  gr.addColorStop(0.72, `rgba(12,6,20,${a * 0.82})`);
  gr.addColorStop(1, 'rgba(12,6,20,0)');
  g.fillStyle = gr;
  g.fillRect(-rx, -rx, rx * 2, rx * 2);
  g.restore();
}

// A tyre seen end-on; lit = the band of tread catching the light.
function tTire(g, x, y, w, h, lit, r = 3.6) {
  rrect(g, x, y, w, h, r, '#1b1821');
  g.fillStyle = '#2c2836'; // bulging sidewalls
  g.fillRect(x, y + 3, 2.2, h - 6);
  g.fillRect(x + w - 2.2, y + 3, 2.2, h - 6);
  g.fillStyle = '#3d3849';
  g.fillRect(x + 2.2, lit, w - 4.4, 1.5);
  g.fillStyle = '#0f0d14'; // grooves
  for (const f of [0.31, 0.5, 0.69]) g.fillRect(x + w * f - 0.4, y, 0.8, h - 1);
  rrect(g, x, y, w, h, r, null, 0.5);
}

// Soft bloom around lights: fn fills the glowing shapes, added on top.
function bloom(g, px, col, blur, fill, fn) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.shadowColor = col;
  g.shadowBlur = blur * px;
  g.fillStyle = fill;
  fn(g);
  g.restore();
}

// Glows on a big sprite (a building), the cheap way. bloom has the canvas work out a shadow for
// each light, which takes too long over a sprite this size. Here every light (each [col, blur,
// fill, fn] as bloom takes them) is painted on a small copy of the sprite as its shadow would be:
// in col, as strong as fill (or the light's own stroke) is opaque. That copy is spread by drawing
// it smaller again, and the two are gathered on one copy a quarter the size of the sprite, which
// is laid over the sprite stretched back to size, so the canvas's smoothing does the blurring.
// (Laying each over the sprite on its own took most of the time.) Lights with a wide blur go on a
// smaller copy, so they spread further. Then each light is brightened with fill at full size.
const alphaOf = (c) => +(/,\s*([\d.]+)\)\s*$/.exec(c)?.[1] ?? 1);
function softGlows(g, list) {
  const c = g.canvas, m = g.getTransform();
  const [all, gall] = canvas(Math.ceil(c.width / 4), Math.ceil(c.height / 4), true);
  gall.globalCompositeOperation = 'lighter';
  for (const S of [4, 8]) {
    const lights = list.filter(([, blur]) => blur * m.a > 12 === (S > 4));
    if (!lights.length) continue;
    const [q, gq] = canvas(Math.ceil(c.width / S), Math.ceil(c.height / S), true);
    gq.setTransform(m.a / S, 0, 0, m.d / S, m.e / S, m.f / S);
    gq.globalCompositeOperation = 'lighter';
    for (const [col, , fill, fn] of lights) {
      gq.save();
      gq.strokeStyle = col;
      gq.fillStyle = col.replace(/[\d.]+\)\s*$/, alphaOf(col) * alphaOf(fill) + ')');
      fn(gq);
      gq.restore();
    }
    const [q2, gq2] = canvas(Math.ceil(q.width / 3), Math.ceil(q.height / 3), true);
    gq2.drawImage(q, 0, 0, q2.width, q2.height);
    const k = S / 4;
    gall.globalAlpha = 0.5;
    gall.drawImage(q, 0, 0, q.width * k, q.height * k);
    gall.globalAlpha = 0.7;
    gall.drawImage(q2, 0, 0, q2.width * k * 3, q2.height * k * 3);
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(all, 0, 0, all.width * 4, all.height * 4);
  g.setTransform(m);
  for (const [, , fill, fn] of list) {
    g.save();
    g.fillStyle = fill;
    fn(g);
    g.restore();
  }
  g.restore();
}

// Horizontal lens streak through a light: fades out at x0 and x1, brightest at xp.
function lensStreak(g, x0, xp, x1, y, h, core, edge) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const p = (xp - x0) / (x1 - x0);
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, edge.replace('A', '0'));
  gr.addColorStop(Math.max(0, p - 0.18), edge.replace('A', '0.5'));
  gr.addColorStop(p, core);
  gr.addColorStop(Math.min(1, p + 0.18), edge.replace('A', '0.5'));
  gr.addColorStop(1, edge.replace('A', '0'));
  g.fillStyle = gr;
  g.fillRect(x0, y - h / 2, x1 - x0, h);
  g.restore();
}

// Four-point glint where the sun catches an edge.
function glint(g, x, y, r) {
  const q = r * 0.22;
  fillC(g, [[x, y - r, 1], [x + q, y - q, 1], [x + r, y, 1], [x + q, y + q, 1], [x, y + r, 1], [x - q, y + q, 1], [x - r, y, 1], [x - q, y - q, 1]], '#ffffff');
}

// Number plate with made-up characters (blocks, no text).
function plate(g, x, y, w, h) {
  rrect(g, x - 0.8, y - 0.8, w + 1.6, h + 1.6, 1.2, TRIM.black);
  rrect(g, x, y, w, h, 0.8, '#ece8f2');
  g.fillStyle = '#c9c0d8';
  g.fillRect(x, y + h * 0.72, w, h * 0.28);
  g.fillStyle = '#3a4a8a';
  g.fillRect(x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.12);
  g.fillStyle = '#2a2440';
  const cw = w * 0.092, gap = w * 0.034;
  let cx = x + (w - (cw * 7 + gap * 6)) / 2;
  for (let i = 0; i < 7; i++, cx += cw + gap) if (i !== 3) g.fillRect(cx, y + h * 0.3, cw, h * 0.38);
  rrect(g, x, y, w, h, 0.8, null, 0.4);
}

// Where an oncoming vehicle's headlamps are on its sprite, so main.js can flash them: each lamp's
// centre and half-width as fractions of the sprite's frame (TPAD included), left and mirrored right.
function headlit(W, H, LAMP, spr) {
  const xs = LAMP.map((q) => q[0]), ys = LAMP.map((q) => q[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const r = (Math.max(...xs) - Math.min(...xs)) / 2, cw = W + TPAD * 2, ch = H + TPAD;
  spr.lamps = [x, W - x].map((lx) => [(lx + TPAD) / cw, (y + TPAD) / ch, r / cw]);
  return spr;
}

// Renders a vehicle: d.body draws the tyres and shell opaque; an ink silhouette makes the
// outline, d.shadow goes under everything and d.glow adds the lights' bloom on top.
function vehicle(W, H, ww, d) {
  return inkFinish(W, H, ww, d, TD, TPAD, 3);
}

// The traffic's finish, also used for the course furniture. d.body draws the sprite opaque in a
// W x H frame of units; an ink silhouette round it makes the outline (d.ink units thick),
// d.shadow (if any) goes under everything and d.glow (if any) adds bloom on top. D = extra
// detail, P = spare room at the sides and top for the outline and glow (the bottom edge is the
// ground), levels = how many copies to keep, each half the size of the last.
function inkFinish(W, H, ww, d, D, P, levels) {
  const cw = W + P * 2, ch = H + P;
  const [a, ga] = canvas(cw * D, ch * D);
  ga.scale(D, D);
  ga.translate(P, P);
  ga.lineJoin = ga.lineCap = 'round';
  d.body(ga);
  const px = a.width / cw;
  const [t, gt] = canvas(a.width, a.height, true);
  gt.drawImage(a, 0, 0);
  gt.globalCompositeOperation = 'source-in';
  gt.fillStyle = CAR.ink;
  gt.fillRect(0, 0, t.width, t.height);
  const [c, g] = canvas(a.width, a.height, true);
  const units = () => g.setTransform(px, 0, 0, px, px * P, px * P);
  units();
  if (d.shadow) d.shadow(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // the line, as copies of the silhouette set round a circle: the line is only a pixel or three
  // wide, so eight are enough to keep it round, and each copy costs time on a big sprite
  const r = (d.ink || 0.85) * px;
  for (let i = 0; i < 8; i++) g.drawImage(t, Math.cos((i / 8) * TAU) * r, Math.sin((i / 8) * TAU) * r);
  g.drawImage(a, 0, 0);
  // let go of the working copies now rather than when they're collected: until then they count
  // against a phone browser's limit on canvas memory, and a fork can draw a dozen big sprites
  a.width = a.height = t.width = t.height = 0;
  units();
  if (d.glow) d.glow(g, px);
  return { img: c, ww, over: cw / W, mips: mipChain(c, levels) };
}

// Copies each half the size of the last (n in all, counting the full size): something far off is
// drawn from the copy nearest its size on screen, so its fine lines don't shimmer.
function mipChain(c, n = 3) {
  const out = [c];
  for (let cur = c; out.length < n && cur.width > 96; ) {
    const [h, gh] = canvas(Math.ceil(cur.width / 2), Math.ceil(cur.height / 2), true);
    gh.drawImage(cur, 0, 0, h.width, h.height);
    out.push((cur = h));
  }
  return out;
}

// The smallest copy of a sprite (traffic or course furniture) that is still at least px pixels wide.
export function mipFor(spr, px) {
  const m = spr.mips;
  if (!m) return spr.img;
  let i = 0;
  while (i < m.length - 1 && m[i + 1].width >= px) i++;
  return m[i];
}

// Chrome: hard bands of sky, horizon and ground mirrored in a rounded bar.
function chromeBar(g, x, y, w, h, r = 1, line = 0.45) {
  rrect(g, x, y, w, h, r, TRIM.chromeMid);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.clip();
  g.fillStyle = TRIM.chrome;
  g.fillRect(x, y, w, h * 0.44);
  g.fillStyle = TRIM.chromeLo;
  g.fillRect(x, y + h * 0.5, w, h * 0.2);
  g.fillStyle = '#ffffff';
  g.fillRect(x, y + h * 0.1, w, Math.max(0.35, h * 0.1));
  g.restore();
  if (line) rrect(g, x, y, w, h, r, null, line);
}

// Staggered mesh inside a closed shape.
function mesh(g, shape, x0, y0, x1, y1, step, col) {
  g.save();
  g.beginPath();
  curve(g, shape);
  g.clip();
  g.fillStyle = col;
  for (let y = y0, i = 0; y < y1; y += step, i++)
    for (let x = x0 + (i % 2) * step; x < x1; x += step * 2) g.fillRect(x, y, step, step * 0.36);
  g.restore();
}

function clipTo(g, shape, fn) {
  g.save();
  g.beginPath();
  curve(g, shape);
  g.clip();
  fn();
  g.restore();
}

// Fill closed shapes (for the glow passes).
function fillShapes(g, shapes) {
  for (const s of shapes) {
    g.beginPath();
    curve(g, s);
    g.fill();
  }
}

// Band between two copies of a left-to-right line, offset down by d0 and d1.
const bandOf = (pts, d0, d1) => [
  ...pts.map(([x, y], i) => [x, y + d0, i === 0 || i === pts.length - 1 ? 1 : 0]),
  ...pts.slice().reverse().map(([x, y], i) => [x, y + d1, i === 0 || i === pts.length - 1 ? 1 : 0]),
];
// A left half line (x from the edge to the centre) continued across to the other edge.
const across = (W, half) => [...half, ...mirrorX(W)(half).reverse().slice(1)];

// The paint on a body panel: a band of sky under the crest, a crisp dark horizon line, the
// ground mirrored darker below it, the lower edge and the corners turned away, then the top
// surfaces (lit by the sky, with a hard patch of brighter sky). Call with the body clip set.
function paintBody(g, p, W, crest, horizon, low, corner, hiPatches) {
  fillC(g, bandOf(crest, 0, 3.2), p.sky);
  g.globalCompositeOperation = 'multiply';
  fillC(g, [...bandOf(horizon, 0.6, 90)], '#e4dbec'); // ground mirrored a touch darker
  fillC(g, [[0, low[0][1], 1], ...low, [W, low[low.length - 1][1], 1], [W, 99, 1], [0, 99, 1]], '#b4acd0');
  for (const q of corner) fillC(g, q, CAR.shade);
  g.globalCompositeOperation = 'source-over';
  fillC(g, bandOf(horizon, -0.6, 1.0), p.deep);
  fillC(g, [[0, 0, 1], ...crest, [W, 0, 1]], p.top);
  for (const q of hiPatches) fillC(g, q, p.hi);
}

// Specular along the top of the shell (left, towards the sun) and a warm rim light on the right.
function rimLight(g, clips, line, M, p) {
  g.save();
  g.beginPath();
  for (const c of clips) curve(g, c);
  g.clip();
  inkC(g, line, 1.3, false, p.spec);
  inkC(g, M(line), 1.0, false, CAR.rim);
  g.restore();
}

// Headlamp: smoked housing, chrome reflector, two LED projectors, a DRL light guide along the
// top and an amber indicator at the outer end. f mirrors it for the other side.
function headlamp(g, f, shape, drl, proj, amber) {
  fillC(g, f(shape), '#24222f');
  if (amber) fillC(g, f(amber), '#b8781e');
  for (const [x, y, r] of proj) {
    const [[cx, cy]] = f([[x, y]]);
    g.fillStyle = '#8d93ad';
    g.beginPath();
    g.arc(cx, cy, r + 0.8, 0, TAU);
    g.fill();
    g.fillStyle = '#eaf4ff';
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(cx - r * 0.25, cy - r * 0.25, r * 0.45, 0, TAU);
    g.fill();
  }
  inkC(g, f(drl), 1.0, false, '#f4fbff');
  inkC(g, f(shape), 0.6);
}

// Windscreen seen from ahead: it mirrors the sky over a dim cabin (driver's side on the right).
function windscreen(g, GLASS, x0, x1, y0, y1, wheelX) {
  fillC(g, GLASS, GL.wind);
  g.save();
  g.beginPath();
  curve(g, GLASS);
  g.clip();
  const h = y1 - y0, cx = (x0 + x1) / 2;
  g.fillStyle = '#15121f';
  g.fillRect(x0, y1 - h * 0.24, x1 - x0, h * 0.3); // dashboard
  for (const x of [cx - (x1 - x0) * 0.27, cx + (x1 - x0) * 0.27]) rrect(g, x - 6, y0 + h * 0.2, 12, h * 0.34, 3, GL.inner);
  g.strokeStyle = '#3a3554';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(wheelX, y1 - h * 0.3, 6.6, 2.4, 0, 0, TAU);
  g.stroke();
  // sky mirrored in the glass: a broad band with a hard lower edge and two streaks
  fillC(g, [[x0, y0 - 1, 1], [x1, y0 - 1, 1], [x1, y0 + h * 0.42, 1], [x0, y0 + h * 0.6, 1]], 'rgba(176,196,255,0.34)');
  fillC(g, [[cx - 23, y0 - 1, 1], [cx - 7, y0 - 1, 1], [cx - 19, y1 + 1, 1], [cx - 35, y1 + 1, 1]], 'rgba(214,224,255,0.22)');
  fillC(g, [[cx - 3, y0 - 1, 1], [cx + 1.4, y0 - 1, 1], [cx - 10.6, y1 + 1, 1], [cx - 15, y1 + 1, 1]], GL.streak);
  fillC(g, [[cx + 27, y0 - 1, 1], [cx + 29.6, y0 - 1, 1], [cx + 17.6, y1 + 1, 1], [cx + 15, y1 + 1, 1]], 'rgba(228,234,255,0.2)');
  g.restore();
  inkC(g, GLASS, 0.5);
}

// Four-door fastback sedan, rear: full-width light bar, plate in the bumper, twin tips.
function drawSedan(col) {
  const W = 140, H = 82, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 6.4], [40, 6.5], [35.6, 7.6], [32.6, 10.6], [28.6, 18], [24.6, 25.6], [21.8, 30.4], [19.4, 32.8, 1], [C, 32.8]]);
  const GLASS = symW(W, [[C, 11.0], [41.4, 11.0], [38.0, 12.2], [35.2, 16.4], [31.6, 23.6], [28.8, 29.2], [28.4, 31.0], [30.4, 32.0, 1], [C, 32.0]]);
  const BODY = symW(W, [[C, 31.6], [30, 31.6, 1], [22, 32.0], [15, 33.2], [9.6, 35.4], [6.2, 39.0], [4.4, 43.6], [3.8, 48.6],
    [4.2, 53.4], [5.0, 58.0], [6.6, 62.6], [8.6, 65.6, 1], [29.4, 66.0, 1], [31.0, 67.4], [32.0, 70.0], [34.0, 71.2, 1], [C, 71.4]]);
  const CREST = across(W, [[0, 47, 1], [3.6, 44.4], [6.6, 39.8], [12.6, 37.4], [24, 36.4], [44, 36.0], [C, 35.9]]);
  const TOPLINE = [[4.0, 47], [4.5, 42.6], [6.2, 39.0], [9.6, 35.4], [15, 33.2], [22, 32.0], [21.8, 30.4], [24.6, 25.6],
    [28.6, 18], [32.6, 10.6], [35.6, 7.6], [40, 6.5], [56, 6.4]];
  const TAIL = [[5.6, 41.4, 1], [9.8, 39.2], [22, 37.9], [41, 37.7, 1], [41.4, 41.0, 1], [24, 42.6], [12, 44.6], [5.4, 46.6, 1]];
  const LENS = [[7.4, 41.8, 1], [11, 40.3], [22, 39.2], [33.4, 39.0, 1], [33.4, 40.6, 1], [22, 41.4], [12, 43.2], [7.2, 44.8, 1]];
  const REV = [[34.6, 39.0, 1], [40.2, 38.9, 1], [40.4, 40.4, 1], [34.6, 40.8, 1]];
  const LED = [[7.0, 45.4], [7.6, 42.2], [11, 40.6], [22, 39.5], [33, 39.3]];
  const HORIZON = across(W, [[0, 53.8, 1], [5, 51.8], [20, 50.4], [45, 50.0], [C, 49.9]]);
  return vehicle(W, H, 800, {
    shadow: (g) => tShadow(g, C, 78.8, 70, 3.2),
    body: (g) => {
      for (const x of [9.6, 110.4]) tTire(g, x, 56.4, 20, 23, 74.4);
      // door mirrors: their glass faces us
      for (const x of [6.4, 120.6]) {
        g.fillStyle = p.side;
        g.fillRect(x < C ? x + 11 : x - 3, 28.4, 5, 2.4); // arm
        rrect(g, x, 25.8, 13, 5.4, 2, p.face);
        rrect(g, x + 1.1, 26.8, 10.8, 3.4, 1.2, GL.mirror);
        g.fillStyle = GL.mirrorLo;
        g.fillRect(x + 1.1, 28.6, 10.8, 1.6);
        rrect(g, x, 25.8, 13, 5.4, 2, null, 0.5);
      }
      // greenhouse: the roof and pillars face up, so they're lit; their outer edges turn away
      fillC(g, ROOF, p.top);
      both([[35.6, 7.6], [32.6, 10.6], [28.6, 18], [24.6, 25.6], [21.8, 30.4], [19.4, 32.8, 1], [24.2, 32.8, 1], [26.6, 28.4], [29.8, 21.6], [33.4, 14.2], [35.4, 10.2]], (q) => fillC(g, q, p.face));
      fillC(g, GLASS, GL.tint);
      g.save();
      g.beginPath();
      curve(g, GLASS);
      g.clip();
      g.fillStyle = '#110e1b';
      g.fillRect(24, 28.4, 92, 4); // parcel shelf
      for (const x of [38.6, 91.4]) rrect(g, x, 18.0, 10, 8, 3, GL.inner);
      rrect(g, 66.2, 20.4, 7.6, 6, 2.4, GL.inner);
      fillC(g, [[24, 10.6, 1], [116, 10.6, 1], [116, 14.8, 1], [24, 16.8, 1]], 'rgba(150,162,224,0.16)');
      fillC(g, [[36, 10.6, 1], [57, 10.6, 1], [43.4, 32.4, 1], [24, 32.4, 1]], GL.sky);
      fillC(g, [[62, 10.6, 1], [66.4, 10.6, 1], [52.8, 32.4, 1], [48.4, 32.4, 1]], GL.streak);
      fillC(g, [[96, 10.6, 1], [98.6, 10.6, 1], [85, 32.4, 1], [82.4, 32.4, 1]], 'rgba(228,234,255,0.16)');
      g.restore();
      inkC(g, GLASS, 0.5);
      rrect(g, 56, 11.5, 28, 1.4, 0.5, '#3c0814', 0.35); // third brake light
      g.fillStyle = '#ff3a50';
      g.fillRect(57, 11.95, 26, 0.5);
      const fin = [[66.6, 6.6, 1], [68.2, 3.6], [70.8, 3.2], [73.4, 6.6, 1]];
      fillC(g, fin, p.top);
      inkC(g, fin, 0.45);

      // body
      fillC(g, BODY, p.face);
      g.save();
      g.beginPath();
      curve(g, BODY);
      g.clip();
      paintBody(g, p, W, CREST, HORIZON,
        [[0, 60.4], [12, 61.2], [36, 61.8], [C, 62.0], [104, 61.8], [128, 61.2], [W, 60.4]],
        [[[0, 38, 1], [4.8, 41.2], [6.2, 46], [6.8, 52], [7.8, 58], [9.6, 66], [0, 66, 1]], M([[0, 38, 1], [4.8, 41.2], [6.2, 46], [6.8, 52], [7.8, 58], [9.6, 66], [0, 66, 1]])],
        [[[26, 31.4, 1], [50, 31.4, 1], [45, 36.1, 1], [17, 36.9, 1]], [[54, 31.4, 1], [58.4, 31.4, 1], [54, 36.0, 1], [49.6, 36.0, 1]]]);
      inkC(g, CREST.slice(3, -3), 0.55, false, p.deep); // lip spoiler edge
      g.globalAlpha = 0.4;
      both([[30.2, 31.8, 1], [36.4, 35.0], [41.2, 37.7, 1]], (q) => inkC(g, q, 0.35, false));
      inkC(g, [[41.4, 41.0, 1], [43.0, 47.8, 1], [97.0, 47.8, 1], [98.6, 41.0, 1]], 0.35, false);
      g.globalAlpha = 1;
      g.restore();
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[7.8, 40.4, 1], [14, 37.4], [24, 36.4], [39, 35.9, 1], [24, 37.1], [14, 38.3]], p.spec);
      fillC(g, [[46, 35.7, 1], [62, 35.5], [80, 35.7, 1], [62, 36.15]], p.spec);
      fillC(g, [[112, 36.2, 1], [122, 36.8], [130.4, 38.8, 1], [122, 37.4]], p.spec);
      fillC(g, [[46, 9.9, 1], [60, 9.5], [76, 9.6, 1], [60, 10.2]], p.spec);
      both([[3.8, 53.6, 1], [5.0, 58.0], [6.6, 62.6], [8.6, 65.6, 1], [29.4, 66.0, 1]], (q) => inkC(g, q, 0.5, false));
      inkC(g, [[42, 45.6], [70, 45.9], [98, 45.6]], 0.45, false, p.deep); // crease under the lights
      inkC(g, [[44, 44.9], [62, 45.15], [80, 45.1]], 0.5, false, p.spec);

      // lights: full-width bar between wraparound clusters
      rrect(g, 40, 38.2, 60, 2.2, 0.6, '#3c0814');
      g.fillStyle = '#ff3a50';
      g.fillRect(41.4, 39.05, 57.2, 0.55);
      rrect(g, 40, 38.2, 60, 2.2, 0.6, null, 0.5);
      for (const f of [(q) => q, M]) {
        fillC(g, f(TAIL), '#3c0814');
        fillC(g, f(LENS), '#8a1428');
        fillC(g, f(REV), '#cfc7de');
        inkC(g, f(LED), 0.9, false, '#ff4a5e');
        inkC(g, f(TAIL), 0.6);
      }
      // bumper: plate recess, reflectors, diffuser and twin tips
      rrect(g, 56.2, 54.0, 27.6, 11.6, 1.8, p.deep);
      plate(g, 58.6, 55.2, 22.8, 9.6);
      for (const x of [7.4, 125.2]) rrect(g, x, 59.2, 7.4, 1.7, 0.6, '#7a1022', 0.35);
      const DIFF = symW(W, [[C, 66.2], [36, 66.2, 1], [33.4, 67.2], [33.8, 70.0], [35.6, 71.4, 1], [C, 71.4]]);
      fillC(g, DIFF, TRIM.black);
      g.fillStyle = TRIM.hi;
      g.fillRect(36, 66.4, 68, 0.5);
      inkC(g, DIFF, 0.45);
      for (const x of [38.4, 92.6]) {
        rrect(g, x, 67.4, 9, 3.2, 1.5, TRIM.chrome);
        g.fillStyle = TRIM.chromeLo;
        g.fillRect(x + 0.6, 69.0, 7.8, 1.1);
        rrect(g, x + 1.1, 68.05, 6.8, 1.9, 0.9, '#0c0a12');
        rrect(g, x, 67.4, 9, 3.2, 1.5, null, 0.45);
      }
      glint(g, 10.6, 35.8, 3.2);
    },
    glow: (g, px) => bloom(g, px, 'rgba(255,40,64,0.85)', 4, 'rgba(255,60,80,0.34)', (g) => {
      for (const f of [(q) => q, M]) {
        g.beginPath();
        curve(g, f(LENS));
        g.fill();
      }
      g.fillRect(41.4, 38.7, 57.2, 1.2);
      g.fillRect(57, 11.7, 26, 1.0);
    }),
  });
}

// Sedan, front: slim LED headlamps, black grille, DRL slats in the corners.
function drawSedanFront(col) {
  const W = 140, H = 82, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 5.0], [39.4, 5.1], [35.4, 6.2], [32.2, 9.4], [27.6, 18.0], [23.6, 26.4], [21.0, 31.0], [18.8, 33.6, 1], [C, 33.6]]);
  const GLASS = symW(W, [[C, 9.0], [40.8, 9.0], [37.6, 10.0], [34.8, 13.2], [30.2, 22.0], [26.6, 29.4], [26.2, 31.6], [28.4, 32.6, 1], [C, 32.6]]);
  const BODY = symW(W, [[C, 32.2], [27, 32.2, 1], [20, 33.0], [12.6, 35.0], [8.0, 38.4], [5.2, 42.8], [4.0, 47.8], [4.2, 53.0],
    [5.0, 58.0], [6.6, 62.6], [8.6, 65.6, 1], [29.4, 66.0, 1], [31.0, 67.4], [32.0, 70.0], [34.0, 71.2, 1], [C, 71.4]]);
  const CREST = across(W, [[0, 50.6, 1], [3.6, 48.0], [6.2, 44.8], [11.6, 43.0], [24, 42.6], [46, 43.0], [C, 43.8]]);
  const TOPLINE = [[4.0, 48], [4.6, 44.6], [8.0, 38.4], [12.6, 35.0], [20, 33.0], [21.0, 31.0], [23.6, 26.4], [27.6, 18.0],
    [32.2, 9.4], [35.4, 6.2], [39.4, 5.1], [56, 5.0]];
  const LAMP = [[6.0, 46.4, 1], [10.6, 44.6], [24, 44.1], [41.0, 44.8, 1], [39.4, 48.2, 1], [24, 49.0], [12, 50.0], [6.4, 51.0, 1]];
  const DRL = [[7.4, 46.6], [11.4, 45.4], [24, 45.0], [39.6, 45.6]];
  const AMBER = [[6.6, 47.6, 1], [10.6, 46.8, 1], [10.6, 49.8, 1], [6.8, 50.4, 1]];
  const PROJ = [[27.4, 47.0, 1.5], [33.8, 46.9, 1.5]];
  const HORIZON = across(W, [[0, 57.0, 1], [5, 55.0], [20, 54.0], [45, 53.7], [C, 53.6]]);
  return headlit(W, H, LAMP, vehicle(W, H, 800, {
    shadow: (g) => tShadow(g, C, 78.8, 70, 3.2),
    body: (g) => {
      for (const x of [9.6, 110.4]) tTire(g, x, 56.4, 20, 23, 74.4);
      // door mirrors from the front: housings with an LED repeater
      for (const x of [5.4, 120.6]) {
        g.fillStyle = p.side;
        g.fillRect(x < C ? x + 12 : x - 3, 29.6, 5, 2.4); // arm
        rrect(g, x, 26.8, 14, 5.6, 2.2, p.face);
        g.fillStyle = p.top;
        g.fillRect(x + 1.2, 27.0, 11.6, 1.6);
        g.fillStyle = '#ffcf7a';
        g.fillRect(x + (x < C ? 1.2 : 4.6), 30.4, 8.2, 0.7);
        rrect(g, x, 26.8, 14, 5.6, 2.2, null, 0.5);
      }
      fillC(g, ROOF, p.top);
      both([[35.4, 6.2], [32.2, 9.4], [27.6, 18.0], [23.6, 26.4], [21.0, 31.0], [18.8, 33.6, 1], [23.0, 33.6, 1], [25.6, 29.4], [29.4, 21.6], [33.4, 13.4], [34.8, 9.6]], (q) => fillC(g, q, p.face));
      windscreen(g, GLASS, 26, 114, 9, 32.6, 92);
      rrect(g, 64.6, 10.2, 10.8, 3.6, 1.3, '#15121f', 0.35); // rear-view mirror
      inkC(g, [[33, 31.8], [50, 31.3], [65, 31.0]], 0.9, false, TRIM.black); // wipers
      inkC(g, [[75, 31.8], [90, 31.3], [105, 31.0]], 0.9, false, TRIM.black);

      fillC(g, BODY, p.face);
      g.save();
      g.beginPath();
      curve(g, BODY);
      g.clip();
      paintBody(g, p, W, CREST, HORIZON,
        [[0, 61.0], [12, 61.8], [36, 62.4], [C, 62.6], [104, 62.4], [128, 61.8], [W, 61.0]],
        [[[0, 40, 1], [5.0, 44.0], [6.2, 49], [6.8, 54], [7.8, 58.6], [9.6, 66], [0, 66, 1]], M([[0, 40, 1], [5.0, 44.0], [6.2, 49], [6.8, 54], [7.8, 58.6], [9.6, 66], [0, 66, 1]])],
        [[[30, 32.4, 1], [56, 32.4, 1], [48, 42.8, 1], [18, 42.6, 1]], [[60, 32.4, 1], [64.6, 32.4, 1], [59.4, 43.4, 1], [54.8, 43.2, 1]]]);
      both([[33.4, 32.6], [45, 37.8], [56.4, 43.4]], (q) => inkC(g, q, 0.45, false, p.deep));
      g.restore();
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[33.6, 33.0, 1], [45.4, 38.0], [55.6, 42.6, 1], [45, 38.7]], p.spec);
      fillC(g, [[7.2, 44.4, 1], [12, 42.8], [24, 42.4], [36, 42.6, 1], [24, 43.1], [12, 43.6]], p.spec);
      fillC(g, [[44, 8.5, 1], [58, 8.1], [74, 8.3, 1], [58, 8.8]], p.spec);
      both([[3.8, 53.6, 1], [5.0, 58.0], [6.6, 62.6], [8.6, 65.6, 1], [29.4, 66.0, 1]], (q) => inkC(g, q, 0.5, false));

      // grille: gloss black mesh under a chrome strip
      const GRILLE = symW(W, [[C, 47.6], [45.4, 47.6, 1], [43.6, 49.4], [46.4, 56.6], [49.0, 57.6, 1], [C, 57.6]]);
      fillC(g, GRILLE, TRIM.black);
      g.save();
      g.beginPath();
      curve(g, GRILLE);
      g.clip();
      g.fillStyle = TRIM.lit;
      for (let y = 49.2, i = 0; y < 58; y += 1.5, i++) for (let x = 44 + (i % 2) * 1.6; x < 97; x += 3.2) g.fillRect(x, y, 1.6, 0.5);
      g.restore();
      inkC(g, GRILLE, 0.5);
      fillC(g, [[45.2, 47.0, 1], [94.8, 47.0, 1], [94.4, 47.9, 1], [45.6, 47.9, 1]], TRIM.chrome);
      // lower intake, front plate, DRL slats
      const INTAKE = symW(W, [[C, 62.4], [35, 62.4, 1], [32.6, 64.0], [33.8, 68.6], [36.2, 69.8, 1], [C, 69.8]]);
      fillC(g, INTAKE, TRIM.black);
      g.fillStyle = TRIM.lit;
      for (const y of [64.4, 66.4, 68.2]) g.fillRect(36, y, 68, 0.5);
      inkC(g, INTAKE, 0.45);
      plate(g, 59.6, 60.2, 20.8, 8.8);
      both([[9.8, 56.2, 1], [21.4, 57.0, 1], [22.0, 61.2, 1], [11.0, 60.8, 1]], (q) => { fillC(g, q, TRIM.black); inkC(g, q, 0.45); });
      g.fillStyle = '#eef8ff';
      g.fillRect(11, 56.9, 9.8, 0.8);
      g.fillRect(119.2, 56.9, 9.8, 0.8);
      for (const f of [(q) => q, M]) headlamp(g, f, LAMP, DRL, PROJ, AMBER);
      glint(g, 9.6, 39.6, 3.0);
    },
    glow: (g, px) => {
      bloom(g, px, 'rgba(200,228,255,1)', 7, 'rgba(225,240,255,0.5)', (g) => {
        for (const f of [(q) => q, M]) {
          g.beginPath();
          curve(g, f(LAMP));
          g.fill();
        }
        g.fillRect(11, 56.7, 9.8, 1.2);
        g.fillRect(119.2, 56.7, 9.8, 1.2);
      });
      for (const f of [(q) => q, M]) for (const [x] of f(PROJ)) lensStreak(g, x - 16, x, x + 16, 47, 0.7, 'rgba(255,255,255,0.9)', 'rgba(170,210,255,A)');
    },
  }));
}

// Tall one-box minivan, rear: big tailgate glass under a roof spoiler, tall lamps up the
// D-pillars, a chrome garnish over the plate, mirrors poking out at the sides.
function drawVan(col) {
  const W = 140, H = 118, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 4.8], [20, 5.0], [16.0, 5.8], [13.4, 8.2], [12.2, 11.0], [12.6, 13.8, 1], [C, 13.8]]);
  const BODY = symW(W, [[C, 12.6], [16, 12.6, 1], [13.2, 13.2], [11.0, 15.4], [9.8, 19], [8.8, 32], [8.0, 47], [7.2, 52.2, 1],
    [5.8, 54.8], [5.2, 62], [5.0, 78], [5.2, 90], [6.0, 96.4], [7.6, 100.6, 1], [32.4, 101.0, 1], [33.6, 102.6], [34.4, 105.4], [36.4, 106.8, 1], [C, 107.0]]);
  const GLASS = symW(W, [[C, 15.8], [22.4, 15.8, 1], [19.8, 16.4], [18.2, 18.6], [17.4, 24], [16.8, 40], [16.6, 47.6], [17.8, 49.8], [20.6, 50.4, 1], [C, 50.4]]);
  const CREST = across(W, [[0, 60, 1], [5.6, 55.4], [7.6, 53.0], [12, 52.4], [C, 52.4]]);
  const HORIZON = across(W, [[0, 67.6, 1], [5.4, 66.0], [20, 65.2], [C, 65.0]]);
  const TOPLINE = [[5.2, 62], [5.8, 54.8], [7.2, 52.2], [8.0, 47], [8.8, 32], [9.8, 19], [11.0, 15.4], [12.6, 13.0], [12.6, 11], [13.4, 8.2], [16.0, 5.8], [20, 5.0], [50, 4.8]];
  const TAIL = [[9.4, 27.2, 1], [15.0, 28.4, 1], [15.6, 48.6], [17.4, 52.8], [18.6, 66.4, 1], [6.2, 68.0, 1], [5.6, 60], [6.6, 54.6], [8.4, 46.6]];
  const LENS = [[10.6, 30.0, 1], [13.6, 30.8, 1], [14.2, 48.4], [16.0, 53.0], [16.8, 64.6, 1], [8.2, 65.6, 1], [7.8, 58.4], [8.8, 54.4], [10.0, 46.2]];
  const LED = [[11.6, 31.4], [12.4, 47.4], [13.8, 53.2], [14.6, 64.0]];
  return vehicle(W, H, 860, {
    shadow: (g) => tShadow(g, C, 114.4, 69, 3.6),
    body: (g) => {
      for (const x of [12.4, 107.6]) tTire(g, x, 92, 20, 23.4, 110.4);
      // mirrors stick out past the body: housings with the glass facing us
      for (const x of [0.4, 130.6]) {
        rrect(g, x, 30.6, 9, 10.4, 2.2, TRIM.black);
        rrect(g, x + 1.1, 31.8, 6.8, 8, 1.4, GL.mirror);
        g.fillStyle = GL.mirrorLo;
        g.fillRect(x + 1.1, 36.4, 6.8, 3.4);
        rrect(g, x, 30.6, 9, 10.4, 2.2, null, 0.5);
      }
      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 92.6], [12, 93.4], [36, 94.0], [C, 94.2], [104, 94.0], [128, 93.4], [W, 92.6]],
          [[[0, 14, 1], [10.6, 16], [9.8, 30], [9.2, 48], [7.8, 54], [7.2, 70], [7.6, 90], [9.6, 101], [0, 101, 1]],
            M([[0, 14, 1], [10.6, 16], [9.8, 30], [9.2, 48], [7.8, 54], [7.2, 70], [7.6, 90], [9.6, 101], [0, 101, 1]])],
          []);
        // the upper body is vertical: flat paint with a band of sky down each pillar
        fillC(g, [[0, 0, 1], [W, 0, 1], [W, 52.4, 1], [0, 52.4, 1]], p.face);
        both([[9.6, 16, 1], [12.2, 16, 1], [11.0, 51.8, 1], [8.0, 51.8, 1]], (q) => fillC(g, q, p.sky));
        fillC(g, [[0, 52.4, 1], [W, 52.4, 1], [W, 55.6, 1], [0, 55.6, 1]], p.sky);
        g.globalAlpha = 0.4;
        inkC(g, [[19.2, 51.4, 1], [20.2, 79.6, 1], [119.8, 79.6, 1], [120.8, 51.4, 1]], 0.4, false);
        g.globalAlpha = 1;
      });
      both([[5.2, 90], [6.0, 96.4], [7.6, 100.6, 1], [32.4, 101.0, 1]], (q) => inkC(g, q, 0.5, false));
      // roof seen from above, with rails, then the spoiler over the glass
      fillC(g, ROOF, p.top);
      fillC(g, [[28, 5.4, 1], [60, 5.2, 1], [56, 12.8, 1], [22, 13.0, 1]], p.hi);
      for (const x of [16.4, 120.4]) {
        rrect(g, x, 3.4, 3.2, 10.2, 1.2, TRIM.black);
        g.fillStyle = TRIM.hi;
        g.fillRect(x + 0.7, 3.8, 0.8, 9.4);
      }
      inkC(g, ROOF, 0.5);
      fillC(g, GLASS, GL.tint);
      clipTo(g, GLASS, () => {
        g.fillStyle = '#110e1b';
        g.fillRect(16, 44.8, 108, 6); // rear seat squab and boot floor
        for (const x of [30, 64.4, 98.8]) rrect(g, x, 30.4, 11.2, 9.6, 3.4, GL.inner);
        for (const x of [37, 91]) rrect(g, x, 22.4, 12, 7.6, 3, '#26223c');
        fillC(g, [[16, 15, 1], [124, 15, 1], [124, 21.6, 1], [16, 24.4, 1]], 'rgba(150,162,224,0.16)');
        fillC(g, [[28, 15, 1], [56, 15, 1], [36, 51, 1], [14, 51, 1]], GL.sky);
        fillC(g, [[62, 15, 1], [67, 15, 1], [47, 51, 1], [42, 51, 1]], GL.streak);
        fillC(g, [[100, 15, 1], [103, 15, 1], [83, 51, 1], [80, 51, 1]], 'rgba(228,234,255,0.16)');
      });
      inkC(g, GLASS, 0.5);
      // rear wiper, parked
      inkC(g, [[70, 48.6], [40, 47.4]], 1.1, false, TRIM.black);
      inkC(g, [[66, 47.6], [33, 46.4]], 0.6, false, TRIM.hi);
      g.fillStyle = TRIM.black;
      g.beginPath();
      g.arc(70, 48.6, 1.3, 0, TAU);
      g.fill();
      // roof spoiler with the third brake light
      const SPOILER = [[15.4, 12.0, 1], [124.6, 12.0, 1], [123.6, 15.8, 1], [16.4, 15.8, 1]];
      fillC(g, SPOILER, p.face);
      fillC(g, [[15.4, 12.0, 1], [124.6, 12.0, 1], [124.2, 13.4, 1], [15.8, 13.4, 1]], p.top);
      inkC(g, SPOILER, 0.5);
      rrect(g, 54, 14.0, 32, 1.3, 0.5, '#3c0814');
      g.fillStyle = '#ff3a50';
      g.fillRect(55, 14.4, 30, 0.5);
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[24, 52.6, 1], [50, 52.4], [80, 52.5, 1], [50, 53.0]], p.spec);
      fillC(g, [[22, 12.2, 1], [44, 12.0], [64, 12.1, 1], [44, 12.6]], p.spec);
      fillC(g, [[10.4, 18, 1], [11.2, 18, 1], [10.2, 50, 1], [9.4, 50, 1]], p.spec);

      // tall lamps up the D-pillars
      for (const f of [(q) => q, M]) {
        fillC(g, f(TAIL), '#3c0814');
        fillC(g, f(LENS), '#8a1428');
        fillC(g, f([[8.6, 56.8, 1], [15.6, 56.0, 1], [15.9, 59.4, 1], [8.4, 60.0, 1]]), '#cfc7de'); // reversing lamp
        inkC(g, f(LED), 1.0, false, '#ff4a5e');
        inkC(g, f([[9.0, 63.6], [15.8, 62.8]]), 0.9, false, '#ff4a5e');
        inkC(g, f(TAIL), 0.6);
      }
      // chrome garnish, handle, plate
      chromeBar(g, 22, 53.4, 96, 3.6, 1.4);
      rrect(g, 61, 58.6, 18, 2.2, 0.9, TRIM.black);
      rrect(g, 55.4, 61.6, 29.2, 13.2, 2, p.deep);
      plate(g, 57.6, 62.8, 24.8, 10.8);
      // bumper: crease, reflectors, black lower section with a rear fog lamp
      inkC(g, [[8, 84.4], [40, 84.0], [C, 83.9], [100, 84.0], [132, 84.4]], 0.5, false, p.deep);
      inkC(g, [[10, 83.4], [40, 83.0], [C, 82.9]], 0.6, false, p.spec);
      for (const x of [8.4, 123.2]) rrect(g, x, 88.4, 8.4, 1.8, 0.6, '#7a1022', 0.35);
      const LOW = symW(W, [[C, 94.8], [36, 94.8, 1], [33.6, 96.2], [34.2, 105.0], [36.4, 106.8, 1], [C, 106.8]]);
      fillC(g, LOW, TRIM.black);
      g.fillStyle = TRIM.hi;
      g.fillRect(36, 95.0, 68, 0.5);
      g.fillStyle = TRIM.lit;
      for (let x = 40; x < 100; x += 2.4) g.fillRect(x, 97.4, 1.2, 0.5); // step pad
      inkC(g, LOW, 0.45);
      rrect(g, 66.6, 100.6, 6.8, 2.6, 0.8, '#5e0e20', 0.35);
      glint(g, 13.2, 13.4, 3.0);
    },
    glow: (g, px) => bloom(g, px, 'rgba(255,40,64,0.85)', 4, 'rgba(255,60,80,0.34)', (g) => {
      fillShapes(g, [LENS, M(LENS)]);
      g.fillRect(55, 14.1, 30, 1.0);
    }),
  });
}

// Minivan, front: huge raked windscreen, short bonnet, chrome-barred grille between swept lamps.
function drawVanFront(col) {
  const W = 140, H = 118, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 4.0], [22, 4.2], [17.4, 5.2], [14.6, 7.6], [13.0, 12], [10.2, 30], [8.4, 46], [7.6, 52.6, 1], [C, 52.6]]);
  const GLASS = symW(W, [[C, 9.0], [24.6, 9.2], [21.2, 10.2], [19.0, 13.0], [16.4, 28], [14.2, 44], [13.8, 48.6], [15.6, 50.4, 1], [C, 50.4]]);
  const BODY = symW(W, [[C, 50.0], [14, 50.0, 1], [9.6, 51.6], [6.8, 54.6], [5.4, 59], [5.0, 70], [5.0, 82], [5.2, 90], [6.0, 96.4],
    [7.6, 100.6, 1], [32.4, 101.0, 1], [33.6, 102.6], [34.4, 105.4], [36.4, 106.8, 1], [C, 107.0]]);
  const CREST = across(W, [[0, 66, 1], [5.2, 62.4], [8.4, 60.6], [16, 60.0], [40, 60.2], [C, 61.6]]);
  const HORIZON = across(W, [[0, 86.4, 1], [5.4, 84.8], [20, 84.0], [C, 83.8]]);
  const TOPLINE = [[5.0, 70], [5.4, 59], [6.8, 54.6], [9.6, 51.6], [8.4, 46], [10.2, 30], [13.0, 12], [14.6, 7.6], [17.4, 5.2], [22, 4.2], [50, 4.0]];
  const LAMP = [[6.4, 63.4, 1], [12, 61.6], [26, 61.4], [40.6, 62.2, 1], [39.0, 67.4, 1], [26, 68.4], [14, 69.8], [7.0, 71.4, 1]];
  const DRL = [[7.8, 63.8], [12.4, 62.6], [26, 62.4], [39.4, 63.0]];
  const AMBER = [[7.4, 65.6, 1], [12.4, 64.8, 1], [12.4, 69.4, 1], [7.6, 70.2, 1]];
  const PROJ = [[24.6, 65.6, 1.7], [32.4, 65.4, 1.7]];
  return headlit(W, H, LAMP, vehicle(W, H, 860, {
    shadow: (g) => tShadow(g, C, 114.4, 69, 3.6),
    body: (g) => {
      for (const x of [12.4, 107.6]) tTire(g, x, 92, 20, 23.4, 110.4);
      // mirrors: housings and LED repeaters, on short arms
      for (const x of [0.2, 129.8]) {
        g.fillStyle = TRIM.black;
        g.fillRect(x < C ? x + 8 : x - 4, 44.6, 6, 2.6);
        rrect(g, x, 38.0, 10, 11.6, 2.4, p.face);
        g.fillStyle = p.top;
        g.fillRect(x + 1.2, 38.2, 7.6, 2);
        g.fillStyle = '#ffcf7a';
        g.fillRect(x + 1.6, 46.6, 6.8, 0.8);
        rrect(g, x, 38.0, 10, 11.6, 2.4, null, 0.5);
      }
      fillC(g, ROOF, p.top);
      both([[17.4, 5.2], [14.6, 7.6], [13.0, 12], [10.2, 30], [8.4, 46], [7.6, 52.6, 1], [12.6, 52.6, 1], [13.6, 46], [15.4, 30], [17.8, 13.4], [19.2, 9.4]], (q) => fillC(g, q, p.face));
      for (const x of [17.6, 119.2]) {
        rrect(g, x, 2.6, 3.2, 7.4, 1.2, TRIM.black);
        g.fillStyle = TRIM.hi;
        g.fillRect(x + 0.7, 3.0, 0.8, 6.6);
      }
      windscreen(g, GLASS, 14, 126, 9, 50.4, 98);
      rrect(g, 64.2, 10.4, 11.6, 4.4, 1.5, '#15121f', 0.35);
      inkC(g, [[24, 49.6], [44, 48.8], [66, 48.4]], 1.0, false, TRIM.black);
      inkC(g, [[74, 49.6], [94, 48.8], [116, 48.4]], 1.0, false, TRIM.black);

      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 93.2], [12, 94.0], [36, 94.6], [C, 94.8], [104, 94.6], [128, 94.0], [W, 93.2]],
          [[[0, 54, 1], [6.6, 57], [7.0, 66], [7.2, 80], [7.6, 90], [9.6, 101], [0, 101, 1]], M([[0, 54, 1], [6.6, 57], [7.0, 66], [7.2, 80], [7.6, 90], [9.6, 101], [0, 101, 1]])],
          [[[30, 50.2, 1], [58, 50.2, 1], [52, 60.2, 1], [20, 60.0, 1]], [[62, 50.2, 1], [66.4, 50.2, 1], [62, 61.0, 1], [57.6, 60.8, 1]]]);
      });
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[8.0, 61.6, 1], [16, 60.2], [30, 60.0], [42, 60.4, 1], [30, 60.6], [16, 60.9]], p.spec);
      fillC(g, [[30, 7.4, 1], [50, 7.0], [70, 7.1, 1], [50, 7.6]], p.spec);
      both([[5.2, 90], [6.0, 96.4], [7.6, 100.6, 1], [32.4, 101.0, 1]], (q) => inkC(g, q, 0.5, false));

      // grille: three chrome bars on black between the lamps
      const GRILLE = symW(W, [[C, 63.0], [42.6, 63.0, 1], [41.0, 65.0], [43.6, 79.2], [46.4, 80.6, 1], [C, 80.6]]);
      fillC(g, GRILLE, TRIM.black);
      mesh(g, GRILLE, 40, 64, 100, 81, 1.6, TRIM.lit);
      clipTo(g, GRILLE, () => { for (const y of [65.6, 70.6, 75.6]) chromeBar(g, 38, y, 64, 2.8, 0.6, 0.35); });
      inkC(g, GRILLE, 0.55);
      for (const f of [(q) => q, M]) headlamp(g, f, LAMP, DRL, PROJ, AMBER);
      // bumper: lower intake, round fog lamps with LED rings, plate
      inkC(g, [[8, 82.2], [40, 81.8], [C, 81.7], [100, 81.8], [132, 82.2]], 0.5, false, p.deep);
      inkC(g, [[10, 81.2], [40, 80.8], [C, 80.7]], 0.6, false, p.spec);
      const INTAKE = symW(W, [[C, 92.6], [36, 92.6, 1], [33.6, 94.2], [34.4, 104.4], [36.6, 106.2, 1], [C, 106.2]]);
      fillC(g, INTAKE, TRIM.black);
      g.fillStyle = TRIM.lit;
      for (const y of [95.4, 98.4, 101.4, 104.0]) g.fillRect(36, y, 68, 0.5);
      inkC(g, INTAKE, 0.45);
      plate(g, 58.0, 86.2, 24, 10.4);
      for (const x of [17.4, 122.6]) {
        g.fillStyle = TRIM.black;
        g.beginPath();
        g.arc(x, 92.2, 4.4, 0, TAU);
        g.fill();
        g.strokeStyle = '#eef8ff';
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(x, 92.2, 3.2, 0, TAU);
        g.stroke();
        g.fillStyle = '#dfe9ff';
        g.beginPath();
        g.arc(x, 92.2, 1.6, 0, TAU);
        g.fill();
        g.strokeStyle = CAR.ink;
        g.lineWidth = 0.45;
        g.beginPath();
        g.arc(x, 92.2, 4.4, 0, TAU);
        g.stroke();
      }
      glint(g, 9.0, 57.4, 3.0);
    },
    glow: (g, px) => {
      bloom(g, px, 'rgba(200,228,255,1)', 7, 'rgba(225,240,255,0.5)', (g) => {
        fillShapes(g, [LAMP, M(LAMP)]);
        for (const x of [17.4, 122.6]) {
          g.beginPath();
          g.arc(x, 92.2, 3.6, 0, TAU);
          g.fill();
        }
      });
      for (const f of [(q) => q, M]) for (const [x] of f(PROJ)) lensStreak(g, x - 18, x, x + 18, 65.5, 0.8, 'rgba(255,255,255,0.9)', 'rgba(170,210,255,A)');
    },
  }));
}

// Low mid-engined sports car, rear: flying buttresses either side of a louvred engine cover,
// wide hips, blade tail lamps, an open mesh tail, a big diffuser and four tips.
function drawSport(col) {
  const W = 140, H = 66, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 3.2], [52.4, 3.4], [48.8, 4.4], [45.8, 7.4], [41.8, 11.8], [37.0, 16.0], [31.0, 19.6], [25.0, 21.8, 1], [C, 21.8]]);
  const GLASS = symW(W, [[C, 7.4], [53.4, 7.4], [50.8, 8.2], [48.6, 10.8], [47.4, 14.0], [48.2, 15.2, 1], [C, 15.2]]);
  const DECK = [[49.0, 15.0, 1], [91.0, 15.0, 1], [97.2, 23.6, 1], [42.8, 23.6, 1]];
  const BODY = symW(W, [[C, 23.2], [41, 23.2, 1], [33, 21.4], [23, 20.4], [13.4, 21.4], [7.6, 24.2], [4.4, 28.2], [2.8, 33], [2.6, 38.4],
    [3.2, 43.2], [4.6, 47.4], [6.4, 50.6, 1], [31, 51.2, 1], [32.6, 52.6], [33.6, 55.4], [35.4, 57.0, 1], [C, 57.2]]);
  const CREST = across(W, [[0, 36, 1], [2.8, 33.0], [4.8, 28.6], [9.4, 25.8], [18, 25.0], [32, 25.8], [46, 26.8], [C, 27.0]]);
  const HORIZON = across(W, [[0, 42.2, 1], [3.4, 41.0], [20, 40.4], [C, 40.3]]);
  const TOPLINE = [[2.7, 40], [3.0, 32], [4.4, 28.2], [7.6, 24.2], [13.4, 21.4], [23, 20.4], [31.0, 19.6], [37.0, 16.0], [41.8, 11.8], [45.8, 7.4], [48.8, 4.4], [52.4, 3.4], [62, 3.2]];
  const LAMP = [[4.4, 30.4, 1], [8.8, 27.8], [30, 27.6], [50, 28.0, 1], [50, 29.6, 1], [30, 29.4], [13, 30.0], [8.6, 34.0, 1]];
  const LED = [[7.0, 31.4], [9.6, 28.8], [30, 28.5], [49, 28.8]];
  const MESH = [[20.6, 31.8, 1], [119.4, 31.8, 1], [117.6, 42.8, 1], [22.4, 42.8, 1]];
  const DIFF = symW(W, [[C, 45.4], [36.8, 45.4, 1], [34.2, 46.6], [34.6, 55.6], [36.6, 57.0, 1], [C, 57.0]]);
  return vehicle(W, H, 820, {
    shadow: (g) => tShadow(g, C, 63.2, 69, 2.8),
    body: (g) => {
      for (const x of [7, 109]) tTire(g, x, 43.4, 24, 20, 59.4);
      for (const x of [19.4, 108.6]) {
        g.fillStyle = p.side;
        g.fillRect(x < C ? x + 10 : x - 2, 16.0, 4, 2);
        rrect(g, x, 13.4, 12, 4.8, 1.8, p.face);
        rrect(g, x + 1, 14.3, 10, 3, 1, GL.mirror);
        g.fillStyle = GL.mirrorLo;
        g.fillRect(x + 1, 15.8, 10, 1.4);
        rrect(g, x, 13.4, 12, 4.8, 1.8, null, 0.5);
      }
      // cabin and buttresses, then the near-vertical rear glass
      fillC(g, ROOF, p.top);
      both([[45.8, 7.4], [41.8, 11.8], [37.0, 16.0], [31.0, 19.6], [25.0, 21.8, 1], [31.6, 21.8, 1], [37.4, 18.0], [42.4, 13.6], [46.4, 9.2]], (q) => fillC(g, q, p.face));
      fillC(g, GLASS, GL.tint);
      clipTo(g, GLASS, () => {
        for (const x of [55, 77]) rrect(g, x, 9.6, 8, 6, 2.4, GL.inner);
        fillC(g, [[50, 7, 1], [62, 7, 1], [56, 16, 1], [44, 16, 1]], GL.sky);
        fillC(g, [[66, 7, 1], [69, 7, 1], [63, 16, 1], [60, 16, 1]], GL.streak);
      });
      inkC(g, GLASS, 0.5);
      // louvred engine cover between the buttresses
      fillC(g, DECK, p.top);
      clipTo(g, DECK, () => {
        for (let y = 16.6; y < 23; y += 1.7) {
          g.fillStyle = TRIM.black;
          g.fillRect(40, y, 60, 0.95);
          g.fillStyle = p.hi;
          g.fillRect(40, y + 0.95, 60, 0.35);
        }
        g.fillStyle = p.top;
        g.fillRect(69.2, 15, 1.6, 9); // spine
      });
      inkC(g, DECK, 0.5);
      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 46.6], [12, 47.2], [36, 47.6], [C, 47.8], [104, 47.6], [128, 47.2], [W, 46.6]],
          [[[0, 26, 1], [3.8, 30], [4.6, 36], [5.0, 42], [6.4, 48], [8.2, 52], [0, 52, 1]], M([[0, 26, 1], [3.8, 30], [4.6, 36], [5.0, 42], [6.4, 48], [8.2, 52], [0, 52, 1]])],
          [[[12, 21.2, 1], [26, 20.6, 1], [22, 25.0, 1], [9, 25.8, 1]]]);
        inkC(g, CREST.slice(4, -4), 0.6, false, p.deep); // ducktail edge
      });
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[6.6, 27.4, 1], [12, 25.4], [22, 24.9], [34, 25.8, 1], [22, 25.6], [12, 26.2]], p.spec);
      fillC(g, [[46, 26.6, 1], [60, 26.7], [80, 26.7, 1], [60, 27.2]], p.spec);
      fillC(g, [[54, 6.6, 1], [64, 6.3], [74, 6.4, 1], [64, 6.9]], p.spec);
      both([[3.2, 43.2], [4.6, 47.4], [6.4, 50.6, 1], [31, 51.2, 1]], (q) => inkC(g, q, 0.5, false));

      // open tail: honeycomb mesh with the plate, vents at the corners
      fillC(g, MESH, TRIM.black);
      mesh(g, MESH, 21, 32.6, 119, 43, 1.5, TRIM.lit);
      inkC(g, MESH, 0.5);
      plate(g, 59, 33.0, 22, 8.6);
      both([[5.0, 37.0, 1], [17.0, 36.2, 1], [17.6, 43.6, 1], [6.0, 44.2, 1]], (q) => {
        fillC(g, q, TRIM.black);
        clipTo(g, q, () => {
          g.fillStyle = TRIM.hi;
          for (let y = 38; y < 44; y += 1.6) g.fillRect(0, y, W, 0.45);
        });
        inkC(g, q, 0.45);
      });
      // blade lamps joined by a thin light bar
      rrect(g, 49, 27.9, 42, 1.4, 0.5, '#3c0814');
      g.fillStyle = '#ff3a50';
      g.fillRect(50, 28.35, 40, 0.5);
      for (const f of [(q) => q, M]) {
        fillC(g, f(LAMP), '#4a0a18');
        inkC(g, f(LED), 1.0, false, '#ff4a5e');
        inkC(g, f(LAMP), 0.55);
      }
      // diffuser with strakes, four tips and a rain light
      fillC(g, DIFF, TRIM.black);
      for (const x of [41, 48.4, 90.6, 98]) {
        g.fillStyle = TRIM.hi;
        g.fillRect(x, 45.8, 0.7, 10.8);
        g.fillStyle = '#0b0910';
        g.fillRect(x + 0.7, 45.8, 0.5, 10.8);
      }
      g.fillStyle = TRIM.hi;
      g.fillRect(37, 45.6, 66, 0.5);
      inkC(g, DIFF, 0.45);
      for (const x of [58.8, 65.0, 75.0, 81.2]) {
        g.fillStyle = TRIM.chrome;
        g.beginPath();
        g.arc(x, 50.4, 2.7, 0, TAU);
        g.fill();
        g.fillStyle = TRIM.chromeLo;
        g.beginPath();
        g.arc(x, 50.4, 2.7, 0.15 * Math.PI, 0.85 * Math.PI);
        g.fill();
        g.fillStyle = '#0c0a12';
        g.beginPath();
        g.arc(x, 50.6, 1.8, 0, TAU);
        g.fill();
        g.strokeStyle = CAR.ink;
        g.lineWidth = 0.45;
        g.beginPath();
        g.arc(x, 50.4, 2.7, 0, TAU);
        g.stroke();
      }
      rrect(g, 67.8, 54.0, 4.4, 2.0, 0.6, '#5e0e20', 0.35);
      glint(g, 9.4, 24.6, 3.0);
    },
    glow: (g, px) => bloom(g, px, 'rgba(255,40,64,0.9)', 4, 'rgba(255,60,80,0.36)', (g) => {
      fillShapes(g, [LAMP, M(LAMP)]);
      g.fillRect(50, 28.0, 40, 1.1);
    }),
  });
}

// Sports car, front: low V-nose between raised wings, thin angular lamps with a DRL fang,
// big corner intakes and a splitter.
function drawSportFront(col) {
  const W = 140, H = 66, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const ROOF = symW(W, [[C, 2.8], [51.6, 3.0], [48.2, 4.0], [45.4, 6.6], [41.0, 12.6], [36.6, 19.4], [34.4, 23.0], [33.0, 25.0, 1], [C, 25.0]]);
  const GLASS = symW(W, [[C, 6.2], [52.4, 6.4], [49.6, 7.2], [47.0, 9.8], [42.6, 15.8], [38.8, 21.6], [38.2, 23.6], [40.2, 24.4, 1], [C, 24.4]]);
  const BODY = symW(W, [[C, 24.2], [41, 24.2, 1], [34, 22.8], [24, 21.8], [14, 22.6], [8, 25.2], [4.6, 29.0], [3.0, 33.6], [2.8, 38.6],
    [3.4, 43.4], [4.8, 47.4], [6.4, 50.6, 1], [31, 51.2, 1], [32.6, 52.6], [33.6, 55.4], [35.4, 57.0, 1], [C, 57.2]]);
  const CREST = across(W, [[0, 40, 1], [3.0, 35.4], [5.6, 30.8], [10, 28.6], [20, 28.4], [34, 29.8], [50, 32.4], [C, 33.4]]);
  const HORIZON = across(W, [[0, 45.0, 1], [3.6, 43.6], [20, 43.0], [C, 42.8]]);
  const TOPLINE = [[2.9, 40], [3.0, 33.6], [4.6, 29.0], [8, 25.2], [14, 22.6], [24, 21.8], [34, 22.8], [34.4, 23.0], [36.6, 19.4], [41.0, 12.6], [45.4, 6.6], [48.2, 4.0], [51.6, 3.0], [62, 2.8]];
  const LAMP = [[5.0, 31.8, 1], [10.4, 29.6], [22, 29.8], [34.4, 31.8, 1], [33.0, 34.2, 1], [21, 33.2], [10, 33.4], [6.0, 35.4, 1]];
  const DRL = [[6.6, 32.2], [10.6, 30.6], [22, 30.8], [33.4, 32.4]];
  const FANG = [[33.4, 32.6], [32.0, 37.6]];
  const PROJ = [[17.4, 31.9, 1.1], [22.4, 32.0, 1.1], [27.4, 32.3, 1.1]];
  const SIDE = [[4.6, 38.4, 1], [12, 36.8], [30.4, 37.4], [36.4, 40.4, 1], [34.6, 48.4, 1], [8.4, 48.0, 1]];
  const CENTRE = [[41.6, 40.8, 1], [98.4, 40.8, 1], [96.4, 48.6, 1], [43.6, 48.6, 1]];
  return headlit(W, H, LAMP, vehicle(W, H, 820, {
    shadow: (g) => tShadow(g, C, 63.2, 69, 2.8),
    body: (g) => {
      for (const x of [7, 109]) tTire(g, x, 43.4, 24, 20, 59.4);
      for (const x of [18.6, 109.4]) {
        g.fillStyle = p.side;
        g.fillRect(x < C ? x + 10 : x - 2, 17.6, 4, 2);
        rrect(g, x, 15.0, 12, 4.8, 1.8, p.face);
        g.fillStyle = p.top;
        g.fillRect(x + 1, 15.2, 10, 1.4);
        g.fillStyle = '#ffcf7a';
        g.fillRect(x + 2, 18.0, 8, 0.6);
        rrect(g, x, 15.0, 12, 4.8, 1.8, null, 0.5);
      }
      fillC(g, ROOF, p.top);
      both([[45.4, 6.6], [41.0, 12.6], [36.6, 19.4], [34.4, 23.0], [33.0, 25.0, 1], [37.0, 25.0, 1], [38.6, 21.2], [42.6, 14.6], [46.8, 8.6]], (q) => fillC(g, q, p.face));
      windscreen(g, GLASS, 38, 102, 6.2, 24.4, 82);
      inkC(g, [[48, 24.0], [62, 23.4], [80, 23.0]], 0.9, false, TRIM.black); // single wiper
      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 47.0], [12, 47.6], [36, 48.0], [C, 48.2], [104, 48.0], [128, 47.6], [W, 47.0]],
          [[[0, 27, 1], [4.2, 31], [4.8, 37], [5.2, 43], [6.6, 48], [8.2, 52], [0, 52, 1]], M([[0, 27, 1], [4.2, 31], [4.8, 37], [5.2, 43], [6.6, 48], [8.2, 52], [0, 52, 1]])],
          [[[12, 22.4, 1], [26, 22.0, 1], [22, 28.4, 1], [8, 28.8, 1]], [[44, 24.4, 1], [58, 24.4, 1], [56, 31.6, 1], [44, 30.6, 1]]]);
        both([[40, 24.4], [50, 29.0], [60, 32.6]], (q) => inkC(g, q, 0.45, false, p.deep));
      });
      rimLight(g, [BODY, ROOF], TOPLINE, M, p);
      fillC(g, [[6.8, 30.0, 1], [12, 28.0], [22, 27.9], [32, 29.0, 1], [22, 28.6], [12, 28.8]], p.spec);
      fillC(g, [[40.6, 24.8, 1], [50, 29.0], [58.8, 32.0, 1], [49.6, 29.7]], p.spec);
      fillC(g, [[54, 5.4, 1], [64, 5.1], [74, 5.2, 1], [64, 5.7]], p.spec);
      both([[3.4, 43.4], [4.8, 47.4], [6.4, 50.6, 1], [31, 51.2, 1]], (q) => inkC(g, q, 0.5, false));
      // bonnet vents
      both([[47.6, 26.0, 1], [60.4, 27.6, 1], [59.8, 30.0, 1], [47.2, 28.4, 1]], (q) => {
        fillC(g, q, TRIM.black);
        clipTo(g, q, () => {
          g.fillStyle = p.side;
          for (let x = 48; x < 92; x += 2.2) g.fillRect(x, 25, 0.7, 7);
        });
        inkC(g, q, 0.45);
      });
      // intakes and splitter
      both(SIDE, (q) => {
        fillC(g, q, TRIM.black);
        clipTo(g, q, () => {
          g.fillStyle = TRIM.lit;
          for (let y = 39.4; y < 48; y += 2) g.fillRect(0, y, W, 0.6);
        });
        inkC(g, q, 0.5);
      });
      fillC(g, CENTRE, TRIM.black);
      mesh(g, CENTRE, 42, 41.6, 98, 49, 1.5, TRIM.lit);
      inkC(g, CENTRE, 0.5);
      const SPLIT = [[7.6, 51.0, 1], [132.4, 51.0, 1], [129.4, 54.6, 1], [10.6, 54.6, 1]];
      fillC(g, SPLIT, TRIM.black);
      g.fillStyle = TRIM.hi;
      g.fillRect(9, 51.2, 122, 0.6);
      inkC(g, SPLIT, 0.45);
      for (const f of [(q) => q, M]) {
        fillC(g, f(LAMP), '#24222f');
        for (const [x, y, r] of PROJ) {
          const [[cx, cy]] = f([[x, y]]);
          rrect(g, cx - r, cy - r, r * 2, r * 2, 0.4, '#eaf4ff');
        }
        inkC(g, f(DRL), 1.0, false, '#f4fbff');
        inkC(g, f(FANG), 0.9, false, '#f4fbff');
        inkC(g, f(LAMP), 0.55);
      }
      glint(g, 8.8, 26.8, 2.8);
    },
    glow: (g, px) => {
      bloom(g, px, 'rgba(200,228,255,1)', 6.5, 'rgba(225,240,255,0.5)', (g) => {
        fillShapes(g, [LAMP, M(LAMP)]);
        for (const f of [(q) => q, M]) {
          const [[a, b], [c, d]] = f(FANG);
          g.fillRect(Math.min(a, c) - 0.5, b, Math.abs(c - a) + 1, d - b);
        }
      });
      for (const f of [(q) => q, M]) for (const [x] of f(PROJ.slice(1, 2))) lensStreak(g, x - 16, x, x + 16, 32, 0.7, 'rgba(255,255,255,0.9)', 'rgba(170,210,255,A)');
    },
  }));
}

// All-terrain tyre: chunkier tread blocks than tTire.
function atTire(g, x, y, w, h, lit) {
  tTire(g, x, y, w, h, lit, 4);
  g.fillStyle = '#0f0d14';
  for (let yy = y + 2; yy < y + h - 2; yy += 3.2) {
    g.fillRect(x + w * 0.2, yy, w * 0.12, 1.2);
    g.fillRect(x + w * 0.62, yy + 1.6, w * 0.12, 1.2);
  }
}

// Full-size pickup, rear: cab with a sliding rear window, the bed seen from above, a tall
// tailgate with vertical lamps at the corners, a chrome step bumper, hitch and spare.
function drawPickup(col) {
  const W = 140, H = 92, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const CAB = symW(W, [[C, 6.0], [30.4, 6.2], [26.8, 7.2], [24.8, 9.6], [23.6, 14], [22.8, 26], [22.6, 31.4, 1], [C, 31.4]]);
  const GLASS = symW(W, [[C, 12.0], [31.0, 12.0, 1], [29.0, 13.0], [28.0, 15.0], [27.6, 26.0], [28.6, 27.8], [30.8, 28.2, 1], [C, 28.2]]);
  const BODY = symW(W, [[C, 41.0], [15.4, 41.0, 1], [15.4, 30.2, 1], [6.6, 30.2, 1], [5.2, 31.4], [4.6, 35], [4.4, 48], [4.4, 62], [4.8, 66.4, 1], [C, 66.4]]);
  const CREST = across(W, [[0, 43.4, 1], [4.6, 42.4], [6.6, 41.2], [15.4, 41.0], [C, 41.0]]);
  const HORIZON = across(W, [[0, 53.4, 1], [4.6, 52.8], [20, 52.4], [C, 52.3]]);
  const TOPLINE = [[4.4, 48], [4.6, 35], [5.2, 31.4], [6.6, 30.2], [15.4, 30.2]];
  const CABLINE = [[22.7, 28], [23.6, 14], [24.8, 9.6], [26.8, 7.2], [30.4, 6.2], [50, 6.0]];
  const TAIL = [[5.0, 42.8, 1], [14.6, 42.8, 1], [14.8, 62.4, 1], [5.0, 62.6, 1]];
  const LENS = [[6.4, 44.2, 1], [13.4, 44.2, 1], [13.4, 61.0, 1], [6.4, 61.2, 1]];
  const LED = [[12.4, 45.6], [7.6, 45.6], [7.4, 59.8], [12.4, 59.8]];
  return vehicle(W, H, 860, {
    shadow: (g) => tShadow(g, C, 88.6, 69, 3.4),
    body: (g) => {
      for (const x of [10, 108]) atTire(g, x, 63, 22, 26.6, 85);
      // underneath: dark, with the spare tyre slung under the bed
      fillC(g, [[30, 70, 1], [110, 70, 1], [110, 82.6, 1], [30, 82.6, 1]], '#15121c');
      rrect(g, 46, 75.8, 48, 6.2, 3, '#1f1c26');
      g.fillStyle = '#0f0d14';
      for (let x = 49; x < 92; x += 3) g.fillRect(x, 76.4, 1.2, 5);
      // towing mirrors stick out past the bed: housings with the glass facing us
      for (const x of [-0.8, 131.4]) {
        g.fillStyle = TRIM.black;
        g.fillRect(x < C ? x + 8 : x - 13.6, 24.6, 15, 2.2);
        rrect(g, x, 17.0, 9.4, 13, 2, TRIM.black);
        rrect(g, x + 1.2, 18.2, 7, 10.6, 1.4, GL.mirror);
        g.fillStyle = GL.mirrorLo;
        g.fillRect(x + 1.2, 23.6, 7, 5.2);
        rrect(g, x, 17.0, 9.4, 13, 2, null, 0.5);
      }
      // cab: roof on top, the rest faces us
      fillC(g, CAB, p.face);
      clipTo(g, CAB, () => {
        fillC(g, [[0, 0, 1], [W, 0, 1], [W, 10.8, 1], [0, 10.8, 1]], p.top);
        fillC(g, [[32, 6.2, 1], [58, 6.0, 1], [54, 10.8, 1], [28, 10.8, 1]], p.hi);
        g.globalCompositeOperation = 'multiply';
        both([[0, 8, 1], [25.6, 10], [24.4, 20], [24.0, 32], [0, 32, 1]], (q) => fillC(g, q, CAR.shade));
        g.globalCompositeOperation = 'source-over';
      });
      inkC(g, CAB, 0.5);
      fillC(g, GLASS, GL.tint);
      clipTo(g, GLASS, () => {
        for (const x of [36, 66, 94]) rrect(g, x, 18.6, 10, 8, 3, GL.inner);
        fillC(g, [[30, 11.6, 1], [52, 11.6, 1], [42, 28.6, 1], [22, 28.6, 1]], GL.sky);
        fillC(g, [[60, 11.6, 1], [64, 11.6, 1], [54, 28.6, 1], [50, 28.6, 1]], GL.streak);
        g.fillStyle = TRIM.black; // sliding centre pane frame
        g.fillRect(52.4, 11, 1.8, 18);
        g.fillRect(85.8, 11, 1.8, 18);
      });
      inkC(g, GLASS, 0.5);
      rrect(g, 52, 9.2, 36, 1.9, 0.6, '#3c0814', 0.35); // third brake light and cargo lamp
      g.fillStyle = '#ff3a50';
      g.fillRect(53, 9.85, 10, 0.6);
      g.fillRect(77, 9.85, 10, 0.6);
      g.fillStyle = '#e9e5f2';
      g.fillRect(64.4, 9.6, 11.2, 1.2);
      rimLight(g, [CAB], CABLINE, M, p);
      fillC(g, [[38, 7.4, 1], [52, 7.0], [68, 7.1, 1], [52, 7.6]], p.spec);
      // bed seen from above: front wall, liner with ribs, the inside of the sides
      fillC(g, [[15.6, 30.2, 1], [124.4, 30.2, 1], [124.4, 41.2, 1], [15.6, 41.2, 1]], '#2a2733');
      g.fillStyle = '#383443';
      for (let x = 20; x < 121; x += 4.6) g.fillRect(x, 33.6, 1.6, 7.6);
      g.fillStyle = p.side;
      g.fillRect(15.6, 30.2, 108.8, 3.4);
      g.fillStyle = p.deep;
      g.fillRect(15.6, 30.2, 2.6, 11);
      g.fillRect(121.8, 30.2, 2.6, 11);
      // bed sides and tailgate
      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 64.6], [C, 64.8], [W, 64.6]],
          [[[0, 34, 1], [5.4, 36], [5.8, 50], [6.0, 66], [0, 66, 1]], M([[0, 34, 1], [5.4, 36], [5.8, 50], [6.0, 66], [0, 66, 1]])],
          [[[6, 30.2, 1], [12, 30.2, 1], [12, 41, 1], [6, 41, 1]]]);
        g.globalAlpha = 0.45;
        both([[15.6, 43], [15.6, 66.4]], (q) => inkC(g, q, 0.4, false));
        g.globalAlpha = 1;
        // debossed panel: shadow along the top edge, light along the bottom
        inkC(g, [[22, 61.6], [22, 49.4], [118, 49.4], [118, 61.6]], 0.6, false, p.deep);
        inkC(g, [[22.4, 61.8], [117.6, 61.8]], 0.6, false, p.spec);
      });
      both(TOPLINE, (q) => inkC(g, q, 1.1, false, q[0][0] < C ? p.spec : CAR.rim));
      // tailgate cap and handle
      rrect(g, 15.4, 40.6, 109.2, 2.6, 0.6, TRIM.lit);
      g.fillStyle = TRIM.hi;
      g.fillRect(16, 40.8, 108, 0.6);
      rrect(g, 15.4, 40.6, 109.2, 2.6, 0.6, null, 0.45);
      rrect(g, 61, 44.8, 18, 3.4, 1.2, TRIM.black, 0.45);
      chromeBar(g, 62.2, 45.4, 15.6, 1.2, 0.5, 0);
      fillC(g, [[24, 43.6, 1], [52, 43.4], [80, 43.5, 1], [52, 43.9]], p.spec);
      // lamps at the bed corners
      for (const f of [(q) => q, M]) {
        fillC(g, f(TAIL), '#3c0814');
        fillC(g, f(LENS), '#8a1428');
        fillC(g, f([[6.6, 50.4, 1], [13.2, 50.4, 1], [13.2, 54.0, 1], [6.6, 54.0, 1]]), '#cfc7de');
        inkC(g, f(LED), 1.0, false, '#ff4a5e');
        inkC(g, f(TAIL), 0.6);
      }
      // chrome step bumper, plate in its notch, step pads, hitch, tailpipe
      chromeBar(g, 4.6, 66.0, 130.8, 9.6, 2.2);
      for (const x of [9.6, 108.4]) {
        rrect(g, x, 66.2, 22, 2.4, 0.6, TRIM.black);
        g.fillStyle = TRIM.hi;
        for (let k = x + 1; k < x + 21; k += 2) g.fillRect(k, 66.9, 0.8, 0.8);
      }
      rrect(g, 55.4, 66.4, 29.2, 9.6, 1.2, '#2a2836', 0.45);
      plate(g, 57.6, 67.0, 24.8, 8.4);
      rrect(g, 64.6, 75.6, 10.8, 5.6, 1, TRIM.black, 0.45);
      rrect(g, 67.2, 77.0, 5.6, 3.0, 0.6, '#0b0910');
      g.fillStyle = TRIM.chromeMid;
      g.fillRect(64.2, 78.0, 1.6, 1.0);
      rrect(g, 103, 75.6, 8.4, 3.2, 1.5, TRIM.chrome, 0.45);
      rrect(g, 104.2, 76.3, 6, 1.8, 0.9, '#0c0a12');
      glint(g, 8.0, 31.0, 3.0);
    },
    glow: (g, px) => bloom(g, px, 'rgba(255,40,64,0.85)', 4, 'rgba(255,60,80,0.34)', (g) => {
      fillShapes(g, [LENS, M(LENS)]);
      g.fillRect(53, 9.6, 34, 1.1);
    }),
  });
}

// Pickup, front: tall flat bonnet, massive chrome grille between C-shaped LED lamps, amber cab
// lamps on the roof, a chrome bumper with red tow hooks below, big towing mirrors.
function drawPickupFront(col) {
  const W = 140, H = 92, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const CAB = symW(W, [[C, 5.0], [31.4, 5.2], [27.8, 6.2], [25.6, 9.0], [22.8, 22], [21.2, 31.0], [19.8, 33.6, 1], [C, 33.6]]);
  const GLASS = symW(W, [[C, 9.6], [32.4, 9.8], [29.4, 10.8], [27.4, 13.4], [24.6, 24], [23.4, 31.0], [24.6, 32.6, 1], [C, 32.6]]);
  const BODY = symW(W, [[C, 32.4], [20, 32.4, 1], [12, 33.0], [7.4, 34.6], [5.2, 37.6], [4.4, 42], [4.2, 56], [4.4, 63.6], [5.2, 66.8, 1], [C, 66.8]]);
  const CREST = across(W, [[0, 48.6, 1], [4.4, 47.0], [7.4, 46.2], [30, 46.0], [C, 46.4]]);
  const HORIZON = across(W, [[0, 59.4, 1], [4.4, 58.8], [20, 58.4], [C, 58.3]]);
  const TOPLINE = [[4.2, 56], [4.4, 42], [5.2, 37.6], [7.4, 34.6], [12, 33.0], [20, 32.4], [21.2, 31.0], [22.8, 22], [25.6, 9.0], [27.8, 6.2], [31.4, 5.2], [50, 5.0]];
  const LAMP = [[5.6, 47.6, 1], [28.6, 47.6, 1], [28.6, 58.0, 1], [6.0, 58.6, 1]];
  const CLAMP = [[26.4, 49.0], [8.4, 49.0], [8.0, 57.0], [26.4, 56.8]];
  const PROJ = [[15.6, 53.0, 1.9], [22.0, 52.9, 1.9]];
  const GRILLE = [[30.4, 47.2, 1], [109.6, 47.2, 1], [109.6, 66.2, 1], [30.4, 66.2, 1]];
  const GIN = [[33.6, 50.2, 1], [106.4, 50.2, 1], [106.4, 63.4, 1], [33.6, 63.4, 1]];
  const CABLAMPS = [58.4, 70, 81.6];
  return headlit(W, H, LAMP, vehicle(W, H, 860, {
    shadow: (g) => tShadow(g, C, 88.6, 69, 3.4),
    body: (g) => {
      for (const x of [10, 108]) atTire(g, x, 63, 22, 26.6, 85);
      fillC(g, [[30, 70, 1], [110, 70, 1], [110, 82.6, 1], [30, 82.6, 1]], '#15121c');
      // towing mirrors on arms
      for (const x of [-1.4, 128.8]) {
        g.fillStyle = TRIM.black;
        g.fillRect(x < C ? x + 12 : x - 8.6, 26.0, 10, 2.2);
        rrect(g, x, 19.6, 12.6, 13.8, 2.2, TRIM.black);
        g.fillStyle = TRIM.lit;
        g.fillRect(x + 1.2, 20.2, 10.2, 1.6);
        g.fillStyle = '#ffb347';
        g.fillRect(x + 1.6, 30.2, 9.4, 0.9);
        rrect(g, x, 19.6, 12.6, 13.8, 2.2, null, 0.5);
      }
      fillC(g, CAB, p.top);
      both([[27.8, 6.2], [25.6, 9.0], [22.8, 22], [21.2, 31.0], [19.8, 33.6, 1], [24.2, 33.6, 1], [25.2, 29.6], [27.4, 20], [29.6, 10.4]], (q) => fillC(g, q, p.face));
      windscreen(g, GLASS, 23, 117, 9.6, 32.6, 94);
      rrect(g, 64.4, 11.0, 11.2, 3.8, 1.4, '#15121f', 0.35);
      inkC(g, [[30, 31.8], [48, 31.2], [66, 30.9]], 0.9, false, TRIM.black);
      inkC(g, [[74, 31.8], [92, 31.2], [110, 30.9]], 0.9, false, TRIM.black);
      for (const x of CABLAMPS) rrect(g, x - 2.4, 5.8, 4.8, 2.0, 0.8, '#ffb02e', 0.4);

      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 64.6], [C, 64.8], [W, 64.6]],
          [[[0, 36, 1], [5.6, 38], [5.8, 50], [6.0, 67], [0, 67, 1]], M([[0, 36, 1], [5.6, 38], [5.8, 50], [6.0, 67], [0, 67, 1]])],
          [[[30, 32.6, 1], [54, 32.6, 1], [50, 46.0, 1], [22, 46.0, 1]], [[58, 32.6, 1], [62, 32.6, 1], [60, 46.4, 1], [56, 46.4, 1]]]);
        // power dome
        both([[42, 32.8], [44, 39.6], [46, 46.2]], (q) => inkC(g, q, 0.5, false, p.deep));
      });
      rimLight(g, [BODY, CAB], TOPLINE, M, p);
      fillC(g, [[42.6, 33.4, 1], [44.4, 39.6], [45.6, 45.2, 1], [43.6, 39.6]], p.spec);
      fillC(g, [[6.6, 46.4, 1], [14, 45.6], [30, 45.6, 1], [14, 46.2]], p.spec);
      fillC(g, [[36, 8.4, 1], [52, 8.0], [68, 8.1, 1], [52, 8.6]], p.spec);
      // grille: thick chrome surround, two chrome bars on black mesh
      fillC(g, GRILLE, TRIM.chromeMid);
      clipTo(g, GRILLE, () => {
        g.fillStyle = TRIM.chrome;
        g.fillRect(30, 47, 80, 2.2);
        g.fillStyle = TRIM.chromeLo;
        g.fillRect(30, 63.4, 80, 3);
      });
      fillC(g, GIN, TRIM.black);
      mesh(g, GIN, 33, 50.6, 107, 63.6, 1.6, TRIM.lit);
      clipTo(g, GIN, () => { for (const y of [53.4, 58.4]) chromeBar(g, 33, y, 74, 2.6, 0.4, 0.35); });
      inkC(g, GIN, 0.5);
      inkC(g, GRILLE, 0.6);
      for (const f of [(q) => q, M]) {
        fillC(g, f(LAMP), '#24222f');
        for (const [x, y, r] of PROJ) {
          const [[cx, cy]] = f([[x, y]]);
          g.fillStyle = '#8d93ad';
          g.beginPath();
          g.arc(cx, cy, r + 0.8, 0, TAU);
          g.fill();
          g.fillStyle = '#eaf4ff';
          g.beginPath();
          g.arc(cx, cy, r, 0, TAU);
          g.fill();
        }
        inkC(g, f(CLAMP), 1.1, false, '#f4fbff');
        fillC(g, f([[8.8, 54.4, 1], [11.6, 54.4, 1], [11.6, 56.0, 1], [8.8, 56.0, 1]]), '#d08a20');
        inkC(g, f(LAMP), 0.6);
      }
      // chrome bumper with fog lamps and plate, black valance with skid plate and red tow hooks
      chromeBar(g, 4.4, 66.0, 131.2, 9.4, 2.2);
      plate(g, 59.2, 66.8, 21.6, 8.0);
      for (const x of [17, 123]) {
        g.fillStyle = TRIM.black;
        g.beginPath();
        g.arc(x, 70.8, 3.0, 0, TAU);
        g.fill();
        g.fillStyle = '#f2f0e4';
        g.beginPath();
        g.arc(x, 70.8, 2.0, 0, TAU);
        g.fill();
      }
      const VAL = [[9.4, 75.4, 1], [130.6, 75.4, 1], [126.6, 80.8, 1], [13.4, 80.8, 1]];
      fillC(g, VAL, TRIM.black);
      fillC(g, [[50, 75.8, 1], [90, 75.8, 1], [88, 80.4, 1], [52, 80.4, 1]], '#6a6680');
      g.fillStyle = '#9894ac';
      g.fillRect(51, 76.2, 38, 0.6);
      inkC(g, VAL, 0.45);
      for (const x of [31, 106]) rrect(g, x, 75.8, 3, 3.6, 0.8, '#d4242e', 0.4);
      glint(g, 8.0, 35.4, 3.0);
    },
    glow: (g, px) => {
      bloom(g, px, 'rgba(200,228,255,1)', 7, 'rgba(225,240,255,0.5)', (g) => {
        fillShapes(g, [LAMP, M(LAMP)]);
        for (const x of [17, 123]) {
          g.beginPath();
          g.arc(x, 70.8, 2.4, 0, TAU);
          g.fill();
        }
      });
      bloom(g, px, 'rgba(255,170,40,0.9)', 2.5, 'rgba(255,180,60,0.4)', (g) => {
        for (const x of CABLAMPS) g.fillRect(x - 2.4, 5.8, 4.8, 2.0);
      });
      for (const f of [(q) => q, M]) for (const [x] of f(PROJ)) lensStreak(g, x - 16, x, x + 16, 53, 0.8, 'rgba(255,255,255,0.9)', 'rgba(170,210,255,A)');
    },
  }));
}

// Red and white reflective tape in blocks along a bar (x0..x1 or, if vertical, y0..y1).
function tape(g, x, y, w, h, seg, vertical = false) {
  const n = Math.round((vertical ? h : w) / seg);
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? '#f4f2f8' : '#d8202e';
    if (vertical) g.fillRect(x, y + (i * h) / n, w, h / n + 0.05);
    else g.fillRect(x + (i * w) / n, y, w / n + 0.05, h);
  }
}

// Round trailer lamp in a black grommet.
function roundLamp(g, x, y, r, lens, core) {
  g.fillStyle = TRIM.black;
  g.beginPath();
  g.arc(x, y, r + 0.9, 0, TAU);
  g.fill();
  g.fillStyle = lens;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = core;
  g.beginPath();
  g.arc(x - r * 0.2, y - r * 0.2, r * 0.5, 0, TAU);
  g.fill();
  g.strokeStyle = CAR.ink;
  g.lineWidth = 0.45;
  g.beginPath();
  g.arc(x, y, r + 0.9, 0, TAU);
  g.stroke();
}

// Semi-trailer, rear: white swing doors with lock rods and hinges, a diagonal stripe in the
// body colour, conspicuity tape, red marker lamps, round tail lamps on the sill, an underride
// guard, mud flaps and twin tyres.
function drawTruck(col) {
  const W = 170, H = 160, M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const FRAME = '#7f8498', FRAME_LIT = '#a9aec2', DOOR = '#eceef5';
  const DOORS = [[15, 16.4, 1], [155, 16.4, 1], [155, 121, 1], [15, 121, 1]];
  const STRIPE = [[10, 104, 1], [160, 68, 1], [160, 80, 1], [10, 116, 1]];
  const PIN = [[10, 98.6, 1], [160, 62.6, 1], [160, 65.4, 1], [10, 101.4, 1]];
  const ID = [77.6, 83.4, 89.2];
  return vehicle(W, H, 1050, {
    shadow: (g) => tShadow(g, C, 155.8, 84, 4.2),
    body: (g) => {
      for (const x of [8, 23.6, 132.4, 148]) tTire(g, x, 128, 14, 29.4, 152.6, 3);
      fillC(g, [[37, 128, 1], [133, 128, 1], [133, 138, 1], [37, 138, 1]], '#15121c'); // under the trailer
      // the box: roof, frame, doors
      rrect(g, 6, 3, 158, 127.6, 2.4, FRAME);
      fillC(g, [[7, 3.2, 1], [163, 3.2, 1], [163, 6.8, 1], [7, 6.8, 1]], '#e4e7f0');
      g.fillStyle = '#ffffff';
      g.fillRect(20, 3.8, 70, 0.7);
      g.fillStyle = FRAME_LIT;
      g.fillRect(6, 6.8, 158, 1.4);
      g.fillRect(7.2, 8, 1.4, 112);
      fillC(g, DOORS, DOOR);
      clipTo(g, DOORS, () => {
        // gloss: the sky mirrored in the upper doors, a hard horizon, darker below
        fillC(g, [[15, 16.4, 1], [155, 16.4, 1], [155, 44, 1], [15, 52, 1]], '#f7f8fc');
        fillC(g, STRIPE, col);
        fillC(g, PIN, col);
        g.globalCompositeOperation = 'multiply';
        fillC(g, [[15, 74, 1], [155, 66, 1], [155, 121, 1], [15, 121, 1]], '#e2dcec');
        fillC(g, [[15, 104, 1], [155, 104, 1], [155, 121, 1], [15, 121, 1]], '#d0c8e2');
        both([[15, 16, 1], [22, 16, 1], [22, 121, 1], [15, 121, 1]], (q) => fillC(g, q, '#d6d0e6'));
        g.globalCompositeOperation = 'source-over';
        fillC(g, [[15, 73.4, 1], [155, 65.4, 1], [155, 66.6, 1], [15, 74.6, 1]], 'rgba(60,52,90,0.28)');
        fillC(g, [[40, 16, 1], [58, 16, 1], [26, 121, 1], [8, 121, 1]], 'rgba(255,255,255,0.4)');
        fillC(g, [[64, 16, 1], [68, 16, 1], [36, 121, 1], [32, 121, 1]], 'rgba(255,255,255,0.45)');
        fillC(g, [[124, 16, 1], [127, 16, 1], [95, 121, 1], [92, 121, 1]], 'rgba(255,255,255,0.3)');
      });
      // centre seam
      g.fillStyle = '#4a4660';
      g.fillRect(84.5, 16.4, 1, 104.6);
      inkC(g, DOORS, 0.5);
      // hinges
      for (const y of [24, 50, 78, 104]) for (const x of [12.2, 150.6]) {
        rrect(g, x, y, 7.2, 4.6, 0.8, TRIM.black);
        g.fillStyle = TRIM.hi;
        g.fillRect(x + (x < C ? 1 : 5.2), y + 0.8, 1, 3);
      }
      // lock rods with cam keepers, guides and handles
      for (const x of [32, 66, 104, 138]) {
        g.fillStyle = '#c9cdda';
        g.fillRect(x - 1, 17.6, 2, 102);
        g.fillStyle = '#ffffff';
        g.fillRect(x - 0.6, 17.6, 0.6, 102);
        g.fillStyle = '#7e8296';
        g.fillRect(x + 0.5, 17.6, 0.5, 102);
        for (const y of [17.4, 50, 84, 115.6]) rrect(g, x - 2.2, y, 4.4, 3.4, 0.6, '#3a3748', 0.35);
        const dir = x === 32 || x === 104 ? 1 : -1;
        const hx = dir > 0 ? x : x - 13;
        rrect(g, hx, 92.4, 13, 2.2, 1, '#c9cdda', 0.35);
        rrect(g, dir > 0 ? x + 11 : x - 14, 90.6, 3, 5.8, 0.6, '#3a3748', 0.35);
      }
      // header with ID and clearance lamps; L-shaped tape at the top corners
      g.fillStyle = FRAME;
      g.fillRect(15, 8.2, 140, 8.2);
      g.fillStyle = FRAME_LIT;
      g.fillRect(15, 8.2, 140, 1.2);
      for (const x of ID) rrect(g, x - 1.8, 10.6, 3.6, 2.8, 0.8, '#b0142a', 0.4);
      for (const x of [10.6, 159.4]) rrect(g, x - 2, 9.4, 4, 3.2, 0.8, '#b0142a', 0.4);
      for (const f of [(q) => q, M]) {
        const [[ax]] = f([[16.4, 0]]);
        tape(g, Math.min(ax, f([[34, 0]])[0][0]), 13.2, 17.6, 2.6, 4.4);
        const [[bx]] = f([[8.8, 0]]);
        tape(g, bx - (bx > C ? 2.6 : 0), 17, 2.6, 22, 4.4, true);
      }
      // sill: tape, tail lamps, reversing lamps, plate
      tape(g, 15, 117.4, 140, 3, 6.4);
      rrect(g, 6, 121, 158, 9.6, 1, '#2a2733');
      g.fillStyle = '#3e3a4c';
      g.fillRect(6, 121.2, 158, 0.8);
      rrect(g, 6, 121, 158, 9.6, 1, null, 0.5);
      for (const x of [24, 35, 135, 146]) roundLamp(g, x, 125.8, 3.0, '#a3142a', '#ff6a78');
      for (const x of [72, 98]) roundLamp(g, x, 125.8, 2.0, '#d6d2e2', '#ffffff');
      plate(g, 46, 122.2, 16, 7.4);
      // underride guard on two posts
      for (const x of [44, 122]) {
        g.fillStyle = '#34313f';
        g.fillRect(x, 130.6, 4, 7);
        g.fillStyle = '#4a4658';
        g.fillRect(x, 130.6, 1, 7);
      }
      rrect(g, 19, 137, 132, 6.4, 1, '#3a3846');
      tape(g, 20, 138.4, 130, 3, 6.5);
      rrect(g, 19, 137, 132, 6.4, 1, null, 0.5);
      // mud flaps hang in front of the tyres
      for (const x of [11.4, 132.6]) {
        g.fillStyle = '#34313f';
        g.fillRect(x - 1, 130.6, 28, 2);
        rrect(g, x, 132.4, 26, 17, 1.2, '#1c1a22');
        g.fillStyle = '#2c2934';
        g.fillRect(x + 1.2, 133.2, 23.6, 1.2);
        chromeBar(g, x, 146.6, 26, 2.6, 0.6, 0.35);
        rrect(g, x, 132.4, 26, 17, 1.2, null, 0.45);
      }
      glint(g, 11.0, 7.2, 3.6);
    },
    glow: (g, px) => bloom(g, px, 'rgba(255,40,64,0.9)', 4.5, 'rgba(255,60,80,0.36)', (g) => {
      for (const x of ID) g.fillRect(x - 1.8, 10.6, 3.6, 2.8);
      for (const x of [10.6, 159.4]) g.fillRect(x - 2, 9.4, 4, 3.2);
      for (const x of [24, 35, 135, 146]) {
        g.beginPath();
        g.arc(x, 125.8, 3.0, 0, TAU);
        g.fill();
      }
    }),
  });
}

// Semi tractor, front, in the same frame as the trailer's rear view: the whole trailer stands
// behind the cab (the same box, roof height and floor as from behind). Long bonnet between flared
// wings, a tall chrome grille, air cleaners either side of the cowl, a roof fairing, a split
// windscreen under a sun visor with five amber lamps, chrome stacks and West Coast mirrors.
function drawTruckFront(col) {
  const W = 170, H = 160, p = paintOf(col), M = mirrorX(W), C = W / 2;
  const both = (pts, fn) => { fn(pts); fn(M(pts)); };
  const BOX = [[6, 3, 1], [164, 3, 1], [164, 130.6, 1], [6, 130.6, 1]];
  const FAIRING = symW(W, [[C, 10.4], [52, 10.6], [46.6, 12.2], [42.4, 17], [38.8, 25], [36.4, 32], [35.0, 39.6, 1], [C, 39.6]]);
  const CAB = symW(W, [[C, 38.6], [26, 38.6, 1], [22.6, 40.0], [20.4, 44], [19.0, 52], [18.4, 70], [18.2, 100.6, 1], [C, 100.6]]);
  const GLASS = symW(W, [[C, 46.4], [29.6, 46.4, 1], [27.0, 47.4], [25.2, 51.6], [23.8, 69.0], [24.6, 71.0], [26.8, 71.6, 1], [C, 71.6]]);
  const BODY = symW(W, [[C, 71.0], [47.6, 71.0, 1], [44.4, 76], [41.6, 84.4], [28, 85.6], [19.4, 89.0], [14.6, 95.0], [13.0, 106], [13.4, 126.6, 1], [C, 126.6]]);
  const CREST = across(W, [[0, 102, 1], [13.4, 98.4], [17.2, 93.8], [26, 91.4], [40, 91.2], [45.6, 93.4], [56, 94.0], [C, 94.0]]);
  const HORIZON = across(W, [[0, 118.6, 1], [13.6, 117.6], [30, 117.0], [C, 116.8]]);
  const TOPLINE = [[13.0, 106], [14.6, 95.0], [19.4, 89.0], [28, 85.6], [41.6, 84.4], [44.4, 76], [47.6, 71.0], [60, 71.0]];
  const LAMP = [[16.8, 101.4, 1], [48.4, 101.4, 1], [48.4, 113.2, 1], [17.6, 113.2, 1]];
  const PROJ = [[31.4, 106.6, 2.6], [41.0, 106.6, 2.6]];
  const GRILLE = [[54, 93.8, 1], [116, 93.8, 1], [116, 133.6, 1], [54, 133.6, 1]];
  const GIN = [[57.6, 97.4, 1], [112.4, 97.4, 1], [112.4, 130.2, 1], [57.6, 130.2, 1]];
  const VISOR = [[24, 39.4, 1], [146, 39.4, 1], [144.6, 45.4, 1], [25.4, 45.4, 1]];
  const AMBERS = [61, 73, 85, 97, 109];
  const CORNERS = [10.6, 159.4]; // amber marker lamps on the trailer's front corners
  return headlit(W, H, LAMP, vehicle(W, H, 1050, {
    shadow: (g) => tShadow(g, C, 155.8, 84, 4.2),
    body: (g) => {
      // the trailer's front wall: white panel between corner posts, the front sill at the bottom
      fillC(g, BOX, '#dde0ea');
      clipTo(g, BOX, () => {
        fillC(g, [[6, 3, 1], [164, 3, 1], [164, 6.8, 1], [6, 6.8, 1]], '#e9ecf3'); // roof edge
        g.fillStyle = '#ffffff';
        g.fillRect(20, 3.8, 70, 0.7);
        g.fillStyle = '#f2f4f9';
        g.fillRect(6, 6.8, 158, 2.2); // header rail
        g.globalCompositeOperation = 'multiply';
        fillC(g, [[6, 70, 1], [164, 62, 1], [164, 131, 1], [6, 131, 1]], '#e2dcec');
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = '#b9bdcc';
        g.fillRect(6, 6.8, 4, 114.2);
        g.fillRect(160, 6.8, 4, 114.2);
        g.fillStyle = '#ffffff';
        g.fillRect(7, 9, 0.8, 110);
        rrect(g, 6, 121, 158, 9.6, 1, '#2a2733');
        g.fillStyle = '#3e3a4c';
        g.fillRect(6, 121.2, 158, 0.8);
      });
      inkC(g, BOX, 0.5);
      for (const x of CORNERS) rrect(g, x - 2, 9.6, 4, 3, 0.8, '#ffb02e', 0.35);
      // under the tractor, then its tyres
      fillC(g, [[46, 128, 1], [124, 128, 1], [124, 150, 1], [46, 150, 1]], '#15121c');
      for (const x of [18, 124]) tTire(g, x, 122, 28, 35.4, 152.4, 4.4);
      // exhaust stacks behind the cab
      for (const x of [11.6, 152.4]) {
        rrect(g, x, 7, 6, 92, 2.4, TRIM.chromeMid);
        g.fillStyle = TRIM.chrome;
        g.fillRect(x + 0.8, 8, 2, 90);
        g.fillStyle = '#ffffff';
        g.fillRect(x + 1.3, 8, 0.7, 90);
        g.fillStyle = TRIM.chromeLo;
        g.fillRect(x + 4.2, 8, 1.2, 90);
        fillC(g, [[x - 0.4, 7.4, 1], [x + 6.4, 5.2, 1], [x + 6.4, 7.8, 1], [x - 0.4, 10.0, 1]], '#2a2733');
        rrect(g, x, 7, 6, 92, 2.4, null, 0.45);
      }
      // West Coast mirrors on arms, with spot mirrors below
      for (const x of [0, 158]) {
        g.fillStyle = TRIM.black;
        g.fillRect(x < C ? x + 11 : x - 6.2, 52, 7.4, 1.8);
        g.fillRect(x < C ? x + 11 : x - 6.2, 73, 7.4, 1.8);
        rrect(g, x, 48, 12, 30, 2, TRIM.black);
        chromeBar(g, x + 1.2, 49.2, 9.6, 27.6, 1.4, 0);
        rrect(g, x, 48, 12, 30, 2, null, 0.5);
        g.fillStyle = TRIM.black;
        g.beginPath();
        g.arc(x + 6, 84, 4.6, 0, TAU);
        g.fill();
        g.fillStyle = GL.mirror;
        g.beginPath();
        g.arc(x + 6, 84, 3.4, 0, TAU);
        g.fill();
      }
      // cab, down to its floor beside the bonnet
      fillC(g, CAB, p.face);
      clipTo(g, CAB, () => {
        g.globalCompositeOperation = 'multiply';
        both([[0, 38, 1], [22.4, 41], [20.8, 52], [20.2, 70], [20.0, 101], [0, 101, 1]], (q) => fillC(g, q, CAR.shade));
        g.globalCompositeOperation = 'source-over';
        fillC(g, [[0, 71.6, 1], [W, 71.6, 1], [W, 74.6, 1], [0, 74.6, 1]], p.sky);
        both([[18, 80.4], [32, 80.0], [46, 79.8]], (q) => inkC(g, q, 0.5, false, p.deep)); // door shut line
        both([[19, 79.6], [32, 79.2], [44, 79.0]], (q) => inkC(g, q, 0.5, false, p.spec));
      });
      inkC(g, CAB, 0.5);
      fillC(g, FAIRING, p.top);
      fillC(g, [[52, 11.0, 1], [80, 10.8, 1], [76, 39.4, 1], [44, 39.4, 1]], p.hi);
      fillC(g, [[84, 10.8, 1], [88, 10.8, 1], [86, 39.4, 1], [82, 39.4, 1]], p.hi);
      inkC(g, FAIRING, 0.55);
      fillC(g, [[50, 12.4, 1], [70, 11.4], [90, 11.5, 1], [70, 12.0]], p.spec);
      windscreen(g, GLASS, 24, 146, 46.4, 71.6, 116);
      rrect(g, 83.4, 46.0, 3.2, 26, 0.8, p.face, 0.45); // centre post
      inkC(g, [[32, 70.8], [56, 70.0], [80, 69.6]], 1.0, false, TRIM.black);
      inkC(g, [[90, 70.8], [114, 70.0], [138, 69.6]], 1.0, false, TRIM.black);
      fillC(g, VISOR, p.face);
      fillC(g, [[24, 39.4, 1], [146, 39.4, 1], [145.6, 41.2, 1], [24.4, 41.2, 1]], p.top);
      inkC(g, VISOR, 0.5);
      for (const x of AMBERS) rrect(g, x - 2.6, 41.6, 5.2, 2.2, 0.8, '#ffb02e', 0.4);
      // air cleaners stand either side of the cowl
      for (const x of [26, 134]) {
        rrect(g, x, 70.4, 10, 17, 2.4, TRIM.chromeMid);
        g.fillStyle = TRIM.chrome;
        g.fillRect(x + 1.2, 71, 3.2, 16);
        g.fillStyle = '#ffffff';
        g.fillRect(x + 2, 71, 0.9, 16);
        g.fillStyle = TRIM.chromeLo;
        g.fillRect(x + 7.2, 71, 1.6, 16);
        g.fillStyle = TRIM.black;
        g.fillRect(x, 76, 10, 0.9);
        g.fillRect(x, 81.2, 10, 0.9);
        rrect(g, x, 70.4, 10, 17, 2.4, null, 0.45);
        rrect(g, x - 0.6, 68.8, 11.2, 2.8, 1.2, TRIM.black, 0.45);
      }
      // bonnet and wings
      fillC(g, BODY, p.face);
      clipTo(g, BODY, () => {
        paintBody(g, p, W, CREST, HORIZON,
          [[0, 124.4], [C, 124.8], [W, 124.4]],
          [[[0, 92, 1], [16, 96], [15.2, 106], [15.6, 127], [0, 127, 1]], M([[0, 92, 1], [16, 96], [15.2, 106], [15.6, 127], [0, 127, 1]])],
          [[[56, 71.2, 1], [76, 71.2, 1], [72, 94, 1], [48, 94, 1]], [[80, 71.2, 1], [84, 71.2, 1], [82, 94.2, 1], [78, 94.2, 1]]]);
        // wings meet the bonnet in a crease; the bonnet's centre spine
        both([[47.6, 71.4], [46.2, 82], [45.6, 93.4]], (q) => inkC(g, q, 0.5, false, p.deep));
        inkC(g, [[C, 71.4], [C, 94]], 0.45, false, p.deep);
      });
      rimLight(g, [BODY], TOPLINE, M, p);
      fillC(g, [[47.4, 73, 1], [46.6, 82], [46.4, 91.6, 1], [45.8, 82]], p.spec);
      fillC(g, [[18, 91.6, 1], [27, 87.8], [39, 86.8, 1], [27, 88.6]], p.spec);
      // grille: thick chrome surround, horizontal chrome bars on black
      fillC(g, GRILLE, TRIM.chromeMid);
      clipTo(g, GRILLE, () => {
        g.fillStyle = TRIM.chrome;
        g.fillRect(54, 93.8, 62, 2.4);
        g.fillRect(54, 93.8, 2.6, 40);
        g.fillStyle = TRIM.chromeLo;
        g.fillRect(54, 130.6, 62, 3);
        g.fillRect(113.6, 93.8, 2.4, 40);
      });
      fillC(g, GIN, TRIM.black);
      clipTo(g, GIN, () => { for (let y = 99.4; y < 130; y += 4.2) chromeBar(g, 57, y, 56, 2.2, 0.4, 0); });
      inkC(g, GIN, 0.5);
      inkC(g, GRILLE, 0.6);
      // headlamps on the wings
      for (const f of [(q) => q, M]) {
        fillC(g, f(LAMP), '#2a2836');
        fillC(g, f([[17.6, 102.4, 1], [24.2, 102.4, 1], [24.2, 112.2, 1], [18.2, 112.2, 1]]), '#d08a20');
        for (const [x, y, r] of PROJ) {
          const [[cx, cy]] = f([[x, y]]);
          g.fillStyle = '#8d93ad';
          g.beginPath();
          g.arc(cx, cy, r + 0.9, 0, TAU);
          g.fill();
          g.fillStyle = '#eaf4ff';
          g.beginPath();
          g.arc(cx, cy, r, 0, TAU);
          g.fill();
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.arc(cx - r * 0.25, cy - r * 0.25, r * 0.45, 0, TAU);
          g.fill();
        }
        inkC(g, f([[26, 111.6], [47, 111.6]]), 1.0, false, '#f4fbff');
        inkC(g, f(LAMP), 0.6);
      }
      // chrome bumper with the plate
      chromeBar(g, 8.6, 132.4, 152.8, 11, 3);
      plate(g, 76, 133.6, 18, 8.2);
      glint(g, 16.4, 92.2, 3.4);
    },
    glow: (g, px) => {
      bloom(g, px, 'rgba(200,228,255,1)', 8, 'rgba(225,240,255,0.5)', (g) => fillShapes(g, [LAMP, M(LAMP)]));
      bloom(g, px, 'rgba(255,170,40,0.9)', 3, 'rgba(255,180,60,0.4)', (g) => {
        for (const x of AMBERS) g.fillRect(x - 2.6, 41.6, 5.2, 2.2);
        for (const x of CORNERS) g.fillRect(x - 2, 9.6, 4, 3);
      });
      for (const f of [(q) => q, M]) for (const [x] of f(PROJ)) lensStreak(g, x - 20, x, x + 20, 106.6, 1.0, 'rgba(255,255,255,0.9)', 'rgba(170,210,255,A)');
    },
  }));
}

// Each model: { rear, front, truck }. Rear sprites are for traffic going your way,
// front sprites for oncoming traffic.
let carCache = null;
export function carModels() {
  if (carCache) return carCache;
  const rear = [drawSedan, drawVan, drawSport, drawPickup, drawTruck];
  const front = [drawSedanFront, drawVanFront, drawSportFront, drawPickupFront, drawTruckFront];
  // model, body colour: everyday paints, a few loud ones, and lorry cabs (trailers stay white)
  const specs = [
    [0, '#2f7fe0'], [1, '#f1efe9'], [2, '#ffd21f'], [3, '#2f8f5b'], [4, '#ff7a1a'], [0, '#c5cad3'],
    [1, '#d7263d'], [2, '#16b2f0'], [3, '#d8d2c4'], [0, '#7a4fd0'], [2, '#9bdc2e'], [0, '#22252d'],
    [4, '#2b7de9'], [4, '#e23a3a'], [3, '#1f3b63'], [0, '#f2f1ec'],
  ];
  carCache = specs.map(([k, col]) => ({ rear: rear[k](col), front: front[k](col), truck: k === 4 }));
  return carCache;
}

// ---------------------------------------------------------------------------
// Course furniture: the start, checkpoint and goal arches, the fork's roadside direction signs
// and overhead gantries, and the crash cushion at the gore nose. Finished like the traffic
// (inkFinish): flat tones, a band of sky on lit faces, the road's blue-grey cel shade on faces
// turned away, a warm rim light against the light, an ink silhouette, soft contact shadows and
// LED bloom. The fittings are Japanese: dark-green expressway guide signs with white lettering,
// lane arrows on a lattice-truss gantry, water-filled cushion drums. Each is drawn to real size
// (RU_M metres to a road unit), so it sits with the cars.
// ---------------------------------------------------------------------------

const FPAD = 4; // spare room at the sides and top for the outline and the glow
const RU_M = 4.235; // metres per road unit: a 3.6 m lane is 0.85 road units
const SIGN_FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
const LED_FONT = '"Arial Black", "Helvetica Neue", Arial, "Liberation Sans", sans-serif';
const titleCase = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

// The road's cool cel shade (cool() in main.js) on a hex colour: blue-grey, so steel and
// concrete in shade don't turn purple.
function coolOf(h, k = 1) {
  const [r, g, b] = hex(h);
  return `rgb(${Math.round(r * (1 - 0.36 * k))},${Math.round(g * (1 - 0.34 * k))},${Math.round(Math.min(255, b * (1 - 0.18 * k) + 10 * k))})`;
}
// Tones for a material: its face, a band of sky on the lit side with a specular line in it,
// cool shade on the far side, and members seen through a gap.
const tones = (face, sky, hi) => ({ face, sky, hi, lo: coolOf(face, 0.7), deep: coolOf(face, 1.25) });
const GALV = tones('#c3c8d5', '#dde1eb', '#f7f8fc'); // galvanised steel
const ALU = tones('#d6d9e3', '#eceef5', '#ffffff'); // aluminium truss
const CONCRETE = tones('#cbc7bf', '#e6e3dd', '#f3f1ec');
const GRAPHITE = { face: '#2b2936', sky: '#4a4658', hi: '#615c70', lo: '#201e2a', deep: '#17151f' };
const SIGN_GREEN = '#12704b'; // expressway guide signs
const SIGN_WHITE = '#f6f7fb';

// A round member lit from the upper left, upright or lying (up = false): flat tone, a band of
// sky with a specular line on the lit side, cool shade on the far side, a rim of warm light on
// its edge against the light.
function fTube(g, x, y, w, h, M, up = true) {
  const band = (a, b, col) => {
    g.fillStyle = col;
    if (up) g.fillRect(x + w * a, y, w * (b - a), h);
    else g.fillRect(x, y + h * a, w, h * (b - a));
  };
  band(0, 1, M.face);
  band(0.1, 0.38, M.sky);
  band(0.18, 0.27, M.hi);
  band(0.62, 1, M.lo);
  if (up) band(0.86, 0.96, CAR.rim);
  else band(0, 0.1, CAR.rim);
}

// A block seen square-on: a lit top with the rim light along it, cool shade down the right.
function fBox(g, x, y, w, h, M, top = 0.16) {
  g.fillStyle = M.face;
  g.fillRect(x, y, w, h);
  g.fillStyle = M.sky;
  g.fillRect(x, y, w, h * top);
  g.fillStyle = M.lo;
  g.fillRect(x + w * 0.7, y + h * top, w * 0.3, h * (1 - top));
  g.fillStyle = CAR.rim;
  g.fillRect(x, y, w, Math.max(0.4, h * 0.04));
  g.strokeStyle = CAR.ink;
  g.lineWidth = 0.5;
  g.strokeRect(x, y, w, h);
}

// A truss seen square-on, upright or lying: two chords t thick, a strut every bay and zig-zag
// diagonals on the near face (tm thick); the far face's diagonals cross the other way, darker,
// behind them.
function boxTruss(g, x, y, w, h, t, up, M, tm = t) {
  const L = up ? h : w, D = up ? w : h; // length, depth
  const n = Math.max(1, Math.round(L / D)), bay = L / n, e = t / 2;
  const at = (s, a) => (up ? [x + a, y + s] : [x + s, y + a]);
  const strut = (i, a0, a1, col, lw) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(...at(i * bay, a0));
    g.lineTo(...at((i + 1) * bay, a1));
    g.stroke();
  };
  g.lineCap = 'butt';
  for (let i = 0; i < n; i++) strut(i, i % 2 ? e : D - e, i % 2 ? D - e : e, M.deep, tm * 0.8);
  for (let i = 0; i < n; i++) strut(i, i % 2 ? D - e : e, i % 2 ? e : D - e, M.face, tm);
  g.lineCap = 'round';
  for (let i = 0; i <= n; i++) {
    const s = Math.min(L - tm, Math.max(0, i * bay - tm / 2));
    if (up) fTube(g, x, y + s, w, tm, M, false);
    else fTube(g, x + s, y, tm, h, M, true);
  }
  if (up) {
    fTube(g, x, y, t, h, M, true);
    fTube(g, x + w - t, y, t, h, M, true);
  } else {
    fTube(g, x, y, w, t, M, false);
    fTube(g, x, y + h - t, w, t, M, false);
  }
}

// A chevron at (x, y) pointing along (ux, uy): hh half as wide as it is across, d deep, its
// arms tk thick (measured along).
function chevron(g, x, y, ux, uy, hh, d, tk) {
  const pt = (a, c) => [x + a * ux - c * uy, y + a * uy + c * ux];
  g.beginPath();
  for (const [a, c] of [[-d / 2 - tk / 2, -hh], [-d / 2 + tk / 2, -hh], [d / 2 + tk / 2, 0], [-d / 2 + tk / 2, hh], [-d / 2 - tk / 2, hh], [d / 2 - tk / 2, 0]]) g.lineTo(...pt(a, c));
  g.closePath();
  g.fill();
}

// A flat sign face catching the sky: two hard diagonal bands of a lighter tone.
function signSheen(g, x, y, w, h, r, col) {
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.clip();
  g.fillStyle = col;
  for (const [a, b] of [[0.1, 0.3], [0.35, 0.39]]) {
    g.beginPath();
    g.moveTo(x + w * a, y);
    g.lineTo(x + w * b, y);
    g.lineTo(x + w * b - h * 0.8, y + h);
    g.lineTo(x + w * a - h * 0.8, y + h);
    g.fill();
  }
  g.restore();
}

// A dark-green guide sign panel with its inset white border, sheen and rim light; fn adds the
// lettering and arrows in white.
function signPanel(g, x, y, w, h, r, inset, line, fn) {
  const p = paintOf(SIGN_GREEN);
  rrect(g, x, y, w, h, r, p.face);
  signSheen(g, x, y, w, h, r, p.sky);
  g.strokeStyle = SIGN_WHITE;
  g.lineWidth = line;
  g.beginPath();
  g.roundRect(x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(0.5, r - inset));
  g.stroke();
  g.fillStyle = g.strokeStyle = SIGN_WHITE;
  fn(g);
  g.fillStyle = CAR.rim;
  g.fillRect(x + r, y, w - r * 2, Math.max(0.6, line * 0.4));
  rrect(g, x, y, w, h, r, null, 0.6);
}

// Accent colours of the arches' LED screens and banners.
const ARCHES = {
  START: { acc: '#2ae8ff', core: 'rgba(225,253,255,0.9)', halo: 'rgba(42,232,255,0.95)', fill: 'rgba(130,240,255,0.42)' },
  CHECKPOINT: { acc: '#ffb02e', core: 'rgba(255,246,226,0.9)', halo: 'rgba(255,166,36,0.95)', fill: 'rgba(255,206,120,0.42)' },
  GOAL: { acc: '#ff3a8c', core: 'rgba(255,236,244,0.9)', halo: 'rgba(255,46,136,0.95)', fill: 'rgba(255,140,190,0.42)', check: true },
};

// Start, checkpoint or goal arch over the whole road: aluminium box-truss towers on ballast
// blocks, a truss beam at 7 m with an LED screen hung in the middle, banners on the towers.
// span = the distance between the tower centres (road units); the sprite is half a block wider
// each side, and as tall as the real thing.
function drawArch(text, span) {
  const A = ARCHES[text] || ARCHES.CHECKPOINT;
  const W = 640, ru = W / (span + 0.36), m = ru / RU_M, H = Math.ceil(8.2 * m);
  const Y = (h) => H - h * m; // metres above the road -> y
  const TX = [0.18 * ru, W - 0.18 * ru]; // tower centres
  const tw = 0.8 * m, t = Math.max(1.3, 0.07 * m); // tower width, tube size
  // the screen, and the band of its face the word goes in (a chequered strip runs under it)
  const sw = Math.min(15, Math.max(8, span * RU_M * 0.55)) * m, fr = 0.16 * m, sq = 0.17 * m;
  const S = { x0: W / 2 - sw / 2, y0: Y(8.1), y1: Y(5.1) };
  const F = { x0: S.x0 + fr, x1: S.x0 + sw - fr, y0: S.y0 + fr, y1: S.y1 - fr - sq * 2 };
  const th = F.y1 - F.y0, cy = (F.y0 + F.y1) / 2, gap = 0.3 * m;
  // the word as big as fits, and marks either side of it where there's room
  const mg = canvas(1, 1, true)[1];
  let fs = (th * 0.62) / 0.72;
  mg.font = `italic 900 ${fs}px ${LED_FONT}`;
  const room = F.x1 - F.x0 - 0.8 * m;
  let ww = mg.measureText(text).width;
  if (ww > room * 0.84) {
    fs *= (room * 0.84) / ww;
    ww = room * 0.84;
  }
  const font = `italic 900 ${fs.toFixed(2)}px ${LED_FONT}`;
  const free = room / 2 - ww / 2 - gap; // on each side of the word
  const word = (g) => {
    g.font = font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, W / 2, cy);
  };
  const marks = A.check
    ? (g) => { // a chequered flag either side
        const fh = th * 0.56, fw = fh * 1.4, q = fw / 4;
        if (free < fw) return;
        for (const s of [-1, 1]) {
          const x0 = W / 2 + s * (ww / 2 + gap + fw / 2) - fw / 2;
          for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) g.fillRect(x0 + i * q, cy - fh / 2 + (j * fh) / 3, q, fh / 3);
        }
      }
    : (g) => { // chevrons pointing in at the word
        const step = th * 0.34, n = Math.max(0, Math.min(3, Math.floor(free / step)));
        for (const s of [-1, 1]) for (let k = 0; k < n; k++) chevron(g, W / 2 + s * (ww / 2 + gap + (k + 0.5) * step), cy, -s, 0, th * 0.27, step * 0.5, step * 0.34);
      };

  const body = (g) => {
    // ballast blocks under the towers, with a reflector strip
    const bw = 0.36 * ru, by = Y(0.55);
    for (const x of TX) {
      fBox(g, x - bw / 2, by, bw, H - by, GRAPHITE, 0.14);
      g.fillStyle = A.acc;
      g.fillRect(x - bw / 2 + 0.1 * m, Y(0.34), bw - 0.2 * m, 0.07 * m);
    }
    // aluminium box truss: the towers, the beam across them and a corner block where they meet
    for (const x of TX) boxTruss(g, x - tw / 2, Y(6.2), tw, Y(0.6) - Y(6.2), t, true, ALU);
    boxTruss(g, TX[0], Y(7.05), TX[1] - TX[0], 0.8 * m, t, false, ALU);
    for (const x of TX) {
      fTube(g, x - tw / 2 - 0.12 * m, Y(0.64), tw + 0.24 * m, 0.09 * m, GALV, false); // base plate
      const cb = tw + 0.16 * m;
      fBox(g, x - cb / 2, Y(7.15), cb, cb, ALU, 0.2);
    }
    // a banner round each tower: chevrons pointing on, or the goal's chequers
    for (const x of TX) {
      const bw2 = tw + 0.14 * m, x0 = x - bw2 / 2, y0 = Y(5.0), bh = Y(1.1) - y0;
      g.fillStyle = A.check ? '#17141e' : SIGN_WHITE;
      g.fillRect(x0, y0, bw2, bh);
      if (A.check) {
        const e = 0.1 * m, q = (bw2 - e * 2) / 3, n = Math.floor(bh / q), oy = y0 + (bh - n * q) / 2;
        g.fillStyle = SIGN_WHITE;
        for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === 0) g.fillRect(x0 + e + i * q, oy + j * q, q, q);
        g.fillStyle = A.acc;
        g.fillRect(x0, y0, e, bh);
        g.fillRect(x0 + bw2 - e, y0, e, bh);
      } else {
        const step = bw2 * 0.62, n = Math.floor((bh - 0.3 * m) / step);
        g.fillStyle = A.acc;
        for (let k = 0; k < n; k++) chevron(g, x, y0 + bh / 2 + (k - (n - 1) / 2) * step, 0, -1, bw2 * 0.34, step * 0.45, step * 0.32);
      }
      // the cloth wraps the tower: a lit band on the left, cool shade on the right
      g.save();
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#c3cae2';
      g.fillRect(x0 + bw2 * 0.68, y0, bw2 * 0.32, bh);
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.2)';
      g.fillRect(x0 + bw2 * 0.1, y0, bw2 * 0.16, bh);
      g.fillStyle = CAR.rim;
      g.fillRect(x0, y0, bw2, Math.max(0.4, 0.03 * m));
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.strokeRect(x0, y0, bw2, bh);
    }
    // the LED screen: graphite housing, a navy face with a faint grid of LEDs
    const sh = S.y1 - S.y0, fw = F.x1 - F.x0, fh = S.y1 - fr - F.y0;
    rrect(g, S.x0, S.y0, sw, sh, 0.1 * m, GRAPHITE.face);
    g.fillStyle = GRAPHITE.sky;
    g.fillRect(S.x0 + 0.1 * m, S.y0, sw - 0.2 * m, fr * 0.45);
    g.fillStyle = '#0e1327';
    g.fillRect(F.x0, F.y0, fw, fh);
    g.fillStyle = '#1a2343';
    const p = Math.max(1.5, 0.11 * m), d = p * 0.42;
    for (let y = F.y0 + p / 2; y < F.y1 - p / 4; y += p) for (let x = F.x0 + p / 2; x < F.x1; x += p) g.fillRect(x - d / 2, y - d / 2, d, d);
    g.fillStyle = A.acc;
    word(g);
    g.fillStyle = A.check ? SIGN_WHITE : A.acc;
    marks(g);
    const n = Math.round(fw / sq), q = fw / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? '#15121c' : SIGN_WHITE;
      g.fillRect(F.x0 + i * q, F.y1 + j * sq, q + 0.05, sq + 0.05);
    }
    // a sheen across the glass, the rim light along the top, ink round the face
    g.save();
    g.beginPath();
    g.rect(F.x0, F.y0, fw, fh);
    g.clip();
    g.fillStyle = 'rgba(200,215,255,0.08)';
    g.beginPath();
    g.moveTo(F.x0 + fw * 0.06, F.y0);
    g.lineTo(F.x0 + fw * 0.2, F.y0);
    g.lineTo(F.x0 + fw * 0.2 - fh, F.y0 + fh);
    g.lineTo(F.x0 + fw * 0.06 - fh, F.y0 + fh);
    g.fill();
    g.restore();
    g.fillStyle = CAR.rim;
    g.fillRect(S.x0 + 0.1 * m, S.y0, sw - 0.2 * m, Math.max(0.45, 0.035 * m));
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.5;
    g.strokeRect(F.x0, F.y0, fw, fh);
    rrect(g, S.x0, S.y0, sw, sh, 0.1 * m, null, 0.5);
    glint(g, S.x0 + 0.45 * m, S.y0 + 0.04 * m, Math.max(1.6, 0.3 * m));
    glint(g, TX[0] + tw * 0.2, Y(7.15), Math.max(1.4, 0.24 * m));
  };
  const shadow = (g) => {
    for (const x of TX) tShadow(g, x, H - 0.06 * m, 0.24 * ru, 0.16 * m, 0.5);
  };
  const glow = (g, px) => {
    const lit = (g) => {
      word(g);
      marks(g);
    };
    bloom(g, px, A.halo, 7, A.fill, lit);
    bloom(g, px, A.core, 2.4, 'rgba(255,255,255,0.16)', lit);
  };
  return { ...inkFinish(W, H, (span + 0.36) * 2000, { body, shadow, glow, ink: 0.8 }, 1.25, FPAD, 6), cw: 0, anchor: -0.5 };
}

// Overhead direction signs before a fork, Japanese expressway style: a lattice-truss beam on
// round galvanised posts, carrying a dark-green panel for each branch with its destination in
// white over an arrow for each of its lanes. It spans your side of the road (main.js stretches
// it to fit): the posts stand 602 units apart, just outside the four lanes, 3.7 road units.
// frac = where the split falls across the lanes (0..1, from the left).
function drawGantry(left, right, frac) {
  const W = 640, m = 602 / (3.7 * RU_M), H = Math.ceil(8.25 * m);
  const Y = (h) => H - h * m; // metres above the road -> y
  const PX = [19, 621], pw = 0.55 * m; // post centres, post diameter
  const c0 = 320 - (1.7 * 602) / 3.7, c1 = W - c0; // the lanes
  const split = c0 + (c1 - c0) * frac;
  const lanes = [0, 1, 2, 3].map((i) => c0 + ((c1 - c0) * (i + 0.5)) / 4);
  const py0 = Y(8.0), ph = Y(5.3) - py0, r = 0.12 * m;
  const fs = (0.68 * m) / 0.72;
  const body = (g) => {
    // concrete footings and the posts, with a cap and a base flange
    for (const x of PX) {
      const fw = 1.0 * m;
      fBox(g, x - fw / 2, Y(0.35), fw, 0.35 * m, CONCRETE, 0.24);
      fTube(g, x - pw / 2, Y(7.7), pw, Y(0.35) - Y(7.7), GALV, true);
      fTube(g, x - pw / 2 - 0.08 * m, Y(0.47), pw + 0.16 * m, 0.12 * m, GALV, false);
      rrect(g, x - pw / 2 - 0.05 * m, Y(7.8), pw + 0.1 * m, 0.12 * m, 0.04 * m, GALV.sky, 0.5);
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.strokeRect(x - pw / 2, Y(7.7), pw, Y(0.47) - Y(7.7));
    }
    // the lattice truss, post to post
    boxTruss(g, PX[0], Y(7.46), PX[1] - PX[0], 1.52 * m, 0.22 * m, false, GALV, 0.1 * m);
    // a panel over each branch's lanes
    for (const [x0, x1, label] of [[46, split - 5, left], [split + 5, W - 46, right]]) {
      const w = x1 - x0;
      signPanel(g, x0, py0, w, ph, r, 0.13 * m, 0.08 * m, (g) => {
        g.font = `700 ${fs.toFixed(2)}px ${SIGN_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(titleCase(label), (x0 + x1) / 2, py0 + ph * 0.3, w - 0.8 * m);
        for (const lx of lanes) {
          if (lx < x0 || lx > x1) continue;
          const tip = py0 + ph * 0.5, tail = py0 + ph * 0.9, hw = 0.31 * m, hl = 0.46 * m, sw = 0.12 * m;
          g.beginPath();
          for (const [x, y] of [[lx, tip], [lx + hw, tip + hl], [lx + sw, tip + hl], [lx + sw, tail], [lx - sw, tail], [lx - sw, tip + hl], [lx - hw, tip + hl]]) g.lineTo(x, y);
          g.closePath();
          g.fill();
        }
      });
    }
  };
  const shadow = (g) => {
    for (const x of PX) tShadow(g, x, H - 0.05 * m, 0.8 * m, 0.14 * m, 0.5);
  };
  return { ...inkFinish(W, H, 5600, { body, shadow }, 1.1, FPAD, 6), cw: 0, anchor: -0.5 };
}

// Roadside advance sign before a fork, Japanese style: a dark-green panel on two galvanised
// posts, the destination in white beside an arrow bending off toward its branch (dir -1 left,
// 1 right).
function drawSign(dir, label) {
  const W = 240, H = 200;
  const X = (x) => (dir < 0 ? x : W - x); // laid out for the left branch, mirrored for the right
  const words = titleCase(label).split(' ');
  const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words;
  const mg = canvas(1, 1, true)[1];
  let fs = 36;
  mg.font = `700 ${fs}px ${SIGN_FONT}`;
  const widest = Math.max(...lines.map((s) => mg.measureText(s).width));
  if (widest > 136) fs *= 136 / widest;
  const body = (g) => {
    for (const x of [60, 180]) {
      fTube(g, x - 5, 40, 10, H - 46, GALV, true);
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.strokeRect(x - 5, 40, 10, H - 46);
      fBox(g, x - 12, H - 7, 24, 7, CONCRETE, 0.3);
    }
    signPanel(g, 4, 6, 232, 106, 6, 4, 3, (g) => {
      // the arrow: up, then off at 45 degrees toward the branch
      const k = Math.SQRT1_2, ex = 58 - 30 * k, ey = 70 - 30 * k;
      g.lineWidth = 13;
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(X(58), 103);
      g.lineTo(X(58), 70);
      g.lineTo(X(ex), ey);
      g.stroke();
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(X(ex - 24 * k), ey - 24 * k);
      g.lineTo(X(ex + 17 * k), ey - 17 * k);
      g.lineTo(X(ex - 17 * k), ey + 17 * k);
      g.closePath();
      g.fill();
      g.font = `700 ${fs.toFixed(2)}px ${SIGN_FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lines.forEach((s, i) => g.fillText(s, X(150), lines.length > 1 ? 42 + i * 38 : 61));
    });
  };
  const shadow = (g) => {
    for (const x of [60, 180]) tShadow(g, x, H - 1, 16, 3, 0.5);
  };
  return { ...inkFinish(W, H, 2400, { body, shadow }, 1.25, FPAD, 6), cw: 0.85 };
}

// Crash cushion at the gore nose, Japanese style: water-filled yellow cushion drums banded with
// black chevrons, and behind them a black arrow board pointing both ways with an amber flasher
// at each end.
function drawCushion() {
  const W = 120, H = 118, Yp = paintOf('#ffc21c'), BLACK = '#1d1a24';
  const drum = (g, cx, base, dia, h) => {
    const rx = dia / 2, ry = dia * 0.13, top = base - h;
    const shape = () => {
      g.beginPath();
      g.moveTo(cx - rx, top);
      g.lineTo(cx - rx, base);
      g.ellipse(cx, base, rx, ry, 0, Math.PI, 0, true);
      g.lineTo(cx + rx, top);
      g.ellipse(cx, top, rx, ry, 0, 0, Math.PI, true);
      g.closePath();
    };
    shape();
    g.fillStyle = Yp.face;
    g.fill();
    g.save();
    g.clip();
    // a lit band on the left, shade round the right
    g.fillStyle = Yp.sky;
    g.fillRect(cx - rx * 0.8, top, rx * 0.42, h + ry);
    g.fillStyle = Yp.hi;
    g.fillRect(cx - rx * 0.64, top, rx * 0.09, h + ry);
    g.fillStyle = Yp.side;
    g.fillRect(cx + rx * 0.42, top, rx * 0.58, h + ry);
    // two black bands of yellow chevrons, following the drum round
    for (const [y1, y2] of [[top + h * 0.3, top + h * 0.48], [top + h * 0.62, top + h * 0.8]]) {
      g.beginPath();
      g.ellipse(cx, y1, rx, ry, 0, Math.PI, 0, true);
      g.lineTo(cx + rx, y2);
      g.ellipse(cx, y2, rx, ry, 0, 0, Math.PI, false);
      g.closePath();
      g.fillStyle = BLACK;
      g.fill();
      g.save();
      g.clip();
      g.strokeStyle = Yp.face;
      g.lineCap = 'butt';
      for (const a of [-1.05, -0.35, 0.35, 1.05]) {
        const c = Math.cos(a), x = cx + rx * Math.sin(a), ym = (y1 + y2) / 2 + ry * c, hh = (y2 - y1) * 0.3;
        g.lineWidth = (y2 - y1) * 0.26 * c;
        g.beginPath();
        g.moveTo(x - rx * 0.2 * c, ym - hh);
        g.lineTo(x, ym + hh);
        g.lineTo(x + rx * 0.2 * c, ym - hh);
        g.stroke();
      }
      g.restore();
    }
    g.restore();
    // the lid, lighter, with a recess and a filler cap, and the rim light on its back edge
    g.fillStyle = Yp.top;
    g.beginPath();
    g.ellipse(cx, top, rx, ry, 0, 0, TAU);
    g.fill();
    g.fillStyle = Yp.face;
    g.beginPath();
    g.ellipse(cx, top + ry * 0.12, rx * 0.74, ry * 0.62, 0, 0, TAU);
    g.fill();
    g.fillStyle = Yp.hi;
    g.beginPath();
    g.ellipse(cx - rx * 0.12, top, rx * 0.2, ry * 0.32, 0, 0, TAU);
    g.fill();
    g.strokeStyle = CAR.rim;
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(cx, top, rx - 0.6, ry - 0.4, 0, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.6;
    shape();
    g.stroke();
    g.beginPath();
    g.ellipse(cx, top, rx, ry, 0, 0, Math.PI);
    g.stroke();
  };
  const FLASH = [22, 98];
  const body = (g) => {
    // the arrow board on two posts, its chevrons pointing out both ways
    for (const x of [38, 82]) fTube(g, x - 2, 44, 4, 52, GALV, true);
    rrect(g, 16, 18, 88, 30, 2.5, BLACK);
    g.fillStyle = '#34303f';
    g.fillRect(17.5, 18.6, 85, 2.2);
    g.fillStyle = Yp.face;
    for (const [x, p] of [[28, -1], [42, -1], [78, 1], [92, 1]]) chevron(g, x, 33, p, 0, 9.5, 6.5, 4.4);
    g.fillStyle = CAR.rim;
    g.fillRect(19, 18, 82, 0.7);
    rrect(g, 16, 18, 88, 30, 2.5, null, 0.5);
    for (const x of FLASH) roundLamp(g, x, 13, 4.2, '#ffab2e', '#fff1c8');
    // drums: two behind, one in front
    drum(g, 33, 96, 40, 46);
    drum(g, 87, 96, 40, 46);
    drum(g, 60, 109, 50, 54);
  };
  const shadow = (g) => tShadow(g, 60, H - 4, 58, 9, 0.55);
  const glow = (g, px) =>
    bloom(g, px, 'rgba(255,160,30,0.95)', 5, 'rgba(255,200,90,0.5)', (g) => {
      for (const x of FLASH) {
        g.beginPath();
        g.arc(x, 13, 3.6, 0, TAU);
        g.fill();
      }
    });
  return { ...inkFinish(W, H, 1000, { body, shadow, glow }, 1.5, 7, 6), cw: 0.85, anchor: -0.5 };
}

// ---------------------------------------------------------------------------
// Roadside plants: palms, conifers, broadleaf trees, bushes, saguaros, dead trees and wheat,
// painted the way anime backgrounds paint trees and finished like the course furniture
// (inkFinish). Leaves come in clumps, each built up from the road's blue-grey shade to a lit
// tone, the edge between light and shade as ragged as the leaves, sky caught along the tops and
// a sliver of warm rim light down the side against the light. Lower clumps lie over the dark
// undersides of the ones above, and those on the far side of a crown get less of the sun. Trunks,
// limbs and cactus columns are lit as if round. Each plant is drawn to real size, PM units to the
// metre, so it sits with the cars and the furniture.
// ---------------------------------------------------------------------------

const PM = 40; // units per metre
const M_WW = 2000 / RU_M; // world units per metre
const rgbCss = (c) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
// coolOf's blue-grey shade, on an [r, g, b] colour
const coolRgb = ([r, g, b], k = 1) => [r * (1 - 0.36 * k), g * (1 - 0.34 * k), b * (1 - 0.18 * k) + 10 * k];

// Paint tones for leaves, bark or a cactus, worked out from one colour: a lit tone and sky caught
// by the leaves towards the light, the road's cool shade, a deep tone for gaps and lines, and the
// warm rim light. soft lightens the shade (blossom lets the light through). back: a step darker,
// for clumps behind others.
function plantTones(col, soft = 0) {
  const b = hex(col);
  const [h, s, l] = rgb2hsl(b);
  const hl = h > 0.12 && h < 0.45 ? h - 0.03 : h; // green leaves turn yellow-green in the sun
  const lit = hsl2rgb([hl, Math.min(1, s * 1.1), l + (1 - l) * 0.3]);
  const sky = mixRgb(hsl2rgb([hl, s * 0.85, l + (1 - l) * 0.5]), [205, 222, 255], 0.25);
  const shade = mixRgb(coolRgb(b), b, soft);
  const deep = mixRgb(coolRgb(hsl2rgb([h, s, l * (0.66 + soft * 0.3)]), 1.3), hex(CAR.ink), 0.3);
  const rim = mixRgb(hex(CAR.rim), lit, 0.25);
  const T = { face: col, lit: rgbCss(lit), sky: rgbCss(sky), shade: rgbCss(shade), deep: rgbCss(deep), rim: rgbCss(rim) };
  T.back = { ...T, face: T.shade, lit: col, sky: rgbCss(mixRgb(b, sky, 0.35)), shade: rgbCss(mixRgb(shade, deep, 0.45)), rim: rgbCss(mixRgb(rim, shade, 0.45)) };
  return T;
}

// Finishes a plant drawn in a Wm x Hm metre frame, the ground along its bottom, like the course
// furniture. hit = how wide it is to run into, in metres (0: you drive through it); D = extra
// detail, for small ones.
function plant(Wm, Hm, hit, d, D = 1) {
  return { ...inkFinish(Wm * PM, Hm * PM, Wm * M_WW, { ink: 0.9, ...d }, D, FPAD, 6), cw: hit / Wm };
}

// n + 1 points along the quadratic curve from p0 to p1, bent towards c.
function bez(p0, c, p1, n = 10) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
  }
  return out;
}

// The same centreline made crooked, wandering up to amp units to either side but keeping its ends.
function crook(pts, amp, r) {
  const n = pts.length - 1, f = 1.5 + r() * 2, ph = r() * TAU;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], t = i / n;
    const nx = a[1] - b[1], ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1;
    const k = amp * Math.sin(Math.PI * t) * Math.sin(t * f * Math.PI + ph);
    return [p[0] + (nx / d) * k, p[1] + (ny / d) * k];
  });
}

// The key light, from the upper left and in front, and the rim light, from behind on the right:
// unit vectors, y down and z towards you.
const KEY = [-0.48, -0.64, 0.6];
const RIM = [0.9, -0.25, -0.35];

// Where across something round, from u = -1 to 1 along its normal (nx, ny), light L falls
// brighter than t: [u0, u1], or null.
function litSpan(nx, ny, L, t) {
  const A = nx * L[0] + ny * L[1], R = Math.hypot(A, L[2]);
  if (t >= R) return null;
  const f0 = Math.atan2(A, L[2]), d = Math.acos(t / R);
  const lo = Math.max(-Math.PI / 2, f0 - d), hi = Math.min(Math.PI / 2, f0 + d);
  return lo < hi ? [Math.sin(lo), Math.sin(hi)] : null;
}

// A trunk, limb or cactus column along a centreline of points, w(t, i) wide at point i (t from 0
// at the start to 1 at the end), lit as if round: the face tone, a lit band where the key light
// falls full on it, the cool shade on the side away from it, the warm rim light where the rim
// light catches its edge, and a line in the deep tone down each side. Returns at(i, u), the point
// across it at point i (u from -1 to 1), and at.lum(i, u), how brightly the key light falls there.
function limb(g, pts, w, T, line = 0.6) {
  const n = pts.length - 1;
  const N = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    const nx = a[1] - b[1], ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1;
    return [nx / d, ny / d];
  });
  const at = (i, u) => {
    const k = (u * w(i / n, i)) / 2;
    return [pts[i][0] + N[i][0] * k, pts[i][1] + N[i][1] * k];
  };
  at.lum = (i, u) => u * (N[i][0] * KEY[0] + N[i][1] * KEY[1]) + Math.sqrt(Math.max(0, 1 - u * u)) * KEY[2];
  // fills from span(i)[0] across to span(i)[1], along each run of points that has a span
  const band = (span, col) => {
    g.fillStyle = col;
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        g.beginPath();
        for (const [i, u0] of run) g.lineTo(...at(i, u0));
        for (let j = run.length - 1; j >= 0; j--) g.lineTo(...at(run[j][0], run[j][2]));
        g.closePath();
        g.fill();
      }
      run = [];
    };
    for (let i = 0; i <= n; i++) {
      const s = span(i);
      if (s && s[1] - s[0] > 0.004) run.push([i, s[0], s[1]]);
      else flush();
    }
    flush();
  };
  const sh = (i) => litSpan(N[i][0], N[i][1], KEY, 0.49); // never null: the key light has z 0.6
  const li = (i) => litSpan(N[i][0], N[i][1], KEY, 0.72);
  const rm = (i) => litSpan(N[i][0], N[i][1], RIM, 0.38);
  band(() => [-1, 1], T.face);
  band((i) => [-1, sh(i)[0]], T.shade);
  band((i) => [sh(i)[1], 1], T.shade);
  band((i) => li(i) && [Math.max(-0.84, li(i)[0]), Math.min(0.84, li(i)[1])], T.lit);
  band((i) => rm(i) && [Math.max(-0.93, rm(i)[0]), Math.min(0.93, rm(i)[1])], T.rim);
  if (line) {
    g.strokeStyle = T.deep;
    g.lineWidth = line;
    for (const u of [-1, 1]) {
      g.beginPath();
      for (let i = 0; i <= n; i++) g.lineTo(...at(i, u));
      g.stroke();
    }
  }
  return at;
}

// The shapes of a clump of leaves: each lobe [x, y, r] (units) as a circle, and a fringe of leaf
// shapes about f long round its edge, pointing out, so its outline reads as leaves. Each shape is
// [x, y, rx, ry, angle] with its lobe's centre and radius after it, so the clump can be shifted
// and shrunk lobe by lobe.
function leafy(lobes, f, r) {
  const out = [];
  for (const [x, y, R] of lobes) {
    out.push([x, y, R * 0.9, R * 0.9, 0, x, y, R]);
    const n = Math.max(6, Math.round((TAU * R) / f));
    const a0 = r() * TAU;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + (r() - 0.5) * 0.6) / n) * TAU, fr = f * (0.34 + r() * 0.3);
      const d = R - fr * (0.25 + r() * 0.5);
      out.push([x + Math.cos(a) * d, y + Math.sin(a) * d, fr * 1.35, fr * 0.7, a + (r() - 0.5) * 0.7, x, y, R]);
    }
  }
  return out;
}

// The path of a clump (shapes from leafy), each lobe shifted by (dx, dy) times its radius and
// shrunk to k, and each shape grown by grow units.
function massPath(g, C, dx = 0, dy = 0, k = 1, grow = 0) {
  g.beginPath();
  for (const [x, y, rx, ry, a, cx, cy, R] of C) {
    const px = cx + (x - cx) * k + dx * R, py = cy + (y - cy) * k + dy * R, ax = rx * k + grow;
    g.moveTo(px + Math.cos(a) * ax, py + Math.sin(a) * ax);
    g.ellipse(px, py, ax, ry * k + grow, a, 0, TAU);
  }
}

// Paints a clump of leaves from the cool shade up to the light: a line in the deep tone round
// it, the shade with a sliver of warm rim light down its right-hand edges, the face and lit tones
// on each lobe shifted towards the light (so the edge between light and shade is as ragged as the
// leaves), and sky caught by the leaves along the tops. light, from 0 to 1, is how much of the
// sun reaches it: less on the far side of a crown and underneath.
function leafMass(g, C, T, line = 1, light = 1) {
  massPath(g, C, 0, 0, 1, line);
  g.fillStyle = T.deep;
  g.fill();
  g.save();
  massPath(g, C);
  g.clip();
  g.fillStyle = T.rim;
  g.fill();
  g.translate(-1.6, 0.5);
  massPath(g, C);
  g.fillStyle = T.shade;
  g.fill();
  g.translate(1.6, -0.5);
  const mf = 0.27 + 0.45 * (1 - light), ml = 0.6 + 0.55 * (1 - light);
  massPath(g, C, -0.6 * mf, -0.8 * mf, 0.86);
  g.fillStyle = T.face;
  g.fill();
  massPath(g, C, -0.6 * ml, -0.8 * ml, 0.62);
  g.fillStyle = T.lit;
  g.fill();
  if (light > 0.35) {
    const lobes = C.filter(([x, y, , , , cx, cy]) => x === cx && y === cy);
    const open = (px, py) => !lobes.some(([cx, cy, , , , , , R]) => Math.hypot(px - cx, py - cy) < R * 0.97);
    g.strokeStyle = T.sky;
    for (const [x, y, rx, ry, a, cx, cy, R] of C) {
      if (x === cx && y === cy) continue;
      const b = Math.atan2(y - cy, x - cx);
      if (b < -2.8 || b > -1.0 || !open(cx + Math.cos(b) * (R + rx * 0.5), cy + Math.sin(b) * (R + rx * 0.5))) continue;
      const lw = ry * 0.42;
      g.lineWidth = lw;
      g.beginPath();
      g.ellipse(x, y, rx - lw / 2, ry - lw / 2, a, -1.25, 1.25);
      g.stroke();
    }
  }
  g.restore();
}

// A feather palm frond from (x, y): its stalk sets off at angle a (radians, 0 = right) and bends
// down by droop (radians) over its length (len units); the leaflets hang from it in a serrated
// blade, lit along the stalk and darker towards their tips. back = in the shade of the crown.
function frond(g, x, y, a, len, droop, T, back = false) {
  const sd = Math.cos(a) >= -0.05 ? 1 : -1;
  const c = [x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5];
  const e = [c[0] + Math.cos(a + droop * sd) * len * 0.5, c[1] + Math.sin(a + droop * sd) * len * 0.5];
  const R = bez([x, y], c, e, 20), n = R.length - 1, i0 = 3;
  const lf = []; // [point on the stalk, direction the leaflet hangs, length]
  for (let i = i0; i <= n; i++) {
    const o = R[i - 1], q = R[Math.min(n, i + 1)];
    let tx = q[0] - o[0], ty = q[1] - o[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const nx = ty > 0 ? ty : -ty, ny = ty > 0 ? -tx : tx; // the normal on the lower side
    const s = ny < 0 ? -1 : 1;
    const dx = nx * s * 0.55 + tx * 0.35, dy = ny * s * 0.55 + ty * 0.35 + 0.6, dl = Math.hypot(dx, dy);
    const t = (i - i0) / (n - i0);
    lf.push([R[i], dx / dl, dy / dl, len * 0.26 * Math.pow(Math.sin(Math.PI * (0.08 + t * 0.9)), 0.7)]);
  }
  const blade = (k = 1) => {
    g.beginPath();
    for (let i = i0; i <= n; i++) g.lineTo(R[i][0], R[i][1]);
    for (let j = lf.length - 1; j >= 0; j--) {
      const [p, dx, dy, L] = lf[j];
      g.lineTo(p[0] + dx * L * k, p[1] + dy * L * k);
      if (j > 0 && k === 1) {
        const [p2, dx2, dy2, L2] = lf[j - 1], ml = (L + L2) * 0.21;
        g.lineTo((p[0] + p2[0]) / 2 + ((dx + dx2) / 2) * ml, (p[1] + p2[1]) / 2 + ((dy + dy2) / 2) * ml);
      }
    }
    g.closePath();
  };
  const away = !back && Math.cos(a) > 0.3; // turned away from the light
  const P = back ? T.back : T;
  blade();
  g.fillStyle = away ? P.shade : P.face;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = away ? P.face : P.lit;
  blade(0.42);
  g.fill();
  // the gaps between the leaflets
  g.strokeStyle = P.deep;
  g.lineWidth = 0.7;
  g.beginPath();
  for (let j = 1; j < lf.length; j++) {
    const [p, dx, dy, L] = lf[j], [p2, dx2, dy2, L2] = lf[j - 1], ml = (L + L2) * 0.21;
    const mx = (p[0] + p2[0]) / 2, my = (p[1] + p2[1]) / 2;
    g.moveTo(mx, my);
    g.lineTo(mx + ((dx + dx2) / 2) * ml, my + ((dy + dy2) / 2) * ml);
  }
  g.stroke();
  g.restore();
  blade();
  g.strokeStyle = P.deep;
  g.lineWidth = 0.6;
  g.stroke();
  // the stalk, catching the light
  g.beginPath();
  for (const p of R) g.lineTo(p[0], p[1]);
  g.strokeStyle = P.deep;
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = back ? P.lit : away ? T.rim : T.sky;
  g.lineWidth = 1.3;
  g.stroke();
}

// Coconut palm, about 10 m tall: a ringed grey-brown trunk rising from a swollen base and leaning
// over to a crown of arching feather fronds, with a bunch of coconuts under it and two dead fronds
// hanging below.
function drawPalm() {
  const Wm = 7.6, Hm = 10.2, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const BARK = plantTones('#7b6a58'), LEAF = plantTones('#3f8b3b'), DRY = plantTones('#a08250'), NUT = plantTones('#86862f');
  const top = [X(0.65), Y(8.5)];
  const trunk = bez([X(0), Y(0)], [X(-0.3), Y(5)], top, 30);
  const rad = Math.PI / 180;
  // fronds: angle (degrees, 0 = right, -90 = up), length (m), droop (degrees)
  const BACK = [[-60, 2.3, 40], [-122, 2.5, 40], [14, 2.8, 50], [166, 2.9, 50], [-90, 1.9, 30]];
  const FRONT = [[-148, 3.3, 62], [-32, 3.2, 62], [-92, 2.1, 90], [176, 3.2, 55], [4, 3.1, 55], [128, 2.6, 30], [52, 2.5, 30], [96, 1.8, 10]];
  const body = (g) => {
    for (const [a, len] of [[104, 2.2], [80, 2.0]]) frond(g, top[0], top[1] + 0.25 * m, a * rad, len * m, 0.15, DRY, true);
    const at = limb(g, trunk, (t) => (0.46 - 0.16 * t + 0.3 * Math.pow(1 - t, 12)) * m, BARK);
    // rings round the trunk, each with a ridge catching the light above it
    for (let i = 2; i < trunk.length - 1; i++) {
      const [x0, y0] = at(i, -0.94), [x1, y1] = at(i, 0.94), [xm, ym] = at(i, 0);
      g.strokeStyle = BARK.deep;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(xm, ym + 3, x1, y1);
      g.stroke();
      const [a0, b0] = at(i, -0.76), [a1, b1] = at(i, -0.16);
      g.strokeStyle = BARK.lit;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(a0, b0 - 1.3);
      g.lineTo(a1, b1 - 0.5);
      g.stroke();
    }
    for (const [a, len, d] of BACK) frond(g, top[0], top[1], a * rad, len * m, d * rad, LEAF, true);
    for (const [dx, dy] of [[-0.24, 0.24], [0.2, 0.3], [-0.02, 0.42], [0.36, 0.14]]) {
      const cx = top[0] + dx * m, cy = top[1] + dy * m, cr = 0.17 * m;
      for (const [ox, oy, k, col] of [[0, 0, 1, NUT.deep], [0, 0, 0.92, NUT.shade], [-0.18, -0.18, 0.7, NUT.face], [-0.36, -0.36, 0.34, NUT.lit]]) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(cx + ox * cr, cy + oy * cr, cr * k, 0, TAU);
        g.fill();
      }
    }
    for (const [a, len, d] of FRONT) frond(g, top[0], top[1], a * rad, len * m, d * rad, LEAF);
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.06 * m, 1.1 * m, 0.16 * m, 0.5);
  return plant(Wm, Hm, 0.7, { body, shadow });
}

// One tier of a conifer, its top at (x, yt) and its bottom edge at yb (units), its boughs
// reaching hwL to the left and hwR to the right and drooping dL and dR at their tips. The slopes
// are edged with tufts of needles pointing out and down, and more hang from the bottom edge, all
// at uneven spacings.
function tierPts(x, yt, yb, hwL, hwR, dL, dR, r, m) {
  const slope = (side, hw, drp) => {
    const out = [[x, yt]], ty = yb + drp, len = Math.hypot(hw, ty - yt);
    for (let t = 0; t < 1; ) {
      t = Math.min(1, t + ((0.28 + r() * 0.3) * m) / len);
      const bx = x + side * (hw * t + Math.sin(Math.PI * t) * 0.14 * m), by = yt + (ty - yt) * Math.pow(t, 0.9);
      const tf = (0.1 + r() * 0.14) * m;
      out.push([bx - side * 0.04 * m, by - 0.06 * m], [bx + side * tf * 0.6, by + tf]);
    }
    return out;
  };
  const right = slope(1, hwR, dR), left = slope(-1, hwL, dL), bottom = [];
  for (let u = 0; ; ) {
    u += ((0.22 + r() * 0.2) * m) / (hwL + hwR);
    if (u > 0.96) break;
    const bx = x + hwR - (hwL + hwR) * u, q = bx > x ? (bx - x) / hwR : (x - bx) / hwL;
    const by = yb + (bx > x ? dR : dL) * q * q, tf = (0.12 + r() * 0.2) * m;
    bottom.push([bx + 0.05 * m, by - 0.05 * m], [bx + (r() - 0.5) * 0.08 * m, by + tf]);
  }
  return { pts: [...right, ...bottom, ...left.slice().reverse()], left, bottom, x, yb, yt, hwL, hwR };
}

// Conifer, about 12 m tall, like the cedars along Hakone's old roads: a bare red-brown trunk
// under a narrow cone of drooping boughs in uneven tiers, each edged with needle tufts, lit and
// sky-lit on its upper left, in the cool shade beneath and down its far side, and shading the
// tier below. Snowy: snow lies along the tops of the boughs, blue where the tier above shades
// it, and has drifted round the foot.
function drawPine(snow) {
  const Wm = 6.0, Hm = 12.6, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const BARK = plantTones('#7b4b35'), LEAF = plantTones(snow ? '#2a5949' : '#2f6a40'), SNOW = plantTones('#eef3fb');
  const r = rng(snow ? 29 : 17);
  const tiers = [];
  for (let i = 0, n = 10; i < n; i++) {
    const t = i / (n - 1);
    const yb = 1.9 + 8.7 * t, ht = 1.5 + 0.9 * (1 - t), hw = (0.36 + 2.45 * Math.pow(1 - t, 1.1)) * m;
    const drop = () => (0.1 + r() * 0.22) * m * (0.4 + 0.6 * (1 - t));
    tiers.push(tierPts(X((r() - 0.5) * 0.1), Y(yb + ht), Y(yb), hw * (0.86 + r() * 0.26), hw * (0.86 + r() * 0.26), drop(), drop(), r, m));
  }
  let g0 = null;
  const poly = (pts, dx = 0, dy = 0) => {
    g0.beginPath();
    for (const [px, py] of pts) g0.lineTo(px + dx, py + dy);
    g0.closePath();
  };
  const body = (g) => {
    g0 = g;
    const at = limb(g, bez([X(0), H], [X(0.04), Y(5)], [X(0), Y(11.5)], 12), (t) => (0.5 - 0.38 * t + 0.22 * Math.pow(1 - t, 14)) * m, BARK);
    // fibrous bark down the bare foot of the trunk
    g.strokeStyle = BARK.deep;
    g.lineWidth = 0.7;
    for (const u of [-0.5, 0.05, 0.45]) {
      g.beginPath();
      for (let i = 0; i <= 3; i++) g.lineTo(...at(i, u));
      g.stroke();
    }
    // the snow on a tier: lying in shade, then in the light, then in full sun further left
    const snowPath = (S, hw) => {
      g.beginPath();
      for (const [dx, dy] of [[0, 0], [-hw * 0.45, 0], [-hw * 0.85, -0.1 * m]]) {
        S.forEach(([px, py], i) => (i ? g.lineTo : g.moveTo).call(g, px + dx, py + dy));
        g.closePath();
      }
    };
    let below = null;
    for (const tier of tiers) {
      const { pts, left, bottom, x, yb, yt, hwL, hwR } = tier, hw = (hwL + hwR) / 2;
      // the tier's shadow on the boughs below, falling down and to the right, and blue where it
      // falls on their snow
      const cast = bottom.concat([[x - hwL, yb - 0.5 * m], [x + hwR, yb - 0.5 * m]]);
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.globalAlpha = snow ? 0.38 : 0.5;
      g.fillStyle = LEAF.deep;
      poly(cast, 0.25 * m, 0.38 * m);
      g.fill();
      g.restore();
      if (below?.S) {
        g.save();
        poly(below.pts);
        g.clip();
        snowPath(below.S, below.hw);
        g.clip();
        poly(cast, 0.25 * m, 0.38 * m);
        g.fillStyle = SNOW.shade;
        g.fill();
        g.restore();
      }
      below = { pts, hw };
      poly(pts);
      g.strokeStyle = LEAF.deep;
      g.lineWidth = 1.4;
      g.stroke();
      g.fillStyle = LEAF.rim;
      g.fill();
      g.save();
      g.clip();
      poly(pts, -1.6, 0.4);
      g.fillStyle = LEAF.shade;
      g.fill();
      poly(pts, -hw * 0.45, -0.06 * m);
      g.fillStyle = LEAF.face;
      g.fill();
      poly(pts, -hw * 0.85, -0.18 * m);
      g.fillStyle = LEAF.lit;
      g.fill();
      // the undersides of the boughs along the bottom edge
      g.beginPath();
      for (const p of bottom) g.lineTo(p[0], p[1]);
      for (let i = bottom.length - 1; i >= 0; i--) g.lineTo(bottom[i][0], bottom[i][1] - 0.3 * m);
      g.fillStyle = LEAF.shade;
      g.fill();
      // sky caught by the needles along the upper slope
      g.beginPath();
      for (const p of left) g.lineTo(p[0], p[1]);
      g.strokeStyle = LEAF.sky;
      g.lineWidth = 0.14 * m;
      g.stroke();
      if (snow) {
        // snow along the tops of the boughs (the tier above hides the rest), down to a lumpy line
        // that comes lower out towards the tips, a different depth on each tier
        const S = [[x + hwR + 9, yt - 9], [x - hwL - 9, yt - 9]];
        const k = Math.max(4, Math.round((hwL + hwR) / (0.28 * m))), sc = 0.42 + r() * 0.2, st = 0.1 + r() * 0.1;
        for (let i = 0; i <= k; i++) {
          const u = -1 + (2 * i) / k, sx = x + u * ((u < 0 ? hwL : hwR) + 4), sy = yb - (sc - (sc - st) * u * u + (r() - 0.5) * 0.1) * m;
          S.push([sx, sy - 0.04 * m], [sx + (hw / k) * 0.6, sy + (0.06 + r() * r() * 0.22) * m]);
        }
        poly(S);
        g.fillStyle = SNOW.shade;
        g.fill();
        poly(S, -hw * 0.45, 0);
        g.fillStyle = SNOW.face;
        g.fill();
        poly(S, -hw * 0.85, -0.1 * m);
        g.fillStyle = '#ffffff';
        g.fill();
        below.S = S;
      }
      g.restore();
    }
    if (snow) {
      // snow drifted round the foot of the trunk
      g.beginPath();
      g.ellipse(X(0.1), H, 1.0 * m, 0.34 * m, 0, Math.PI, TAU);
      g.fillStyle = SNOW.shade;
      g.fill();
      g.beginPath();
      g.ellipse(X(-0.1), H + 0.04 * m, 0.82 * m, 0.32 * m, 0, Math.PI, TAU);
      g.fillStyle = SNOW.face;
      g.fill();
    }
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.06 * m, 1.6 * m, 0.2 * m, 0.5);
  return plant(Wm, Hm, 0.83, { body, shadow });
}

// Broadleaf tree, recoloured per region: maples and ginkgos in autumn, a lone tree in the fields
// and, in pale pinks, cherries in blossom like the ones that line the Hakone Turnpike. A trunk
// forks into limbs under a dome of leaf clumps, painted from the top down so each clump's lit top
// lies against the shade under the one above; the limbs show in the gaps. Each colour gets its
// own crown (seeded by the colour); blossom gets a cherry's dark, banded bark and a wider, lower
// crown on longer, more crooked limbs.
function drawTree(col) {
  const [h, , l] = rgb2hsl(hex(col));
  const blossom = l > 0.7 && (h > 0.8 || h < 0.03);
  const Wm = blossom ? 8.8 : 7.8, Hm = blossom ? 7.4 : 8.4, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const LEAF = plantTones(col, blossom ? 0.4 : 0), BARK = plantTones(blossom ? '#5d4549' : '#6e4f39');
  const r = rng(parseInt(col.slice(1), 16) * 7 + 1);
  // the crown: clumps round an ellipse (metres), each lit by where it is on the crown
  const cy = blossom ? 4.55 : 5.3, rx = Wm / 2 - 1.25, ry = blossom ? 1.7 : 2.05, fork = blossom ? 1.6 : 2.1;
  const mass = ([u, v, rr]) => {
    const x = u * rx + (r() - 0.5) * 0.4, y = cy + v * ry + (r() - 0.5) * 0.3;
    const lobes = [[X(x), Y(y), rr * 0.62 * m]];
    const k = 3 + Math.floor(r() * 3);
    for (let i = 0; i < k; i++) {
      const a = (i / k) * TAU + r() * 0.8;
      lobes.push([X(x + Math.cos(a) * rr * 0.5), Y(y + Math.sin(a) * rr * 0.42), rr * (0.36 + r() * 0.14) * m]);
    }
    return { C: leafy(lobes, 0.3 * m, r), light: Math.max(0.05, Math.min(1, 0.55 - 0.4 * u + 0.45 * v)) };
  };
  // top first, so lower clumps lie over the ones above
  const BACKM = [[0, 0.88, 1.1], [-0.6, 0.5, 1.2], [0.55, 0.55, 1.2], [-0.92, -0.15, 1.05], [0.92, -0.1, 1.05], [0.05, -0.3, 1.1]].map(mass);
  const FRONTM = [[0, 0.82, 1.05], [-0.32, 0.38, 1.2], [0.36, 0.34, 1.2], [-0.95, 0.12, 0.95], [0.98, 0.05, 0.9], [0.02, -0.12, 1.0], [-0.66, -0.42, 1.15], [0.62, -0.46, 1.15]].map(mass);
  // limbs from the fork: [end x, end y, width at the fork, bend x, bend y] (m)
  const LIMBS = blossom
    ? [[-3.0, 3.9, 0.24, -1.4, 2.4], [-1.1, 5.4, 0.22, -0.5, 3.4], [1.2, 5.3, 0.22, 0.5, 3.4], [3.1, 4.1, 0.24, 1.5, 2.5]]
    : [[-2.0, 4.6, 0.28, -0.6, 3.3], [0.3, 6.4, 0.27, 0.1, 4.4], [1.9, 4.8, 0.27, 0.7, 3.4]];
  const body = (g) => {
    for (const { C, light } of BACKM) leafMass(g, C, LEAF.back, 1, light * 0.6);
    for (const [ex, ey, w, bx, by] of LIMBS) {
      const pts = crook(bez([X(0.05), Y(fork - 0.3)], [X(bx), Y(by)], [X(ex), Y(ey)], 12), (blossom ? 0.22 : 0.12) * m, r);
      limb(g, pts, (t) => w * m * (1 - 0.6 * t), BARK, 0.5);
      if (Math.abs(ex) > 1) {
        // a side limb from just past halfway, reaching up and out
        const [sx, sy] = pts[7], s = Math.sign(ex);
        limb(g, crook(bez([sx, sy], [sx + s * 0.2 * m, sy - 0.7 * m], [sx + s * 0.5 * m, sy - 1.3 * m], 8), 0.08 * m, r), (t) => w * 0.5 * m * (1 - 0.6 * t), BARK, 0.5);
      }
    }
    const at = limb(g, bez([X(0), H], [X(0.04), Y(fork * 0.5)], [X(0.05), Y(fork)], 6), (t) => (0.52 - 0.14 * t + 0.26 * Math.pow(1 - t, 10)) * m, BARK);
    if (blossom) {
      // the bands of pores across a cherry's bark
      g.strokeStyle = BARK.sky;
      g.lineWidth = 0.8;
      for (const j of [1, 2, 3, 4]) {
        g.beginPath();
        g.moveTo(...at(j, -0.7));
        g.lineTo(...at(j, 0.5));
        g.stroke();
      }
    }
    for (const { C, light } of FRONTM) leafMass(g, C, LEAF, 1, light);
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.06 * m, 2.0 * m, 0.24 * m, 0.42);
  return plant(Wm, Hm, 0.7, { body, shadow });
}

// Bush, about 1.4 m tall: a mound of leaf clumps, the one behind in the shade of the front.
function drawBush(col = '#3c8d3f') {
  const Wm = 2.6, Hm = 1.5, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const T = plantTones(col), r = rng(3);
  const L = (lobes) => leafy(lobes.map(([x, y, rr]) => [X(x), Y(y), rr * m]), 0.22 * m, r);
  const back = L([[-0.5, 0.9, 0.46], [0.2, 1.02, 0.44], [0.78, 0.78, 0.38]]);
  const front = L([[-0.86, 0.36, 0.42], [-0.3, 0.56, 0.54], [0.42, 0.5, 0.52], [0.94, 0.3, 0.34]]);
  const body = (g) => {
    leafMass(g, back, T.back, 0.8, 0.6);
    leafMass(g, front, T, 0.8, 0.85);
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.04 * m, 1.35 * m, 0.14 * m, 0.55);
  return plant(Wm, Hm, 0, { body, shadow }, 2);
}

// A saguaro column along pts (units), w across and rounded off at its end: ribs run along it,
// each a groove a tone darker than the flesh round it with a ridge catching the light beside it.
function column(g, pts, w, T) {
  const n0 = pts.length - 1, [px, py] = pts[n0], [qx, qy] = pts[n0 - 1];
  const dl = Math.hypot(px - qx, py - qy), ux = (px - qx) / dl, uy = (py - qy) / dl;
  const P = pts.slice(), Wd = pts.map(() => w);
  for (let k = 1; k <= 6; k++) {
    const a = (k / 6) * (Math.PI / 2);
    P.push([px + (ux * Math.sin(a) * w) / 2, py + (uy * Math.sin(a) * w) / 2]);
    Wd.push(Math.max(0.5, w * Math.cos(a)));
  }
  const at = limb(g, P, (t, i) => Wd[i], T, 1.3);
  g.lineCap = 'round';
  for (let k = 1; k < 8; k++) {
    const u = Math.sin(-Math.PI / 2 + (k / 8) * Math.PI), lw = 0.4 + 0.6 * Math.sqrt(1 - u * u);
    for (let i = 0; i < P.length - 1; i++) {
      const b = at.lum(i, u);
      g.strokeStyle = b > 0.72 ? T.face : b > 0.49 ? T.shade : T.deep;
      g.lineWidth = 1.3 * lw;
      g.beginPath();
      g.moveTo(...at(i, u));
      g.lineTo(...at(i + 1, u));
      g.stroke();
      const s = at.lum(i, u - 0.1) > at.lum(i, u + 0.1) ? -0.13 : 0.13;
      if (at.lum(i, u + s) > 0.62) {
        g.strokeStyle = T.sky;
        g.lineWidth = 0.8 * lw;
        g.beginPath();
        g.moveTo(...at(i, u + s));
        g.lineTo(...at(i + 1, u + s));
        g.stroke();
      }
    }
  }
}

// Saguaro, about 7 m tall: a ribbed column with two arms that curve up from it.
function drawCactus() {
  const Wm = 3.2, Hm = 7.3, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const T = plantTones('#5b9650');
  // an arm: out from the trunk at height y0, curving up at x1 to its top at y1 (metres)
  const arm = (g, x1, y0, y1, w) => {
    const s = Math.sign(x1), rE = 0.4, pts = [];
    for (let i = 0; i <= 4; i++) pts.push([X((x1 - s * rE) * (i / 4)), Y(y0)]);
    for (let i = 1; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2);
      pts.push([X(x1 - s * rE + s * rE * Math.sin(a)), Y(y0 + rE - rE * Math.cos(a))]);
    }
    for (let i = 1; i <= 6; i++) pts.push([X(x1), Y(y0 + rE + (y1 - w / 2 - y0 - rE) * (i / 6))]);
    column(g, pts, w * m, T);
  };
  const body = (g) => {
    arm(g, -1.0, 2.7, 5.0, 0.44);
    arm(g, 0.95, 3.5, 5.9, 0.42);
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push([X(0), Y(((7.1 - 0.32) * i) / 12)]);
    column(g, pts, 0.64 * m, T);
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.05 * m, 0.9 * m, 0.14 * m, 0.5);
  return plant(Wm, Hm, 0.67, { body, shadow });
}

// Dead tree, about 6 m tall: a gnarled trunk splitting into bare, weathered limbs and twigs.
function drawDeadTree() {
  const Wm = 5.6, Hm = 6.6, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m;
  const T = plantTones('#857870');
  const body = (g) => {
    const r = rng(5), twigs = [];
    const grow = (x, y, a, len, w, depth, first) => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, bend = (r() - 0.5) * 0.35 * len;
      const cx = (x + ex) / 2 - Math.sin(a) * bend, cy = (y + ey) / 2 + Math.cos(a) * bend;
      if (w < 2.4) twigs.push([x, y, cx, cy, ex, ey, w]);
      else limb(g, bez([x, y], [cx, cy], [ex, ey], 6), first ? (t) => w * (1 - 0.35 * t) + 0.24 * m * Math.pow(1 - t, 8) : (t) => w * (1 - 0.35 * t), T, 0.5);
      if (depth > 0) {
        const sp = 0.4 + r() * 0.25;
        grow(ex, ey, a - sp * (0.6 + r() * 0.6), len * (0.62 + r() * 0.15), w * 0.62, depth - 1);
        grow(ex, ey, a + sp * (0.6 + r() * 0.6), len * (0.6 + r() * 0.15), w * 0.58, depth - 1);
      }
    };
    grow(X(0), H, -Math.PI / 2 + 0.05, 2.0 * m, 0.42 * m, 5, true);
    g.strokeStyle = T.shade;
    g.lineCap = 'round';
    for (const [x, y, cx, cy, ex, ey, w] of twigs) {
      g.lineWidth = Math.max(0.9, w);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.stroke();
    }
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.05 * m, 0.9 * m, 0.13 * m, 0.5);
  return plant(Wm, Hm, 0.35, { body, shadow });
}

// A patch of ripe wheat, about 1 m tall: stalks fanning out a little from the ground under a
// crowd of slender golden ears, lit and sky-lit along the top on the side towards the light, in
// the cool shade down among the stalks.
function drawWheat() {
  const Wm = 2.4, Hm = 1.25, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const T = plantTones('#d8a846');
  const body = (g) => {
    const r = rng(7);
    const top = (x) => 0.86 + 0.06 * Math.sin(x * 4.3 + 0.5) + 0.04 * Math.sin(x * 11.3) - 0.26 * Math.pow(Math.abs(x) / 1.1, 2.5);
    // a stalk from the ground up to an ear at (x, y) (metres): the ear a slender spike of grain,
    // in face with lit down the side towards the light
    const stalk = (x, y, P, face, lit) => {
      const x0 = x * 0.6 + (r() - 0.5) * 0.1, a = Math.atan2(x - x0, y) * 1.3 + 0.1 + (r() - 0.5) * 0.35;
      g.strokeStyle = face;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(X(x0), H);
      g.quadraticCurveTo(X(x0 + (x - x0) * 0.25), Y(y * 0.5), X(x), Y(y));
      g.stroke();
      g.save();
      g.translate(X(x), Y(y));
      g.rotate(a);
      const L = (0.1 + r() * 0.035) * m, w = 0.026 * m;
      const spike = (k) => {
        g.beginPath();
        g.moveTo(0, k);
        g.quadraticCurveTo(w * 1.6 + k, -L * 0.45, 0, -L - k * 1.5);
        g.quadraticCurveTo(-w * 1.6 - k, -L * 0.45, 0, k);
      };
      spike(0.7);
      g.fillStyle = P.deep;
      g.fill();
      spike(0);
      g.fillStyle = face;
      g.fill();
      if (lit) {
        g.clip();
        g.translate(-w * 0.6, -w * 0.3);
        spike(0);
        g.fillStyle = lit;
        g.fill();
      }
      g.restore();
    };
    // the stalks behind, in the shade of the rest
    g.beginPath();
    g.moveTo(X(-0.45), H);
    for (let x = -0.72; x <= 0.7201; x += 0.035) g.lineTo(X(x), Y(top(x) * (0.84 + 0.06 * Math.sin(x * 37))));
    g.lineTo(X(0.45), H);
    g.closePath();
    g.fillStyle = T.shade;
    g.fill();
    for (let i = 0; i < 28; i++) {
      const x = -1.0 + 2.0 * r();
      stalk(x, top(x) * (0.98 + r() * 0.06), T.back, T.back.face);
    }
    for (let i = 0; i < 26; i++) {
      const x = -1.02 + 2.04 * r();
      stalk(x, top(x) * (0.93 + r() * 0.06), T, T.face, x < 0.4 ? T.lit : null);
    }
    // the cool shade down among the stalks
    g.save();
    g.beginPath();
    g.moveTo(X(-0.6), H);
    for (let x = -0.6; x <= 0.6001; x += 0.04) g.lineTo(X(x), Y(0.16 + (x > 0.3 ? (x - 0.3) * 0.4 : 0) + r() * 0.14));
    g.lineTo(X(0.6), H);
    g.closePath();
    g.fillStyle = T.shade;
    g.globalAlpha = 0.8;
    g.fill();
    g.restore();
    for (let i = 0; i < 22; i++) {
      const x = -0.98 + 1.96 * r(), far = x > 0.5;
      stalk(x, top(x) * (0.86 + r() * 0.06), T, far ? T.face : T.lit, far ? T.rim : T.sky);
    }
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.03 * m, 1.1 * m, 0.1 * m, 0.45);
  return plant(Wm, Hm, 0, { body, shadow, ink: 0.7 }, 2);
}

// ---------------------------------------------------------------------------
// Rocks: boulders by the road in the stone of their region, finished like the plants (inkFinish)
// and drawn to real size. Each is built of lumps of rock, ellipsoids cut by planes, so it has flat
// faces and sharp edges as well as rounded ones. It's painted a pixel at a time, the way anime
// backgrounds paint rocks: in flat tones, from the road's blue-grey shade through the face to a lit
// tone, with sky caught by the faces turned up, a sliver of warm rim light down the edge away from
// the light, and light bounced up from the ground under the overhangs. The faces are chipped into
// facets, so the edge between light and shade is broken, and the edges that stand out catch the
// light. Cracks are drawn dark with a lit lip, and so are the creases where one lump meets another.
// ---------------------------------------------------------------------------

const RK_TILT = 0.17; // how far the camera looks down on a rock (radians, about 10°)
const RK_C = Math.cos(RK_TILT), RK_S = Math.sin(RK_TILT);
// A rock's world is in metres, x right, y up and z towards you. Seen from the camera, the screen's
// x is the world's, its y runs up along (0, RK_C, -RK_S), and depth t towards you along
// (0, RK_S, RK_C): screen point (sx, sy) at depth t is the world point
// (sx, sy RK_C + t RK_S, t RK_C - sy RK_S). rkWorld turns KEY and RIM (y down) into this world.
const rkWorld = ([x, y, z]) => [x, z * RK_S - y * RK_C, y * RK_S + z * RK_C];
const RK_KEY = rkWorld(KEY), RK_RIM = rkWorld(RIM);

// A hash of three integers, 32 bits.
function ihash(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

// Smooth value noise from -1 to 1, about one bump to the unit.
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const a = ihash(xi, yi, zi), b = ihash(xi + 1, yi, zi), c = ihash(xi, yi + 1, zi), d = ihash(xi + 1, yi + 1, zi);
  const e = ihash(xi, yi, zi + 1), f = ihash(xi + 1, yi, zi + 1), g = ihash(xi, yi + 1, zi + 1), h = ihash(xi + 1, yi + 1, zi + 1);
  const ab = a + (b - a) * u, cd = c + (d - c) * u, ef = e + (f - e) * u, gh = g + (h - g) * u;
  const lo = ab + (cd - ab) * v, hi = ef + (gh - ef) * v;
  return (lo + (hi - lo) * w) / 2147483648 - 1;
}

// The cells of a jittered grid, size metres apart, over the box from lo to hi (with room to
// spare): each cell's point and hash, worked out once for the rock.
function cellGrid(size, salt, lo, hi) {
  const k = 1 / size, i0 = Math.floor(lo[0] * k) - 2, j0 = Math.floor(lo[1] * k) - 2, l0 = Math.floor(lo[2] * k) - 2;
  const ni = Math.floor(hi[0] * k) + 3 - i0, nj = Math.floor(hi[1] * k) + 3 - j0, nl = Math.floor(hi[2] * k) + 3 - l0;
  const n = ni * nj * nl, P = new Float64Array(n * 3), H = new Uint32Array(n);
  for (let l = 0, p = 0; l < nl; l++) {
    for (let j = 0; j < nj; j++) {
      for (let i = 0; i < ni; i++, p++) {
        const h = ihash(i0 + i + salt, j0 + j, l0 + l);
        H[p] = h;
        P[p * 3] = i0 + i + (h & 1023) / 1024;
        P[p * 3 + 1] = j0 + j + ((h >>> 10) & 1023) / 1024;
        P[p * 3 + 2] = l0 + l + (h >>> 20) / 4096;
      }
    }
  }
  return { k, size, i0, j0, l0, ni, nj, nl, P, H };
}

// The cell of grid G that the point (x, y, z) lies in: VOR.id and VOR.id2 are the hashes of that
// cell and the next nearest, VOR.edge how far it is to the border between them (m), and
// (VOR.nx, VOR.ny, VOR.nz) the border's normal. full: search all 27 cells round the point,
// rather than the 8 on its side, which now and then picks the wrong one (good enough for facets).
const VOR = { id: 0.5, id2: 0.5, edge: 0.5, nx: 0.5, ny: 0.5, nz: 0.5 };
function nearCell(G, x, y, z, full) {
  x *= G.k; y *= G.k; z *= G.k;
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), n = full ? 3 : 2;
  const cl = (v, m) => (v < 0 ? 0 : v > m - n ? m - n : v);
  const ai = cl((full || x - xi < 0.5 ? xi - 1 : xi) - G.i0, G.ni), aj = cl((full || y - yi < 0.5 ? yi - 1 : yi) - G.j0, G.nj);
  const al = cl((full || z - zi < 0.5 ? zi - 1 : zi) - G.l0, G.nl);
  const P = G.P, ni = G.ni, nj = G.nj;
  let d1 = 1e9, d2 = 1e9, p1 = 0, p2 = 0;
  for (let l = al; l < al + n; l++) {
    for (let j = aj; j < aj + n; j++) {
      for (let p = (l * nj + j) * ni + ai, e = p + n; p < e; p++) {
        const dx = P[p * 3] - x, dy = P[p * 3 + 1] - y, dz = P[p * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz;
        if (d < d1) { d2 = d1; p2 = p1; d1 = d; p1 = p; } else if (d < d2) { d2 = d; p2 = p; }
      }
    }
  }
  const ax = P[p1 * 3], ay = P[p1 * 3 + 1], az = P[p1 * 3 + 2], bx = P[p2 * 3], by = P[p2 * 3 + 1], bz = P[p2 * 3 + 2];
  let nx = bx - ax, ny = by - ay, nz = bz - az;
  const ln = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= ln; ny /= ln; nz /= ln;
  VOR.id = G.H[p1];
  VOR.id2 = G.H[p2];
  VOR.edge = (((ax + bx) / 2 - x) * nx + ((ay + by) / 2 - y) * ny + ((az + bz) / 2 - z) * nz) * G.size;
  VOR.nx = nx; VOR.ny = ny; VOR.nz = nz;
}

// A lump of rock: an ellipsoid (centre c and radii r in metres, turned by yaw about the upright
// and leaning by lean to the side) standing on the ground (y >= 0) and cut by planes, each
// [nx, ny, nz, d] keeping the side where n·p <= d. cut(n, k) is the plane square to n that cuts
// k of the way out from the centre to the ellipsoid's surface. Holds what tracing rays takes.
function rockLump(c, r, yaw, lean) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cl = Math.cos(lean), sl = Math.sin(lean);
  const ax = [[cl * cy, sl * cy, -sy], [-sl, cl, 0], [cl * sy, sl * sy, cy]]; // its axes
  const M = new Float64Array(9); // world to the unit sphere: axis i over radius i
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) M[i * 3 + k] = ax[i][k] / r[i];
  const row = (v) => [0, 1, 2].map((i) => M[i * 3] * v[0] + M[i * 3 + 1] * v[1] + M[i * 3 + 2] * v[2]);
  const L = { c, r, M, A: row([1, 0, 0]), B: row([0, RK_C, -RK_S]), C: row(c).map((v) => -v), D: row([0, RK_S, RK_C]), K: row(RK_KEY) };
  L.a = L.D[0] ** 2 + L.D[1] ** 2 + L.D[2] ** 2;
  L.ka = L.K[0] ** 2 + L.K[1] ** 2 + L.K[2] ** 2;
  // how far the ellipsoid reaches from its centre along the unit vector u
  const reach = (u) => Math.hypot(...ax.map((a, i) => r[i] * (a[0] * u[0] + a[1] * u[1] + a[2] * u[2])));
  L.cut = (n, k) => {
    const l = Math.hypot(...n), u = n.map((v) => v / l);
    return [...u, u[0] * c[0] + u[1] * c[1] + u[2] * c[2] + reach(u) * k];
  };
  // its box on screen, and the sphere round it, so rays that miss it can skip it quickly
  const ex = reach([1, 0, 0]), ey = reach([0, RK_C, -RK_S]), my = c[1] * RK_C - c[2] * RK_S;
  L.x0 = c[0] - ex; L.x1 = c[0] + ex; L.y0 = my - ey; L.y1 = my + ey;
  L.rr = Math.max(...r) ** 2;
  // the planes, and the ground: each its normal and d, then n·(right, up, towards you) on
  // screen, and n·KEY
  L.set = (list) => {
    const all = [...list, [0, -1, 0, 0]];
    L.P = new Float64Array(all.length * 8);
    all.forEach(([nx, ny, nz, d], k) => L.P.set([nx, ny, nz, d, nx, ny * RK_C - nz * RK_S, ny * RK_S + nz * RK_C,
      nx * RK_KEY[0] + ny * RK_KEY[1] + nz * RK_KEY[2]], k * 8));
    return L;
  };
  L.hit = false;
  L.hi = L.lo = L.hi2 = L.q0 = L.q1 = L.q2 = 0.5;
  L.hiId = L.loId = L.hi2Id = 0;
  L.dark = -9; // a plane that's the inside of a crack, if any
  return L.set([]);
}

// Traces the ray through screen point (sx, sy) into lump L. The ray runs from you into the
// screen, with t how far towards you a point on it is: L.hi is where it enters the lump and L.lo
// where it leaves, L.hiId and L.loId which surface each is on (-1 the ellipsoid, else a plane),
// and L.hi2 and L.hi2Id where it would have entered without L.hiId's surface (for the edges).
// L.hit says whether it goes through the lump at all.
function traceLump(L, sx, sy) {
  L.hit = false;
  if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) return;
  const A = L.A, B = L.B, C = L.C, D = L.D;
  const q0 = sx * A[0] + sy * B[0] + C[0], q1 = sx * A[1] + sy * B[1] + C[1], q2 = sx * A[2] + sy * B[2] + C[2];
  const b = q0 * D[0] + q1 * D[1] + q2 * D[2], disc = b * b - L.a * (q0 * q0 + q1 * q1 + q2 * q2 - 1);
  if (disc <= 0) return;
  const sq = Math.sqrt(disc), P = L.P;
  let hi = (sq - b) / L.a, lo = (-sq - b) / L.a, hiId = -1, loId = -1, hi2 = Infinity, hi2Id = -2;
  for (let o = 0; o < P.length; o += 8) {
    const nw = P[o + 6], num = P[o + 3] - sx * P[o + 4] - sy * P[o + 5];
    if (nw > 1e-6) {
      const t = num / nw;
      if (t < hi) { hi2 = hi; hi2Id = hiId; hi = t; hiId = o / 8; } else if (t < hi2) { hi2 = t; hi2Id = o / 8; }
    } else if (nw < -1e-6) {
      const t = num / nw;
      if (t > lo) { lo = t; loId = o / 8; }
    } else if (num < 0) return;
  }
  if (hi <= lo) return;
  L.hit = true;
  L.hi = hi; L.lo = lo; L.hi2 = hi2;
  L.hiId = hiId; L.loId = loId; L.hi2Id = hi2Id;
  L.q0 = q0; L.q1 = q1; L.q2 = q2;
}

// The outward normal of surface s of lump L (as traceLump numbers them) where the last ray
// traced through it is at depth t, into RN.
const RN = new Float64Array(3);
function lumpNormal(L, s, t) {
  if (s >= 0) {
    RN[0] = L.P[s * 8]; RN[1] = L.P[s * 8 + 1]; RN[2] = L.P[s * 8 + 2];
    return RN;
  }
  const D = L.D, M = L.M, q0 = L.q0 + t * D[0], q1 = L.q1 + t * D[1], q2 = L.q2 + t * D[2];
  const x = M[0] * q0 + M[3] * q1 + M[6] * q2, y = M[1] * q0 + M[4] * q1 + M[7] * q2, z = M[2] * q0 + M[5] * q1 + M[8] * q2;
  const l = Math.sqrt(x * x + y * y + z * z) || 1;
  RN[0] = x / l; RN[1] = y / l; RN[2] = z / l;
  return RN;
}

// How fast the depth of a surface with normal (x, y, z) changes across the screen, per metre
// right and up: into RG[o], RG[o + 1].
const RG = new Float64Array(4);
function depthSlope(x, y, z, o) {
  let nw = y * RK_S + z * RK_C;
  if (Math.abs(nw) < 0.03) nw = nw < 0 ? -0.03 : 0.03;
  RG[o] = -x / nw;
  RG[o + 1] = -(y * RK_C - z * RK_S) / nw;
}

// How many units across the screen it is to where two surfaces of the last ray traced meet, the
// one at depth ta (depth slope in RG[0..1]) and the one at depth tb (RG[2..3]).
const apart = (ta, tb) => ((tb - ta) / (Math.hypot(RG[2] - RG[0], RG[3] - RG[1]) + 1e-6)) * PM;

// Whether lump L stands between the point (x, y, z) and the key light.
function lumpShades(L, x, y, z) {
  const M = L.M, c = L.c, dx = x - c[0], dy = y - c[1], dz = z - c[2];
  const s = -(dx * RK_KEY[0] + dy * RK_KEY[1] + dz * RK_KEY[2]), dd = dx * dx + dy * dy + dz * dz;
  if ((s < 0 ? dd : dd - s * s) > L.rr) return false; // the ray towards the light misses its sphere
  const q0 = M[0] * dx + M[1] * dy + M[2] * dz, q1 = M[3] * dx + M[4] * dy + M[5] * dz, q2 = M[6] * dx + M[7] * dy + M[8] * dz;
  const K = L.K, b = q0 * K[0] + q1 * K[1] + q2 * K[2], disc = b * b - L.ka * (q0 * q0 + q1 * q1 + q2 * q2 - 1);
  if (disc <= 0) return false;
  const sq = Math.sqrt(disc), P = L.P;
  let hi = (sq - b) / L.ka, lo = Math.max(0.005, (-sq - b) / L.ka);
  for (let o = 0; o < P.length && hi > lo; o += 8) {
    const nl = P[o + 7], num = P[o + 3] - P[o] * x - P[o + 1] * y - P[o + 2] * z;
    if (nl > 1e-6) hi = Math.min(hi, num / nl);
    else if (nl < -1e-6) lo = Math.max(lo, num / nl);
    else if (num < 0) return false;
  }
  return hi > lo;
}

// A stone's tones, each [r, g, b], in the order the painting picks them: the shade, face, lit
// tone, sky (on faces turned up), rim light, the shade lit by the ground (ground) under an
// overhang, and the deep tone for cracks and creases.
const SHADE = 0, FACE = 1, LIT = 2, SKY = 3, RIMT = 4, BOUNCE = 5, DEEP = 6;
const rgbOf = (s) => (s[0] === '#' ? hex(s) : s.match(/[\d.]+/g).slice(0, 3).map(Number));
function stoneTones(col, ground) {
  const T = plantTones(col), o = ['shade', 'face', 'lit', 'sky', 'rim'].map((k) => rgbOf(T[k]));
  return [...o, mixRgb(o[SHADE], hex(ground), 0.24), rgbOf(T.deep)];
}
// Black basalt and lava crust on the volcano road, painted as they look at night: lit dimly by
// the glowing sky and from behind by the glow of the lava.
const BASALT_T = [[40, 29, 41], [64, 46, 58], [94, 61, 72], [112, 64, 70], [236, 128, 76], [52, 33, 40], [17, 11, 19]];
const CRUST_T = [[30, 21, 29], [47, 33, 41], [74, 47, 55], [86, 49, 53], [240, 116, 56], [78, 34, 28], [12, 8, 12]];
const SNOW_T = (() => {
  const T = plantTones('#eef3fb'), sh = rgbOf(T.shade), fa = hex('#eef3fb');
  return [sh, fa, WHITE, WHITE, fa, sh, rgbOf(T.deep)];
})();

// The stones. cuts: how many planes cut each lump, and depth how far out they cut (a fraction of
// the way to the surface: lower is blockier); cell: the size of the facets (m), and tilt how far
// each turns from the surface; cracks: how many across the boulder; pocks: how many small pits;
// beds: the layers of sandstone, thick (m), each a shade lighter or darker (tone), dipping by dip,
// some of their partings weathered into rows of pits (pits), and now and then one of the other
// colour (alt, altP).
const STONES = {
  // Desert Dunes: buff sandstone, its beds weathered into honeycomb pits
  sandstone: { col: '#c08a5a', ground: '#eab56a', seed: 1, cuts: [6, 9], depth: [0.78, 0.92], cell: 0.42, tilt: 0.22,
    cracks: 2, beds: { thick: [0.07, 0.2], tone: 0.07, dip: 0.07, pits: 0.3 } },
  // Red Canyon: red sandstone in bold bands, broken into blocks
  redstone: { col: '#a6503a', ground: '#c45a32', seed: 2, cuts: [8, 11], depth: [0.72, 0.88], cell: 0.46, tilt: 0.22,
    cracks: 3, flat: true, beds: { thick: [0.1, 0.3], tone: 0.06, dip: -0.05, pits: 0.12, alt: '#cd8a62', altP: 0.35 } },
  // Pine Ridge and Crystal Lake: grey andesite, like Hakone's, with moss on its tops
  mossy: { col: '#8d8a84', ground: '#4f9a3f', seed: 3, cuts: [4, 6], depth: [0.85, 0.96], cell: 0.38, tilt: 0.2,
    cracks: 2, pocks: 0.3, moss: '#587a33' },
  // Snow Pass: the andesite under snow
  snowy: { col: '#7b7a81', ground: '#f4f8fc', seed: 4, cuts: [5, 7], depth: [0.82, 0.95], cell: 0.4, tilt: 0.2,
    cracks: 2, pocks: 0.2, snow: true },
  // Storm Coast: dark stone, wet with the rain
  wet: { col: '#4c4f57', ground: '#5a6b5a', seed: 5, cuts: [5, 8], depth: [0.8, 0.94], cell: 0.38, tilt: 0.2,
    cracks: 2, pocks: 0.35, wet: true },
  // Volcano Road: black basalt, full of gas holes
  basalt: { tones: BASALT_T, seed: 6, cuts: [6, 9], depth: [0.78, 0.92], cell: 0.4, tilt: 0.22, cracks: 2, pocks: 0.55 },
  // and lumps of lava, their crust split by glowing cracks
  lava: { tones: CRUST_T, seed: 7, cuts: [3, 5], depth: [0.86, 0.96], cell: 0.36, tilt: 0.2, cracks: 0, lava: true },
};

// The lumps a boulder is built of (shape 1 to 3): a big rounded boulder with a stone at its foot,
// a long low one split in two, and a tall blocky one leaning over, with stones round it. Returns
// them and how many of them, from the first, are the boulder you run into.
function rockLumps(shape, S, r) {
  const j = (a, b) => a + (b - a) * r();
  const lump = (c, rad, yaw, lean, extra = [], dark = false) => {
    const L = rockLump(c, rad, yaw, lean);
    const n = S.cuts[0] + Math.floor(r() * (S.cuts[1] - S.cuts[0] + 1)), cuts = [];
    for (let i = 0; i < n; i++) {
      const ny = j(-0.3, 0.85), a = j(-0.25, 1.25) * Math.PI, h = Math.sqrt(1 - ny * ny);
      cuts.push(L.cut([Math.cos(a) * h, ny, Math.sin(a) * h], j(...S.depth)));
    }
    if (S.flat) cuts.push(L.cut([j(-0.2, 0.2), 1, j(-0.1, 0.2)], j(0.72, 0.82)));
    if (dark) L.dark = cuts.length;
    return L.set([...cuts, ...extra.map((p) => (p.length === 2 ? L.cut(...p) : p))]);
  };
  if (shape === 2) {
    // a long, low boulder split in two along a crack, the two halves fallen a little apart
    const c = [0, 0.4, 0], rad = [1.55, 0.82, 0.95], yaw = j(-0.2, 0.2), lean = j(-0.04, 0.04);
    const n = [0.95, j(0.1, 0.3), j(0.15, 0.35)], l = Math.hypot(...n), u = n.map((v) => v / l), d = u[0] * j(0.1, 0.4) + u[1] * 0.4;
    return [[
      lump(c, rad, yaw, lean, [[...u, d - 0.03]], true),
      lump([0.06, 0.38, 0.03], rad, yaw + 0.05, lean - 0.06, [[...u.map((v) => -v), -d - 0.03]], true),
      lump([-1.05, 0.1, 0.9], [0.27, 0.21, 0.25], j(0, 3), j(-0.2, 0.2)),
    ], 2];
  }
  if (shape === 3) {
    // a tall, blocky boulder leaning over, with stones round its foot
    const lean = (r() < 0.5 ? -1 : 1) * j(0.1, 0.17);
    return [[
      lump([0, 0.86, 0], [0.88, 1.12, 0.78], j(0, 3), lean, [[[-lean * 2, 1, 0.1], 0.8]]),
      lump([-0.98, 0.15, 0.48], [0.35, 0.28, 0.3], j(0, 3), j(-0.25, 0.25)),
      lump([0.94, 0.1, 0.58], [0.24, 0.19, 0.22], j(0, 3), j(-0.25, 0.25)),
    ], 1];
  }
  // a big, rounded boulder with a second lump grown into its side, and a stone at its foot
  return [[
    lump([0, 0.58, 0], [1.2, 1.0, 0.95], j(-0.5, 0.5), j(-0.08, 0.08)),
    lump([0.58, 0.36, 0.3], [0.72, 0.6, 0.62], j(0, 3), j(-0.1, 0.15)),
    lump([-1.42, 0.14, 0.5], [0.36, 0.3, 0.32], j(0, 3), j(-0.25, 0.1)),
    lump([1.28, 0.06, 0.78], [0.17, 0.13, 0.15], j(0, 3), 0),
  ], 2];
}

// What rockSample works with as it goes: the colour so far, how fast the depth of the surface
// it's painting changes across the screen, and pixels to the unit.
let CR = 0.5, CG = 0.5, CB = 0.5, STX = 0.5, STY = 0.5, SPU = 1.5;
function mixc(c, f) {
  CR += (c[0] - CR) * f; CG += (c[1] - CG) * f; CB += (c[2] - CB) * f;
}
// How many units across the screen it is to where n·p changes by f, on that surface.
function unitsTo(f, nx, ny, nz) {
  const nw = ny * RK_S + nz * RK_C, gx = nx + nw * STX, gy = ny * RK_C - nz * RK_S + nw * STY;
  return (Math.abs(f) / (Math.sqrt(gx * gx + gy * gy) + 1e-6)) * PM;
}
// How much of a pixel a line hw units either side of its middle covers, d units from it.
const cover = (d, hw) => Math.max(0, Math.min(1, (hw - d) * SPU + 0.5));

// The colour of rock R at screen point (sx, sy), into R.out: returns 1 if it's on the rock, else
// 0. R.glowOut is how much lava glows there.
function rockSample(R, sx, sy) {
  const lumps = R.lumps;
  let L = null, li = 0;
  for (let i = 0; i < lumps.length; i++) {
    const K = lumps[i];
    traceLump(K, sx, sy);
    if (K.hit && (!L || K.hi > L.hi)) { L = K; li = i; }
  }
  R.glowOut = 0;
  if (!L) return 0;
  const t = L.hi, T = R.T;
  const px = sx, py = sy * RK_C + t * RK_S, pz = t * RK_C - sy * RK_S;
  let N = lumpNormal(L, L.hiId, t);
  const sx0 = N[0], sy0 = N[1], sz0 = N[2];
  depthSlope(sx0, sy0, sz0, 0);
  STX = RG[0]; STY = RG[1];

  // facets: each cell of a jittered grid over the stone turns the normal its own way
  nearCell(R.chips, px, py, pz, false);
  const h = ihash(VOR.id, 7, 3), tl = R.tilt;
  let nx = sx0 + tl * ((h & 1023) / 512 - 1), ny = sy0 + tl * (((h >>> 10) & 1023) / 512 - 1), nz = sz0 + tl * ((h >>> 20) / 2048 - 1);
  const nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
  nx /= nl; ny /= nl; nz /= nl;
  const jt = R.jit * vnoise(px * 4.1, py * 4.1, pz * 4.1);
  const lum = nx * RK_KEY[0] + ny * RK_KEY[1] + nz * RK_KEY[2];
  // the rim light only reaches round the edge, so it goes by the surface rather than the facets
  const rim = sx0 * RK_RIM[0] + sy0 * RK_RIM[1] + sz0 * RK_RIM[2] > 0.66 + jt * 0.5;
  let lit = lum > 0.49 + jt;
  if (lit) for (let i = 0; i < lumps.length; i++) if (lumps[i] !== L && lumpShades(lumps[i], px, py, pz)) { lit = false; break; }
  let band;
  if (L.hiId === L.dark) band = SHADE; // the inside of a split
  else if (!lit) band = rim ? RIMT : ny < -0.25 + jt ? BOUNCE : SHADE;
  else if (ny > 0.74 + jt) band = SKY;
  else if (lum > 0.72 + jt) band = LIT;
  else band = rim ? RIMT : FACE;
  // what was picked where the colour changes in a step, so the steps can be smoothed (rockPixels)
  let key = band | (li << 3) | (L.hiId === L.dark ? 64 : 0);

  // the beds of sandstone, each its own shade, and the partings between them
  let tone = T, k = 1 + R.vary * (((h >>> 4) & 255) / 128 - 1), bedLine = 0, pit = 0;
  const B = R.beds;
  if (B) {
    const yb = py + B.dip * px + 0.03 * vnoise(px * 2.3, py * 2.3, pz * 2.3), Y = B.y;
    let i = 0;
    while (i < Y.length - 2 && Y[i + 1] <= yb) i++;
    if (B.alt[i]) tone = R.TA;
    key |= (i & 15) << 7;
    k *= 1 + B.tone * B.f[i];
    const near = yb - Y[i] < Y[i + 1] - yb ? i : i + 1, dy = yb - Y[near];
    if (Math.abs(dy) < 0.03 && vnoise(px * 6, py * 2, pz * 6) > -0.3) bedLine = cover(unitsTo(dy, B.dip, 1, 0), 0.28);
    // rows of honeycomb pits along some partings, on the faces turned towards you
    if (B.pit[near] && sy0 * RK_S + sz0 * RK_C > 0.35 && Math.abs(dy) < 0.08) {
      const ps = 0.16, i0 = Math.round(px / ps);
      for (let q = i0 - 1; q <= i0 + 1 && !pit; q++) {
        const hh = ihash(q, near, 77);
        if ((hh & 255) > 150) continue;
        const rx = ps * (0.22 + 0.2 * ((hh >>> 16) & 255) / 256), ry = rx * 0.72;
        const u = (px - q * ps - (((hh >>> 8) & 255) / 256 - 0.5) * ps * 0.5) / rx, v = (dy - ((hh >>> 24) / 256 - 0.5) * ry * 0.5) / ry;
        if (u * u + v * v < 1) pit = -0.6 * u + 0.8 * v > -0.35 ? 2 : 1; // the far side of the pit is in its shade
      }
      key |= pit << 11;
    }
  }
  const col = tone[band];
  CR = col[0] * k; CG = col[1] * k; CB = col[2] * k;
  if (bedLine) mixc(T[DEEP], bedLine * 0.45);
  if (pit) mixc(pit === 2 ? T[DEEP] : T[SHADE], pit === 2 ? 0.85 : 0.7);
  if (L.hiId === L.dark) mixc(T[DEEP], 0.5);

  // pocks and gas holes
  if (R.pocks) {
    const pc = 0.09, ix = Math.floor(px / pc), iy = Math.floor(py / pc), iz = Math.floor(pz / pc), hh = ihash(ix + 101, iy, iz);
    if ((hh & 255) < R.pocks) {
      const cx = (ix + 0.3 + 0.4 * ((hh >>> 8) & 255) / 256) * pc - px, cy = (iy + 0.3 + 0.4 * ((hh >>> 16) & 255) / 256) * pc - py;
      const cz = (iz + 0.5) * pc - pz, rr = pc * (0.16 + 0.14 * (hh >>> 24) / 256);
      if (cx * cx + cy * cy + cz * cz < rr * rr) { mixc(T[DEEP], 0.75); key |= 1 << 13; }
    }
  }

  // cracks, each with a lit lip along the side away from the light
  const cracks = R.cracks;
  for (let i = 0; i < cracks.length; i++) {
    const C = cracks[i], ex = px - C.c[0], ey = py - C.c[1], ez = pz - C.c[2], taper = 1 - (ex * ex + ey * ey + ez * ez) / C.rr;
    if (taper <= 0) continue;
    const f = C.n[0] * px + C.n[1] * py + C.n[2] * pz - C.d;
    if (Math.abs(f) > 0.08) continue;
    const fw = f + 0.025 * vnoise(px * 5 + C.k, py * 5, pz * 5);
    const d = unitsTo(fw, C.n[0], C.n[1], C.n[2]), hw = C.w * Math.sqrt(taper);
    if (d > hw + 1.2) continue;
    if (lit && fw * C.side > 0) mixc(T[band === SKY ? SKY : LIT], cover(Math.abs(d - hw - 0.3), 0.3) * 0.9);
    mixc(T[DEEP], cover(d, hw));
  }

  // the edges that stand out catch the light, the sharper the edge the more
  if (L.hi2Id > -2 && lit) {
    N = lumpNormal(L, L.hi2Id, L.hi2);
    // nothing for a shallow edge (under about 30 degrees), which would read as a ring of glass
    const sharp = Math.min(1, 5 * (1 - N[0] * sx0 - N[1] * sy0 - N[2] * sz0) - 0.65);
    if (sharp > 0 && N[0] * RK_KEY[0] + N[1] * RK_KEY[1] + N[2] * RK_KEY[2] > 0.3) {
      depthSlope(N[0], N[1], N[2], 2);
      const d = apart(t, L.hi2);
      if (d < 1.2) mixc(T[ny > 0.5 ? SKY : LIT], cover(d, 0.3) * 0.85 * sharp);
    }
  }

  // snow and moss on the faces turned up
  if (R.coverT && ny > R.coverUp - R.coverAmp - 0.17) {
    const cf = ny - R.coverUp + R.coverAmp * vnoise(px * 3.1, py * 3.1, pz * 3.1) + 0.1 * vnoise(px * 11, py * 11, pz * 11);
    if (cf > 0) {
      const ci = !lit ? (band === BOUNCE ? BOUNCE : SHADE) : ny > 0.8 + jt ? SKY : lum > 0.7 + jt ? LIT : FACE, c = R.coverT[ci];
      CR = c[0]; CG = c[1]; CB = c[2];
      key |= (ci + 1) << 14;
    } else if (R.snow && cf > -0.07) { mixc(T[DEEP], 0.55); key |= 7 << 14; } // the rock in the shade of the snow's edge
  }

  // wet stone mirrors the sky on the faces turned up
  if (R.wet) {
    const ry = 2 * (ny * RK_S + nz * RK_C) * ny - RK_S;
    if (ry > 0.76 + jt) { mixc(R.wet, 0.85); key |= 2 << 17; }
    else if (ry > 0.64 + jt) { mixc(R.wet, 0.32); key |= 1 << 17; }
  }

  // lava: the crust split by glowing cracks, which heat the crust round them
  if (R.lava) {
    nearCell(R.plates, px, py, pz, true);
    const a = Math.min(VOR.id, VOR.id2), c = Math.max(VOR.id, VOR.id2);
    if ((ihash(a, c, 9) & 255) < 150) {
      const d = unitsTo(VOR.edge, VOR.nx, VOR.ny, VOR.nz), hw = 0.7 + 0.5 * vnoise(px * 4, py * 4, pz * 4);
      if (d < hw * 4) mixc(R.heat, 0.55 * (1 - d / (hw * 4)) ** 2);
      const cv = cover(d, hw), lv = d < hw * 0.45 ? 0 : d < hw * 0.8 ? 1 : 2;
      if (cv > 0) {
        mixc(R.lava[lv], cv);
        R.glowOut = cv;
      }
      if (lv < 2) key |= (lv + 1) << 19;
    }
  }

  // dark where it meets the ground
  if (py < 0.08 && py < 0.05 + 0.03 * vnoise(px * 7, pz * 7, 3.3)) { mixc(T[DEEP], 0.6); key |= 1 << 21; }

  // the crease where one lump grows into another, and the outline of one that stands in front
  for (let i = 0; i < lumps.length; i++) {
    const K = lumps[i];
    if (K === L || !K.hit) continue;
    if (K.hi > L.lo) {
      N = lumpNormal(K, K.hiId, K.hi);
      depthSlope(N[0], N[1], N[2], 2);
      mixc(T[DEEP], cover(apart(K.hi, t), 0.45));
    } else {
      N = lumpNormal(L, L.loId, L.lo);
      depthSlope(N[0], N[1], N[2], 2);
      mixc(R.ink, cover(apart(L.lo, t) * (L.hiId < 0 && L.loId < 0 ? 0.5 : 1), 0.42));
    }
  }
  const o = R.out;
  o[0] = CR; o[1] = CG; o[2] = CB;
  R.keyOut = key;
  return 1;
}

// rockSample at pixel (x, y) of the picture rockPixels is painting. Every line wobbles a little,
// as if drawn by hand: the wobble is worked out on a coarse grid (R.wx, R.wy, R.wg pixels apart
// and R.gw across) and smoothed between.
function rockAt(R, x, y) {
  const WX = R.wx, WY = R.wy, gw = R.gw, gx = x / R.wg, gy = y / R.wg, i = Math.floor(gx), j = Math.floor(gy);
  const u = gx - i, v = gy - j, p = j * gw + i;
  const a = WX[p] + (WX[p + 1] - WX[p]) * u, b = WX[p + gw] + (WX[p + gw + 1] - WX[p + gw]) * u;
  const c = WY[p] + (WY[p + 1] - WY[p]) * u, d = WY[p + gw] + (WY[p + gw + 1] - WY[p + gw]) * u;
  return rockSample(R, a + (b - a) * v, c + (d - c) * v);
}

// Paints rock R w x h pixels, pu pixels to the unit, its top left corner at screen point
// (x0, y0): its colours, coverage and lava glow, a pixel at a time. Where the colour changes
// in a step from one pixel to the next (a different key, or the edge of the rock), both are
// sampled again on the side towards the step, to smooth it. The lines are smooth already.
// SUB: four points in a pixel, (x, y) with y down; SIDE: for a step to the right, left, below or
// above (bits 1, 2, 4, 8), which of them lie on that side.
const SUB = [0.125, 0.375, 0.375, -0.125, -0.125, -0.375, -0.375, 0.125];
const SIDE = [0, 3, 12, 15, 9, 11, 13, 15, 6, 7, 14, 15, 15, 15, 15, 15];
function rockPixels(R, w, h, pu, x0, y0) {
  const n = w * h, col = new Float32Array(n * 3), al = new Float32Array(n), gl = new Float32Array(n), key = new Int32Array(n).fill(-1), o = R.out;
  const k = 1 / (pu * PM), G = 4, gw = Math.ceil(w / G) + 2, gh = Math.ceil(h / G) + 2;
  const WX = new Float64Array(gw * gh), WY = new Float64Array(gw * gh), wb = R.wob;
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const x = x0 + i * G * k, y = y0 - j * G * k;
      WX[j * gw + i] = x + wb * (vnoise(x * 1.7, y * 1.7, 5.5) + 0.35 * vnoise(x * 5.3, y * 5.3, 9.1));
      WY[j * gw + i] = y + wb * (vnoise(x * 1.7, y * 1.7, 12.5) + 0.35 * vnoise(x * 5.3, y * 5.3, 14.4));
    }
  }
  R.wx = WX; R.wy = WY; R.wg = G; R.gw = gw;
  SPU = pu;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p++) {
      if (!rockAt(R, x + 0.5, y + 0.5)) continue;
      col[p * 3] = o[0]; col[p * 3 + 1] = o[1]; col[p * 3 + 2] = o[2];
      al[p] = 1;
      gl[p] = R.glowOut;
      key[p] = R.keyOut;
    }
  }
  const edge = new Uint8Array(n);
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p++) {
      if (x + 1 < w && key[p] !== key[p + 1]) { edge[p] |= 1; edge[p + 1] |= 2; }
      if (y + 1 < h && key[p] !== key[p + w]) { edge[p] |= 4; edge[p + w] |= 8; }
    }
  }
  for (let p = 0; p < n; p++) {
    if (!edge[p]) continue;
    const x = p % w, y = (p - x) / w, side = SIDE[edge[p]];
    // the points on the far side from the step are taken to be the same as the middle
    let m = 1;
    for (let s = 0; s < 4; s++) if (!((side >> s) & 1)) m++;
    let sr = col[p * 3] * al[p] * m, sg = col[p * 3 + 1] * al[p] * m, sb = col[p * 3 + 2] * al[p] * m, sa = al[p] * m, sl = gl[p] * m;
    for (let s = 0; s < 4; s++) {
      if (!((side >> s) & 1) || !rockAt(R, x + 0.5 + SUB[s * 2], y + 0.5 + SUB[s * 2 + 1])) continue;
      sr += o[0]; sg += o[1]; sb += o[2]; sa += 1; sl += R.glowOut;
    }
    if (sa) { col[p * 3] = sr / sa; col[p * 3 + 1] = sg / sa; col[p * 3 + 2] = sb / sa; }
    al[p] = sa / 5;
    gl[p] = sl / 5;
  }
  return { col, al, gl };
}

// Rock shape (1 to 3) in a stone (STONES), ready to paint: R, for rockSample, and its frame, Wm x
// Hm metres with the ground hm up from its bottom; hit is how wide the boulder you run into is.
function rockModel(shape, stone) {
  const S = STONES[stone] || STONES.mossy;
  const r = rng(shape * 131 + S.seed * 17);
  const [lumps, main] = rockLumps(shape, S, r);
  // the frame, round the silhouette (found by tracing a coarse grid) with room for the wobble
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, h0 = 9, h1 = -9;
  for (let sy = -0.5; sy < 3; sy += 0.04) {
    for (let sx = -2.6; sx < 2.6; sx += 0.04) {
      let any = false, big = false;
      for (let i = 0; i < lumps.length; i++) {
        traceLump(lumps[i], sx, sy);
        if (lumps[i].hit) { any = true; big ||= i < main; }
      }
      if (!any) continue;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      if (big) { h0 = Math.min(h0, sx); h1 = Math.max(h1, sx); }
    }
  }
  const Wm = Math.ceil((Math.max(-x0, x1) + 0.12) * 40) / 20, bot = y0 - 0.1, Hm = Math.ceil((y1 + 0.14 - bot) * 20) / 20;
  // cracks across the faces of the boulder you run into
  const cracks = [];
  for (let i = 0, tries = 0; i < S.cracks && tries < 40; tries++) {
    const L = lumps[0], sx = L.c[0] + (r() - 0.5) * L.r[0] * 1.3, sy = L.c[1] * RK_C + (r() - 0.35) * L.r[1] * 1.1;
    lumps.forEach((K) => traceLump(K, sx, sy));
    if (!L.hit || lumps.some((K) => K !== L && K.hit && K.hi > L.hi)) continue;
    const p = [sx, sy * RK_C + L.hi * RK_S, L.hi * RK_C - sy * RK_S], a = (r() - 0.5) * 2.4;
    const n = [Math.cos(a), Math.sin(a), (r() - 0.5) * 0.5], l = Math.hypot(...n), u = n.map((v) => v / l);
    const side = -Math.sign(u[0] * RK_KEY[0] + u[1] * RK_KEY[1] + u[2] * RK_KEY[2]) || 1;
    cracks.push({ c: p, n: u, d: u[0] * p[0] + u[1] * p[1] + u[2] * p[2], rr: (0.35 + r() * 0.4) ** 2, w: 0.3 + r() * 0.12, k: r() * 50, side });
    i++;
  }
  // the beds of sandstone, from the ground up
  let beds = null;
  if (S.beds) {
    const BS = S.beds, y = [-0.2], f = [], alt = [], pit = [false];
    while (y[y.length - 1] < 3) {
      y.push(y[y.length - 1] + BS.thick[0] + r() * (BS.thick[1] - BS.thick[0]));
      f.push(r() * 2 - 1);
      alt.push(r() < (BS.altP || 0));
      pit.push(r() < BS.pits);
    }
    beds = { y, f, alt, pit, tone: BS.tone, dip: BS.dip };
  }
  // the box the rock stands in, for the grids of facets and lava plates
  const box = (s) => [0, 1, 2].map((i) => s * Math.max(...lumps.map((L) => s * L.c[i] + Math.max(...L.r))));
  const lo = box(-1), hi = box(1);
  const C = (c) => Float64Array.from(c), CS = (list) => list && list.map(C);
  const R = {
    lumps, cracks, beds, out: new Float64Array(3), glowOut: 0.5, keyOut: 0,
    T: CS(S.tones || stoneTones(S.col, S.ground)), TA: CS(S.beds?.alt ? stoneTones(S.beds.alt, S.ground) : null),
    chips: cellGrid(S.cell, 31 + S.seed * 7, lo, hi), tilt: S.tilt, jit: 0.07, vary: 0.035, wob: 0.022, pocks: Math.round((S.pocks || 0) * 256),
    coverT: CS(S.snow ? SNOW_T : S.moss ? stoneTones(S.moss, S.ground) : null), coverUp: S.snow ? 0.42 : 0.55, coverAmp: S.snow ? 0.22 : 0.3,
    snow: !!S.snow, wet: S.wet ? C([196, 208, 226]) : null, ink: C(hex(CAR.ink)),
    lava: CS(S.lava ? [[255, 246, 190], [255, 182, 72], [255, 92, 32]] : null), heat: C([150, 44, 22]),
    plates: S.lava ? cellGrid(0.45, 7, lo, hi) : null, wx: null, wy: null, wg: 4, gw: 0,
  };
  return { R, S, lumps, Wm, Hm, hm: -bot, hit: h1 - h0 };
}

// Rock, shape 1 to 3, in the stone of its region (STONES).
function drawRock(shape, stone) {
  const pu = RES; // pixels to the unit, as the plants are drawn
  const { R, S, lumps, Wm, Hm, hm, hit } = rockModel(shape, stone);
  const m = PM, X = (sx) => (sx + Wm / 2) * m, Y = (sy) => (Hm - hm - sy) * m;
  const w = Math.round(Wm * m * pu), h = Math.round(Hm * m * pu), n = w * h;
  const { col, al, gl } = rockPixels(R, w, h, pu, -Wm / 2, Hm - hm);
  const picture = (fn) => {
    const [c, g] = canvas(w, h, true), img = g.createImageData(w, h), d = img.data;
    for (let p = 0; p < n; p++) fn(d, p);
    g.putImageData(img, 0, 0);
    return c;
  };
  const pic = picture((d, p) => {
    d[p * 4] = col[p * 3]; d[p * 4 + 1] = col[p * 3 + 1]; d[p * 4 + 2] = col[p * 3 + 2]; d[p * 4 + 3] = al[p] * 255;
  });
  const glowPic = S.lava && picture((d, p) => {
    d[p * 4] = 255; d[p * 4 + 1] = 120; d[p * 4 + 2] = 40; d[p * 4 + 3] = gl[p] * 255;
  });
  const body = (g) => {
    g.drawImage(pic, 0, 0, w / pu, h / pu);
    if (!S.snow) return;
    // snow drifted against the foot of each lump
    const SN = plantTones('#eef3fb');
    for (const L of lumps) {
      if (L.r[0] < 0.3) continue;
      const cx = X(L.c[0]), cy = Y(-L.c[2] * RK_S), rx = L.r[0] * 0.95 * m, ry = 0.15 * m;
      g.beginPath();
      g.ellipse(cx + 0.06 * m, cy + 0.04 * m, rx, ry, 0, Math.PI, TAU);
      g.fillStyle = SN.shade;
      g.fill();
      g.beginPath();
      g.ellipse(cx - 0.08 * m, cy + 0.06 * m, rx * 0.84, ry * 0.86, 0, Math.PI, TAU);
      g.fillStyle = SN.face;
      g.fill();
    }
  };
  // its shadow falls behind it and to the right, away from the light
  const shadow = (g) => tShadow(g, X(0.12), Y(0.05), (hit / 2 + 0.35) * m, 0.24 * m, 0.5);
  const glow = glowPic && ((g, px) => bloom(g, px, 'rgba(255,96,24,0.9)', 5, '#000', (gg) => gg.drawImage(glowPic, 0, 0, w / pu, h / pu)));
  return plant(Wm, Hm, hit, { body, shadow, glow });
}

// ---------------------------------------------------------------------------
// Buildings and structures: the city's buildings, street lamps, power pylons, the windmill and
// beach umbrellas, finished like the plants (inkFinish) and drawn to real size. The buildings
// and pylons only stand in regions at night, so they're painted as they look then: the
// buildings' facades sunk into the night's violet under lit windows and signs that bloom, the
// pylons dark against the glowing horizon with its glow along their edges. Buildings and lamps
// face the road (a building shows its face along the road, a lamp's arm reaches over it), so
// each is drawn once for each side; the light still comes from the upper left.
// ---------------------------------------------------------------------------

// Finishes something drawn in a Wm x Hm metre frame at pm units to the metre, like the plants.
// hit = how wide it is to run into, in metres.
function lifeSize(Wm, Hm, hit, d, pm = PM, D = 1) {
  return { ...inkFinish(Wm * pm, Hm * pm, Wm * M_WW, { ink: 0.9, ...d }, D, FPAD, 6), cw: hit / Wm };
}

// The path round part of a face that at(a, c) maps on to the sprite, a running across the face
// and c up it, each from 0 to 1: from (a0, c0) to (a1, c1).
function quadPath(g, at, a0 = 0, c0 = 0, a1 = 1, c1 = 1) {
  g.beginPath();
  g.moveTo(...at(a0, c0));
  g.lineTo(...at(a1, c0));
  g.lineTo(...at(a1, c1));
  g.lineTo(...at(a0, c1));
  g.closePath();
}
function fillAt(g, at, col, a0, c0, a1, c1) {
  quadPath(g, at, a0, c0, a1, c1);
  g.fillStyle = col;
  g.fill();
}

// Katakana for the shop signs, as strokes in a unit square (y down), so they don't need a font
// with Japanese in it.
const KANA = {
  'カ': [[[0.14, 0.32], [0.84, 0.32], [0.8, 0.84], [0.68, 0.78]], [[0.48, 0.08], [0.44, 0.54], [0.16, 0.92]]],
  'ラ': [[[0.26, 0.12], [0.74, 0.12]], [[0.16, 0.38], [0.82, 0.38], [0.74, 0.64], [0.34, 0.92]]],
  'オ': [[[0.1, 0.32], [0.9, 0.32]], [[0.6, 0.08], [0.6, 0.9], [0.47, 0.83]], [[0.56, 0.36], [0.14, 0.8]]],
  'ケ': [[[0.34, 0.08], [0.12, 0.46]], [[0.26, 0.3], [0.9, 0.3]], [[0.64, 0.3], [0.6, 0.62], [0.36, 0.92]]],
  'ゲ': [[[0.3, 0.08], [0.08, 0.46]], [[0.22, 0.3], [0.8, 0.3]], [[0.56, 0.3], [0.52, 0.62], [0.3, 0.92]], [[0.8, 0.06], [0.86, 0.18]], [[0.92, 0.02], [0.98, 0.14]]],
  'ホ': [[[0.12, 0.3], [0.88, 0.3]], [[0.5, 0.06], [0.5, 0.92], [0.39, 0.85]], [[0.32, 0.5], [0.12, 0.8]], [[0.68, 0.5], [0.88, 0.8]]],
  'テ': [[[0.24, 0.12], [0.76, 0.12]], [[0.1, 0.38], [0.9, 0.38]], [[0.52, 0.38], [0.5, 0.66], [0.3, 0.92]]],
  'ル': [[[0.32, 0.14], [0.32, 0.56], [0.12, 0.9]], [[0.62, 0.1], [0.62, 0.86], [0.9, 0.62]]],
  'メ': [[[0.74, 0.1], [0.6, 0.5], [0.18, 0.9]], [[0.3, 0.36], [0.84, 0.86]]],
  'ン': [[[0.14, 0.22], [0.36, 0.36]], [[0.14, 0.86], [0.56, 0.66], [0.88, 0.18]]],
  'ク': [[[0.42, 0.08], [0.14, 0.46]], [[0.3, 0.26], [0.82, 0.26], [0.7, 0.62], [0.34, 0.92]]],
  'ス': [[[0.18, 0.2], [0.8, 0.2], [0.6, 0.56], [0.14, 0.9]], [[0.54, 0.6], [0.88, 0.88]]],
  'リ': [[[0.3, 0.12], [0.3, 0.6]], [[0.7, 0.08], [0.7, 0.56], [0.4, 0.92]]],
  'ナ': [[[0.1, 0.36], [0.9, 0.36]], [[0.56, 0.08], [0.56, 0.6], [0.3, 0.92]]],
  'ッ': [[[0.18, 0.2], [0.3, 0.42]], [[0.44, 0.14], [0.54, 0.36]], [[0.84, 0.14], [0.74, 0.54], [0.34, 0.9]]],
  'バ': [[[0.34, 0.3], [0.1, 0.84]], [[0.58, 0.3], [0.88, 0.84]], [[0.72, 0.06], [0.78, 0.18]], [[0.84, 0.02], [0.9, 0.14]]],
  'ム': [[[0.44, 0.1], [0.14, 0.8], [0.78, 0.74]], [[0.64, 0.52], [0.9, 0.9]]],
  'ー': [[[0.1, 0.5], [0.9, 0.5]]],
  // for the billboards
  'フ': [[[0.14, 0.2], [0.84, 0.2], [0.74, 0.56], [0.36, 0.92]]],
  'コ': [[[0.16, 0.22], [0.82, 0.22], [0.82, 0.82]], [[0.16, 0.82], [0.82, 0.82]]],
  'サ': [[[0.1, 0.34], [0.9, 0.34]], [[0.34, 0.1], [0.34, 0.6]], [[0.68, 0.08], [0.68, 0.56], [0.42, 0.92]]],
  'エ': [[[0.2, 0.18], [0.8, 0.18]], [[0.5, 0.18], [0.5, 0.82]], [[0.1, 0.82], [0.9, 0.82]]],
  'セ': [[[0.1, 0.42], [0.9, 0.32], [0.6, 0.6]], [[0.36, 0.08], [0.36, 0.8], [0.46, 0.9], [0.86, 0.9]]],
  'モ': [[[0.2, 0.18], [0.8, 0.18]], [[0.1, 0.46], [0.9, 0.46]], [[0.44, 0.18], [0.44, 0.8], [0.56, 0.9], [0.88, 0.88]]],
  'ド': [[[0.4, 0.06], [0.4, 0.94]], [[0.4, 0.42], [0.82, 0.6]], [[0.72, 0.06], [0.78, 0.18]], [[0.84, 0.02], [0.9, 0.14]]],
  'イ': [[[0.72, 0.08], [0.16, 0.56]], [[0.52, 0.3], [0.52, 0.94]]],
  'ブ': [[[0.1, 0.24], [0.74, 0.24], [0.64, 0.6], [0.3, 0.92]], [[0.78, 0.06], [0.84, 0.18]], [[0.9, 0.02], [0.96, 0.14]]],
  '・': [[[0.47, 0.5], [0.53, 0.5]]],
};

// The strokes of a word in katakana, across (or down a column), each character a unit square
// with a gap of 0.12 between: { strokes, w, h }, the box they fill. The long vowel mark stands
// upright in a column; a small tsu sits low and to the left across a sign, high and to the right
// down one.
function kanaStrokes(word, down) {
  const chars = [...word], strokes = [];
  chars.forEach((ch, i) => {
    let st = KANA[ch] || [];
    if (ch === 'ー' && down) st = [[[0.5, 0.1], [0.5, 0.9]]];
    const k = ch === 'ッ' ? 0.62 : 1;
    const ox = (down ? 0 : i * 1.12) + (k < 1 ? (down ? 0.34 : 0.06) : 0);
    const oy = (down ? i * 1.12 : 0) + (k < 1 ? (down ? 0.04 : 0.34) : 0);
    for (const s of st) strokes.push(s.map(([u, v]) => [ox + u * k, oy + v * k]));
  });
  const L = chars.length * 1.12 - 0.12;
  return { strokes, w: down ? 1 : L, h: down ? L : 1 };
}

// Strokes a word (kanaStrokes) through map(x, y), which takes a point in its box to the sprite:
// in one path, so that in a glow the canvas works out one shadow for it, not one for each stroke.
function strokeKana(g, K, map) {
  g.beginPath();
  for (const s of K.strokes) s.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](...map(...p)));
  g.stroke();
}

// A lit box sign square-on at (x, y), w x h units: a panel of col with a pale frame and a word
// on it in ink, katakana down it if it's tall and across if it's wide, or Latin letters in
// SIGN_FONT. Its bloom goes on glows.
function boxSign(g, glows, x, y, w, h, col, ink, word, kana = true) {
  const p = paintOf(col), r = Math.min(w, h) * 0.08;
  rrect(g, x, y, w, h, r, p.top);
  rrect(g, x + w * 0.06, y + w * 0.06, w * 0.88, h - w * 0.12, r * 0.6, col);
  g.fillStyle = p.hi;
  g.fillRect(x + w * 0.1, y + w * 0.08, w * 0.8, Math.max(0.6, w * 0.05));
  const down = h > w;
  g.strokeStyle = g.fillStyle = ink;
  if (kana) {
    const K = kanaStrokes(word, down);
    const s = Math.min((w * 0.72) / K.w, (h - w * 0.36) / K.h);
    const ox = x + (w - K.w * s) / 2, oy = y + (h - K.h * s) / 2;
    g.lineWidth = s * 0.15;
    strokeKana(g, K, (u, v) => [ox + u * s, oy + v * s]);
  } else {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (down) {
      const n = word.length, s = Math.min(w * 0.7, (h * 0.86) / n);
      g.font = `900 ${s.toFixed(2)}px ${SIGN_FONT}`;
      [...word].forEach((ch, i) => g.fillText(ch, x + w / 2, y + h / 2 + (i - (n - 1) / 2) * s * 1.02));
    } else {
      g.font = `900 ${(h * 0.62).toFixed(2)}px ${SIGN_FONT}`;
      g.fillText(word, x + w / 2, y + h * 0.54, w * 0.86);
    }
  }
  rrect(g, x, y, w, h, r, null, 0.5);
  glows.push([hexA(col, 0.95), Math.max(3, Math.min(w, h) * 0.35), hexA(col, 0.22), (g) => g.fillRect(x, y, w, h)]);
}

// Night tones for a facade from its colour by day: the face sunk into the night's violet, a step
// lighter where the moon catches it and the road's cool shade a step darker, a deep tone for the
// lines and recesses, the glow of the sky along the tops and the city's pink for the rim light.
const CITY_RIM = '#ff9be6';
function nightTones(col) {
  const b = hex(col);
  const face = mixRgb(b.map((v) => v * 0.4), [54, 36, 106], 0.38);
  const lit = mixRgb(face, [190, 178, 236], 0.16);
  const shade = coolRgb(face.map((v) => v * 0.76), 0.6);
  const deep = mixRgb(shade.map((v) => v * 0.6), hex(CAR.ink), 0.45);
  const sky = mixRgb(lit, [184, 118, 220], 0.36);
  return { face: rgbCss(face), lit: rgbCss(lit), shade: rgbCss(shade), deep: rgbCss(deep), sky: rgbCss(sky), rim: CITY_RIM };
}

// Windows at night: dark glass with the sky in it, or lit: [glass, the ceiling light, curtains
// and blinds, bloom].
const NIGHT_GLASS = { glass: '#1c1836', sheen: '#2e2953', frame: '#120f1e' };
const LIGHTS = {
  warm: ['#ffc46c', '#ffe9b4', '#d38548', 'rgba(255,166,60,0.9)'],
  cool: ['#bcdfff', '#f2faff', '#7c9ccb', 'rgba(140,200,255,0.9)'],
  pink: ['#ff98d4', '#ffd9f1', '#c2569f', 'rgba(255,80,200,0.9)'],
  violet: ['#b7a0ff', '#e6dcff', '#7660c8', 'rgba(160,118,255,0.9)'],
  tv: ['#84a6ff', '#d4e2ff', '#4e66c6', 'rgba(110,150,255,0.9)'],
};

const BM = 24; // units per metre for the buildings, which are big
const HZ = 2.1; // the camera's height (m): the lines of a face along the road run back to it
// A face along the road is drawn in perspective beside the front, SIDE_S m wide, its far end
// shrunk to SIDE_K; SIGN_M m is left beyond it for the signs that stick out of it.
const SIDE_S = 2.8, SIDE_K = 0.76, SIGN_M = 1.3;

// City building at night, Japanese style, drawn for the side of the road it stands on (side 1
// right, -1 left): its front, square-on, and its face along the road, in perspective, which the
// road side of the next building along leaves showing. The building's own drawing (TOWERS) adds
// the windows, signs and what's on the roof.
function drawBuilding(seed, side) {
  const V = TOWERS[seed % TOWERS.length];
  const m = BM, Fw = V.w, Hb = V.h;
  const Wm = SIGN_M + SIDE_S + Fw, Hm = Hb + V.top;
  const W = Wm * m, H = Hm * m;
  const T = nightTones(V.col), r = rng(seed * 977 + (side > 0 ? 13 : 29));
  const C = 1 / SIDE_K - 1, X0 = SIDE_S / (1 - SIDE_K);
  const xc = (side > 0 ? SIGN_M + SIDE_S : Fw) * m, sd = side > 0 ? -1 : 1; // the front corner; which way the face along the road runs from it
  const sc = (u) => 1 / (1 + u * C);
  // a point on the face along the road, u from 0 at the front corner to 1 at its far end, h m up
  const Q = (u, h) => [xc + sd * X0 * (1 - sc(u)) * m, H - (HZ + (h - HZ) * sc(u)) * m];
  // a point on the front, x m from the corner, h m up
  const P = (x, h) => [xc - sd * x * m, H - h * m];
  const glows = [], lights = {};
  const K = {
    m, r, T, side, sd, Fw, Hb, H, sc, Q, P, glows,
    wall: side > 0 ? T.lit : T.shade, // the face along the road: towards the light on the right
    front: (x0, h0, x1, h1) => (a, c) => P(x0 + (x1 - x0) * a, h0 + (h1 - h0) * c),
    along: (u0, h0, u1, h1) => (a, c) => Q(u0 + (u1 - u0) * a, h0 + (h1 - h0) * c),
    // a rectangle on the front, as [x, y, w, h] units
    rect: (x0, h0, x1, h1) => {
      const [ax, ay] = P(x0, h0), [bx, by] = P(x1, h1);
      return [Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay)];
    },
    // at turned so that a runs left to right on the sprite, whichever side the building's on: for
    // writing, and anything else that mustn't come out mirrored
    lr: (at) => (at(1, 0)[0] < at(0, 0)[0] ? (a, c) => at(1 - a, c) : at),
    // a window mapped by at, wm x hm metres, dark or lit (a LIGHTS name)
    pane: (g, at0, wm, hm, kind) => {
      const at = K.lr(at0);
      const fa = Math.min(0.25, 0.07 / wm), fc = Math.min(0.25, 0.07 / hm);
      fillAt(g, at, NIGHT_GLASS.frame, 0, 0, 1, 1);
      if (kind === 'dark') {
        fillAt(g, at, NIGHT_GLASS.glass, fa, fc, 1 - fa, 1 - fc);
        g.save();
        g.clip();
        g.fillStyle = NIGHT_GLASS.sheen;
        for (const [a0, a1] of [[0.2, 0.42], [0.52, 0.6]]) {
          g.beginPath();
          g.moveTo(...at(a0, 1));
          g.lineTo(...at(a1, 1));
          g.lineTo(...at(a1 - 0.5, 0));
          g.lineTo(...at(a0 - 0.5, 0));
          g.fill();
        }
        g.restore();
        return;
      }
      const [glass, hi, lo] = LIGHTS[kind];
      fillAt(g, at, glass, fa, fc, 1 - fa, 1 - fc);
      const v = r();
      if (v < 0.34) {
        // curtains, drawn back to the sides
        fillAt(g, at, lo, fa, fc, 0.26, 1 - fc);
        fillAt(g, at, lo, 0.8, fc, 1 - fa, 1 - fc);
      } else if (v < 0.58) {
        // blinds
        for (let c = fc + 0.08; c < 1 - fc - 0.05; c += 0.14) fillAt(g, at, lo, fa, c, 1 - fa, c + 0.05);
      } else {
        // the ceiling light, and something dark in front of it
        fillAt(g, at, hi, fa, 0.68, 1 - fa, 0.86);
        if (v > 0.8) fillAt(g, at, lo, 0.18, fc, 0.5, 0.36);
      }
      (lights[kind] ||= []).push([at(0, 0), at(1, 0), at(1, 1), at(0, 1)]);
    },
    // dark, or lit in one of kinds
    lightOf: (lit, kinds) => (r() < lit ? kinds[Math.floor(r() * kinds.length)] : 'dark'),
    // a band across the front from h0 to h1 m, x0 to x1 m from the corner (default all of it)
    band: (g, h0, h1, col, x0 = 0, x1 = Fw) => fillAt(g, K.front(x0, h0, x1, h1), col),
    // a band along the face along the road, from u0 to u1
    bandAlong: (g, h0, h1, col, u0 = 0, u1 = 1) => fillAt(g, K.along(u0, h0, u1, h1), col),
    // a box on the roof or the front, square-on, x0 to x1 m from the corner and h0 to h1 m up:
    // the tones M (face, sky, shade), a sky band on top, shade down its right and the rim light
    box: (g, x0, h0, x1, h1, M) => {
      const [x, y, w, h] = K.rect(x0, h0, x1, h1);
      g.fillStyle = M.face;
      g.fillRect(x, y, w, h);
      g.fillStyle = M.sky;
      g.fillRect(x, y, w, Math.min(h, 0.18 * m));
      g.fillStyle = M.shade;
      g.fillRect(x + w * 0.82, y + Math.min(h, 0.18 * m), w * 0.18, h - Math.min(h, 0.18 * m));
      g.fillStyle = M.rim;
      g.fillRect(x + w - 0.07 * m, y, 0.07 * m, h);
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.6;
      g.strokeRect(x, y, w, h);
      return [x, y, w, h];
    },
    // the point p m out from the face along the road at u, towards the road, and h m up, and
    // how much things there are shrunk: [x, y, k]
    out: (u, p, h) => {
      const k = sc(u);
      return [Q(u, 0)[0] + sd * p * k * m, H - (HZ + (h - HZ) * k) * m, k];
    },
    // a sign sticking out of the face along the road at u, p m out from it and from h0 to h1 m
    // up. It faces down the road, so it's square-on, at the size of that point on the face:
    // fn(g, x, y, w, h, k) paints it, k being how much it's shrunk.
    blade: (g, u, p, h0, h1, fn) => {
      const [wx, yt, k] = K.out(u, 0, h1), [ox, yb] = K.out(u, p, h0);
      const x = Math.min(wx, ox), w = Math.abs(ox - wx);
      // brackets back to the wall, and the sign's edge on the side towards the road
      g.fillStyle = T.deep;
      for (const f of [0.12, 0.88]) g.fillRect(x - 0.05 * m * k, yt + (yb - yt) * f - 0.05 * m * k, w + 0.1 * m * k, 0.1 * m * k);
      fn(g, x, yt, w, yb - yt, k);
      g.fillStyle = T.deep;
      g.fillRect(sd < 0 ? x - 0.06 * m * k : x + w, yt, 0.06 * m * k, yb - yt);
    },
  };
  const body = (g) => {
    if (V.roof) V.roof(g, K);
    fillAt(g, K.along(0, 0, 1, Hb), K.wall);
    fillAt(g, K.front(0, 0, Fw, Hb), T.face);
    V.draw(g, K);
    // the parapets' copings, catching the sky along their tops, with the rim light on them
    K.band(g, Hb - 0.3, Hb, T.sky);
    K.band(g, Hb - 0.36, Hb - 0.3, T.deep);
    K.bandAlong(g, Hb - 0.3, Hb, side > 0 ? T.sky : T.face);
    K.bandAlong(g, Hb - 0.36, Hb - 0.3, T.deep);
    g.strokeStyle = T.rim;
    g.lineWidth = 0.05 * m;
    g.beginPath();
    g.moveTo(...P(0, Hb));
    g.lineTo(...P(Fw, Hb));
    g.stroke();
    // the corner between the faces, and the rim light down the far edge
    g.strokeStyle = T.deep;
    g.lineWidth = 0.06 * m;
    g.beginPath();
    g.moveTo(...P(0, 0));
    g.lineTo(...P(0, Hb));
    g.stroke();
    g.fillStyle = T.rim;
    g.beginPath();
    if (side > 0) {
      const [x, y] = P(Fw, Hb);
      g.rect(x - 0.12 * m, y, 0.12 * m, Hb * m);
    } else {
      const [x0, y0] = Q(1, 0), [x1, y1] = Q(1, Hb);
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.lineTo(x1 - 0.1 * m, y1);
      g.lineTo(x0 - 0.1 * m, y0);
    }
    g.fill();
    if (V.signs) V.signs(g, K);
  };
  const shadow = (g) => {
    const [x0] = P(0, 0), [x1] = P(Fw, 0);
    tShadow(g, (x0 + x1) / 2, H - 0.05 * m, (Math.abs(x1 - x0) / 2) * 1.08, 0.3 * m, 0.5);
  };
  const glow = (g) => {
    // the lit windows, all those of a kind in one path
    const windows = Object.keys(lights).map((k) => [LIGHTS[k][3], 4, LIGHTS[k][3].replace(/[\d.]+\)$/, '0.16)'), (g) => {
      g.beginPath();
      for (const q of lights[k]) {
        g.moveTo(...q[0]);
        for (const p of q.slice(1)) g.lineTo(...p);
        g.closePath();
      }
      g.fill();
    }]);
    softGlows(g, [...windows, ...glows]);
  };
  const front = side > 0 ? SIGN_M + SIDE_S + Fw / 2 : Fw / 2; // the middle of the front, from the left
  return { ...lifeSize(Wm, Hm, Fw, { body, shadow, glow, ink: 1 }, m), hx: front / Wm };
}

// Floors' heights: the ground floor gh m high, then n floors fh m high each.
const floorsOf = (gh, n, fh) => Array.from({ length: n }, (_, i) => gh + i * fh);

// The city's buildings: w = the front's width (m), h = the height to the top of the parapet,
// top = room above that for what's on the roof, col = the facade's colour by day.
const TOWERS = [
  // A narrow building of small bars and clubs, a floor each, with their signs stacked up the
  // face along the road.
  {
    w: 6.6, h: 26.4, top: 3.6, col: '#a3aea6',
    roof: (g, K) => {
      const FRP = nightTones('#b4c2cc');
      K.box(g, 0.6, K.Hb - 0.5, 1.0, K.Hb + 0.7, nightTones('#6a6a78')); // the tank's stand
      K.box(g, 3.4, K.Hb - 0.5, 3.8, K.Hb + 0.7, nightTones('#6a6a78'));
      const [x, y, w, h] = K.box(g, 0.3, K.Hb + 0.7, 4.1, K.Hb + 2.9, FRP);
      g.strokeStyle = FRP.shade;
      g.lineWidth = 0.05 * K.m;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(x + (w * i) / 4, y);
        g.lineTo(x + (w * i) / 4, y + h);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x, y + h / 2);
      g.lineTo(x + w, y + h / 2);
      g.stroke();
      antenna(g, K, 5.4, K.Hb, 3.4);
    },
    draw: (g, K) => {
      const F = floorsOf(3.8, 7, 3.1), T = K.T;
      for (const h of F) {
        K.band(g, h - 0.1, h + 0.15, T.deep);
        K.bandAlong(g, h - 0.1, h + 0.15, T.deep);
        // the stairwell's window and a tenant's
        K.pane(g, K.front(0.8, h + 1.0, 1.5, h + 2.4), 0.7, 1.4, K.lightOf(0.6, ['cool']));
        K.pane(g, K.front(3.0, h + 0.9, 5.8, h + 2.5), 2.8, 1.6, K.lightOf(0.8, ['pink', 'violet', 'warm']));
        // a band of windows along the road, in three
        const kind = K.lightOf(0.85, ['pink', 'violet', 'warm', 'cool']);
        for (let i = 0; i < 3; i++) K.pane(g, K.along(0.08 + i * 0.28, h + 0.9, 0.34 + i * 0.28, h + 2.5), 2.6, 1.6, kind);
      }
      // drainpipe and air conditioners on the front
      g.fillStyle = K.T.shade;
      const [px, , pw] = K.rect(6.15, 0, 6.3, K.Hb);
      g.fillRect(px, K.P(0, K.Hb)[1], pw, K.Hb * K.m);
      for (const h of [F[1], F[3], F[4]]) airCon(g, K, 3.2, h + 0.15);
      // the entrance and a bar on the ground floor
      K.pane(g, K.along(0.06, 0.0, 0.3, 2.6), 1.4, 2.6, 'warm');
      K.pane(g, K.along(0.4, 0.4, 0.94, 2.9), 3, 2.5, 'pink');
      K.bandAlong(g, 3.0, 3.6, '#2a2238', 0.04, 0.96);
      K.pane(g, K.front(0.4, 0.4, 6.2, 2.9), 5.8, 2.5, 'warm');
    },
    signs: (g, K) => {
      const words = [['カラオケ', '#ff4fae', '#fff6fb'], ['スナック', '#ffd83d', '#d6202e'], ['バー', '#2ee6ff', '#14204a'],
        ['クスリ', '#f7f4ff', '#e0242f'], ['ホテル', '#b06bff', '#fff6ff'], ['ラーメン', '#ff8a2e', '#ffffff'], ['ゲーム', '#4dff9a', '#10301e']];
      const F = floorsOf(3.8, 7, 3.1);
      F.forEach((h, i) => {
        const [word, col, ink] = words[(i + K.side + 2) % words.length];
        K.blade(g, 0.9, 1.0, h + 0.3, h + 2.8, (g, x, y, w, hh) => boxSign(g, K.glows, x, y, w, hh, col, ink, word));
      });
    },
  },
  // An office block: bands of windows between aluminium spandrels, the lit floors in cool
  // fluorescent light.
  {
    w: 14, h: 35.2, top: 3.4, col: '#8d96aa',
    roof: (g, K) => {
      const L = nightTones('#8f95a8');
      const [x, y, w, h] = K.box(g, 3.0, K.Hb - 0.4, 10.5, K.Hb + 2.6, L);
      g.strokeStyle = L.shade;
      g.lineWidth = 0.06 * K.m;
      for (let yy = y + 0.45 * K.m; yy < y + h - 0.1 * K.m; yy += 0.32 * K.m) {
        g.beginPath();
        g.moveTo(x + 0.1 * K.m, yy);
        g.lineTo(x + w * 0.8, yy);
        g.stroke();
      }
      antenna(g, K, 12.2, K.Hb, 3.2);
    },
    draw: (g, K) => {
      const F = floorsOf(4.4, 8, 3.7), SP = nightTones('#a9b0c2');
      for (const h of F) {
        const on = K.r() < 0.6;
        K.band(g, h - 0.15, h + 0.85, SP.face);
        K.band(g, h - 0.15, h + 0.05, SP.sky);
        K.bandAlong(g, h - 0.15, h + 0.85, K.side > 0 ? SP.lit : SP.shade);
        // a band of glass, in panes
        for (let i = 0; i < 8; i++) {
          const kind = on ? (K.r() < 0.88 ? 'cool' : 'dark') : K.r() < 0.12 ? 'cool' : 'dark';
          K.pane(g, K.front(0.3 + i * 1.68, h + 0.85, 0.3 + (i + 1) * 1.68, h + 3.0), 1.68, 2.15, kind);
        }
        for (let i = 0; i < 5; i++) {
          const kind = on ? (K.r() < 0.88 ? 'cool' : 'dark') : K.r() < 0.12 ? 'cool' : 'dark';
          K.pane(g, K.along(0.03 + i * 0.19, h + 0.85, 0.03 + (i + 1) * 0.19, h + 3.0), 1.5, 2.15, kind);
        }
      }
      // the lobby
      K.band(g, 3.6, 4.4, SP.face);
      K.bandAlong(g, 3.6, 4.4, K.side > 0 ? SP.lit : SP.shade);
      K.pane(g, K.along(0.04, 0, 0.6, 3.5), 4, 3.5, 'warm');
      K.pane(g, K.along(0.64, 0, 0.96, 3.5), 2, 3.5, 'dark');
      K.pane(g, K.front(0.4, 0, 9.0, 3.5), 8.6, 3.5, 'warm');
      K.pane(g, K.front(9.4, 0, 13.6, 3.5), 4.2, 3.5, 'dark');
    },
  },
  // A ramen shop with two floors of flats over it: red lanterns by the door under the shop's
  // sign, a curtain over the door.
  {
    w: 9, h: 13.2, top: 2.6, col: '#c8ad86',
    roof: (g, K) => {
      K.box(g, 5.6, K.Hb - 0.4, 7.6, K.Hb + 1.4, nightTones('#b4c2cc'));
      antenna(g, K, 1.6, K.Hb, 2.4);
    },
    draw: (g, K) => {
      const F = floorsOf(3.6, 3, 2.9), T = K.T;
      // board siding on the front
      g.strokeStyle = T.shade;
      g.lineWidth = 0.035 * K.m;
      for (let h = 3.8; h < K.Hb - 0.4; h += 0.45) {
        g.beginPath();
        g.moveTo(...K.P(0, h));
        g.lineTo(...K.P(K.Fw, h));
        g.stroke();
      }
      for (const h of F) {
        K.band(g, h - 0.08, h + 0.12, T.deep);
        K.bandAlong(g, h - 0.08, h + 0.12, T.deep);
        for (const x of [1.2, 5.4]) K.pane(g, K.front(x, h + 0.9, x + 1.8, h + 2.2), 1.8, 1.3, K.lightOf(0.6, ['warm', 'warm', 'tv']));
        for (const u of [0.12, 0.56]) K.pane(g, K.along(u, h + 0.8, u + 0.3, h + 2.3), 1.6, 1.5, K.lightOf(0.6, ['warm', 'cool']));
      }
      for (const h of [F[0], F[2]]) airCon(g, K, 3.4, h + 0.3);
      // the shop: its window and door along the road, under a red sign; the front's a wall
      const RED = '#d8202c';
      K.pane(g, K.along(0.05, 0.6, 0.52, 2.6), 2.8, 2.0, 'warm');
      K.pane(g, K.along(0.58, 0.0, 0.94, 2.6), 2.0, 2.6, 'warm');
      const sign = K.lr(K.along(0.02, 2.75, 0.98, 3.5)); // so the writing reads left to right
      fillAt(g, sign, RED);
      fillAt(g, sign, paintOf(RED).top, 0, 0.82, 1, 1);
      const W = kanaStrokes('ラーメン', false);
      g.strokeStyle = '#fff8ee';
      g.lineWidth = 0.09 * K.m;
      strokeKana(g, W, (u, v) => sign(0.12 + (u / W.w) * 0.76, 0.86 - v * 0.72));
      K.glows.push(['rgba(255,60,50,0.9)', 5, 'rgba(255,80,60,0.18)', (g) => fillAt(g, sign, g.fillStyle)]);
      // the curtain over the door: indigo, split into panels
      const noren = K.along(0.6, 1.7, 0.92, 2.6);
      fillAt(g, noren, '#2a3264');
      g.strokeStyle = '#151a3a';
      g.lineWidth = 0.05 * K.m;
      for (const a of [0.25, 0.5, 0.75]) {
        g.beginPath();
        g.moveTo(...noren(a, 0));
        g.lineTo(...noren(a, 0.82));
        g.stroke();
      }
    },
    signs: (g, K) => {
      // red paper lanterns hanging either side of the door
      for (const u of [0.56, 0.96]) {
        const [x, y, k] = K.out(u, 0.32, 2.7);
        lantern(g, K.glows, x, y, 0.4 * k * K.m, 0.75 * k * K.m);
      }
    },
  },
  // A block of flats, balconies along the road: frosted glass rails, the doors behind them lit
  // or dark.
  {
    w: 11, h: 22.1, top: 3.6, col: '#d6cdbf',
    roof: (g, K) => {
      K.box(g, 1.2, K.Hb - 0.4, 4.2, K.Hb + 2.4, nightTones('#c9c0b2'));
      K.box(g, 6.0, K.Hb - 0.4, 8.0, K.Hb + 1.5, nightTones('#b4c2cc'));
    },
    draw: (g, K) => {
      const F = floorsOf(3.4, 6, 2.95), T = K.T, GL = nightTones('#c8d6e8');
      for (const h of F) {
        K.band(g, h - 0.12, h + 0.1, T.deep);
        // on the front, a small window either side of the middle
        for (const x of [1.6, 7.6]) K.pane(g, K.front(x, h + 0.9, x + 1.6, h + 2.2), 1.6, 1.3, K.lightOf(0.55, ['warm', 'cool']));
        // along the road: the doors to the balconies, then the balcony's slab and glass rail
        for (let i = 0; i < 3; i++) K.pane(g, K.along(0.05 + i * 0.31, h + 0.15, 0.31 + i * 0.31, h + 2.25), 2.4, 2.1, K.lightOf(0.6, ['warm', 'warm', 'cool', 'tv']));
        const rail = K.along(0, h, 1, h + 1.1);
        fillAt(g, rail, K.side > 0 ? GL.lit : GL.face, 0, 0.12, 1, 1);
        fillAt(g, rail, GL.sky, 0, 0.88, 1, 1);
        fillAt(g, rail, K.side > 0 ? T.sky : T.face, 0, 0, 1, 0.14);
        g.strokeStyle = T.deep;
        g.lineWidth = 0.05 * K.m;
        for (let i = 0; i <= 3; i++) {
          g.beginPath();
          g.moveTo(...rail(i / 3, 0.14));
          g.lineTo(...rail(i / 3, 1));
          g.stroke();
        }
      }
      // the entrance hall
      K.pane(g, K.along(0.06, 0, 0.44, 2.8), 2.4, 2.8, 'warm');
      K.pane(g, K.front(3.0, 0, 8.0, 2.8), 5, 2.8, 'cool');
      K.band(g, 2.9, 3.3, T.sky, 2.6, 8.4);
    },
  },
  // A games arcade: GAME in neon across the front with running lights round it, a screen along
  // the road, and the bright way in.
  {
    w: 12, h: 18.6, top: 1.6, col: '#7e7896',
    draw: (g, K) => {
      const T = K.T;
      for (const h of [5, 9, 13]) {
        K.band(g, h - 0.15, h + 0.15, T.deep);
        K.bandAlong(g, h - 0.15, h + 0.15, T.deep);
      }
      for (const h of [13.4]) for (let i = 0; i < 4; i++) K.pane(g, K.along(0.06 + i * 0.22, h + 0.8, 0.24 + i * 0.22, h + 2.6), 1.5, 1.8, K.lightOf(0.7, ['violet', 'pink']));
      // the screen along the road
      const scr = K.along(0.08, 6.0, 0.86, 12.4);
      fillAt(g, scr, '#120e20');
      const gr = g.createLinearGradient(0, scr(0, 1)[1], 0, scr(0, 0)[1]);
      gr.addColorStop(0, '#ff3fa6');
      gr.addColorStop(0.55, '#7d3cff');
      gr.addColorStop(1, '#25d7ff');
      quadPath(g, scr, 0.03, 0.04, 0.97, 0.96);
      g.fillStyle = gr;
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      quadPath(g, scr, 0.12, 0.56, 0.62, 0.66);
      g.fill();
      quadPath(g, scr, 0.12, 0.42, 0.44, 0.48);
      g.fill();
      g.fillStyle = '#ffe14a';
      g.beginPath();
      const [cx, cy] = scr(0.76, 0.3), [ex] = scr(0.9, 0.3);
      g.arc(cx, cy, Math.abs(ex - cx), 0, TAU);
      g.fill();
      K.glows.push(['rgba(170,90,255,0.95)', 8, 'rgba(200,120,255,0.14)', (g) => fillAt(g, scr, g.fillStyle)]);
      // the front's sign: a dark panel with GAME in neon, lights round it
      const [x, y, w, h] = K.rect(0.6, 7.2, 11.4, 15.6);
      rrect(g, x, y, w, h, 0.2 * K.m, '#171226', 0.6);
      neonText(g, K.glows, 'GAME', x + w / 2, y + h * 0.53, h * 0.62, w * 0.86, '#2ee6ff');
      const bulbs = [];
      for (let i = 0; i <= 18; i++) bulbs.push([x + (w * i) / 18, y], [x + (w * i) / 18, y + h]);
      for (let i = 1; i < 8; i++) bulbs.push([x, y + (h * i) / 8], [x + w, y + (h * i) / 8]);
      const lamps = (g) => {
        g.beginPath();
        for (const [bx2, by2] of bulbs) {
          g.moveTo(bx2 + 0.09 * K.m, by2);
          g.arc(bx2, by2, 0.09 * K.m, 0, TAU);
        }
        g.fill();
      };
      g.fillStyle = '#fff1b8';
      lamps(g);
      K.glows.push(['rgba(255,190,60,0.95)', 3, 'rgba(255,220,120,0.4)', lamps]);
      // the way in, bright, with the prize machines inside
      const door = K.along(0.06, 0, 0.92, 4.2);
      fillAt(g, door, NIGHT_GLASS.frame);
      fillAt(g, door, '#ffe6f6', 0.02, 0, 0.98, 0.94);
      for (let i = 0; i < 4; i++) {
        fillAt(g, door, '#c45aa4', 0.08 + i * 0.23, 0, 0.24 + i * 0.23, 0.55);
        fillAt(g, door, '#ff98d4', 0.1 + i * 0.23, 0.38, 0.22 + i * 0.23, 0.5);
      }
      K.glows.push(['rgba(255,120,220,0.9)', 6, 'rgba(255,200,240,0.2)', (g) => fillAt(g, door, g.fillStyle)]);
      K.pane(g, K.front(0.5, 0, 11.5, 4.2), 11, 4.2, 'pink');
      K.band(g, 4.4, 5.0, '#ff4fae', 0.3, 11.7);
    },
    signs: (g, K) => {
      K.blade(g, 0.92, 1.0, 5.4, 9.2, (g, x, y, w, h) => boxSign(g, K.glows, x, y, w, h, '#4dff9a', '#0f2e1c', 'ゲーム'));
    },
  },
  // A tall, thin hotel: rows of rooms, most of them lit, HOTEL down a red sign at the corner and
  // its name in katakana on the roof.
  {
    w: 8.5, h: 35.4, top: 4.4, col: '#cbc4bc',
    roof: (g, K) => {
      // a lattice frame holding the sign
      const ST = nightTones('#6a6a78');
      for (const x of [0.9, 3.9, 6.9]) K.box(g, x, K.Hb - 0.5, x + 0.25, K.Hb + 1.2, ST);
      const [x, y, w, h] = K.rect(0.4, K.Hb + 1.2, 8.1, K.Hb + 4.1);
      rrect(g, x, y, w, h, 0.15 * K.m, '#1a1426', 0.6);
      const W = kanaStrokes('ホテル', false), s = Math.min((w * 0.84) / W.w, h * 0.7);
      const ox = x + (w - W.w * s) / 2, oy = y + (h - s) / 2;
      g.strokeStyle = '#ffd6dc';
      g.lineWidth = s * 0.12;
      strokeKana(g, W, (u, v) => [ox + u * s, oy + v * s]);
      K.glows.push(['rgba(255,40,70,0.95)', 7, 'rgba(255,60,90,0.3)', (g) => {
        g.strokeStyle = 'rgba(255,90,110,0.7)';
        g.lineWidth = s * 0.2;
        strokeKana(g, W, (u, v) => [ox + u * s, oy + v * s]);
      }]);
    },
    draw: (g, K) => {
      const F = floorsOf(4, 10, 3.0), T = K.T;
      for (const h of F) {
        K.band(g, h - 0.1, h + 0.1, T.shade);
        K.bandAlong(g, h - 0.1, h + 0.1, T.deep);
        for (const x of [1.0, 3.6]) K.pane(g, K.front(x, h + 1.0, x + 1.3, h + 2.4), 1.3, 1.4, K.lightOf(0.72, ['warm', 'warm', 'warm', 'tv']));
        for (const u of [0.1, 0.4, 0.7]) K.pane(g, K.along(u, h + 1.0, u + 0.2, h + 2.4), 1.3, 1.4, K.lightOf(0.72, ['warm', 'warm', 'cool']));
      }
      // the lobby, under a canopy
      K.pane(g, K.along(0.1, 0, 0.9, 3.1), 4, 3.1, 'warm');
      K.pane(g, K.front(0.6, 0, 5.6, 3.1), 5, 3.1, 'warm');
      K.band(g, 3.2, 3.7, T.sky, 0.2, 6.4);
      K.band(g, 3.15, 3.2, T.deep, 0.2, 6.4);
    },
    signs: (g, K) => {
      const [x, y, w, h] = K.rect(6.5, 18.5, 7.9, 30.5);
      boxSign(g, K.glows, x, y, w, h, '#f7f2f4', '#e0182e', 'HOTEL', false);
    },
  },
];

// A television aerial on a mast on the roof, x m from the corner, from h up hh m.
function antenna(g, K, x, h, hh) {
  const [mx, my] = K.P(x, h), top = my - hh * K.m, m = K.m;
  g.strokeStyle = K.T.deep;
  g.lineWidth = 0.08 * m;
  g.beginPath();
  g.moveTo(mx, my);
  g.lineTo(mx, top);
  for (const [y, w] of [[0.15, 0.9], [0.45, 0.7]]) {
    g.moveTo(mx - w * m, top + y * m);
    g.lineTo(mx + w * m, top + y * m);
  }
  g.stroke();
  g.lineWidth = 0.04 * m;
  g.beginPath();
  for (const [y, w] of [[0.15, 0.9], [0.45, 0.7]]) for (let i = -2; i <= 2; i++) {
    g.moveTo(mx + (i * w * m) / 2.2, top + y * m - 0.2 * m);
    g.lineTo(mx + (i * w * m) / 2.2, top + y * m + 0.2 * m);
  }
  g.stroke();
}

// An air conditioner's outdoor unit on the front, x m from the corner and h m up: a pale box
// with its fan behind a round grille.
function airCon(g, K, x, h) {
  const M = nightTones('#d8dce6');
  const [bx, by, bw, bh] = K.box(g, x, h, x + 0.85, h + 0.62, M);
  g.fillStyle = M.deep;
  g.beginPath();
  g.arc(bx + bw * 0.42, by + bh * 0.55, bh * 0.34, 0, TAU);
  g.fill();
  g.strokeStyle = M.shade;
  g.lineWidth = 0.025 * K.m;
  g.beginPath();
  g.arc(bx + bw * 0.42, by + bh * 0.55, bh * 0.2, 0, TAU);
  g.stroke();
}

// A red paper lantern hanging at (x, y), w x h units, glowing.
function lantern(g, glows, x, y, w, h) {
  const cy = y + h * 0.55, rx = w / 2, ry = h * 0.4;
  g.strokeStyle = '#2a1a1a';
  g.lineWidth = Math.max(0.6, w * 0.04);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, cy - ry);
  g.stroke();
  g.fillStyle = '#e8402e';
  g.beginPath();
  g.ellipse(x, cy, rx, ry, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#ffb36a';
  g.beginPath();
  g.ellipse(x - rx * 0.15, cy - ry * 0.1, rx * 0.5, ry * 0.7, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#a8241c';
  g.lineWidth = Math.max(0.4, w * 0.025);
  for (const f of [-0.5, 0, 0.5]) {
    g.beginPath();
    g.ellipse(x, cy + f * ry, rx * Math.sqrt(1 - f * f), ry * 0.12, 0, 0, Math.PI);
    g.stroke();
  }
  g.fillStyle = '#231419';
  g.fillRect(x - rx * 0.5, cy - ry - h * 0.06, rx, h * 0.07);
  g.fillRect(x - rx * 0.5, cy + ry - h * 0.01, rx, h * 0.07);
  glows.push(['rgba(255,90,40,0.95)', Math.max(3, w * 0.8), 'rgba(255,120,60,0.3)', (g) => {
    g.beginPath();
    g.ellipse(x, cy, rx, ry, 0, 0, TAU);
    g.fill();
  }]);
}

// Latin letters in neon tube, centred at (x, y), size units tall and at most w wide: the tubes
// pale, with the colour's bloom.
function neonText(g, glows, text, x, y, size, w, col) {
  const font = `900 ${size.toFixed(2)}px ${SIGN_FONT}`;
  const draw = (g, lw, style) => {
    g.font = font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = style;
    g.lineWidth = lw;
    g.strokeText(text, x, y, w);
  };
  draw(g, size * 0.11, hexA(col, 1));
  draw(g, size * 0.045, '#f4ffff');
  glows.push([hexA(col, 0.95), size * 0.18, hexA(col, 0.2), (g) => draw(g, size * 0.12, hexA(col, 0.55))]);
}

// Street lamp, as along Japanese city roads: a tapered galvanised pole about 10 m tall, bending
// over at the top into an arm that reaches out over the road to a slim LED lantern. Its lens, the
// lens's bloom and the faint cone of light under it take the region's neon colour. The arm
// reaches over the road from either side, so the lamp is drawn for each (side 1 right, -1 left).
function drawLamp(neon, side) {
  const Wm = 5.6, Hm = 10.9, m = PM, W = Wm * m, H = Hm * m;
  const px = side > 0 ? Wm - 0.7 : 0.7; // where the pole stands, from the left (m)
  const X = (x) => (px - side * x) * m, Y = (y) => H - y * m; // x m out from the pole, over the road
  const T = { face: GALV.face, lit: GALV.sky, shade: GALV.lo, deep: GALV.deep, rim: CAR.rim };
  const pole = [
    ...bez([X(0), Y(0.5)], [X(0), Y(4.4)], [X(0), Y(8.3)], 12),
    ...bez([X(0), Y(8.3)], [X(0), Y(10.06)], [X(1.3), Y(10.1)], 12).slice(1),
    ...bez([X(1.3), Y(10.1)], [X(2.0), Y(10.13)], [X(2.62), Y(10.2)], 6).slice(1),
  ];
  // the lantern, a slim slab tilted up a little: its top and bottom edges, x m out and y m up
  const top = (x) => 10.33 + (x - 2.5) * 0.06 - Math.max(0, x - 3.3) * 0.3;
  const bot = (x) => 10.13 + (x - 2.5) * 0.08;
  const lensPath = (g, grow = 0) => {
    g.beginPath();
    g.moveTo(X(2.66 - grow), Y(bot(2.66)) - 0.01 * m);
    g.lineTo(X(3.4 + grow), Y(bot(3.4)) - 0.01 * m);
    g.lineTo(X(3.36 + grow), Y(bot(3.36) - 0.06 - grow));
    g.lineTo(X(2.7 - grow), Y(bot(2.7) - 0.06 - grow));
    g.closePath();
  };
  const lens = mixRgb(hex(neon), WHITE, 0.55);
  const lensA = (a) => `rgba(${lens.join(',')},${a})`;
  const body = (g) => {
    fBox(g, X(0) - 0.32 * m, Y(0.1), 0.64 * m, 0.1 * m, CONCRETE, 0.4); // the footing
    limb(g, pole, (t) => (0.2 - 0.115 * t) * m, T, 0.7);
    // the base cover round the foot of the pole, with a band at its top
    fTube(g, X(0) - 0.16 * m, Y(0.62), 0.32 * m, 0.52 * m, GALV);
    g.fillStyle = GALV.deep;
    g.fillRect(X(0) - 0.16 * m, Y(0.62), 0.32 * m, 0.04 * m);
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.6;
    g.strokeRect(X(0) - 0.16 * m, Y(0.62), 0.32 * m, 0.52 * m);
    // the lantern: a dark housing, sky along its top, the lens under it
    g.beginPath();
    for (let x = 2.48; x <= 3.5; x += 0.06) g.lineTo(X(x), Y(top(x)));
    g.lineTo(X(3.52), Y((top(3.5) + bot(3.5)) / 2));
    for (let x = 3.5; x >= 2.48; x -= 0.06) g.lineTo(X(x), Y(bot(x)));
    g.closePath();
    g.fillStyle = GRAPHITE.face;
    g.fill();
    g.strokeStyle = GRAPHITE.sky;
    g.lineWidth = 0.05 * m;
    g.beginPath();
    for (let x = 2.52; x <= 3.3; x += 0.06) g.lineTo(X(x), Y(top(x) - 0.03));
    g.stroke();
    g.strokeStyle = CAR.rim;
    g.lineWidth = 0.02 * m;
    g.beginPath();
    for (let x = 2.52; x <= 3.3; x += 0.06) g.lineTo(X(x), Y(top(x) - 0.005));
    g.stroke();
    g.fillStyle = GRAPHITE.deep;
    g.fillRect(Math.min(X(2.46), X(2.56)), Y(top(2.5)), 0.1 * m, (top(2.5) - bot(2.5)) * m); // where the arm goes in
    lensPath(g);
    g.fillStyle = lensA(1);
    g.fill();
  };
  const glow = (g, px2) => {
    // the cone of light, fading out before it reaches the ground
    const x0 = X(2.68), x1 = X(3.38), y0 = Y(bot(3) - 0.06), cx = (x0 + x1) / 2;
    const gr = g.createLinearGradient(0, y0, 0, Y(0.6));
    gr.addColorStop(0, lensA(0.2));
    gr.addColorStop(0.5, lensA(0.07));
    gr.addColorStop(1, lensA(0));
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y0);
    g.lineTo(cx + side * -1.7 * m, Y(0.6));
    g.lineTo(cx - side * -1.7 * m, Y(0.6));
    g.fill();
    // a halo round the lantern
    const hr = 0.9 * m, hg = g.createRadialGradient(cx, y0, 0, cx, y0, hr);
    hg.addColorStop(0, hexA(neon, 0.34));
    hg.addColorStop(1, hexA(neon, 0));
    g.fillStyle = hg;
    g.fillRect(cx - hr, y0 - hr, hr * 2, hr * 2);
    g.restore();
    bloom(g, px2, hexA(neon, 0.95), 6, lensA(0.55), (g) => {
      lensPath(g, 0.02);
      g.fill();
    });
    bloom(g, px2, 'rgba(255,255,255,0.9)', 1.5, 'rgba(255,255,255,0.75)', (g) => {
      lensPath(g, -0.03);
      g.fill();
    });
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.04 * m, 0.42 * m, 0.08 * m, 0.5);
  return { ...lifeSize(Wm, Hm, 0.35, { body, shadow, glow, ink: 0.8 }), anchor: -px / Wm, hx: px / Wm };
}

// Power pylon: a lattice steel tower 60 m tall like those that carry Japan's high-voltage lines,
// with three crossarms a side for two circuits and a peak for the earth wires. At that height it's
// banded red and white for aircraft, with red lights on top and halfway up. It only stands in the
// night, so it's painted as it looks then: dark against the glowing horizon, which lights its
// edges.
function drawPylon() {
  const Wm = 23, Hm = 63, m = 14, W = Wm * m, H = Hm * m;
  const pt = (x, y) => [W / 2 + x * m, H - y * m];
  const hw = (y) => (y <= 36 ? 4.6 - (3.0 * y) / 36 : Math.max(0, 1.6 - (0.35 * (y - 36)) / 21)); // the body's half-width (m)
  const LEVELS = [0, 6.5, 12.5, 18, 23, 27.5, 32, 36, 41.5, 49.5, 57];
  const ARMS = [[38, 7.2], [45.5, 7.8], [53, 6.8]]; // height and reach from the middle (m)
  const WHITE_T = { face: '#4e486e', lit: '#615a84', sky: '#7a6a9a', rim: '#ff8ab8', deep: '#1e1a30' };
  const RED_T = { face: '#5a1a36', lit: '#73244a', sky: '#8a3a64', rim: '#ff8ab8', deep: '#2a0e1e' };
  const BAND = 60 / 7; // seven bands, red at the top and the foot
  // a member from a to b (points in m), w0 thick at a and w1 at b: lit along the side towards the
  // light (sky along the top of one lying flat), the glow from behind along its other side
  const member = (g, a, b, w0, w1, M) => {
    const [ax, ay] = pt(...a), [bx, by] = pt(...b), L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = (ay - by) / L, ny = (bx - ax) / L;
    if (nx * KEY[0] + ny * KEY[1] < 0) [nx, ny] = [-nx, -ny]; // towards the light
    const strip = (u0, u1, col) => {
      const ka = (w0 * m) / 2, kb = (w1 * m) / 2;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(ax + nx * u0 * ka, ay + ny * u0 * ka);
      g.lineTo(bx + nx * u0 * kb, by + ny * u0 * kb);
      g.lineTo(bx + nx * u1 * kb, by + ny * u1 * kb);
      g.lineTo(ax + nx * u1 * ka, ay + ny * u1 * ka);
      g.fill();
    };
    strip(-1, 1, M.face);
    strip(0.05, 1, Math.abs(ny) > 0.85 ? M.sky : M.lit);
    if (-nx * RIM[0] - ny * RIM[1] > 0.4) strip(-1, -0.5, M.rim);
  };
  // the lattice: the far face's bracing dark behind the near face's legs, struts and bracing,
  // then the crossarms and the peak
  const lattice = (g, M, far) => {
    const f = far ? 0.86 : 1, k = far ? 0.7 : 1, MM = far ? { face: M.deep, lit: M.deep, sky: M.deep, rim: M.deep } : M;
    for (let i = 0; i < LEVELS.length - 1; i++) {
      const y0 = LEVELS[i], y1 = LEVELS[i + 1], w = (y0 < 36 ? 0.15 : 0.12) * k;
      member(g, [-hw(y0) * f, y0], [hw(y1) * f, y1], w, w, MM);
      member(g, [hw(y0) * f, y0], [-hw(y1) * f, y1], w, w, MM);
      if (y1 - y0 > 5) {
        // secondary bracing from the legs to the crossing in the tallest panels
        const ym = (y0 + y1) / 2;
        for (const s of [-1, 1]) member(g, [s * hw(ym) * f, ym], [0, ym + (y1 - y0) * 0.06], 0.09 * k, 0.09 * k, MM);
      }
    }
    if (far) return;
    for (const y of LEVELS.slice(1)) member(g, [-hw(y), y], [hw(y), y], 0.2, 0.2, M);
    for (const s of [-1, 1]) {
      member(g, [s * hw(0), 0], [s * hw(36), 36], 0.58, 0.36, M);
      member(g, [s * hw(36), 36], [s * hw(57), 57], 0.36, 0.28, M);
    }
    // each crossarm a truss tapering to its tip: a chord along the top and the bottom, zig-zag
    // bracing between
    for (const [y, L] of ARMS) {
      for (const s of [-1, 1]) {
        const base = s * hw(y), tip = s * L, n = 4;
        const xAt = (j) => base + ((tip - base) * j) / n, top = (j) => y + 2.1 - (1.8 * j) / n, bot = (j) => y + (0.05 * j) / n;
        member(g, [base, top(0)], [tip, top(n)], 0.2, 0.12, M);
        member(g, [base, bot(0)], [tip, bot(n)], 0.22, 0.13, M);
        for (let j = 0; j < n; j++) {
          const [ya, yb] = j % 2 ? [top(j), bot(j + 1)] : [bot(j), top(j + 1)];
          member(g, [xAt(j), ya], [xAt(j + 1), yb], 0.1, 0.1, M);
          member(g, [xAt(j + 1), bot(j + 1)], [xAt(j + 1), top(j + 1)], 0.09, 0.09, M);
        }
      }
    }
    // the peak, with a short arm either side for the earth wires
    for (const s of [-1, 1]) member(g, [s * hw(57), 57], [0, 60.1], 0.26, 0.14, M);
    member(g, [-hw(57), 57], [hw(57) * 0.5, 58.6], 0.1, 0.1, M);
    member(g, [-1.9, 58.7], [1.9, 58.7], 0.16, 0.16, M);
  };
  const POR = { face: '#6b6890', lit: '#9c98c0', shade: '#4a4668', rim: '#ff9cc4' }; // porcelain at night
  const LIGHTS_AT = [[0, 60.4], [-hw(30) - 0.2, 30], [hw(30) + 0.2, 30]];
  const body = (g) => {
    const NT = nightTones('#bdb8b0');
    for (const s of [-1, 1]) {
      const [x, y] = pt(s * hw(0) - 0.7, 0.7);
      g.fillStyle = NT.face;
      g.fillRect(x, y, 1.4 * m, 0.7 * m);
      g.fillStyle = NT.sky;
      g.fillRect(x, y, 1.4 * m, 0.14 * m);
    }
    lattice(g, WHITE_T, true);
    lattice(g, WHITE_T, false);
    g.save();
    g.beginPath();
    for (let i = 0; i < 7; i += 2) g.rect(0, H - (i + 1) * BAND * m, W, BAND * m);
    g.clip();
    lattice(g, RED_T, false);
    g.restore();
    // insulator strings hanging from the crossarms, a yoke at the foot of each
    for (const [y, L] of ARMS) {
      for (const s of [-1, 1]) {
        const [x, y0] = pt(s * (L - 0.25), y + 0.05), len = 3.4 * m, n = 18;
        g.fillStyle = POR.shade;
        g.fillRect(x - 0.04 * m, y0, 0.08 * m, len);
        for (let i = 0; i < n; i++) {
          const cy = y0 + 0.2 * m + (i * (len - 0.4 * m)) / (n - 1);
          g.fillStyle = POR.shade;
          g.beginPath();
          g.ellipse(x, cy, 0.17 * m, 0.06 * m, 0, 0, TAU);
          g.fill();
          g.fillStyle = POR.lit;
          g.beginPath();
          g.ellipse(x - 0.03 * m, cy - 0.015 * m, 0.11 * m, 0.03 * m, 0, 0, TAU);
          g.fill();
        }
        g.fillStyle = WHITE_T.face;
        g.fillRect(x - 0.32 * m, y0 + len, 0.64 * m, 0.12 * m);
        g.fillStyle = POR.rim;
        g.fillRect(x + 0.24 * m, y0 + 0.1 * m, 0.04 * m, len - 0.1 * m);
      }
    }
    // the aircraft warning lights' housings
    for (const [x, y] of LIGHTS_AT) {
      const [lx, ly] = pt(x, y);
      g.fillStyle = '#1a1220';
      g.fillRect(lx - 0.22 * m, ly, 0.44 * m, 0.22 * m);
      g.fillStyle = '#ff3a48';
      g.beginPath();
      g.arc(lx, ly, 0.2 * m, Math.PI, TAU);
      g.fill();
    }
  };
  const glow = (g, px) => {
    bloom(g, px, 'rgba(255,40,60,0.95)', 9, 'rgba(255,90,100,0.8)', (g) => {
      for (const [x, y] of LIGHTS_AT) {
        const [lx, ly] = pt(x, y);
        g.beginPath();
        g.arc(lx, ly - 0.05 * m, 0.16 * m, 0, TAU);
        g.fill();
      }
    });
  };
  const shadow = (g) => tShadow(g, W / 2, H - 0.1 * m, 6 * m, 0.5 * m, 0.4);
  return lifeSize(Wm, Hm, 9.2, { body, shadow, glow, ink: 0.7 }, m);
}

// Windmill: a Dutch stage mill, like those built in Japan's flower parks. A brick base carries
// the stage round its waist, a thatched octagonal body tapers up to a boat-shaped cap, and four
// lattice sails 12.6 m long, their cloths furled, turn anticlockwise on the windshaft, so the
// lattice trails each one.
function drawWindmill() {
  const Wm = 25.6, Hm = 30.6, m = 16, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const BRICK = plantTones('#9c5a44'), WOOD = plantTones('#7a5c40'), REED = plantTones('#857560');
  const CAP = plantTones('#5d4e40'), STOCK = plantTones('#4a3a2e'), LAT = plantTones('#e6dfd0'), CLOTH = plantTones('#efe4c8');
  const r = rng(12);
  const STAGE = 4.2, TOP = 16.4, HUB = 17.6, R = 12.6;
  const half = (y) => 3.9 - ((y - STAGE) * 1.6) / (TOP - STAGE); // the body's half-width across its flats
  // one of the eight faces of the body: c0 to c1 across its silhouette (-1 to 1), from y0 to y1 up
  const face = (g, c0, c1, y0, y1, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(X(c0 * half(y0)), Y(y0));
    g.lineTo(X(c1 * half(y0)), Y(y0));
    g.lineTo(X(c1 * half(y1)), Y(y1));
    g.lineTo(X(c0 * half(y1)), Y(y1));
    g.fill();
  };
  const T2 = Math.tan(Math.PI / 8);
  const sail = (g, th) => {
    const d = [Math.cos(th), Math.sin(th)], tr = [-d[1], d[0]]; // outwards, and the side it trails
    const hx = X(0), hy = Y(HUB);
    const at = (s, o) => [hx + (d[0] * s + tr[0] * o) * m, hy + (d[1] * s + tr[1] * o) * m];
    const ww = (s) => 0.5 - (0.28 * s) / R; // the stock's width
    const lw = (s) => 1.9 + (0.3 * (s - 2.6)) / (R - 2.6); // the lattice's width
    const line = (a, b, col, w) => {
      g.strokeStyle = col;
      g.lineWidth = w * m;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.stroke();
    };
    // the lattice: bars across from the stock to the outer rail
    g.lineCap = 'butt';
    for (let s = 2.6; s <= R + 0.01; s += 0.42) line(at(s, ww(s) / 2), at(s, ww(s) / 2 + lw(s)), LAT.shade, 0.12);
    for (let s = 2.6; s <= R + 0.01; s += 0.42) line(at(s - 0.02, ww(s) / 2), at(s - 0.02, ww(s) / 2 + lw(s)), LAT.face, 0.07);
    for (const o of [0.33, 0.66]) line(at(2.6, ww(2.6) / 2 + lw(2.6) * o), at(R, ww(R) / 2 + lw(R) * o), LAT.shade, 0.06);
    line(at(2.5, ww(2.5) / 2 + lw(2.6)), at(R + 0.05, ww(R) / 2 + lw(R)), LAT.face, 0.14);
    // the furled cloth, twisted into a roll along the outer rail
    const roll = (s) => ww(s) / 2 + lw(s) - 0.12;
    g.fillStyle = CLOTH.face;
    g.beginPath();
    g.moveTo(...at(3.2, roll(3.2) - 0.06));
    g.lineTo(...at(R - 0.7, roll(R - 0.7) - 0.12));
    g.lineTo(...at(R - 0.5, roll(R - 0.5)));
    g.lineTo(...at(R - 0.7, roll(R - 0.7) + 0.12));
    g.lineTo(...at(3.2, roll(3.2) + 0.08));
    g.fill();
    for (let s = 3.5; s < R - 0.8; s += 0.55) line(at(s, roll(s) - 0.11), at(s + 0.25, roll(s + 0.25) + 0.11), CLOTH.shade, 0.05);
    // the stock, lit along the side towards the light, and the narrow board along its leading edge
    const lead = (sgn) => [at(2.6, -sgn * ww(2.6) / 2), at(R - 0.1, -sgn * ww(R) / 2), at(R - 0.1, -sgn * (ww(R) / 2 + 0.32)), at(2.8, -sgn * (ww(2.8) / 2 + 0.28))];
    g.fillStyle = LAT.face;
    g.beginPath();
    for (const p of lead(1)) g.lineTo(...p);
    g.fill();
    g.fillStyle = STOCK.face;
    g.beginPath();
    for (const [s, o] of [[0, -0.25], [R + 0.15, -ww(R) / 2], [R + 0.15, ww(R) / 2], [0, 0.25]]) g.lineTo(...at(s, o));
    g.fill();
    const lightSide = tr[0] * KEY[0] + tr[1] * KEY[1] > 0 ? 1 : -1;
    g.fillStyle = STOCK.lit;
    g.beginPath();
    for (const [s, o] of [[0.6, 0], [R + 0.15, 0], [R + 0.15, (lightSide * ww(R)) / 2], [0.6, (lightSide * ww(0.6)) / 2]]) g.lineTo(...at(s, o));
    g.fill();
  };
  const body = (g) => {
    // the brick base, round, lit as if round, its courses curving round it
    limb(g, [[X(0), Y(0)], [X(0), Y(STAGE / 2)], [X(0), Y(STAGE)]], (t) => (8.7 - 0.7 * t) * m, BRICK, 0.8);
    g.strokeStyle = BRICK.deep;
    g.lineWidth = 0.04 * m;
    for (let y = 0.35; y < STAGE; y += 0.35) {
      const hw = 4.35 - (0.35 * y) / STAGE;
      g.beginPath();
      g.moveTo(X(-hw * 0.98), Y(y));
      g.quadraticCurveTo(X(0), Y(y + (y - 2.1) * 0.05), X(hw * 0.98), Y(y)); // arching above the eye, sagging below
      g.stroke();
    }
    // the door, under an arch, and a window either side
    g.fillStyle = BRICK.deep;
    g.beginPath();
    g.moveTo(X(-0.7), Y(0));
    g.lineTo(X(-0.7), Y(1.9));
    g.arc(X(0), Y(1.9), 0.7 * m, Math.PI, TAU);
    g.lineTo(X(0.7), Y(0));
    g.fill();
    g.fillStyle = WOOD.shade;
    g.fillRect(X(-0.58), Y(1.9), 1.16 * m, 1.9 * m);
    g.fillStyle = WOOD.face;
    g.fillRect(X(-0.58), Y(1.9), 0.5 * m, 1.9 * m);
    for (const x of [-2.6, 2.1]) {
      g.fillStyle = BRICK.deep;
      g.fillRect(X(x), Y(2.9), 0.5 * m, 0.7 * m);
      g.fillStyle = '#2b2a3a';
      g.fillRect(X(x + 0.06), Y(2.84), 0.38 * m, 0.58 * m);
    }
    // the thatched body: the face towards the light lit, the one turned away in shade
    face(g, -1, -T2, STAGE, TOP, REED.lit);
    face(g, -T2, T2, STAGE, TOP, REED.face);
    face(g, T2, 1, STAGE, TOP, REED.shade);
    face(g, 0.86, 1, STAGE, TOP, REED.rim);
    // the reed in streaks up it
    g.lineWidth = 0.05 * m;
    for (let i = 0; i < 46; i++) {
      const c = -0.98 + 1.96 * r(), y0 = STAGE + r() * 2, y1 = TOP - r() * 3;
      g.strokeStyle = c < -T2 ? REED.face : c < T2 ? REED.shade : REED.deep;
      g.beginPath();
      g.moveTo(X(c * half(y0)), Y(y0));
      g.lineTo(X(c * half(y1)), Y(y1));
      g.stroke();
    }
    for (const c of [-T2, T2]) {
      g.strokeStyle = REED.deep;
      g.lineWidth = 0.06 * m;
      g.beginPath();
      g.moveTo(X(c * half(STAGE)), Y(STAGE));
      g.lineTo(X(c * half(TOP)), Y(TOP));
      g.stroke();
    }
    // two small windows up the body, the cap's shadow along its top
    for (const y of [8.6, 12.2]) {
      g.fillStyle = WOOD.deep;
      g.fillRect(X(-0.36), Y(y + 0.9), 0.72 * m, 0.9 * m);
      g.fillStyle = '#2b2a3a';
      g.fillRect(X(-0.28), Y(y + 0.82), 0.56 * m, 0.74 * m);
      g.fillStyle = 'rgba(200,214,255,0.35)';
      g.fillRect(X(-0.28), Y(y + 0.82), 0.22 * m, 0.74 * m);
    }
    face(g, -1, 1, TOP - 0.5, TOP, REED.deep);
    // the cap: rounded, shingled, lit on the left
    const capPath = () => {
      g.beginPath();
      g.moveTo(X(-2.8), Y(TOP));
      g.bezierCurveTo(X(-2.9), Y(TOP + 1.6), X(-1.6), Y(TOP + 2.5), X(0), Y(TOP + 2.5));
      g.bezierCurveTo(X(1.6), Y(TOP + 2.5), X(2.9), Y(TOP + 1.6), X(2.8), Y(TOP));
      g.closePath();
    };
    capPath();
    g.fillStyle = CAP.face;
    g.fill();
    g.save();
    capPath();
    g.clip();
    g.fillStyle = CAP.lit;
    g.beginPath();
    g.ellipse(X(-1.3), Y(TOP + 1.7), 1.7 * m, 1.2 * m, -0.5, 0, TAU);
    g.fill();
    g.fillStyle = CAP.sky;
    g.beginPath();
    g.ellipse(X(-1.4), Y(TOP + 2.3), 1.3 * m, 0.4 * m, -0.4, 0, TAU);
    g.fill();
    g.fillStyle = CAP.shade;
    g.fillRect(X(1.5), Y(TOP + 2.6), 1.5 * m, 2.6 * m);
    g.fillStyle = CAP.rim;
    g.fillRect(X(2.55), Y(TOP + 1.5), 0.3 * m, 1.5 * m);
    g.strokeStyle = CAP.deep;
    g.lineWidth = 0.04 * m;
    for (let y = TOP + 0.45; y < TOP + 2.4; y += 0.42) {
      g.beginPath();
      g.moveTo(X(-3), Y(y));
      g.quadraticCurveTo(X(0), Y(y - 0.2), X(3), Y(y));
      g.stroke();
    }
    g.restore();
    g.fillStyle = WOOD.deep;
    g.fillRect(X(-2.9), Y(TOP + 0.05), 5.8 * m, 0.25 * m);
    // the stage: struts up to it, its deck, and its railing passing in front of the body
    g.lineCap = 'butt';
    for (const s of [-1, 1]) {
      for (const [x0, y0, x1] of [[4.25, STAGE - 2.2, 6.0], [4.1, STAGE - 1.2, 3.6 + 1.6]]) {
        g.strokeStyle = WOOD.deep;
        g.lineWidth = 0.2 * m;
        g.beginPath();
        g.moveTo(X(s * x0), Y(y0));
        g.lineTo(X(s * x1), Y(STAGE - 0.1));
        g.stroke();
        g.strokeStyle = s < 0 ? WOOD.face : WOOD.shade;
        g.lineWidth = 0.12 * m;
        g.stroke();
      }
    }
    g.fillStyle = WOOD.face;
    g.fillRect(X(-6.6), Y(STAGE), 13.2 * m, 0.3 * m);
    g.fillStyle = WOOD.sky;
    g.fillRect(X(-6.6), Y(STAGE), 13.2 * m, 0.08 * m);
    g.fillStyle = WOOD.deep;
    g.fillRect(X(-6.6), Y(STAGE - 0.24), 13.2 * m, 0.06 * m);
    for (let x = -6.45; x <= 6.46; x += 1.075) {
      g.fillStyle = WOOD.shade;
      g.fillRect(X(x - 0.06), Y(STAGE + 1.05), 0.12 * m, 0.75 * m);
      g.fillStyle = WOOD.face;
      g.fillRect(X(x - 0.06), Y(STAGE + 1.05), 0.05 * m, 0.75 * m);
    }
    for (const [y, t] of [[STAGE + 1.1, 0.12], [STAGE + 0.62, 0.07]]) {
      g.fillStyle = WOOD.face;
      g.fillRect(X(-6.6), Y(y), 13.2 * m, t * m);
      g.fillStyle = WOOD.sky;
      g.fillRect(X(-6.6), Y(y), 13.2 * m, t * 0.4 * m);
    }
    // the sails, and the head of the windshaft holding them
    for (let k = 0; k < 4; k++) sail(g, (-72 + k * 90) * (Math.PI / 180));
    g.lineCap = 'round';
    for (const [rr, col] of [[0.62, STOCK.deep], [0.52, STOCK.face], [0.3, STOCK.lit]]) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(X(0) - (0.62 - rr) * 0.4 * m, Y(HUB) - (0.62 - rr) * 0.4 * m, rr * m, 0, TAU);
      g.fill();
    }
  };
  const shadow = (g) => tShadow(g, X(0), H - 0.1 * m, 5.6 * m, 0.5 * m, 0.5);
  return lifeSize(Wm, Hm, 8.6, { body, shadow, ink: 0.7 }, m);
}

// Beach umbrella: a canopy 2.2 m across in eight panels of two colours, as on a Japanese beach in
// summer, its scalloped valance hanging round the rim, on a pole leaning a little. Seen from about
// eye height, so mostly from the side, a shallow dome. Each panel takes the light flat, and the
// shadow falls away from the light.
const UMBRELLAS = [['#e8343a', '#f6f2ec'], ['#2a8fe0', '#f6f2ec'], ['#ffb20a', '#f2611d']];
// Tones for dyed cloth: the plants' tones, but lit without bleaching. A strong colour turns warmer
// and brighter in the sun instead of paler, so a red stays red rather than going pink; only a pale
// one picks up the sky's blue.
function clothTones(col) {
  const T = plantTones(col), c = hex(col);
  const [h, s, l] = rgb2hsl(c);
  const d = ((1 / 6 - h + 1.5) % 1) - 0.5; // the way round the hues to yellow
  const sat = (Math.max(...c) - Math.min(...c)) / Math.max(1, ...c);
  const warm = (k) => {
    const w = hsl2rgb([(h + Math.sign(d) * Math.min(Math.abs(d), 0.02) * k + 1) % 1, s, l]);
    return w.map((v) => v * Math.min(1 + 0.1 * k, 255 / Math.max(1, ...w)));
  };
  return { ...T, lit: rgbCss(warm(1)), sky: rgbCss(mixRgb(warm(1.6), [214, 226, 255], 0.35 * (1 - sat))) };
}
function drawUmbrella(seed) {
  const Wm = 2.7, Hm = 2.6, m = PM, W = Wm * m, H = Hm * m;
  const X = (x) => W / 2 + x * m, Y = (y) => H - y * m;
  const TS = UMBRELLAS[seed % UMBRELLAS.length].map(clothTones);
  const lean = ([6, -4, 9][seed % 3] * Math.PI) / 180, pitch = (6 * Math.PI) / 180;
  const R = 1.12, D = 0.46, P = 1.6; // across the rim, how far the rim drops, how domed the ribs are
  const foot = [-Math.sin(lean) * 1.1, 0], apex = [foot[0] + Math.sin(lean) * 2.3, Math.cos(lean) * 2.3];
  // tilts a vector from the canopy's own frame (y up its pole, z towards us) towards us by pitch
  // and leans it by lean
  const turn = ([x, y, z]) => {
    const y1 = y * Math.cos(pitch) - z * Math.sin(pitch), z1 = y * Math.sin(pitch) + z * Math.cos(pitch);
    return [x * Math.cos(lean) + y1 * Math.sin(lean), -x * Math.sin(lean) + y1 * Math.cos(lean), z1];
  };
  const N = 8, f0 = 0.3, step = TAU / N;
  // between the ribs the cloth is pulled in a little, so the rim is scalloped
  const reach = (f) => 1 - 0.045 * Math.sin(Math.PI * ((((f - f0) % step) + step) % step) / step);
  // a point on the canopy, t from the apex (0) to the rim (1) and f round it (towards us at 90
  // degrees), drop m below it: [x, y] on the sprite, and how near it is
  const at = (t, f, drop = 0) => {
    const r = R * t * reach(f);
    const [x, y, z] = turn([r * Math.cos(f), -D * t ** P - drop, r * Math.sin(f)]);
    return [X(apex[0] + x), Y(apex[1] + y), z];
  };
  // how brightly the key light falls on the canopy at (t, f)
  const lum = (t, f) => {
    const k = (D * P * t ** (P - 1)) / R, [x, y, z] = turn([k * Math.cos(f), 1, k * Math.sin(f)]), l = Math.hypot(x, y, z);
    return (x * KEY[0] - y * KEY[1] + z * KEY[2]) / l;
  };
  const toneOf = (T, v) => (v > 0.7 ? T.lit : v > 0.45 ? T.face : T.shade);
  const panels = Array.from({ length: N }, (_, k) => {
    const fa = f0 + k * step, fb = fa + step;
    return { k, fa, fb, z: at(0.7, fa + step / 2)[2] };
  }).sort((a, b) => a.z - b.z);
  const edge = (P, drop = 0) => Array.from({ length: 7 }, (_, i) => at(1, P.fa + (step * i) / 6, drop));
  const body = (g) => {
    const POLE = { face: '#e2e4ec', lit: '#ffffff', shade: coolOf('#e2e4ec', 0.8), deep: coolOf('#e2e4ec', 1.4), rim: CAR.rim };
    limb(g, bez([X(foot[0]), Y(foot[1])], [X((foot[0] + apex[0]) / 2), Y(apex[1] / 2)], [X(apex[0]), Y(apex[1] - 0.05)], 6), (t) => (0.055 - 0.015 * t) * m, POLE, 0.5);
    for (const P of panels) {
      const T = TS[P.k % 2], fm = P.fa + step / 2, v = lum(0.6, fm);
      g.beginPath();
      g.moveTo(...at(0, P.fa));
      for (let i = 1; i <= 8; i++) g.lineTo(...at(i / 8, P.fa));
      for (const p of edge(P)) g.lineTo(p[0], p[1]);
      for (let i = 7; i >= 0; i--) g.lineTo(...at(i / 8, P.fb));
      g.fillStyle = toneOf(T, v);
      g.fill();
      // the sun catches the top of a panel facing it in a hard band
      if (v > 0.6) {
        g.beginPath();
        for (let i = 0; i <= 4; i++) g.lineTo(...at((i / 4) * 0.42, P.fa));
        for (let i = 4; i >= 0; i--) g.lineTo(...at((i / 4) * 0.36, P.fb));
        g.fillStyle = v > 0.7 ? T.sky : T.lit;
        g.fill();
      }
      // the seam along the rib
      g.strokeStyle = T.deep;
      g.lineWidth = 0.35;
      g.beginPath();
      for (let i = 0; i <= 8; i++) g.lineTo(...at(i / 8, P.fa));
      g.stroke();
      // the valance, where the panel's on the near side: a flap hanging from the rim, scalloped
      if (Math.sin(fm) > -0.15) {
        g.beginPath();
        for (const p of edge(P)) g.lineTo(p[0], p[1]);
        for (let i = 6; i >= 0; i--) g.lineTo(...at(1, P.fa + (step * i) / 6, 0.09 + 0.08 * Math.sin((Math.PI * i) / 6)));
        g.fillStyle = Math.cos(fm) < -0.2 ? T.face : Math.cos(fm) > 0.55 ? T.shade : toneOf(T, v - 0.15);
        g.fill();
        g.strokeStyle = T.deep;
        g.stroke();
        // the canopy's shadow along the top of the flap
        g.beginPath();
        for (const p of edge(P)) g.lineTo(p[0], p[1]);
        for (const p of edge(P, 0.035).reverse()) g.lineTo(p[0], p[1]);
        g.fillStyle = T.shade;
        g.fill();
      }
    }
    // the warm rim light along the canopy's edge against the light, and the finial on top
    g.strokeStyle = CAR.rim;
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 0; i <= 10; i++) g.lineTo(...at(0.12 + (0.88 * i) / 10, -0.16));
    g.stroke();
    const [ax, ay] = at(0, 0);
    g.fillStyle = POLE.face;
    g.beginPath();
    g.arc(ax, ay - 0.04 * m, 0.045 * m, 0, TAU);
    g.fill();
  };
  const shadow = (g) => tShadow(g, X(0.32), H - 0.04 * m, 1.1 * m, 0.13 * m, 0.42);
  return lifeSize(Wm, Hm, 0.3, { body, shadow, ink: 0.7 }, PM, 2);
}

// ---------------------------------------------------------------------------
// Billboards
// ---------------------------------------------------------------------------

// Fits a word in heavy letters (italic unless o.italic is false) into maxW once it's squashed
// across by o.squash: sets g.font to the size that fits and returns { size, width }.
function fitWord(g, text, size, maxW, o = {}) {
  const { italic = true, squash = 1, font = LED_FONT } = o;
  const fontOf = (s) => `${italic ? 'italic ' : ''}900 ${s.toFixed(2)}px ${font}`;
  g.font = fontOf(size);
  const w = g.measureText(text).width * squash;
  if (w > maxW) g.font = fontOf((size *= maxW / w));
  return { size, width: Math.min(w, maxW) };
}

// A word painted on a billboard, its baseline at y and lined up on x by o.align (as fillText
// takes it), fitted by fitWord: in col with an outline in o.ink, a drop shadow in o.shadow down
// and to the right, and the tops of the letters in o.hi, as if they caught the light. o.plain
// leaves out the outline and shadow. Returns { size, width }.
function bbWord(g, text, x, y, size, maxW, col, o = {}) {
  const { ink = CAR.ink, shadow = null, hi = null, align = 'left', line = 0.12, drop = 0.07, squash = 1, plain = false } = o;
  g.save();
  const F = fitWord(g, text, size, maxW, o), s = F.size, d = s * drop;
  g.translate(x, y);
  g.scale(squash, 1);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  g.lineWidth = s * line;
  if (!plain) {
    if (shadow) {
      g.fillStyle = g.strokeStyle = shadow;
      g.strokeText(text, d / squash, d);
      g.fillText(text, d / squash, d);
    }
    g.strokeStyle = ink;
    g.strokeText(text, 0, 0);
  }
  g.fillStyle = col;
  g.fillText(text, 0, 0);
  if (hi) {
    g.beginPath();
    g.rect((-4 * F.width) / squash, -s, (8 * F.width) / squash, s * 0.48);
    g.clip();
    g.fillStyle = hi;
    g.fillText(text, 0, 0);
  }
  g.restore();
  return F;
}

// A word in katakana across (kanaStrokes), h tall with its top at y and lined up on x by o.align
// ('left', 'center' or 'right'): strokes o.lw * h thick in col, outlined in o.ink if it's given.
// Returns its width.
function kanaAt(g, word, x, y, h, col, o = {}) {
  const { align = 'left', lw = 0.15, ink = null } = o;
  const K = kanaStrokes(word, false), w = K.w * h;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  g.save();
  g.lineCap = g.lineJoin = 'round';
  for (const [c, k] of ink ? [[ink, lw + 0.12], [col, lw]] : [[col, lw]]) {
    g.strokeStyle = c;
    g.lineWidth = h * k;
    strokeKana(g, K, (u, v) => [x0 + u * h, y + v * h]);
  }
  g.restore();
  return w;
}

// The path round a five-pointed star at (x, y), its points r out.
function starPath(g, x, y, r, inner = 0.42) {
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? r * inner : r;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
}

// The path round a flame standing on (x, y), h tall, its tip leaning to the right.
function flamePath(g, x, y, h) {
  g.beginPath();
  g.moveTo(x, y);
  g.bezierCurveTo(x - 0.34 * h, y, x - 0.44 * h, y - 0.24 * h, x - 0.36 * h, y - 0.44 * h);
  g.bezierCurveTo(x - 0.28 * h, y - 0.64 * h, x - 0.02 * h, y - 0.74 * h, x + 0.16 * h, y - h);
  g.bezierCurveTo(x + 0.14 * h, y - 0.78 * h, x + 0.42 * h, y - 0.66 * h, x + 0.4 * h, y - 0.36 * h);
  g.bezierCurveTo(x + 0.38 * h, y - 0.1 * h, x + 0.2 * h, y, x, y);
  g.closePath();
}

// An arrow pointing up, its foot at (x, y), h tall.
function arrowUp(g, x, y, h) {
  g.beginPath();
  for (const [u, v] of [[0, 1], [0.42, 0.55], [0.15, 0.55], [0.15, 0], [-0.15, 0], [-0.15, 0.55], [-0.42, 0.55]]) g.lineTo(x + u * h, y - v * h);
  g.closePath();
  g.fill();
}

// A neon tube drawn by draw(g), which strokes it (a path, or the outline of some letters) with
// the stroke style and width it's given: lw is about the tube's radius. At night it's lit, a
// white-hot core in its colour, with its bloom put on glows (softGlows); by day it's pale glass
// with a highlight along it and its shadow on the board.
function neonTube(g, glows, night, col, lw, draw) {
  const pass = (g, style, w, dx = 0, dy = 0) => {
    g.save();
    g.translate(dx, dy);
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = style;
    g.lineWidth = w;
    draw(g);
    g.restore();
  };
  if (night) {
    pass(g, hexA(col, 1), lw * 2.2);
    pass(g, '#fbfbff', lw * 0.8);
    glows.push([hexA(col, 0.95), lw * 4, hexA(col, 0.2), (g) => pass(g, hexA(col, 0.55), lw * 2.6)]);
  } else {
    pass(g, 'rgba(20,14,40,0.4)', lw * 1.5, lw * 0.6, lw * 0.8);
    pass(g, rgbCss(mixRgb(hex(col), WHITE, 0.55)), lw * 1.5);
    pass(g, 'rgba(255,255,255,0.85)', lw * 0.5, -lw * 0.25, -lw * 0.25);
  }
}

// Upright letters, for the neon.
const UPRIGHT = { italic: false, font: SIGN_FONT };

// The billboards' faces, each painted by paint(g, w, h, night, r) on a w x h face (r: seeded
// random numbers). neon(g, w, h, night, glows), if there is one, adds neon tubes over the face
// once it's lit.
const BILLBOARDS = [
  // the game's own, lettered like its title, with a red slash behind the word, the name in
  // katakana as on the title screen and chequers along the foot
  {
    name: 'OFF-RUN',
    paint(g, w, h) {
      const P = paintOf('#ff2e88');
      g.fillStyle = P.face;
      g.fillRect(0, 0, w, h);
      // stripes raking back across the right, a shade darker, with a pinstripe
      const rake = (a, b, col) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(w * a + h * 0.3, 0);
        g.lineTo(w * b + h * 0.3, 0);
        g.lineTo(w * b - h * 0.3, h);
        g.lineTo(w * a - h * 0.3, h);
        g.fill();
      };
      rake(0.7, 0.84, P.side);
      rake(0.87, 0.92, P.side);
      rake(0.945, 0.97, P.side);
      rake(0.85, 0.858, '#fff27a');
      g.save();
      g.translate(w * 0.5, h * 0.47);
      g.transform(1, -0.07, 0, 1, 0, 0);
      g.fillStyle = CAR.ink;
      g.fillRect(-w * 0.47, -h * 0.075, w * 0.94, h * 0.15);
      g.fillStyle = '#ff4b2b';
      g.fillRect(-w * 0.47, -h * 0.05, w * 0.94, h * 0.1);
      g.restore();
      bbWord(g, 'OFF-RUN', w * 0.5, h * 0.62, h * 0.5, w * 0.84, '#fff27a', { align: 'center', squash: 0.8, hi: '#fffbd8', shadow: P.deep });
      kanaAt(g, 'オフ・ラン', w * 0.9, h * 0.69, h * 0.1, '#f6f1e7', { align: 'right', ink: CAR.ink });
      const cs = h * 0.07;
      g.fillStyle = CAR.ink;
      g.fillRect(0, h - cs * 2, w, cs * 2);
      g.fillStyle = '#f6f2fa';
      for (let row = 0; row < 2; row++) for (let k = row; k * cs < w; k += 2) g.fillRect(k * cs, h - cs * (2 - row), cs, cs);
    },
  },
  // a soft drink, its can rising out of a wave in rings of light
  {
    name: 'VAPOR COLA',
    paint(g, w, h, night, r) {
      const navy = hex('#1a1a2e'), cyan = hex('#2ae8ff'), cx = w * 0.83;
      g.fillStyle = '#1a1a2e';
      g.fillRect(0, 0, w, h);
      for (const [rr, k] of [[0.8, 0.12], [0.62, 0.22], [0.44, 0.34]]) {
        g.fillStyle = rgbCss(mixRgb(navy, cyan, k));
        g.beginPath();
        g.arc(cx, h * 0.46, h * rr, 0, TAU);
        g.fill();
      }
      // the wave, rising to the right under the can, its crest a line of foam
      const wave = (dy) => {
        g.beginPath();
        g.moveTo(0, h * 0.98 + dy);
        g.quadraticCurveTo(w * 0.5, h * 0.98 + dy, w, h * 0.55 + dy);
      };
      for (const [dy, col] of [[0, '#126a8a'], [h * 0.07, '#0e5170']]) {
        wave(dy);
        g.lineTo(w, h);
        g.lineTo(0, h);
        g.fillStyle = col;
        g.fill();
      }
      wave(0);
      g.strokeStyle = '#7ff4ff';
      g.lineWidth = h * 0.018;
      g.stroke();
      g.strokeStyle = 'rgba(42,232,255,0.5)';
      g.lineWidth = 0.8;
      for (let k = 0; k < 14; k++) {
        g.beginPath();
        g.arc(w * (0.45 + r() * 0.52), h * (0.08 + r() * 0.8), 1 + r() * 2.6, 0, TAU);
        g.stroke();
      }
      const word = { hi: '#b8f8ff', shadow: '#ff4fd8', drop: 0.06 };
      bbWord(g, 'VAPOR', w * 0.05, h * 0.38, h * 0.34, w * 0.6, '#2ae8ff', word);
      bbWord(g, 'COLA', w * 0.05, h * 0.7, h * 0.34, w * 0.6, '#2ae8ff', word);
      kanaAt(g, 'コーラ', w * 0.06, h * 0.77, h * 0.12, '#f4fbff');
      // the can, lit like the steel: light down its left, shade and the rim light down its right
      const cw = h * 0.42, ch = h * 0.82, x0 = cx - cw / 2, y0 = h * 0.08, ry = cw * 0.13;
      const canPath = () => {
        g.beginPath();
        g.moveTo(x0, y0 + ry);
        g.lineTo(x0, y0 + ch - ry);
        g.ellipse(cx, y0 + ch - ry, cw / 2, ry, 0, Math.PI, 0, true);
        g.lineTo(x0 + cw, y0 + ry);
        g.ellipse(cx, y0 + ry, cw / 2, ry, 0, 0, Math.PI, true);
        g.closePath();
      };
      g.save();
      canPath();
      g.clip();
      g.fillStyle = '#2ae8ff';
      g.fillRect(x0, y0, cw, ch);
      const wav = (y, a) => Array.from({ length: 17 }, (_, k) => [x0 + (cw * k) / 16, y + Math.sin((k / 16) * TAU + a) * ch * 0.045]);
      const up = wav(y0 + ch * 0.46, 0), dn = wav(y0 + ch * 0.64, 0.7);
      g.beginPath();
      for (const p of [...up, ...dn.reverse()]) g.lineTo(...p);
      g.fillStyle = '#ff4fd8';
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = ch * 0.02;
      g.beginPath();
      for (const [x, y] of up) g.lineTo(x, y - ch * 0.035);
      g.stroke();
      for (const [a, b, col] of [[0.1, 0.36, 'rgba(255,255,255,0.32)'], [0.18, 0.26, 'rgba(255,255,255,0.7)'], [0.62, 1, 'rgba(24,16,70,0.32)'], [0.88, 0.95, hexA(CAR.rim, 0.8)]]) {
        g.fillStyle = col;
        g.fillRect(x0 + cw * a, y0, cw * (b - a), ch);
      }
      // beads of condensation
      for (let k = 0; k < 16; k++) {
        const dx = x0 + cw * (0.08 + r() * 0.84), dy = y0 + ch * (0.14 + r() * 0.8), dr = 0.7 + r() * 1.1;
        g.fillStyle = 'rgba(10,40,80,0.35)';
        g.beginPath();
        g.ellipse(dx + dr * 0.3, dy + dr * 0.35, dr, dr * 1.25, 0, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.ellipse(dx, dy, dr * 0.75, dr, 0, 0, TAU);
        g.fill();
      }
      g.restore();
      // the lid, with its ring pull
      g.fillStyle = '#c9cfdc';
      g.beginPath();
      g.ellipse(cx, y0 + ry, cw / 2, ry, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#9aa3b8';
      g.beginPath();
      g.ellipse(cx, y0 + ry * 1.1, cw * 0.4, ry * 0.72, 0, 0, TAU);
      g.fill();
      rrect(g, cx - cw * 0.08, y0 + ry * 0.7, cw * 0.2, ry * 0.7, ry * 0.3, '#e8ebf2');
      g.strokeStyle = CAR.ink;
      g.lineWidth = 1;
      canPath();
      g.stroke();
      g.beginPath();
      g.ellipse(cx, y0 + ry, cw / 2, ry, 0, 0, TAU);
      g.stroke();
    },
  },
  // a radio station (Japan's FM band runs from 76 to 95 MHz), its sun the one over the Sunset
  // Coast, sending out its waves
  {
    name: 'SUN FM 88.8',
    paint(g, w, h) {
      const sx = w * 0.18, sy = h * 0.52, R = h * 0.3;
      g.fillStyle = '#ffb703';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffc533';
      for (let k = 0; k < 18; k += 2) {
        const a0 = 0.12 + (k / 18) * TAU, a1 = 0.12 + ((k + 1) / 18) * TAU;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx + Math.cos(a0) * w * 1.2, sy + Math.sin(a0) * w * 1.2);
        g.lineTo(sx + Math.cos(a1) * w * 1.2, sy + Math.sin(a1) * w * 1.2);
        g.fill();
      }
      // the sun, stripes cut through its lower half
      g.save();
      g.beginPath();
      g.arc(sx, sy, R, 0, TAU);
      g.clip();
      g.beginPath();
      g.rect(sx - R - 1, sy - R - 1, R * 2 + 2, R * 2 + 2);
      for (let y = 0, th = R * 0.04; y < R; y += R * 0.16, th *= 1.35) g.rect(sx - R - 1, sy + y, R * 2 + 2, Math.min(th, R * 0.13));
      g.clip('evenodd');
      const sg = g.createLinearGradient(0, sy - R, 0, sy + R);
      sg.addColorStop(0, '#fff27a');
      sg.addColorStop(0.5, '#ffd23f');
      sg.addColorStop(1, '#ff3d7f');
      g.fillStyle = sg;
      g.fillRect(sx - R, sy - R, R * 2, R * 2);
      g.restore();
      g.strokeStyle = '#3a0ca3';
      g.lineCap = 'round';
      g.lineWidth = R * 0.07;
      for (const k of [1.14, 1.3]) {
        g.beginPath();
        g.arc(sx, sy, R * k, -0.55, 0.55);
        g.stroke();
      }
      const word = { shadow: '#ff3d7f', hi: '#6d3fe0', drop: 0.06 };
      bbWord(g, 'SUN FM', w * 0.38, h * 0.44, h * 0.3, w * 0.56, '#3a0ca3', word);
      const n = bbWord(g, '88.8', w * 0.38, h * 0.84, h * 0.34, w * 0.38, '#3a0ca3', word);
      bbWord(g, 'MHz', w * 0.38 + n.width + h * 0.03, h * 0.84, h * 0.15, w * 0.2, '#3a0ca3', { ...word, line: 0.1 });
      kanaAt(g, 'サンエフエム', sx, h * 0.86, h * 0.085, '#3a0ca3', { align: 'center', lw: 0.17 });
    },
  },
  // a petrol station: self-service, open all day and night, 2 km ahead
  {
    name: 'TURBO GAS',
    paint(g, w, h) {
      const P = paintOf('#e63946'), paper = '#f6f4ef';
      g.fillStyle = P.face;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd23f';
      g.fillRect(0, h * 0.7, w, h * 0.025);
      g.fillStyle = paper;
      g.fillRect(0, h * 0.74, w, h * 0.26);
      // the flame, in a white disc
      const cx = w * 0.15, cy = h * 0.38, R = h * 0.26;
      g.beginPath();
      g.arc(cx, cy, R, 0, TAU);
      g.fillStyle = paper;
      g.fill();
      g.strokeStyle = CAR.ink;
      g.lineWidth = 1;
      g.stroke();
      for (const [k, col] of [[1.3, '#e63946'], [0.92, '#ff8c2e'], [0.56, '#ffd23f']]) {
        flamePath(g, cx - R * 0.04 + (1.3 - k) * R * 0.08, cy + R * (0.62 - (1.3 - k) * 0.08), R * k);
        g.fillStyle = col;
        g.fill();
      }
      bbWord(g, 'TURBO', w * 0.31, h * 0.38, h * 0.32, w * 0.64, paper, { shadow: P.deep });
      const gas = bbWord(g, 'GAS', w * 0.31, h * 0.66, h * 0.32, w * 0.4, paper, { shadow: P.deep });
      kanaAt(g, 'セルフ', w * 0.31 + gas.width + h * 0.07, h * 0.46, h * 0.15, paper, { ink: CAR.ink });
      bbWord(g, '24H', w * 0.05, h * 0.94, h * 0.2, w * 0.3, P.face, { plain: true });
      const km = bbWord(g, '2km', w * 0.9, h * 0.94, h * 0.2, w * 0.3, CAR.ink, { plain: true, align: 'right' });
      g.fillStyle = CAR.ink;
      arrowUp(g, w * 0.9 - km.width - h * 0.1, h * 0.94, h * 0.17);
    },
  },
  // a roadside motel's neon sign: its letters painted on the board under the tubes, so it reads
  // by day too
  {
    name: '★ MOTEL ★',
    paint(g, w, h) {
      g.fillStyle = '#2b2d42';
      g.fillRect(0, 0, w, h);
      bbWord(g, 'MOTEL', w * 0.5, h * 0.62, h * 0.38, w * 0.56, '#ff7ce8', { ...UPRIGHT, align: 'center', shadow: '#14141f', hi: '#ffc2f4' });
      for (const sx of [0.12, 0.88]) {
        starPath(g, w * sx, h * 0.5, h * 0.13);
        g.fillStyle = '#ffd23f';
        g.fill();
        g.strokeStyle = CAR.ink;
        g.lineWidth = 1;
        g.stroke();
      }
      kanaAt(g, 'モーテル', w * 0.1, h * 0.7, h * 0.13, '#1fb8cc', { lw: 0.24 });
      bbWord(g, 'VACANCY', w * 0.9, h * 0.83, h * 0.17, w * 0.4, '#3fcf6e', { ...UPRIGHT, plain: true, align: 'right' });
    },
    neon(g, w, h, night, glows) {
      const lw = h * 0.011;
      neonTube(g, glows, night, '#2ae8ff', lw, (g) => {
        g.beginPath();
        g.roundRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88, h * 0.08);
        g.stroke();
      });
      neonTube(g, glows, night, '#ff7ce8', lw, (g) => {
        fitWord(g, 'MOTEL', h * 0.38, w * 0.56, UPRIGHT);
        g.textAlign = 'center';
        g.strokeText('MOTEL', w * 0.5, h * 0.62);
      });
      neonTube(g, glows, night, '#ffd23f', lw, (g) => {
        for (const sx of [0.12, 0.88]) {
          starPath(g, w * sx, h * 0.5, h * 0.085);
          g.stroke();
        }
      });
      neonTube(g, glows, night, '#2ae8ff', lw, (g) => {
        const s = h * 0.13;
        strokeKana(g, kanaStrokes('モーテル', false), (u, v) => [w * 0.1 + u * s, h * 0.7 + v * s]);
      });
      neonTube(g, glows, night, '#5dff8a', lw * 0.8, (g) => {
        fitWord(g, 'VACANCY', h * 0.17, w * 0.4, UPRIGHT);
        g.textAlign = 'right';
        g.strokeText('VACANCY', w * 0.9, h * 0.83);
      });
    },
  },
  // a road running away to the hills under a low sun, a car heading off down it (on the left,
  // as in Japan)
  {
    name: 'DRIVE ON',
    paint(g, w, h) {
      const hz = h * 0.66, vx = w * 0.66;
      const sky = g.createLinearGradient(0, 0, 0, hz);
      sky.addColorStop(0, '#06d6a0');
      sky.addColorStop(0.6, '#7ff0cf');
      sky.addColorStop(1, '#d9fff3');
      g.fillStyle = sky;
      g.fillRect(0, 0, w, hz);
      const sx = w * 0.79, sy = h * 0.36;
      g.fillStyle = 'rgba(255,253,236,0.45)';
      g.beginPath();
      g.arc(sx, sy, h * 0.2, 0, TAU);
      g.fill();
      g.fillStyle = '#fffbe6';
      g.beginPath();
      g.arc(sx, sy, h * 0.12, 0, TAU);
      g.fill();
      const ridge = (pts, col) => {
        g.beginPath();
        g.moveTo(pts[0][0] * w, hz);
        for (const [x, y] of pts) g.lineTo(x * w, y * h);
        g.lineTo(w, hz);
        g.fillStyle = col;
        g.fill();
      };
      ridge([[0.28, 0.66], [0.42, 0.52], [0.5, 0.56], [0.64, 0.42], [0.74, 0.5], [0.86, 0.38], [0.96, 0.47], [1, 0.45]], '#4fc2ad');
      ridge([[0.46, 0.66], [0.58, 0.58], [0.7, 0.62], [0.84, 0.5], [0.94, 0.56], [1, 0.54]], '#1f8f86');
      g.fillStyle = '#0b4b4f';
      g.fillRect(0, hz, w, h - hz);
      g.beginPath();
      g.moveTo(w * 0.28, h);
      g.lineTo(vx - 0.6, hz);
      g.lineTo(vx + 0.6, hz);
      g.lineTo(w * 1.02, h);
      g.fillStyle = '#2c3a44';
      g.fill();
      g.strokeStyle = g.fillStyle = '#f2fffb';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(w * 0.31, h);
      g.lineTo(vx, hz);
      g.moveTo(w * 0.99, h);
      g.lineTo(vx, hz);
      g.stroke();
      // the centre line's dashes, closer together and thinner as they go (z: how far off)
      const at = (z) => [vx + (w * 0.65 - vx) / z, hz + (h - hz) / z];
      for (let k = 0; k < 7; k++) {
        const z0 = 1 + k * 1.3, z1 = z0 + 0.65, [x0, y0] = at(z0), [x1, y1] = at(z1);
        g.beginPath();
        g.moveTo(x0 - 1.4 / z0, y0);
        g.lineTo(x0 + 1.4 / z0, y0);
        g.lineTo(x1 + 1.4 / z1, y1);
        g.lineTo(x1 - 1.4 / z1, y1);
        g.fill();
      }
      // the car, from behind
      const cx = w * 0.545, cb = h * 0.88, cw = w * 0.12, ch = cw * 0.5;
      g.fillStyle = 'rgba(3,30,34,0.55)';
      g.beginPath();
      g.ellipse(cx, cb, cw * 0.56, cw * 0.06, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#121a20';
      g.fillRect(cx - cw * 0.46, cb - ch * 0.3, cw * 0.18, ch * 0.3);
      g.fillRect(cx + cw * 0.28, cb - ch * 0.3, cw * 0.18, ch * 0.3);
      rrect(g, cx - cw / 2, cb - ch * 0.78, cw, ch * 0.56, cw * 0.06, '#e63946');
      for (const [k0, k1, col] of [[0.76, 1, '#b8283a'], [0.79, 0.95, '#1d2f3c']]) {
        const s = (k1 - 0.76) / 0.24;
        g.beginPath();
        g.moveTo(cx - cw * (0.4 - (k0 - 0.76)), cb - ch * k0);
        g.lineTo(cx - cw * (0.4 - 0.1 * s), cb - ch * k1);
        g.lineTo(cx + cw * (0.4 - 0.1 * s), cb - ch * k1);
        g.lineTo(cx + cw * (0.4 - (k0 - 0.76)), cb - ch * k0);
        g.fillStyle = col;
        g.fill();
      }
      g.fillStyle = '#ff9a8a';
      g.fillRect(cx - cw * 0.46, cb - ch * 0.66, cw * 0.2, ch * 0.12);
      g.fillRect(cx + cw * 0.26, cb - ch * 0.66, cw * 0.2, ch * 0.12);
      const word = { ink: '#f2fffb', shadow: '#03a37a', hi: '#1b6f87' };
      bbWord(g, 'DRIVE', w * 0.05, h * 0.32, h * 0.3, w * 0.52, '#073b4c', word);
      const on = bbWord(g, 'ON', w * 0.05, h * 0.6, h * 0.3, w * 0.3, '#073b4c', word);
      kanaAt(g, 'ドライブ', w * 0.05 + on.width + h * 0.08, h * 0.43, h * 0.12, '#073b4c', { lw: 0.17 });
    },
  },
];

// A roadside billboard (野立看板) like those in the fields along Japan's country roads: a board
// 6.4 x 3.2 m in a galvanised frame, its top 5.8 m up (Shimane's rules, for one, let a sign in
// the fields stand no higher than 6 m), on two square posts with a girt and crossed rods between
// them, set in concrete footings. Three floodlights on gooseneck arms over the top light it at
// night, run from a box on the right-hand post; seen face on, their arms reaching out over the
// board look short. The permit label is stuck in the bottom corner. Each face is its
// own picture (BILLBOARDS). The game doesn't darken roadside sprites, so the regions at night get
// their own copy (night): the posts sink into the night's violet and the face shows only where
// the floodlights' pools of light fall on it, brightest under each lamp, its neon lit.
function drawBillboard(i, night) {
  const F = BILLBOARDS[i % BILLBOARDS.length];
  const Wm = 7, Hm = 6.6, m = PM, H = Hm * m;
  const X = (x) => x * m, Y = (y) => H - y * m;
  const fx = X(0.3), fy = Y(5.7), fw = 6.4 * m, fh = 3.2 * m, e = 0.1 * m; // the face, and the frame round it
  const ox = fx - e, oy = fy - e, ow = fw + 2 * e, oh = fh + 2 * e;
  const LAMPS = [1, 3, 5].map((k) => fx + (fw * k) / 6 + 0.05 * m); // where the lamp heads are
  const dark = (col) => {
    const N = nightTones(col);
    return { face: N.face, sky: N.sky, hi: N.lit, lo: N.shade, deep: N.deep, rim: '#c4b0ff' };
  };
  const day = (M) => ({ ...M, rim: CAR.rim });
  const S = night ? dark(GALV.face) : day(GALV); // the posts and arms
  const C = night ? dark(CONCRETE.face) : day(CONCRETE);
  const B = night ? dark('#d9d3c3') : day(tones('#d9d3c3', '#ebe7dc', '#f8f6f0')); // the lamps' box
  const pilot = [X(5.4) + 0.075 * m, Y(1.77)]; // the lamps' box's pilot light
  const glows = [];
  // the floodlights' lenses face the board, so from the road there's only a sliver under each
  const lensPath = (g, grow = 0) => {
    g.beginPath();
    for (const x of LAMPS) g.rect(x - 0.16 * m - grow, Y(6.2) - 0.5 - grow, 0.32 * m + grow * 2, 1 + grow * 2);
  };
  const body = (g) => {
    const r = rng(i * 131 + 7);
    const box = (x, y, w, h, M, top) => {
      g.fillStyle = M.face;
      g.fillRect(x, y, w, h);
      g.fillStyle = M.sky;
      g.fillRect(x, y, w, h * top);
      g.fillStyle = M.lo;
      g.fillRect(x + w * 0.7, y + h * top, w * 0.3, h * (1 - top));
      g.fillStyle = M.rim;
      g.fillRect(x, y, w, Math.max(0.4, h * 0.04));
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.strokeRect(x, y, w, h);
    };
    // crossed rods between the posts, behind them, a ring where they cross
    const pw = 0.24 * m, xl = X(1.6) + pw / 2, xr = X(5.4) - pw / 2, ya = Y(1.36), yb = Y(2.4);
    g.save();
    g.lineCap = 'butt';
    g.strokeStyle = S.lo;
    g.lineWidth = 0.04 * m;
    g.beginPath();
    g.moveTo(xl, ya);
    g.lineTo(xr, yb);
    g.moveTo(xr, ya);
    g.lineTo(xl, yb);
    g.stroke();
    g.restore();
    g.strokeStyle = S.face;
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc((xl + xr) / 2, (ya + yb) / 2, 0.05 * m, 0, TAU);
    g.stroke();
    // the girt
    const gh = 0.12 * m;
    g.fillStyle = S.face;
    g.fillRect(xl, ya, xr - xl, gh);
    g.fillStyle = S.sky;
    g.fillRect(xl, ya, xr - xl, gh * 0.3);
    g.fillStyle = S.lo;
    g.fillRect(xl, ya + gh * 0.68, xr - xl, gh * 0.32);
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.5;
    g.strokeRect(xl, ya, xr - xl, gh);
    // the posts, in the board's shadow at the top, on base plates bolted to the footings
    for (const px of [X(1.6), X(5.4)]) {
      const x = px - pw / 2, y0 = Y(2.4), y1 = Y(0.34);
      for (const [a, b, col] of [[0, 1, S.face], [0, 0.14, S.sky], [0.8, 1, S.lo], [0.9, 0.96, S.rim]]) {
        g.fillStyle = col;
        g.fillRect(x + pw * a, y0, pw * (b - a), y1 - y0);
      }
      g.fillStyle = S.lo;
      g.fillRect(x, y0, pw, 0.22 * m);
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.strokeRect(x, y0, pw, y1 - y0);
      box(px - 0.3 * m, Y(0.3), 0.6 * m, 0.3 * m, C, 0.24);
      g.fillStyle = S.deep;
      g.fillRect(px - 0.2 * m, y1, 0.4 * m, 0.04 * m);
      g.fillStyle = S.hi;
      for (const s of [-1, 1]) g.fillRect(px + s * 0.15 * m - 1.2, y1 - 1.1, 2.4, 1.1);
    }
    // the conduit from the footing up the right-hand post, through the lamps' box, to the board
    const kx = X(5.4) + 0.07 * m;
    g.fillStyle = S.lo;
    g.fillRect(kx - 0.7, Y(2.4), 1.4, Y(0.3) - Y(2.4));
    g.fillStyle = S.hi;
    g.fillRect(kx - 0.7, Y(2.4), 0.45, Y(0.3) - Y(2.4));
    // the lamps' box, for their power supply and the timer that switches them on: a door, a
    // window on the timer's dial and, at night, the pilot light
    const bx = X(5.4) - 0.15 * m, by = Y(1.9), bw = 0.3 * m, bh = 0.4 * m;
    box(bx, by, bw, bh, B, 0.1);
    g.strokeStyle = B.deep;
    g.lineWidth = 0.35;
    g.beginPath();
    g.moveTo(bx + bw * 0.5, by + bh * 0.14);
    g.lineTo(bx + bw * 0.5, by + bh * 0.94);
    g.stroke();
    rrect(g, bx + bw * 0.12, by + bh * 0.24, bw * 0.28, bw * 0.28, 0.6, night ? '#3a3550' : '#5d6478', 0.3);
    if (night) {
      g.fillStyle = '#9dffbe';
      g.beginPath();
      g.arc(...pilot, 0.6, 0, TAU);
      g.fill();
    }
    // the frame, in daylight colours like the face: night light falls on both below
    const FR = day(GALV);
    g.fillStyle = FR.face;
    g.fillRect(ox, oy, ow, oh);
    g.fillStyle = FR.sky;
    g.fillRect(ox, oy, ow, e * 0.6);
    g.fillStyle = FR.lo;
    g.fillRect(fx + fw, fy, e, fh + e);
    g.fillRect(ox, fy + fh, ow, e);
    g.fillStyle = FR.rim;
    g.fillRect(ox, oy, ow, 0.5);
    g.fillRect(ox + ow - 0.8, oy, 0.5, oh);
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.6;
    g.strokeRect(ox, oy, ow, oh);
    // the face, then the joins between its panels, grime run down from the top, the sky's sheen
    // by day, the permit label and the frame's shadow
    g.save();
    g.beginPath();
    g.rect(fx, fy, fw, fh);
    g.clip();
    g.translate(fx, fy);
    F.paint(g, fw, fh, night, r);
    for (const k of [1, 2, 3]) {
      g.fillStyle = 'rgba(20,14,40,0.16)';
      g.fillRect((fw * k) / 4 - 0.3, 0, 0.6, fh);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect((fw * k) / 4 + 0.3, 0, 0.4, fh);
    }
    for (let k = 0; k < 10; k++) {
      const x = r() * fw, len = fh * (0.08 + r() * 0.3), wd = 1 + r() * 2.5;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, `rgba(30,20,40,${(0.06 + r() * 0.07).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(30,20,40,0)');
      g.fillStyle = gr;
      g.fillRect(x, 0, wd, len);
    }
    if (!night) {
      g.fillStyle = 'rgba(255,255,255,0.09)';
      for (const [a, b] of [[0.08, 0.3], [0.36, 0.41]]) {
        g.beginPath();
        g.moveTo(fw * a, 0);
        g.lineTo(fw * b, 0);
        g.lineTo(fw * b - fh * 0.8, fh);
        g.lineTo(fw * a - fh * 0.8, fh);
        g.fill();
      }
    }
    const lx = fw - 13, ly = fh - 7.5;
    rrect(g, lx, ly, 10, 5.4, 0.4, '#f2efe6');
    g.fillStyle = 'rgba(70,70,90,0.7)';
    for (const [y, len] of [[1.3, 5.6], [2.6, 4.2], [3.9, 5]]) g.fillRect(lx + 1.2, ly + y, len, 0.5);
    g.fillStyle = '#d8343c';
    g.beginPath();
    g.arc(lx + 8.3, ly + 2.7, 1, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(20,14,40,0.28)';
    g.fillRect(0, 0, fw, 0.06 * m);
    if (!night) g.fillRect(0, 0.06 * m, 0.04 * m, fh);
    g.restore();
    g.strokeStyle = CAR.ink;
    g.lineWidth = 0.5;
    g.strokeRect(fx, fy, fw, fh);
    if (night) {
      // the night's light on the board: dim violet, and a pool of lamplight under each lamp in
      // hard steps, brightest at the top, then a hot spot where it's strongest
      const [L, gl] = canvas(ow, oh);
      gl.fillStyle = 'rgb(58,50,100)';
      gl.fillRect(0, 0, ow, oh);
      gl.globalCompositeOperation = 'lighten';
      const rx = (0.75 * fw) / 3, ry = 1.15 * fh;
      for (const x of LAMPS) {
        gl.save();
        gl.translate(x - ox, e - 0.1 * fh);
        gl.scale(1, ry / rx);
        const gr = gl.createRadialGradient(0, 0, 0, 0, 0, rx);
        for (const [s, k] of [[0, 1], [0.5, 0.97], [0.52, 0.84], [0.8, 0.76], [0.82, 0.52], [1, 0.42]]) gr.addColorStop(s, rgbCss([255 * k, 243 * k, 222 * k]));
        gl.fillStyle = gr;
        gl.beginPath();
        gl.arc(0, 0, rx, 0, TAU);
        gl.fill();
        gl.restore();
      }
      g.save();
      g.globalCompositeOperation = 'multiply';
      g.drawImage(L, ox, oy, ow, oh);
      L.width = L.height = 0;
      g.globalCompositeOperation = 'lighter';
      g.beginPath();
      g.rect(ox, oy, ow, oh);
      g.clip();
      for (const x of LAMPS) {
        const hr = 0.42 * fh;
        g.save();
        g.translate(x, oy);
        g.scale(1, 0.62);
        const hg = g.createRadialGradient(0, 0, 0, 0, 0, hr);
        hg.addColorStop(0, 'rgba(255,230,196,0.32)');
        hg.addColorStop(1, 'rgba(255,230,196,0)');
        g.fillStyle = hg;
        g.fillRect(-hr, -hr, hr * 2, hr * 2);
        g.restore();
      }
      g.restore();
    }
    if (F.neon) {
      const own = [];
      g.save();
      g.beginPath();
      g.rect(fx, fy, fw, fh);
      g.clip();
      g.translate(fx, fy);
      F.neon(g, fw, fh, night, own);
      g.restore();
      for (const [col, blur, fill, fn] of own) {
        glows.push([col, blur, fill, (g) => {
          g.save();
          g.translate(fx, fy);
          fn(g);
          g.restore();
        }]);
      }
    }
    // the floodlights: gooseneck arms up from the frame, dark heads tipped at the board
    const T = { face: S.face, lit: S.sky, shade: S.lo, deep: S.deep, rim: S.rim };
    for (const x of LAMPS) {
      limb(g, bez([x - 0.05 * m, oy + 0.5], [x - 0.07 * m, oy - 0.3 * m], [x, Y(6.2)], 6), () => 0.05 * m, T, 0.4);
      const hw = 0.18 * m, y0 = Y(6.34), y1 = Y(6.2);
      const head = () => {
        g.beginPath();
        g.moveTo(x - hw * 0.86, y0);
        g.lineTo(x + hw * 0.86, y0);
        g.lineTo(x + hw, y1);
        g.lineTo(x - hw, y1);
        g.closePath();
      };
      head();
      g.fillStyle = GRAPHITE.face;
      g.fill();
      g.fillStyle = GRAPHITE.sky;
      g.fillRect(x - hw * 0.8, y0, hw * 1.6, (y1 - y0) * 0.28);
      g.fillStyle = S.rim;
      g.fillRect(x - hw * 0.8, y0, hw * 1.6, 0.4);
      head();
      g.strokeStyle = CAR.ink;
      g.lineWidth = 0.5;
      g.stroke();
    }
    lensPath(g);
    g.fillStyle = night ? '#fff4e2' : '#c9d4ea';
    g.fill();
  };
  const glow = (g, px) => {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const x of LAMPS) {
      const y = Y(6.2), hr = 0.42 * m, hg = g.createRadialGradient(x, y, 0, x, y, hr);
      hg.addColorStop(0, 'rgba(255,232,196,0.38)');
      hg.addColorStop(1, 'rgba(255,232,196,0)');
      g.fillStyle = hg;
      g.fillRect(x - hr, y - hr, hr * 2, hr * 2);
    }
    g.restore();
    bloom(g, px, 'rgba(255,226,180,0.95)', 5, 'rgba(255,250,240,0.85)', (g) => {
      lensPath(g, 0.3);
      g.fill();
    });
    bloom(g, px, 'rgba(80,255,140,0.95)', 2.5, 'rgba(210,255,220,0.9)', (g) => {
      g.beginPath();
      g.arc(...pilot, 0.6, 0, TAU);
      g.fill();
    });
    if (glows.length) softGlows(g, glows);
  };
  const shadow = (g) => {
    for (const x of [1.6, 5.4]) tShadow(g, X(x), H - 0.04 * m, 0.5 * m, 0.1 * m, 0.5);
  };
  return lifeSize(Wm, Hm, 4.4, { body, shadow, glow: night ? glow : null, ink: 0.8 });
}

// ---------------------------------------------------------------------------
// Parallax background layers (tile horizontally)
// ---------------------------------------------------------------------------

export const LAYER_W = 1024, LAYER_H = 220;

// theme: the region it's for; near: it's the near layer, drawn about half the size of the far one.
export function makeLayer(spec, seed, theme, near = false) {
  if (spec?.style === 'city') return cityLayer(spec, seed, theme, near);
  if (spec && LAND[spec.style]) return landLayer(spec, seed, theme, near);
  return canvas(LAYER_W, LAYER_H)[0];
}

// ---------------------------------------------------------------------------
// Mountains, snowy peaks, hills, forest, mesas, dunes, islands and a volcano, painted the way anime
// backgrounds paint distant land. (The city's layers are painted by cityLayer, further on.) A layer
// is a few ranges, one behind another, each a height map (across the layer, and back from its foot
// to its crest) seen from the side: each column of the layer shows whatever the nearest range
// raises highest there. The slopes are lit by KEY in flat tones, from a deep tone and the road's
// cool shade up to a tone warmed by the region's light, with a ragged line between them. Mountain
// faces are ridged by spurs that fan out down the slopes, so the light falls on them in angular
// shapes. Snowy peaks are higher and sharper, with snow above a ragged snowline: it runs on down
// the gullies, the spurs between them stand bare, and it's white in the sun and takes the sky's
// blue in the shade. Hills are covered in tree crowns, which break up the line between light and
// shade; a forest is crowded with the spires of conifers, each lit by its own shape and darker at
// its foot. Mesas, dunes, islands and the volcano are shaped by helpers of their own (mesaRows,
// duneRows, isleRows and coneRows, below), and the volcano's plume of ash and the glow of its lava
// are painted by ashPlume and lavaGlow. A ridge against the sky or the land behind it catches a rim
// of light (or the region's glowing edge), and the farther ranges and the foot of each sink into
// the haze of the horizon. Everything repeats every LAYER_W, so the tiles join without a seam.
// ---------------------------------------------------------------------------

// Each style's ranges, front first: rows of the height map and how deep they reach (units), how
// high the crest rises (a fraction of LAYER_H) and how low it dips (a fraction of that), how many
// rises it has across the layer, and the haze it sinks into. spurs: how many ridges run down the
// mountain faces across the layer; crown: the trees' radius (units); tones: where the light turns
// from deep to shade, shade to face and face to lit; mist: how high up the layer the haze at the
// foot reaches, and how thick it is at the bottom; warm: how far the lit tone glows orange in the
// sun instead of paling (for red rock and sand).
const LAND = {
  mountains: {
    ranges: [
      { n: 60, depth: 130, top: 0.42, lo: 0.4, rises: 5, haze: 0 },
      { n: 60, depth: 150, top: 0.64, lo: 0.34, rises: 4, haze: 0.16 },
      { n: 60, depth: 160, top: 0.86, lo: 0.3, rises: 3, haze: 0.3 },
    ],
    spurs: 13, tones: [0.32, 0.66, 0.9], mist: [0.32, 0.45],
  },
  hills: {
    ranges: [
      { n: 70, depth: 140, top: 0.3, lo: 0.3, rises: 4, haze: 0 },
      { n: 80, depth: 160, top: 0.5, lo: 0.36, rises: 3, haze: 0.12 },
    ],
    crown: 16, tones: [0.3, 0.6, 0.88], mist: [0.26, 0.3],
  },
  // Snowy peaks are higher mountains with sharper crests (sharp: how much of the broadest rises
  // run to a point; peak: how much the crest is drawn up into its peaks), rougher (rough: how much
  // each finer octave of the crest keeps), and with snow above a snowline (a fraction of LAYER_H;
  // a region can set its own).
  peaks: {
    ranges: [
      { n: 60, depth: 130, top: 0.5, lo: 0.34, rises: 5, haze: 0 },
      { n: 60, depth: 150, top: 0.72, lo: 0.3, rises: 4, haze: 0.16 },
      { n: 64, depth: 160, top: 0.95, lo: 0.26, rises: 3, haze: 0.26 },
    ],
    spurs: 15, sharp: 0.7, peak: 1.4, rough: 0.45, snowline: 0.38, tones: [0.32, 0.66, 0.9], mist: [0.32, 0.5],
  },
  // A forest is hills crowded with spires (spire: how tall a crown is, for its radius), each lit
  // by its own shape (solid: how much the crowns' shape counts in the light; on hills only half)
  // and darker down in the shade of the others (shadow: how much darker at its foot). rim: how
  // strongly its edges catch the rim light, by day and by night (a dim moon on so many points
  // would only scratch the dark).
  forest: {
    ranges: [
      { n: 70, depth: 140, top: 0.2, lo: 0.3, rises: 4, haze: 0 },
      { n: 80, depth: 160, top: 0.34, lo: 0.36, rises: 3, haze: 0.14 },
    ],
    crown: 11, spire: 2.6, solid: 1, shadow: 0.45, rim: [0.6, 0.25], tones: [0.3, 0.6, 0.88], mist: [0.24, 0.3],
  },
  // Mesas and dunes are lit from the shape of the land (mesaRows, duneRows), and each step between
  // rows is painted in one tone (flat). Mesas: sites, how many places across the layer for a mesa,
  // butte or spire; empty, how many stand empty; spires, how many of the rest are spires; big, how
  // many of the others are mesas rather than buttes; thumbs, how many buttes have a spire off one
  // end. A near layer has ranges of its own, lower and broken into more pieces. joint: how far
  // apart the joints break the cliffs (units as shown: the near layer, drawn half the size,
  // doubles it); cap: how far up the cliff, from the talus to the top, the caprock starts. Dunes:
  // slopes, how steep the windward slope is just below the crest, and how steep the slip face is;
  // lo: how low a dune can be (a fraction of top).
  mesa: {
    ranges: [
      { n: 44, depth: 200, top: 0.36, haze: 0, sites: 6, empty: 0.35, spires: 0.4, big: 0.15, thumbs: 0.3 },
      { n: 50, depth: 250, top: 0.74, haze: 0.08, sites: 3, empty: 0.1, spires: 0.1, big: 0.25, thumbs: 0.4 },
      { n: 36, depth: 260, top: 0.5, haze: 0.3, sites: 2, empty: 0, spires: 0, big: 1, thumbs: 0 },
    ],
    near: [
      { n: 48, depth: 180, top: 0.26, haze: 0, sites: 7, empty: 0.3, spires: 0.35, big: 0.35, thumbs: 0.3 },
      { n: 48, depth: 220, top: 0.44, haze: 0.1, sites: 5, empty: 0.1, spires: 0.15, big: 0.4, thumbs: 0.3 },
    ],
    joint: 24, cap: 0.9, tones: [0, 0.42, 0.72], mist: [0.28, 0.28], flat: true, warm: 1,
  },
  dunes: {
    ranges: [
      { n: 100, depth: 120, top: 0.3, lo: 0.45, haze: 0 },
      { n: 110, depth: 140, top: 0.48, lo: 0.5, haze: 0.12 },
      { n: 120, depth: 160, top: 0.64, lo: 0.55, haze: 0.24 },
    ],
    slopes: [0.42, 0.65], tones: [0.15, 0.62, 0.9], mist: [0.3, 0.35], flat: true, warm: 0.5,
  },
  // Islands out on the sea (isles: shaped by isleRows). Each range is a row of places across the
  // layer (sites), each holding an island or nothing (empty), and some islands have an islet off
  // one end (pair). wide: how wide an island is, a fraction of its place; tall: how high it stands
  // for its width (no higher than top); p: how steep its sides are (lower is steeper, with a
  // rounder top), varied from island to island; lo: how low the saddles between its knolls dip (1:
  // a single dome); rises: about how many knolls across the layer; sharp: how sharp the ridges
  // between them are; cliff: how much of the coast is cliff rather than beach; cliffs and beach:
  // how high the cliffs stand at most and how far the beaches reach in (units); crown: as for hills
  // (0: no trees). stone: the cliffs' and beaches' tones, as for tones; sand and rock: their
  // colours (a region can set its own).
  islands: {
    ranges: [
      { n: 70, depth: 150, top: 0.26, haze: 0.06, sites: 4, empty: 0.35, pair: 0.4, wide: [0.12, 0.34], tall: 1, p: 0.55, lo: 0.75, rises: 14, cliff: 0.7, cliffs: 12, beach: 5 },
      { n: 70, depth: 200, top: 0.4, haze: 0.22, sites: 3, empty: 0.25, pair: 0.3, wide: [0.35, 0.7], tall: 0.5, p: 0.9, lo: 0.5, rises: 6, cliff: 0.35, cliffs: 9, beach: 8 },
      { n: 70, depth: 260, top: 0.5, haze: 0.45, sites: 1, empty: 0, pair: 0, wide: [0.3, 0.45], tall: 0.4, p: 1.4, lo: 0.3, rises: 5, sharp: 0.35, cliff: 0.3, cliffs: 6, beach: 6, crown: 0 },
    ],
    crown: 8, solid: 0.6, tones: [0.3, 0.6, 0.88], stone: [0, 0.42, 0.72], mist: [0.14, 0.22], isles: true,
    sand: '#f4ecd2', rock: '#cfc6ad',
  },
  // A volcano erupting (built by coneRows) out of a range of low ground, with low ridges in front of
  // it and a hazy range of older, worn volcanoes behind, shaped like mountains. amp: how much the
  // spurs ridge a range (less on the low ones); cone: which range the volcano rises from. The
  // volcano (cone): how high its crater's rim stands (a fraction of LAYER_H), how far out its foot
  // spreads and how wide its crater is (units), how many gullies run down it all the way round,
  // and how deep they're cut (units).
  volcano: {
    ranges: [
      { n: 56, depth: 160, top: 0.17, lo: 0.4, rises: 6, haze: 0, amp: 0.35 },
      { n: 120, depth: 400, top: 0.15, lo: 0.4, rises: 4, haze: 0.1, amp: 0.3, cone: true },
      { n: 60, depth: 160, top: 0.48, lo: 0.3, rises: 3, haze: 0.32 },
    ],
    spurs: 11, sharp: 0.6, tones: [0.32, 0.66, 0.9], mist: [0.3, 0.45],
    cone: { top: 0.7, foot: 330, crater: 20, gullies: 26, cut: 14 },
  },
};
// light for a layer drawn without its region
const LAND_THEME = { sky: ['#5a6a8a', '#8a9ab8', '#c8d0e0'], rgb: { fog: [200, 206, 220], rim: [255, 236, 226] } };

// Gradient noise that repeats every p cells along x; about -0.7 to 0.7. Gradient noise tends to
// change fastest on its lattice, so each salt shifts the lattice by its own fraction of a cell:
// otherwise every noise in a layer would have a lattice line at x = 0 and mark where tiles join.
const TGRAD = new Float32Array(512).map((_, i) => (i & 1 ? Math.sin : Math.cos)(((i >> 1) * TAU) / 256));
function tnoise(x, y, p, salt) {
  const ph = salt * 0.6180339887;
  x += ph - Math.floor(ph);
  const xf = Math.floor(x), yf = Math.floor(y), fx = x - xf, fy = y - yf;
  const x0 = ((xf % p) + p) % p, x1 = x0 + 1 === p ? 0 : x0 + 1;
  const a = (ihash(x0, yf, salt) & 255) << 1, b = (ihash(x1, yf, salt) & 255) << 1;
  const c = (ihash(x0, yf + 1, salt) & 255) << 1, d = (ihash(x1, yf + 1, salt) & 255) << 1;
  const n00 = TGRAD[a] * fx + TGRAD[a + 1] * fy, n10 = TGRAD[b] * (fx - 1) + TGRAD[b + 1] * fy;
  const n01 = TGRAD[c] * fx + TGRAD[c + 1] * (fy - 1), n11 = TGRAD[d] * (fx - 1) + TGRAD[d + 1] * (fy - 1);
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const top = n00 + (n10 - n00) * u;
  return top + (n01 + (n11 - n01) * u - top) * v;
}

// Flat tones for land of colour b ([r, g, b]) under a region's light: deep, shade, face, lit.
// warm: for red rock and sand, whose lit tone glows orange in the sun rather than paling.
function landTones(b, theme, warm = 0) {
  const [h, s, l] = rgb2hsl(b);
  // green turns yellow-green in the sun, and warm land orange
  const hl = h > 0.12 && h < 0.45 ? h - 0.03 : h + Math.max(0, Math.min(0.035, 0.075 - h)) * warm;
  const light = theme.night ? hex(theme.sky[2]) : theme.sun ? mixRgb(hex(theme.sun.c2), WHITE, 0.45) : [228, 232, 240];
  const lit = mixRgb(hsl2rgb([hl, Math.min(1, s * (1.08 + 0.22 * warm)), l + Math.min(l * 0.45, (1 - l) * 0.26) * (1 - 0.35 * warm)]), light, theme.night ? 0.2 : 0.12 - 0.07 * warm);
  const deep = mixRgb(coolRgb(hsl2rgb([h, s, l * 0.72]), 1.2), hex(CAR.ink), 0.2);
  return [deep, coolRgb(b, 0.85), b, lit];
}

// Flat tones for snow of colour c ([r, g, b]): deep, shade, face, lit. In the sun snow is all but
// white, warmed by the region's light; out of it, it's lit by the sky overhead, so it takes the
// sky's blue, deepest in the hollows.
function snowTones(c, theme) {
  const [h, s, l] = rgb2hsl(hex(theme.sky[0])), sky = hsl2rgb([h, Math.max(s, 0.55), Math.min(l, 0.56)]);
  const light = theme.night ? hex(theme.sky[2]) : theme.sun ? mixRgb(hex(theme.sun.c2), WHITE, 0.3) : [240, 242, 248];
  const lit = mixRgb(mixRgb(c, WHITE, 0.4), light, theme.night ? 0.12 : 0.3);
  const deep = mixRgb(coolRgb(mixRgb(c, sky, 0.7), 0.5), hex(CAR.ink), 0.1);
  return [deep, mixRgb(c, sky, 0.45), mixRgb(c, sky, 0.2), lit];
}

// How much of KEY falls on a slope rising hx across and hd back (x right, height up, depth away).
const keyLight = (hx, hd) => (-KEY[0] * hx - KEY[1] + KEY[2] * hd) / Math.sqrt(hx * hx + 1 + hd * hd);

function landLayer(spec, seed, theme = LAND_THEME, near = false) {
  const STY = LAND[spec.style], peaks = spec.style === 'peaks', volc = !!STY.cone, mtn = peaks || volc || spec.style === 'mountains';
  const mesa = spec.style === 'mesa', flat = !!STY.flat, isles = !!STY.isles;
  const W = LAYER_W, H = LAYER_H;
  // a column of the height map for each pixel of the layer as shown (the near layer is shown at
  // about half the size of the far one), and the canvas at the screen's resolution
  const cw = near ? 2 : 1, GX = W / cw;
  const S = RES * (near ? 0.5 : 1);
  const PW = Math.round(W * S), PH = Math.round(H * S);
  const salt = Math.imul(seed, 7919) + 101;
  // Hills and forest as a far layer are farther off: smaller crowns, more haze (islands are
  // always far off, and sized for it). Rain thickens the haze.
  const far = !near && !!STY.crown && !isles, wet = theme.rain ? 0.14 : 0;
  const ranges = ((near && STY.near) || STY.ranges).map((R) => ({ ...R, n: far ? Math.round(R.n * 1.6) : R.n, haze: R.haze + (far ? 0.2 : 0) + wet }));
  const crown = STY.crown && STY.crown * (far ? 0.5 : 1);
  const NR = ranges.reduce((a, R) => a + R.n, 0);
  const E = new Float32Array(NR * GX); // height, in units
  const Lt = new Float32Array(NR * GX); // light on the slope, with a ragged edge
  const P = new Uint8Array(NR * GX); // which colour's tones: 0 the ground, then the crowns'
  const SN = peaks && new Float32Array(NR * GX); // peaks: how far above the snow's edge (units; below 0, bare rock)
  // a volcano: the lava's heat (0 none, up to 1 white-hot), and how brightly its glow lights the land
  const LV = volc && new Float32Array(NR * GX), LG = volc && new Float32Array(NR * GX);
  const rowRange = new Uint8Array(NR), rowFirst = new Uint8Array(NR);

  // Colours: the ground, the crowns of its own colour (as it is, a shade lighter and a shade
  // darker), and any others the region mixes in (autumn leaves, blossom, dark conifers on snow).
  // cover: how much of the land is wooded; conifer: pointed crowns. Mesas have their own: the
  // shale (the ground), the sandstone of the cliffs, the caprock on top and the shale's paler beds.
  const base = hex(spec.color), cover = spec.cover ?? 1, conifer = spec.conifer || !!STY.spire;
  const vary = (dh, ds, dl) => { const [h, s, l] = rgb2hsl(base); return hsl2rgb([h + dh, s * ds, Math.min(0.97, l * dl)]); };
  const cols = mesa
    ? [vary(-0.01, 1, 0.86), base, vary(0.01, 0.85, 1.14), vary(0.008, 0.82, 1.02)]
    : [base, base, vary(0.012, 1.04, 1.1), vary(-0.01, 0.95, 0.9), ...(spec.crowns || []).map(hex)];
  const extra = cols.length - 4;
  // and on peaks, the snow's tones after the rest; on islands, the sand's and the rock's, and the
  // dark of the notch the waves cut at the foot of the cliffs; by a volcano, the lava's (crust, red,
  // orange, yellow and white), and the land's in three bands of its glow
  const snowQ = cols.length * 12, sandQ = snowQ + (SN ? 12 : 0), rockQ = sandQ + 12, notchQ = rockQ + 12;
  const lavaQ = sandQ, glowQ = lavaQ + 15;
  const PAL = new Float32Array(isles ? notchQ + 3 : volc ? glowQ + 36 : sandQ);
  cols.forEach((c, p) => landTones(c, theme, STY.warm).forEach((t, k) => PAL.set(t, p * 12 + k * 3)));
  if (SN) snowTones(hex(spec.snow || '#ffffff'), theme).forEach((t, k) => PAL.set(t, snowQ + k * 3));
  if (isles) {
    landTones(hex(spec.sand || STY.sand), theme).forEach((t, k) => PAL.set(t, sandQ + k * 3));
    const rt = landTones(hex(spec.rock || STY.rock), theme);
    rt.forEach((t, k) => PAL.set(t, rockQ + k * 3));
    PAL.set(mixRgb(rt[0], hex(CAR.ink), 0.4), notchQ);
  }
  if (volc) {
    LAVA_C.forEach((c, b) => PAL.set(c, lavaQ + b * 3));
    GLOW_C.forEach(([m, c], b) => PAL.subarray(0, 12).forEach((v, q) => (PAL[glowQ + b * 12 + q] = v + (c[q % 3] - v) * m)));
  }

  // The ragged edge between light and shade: noise about 14 pixels across as shown.
  const pj = Math.round(W / (near ? 28 : 14)), pj2 = Math.round(pj * 2.5);
  const jitter = (x, d, k) =>
    0.05 * tnoise((x / W) * pj, (d * pj) / W + k * 40.3, pj, salt + 80) + 0.025 * tnoise((x / W) * pj2, (d * pj2) / W + k * 40.3, pj2, salt + 81);

  // Mesas: what each point is (0 the desert floor, 1 talus, 2 cliff) and which mesa it belongs to.
  // Islands: what each point is (0 the sea, 1 sand, 2 land at the top of a cliff, 3 land), and at
  // the top of a cliff, how high it stands (units) and the light on its face.
  const MT = mesa && new Uint8Array(NR * GX), SI = mesa && new Uint16Array(NR * GX), sites = [];
  const IM = isles && new Uint8Array(NR * GX), CH = isles && new Float32Array(NR * GX), CL = isles && new Float32Array(NR * GX);
  const C = { GX, cw, E, Lt, MT, SI, IM, CH, CL, LV, LG, sites, jitter, salt, crown, r: rng(salt), joint: (STY.joint || 0) * cw, slopes: STY.slopes };

  let row0 = 0, vent = null;
  ranges.forEach((R, k) => {
    if (flat) {
      (mesa ? mesaRows : duneRows)(C, R, k, row0);
      rowRange.fill(k, row0, row0 + R.n);
      rowFirst[row0] = 1;
      row0 += R.n;
      return;
    }
    const n = R.n, dd = R.depth / n, hmax = R.top * H;
    // the height map, from the foot of the range (j = 0) to its back: islands are shaped by
    // isleRows, which also says what each point is and how far the woods have grown in from the coast
    let ht, isl = null;
    if (isles) {
      isl = isleRows(C, R, k, row0);
      ht = isl.ht;
    } else {
      // The crest along the range: rises and dips, with finer bumps on top (and the mountains'
      // peaks sharpened), and the broad shape alone, which the spurs fan out from.
      const crest = new Float32Array(GX), slope = new Float32Array(GX), broad = new Float32Array(GX);
      const sharp = mtn ? STY.sharp || 0.5 : 0, rough = STY.rough || 0.42, pk = STY.peak || 1;
      const rise = (v) => hmax * (R.lo + (1 - R.lo) * Math.pow(Math.max(0, Math.min(1, 0.5 + 1.25 * v)), pk));
      for (let i = 0; i < GX; i++) {
        const X = i / GX;
        let v = 0, a = 1, sum = 0, vb = 0, sb = 1;
        for (let o = 0, p = R.rises; W / p >= (mtn ? 10 : 36); o++, p *= 2) {
          let z = tnoise(X * p, k * 7.3 + o * 3.1 + 0.37, p, salt + o);
          if (o === 0 && sharp) z = (1 - sharp) * z + sharp * (0.42 - 1.5 * Math.abs(z));
          v += a * z; sum += a;
          if (o < 2) { vb = v; sb = sum; }
          a *= o ? rough : 0.55;
        }
        crest[i] = rise(v / sum);
        broad[i] = rise(vb / sb);
      }
      for (let i = 0; i < GX; i++) slope[i] = Math.max(-1.5, Math.min(1.5, (broad[(i + 1) % GX] - broad[(i + GX - 1) % GX]) / (2 * cw)));
      // smoothed, since the slope flips at a sharp peak and the spurs would tear apart there
      for (let pass = 0, r = Math.round(20 / cw), tmp = new Float32Array(GX); pass < 2; pass++) {
        let s = 0;
        for (let i = -r; i <= r; i++) s += slope[(i + GX) % GX];
        for (let i = 0; i < GX; i++) {
          tmp[i] = s / (2 * r + 1);
          s += slope[(i + r + 1) % GX] - slope[(i - r + GX) % GX];
        }
        slope.set(tmp);
      }

      // the height map, from the foot (u = 0) to the crest (u = 1)
      ht = new Float32Array(n * GX);
      const sp = STY.spurs, sp2 = Math.round(sp * 2.3), lam = W / sp, amp = 0.5 * lam * (1 - 0.2 * k) * (R.amp ?? 1);
      const snowH = SN && (spec.snowline ?? STY.snowline) * H;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n;
        if (mtn) {
          // concave faces, ridged by spurs that fan out down the slopes from the peaks
          const env = Math.pow(u, 1.6), fade = Math.sqrt(u) * (1 - 0.55 * u * u);
          for (let i = 0; i < GX; i++) {
            const xf = (i * cw + 60 * slope[i] * (1 - u)) / W;
            const w = 0.3 * tnoise(xf * (sp >> 1), u * 1.3 + k * 5.3, sp >> 1, salt + 50);
            const n1 = tnoise(xf * sp + w, u * 1.6 + k * 5.3, sp, salt + 60);
            const n2 = tnoise(xf * sp2 + 2.3 * w, u * 3.2 + k * 5.3, sp2, salt + 61);
            const r = 0.45 - 1.6 * Math.abs(n1) + (0.45 - 1.6 * Math.abs(n2)) / 2.3;
            ht[j * GX + i] = Math.max(0, crest[i] * env + fade * amp * r);
            // Snow lies above a ragged snowline. It runs on down the gullies, which drift full and
            // hold it longest, and the spurs between them are blown bare, even high up.
            if (SN) {
              const a = crest[i] * env - snowH, rag = 9 * tnoise(xf * 24, u * 1.0 + k * 3.7, 24, salt + 300) + 3 * tnoise(xf * 64, u * 2.5 + k * 3.7, 64, salt + 301);
              SN[(row0 + j) * GX + i] = (a > 0 ? 24 * Math.tanh(a / 24) : a) + rag - 110 * fade * r;
            }
          }
        } else {
          // rounded hills with knolls on their slopes
          const env = u * u * (3 - 2 * u), kn = hmax * 0.1 * Math.sin(Math.PI * u);
          for (let i = 0; i < GX; i++) ht[j * GX + i] = Math.max(0, crest[i] * env + kn * tnoise((i / GX) * 12, u * 2.2 + k * 5.3, 12, salt + 70));
        }
      }
      // the volcano, risen out of this range, and its lava
      if (R.cone) vent = coneRows(C, R, k, row0, ht, STY.cone);
      // Snow only runs on down from the snow above it (a gully can wander a little across the face
      // as it goes), so no patch of it lies alone below bare rock.
      if (SN)
        for (let j = n - 2, rr = Math.ceil(2 / cw); j >= 0; j--) {
          const a = (row0 + j) * GX, b = a + GX;
          for (let i = 0; i < GX; i++) {
            let up = -1e9;
            for (let d = -rr; d <= rr; d++) up = Math.max(up, SN[b + ((i + d + GX) % GX)]);
            if (SN[a + i] > up) SN[a + i] = up;
          }
        }
    }
    // tree crowns, on a jittered grid: domes, or cones for conifers (and a forest's spires); on
    // islands, only on the land, and lower toward the beaches and the edges of the cliffs
    const rc = R.crown ?? crown;
    let ground = ht, fr = null;
    if (rc) {
      ground = ht.slice();
      const cs = rc * 1.25, ncx = Math.round(W / cs), csx = W / ncx, ncd = Math.ceil(R.depth / cs) + 1;
      const can = new Float32Array(n * GX);
      fr = STY.shadow ? new Float32Array(n * GX) : null; // how far up its crown each point is
      const pc = Math.round(W / 64); // patches of the region's other colours
      const cph = (ihash(k, 0, salt + 93) & 255) / 256; // the grid's own offset, so its cells don't start at x = 0
      for (let cj = 0; cj < ncd; cj++)
        for (let ci = 0; ci < ncx; ci++) {
          const hh = ihash(ci, cj, salt + 90 + k), h2 = ihash(ci, cj, salt + 91 + k);
          const cx = (ci + cph + 0.15 + (0.7 * ((hh >>> 10) & 255)) / 255) * csx;
          const cd = (cj + 0.15 + (0.7 * ((hh >>> 18) & 255)) / 255) * cs;
          // woods and colours come in patches
          const patch = tnoise((cx / W) * pc, (cd / W) * pc + k * 9.3, pc, salt + 92), r1 = (hh & 1023) / 1024, r2 = (h2 % 100) / 100;
          if (r1 >= cover + (cover < 1 ? 0.9 * patch : 0)) continue;
          if (isl && isl.vg[Math.min(n - 1, Math.floor(cd / dd)) * GX + ((Math.round(cx / cw) % GX) + GX) % GX] < 0.3) continue;
          const rad = rc * (0.8 + (0.4 * ((hh >>> 26) & 63)) / 63);
          const top = rad * (STY.spire ? STY.spire * (0.8 + (0.4 * ((h2 >>> 16) & 63)) / 63) : conifer ? 1.7 : 0.8);
          const tint = patch + 0.12 * (r2 - 0.5);
          const p = extra && (cover < 1 || r2 < 0.2 + 1.4 * patch) ? 4 + ((h2 >>> 8) % extra) : tint > 0.22 ? 2 : tint < -0.22 ? 3 : 1;
          const j0 = Math.max(0, Math.ceil((cd - rad) / dd - 0.5)), j1 = Math.min(n - 1, Math.floor((cd + rad) / dd - 0.5));
          for (let j = j0; j <= j1; j++) {
            const dz = (j + 0.5) * dd - cd, hw2 = rad * rad - dz * dz;
            if (hw2 <= 0) continue;
            const hw = Math.sqrt(hw2);
            for (let i = Math.ceil((cx - hw) / cw); i <= Math.floor((cx + hw) / cw); i++) {
              const r2 = ((i * cw - cx) ** 2 + dz * dz) / (rad * rad);
              const ic = ((i % GX) + GX) % GX, o = j * GX + ic;
              const v = (conifer ? top * (1 - Math.sqrt(r2)) : top * Math.sqrt(Math.max(0, 1 - r2))) * (isl ? isl.vg[o] : 1);
              if (v > can[o]) {
                can[o] = v; P[(row0 + j) * GX + ic] = p;
                if (fr) fr[o] = v / top;
              }
            }
          }
        }
      for (let o = 0; o < n * GX; o++) ht[o] += can[o];
    }
    // light: KEY on each slope, the cross-slope steepened a little so the spurs and flanks show;
    // on hills the crowns only half count, so they break up the line between light and shade
    // without speckling the slopes; in a forest, the lower a point is on its crown, the more the
    // crowns around shade it
    const kx = mtn ? 1.3 : 1.2, solid = STY.solid ?? 0.5;
    for (let j = 0; j < n; j++) {
      const ja = Math.max(0, j - 1), jb = Math.min(n - 1, j + 1), kd = 1 / ((jb - ja) * dd);
      for (let i = 0; i < GX; i++) {
        const o = j * GX + i, il = j * GX + (i + GX - 1) % GX, ir = j * GX + (i + 1) % GX;
        if (isl && !ht[o] && !ht[il] && !ht[ir]) continue; // islands: nothing shows the light of open sea
        let L = keyLight(((ht[ir] - ht[il]) / (2 * cw)) * kx, (ht[jb * GX + i] - ht[ja * GX + i]) * kd);
        if (rc) {
          const Lg = keyLight(((ground[ir] - ground[il]) / (2 * cw)) * kx, (ground[jb * GX + i] - ground[ja * GX + i]) * kd);
          L = Lg + solid * (L - Lg);
          if (fr) L -= STY.shadow * (1 - fr[o]) ** 1.5;
        }
        E[(row0 + j) * GX + i] = ht[o];
        Lt[(row0 + j) * GX + i] = L + (rc ? 0.5 : 1) * jitter(i * cw, j * dd, k);
      }
      rowRange[row0 + j] = k;
    }
    rowFirst[row0] = 1;
    row0 += n;
  });

  // Paint each column of pixels, the nearest range first.
  const [c, g] = canvas(PW, PH, true);
  const img = g.createImageData(PW, PH), D = img.data;
  const fog = theme.rgb.fog, rimC = spec.edge ? hex(spec.edge) : theme.rgb.rim;
  const haze = Float32Array.from(ranges, (R) => R.haze);
  const mist = new Float32Array(PH);
  const mistH = STY.mist[0] * PH, mistA = STY.mist[1] + (far ? 0.1 : 0) + wet;
  for (let y = 0; y < PH; y++) { const t = Math.max(0, (y + 0.5 - (PH - mistH)) / mistH); mist[y] = mistA * t * t; }
  const [T0, T1, T2] = STY.tones; // deep | shade | face | lit
  const [S0, S1, S2] = STY.stone || STY.tones; // the same, for an island's cliffs and beaches
  const rimPx = Math.max(1, Math.round(S)), rk = STY.rim ?? 1, rimK = (theme.rain ? 0.5 : 1) * (Array.isArray(rk) ? rk[theme.night ? 1 : 0] : rk);
  const rim = (px, py0, k, a) => {
    for (let py = py0, w = 1; py < Math.min(PH, py0 + rimPx + 1); py++, w *= 0.45) {
      const d = (py * PW + px) * 4, f = haze[k] + (1 - haze[k]) * mist[py], m = a * w * rimK;
      for (let q = 0; q < 3; q++) D[d + q] += (rimC[q] + (fog[q] - rimC[q]) * f - D[d + q]) * m;
    }
  };
  // Mesas: the beds of the shale (a run of beds repeats every 64), how thick a bed is, the strips
  // across the layer that each carry a streak of varnish down the cliffs, or none, and the noise
  // that makes the line between two faces of a cliff ragged (NQ cells across the layer).
  const BAND = new Uint8Array(64), band = 2.6 * cw, NV = Math.round(W / (1.4 * cw)), cap = STY.cap, NQ = Math.round(W / 6);
  const ND = Math.round(W / 10); // islands: the woods hanging over the cliffs, in noise about 10 units across
  const toneOf = (l) => (l < T0 ? 0 : l < T1 ? 3 : l < T2 ? 6 : 9);
  for (let i = 0, v = 0; i < 64; v ^= 1) for (let m = 1 + Math.floor(C.r() * (v ? 2 : 4)); m > 0 && i < 64; m--) BAND[i++] = v;
  // how far down from the caprock each strip's varnish runs, in each range: the streaks come in
  // clusters, where the rain pours over the rim (and so do the stains down an island's cliffs,
  // where it runs off the woods)
  const VS = (mesa || isles) && new Float32Array(NV * ranges.length);
  if (VS)
    for (let k = 0; k < ranges.length; k++)
      for (let v = 0; v < NV; v++) {
        const hv = ihash(v, k, salt + 200), pv = 0.04 + 0.6 * Math.max(0, tnoise((v / NV) * 40, k * 5.7, 40, salt + 201));
        VS[k * NV + v] = (hv & 255) < 256 * pv ? 0.12 + (0.75 * ((hv >>> 8) & 255)) / 255 : 0;
      }
  const tops = new Float32Array(PW), topK = new Uint8Array(PW);
  const own = mesa && new Int16Array(PW * PH).fill(-1); // mesas: which row each pixel shows
  // a volcano: the lava's light, summed over blocks of 4 by 4 pixels, for its glow (lavaGlow)
  const BW = PW >> 2, BH = Math.ceil(PH / 4), EM = volc && new Float32Array(BW * BH * 3);
  for (let px = 0; px < PW; px++) {
    const xg = (px + 0.5) / (S * cw), fl = Math.floor(xg), fx = xg - fl;
    const i0 = fl % GX, i1 = (i0 + 1) % GX, ip = fx < 0.5 ? i0 : i1;
    // mesas: the ragged line between the shale's beds, and which strip of varnish this column is in
    const rag = mesa ? 0.7 * tnoise((xg / GX) * 48, 0.5, 48, salt + 210) + 0.3 * tnoise((xg / GX) * 160, 0.5, 160, salt + 211) : 0, vx = Math.floor(((px + 0.5) / PW) * NV), xq = (xg / GX) * NQ;
    let top = PH, yPrev = PH, lPrev = 0, sPrev = 0, vPrev = 0, gPrev = 0, vis = -1, visK = 0;
    for (let row = 0; row < NR; row++) {
      const o = row * GX;
      // flat land isn't smoothed between columns, so its cliffs stay sharp
      const e = flat ? E[o + ip] : E[o + i0] + (E[o + i1] - E[o + i0]) * fx;
      const lc = Lt[o + i0] + (Lt[o + i1] - Lt[o + i0]) * fx;
      const sc = SN ? SN[o + i0] + (SN[o + i1] - SN[o + i0]) * fx : 0;
      const vc = LV ? LV[o + i0] + (LV[o + i1] - LV[o + i0]) * fx : 0, gc = LV ? LG[o + i0] + (LG[o + i1] - LG[o + i0]) * fx : 0;
      const y = PH - e * S;
      if (rowFirst[row]) { yPrev = PH; lPrev = lc; sPrev = sc; vPrev = vc; gPrev = gc; }
      else if (IM && IM[o - GX + ip] < 2) lPrev = lc; // the woods don't take the light of the sea or sand in front
      if (y < top) {
        const p0 = Math.max(0, Math.ceil(y - 0.5)), p1 = Math.min(PH, Math.ceil(top - 0.5));
        if (p0 < p1) {
          // islands: what the nearest column is (or the other, where the nearest is sea)
          const iq = IM && !IM[o + ip] ? (ip === i0 ? i1 : i0) : ip, im = IM ? IM[o + iq] : 3;
          const k = rowRange[row], hz = haze[k], pal = P[o + iq] * 12, span = y - yPrev;
          // flat: the whole step in one tone, from the nearest column (and so are an island's
          // beaches, and the face of a cliff up to its top, lit by the way it looks out to sea;
          // the notch the waves cut at its foot is in deep shadow)
          const lf = Lt[o + iq], tf = lf < T0 ? 0 : lf < T1 ? 3 : lf < T2 ? 6 : 9;
          const ts = lf < S0 ? 0 : lf < S1 ? 3 : lf < S2 ? 6 : 9;
          // an island's cliff: how high it stands, how much of its face shows under the woods
          // hanging down over its top (more in some places than others), how high the notch at its
          // foot is, and how far down from the woods a stain runs
          const cH = im === 2 ? CH[o + iq] : 0, notch = Math.min(3, 0.3 * cH);
          const ch = cH && cH * (1 - Math.min(0.7, Math.max(0, 0.1 + 0.6 * tnoise((xg / GX) * ND, k * 3.3 + 0.5, ND, salt + 230) + 0.5 * tnoise((xg / GX) * ND * 3, k * 3.3 + 0.5, ND * 3, salt + 231))));
          const cs = cH && ch - VS[k * NV + vx] * cH;
          const rock = mesa ? MT[o + ip] : 0, sid = rock && SI[o + ip], st = rock && sites[sid];
          let vs = 0, rg = false; // how far down from the caprock the varnish streaks this cliff; whether another face is near
          if (rock === 2) {
            vs = VS[k * NV + vx];
            for (let dq = -2; dq <= 2 && !rg; dq++) {
              const qn = o + ((ip + dq + GX) % GX);
              rg = dq !== 0 && MT[qn] === 2 && SI[qn] === sid && toneOf(Lt[qn]) !== tf;
            }
          }
          for (let py = p0; py < p1; py++) {
            let q, hy, lb = -1; // lb: the lava's tone, if it shows here
            if (ch && (hy = (PH - py - 0.5) / S) < ch) {
              // the face takes the light of the column beside it here and there, so the line
              // between two faces is ragged; a stain is a tone darker
              const dq = Math.round(2.2 * tnoise(xq, hy * 0.25, NQ, salt + 220)), qn = o + ((iq + dq + GX) % GX);
              const cf = CL[dq && IM[qn] === 2 ? qn : o + iq], tc = cf < S0 ? 0 : cf < S1 ? 3 : cf < S2 ? 6 : 9;
              q = hy < notch ? notchQ : rockQ + (tc && hy > cs ? tc - 3 : tc);
            } else if (im === 1) q = sandQ + ts;
            else if (!flat) {
              const t = span < -1e-6 ? Math.min(1, Math.max(0, (py + 0.5 - yPrev) / span)) : 1;
              const l = lPrev + (lc - lPrev) * t, tl = l < T0 ? 0 : l < T1 ? 3 : l < T2 ? 6 : 9;
              if (LV) {
                // the lava, in flat tones by its heat, or the land, in its glow
                const v = vPrev + (vc - vPrev) * t;
                if (v > LAVA_T[0]) {
                  lb = v < LAVA_T[1] ? 0 : v < LAVA_T[2] ? 1 : v < LAVA_T[3] ? 2 : v < LAVA_T[4] ? 3 : 4;
                  q = lavaQ + lb * 3;
                } else {
                  const gl = gPrev + (gc - gPrev) * t;
                  q = (gl < GLOW_T[0] ? pal : gl < GLOW_T[1] ? glowQ : gl < GLOW_T[2] ? glowQ + 12 : glowQ + 24) + tl;
                }
              } else q = (SN && sPrev + (sc - sPrev) * t > 0 ? snowQ : pal) + tl;
            } else if (rock === 2) {
              // the cliff, with the caprock along its top and the varnish a tone darker; the line
              // between two faces wanders, the way the rock breaks
              const hy = (PH - py - 0.5) / S, u = (hy - st.base) / (st.top - st.base);
              let t2 = tf;
              if (rg) {
                const dq = Math.round(2.2 * tnoise(xq, hy * 0.25, NQ, salt + 220)), qn = o + ((ip + dq + GX) % GX);
                if (dq && MT[qn] === 2 && SI[qn] === sid) t2 = toneOf(Lt[qn]);
              }
              q = u > cap ? 24 + t2 : 12 + (t2 && u > cap - vs ? t2 - 3 : t2);
            } else if (rock === 1) q = (BAND[Math.floor((PH - py - 0.5) / S / band + rag) & 63] ? 36 : 0) + tf;
            else q = pal + tf;
            // the lava shines through the haze more than the land does
            const f = (lb < 0 ? 1 : 0.4) * (hz + (1 - hz) * mist[py]), d = (py * PW + px) * 4;
            D[d] = PAL[q] + (fog[0] - PAL[q]) * f;
            D[d + 1] = PAL[q + 1] + (fog[1] - PAL[q + 1]) * f;
            D[d + 2] = PAL[q + 2] + (fog[2] - PAL[q + 2]) * f;
            D[d + 3] = 255;
            if (own) own[py * PW + px] = row;
            if (lb > 0) {
              const m = LAVA_E[lb] / 16, b = ((py >> 2) * BW + (px >> 2)) * 3;
              EM[b] += D[d] * m; EM[b + 1] += D[d + 1] * m; EM[b + 2] += D[d + 2] * m;
            }
          }
          // a ridge in front of a farther range (or, on mountains, mesas and dunes, of land well
          // behind it, and an island in front of another) catches the light
          if (vis >= 0 && (k !== visK || ((mtn || flat) && row - vis > 3) || (isles && row - vis > 14))) {
            const sl = (E[vis * GX + i1] - E[vis * GX + i0]) / cw;
            rim(px, p1, visK, spec.edge ? 0.35 : Math.max(0, Math.min(0.6, 0.2 - 1.4 * sl)));
          }
          vis = row; visK = k;
        }
        top = y;
      }
      yPrev = y; lPrev = lc; sPrev = sc; vPrev = vc; gPrev = gc;
    }
    tops[px] = top; topK[px] = visK;
  }
  // Mesas: the right edge of a cliff, against the sky or land well behind it, catches the rim
  // light (from behind on the right) all the way down.
  if (own) {
    for (let px = 0; px < PW; px++) {
      const xg = (px + 0.5) / (S * cw), ip = Math.round(xg) % GX, nx = (px + 1) % PW;
      for (let py = 0; py < PH; py++) {
        const row = own[py * PW + px], next = own[py * PW + nx];
        if (row < 0 || (next >= 0 && next - row <= 3) || MT[row * GX + ip] !== 2) continue;
        const k = rowRange[row], f = haze[k] + (1 - haze[k]) * mist[py];
        for (let w = 0, m = 0.6 * rimK; w <= rimPx; w++, m *= 0.45) {
          const d = (py * PW + ((px - w + PW) % PW)) * 4;
          for (let q = 0; q < 3; q++) D[d + q] += (rimC[q] + (fog[q] - rimC[q]) * f - D[d + q]) * m;
        }
      }
    }
  }
  // The crest against the sky: a rim of light, softened along its top.
  for (let px = 0; px < PW; px++) {
    const y = tops[px];
    if (y >= PH - 0.5) continue;
    const sl = (tops[(px + PW - 1) % PW] - tops[(px + 1) % PW]) * 0.5;
    const p0 = Math.ceil(y - 0.5);
    rim(px, p0, topK[px], spec.edge ? 1 : Math.max(0.12, Math.min(0.9, 0.35 - 1.6 * sl)));
    const yi = Math.floor(y), cov = yi + 1 - y;
    if (p0 === yi) D[(yi * PW + px) * 4 + 3] = 255 * cov;
    else if (yi >= 0) {
      const d = (yi * PW + px) * 4, s = d + PW * 4;
      D[d] = D[s]; D[d + 1] = D[s + 1]; D[d + 2] = D[s + 2]; D[d + 3] = 255 * cov;
    }
  }
  g.putImageData(img, 0, 0);
  // A volcano's plume of ash, behind the land.
  if (vent) ashPlume(g, vent, S, salt, fog, haze[vent.k]);
  // The region's glowing edge along the crest, drawn on past both ends so the tiles join.
  if (spec.edge) {
    g.save();
    g.lineJoin = 'round';
    g.strokeStyle = hexA(spec.edge, 0.85);
    g.lineWidth = 0.8 * S;
    g.shadowColor = spec.edge;
    g.shadowBlur = 7 * S;
    g.beginPath();
    for (let px = -24; px <= PW + 24; px += 2) g[px > -24 ? 'lineTo' : 'moveTo'](px + 0.5, tops[((px % PW) + PW) % PW]);
    g.stroke();
    g.restore();
  }
  // and the lava's glow, over everything
  if (vent) lavaGlow(g, EM, BW, BH, S, vent);
  return c;
}

// ---------------------------------------------------------------------------
// Mesas and dunes, for landLayer. A mesa is what's left of a bed of sandstone: hard rock on top
// (the caprock) keeps its top flat, and sheer cliffs bound it on every side. The cliffs stand on a
// slope of softer, banded shale, under the rock fallen from them (talus). They fall back along the
// joints that split the rock, which break them into flat faces and alcoves, and a mesa shrinks to
// a butte and then a spire; the tops of a range stand at about one height, the bed they were cut
// from. Dunes, in the wind, rise in a long, gentle slope to a sharp crest and drop down a steep
// slip face; seen from the side, with the wind from the left, their crests run back from the
// road. Both are lit from their shape rather than from the height map, so their cliffs and crests
// stay sharp: each face of a cliff, each slope of a dune, takes one tone.
// ---------------------------------------------------------------------------

// The cliffs face every way across the layer, so the light on them is steepened the way the
// mountains' is; MESA_G: how steep a cliff is taken to be (a slope of 4 is 76°).
const MESA_KX = 1.3, MESA_G = 4;

// The mesas, buttes and spires of a range, one per site at most (a butte may have a spire
// standing off one end, like the thumbs of the Mitten Buttes): each a footprint (a rounded box
// with promontories and bays, broken along the joints into flat faces, with alcoves where blocks
// have fallen out), its top, the top of the talus at its foot, and the light on each face.
function mesaSites(C, R) {
  const { r, sites, joint } = C, W = LAYER_W, hmax = R.top * LAYER_H, sw = W / R.sites, off = r() * sw, out = [];
  // a: half its width; b: half its depth; p: how square its corners are; tw: how far in from its
  // foot the cliff rounds over to the top, and c0, how high it stands sheer before it does (a
  // spire narrows to its top, a mesa's edge is barely worn); lob: how far its promontories stand
  // out and its bays cut in (and, on mesas and buttes, the cliff steps back here and there);
  // steps: a spire's top is broken back in steps
  const add = (cx, cd, a, b, p, top, base, tw, c0, lob, steps = false) => {
    const ledge = lob > 0;
    const nv = Math.max(a < 12 ? 6 : 8, Math.min(64, Math.round((TAU * Math.sqrt((a * a + b * b) / 2)) / joint)));
    const vx = new Float32Array(nv), vz = new Float32Array(nv), va = new Float32Array(nv), cl = new Float32Array(nv), vb = new Float32Array(nv), lw = new Float32Array(nv);
    const jit = joint * Math.min(1, a / 30), nl = 2 + Math.floor(3 * r()), f1 = r() * TAU, f2 = r() * TAU;
    let rmax = 0;
    for (let v = 0; v < nv; v++) {
      const t = ((v + 0.4 * (r() - 0.5)) / nv) * TAU, ct = Math.cos(t), st = Math.sin(t);
      const box = Math.pow(Math.abs(ct / a) ** p + Math.abs(st / b) ** p, -1 / p) * (1 + lob * (0.65 * Math.sin(nl * t + f1) + 0.35 * Math.sin((2 * nl + 1) * t + f2)));
      const rad = Math.max(0.3 * Math.min(a, b), box + jit * (0.65 * (r() - 0.5) - (r() < 0.22 ? 0.55 : 0)));
      vx[v] = rad * ct; vz[v] = rad * st; va[v] = t;
      rmax = Math.max(rmax, rad);
      // the talus heaps up higher under some joints, where gullies pour rock down, than others
      vb[v] = 0.86 + 0.14 * r() + (r() < 0.3 ? 0.3 * r() : 0);
      // and round some corners the top has broken back in a step, leaving a ledge below it
      if (ledge) lw[v] = r() < 0.35 ? (0.08 + 0.14 * r()) * Math.min(a, b) : 0;
      else if (steps) { const hv = ihash(v, sites.length, 917); lw[v] = (hv & 255) < 100 ? (0.25 + (0.2 * ((hv >>> 8) & 255)) / 255) * Math.min(a, b) : 0; }
    }
    // each face: along it, one over its length squared, and the light on it
    const fx = new Float32Array(nv), fz = new Float32Array(nv), il = new Float32Array(nv);
    for (let v = 0; v < nv; v++) {
      const w = (v + 1) % nv, ex = vx[w] - vx[v], ez = vz[w] - vz[v], len = Math.hypot(ex, ez) || 1;
      fx[v] = ex; fz[v] = ez; il[v] = 1 / (len * len);
      cl[v] = keyLight((-ez / len) * MESA_G * MESA_KX, (ex / len) * MESA_G); // the face, rising inward
    }
    const ws = 2 * base, ld = (0.08 + 0.12 * r()) * (top - base), reach = rmax + 1.3 * ws;
    const site = { id: sites.length, cx, cd, top, base, ws, nv, vx, vz, va, fx, fz, il, cl, vb, lw, ld, tw, c0, reach, reach2: reach * reach };
    sites.push(site);
    out.push(site);
  };
  for (let s = 0; s < R.sites; s++) {
    const kind = r(), r1 = r(), r2 = r(), r3 = r(), r4 = r(), r5 = r(), r6 = r(), r7 = r(), r8 = r(), r9 = r();
    if (kind < R.empty) continue;
    const spire = kind < R.empty + (1 - R.empty) * R.spires, big = !spire && r7 < R.big;
    const top = hmax * (spire ? 0.5 + 0.26 * r3 : 0.93 + 0.07 * r3);
    const a = spire ? Math.max(6, top * (0.06 + 0.04 * r1)) : sw * (big ? 0.3 + 0.14 * r1 : 0.13 + 0.1 * r1);
    const b = a * (spire ? 0.8 + 0.4 * r2 : 0.5 + 0.5 * r2);
    const base = top * (spire ? 0.28 + 0.12 * r4 : 0.45 + 0.15 * r4), ws = 2 * base;
    const cx = off + (s + 0.5) * sw + (r5 - 0.5) * (sw - 2 * a) * 0.8;
    // set back far enough for its talus to reach the front of the range
    const zf = 0.9 * ws + r6 * Math.max(0, 0.5 * R.depth - 0.9 * ws), cd = zf + b;
    add(cx, cd, a, b, spire ? 2.4 : big ? 4 : 2.6 + 1.4 * r8, top, base, spire ? 0.3 * a : 1, spire ? 0.85 : 1, spire ? 0 : big ? 0.14 : 0.1, spire);
    if (!spire && !big && r9 < R.thumbs) {
      const as = a * (0.12 + 0.08 * r()), side = r() < 0.5 ? -1 : 1, gap = a * (0.15 + 0.25 * r());
      add(cx + side * (a + gap + as), cd + (r() - 0.5) * b * 0.6, as, as * (0.8 + 0.4 * r()), 2.4, top * (0.78 + 0.14 * r()), base * (0.85 + 0.15 * r()), 0.4 * as, 0.62, 0);
    }
  }
  return out;
}

// A range of mesas into the height map: inside a footprint the land stands at the mesa's top,
// lit by the face of the cliff nearest; outside, the talus falls away from the foot of the cliff
// in a concave slope, lit by the way it faces.
function mesaRows(C, R, k, row0) {
  const { GX, cw, E, Lt, MT, SI, jitter } = C, W = LAYER_W, n = R.n, dd = R.depth / n;
  const list = mesaSites(C, R), L0 = keyLight(0, 0), near = [], ndx = [];
  for (let i = 0; i < GX; i++) {
    const x = i * cw;
    near.length = ndx.length = 0;
    for (const s of list) {
      let dx = x - s.cx;
      dx -= W * Math.round(dx / W);
      if (Math.abs(dx) < s.reach) { near.push(s); ndx.push(dx); }
    }
    for (let j = 0; j < n; j++) {
      const z = (j + 0.5) * dd;
      let h = 0, L = L0, mt = 0, si = 0;
      for (let m = 0; m < near.length; m++) {
        const s = near[m], dx = ndx[m], dz = z - s.cd;
        if (dx * dx + dz * dz > s.reach2) continue;
        const { nv, vx, vz, va, fx, fz, il } = s;
        // the face in this direction from the middle: inside if the point is on its inner side
        let t = Math.atan2(dz, dx);
        if (t < va[0]) t += TAU;
        let e = Math.min(nv - 1, Math.floor(((t - va[0]) / TAU) * nv));
        while (e > 0 && t < va[e]) e--;
        while (e < nv - 1 && t >= va[e + 1]) e++;
        const inside = fx[e] * (dz - vz[e]) - fz[e] * (dx - vx[e]) > 0;
        // the nearest point of the cliff's foot, among the faces either side
        let best = Infinity, qx = 0, qz = 0, fe = e, ft = 0;
        for (let de = -2; de <= 2; de++) {
          const f = (e + de + nv) % nv, ax = vx[f], az = vz[f], ex = fx[f], ez = fz[f];
          const tt = Math.max(0, Math.min(1, ((dx - ax) * ex + (dz - az) * ez) * il[f]));
          const ox = ax + tt * ex - dx, oz = az + tt * ez - dz, d2 = ox * ox + oz * oz;
          if (d2 < best) { best = d2; qx = ox; qz = oz; fe = f; ft = tt; }
        }
        const d = Math.sqrt(best);
        let hh, LL, kind;
        if (inside) {
          // sheer, then rounding over to the top, which is a little uneven; or a ledge
          const top = d < s.lw[ft < 0.5 ? fe : (fe + 1) % nv] ? s.top - s.ld : s.top * (1 + 0.012 * tnoise((x / W) * 64, z / 16 + k * 3.3, 64, C.salt));
          hh = s.base + (top - s.base) * (s.c0 + (1 - s.c0) * Math.sqrt(Math.min(1, d / s.tw)));
          LL = s.cl[fe]; kind = 2;
        } else {
          const vb = s.vb[fe] + (s.vb[(fe + 1) % nv] - s.vb[fe]) * ft, ws = s.ws * vb;
          if (d >= ws) continue;
          const u = 1 - d / ws, g = (2 * s.base * vb * u) / ws / Math.max(d, 1e-3);
          hh = s.base * vb * u * u;
          LL = keyLight(g * qx * MESA_KX, g * qz);
          kind = 1;
        }
        if (hh > h) { h = hh; L = LL; mt = kind; si = s.id; }
      }
      const o = (row0 + j) * GX + i;
      E[o] = h; MT[o] = mt; SI[o] = si;
      Lt[o] = mt === 1 ? L + jitter(x, z, k) : L; // the floor is never seen to change tone
    }
  }
}

// A range of dunes into the height map. Their crests run back from the road, wandering, and rise
// as they go (so their slopes face the road). Left of a crest the windward slope falls away
// steeply at first, then more and more gently; right of it the slip face drops straight, down to
// where it meets the next dune's windward slope. The dunes are spaced so their slopes meet, and
// fitted to the layer's width.
function duneRows(C, R, k, row0) {
  const { GX, cw, E, Lt, jitter, r } = C, W = LAYER_W, n = R.n, dd = R.depth / n, hmax = R.top * LAYER_H;
  const [s1, ss] = C.slopes, kx = 1.4, reach = 1.6 / s1; // how far the windward slope runs, for each unit of height
  const A = [], gap = [];
  for (let tot = 0; ; ) {
    const a = hmax * (R.lo + (1 - R.lo) * r());
    if (A.length) { const g = (A[A.length - 1] / ss + a * reach) * (0.55 + 0.3 * r()); gap.push(g); tot += g; }
    A.push(a);
    const close = (a / ss + A[0] * reach) * 0.7;
    if (tot + close >= W) {
      gap.push(close);
      for (let m = 0, f = W / (tot + close); m < gap.length; m++) gap[m] *= f;
      break;
    }
  }
  // where each crest is at the back of the range, how far its front end strays, and its wander
  const M = A.length, p = new Float32Array(M), sh = new Float32Array(M), ph = new Float32Array(M);
  for (let m = 0, x = r() * W; m < M; x += gap[m++]) { p[m] = x; sh[m] = A[m] * (1.5 * r() - 1.2); ph[m] = r() * TAU; }
  // The light comes from the slopes across the dune alone, not from how its crest wanders, so
  // each slope keeps its tone all the way along.
  const L0 = keyLight(0, 0), b = new Float32Array(M);
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) / n, z = (j + 0.5) * dd;
    for (let m = 0; m < M; m++) b[m] = p[m] + sh[m] * (1 - u) * (1 - u) + 0.25 * A[m] * Math.sin(1.6 * Math.PI * u + ph[m]);
    for (let i = 0; i < GX; i++) {
      const x = i * cw;
      let h = 0, L = L0;
      for (let m = 0; m < M; m++) {
        let dx = x - b[m];
        dx -= W * Math.round(dx / W);
        let hh, sl;
        if (dx >= 0) { hh = A[m] * u - ss * dx; sl = -ss; }
        else {
          const e = Math.exp((s1 * dx) / A[m]);
          hh = A[m] * (u - 1 + e); sl = s1 * e;
        }
        if (hh <= h) continue;
        h = hh;
        L = keyLight(sl * kx, A[m] / R.depth);
      }
      const o = (row0 + j) * GX + i;
      E[o] = h;
      Lt[o] = L + 0.5 * jitter(x, z, k);
    }
  }
}

// ---------------------------------------------------------------------------
// Islands, for landLayer: islands out on the sea, the way they stand off the coasts of Okinawa
// and the Yaeyamas. In front are small, steep islets like those in Kabira Bay, wooded to the
// top; behind them, larger islands of low hills; far off, one long, high island in the haze. A
// coast is a cliff of pale limestone, undercut by the waves in a dark notch at the waterline, or
// a beach of white sand with the woods starting behind it. The sea between the islands is left
// empty, so the sky shows through down to the horizon.
// ---------------------------------------------------------------------------

// The islands of a range, one per site at most, some with an islet off one end: each a footprint
// (an ellipse, with headlands and bays and a ragged edge), how high it stands (a little higher
// toward one end: lean), which stretches of its coast are cliff and which are beach, and how
// high the cliffs stand along it.
function isleSites(C, R, k) {
  const { r, salt } = C, W = LAYER_W, hmax = R.top * LAYER_H, sw = W / R.sites, off = r() * sw, out = [];
  // a and b: half its width and depth (units); top: how high it stands
  const add = (cx, cd, a, b, top) => {
    const ks = salt + 500 + 8 * (32 * k + out.length), lob = 0.04 + 0.08 * r(), nl = 2 + Math.floor(3 * r()), f1 = r() * TAU, f2 = r() * TAU;
    // how far out the coast lies each way, for the ellipse
    const coast = (t) => 1 + lob * (0.6 * Math.sin(nl * t + f1) + 0.4 * Math.sin((2 * nl + 1) * t + f2)) + 0.05 * tnoise((t / TAU + 1) * 24, 0.5, 24, ks);
    // how much of a cliff the coast is each way (0: a beach): R.cliff of the way round, in one or
    // two stretches, tapering down into the beaches
    const m = 1 + Math.floor(2 * r()), f3 = r() * TAU, edge = Math.cos(Math.PI * R.cliff);
    const cliffK = (t) => {
      const v = Math.max(0, Math.min(1, 0.5 + 5 * (Math.sin(m * t + f3) - edge)));
      return v * v * (3 - 2 * v);
    };
    // how high the cliffs stand each way: lower in some places than others
    const hc = Math.min(R.cliffs, top * (0.2 + 0.1 * r())), f4 = r() * TAU, lean = 0.5 * (r() - 0.5);
    const cliffH = (t) => hc * (0.8 + 0.15 * Math.sin(2 * t + f4) + 0.5 * tnoise((t / TAU + 1) * 20, 1.5, 20, ks + 1));
    out.push({ cx, cd, a, b, coast, cliffK, cliffH, hc, lean, wb: R.beach, hb: 2.6, T: top - hc, p: R.p * (0.7 + 0.6 * r()), lo: R.lo, rmax: 1.05 + lob, reach: a * (1.05 + lob) });
  };
  for (let s = 0; s < R.sites; s++) {
    const r1 = r(), r2 = r(), r3 = r(), r4 = r(), r5 = r(), r6 = r(), r7 = r();
    if (r1 < R.empty) continue;
    const a = 0.5 * sw * (R.wide[0] + (R.wide[1] - R.wide[0]) * r2), b = Math.min(0.4 * R.depth, a * (0.45 + 0.4 * r3));
    const top = Math.min(hmax * (0.8 + 0.2 * r4), a * R.tall * (0.8 + 0.4 * r4));
    const cx = off + (s + 0.5) * sw + (r5 - 0.5) * Math.max(0, sw - 2 * a) * 0.8, cd = 1.1 * b + r6 * Math.max(0, R.depth - 2.2 * b);
    add(cx, cd, a, b, top);
    if (r7 < R.pair) {
      const as = a * (0.22 + 0.18 * r()), bs = as * (0.6 + 0.4 * r()), side = r() < 0.5 ? -1 : 1, gap = a * (0.05 + 0.3 * r());
      add(cx + side * (a + gap + as), Math.max(1.1 * bs, Math.min(R.depth - 1.1 * bs, cd + (r() - 0.5) * b)), as, bs, Math.min(top * (0.45 + 0.3 * r()), as * R.tall * 1.1));
    }
  }
  return out;
}

// A range of islands into the height map, and what each point is (C.IM). Inside its coast an
// island rises from the top of its cliffs, or from the back of its beach, in a dome (steep-sided
// on the islets), with knolls and saddles across it. Along a cliff, the land at its top keeps how
// high the cliff stands and the light on its face (C.CH and C.CL), for every row that might show
// the face (more of them where the coast runs back from the road). Returns the heights, and how
// far the woods have grown in from the coast at each point (vg, 0 to 1).
function isleRows(C, R, k, row0) {
  const { GX, cw, IM, CH, CL, jitter, salt } = C, W = LAYER_W, n = R.n, dd = R.depth / n;
  const list = isleSites(C, R, k), ht = new Float32Array(n * GX), vg = new Float32Array(n * GX);
  // the knolls and saddles (0 to 1), noise across the land and back from the road, so the ridges
  // between them wander; far off, the ridges are sharpened
  const relief = (x, z) => {
    let v = 0, a = 1, sum = 0;
    for (let o = 0, p = R.rises; o < 3; o++, p *= 2) {
      let t = tnoise((x / W) * p, (z / W) * p + k * 7.3 + o * 3.1, p, salt + 400 + o);
      if (o === 0 && R.sharp) t = (1 - R.sharp) * t + R.sharp * (0.42 - 1.5 * Math.abs(t));
      v += a * t; sum += a; a *= 0.45;
    }
    return Math.max(0, Math.min(1, 0.5 + 1.25 * (v / sum)));
  };
  const grow = Math.max(2, 0.6 * (R.crown ?? C.crown ?? 0)), zone = 1.5 * dd, near = [], ndx = [];
  for (let i = 0; i < GX; i++) {
    const x = i * cw;
    near.length = ndx.length = 0;
    for (const s of list) {
      let dx = x - s.cx;
      dx -= W * Math.round(dx / W);
      if (Math.abs(dx) < s.reach) { near.push(s); ndx.push(dx); }
    }
    for (let j = 0; j < n; j++) {
      const z = (j + 0.5) * dd, o = j * GX + i, og = (row0 + j) * GX + i;
      let h = 0, mt = 0, hcl = 0, din = 0, best = null, bt = 0, rl = -1;
      for (let q = 0; q < near.length; q++) {
        const s = near[q], u = ndx[q] / s.a, v = (z - s.cd) / s.b, r0 = Math.hypot(u, v);
        if (r0 >= s.rmax) continue;
        const t = Math.atan2(v, u), rc = s.coast(t);
        if (r0 >= rc) continue;
        // how far in from the coast (units), and how high the cliff stands and how far the beach reaches in here
        const ru = Math.hypot(s.a * Math.cos(t), s.b * Math.sin(t)), dco = (rc - r0) * ru;
        const kc = s.cliffK(t), wb = s.wb * (1 - kc), c = kc && s.cliffH(t) * kc;
        const rho = r0 / Math.max(1e-3, rc - wb / ru), dome = rho < 1 ? Math.pow(1 - rho * rho, s.p) : 0;
        if (rl < 0) rl = s.lo < 1 ? relief(x, z) : 1;
        const hh = c + s.hb * (1 - kc) * Math.pow(Math.min(1, dco / Math.max(wb, 1e-3)), 0.8) + s.T * dome * (1 + s.lean * u) * (s.lo + (1 - s.lo) * rl);
        if (hh > h) { h = hh; best = s; bt = t; hcl = c; din = dco - wb; mt = din < 0 ? 1 : 3; }
      }
      ht[o] = h;
      if (mt === 3) {
        vg[o] = Math.min(1, din / grow);
        // the top of a cliff that stands high enough: its face is lit by the way it looks out to
        // sea (it rises inward, steeply)
        if (hcl > 1.2 && din < zone) {
          mt = 2;
          const s = best, e = 0.01, rc = s.coast(bt), d = (s.coast(bt + e) - s.coast(bt - e)) / (2 * e), ct = Math.cos(bt), st = Math.sin(bt);
          const fx = (ct + (d * st) / rc) / s.a, fz = (st - (d * ct) / rc) / s.b, fl = Math.hypot(fx, fz) || 1;
          CH[og] = hcl;
          CL[og] = keyLight((-fx / fl) * MESA_G * MESA_KX, (-fz / fl) * MESA_G) + 0.2 * jitter(x, z, k);
        }
      }
      IM[og] = mt;
    }
  }
  return { ht, vg };
}

// ---------------------------------------------------------------------------
// A volcano, for landLayer: a stratovolcano erupting, risen out of a range of low ground. Its
// flanks are concave, steep under the summit and spreading into a broad apron at its foot, and
// gullies cut them all the way round, sharp at the bottom with broad ridges between, the way rain
// and rockfall carve a cone of ash and lava. The back of the crater's rim stands higher than the
// front, so the far wall, lit by the lava below, glows over the front rim, and the front rim is
// breached where the lava pours out. The lava runs down from the breach, finding the gullies as it
// goes and splitting in two, and from a vent lower down the flank: white and yellow from the
// vents, cooling to orange and red, with dark crust on it, and spreading where the slope eases.
// The land beside it is lit by its glow, and so is the plume of ash over the crater, from below.
// ---------------------------------------------------------------------------

// The lava's tones, from crust up to red, orange, yellow and white (the hottest three are the
// colours of the glowing cracks in the lava rocks by the road), the heat at which each shows, and
// how much each glows. GLOW_T: where the land turns from its own tones to the first band of the
// lava's glow, the second, and the crater's walls' over the lava below; GLOW_C: how far each
// band's tones go toward the colour of the glow.
const LAVA_T = [0.08, 0.26, 0.45, 0.64, 0.84];
const LAVA_C = [[72, 22, 22], [196, 46, 24], [255, 92, 32], [255, 182, 72], [255, 246, 190]];
const LAVA_E = [0, 0.45, 0.7, 0.9, 1];
const GLOW_T = [0.14, 0.34, 1];
const GLOW_C = [[0.24, [255, 80, 36]], [0.46, [255, 96, 40]], [0.7, [255, 128, 56]]];

// Builds the volcano into a range's height map (ht, its rows from the foot back), lays its lava
// on it (C.LV) and the lava's glow on the land around (C.LG), and says where the crater is.
function coneRows(C, R, k, row0, ht, CO) {
  const { GX, cw, salt, LV, LG, jitter } = C, W = LAYER_W, n = R.n, dd = R.depth / n, r = rng(salt + 400);
  const Hs = CO.top * LAYER_H, Rb = CO.foot, rc = CO.crater, NG = CO.gullies, NG2 = Math.round(NG * 2.3), NW = NG >> 2;
  // across the layer, and back from the foot of the range, far enough that the whole front of the
  // cone is in it, and the crater's far wall
  const xc = W * (0.3 + 0.2 * r()), zc = R.depth - rc - 30;
  // th: the angle round the crater, from the right, with -90° toward the road. The breach faces
  // out toward the road, give or take 35°. The rim stands higher at the back, and dips at the breach.
  const tb = -Math.PI / 2 + (r() - 0.5) * 1.2;
  const rimH = (th) => {
    const d = th - tb - TAU * Math.round((th - tb) / TAU);
    return Hs * (1 + 0.025 * Math.sin(th)) - 7 * Math.exp(-((d / 0.22) ** 2));
  };
  for (let j = 0; j < n; j++) {
    const z = (j + 0.5) * dd - zc;
    if (Math.abs(z) >= Rb) continue;
    for (let i = 0; i < GX; i++) {
      let x = i * cw - xc;
      x -= W * Math.round(x / W);
      const s = Math.hypot(x, z);
      if (s >= Rb) continue;
      const th = Math.atan2(z, x), hr = rimH(th), o = j * GX + i;
      let h;
      if (s < rc) {
        // the crater, its walls lit by the lava below
        h = hr - 14 * (1 - (s / rc) ** 2);
        LG[(row0 + j) * GX + i] = GLOW_T[2] + 0.1;
      } else {
        // concave flanks, cut by gullies from a little below the rim, deepest halfway down and
        // fading out over the apron; they wander as they go, and more branch off lower down
        const sr = s / Rb, env = sstep(0.1, 0.42, sr) * (1 - 0.65 * sstep(0.55, 1, sr));
        h = hr * Math.pow((Rb - s) / (Rb - rc), 1.75);
        if (env > 0) {
          const a = th / TAU, w = 0.35 * tnoise(a * NW, sr * 1.4, NW, salt + 412);
          const n1 = tnoise(a * NG + w, sr * 2.2, NG, salt + 410), n2 = tnoise(a * NG2 + 2.3 * w, sr * 4.4, NG2, salt + 411);
          h = Math.max(0, h + CO.cut * env * (1.6 * Math.abs(n1) - 0.45 + (sr * (1.6 * Math.abs(n2) - 0.45)) / 1.4));
        }
      }
      // the low ground around its foot, buried higher up
      ht[o] = h + ht[o] * (1 - sstep(0, 0.45 * Hs, h));
    }
  }

  // The lava: its heat laid along each flow, hottest down the middle.
  const hAt = (x, z) => {
    const fz = Math.min(n - 1.001, Math.max(0, z / dd - 0.5)), j0 = Math.floor(fz), az = fz - j0;
    const fx = x / cw, f0 = Math.floor(fx), ax = fx - f0, i0 = ((f0 % GX) + GX) % GX, i1 = (i0 + 1) % GX, a = j0 * GX, b = a + GX;
    const h0 = ht[a + i0] + (ht[a + i1] - ht[a + i0]) * ax, h1 = ht[b + i0] + (ht[b + i1] - ht[b + i0]) * ax;
    return h0 + (h1 - h0) * az;
  };
  const splat = (x, z, w, v) => {
    const j0 = Math.max(0, Math.ceil((z - w) / dd - 0.5)), j1 = Math.min(n - 1, Math.floor((z + w) / dd - 0.5));
    for (let j = j0; j <= j1; j++) {
      const dz = (j + 0.5) * dd - z, hw = Math.sqrt(Math.max(0, w * w - dz * dz));
      for (let i = Math.ceil((x - hw) / cw); i <= Math.floor((x + hw) / cw); i++) {
        const t = v * (1 - (0.75 * ((i * cw - x) ** 2 + dz * dz)) / (w * w)), o = (row0 + j) * GX + (((i % GX) + GX) % GX);
        if (t > LV[o]) LV[o] = t;
      }
    }
  };
  // A flow from (x, z), setting out in direction (dx, dz): it keeps going the way it was, turning
  // down the slope (by steer each step, once it's gone hold units), so it finds the gullies. It
  // cools from heat v0 to v1 over its length (units), spreads where the slope eases and at its toe,
  // and dark crust drifts on it in places. fork: how far down a branch splits off, how far it
  // turns, and its length and heat at its toe; the branch spills over into the next gully before
  // it turns down the slope, and then turns more slowly, so it spreads away from the flow.
  const flow = (x, z, dx, dz, len, v0, v1, w0, fork, steer = 0.2, hold = 0) => {
    const cs = salt + 420 + Math.round(x);
    for (let d = 0; d <= len; d += 1.5) {
      const p = d / len, gx = (hAt(x + 2, z) - hAt(x - 2, z)) / 4, gz = (hAt(x, z + 2) - hAt(x, z - 2)) / 4, gl = Math.hypot(gx, gz) + 1e-6;
      const st = d < hold ? 0 : steer;
      dx += (-gx / gl - dx) * st;
      dz += (-gz / gl - dz) * st;
      const dl = Math.hypot(dx, dz);
      dx /= dl;
      dz /= dl;
      const wide = (1 + 1.3 * (1 - Math.min(1, gl / 0.8)) + 1.2 * sstep(0.8, 1, p)) * (1 + 0.2 * tnoise(d / 14, 0.5, 1 << 16, cs));
      const crust = p > 0.15 && tnoise(d / 10, 1.5, 1 << 16, cs + 1) > 0.18 ? 0.55 : 1;
      splat(x, z, w0 * wide, (v0 + (v1 - v0) * p) * crust);
      if (fork && d < fork.at && d + 1.5 >= fork.at) {
        const c = Math.cos(fork.turn), sn = Math.sin(fork.turn);
        flow(x, z, dx * c - dz * sn, dx * sn + dz * c, fork.len, v0 + (v1 - v0) * p, fork.v1, w0 * 0.8, null, 0.05, 16);
      }
      x += dx * 1.5;
      z += dz * 1.5;
      if (z < dd || z > R.depth - dd) break;
    }
  };
  // over the breach and down the flank, splitting partway down
  const len = 0.75 * Rb;
  flow(xc + rc * Math.cos(tb), zc + rc * Math.sin(tb), Math.cos(tb), Math.sin(tb), len, 1, 0.3, 2.6, {
    at: len * (0.35 + 0.15 * r()), turn: (r() < 0.5 ? -1 : 1) * (0.55 + 0.3 * r()), len: len * 0.42, v1: 0.28,
  });
  // and from a vent lower down the flank, off to one side
  const tv = tb + (r() < 0.5 ? -1 : 1) * (0.55 + 0.35 * r()), sv = Rb * (0.36 + 0.1 * r());
  flow(xc + sv * Math.cos(tv), zc + sv * Math.sin(tv), Math.cos(tv), Math.sin(tv), 0.4 * Rb, 0.92, 0.3, 2.2, null);

  // The land around the lava, lit by its glow: the heat of the lava spread out over the land
  // around it, with a ragged edge.
  const N = n * GX, A = new Float32Array(N), B = new Float32Array(N), rx = Math.max(1, Math.round(9 / cw)), rz = Math.max(1, Math.round(9 / dd));
  for (let o = 0; o < N; o++) { const v = LV[row0 * GX + o]; A[o] = v > LAVA_T[1] ? v : 0; }
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < n; j++) {
      const a = j * GX;
      let s = 0;
      for (let i = -rx; i <= rx; i++) s += A[a + ((i + GX) % GX)];
      for (let i = 0; i < GX; i++) {
        B[a + i] = s / (2 * rx + 1);
        s += A[a + ((i + rx + 1) % GX)] - A[a + ((i - rx + GX) % GX)];
      }
    }
    for (let i = 0; i < GX; i++) {
      let s = 0;
      for (let j = -rz; j <= rz; j++) s += B[Math.max(0, Math.min(n - 1, j)) * GX + i];
      for (let j = 0; j < n; j++) {
        A[j * GX + i] = s / (2 * rz + 1);
        s += B[Math.min(n - 1, j + rz + 1) * GX + i] - B[Math.max(0, j - rz) * GX + i];
      }
    }
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < GX; i++) {
      const o = j * GX + i, og = (row0 + j) * GX + i;
      if (A[o] > 0.01) LG[og] = Math.max(LG[og], 3.2 * A[o] + 0.8 * jitter(i * cw, j * dd, k + 7));
    }
  return { x: xc, h: Hs, k };
}

// The plume of ash from the crater, for landLayer: billows rising from it, bending over in the
// wind and spreading as they drift off, in three flat tones the way anime paints smoke: lit from
// below by the glow in the crater (orange over it, dull red farther off), a reddish grey a little
// lighter than the night sky, and dark along the top. It's drawn behind the land, which hides its
// foot in the crater, and it stays below the top of the layer.
function ashPlume(g, vent, S, salt, fog, haze) {
  const PW = g.canvas.width, PH = g.canvas.height, W = LAYER_W, [pc, pg] = canvas(PW, PH, true), r = rng(salt + 450), bills = [];
  // The column rises from inside the crater, leaning over more and more as it goes; it comes in
  // puffs, so it swells and narrows along its length.
  const TOP = LAYER_H - 6, reach = 230, ph = r() * TAU;
  for (let b = 0, NB = 30; b < NB; b++) {
    const t = (b + 0.5 + 0.5 * (r() - 0.5)) / NB, puff = 1 + 0.28 * Math.sin(TAU * 2.6 * t + ph);
    const rad = (3.5 + 12 * t ** 0.6) * puff * (0.8 + 0.4 * r());
    const x = vent.x + reach * t ** 2.3, h = vent.h - 2 + 33 * (1 - (1 - t) ** 2.6);
    // more billows across it as it spreads, scattered up and down it
    for (let m = 0, nm = t < 0.2 ? 1 : 2; m < nm; m++) {
      const rr = rad * (m ? 0.5 + 0.3 * r() : 1), y = h + (m ? (r() < 0.6 ? 1 : -1) * (0.4 + 0.3 * r()) * rad : (r() - 0.5) * 0.3 * rad);
      bills.push([x + (r() - 0.5) * 0.8 * rad, Math.min(y, TOP - 1.24 * rr), rr, t]);
    }
  }
  const fill = (c) => { const m = mixRgb(c, fog, haze); pg.fillStyle = `rgb(${m[0]},${m[1]},${m[2]})`; };
  const disc = (x, h, rad) => {
    for (const ox of [-W, 0, W]) {
      if (x + ox + rad < 0 || x + ox - rad > W) continue;
      pg.beginPath();
      pg.arc((x + ox) * S, PH - h * S, rad * S, 0, TAU);
      pg.fill();
    }
  };
  // each tone over the last, a little higher and smaller, so the lit one shows along the bottom of
  // the plume (more of it over the crater, where the glow is brightest) and the dark one along its
  // top; the billows nearer the crater in front
  const tones = [
    [0, 1, (t) => (t < 0.3 ? mixRgb([255, 140, 70], [210, 64, 40], t / 0.3) : mixRgb([210, 64, 40], [104, 34, 36], (t - 0.3) / 0.7))],
    [0.3, 0.94, (t) => mixRgb([40, 14, 20], [36, 14, 22], t)],
    [0.18, 0.86, (t) => mixRgb([96, 38, 40], [76, 30, 38], t)],
  ];
  for (const [up, k, col] of tones)
    for (let b = bills.length - 1; b >= 0; b--) {
      const [x, h, rad, t] = bills[b], lift = up * (1 + 1.6 * Math.max(0, 1 - t / 0.25));
      fill(col(t));
      disc(x, h + lift * rad, k * rad);
    }
  // thinning as it drifts off
  pg.globalCompositeOperation = 'destination-in';
  const f = pg.createLinearGradient((vent.x + 0.3 * reach) * S, 0, (vent.x + reach) * S, 0);
  f.addColorStop(0, '#000');
  f.addColorStop(1, 'rgba(0,0,0,0)');
  pg.fillStyle = f;
  pg.fillRect(0, 0, PW, PH);
  g.save();
  g.globalCompositeOperation = 'destination-over';
  g.drawImage(pc, 0, 0);
  g.restore();
}

// A layer's light (EM: red, green and blue summed over blocks of 4 by 4 pixels, BW by BH of
// them) blurred by three passes of a box rb blocks either side and added to the layer, gain
// times as bright: the bloom of the lava (lavaGlow) and of the city's lights (cityLayer).
function emGlow(g, EM, BW, BH, S, rb, gain) {
  const nb = 2 * rb + 1, tmp = new Float32Array(EM.length);
  for (let pass = 0; pass < 3; pass++) {
    // across, wrapping round, since the layer tiles
    for (let y = 0; y < BH; y++)
      for (let ch = 0; ch < 3; ch++) {
        const a = y * BW;
        let s = 0;
        for (let x = -rb; x <= rb; x++) s += EM[(a + ((x + BW) % BW)) * 3 + ch];
        for (let x = 0; x < BW; x++) {
          tmp[(a + x) * 3 + ch] = s / nb;
          s += EM[(a + ((x + rb + 1) % BW)) * 3 + ch] - EM[(a + ((x - rb + BW) % BW)) * 3 + ch];
        }
      }
    // and down
    for (let x = 0; x < BW; x++)
      for (let ch = 0; ch < 3; ch++) {
        let s = 0;
        for (let y = -rb; y <= rb; y++) s += tmp[(Math.max(0, Math.min(BH - 1, y)) * BW + x) * 3 + ch];
        for (let y = 0; y < BH; y++) {
          EM[(y * BW + x) * 3 + ch] = s / nb;
          s += tmp[(Math.min(BH - 1, y + rb + 1) * BW + x) * 3 + ch] - tmp[(Math.max(0, y - rb) * BW + x) * 3 + ch];
        }
      }
  }
  // As an image, a column wider at each side, wrapped round so the tiles join once it's scaled
  // up: its colour is the light's, and its alpha how bright it is, fading out at the top.
  const [bc, bg] = canvas(BW + 2, BH, true), im = bg.createImageData(BW + 2, BH), D = im.data;
  for (let y = 0; y < BH; y++) {
    const fade = Math.min(1, (y * 4) / (12 * S));
    for (let x = 0; x < BW + 2; x++) {
      const s = (y * BW + ((x + BW - 1) % BW)) * 3, d = (y * (BW + 2) + x) * 4;
      const cr = EM[s] * gain, cg = EM[s + 1] * gain, cb = EM[s + 2] * gain, m = Math.max(cr, cg, cb);
      if (m < 0.5) continue;
      D[d] = (cr * 255) / m;
      D[d + 1] = (cg * 255) / m;
      D[d + 2] = (cb * 255) / m;
      D[d + 3] = Math.min(255, m) * fade;
    }
  }
  bg.putImageData(im, 0, 0);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.drawImage(bc, -4, 0, (BW + 2) * 4, BH * 4);
  g.restore();
}

// The lava's glow, for landLayer: its light (EM, summed over blocks of 4 by 4 pixels of the
// layer, BW by BH of them) blurred and added to the layer, and a wider glow over the crater,
// lighting the foot of the plume.
function lavaGlow(g, EM, BW, BH, S, vent) {
  const PW = g.canvas.width, PH = g.canvas.height;
  emGlow(g, EM, BW, BH, S, Math.max(1, Math.round(1.5 * S)), 2.4);
  g.save();
  g.globalCompositeOperation = 'lighter';
  // the glow over the crater (and a tile over each way, so the tiles join)
  for (const ox of [-PW, 0, PW]) {
    const cx = vent.x * S + ox, cy = PH - (vent.h + 6) * S, rr = 46 * S;
    if (cx + rr < 0 || cx - rr > PW) continue;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
    gr.addColorStop(0, 'rgba(255,96,36,0.3)');
    gr.addColorStop(0.4, 'rgba(255,72,30,0.12)');
    gr.addColorStop(1, 'rgba(255,60,30,0)');
    g.fillStyle = gr;
    g.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr);
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// The city at night (Neon City's layers), painted the way anime backgrounds paint a skyline after
// dark: rows of buildings one behind another, each square-on in flat tones of the region's colour,
// the side face turned to the nearest vanishing point a step lighter if it faces KEY and a step
// darker if not, the sky's glow along the tops and the city's pink down the right-hand edges.
// Windows go floor by floor and bay by bay, dark glass or lit in the warm and cool lights of homes,
// hotels and offices (an office lights a floor at a time, in runs of windows), with the shops along
// the foot lit most of the way and here and there the region's neon. The taller towers step back
// as they rise, and the roofs carry plant rooms, tanks and masts, signs in katakana, and the red
// lights that mark tall buildings at night. Every light blooms (emGlow), and the farther rows and
// the foot of each sink into the haze of the horizon. Everything repeats every LAYER_W, so the
// tiles join without a seam.
// ---------------------------------------------------------------------------

// Kinds of building, in metres: floor, the height of a floor; wy, where its windows start and end
// up it (fractions of the floor); bay, how far apart they are across, and wx, where in the bay a
// window starts and ends; balcony, how much of a floor the parapet of a balcony hides; run, how
// many windows an office lights together; lit, how many of its windows are lit, from a building
// with few to one with most; lights, which lights (CITY_GLOW's) and how many of each. glass: a
// curtain wall, dimly lit, and crowned with neon now and then.
const CITY_KINDS = {
  office: { floor: 4, wy: [0.3, 0.86], bay: 1.9, wx: [0.1, 1], run: 4, lit: [0.3, 0.75], lights: [[3, 6], [4, 2], [5, 1.5], [0, 1.2]] },
  flats: { floor: 3, wy: [0.3, 0.8], bay: 3.6, wx: [0.18, 0.82], balcony: 0.26, lit: [0.28, 0.55], lights: [[0, 5], [1, 1], [2, 2.5], [8, 1.2], [3, 1], [7, 0.5], [6, 0.4]] },
  hotel: { floor: 3.1, wy: [0.32, 0.78], bay: 2.4, wx: [0.24, 0.76], lit: [0.5, 0.8], lights: [[0, 5], [1, 1], [2, 3], [6, 0.5]] },
  glass: { floor: 4.2, wy: [0.1, 1], bay: 1.6, wx: [0.14, 1], glass: true, lit: [0.12, 0.35], lights: [[5, 3], [3, 1]] },
  old: { floor: 3.3, wy: [0.3, 0.76], bay: 2.8, wx: [0.24, 0.76], lit: [0.06, 0.2], lights: [[0, 2], [2, 1], [3, 1], [5, 1]] },
};
// The lights in the windows, from LIGHTS: warm, bright and through curtains; cool, bright and dim;
// pink, violet and a television's blue; then the region's neon, and paler. How brightly each
// blooms, and the lights of the shops along the foot.
const CITY_GLOW = [0.5, 0.65, 0.35, 0.45, 0.6, 0.28, 0.6, 0.5, 0.45, 1.2, 1.5];
const SHOP_LIGHTS = [[1, 3], [4, 2], [9, 1], [6, 1]];
// Signs: the words (nothing that names a business), the colours of a neon sign's tubes (null: the
// region's neon) and of a lit panel.
const ROOF_WORDS = ['ホテル', 'カラオケ', 'ゲーム', 'ラーメン', 'モール', 'ドリーム'];
const BLADE_WORDS = ['カラオケ', 'ホテル', 'ゲーム', 'ラーメン', 'スナック', 'バー'];
const SIGN_TUBES = [null, null, '#ff3c5a', '#ffd84a', '#59ffb0', '#ffffff'];
const SIGN_PANELS = ['#f6f2ff', '#ffe27a'];

// Each layer's rows of buildings, back first: D, how far off the row is (units: it sets how far a
// side face recedes); m, how many metres a unit is there; h, how tall its buildings stand (a
// fraction of LAYER_H, from the lowest to the highest); w and gap, how wide they are and the gaps
// between them (units); haze, as for LAND; kinds, how many of each kind of building. mist: as for
// LAND. glow: how brightly the lights bloom (the far layer's windows are smaller and closer
// together, so it takes less).
const CITY = {
  far: {
    rows: [
      { D: 1600, m: 1.45, h: [0.34, 0.95], w: [18, 40], gap: [0, 40], haze: 0.42, kinds: { glass: 4, office: 4, hotel: 1, flats: 1 } },
      { D: 1200, m: 1.25, h: [0.2, 0.6], w: [16, 38], gap: [0, 16], haze: 0.22, kinds: { office: 4, flats: 3, hotel: 2, glass: 1 } },
      { D: 900, m: 1.1, h: [0.1, 0.34], w: [14, 34], gap: [0, 5], haze: 0.07, kinds: { flats: 4, office: 3, hotel: 1, old: 2 } },
    ],
    mist: [0.5, 0.55],
    glow: 1.4,
  },
  near: {
    rows: [
      { D: 600, m: 0.42, h: [0.32, 0.86], w: [34, 76], gap: [4, 44], haze: 0.12, kinds: { office: 4, flats: 3, hotel: 2, glass: 1 } },
      { D: 480, m: 0.36, h: [0.16, 0.5], w: [30, 70], gap: [26, 96], haze: 0.03, kinds: { flats: 4, office: 2, hotel: 1, old: 2 } },
    ],
    mist: [0.4, 0.42],
    glow: 1.7,
  },
};

// How much of the stretch a..b (a < b) a row of windows w wide, every p from o, covers.
const winPulse = (x, p, o, w) => {
  const n = Math.floor((x - o) / p);
  return n * w + Math.min(w, Math.max(0, x - o - n * p));
};
const winCover = (a, b, p, o, w) => (winPulse(b, p, o, w) - winPulse(a, p, o, w)) / (b - a);
// How far the point (x, y) is from the stroke a..b.
const segDist = (x, y, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};

function cityLayer(spec, seed, theme = LAND_THEME, near = false) {
  const W = LAYER_W, H = LAYER_H, S = RES * (near ? 0.5 : 1);
  const PW = Math.round(W * S), PH = Math.round(H * S);
  const u1 = RES / S; // units in a pixel of the screen, for the fine lines
  const salt = Math.imul(seed, 7919) + 303, r = rng(salt);
  const CF = CITY[near ? 'near' : 'far'], wet = theme.rain ? 0.14 : 0;
  const rows = CF.rows.map((R) => ({ ...R, haze: R.haze + wet }));
  const fog = theme.rgb.fog, rimC = theme.rgb.rim, base = hex(spec.color), neon = hex(spec.lit || '#ffffff');
  const pick = (list) => {
    let t = r() * list.reduce((a, e) => a + e[1], 0);
    for (const e of list) if ((t -= e[1]) < 0) return e[0];
    return list[list.length - 1][0];
  };
  const range = ([a, b]) => a + (b - a) * r();
  const cop = 0.6 * u1; // the coping along a roof

  // Lay each row out from a random start, round the layer and back to it: buildings and the gaps
  // between them, stretched a little to fit. Each building's side faces recede to the vanishing
  // point nearest it: one at VP and one every W / 2 on.
  const VP = r() * (W / 2), blds = [];
  rows.forEach((R, k) => {
    const list = [];
    let x = 0;
    while (x < W) {
      const kn = pick(Object.entries(R.kinds)), w = range(R.w) * (kn === 'hotel' ? 0.65 : 1);
      const gap = R.gap[0] + (R.gap[1] - R.gap[0]) * Math.pow(r(), 1.6);
      list.push([kn, w, gap]);
      x += w + gap;
    }
    const [, lw, lg] = list[list.length - 1];
    if (list.length > 1 && x - W > (lw + lg) / 2) { list.pop(); x -= lw + lg; }
    const fit = W / x;
    let bx = r() * W;
    for (const [kn, w, gap] of list) {
      blds.push(building(k, R, kn, bx, bx + w * fit));
      bx += (w + gap) * fit;
    }
  });

  function building(k, R, kn, x0, x1) {
    const K = CITY_KINDS[kn], m = R.m, fl = K.floor / m, bay = K.bay / m, w = x1 - x0;
    const wx0 = K.wx[0], ww = (K.wx[1] - wx0) * bay;
    // How tall: the towers stand together in districts, a few across the layer, and now and then
    // one stands out at the back.
    const xm = (x0 + x1) / 2, xw = ((xm % W) + W) % W;
    const dn = 0.5 + 0.8 * tnoise((xw / W) * 3, k * 7.31, 3, salt + 11 + k);
    let t = Math.max(0, Math.min(1, 0.12 + dn * (0.35 + 0.75 * r())));
    if (k === 0 && r() < 0.06) t = 1;
    const nFl = Math.max(3, Math.round(((R.h[0] + (R.h[1] - R.h[0]) * t) * H) / fl));
    const par = range([0.8, 1.6]) / m, h = nFl * fl + par;
    // the windows across, as many as fit inside a border, and centred
    const nCol = Math.max(1, Math.floor((w - (2 * range([0.8, 2])) / m - ww) / bay) + 1);
    const colO = xm - ((nCol - 1) * bay + ww) / 2 - wx0 * bay, edge = colO + wx0 * bay - x0;
    // Tall ones step back as they rise, once or twice, to a narrower tier over the middle or flush
    // with one side, and some tops are cut on a slant (sl: how steeply, from the high corner sx).
    const tiers = [{ x0, x1, ia: 0, ib: nCol, base: 0, top: h, sl: 0, sx: 0 }];
    if (h > 0.45 * H && r() < 0.6) {
      for (const f of r() < 0.4 ? [range([0.55, 0.7]), range([0.8, 0.9])] : [range([0.7, 0.88])]) {
        const lo = tiers[tiers.length - 1], nc = lo.ib - lo.ia, nt = Math.max(2, Math.round(nc * range([0.55, 0.85])));
        if (nt >= nc) break;
        const al = r(), ia = lo.ia + (al < 0.4 ? Math.round((nc - nt) / 2) : al < 0.7 ? 0 : nc - nt);
        lo.top = Math.round(nFl * f) * fl + par;
        const tx0 = colO + ia * bay + wx0 * bay - edge;
        tiers.push({ x0: tx0, x1: tx0 + (nt - 1) * bay + ww + 2 * edge, ia, ib: ia + nt, base: lo.top, top: h, sl: 0, sx: 0 });
      }
    }
    const T = tiers[tiers.length - 1], tw = T.x1 - T.x0;
    if ((kn === 'glass' || kn === 'office') && h > 0.45 * H && r() < 0.2) {
      T.sl = Math.min(range([0.15, 0.4]), (0.6 * (T.top - T.base)) / tw);
      T.sx = r() < 0.5 ? T.x0 : T.x1;
    }
    const topAt = (x) => T.top - T.sl * Math.abs(x - T.sx);

    // Its tones: the region's colour, a little different from one building to the next.
    const [hh, ss, ll] = rgb2hsl(base);
    let face = hsl2rgb([hh + (r() - 0.5) * 0.05, Math.min(1, ss * range([0.7, 1.15])), Math.min(0.85, ll * range([0.9, 1.5]))]);
    if (kn === 'old') face = face.map((v) => v * 0.88);
    const lit = mixRgb(face, [190, 178, 236], 0.16), sky = mixRgb(lit, [184, 118, 220], 0.36);
    const tn = { face, lit, sky, shade: coolRgb(face.map((v) => v * 0.76), 0.6), bal: mixRgb(face, [190, 178, 236], 0.12), glass: mixRgb(face.map((v) => v * 0.7), [24, 26, 66], 0.45) };
    // a curtain wall: the mullions catch the sky, and the glass between is deep blue
    if (K.glass) {
      tn.glass = mixRgb(face, [30, 38, 92], 0.5);
      tn.face = mixRgb(face, sky, 0.2);
    }

    // Which windows are lit, and by what (CITY_GLOW's order; -1, dark): the shops along the foot
    // most of the way, an office a floor at a time, in runs of windows, and anything else window
    // by window. Some curtain walls are crowned with neon, in a band or in fins.
    const litP = range(K.lit), tab = new Int8Array(nFl * nCol).fill(-1);
    for (let j = 0; j < nFl; j++) {
      if (j === 0 && r() < 0.6) {
        const q = pick(SHOP_LIGHTS);
        for (let i = 0; i < nCol; i++) if (r() < 0.8) tab[i] = q;
      } else if (K.run) {
        const on = r() < litP, q = pick(K.lights);
        for (let i0 = -Math.floor(r() * K.run); i0 < nCol; i0 += K.run)
          if (r() < (on ? 0.86 : 0.05)) for (let i = Math.max(0, i0); i < Math.min(nCol, i0 + K.run); i++) tab[j * nCol + i] = q;
      } else for (let i = 0; i < nCol; i++) if (r() < litP) tab[j * nCol + i] = pick(K.lights);
    }
    if (K.glass && r() < 0.45) {
      const fins = r() < 0.5, q = r() < 0.5 ? 9 : 10;
      for (let j = Math.max(0, nFl - (fins ? 3 : 1 + Math.floor(r() * 2))); j < nFl; j++)
        for (let i = T.ia; i < T.ib; i++) if (!fins || (i - T.ia) % 2 === 0) tab[j * nCol + i] = q;
    }

    // The side face: how deep the building is, and its windows, lit floor by floor as the front is.
    const vp = VP + Math.round((xm - VP) / (W / 2)) * (W / 2), sd = xm < vp ? 1 : -1;
    const depth = w * range([0.6, 1.2]);
    const nSide = Math.max(1, Math.floor((depth - 2 * edge - ww) / bay) + 1);
    const sO = (depth - ((nSide - 1) * bay + ww)) / 2 - wx0 * bay;
    const sTab = new Int8Array(nFl * nSide).fill(-1);
    for (let j = 0; j < nFl; j++) for (let i = 0; i < nSide; i++) sTab[j * nSide + i] = tab[j * nCol + ((i * 5 + j * 3) % nCol)];

    // On the roof: a plant room and tanks, a mast, a sign on legs.
    const roof = [], signs = [], blades = [], leds = [], bc = [];
    if (!T.sl) {
      if (r() < 0.6) {
        const pw = tw * range([0.25, 0.55]), p0 = T.x0 + (tw - pw) * r();
        roof.push([p0, h - 0.5, p0 + pw, h + range([2.5, 5.5]) / m, 0.86]);
      }
      if (r() < 0.4)
        for (let n = r() < 0.5 ? 2 : 1; n > 0; n--) {
          const kw = range([1.8, 3.6]) / m, k0 = T.x0 + (tw - kw) * r();
          roof.push([k0, h - 0.5, k0 + kw, h + range([2, 3.5]) / m, 0.7]);
        }
    }
    let mast = null;
    if (r() < (h > 0.45 * H ? 0.3 : 0.15)) {
      const mx = T.x0 + tw * range([0.3, 0.7]);
      mast = { x: mx, top: topAt(mx) + range([8, h > 0.45 * H ? 36 : 16]) / m, w: Math.max(0.5 / m, 0.5 * u1) };
    }
    const hm = h * m;
    const signOf = (word, down, x0s, y0s, sw, sh) => {
      const KS = kanaStrokes(word, down), s = Math.min((sw * 0.8) / KS.w, (sh * (down ? 0.86 : 0.7)) / KS.h);
      const neonS = r() < 0.6, tube = SIGN_TUBES[Math.floor(r() * SIGN_TUBES.length)];
      return {
        x0: x0s, x1: x0s + sw, y0: y0s, y1: y0s + sh, K: KS, s, tx: x0s + (sw - KS.w * s) / 2, ty: y0s + (sh + KS.h * s) / 2,
        hw: Math.max(0.075 * s, 0.4 * u1), neon: neonS,
        panel: neonS ? face.map((v) => v * 0.5) : hex(SIGN_PANELS[Math.floor(r() * SIGN_PANELS.length)]),
        ink: neonS ? (tube ? hex(tube) : neon) : hex(CAR.ink),
      };
    };
    if (!T.sl && hm > 20 && hm < 120 && tw * m > 12 && r() < 0.25) {
      const word = ROOF_WORDS[Math.floor(r() * ROOF_WORDS.length)], sh = range([5, 8]) / m, leg = range([1.2, 2.6]) / m;
      const sw = Math.min(tw * 0.96, kanaStrokes(word, false).w * sh * 0.7 + sh * 0.5), sx0 = T.x0 + (tw - sw) * range([0.2, 0.8]);
      const sg = signOf(word, false, sx0, h + leg, sw, sh);
      sg.legs = [sx0 + sw * 0.15, sx0 + sw * 0.85].map((lx) => [lx, h - 0.5, h + leg + 0.2]);
      signs.push(sg);
    }
    // the near layer's blade signs down the fronts
    if (near && nFl > 4 && r() < 0.35) {
      const word = BLADE_WORDS[Math.floor(r() * BLADE_WORDS.length)], bw = range([2.4, 3.2]) / m;
      const bh = Math.min(range([7, 12]) / m, h * 0.6), left = r() < 0.5, ins = range([0.3, 1.2]) / m;
      blades.push(signOf(word, true, left ? x0 + ins : x1 - ins - bw, fl * (1 + Math.floor(r() * 2)) + 0.3 / m, bw, bh));
    }
    // neon down the corners of some curtain walls
    if (K.glass && r() < 0.35) {
      const len = range([0.5, 1]);
      for (const Tq of tiers) {
        const y0 = Tq === tiers[0] ? Tq.top * (1 - len) : Tq.base;
        for (const x of [Tq.x0 + 0.5 * u1, Tq.x1 - 0.5 * u1]) leds.push([x, y0, Tq === T ? topAt(x) : Tq.top]);
      }
    }
    // The red lights of a building 60 m tall or more: at the corners of its top (or one, on a
    // narrow top) and on top of a mast; on one of 150 m or more, every 45 m or less down it too.
    if (hm >= 60) {
      if (tw > 6 * u1) bc.push([T.x0 + 0.6 * u1, topAt(T.x0)], [T.x1 - 0.6 * u1, topAt(T.x1)]);
      else bc.push([(T.x0 + T.x1) / 2, T.top]);
      if (hm >= 150) {
        const n = Math.ceil(hm / 45);
        for (let q = 1; q < n && h * (1 - q / n) * m >= 40; q++) {
          const y = h * (1 - q / n), Ty = tiers.reduce((a, Tq) => (Tq.base <= y ? Tq : a), tiers[0]);
          bc.push([Ty.x0 + 0.6 * u1, y], [Ty.x1 - 0.6 * u1, y]);
        }
      }
    }
    if (mast && mast.top * m >= 60) bc.push([mast.x, mast.top]);
    return { k, K, fl, bay, ww, nFl, nCol, colO, h, tiers, tn, tab, sd, vp, depth, D: R.D, nSide, sO, sTab, roof, mast, signs, blades, leds, bc };
  }

  // The canvas, and how much of each building's row shows over each pixel (OWN, for the rim light:
  // the row's number from 1, the nearest highest, or 0 for none).
  const [c, g] = canvas(PW, PH, true);
  const img = g.createImageData(PW, PH), D = img.data, OWN = new Uint8Array(PW * PH);
  // the lights, summed over blocks of 4 by 4 pixels, for the bloom (emGlow)
  const BW = PW >> 2, BH = Math.ceil(PH / 4), EM = new Float32Array(BW * BH * 3);
  // The haze: each row's, thickening down to the foot of the layer. The lights shine through it,
  // taking half as much: LP is the window lights, in the haze at each height of each row.
  const mist = new Float32Array(PH), mistH = CF.mist[0] * PH, mistA = CF.mist[1] + wet;
  for (let y = 0; y < PH; y++) { const t = Math.max(0, (y + 0.5 - (PH - mistH)) / mistH); mist[y] = mistA * t * t; }
  const FH = rows.map((R) => Float32Array.from(mist, (v) => R.haze + (1 - R.haze) * v));
  const PALC = [LIGHTS.warm[0], LIGHTS.warm[1], LIGHTS.warm[2], LIGHTS.cool[0], LIGHTS.cool[1], LIGHTS.cool[2], LIGHTS.pink[0], LIGHTS.violet[0], LIGHTS.tv[0]].map(hex).concat([neon, mixRgb(neon, WHITE, 0.5)]);
  const NP = PALC.length * 3;
  const LP = FH.map((fh) => {
    const a = new Float32Array(PH * NP);
    for (let py = 0; py < PH; py++) PALC.forEach((cl, q) => { for (let ch = 0; ch < 3; ch++) a[py * NP + q * 3 + ch] = cl[ch] + (fog[ch] - cl[ch]) * fh[py] * 0.5; });
    return a;
  });

  // Lay a colour over pixel (px, py) with coverage a, for row own (0: leave OWN be), glowing e.
  const put = (px, py, cr, cg, cb, a, own, e) => {
    const i = py * PW + px, d = i * 4;
    if (a >= 0.996) {
      D[d] = cr; D[d + 1] = cg; D[d + 2] = cb; D[d + 3] = 255;
    } else {
      const da = D[d + 3] / 255, oa = a + da * (1 - a), ka = a / oa, kd = 1 - ka;
      D[d] = cr * ka + D[d] * kd; D[d + 1] = cg * ka + D[d + 1] * kd; D[d + 2] = cb * ka + D[d + 2] * kd; D[d + 3] = oa * 255;
    }
    if (own && a > 0.5) OWN[i] = own;
    if (e > 0) {
      const b = ((py >> 2) * BW + (px >> 2)) * 3;
      e *= a / 16;
      EM[b] += cr * e; EM[b + 1] += cg * e; EM[b + 2] += cb * e;
    }
  };

  // A box (units), in colour col, in the haze of row k (hz times as thick), with a coping in kc
  // along its top, glowing e.
  function box(ox, x0, y0, x1, y1, col, k, own, kc, e = 0, hz = 1) {
    const px0 = Math.max(0, Math.floor((x0 + ox) * S)), px1 = Math.min(PW, Math.ceil((x1 + ox) * S));
    const py0 = Math.max(0, Math.floor(PH - y1 * S)), py1 = Math.min(PH, Math.ceil(PH - y0 * S));
    for (let py = py0; py < py1; py++) {
      const yt = (PH - py) / S, yb = yt - 1 / S, ay = Math.min(1, (Math.min(yt, y1) - Math.max(yb, y0)) * S);
      if (ay <= 0) continue;
      const f = FH[k][py] * hz;
      let cr = col[0] + (fog[0] - col[0]) * f, cg = col[1] + (fog[1] - col[1]) * f, cb = col[2] + (fog[2] - col[2]) * f;
      const ck = kc ? (Math.min(yt, y1) - Math.max(yb, y1 - cop)) * S : 0;
      if (ck > 0) {
        cr += (kc[0] + (fog[0] - kc[0]) * f - cr) * ck; cg += (kc[1] + (fog[1] - kc[1]) * f - cg) * ck; cb += (kc[2] + (fog[2] - kc[2]) * f - cb) * ck;
      }
      for (let px = px0; px < px1; px++) {
        const ax = Math.min(1, (Math.min((px + 1) / S - ox, x1) - Math.max(px / S - ox, x0)) * S);
        if (ax > 0) put(px, py, cr, cg, cb, ax * ay, own, e);
      }
    }
  }

  // A building's front, a tier at a time: the face, its windows (and on flats the balconies'
  // parapets), and the coping along the top. A column at a time, first: how much of each pixel the
  // tier covers across (AX), which window it's in (IX) and how much of it that window covers (CX),
  // and how high the top is there (TP).
  const AX = new Float32Array(PW), CX = new Float32Array(PW), IX = new Int16Array(PW), TP = new Float32Array(PW);
  function front(B, T, ox) {
    const px0 = Math.max(0, Math.floor((T.x0 + ox) * S)), px1 = Math.min(PW, Math.ceil((T.x1 + ox) * S));
    if (px0 >= px1) return;
    const { K, k, fl, bay, nCol, nFl, tab, tn } = B, own = k + 1, wo = B.colO + K.wx[0] * bay;
    let tmax = 0;
    for (let px = px0; px < px1; px++) {
      const xa = px / S - ox, xb = xa + 1 / S, xm = (xa + xb) / 2, i = Math.floor((xm - B.colO) / bay);
      AX[px] = Math.max(0, Math.min(xb, T.x1) - Math.max(xa, T.x0)) * S;
      IX[px] = i >= T.ia && i < T.ib ? i : -1;
      CX[px] = IX[px] < 0 ? 0 : winCover(xa, xb, bay, wo, B.ww);
      TP[px] = T.top - T.sl * Math.abs(xm - T.sx);
      if (TP[px] > tmax) tmax = TP[px];
    }
    const wy0 = K.wy[0] * fl, wh = (K.wy[1] - K.wy[0]) * fl, bal = K.balcony ? K.balcony * fl : 0;
    const { face: fc, glass: gc, sky: kc, bal: bc } = tn, FHk = FH[k], LPk = LP[k];
    // a tier reaches down behind the one below, so that no seam shows between them
    const py0 = Math.max(0, Math.floor(PH - tmax * S)), py1 = Math.min(PH, Math.ceil(PH - Math.max(0, T.base - 1) * S));
    for (let py = py0; py < py1; py++) {
      const yt = (PH - py) / S, yb = yt - 1 / S, f = FHk[py], j = Math.floor((yt - 0.5 / S) / fl);
      const cy = j < nFl ? winCover(yb, yt, fl, wy0, wh) : 0, cb = bal ? winCover(yb, yt, fl, 0, bal) : 0;
      const fr = fc[0] + (fog[0] - fc[0]) * f, fg = fc[1] + (fog[1] - fc[1]) * f, fb = fc[2] + (fog[2] - fc[2]) * f;
      const gr = gc[0] + (fog[0] - gc[0]) * f, gg = gc[1] + (fog[1] - gc[1]) * f, gb = gc[2] + (fog[2] - gc[2]) * f;
      const kr = kc[0] + (fog[0] - kc[0]) * f, kg = kc[1] + (fog[1] - kc[1]) * f, kb = kc[2] + (fog[2] - kc[2]) * f;
      const br = bc[0] + (fog[0] - bc[0]) * f, bg = bc[1] + (fog[1] - bc[1]) * f, bb = bc[2] + (fog[2] - bc[2]) * f;
      const row = j * nCol, lp = py * NP;
      for (let px = px0; px < px1; px++) {
        const top = TP[px];
        let a = (top - yb) * S;
        if (a <= 0) continue;
        a = (a > 1 ? 1 : a) * AX[px];
        if (a < 0.004) continue;
        let cr = fr, cg = fg, cl = fb, e = 0;
        const cw = CX[px] * cy;
        if (cw > 0) {
          const q = tab[row + IX[px]];
          if (q >= 0) {
            const o = lp + q * 3;
            cr += (LPk[o] - cr) * cw; cg += (LPk[o + 1] - cg) * cw; cl += (LPk[o + 2] - cl) * cw;
            e = CITY_GLOW[q] * cw;
          } else {
            cr += (gr - cr) * cw; cg += (gg - cg) * cw; cl += (gb - cl) * cw;
          }
        }
        if (cb > 0) {
          cr += (br - cr) * cb; cg += (bg - cg) * cb; cl += (bb - cl) * cb;
          e *= 1 - cb;
        }
        const ck = (Math.min(yt, top) - Math.max(yb, top - cop)) * S;
        if (ck > 0) {
          cr += (kr - cr) * ck; cg += (kg - cg) * ck; cl += (kb - cl) * ck;
          e *= 1 - ck;
        }
        put(px, py, cr, cg, cl, a, own, e);
      }
    }
  }

  // A tier's side face, turned to the vanishing point nearest the building: it recedes from the
  // corner, its top and floors falling towards the horizon, its windows closing up with depth. A
  // face turned left is lit by KEY, one turned right is in shade. It reaches a pixel in behind the
  // front, so no seam shows at the corner.
  function side(B, T, ox) {
    const sd = B.sd, xc = sd > 0 ? T.x1 : T.x0, dist = (B.vp - xc) * sd;
    if (dist < 2) return;
    const Dr = B.D, sw = (dist * B.depth) / (Dr + B.depth);
    if (sw * S < 0.3) return;
    const xl = sd > 0 ? xc - 1 / S : xc - sw, xr = sd > 0 ? xc + sw : xc + 1 / S;
    const px0 = Math.max(0, Math.floor((xl + ox) * S)), px1 = Math.min(PW, Math.ceil((xr + ox) * S));
    if (px0 >= px1) return;
    const { K, k, fl, bay, nFl, nSide, sTab, tn } = B, own = k + 1, wo = B.sO + K.wx[0] * bay;
    const tone = sd < 0 ? tn.lit : tn.shade, gl = sd < 0 ? mixRgb(tn.glass, tn.lit, 0.3) : tn.glass.map((v) => v * 0.8), kc = tn.sky;
    const wy0 = K.wy[0] * fl, wh = (K.wy[1] - K.wy[0]) * fl, FHk = FH[k], LPk = LP[k];
    const top0 = T.top - T.sl * Math.abs(xc - T.sx);
    for (let px = px0; px < px1; px++) {
      const xa = px / S - ox, xb = xa + 1 / S, ax = Math.min(1, (Math.min(xb, xr) - Math.max(xa, xl)) * S);
      if (ax <= 0.004) continue;
      // how far along the face from the corner the pixel's edges and middle are, and how deep
      // into the building that is
      const oA = Math.max(0, Math.min(sw, sd > 0 ? xa - xc : xc - xb)), oB = Math.max(0, Math.min(sw, sd > 0 ? xb - xc : xc - xa));
      const om = (oA + oB) / 2, s = 1 - om / dist;
      const tA = (Dr * oA) / (dist - oA), tB = (Dr * oB) / (dist - oB), i = Math.floor((Dr * om) / (dist - om) / bay - B.sO / bay);
      const cx = i >= 0 && i < nSide && tB > tA ? winCover(tA, tB, bay, wo, B.ww) : 0;
      const top = top0 * s, bot = Math.max(0, T.base - 1) * s;
      const pyA = Math.max(0, Math.floor(PH - top * S)), pyB = Math.min(PH, Math.ceil(PH - bot * S));
      for (let py = pyA; py < pyB; py++) {
        const yt = (PH - py) / S, yb = yt - 1 / S, ay = Math.min(1, (Math.min(yt, top) - Math.max(yb, bot)) * S);
        if (ay <= 0) continue;
        const f = FHk[py], j = Math.floor((yt - 0.5 / S) / s / fl);
        let cr = tone[0] + (fog[0] - tone[0]) * f, cg = tone[1] + (fog[1] - tone[1]) * f, cl = tone[2] + (fog[2] - tone[2]) * f, e = 0;
        const cw = cx > 0 && j < nFl ? cx * winCover(yb / s, yt / s, fl, wy0, wh) : 0;
        if (cw > 0) {
          const q = sTab[j * nSide + i];
          if (q >= 0) {
            const o = py * NP + q * 3;
            cr += (LPk[o] - cr) * cw; cg += (LPk[o + 1] - cg) * cw; cl += (LPk[o + 2] - cl) * cw;
            e = CITY_GLOW[q] * cw * 0.8;
          } else {
            cr += (gl[0] + (fog[0] - gl[0]) * f - cr) * cw; cg += (gl[1] + (fog[1] - gl[1]) * f - cg) * cw; cl += (gl[2] + (fog[2] - gl[2]) * f - cl) * cw;
          }
        }
        const ck = (Math.min(yt, top) - Math.max(yb, top - cop * s)) * S;
        if (ck > 0) {
          cr += (kc[0] + (fog[0] - kc[0]) * f - cr) * ck; cg += (kc[1] + (fog[1] - kc[1]) * f - cg) * ck; cl += (kc[2] + (fog[2] - kc[2]) * f - cl) * ck;
          e *= 1 - ck;
        }
        put(px, py, cr, cg, cl, ax * ay, own, e);
      }
    }
  }

  // A sign: a panel, and a word on it in katakana (kanaStrokes), its strokes drawn by how far each
  // pixel is from them. A neon sign is a dark panel with the word in glowing tubes; otherwise the
  // panel is lit and the word dark on it. Legs, if it stands on a roof.
  function sign(sg, ox, B) {
    const k = B.k, own = k + 1;
    for (const [lx, ly0, ly1] of sg.legs || []) box(ox, lx - 0.3 * u1, ly0, lx + 0.3 * u1, ly1, B.tn.shade, k, own, null);
    const px0 = Math.max(0, Math.floor((sg.x0 + ox) * S)), px1 = Math.min(PW, Math.ceil((sg.x1 + ox) * S));
    const py0 = Math.max(0, Math.floor(PH - sg.y1 * S)), py1 = Math.min(PH, Math.ceil(PH - sg.y0 * S));
    const P = sg.panel, I = sg.ink;
    for (let py = py0; py < py1; py++) {
      const yt = (PH - py) / S, yb = yt - 1 / S, ay = Math.min(1, (Math.min(yt, sg.y1) - Math.max(yb, sg.y0)) * S);
      if (ay <= 0) continue;
      const f = FH[k][py], fp = sg.neon ? f : f * 0.5, fi = sg.neon ? f * 0.5 : f;
      const pr = P[0] + (fog[0] - P[0]) * fp, pg = P[1] + (fog[1] - P[1]) * fp, pb = P[2] + (fog[2] - P[2]) * fp;
      const ir = I[0] + (fog[0] - I[0]) * fi, ig = I[1] + (fog[1] - I[1]) * fi, ib = I[2] + (fog[2] - I[2]) * fi;
      const v = (sg.ty - (yt - 0.5 / S)) / sg.s;
      for (let px = px0; px < px1; px++) {
        const xa = px / S - ox, ax = Math.min(1, (Math.min(xa + 1 / S, sg.x1) - Math.max(xa, sg.x0)) * S);
        if (ax <= 0) continue;
        const u = (xa + 0.5 / S - sg.tx) / sg.s;
        let dm = 1e9;
        for (const st of sg.K.strokes) for (let q = 1; q < st.length; q++) dm = Math.min(dm, segDist(u, v, st[q - 1], st[q]));
        const cv = Math.max(0, Math.min(1, (sg.hw - dm * sg.s) * S + 0.5));
        put(px, py, pr + (ir - pr) * cv, pg + (ig - pg) * cv, pb + (ib - pb) * cv, ax * ay, own, sg.neon ? 1.5 * cv : 0.7 * (1 - cv));
      }
    }
  }

  // A red light: a bright point, all but white at its middle, in a soft halo, through a little of
  // the haze.
  function beacon(ox, x, y, k) {
    const rr = 0.8 * u1 * S, hr = rr * 3.4, cx = (x + ox) * S, cy = PH - y * S;
    const px0 = Math.max(0, Math.floor(cx - hr)), px1 = Math.min(PW, Math.ceil(cx + hr));
    const py0 = Math.max(0, Math.floor(cy - hr)), py1 = Math.min(PH, Math.ceil(cy + hr));
    for (let py = py0; py < py1; py++) {
      const f = FH[k][py] * 0.3, cr = 255 + (fog[0] - 255) * f, cg = 64 + (fog[1] - 64) * f, cb = 52 + (fog[2] - 52) * f;
      for (let px = px0; px < px1; px++) {
        const d = Math.hypot(px + 0.5 - cx, py + 0.5 - cy);
        if (d >= hr) continue;
        const core = Math.max(0, Math.min(1, rr - d + 0.5)), a = core + 0.35 * (1 - d / hr) ** 2 * (1 - core);
        const wt = Math.max(0, 1 - d / (rr * 0.7)) * 0.6;
        put(px, py, cr + (255 - cr) * wt, cg + (214 - cg) * wt, cb + (196 - cb) * wt, a, 0, 3.5 * core);
      }
    }
  }

  // Paint the rows, the farthest first. Each building goes on at its place and a tile over each
  // way, so the tiles join. In each row: the side faces and what's on the roofs, behind the
  // fronts; the fronts, with their signs and neon; then the red lights.
  const near1 = (B, ox) => B.tiers.some((T) => T.x1 + ox + 80 > 0 && T.x0 + ox - 80 < W);
  rows.forEach((R, k) => {
    const list = blds.filter((B) => B.k === k);
    for (const ox of [-W, 0, W])
      for (const B of list) {
        if (!near1(B, ox)) continue;
        for (const T of B.tiers) side(B, T, ox);
        for (const [x0, y0, x1, y1, dk] of B.roof) box(ox, x0, y0, x1, y1, B.tn.face.map((v) => v * dk), k, k + 1, B.tn.sky);
        if (B.mast) box(ox, B.mast.x - B.mast.w / 2, B.h - 0.5, B.mast.x + B.mast.w / 2, B.mast.top, B.tn.lit, k, k + 1, null);
        for (const sg of B.signs) sign(sg, ox, B);
      }
    for (const ox of [-W, 0, W])
      for (const B of list) {
        if (!near1(B, ox)) continue;
        for (let q = B.tiers.length - 1; q >= 0; q--) front(B, B.tiers[q], ox);
        for (const sg of B.blades) sign(sg, ox, B);
        for (const [x, y0, y1] of B.leds) box(ox, x - 0.4 * u1, y0, x + 0.4 * u1, y1, neon, k, 0, null, 1.6, 0.5);
      }
    for (const ox of [-W, 0, W]) for (const B of list) if (near1(B, ox)) for (const [x, y] of B.bc) beacon(ox, x, y, k);
  });

  // The rim light: the right-hand edge of whatever stands against the sky or a farther row catches
  // the city's glow from behind, and its top a little of it.
  const rimPx = Math.max(1, Math.round(S)), rimK = theme.rain ? 0.5 : 1;
  for (let py = 0; py < PH; py++)
    for (let px = 0; px < PW; px++) {
      const i = py * PW + px, o = OWN[i];
      if (!o) continue;
      const right = OWN[py * PW + (px + 1) % PW] < o, up = py > 0 && OWN[i - PW] < o;
      if (!right && !up) continue;
      const f = FH[o - 1][py], rr = rimC[0] + (fog[0] - rimC[0]) * f, rg = rimC[1] + (fog[1] - rimC[1]) * f, rb = rimC[2] + (fog[2] - rimC[2]) * f;
      if (right)
        for (let w = 0, m = 0.5 * rimK; w <= rimPx; w++, m *= 0.45) {
          const q = py * PW + ((px - w + PW) % PW), d = q * 4;
          if (OWN[q] !== o) break;
          D[d] += (rr - D[d]) * m; D[d + 1] += (rg - D[d + 1]) * m; D[d + 2] += (rb - D[d + 2]) * m;
        }
      if (up)
        for (let w = 0, m = 0.25 * rimK; w <= rimPx && py + w < PH; w++, m *= 0.45) {
          const q = i + w * PW, d = q * 4;
          if (OWN[q] !== o) break;
          D[d] += (rr - D[d]) * m; D[d + 1] += (rg - D[d + 1]) * m; D[d + 2] += (rb - D[d + 2]) * m;
        }
    }
  g.putImageData(img, 0, 0);
  emGlow(g, EM, BW, BH, S, Math.max(1, Math.round(1.25 * S)), CF.glow);
  return c;
}

// ---------------------------------------------------------------------------
// Skies
// ---------------------------------------------------------------------------

// Sky gradient + celestial bodies into a canvas of the given size in pixels (horizon at the
// bottom). A region with a skyStyle (every region has one now) gets its sky painted the way anime
// backgrounds paint one (paintSky); one without would get a gradient with the sun, moon and stars
// on it, finished with fxSky's clouds. A painted sky's canvas also carries its clouds on a layer of their own, as
// clouds, so the game can run them on past the canvas's sides (fillSkyOverscan in js/main.js).
export function drawSky(theme, w, h) {
  w = Math.max(1, w);
  h = Math.max(1, h);
  if (SKIES[theme.skyStyle]) return paintSky(theme, w, h);
  const [c, g] = canvas(w, h, true);
  skyBase(g, theme, w, h);
  const r = rng(99);
  if (theme.stars) {
    const n = Math.floor(w * h * 0.0009 * theme.stars);
    for (let i = 0; i < n; i++) {
      const y = r() * h * 0.7;
      g.globalAlpha = (0.3 + r() * 0.7) * (1 - y / (h * 0.75));
      g.fillStyle = '#ffffff';
      g.fillRect(r() * w, y, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1);
    }
    g.globalAlpha = 1;
  }
  if (theme.aurora) {
    for (let b = 0; b < 3; b++) {
      const ag = g.createLinearGradient(0, h * 0.1, 0, h * 0.55);
      ag.addColorStop(0, 'rgba(60,255,170,0)');
      ag.addColorStop(0.6, `rgba(60,255,170,${0.18 - b * 0.04})`);
      ag.addColorStop(1, 'rgba(120,80,255,0)');
      g.fillStyle = ag;
      g.beginPath();
      g.moveTo(0, h * 0.6);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, h * (0.2 + b * 0.08) + Math.sin(x * 0.008 + b * 2) * h * 0.08 + Math.sin(x * 0.021 + b) * h * 0.03);
      g.lineTo(w, h * 0.6);
      g.fill();
    }
  }
  if (theme.moon) {
    const mx = w * 0.78, my = h * 0.28, mr = h * 0.07;
    const gl = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    gl.addColorStop(0, 'rgba(255,255,255,0.25)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    g.fillStyle = '#f4f1ff';
    g.beginPath();
    g.arc(mx, my, mr, 0, TAU);
    g.fill();
  }
  if (theme.sun) {
    const s = theme.sun;
    const R = s.r * h * 1.6;
    const sx = w * 0.5, sy = h - R * 0.95;
    const gl = g.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 2.6);
    gl.addColorStop(0, hexA(s.c2, 0.45));
    gl.addColorStop(1, hexA(s.c2, 0));
    g.fillStyle = gl;
    g.fillRect(0, 0, w, h);
    const [sc, sg] = canvas(Math.ceil(R * 2 + 2), Math.ceil(R * 2 + 2), true);
    const sgrad = sg.createLinearGradient(0, 0, 0, R * 2);
    sgrad.addColorStop(0, s.c1);
    sgrad.addColorStop(1, s.c2);
    sg.fillStyle = sgrad;
    sg.beginPath();
    sg.arc(R + 1, R + 1, R, 0, TAU);
    sg.fill();
    if (s.stripes) {
      sg.globalCompositeOperation = 'destination-out';
      let y = R * 1.0, th = R * 0.03;
      while (y < R * 2.2) {
        sg.fillRect(0, y, R * 2 + 2, th);
        y += R * 0.16;
        th *= 1.35;
      }
    }
    g.drawImage(sc, sx - R - 1, sy - R - 1);
  }
  return fxSky(c, theme);
}

// Skies painted the way anime backgrounds paint them: a soft gradient, as if airbrushed, and
// clouds in flat tones with hard edges.
//
// The sunset, over Sunset Coast: its gradient runs from the deep violet overhead through magenta
// and coral down to the orange along the horizon, and the sky glows warmest around the sun, which
// sits on the mountains' crest: the region's striped retro sun, gold at the top and turning orange
// and pink toward the horizon, its stripes thickening as they go down. The clouds are a deck of
// altocumulus seen in perspective, broad overhead and flatter and closer together toward the
// horizon. The sun lights them from below: violet bodies, undersides lit rose, orange and,
// nearest the sun, gold, and a pale rim where the edge turned to the sun is thin. Clouds low down,
// level with the sun, are darker and sink into the glow. Cirrus streaks higher up catch the
// light, and the first stars are out overhead, the evening star brightest.
//
// The desert, over Desert Dunes: a hot afternoon. The gradient runs from the deep orange overhead
// through gold to the pale haze of dust along the horizon. The sun stands high on the left, where
// the light on the land comes from, white-hot in a glare that bleaches the sky around it. Broad,
// flat-based cumulus float over the mesas, lit from the sun (see skyHeaps).
//
// The alpine, over Pine Ridge: a clear summer afternoon in the mountains. The gradient runs from
// the deep blue overhead, deepened toward ultramarine as it is at altitude, through the region's
// blues to a pale band along the horizon. The sun stands high on the left, where the light on the
// peaks comes from: a white disc lost in its glare, in a wide white glow. Towering cumulus build
// over the range, their bases hidden behind the peaks and their round tops brilliant white,
// shaded in the sky's blue (skyHeaps, with the cool palette). The sky overhead is left clear.
//
// The lake, over Crystal Lake: the alpine's sky on a still, clear day. Crystal Lake's peaks are
// snowier than Pine Ridge's, and the alpine's towers, their bases hidden behind the peaks, would
// run together with the snow. So the cumulus float higher, their flat bases clear of all but the
// highest peaks, with blue sky between them and the snow, and they're a little smaller and farther
// apart. The far ones sink less into the haze, as the air over the lake is clear.
//
// The lagoon, over Palm Lagoon: a hot summer day over a tropical lagoon. The gradient runs from the
// deep blue overhead, deepened toward ultramarine, through the region's bright blues to a pale band
// of humid haze along the horizon. The sun stands high on the left, where the light on the islands
// comes from: a white disc in a wide white glow. Trade-wind cumulus fill the sky low down, in rows
// out to the horizon: small, flat-based clouds, much of a size, with blue sky between them
// (skyHeaps, with the cool palette). The sun warms their lit faces a little, and the light thrown
// up off the shallow water tints the undersides of their lowest lumps turquoise.
//
// The city, over Neon City: a clear night over a great city. The gradient runs from the deep
// indigo overhead (a night sky is never painted black) through the region's purples to the glow
// of the city's light along the horizon. The full moon stands high on the right in a pale glow,
// washing out the stars near it, and only a few stars show through the city's light, the
// brightest up on the left. The clouds are a deck like the sunset's, lit from below by the city:
// violet bodies, their undersides lit pink low down, rose, then mauve overhead, and the moon
// silvering the edges turned to it.
//
// The autumn, over Autumn Valley: an autumn evening, the sun getting low. The gradient runs from
// the indigo overhead, deepening as the evening comes on, through the region's violet, a dusky
// rose and its orange down to apricot along the horizon, and the sky glows warm in a wide ellipse
// around the sun, which stands low on the left above the mountains, its disc turning peach toward
// the bottom. The clouds are fish scales, uroko-gumo: cirrocumulus, the high cloud of an autumn
// sky, a field of small rounded cloudlets in rows, seen in perspective like the sunset's deck, in
// sheets that run toward the sun (see scaleGrid). The low sun lights them from the side: gold near
// it, then orange and the evening's pink, a pale rim on the edges turned to it, and the bigger
// clumps shaded violet on their far sides.
//
// The winter, over Snow Pass: a clear winter's day in the mountains after a snowfall, yukibare.
// The gradient runs from the deep, cold blue overhead, deepened as it is in the dry, clean air of
// a winter's day, through the region's blues to a pale band along the horizon, and the white peaks
// stand out against it. The sun, lower than the summer's, stands on the left, where the light on
// the snow comes from: a white disc in a tight white glow. Lens clouds, tsurushi-gumo, stand in
// rows over the range, single lenses and stacks of them like piled plates (see skyLens): white on
// top, shaded in the sky's blues underneath, the light off the snow paling their bottom edges,
// and near the sun lit from behind, with a silver rim and bands of iridescence.
//
// The canyon, over Red Canyon: a monsoon afternoon in high summer, a storm building far off. The
// gradient runs from the deep blue overhead, deepened toward ultramarine as it is in the high
// desert's dry air, through the region's blues to a milky band low down, where the storms' winds
// have raised the dust, then the region's sand along the horizon. The sun stands high on the left,
// where the light on the buttes comes from: a white disc lost in its glare, in a white glow. A
// cumulonimbus stands to the right of the middle (skyHeaps, with the storm palette): a tall,
// cauliflower-topped tower and the lower towers flanking it, all on one flat, dark slate base,
// low enough that the tall buttes slide in front of it; a smooth, flat-topped anvil spreading
// downwind from behind its crown, dark underneath by the tower and pale toward its frayed tip;
// and rain hanging from the base and fading before it reaches the ground, virga. Small
// fair-weather cumulus dot the rest of the sky, white, shaded in the sky's blue.
// The aurora, over Aurora Night: a clear night far in the north, the northern lights out. The
// gradient runs from a deep blue overhead (never black) through the region's blues to the
// aurora's green glow on the sky along the horizon. A thin crescent moon stands up on the left in
// clear sky, lit from below by the sun under the horizon, the rest of its disc faint with
// earthshine, in a cold blue glow of moonlight. Stars fill the sky down to the peaks, the bigger
// ones tinted from blue-white to pale orange, the Big Dipper between the moon and the middle. The
// aurora (skyAurora) is one long curtain sweeping from far off and low on the left to near and
// high on the right, falling away again past the edge, its rays green and their tops a magenta
// red, its lower border a bright band; and far off, low in the middle, a dimmer curtain in patches
// glows behind the peaks.
//
// The spring, over Cherry Hills: a spring dawn, as the Pillow Book has it, haru wa akebono: the
// sky along the mountains' rim growing pale and a little bright, and purplish clouds trailing
// thinly across it. The gradient runs from the rose overhead, turned toward the night's last
// violet, through the region's pinks to a pale peach band where the rim pales, then the region's
// palest pink along the horizon. The sun has just risen over the crest on the left: a soft disc,
// white at the top and peach toward the bottom in the spring haze, in a wide, pale gold glow, with
// little glare. The clouds trail thinly, tanabiku, as the book has it (see trailGrid): long, thin
// streaks lying across the sky, close together low over the rim and higher, longer and farther
// apart overhead, their bottoms level and their tops lumpy. They're purple, and the sun on the
// horizon lights their undersides wherever they are (see cloudLight): gold near it, then salmon
// and the dawn's pink, with a pale rim along their bottom edges.
//
// The midnight, over Midnight Grid: a synthwave night, the 1980s' idea of the future, under a clear
// summer sky. The gradient runs from a violet-black overhead (never black) through violet and
// purple to the region's hot pink along the horizon. The region's striped retro sun stands big
// behind the mountains, its lower part hidden, lifted so its stripes show above the crest: gold at
// the top, turning orange and pink toward the bottom, in a wide glow. Stars fill the top half of
// the sky, the bigger ones tinted cyan, pink and lavender, the brightest up on the right with a
// glint. The Milky Way, Amanogawa (see skyMilkyWay), rises from behind the mountains to the left
// of the sun and arcs up and out past the sky's left side, and two meteors (see skyMeteors)
// streak down the right.
//
// The rain, over Storm Coast: a wet, windy day on the coast, raining steadily from a low, dark
// overcast. The gradient runs from a dark slate overhead through the region's greys to a paler
// band low down, where the rain veils the distance, and its palest grey along the horizon. The
// sun is hidden behind the cloud on the upper left: only a soft, pale glow shows where it is, and
// the light on the cloud leans toward it. The cloud, nimbostratus, hangs in long, dark swells
// drawn out across the sky, lit along their tops and with a pale rim, the paler sky showing
// through the gaps between them and in a band over the crests. Ragged scud drifts under them low
// down, dark with lit tops, and the rain hangs from them in grey curtains, slanting with the wind
// (see skyNimbus). The game's own rain falls over it all, and its lightning flashes the whole
// screen, so the sky paints neither.
//
// Each style: grad, the gradient's stops top to bottom ([where, as a fraction of the sky's
// height; colour, one of skyNamed's]); sun, where its centre is (fractions of the width
// across, the middle if not given, and of the height from the top) and its radius (a fraction of
// the height), and rw, at most what fraction of the width it may be (the midnight's big sun, so
// it doesn't grow on the tallest skies), and veiled, to hide it behind the cloud, so that only its
// glow shows (the rain's); moon, the same for a moon in its
// place: a full moon, with its colours c1 where it's lit, c2 toward its lower edge and sea its
// seas, or with phase a crescent (see crescentDisc), and wash, how near it the stars are washed
// out (see skyStars); disc, how far the sun turns from its first
// colour to its second toward the bottom (all the way if not given); tint, one of skyNamed's
// colours for its second, in place of the region's (the spring's peach, its lower edge reddened
// in the haze); bloom, how far the bloom around it reaches (radii); glare, how strongly a white glare blurs its edge; stripes, the first
// gap through the sun (a fraction of the radius from its centre, up negative), the step between
// gaps, the first gap's width and how much wider each is than the last; glow, its colour's
// strength by the sun and its reach across and up (fractions of the height), and c, one of
// skyNamed's colours for it to glow in place of the horizon's (the canyon's, so its sandy horizon
// doesn't glow grey against the blue), sun, two of them for it to glow in place of the sun's
// colours, by it and farther out (the rain's, whose region has no sun of its own), and bloom, to
// paint the sun's bloom with it (see skyBase),
// for a bloom that reaches past the top of the sky (the midnight's); deck, the clouds
// (see skyClouds); cirrus, the streaks, if any: from how far up the sky (a fraction of the height
// above the horizon), how much of the sky they cover and how strong they are; stars, how many to
// 10,000 square units of the darkest part of the sky; star, where the brightest is (fractions of
// the width across and the height down; the evening star's place, up to the side of the sun, if
// not given), and band, tints and dipper (see skyStars); heaps, the cumulus (see skyHeaps); lens,
// the lens clouds (see skyLens); aurora, the northern lights (see skyAurora); milky, the Milky
// Way (see skyMilkyWay); meteors, the meteors (see skyMeteors); nimbus, the rain's clouds (see
// skyNimbus).
const SKIES = {
  sunset: {
    grad: [[0, 's0'], [0.16, 's01'], [0.31, 's1'], [0.43, 'magenta'], [0.54, 'coral'], [0.68, 's2'], [1, 's2']],
    sun: { y: 0.5, r: 0.27 },
    stripes: { from: -0.4, step: 0.15, gap: 0.03, grow: 1.32 },
    glow: { k: 0.85, rx: 1.7, ry: 0.62 },
    deck: { from: 0.34, top: 0.97, f: 2.1, stretch: 3.2, warp: 0.45, oct: 5, cover: -0.06, bank: 0.32, hole: 0.75, reach: 0.14, steps: 5, absorb: 1.6, lit: 0.48, rim: 0.9, brush: 0.14 },
    cirrus: { from: 0.6, cover: 0.05, k: 0.6 },
    stars: 5,
  },
  desert: {
    grad: [[0, 'ember'], [0.2, 's0'], [0.42, 'amber'], [0.62, 's1'], [0.82, 'dust'], [1, 's2']],
    sun: { x: 0.2, y: 0.22, r: 0.075 },
    disc: 0.25, bloom: 4, glare: 0.5,
    glow: { k: 0.8, rx: 0.95, ry: 0.85 },
    heaps: { seed: 57, rows: [0.3, 0.4, 0.5], tall: [0.45, 0.7], wide: [2, 3], gap: [1.4, 2.4], fall: [0.35, 0.6], lump: 0.28, clear: 4.2, front: 0.42, soft: 0.65, mass: 0.5, reach: 0.4, tones: [0.24, 0.4, 0.56, 0.84], brush: 0.05, far: 0.3, haze: 0.55 },
  },
  alpine: {
    grad: [[0, 'zenith'], [0.22, 's0'], [0.5, 's1'], [0.74, 'pale'], [1, 's2']],
    sun: { x: 0.16, y: 0.17, r: 0.06 },
    disc: 0.15, bloom: 6, glare: 1,
    glow: { k: 0.75, rx: 0.8, ry: 0.7 },
    heaps: { seed: 23, palette: 'cool', rows: [0.27, 0.31], tall: [1.2, 1.6], wide: [1.2, 1.7], gap: [1.4, 2.4], fall: [0.5, 0.9], cap: 0.5, half: [0.4, 0.5], lump: 0.17, clear: 4.2, front: 0.4, soft: 0.6, mass: 0.5, reach: 0.4, tones: [0.2, 0.36, 0.52, 0.82], brush: 0.05, far: 0.35, haze: 0.5 },
  },
  lake: {
    grad: [[0, 'zenith'], [0.22, 's0'], [0.5, 's1'], [0.74, 'pale'], [1, 's2']],
    sun: { x: 0.16, y: 0.17, r: 0.06 },
    disc: 0.15, bloom: 6, glare: 1,
    glow: { k: 0.75, rx: 0.8, ry: 0.7 },
    heaps: { seed: 59, palette: 'cool', rows: [0.42, 0.48], tall: [0.7, 0.95], wide: [1.2, 1.7], gap: [1.8, 3], fall: [0.5, 0.9], cap: 0.5, half: [0.4, 0.5], lump: 0.17, clear: 4.2, front: 0.4, soft: 0.6, mass: 0.5, reach: 0.4, tones: [0.2, 0.36, 0.52, 0.82], brush: 0.05, far: 0.2, haze: 0.5 },
  },
  lagoon: {
    grad: [[0, 'zenith'], [0.24, 's0'], [0.52, 's1'], [0.76, 'pale'], [1, 's2']],
    sun: { x: 0.2, y: 0.16, r: 0.065 },
    disc: 0.1, bloom: 7, glare: 1,
    glow: { k: 0.85, rx: 1.1, ry: 0.8 },
    heaps: { seed: 41, palette: 'cool', warm: 0.3, sea: { tint: 0.45, up: 0.35, at: 0.45 }, rows: [0.1, 0.13, 0.16, 0.2, 0.25, 0.32], spread: 0.2, tall: [0.45, 0.75], wide: [1.7, 2.8], gap: [1.3, 2.4], fall: [0.4, 0.7], lump: 0.24, clear: 4.2, front: 0.42, soft: 0.6, mass: 0.5, reach: 0.4, tones: [0.2, 0.36, 0.52, 0.82], brush: 0.05, far: 0.45, haze: 0.5 },
  },
  city: {
    grad: [[0, 'ink'], [0.4, 's1'], [0.62, 's12'], [0.8, 's2'], [0.93, 'dome'], [1, 'domeHot']],
    moon: { x: 0.78, y: 0.22, r: 0.065, c1: '#fffaf0', c2: '#dcd6fa', sea: '#c4bee4' },
    glow: { k: 0.3, rx: 0.65, ry: 0.55 },
    deck: { from: 0.3, top: 0.86, f: 1.6, stretch: 3.2, warp: 0.45, oct: 5, cover: 0, bank: 0.3, hole: 1.1, reach: 0.14, steps: 5, absorb: 2.4, lit: 0.5, rim: 0.9, brush: 0.14, below: true, silver: [2.5, 7, 3], haze: [0.2, 0.42, 0.7] },
    stars: 5, star: [0.18, 0.09],
  },
  autumn: {
    grad: [[0, 'dusk'], [0.17, 's0'], [0.32, 'rose'], [0.47, 's1'], [0.62, 'apricot'], [0.8, 's2'], [1, 's2']],
    sun: { x: 0.22, y: 0.4, r: 0.085 },
    disc: 0.65, bloom: 3.4, glare: 0.4,
    glow: { k: 0.85, rx: 1.2, ry: 0.55 },
    deck: {
      from: 0.4, top: 1.02, near: 0.3, reach: 0.06, steps: 4, absorb: 5, own: true, lit: 0.38, rim: 0.95, brush: 0.12, body: 'mist', shade: 0.55, tint: 'blush', haze: [0.3, 0.62, 0.8],
      scales: { size: 0.08, deep: 0.75, turn: 0.15, rx: 0.62, ry: 0.36, big: 1.15, vary: 0.45, jitter: [0.24, 0.2], stagger: 0.2, wave: 1.4, patch: [0.12, 0.02], cover: [-0.05, 0.3], hole: [0.9, 3.2], lump: 0.25 },
    },
  },
  winter: {
    grad: [[0, 'frost'], [0.28, 'cold'], [0.5, 's0'], [0.76, 's1'], [1, 's2']],
    sun: { x: 0.18, y: 0.24, r: 0.055 },
    disc: 0.1, bloom: 5, glare: 1,
    glow: { k: 0.6, rx: 0.6, ry: 0.5 },
    lens: { seed: 11, hero: { x: 0.66, row: 0.64, long: 1.5, layers: 4 }, rows: [0.56, 0.62, 0.7], spread: 0.04, long: [0.35, 1], thick: [0.08, 0.12], ends: [[2, 2.6], [0.7, 1], [2, 2.4], [1.6, 2.8]], tips: [[0.65, 0.35], [0.75, 0.6]], upper: [[0.75, 1.15], [0.6, 1]], cap: [[0.7, 1.05], [0.45, 0.75]], lean: [0, 0.06], sway: 0.15, nest: [0.7, 1], bow: 0.25, gap: [1.1, 1.9], stack: [0.1, 0.5], layers: [2, 4], room: [0.05, 0.4], clear: 2.4, lift: 0.5, front: 0.2, round: 1.2, tones: [0.22, 0.4, 0.56, 0.72], crease: 1.2, rim: 1.6, back: [3, 9], dim: 0.2, iris: [4, 10, 2, 0.8], thin: 0.3, glass: [170, 90], brush: 0.05, far: 0.4 },
  },
  canyon: {
    grad: [[0, 'zenith'], [0.26, 's0'], [0.55, 's1'], [0.8, 'milk'], [1, 's2']],
    sun: { x: 0.16, y: 0.17, r: 0.06 },
    disc: 0.15, bloom: 6, glare: 1,
    glow: { k: 0.7, rx: 0.8, ry: 0.7, c: 'milk' },
    heaps: {
      seed: 31, palette: 'storm', rows: [0.58, 0.7], tall: [0.13, 0.2], wide: [1.3, 1.9], gap: [2, 3.2], fall: [0.5, 0.9], cap: 0.5, half: [0.4, 0.5], lump: 0.17, clear: 4.2, front: 0.4, soft: 0.6, mass: 0.5, reach: 0.4, tones: [0.2, 0.36, 0.52, 0.82], brush: 0.05, far: 0.35, haze: 0.5,
      storm: {
        x: 0.6, base: 0.5, top: 0.88, wide: 0.8, fall: 0.8, peak: 0, lump: 0.12, flank: [[-0.62, 0.66, 0.85], [-1.1, 0.42, 1]], far: 0.25, lift: 0.5, dark: 0.2,
        anvil: { top: 0.91, foot: 0.71, up: 0.55, long: 2.6, end: 0.95, tip: 0.5, droop: 0, lump: 0.8, squash: 0.4, z: -1.2, soft: 1, brush: 0.1, fray: 0.6 },
        rain: { at: [-0.3, 0.4], long: [0.12, 0.3], slant: 0.25, k: 0.85, haze: 0.2 },
      },
    },
  },
  volcano: {
    grad: [[0, 'soot'], [0.4, 's1'], [0.56, 'smolder'], [0.7, 's2'], [0.86, 'ember'], [1, 'ember']],
    ash: {
      from: 0.44, wander: 0.07, waves: 2.2, near: 0.12, size: 0.24, deep: 0.9, jitter: [0.2, 0.2], big: 0.5, vary: 0.35, long: 1, hang: 0.85, shape: [0.3, 0.3],
      lumps: { n: [6, 9], lat: [0.3, 1], r: [0.28, 0.42], out: [0.1, 0.2], soft: 0.6, dim: 0.15 }, rag: 0.11, light: 0, amb: 0.1, tuck: 0.6, base: 0.15, flat: 0.2, each: 0.15, fall: 0.65, tones: [0.3, 0.55, 0.88], brush: 0.08, haze: [0.3, 0.5, 0.5], top: 0.88,
      dark: [40, 14, 20], grey: [[96, 38, 40], [76, 30, 38]], glow: [[255, 140, 70], [210, 64, 40], [130, 40, 38]], pale: [255, 226, 160],
    },
  },
  aurora: {
    grad: [[0, 'polar'], [0.32, 's01'], [0.58, 's1'], [0.84, 's2'], [1, 'airglow']],
    moon: { x: 0.13, y: 0.16, r: 0.042, c1: '#fffbea', c2: '#d6e2ee', ash: '#41557a', earth: 0.55, phase: 0.22, turn: 2.3, bloom: 2.6, wash: [2, 4.5] },
    glow: { k: 0.16, rx: 0.3, ry: 0.28, c: 'moonlit' },
    stars: 24, band: 0.66, tints: ['#d2deff', '#fff6f0', '#ffefd2', '#ffdcbc'], star: [0.84, 0.07],
    dipper: { x: 0.31, y: 0.15, deg: 0.0073, turn: 0.4 },
    aurora: {
      span: 1.45, dense: 1, edge: 3, base: 0.45, rays: [18, 60], patch: 0.6, dim: 0.7, ragged: 0.008, vary: 0.3, band: 0.14,
      fade: [0.1, 0.45, 0.45], pink: [-0.02, 0.02, 0.35], red: [0.4, 0.75, 1.1, 1.7, 0.35],
      curtains: [
        { k: 0.75, span: 1.6, at: [[-1.7, 0.36, 0], [-1.1, 0.385, 0.9], [-0.6, 0.4, 0.35], [-0.1, 0.41, 1], [0.5, 0.405, 0.4], [1.1, 0.39, 0.9], [1.8, 0.37, 0]] },
        { k: 1, at: [[-3.2, 0.44, 0.6], [-2.4, 0.46], [-1.7, 0.49], [-1.15, 0.52], [-0.7, 0.55], [-0.45, 0.565, 1.2], [-0.3, 0.61, 1.3], [-0.1, 0.63], [0.3, 0.66], [0.75, 0.7], [1.15, 0.715], [1.55, 0.7], [2, 0.67], [2.6, 0.62], [3.2, 0.58]] },
      ],
      gain: 2, tones: [0.5, 1.5], mix: [0.6, 0.9], pinkAt: 0.6, brush: 0.25, veil: [0.3, 0.35], top: 0.86,
      veilC: [24, 150, 110], redC: [150, 30, 110], green: [60, 210, 100], bright: [130, 255, 190], pinkC: [255, 96, 176],
    },
  },
  spring: {
    grad: [[0, 'dawn'], [0.2, 's0'], [0.42, 's1'], [0.58, 'rim'], [0.8, 's2'], [1, 's2']],
    sun: { x: 0.27, y: 0.5, r: 0.08 },
    disc: 1, tint: 'peach', bloom: 2.2, glare: 0.1,
    glow: { k: 0.5, rx: 1.5, ry: 0.5, c: 'beam' },
    deck: {
      from: 0.3, top: 0.95, reach: 0.05, steps: 5, absorb: 2.5, own: true, lit: 0.42, rim: 0.92, brush: 0.12, body: 'murasaki', shade: 0.75,
      light: ['beam', 'salmon', 'blossom'], haze: [0.3, 0.45, 0.3], dim: [0.3, 0.5, 0.1],
      trails: {
        seed: 5, from: 0.34, top: 0.92, lane: [0.035, 0.16], jit: 0.02, long: [0.45, 1.6], span: [1.7, 1], thick: [0.02, 0.045], min: 1.6, thin: [0.6, 2],
        gap: [-0.3, 1.4], fill: [0.95, 0.45], ends: [[2, 3], [0.6, 1], [1.2, 1.6], [1.8, 2.8]], tips: 0.65, off: 0.35, low: 0.7,
        tilt: 0.02, wave: 0.5, swell: 0.6, lump: [0.6, 7], rag: 0.12, breaks: [3, -0.3, 0], twin: 0.35, hole: [1, 2.2],
      },
    },
  },
  plains: {
    grad: [[0, 'zenith'], [0.24, 's0'], [0.5, 's1'], [0.7, 'azure'], [0.86, 'straw'], [1, 's2']],
    sun: { x: 0.17, y: 0.19, r: 0.06 },
    disc: 0.2, bloom: 6, glare: 1,
    glow: { k: 0.75, rx: 0.85, ry: 0.7 },
    wisps: {
      seed: 8, near: 0.12, vp: -3.9, from: 0.22, top: 1, dir: -1,
      bands: [3, 0.3, 0.95], bw: [0.08, 0.16], lane: [0.05, 0.12], fill: 0.85, jit: 0.02,
      long: [0.6, 2], gap: [0.05, 0.6], wide: [0.025, 0.05], turn: 0.06, bend: 0.06,
      hooks: 0.35, curl: [0.6, 1.2], head: [2.5, 3], dry: [0.75, 0.15, 0.25],
      fibres: [1.8, 0.35, 1.8], tones: [0.14, 0.34, 0.6], alpha: [0.38, 0.72], hole: [1, 4],
      haze: [0.22, 0.42, 0.55],
      trail: { at: [0.85, 0.5], to: [-0.56, 0.05], wide: [0.004, 0.03], twin: [0.6, 0.12], puffs: [0.07, 0.45, 0.75], gap: 0.012, k: 1.15, glint: 1.2 },
    },
  },
  midnight: {
    grad: [[0, 'void'], [0.18, 'violet'], [0.32, 'synth'], [0.43, 'magenta'], [0.53, 's2'], [1, 's2']],
    sun: { y: 0.4, r: 0.32, rw: 0.12 },
    stripes: { from: -0.3, step: 0.13, gap: 0.03, grow: 1.32 },
    glow: { k: 0.9, rx: 1.9, ry: 0.6, bloom: true },
    stars: 30, band: 0.5, tints: ['#c8f6ff', '#fff6f0', '#ffd2ea', '#e2d8ff'], star: [0.82, 0.1],
    meteors: { from: [1.2, -0.4], pale: 0.6, list: [[0.69, 0.3, 0.2, 1], [0.9, 0.44, 0.11, 0.65]] },
    milky: { from: [0.3, 0.62], to: [-0.02, 0.12], bow: 0.12, wide: 0.11, swell: 0.45, vary: 0.2, core: 0.1, coreLen: 0.4, bulge: 0.45, wander: 0.015, halo: 0.3, f: 3.5, base: 0.6, patch: 0.8, riftAt: -0.15, rift: 0.4, riftW: 0.3, dark: 0.92, low: [0.36, 0.56], top: 0.88, glowC: [120, 95, 220], tone1: [190, 170, 255], pale: 0.75, tones: [0.85, 1.3], mix: [0.5, 0.5], gain: 1.1, brush: 0.12, stars: 1400, starK: 1.1 },
  },
  rain: {
    grad: [[0, 's0'], [0.45, 's1'], [0.75, 'drizzle'], [1, 's2']],
    sun: { x: 0.18, y: 0.2, veiled: true },
    glow: { k: 0.35, rx: 0.9, ry: 0.6, sun: ['gleam', 's1'] },
    nimbus: {
      from: 0.25, top: [0.88, 1], haze: [0.25, 0.5, 1],
      deck: { near: 0.12, f: 1, stretch: 4.5, warp: 0.35, oct: 5, deep: 0.1, cover: 0.12, low: 0.45, lowAt: [0.5, 0.72], bank: 0.45, lean: 0.5, reach: 0.08, steps: 4, absorb: 2.5, core: 0.22, tones: [0.45, 0.8], mix: [0.75, 0.5, 0.4, 0.5], brush: 0.07 },
      scud: { near: 0.12, f: 3, stretch: 3.5, warp: 0.9, oct: 5, deep: 0.1, cover: -0.24, low: 0.1, lowAt: [0.45, 0.65], top: 0.7, bank: 0.7, reach: 0.04, steps: 3, absorb: 3, tones: [0.55], k: 0.9, brush: 0.06 },
      rain: { k: 1.2, fall: 0.35, slant: 0.15, top: 0.72, f: 5, mask: [-0.1, 0.15], streak: [28, 1.5], contrast: 0.55 },
    },
  },
};

// A city's light on the sky and the clouds: sodium's orange, the white of LEDs and the region's
// pink neon together.
const DOME = [255, 128, 150];

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// The colours a painted sky's recipes name, from the region's sky (s0 overhead, s1 its middle, s2
// the horizon) and its sun's second colour (c2: the sunset's pink).
function skyNamed(theme) {
  const [s0, s1, s2] = theme.sky.map(hex);
  const c2 = theme.sun ? hex(theme.sun.c2) : s2;
  return {
    s0, s1, s2, s01: mixRgb(s0, s1, 0.45), magenta: mixRgb(s1, c2, 0.55), coral: mixRgb(c2, s2, 0.55),
    // the desert's: the sky overhead deepened toward burnt orange, and the haze of dust low down
    ember: mixRgb(s0, [150, 40, 10], 0.18), amber: mixRgb(s0, s1, 0.5), dust: mixRgb(s1, s2, 0.55),
    // the alpine's and the lake's: the sky overhead deepened toward ultramarine, and the pale band
    // low down
    zenith: mixRgb(s0, [22, 48, 140], 0.35), pale: mixRgb(s1, s2, 0.5),
    // the city's: the sky overhead deepened toward indigo (a night sky is never painted black),
    // and the city's light glowing on the sky along the horizon
    ink: mixRgb(s0, [22, 20, 74], 0.5), s12: mixRgb(s1, s2, 0.5), dome: mixRgb(s2, DOME, 0.35), domeHot: mixRgb(s2, DOME, 0.5),
    // the autumn's: the sky overhead deepened toward indigo as the evening comes on, a dusky rose
    // between the violet and the orange, and the apricot below them; and for its clouds, blush,
    // the evening's pink on them far from the sun, and mist, the violet of their shade
    dusk: mixRgb(s0, [36, 26, 92], 0.35), rose: mixRgb(mixRgb(s0, s1, 0.5), [230, 100, 150], 0.35), apricot: mixRgb(s1, s2, 0.5),
    blush: mixRgb(c2, [255, 120, 165], 0.5), mist: mixRgb(c2, [170, 150, 210], 0.6),
    // the winter's: the sky overhead deepened toward a cold blue, as it is in the dry, clean air of
    // a clear winter's day in the mountains, and kept blue further down
    frost: mixRgb(s0, [20, 66, 150], 0.55), cold: mixRgb(s0, [40, 100, 190], 0.35),
    // the canyon's: the sky low down turning milky with the dust the storms' winds raise
    milk: mixRgb(s1, [240, 244, 246], 0.45),
    // the volcano's: the sky overhead deepened toward a dark plum (never black), and the
    // eruption's glow on the haze along the horizon
    soot: mixRgb(s0, [48, 16, 52], 0.5), smolder: mixRgb(s1, s2, 0.5), ember: mixRgb(s2, [255, 140, 60], 0.35),
    // the aurora's: the sky overhead deepened toward a deep blue (never black), the cold blue of
    // the moonlight around the moon, and the aurora's green glow on the sky along the horizon
    polar: mixRgb(s0, [14, 26, 78], 0.45), moonlit: mixRgb(s1, [96, 140, 220], 0.5), airglow: mixRgb(s2, [40, 140, 120], 0.3),
    // the spring's: the sky overhead deepened toward the night's last violet as the dawn comes on,
    // the mountains' rim paling and growing a little bright, and the new sun's colours: beam, its
    // pale gold in the glow and on the clouds' undersides near it, peach, its disc's lower edge in
    // the haze, and salmon and blossom, the dawn's pinks on the clouds farther from it; and
    // murasaki, the purple of the clouds trailing over the rim, the far mountains' violet deepened
    dawn: mixRgb(s0, [120, 70, 150], 0.3), rim: mixRgb(s2, [255, 196, 170], 0.5), beam: mixRgb(s2, [255, 210, 150], 0.7),
    peach: mixRgb(c2, [255, 196, 170], 0.6), salmon: mixRgb(s1, [255, 130, 120], 0.45), blossom: mixRgb(s1, s0, 0.5),
    murasaki: mixRgb(theme.far ? hex(theme.far.color) : s1, [150, 80, 160], 0.3),
    // the plains': the sky's blue paling toward the horizon, and the yellowish haze along it, where
    // the light from the cirrus low down crosses the most air
    azure: mixRgb(s1, WHITE, 0.3), straw: mixRgb(s2, [255, 214, 140], 0.3),
    // the midnight's: a violet-black overhead (never black), then violet, then the region's purple
    // turned toward the sun's pink
    void: mixRgb(s0, [24, 10, 64], 0.55), violet: mixRgb(s1, [60, 20, 120], 0.4), synth: mixRgb(s1, c2, 0.3),
    // the rain's: drizzle, the rain veiling the distance low down, gleam, the pale grey by the sun
    // hidden behind the cloud and its light on the cloud's tops, and for the clouds, slate, the
    // shade of their swells, wet, their lit tops away from the sun, scud and scudLit, the ragged
    // cloud under them and its lit tops, and curtain, the rain hanging from them
    drizzle: mixRgb(s1, s2, 0.55), gleam: mixRgb(s2, WHITE, 0.25),
    slate: mixRgb(s0, [14, 16, 24], 0.45), scud: mixRgb(s0, [20, 22, 34], 0.25), scudLit: mixRgb(s1, s2, 0.45), wet: mixRgb(s1, s2, 0.75), curtain: mixRgb(s0, s1, 0.4),
  };
}

// The gradient's stops as [where, [r, g, b]].
function skyStops(theme) {
  const S = SKIES[theme.skyStyle];
  if (!S) {
    const [s0, s1, s2] = theme.sky.map(hex);
    return [[0, s0], [0.55, s1], [1, s2]];
  }
  const named = skyNamed(theme);
  return S.grad.map(([t, k]) => [t, named[k]]);
}

// The sky's colour on the gradient at y (pixels down a sky h tall).
function skyAt(stops, y, h) {
  const t = Math.max(0, Math.min(1, y / h));
  let k = 1;
  while (k < stops.length - 1 && stops[k][0] < t) k++;
  const [t0, c0] = stops[k - 1], [t1, c1] = stops[k];
  return mixRgb(c0, c1, t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 0);
}

// Where the sun is in a painted sky w by h, and its radius.
function sunPlace(theme, w, h) {
  const S = SKIES[theme.skyStyle].sun || SKIES[theme.skyStyle].moon;
  return { x: S.x === undefined ? w / 2 : w * S.x, y: h * S.y, r: S.rw ? Math.min(h * S.r, w * S.rw) : h * S.r };
}

// The sky's gradient, and for a painted sky the glow around the sun, from x0 to x1 across and
// from y0 down to the horizon, where the sky's canvas spans 0 to w across and 0 to h down. The
// game fills the screen beyond the sky's canvas with this when the scene is turned to stay level
// with the real horizon (fillSkyOverscan in js/main.js), so x0 and y0 can be off the canvas.
export function skyBase(g, theme, w, h, x0 = 0, y0 = 0, x1 = w) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  for (const [t, col] of skyStops(theme)) grad.addColorStop(t, rgbCss(col));
  g.fillStyle = grad;
  g.fillRect(x0, y0, x1 - x0, h - y0);
  const S = SKIES[theme.skyStyle];
  if (!S || !S.glow) return;
  // the glow around the sun, widest along the horizon: gold by the sun, through the sun's pink
  // to nothing
  const { x, y } = sunPlace(theme, w, h), G = S.glow, rx = G.rx * h, ry = G.ry * h;
  const gl = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  if (S.moon) {
    // the moon's: its second colour by it (the city's pale lavender), through the blue of moonlight
    // to nothing (or a colour the style names in place of that blue)
    const m2 = hex(S.moon.c2), s1 = hex(theme.sky[1]), blue = G.c ? skyNamed(theme)[G.c] : [120, 112, 226];
    gl.addColorStop(0, rgbaCss(m2, G.k));
    gl.addColorStop(0.16, rgbaCss(mixRgb(m2, blue, 0.5), G.k * 0.55));
    gl.addColorStop(0.5, rgbaCss(mixRgb(blue, s1, 0.3), G.k * 0.2));
    gl.addColorStop(1, rgbaCss(blue, 0));
  } else {
    // (or a colour the style names in place of the horizon's, and for a sun hidden behind the
    // cloud, the colours it names in place of the sun's)
    const named = G.c || G.sun ? skyNamed(theme) : null;
    const c1 = G.sun ? named[G.sun[0]] : hex(theme.sun.c1), c2 = G.sun ? named[G.sun[1]] : hex(theme.sun.c2), s2 = G.c ? named[G.c] : hex(theme.sky[2]);
    gl.addColorStop(0, rgbaCss(mixRgb(c1, s2, 0.3), G.k));
    gl.addColorStop(0.22, rgbaCss(mixRgb(c1, s2, 0.62), G.k * 0.7));
    gl.addColorStop(0.5, rgbaCss(mixRgb(s2, c2, 0.45), G.k * 0.32));
    gl.addColorStop(1, rgbaCss(c2, 0));
  }
  g.save();
  g.translate(x, y);
  g.scale(rx, ry);
  g.fillStyle = gl;
  g.fillRect((x0 - x) / rx, (y0 - y) / ry, (x1 - x0) / rx, (h - y0) / ry);
  g.restore();
  // the sun's bloom too, for a style whose bloom reaches past the top of the sky, so that it runs
  // on there rather than ending in a hard edge (sunDisc leaves it out then)
  if (G.bloom && !S.moon) sunBloom(g, theme, S, sunPlace(theme, w, h), x0, y0, x1, h);
}

// The bloom around a painted sky's sun, from x0 to x1 across and from y0 to y1 down.
function sunBloom(g, theme, S, sun, x0, y0, x1, y1) {
  const { x, y, r } = sun, B = S.bloom || 2.3, c1 = hex(theme.sun.c1), c2 = S.tint ? skyNamed(theme)[S.tint] : hex(theme.sun.c2);
  const l = Math.max(x0, x - r * B), t = Math.max(y0, y - r * B), rt = Math.min(x1, x + r * B), b = Math.min(y1, y + r * B);
  if (rt <= l || b <= t) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  const bl = g.createRadialGradient(x, y, r * 0.85, x, y, r * B);
  bl.addColorStop(0, rgbaCss(mixRgb(c1, WHITE, 0.2), 0.6));
  bl.addColorStop(0.3, rgbaCss(c1, 0.22));
  bl.addColorStop(1, rgbaCss(c2, 0));
  g.fillStyle = bl;
  g.fillRect(l, t, rt - l, b - t);
  g.restore();
}

const rgbaCss = (c, a) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;

function paintSky(theme, w, h) {
  const S = SKIES[theme.skyStyle];
  const [c, g] = canvas(w, h, true);
  skyBase(g, theme, w, h);
  const sun = S.sun || S.moon ? sunPlace(theme, w, h) : null;
  // an aurora goes behind the stars and the moon, which shine through it
  let veil = null;
  if (S.aurora) {
    const au = skyAurora(g, theme, S, w, h);
    c.clouds = au.layer;
    veil = au.veil;
  }
  if (S.milky) c.clouds = skyMilkyWay(g, theme, S, w, h);
  if (S.stars) skyStars(g, S, w, h, sun, veil);
  if (S.meteors) skyMeteors(g, theme, S, w, h);
  if (S.moon) moonDisc(g, S, sun);
  else if (sun && !S.sun.veiled) sunDisc(g, theme, S, sun);
  if (S.deck) c.clouds = skyClouds(g, theme, S, w, h, sun);
  if (S.heaps) c.clouds = skyHeaps(g, theme, S, w, h, sun);
  if (S.lens) c.clouds = skyLens(g, theme, S, w, h, sun);
  if (S.ash) c.clouds = skyAsh(g, theme, S, w, h);
  if (S.wisps) c.clouds = skyWisps(g, theme, S, w, h, sun);
  if (S.nimbus) c.clouds = skyNimbus(g, theme, S, w, h, sun);
  return c;
}

// The first stars, overhead where the sky is darkest and fading toward the glow, and the evening
// star, brightest of them, up to the side of the sun (Venus is never far from it). Under a moon,
// the stars near it are washed out (moon.wash: they start to fade that many of its radii away,
// the second, and are gone by the first; 7 and 3 if not given), and the brightest is where the
// style puts it. A style with
// band fills that much of the sky's height with stars, spread evenly down it rather than crowded
// overhead, as on a dark night far from any town; tints colours the bigger ones, and dipper adds
// the Big Dipper. veil, if given, says how far an aurora hides a star at a point (0 to 1).
function skyStars(g, S, w, h, sun, veil) {
  const u = RES, band = h * (S.band ?? 0.3), r = rng(31), [w0, w1] = (S.moon && S.moon.wash) || [3, 7];
  const n = Math.round((S.stars * (w / u) * (band / u)) / 10000);
  g.save();
  g.fillStyle = '#fff6f0';
  for (let i = 0; i < n; i++) {
    const y = band * (S.band ? r() : r() * r()), x = r() * w, big = r() < 0.2;
    let a = (0.45 + 0.55 * r()) * (1 - y / band) ** 1.5;
    // a moon washes out the stars near it, and a bright aurora hides the faint ones
    if (S.moon) a *= sstep(w0, w1, Math.hypot(x - sun.x, y - sun.y) / sun.r);
    if (veil) a *= 1 - veil(x, y);
    if (S.tints) g.fillStyle = big ? S.tints[(r() * S.tints.length) | 0] : '#fff6f0';
    g.globalAlpha = a;
    g.beginPath();
    g.arc(x, y, u * (big ? 0.85 : 0.55), 0, TAU);
    g.fill();
  }
  if (S.dipper) bigDipper(g, S.dipper, w, h, veil);
  // the evening star, with a glint, or a style's brightest star where it puts it
  const vx = S.star ? w * S.star[0] : sun.x + Math.min(0.78 * h, 0.4 * w), vy = S.star ? h * S.star[1] : h * 0.12;
  g.globalAlpha = veil ? 1 - veil(vx, vy) : 1;
  starGlint(g, vx, vy, 3.4 * u, u);
  g.restore();
}

// A bright star's glint: a soft glow, four thin spikes and a round core.
function starGlint(g, x, y, vr, u) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const gl = g.createRadialGradient(x, y, 0, x, y, vr * 1.6);
  gl.addColorStop(0, 'rgba(255,240,230,0.5)');
  gl.addColorStop(1, 'rgba(255,200,220,0)');
  g.fillStyle = gl;
  g.fillRect(x - vr * 1.6, y - vr * 1.6, vr * 3.2, vr * 3.2);
  g.fillStyle = '#fff8f2';
  g.beginPath();
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    g.moveTo(x, y);
    g.lineTo(x + (dx * vr - dy * 0.22 * u), y + (dy * vr + dx * 0.22 * u));
    g.lineTo(x + (dx * vr + dy * 0.22 * u), y + (dy * vr - dx * 0.22 * u));
    g.closePath();
  }
  g.fill();
  g.beginPath();
  g.arc(x, y, 0.8 * u, 0, TAU);
  g.fill();
  g.restore();
}

// The Big Dipper's seven stars, Dubhe, Merak, Phecda, Megrez, Alioth, Mizar and Alkaid: where each
// is on the sky (right ascension and declination, degrees) and how bright (magnitude).
const DIPPER = [
  [165.93, 61.75, 1.8], [165.46, 56.38, 2.4], [178.46, 53.69, 2.4], [183.86, 57.03, 3.3],
  [193.51, 55.96, 1.8], [200.98, 54.93, 2.2], [206.89, 49.31, 1.9],
];

// The Big Dipper, laid out as it is on the sky (projected from its middle, east to the left, as
// it's seen looking up), centred at x and y (fractions of the width and height), turned by turn
// (radians) and deg wide for each degree (a fraction of the width, the game's field of view): each
// with a small glint, the brighter the bigger, as they're all brighter than the stars around them.
function bigDipper(g, D, w, h, veil) {
  const u = RES, rad = Math.PI / 180, k = (D.deg * w) / rad, cs = Math.cos(D.turn), sn = Math.sin(D.turn);
  const ra0 = 186 * rad, de0 = 55.5 * rad;
  for (const [ra, de, mag] of DIPPER) {
    const dr = ra * rad - ra0, d = de * rad, cc = Math.sin(de0) * Math.sin(d) + Math.cos(de0) * Math.cos(d) * Math.cos(dr);
    const xi = (Math.cos(d) * Math.sin(dr)) / cc, eta = (Math.cos(de0) * Math.sin(d) - Math.sin(de0) * Math.cos(d) * Math.cos(dr)) / cc;
    const px = -xi * k, py = -eta * k, x = w * D.x + px * cs - py * sn, y = h * D.y + px * sn + py * cs;
    g.globalAlpha = veil ? 1 - 0.5 * veil(x, y) : 1;
    starGlint(g, x, y, u * (2.9 - 0.5 * mag), u * (1.05 - 0.12 * mag));
  }
}

// The sun: a bloom around it, then the disc, its first colour at the top turning to its second
// toward the bottom (the sunset's gold to pink), with any stripes cut through it so the glow
// behind shows, and, if the style has one, a white glare over its edge, the way the eye loses the
// edge of a blazing sun.
function sunDisc(g, theme, S, sun) {
  const s = theme.sun, { x, y, r } = sun;
  const c1 = hex(s.c1), c2 = S.tint ? skyNamed(theme)[S.tint] : hex(s.c2), k = S.disc ?? 1;
  if (!(S.glow && S.glow.bloom)) sunBloom(g, theme, S, sun, -Infinity, -Infinity, Infinity, Infinity);
  const o = 2, D = Math.ceil(2 * r + 2 * o);
  const [sc, sg] = canvas(D, D, true);
  const gr = sg.createLinearGradient(0, o, 0, o + 2 * r);
  gr.addColorStop(0, rgbCss(mixRgb(c1, WHITE, 0.4)));
  gr.addColorStop(0.28, rgbCss(c1));
  gr.addColorStop(0.55, rgbCss(mixRgb(c1, c2, 0.45 * k)));
  gr.addColorStop(0.8, rgbCss(mixRgb(c1, c2, k)));
  sg.fillStyle = gr;
  sg.beginPath();
  sg.arc(o + r, o + r, r, 0, TAU);
  sg.fill();
  if (s.stripes) {
    const T = S.stripes;
    sg.globalCompositeOperation = 'destination-out';
    for (let at = T.from, gap = T.gap; at < 1; at += T.step, gap *= T.grow) sg.fillRect(0, o + r + at * r, D, gap * r);
  }
  g.drawImage(sc, x - r - o, y - r - o);
  if (S.glare) {
    g.save();
    g.globalCompositeOperation = 'screen';
    const gl = g.createRadialGradient(x, y, r * 0.55, x, y, r * 1.7);
    gl.addColorStop(0, rgbaCss(WHITE, S.glare));
    gl.addColorStop(0.45, rgbaCss(mixRgb(c1, WHITE, 0.5), S.glare * 0.45));
    gl.addColorStop(1, rgbaCss(c1, 0));
    g.fillStyle = gl;
    g.fillRect(x - r * 1.7, y - r * 1.7, r * 3.4, r * 3.4);
    g.restore();
  }
}

// The moon's seas, as they look from Japan (where they make a rabbit pounding rice): where each is
// on the disc and how far it reaches across and down (fractions of the radius), and its tilt.
const MOON_SEAS = [
  [-0.6, 0.02, 0.26, 0.5, 0.15], [-0.28, -0.38, 0.3, 0.25, 0], [-0.05, -0.72, 0.42, 0.07, 0.1], [0.2, -0.36, 0.16, 0.15, 0],
  [0.33, -0.06, 0.2, 0.17, 0.3], [0.68, -0.28, 0.11, 0.09, 0], [0.56, 0.18, 0.13, 0.2, -0.2], [0.33, 0.3, 0.09, 0.09, 0],
  [-0.18, 0.4, 0.2, 0.15, 0], [-0.44, 0.44, 0.1, 0.1, 0], [0.02, -0.16, 0.13, 0.08, 0], [-0.26, -0.02, 0.13, 0.11, 0],
];

// The full moon: a bloom around it, then the disc, a warm white lit from the upper left turning
// lavender toward its lower edge, with its seas in one flat tone, their edges ragged, and a soft
// glare over its edge.
function moonDisc(g, S, sun) {
  if (S.moon.phase !== undefined) return crescentDisc(g, S.moon, sun);
  const M = S.moon, { x, y, r } = sun, B = S.bloom || 2.6, rr = rng(43);
  const c1 = hex(M.c1), c2 = hex(M.c2), sea = hex(M.sea);
  g.save();
  g.globalCompositeOperation = 'screen';
  const bl = g.createRadialGradient(x, y, r * 0.9, x, y, r * B);
  bl.addColorStop(0, rgbaCss(mixRgb(c1, c2, 0.5), 0.5));
  bl.addColorStop(0.3, rgbaCss(c2, 0.16));
  bl.addColorStop(1, rgbaCss(c2, 0));
  g.fillStyle = bl;
  g.fillRect(x - r * B, y - r * B, r * 2 * B, r * 2 * B);
  g.restore();
  const o = 2, D = Math.ceil(2 * r + 2 * o), mx = o + r, my = o + r;
  const [mc, mg] = canvas(D, D, true);
  const gr = mg.createLinearGradient(mx - r * 0.5, my - r, mx + r * 0.5, my + r);
  gr.addColorStop(0, rgbCss(mixRgb(c1, WHITE, 0.5)));
  gr.addColorStop(0.45, rgbCss(c1));
  gr.addColorStop(1, rgbCss(c2));
  mg.fillStyle = gr;
  mg.beginPath();
  mg.arc(mx, my, r, 0, TAU);
  mg.fill();
  mg.globalCompositeOperation = 'source-atop';
  mg.fillStyle = rgbaCss(sea, 0.75);
  for (const [sx, sy, ax, ay, tilt] of MOON_SEAS) {
    mg.save();
    mg.translate(mx + sx * r, my + sy * r);
    mg.rotate(tilt);
    mg.beginPath();
    for (let k = 0; k < 14; k++) {
      const t = (k / 14) * TAU, f = 0.86 + 0.28 * rr();
      mg[k ? 'lineTo' : 'moveTo'](Math.cos(t) * ax * r * f, Math.sin(t) * ay * r * f);
    }
    mg.closePath();
    mg.fill();
    mg.restore();
  }
  g.drawImage(mc, x - r - o, y - r - o);
  g.save();
  g.globalCompositeOperation = 'screen';
  const gl = g.createRadialGradient(x, y, r * 0.7, x, y, r * 1.45);
  gl.addColorStop(0, rgbaCss(WHITE, 0));
  gl.addColorStop(0.35, rgbaCss(mixRgb(c1, c2, 0.4), 0.32));
  gl.addColorStop(1, rgbaCss(c2, 0));
  g.fillStyle = gl;
  g.fillRect(x - r * 1.45, y - r * 1.45, r * 2.9, r * 2.9);
  g.restore();
}

// A crescent moon (moon.phase, how much of the disc is lit): the sliver lit from the side the sun
// is on, below the horizon (turn, its direction from the moon, in radians clockwise from the
// right), a warm white at the lit limb turning greyer toward the terminator, a curve that bulges
// toward the limb. The rest of the disc is lit faintly by the earth (earthshine), in the ashen blue
// ash, as strong as earth, and a soft bloom lies around it, leaning toward the lit side, reaching
// bloom of its radii (2.2 if not given).
function crescentDisc(g, M, sun) {
  const { x, y, r } = sun, B = M.bloom ?? 2.2, c1 = hex(M.c1), c2 = hex(M.c2);
  const lx = Math.cos(M.turn), ly = Math.sin(M.turn), bx = x + lx * r * 0.4, by = y + ly * r * 0.4;
  g.save();
  g.globalCompositeOperation = 'screen';
  const bl = g.createRadialGradient(bx, by, r * 0.6, bx, by, r * B);
  bl.addColorStop(0, rgbaCss(mixRgb(c1, c2, 0.5), 0.3));
  bl.addColorStop(0.3, rgbaCss(c2, 0.1));
  bl.addColorStop(1, rgbaCss(c2, 0));
  g.fillStyle = bl;
  g.fillRect(bx - r * B, by - r * B, 2 * r * B, 2 * r * B);
  g.restore();
  const o = 2, m = o + r, D = Math.ceil(2 * m), b = r * (1 - 2 * M.phase);
  const [mc, mg] = canvas(D, D, true);
  mg.translate(m, m);
  mg.rotate(M.turn);
  mg.fillStyle = rgbaCss(hex(M.ash), M.earth);
  mg.beginPath();
  mg.arc(0, 0, r, 0, TAU);
  mg.fill();
  const gr = mg.createLinearGradient(-r, 0, r, 0);
  gr.addColorStop(0, rgbCss(c2));
  gr.addColorStop(0.55, rgbCss(mixRgb(c1, c2, 0.4)));
  gr.addColorStop(0.85, rgbCss(c1));
  gr.addColorStop(1, rgbCss(mixRgb(c1, WHITE, 0.5)));
  mg.fillStyle = gr;
  mg.beginPath();
  mg.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  mg.ellipse(0, 0, Math.max(0.01, Math.abs(b)), r, 0, Math.PI / 2, -Math.PI / 2, b > 0);
  mg.fill();
  g.drawImage(mc, x - m, y - m);
}

// The cloud deck and the cirrus, painted pixel by pixel onto a layer laid over the sky. The deck is
// noise on a plane seen in perspective: each row of the sky shows the plane at a distance that
// grows toward the horizon, so the clouds are broad overhead and flatter and closer together lower
// down, and the finer octaves drop out where they'd be smaller than a pixel or two. deck: from and
// top, how far up the sky it reaches (fractions of the height above the horizon); f, its noise's
// scale; stretch, how much wider than deep its clouds are; warp, how much they're skewed; oct,
// octaves; cover, more or less cloud; bank, how much that varies across the sky; hole, how clear
// the sky is kept around the sun. The light on each cloud is how much cloud lies between it and the
// sun: a march of steps toward the sun, reaching that fraction of the height overhead and less
// lower down, absorbing by absorb; own, the march stops at the first gap, so each cloud is shaded
// only by itself and not by those between it and the sun. It's cut into flat tones, the body, the
// lit underside (above lit) and the rim (above rim), their borders made ragged by brush as a
// background painter's brush leaves them. body: the body's colour (named as the gradient's are; the
// far mountains' if not given), and shade, how far the sky's colour behind it is turned toward that
// (0.62 if not given); tint: the light's colour far from the sun (named the same way; the sun's
// pink if not given); light: its three colours, named the same way, near the sun, farther off and
// farthest, in place of tint and the ones taken from the sun. haze: from and to what height
// (fractions of the height above the horizon) the clouds sink into the sky behind them, and how
// far at the most (the sunset's, level with the sun, if not given); dim: from and to what height
// the light on them dims, and how far at the most ([0.4, 0.78, 0.4] if not given). near: how near
// the deck comes (DECK_NEAR if not given). scales: fish scales instead of the noise (see
// scaleGrid). trails: the trailing clouds of a spring dawn instead (see trailGrid), lit along the
// deck from the sun's place on its horizon (see cloudLight). below: lit from below by a city's light instead, so the
// march goes straight down and the light's colour goes by the height; silver, the moon's light on
// the edges turned to it: whole within the first many of its radii, gone by the second, and at most
// the third wide (units), with a moonlit band inside it. The cirrus is the same kind of noise
// stretched far wider, in patches.
function skyClouds(g, theme, S, w, h, sun) {
  const y1 = Math.min(h, Math.ceil(h * (1 - S.deck.from)));
  if (y1 <= 0) return;
  const grid = S.deck.scales ? scaleGrid(S, w, h, y1, sun) : S.deck.trails ? trailGrid(S, w, h, y1, sun) : cloudGrid(S, w, h, y1, sun);
  cloudLight(S.deck, h, sun, grid);
  return paintClouds(g, theme, S, w, h, sun, y1, grid);
}

// The deck sinks toward the horizon without reaching it: at a height a above the horizon (a
// fraction of the sky's), the deck is 1 / (a + DECK_NEAR) away, or 1 / (a + deck.near) for a style
// that sets it. Below DECK_CLEAR there's no cloud near enough to matter.
const DECK_NEAR = 0.12, DECK_CLEAR = -0.3;
// whether a pixel's four bytes, read as one number, start with the lowest (as on every machine the
// game runs on, but checked)
const LE32 = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

// The deck's density (den, cloud above 0), the brush (jit) and the cirrus (cir) on a grid
// interpolated to the pixels: a point to the unit down the sky and every two units across it,
// where the clouds are drawn out anyway. lit is filled in by cloudLight.
function cloudGrid(S, w, h, y1, sun) {
  const D = S.deck, C = S.cirrus, u = RES, BIG = 1 << 20, salt = 977;
  const ux = 2 * u, gw = Math.ceil(w / ux) + 2, gh = Math.ceil(y1 / u) + 2, N = gw * gh;
  const den = new Float32Array(N), lit = new Float32Array(N).fill(1), jit = new Float32Array(N), cir = new Float32Array(N);
  const A0 = DECK_NEAR, OUT = DECK_CLEAR, NMAX = 0.71, cx = w / 2, { x: sx, y: sy, r: sr } = sun;
  const hkx = 1 / (sr * 1.9), hky = 1 / (sr * 1.5);
  // The broad noise (the banks, the warp, the first two octaves and the cirrus) changes slowly
  // across a row, so it's worked out every other point and filled in between.
  const NL = (gw >> 1) + 2, lb = new Float32Array(NL), lw = new Float32Array(NL), ln = new Float32Array(NL);
  const lp = new Float32Array(NL), ls = new Float32Array(NL);
  for (let j = 0; j < gh; j++) {
    const y = j * u, a = (h - y) / h, pp = Math.max(0.02, a + A0), V = 1 / pp, row = j * gw;
    const prof = sstep(D.from, D.from + 0.14, a) * (1 - sstep(D.top - 0.16, D.top, a));
    // the octaves this row shows: none finer than 2.5 pixels down the sky
    const vv = V * D.f * D.stretch, vpx = (pp * pp * h) / (D.f * D.stretch);
    let oct = 0, norm = 0;
    while (oct < D.oct && vpx / (1 << oct) >= 2.5 * u) norm += 0.5 ** oct++;
    const rest = oct > 2 ? (NMAX * (norm - 1.5)) / norm : 0; // the most the octaves after two can add
    const hy = (y - sy) * hky, cirA = C ? sstep(C.from, C.from + 0.1, a) * (1 - sstep(0.92, 1, a)) : 0;
    const base = D.cover - 0.9 * (1 - prof);
    const deck = oct > 0 && base + D.bank * NMAX + NMAX >= OUT;
    if (!deck && !(cirA > 0)) {
      den.fill(OUT, row, row + gw); // clear sky whatever the noise
      continue;
    }
    for (let m = 0; m < NL; m++) {
      const U = (m * 2 * ux - cx) / h / pp;
      lb[m] = tnoise(U * 0.8 + 3.7, 0.5, BIG, salt + 20);
      if (deck) {
        const uu = U * D.f, wp = D.warp * tnoise(uu * 0.5, vv * 0.5, BIG, salt);
        lw[m] = wp;
        ln[m] = tnoise(uu + wp, vv, BIG, salt + 1) + (oct > 1 ? 0.5 * tnoise((uu + wp) * 2, vv * 2, BIG, salt + 2) : 0);
      }
      if (cirA > 0) {
        lp[m] = tnoise(U * 0.8, V * 1.8, BIG, salt + 41) + C.cover;
        ls[m] = lp[m] > -0.05 ? tnoise(U * 0.55, V * 26 + 3 * tnoise(U * 0.35, V * 0.8, BIG, salt + 42), BIG, salt + 40) : 0;
      }
    }
    for (let i = 0; i < gw; i++) {
      const x = i * ux, o = row + i, m = i >> 1, t = (i & 1) * 0.5;
      const hx = (x - sx) * hkx, bank = lb[m] + (lb[m + 1] - lb[m]) * t;
      let d = base + D.bank * bank - D.hole * Math.exp(-(hx * hx + hy * hy));
      if (!deck) d = OUT;
      else if (d + NMAX < OUT) d += NMAX; // clear sky whatever the noise: what it could reach is enough
      else {
        d += (ln[m] + (ln[m + 1] - ln[m]) * t) / norm;
        if (d + rest < OUT) d += rest;
        else if (oct > 2) {
          const uu = ((x - cx) / h / pp) * D.f + lw[m] + (lw[m + 1] - lw[m]) * t;
          for (let k = 2, f = 4, amp = 0.25; k < oct; k++, f *= 2, amp *= 0.5) d += (amp * tnoise(uu * f, vv * f, BIG, salt + 1 + k)) / norm;
        }
      }
      den[o] = d;
      // the brush: strokes across the sky, as long as a thirtieth of its height
      if (d > OUT) jit[o] = tnoise((x / h) * 30, (y / h) * 80, BIG, salt + 30) + 0.45 * tnoise((x / h) * 45, (y / h) * 160, BIG, salt + 31);
      if (cirA > 0) {
        const patch = lp[m] + (lp[m + 1] - lp[m]) * t;
        if (patch > 0) cir[o] = sstep(0.14, 0.32, ls[m] + (ls[m + 1] - ls[m]) * t) * sstep(0, 0.25, patch) * cirA;
      }
    }
  }
  return { ux, gw, gh, den, lit, jit, cir };
}

// The fish scales (deck.scales): cirrocumulus, the high cloud of an autumn sky, a field of small
// rounded cloudlets in rows. They lie on a plane seen in perspective like the deck's, so they're
// bigger overhead and smaller, flatter and closer together toward the horizon, and the field fades
// out where its rows would be only a few pixels apart. The rows run a little askew and wave; every
// other row is shifted by half a cloudlet, give or take, and each cloudlet is nudged from its place
// and made a little bigger or smaller. Each point belongs to whichever of the four cloudlets around
// it it lies deepest inside, so where they're big they run together into clumps, and lumps roughen
// their edges. The field comes in sheets: broad noise stretched along lines that run to the sun's
// place on the deck's horizon, so the sheets point at the sun the way bands of cloud seem to meet
// in perspective. Where a sheet thins out its cloudlets shrink and go, and the sky is kept clear
// around the sun. scales: size, the cloudlets' spacing along a row (a fraction of the sky's
// height), and deep, the rows' spacing as a fraction of that;
// turn, how far the rows are turned (radians); rx and ry, a cloudlet's half-width and half-depth
// (fractions of the spacing) at big, its size where the field is whole; vary, how much the sizes
// vary; jitter, how far they're nudged across and down; stagger, the give or take in each row's
// shift; wave, how far the rows wave; patch, the sheets' noise scale across and along; cover, from
// where the sheets start to where they're whole (on their noise); hole, how clear the sky is kept
// around the sun and how far (radii); lump, the lumps' strength. The same grid as cloudGrid's.
function scaleGrid(S, w, h, y1, sun) {
  const D = S.deck, F = D.scales, u = RES, BIG = 1 << 20, salt = 613;
  const ux = 2 * u, gw = Math.ceil(w / ux) + 2, gh = Math.ceil(y1 / u) + 2, N = gw * gh;
  const den = new Float32Array(N).fill(DECK_CLEAR), lit = new Float32Array(N).fill(1), jit = new Float32Array(N), cir = new Float32Array(N);
  const A0 = D.near ?? DECK_NEAR, cx = w / 2, { x: sx, y: sy, r: sr } = sun;
  const cs = Math.cos(F.turn), sn = Math.sin(F.turn);
  const iu = 1 / F.size, iv = 1 / (F.size * F.deep), irx = 1 / F.rx, iry = 1 / F.ry, hk = 1 / (sr * F.hole[1]);
  const aim = (sx - cx) / h;
  const NL = (gw >> 1) + 2, lpn = new Float32Array(NL), lwv = new Float32Array(NL);
  for (let j = 0; j < gh; j++) {
    const y = j * u, a = (h - y) / h, pp = Math.max(0.02, a + A0), row = j * gw;
    const cellH = F.size * F.deep * h * pp * pp;
    const prof = sstep(D.from, D.from + 0.14, a) * (1 - sstep(D.top - 0.16, D.top, a)) * sstep(2 * u, 3.5 * u, cellH);
    if (prof <= 0) continue;
    const Zp = 1 / pp, hy = (y - sy) * hk, lumpK = F.lump * sstep(4 * u, 9 * u, cellH);
    for (let m = 0; m < NL; m++) {
      const Xp = (m * 2 * ux - cx) / (pp * h), P = (Xp * cs + Zp * sn) * iu, Q = (Zp * cs - Xp * sn) * iv;
      lpn[m] = tnoise((Xp - aim * Zp) * iu * F.patch[0], Zp * iu * F.patch[1], BIG, salt) + 0.3 * tnoise(P * 0.2, Q * 0.2, BIG, salt + 1);
      lwv[m] = F.wave * tnoise(P * 0.09, Q * 0.09, BIG, salt + 2);
    }
    for (let i = 0; i < gw; i++) {
      const x = i * ux, o = row + i, m = i >> 1, t = (i & 1) * 0.5, hx = (x - sx) * hk;
      const s = sstep(F.cover[0], F.cover[1], lpn[m] + (lpn[m + 1] - lpn[m]) * t) * prof * (1 - F.hole[0] * Math.exp(-(hx * hx + hy * hy)));
      if (s <= 0.001) continue;
      const sig = s * F.big, off = 3 * (1 - sstep(0, 0.15, s));
      const Xp = (x - cx) / (pp * h), P = (Xp * cs + Zp * sn) * iu;
      const Q = (Zp * cs - Xp * sn) * iv + lwv[m] + (lwv[m + 1] - lwv[m]) * t;
      const n0 = Math.floor(Q), nb = Q - n0 < 0.5 ? n0 - 1 : n0 + 1;
      let v = -9;
      for (let k = 0; k < 2; k++) {
        const n = k ? nb : n0;
        const Pn = P + 0.5 * (n & 1) + F.stagger * ((ihash(n, 11, salt) & 1023) / 1023 - 0.5);
        const m0 = Math.floor(Pn), mb = Pn - m0 < 0.5 ? m0 - 1 : m0 + 1;
        for (let q = 0; q < 2; q++) {
          const mm = q ? mb : m0, hh = ihash(mm, n, salt + 3);
          const dp = (Pn - mm - 0.5 - F.jitter[0] * ((hh & 255) / 255 - 0.5)) * irx;
          const dq = (Q - n - 0.5 - F.jitter[1] * (((hh >>> 8) & 255) / 255 - 0.5)) * iry;
          const vv = sig * (1 + F.vary * (((hh >>> 16) & 255) / 255 - 0.5)) - Math.sqrt(dp * dp + dq * dq);
          if (vv > v) v = vv;
        }
      }
      v -= off;
      if (v > -1.5 && lumpK > 0) v += lumpK * tnoise(P * 3.1, Q * 4.3, BIG, salt + 4);
      den[o] = 0.1 * v;
      if (v > -2) jit[o] = tnoise((x / h) * 30, (y / h) * 80, BIG, salt + 30) + 0.45 * tnoise((x / h) * 45, (y / h) * 160, BIG, salt + 31);
    }
  }
  return { ux, gw, gh, den, lit, jit, cir };
}

// The trailing clouds of a spring dawn (deck.trails): long, thin streaks lying across the sky over
// the mountains' rim (tanabiku, to trail), in lanes on a plane seen in perspective like the
// deck's: the far ones low over the rim, thin and close together, the near ones higher, longer,
// thicker and farther apart. Each streak is thickest a little off its middle, and each end is
// either drawn out into a long, thin tip or left fuller. Its bottom edge is straight and its top
// ragged, in lumps, the way a painter lays a cloud's underside in level strokes and its top in
// slanting ones. It swells and thins along its length and can break, and some have a thinner
// strand beside them. They thin out toward the sun, so its disc stays clear. The density is the
// depth into a streak, less toward its tips, so they're lit through. The same grid as cloudGrid's,
// with graze set for their light (see cloudLight).
//
// trails: seed; from and top, the heights of the lowest and highest lanes (fractions of the sky's
// height above its foot); lane, the step from one lane to the next, at the least and the most (on the deck, where 1 is the
// distance overhead); jit, how far a streak can stand from its lane (the same); long, how long a
// streak is (half its length, the same), and span, how much longer they are in the lowest lane and
// in the highest; thick, how thick it is (half its depth, the same); min, how thin it can look at
// the least (half its thickness on the screen, units); thin, how thick a tip looks where it ends,
// and from what thickness it's whole (all of its thickness on the screen, units), so it ends
// rather than running on as a hairline; gap, the step from one streak to the next in a lane, after
// its own length (half-lengths); fill, the chance that a place in a lane has a streak, low over
// the rim and overhead; ends, the shapes of a streak's ends, a fuller end's and then a tip's, as
// for the lens clouds (see skyLens); tips, the chance that an end is a tip; off, how far its
// thickest point can stand from its middle (half-lengths); low, how much of its thickness lies
// below its middle line (out of 2); tilt, how far it can slant (depth across the deck); wave, how
// far its middle line waves (half-thicknesses); swell, how much it swells and thins along its
// length; lump, how big the lumps along its top are (for its thickness) and how long
// (half-thicknesses, on the screen); rag, how ragged its edges are; breaks, how many places along
// it can break, and from where on their noise it's broken to where it's whole; twin, the chance
// that it has a thinner strand beside it; hole, how far the streaks thin out toward the sun, and
// how far from it they start to (radii).
function trailGrid(S, w, h, y1, sun) {
  const D = S.deck, F = D.trails, u = RES, BIG = 1 << 20, salt = 811, r = rng(F.seed);
  const ux = 2 * u, gw = Math.ceil(w / ux) + 2, gh = Math.ceil(y1 / u) + 2, N = gw * gh;
  const den = new Float32Array(N).fill(DECK_CLEAR), lit = new Float32Array(N).fill(1), jit = new Float32Array(N), cir = new Float32Array(N);
  const A0 = D.near ?? DECK_NEAR, cx = w / 2, { x: sx, y: sy, r: sr } = sun;
  const lerp = (a, b, t) => a + (b - a) * t, pick = (A) => lerp(A[0], A[1], r());
  const list = [];
  const end = (tip) => (tip ? [pick(F.ends[2]), pick(F.ends[3])] : [pick(F.ends[0]), pick(F.ends[1])]);
  const add = (X, Z, L, T, tips) => {
    const pp = 1 / Z;
    T = Math.max(T, (F.min * u) / (h * pp * pp));
    list.push({ X, Z, L, T, m: (2 * r() - 1) * F.off, EL: end(r() < tips), ER: end(r() < tips), tilt: (2 * r() - 1) * F.tilt, n: r() * 512 });
  };
  for (let Z = 1 / (F.from + A0) - r() * F.lane[0]; Z > 1 / (F.top + A0); Z -= pick(F.lane)) {
    const pp = 1 / Z, up = sstep(F.from, F.top, pp - A0), fill = lerp(F.fill[0], F.fill[1], up), span = lerp(F.span[0], F.span[1], up);
    const Xb = (w - cx) / (h * pp);
    for (let X = -cx / (h * pp) - r() * F.long[1] * span; X < Xb; ) {
      const L = pick(F.long) * span, Zs = Z + (2 * r() - 1) * F.jit, T = pick(F.thick);
      if (r() < fill) {
        add(X + L, Zs, L, T, F.tips);
        // a thinner strand beside it, above or below, drawn out at both ends
        if (r() < F.twin) add(X + L + (2 * r() - 1) * 0.4 * L, Zs + (r() < 0.5 ? -1 : 1) * T * pick([2.4, 3.4]), L * pick([0.35, 0.7]), T * pick([0.4, 0.65]), 1);
      }
      X += L * (2 + pick(F.gap));
    }
  }
  // the profile along a streak, from 0 at its tips to 1 at its thickest
  const prof = (P, q) => {
    const left = q < P.m, z = Math.abs(q - P.m) / (left ? 1 + P.m : 1 - P.m);
    if (z >= 1) return 0;
    const E = left ? P.EL : P.ER;
    return Math.pow(1 - Math.pow(z, E[0]), E[1]);
  };
  const hk = 1 / (sr * F.hole[1]), lo = F.low, hi = 2 - F.low;
  for (const P of list) {
    const pc = 1 / P.Z, sway = Math.abs(P.tilt) * P.L + F.wave * P.T * 0.7;
    const zA = P.Z - P.T * hi * (1 + F.lump[0]) * 1.3 - sway, zB = P.Z + P.T * lo * 1.3 + sway;
    if (zA <= 0) continue;
    const yA = h * (1 - (1 / zA - A0)) - 2 * u, yB = h * (1 - (1 / zB - A0)) + 2 * u;
    const j0 = Math.max(0, Math.floor(yA / u)), j1 = Math.min(gh - 1, Math.ceil(yB / u));
    const lumpX = 1 / (F.lump[1] * P.T * pc), ragX = 1 / (2.5 * P.T * pc), ragZ = 0.6 / P.T;
    for (let j = j0; j <= j1; j++) {
      const y = j * u, pp = (h - y) / h + A0;
      if (pp <= 0.02) continue;
      const Zp = 1 / pp, row = j * gw, hy = (y - sy) * hk * 1.3;
      const i0 = Math.max(0, Math.floor((cx + (P.X - P.L) * h * pp) / ux)), i1 = Math.min(gw - 1, Math.ceil((cx + (P.X + P.L) * h * pp) / ux));
      for (let i = i0; i <= i1; i++) {
        const x = i * ux, X = (x - cx) / (h * pp), q = (X - P.X) / P.L;
        let f = prof(P, q);
        if (f <= 0) continue;
        f *= (1 + F.swell * tnoise(q * 1.7 + P.n, 0.5, BIG, salt + 1)) * sstep(F.breaks[1], F.breaks[2], tnoise(q * F.breaks[0] + P.n, 1.5, BIG, salt + 2));
        const hx = (x - sx) * hk;
        f *= 1 - F.hole[0] * Math.exp(-(hx * hx + hy * hy));
        if (f <= 0.002) continue;
        const dz = Zp - P.Z - P.tilt * (X - P.X) - F.wave * P.T * tnoise(q * 1.3 + P.n, 2.5, BIG, salt + 3), t = P.T * f;
        let e = dz >= 0 ? dz / (t * lo) : -dz / (t * hi * (1 + F.lump[0] * tnoise(X * lumpX + P.n, 3.5, BIG, salt + 4)));
        e += F.rag * tnoise(X * ragX + P.n, Zp * ragZ, BIG, salt + 5) * (dz >= 0 ? 0.35 : 1);
        // a tip ends where it would look thinner than a pixel or two, rather than as a hairline
        e += 1 - sstep(F.thin[0], F.thin[1], (2 * t * h * pp * pp) / u);
        const v = Math.max(-1, 1 - e), d = v > 0 ? 0.3 * v * Math.min(1, 0.35 + f) : 0.3 * v;
        if (d > den[row + i]) den[row + i] = d;
      }
    }
  }
  // the brush, as for the deck
  for (let j = 0; j < gh; j++) {
    const y = j * u;
    for (let i = 0, o = j * gw; i < gw; i++, o++) {
      if (den[o] > DECK_CLEAR) jit[o] = tnoise(((i * ux) / h) * 30, (y / h) * 80, BIG, salt + 30) + 0.45 * tnoise(((i * ux) / h) * 45, (y / h) * 160, BIG, salt + 31);
    }
  }
  return { ux, gw, gh, den, lit, jit, cir, cx, graze: true };
}

// The light on the deck: how much cloud lies between each point of the grid and the sun, or for
// a city's light, the city below it. With graze (the trailing clouds'), the
// sun is on the horizon and its light comes along the deck.
function cloudLight(D, h, sun, { ux, gw, gh, den, lit, cx, graze }) {
  const u = RES, A0 = D.near ?? DECK_NEAR, OUT = DECK_CLEAR, { x: sx, y: sy } = sun;
  const at = (qx, qy) => {
    if (qx < 0 || qy < 0 || qx >= gw - 1 || qy >= gh - 1) return 0;
    const i0 = qx | 0, j0 = qy | 0, tx = qx - i0, ty = qy - j0, o = j0 * gw + i0;
    const top = den[o] + (den[o + 1] - den[o]) * tx, bot = den[o + gw] + (den[o + gw + 1] - den[o + gw]) * tx;
    return top + (bot - top) * ty;
  };
  if (graze) {
    // A thin deck's light, with the sun on the horizon: it comes along the deck from the sun's place
    // on its horizon, so it enters each cloud by its far edge, the bottom one on the screen,
    // wherever the cloud is. The steps are taken on the deck (where 1 is the distance overhead,
    // and reach is how far they go) and looked up on the screen.
    const st = D.reach / D.steps, vx = (sx - cx) / h, nk = st / Math.hypot(vx, 1), dX = vx * nk;
    for (let j = 0; j < gh; j++) {
      const y = j * u, pp = Math.max(0.02, (h - y) / h + A0), Z = 1 / pp;
      for (let i = 0; i < gw; i++) {
        const o = j * gw + i;
        if (den[o] <= OUT) continue;
        const X = (i * ux - cx) / (h * pp);
        let tau = Math.max(0, den[o]) * 0.6;
        for (let s = 1; s <= D.steps; s++) {
          const ps = 1 / (Z + nk * s), as = ps - A0;
          if (as <= 0) break;
          const v = at((cx + (X + dX * s) * h * ps) / ux, (h * (1 - as)) / u);
          if (v > 0) tau += v;
          else if (D.own) break;
        }
        lit[o] = Math.exp(-D.absorb * tau);
      }
    }
    return;
  }
  for (let j = 0; j < gh; j++) {
    const y = j * u, a = (h - y) / h, step = (D.reach * h * Math.max(0.15, a + A0)) / D.steps;
    for (let i = 0; i < gw; i++) {
      const o = j * gw + i;
      if (den[o] <= OUT) continue;
      // toward the sun, or for a city's light, straight down
      const dx = D.below ? 0 : sx - i * ux, dy = D.below ? 1 : sy - y, k = step / (Math.sqrt(dx * dx + dy * dy) || 1);
      const sxk = (dx * k) / ux, syk = (dy * k) / u; // a step, in cells
      let tau = Math.max(0, den[o]) * 0.6;
      for (let s = 1; s <= D.steps; s++) {
        const v = at(i + sxk * s, j + syk * s);
        if (v > 0) tau += v;
        else if (D.own) break;
      }
      lit[o] = Math.exp(-D.absorb * tau);
    }
  }
}

// Paints the deck and the cirrus from the grid onto a layer laid over the sky. The light's colour
// goes with the distance from the sun: gold by it, orange, then the sun's pink far off (or the
// style's tint). The body is the sky's colour at its height deepened toward the far mountains'
// violet (or the style's body colour). A city's light goes with the height instead, and its clouds'
// bodies are a bluer violet; the moon silvers the edges turned to it, brightest and widest near it.
function paintClouds(g, theme, S, w, h, sun, y1, { ux, gw, gh, den, lit, jit, cir }) {
  const D = S.deck, C = S.cirrus, u = RES, N = gw * gh, { x: sx, y: sy, r: sr } = sun, below = !!D.below;
  const stops = skyStops(theme);
  const s2 = hex(theme.sky[2]);
  let body = D.body ? skyNamed(theme)[D.body] : theme.far ? hex(theme.far.color) : mixRgb(hex(theme.sky[0]), hex(theme.sky[1]), 0.6);
  // a city's clouds: a bluer violet, lighter than the dark sky overhead and darker than its glow
  if (below) body = mixRgb(body, [110, 90, 190], 0.35);
  // cream: the rim's colour (under a moon, its silver); glow: the pale edge of a city's light,
  // where it's brightest
  const LN = 256, LUT = new Float32Array(LN * 3);
  let cream, glow = WHITE, lk;
  if (below) {
    // a city's light, by the height: hot low down, rose, then mauve overhead
    const hot = mixRgb(DOME, s2, 0.12), rose = mixRgb(DOME, s2, 0.42), mauve = mixRgb(s2, [150, 120, 230], 0.35);
    lk = LN - 1;
    for (let k = 0; k < LN; k++) {
      const a = k / (LN - 1);
      LUT.set(a < 0.4 ? mixRgb(hot, rose, sstep(0.1, 0.4, a)) : mixRgb(rose, mauve, sstep(0.4, 0.9, a)), k * 3);
    }
    cream = mixRgb(hex(S.moon.c2), WHITE, 0.4);
    glow = mixRgb(DOME, WHITE, 0.55);
  } else {
    const c1 = hex(theme.sun.c1), c2 = hex(theme.sun.c2), named = skyNamed(theme);
    let gold = mixRgb(c1, s2, 0.45), orange = mixRgb(s2, c2, 0.25), pink = D.tint ? named[D.tint] : mixRgb(c2, s2, 0.2);
    if (D.light) [gold, orange, pink] = D.light.map((k) => named[k]);
    cream = mixRgb(c1, WHITE, 0.3);
    lk = (LN - 1) / (2 * h);
    for (let k = 0; k < LN; k++) {
      const dist = (2 * k) / (LN - 1);
      LUT.set(dist < 0.5 ? mixRgb(gold, orange, sstep(0.15, 0.5, dist)) : mixRgb(orange, pink, sstep(0.5, 1.3, dist)), k * 3);
    }
  }
  const [cr, cg, cb] = cream, [Gr, Gg, Gb] = glow;
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), P = img.data;
  // the cells with cloud or cirrus at any corner, which are all that need painting
  const act = new Uint8Array(N);
  for (let o = 0; o < N - gw - 1; o++) {
    act[o] = den[o] > -0.06 || den[o + 1] > -0.06 || den[o + gw] > -0.06 || den[o + gw + 1] > -0.06 ||
      cir[o] > 0 || cir[o + 1] > 0 || cir[o + gw] > 0 || cir[o + gw + 1] > 0 ? 1 : 0;
  }
  for (let py = 0; py < y1; py++) {
    const fy = (py + 0.5) / u, j0 = Math.min(gh - 2, fy | 0), ty = fy - j0;
    const a = (h - py - 0.5) / h;
    const [kr, kg, kb] = skyAt(stops, py + 0.5, h);
    const [dr, dg, db] = coolRgb(mixRgb([kr, kg, kb], body, D.shade ?? 0.62), 0.3);
    // low clouds, level with the sun, are darker and sink into the glow; a city's light keeps them
    // lit, and sinks them into it lower down
    const dim = D.dim || [0.4, 0.78, 0.4], lite = below ? 1 : 1 - dim[2] + dim[2] * sstep(dim[0], dim[1], a);
    const haze = D.haze ? D.haze[2] * (1 - sstep(D.haze[0], D.haze[1], a)) : 0.85 * (1 - sstep(0.4, 0.62, a));
    const ddy = (py - sy) * (below ? 1 : 1.3), ri = below ? Math.round(Math.max(0, Math.min(1, a)) * lk) * 3 : 0;
    for (let i0 = 0, o = j0 * gw; i0 * ux < w; i0++, o++) {
      if (!act[o]) continue;
      const d00 = den[o], d10 = den[o + 1], d01 = den[o + gw], d11 = den[o + gw + 1];
      const e00 = cir[o], e10 = cir[o + 1], e01 = cir[o + gw], e11 = cir[o + gw + 1];
      const deck = d00 > -0.06 || d10 > -0.06 || d01 > -0.06 || d11 > -0.06;
      const streak = e00 > 0 || e10 > 0 || e01 > 0 || e11 > 0;
      for (let qx = i0 * ux, qe = Math.min(w, qx + ux); qx < qe; qx++) {
        const tx = (qx + 0.5) / ux - i0;
        const ddx = qx - sx, dpx = Math.sqrt(ddx * ddx + ddy * ddy);
        const li = below ? ri : Math.min(LN - 1, (dpx * lk) | 0) * 3, Lr = LUT[li], Lg = LUT[li + 1], Lb = LUT[li + 2];
        const near = below ? 1 - sstep(D.silver[0], D.silver[1], dpx / sr) : 1 - sstep(0.2, 0.7, dpx / h);
        // the cirrus, under the deck
        let ea = 0, er = 0, eg = 0, eb = 0;
        if (streak) {
          const e = (e00 + (e10 - e00) * tx) * (1 - ty) + (e01 + (e11 - e01) * tx) * ty;
          if (e > 0) {
            const m = 0.15 + 0.3 * near;
            ea = e * C.k;
            er = Lr + (cr - Lr) * m;
            eg = Lg + (cg - Lg) * m;
            eb = Lb + (cb - Lb) * m;
          }
        }
        let ca = 0, r = 0, gg = 0, b = 0;
        if (deck) {
          const dTop = d00 + (d10 - d00) * tx, dBot = d01 + (d11 - d01) * tx, d = dTop + (dBot - dTop) * ty;
          // coverage: the distance to the cloud's edge in pixels, from the noise's slope
          const gx = ((d10 - d00) * (1 - ty) + (d11 - d01) * ty) / ux, gy = (dBot - dTop) / u;
          ca = Math.min(1, 0.5 + d / (Math.sqrt(gx * gx + gy * gy) + 1e-4));
          if (ca > 0) {
            const lTop = lit[o] + (lit[o + 1] - lit[o]) * tx, lBot = lit[o + gw] + (lit[o + gw + 1] - lit[o + gw]) * tx;
            const jTop = jit[o] + (jit[o + 1] - jit[o]) * tx, jBot = jit[o + gw] + (jit[o + gw + 1] - jit[o + gw]) * tx;
            const jj = jTop + (jBot - jTop) * ty, l = (lTop + (lBot - lTop) * ty) * lite + D.brush * jj;
            if (below) {
              // the moon's silver along the edges turned to it, widest nearest it, then the city's
              // light from below
              const gl = Math.sqrt(gx * gx + gy * gy) + 1e-4, face = (gx * ddx + gy * ddy) / (gl * (dpx || 1));
              const sw = near > 0 && face > 0 ? D.silver[2] * u * near * Math.sqrt(face) : 0;
              const e = sw > 0 ? d / gl + u * jj : 1e9, ms = 0.55 + 0.45 * near;
              if (e < sw) { r = dr + (cr - dr) * ms; gg = dg + (cg - dg) * ms; b = db + (cb - db) * ms; }
              else if (l > D.rim) { r = Lr + (Gr - Lr) * 0.5; gg = Lg + (Gg - Lg) * 0.5; b = Lb + (Gb - Lb) * 0.5; }
              else if (l > D.lit) { r = Lr; gg = Lg; b = Lb; }
              else if (e < 2.5 * sw) { r = dr + (cr - dr) * 0.28; gg = dg + (cg - dg) * 0.28; b = db + (cb - db) * 0.28; }
              else { r = dr; gg = dg; b = db; }
            } else if (l > D.rim - 0.06 * near) { r = Lr + (cr - Lr) * 0.6; gg = Lg + (cg - Lg) * 0.6; b = Lb + (cb - Lb) * 0.6; }
            else if (l > D.lit) { r = Lr; gg = Lg; b = Lb; }
            else { r = dr; gg = dg; b = db; }
            if (haze > 0) {
              const k = haze * (1 - 0.4 * Math.max(0, Math.min(1, l)));
              r += (kr - r) * k;
              gg += (kg - gg) * k;
              b += (kb - b) * k;
            }
          } else ca = 0;
        }
        // the deck over the cirrus
        const A = ca + ea * (1 - ca);
        if (A <= 0) continue;
        const ke = (ea * (1 - ca)) / A, p = (py * w + qx) * 4;
        P[p] = r + (er - r) * ke;
        P[p + 1] = gg + (eg - gg) * ke;
        P[p + 2] = b + (eb - b) * ke;
        P[p + 3] = A * 255;
      }
    }
  }
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  return lc;
}

// Cumulus floating across the sky, flat-based, built the way a painter builds them out of balls.
// They float at one height, so in perspective the near ones stand higher in the sky and bigger, and
// the far ones lower and smaller, down behind the mesas or the peaks. Each cloud is a heap of
// rounded domes on a flat base: the biggest a little off its middle and lower ones stepping down to
// either side. The desert's are much wider than they're tall. The alpine's and the lake's tower:
// their tallest domes are narrower, their round tops on taller feet, and the lower ones mounds.
// The lagoon's are small and many, in rows out to the horizon. Each dome is filled with lumps, and
// smaller lumps bulge out of its outline, most of all toward the top. Each lump is a sphere, and
// each pixel shows the nearest. The sun lights them from where it stands in the sky, a little from
// in front so the faces turned toward it are lit, and each lump is shaded partly as a ball and
// partly as part of its dome and its cloud, so the cloud reads as one rounded mass. Lumps cast
// short shadows on those beside and below them, and the light falls off toward the base, which is
// in shade. It's cut into flat tones: a deep tone at the base, a cool shade, a warm half-tone lit
// by the sky, the lit tone and a pale highlight on the faces turned to the sun, their borders made
// ragged by the brush. A blue sky's clouds (the cool palette) are white instead, shaded in the
// sky's blue. Over a lagoon, the light thrown up off the water tints the undersides of the lumps
// low on each cloud. The far clouds sink into the haze. The sky is left open below the sun.
// A storm, if the style has one, stands among them: a cumulonimbus far off, its tower and the
// lower towers flanking it on one flat, dark base, and its anvil spreading from behind its crown,
// with rain hanging from the base. It stands so high that the sun shines down on it. The anvil is
// a plate of flattened lumps, smooth, as it casts no shadows on itself: its top lit, its underside
// dark by the tower, where it's thick, and pale toward its thin tip, which frays, its tones'
// borders streaked along it. Returns the clouds' layer, which the tilt runs on past the sky's
// sides (fillSkyOverscan in main.js).
//
// heaps: seed; palette, 'cool' for a blue sky's tones, or 'storm' for a storm's, with a slate deep
// tone and a greyed shade, so its base and the anvil's underside stand out from a deep blue sky
// (the desert's warm ones if not given);
// rows,
// the height of each row's bases, far to near (fractions of the sky's height above its foot);
// spread, how far apart the bases in a row can be (a fraction of the row's height; 0.06 of the
// sky's if not given); tall, how tall a cloud is for the height of its base; wide, how wide it is
// for its height; gap, the step from one cloud to the next in a row (cloud widths); fall, how fast
// its domes step down from the top; cap, how much of the tallest domes is their round top, and
// half, how far they reach to either side of their middle for their height (if not given, they're
// shaped like the rest: 0.8, and 0.6 to 0.78); lump, how big its lumps are for its height; clear,
// how far from the sun the sky is kept clear (radii); front, how much of the light comes from in
// front; soft, how much of the shading follows the dome and the cloud rather than the lump, and
// mass, how much of that follows the whole cloud rather than the dome; reach, how far a shadow
// reaches (a fraction of the cloud's height); tones, where the light turns from deep to shade,
// shade to half-tone, half-tone to lit and lit to the highlight; warm, how far the lit tone and the
// highlight turn toward the sun's second colour; sea, a lagoon's light: tint, how far it turns the
// shade toward the water's colour, up, how far up a cloud it reaches (a fraction of its height),
// and at, where the light from below turns the deep tone or the shade to it; brush, how far the
// brush moves the tones' borders; far, how far the farthest row sinks into the haze, and haze, how
// far any cloud low in the sky does.
//
// storm, a cumulonimbus: x, where its tower stands across the sky (a fraction of its width); base
// and top, the heights of its base and of the tower's top (fractions of the sky's height above
// its foot); wide, how wide the tower is for its height; fall, how fast its domes step down, and
// peak, where its top stands across it (-1 to 1); lump, how big the lumps of its towers are for
// their height; flank, the towers flanking it, each [where it stands from the tower's middle, and
// how tall it is, both for the tower's height, and how wide it is for its own]; far, how far back
// it stands, as for a row, from 0, the nearest, to 1, the farthest; lift, how steeply the light
// falls on it from above at the least (0 to 1); dark, how much of the light is left at its base
// (0.36 for other clouds). anvil: top and foot, the heights of its top and of its underside by the
// tower; up and long, how far it reaches upwind and downwind of the tower's middle (for the
// tower's height); end, how far across the sky it reaches at most (a fraction of its width); tip,
// how thick it is at its tip, and droop, how far its top sags there (for its thickness by the
// tower); lump, how big the lumps it's filled with are for its thickness, and squash, how flat;
// z, how far it stands behind the tower (for its thickness); soft and brush, its own, as for the
// clouds; fray, how far along it it starts to fray, from the tower's middle to its tip. rain: at,
// where it hangs from, from and to (for the tower's height, from its middle); long, how far its
// shortest and longest streaks reach (fractions of the sky's height); slant, how far they lean for
// how far they fall; k, how thick it is; and haze, how far it fades toward the sky behind it.
function skyHeaps(g, theme, S, w, h, sun) {
  const Hp = S.heaps, r = rng(Hp.seed), u = RES;
  const lerp = (a, b, t) => a + (b - a) * t;
  // The clouds, a row at a time from near to far, across the sky with sky between them, the first
  // and last of a row reaching a little past the sides. One right in front of a nearer one is left
  // out, as the two would stack up like a tower. Each is kept clear of the sun: its top is lowered
  // a little until it is, or it's left out, leaving the sky open below the sun.
  const heaps = [], clear = Hp.clear * sun.r, NR = Hp.rows.length;
  const place = (x, yb, tall, wide, far) => {
    const dx = Math.max(0, Math.abs(x - sun.x) - wide * 0.45);
    const room = dx < clear ? yb - (sun.y + Math.sqrt(clear * clear - dx * dx)) : tall;
    if (room > tall * 0.75) heaps.push({ x, yb, tall: Math.min(tall, room), wide, far });
  };
  // A storm, if the style has one, stands first, so the rows keep clear of it: a cumulonimbus, its
  // main tower, the towers flanking it on the side it grows toward, and its anvil, all on one flat
  // base. A cloud of a row is left out wherever it would stand in front of any of them or behind.
  // Each part carries its own settings in place of the style's: how close a row's cloud may come
  // (room), its lumps' size, its top and fall, the light from above (lift), its base's darkness,
  // and for the anvil the shading's softness and brush.
  const ST = Hp.storm;
  let MAIN = -1, AN = -1;
  if (ST) {
    const yb = h - ST.base * h, tall = (ST.top - ST.base) * h, xt = ST.x * w;
    const part = (x, k, asp, more) => ({ x, yb, tall: k * tall, wide: k * tall * asp, far: ST.far, lift: ST.lift, dark: ST.dark, room: 1.1, lump: ST.lump, ...more });
    for (const [dx, k, asp] of ST.flank) heaps.push(part(xt + dx * tall, k, asp));
    MAIN = heaps.length;
    heaps.push(part(xt, 1, ST.wide, { peak: ST.peak, fall: ST.fall }));
    const A = ST.anvil, top = h - A.top * h, foot = h - A.foot * h;
    const x0 = xt - A.up * tall, x1 = Math.min(xt + A.long * tall, A.end * w);
    AN = heaps.length;
    heaps.push({ x: (x0 + x1) / 2, yb: foot, tall: foot - top, wide: x1 - x0, far: ST.far, lift: ST.lift, room: 1.1, soft: A.soft, mass: 0, brush: A.brush, anvil: { x0, x1, xt } });
  }
  for (let i = NR - 1; i >= 0; i--) {
    const ab = Hp.rows[i], far = NR > 1 ? 1 - i / (NR - 1) : 0, near = heaps.length;
    for (let x; ; ) {
      const asp = lerp(Hp.wide[0], Hp.wide[1], r()), base = ab + (r() - 0.5) * (Hp.spread === undefined ? 0.06 : Hp.spread * ab);
      const tall = base * h * lerp(Hp.tall[0], Hp.tall[1], r()), wide = tall * asp;
      if (x === undefined) x = -r() * 0.35 * wide;
      if (x + wide * 0.65 > w) break;
      const cx = x + wide / 2;
      if (!heaps.some((T, j) => j < near && Math.abs(T.x - cx) < (T.room ?? 0.55) * (T.wide + wide) * 0.5)) place(cx, h * (1 - base), tall, wide, far);
      x += wide * lerp(Hp.gap[0], Hp.gap[1], r());
    }
  }
  // Build each cloud of domes: the tallest, a little off its middle, and lower ones stepping down
  // to either side, overlapping, all on its flat base, each a round top on a short foot. Each dome
  // is filled with lumps: spheres, in pixels, z toward you, standing in rows from the base up and
  // fewer toward the top, where the dome rounds off. Then smaller lumps bulge out of the lumps on
  // its outline and here and there on its face, and smaller ones again out of those near the top.
  const domes = [], SX = [], SY = [], SZ = [], SR = [], SH = [], SQ = [];
  const TOWERING = Hp.cap !== undefined || Hp.half !== undefined, CAP = Hp.cap ?? 0.8, HALF = Hp.half || [0.6, 0.78];
  // a lump flattened to sq of its width, as an anvil's are
  const add = (x, y, z, rad, d, sq = 1) => { SX.push(x); SY.push(y); SZ.push(z); SR.push(rad); SH.push(d); SQ.push(sq); };
  // how far a dome reaches to either side of its middle, y down the sky
  const reachOf = (H, y) => (y < H.yc ? H.a * Math.sqrt(Math.max(0, 1 - ((H.yc - y) / H.b) ** 2)) : H.a * lerp(1, 0.85, (y - H.yc) / (H.yb - H.yc)));
  heaps.forEach((T, t) => {
    const zt = -T.far * h, half = T.wide / 2; // the far clouds well behind the near ones
    if (T.anvil) {
      // A storm's anvil is a plate instead: its top nearly level, sagging a little toward its tip,
      // and its underside rising from its foot by the tower toward the tip, so it thins downwind.
      const A = T.anvil, AV = ST.anvil, th0 = T.tall, top0 = T.yb - th0, n = Math.ceil(A.x1 - A.x0) + 1;
      const TOP = new Float32Array(n), BOT = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const q = Math.max(0, (A.x0 + i - A.xt) / (A.x1 - A.xt));
        TOP[i] = top0 + AV.droop * th0 * q * q;
        BOT[i] = TOP[i] + th0 * (1 - (1 - AV.tip) * q ** 0.8);
      }
      domes.push({ t, x: T.x, yb: 1e9, tall: th0, top: top0, yc: T.yb - th0 / 2, a: half * 4, b: th0 / 2, z: zt + AV.z * th0, plate: { x0: A.x0, n, TOP, BOT, th: th0, k: 1 } });
      return;
    }
    // where the top stands across the cloud (-1 to 1), and how fast the domes step down from it
    const peak = T.peak ?? (r() - 0.5) * 0.6, fall = T.fall ?? lerp(Hp.fall[0], Hp.fall[1], r());
    // how far a dome reaches to either side, and how much of it is its round top: the tallest
    // are towers if the style has them, narrower and with a taller foot, and the lower ones
    // mounds; a style without them shapes them all as mounds
    const tower = TOWERING ? (tall) => sstep(0.5, 1, tall / T.tall) : () => 0;
    const half0 = (tall) => {
      const k = r(), kt = TOWERING ? r() : k;
      return tall * lerp(lerp(0.6, 0.78, k), lerp(HALF[0], HALF[1], kt), tower(tall));
    };
    const dome = (x, tall, a, z) => {
      const tw = tower(tall);
      domes.push({ t, x, yb: T.yb, tall, top: T.yb - tall, yc: T.yb - tall * lerp(0.2, 1 - CAP, tw), a, b: tall * lerp(0.8, CAP, tw), z });
    };
    const x0 = T.x + peak * half, a0 = half0(T.tall);
    dome(x0, T.tall, a0, zt - T.tall * 0.1);
    for (const sd of [-1, 1]) {
      for (let x = x0, a = a0; ; ) {
        // the next one's height from about where it stands, and close enough to overlap this one
        const v = (x + sd * a - T.x) / half;
        if (Math.abs(v) > 0.9) break;
        const tall = T.tall * Math.max(0.3, 1 - fall * (v - peak) ** 2) * lerp(0.88, 1, r()), an = half0(tall);
        x += sd * (a + an) * lerp(0.55, 0.7, r());
        dome(x, tall, an, zt + (r() - 0.4) * tall * 0.2);
        a = an;
      }
    }
  });
  domes.forEach((H, hd) => {
    if (H.plate) {
      // The anvil's plate is filled with flattened lumps, wide and overlapping, one along its top and
      // one along its underside, smaller as it thins toward its tip.
      const PL = H.plate, AV = ST.anvil, end = PL.x0 + PL.n - 1;
      const at = (x) => { const i = Math.max(0, Math.min(PL.n - 1, Math.round(x - PL.x0))); return [PL.TOP[i], PL.BOT[i] - PL.TOP[i]]; };
      for (let x = PL.x0 + at(PL.x0)[1] * AV.lump * 0.8; x < end; ) {
        const [top, th] = at(x), R = th * AV.lump * lerp(0.9, 1.1, r()), vr = R * AV.squash;
        add(x + (r() - 0.5) * 0.2 * R, top + vr + (r() - 0.5) * 0.08 * th, H.z + (r() - 0.5) * 0.3 * R, R, hd, AV.squash);
        add(x + (r() - 0.5) * 0.3 * R, top + th - vr + (r() - 0.5) * 0.1 * th, H.z + (r() - 0.5) * 0.3 * R, R, hd, AV.squash);
        x += R * lerp(0.75, 0.95, r());
      }
      return;
    }
    const T = heaps[H.t], R0 = (T.lump ?? Hp.lump) * (T.tall + H.tall) * 0.5, lumps = [];
    for (let y = H.yb - R0 * 0.4, row = 0; y > H.top + R0 * 0.3; y -= R0 * lerp(0.75, 0.92, r()), row++) {
      const hw = reachOf(H, y), R = Math.max(R0 * 0.4, Math.min(R0, hw)) * lerp(0.9, 1.1, r());
      const sp = R * 1.25, span = Math.max(0, hw - R * 0.75), off = row & 1 ? 0.5 : 0;
      const xs = [];
      for (let j = -Math.floor(span / sp + off); j <= span / sp - off; j++) xs.push(H.x + (j + off) * sp);
      if (!xs.length) xs.push(H.x);
      for (const x0 of xs) {
        const x = x0 + (r() - 0.5) * 0.3 * R, ly = y + (r() - 0.5) * 0.4 * R, rad = R * lerp(0.85, 1.1, r());
        // on the outline: its outer side, or the top of the dome
        const out = Math.abs(x - H.x) + rad * 0.9 > hw || ly - rad < H.top + R0 * 0.8;
        lumps.push([x, Math.min(ly, H.yb - rad * 0.3), H.z + (r() - 0.5) * 0.8 * R0, rad, out]);
      }
    }
    for (const b of lumps) add(b[0], b[1], b[2], b[3], hd);
    let gen = lumps;
    for (let pass = 0; pass < 2; pass++) {
      const next = [];
      for (const [x, y, z, rad, out] of gen) {
        const hy = (H.yb - y) / T.tall; // how far up the cloud
        let n = pass ? lerp(-1.2, 2.4, hy) + r() : out ? lerp(1.5, 4, hy) + r() : r() < 0.5 ? 1 : 0;
        n = Math.round(n);
        for (let q = 0; q < n; q++) {
          // a direction over the upper and outer sides of the lump, or its front
          let vx = r() * 2 - 1 + ((x - H.x) / H.a) * 0.6, vy = 0.3 - Math.abs(r() * 2 - 1) * 1.2;
          let vz = out || pass ? r() * (pass ? 0.5 : lerp(0.25, 0.8, hy)) : lerp(0.6, 1, r());
          const vl = Math.hypot(vx, vy, vz) || 1;
          vx /= vl; vy /= vl; vz /= vl;
          const cr = rad * (pass ? lerp(0.4, 0.55, r()) : lerp(0.48, 0.64, r()));
          const cx = x + vx * rad * 0.78, cy = y + vy * rad * 0.78, cz = z + vz * rad * 0.78;
          if (cy + cr * 0.4 > H.yb) continue;
          next.push([cx, cy, cz, cr, true]);
          add(cx, cy, cz, cr, hd);
        }
      }
      gen = next;
    }
  });
  // A cloud whose lumps would reach out of the top of the sky is shrunk toward its base until they
  // don't, so it never ends in a flat cut where the tilt shows past the sky's top.
  const edge = 0.04 * h;
  for (const T of heaps) T.top = Infinity;
  for (let s = 0; s < SX.length; s++) { const T = heaps[domes[SH[s]].t]; T.top = Math.min(T.top, SY[s] - SR[s] * SQ[s]); }
  for (const T of heaps) {
    T.k = T.top < edge ? (T.yb - edge) / (T.yb - T.top) : 1;
    T.tall *= T.k;
  }
  for (let s = 0; s < SX.length; s++) {
    const T = heaps[domes[SH[s]].t], k = T.k, zt = -T.far * h;
    if (k === 1) continue;
    SX[s] = T.x + (SX[s] - T.x) * k; SY[s] = T.yb - (T.yb - SY[s]) * k; SZ[s] = zt + (SZ[s] - zt) * k; SR[s] *= k;
  }
  for (const H of domes) {
    const T = heaps[H.t], k = T.k;
    if (k === 1) continue;
    H.x = T.x + (H.x - T.x) * k; H.yc = T.yb - (T.yb - H.yc) * k; H.a *= k; H.b *= k;
    if (H.plate) Object.assign(H.plate, { k, cx: T.x, cy: T.yb });
  }
  const NS = Math.min(SX.length, 32767), NT = heaps.length;
  if (!NS) return;
  // The layer reaches down to the lowest base, or the ends of a storm's rain.
  let low = Math.max(...heaps.map((T) => T.yb));
  if (ST && ST.rain) low = Math.max(low, heaps[MAIN].yb + ST.rain.long[1] * h);
  const y1 = Math.min(h, Math.ceil(low));
  const N = w * y1, ZB = new Float32Array(N).fill(-1e9), ID = new Int16Array(N).fill(-1), CV = new Float32Array(N);
  const HI = new Int8Array(N).fill(-1); // the cloud each pixel shows
  // Each lump into the buffers, a row at a time across it: the nearest surface wins each pixel,
  // and the outline is smoothed.
  for (let s = 0; s < NS; s++) {
    const X = SX[s], Y = SY[s], Z = SZ[s], R = SR[s], H = domes[SH[s]], yb = H.yb, tw = H.t;
    if (SQ[s] !== 1) {
      // a flattened lump: an ellipsoid as wide as it's deep and sq of that tall, its outline
      // smoothed by how far each pixel is from it
      const sq = SQ[s], is2 = 1 / (sq * sq), vr = R * sq, R2 = R * R;
      const y0 = Math.max(0, Math.floor(Y - vr - 0.5)), ye = Math.min(y1 - 1, Math.floor(Y + vr + 0.5));
      for (let py = y0; py <= ye; py++) {
        const dp = py + 0.5 - Y, dy2 = dp * dp * is2, bc = Math.min(1, yb - py);
        if (bc <= 0) break;
        const hx = (R + 0.5) * Math.sqrt(Math.max(0, 1 - (dp / (vr + 0.5)) ** 2)) + 1;
        const x0 = Math.max(0, Math.floor(X - hx)), x1 = Math.min(w - 1, Math.floor(X + hx));
        for (let px = x0, o = py * w + x0; px <= x1; px++, o++) {
          const dx = px + 0.5 - X, d2 = dx * dx + dy2, d = Math.sqrt(d2);
          // how far inside the outline, in pixels
          const din = d > 1e-6 ? ((R - d) * d) / Math.sqrt(dx * dx + dy2 * is2) : vr;
          if (din <= -0.5) continue;
          const c = Math.min(1, din + 0.5) * bc;
          if (c > CV[o]) CV[o] = c;
          const dz = ZB[o] - Z;
          if (d2 < R2) {
            const q = R2 - d2;
            if (dz < 0 || q > dz * dz) { ZB[o] = Z + Math.sqrt(q); ID[o] = s; HI[o] = tw; }
          } else if (dz < 0) { ZB[o] = Z; ID[o] = s; HI[o] = tw; }
        }
      }
      continue;
    }
    const R2 = R * R, Ro = (R + 0.5) ** 2, Ri = R > 0.5 ? (R - 0.5) ** 2 : 0;
    const y0 = Math.max(0, Math.floor(Y - R - 0.5)), ye = Math.min(y1 - 1, Math.floor(Math.min(Y + R + 0.5, yb)));
    for (let py = y0; py <= ye; py++) {
      const dy = py + 0.5 - Y, dy2 = dy * dy, bc = Math.min(1, yb - py);
      if (bc <= 0) break;
      if (dy2 >= Ro) continue;
      const hs = Math.sqrt(Ro - dy2);
      const x0 = Math.max(0, Math.floor(X - hs - 0.5)), x1 = Math.min(w - 1, Math.floor(X + hs - 0.5));
      for (let px = x0, o = py * w + x0; px <= x1; px++, o++) {
        const dx = px + 0.5 - X, d2 = dx * dx + dy2;
        if (d2 >= Ro) continue;
        if (d2 < Ri) { if (bc > CV[o]) CV[o] = bc; }
        else { const c = (R + 0.5 - Math.sqrt(d2)) * bc; if (c > CV[o]) CV[o] = c; }
        const dz = ZB[o] - Z;
        if (d2 < R2) {
          const q = R2 - d2;
          if (dz < 0 || q > dz * dz) { ZB[o] = Z + Math.sqrt(q); ID[o] = s; HI[o] = tw; }
        } else if (dz < 0) { ZB[o] = Z; ID[o] = s; HI[o] = tw; }
      }
    }
  }
  // The tones, from the sun's colours and the sky's: warm under the desert's gold sky, and under a
  // blue one (the cool palette) white, shaded in the sky's blue. A storm's (the storm palette) are
  // white too, but darker in shade, down to a slate base, and mixed from the sky's middle blue, as
  // the canyon's horizon is sand, which would turn them beige.
  const stops = skyStops(theme);
  const [s0, s1, s2] = theme.sky.map(hex), c1 = hex(theme.sun.c1), c2 = hex(theme.sun.c2);
  const TONES = Hp.palette === 'cool' ? [
    mixRgb(mixRgb(s0, s1, 0.5), [120, 130, 180], 0.45), // deep
    mixRgb(mixRgb(s1, s2, 0.5), [160, 175, 220], 0.3), // shade: the sky's blue
    mixRgb(s2, [180, 200, 238], 0.4), // half-tone, lit by the sky
    mixRgb(s2, WHITE, 0.35), // lit
    mixRgb(c1, WHITE, 0.5), // highlight
  ] : Hp.palette === 'storm' ? [
    mixRgb(s1, [60, 60, 76], 0.78), // deep: a storm's dark base, slate, so it stands out from the deep blue sky up high
    mixRgb(s1, [110, 118, 150], 0.6), // shade: the sky's blue, greyed
    mixRgb(s1, [236, 240, 250], 0.62), // half-tone, lit by the sky
    mixRgb(s1, WHITE, 0.86), // lit
    mixRgb(c1, WHITE, 0.5), // highlight
  ] : [
    mixRgb(coolRgb(mixRgb(s1, s0, 0.35), 1.05), [118, 92, 138], 0.42), // deep
    mixRgb(coolRgb(mixRgb(s2, s1, 0.5), 0.8), [168, 140, 178], 0.38), // shade
    mixRgb(mixRgb(s2, s1, 0.55), c2, 0.25), // half-tone, lit by the sky
    mixRgb(c1, s2, 0.28), // lit
    mixRgb(c1, WHITE, 0.55), // highlight
  ];
  // a summer sun's warmth on the faces turned to it, and a lagoon's light, thrown up off the water:
  // the shade turned toward the water's colour
  if (Hp.warm) for (const i of [3, 4]) TONES[i] = mixRgb(TONES[i], c2, Hp.warm);
  const SEA = Hp.sea;
  if (SEA) TONES.push(mixRgb(TONES[1], hex(theme.water ? theme.water.c[0] : '#1ccfd6'), SEA.tint));
  const NTONE = TONES.length;
  const [T0, T1, T2, T3] = Hp.tones, BIG = 1 << 20, salt = 613;
  // how much of each cloud's shading follows its dome and its whole, and its brush: an anvil's
  // smoother than a heap's, and its brush stronger
  const SB = heaps.map((T) => T.soft ?? Hp.soft), SM = heaps.map((T) => T.mass ?? Hp.mass), BRU = heaps.map((T) => T.brush ?? Hp.brush);
  // long, thin strands along an anvil, about -1 to 1
  const streak = (x, y) => tnoise((x / h) * 5, (y / h) * 55, BIG, salt + 21) + 0.5 * tnoise((x / h) * 12, (y / h) * 130, BIG, salt + 22);
  // An anvil frays toward its tip, as its ice spreads thin downwind: from part way along it the
  // strands thin and the gaps between them widen, until only wisps are left past its tip.
  if (ST) {
    const T = heaps[AN], A = T.anvil, k = T.k, xf0 = A.xt + ST.anvil.fray * (A.x1 - A.xt);
    const ye = Math.min(y1, Math.ceil(T.yb + T.tall));
    for (let py = 0; py < ye; py++) {
      for (let px = Math.max(0, Math.floor(T.x + (xf0 - T.x) * k)), o = py * w + px; px < w; px++, o++) {
        if (HI[o] !== AN || CV[o] <= 0) continue;
        const fx = px + 0.5, q = (T.x + (fx - T.x) / k - xf0) / (A.x1 - xf0);
        if (q > 0) CV[o] *= sstep(q - 0.15, q + 0.15, 0.5 + 0.7 * streak(fx, py + 0.5)) * (1 - 0.35 * Math.min(1, q));
      }
    }
  }
  const Lz = Hp.front, Lc = Math.sqrt(1 - Lz * Lz), rise = Lz / Lc;
  // Each cloud is lit from the sun, the light the same all over it. Its shadows are found by
  // walking from each pixel toward the sun in growing steps, DS, as far as its shadows reach, RCH,
  // the light rising toward you as it goes, to ZS above where the walk began.
  const LX = new Float32Array(NT), LY = new Float32Array(NT), MX = new Float32Array(NT), MY = new Float32Array(NT);
  const RCH = new Float32Array(NT), CX = new Float32Array(NT), CY = new Float32Array(NT), IW = new Float32Array(NT), IH = new Float32Array(NT);
  heaps.forEach((T, t) => {
    const dx = sun.x - T.x, dy = sun.y - (T.yb - T.tall * 0.6), dl = Math.hypot(dx, dy) || 1;
    MX[t] = dx / dl; MY[t] = dy / dl;
    // a storm stands so high that the sun shines down on it, wherever the two stand on the screen
    if (T.lift !== undefined && MY[t] > -T.lift) { MY[t] = -T.lift; MX[t] = Math.sign(dx) * Math.sqrt(1 - T.lift * T.lift); }
    LX[t] = MX[t] * Lc; LY[t] = MY[t] * Lc;
    RCH[t] = T.anvil ? 0 : Hp.reach * T.tall; // an anvil's smooth plate casts none on itself
    // the whole cloud, a broad dome whose foot is turned down toward you
    CX[t] = T.x; CY[t] = T.yb - T.tall * 0.2; IW[t] = 2 / T.wide; IH[t] = 1 / (T.tall * 0.8);
  });
  const steps = [];
  for (let d = 2 * u, st = 2 * u, reach = Math.max(...RCH); d < reach; st *= 1.6, d += st) steps.push(d);
  const DS = Float32Array.from(steps), ZS = DS.map((d) => d * rise + 0.5 * u);
  const RI = Float32Array.from(SR, (R) => 1 / R);
  for (const H of domes) { H.ia = 1 / H.a; H.ib = 1 / H.b; }
  const FALL = new Float32Array(NT), UP = new Float32Array(NT), CR = new Uint8Array(NT * NTONE), CG = new Uint8Array(NT * NTONE), CB = new Uint8Array(NT * NTONE);
  // The brush on a grid, a point every two units, worked out where there's cloud and filled in
  // between.
  const gs = 2 * u, gw = Math.ceil(w / gs) + 2, gh = Math.ceil(y1 / gs) + 2, JIT = new Float32Array(gw * gh).fill(9);
  const jitRow = (j) => {
    if (JIT[j * gw] !== 9) return;
    for (let i = 0, y = ((j * gs) / h) * 40, y2 = ((j * gs) / h) * 95; i < gw; i++) {
      JIT[j * gw + i] = tnoise(((i * gs) / h) * 40, y, BIG, salt) + 0.5 * tnoise(((i * gs) / h) * 95, y2, BIG, salt + 1);
    }
  };
  const BR = new Float32Array(gw); // the brush along a row of pixels, at the grid's points
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), P = img.data;
  for (let py = 0; py < y1; py++) {
    const a = (h - py - 0.5) / h, sky = skyAt(stops, py + 0.5, h), fy = py + 0.5;
    // less light toward the base of each cloud, and more of the water's, and the haze: the far
    // clouds, and any low in the sky
    for (let t = 0; t < NT; t++) {
      const T = heaps[t], hy = (T.yb - fy) / T.tall;
      FALL[t] = T.dark === undefined ? 0.36 + 0.64 * sstep(0, 0.62, hy) : T.dark + (1 - T.dark) * sstep(0, 0.62, hy);
      if (SEA) UP[t] = 1 - sstep(0, SEA.up, hy);
      const k = Math.min(0.92, Hp.far * T.far + Hp.haze * (1 - sstep(0.02, 0.4, a)) * (1 - 0.5 * sstep(0.1, 0.6, hy)));
      for (let i = 0; i < NTONE; i++) {
        const c = TONES[i];
        CR[t * NTONE + i] = Math.round(c[0] + (sky[0] - c[0]) * k);
        CG[t * NTONE + i] = Math.round(c[1] + (sky[1] - c[1]) * k);
        CB[t * NTONE + i] = Math.round(c[2] + (sky[2] - c[2]) * k);
      }
    }
    // the brush down the grid to this row, where the row has cloud
    let any = false;
    for (let o = py * w, e = o + w; o < e && !any; o++) any = CV[o] > 0;
    if (!any) continue;
    const gj = py / gs, j0 = Math.floor(gj), tj = gj - j0;
    jitRow(j0); jitRow(j0 + 1);
    for (let i = 0, o0 = j0 * gw, o1 = o0 + gw; i < gw; i++) BR[i] = JIT[o0 + i] + (JIT[o1 + i] - JIT[o0 + i]) * tj;
    for (let px = 0, o = py * w; px < w; px++, o++) {
      const cv = CV[o];
      if (cv <= 0) continue;
      const s = ID[o];
      if (s < 0) continue;
      const H = domes[SH[s]], t = H.t, iR = RI[s], fx = px + 0.5, sq = SQ[s];
      let nx = (fx - SX[s]) * iR, ny = (fy - SY[s]) * iR, nz = 0;
      if (sq !== 1) ny /= sq;
      const n2 = nx * nx + ny * ny;
      if (n2 < 1) nz = Math.sqrt(1 - n2);
      else { const k = 1 / Math.sqrt(n2); nx *= k; ny *= k; }
      // a flattened lump's face tilts up or down further, as an ellipsoid's does
      if (sq !== 1) { ny /= sq; const k = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= k; ny *= k; nz *= k; }
      // how far the lump itself faces the light thrown up from the water, from below and a little
      // toward you
      const below = SEA ? 0.866 * ny + 0.5 * nz : 0;
      // and partly as part of its dome, a round top on a short foot, and of its whole cloud
      let ex = (fx - H.x) * H.ia, ey = fy < H.yc ? (fy - H.yc) * H.ib : 0, ez = 0, fall = FALL[t];
      if (H.plate) {
        // an anvil's plate: its top faces up, its underside down, as far along it as it reaches;
        // and the light falls off with depth below its top, as the ice above takes it, so the
        // underside is dark by the tower, where the plate is thick, and pale toward its thin tip
        const PL = H.plate, k = PL.k, oy = k === 1 ? fy : PL.cy + (fy - PL.cy) / k;
        const i = Math.max(0, Math.min(PL.n - 1, Math.round((k === 1 ? fx : PL.cx + (fx - PL.cx) / k) - PL.x0)));
        ey = (2 * oy - PL.TOP[i] - PL.BOT[i]) / (PL.BOT[i] - PL.TOP[i]);
        fall = 0.36 + 0.64 * sstep(0, 0.62, 1 - (oy - PL.TOP[i]) / PL.th);
      }
      const e2 = ex * ex + ey * ey;
      if (e2 < 1) ez = Math.sqrt(1 - e2);
      else { const k = 1 / Math.sqrt(e2); ex *= k; ey *= k; }
      let cx = (fx - CX[t]) * IW[t], cy = (fy - CY[t]) * IH[t], cz = 0;
      const m2 = cx * cx + cy * cy;
      if (m2 < 1) cz = Math.sqrt(1 - m2);
      else { const k = 1 / Math.sqrt(m2); cx *= k; cy *= k; }
      const B = SB[t], M = SM[t];
      ex += (cx - ex) * M; ey += (cy - ey) * M; ez += (cz - ez) * M;
      nx += (ex - nx) * B; ny += (ey - ny) * B; nz += (ez - nz) * B;
      const kn = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      nx *= kn; ny *= kn; nz *= kn;
      let l = 0.5 + 0.5 * (nx * LX[t] + ny * LY[t] + nz * Lz);
      // the brush, on an anvil in long strands along it, as its ice is drawn out by the wind
      const gi = px / gs, i0 = gi | 0;
      let br = BR[i0] + (BR[i0 + 1] - BR[i0]) * (gi - i0);
      if (t === AN) br = 0.4 * br + streak(fx, fy);
      // in the shadow of a lump of this cloud that stands toward the sun, until the walk leaves
      // it; its steps stretch and shrink with the brush, so the shadows' edges come out ragged
      const z0 = ZB[o], f = 1 + 0.3 * br, mx = MX[t] * f, my = MY[t] * f, rch = RCH[t];
      for (let i = 0; i < DS.length && DS[i] < rch; i++) {
        const qx = Math.floor(fx + mx * DS[i]), qy = Math.floor(fy + my * DS[i]);
        if (qx < 0 || qy < 0 || qx >= w || qy >= y1) break;
        const q = qy * w + qx, tq = HI[q];
        if (tq < 0) break;
        if (tq === t && ZB[q] > z0 + ZS[i] * f) { l = Math.min(l, 0.5) * 0.62; break; }
      }
      l = l * fall + BRU[t] * br;
      let tn = l < T0 ? 0 : l < T1 ? 1 : l < T2 ? 2 : l < T3 ? 3 : 4;
      // the lagoon's light on the undersides of the lumps low on the cloud
      if (SEA && tn < 2 && below * UP[t] + Hp.brush * br > SEA.at) tn = 5;
      const c = t * NTONE + tn, p = o * 4;
      P[p] = CR[c];
      P[p + 1] = CG[c];
      P[p + 2] = CB[c];
      P[p + 3] = Math.min(1, cv) * 255;
    }
  }
  // A storm's rain: streaks hanging from its base, slanting as the slower wind below drags at them,
  // and fading out before they reach the ground as the dry air takes them up, virga, some reaching
  // further than others. The sky shows through them, so they're paler than the base.
  if (ST && ST.rain) {
    const RN = ST.rain, T = heaps[MAIN], yb = T.yb, xa = T.x + RN.at[0] * T.tall, xb = T.x + RN.at[1] * T.tall;
    const L0 = RN.long[0] * h, L1 = RN.long[1] * h, ed = (xb - xa) * 0.2, rc = mixRgb(TONES[0], TONES[1], 0.5);
    for (let py = Math.max(0, Math.floor(yb)); py < y1; py++) {
      const dy = py + 0.5 - yb, sx = RN.slant * dy;
      if (dy <= 0) continue;
      const col = mixRgb(rc, skyAt(stops, py + 0.5, h), RN.haze);
      for (let px = Math.max(0, Math.floor(xa - sx)), pe = Math.min(w - 1, Math.ceil(xb - sx)); px <= pe; px++) {
        // where its streak leaves the base
        const xr = px + 0.5 + sx, e = sstep(xa, xa + ed, xr) * (1 - sstep(xb - ed, xb, xr));
        if (e <= 0) continue;
        const d = 0.55 + 1.2 * (tnoise((xr / h) * 60, (dy / h) * 5, BIG, salt + 31) + 0.5 * tnoise((xr / h) * 150, (dy / h) * 10, BIG, salt + 32));
        const L = L0 + (L1 - L0) * Math.max(0, Math.min(1, 0.5 + 1.3 * tnoise((xr / h) * 12, 0.5, BIG, salt + 33)));
        const a = RN.k * e * Math.max(0, Math.min(1, d)) * (1 - sstep(0.2 * L, L, dy));
        if (a <= 0.004) continue;
        const p = (py * w + px) * 4, ae = P[p + 3] / 255;
        if (ae >= 1) continue;
        const av = a * (1 - ae), ao = ae + av;
        for (let c = 0; c < 3; c++) P[p + c] = (P[p + c] * ae + col[c] * av) / ao;
        P[p + 3] = ao * 255;
      }
    }
  }
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  return lc;
}

// Lens clouds, tsurushi-gumo (altocumulus lenticularis): the clouds that stand still on the crests
// of the waves the wind makes as it pours over a range. Long, thin lenses with smooth, sharp edges,
// many times longer than they're thick, in rows across the sky over the peaks: the nearer rows
// higher and their clouds bigger, the farther ones lower, smaller and hazier, with one big pile
// standing over them where the style sets it. Most are single lenses, nearly as full below as
// above, their ends mostly drawn out into long tips. The others are piles of layers, as the wave
// lifts one damp layer of air after another: each layer stands on the one below with its underside
// tucked in behind that one's top, so there's no sky between them, only a crease, and each is about
// as long as the one below but a little to one side or the other of it, shifted along the way the
// wind blows, the top one often shorter and thinner. Each end of a layer is either drawn out into a
// long tip or left fuller, the end downwind more often drawn out, so the ends stick out of the pile
// unevenly, as they do in the photographs (style-sources.md). A cloud that would reach out of
// the top of the sky is shrunk toward its foot, and one that would come near the sun or crowd
// another is left out.
//
// Each layer is shaded as a long, rounded body of its own. The light comes from the sun's side, and
// from above even where the sun stands below the cloud on the screen, as the sun is above the
// clouds: it lights the top and the end turned to the sun, and the underside is in shade. Where a
// layer comes up in front of the one above, a crease of shade runs along its top edge. Near the sun
// they're lit from behind: their bodies dim, a silver lining runs along the edges turned to the
// sun, and the iridescence, saiun, shows inside it in bands of pastel pink and green, strongest on
// the edges turned to the sun. Their thin tips are glassy: lit through, white near the sun, with
// the sky showing through them. It's cut into flat tones, as the cumulus are: a deep tone, a cool
// shade, a half-tone, the lit tone and a highlight, their borders made ragged by the brush, which
// runs along the layers. The far rows sink into the haze. Returns the clouds' layer, which the tilt
// runs on past the sky's sides (fillSkyOverscan in main.js), or nothing if no cloud finds a place.
//
// lens: seed; hero, the big pile: where it stands across the sky (a fraction of its width), how
// high its foot is (a fraction of the sky's height above its foot), how long its bottom layer is
// for that height, and how many layers it has; rows, where each row's clouds stand (fractions of the
// sky's height above its foot), far to near; spread, how far a cloud can stand from its row (the
// same); long, how long a cloud's bottom layer is for its height above the foot (fractions of the
// sky's height); thick, how thick it is for its length; ends, the shapes of a layer's ends, a fuller
// end's and then a tip's, each as the least and the most of a and of b in (1 - z^a)^b, the
// thickness from the thickest point (z 0) out to the tip (z 1); tips, the chances that a layer's end
// downwind and its end upwind are drawn out into tips, in a pile and in a single lens; upper, how
// long and how thick each layer above the bottom one is, at the least and the most (for the bottom
// one's length and thickness); cap, the same for the top one; lean, how far each layer is shifted
// downwind from the one below, at the least and the most (the bottom one's lengths); sway, how far
// it can stand to either side of that besides (the same); nest, how much of a layer's underside is
// tucked in behind the layer below, at the least and the most; bow, how far a layer's tips can bend
// up or down (its thicknesses); gap, the step from one cloud to the next in a row (lengths); stack,
// the chance that a cloud is a pile, in the farthest row and in the nearest; layers, how many
// layers a pile in a row has at the least and the most; room, the room a cloud keeps around it,
// along (lengths) and up and down (thicknesses); clear, how far from the sun the sky is kept clear
// (radii); lift, how steeply the light comes down at the least (0 level, 1 straight down); front,
// how much of it comes from in front; round, how rounded the layers are; tones, where the light
// turns from deep to shade, shade to half-tone, half-tone to lit and lit to the highlight; crease,
// how wide the crease is (units); rim, how wide the silver lining is (units); back, from how near
// the sun to how far they're backlit (radii); dim, how much the backlight dims their bodies; iris,
// from how near the sun to how far the iridescence shows (radii), each band's width (units) and its
// strength; thin, how thin a tip is still glassy (a fraction of the layer at its thickest); glass,
// how opaque the glassy tips are, and the thinnest of them (out of 255); brush, how far the brush
// moves the tones' borders; far, how far the farthest row sinks into the haze.
function skyLens(g, theme, S, w, h, sun) {
  const C = S.lens, r = rng(C.seed), u = RES;
  const lerp = (a, b, t) => a + (b - a) * t, pick = (A) => lerp(A[0], A[1], r());
  // A layer's outline: how far its top edge stands above its middle line at q (from -1 at its left
  // tip to 1 at its right), as a fraction of tt, or its bottom edge below it, as one of tb. It's
  // thickest at m, and each end has its own shape (L and R, from ends). The bottom is fuller (pb),
  // so the top is domed and the bottom flatter.
  const edge = (P, q, bot) => {
    const left = q < P.m, z = Math.abs(q - P.m) / (left ? 1 + P.m : 1 - P.m);
    if (z >= 1) return 0;
    const E = left ? P.L : P.R;
    return Math.pow(1 - Math.pow(z, E[0]), E[1] * (bot ? P.pb : 1));
  };
  // and how fast that changes along q
  const edgeD = (P, q, bot) => {
    const left = q < P.m, d = left ? 1 + P.m : 1 - P.m, z = Math.max(1e-4, Math.abs(q - P.m) / d);
    const E = left ? P.L : P.R, b = E[1] * (bot ? P.pb : 1), za = Math.pow(z, E[0]), k = Math.max(1e-3, 1 - za);
    return ((left ? b : -b) * Math.pow(k, b - 1) * E[0] * za) / z / d;
  };
  // where a cloud's layers reach, sampled along each
  const bounds = (L) => {
    const B = { x0: Infinity, x1: -Infinity, top: Infinity, bot: -Infinity };
    for (const P of L) {
      B.x0 = Math.min(B.x0, P.cx - P.hl); B.x1 = Math.max(B.x1, P.cx + P.hl);
      for (let j = 1; j < 48; j++) {
        const q = j / 24 - 1, ym = P.yc + P.bow * q * q;
        B.top = Math.min(B.top, ym - P.tt * edge(P, q, 0)); B.bot = Math.max(B.bot, ym + P.tb * edge(P, q, 1));
      }
    }
    return B;
  };
  // A cloud: n layers piled up from its foot, the bottom one len long with its middle line at y. A
  // single lens is thinner, and the far ones thinner still. A layer is thickest a little toward its
  // fuller end, if it has only one.
  const build = (cx, y, len, n, far) => {
    const T = len * pick(C.thick) * (n > 1 ? 1 : pick([0.55, 1])) * (1 - 0.3 * far), wind = r() < 0.5 ? -1 : 1, L = [];
    const lean = wind * pick(C.lean), [FA, FB, TA, TB] = C.ends, [PD, PU] = C.tips[n > 1 ? 0 : 1];
    const full = () => [pick(FA), pick(FB)], tip = () => [pick(TA), pick(TB)];
    for (let k = 0; k < n; k++) {
      const U = k === n - 1 ? C.cap : C.upper, f = k ? pick(U[0]) : 1, th = k ? T * pick(U[1]) : T;
      const top = n > 1 ? pick([0.5, 0.65]) : pick([0.5, 0.58]);
      const dn = r() < PD, uw = r() < PU, ED = dn ? tip() : full(), EU = uw ? tip() : full();
      const P = {
        cx: cx + len * (lean * k + (k ? (2 * r() - 1) * C.sway : 0)), hl: (len / 2) * f, yc: y,
        tt: th * top, tb: th * (1 - top), T: th, m: (dn === uw ? 0 : dn ? -wind : wind) * pick([0, 0.15]),
        L: wind < 0 ? ED : EU, R: wind < 0 ? EU : ED, pb: n > 1 ? pick([0.6, 0.85]) : pick([0.8, 1]),
        bow: (2 * r() - 1) * C.bow * th,
      };
      if (k) {  // tuck its underside in behind the top of the layer below, by ov of its depth
        const B = L[k - 1], ov = pick(C.nest);
        let lo = Infinity;
        for (let j = 1; j < 48; j++) {
          const q = j / 24 - 1, qb = (P.cx + P.hl * q - B.cx) / B.hl;
          if (qb <= -1 || qb >= 1) continue;
          lo = Math.min(lo, B.yc + B.bow * qb * qb - B.tt * edge(B, qb, 0) - P.bow * q * q - (1 - ov) * P.tb * edge(P, q, 1));
        }
        P.yc = lo < Infinity ? lo : B.yc - B.tt - P.tb;
      }
      L.push(P);
    }
    return L;
  };
  const clouds = [], plates = [], NR = C.rows.length, clear = C.clear * sun.r, top0 = 0.04 * h;
  // A cloud is shrunk toward its foot if it would reach out of the top of the sky, so it never ends
  // in a flat cut where the tilt shows past the sky's top, and left out if it would come near the
  // sun or crowd another. Its layers are painted from the top down, each in front of the one above.
  const place = (L, far) => {
    let B = bounds(L);
    const cx = L[0].cx, T = L[0].T, len = 2 * L[0].hl;
    if (B.top < top0) {
      const k = (B.bot - top0) / (B.bot - B.top);
      if (k < 0.3) return;
      for (const P of L) {
        P.cx = cx + (P.cx - cx) * k; P.yc = B.bot - (B.bot - P.yc) * k;
        P.hl *= k; P.tt *= k; P.tb *= k; P.T *= k; P.bow *= k;
      }
      B = bounds(L);
    }
    const sx = Math.max(0, B.x0 - sun.x, sun.x - B.x1), sy = Math.max(0, B.top - sun.y, sun.y - B.bot);
    if (Math.hypot(sx, sy) < clear) return;
    const mx = C.room[0] * len, my = C.room[1] * T;
    if (clouds.some((E) => B.x0 - mx < E.B.x1 && B.x1 + mx > E.B.x0 && B.top - my < E.B.bot && B.bot + my > E.B.top)) return;
    const t = clouds.length;
    clouds.push({ B, T, far, cx: (B.x0 + B.x1) / 2, cy: (B.top + B.bot) / 2 });
    for (let k = L.length - 1; k >= 0; k--) {
      L[k].c = t;
      L[k].lw = k ? L[k - 1] : null;
      plates.push(L[k]);
    }
  };
  // the big pile first, where the style sets one, then the rows from near to far
  if (C.hero) {
    const H = C.hero;
    place(build(H.x * w, h * (1 - H.row), H.row * h * H.long, H.layers, 0), 0);
  }
  for (let i = NR - 1; i >= 0; i--) {
    const row = C.rows[i], far = NR > 1 ? 1 - i / (NR - 1) : 0;
    for (let x; ; ) {
      const a = row + (r() - 0.5) * C.spread, len = a * h * pick(C.long);
      if (x === undefined) x = -r() * 0.4 * len;
      if (x + 0.6 * len > w) break;
      const n = r() < lerp(C.stack[0], C.stack[1], 1 - far) ? Math.round(pick(C.layers)) : 1;
      const L = build(x + len / 2, h * (1 - a), len, n, far);
      x += len * pick(C.gap);
      place(L, far);
    }
  }
  const NC = clouds.length, NP = Math.min(plates.length, 32767);
  if (!NC) return;
  // Each layer into the buffers, a column at a time: how much of each pixel the clouds cover,
  // smoothing their edges, and which layer is in front there, the thin tips leaving the layer behind
  // in front. Each layer's outline is kept by the column, for the shading.
  const y1 = Math.min(h, Math.ceil(Math.max(...clouds.map((E) => E.B.bot))) + 1);
  const N = w * y1, CV = new Float32Array(N), ID = new Int16Array(N).fill(-1);
  let NCOL = 0;
  for (let pi = 0; pi < NP; pi++) {
    const P = plates[pi];
    P.xa = Math.max(0, Math.floor(P.cx - P.hl)); P.xb = Math.min(w - 1, Math.floor(P.cx + P.hl));
    P.co = NCOL; NCOL += Math.max(0, P.xb - P.xa + 1);
  }
  const YM = new Float32Array(NCOL), HT = new Float32Array(NCOL), HB = new Float32Array(NCOL);
  const DT = new Float32Array(NCOL), DB = new Float32Array(NCOL), DM = new Float32Array(NCOL);
  for (let pi = 0; pi < NP; pi++) {
    const P = plates[pi];
    for (let px = P.xa, j = P.co; px <= P.xb; px++, j++) {
      const q = (px + 0.5 - P.cx) / P.hl;
      if (q <= -1 || q >= 1) continue;
      const ym = P.yc + P.bow * q * q, ht = P.tt * edge(P, q, 0), hb = P.tb * edge(P, q, 1);
      YM[j] = ym; HT[j] = ht; HB[j] = hb;
      DT[j] = (P.tt * edgeD(P, q, 0)) / P.hl; DB[j] = (P.tb * edgeD(P, q, 1)) / P.hl; DM[j] = (2 * P.bow * q) / P.hl;
      const yt = ym - ht, yb = ym + hb, thick = (ht + hb) / P.T >= C.thin;
      const ya = Math.max(0, Math.floor(yt)), ye = Math.min(y1 - 1, Math.floor(yb));
      for (let py = ya, o = ya * w + px; py <= ye; py++, o += w) {
        const c = Math.min(py + 1, yb) - Math.max(py, yt);
        if (c <= 0) continue;
        if (c > CV[o]) CV[o] = c;
        if (ID[o] < 0 || (thick && c >= 0.5)) ID[o] = pi;
      }
    }
  }
  // The tones: white, shaded in the sky's blues turned a little toward violet, as snow is in
  // shade, and the iridescence's pink and green.
  const stops = skyStops(theme);
  const [s0, s1, s2] = theme.sky.map(hex), c1 = hex(theme.sun.c1);
  const TONES = [
    mixRgb(s0, [92, 98, 172], 0.4), // deep
    mixRgb(mixRgb(s0, s1, 0.5), [142, 150, 214], 0.35), // shade
    mixRgb(s1, [204, 214, 246], 0.45), // half-tone
    mixRgb(s2, WHITE, 0.2), // lit
    mixRgb(c1, WHITE, 0.5), // highlight
    [255, 178, 214], [176, 236, 204], // the iridescence
  ];
  const NTONE = TONES.length, PINK = 5, GREEN = 6;
  const [T0, T1, T2, T3] = C.tones, BIG = 1 << 20, salt = 677, Q = C.round;
  const Lz = C.front, Lc = Math.sqrt(1 - Lz * Lz);
  // Each cloud's light: from the sun's side, from above by lift at the least. (QX, QY) is the way
  // to the sun itself, for the silver lining.
  const MX = new Float32Array(NC), MY = new Float32Array(NC), QX = new Float32Array(NC), QY = new Float32Array(NC);
  clouds.forEach((E, t) => {
    const dx = sun.x - E.cx, dy = sun.y - E.cy, dl = Math.hypot(dx, dy) || 1;
    QX[t] = dx / dl; QY[t] = dy / dl;
    MY[t] = Math.min(QY[t], -C.lift); MX[t] = (dx < 0 ? -1 : 1) * Math.sqrt(1 - MY[t] * MY[t]);
  });
  const CR = new Uint8Array(NC * NTONE), CG = new Uint8Array(NC * NTONE), CB = new Uint8Array(NC * NTONE);
  // The brush on a grid, a point every two units, stretched along the layers, worked out where
  // there's cloud and filled in between.
  const gs = 2 * u, gw = Math.ceil(w / gs) + 2, gh = Math.ceil(y1 / gs) + 2, JIT = new Float32Array(gw * gh).fill(9);
  const jitRow = (j) => {
    if (JIT[j * gw] !== 9) return;
    for (let i = 0, y = ((j * gs) / h) * 80, y2 = ((j * gs) / h) * 190; i < gw; i++) {
      JIT[j * gw + i] = tnoise(((i * gs) / h) * 24, y, BIG, salt) + 0.5 * tnoise(((i * gs) / h) * 60, y2, BIG, salt + 1);
    }
  };
  const BR = new Float32Array(gw);
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), PX = img.data;
  const [BK0, BK1] = C.back, [IR0, IR1, IW, IK] = C.iris, iw = IW * u, GW = C.crease * u, RIM = C.rim * u;
  const [A1, A2] = C.glass;
  for (let py = 0; py < y1; py++) {
    let any = false;
    for (let o = py * w, e = o + w; o < e && !any; o++) any = CV[o] > 0;
    if (!any) continue;
    // the haze, toward the sky behind each cloud
    const sky = skyAt(stops, py + 0.5, h), fy = py + 0.5;
    for (let t = 0; t < NC; t++) {
      const k = C.far * clouds[t].far;
      for (let i = 0; i < NTONE; i++) {
        const c = TONES[i];
        CR[t * NTONE + i] = Math.round(c[0] + (sky[0] - c[0]) * k);
        CG[t * NTONE + i] = Math.round(c[1] + (sky[1] - c[1]) * k);
        CB[t * NTONE + i] = Math.round(c[2] + (sky[2] - c[2]) * k);
      }
    }
    const gj = py / gs, j0 = Math.floor(gj), tj = gj - j0;
    jitRow(j0); jitRow(j0 + 1);
    for (let i = 0, o0 = j0 * gw, o1 = o0 + gw; i < gw; i++) BR[i] = JIT[o0 + i] + (JIT[o1 + i] - JIT[o0 + i]) * tj;
    for (let px = 0, o = py * w; px < w; px++, o++) {
      const cv = CV[o], pi = ID[o];
      if (cv <= 0 || pi < 0) continue;
      const P = plates[pi], t = P.c, fx = px + 0.5, j = P.co + px - P.xa;
      const ht = HT[j], hb = HB[j], dy = fy - YM[j], up = dy < 0, half = up ? ht : hb;
      const v = half > 1e-6 ? Math.max(-1, Math.min(1, dy / half)) : 0;
      // the layer's surface here: round across it, from its top edge to its bottom one, turned out
      // toward its tips as its outline tapers, and along its middle line as that bows
      const sm = DM[j];
      let nx = -Q * (DT[j] + (DB[j] - DT[j]) * (v + 1) * 0.5), ny = Q * v;
      const rx = nx - ny * sm, ry = ny + nx * sm, nz = Math.sqrt(1 - v * v);
      const kn = 1 / (Math.sqrt(rx * rx + ry * ry + nz * nz) || 1);
      nx = rx * kn; ny = ry * kn;
      const gi = px / gs, i0 = gi | 0, br = BR[i0] + (BR[i0 + 1] - BR[i0]) * (gi - i0);
      // lit from behind near the sun
      const ds = Math.hypot(fx - sun.x, fy - sun.y) / sun.r, kb = 1 - sstep(BK0, BK1, ds);
      const l = 0.5 + 0.5 * ((nx * MX[t] + ny * MY[t]) * Lc + nz * kn * Lz) + C.brush * br - C.dim * kb;
      let tn = l < T0 ? 0 : l < T1 ? 1 : l < T2 ? 2 : l < T3 ? 3 : 4;
      // the crease where the layer below, in front, comes up over this one
      const D = P.lw;
      if (D && px >= D.xa && px <= D.xb) {
        const k2 = D.co + px - D.xa, hd = HT[k2];
        if (hd > 0) {
          const gp = YM[k2] - hd - fy;
          if (gp > -0.5 && gp < GW * (0.6 + 0.8 * Math.min(1, (D.T - hd) / D.T)) + 0.5 * u * br) tn = Math.min(tn, 1);
        }
      }
      // the thin tips glassy, lit through
      const f = (ht + hb) / P.T, thin = f + 0.15 * br < C.thin;
      if (thin) tn = kb > 0.5 ? 4 : Math.max(tn, 3);
      // how far in from the edge (across it, not straight up or down), and which way the edge faces,
      // for the silver lining near the sun on the edges turned to it
      const es = up ? sm - DT[j] : -(sm + DB[j]), en = Math.sqrt(1 + es * es), ed = (half - Math.abs(dy)) / en;
      const toSun = (es * QX[t] + (up ? -1 : 1) * QY[t]) / en;
      const rim = RIM * kb * sstep(-0.5, 0.5, toSun), e = ed + 0.5 * u * br;
      if (e < rim) tn = 4;
      let c = t * NTONE + tn, R = CR[c], G = CG[c], B2 = CB[c];
      // the iridescence in bands inside the lining, strongest on the edges turned to the sun
      const ki = (1 - sstep(IR0, IR1, ds)) * (0.4 + 0.6 * sstep(-0.5, 0.5, toSun)) * IK;
      if (ki > 0 && e >= rim && e < rim + 2 * iw) {
        c = t * NTONE + (e < rim + iw ? PINK : GREEN);
        R += (CR[c] - R) * ki; G += (CG[c] - G) * ki; B2 += (CB[c] - B2) * ki;
      }
      const p = o * 4;
      PX[p] = R;
      PX[p + 1] = G;
      PX[p + 2] = B2;
      PX[p + 3] = Math.min(1, cv) * (thin ? (f + 0.1 * br < 0.5 * C.thin ? A2 : A1) : 255);
    }
  }
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  return lc;
}

// The ash cloud: the plume's ash spread over the sky from the eruption, its underside heaped in
// rounded pouches lit from below by the eruption's glow, as mammatus are seen to hang under the
// ash clouds of eruptions. Its base is a plane seen in perspective like the deck's: at a height a
// above the horizon (a fraction of the sky's), it's 1 / (a + near) away, where the base is 1 above
// the eye. The pouches hang from it on a staggered lattice, each nudged from its place and made
// bigger or smaller: the lower half of an ellipsoid, with smaller lumps round its lower half
// bulging out of it, so its outline is bumpy, the way the desert's clouds are built of balls. Each
// pixel's ray finds the first pouch or lump it meets, or else the base, so overhead the pouches
// are heaped bulges, and toward the horizon, where the rays run nearly level, they hang in rows,
// each over the next. The base's far edge wanders across the sky, with the last pouches hanging
// below it. The glow lights them from below, the faces turned down most, and each lump is shaded
// partly as a ball and partly as part of its pouch, and never much darker than the pouch, so the
// pouch reads as one mass. The glow is shaded off near the base by the pouches around, and fades
// with the height. It's cut into the plume's flat tones: dark along the tops of the pouches and
// between them, a reddish grey, the glow (orange low down, red, then a dull red overhead) and,
// where the glow is strongest, the pale yellow of the hottest lava, their borders made ragged by
// the brush. The clouds low down sink into the glow along the horizon, and overhead it all sinks
// into the gradient's top colour, so where the tilt shows the sky past its top (fillSkyOverscan in
// main.js) the base doesn't end in a hard edge. Returns the clouds' layer, which the tilt runs on
// past the sky's sides.
//
// ash: from, the far edge's height (a fraction of the sky's height above the horizon), wander, how
// far it wanders up and down, and waves, how often; near, as the deck's; size, the pouches'
// spacing across (in heights of the base), and deep, the rows' spacing as a fraction of that;
// jitter, how far they're nudged across and along (fractions of the spacing); big, their radius
// as a fraction of the spacing, and vary, how much it varies; long, how much longer than wide they
// are, and hang, how far they hang for their radius, and shape, how much each of those varies;
// lumps: n, how many a pouch has (the fewest and the most), lat, how far down it they sit (from
// its middle, 0, to its foot, 1), r, their radius for the pouch's, and out, how far they bulge
// out of it (fractions of its radius); soft, how much of a lump's shading follows its pouch, and
// dim, how much darker than the pouch it can be; rag, how far the brush roughens the outlines (a
// fraction of the radius); light, how far the glow comes from ahead for each unit it comes up
// (from behind if less than 0); amb, how much light the faces turned from it get; tuck, how far
// down a pouch the shade of the pouches around reaches (a fraction of how far it hangs), and base,
// the light there; flat, the base's own light; each, how much one pouch's light differs from the
// next; fall, how much the glow fades from the far edge up to the top of the sky; tones, where the
// light turns from dark to grey, grey to the glow and the glow to its pale edge; brush, how far
// the brush moves the tones' borders; haze, from and to what height the clouds sink into the glow,
// and how far at the most; top, from what height they sink into the gradient's top colour, all the
// way by the top of the sky; dark, grey (low down and overhead), glow (low down, partway up and
// overhead) and pale, the tones' colours.
function skyAsh(g, theme, S, w, h) {
  const A = S.ash, LU = A.lumps, BIG = 1 << 20, salt = 271, A0 = A.near ?? DECK_NEAR, cx = w / 2;
  const RG = A.rag, KX = 1 + RG, KM = KX * KX, [VL, VH] = A.shape, LS = LU.soft, DIM = LU.dim;
  const AMB = A.amb, BS = A.base, TK = A.tuck;
  const sx = A.size, sz = A.size * A.deep, R = A.big * sx, JX = A.jitter[0] * sx, JZ = A.jitter[1] * sz;
  // the farthest any pouch reaches from its centre across, down and along, its lumps and the
  // brush included
  const RM = R * (1 + A.vary / 2) * (1 + LU.out[1]) * KX, HM = RM * A.hang * (1 + VH / 2), LM = RM * A.long * (1 + VL / 2);
  // the far edge's height on the screen, for a ray's slope across (x - cx) / h
  const edge = (q) => A.from + A.wander * tnoise(q * A.waves + 5.3, 0.5, BIG, salt + 9);
  const eLow = A.from - A.wander, Zf = 1 / (eLow + A0), q0 = -cx / h, q1 = (w - cx) / h;
  // Every pouch in sight and every lump on one: each an ellipsoid, its centre, radii, the light it
  // gets for its place, the rows it covers on the screen, whether it's a lump and, for a lump, the
  // centre (across and along) of the pouch it bulges out of; then the inverse squares of its radii
  // and its pouch's, and its pouch's inverse height
  const NP = 19;
  let cap = 1024, buf = new Float32Array(cap * NP), np = 0, rMax = 0;
  const add = (X, Y, Z, rx, ry, rz, f, Xp, Zp, rxp, ryp, rzp) => {
    const kx = rx * KX, kz = rz * KX, za = Math.max(Z - kz, 0.05), zb = Z + kz;
    const r0 = Math.max(0, Math.floor(h * (1 + A0 - Math.min(1, Y + ry * KX) / za)) - 1), r1 = Math.min(h - 1, Math.ceil(h * (1 + A0 - (Y - ry * KX) / zb)) + 1);
    if (r0 > r1 || Math.max((X + kx) / za, (X + kx) / zb) < q0 || Math.min((X - kx) / za, (X - kx) / zb) > q1) return;
    if (np === cap) {
      const nb = new Float32Array(cap * 2 * NP);
      nb.set(buf);
      buf = nb;
      cap *= 2;
    }
    const o = NP * np++, lump = rxp > 0;
    buf[o] = X;
    buf[o + 1] = Y;
    buf[o + 2] = Z;
    buf[o + 3] = rx;
    buf[o + 4] = ry;
    buf[o + 5] = rz;
    buf[o + 6] = f;
    buf[o + 7] = r0;
    buf[o + 8] = r1;
    buf[o + 9] = Xp;
    buf[o + 10] = Zp;
    buf[o + 11] = lump ? 1 : 0;
    buf[o + 12] = 1 / (rx * rx);
    buf[o + 13] = 1 / (ry * ry);
    buf[o + 14] = 1 / (rz * rz);
    if (lump) {
      buf[o + 15] = 1 / (rxp * rxp);
      buf[o + 16] = 1 / (ryp * ryp);
      buf[o + 17] = 1 / (rzp * rzp);
    }
    buf[o + 18] = 1 / (lump ? ryp : ry);
    rMax = Math.max(rMax, r1);
  };
  // the pouches hang on a staggered lattice, each nudged from its place and sized, its lumps round
  // its lower half
  const zLo = (1 - HM) / (1 + A0) - LM, zHi = Zf + LM;
  for (let n = Math.max(0, Math.floor(zLo / sz - 0.5)); n <= Math.ceil(zHi / sz); n++) {
    const sh = 0.5 * (n & 1), zr = (n + 0.5) * sz, zx = zr + JZ + LM;
    for (let m = Math.floor((q0 * zx - RM - JX) / sx - sh) - 1, me = Math.ceil((q1 * zx + RM + JX) / sx - sh) + 1; m <= me; m++) {
      const hh = ihash(m, n, salt), h1 = ihash(m, n, salt + 1), h2 = ihash(m, n, salt + 2);
      const Zc = zr + JZ * (((hh >>> 10) & 1023) / 511.5 - 1), Xc = (m + 0.5 + sh) * sx + JX * ((hh & 1023) / 511.5 - 1);
      if (Zc < 0.1 || 1 / Zc - A0 < edge(Xc / Zc)) continue; // beyond the far edge
      const rx = R * (1 + A.vary * (((hh >>> 20) & 1023) / 1023 - 0.5));
      const rz = rx * A.long * (1 + VL * (((h1 >>> 10) & 1023) / 1023 - 0.5)), ry = rx * A.hang * (1 + VH * (((h1 >>> 20) & 1023) / 1023 - 0.5));
      const f = 1 + A.each * ((h1 & 1023) / 1023 - 0.5);
      add(Xc, 1, Zc, rx, ry, rz, f, 0, 0, 0, 0, 0);
      // the lumps: round it at about even steps, below its middle, each a ball in its own
      // proportions bulging out of it
      const nl = LU.n[0] + ((h2 & 1023) % (LU.n[1] - LU.n[0] + 1)), turn = (((h2 >>> 10) & 1023) / 1024) * 2 * Math.PI;
      for (let i = 0; i < nl; i++) {
        const hl = ihash(m * 16 + i, n, salt + 3), hm = ihash(m * 16 + i, n, salt + 4);
        const az = turn + ((i + 0.7 * ((hl & 1023) / 1023)) / nl) * 2 * Math.PI;
        const dy = -(LU.lat[0] + (LU.lat[1] - LU.lat[0]) * (((hl >>> 10) & 1023) / 1023)), dr = Math.sqrt(1 - dy * dy);
        const rl = LU.r[0] + (LU.r[1] - LU.r[0]) * (((hl >>> 20) & 1023) / 1023);
        const c = 1 + LU.out[0] + (LU.out[1] - LU.out[0]) * ((hm & 1023) / 1023) - rl;
        add(Xc + dr * Math.cos(az) * c * rx, 1 + dy * c * ry, Zc + dr * Math.sin(az) * c * rz, rl * rx, rl * ry, rl * rz, f, Xc, Zc, rx, ry, rz);
      }
    }
  }
  const P = buf;
  // the layer runs down to the lowest pouch or the lowest the far edge comes, whichever is lower
  const y1 = Math.min(h, Math.max(rMax + 2, Math.ceil(h * (1 - eLow)) + 2));
  const stops = skyStops(theme), [T0, T1, T2] = A.tones, [G0, G1, G2] = A.glow, DK = A.dark, PL = A.pale;
  const ln = Math.hypot(1, A.light), Ly = -1 / ln, Lz = A.light / ln;
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), PX = new Uint32Array(img.data.buffer), FL = A.flat, BRU = A.brush;
  // each column's slope across, and the far edge's height there
  const QH = new Float32Array(w), edges = new Float32Array(w);
  for (let px = 0; px < w; px++) {
    QH[px] = (px + 0.5 - cx) / h;
    edges[px] = edge(QH[px]);
  }
  // the order they come in down the screen
  const order = new Int32Array(np);
  for (let i = 0; i < np; i++) order[i] = i;
  order.sort((i, j) => P[NP * i + 7] - P[NP * j + 7]);
  const act = new Int32Array(np);
  let na = 0, nx0 = 0;
  // the brush on a grid, a point every two units, worked out a row at a time and filled in between
  const gs = 2 * RES, gw = Math.ceil(w / gs) + 2, JIT = new Float32Array(gw * (Math.ceil(y1 / gs) + 2)).fill(9), BR = new Float32Array(gw), JP = new Float32Array(w);
  const jitRow = (j) => {
    if (JIT[j * gw] !== 9) return;
    for (let i = 0, y = ((j * gs) / h) * 40, y2 = ((j * gs) / h) * 95; i < gw; i++) {
      JIT[j * gw + i] = tnoise(((i * gs) / h) * 40, y, BIG, salt + 30) + 0.5 * tnoise(((i * gs) / h) * 95, y2, BIG, salt + 31);
    }
  };
  // for each pixel of a row: the nearest pouch or lump its ray meets, where, how far out (for its
  // radius) its outline stands there, and whether the ray meets another; near the far edge, the
  // one it passes closest to if it meets none, how close (for its outline there) and how far out
  // that is
  const bestT = new Float32Array(w), bestK = new Int32Array(w), bestR = new Float32Array(w), more = new Uint8Array(w), LR = new Float32Array(w);
  const missM = new Float32Array(w), missK = new Int32Array(w), missR = new Float32Array(w);
  // how far a ray (slope q across, pp up) passes from o's centre at its closest (in its radii)
  const close = (o, q, pp) => {
    const iX = 1 / P[o + 3], iY = 1 / P[o + 4], iZ = 1 / P[o + 5];
    const Ox = -P[o] * iX, Oy = -P[o + 1] * iY, Oz = -P[o + 2] * iZ, Dx = q * iX, Dy = pp * iY;
    const DD = Dx * Dx + Dy * Dy + iZ * iZ, OD = Ox * Dx + Oy * Dy + Oz * iZ;
    return Math.sqrt(Math.max(0, Ox * Ox + Oy * Oy + Oz * Oz - (OD * OD) / DD));
  };
  // how far inside o's outline a pixel is, in pixels, where its outline stands k radii out
  const inside = (o, q, pp, k) => {
    const s = close(o, q, pp), dx = close(o, q + 1 / h, pp) - s, dy = close(o, q, pp + 1 / h) - s;
    return (k - s) / (Math.sqrt(dx * dx + dy * dy) + 1e-6);
  };
  // the glow on o where the ray (q, pp) is t along: lit from below, a lump partly as a ball and
  // partly as part of its pouch and never much darker than the pouch, and shaded near the base by
  // the pouches around it
  const light = (o, q, pp, t) => {
    const X = q * t, Y = Math.min(1, pp * t);
    const nx = (X - P[o]) * P[o + 12], ny = (Y - P[o + 1]) * P[o + 13], nz = (t - P[o + 2]) * P[o + 14];
    let d = (ny * Ly + nz * Lz) / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-12);
    if (P[o + 11] > 0) {
      const mx = (X - P[o + 9]) * P[o + 15], my = (Y - 1) * P[o + 16], mz = (t - P[o + 10]) * P[o + 17];
      const dp = (my * Ly + mz * Lz) / Math.sqrt(mx * mx + my * my + mz * mz + 1e-12);
      d = Math.max(dp + (d - dp) * (1 - LS), dp - DIM);
    }
    const u = Math.min(1, ((1 - Y) * P[o + 18]) / TK);
    return P[o + 6] * (AMB + (1 - AMB) * Math.max(0, d)) * (BS + (1 - BS) * u * u * (3 - 2 * u));
  };
  // where a row's rays (pp up, as far as tHi along) meet o, each pixel keeping the nearest
  const meet = (o, pp, tHi, low) => {
    const X = P[o], Y = P[o + 1], Z = P[o + 2], rx = P[o + 3], ry = P[o + 4], rz = P[o + 5];
    // the nearest it comes: past whatever a pixel's ray has met already, it can't show there
    // (except near the far edge, where a pixel needs to know whether its ray meets another)
    const tm = low ? 0 : Math.max(Z - rz * KX, 0.05);
    // whether the row's rays reach it level with it, in its depth and below the base
    if (Math.max((Y - ry * KX) / pp, Z - rz * KX, 0.05) > Math.min(Math.min(1, Y + ry * KX) / pp, Z + rz * KX)) return;
    // the pixels whose rays pass within its roughened outline: those where the ray's closest
    // approach, OO - OD² / DD in its radii, is under KM, a quadratic in the ray's slope across
    const iX = 1 / rx, iY = 1 / ry, iZ = 1 / rz, Ox = -X * iX, Oy = -Y * iY, Oz = -Z * iZ, Dy = pp * iY;
    const DD0 = Dy * Dy + iZ * iZ, OD0 = Oy * Dy + Oz * iZ, OO = Ox * Ox + Oy * Oy + Oz * Oz;
    const qa = OO - KM - Ox * Ox, qb = -2 * OD0 * Ox, qc = (OO - KM) * DD0 - OD0 * OD0, disc = qb * qb - 4 * qa * qc;
    if (disc <= 0 || qa <= 0) return;
    const sq = Math.sqrt(disc), pa = Math.max(0, Math.ceil(cx + ((-qb - sq) / (2 * qa)) * rx * h - 0.5)), pb = Math.min(w - 1, Math.floor(cx + ((-qb + sq) / (2 * qa)) * rx * h - 0.5));
    for (let px = pa; px <= pb; px++) {
      if (tm >= bestT[px]) continue;
      const Dx = QH[px] * iX, DD = DD0 + Dx * Dx, OD = OD0 + Ox * Dx, mm = OO - (OD * OD) / DD;
      // its outline, roughened by the brush
      const k = 1 + RG * JP[px], kk = k * k;
      if (mm < kk) {
        // where the ray goes in, if that's below the base
        const t = (-OD - Math.sqrt(Math.max(0, OD * OD - DD * (OO - kk)))) / DD;
        if (t > 0 && t < tHi) {
          if (t < bestT[px]) {
            if (bestK[px] >= 0) more[px] = 1;
            bestT[px] = t;
            bestK[px] = o;
            bestR[px] = k;
          } else more[px] = 1;
        }
      } else if (low && mm < missM[px] * kk) {
        missM[px] = mm / kk;
        missK[px] = o;
        missR[px] = k;
      }
    }
  };
  // a row's tones
  const tones = (py, a, pp, low) => {
    const kh = sstep(A.from, 1, a), fade = 1 - A.fall * kh;
    const kg = Math.max(0, Math.min(1, (a - eLow) / (1 - eLow)));
    const GL = kg < 0.35 ? mixRgb(G0, G1, sstep(0, 0.35, kg)) : mixRgb(G1, G2, sstep(0.35, 1, kg));
    const GR = mixRgb(A.grey[0], A.grey[1], kh), HP = mixRgb(GL, PL, 0.5);
    // each sunk into the haze, the lit ones less, and packed as a pixel's four bytes
    const sky = skyAt(stops, py + 0.5, h), haze = A.haze[2] * (1 - sstep(A.haze[0], A.haze[1], a)), top = sstep(A.top, 1, a);
    const pack = (c, v) => {
      const k0 = haze * (1 - 0.4 * Math.min(1, v / fade)), k = k0 + (1 - k0) * top, [r, gg, b] = c.map((x, i) => Math.round(x + (sky[i] - x) * k));
      return LE32 ? r | (gg << 8) | (b << 16) : (r << 24) | (gg << 16) | (b << 8);
    };
    const C0 = pack(DK, T0 / 2), C1 = pack(GR, (T0 + T1) / 2), C2 = pack(GL, (T1 + T2) / 2), C3 = pack(HP, (T2 + 1) / 2), AS = LE32 ? 24 : 0;
    // the light at every other pixel, and between two that show the same pouch or lump, halfway
    for (let px = 0; px < w; px += 2) if (bestK[px] >= 0) LR[px] = light(bestK[px], QH[px], pp, bestT[px]);
    for (let px = 1; px < w; px += 2) {
      const o = bestK[px];
      if (o >= 0) LR[px] = px + 1 < w && bestK[px - 1] === o && bestK[px + 1] === o ? (LR[px - 1] + LR[px + 1]) / 2 : light(o, QH[px], pp, bestT[px]);
    }
    for (let px = 0; px < w; px++) {
      const q = QH[px], bc = Math.max(0, Math.min(1, (a - edges[px]) * h + 0.5));
      let o = bestK[px], cov = 1, l;
      if (o >= 0) {
        l = LR[px];
        // against the sky past the far edge, the outline is smoothed
        if (bc < 1 && !more[px]) cov = Math.max(bc, Math.min(1, 0.5 + inside(o, q, pp, bestR[px])));
      } else if (bc >= 1) l = FL;
      else if (low) {
        o = missK[px];
        const e = o >= 0 && missM[px] < 2.25 ? 0.5 + inside(o, q, pp, missR[px]) : 0;
        if (e > bc) {
          // just past an outline: lit as the outline is
          const iX = 1 / P[o + 3], iY = 1 / P[o + 4], iZ = 1 / P[o + 5], Dx = q * iX, Dy = pp * iY;
          const t = (P[o] * iX * Dx + P[o + 1] * iY * Dy + P[o + 2] * iZ * iZ) / (Dx * Dx + Dy * Dy + iZ * iZ);
          l = light(o, q, pp, t);
          cov = Math.min(1, e);
        } else if (bc > 0) {
          l = FL;
          cov = bc;
        } else continue;
      } else continue;
      const v = l * fade + BRU * JP[px];
      PX[py * w + px] = (v > T2 ? C3 : v > T1 ? C2 : v > T0 ? C1 : C0) | (Math.round(cov * 255) << AS);
    }
  };
  for (let py = 0; py < y1; py++) {
    const a = (h - py - 0.5) / h, pp = a + A0;
    if (pp < 0.05) break;
    const tHi = 1 / pp, low = a < A.from + A.wander + 2 / h;
    bestT.fill(tHi);
    bestK.fill(-1);
    more.fill(0);
    if (low) {
      missM.fill(9);
      missK.fill(-1);
    }
    // this row's brush, which roughens the outlines as well as the tones' borders
    const gj = py / gs, j0 = Math.floor(gj), tj = gj - j0;
    jitRow(j0);
    jitRow(j0 + 1);
    for (let i = 0, o0 = j0 * gw, o1 = o0 + gw; i < gw; i++) BR[i] = JIT[o0 + i] + (JIT[o1 + i] - JIT[o0 + i]) * tj;
    for (let px = 0; px < w; px++) {
      const gi = px / gs, i0 = gi | 0;
      JP[px] = BR[i0] + (BR[i0 + 1] - BR[i0]) * (gi - i0);
    }
    // the ones this row crosses, nearest first, so that those hidden behind are passed over
    while (nx0 < np && P[NP * order[nx0] + 7] <= py) act[na++] = NP * order[nx0++];
    let kept = 0;
    for (let i = 0; i < na; i++) {
      const o = act[i];
      if (P[o + 8] < py) continue;
      let j = kept++;
      for (; j > 0 && P[act[j - 1] + 2] - P[act[j - 1] + 5] > P[o + 2] - P[o + 5]; j--) act[j] = act[j - 1];
      act[j] = o;
    }
    na = kept;
    // kept in two small functions, which the browser optimises sooner than one long loop: that
    // halved the first paint
    for (let i = 0; i < na; i++) meet(act[i], pp, tHi, low);
    tones(py, a, pp, low);
  }
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  return lc;
}

// The aurora: curtains of light hanging in the sky, as anime backgrounds paint the northern
// lights. Each curtain is a sheet of light hanging from a lower border about 100 km up, folded
// along its length, its green rays reaching about half as high again and its red glow higher
// still. Its lower border is a curve on the ground plan at a height of 1, given by where its
// points show on the sky, so a point that shows a up the sky is 1 / a away. The curtain is laid on
// the sky a sliver at a time along that curve, each sliver a ray from the border up. Where the
// curtain runs toward the eye, its slivers pile up and it glows brighter, as a curtain does where
// it's folded and seen edge on, and where it turns back on itself the folds overlap. Up each ray
// the green (oxygen's, the commonest colour) is brightest just above the sharp lower border and
// fades upward. A pink fringe (nitrogen's) runs under the border, showing only where the curtain
// is brightest, and a faint red (oxygen's again, higher up) glows above the green. The red is
// diffuse, as its light comes slowly and the rays' detail is lost in it, so it's laid on a coarse
// grid and blurred, as is a soft glow of the green. Along the curtain, rays come and go and it
// brightens and dims in patches, and its lower border is a little ragged.
// It's all light, so it's added to the sky, as a painter lays a glow on a layer of its own, and
// where the curtains pile up their green levels off rather than burning out. Over it, flat tones
// in the game's way are cut from a band along the lower border: a brighter green and, where it's
// brightest, a paler core from the region's lane colour. The band goes with the curtain's patches
// and folds but not its rays, so the tones' upper borders run along the curtain, made ragged only
// by the brush in strokes up the rays. Toward the top of the sky it all fades into the gradient,
// so where the tilt shows the sky past its top (fillSkyOverscan in main.js) the rays don't end in
// a hard edge. Returns the aurora's layer, which the tilt runs on past the sky's sides, and how
// far it hides the stars at each point.
//
// aurora: span, how high the tops of the rays are for the lower border (a curtain can have its
// own), and vary, how much that varies from ray to ray (the brighter rays the taller); dense, how
// many slivers to the pixel the curve moves across the sky; edge, how much brighter than face on a
// curtain can be where it's seen edge on; base, how bright a curtain is between its rays; rays,
// how many rays (two sizes of them) to each unit along the curtain; patch, how often it brightens
// and dims along its length (to the unit), and dim, how dim it gets; ragged, how far its lower
// border wanders up and down; band, how thick the band the tones are cut from is (a share of the
// rays' height); fade, how fast the green fades up a ray, near the border and then in the long
// tail (fractions of the ray), and how much of it is the tail; pink, where the fringe lies (the
// border is 0 and the top of the rays 1), how thick it is, and how strong; red, where it starts,
// where it's whole, where it starts to fade and where it's gone (on the same scale), and how
// strong; curtains, each one's points ([how far across the sky, in heights of the sky from its
// middle; how far up, as a fraction of its height above the horizon; how bright, 1 if not given])
// and how bright it is overall (k); gain, how fast the green's light levels off as it piles up;
// tones, how strong the band has to be for each flat tone, and mix, how far each covers what's
// behind it; pinkAt, how strong the fringe has to be to show; brush, how far the brush moves the
// tones' borders; veil, how strong the green's soft glow is, and how strong at most; top, from
// what height it all fades into the gradient, all the way by the top; veilC, redC and green, the
// colours of the glow, the red and the curtains' light, and bright and pinkC, the brighter green's
// and the fringe's.
// A point on a centripetal Catmull-Rom curve (one coordinate) at t between t1 and t2, with p0 to p3
// at 0, t1, t2 and t3.
function crPoint(t, t1, t2, t3, p0, p1, p2, p3) {
  const a1 = ((t1 - t) * p0 + t * p1) / t1, a2 = ((t2 - t) * p1 + (t - t1) * p2) / (t2 - t1);
  const a3 = ((t3 - t) * p2 + (t - t2) * p3) / (t3 - t2);
  const b1 = ((t2 - t) * a1 + t * a2) / t2, b2 = ((t3 - t) * a2 + (t - t1) * a3) / (t3 - t1);
  return ((t2 - t) * b1 + (t - t1) * b2) / (t2 - t1);
}

function skyAurora(g, theme, S, w, h) {
  const A = S.aurora, BIG = 1 << 20, salt = 523, cx = w / 2, N = w * h;
  const G = new Float32Array(N), P = new Float32Array(N), B = new Float32Array(N);
  // the coarse grids the green's glow and the red are laid on, a cell to cs pixels each way
  const cs = 8, cw = Math.ceil(w / cs) + 2, ch = Math.ceil(h / cs) + 2;
  const GC = new Float32Array(cw * ch), RC = new Float32Array(cw * ch);
  // up a curtain, from just under its lower border (U0) to well past the tops of its rays (U1),
  // where the border is 0 and the tops 1: the green, the pink and the red
  const LN = 1024, U0 = -0.12, U1 = 1.9, du = (U1 - U0) / (LN - 1);
  const GP = new Float32Array(LN), PP = new Float32Array(LN), RP = new Float32Array(LN);
  const [f1, f2, fq] = A.fade, [pu, pw, pk] = A.pink, [r0, r1, r2, r3, rk] = A.red;
  for (let k = 0; k < LN; k++) {
    const t = U0 + k * du, tp = Math.max(0, t);
    GP[k] = ((1 - fq) * Math.exp(-tp / f1) + fq * Math.exp(-tp / f2)) * (1 - sstep(0.65, 1, tp));
    PP[k] = pk * Math.exp(-(((t - pu) / pw) ** 2));
    RP[k] = rk * sstep(r0, r1, t) * (1 - sstep(r2, r3, t));
  }
  const LN1 = LN - 1, at = (t) => { const k = ((t - U0) / du + 0.5) | 0; return k < 0 ? 0 : k > LN1 ? LN1 : k; };
  const [ray1, ray2] = A.rays, { dim, patch, edge, base, ragged, vary, band } = A;
  // every fourth sliver goes on the coarse grids; yLow is the lowest row anything reaches
  let every = 0, yLow = 0;
  // a sliver's green, from row y0 to y1 (its border at yb), in columns i0 and i0 + 1 by w0 and w1:
  // the table's place moves down it by k1 each row from k0, and the last row is only partly covered
  const green = (i0, y0, y1, yb, k0, k1, w0, w1) => {
    const e = i0 + 1 < w ? 1 : 0, o0 = i0 < 0 ? 1 : 0;
    for (let y = y0; y <= y1; y++) {
      const d = yb - y - 0.5;
      let q = (k0 - y * k1) | 0;
      q = q < 0 ? 0 : q > LN1 ? LN1 : q;
      const v = d >= 0.5 ? GP[q] : GP[q] * (d + 0.5), o = y * w + i0;
      if (!o0) G[o] += v * w0;
      if (e) G[o + 1] += v * w1;
    }
  };
  // one sliver of a curtain, at X across and Z away on the plan, dX and dZ on from the last, dl
  // long, L along the curtain from its start
  const sliver = (X, Z, dX, dZ, dl, L, k, span, s) => {
    const xp = cx + (h * X) / Z - 0.5, i0 = Math.floor(xp), fx = xp - i0;
    if (i0 < -1 || i0 >= w) return;
    const R = Math.hypot(X, Z);
    const ray = Math.max(0, Math.min(1, 0.5 + 0.8 * tnoise(L * ray1, 1.5, BIG, s) + 0.45 * tnoise(L * ray2, 2.5, BIG, s + 1))) ** 1.5;
    const act = 1 - dim * sstep(-0.3, 0.3, tnoise(L * patch, 0.5, BIG, s + 2));
    // how big the sliver looks for how much light it gives: each is weighed so that a curtain seen
    // face on is as bright wherever it is, and brighter seen at a slant, up to edge times
    const geo = ((R * h) / (Z * Z)) * Math.min(dl, (edge * Math.abs(dX * Z - dZ * X)) / R);
    const wg = k * act * (base + (1 - base) * ray) * geo;
    const hb = 1 + ragged * tnoise(L * 30, 3.5, BIG, s + 3), top = span * (1 + vary * (ray - 0.5));
    const yb = h - (h * hb) / Z, yt = h - (h * hb * top) / Z, H = yb - yt, inv = 1 / H;
    const w0 = wg * (1 - fx), w1 = wg * fx, a0 = i0 >= 0, a1 = i0 + 1 < w;
    if (yb + 0.1 * H > yLow) yLow = yb + 0.1 * H;
    // the green, from the tops of the rays down to the border, its last pixel only partly covered;
    // the table's place moves down it by the same step each row
    green(i0, Math.max(0, Math.floor(yt)), Math.min(h - 1, Math.floor(yb)), yb, ((yb - 0.5) * inv - U0) / du + 0.5, inv / du, a0 ? w0 : 0, a1 ? w1 : 0);
    // the pink fringe along the border
    for (let y = Math.max(0, Math.floor(yb - (pu + 2.5 * pw) * H)), ye = Math.min(h - 1, Math.floor(yb - (pu - 2.5 * pw) * H)); y <= ye; y++) {
      const v = PP[at((yb - y - 0.5) * inv)], o = y * w + i0;
      if (a0) P[o] += v * w0;
      if (a1) P[o + 1] += v * w1;
    }
    // the band along the border the flat tones are cut from, a share of the rays' height thick,
    // fading up from the border: it goes with the patches and the folds but not the rays, so the
    // tones' upper borders run along the curtain, ragged only where the brush makes them
    const bt = (band * h * hb * (span - 1)) / Z, wb = k * act * geo, b0 = wb * (1 - fx), b1 = wb * fx;
    for (let y = Math.max(0, Math.floor(yb - bt)), ye = Math.min(h - 1, Math.floor(yb)); y <= ye; y++) {
      const v = Math.max(0, Math.min(y + 1, yb) - Math.max(y, yb - bt)) * Math.max(0, 1 - (yb - y - 0.5) / bt), o = y * w + i0;
      if (a0) B[o] += v * b0;
      if (a1) B[o + 1] += v * b1;
    }
    // every fourth sliver, four times as strong, on the coarse grids: the green's glow, and the
    // red, which goes with the patches but not the rays
    if (++every & 3) return;
    const cx0 = xp / cs - 0.5, c0 = Math.floor(cx0), cf = cx0 - c0;
    if (c0 < -1 || c0 >= cw - 1) return;
    const kg = (4 * wg) / cs, kr = (4 * k * act * geo) / cs;
    if ((Math.floor(yb / cs) + 2) * cs > yLow) yLow = (Math.floor(yb / cs) + 2) * cs;
    for (let j = Math.max(0, Math.floor((yb - U1 * H) / cs)), je = Math.min(ch - 1, Math.floor(yb / cs) + 1); j <= je; j++) {
      const t = (yb - (j + 0.5) * cs) * inv, vg = kg * GP[at(t)] * (t >= -0.05 ? 1 : 0), vr = kr * RP[at(t)], o = j * cw + c0;
      if (c0 >= 0) { GC[o] += vg * (1 - cf); RC[o] += vr * (1 - cf); }
      GC[o + 1] += vg * cf;
      RC[o + 1] += vr * cf;
    }
  };
  // each curtain's border on the plan: a centripetal Catmull-Rom curve through its points (which
  // doesn't loop or kink between them), walked in steps of less than a pixel on the sky
  A.curtains.forEach((C, c) => {
    const Q = C.at.map(([x, a]) => [x / a, 1 / a]), n = Q.length, s = salt + 10 * c, span = C.span || A.span;
    const kat = C.at.map((p) => C.k * (p[2] ?? 1));
    const ext = (p, q) => [2 * p[0] - q[0], 2 * p[1] - q[1]];
    let px = 0, pz = 0, L = 0;
    for (let k = 0; k < n - 1; k++) {
      const p0 = k ? Q[k - 1] : ext(Q[0], Q[1]), p1 = Q[k], p2 = Q[k + 1], p3 = k + 2 < n ? Q[k + 2] : ext(Q[n - 1], Q[n - 2]);
      const t1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) ** 0.5, t2 = t1 + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) ** 0.5;
      const t3 = t2 + Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) ** 0.5;
      const steps = Math.ceil(A.dense * h * (Math.abs(p2[0] / p2[1] - p1[0] / p1[1]) + Math.abs(1 / p2[1] - 1 / p1[1]))) + 2;
      for (let i = k ? 1 : 0; i <= steps; i++) {
        const t = t1 + ((t2 - t1) * i) / steps;
        const X = crPoint(t, t1, t2, t3, p0[0], p1[0], p2[0], p3[0]), Z = crPoint(t, t1, t2, t3, p0[1], p1[1], p2[1], p3[1]);
        if (k || i) {
          const dX = X - px, dZ = Z - pz, dl = Math.hypot(dX, dZ);
          L += dl;
          if (dl > 0 && Z > 0.05) sliver(X, Z, dX, dZ, dl, L, kat[k] + ((kat[k + 1] - kat[k]) * i) / steps, span, s);
        }
        px = X;
        pz = Z;
      }
    }
  });
  // the coarse grids blurred
  for (const M of [GC, RC]) {
    const T = new Float32Array(M.length);
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const o = j * cw + i;
        T[o] = 0.25 * (M[i ? o - 1 : o] + M[i < cw - 1 ? o + 1 : o]) + 0.5 * M[o];
      }
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        const o = j * cw + i;
        M[o] = 0.25 * (T[j ? o - cw : o] + T[j < ch - 1 ? o + cw : o]) + 0.5 * T[o];
      }
    }
  }
  // the brush: strokes up the rays, worked out every three pixels across and eight down
  const jw = Math.ceil(w / 3) + 2, jh = Math.ceil(h / 8) + 2, J = new Float32Array(jw * jh);
  for (let j = 0; j < jh; j++) for (let i = 0; i < jw; i++) {
    const x = (3 * i) / h, y = (8 * j) / h;
    J[j * jw + i] = tnoise(x * 36, y * 5, BIG, salt + 30) + 0.5 * tnoise(x * 80, y * 9, BIG, salt + 31);
  }
  const stops = skyStops(theme), [T1, T2] = A.tones, [M1, M2] = A.mix, [vk, vm] = A.veil, gain = A.gain;
  const VC = A.veilC, RCc = A.redC, CG = A.green, C1 = A.bright, C2 = mixRgb(hex(theme.lane), WHITE, 0.3), CP = A.pinkC;
  const [lc, lg] = canvas(w, h, true);
  const img = lg.createImageData(w, h), D = img.data, seen = new Uint8Array(N);
  const rowG = new Float32Array(cw), rowR = new Float32Array(cw), rowJ = new Float32Array(jw);
  // where each column falls on the coarse grids and the brush's, and how much of the green's light
  // shows for how much there is (LT, a table over 0 to 8)
  const ci = new Int32Array(w), ct = new Float32Array(w), ji = new Int32Array(w), jt = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const f = Math.max(0, (x + 0.5) / cs - 0.5), i = Math.min(cw - 2, f | 0), fj = x / 3, ij = Math.min(jw - 2, fj | 0);
    ci[x] = i;
    ct[x] = f - i;
    ji[x] = ij;
    jt[x] = fj - ij;
  }
  const LTN = 4096, LTk = LTN / 8, LT = new Float32Array(LTN + 1);
  for (let k = 0; k <= LTN; k++) LT[k] = 1 - Math.exp((-gain * k) / LTk);
  const brush = A.brush, pinkAt = A.pinkAt, top = A.top;
  // below the lowest row the curtains, their glow and the red reach there's nothing to do (the
  // glow is blurred over two cells and blended over one more)
  const yEnd = Math.min(h - 1, Math.ceil(yLow) + 3 * cs);
  // a row at a time, in a small function the browser optimises sooner
  const [vr, vg, vb] = VC, [rr, rg, rb] = RCc, [gr, gG, gb] = CG, [b1r, b1g, b1b] = C1, [b2r, b2g, b2b] = C2, [pr, pg, pb] = CP;
  const PX = new Uint32Array(D.buffer);
  const row = (y) => {
    const a = (h - y - 0.5) / h, fade = 1 - sstep(top, 1, a);
    if (fade <= 0) return;
    const [kr, kg, kb] = skyAt(stops, y + 0.5, h);
    const fy = Math.max(0, (y + 0.5) / cs - 0.5), j0 = Math.min(ch - 2, fy | 0), ty = fy - j0;
    for (let i = 0; i < cw; i++) {
      const o = j0 * cw + i;
      rowG[i] = GC[o] + (GC[o + cw] - GC[o]) * ty;
      rowR[i] = RC[o] + (RC[o + cw] - RC[o]) * ty;
    }
    const jy = y / 8, jj0 = Math.min(jh - 2, jy | 0), jty = jy - jj0;
    for (let i = 0; i < jw; i++) rowJ[i] = J[jj0 * jw + i] + (J[(jj0 + 1) * jw + i] - J[jj0 * jw + i]) * jty;
    for (let x = 0, p = y * w; x < w; x++, p++) {
      const gi = G[p], bi = B[p], pp = P[p], i0 = ci[x], tx = ct[x];
      let sv = vk * (rowG[i0] + (rowG[i0 + 1] - rowG[i0]) * tx);
      if (sv > vm) sv = vm;
      const rv = rowR[i0] + (rowR[i0 + 1] - rowR[i0]) * tx;
      if (gi < 0.004 && sv < 0.004 && rv < 0.004 && pp < 0.004 && bi < 0.004) continue;
      // the glows and the curtains' light, added to the sky as light is, the green levelling off
      // where it piles up
      const lq = gi * LTk, lt = lq < LTN ? LT[lq | 0] : LT[LTN];
      let r = kr + vr * sv + rr * rv + gr * lt, gg = kg + vg * sv + rg * rv + gG * lt, b = kb + vb * sv + rb * rv + gb * lt;
      // the flat tones over them, where the curtains are brightest, and the pink fringe
      if (bi > 0.004 || pp > 0.004) {
        const ij = ji[x], bj = 1 + brush * (rowJ[ij] + (rowJ[ij + 1] - rowJ[ij]) * jt[x]), I = bi * bj;
        if (I > T2) { r += (b2r - r) * M2; gg += (b2g - gg) * M2; b += (b2b - b) * M2; }
        else if (I > T1) { r += (b1r - r) * M1; gg += (b1g - gg) * M1; b += (b1b - b) * M1; }
        if (pp * bj > pinkAt) { r += (pr - r) * 0.85; gg += (pg - gg) * 0.85; b += (pb - b) * 0.85; }
      }
      // as a layer over the sky: as much of it covers the sky as it's brighter than it, and all
      // of it once it's brighter by a tenth
      const dr = ((r < 255 ? r : 255) - kr) * fade, dg = ((gg < 255 ? gg : 255) - kg) * fade, db = ((b < 255 ? b : 255) - kb) * fade;
      let m = dr > dg ? dr : dg;
      if (db > m) m = db;
      if (m < 0.5) continue;
      const al = m < 24 ? m / 24 : 1, ia = 1 / al;
      // (packed four bytes at a time, so each kept to a byte)
      const cr = Math.max(0, Math.min(255, kr + dr * ia + 0.5)) | 0, cg = Math.max(0, Math.min(255, kg + dg * ia + 0.5)) | 0;
      const cb = Math.max(0, Math.min(255, kb + db * ia + 0.5)) | 0;
      PX[p] = (((al * 255 + 0.5) | 0) << 24) | (cb << 16) | (cg << 8) | cr;
      seen[p] = m < 255 ? m : 255;
    }
  };
  for (let y = 0; y <= yEnd; y++) row(y);
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  const veil = (x, y) => sstep(14, 80, seen[Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0))]);
  return { layer: lc, veil };
}

// Cirrus, the plains' wisps: white, delicate streaks high in a clear summer sky, sujigumo ("streak
// clouds"), which look as if swept across it with a brush. They lie on a plane seen in perspective,
// like the deck's, drawn out along the upper wind, so their bands seem to meet at a point on the
// horizon. A contrail crosses them, the plane a glint at its head.
function skyWisps(g, theme, S, w, h, sun) {
  const F = S.wisps, r = rng(F.seed), u = RES, BIG = 1 << 20, salt = 523, NT = 96;
  const A0 = F.near ?? DECK_NEAR, cx = w / 2, { x: sx, y: sy, r: sr } = sun, sd = F.dir;
  const lerp = (a, b, t) => a + (b - a) * t, pick = (A) => lerp(A[0], A[1], r());
  const y1 = Math.min(h, Math.ceil(h * (1 - F.from + 0.03)));
  if (y1 <= 0) return;
  // the upper wind's direction on the plane, from where the bands meet on the horizon, vp sky
  // heights from its middle (so a wider screen shows more of the same sky, not another one)
  const ws = F.vp / Math.hypot(1, F.vp), wc = 1 / Math.hypot(1, F.vp);
  // the part of the plane that shows, a little past the sky's sides and top
  const Zt = 0.9 / (1 + A0), Zb = 1 / (F.from + A0), k = (0.56 * w) / h;
  // where a lane (a line along the wind, C across it) crosses that part
  const span = (C) => {
    let lo = -Infinity, hi = Infinity;
    for (const [al, be] of [[wc, -C * ws - Zt], [-wc, Zb + C * ws], [k * wc - ws, -C * (k * ws + wc)], [k * wc + ws, C * (wc - k * ws)]]) {
      if (Math.abs(al) < 1e-9) { if (be < 0) return null; continue; }
      if (al > 0) lo = Math.max(lo, -be / al);
      else hi = Math.min(hi, -be / al);
    }
    return lo < hi ? [lo, hi] : null;
  };
  // A wisp is painted as a flat brush sweeps it: loaded where it touches down, at its head (t 0),
  // spreading a little and running dry toward the end of its sweep (t 1), where the streaks its
  // bristles leave come apart. Some heads are hooked (uncinus), curled to one side and straightening
  // behind. Each wisp has its own frame on the plane (L' along it, C' across it), turned a little
  // from the wind's, and tables along it: its middle line's offset, its half-width, how dense it is,
  // and how much of that is laid evenly rather than in the streaks.
  const wisps = [], [hd, hs] = F.head, [dr0, dr1, dr2] = F.dry;
  const add = (q, Ls, C, len, band) => {
    const pq = (A) => lerp(A[0], A[1], q()), hook = q() < F.hooks, a = Math.atan2(ws, wc) + (2 * q() - 1) * F.turn, s = Math.sin(a), c = Math.cos(a);
    const Lh = sd < 0 ? Ls + len : Ls, X = Lh * ws + C * wc, Z = Lh * wc - C * ws;
    const W = pq(F.wide), n = q() * 512;
    // the head comes to a blunt point, reaching ahead of t 0
    const P = { s, c, L0: X * s + Z * c, C0: X * c - Z * s, len, W, n, k: lerp(0.75, 1, band) * pq([0.85, 1.1]), t0: -(hd * W) / len };
    // a hook curls up, away from the horizon (toward the near side of the plane), more often than down
    const curl = hook ? (q() < 0.8 ? 1 : -1) * Math.sign(s) * pq(F.curl) * W : 0, bend = (2 * q() - 1) * F.bend * len;
    P.cc = new Float32Array(NT + 1);
    P.wd = new Float32Array(NT + 1);
    P.da = new Float32Array(NT + 1);
    P.ev = new Float32Array(NT + 1);
    let lo = 0, hi = 0;
    for (let i = 0; i <= NT; i++) {
      const t = P.t0 + ((1 - P.t0) * i) / NT, tt = Math.max(0, t), hk = Math.exp((-tt * len) / (hs * W));
      const cap = t < 0 ? Math.pow(sstep(P.t0, 0, t), 0.6) : 1;
      const off = curl * hk + bend * tt * tt + 0.35 * W * tnoise(t * len * 4 + n, 0.5, BIG, salt + 1);
      P.cc[i] = off;
      P.wd[i] = W * cap * (0.75 + 0.5 * sstep(0, 0.6, tt)) * (1 - 0.6 * sstep(0.75, 1, tt)) * (1 + 0.2 * tnoise(t * len * 5 + n, 1.5, BIG, salt + 2));
      P.da[i] = (1 - (1 - dr2) * sstep(0.3, 1, tt)) * (1 + (hook ? 0.4 * hk : 0)) * (0.75 + 0.5 * sstep(-0.3, 0.3, tnoise(t * len * 3 + n, 2.5, BIG, salt + 3)));
      P.ev[i] = lerp(dr0, dr1, tt);
      lo = Math.min(lo, off - P.wd[i]);
      hi = Math.max(hi, off + P.wd[i]);
    }
    P.ca = P.C0 + lo - 0.6 * W;
    P.cb = P.C0 + hi + 0.6 * W;
    wisps.push(P);
  };
  // The lanes come in bands, with clear sky between: each band's middle is placed by its height
  // above the middle of the horizon, spread between the bottom and top of the wisps, and its lanes
  // are fuller toward its middle. Each band, lane and wisp has random numbers of its own, and the
  // wisps are laid along a lane from a fixed point on it, so the sky stays the same whatever shows.
  const [nb, b0, b1] = F.bands, seed = () => (r() * 2 ** 32) >>> 0;
  const bands = Array.from({ length: nb }, (_, i) => {
    const ab = lerp(b0, b1, (i + 0.25 + 0.5 * r()) / nb);
    return [-ws / (ab + A0), pick(F.bw) / (ab + A0), seed()];
  });
  for (const [Cb, bw, sb] of bands) {
    const rb = rng(sb);
    for (let C = Cb - bw + rb() * F.lane[0]; C < Cb + bw; C += lerp(F.lane[0], F.lane[1], rb())) {
      const rl = rng((rb() * 2 ** 32) >>> 0), R = span(C), band = 1 - ((C - Cb) / bw) ** 2;
      if (!R) continue;
      for (let L = -12; L < R[1]; ) {
        const len = lerp(F.long[0], F.long[1], rl()), on = rl() < band * F.fill, jit = (2 * rl() - 1) * F.jit, sw = (rl() * 2 ** 32) >>> 0;
        if (on && L + len > R[0] - 0.5) add(rng(sw), L, C + jit, len, band);
        L += len * (1 + lerp(F.gap[0], F.gap[1], rl()));
      }
    }
  }
  // The contrail, hikōki-gumo: a plane far off, cruising at the cirrus' height, and its trail, a
  // straight line on the plane from it (t 0) back to where the trail has gone (t 1). The trail shows
  // a little way behind the plane, at first as two, from its engines, which merge. As it ages it
  // spreads and frays into fibres, the vortices it's wound into pinch it into puffs (the Crow
  // instability) and it breaks up and fades.
  const T = F.trail;
  if (T) {
    const onPlane = ([fx, fy]) => { const Z = 1 / (1 - fy + A0); return [fx * Z, Z]; };
    const [Xp, Zp] = onPlane(T.at), [Xe, Ze] = onPlane(T.to), len = Math.hypot(Xe - Xp, Ze - Zp);
    const a = Math.atan2(Xe - Xp, Ze - Zp) + (sd < 0 ? Math.PI : 0), s = Math.sin(a), c = Math.cos(a), nt = 4 * NT, [W0, W1] = T.wide;
    const P = { s, c, L0: Xp * s + Zp * c, C0: Xp * c - Zp * s, len, W: W1, n: r() * 512, k: T.k, t0: 0, nt, soft: true };
    for (const key of ['cc', 'wd', 'da', 'ev', 'tw']) P[key] = new Float32Array(nt + 1);
    let lo = 0, hi = 0;
    for (let i = 0; i <= nt; i++) {
      // the puffs, unevenly spaced and sized, swell out of it and then the threads between them break
      const t = i / nt, ph = (t * len) / T.puffs[0], pv = ph + 1.2 * tnoise(ph * 0.35 + P.n, 0.5, BIG, salt + 9), m = Math.pow(0.5 + 0.5 * Math.cos(TAU * pv), 1.5);
      const sz = 0.7 + 0.6 * sstep(-0.35, 0.35, tnoise(ph * 0.5 + P.n, 1.5, BIG, salt + 11)), crow = sstep(T.puffs[1], 1, t), brk = sstep(T.puffs[2], 1, t);
      const wd = (W0 + (W1 - W0) * Math.pow(t, 0.8)) * (1 + crow * (0.9 * m * sz - 0.25)), off = 0.4 * wd * t * tnoise(t * len * 3 + P.n, 0.5, BIG, salt + 10);
      P.cc[i] = off;
      P.wd[i] = wd;
      P.da[i] = sstep(0, T.gap, t) * (1 - 0.4 * t) * (1 - sstep(0.85, 1, t)) * (1 - 0.5 * (crow + brk) * (1 - m));
      P.ev[i] = lerp(1, 0.4, sstep(0.25, 0.85, t));
      P.tw[i] = T.twin[0] * (1 - sstep(0, T.twin[1], t));
      lo = Math.min(lo, off - wd);
      hi = Math.max(hi, off + wd);
    }
    const mg = (3 * u * Math.max(Zp, Ze) ** 2) / h;
    P.ca = P.C0 + lo - mg;
    P.cb = P.C0 + hi + mg;
    wisps.push(P);
  }
  // the density, summed where wisps cross
  const den = new Float32Array(w * y1), [fq, fl, fr] = F.fibres, hk = 1 / (sr * F.hole[1]);
  for (const P of wisps) {
    const { s, c, L0, len, W } = P, La = Math.min(L0 + sd * P.t0 * len, L0 + sd * len), Lb = Math.max(L0 + sd * P.t0 * len, L0 + sd * len);
    let za = Infinity, zb = -Infinity;
    for (const L of [La, Lb]) for (const C of [P.ca, P.cb]) { const Z = L * c - C * s; za = Math.min(za, Z); zb = Math.max(zb, Z); }
    if (zb <= 0.05) continue;
    za = Math.max(za, 0.05);
    const yA = Math.max(0, Math.floor(h * (1 + A0) - h / za) - 1), yB = Math.min(y1 - 1, Math.ceil(h * (1 + A0) - h / zb) + 1);
    for (let y = yA; y <= yB; y++) {
      const a = (h - y - 0.5) / h, pp = a + A0;
      if (pp <= 0.02) continue;
      const Z = 1 / pp, hp = h * pp, fade = sstep(F.from, F.from + 0.08, a) * (1 - sstep(F.top - 0.1, F.top, a));
      if (fade <= 0) continue;
      let X0 = (P.ca + Z * s) / c, X1 = (P.cb + Z * s) / c;
      if (c < 0) [X0, X1] = [X1, X0];
      if (Math.abs(s) > 1e-6) {
        const xa = (La - Z * c) / s, xb = (Lb - Z * c) / s;
        X0 = Math.max(X0, Math.min(xa, xb));
        X1 = Math.min(X1, Math.max(xa, xb));
      }
      if (X0 >= X1) continue;
      const i0 = Math.max(0, Math.floor(cx + X0 * hp)), i1 = Math.min(w - 1, Math.ceil(cx + X1 * hp));
      // the streaks show where they're more than a few pixels apart across the wisp
      const Xm = (X0 + X1) / 2, pc = h / (Z * Z * Math.hypot(s - (Xm * c) / Z, c / Z)), fk = sstep(2.5 * u, 5 * u, (W * pc) / fq), hy = (y - sy) * hk;
      // nothing is drawn thinner than about a pixel across: thinner, it's drawn fainter instead
      const mw = (0.9 * u) / pc, nt = P.nt || NT;
      for (let x = i0; x <= i1; x++) {
        const X = (x + 0.5 - cx) / hp, Lp = X * s + Z * c, Cp = X * c - Z * s, t = (sd * (Lp - L0)) / len;
        if (t < P.t0 || t > 1) continue;
        const fi = ((t - P.t0) / (1 - P.t0)) * nt, j = Math.min(nt - 1, fi | 0), ft = fi - j;
        const cc = P.cc[j] + (P.cc[j + 1] - P.cc[j]) * ft, wt = P.wd[j] + (P.wd[j + 1] - P.wd[j]) * ft, wd = Math.max(wt, mw);
        let q = (Cp - P.C0 - cc) / wd;
        // the contrail's two trails, side by side until they merge
        if (P.tw) {
          const ts = P.tw[j] + (P.tw[j + 1] - P.tw[j]) * ft;
          if (ts > 0) q = (Math.abs(q) - ts) / (1 - ts);
        }
        // flat across, as a flat brush lays it (the contrail rounded)
        const q2 = q * q, env = q2 < 1 ? (P.da[j] + (P.da[j + 1] - P.da[j]) * ft) * (P.soft ? 1 - q2 : 1 - q2 * q2) * (wt / wd) : 0;
        if (env <= 0.02) continue;
        let rd = Math.max(0, 1 - Math.abs(tnoise(q * fq + P.n, (t * len) / fl, BIG, salt + 7)) * fr);
        rd = 0.35 + (rd - 0.35) * fk;
        const ev = P.ev[j] + (P.ev[j + 1] - P.ev[j]) * ft, hx = (x + 0.5 - sx) * hk;
        den[y * w + x] += P.k * env * (ev + (1 - ev) * rd) * fade * (1 - F.hole[0] * Math.exp(-(hx * hx + hy * hy)));
      }
    }
  }
  // Painted as flat tones laid over the sky: a thin veil, a half-tone and the lit tone, each less
  // see-through, white (cirrus has no grey parts), warmed near the sun and yellowish low down.
  const [T0, T1, T2] = F.tones, [A1, A2] = F.alpha, named = skyNamed(theme);
  const c1 = hex(theme.sun.c1), c2 = hex(theme.sun.c2), white = mixRgb(c1, WHITE, 0.5), warm = mixRgb(WHITE, c2, 0.3);
  const gold = mixRgb(named.straw, [255, 226, 170], 0.5);
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), PD = img.data;
  for (let y = 0; y < y1; y++) {
    const a = (h - y - 0.5) / h, low = 1 - sstep(F.haze[0], F.haze[1], a), keep = 1 - F.haze[2] * low, dy = y - sy;
    for (let x = 0, p = y * w; x < w; x++, p++) {
      const d = den[p];
      if (d < T0 * 0.5) continue;
      const gx = (den[x < w - 1 ? p + 1 : p] - den[x > 0 ? p - 1 : p]) * 0.5, gy = (den[y < y1 - 1 ? p + w : p] - den[y > 0 ? p - w : p]) * 0.5;
      const gl = Math.sqrt(gx * gx + gy * gy) + 1e-4;
      const c0 = Math.max(0, Math.min(1, 0.5 + (d - T0) / gl)), cb = Math.max(0, Math.min(1, 0.5 + (d - T1) / gl)), ct = Math.max(0, Math.min(1, 0.5 + (d - T2) / gl));
      const al = (A1 * c0 + (A2 - A1) * cb + (1 - A2) * ct) * keep;
      if (al <= 0.004) continue;
      const dx = x - sx, ds = Math.sqrt(dx * dx + dy * dy), nr = 1 - sstep(2 * sr, 9 * sr, ds);
      let R = white[0] + (warm[0] - white[0]) * nr, G = white[1] + (warm[1] - white[1]) * nr, B = white[2] + (warm[2] - white[2]) * nr;
      const lw = low * 0.7;
      R += (gold[0] - R) * lw;
      G += (gold[1] - G) * lw;
      B += (gold[2] - B) * lw;
      const o = p * 4;
      PD[o] = R;
      PD[o + 1] = G;
      PD[o + 2] = B;
      PD[o + 3] = al * 255;
    }
  }
  lg.putImageData(img, 0, 0);
  // the plane: a speck of sunlight on its fuselage, in a little glow
  if (T) {
    const px = cx + T.at[0] * h, py = T.at[1] * h, gr = T.glint * u, gl = lg.createRadialGradient(px, py, 0, px, py, 3 * gr);
    gl.addColorStop(0, 'rgba(255,255,255,0.7)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    lg.fillStyle = gl;
    lg.fillRect(px - 3 * gr, py - 3 * gr, 6 * gr, 6 * gr);
    lg.fillStyle = '#ffffff';
    lg.beginPath();
    lg.ellipse(px, py, 1.1 * gr, 0.6 * gr, 0, 0, TAU);
    lg.fill();
  }
  g.drawImage(lc, 0, 0);
  return lc;
}

// The Milky Way of a summer night, Amanogawa, the River of Heaven of the Tanabata story: a band of
// light rising from behind the mountains to one side of the sun and arcing up and out past the
// sky's side, widest and brightest low down, where its core is. Its light comes in lumpy star
// clouds, and a dark rift of dust runs along it off its middle, wandering, swelling and pinching
// into gaps, with dark wisps among the clouds. Its edges are ragged and a faint halo lies round it.
// It's light, so like the aurora's it's added to the sky (see skyAurora), levelling off rather
// than burning out where it's brightest, and the game's flat tones are kept for its brightest star
// clouds: a lavender and, where they're brightest, a paler core from the region's lane colour,
// their borders made ragged by the brush in strokes along the band. Its own faint stars crowd
// where it's bright. Low down it fades into the glow along the horizon, and toward the top into
// the gradient, so where the tilt shows the sky past its top (fillSkyOverscan in main.js) it
// doesn't end in a hard edge. Its light is worked out on a grid, a point every two units each way,
// and filled in between: the glow is soft enough not to show it, and it takes a quarter of the
// time. Returns its layer, which the tilt runs on past the sky's sides.
//
// milky: from and to, where the band's middle starts, low down, and where it leaves the sky
// (fractions of the width across and the height down; it runs on a little past both); bow, how
// far the arc between them bows out (a share of the height), to the right of the way it runs if
// positive; wide, how wide the band is (half its width, in heights), swell, how much wider it is
// at the core, and vary, how much its width wanders; core, where along the band the core is
// (heights from its start), coreLen, how long it is, and bulge, how much brighter; wander, how far
// the middle wanders (heights); halo, how bright the halo is; f, how big the star clouds are (how
// many to the height), and base and patch, how bright the band is between them and how much
// brighter in them; riftAt, how far off the middle the rift runs (band widths, to the right of the
// way the band runs if positive), rift, how far it wanders from there, riftW, how wide it is at
// most (a share of the band's width), and dark, how much of the light the dust hides at most;
// low, how far up the sky the band starts to show and where it's whole (fractions of the height,
// up from the bottom); top, from what height it fades into the gradient, all the way by the top;
// glowC, the colour of its light; gain, how fast the light levels off; tone1, the lavender, and
// pale, how far the core's colour is mixed from the lane colour to white; tones, how bright the
// band has to be for each flat tone, and mix, how far each covers what's behind it; brush, how far
// the brush moves the tones' borders; stars, how many of its own stars to 10,000 square units where
// it's bright, and starK, how bright it has to be for all of them (fewer where it's fainter).
function skyMilkyWay(g, theme, S, w, h) {
  const M = S.milky, u = RES, BIG = 1 << 20, salt = 611;
  // the band's middle: an arc of a circle (centre ox, oy and radius R) from where it starts to
  // where it leaves the sky, bowed by bow, at least a little (a circle can't be straight)
  const ax = M.from[0] * w, ay = M.from[1] * h, bx = M.to[0] * w, by = M.to[1] * h;
  const lc = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / lc, dy = (by - ay) / lc, nx = -dy, ny = dx;
  const sg = (Math.abs(M.bow) < 0.001 ? 0.001 : M.bow) * h, R = (lc * lc) / 4 / Math.abs(sg) / 2 + Math.abs(sg) / 2, sgn = Math.sign(sg);
  const ox = (ax + bx) / 2 + nx * (sg - sgn * R), oy = (ay + by) / 2 + ny * (sg - sgn * R);
  const a0 = Math.atan2(ay - oy, ax - ox), turn = Math.sign(Math.atan2((ax - ox) * (by - oy) - (ay - oy) * (bx - ox), (ax - ox) * (bx - ox) + (ay - oy) * (by - oy)));
  // how far from the middle the band can reach at most (heights), past which there's nothing to do
  const far = M.wide * (1 + M.swell) * (1 + M.vary) * 4.2;
  // how long the arc is, in heights, so the band can stop a little past each end
  const sEnd = (2 * R * Math.asin(Math.min(1, lc / 2 / R))) / h;
  // the band's light at a point: tv is how far it is across the band from the circle (heights,
  // to the right of the way it runs if positive) and su how far along it (heights from its start)
  const at = (x, y) => {
    const qx = x - ox, qy = y - oy, rad = Math.hypot(qx, qy);
    const tv = ((rad - R) * sgn) / h;
    if (Math.abs(tv) > far) return 0;
    let ang = Math.atan2(qy, qx) - a0;
    ang -= TAU * Math.round(ang / TAU);
    const su = (ang * turn * R) / h;
    if (su < -0.4 || su > sEnd + 0.4) return 0;
    // the core, and the band's width and middle there
    const core = Math.exp(-(((su - M.core) / M.coreLen) ** 2));
    const wide = M.wide * (1 + M.swell * core) * (1 + M.vary * tnoise(su * 1.6, 2.1, BIG, salt + 7));
    const c = M.wander * tnoise(su * 1.3, 0.3, BIG, salt);
    const v = (tv - c) / wide;
    if (v * v > 16) return 0;
    // across the band: bright in the middle with a halo round it, its edges made ragged at two
    // scales, and nothing by four band widths out
    const e = 0.4 * tnoise(su * 3.2, tv * 3.2, BIG, salt + 10) + 0.2 * tnoise(su * 8, tv * 8, BIG, salt + 11);
    const vv = v * v * (1 + e);
    const prof = (Math.exp(-vv * 1.5) + M.halo * Math.exp(-vv * 0.35)) * (1 - sstep(2.5, 4, Math.abs(v)));
    // the star clouds: lumps at three sizes
    const F = M.f;
    const n1 = tnoise(su * F, tv * F * 1.6, BIG, salt + 1) + 0.5 * tnoise(su * F * 2.1, tv * F * 3.2, BIG, salt + 2) + 0.25 * tnoise(su * F * 4.3, tv * F * 6.4, BIG, salt + 3);
    const clouds = Math.max(0, M.base + M.patch * n1);
    // the rift: its middle wanders at two scales and its width swells and pinches, going below
    // nothing in places, which leaves gaps; its edges are ragged at two scales, and it's darker in
    // some places than in others
    const r = c + wide * (M.riftAt + M.rift * tnoise(su * 1.4, 1.7, BIG, salt + 4) + 0.3 * tnoise(su * 4.5, 2.9, BIG, salt + 14));
    const rw = M.riftW * wide * (1.5 * sstep(-0.45, 0.45, tnoise(su * 1.5, 4.2, BIG, salt + 8) + 0.7 * tnoise(su * 5.5, 6.3, BIG, salt + 15)) - 0.2);
    const rag = 0.6 * tnoise(su * 9, tv * 12, BIG, salt + 5) + 0.3 * tnoise(su * 21, tv * 27, BIG, salt + 12);
    let dust = rw > 0 ? (1 - sstep(0.75, 1.05, Math.abs(tv - r) / rw + rag)) * (0.72 + 0.28 * sstep(-0.3, 0.3, tnoise(su * 6, tv * 7, BIG, salt + 16))) : 0;
    // dark wisps among the star clouds, fewer out in the halo
    const wisp = sstep(0.2, 0.42, tnoise(su * 4.5, tv * 6, BIG, salt + 6) + 0.5 * tnoise(su * 11, tv * 13, BIG, salt + 9) + 0.25 * tnoise(su * 23, tv * 27, BIG, salt + 13));
    dust = Math.max(dust, wisp * 0.9 * Math.exp(-v * v * 0.8));
    // fading into the glow low down and into the gradient at the top
    const a = (h - y) / h, fade = sstep(M.low[0], M.low[1], a) * (1 - sstep(M.top, 1, a));
    return prof * (1 + M.bulge * core) * clouds * (1 - M.dark * dust) * fade;
  };
  // the brush, in strokes along the band
  const brushAt = (x, y) => {
    const qx = x - ox, qy = y - oy, tv = ((Math.hypot(qx, qy) - R) * sgn) / h;
    let ang = Math.atan2(qy, qx) - a0;
    ang -= TAU * Math.round(ang / TAU);
    const su = (ang * turn * R) / h;
    return tnoise(su * 22, tv * 60, BIG, salt + 30) + 0.5 * tnoise(su * 45, tv * 110, BIG, salt + 31);
  };
  // the light (LG) and the brush (JG) at the grid's points, every gs pixels each way
  const gs = 2 * u, gw = Math.ceil(w / gs) + 2, gh = Math.ceil(h / gs) + 2, LG = new Float32Array(gw * gh), JG = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const o = j * gw + i, L = at(i * gs, j * gs);
    LG[o] = L;
    if (L > 0.003) JG[o] = brushAt(i * gs, j * gs);
  }
  const [lc2, lg] = canvas(w, h, true);
  const img = lg.createImageData(w, h), D = img.data, PX = new Uint32Array(D.buffer);
  const stops = skyStops(theme), [gr, gG, gb] = M.glowC, [t1r, t1g, t1b] = M.tone1, [t2r, t2g, t2b] = mixRgb(hex(theme.lane), WHITE, M.pale);
  const [T1, T2] = M.tones, [M1, M2] = M.mix, gain = M.gain, brush = M.brush;
  // each pixel the band covers, its light filled in between the grid's points and added to the
  // sky's colour there, levelling off; the flat tones over that where it's brightest, their
  // borders moved by the brush; and the result laid on the layer as a colour over the sky and how
  // far it covers it (as skyAurora does), so the layer can be drawn over the sky's own gradient
  for (let y = 0; y < h; y++) {
    const [kr, kg, kb] = skyAt(stops, y + 0.5, h);
    const fy = (y + 0.5) / gs, j0 = Math.min(gh - 2, fy | 0), ty = fy - j0;
    for (let x = 0, p = y * w; x < w; x++, p++) {
      const fx = (x + 0.5) / gs, i0 = Math.min(gw - 2, fx | 0), tx = fx - i0, o = j0 * gw + i0;
      const l00 = LG[o], l10 = LG[o + 1], l01 = LG[o + gw], l11 = LG[o + gw + 1];
      if (l00 < 0.003 && l10 < 0.003 && l01 < 0.003 && l11 < 0.003) continue;
      const top = l00 + (l10 - l00) * tx, L = top + (l01 + (l11 - l01) * tx - top) * ty;
      const j00 = JG[o], j10 = JG[o + 1], jt = j00 + (j10 - j00) * tx, J = jt + (JG[o + gw] + (JG[o + gw + 1] - JG[o + gw]) * tx - jt) * ty;
      const lt = 1 - Math.exp(-gain * L);
      let r = kr + gr * lt, gg = kg + gG * lt, b = kb + gb * lt;
      const I = L * (1 + brush * J);
      if (I > T2) { r += (t2r - r) * M2; gg += (t2g - gg) * M2; b += (t2b - b) * M2; }
      else if (I > T1) { r += (t1r - r) * M1; gg += (t1g - gg) * M1; b += (t1b - b) * M1; }
      const dr = Math.min(255, r) - kr, dg = Math.min(255, gg) - kg, db = Math.min(255, b) - kb;
      let m = dr > dg ? dr : dg;
      if (db > m) m = db;
      if (m < 0.5) continue;
      const al = m < 24 ? m / 24 : 1, ia = 1 / al;
      const cr = Math.max(0, Math.min(255, kr + dr * ia + 0.5)) | 0, cg = Math.max(0, Math.min(255, kg + dg * ia + 0.5)) | 0;
      const cb = Math.max(0, Math.min(255, kb + db * ia + 0.5)) | 0;
      PX[p] = (((al * 255 + 0.5) | 0) << 24) | (cb << 16) | (cg << 8) | cr;
    }
  }
  // the band's own stars, crowded where it's bright: each a white dot spread over the four
  // pixels it touches, and laid over what's there
  const rr = rng(77), n = Math.round((M.stars * (w / u) * (h / u)) / 10000);
  const put = (p, k) => {
    if (k <= 0) return;
    const q = p * 4, ab = D[q + 3] / 255, as = Math.min(1, k), ao = as + ab * (1 - as);
    for (let c = 0; c < 3; c++) D[q + c] = (255 * as + D[q + c] * ab * (1 - as)) / ao;
    D[q + 3] = ao * 255;
  };
  for (let i = 0; i < n; i++) {
    const x = rr() * w, y = rr() * h, fx = x / gs, fy = y / gs, i0 = Math.min(gw - 2, fx | 0), j0 = Math.min(gh - 2, fy | 0), o = j0 * gw + i0;
    const L = Math.max(LG[o], LG[o + 1], LG[o + gw], LG[o + gw + 1]);
    const keep = rr(), al = 0.35 + 0.65 * rr(), big = rr() < 0.06;
    if (keep > Math.min(1, L * M.starK)) continue;
    const mass = al * Math.PI * (u * (big ? 0.8 : 0.45)) ** 2, px = x - 0.5, py = y - 0.5, xi = Math.floor(px), yi = Math.floor(py), sx = px - xi, sy = py - yi;
    if (xi < 0 || yi < 0 || xi + 1 >= w || yi + 1 >= h) continue;
    put(yi * w + xi, mass * (1 - sx) * (1 - sy));
    put(yi * w + xi + 1, mass * sx * (1 - sy));
    put((yi + 1) * w + xi, mass * (1 - sx) * sy);
    put((yi + 1) * w + xi + 1, mass * sx * sy);
  }
  lg.putImageData(img, 0, 0);
  g.drawImage(lc2, 0, 0);
  return lc2;
}

// Meteors, the Perseids of a summer night: thin streaks of light, each pointing back to the radiant
// they all seem to fly from. Each is white and brightest at its head and fades along its tail
// through a pale tint of the region's lane colour, in a fainter, wider glow. Their light is added
// to the sky.
//
// meteors: from, the radiant (fractions of the width across and the height down, off the sky if
// need be); pale, how far the tails' tint is mixed from the lane colour to white; list, the
// meteors ([where the head is, as fractions of the width across and the height down; how long
// the meteor is, in heights; how bright]).
function skyMeteors(g, theme, S, w, h) {
  const u = RES, T = S.meteors, pale = mixRgb(hex(theme.lane), WHITE, T.pale);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [fx, fy, len, k] of T.list) {
    const x = fx * w, y = fy * h, ax = T.from[0] * w - x, ay = T.from[1] * h - y, d = Math.hypot(ax, ay);
    const dx = ax / d, dy = ay / d, tx = x + dx * len * h, ty = y + dy * len * h;
    // the glow and then the streak: each a sliver from the head, its half-width hw there, to a
    // point at the tail
    for (const [hw, al] of [[2.4 * u, 0.22], [0.7 * u, 1]]) {
      const gr = g.createLinearGradient(x, y, tx, ty);
      gr.addColorStop(0, rgbaCss(WHITE, al * k));
      gr.addColorStop(0.15, rgbaCss(pale, 0.8 * al * k));
      gr.addColorStop(1, rgbaCss(pale, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x - dy * hw, y + dx * hw);
      g.lineTo(tx, ty);
      g.lineTo(x + dy * hw, y - dx * hw);
      g.closePath();
      g.fill();
    }
    // the head
    const hg = g.createRadialGradient(x, y, 0, x, y, 3 * u);
    hg.addColorStop(0, rgbaCss(WHITE, 0.7 * k));
    hg.addColorStop(1, rgbaCss(WHITE, 0));
    g.fillStyle = hg;
    g.fillRect(x - 3 * u, y - 3 * u, 6 * u, 6 * u);
  }
  g.restore();
}

// The rain's clouds: nimbostratus, ransōun, the rain cloud (amagumo), a grey layer, often dark,
// thick enough to hide the sun, with ragged scud (pannus) under it and the rain hanging from it.
// Each of the three is worked out on a grid, a point every unit down and every two across, and
// filled in between:
//   the deck: noise on a plane seen in perspective, like the deck's (see skyClouds), drawn out
//   across the sky into long swells and warped, with banks of more and less cloud. It covers the
//   sky overhead and thins out lower down, so the paler sky shows in the gaps between its masses
//   and in a band over the crests. Its light comes from above, leaning toward the sun hidden
//   behind it, found by a march up through it as the deck's is. It's cut into flat tones: the
//   core, darkest, where it's thickest; the body, a slate darker than the sky behind; the lit
//   tone, a wet grey turning to the gleam nearer the sun; and the pale gleam of the rim along the
//   tops, their borders made ragged by the brush. The finer octaves are added only near the
//   edges, where they show, and the brush only near the tones' borders.
//   the scud: smaller, ragged fragments in the same perspective, drawn out with the wind, under the
//   deck and low in the sky: dark, their tops lit from straight above.
//   the rain: curtains hanging from the deck's masses, slanting down to the left as the game's rain
//   does and thinning out as they fall. They come and go across the sky in bands along the slant,
//   streaked along it, and show only low in the sky: in the gaps higher up, the streaks looked
//   like sunbeams.
// The curtains are laid over the sky first, then the deck and the scud. Low down it all sinks into
// the haze, the rain veiling the distance, and overhead into the gradient's top colour, so where
// the tilt shows the sky past its top (fillSkyOverscan in main.js) the deck doesn't end in a hard
// edge. Returns the clouds' layer, which the tilt runs on past the sky's sides.
//
// nimbus: from, how far up the sky the layer starts (a fraction of the height above the horizon);
// top, from and to what height it sinks into the gradient's top colour; haze, from and to what
// height it sinks into the sky behind it, and how far at the most. deck: near, f, stretch, warp
// and oct, as the deck's (see skyClouds); deep, how far into a cloud its finer octaves are added
// (deeper in, they'd only roughen the core's border); cover, more or less cloud, low, how much
// less there is low down, and lowAt, from and to what height it thins out; bank, how much the
// cover varies across the sky; lean, how far the march leans toward the sun, across for each unit
// up (with the sun straight to the side); reach, steps and absorb, the rest of the march, as the
// deck's; core, how thick the cloud is where the core starts; tones, where the light turns from
// the body to the lit tone and from that to the rim; mix, how far the core, the body, the lit tone
// and the rim each cover what's behind them; brush, how far the brush moves the tones' borders.
// scud: the same as the deck's, but low is how much more of it there is low down, and the light
// comes straight down; top, the height above which there's none; tones, where its light turns
// from dark to lit; k, how far it covers what's behind it. rain: k, how heavy it is; fall, how far
// it falls (a fraction of the height) as it thins to a third; slant, how far it moves left for
// each unit it falls; top, the height above which there's none; f, how often the curtains come
// and go across the sky (to its height), and mask, where the noise that brings them turns from
// none to whole; streak, the streaks' scale across and down (to the height), and contrast, how
// much they thin it.
function skyNimbus(g, theme, S, w, h, sun) {
  const F = S.nimbus, D = F.deck, P = F.scud, R = F.rain, u = RES, BIG = 1 << 20, salt = 811, cx = w / 2;
  const { x: sx, y: sy } = sun, named = skyNamed(theme), OUT = DECK_CLEAR, NMAX = 0.71, EDGE = -0.1;
  const y1 = Math.min(h, Math.ceil(h * (1 - F.from)));
  if (y1 <= 0) return null;
  const ux = 2 * u, gw = Math.ceil(w / ux) + 2, gh = Math.ceil(y1 / u) + 2, N = gw * gh;
  const dk = new Float32Array(N).fill(OUT), dl = new Float32Array(N), sc = new Float32Array(N).fill(OUT), sl = new Float32Array(N);
  const cv = new Float32Array(N);
  // The broad noise (the banks, the warp and the first two octaves) changes slowly across a row, so
  // it's worked out every fourth point for the deck (every other for the scud, which is smaller) and
  // filled in between.
  const NL = (gw >> 2) + 2, lb = new Float32Array(NL), lw = new Float32Array(NL), ln = new Float32Array(NL);
  const NM = (gw >> 1) + 2, mb = new Float32Array(NM), mw = new Float32Array(NM), mn = new Float32Array(NM);
  const octaves = (pp, L) => {
    const v = (pp * pp * h) / (L.f * L.stretch);
    let o = 0, n = 0;
    while (o < L.oct && v / (1 << o) >= 2.5 * u) n += 0.5 ** o++;
    return [o, n || 1, o > 2 ? (NMAX * (n - 1.5)) / (n || 1) : 0];
  };
  // the octaves after the first two, only near the clouds' edges
  const fine = (d, rest, o, n, U, V, sl0, deep) => {
    if (d + rest < EDGE || d - rest > deep) return d;
    for (let k = 2, f = 4, amp = 0.25; k < o; k++, f *= 2, amp *= 0.5) d += (amp * tnoise(U * f, V * f, BIG, sl0 + k)) / n;
    return d;
  };
  // Each pass's work is split into small functions, a row at a time (and for the pixels, a cell at a
  // time): the browser optimises small functions sooner, which more than halves the first paint.
  // the deck's and the scud's density on row j
  const noiseRow = (j) => {
    const y = j * u, a = (h - y) / h, row = j * gw;
    const pd = Math.max(0.02, a + D.near), Zd = 1 / pd, vd = Zd * D.f * D.stretch, [od, nd, rd] = octaves(pd, D);
    const ps = Math.max(0.02, a + P.near), Zs = 1 / ps, vs = Zs * P.f * P.stretch, [os, ns, rs] = octaves(ps, P);
    const bd = D.cover - D.low * (1 - sstep(D.lowAt[0], D.lowAt[1], a));
    const bs = P.cover + P.low * (1 - sstep(P.lowAt[0], P.lowAt[1], a)) - 2 * sstep(P.top - 0.05, P.top, a);
    const deck = bd + D.bank * NMAX + NMAX >= EDGE, scud = bs + P.bank * NMAX + NMAX >= EDGE;
    if (!deck && !scud) return;
    if (deck) broadDeck(Zd, vd, od);
    if (scud) broadScud(Zs, vs, os);
    pointsRow(row, deck, scud, bd, bs, Zd, vd, od, nd, rd, Zs, vs, os, ns, rs);
  };
  // the broad noise across a row
  const broadDeck = (Zd, vd, od) => {
    for (let m = 0; m < NL; m++) {
      const U = ((m * 4 * ux - cx) / h) * Zd * D.f, wp = D.warp * tnoise(U * 0.5, vd * 0.5, BIG, salt);
      lb[m] = tnoise(U * 0.3 + 3.7, vd * 0.3, BIG, salt + 20);
      lw[m] = wp;
      ln[m] = tnoise(U + wp, vd, BIG, salt + 1) + (od > 1 ? 0.5 * tnoise((U + wp) * 2, vd * 2, BIG, salt + 2) : 0);
    }
  };
  const broadScud = (Zs, vs, os) => {
    for (let m = 0; m < NM; m++) {
      const U = ((m * 2 * ux - cx) / h) * Zs * P.f, wp = P.warp * tnoise(U * 0.5, vs * 0.5, BIG, salt + 10);
      mb[m] = tnoise(U * 0.3 + 1.3, vs * 0.3, BIG, salt + 21);
      mw[m] = wp;
      mn[m] = tnoise(U + wp, vs, BIG, salt + 11) + (os > 1 ? 0.5 * tnoise((U + wp) * 2, vs * 2, BIG, salt + 12) : 0);
    }
  };
  // and each point's density
  const pointsRow = (row, deck, scud, bd, bs, Zd, vd, od, nd, rd, Zs, vs, os, ns, rs) => {
    for (let i = 0; i < gw; i++) {
      const o = row + i, q = (i * ux - cx) / h;
      if (deck) {
        const m = i >> 2, t = (i & 3) * 0.25;
        let d = bd + D.bank * (lb[m] + (lb[m + 1] - lb[m]) * t);
        if (d + NMAX < EDGE) d += NMAX;
        else {
          d += (ln[m] + (ln[m + 1] - ln[m]) * t) / nd;
          if (od > 2) d = fine(d, rd, od, nd, q * Zd * D.f + lw[m] + (lw[m + 1] - lw[m]) * t, vd, salt + 1, D.deep);
        }
        dk[o] = d;
      }
      if (scud) {
        const m = i >> 1, t = (i & 1) * 0.5;
        let d = bs + P.bank * (mb[m] + (mb[m + 1] - mb[m]) * t);
        if (d + NMAX < EDGE) d += NMAX;
        else {
          d += (mn[m] + (mn[m + 1] - mn[m]) * t) / ns;
          if (os > 2) d = fine(d, rs, os, ns, q * Zs * P.f + mw[m] + (mw[m + 1] - mw[m]) * t, vs, salt + 11, P.deep);
        }
        sc[o] = d;
      }
    }
  };
  for (let j = 0; j < gh; j++) noiseRow(j);
  const at = (A, qx, qy) => {
    const ax = qx < 0 ? 0 : qx > gw - 1.001 ? gw - 1.001 : qx, ay = qy < 0 ? 0 : qy > gh - 1.001 ? gh - 1.001 : qy;
    const i0 = ax | 0, j0 = ay | 0, tx = ax - i0, ty = ay - j0, o = j0 * gw + i0;
    const top = A[o] + (A[o + 1] - A[o]) * tx, bot = A[o + gw] + (A[o + gw + 1] - A[o + gw]) * tx;
    return top + (bot - top) * ty;
  };
  // the brush, which moves the tones' borders: strokes across the sky, as long as a thirtieth of its
  // height, needed only near the borders
  const brush = (x, y) => tnoise((x / h) * 30, (y / h) * 80, BIG, salt + 30) + 0.45 * tnoise((x / h) * 45, (y / h) * 160, BIG, salt + 31);
  // the light: for the deck from above, leaning toward the sun behind it, and for the scud from above
  const [Tl, Tr] = D.tones, [Ul] = P.tones, bd1 = 1.1 * D.brush, bs1 = 1.1 * P.brush;
  const lightRow = (j) => {
    const y = j * u, a = (h - y) / h, row = j * gw;
    const stD = (D.reach * h * Math.max(0.15, a + D.near)) / D.steps, stS = (P.reach * h * Math.max(0.15, a + P.near)) / (P.steps * u);
    const dy = sy - y, ky0 = -stD / u;
    for (let i = 0; i < gw; i++) {
      const o = row + i, x = i * ux;
      let jj = NaN;
      if (dk[o] > OUT) {
        const dx = sx - x, lx = (D.lean * dx) / (Math.sqrt(dx * dx + dy * dy) || 1), il = 1 / Math.sqrt(lx * lx + 1);
        const kx = (stD * lx * il) / ux, ky = ky0 * il;
        let tau = Math.max(0, dk[o]) * 0.6;
        for (let s = 1; s <= D.steps; s++) {
          const v = at(dk, i + kx * s, j + ky * s);
          if (v > 0) tau += v;
        }
        const l = Math.exp(-D.absorb * tau);
        if (Math.abs(l - Tl) < bd1 || Math.abs(l - Tr) < bd1) dl[o] = l + D.brush * (jj = brush(x, y));
        else dl[o] = l;
      }
      if (sc[o] > OUT) {
        let tau = Math.max(0, sc[o]) * 0.6;
        for (let s = 1; s <= P.steps; s++) {
          const v = at(sc, i, j - stS * s);
          if (v > 0) tau += v;
        }
        const l = Math.exp(-P.absorb * tau);
        sl[o] = Math.abs(l - Ul) < bs1 ? l + P.brush * (jj === jj ? jj : brush(x, y)) : l;
      }
    }
  };
  for (let j = 0; j < gh; j++) lightRow(j);
  // The rain hangs from the deck in curtains, slanting with the wind, and thins out as it falls: going
  // down each column, it's as heavy as the cloud just above, or as the rain from above (a row up and
  // upwind) less what's thinned out since. The curtains come and go across the sky, in bands along
  // the slant, streaked along it.
  const hang = new Float32Array(gw), prev = new Float32Array(gw), fall = Math.exp(-u / (R.fall * h)), shift = (R.slant * u) / ux;
  const NB = 256, band = new Float32Array(NB + 1), s0 = -R.slant * (y1 / h) - 0.6 * (w / h) - 0.05, s1 = 0.6 * (w / h) + 0.05;
  for (let k = 0; k <= NB; k++) band[k] = sstep(R.mask[0], R.mask[1], tnoise((s0 + ((s1 - s0) * k) / NB) * R.f, 0.5, BIG, salt + 41));
  const rainRow = (j) => {
    const y = j * u, row = j * gw, low = 1 - sstep(R.top - 0.12, R.top, (h - y) / h);
    prev.set(hang);
    for (let i = 0; i < gw; i++) {
      const pi = i + shift, i0 = Math.min(gw - 2, pi | 0), up = prev[i0] + (prev[i0 + 1] - prev[i0]) * (pi - i0);
      const here = sstep(-0.02, 0.1, dk[row + i]);
      const hv = Math.max(here, up * fall);
      hang[i] = hv;
      const sq = ((i * ux - cx + R.slant * y) / h - s0) / (s1 - s0), bk = Math.max(0, Math.min(NB - 1, (sq * NB) | 0));
      const c = hv * (band[bk] + (band[bk + 1] - band[bk]) * (sq * NB - bk)) * (1 - here) * low;
      if (c > 0.01) cv[row + i] = R.k * c * (1 - R.contrast * (0.5 + 0.5 * sstep(-0.4, 0.4, tnoise(((i * ux + R.slant * y) / h) * R.streak[0], (y / h) * R.streak[1], BIG, salt + 40))));
    }
  };
  for (let j = 0; j < gh; j++) rainRow(j);
  // Painted in flat tones laid over the sky: the curtains, then the deck's body, darker than the
  // sky behind, its lit tone and its pale rim, then the scud, dark, with lit tops.
  const slate = named.slate, wet = named.wet, gleam = named.gleam, curtain = named.curtain;
  const sDark = named.scud, sLit = named.scudLit;
  const [mC, mB, mL, mR] = D.mix, clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const [lc, lg] = canvas(w, y1, true);
  const img = lg.createImageData(w, y1), PX = img.data;
  const paintRow = (py) => {
    const fy = (py + 0.5) / u, j0 = Math.min(gh - 2, fy | 0), ty = fy - j0, a = (h - py - 0.5) / h;
    const keep = (1 - F.haze[2] * (1 - sstep(F.haze[0], F.haze[1], a))) * (1 - sstep(F.top[0], F.top[1], a));
    if (keep <= 0) return;
    const ddy = py + 0.5 - sy;
    for (let i0 = 0, o = j0 * gw; i0 * ux < w; i0++, o++) paintCell(py, i0, o, ty, keep, ddy);
  };
  // a cell's pixels on row py
  const paintCell = (py, i0, o, ty, keep, ddy) => {
    const d00 = dk[o], d10 = dk[o + 1], d01 = dk[o + gw], d11 = dk[o + gw + 1];
    const s00 = sc[o], s10 = sc[o + 1], s01 = sc[o + gw], s11 = sc[o + gw + 1];
    const v00 = cv[o], v10 = cv[o + 1], v01 = cv[o + gw], v11 = cv[o + gw + 1];
    const deck = d00 > -0.06 || d10 > -0.06 || d01 > -0.06 || d11 > -0.06, scud = s00 > -0.06 || s10 > -0.06 || s01 > -0.06 || s11 > -0.06;
    const rain = v00 > 0 || v10 > 0 || v01 > 0 || v11 > 0;
    if (!deck && !scud && !rain) return;
    const ex = i0 * ux + ux / 2 - sx, lk = 0.35 + 0.65 * (1 - sstep(0.15 * h, 0.9 * h, Math.sqrt(ex * ex + ddy * ddy)));
    const Lr = wet[0] + (gleam[0] - wet[0]) * lk, Lg = wet[1] + (gleam[1] - wet[1]) * lk, Lb = wet[2] + (gleam[2] - wet[2]) * lk;
    for (let qx = i0 * ux, qe = Math.min(w, qx + ux); qx < qe; qx++) {
      const tx = (qx + 0.5) / ux - i0;
      let A = 0, cr = 0, cg = 0, cb = 0;
      if (rain) {
        A = (v00 + (v10 - v00) * tx) * (1 - ty) + (v01 + (v11 - v01) * tx) * ty;
        cr = curtain[0] * A;
        cg = curtain[1] * A;
        cb = curtain[2] * A;
      }
      if (deck) {
        const dT = d00 + (d10 - d00) * tx, dB = d01 + (d11 - d01) * tx, d = dT + (dB - dT) * ty;
        const gx = ((d10 - d00) * (1 - ty) + (d11 - d01) * ty) / ux, gy = (dB - dT) / u;
        const gd = Math.sqrt(gx * gx + gy * gy) + 1e-4, cov = clamp(0.5 + d / gd);
        if (cov > 0) {
          const l00 = dl[o], l10 = dl[o + 1], l01 = dl[o + gw], l11 = dl[o + gw + 1];
          const lT = l00 + (l10 - l00) * tx, lB = l01 + (l11 - l01) * tx, l = lT + (lB - lT) * ty;
          const hx = ((l10 - l00) * (1 - ty) + (l11 - l01) * ty) / ux, hy = (lB - lT) / u, hl = Math.sqrt(hx * hx + hy * hy) + 1e-4;
          const c0 = clamp(0.5 + (d - D.core) / gd), c1 = clamp(0.5 + (l - Tl) / hl), c2 = clamp(0.5 + (l - Tr) / hl);
          const wb = (mB + (mC - mB) * c0) * (1 - c1) * cov, wl = mL * c1 * (1 - c2) * cov, wr = mR * c2 * cov, k = wb + wl + wr;
          cr = slate[0] * wb + Lr * wl + gleam[0] * wr + cr * (1 - k);
          cg = slate[1] * wb + Lg * wl + gleam[1] * wr + cg * (1 - k);
          cb = slate[2] * wb + Lb * wl + gleam[2] * wr + cb * (1 - k);
          A = k + A * (1 - k);
        }
      }
      if (scud) {
        const sT = s00 + (s10 - s00) * tx, sB = s01 + (s11 - s01) * tx, s = sT + (sB - sT) * ty;
        const gx = ((s10 - s00) * (1 - ty) + (s11 - s01) * ty) / ux, gy = (sB - sT) / u;
        const cov = clamp(0.5 + s / (Math.sqrt(gx * gx + gy * gy) + 1e-4)) * P.k;
        if (cov > 0) {
          const q00 = sl[o], q10 = sl[o + 1], q01 = sl[o + gw], q11 = sl[o + gw + 1];
          const qT = q00 + (q10 - q00) * tx, qB = q01 + (q11 - q01) * tx, q = qT + (qB - qT) * ty;
          const kx = ((q10 - q00) * (1 - ty) + (q11 - q01) * ty) / ux, ky = (qB - qT) / u;
          const e = clamp(0.5 + (q - Ul) / (Math.sqrt(kx * kx + ky * ky) + 1e-4));
          cr = (sDark[0] + (sLit[0] - sDark[0]) * e) * cov + cr * (1 - cov);
          cg = (sDark[1] + (sLit[1] - sDark[1]) * e) * cov + cg * (1 - cov);
          cb = (sDark[2] + (sLit[2] - sDark[2]) * e) * cov + cb * (1 - cov);
          A = cov + A * (1 - cov);
        }
      }
      if (A * keep <= 0.003) continue;
      const p = (py * w + qx) * 4;
      PX[p] = cr / A;
      PX[p + 1] = cg / A;
      PX[p + 2] = cb / A;
      PX[p + 3] = A * keep * 255;
    }
  };
  for (let py = 0; py < y1; py++) paintRow(py);
  lg.putImageData(img, 0, 0);
  g.drawImage(lc, 0, 0);
  return lc;
}

function hexA(h, a) {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
}

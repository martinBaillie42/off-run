// Procedural art for Off-Run: themes, roadside sprites, cars and parallax layers.
// Everything is drawn with canvas primitives at load time, so the game ships no image assets.

import { fxTheme, fxSprite, fxLayer, fxSky, RES } from './style.js?v=__BUILD__';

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
  { name: 'SUNSET COAST', sky: ['#160b38', '#6b1d6e', '#ff8a5c'], sun: { c1: '#fff27a', c2: '#ff3d7f', r: 0.2, stripes: true },
    far: { style: 'mountains', color: '#4b2370', edge: '#ff6fb5' }, near: { style: 'hills', color: '#2a1748' },
    grass: ['#e8c27e', '#ddb46e'], water: { side: 1, c: ['#5b4bd1', '#5143be'] }, road: ['#4a4458', '#433e50'],
    verge: ['#c9ad7f', '#c2a576'], lane: '#ffffff', objects: [['palm', 6], ['umbrella', 1.2], ['billboard', 0.4]], density: 0.55 },
  { name: 'DESERT DUNES', sky: ['#ff9a3c', '#ffc36b', '#ffe7b0'], sun: { c1: '#fffbe0', c2: '#ffd56b', r: 0.13 },
    far: { style: 'mesa', color: '#c96a3a' }, near: { style: 'dunes', color: '#e09a4f' },
    grass: ['#eab56a', '#e2ab5f'], road: ['#7a6a5c', '#73645a'], verge: ['#c99a5c', '#c39257'], lane: '#fff3d6',
    objects: [['cactus', 5], ['rock', 3], ['deadtree', 1], ['billboard', 0.3]], density: 0.4 },
  { name: 'PINE RIDGE', sky: ['#3a78c9', '#79b4e8', '#cfe8f5'], sun: { c1: '#ffffff', c2: '#fff6c4', r: 0.08 },
    far: { style: 'peaks', color: '#5a7fa8', snow: '#eef6ff' }, near: { style: 'forest', color: '#2f5d3a' },
    grass: ['#4f9a3f', '#468d37'], road: ['#5c5f66', '#55585f'], verge: ['#8e8a7e', '#878377'], lane: '#ffffff',
    objects: [['pine', 7], ['rock', 1], ['bush', 2]], density: 0.7 },
  { name: 'NEON CITY', sky: ['#05010f', '#1d0638', '#5a0f6b'], stars: 0.6, moon: true,
    far: { style: 'city', color: '#1c0f3a', lit: '#5af2ff' }, near: { style: 'city', color: '#120826', lit: '#ff4fd8' },
    grass: ['#1a1030', '#150c28'], road: ['#2a2638', '#25213a'], verge: ['#4a4558', '#454153'], paved: true, lane: '#ff7cf0',
    objects: [['building', 6], ['lamp', 3], ['billboard', 1]], density: 0.8, fog: '#3a0c50' },
  { name: 'PALM LAGOON', sky: ['#1fa2ff', '#7fd3ff', '#d9f6ff'], sun: { c1: '#ffffff', c2: '#fffbd1', r: 0.09 },
    far: { style: 'islands', color: '#2f8f78' }, near: null,
    grass: ['#f3e3b0', '#ead79f'], water: { side: -1, c: ['#1ccfd6', '#17bcc8'] }, road: ['#6c6a73', '#64626b'],
    verge: ['#e6d3a0', '#dfcb96'], lane: '#ffffff', objects: [['palm', 6], ['umbrella', 2], ['bush', 1]], density: 0.6 },
  { name: 'AUTUMN VALLEY', sky: ['#5a3f8f', '#e3885b', '#ffd29a'], sun: { c1: '#fff1c1', c2: '#ff9e5e', r: 0.15 },
    far: { style: 'mountains', color: '#8a4f6b' }, near: { style: 'hills', color: '#a35a2c' },
    grass: ['#b07a2e', '#a46f27'], road: ['#5e5458', '#575053'], verge: ['#8a6a48', '#836344'], lane: '#ffffff',
    objects: [['tree:#e8692c', 4], ['tree:#f2b33d', 4], ['tree:#b8322a', 2], ['bush', 1]], density: 0.7 },
  { name: 'SNOW PASS', sky: ['#7d9bc2', '#b9cde3', '#eef3fa'], sun: { c1: '#ffffff', c2: '#f3f7ff', r: 0.07 },
    far: { style: 'peaks', color: '#8aa0bf', snow: '#ffffff' }, near: { style: 'hills', color: '#dfe8f2' },
    grass: ['#f4f8fc', '#e6eef6'], road: ['#59606b', '#525862'], verge: ['#c9d2dc', '#c1cad5'], lane: '#ffffff',
    objects: [['snowpine', 7], ['rock', 1]], density: 0.6, fog: '#eef3fa' },
  { name: 'VOLCANO ROAD', sky: ['#12030a', '#4a0a12', '#c2321c'], stars: 0.2,
    far: { style: 'volcano', color: '#2a0f12', edge: '#ff5a1f' }, near: { style: 'hills', color: '#1a0a0c' },
    grass: ['#2a1a1a', '#241616'], road: ['#3a3436', '#343032'], verge: ['#3e3434', '#383030'], lane: '#ffb300',
    objects: [['rock', 4], ['lavarock', 2], ['deadtree', 2]], density: 0.5, fog: '#6a1410' },
  { name: 'RED CANYON', sky: ['#3b6fb6', '#87b5e0', '#f5d6a8'], sun: { c1: '#ffffff', c2: '#ffe9b0', r: 0.09 },
    far: { style: 'mesa', color: '#a8452a' }, near: { style: 'mesa', color: '#7e2f1d' },
    grass: ['#c45a32', '#b8522c'], road: ['#6b5a55', '#63534f'], verge: ['#a2563a', '#9a5036'], lane: '#ffffff',
    objects: [['rock', 4], ['cactus', 2], ['bush', 1]], density: 0.45 },
  { name: 'AURORA NIGHT', sky: ['#020814', '#07203a', '#0f3b4a'], stars: 1, aurora: true, moon: true,
    far: { style: 'peaks', color: '#0d2233', snow: '#9fd6e0' }, near: { style: 'forest', color: '#061a1c' },
    grass: ['#0d2a26', '#0b2420'], road: ['#2c3338', '#272d32'], verge: ['#3a4a4c', '#354446'], lane: '#bfffee',
    objects: [['snowpine', 5], ['pine', 3]], density: 0.7, fog: '#0f3b4a' },
  { name: 'CHERRY HILLS', sky: ['#ffb3c7', '#ffd6e0', '#fff0f3'], sun: { c1: '#ffffff', c2: '#fff0f5', r: 0.1 },
    far: { style: 'mountains', color: '#b58ac9' }, near: { style: 'hills', color: '#7fbf6a' },
    grass: ['#8fd06f', '#84c464'], road: ['#6e6670', '#676069'], verge: ['#a59a8c', '#9e9385'], lane: '#ffffff',
    objects: [['tree:#ff9ec4', 6], ['tree:#ffd1e3', 2], ['bush', 2]], density: 0.65 },
  { name: 'MIDNIGHT GRID', sky: ['#000000', '#14002e', '#ff2a8a'], sun: { c1: '#ffd319', c2: '#ff2975', r: 0.24, stripes: true }, stars: 0.8,
    far: { style: 'mountains', color: '#0d0221', edge: '#2de2e6' }, near: null,
    grass: ['#0d0221', '#0d0221'], grid: '#ff2bd6', road: ['#26104a', '#211042'], verge: ['#1d0d3a', '#1a0b35'], paved: true, lane: '#2de2e6',
    objects: [['pylon', 4], ['lamp', 1]], density: 0.35, fog: '#2a0640' },
  { name: 'GOLDEN PLAINS', sky: ['#2f80d1', '#8cc4f0', '#fff1c9'], sun: { c1: '#ffffff', c2: '#fff4c0', r: 0.1 },
    far: { style: 'hills', color: '#8fae6a' }, near: { style: 'hills', color: '#c9a64a' },
    grass: ['#e2be55', '#d8b24a'], road: ['#62626a', '#5b5b63'], verge: ['#b39a62', '#ab935c'], lane: '#ffffff',
    objects: [['wheat', 5], ['tree:#5a9e3a', 1], ['windmill', 0.6]], density: 0.55 },
  { name: 'CRYSTAL LAKE', sky: ['#4a6fd6', '#9ab8f2', '#e1ecff'], sun: { c1: '#ffffff', c2: '#f0f6ff', r: 0.08 },
    far: { style: 'peaks', color: '#6680b8', snow: '#ffffff' }, near: { style: 'forest', color: '#2a5a3c' },
    grass: ['#3f8f4a', '#378342'], water: { side: 1, c: ['#2f7fd0', '#2a73c0'] }, road: ['#5a5d66', '#53565f'],
    verge: ['#878a86', '#80837f'], lane: '#ffffff', objects: [['pine', 5], ['rock', 2]], density: 0.6 },
  { name: 'STORM COAST', sky: ['#2a2f3a', '#4b5566', '#8a95a6'], rain: true,
    far: { style: 'mountains', color: '#3a4250' }, near: { style: 'hills', color: '#2b3340' },
    grass: ['#5a6b5a', '#526252'], water: { side: -1, c: ['#3d5468', '#364c5e'] }, road: ['#3f4249', '#3a3d43'],
    verge: ['#4c5052', '#474b4d'], lane: '#ffffff', objects: [['palm', 3], ['rock', 3], ['lamp', 1]], density: 0.5 },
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

function leaf(g, x, y, ang, len, droop, col, col2) {
  const ex = x + Math.cos(ang) * len;
  const ey = y + Math.sin(ang) * len * 0.6 + droop;
  const mx = x + Math.cos(ang) * len * 0.5;
  const my = y + Math.sin(ang) * len * 0.6 - 10;
  g.strokeStyle = col;
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(mx, my, ex, ey);
  g.stroke();
  g.lineWidth = 2;
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex;
    const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + Math.cos(ang) * 6, py + 11 - t * 4);
    g.stroke();
  }
  g.strokeStyle = col2;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(mx, my - 2, ex, ey);
  g.stroke();
}

function drawPalm() {
  const [c, g] = canvas(150, 230);
  g.lineCap = 'round';
  let tx = 0, ty = 0;
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const x = 70 + 22 * t * t;
    const y = 226 - 180 * t;
    g.fillStyle = i % 2 ? '#7a4e2c' : '#9a6a3e';
    g.beginPath();
    g.ellipse(x, y, 9 - 4 * t, 6, 0, 0, TAU);
    g.fill();
    tx = x; ty = y;
  }
  const angs = [-3.0, -2.5, -2.05, -1.2, -0.65, -0.15, 0.25];
  for (const a of angs) leaf(g, tx, ty, a, 62, 22, '#1f7a3a', '#5fd36a');
  g.fillStyle = '#5a3a1a';
  for (const [dx, dy] of [[-4, 6], [4, 7], [0, 10]]) {
    g.beginPath();
    g.arc(tx + dx, ty + dy, 4, 0, TAU);
    g.fill();
  }
  return { img: c, ww: 1500, cw: 0.22 };
}

function drawPine(snow) {
  const [c, g] = canvas(120, 220);
  g.fillStyle = '#5a3a22';
  g.fillRect(53, 170, 14, 50);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const top = 6 + i * 38;
    const bot = top + 70;
    const w = 22 + i * 12;
    g.fillStyle = snow ? '#2f5f4f' : '#1e5a32';
    g.beginPath();
    g.moveTo(60, top);
    g.lineTo(60 + w, bot);
    g.lineTo(60 - w, bot);
    g.fill();
    g.fillStyle = snow ? '#3d7563' : '#2c7a42';
    g.beginPath();
    g.moveTo(60, top);
    g.lineTo(60, bot);
    g.lineTo(60 - w, bot);
    g.fill();
    if (snow) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(60, top);
      g.lineTo(60 + w * 0.45, top + 30);
      g.lineTo(60 + w * 0.15, top + 26);
      g.lineTo(60 - w * 0.1, top + 32);
      g.lineTo(60 - w * 0.45, top + 30);
      g.fill();
      g.fillRect(60 - w, bot - 4, w * 2, 4);
    }
  }
  return { img: c, ww: 1300, cw: 0.3 };
}

function drawCactus() {
  const [c, g] = canvas(100, 180);
  const col = '#3f9b4a', dark = '#2b7536';
  const rr = (x, y, w, h) => {
    g.beginPath();
    g.roundRect(x, y, w, h, w / 2);
    g.fill();
  };
  g.fillStyle = col;
  rr(38, 10, 24, 170);
  rr(10, 50, 18, 60);
  rr(10, 92, 40, 16);
  rr(72, 30, 18, 70);
  rr(50, 84, 40, 16);
  g.strokeStyle = dark;
  g.lineWidth = 2;
  for (const x of [44, 50, 56]) {
    g.beginPath();
    g.moveTo(x, 18);
    g.lineTo(x, 176);
    g.stroke();
  }
  return { img: c, ww: 700, cw: 0.45 };
}

function drawRock(seed, lava) {
  const r = rng(seed);
  const [c, g] = canvas(140, 90);
  const pts = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const rad = 0.75 + r() * 0.25;
    pts.push([70 + Math.cos(a) * 66 * rad, 88 + Math.sin(a) * 80 * rad]);
  }
  g.fillStyle = lava ? '#2a1d1d' : '#7d6f66';
  g.beginPath();
  g.moveTo(4, 90);
  for (const p of pts) g.lineTo(p[0], p[1]);
  g.lineTo(136, 90);
  g.fill();
  g.fillStyle = lava ? '#3d2a28' : '#9c8f84';
  g.beginPath();
  g.moveTo(pts[1][0], pts[1][1]);
  for (let i = 2; i < 6; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineTo(70, 60);
  g.fill();
  if (lava) {
    g.strokeStyle = '#ff6a1a';
    g.shadowColor = '#ff3d00';
    g.shadowBlur = 8;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(40, 88);
    g.lineTo(55, 60);
    g.lineTo(48, 40);
    g.moveTo(55, 60);
    g.lineTo(80, 50);
    g.lineTo(96, 86);
    g.stroke();
  }
  return { img: c, ww: 1200, cw: 0.85 };
}

function drawBush(col = '#3c8d3f') {
  const [c, g] = canvas(120, 70);
  const blobs = [[30, 45, 26], [60, 35, 32], [92, 46, 24], [48, 52, 22], [76, 54, 22]];
  g.fillStyle = shade(col, 0.7);
  for (const [x, y, r] of blobs) {
    g.beginPath();
    g.arc(x, y + 4, r, 0, TAU);
    g.fill();
  }
  g.fillStyle = col;
  for (const [x, y, r] of blobs) {
    g.beginPath();
    g.arc(x - 2, y, r * 0.85, 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  g.fillRect(0, 66, 120, 10);
  return { img: c, ww: 900, cw: 0 };
}

function drawTree(col) {
  const [c, g] = canvas(150, 210);
  g.fillStyle = '#5b3a24';
  g.beginPath();
  g.moveTo(68, 210);
  g.lineTo(82, 210);
  g.lineTo(78, 110);
  g.lineTo(72, 110);
  g.fill();
  const blobs = [[75, 70, 50], [40, 100, 36], [110, 100, 36], [55, 45, 34], [98, 50, 34], [75, 120, 34]];
  g.fillStyle = shade(col, 0.68);
  for (const [x, y, r] of blobs) {
    g.beginPath();
    g.arc(x, y + 6, r, 0, TAU);
    g.fill();
  }
  g.fillStyle = col;
  for (const [x, y, r] of blobs) {
    g.beginPath();
    g.arc(x - 3, y, r * 0.86, 0, TAU);
    g.fill();
  }
  g.fillStyle = shade(col, 1.35);
  for (const [x, y, r] of blobs.slice(0, 4)) {
    g.beginPath();
    g.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU);
    g.fill();
  }
  return { img: c, ww: 1500, cw: 0.22 };
}

function drawBuilding(seed) {
  const r = rng(seed);
  const h = 260 + Math.floor(r() * 160);
  const [c, g] = canvas(160, h);
  const base = ['#1d1440', '#241a4f', '#160f30', '#2a1446'][seed % 4];
  g.fillStyle = base;
  g.fillRect(8, 20, 144, h - 20);
  g.fillStyle = shade(base, 1.25);
  g.fillRect(8, 20, 10, h - 20);
  const lit = ['#ffe9a8', '#5af2ff', '#ff7ce8'];
  for (let y = 34; y < h - 20; y += 16) {
    for (let x = 26; x < 140; x += 16) {
      const on = r() < 0.45;
      g.fillStyle = on ? lit[Math.floor(r() * 3)] : '#0d0820';
      g.fillRect(x, y, 9, 9);
    }
  }
  const neon = r() < 0.5 ? '#ff2bd6' : '#2ae8ff';
  g.shadowColor = neon;
  g.shadowBlur = 10;
  g.fillStyle = neon;
  g.fillRect(8, 18, 144, 4);
  g.fillRect(76, 0, 3, 20);
  return { img: c, ww: 3000, cw: 1 };
}

function drawLamp(neon) {
  const [c, g] = canvas(90, 230);
  g.fillStyle = '#4a4a58';
  g.fillRect(70, 20, 6, 210);
  g.strokeStyle = '#4a4a58';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(73, 24);
  g.quadraticCurveTo(70, 4, 30, 10);
  g.stroke();
  g.shadowColor = neon;
  g.shadowBlur = 16;
  g.fillStyle = neon;
  g.fillRect(12, 8, 26, 7);
  return { img: c, ww: 900, cw: 0.15, flips: true };
}

function drawPylon() {
  const [c, g] = canvas(130, 170);
  g.lineJoin = 'round';
  for (const [col, w, blur] of [['#ff2bd6', 7, 18], ['#ffd1f5', 2, 0]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.shadowColor = '#ff2bd6';
    g.shadowBlur = blur;
    g.beginPath();
    g.moveTo(65, 14);
    g.lineTo(118, 160);
    g.lineTo(12, 160);
    g.closePath();
    g.stroke();
  }
  return { img: c, ww: 1100, cw: 0.5 };
}

const BILLBOARDS = [
  ['OFF-RUN', '#ff2e88', '#fff27a'],
  ['VAPOR COLA', '#1a1a2e', '#2ae8ff'],
  ['SUN FM 88.8', '#ffb703', '#3a0ca3'],
  ['TURBO GAS', '#e63946', '#ffffff'],
  ['★ MOTEL ★', '#2b2d42', '#ff7ce8'],
  ['DRIVE ON', '#06d6a0', '#073b4c'],
];

function drawBillboard(i) {
  const [text, bg, fg] = BILLBOARDS[i % BILLBOARDS.length];
  const [c, g] = canvas(240, 160);
  g.fillStyle = '#3a3a44';
  g.fillRect(50, 90, 10, 70);
  g.fillRect(180, 90, 10, 70);
  g.fillStyle = '#e8e8e8';
  g.fillRect(6, 6, 228, 96);
  g.fillStyle = bg;
  g.fillRect(12, 12, 216, 84);
  g.fillStyle = fg;
  g.font = 'italic 900 34px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 120, 56, 200);
  return { img: c, ww: 2600, cw: 0.9 };
}

function drawSign(dir, label) {
  const [c, g] = canvas(240, 170);
  g.fillStyle = '#555';
  g.fillRect(40, 100, 10, 70);
  g.fillRect(190, 100, 10, 70);
  g.fillStyle = '#ffffff';
  g.fillRect(4, 4, 232, 104);
  g.fillStyle = '#0b6e4f';
  g.fillRect(9, 9, 222, 94);
  g.fillStyle = '#ffffff';
  g.font = '900 54px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(dir < 0 ? '◀' : '▶', dir < 0 ? 44 : 196, 56);
  g.font = 'italic 900 26px "Arial Black", Impact, sans-serif';
  const words = label.split(' ');
  const cx = dir < 0 ? 140 : 100;
  if (words.length > 1) {
    g.fillText(words[0], cx, 40, 150);
    g.fillText(words.slice(1).join(' '), cx, 74, 150);
  } else g.fillText(label, cx, 56, 150);
  return { img: c, ww: 2400, cw: 0.85 };
}

function drawArch(text) {
  const [c, g] = canvas(640, 280);
  g.fillStyle = '#2a2a33';
  g.fillRect(10, 40, 34, 240);
  g.fillRect(596, 40, 34, 240);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 20, 640, 74);
  g.fillStyle = '#ff2e88';
  g.fillRect(6, 26, 628, 62);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 ? '#111' : '#fff';
    g.fillRect(i * 16, 94, 16, 12);
    g.fillStyle = i % 2 ? '#fff' : '#111';
    g.fillRect(i * 16, 106, 16, 12);
  }
  g.fillStyle = '#fff27a';
  g.font = 'italic 900 50px "Arial Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = '#000';
  g.shadowOffsetX = 3;
  g.shadowOffsetY = 3;
  g.fillText(text, 320, 58, 600);
  return { img: c, ww: 5600, cw: 0, anchor: -0.5 };
}

// Crash cushion at the nose of a fork: yellow drums with a black-and-yellow chevron board.
function drawCushion() {
  const [c, g] = canvas(120, 90);
  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 ? '#f2c230' : '#ffd84a';
    g.fillRect(14 + i * 4, 30 + i * 6, 92 - i * 8, 18);
    g.fillStyle = '#2a2a2a';
    g.fillRect(14 + i * 4, 44 + i * 6, 92 - i * 8, 3);
  }
  g.fillStyle = '#ffd84a';
  g.fillRect(28, 18, 64, 52);
  g.save();
  g.beginPath();
  g.rect(28, 18, 64, 52);
  g.clip();
  g.fillStyle = '#1e1e1e';
  for (let k = -4; k < 8; k++) {
    g.beginPath();
    g.moveTo(28 + k * 16, 18);
    g.lineTo(36 + k * 16, 18);
    g.lineTo(36 + k * 16 + 26, 70);
    g.lineTo(28 + k * 16 + 26, 70);
    g.closePath();
    g.fill();
  }
  g.restore();
  g.fillStyle = '#3a3a3a';
  g.fillRect(10, 80, 100, 10);
  return { img: c, ww: 1000, cw: 0.85, anchor: -0.5 };
}

// Overhead sign gantry across your side of the road: one panel per branch of the fork.
// frac = where the split falls across the gantry (0..1, from the left).
function drawGantry(left, right, frac) {
  const [c, g] = canvas(640, 300);
  g.fillStyle = '#6b6e75';
  g.fillRect(8, 20, 22, 280);
  g.fillRect(610, 20, 22, 280);
  g.fillRect(8, 22, 624, 10);
  g.fillRect(8, 128, 624, 8);
  const split = 30 + (580 * frac);
  const panel = (x0, x1, dir, label) => {
    g.fillStyle = '#ffffff';
    g.fillRect(x0, 34, x1 - x0, 92);
    g.fillStyle = '#0b6e4f';
    g.fillRect(x0 + 5, 39, x1 - x0 - 10, 82);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 46px "Arial Black", Impact, sans-serif';
    const ax = dir < 0 ? x0 + 34 : x1 - 34;
    g.fillText(dir < 0 ? '◀' : '▶', ax, 80);
    g.font = 'italic 900 24px "Arial Black", Impact, sans-serif';
    const words = label.split(' ');
    const cx = dir < 0 ? (x0 + 60 + x1) / 2 : (x0 + x1 - 60) / 2;
    const mw = x1 - x0 - 80;
    if (words.length > 1) {
      g.fillText(words[0], cx, 64, mw);
      g.fillText(words.slice(1).join(' '), cx, 96, mw);
    } else g.fillText(label, cx, 80, mw);
  };
  panel(40, split - 8, -1, left);
  panel(split + 8, 600, 1, right);
  return { img: c, ww: 5600, cw: 0, anchor: -0.5 };
}

function drawUmbrella(seed) {
  const [c, g] = canvas(110, 120);
  const cols = [['#ff3b3b', '#ffffff'], ['#2a9df4', '#ffffff'], ['#ffb703', '#fb5607']][seed % 3];
  g.fillStyle = '#ddd';
  g.fillRect(53, 40, 4, 80);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = cols[i % 2];
    g.beginPath();
    g.moveTo(55, 12);
    g.arc(55, 48, 50, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI);
    g.closePath();
    g.fill();
  }
  return { img: c, ww: 800, cw: 0.15 };
}

function drawDeadTree() {
  const [c, g] = canvas(120, 180);
  g.strokeStyle = '#3b2a20';
  g.lineCap = 'round';
  const br = (x, y, a, len, w) => {
    if (w < 1.2) return;
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(ex, ey);
    g.stroke();
    br(ex, ey, a - 0.5, len * 0.7, w * 0.65);
    br(ex, ey, a + 0.45, len * 0.65, w * 0.65);
  };
  br(60, 180, -Math.PI / 2, 60, 10);
  return { img: c, ww: 1100, cw: 0.15 };
}

function drawWheat() {
  const [c, g] = canvas(100, 60);
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = 6 + r() * 88;
    const h = 30 + r() * 28;
    g.strokeStyle = i % 2 ? '#c9952f' : '#e8c15a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, 60);
    g.quadraticCurveTo(x + 4, 60 - h * 0.5, x + 6 * (r() - 0.3), 60 - h);
    g.stroke();
    g.fillStyle = '#f1d27a';
    g.beginPath();
    g.ellipse(x + 2, 62 - h, 2.5, 6, 0.2, 0, TAU);
    g.fill();
  }
  return { img: c, ww: 900, cw: 0 };
}

function drawWindmill() {
  const [c, g] = canvas(180, 280);
  g.fillStyle = '#f2efe6';
  g.beginPath();
  g.moveTo(80, 90);
  g.lineTo(100, 90);
  g.lineTo(112, 280);
  g.lineTo(68, 280);
  g.fill();
  g.fillStyle = '#c94f3d';
  g.beginPath();
  g.moveTo(74, 92);
  g.lineTo(90, 70);
  g.lineTo(106, 92);
  g.fill();
  g.fillStyle = '#e8e2d2';
  g.save();
  g.translate(90, 90);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    g.fillRect(-5, 6, 10, 80);
    g.strokeStyle = '#9a917c';
    g.strokeRect(-5, 6, 10, 80);
  }
  g.restore();
  return { img: c, ww: 2000, cw: 0.25 };
}

function flip(img) {
  const [c, g] = canvas(img.width, img.height, true);
  g.translate(img.width, 0);
  g.scale(-1, 1);
  g.drawImage(img, 0, 0);
  return c;
}

export function getSprite(key, side = 1) {
  const ck = key + (side < 0 ? '|L' : '');
  if (cache.has(ck)) return cache.get(ck);
  let s;
  const [type, a, b] = key.split(':');
  switch (type) {
    case 'palm': s = drawPalm(); break;
    case 'pine': s = drawPine(false); break;
    case 'snowpine': s = drawPine(true); break;
    case 'cactus': s = drawCactus(); break;
    case 'rock': s = drawRock(+(a || 1), false); break;
    case 'lavarock': s = drawRock(+(a || 3), true); break;
    case 'bush': s = drawBush(); break;
    case 'tree': s = drawTree(a); break;
    case 'building': s = drawBuilding(+(a || 0)); break;
    case 'lamp': s = drawLamp(a || '#ff2bd6'); break;
    case 'pylon': s = drawPylon(); break;
    case 'billboard': s = drawBillboard(+(a || 0)); break;
    case 'sign': s = drawSign(+a, b); break;
    case 'arch': s = drawArch(a); break;
    case 'cushion': s = drawCushion(); break;
    case 'gantry': s = drawGantry(a, b, +key.split(':')[3]); break;
    case 'umbrella': s = drawUmbrella(+(a || 0)); break;
    case 'deadtree': s = drawDeadTree(); break;
    case 'wheat': s = drawWheat(); break;
    case 'windmill': s = drawWindmill(); break;
    default: s = drawBush('#ff00ff');
  }
  s = { ...s, img: fxSprite(s.img) };
  if (s.anchor === undefined) s.anchor = side < 0 ? -1 : 0;
  if (side < 0 && s.flips) s = { ...s, img: flip(s.img) };
  cache.set(ck, s);
  return s;
}

// Picks a concrete sprite key for a theme object type (adds variants).
export function variantKey(type, r) {
  if (type === 'building') return 'building:' + Math.floor(r() * 6);
  if (type === 'rock') return 'rock:' + (1 + Math.floor(r() * 3));
  if (type === 'lavarock') return 'lavarock:' + (3 + Math.floor(r() * 2));
  if (type === 'billboard') return 'billboard:' + Math.floor(r() * BILLBOARDS.length);
  if (type === 'umbrella') return 'umbrella:' + Math.floor(r() * 3);
  if (type === 'lamp') return 'lamp:' + (r() < 0.5 ? '#ff2bd6' : '#2ae8ff');
  return type;
}

// ---------------------------------------------------------------------------
// Cars (rear views)
// ---------------------------------------------------------------------------

function poly(g, pts, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}

function shadowAndTires(g, w, h, tw, th, inset) {
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(w / 2, h - 5, w / 2 - 2, 6, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#141414';
  g.fillRect(inset, h - th - 2, tw, th);
  g.fillRect(w - inset - tw, h - th - 2, tw, th);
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

function drawSedan(col) {
  const W = 140, H = 82;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 20, 18, 10);
  poly(g, [[8, 44], [132, 44], [134, 70], [6, 70]], col);
  poly(g, [[14, 36], [126, 36], [132, 44], [8, 44]], shade(col, 1.2));
  poly(g, [[28, 36], [112, 36], [102, 10], [38, 10]], shade(col, 0.85));
  poly(g, [[34, 33], [106, 33], [98, 14], [42, 14]], '#2c3a4a');
  g.fillStyle = '#d0142c';
  g.fillRect(12, 47, 26, 9);
  g.fillRect(102, 47, 26, 9);
  g.fillStyle = '#eee';
  g.fillRect(58, 52, 24, 9);
  g.fillStyle = '#222';
  g.fillRect(6, 66, 128, 5);
  return { img: c, ww: 800 };
}

function drawVan(col) {
  const W = 140, H = 118;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 20, 18, 12);
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(8, 8, 124, 98, 8);
  g.fill();
  g.fillStyle = shade(col, 0.82);
  g.fillRect(69, 14, 2, 80);
  poly(g, [[16, 16], [64, 16], [64, 46], [16, 46]], '#2c3a4a');
  poly(g, [[76, 16], [124, 16], [124, 46], [76, 46]], '#2c3a4a');
  g.fillStyle = '#d0142c';
  g.fillRect(10, 62, 8, 22);
  g.fillRect(122, 62, 8, 22);
  g.fillStyle = '#222';
  g.fillRect(6, 98, 128, 8);
  return { img: c, ww: 860 };
}

function drawTruck(col) {
  const W = 170, H = 160;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 30, 22, 8);
  g.fillStyle = '#e9e9ee';
  g.fillRect(6, 4, 158, 132);
  g.fillStyle = '#c9c9d2';
  g.fillRect(83, 8, 3, 124);
  g.fillStyle = col;
  g.fillRect(6, 54, 158, 16);
  g.fillStyle = '#9a9aa6';
  for (const x of [40, 128]) g.fillRect(x, 20, 4, 100);
  g.fillStyle = '#333';
  g.fillRect(4, 136, 162, 8);
  g.fillStyle = '#d0142c';
  g.fillRect(10, 138, 14, 5);
  g.fillRect(146, 138, 14, 5);
  return { img: c, ww: 1050 };
}

function drawSport(col) {
  const W = 140, H = 66;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 22, 16, 8);
  poly(g, [[6, 34], [134, 34], [137, 54], [3, 54]], col);
  poly(g, [[16, 24], [124, 24], [134, 34], [6, 34]], shade(col, 1.2));
  poly(g, [[38, 24], [102, 24], [94, 6], [46, 6]], '#202a36');
  g.fillStyle = shade(col, 0.6);
  g.fillRect(10, 18, 120, 4);
  g.fillRect(18, 18, 4, 10);
  g.fillRect(118, 18, 4, 10);
  g.fillStyle = '#ff2a2a';
  g.fillRect(10, 38, 34, 5);
  g.fillRect(96, 38, 34, 5);
  g.fillStyle = '#111';
  g.fillRect(4, 52, 132, 4);
  return { img: c, ww: 820 };
}

function drawPickup(col) {
  const W = 140, H = 92;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 22, 20, 10);
  poly(g, [[6, 44], [134, 44], [134, 78], [6, 78]], col);
  g.fillStyle = shade(col, 0.75);
  g.fillRect(6, 40, 128, 6);
  poly(g, [[22, 40], [118, 40], [110, 8], [30, 8]], shade(col, 0.9));
  poly(g, [[30, 36], [110, 36], [104, 14], [36, 14]], '#2c3a4a');
  g.fillStyle = '#d0142c';
  g.fillRect(8, 50, 10, 18);
  g.fillRect(122, 50, 10, 18);
  g.fillStyle = '#ccc';
  g.fillRect(4, 76, 132, 6);
  return { img: c, ww: 860 };
}

// ---------------------------------------------------------------------------
// Cars (front views, for oncoming traffic)
// ---------------------------------------------------------------------------

function headlights(g, x1, x2, y, w, h) {
  g.save();
  g.shadowColor = '#fff6c8';
  g.shadowBlur = 8;
  g.fillStyle = '#fffbe6';
  g.fillRect(x1, y, w, h);
  g.fillRect(x2 - w, y, w, h);
  g.restore();
}

function drawSedanFront(col) {
  const W = 140, H = 82;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 20, 18, 10);
  poly(g, [[8, 44], [132, 44], [134, 70], [6, 70]], col);
  poly(g, [[14, 38], [126, 38], [132, 44], [8, 44]], shade(col, 1.15));
  poly(g, [[26, 38], [114, 38], [102, 12], [38, 12]], shade(col, 0.85));
  poly(g, [[31, 36], [109, 36], [99, 15], [41, 15]], '#5f7f99');
  poly(g, [[31, 36], [70, 36], [60, 15], [41, 15]], '#7898b2');
  g.fillStyle = '#1c1c1c';
  g.fillRect(44, 50, 52, 10);
  g.fillStyle = '#9a9aa2';
  g.fillRect(44, 54, 52, 2);
  headlights(g, 12, 128, 48, 24, 8);
  g.fillStyle = '#222';
  g.fillRect(6, 64, 128, 6);
  return { img: c, ww: 800 };
}

function drawVanFront(col) {
  const W = 140, H = 118;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 20, 18, 12);
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(8, 8, 124, 98, 10);
  g.fill();
  poly(g, [[14, 16], [126, 16], [124, 52], [16, 52]], '#5f7f99');
  poly(g, [[14, 16], [66, 16], [56, 52], [16, 52]], '#7898b2');
  g.fillStyle = '#1c1c1c';
  g.fillRect(40, 70, 60, 14);
  headlights(g, 12, 128, 70, 22, 12);
  g.fillStyle = '#222';
  g.fillRect(6, 96, 128, 10);
  return { img: c, ww: 860 };
}

function drawSportFront(col) {
  const W = 140, H = 66;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 22, 16, 8);
  poly(g, [[6, 34], [134, 34], [137, 54], [3, 54]], col);
  poly(g, [[18, 26], [122, 26], [134, 34], [6, 34]], shade(col, 1.2));
  poly(g, [[36, 26], [104, 26], [94, 8], [46, 8]], '#5f7f99');
  poly(g, [[36, 26], [70, 26], [62, 8], [46, 8]], '#7898b2');
  g.fillStyle = '#151515';
  g.fillRect(40, 44, 60, 7);
  g.save();
  g.shadowColor = '#fff6c8';
  g.shadowBlur = 8;
  poly(g, [[8, 37], [40, 39], [38, 43], [8, 41]], '#fffbe6');
  poly(g, [[132, 37], [100, 39], [102, 43], [132, 41]], '#fffbe6');
  g.restore();
  g.fillStyle = '#111';
  g.fillRect(4, 52, 132, 4);
  return { img: c, ww: 820 };
}

function drawPickupFront(col) {
  const W = 140, H = 92;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 22, 20, 10);
  poly(g, [[6, 42], [134, 42], [134, 78], [6, 78]], col);
  poly(g, [[22, 42], [118, 42], [110, 10], [30, 10]], shade(col, 0.9));
  poly(g, [[28, 39], [112, 39], [105, 14], [35, 14]], '#5f7f99');
  poly(g, [[28, 39], [70, 39], [62, 14], [35, 14]], '#7898b2');
  g.fillStyle = '#c8c8d0';
  g.fillRect(36, 48, 68, 20);
  g.fillStyle = '#2a2a2a';
  for (let y = 51; y < 66; y += 5) g.fillRect(39, y, 62, 2);
  headlights(g, 10, 130, 50, 22, 12);
  g.fillStyle = '#ccc';
  g.fillRect(4, 74, 132, 7);
  return { img: c, ww: 860 };
}

// US-style semi tractor seen head-on: tall cab, big chrome grille, exhaust stacks.
function drawTruckFront(col) {
  const W = 170, H = 170;
  const [c, g] = canvas(W, H);
  shadowAndTires(g, W, H, 30, 26, 6);
  g.fillStyle = '#d8d8de';
  g.fillRect(14, 2, 142, 30); // trailer front peeking over the cab
  g.fillStyle = '#9a9aa6';
  g.fillRect(4, 18, 8, 120);
  g.fillRect(158, 18, 8, 120);
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(18, 26, 134, 118, 10);
  g.fill();
  poly(g, [[26, 34], [144, 34], [140, 74], [30, 74]], '#5f7f99');
  poly(g, [[26, 34], [84, 34], [74, 74], [30, 74]], '#7898b2');
  g.fillStyle = shade(col, 0.7);
  g.fillRect(83, 34, 4, 40);
  g.fillStyle = '#d6d6de';
  g.fillRect(52, 84, 66, 50);
  g.fillStyle = '#555';
  for (let y = 88; y < 132; y += 6) g.fillRect(56, y, 58, 3);
  headlights(g, 22, 148, 104, 26, 12);
  g.fillStyle = '#ffb000';
  for (const x of [40, 60, 80, 100, 120]) g.fillRect(x + 4, 28, 6, 4);
  g.fillStyle = '#bbb';
  g.fillRect(14, 140, 142, 10);
  return { img: c, ww: 1050 };
}

// Each model: { rear, front, truck }. Rear sprites are for traffic going your way,
// front sprites for oncoming traffic.
let carCache = null;
export function carModels() {
  if (carCache) return carCache;
  const rear = [drawSedan, drawVan, drawSport, drawPickup, drawTruck];
  const front = [drawSedanFront, drawVanFront, drawSportFront, drawPickupFront, drawTruckFront];
  const specs = [
    [0, '#2a9df4'], [1, '#f4d35e'], [2, '#ffffff'], [3, '#3ddc84'], [4, '#ff8c42'], [0, '#9b5de5'],
    [1, '#e63946'], [2, '#00bbf9'], [3, '#c0c0c8'], [0, '#f15bb5'], [2, '#fee440'], [0, '#4d908e'],
    [4, '#2a9df4'], [4, '#e63946'], [3, '#1d3557'], [0, '#e9e9ee'],
  ];
  const fx = (s) => ({ ...s, img: fxSprite(s.img) });
  carCache = specs.map(([k, col]) => ({ rear: fx(rear[k](col)), front: fx(front[k](col)), truck: k === 4 }));
  return carCache;
}

// ---------------------------------------------------------------------------
// Parallax background layers (tile horizontally)
// ---------------------------------------------------------------------------

export const LAYER_W = 1024, LAYER_H = 220;

export function makeLayer(spec, seed) {
  const c = makeLayerRaw(spec, seed);
  return spec ? fxLayer(c) : c;
}

function makeLayerRaw(spec, seed) {
  const W = LAYER_W, H = LAYER_H;
  const [c, g] = canvas(W, H);
  if (!spec) return c;
  const r = rng(seed);
  const col = spec.color;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, shade(col, 1.08));
  grad.addColorStop(1, shade(col, 0.72));

  const periodic = (comps) => {
    const ph = comps.map(() => r() * TAU);
    return (x) => {
      let v = 0, n = 0;
      comps.forEach(([k, a], i) => {
        v += a * Math.sin((TAU * k * x) / W + ph[i]);
        n += a;
      });
      return 0.5 + (0.5 * v) / n;
    };
  };

  const ridge = (fn, minH, maxH) => {
    const pts = [];
    for (let x = 0; x <= W; x += 4) pts.push([x, H - (minH + fn(x) * (maxH - minH)) * H]);
    return pts;
  };

  const fillRidge = (pts) => {
    g.beginPath();
    g.moveTo(0, H);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
  };

  const edge = (pts) => {
    if (!spec.edge) return;
    g.strokeStyle = spec.edge;
    g.shadowColor = spec.edge;
    g.shadowBlur = 8;
    g.lineWidth = 2;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
    g.shadowBlur = 0;
  };

  g.fillStyle = grad;
  switch (spec.style) {
    case 'mountains': {
      const pts = ridge(periodic([[2, 1], [3, 0.7], [5, 0.5], [8, 0.3], [13, 0.18], [21, 0.1]]), 0.2, 0.85);
      fillRidge(pts);
      edge(pts);
      break;
    }
    case 'hills': {
      const pts = ridge(periodic([[1, 1], [2, 0.6], [3, 0.4], [5, 0.15]]), 0.12, 0.5);
      fillRidge(pts);
      edge(pts);
      break;
    }
    case 'dunes': {
      const pts = ridge(periodic([[2, 1], [3, 0.6], [5, 0.3]]), 0.08, 0.42);
      fillRidge(pts);
      g.strokeStyle = shade(col, 1.25);
      g.lineWidth = 2;
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + 2) : g.moveTo(p[0], p[1] + 2)));
      g.stroke();
      break;
    }
    case 'peaks': {
      const base = periodic([[3, 1], [5, 0.8], [7, 0.5], [11, 0.4], [17, 0.25], [29, 0.12]]);
      const fn = (x) => Math.pow(base(x), 1.6);
      const pts = ridge(fn, 0.15, 1.0);
      fillRidge(pts);
      g.save();
      g.beginPath();
      g.moveTo(0, H);
      for (const p of pts) g.lineTo(p[0], p[1]);
      g.lineTo(W, H);
      g.clip();
      g.fillStyle = spec.snow || '#fff';
      g.beginPath();
      g.moveTo(0, 0);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.38 + Math.sin(x * 0.11) * 6 + Math.sin(x * 0.037) * 8);
      g.lineTo(W, 0);
      g.fill();
      g.restore();
      break;
    }
    case 'volcano': {
      const hills = periodic([[2, 1], [3, 0.6], [7, 0.3]]);
      const fn = (x) => {
        const d = Math.abs(x - W * 0.35) / (W * 0.22);
        const cone = d < 1 ? 0.95 - d * 0.75 : 0;
        const crater = Math.abs(x - W * 0.35) < 26 ? -0.04 : 0;
        return Math.max(hills(x) * 0.4, Math.min(0.92, cone) + crater);
      };
      const pts = ridge(fn, 0.1, 0.95);
      fillRidge(pts);
      edge(pts);
      const gl = g.createRadialGradient(W * 0.35, H * 0.12, 2, W * 0.35, H * 0.12, 70);
      gl.addColorStop(0, 'rgba(255,140,40,0.9)');
      gl.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = gl;
      g.fillRect(W * 0.35 - 80, 0, 160, 120);
      g.strokeStyle = '#ff6a1a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(W * 0.35 - 6, H * 0.14);
      g.lineTo(W * 0.35 - 30, H * 0.45);
      g.lineTo(W * 0.35 - 22, H * 0.7);
      g.stroke();
      break;
    }
    case 'forest': {
      const base = periodic([[1, 1], [2, 0.5], [4, 0.3]]);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const by = H - (0.1 + base(x) * 0.18) * H;
        const th = 14 + ((x * 7919) % 23);
        g.lineTo(x, by);
        g.lineTo(x + 4, by - th);
      }
      g.lineTo(W, H);
      g.closePath();
      g.fill();
      break;
    }
    case 'city': {
      g.fillStyle = col;
      const lit = spec.lit || '#ffe9a8';
      let x = 0;
      while (x < W) {
        const bw = 24 + Math.floor(r() * 50);
        const bh = H * (0.25 + r() * 0.65);
        const w = Math.min(bw, W - x);
        g.fillStyle = col;
        g.fillRect(x, H - bh, w, bh);
        g.fillStyle = lit;
        for (let wy = H - bh + 6; wy < H - 4; wy += 7)
          for (let wx = x + 3; wx < x + w - 3; wx += 6) if (r() < 0.22) g.fillRect(wx, wy, 2, 3);
        if (r() < 0.25) {
          g.fillStyle = lit;
          g.fillRect(x + w / 2, H - bh - 10, 1, 10);
        }
        x += w;
      }
      break;
    }
    case 'mesa': {
      const blocks = [];
      for (let i = 0; i < 7; i++) blocks.push([r() * W, 60 + r() * 160, 0.3 + r() * 0.5]);
      for (const [x0, w, h] of blocks) {
        for (const off of [-W, 0, W]) {
          const x = x0 + off, top = H - h * H;
          g.fillStyle = grad;
          g.beginPath();
          g.moveTo(x - 18, H);
          g.lineTo(x, top);
          g.lineTo(x + w, top);
          g.lineTo(x + w + 18, H);
          g.fill();
          g.fillStyle = shade(col, 1.2);
          g.fillRect(x, top, w, 4);
          g.fillStyle = shade(col, 0.85);
          g.fillRect(x + 4, top + 24, w - 8, 3);
        }
      }
      break;
    }
    case 'islands': {
      const fn = periodic([[3, 1], [5, 0.7], [9, 0.3]]);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const v = Math.max(0, fn(x) - 0.62) * 2.2;
        g.lineTo(x, H - v * H * 0.5);
      }
      g.lineTo(W, H);
      g.fill();
      break;
    }
  }
  return c;
}

// Sky gradient + celestial bodies into a canvas of the given size (horizon at the bottom).
export function drawSky(theme, w, h) {
  const [c, g] = canvas(Math.max(1, w), Math.max(1, h), true);
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, theme.sky[0]);
  grad.addColorStop(0.55, theme.sky[1]);
  grad.addColorStop(1, theme.sky[2]);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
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

function hexA(h, a) {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
}

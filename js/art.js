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

for (const t of THEMES) {
  t.fog = t.fog || t.sky[2];
  fxTheme(t);
  t.rgb = {
    road: t.road.map(hex),
    verge: t.verge.map(hex),
    // paved shoulder: the road surface a shade lighter
    pave: t.road.map((h) => hex(h).map((v) => Math.min(255, Math.round(v + (255 - v) * 0.1)))),
    lane: hex(t.lane),
    grass: t.grass.map(hex),
    water: t.water ? t.water.c.map(hex) : null,
    fog: hex(t.fog),
    grid: t.grid ? hex(t.grid) : null,
  };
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

// Player: an original wide-hipped sports coupé, finished like a glossy cel-shaded CG racer: hard
// sky reflections and white glints on the paint, tinted glass with a roll cage behind it, a
// ducktail with a third brake light, full-width LED tail lights, a carbon diffuser with burnt
// titanium tips and an offset twin stripe. turn: -1,0,1  brake: bool.
// flat: part colours only (no reflections, glints or livery). The linework pass traces that
// version, so panels and parts get outlines but reflections and decals stay clean.
function drawPlayer(turn, brake, flat = false) {
  const W = 160, H = 74;
  const [c, g] = canvas(W, H);
  const P = {
    base: '#f42a83', lit: '#ff64a6', top: '#ffa6cb', low: '#b5155e', dark: '#80104a', glint: '#fff3f8',
    glass: '#161a30', cage: '#353954',
    stripe: '#27e2ff', stripeTop: '#a8f5ff', stripeLow: '#16a6c8',
    trim: '#17151d', trim2: '#2e2b37', lens: '#2c0713',
  };
  const deco = !flat;
  const s = -turn * 4, sm = s * 0.55; // body roll: the roof leans out of the turn more than the deck
  const tx = turn * 1.5;
  const path = (pts, dx = 0) => {
    const p = new Path2D();
    p.moveTo(pts[0][0] + dx, pts[0][1]);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0] + dx, pts[i][1]);
    p.closePath();
    return p;
  };
  const mirror = (pts) => pts.map(([x, y]) => [160 - x, y]);
  const fill = (p, col) => { g.fillStyle = col; g.fill(p); };
  const rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const clipTo = (p, fn) => { g.save(); g.clip(p); fn(); g.restore(); };
  const glow = (col, blur) => { g.shadowColor = col; g.shadowBlur = blur * RES; };
  const noGlow = () => { g.shadowBlur = 0; };

  const bodyPath = (dx = 0) => {
    const p = new Path2D();
    p.moveTo(20 + dx, 31);
    p.lineTo(140 + dx, 31);
    p.quadraticCurveTo(151 + dx, 32, 154 + dx, 38);
    p.quadraticCurveTo(157 + dx, 44, 156.5 + dx, 52);
    p.quadraticCurveTo(156 + dx, 62, 149 + dx, 66);
    p.lineTo(11 + dx, 66);
    p.quadraticCurveTo(4 + dx, 62, 3.5 + dx, 52);
    p.quadraticCurveTo(3 + dx, 44, 6 + dx, 38);
    p.quadraticCurveTo(9 + dx, 32, 20 + dx, 31);
    p.closePath();
    return p;
  };
  const cabPath = (dx = 0) => {
    const p = new Path2D();
    p.moveTo(33 + sm + dx, 32);
    p.lineTo(47 + s + dx, 9.5);
    p.quadraticCurveTo(50 + s + dx, 5.2, 58 + s + dx, 5);
    p.lineTo(102 + s + dx, 5);
    p.quadraticCurveTo(110 + s + dx, 5.2, 113 + s + dx, 9.5);
    p.lineTo(127 + sm + dx, 32);
    p.closePath();
    return p;
  };
  // offset twin stripe, coloured by how much sky each band of the body faces
  const stripes = (y0, y1, col, dx = 0) => {
    rect(61 + dx, y0, 10, y1 - y0, col);
    rect(73.5 + dx, y0, 2.5, y1 - y0, col);
  };

  // ground shadow
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.beginPath();
  g.ellipse(80, 69, 78, 5.5, 0, 0, TAU);
  g.fill();

  // tyres
  for (const x of [9, 129]) {
    g.fillStyle = '#111115';
    g.beginPath();
    g.roundRect(x + tx, 50, 22, 22, 3);
    g.fill();
    if (deco) for (let y = 62; y < 71; y += 3) rect(x + tx + 2, y, 18, 1.2, '#26252c');
  }
  // underbody between the tyres
  rect(24, 62, 112, 6, P.trim);

  // flanks show on the outside of the turn: the lit left one, or the shaded right one
  if (turn) {
    fill(bodyPath(-turn * 3), flat ? P.low : turn > 0 ? P.lit : P.dark);
    fill(cabPath(-turn * 2.5), P.glass);
  }

  // body
  const body = bodyPath();
  fill(body, P.base);
  if (deco) clipTo(body, () => {
    rect(0, 31, 160, 9, P.lit); // the upper rear face tips up into the sky
    const hz = new Path2D(); // hard horizon reflection across the lower body
    hz.moveTo(0, 48.5);
    hz.quadraticCurveTo(80, 54, 160, 48.5);
    hz.lineTo(160, 70);
    hz.lineTo(0, 70);
    hz.closePath();
    fill(hz, P.low);
    const sky = new Path2D(); // bright sky band just above that horizon
    sky.moveTo(0, 46.6);
    sky.quadraticCurveTo(80, 52.1, 160, 46.6);
    sky.lineTo(160, 48.5);
    sky.quadraticCurveTo(80, 54, 0, 48.5);
    sky.closePath();
    fill(sky, P.top);
    // haunch tops catch the most sky; the left one faces the light
    const haunch = [[2, 47], [4, 39], [11, 33], [22, 31], [42, 31], [31, 34.5], [16, 37.5], [7, 43]];
    fill(path(haunch), P.top);
    fill(path(mirror(haunch)), P.lit);
    stripes(29, 40, P.stripeTop, sm * 0.3);
    stripes(40, 49.5, P.stripe, sm * 0.3);
    stripes(49.5, 57, P.stripeLow, sm * 0.3);
    // glints: a crescent along the left shoulder and a dash on the right
    fill(path([[4.5, 42], [8, 35.5], [15, 32.3], [25, 31.4], [14, 33.8], [7.5, 38.5]]), P.glint);
    fill(path([[136, 32.2], [143, 32.4], [140, 33.4], [134, 33.3]]), P.glint);
    fill(path([[146, 33.4], [150.5, 35.6], [152.5, 39], [149, 36.4]]), P.glint);
    rect(30, 34.4, 100, 0.7, P.top); // sharp reflection just under the lip shadow
    rect(14, 55.2, 132, 0.8, P.lit); // bumper top edge
  });

  // mirrors (behind the cabin)
  for (const m of [1, -1]) {
    const pts = [[23, 24.5], [35, 23.2], [36.5, 29], [24.5, 29.4]].map(([x, y]) => [80 + (x - 80) * m + s * 0.8, y]);
    fill(path(pts), P.base);
    if (deco) {
      fill(path([pts[0], pts[1], [pts[1][0], 24.8], [pts[0][0], 25.8]]), m > 0 ? P.top : P.lit);
      fill(path([[pts[3][0], 28], [pts[2][0], 27.6], pts[2], pts[3]]), P.dark);
    }
  }

  // cabin
  const cab = cabPath();
  fill(cab, P.base);
  if (deco) clipTo(cab, () => {
    rect(0, 4, 160, 4, P.top); // the roof reflects the sky
    fill(path([[33 + sm, 32], [47 + s, 9.5], [50 + s, 9.5], [36.5 + sm, 32]]), P.top);
    fill(path([[123.5 + sm, 32], [110 + s, 9.5], [113 + s, 9.5], [127 + sm, 32]]), P.low);
    stripes(4, 10.5, P.stripeTop, s);
    fill(path([[54 + s, 5.4], [59.5 + s, 5.4], [58 + s, 7.4], [52.5 + s, 7.4]]), P.glint);
    fill(path([[80 + s, 5.4], [84 + s, 5.4], [82.5 + s, 7.4], [78.5 + s, 7.4]]), P.glint);
  });

  // rear glass: tint, roll cage and helmet behind it, a sticker banner and sky streaks on it
  const glass = path([[43.5 + sm, 29.5], [55 + s, 10.2], [105 + s, 10.2], [116.5 + sm, 29.5]]);
  fill(glass, P.glass);
  if (deco) clipTo(glass, () => {
    const k = s * 0.8;
    g.fillStyle = '#0b0c17';
    g.beginPath();
    g.ellipse(64 + k, 21, 6, 6.5, 0, 0, TAU); // driver's helmet
    g.fill();
    g.beginPath();
    g.roundRect(88 + k, 17, 13, 11, 3); // passenger headrest
    g.fill();
    g.strokeStyle = P.cage;
    g.lineWidth = 1.1;
    g.beginPath(); // main hoop and diagonal
    g.moveTo(49 + k, 30); g.lineTo(57 + k, 15); g.lineTo(103 + k, 15); g.lineTo(111 + k, 30);
    g.moveTo(57 + k, 15.5); g.lineTo(108 + k, 29);
    g.stroke();
    rect(0, 10.2, 160, 4, '#0a0b14');
    g.fillStyle = P.stripe;
    g.font = 'bold 3.6px sans-serif';
    g.textAlign = 'center';
    g.fillText('OFF-RUN', 80 + s, 13.5);
    g.fillStyle = 'rgba(175,180,235,0.4)';
    g.fill(path([[63 + s, 14.2], [75 + s, 14.2], [62 + sm, 29.5], [50 + sm, 29.5]]));
    g.fill(path([[79 + s, 14.2], [82 + s, 14.2], [69 + sm, 29.5], [66 + sm, 29.5]]));
  });

  // ducktail: a lip kicking up off the deck, its shadow under it, third brake light in it
  fill(path([[25, 31.4], [29, 29.2], [131, 29.2], [135, 31.4]]), P.base);
  if (deco) {
    rect(29.5, 29.2, 101, 0.8, P.glint);
    stripes(29.2, 31.4, P.stripeTop, sm * 0.3);
  }
  rect(26, 31.4, 108, 2, P.dark);
  if (brake && deco) glow('#e0001c', 3);
  rect(70, 31.8, 20, 1.2, brake && deco ? '#ffd0d8' : '#4a0816');
  noGlow();

  // tail lights: smoked lenses, LED strips, and a full-width bar between them
  const lens = [[7, 38.5], [50, 36.5], [56, 38.6], [52, 43.5], [14, 45.5], [6, 43]];
  const ledTop = [[9, 39], [50, 37.4], [54, 38.8], [51, 39.8], [10, 40.6]];
  const ledIn = [[15, 42.6], [46, 41.3], [48, 42.3], [17, 43.9]];
  // braking lights the whole lens and turns the LED strips white-hot
  const lit = brake && deco, red = lit ? '#fff0f3' : '#e3173b';
  for (const flip of [false, true]) {
    const f = (pts) => path(flip ? mirror(pts) : pts);
    if (lit) glow('#e0001c', 3);
    fill(f(lens), lit ? '#ff1636' : P.lens);
    noGlow();
    if (deco) {
      fill(f(ledTop), red);
      fill(f(ledIn), lit ? '#ffa3b2' : '#a8102c');
    }
  }
  if (lit) glow('#e0001c', 3);
  rect(55, 38.4, 50, 3, lit ? '#ff1636' : P.lens);
  noGlow();
  if (deco) rect(55.5, 39.2, 49, 1.3, red);

  // number plate in its recess
  rect(65, 44.5, 30, 11, P.dark);
  rect(67, 46, 26, 8, '#f1f1f4');
  if (deco) {
    g.fillStyle = '#2a2a33';
    g.font = 'bold 5.6px sans-serif';
    g.textAlign = 'center';
    g.fillText('OFF-RUN', 80, 52);
  }

  // carbon diffuser, fog light, reflectors and burnt titanium exhaust tips
  fill(path([[23, 57], [137, 57], [141, 66], [19, 66]]), P.trim);
  if (deco) for (const x of [50, 60, 70, 90, 100, 110]) rect(x + (x - 80) * 0.03, 57.5, 1.3, 8.5, P.trim2);
  rect(76, 58, 8, 2.2, '#5c0a1a');
  rect(9, 53, 9, 1.6, '#86101f');
  rect(142, 53, 9, 1.6, '#86101f');
  for (const [ex, ey] of PLAYER_EXHAUSTS) {
    const x = ex * W, y = ey * H;
    g.fillStyle = '#c9c9d6';
    g.beginPath(); g.roundRect(x - 6, y - 3.4, 12, 6.8, 3.4); g.fill();
    if (deco) {
      g.fillStyle = '#6b5ac0';
      g.beginPath(); g.roundRect(x - 4.8, y - 2.5, 9.6, 5, 2.5); g.fill();
    }
    g.fillStyle = '#0c0b11';
    g.beginPath(); g.roundRect(x - 4, y - 1.8, 8, 3.6, 1.8); g.fill();
    if (deco) rect(x - 4, y - 3.1, 4, 0.7, '#f4f4fa');
  }
  return c;
}

let playerCache = null;
export function playerSprites() {
  if (playerCache) return playerCache;
  playerCache = {};
  for (const t of [-1, 0, 1]) for (const b of [0, 1]) {
    playerCache[t + ':' + b] = fxSprite(drawPlayer(t, !!b), { lines: drawPlayer(t, !!b, true) });
  }
  return playerCache;
}
export const PLAYER_WW = 880;
// Exhaust tips as fractions of the player sprite, for the boost flames.
export const PLAYER_EXHAUSTS = [[37 / 160, 62 / 74], [123 / 160, 62 / 74]];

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

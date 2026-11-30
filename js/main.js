import {
  THEMES, PYRAMID, getSprite, variantKey, playerSprites, PLAYER_WW, PLAYER_OVERSCAN, PLAYER_EXHAUSTS, carModels, mipFor,
  makeLayer, drawSky, rng, LAYER_W, LAYER_H,
} from './art.js?v=__BUILD__';
import { AudioSys, STATIONS } from './audio.js?v=__BUILD__';
import { STYLE, postFrame, RES } from './style.js?v=__BUILD__';

// The deploy workflow replaces the build placeholder with the commit SHA (here and in the
// asset URLs) so each deploy gets fresh URLs that no cache has seen.
const BUILD = '__BUILD__';
const BUILD_TIME = '__BUILD_TIME__'; // commit time (ISO 8601), stamped at deploy

// Which build this is, shown small on the title and pause screens: the commit's short SHA and
// when it was committed, in your local time. Compare it with the latest commit on main.
function showBuild() {
  let text = 'DEV BUILD';
  if (!BUILD.startsWith('__')) {
    const t = new Date(BUILD_TIME);
    const when = isNaN(t) ? '' : ` · ${t.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`;
    text = `BUILD ${BUILD.slice(0, 7)}${when}`;
  }
  for (const el of document.querySelectorAll('.build')) el.textContent = text;
}

// iOS home-screen apps keep their own cache and often just resume a suspended
// page, so they can miss a deploy that Safari already picked up. Compare our
// build with the live version.json and reload onto the new one when it's safe.
async function checkForUpdate() {
  if (BUILD.startsWith('__')) return; // local dev, not a deployed build
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { build } = await res.json();
    if (!build || build === BUILD) return;
    if (state !== 'title' && state !== 'results') return; // never interrupt a race
    // Guard against a reload loop if the CDN briefly serves the old page.
    try {
      if (sessionStorage.getItem('offrun-reload') === build) return;
      sessionStorage.setItem('offrun-reload', build);
    } catch (e) { /* storage unavailable */ }
    // A new URL sidesteps any cached copy of index.html.
    location.replace(`./?v=${encodeURIComponent(build)}`);
  } catch (e) { /* offline: keep running the current build */ }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const SEG = 200;            // segment length (world units)
const RUMBLE = 3;           // segments per colour band (road shading, lane dashes)
const ROAD_W = 2000;        // world units per road unit (lateral offsets are in road units)
const LANE = 0.85;          // lane width (road units): your car just fits between two cars in adjacent lanes
const CAR_SCALE = 0.9;      // traffic cars are drawn a touch smaller than the player's (lorries aren't)
const FLINCH = 0.05;        // how far cars ease aside when you squeeze between two of them
const CAM_H = 1000;
const FOV = 100;
const DRAW = 300;           // segments drawn
const FOG = 5;
const CAM_DEPTH = 1 / Math.tan(((FOV / 2) * Math.PI) / 180);
const PLAYER_Z = CAM_H * CAM_DEPTH;
const MAX = 15000;          // top speed (world units / s)
const TURBO_TOP = MAX * 1.35;
const TURBO_BURN = 1 / 3.2; // gauge per second while boosting (full tank = 3.2 s)
const TURBO_REFILL = 0.045; // gauge per second while not boosting
const TURBO_READY = 0.75; // gauge needed to start a boost
const PLEN = SEG * 0.7;     // player car length (z)
const BARRIER_H = 380;      // central barrier height (world units)
const BRAKE = MAX / 0.55;   // twice the old MAX / 1.1
const DECEL = MAX / 7;
const OFF_DECEL = MAX / 1.8;
const OFF_LIMIT = MAX / 4;
const SHOULDER = 0.3;       // drivable shoulder past the road edge (paved, gravel or dirt by road and region)
const SHOULDER_LIMIT = MAX * 0.82;
const SHOULDER_DECEL = MAX / 5;
const FAST_LANE = MAX * 0.55; // only drivers at least this quick settle in the fast (innermost) lane
const WALL = 8;             // segments: ordinary traffic never fills every lane within this distance
const CENTRIFUGAL = 0.26;
const PLAYER_W = PLAYER_WW / ROAD_W;
const STAGE_BODY = 3300;
const LEADIN = 200;         // final stage: straight run to the goal
// Forks: before each checkpoint your side of the road physically splits in two. A painted gore
// opens between the left and right lanes, a crash cushion sits at its nose, and past it the two
// branches spread apart with grass, trees and guardrails between them. The choice is made when
// the camera passes the nose; whatever lies far enough ahead (in fog) is then rebuilt around the
// branch you took, and the other one swings away off-screen before it ends.
const FK_PAINT = 40;        // painted gore before the nose (segments)
const FK_NOSE = 0.7;        // gap between the branches at the nose (road units)
const FK_SPREAD = 200;      // segments over which the branches spread apart...
const FK_MAX = 8;           // ...to this gap
const FK_AWAY = 230;        // nose -> where the other branch starts to swing away (beyond this it's in fog at the nose)
const FK_GONE = 100;        // segments it takes to swing off-screen; then it ends
const FK_TAPER = 60;        // the branch you took widens back into a full road
const FK_RAIL = 6;          // guardrails along the gore start this far past the nose
const LEADIN_FORK = 600;
const TAIL = 440;
const TIME_START = 75;
const TIME_BONUS = [0, 66, 64, 62, 60];
const GEARS = [0, 0.16, 0.34, 0.54, 0.76, 1.0001];
const LONG_SIDE = 960;      // scene size in drawing units (long side); the canvas is RES times that

// ---------------------------------------------------------------------------
// DOM + canvas
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const cvs = $('game');
const ctx = cvs.getContext('2d', { alpha: false });
let W = 0, H = 0, xk = 0, yk = 0, cy = 0;
// Drawable extent in scene coordinates. Normally the canvas itself; grows past it when the
// scene is rotated to stay level with the real horizon, so the rotated corners are filled.
let X0 = 0, Y0 = 0, X1 = 0, Y1 = 0;
const sound = new AudioSys();

// ---------------------------------------------------------------------------
// Settings & persistence (all wrapped: storage can be unavailable)
// ---------------------------------------------------------------------------
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('offrun.' + k);
      return v === null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('offrun.' + k, JSON.stringify(v));
    } catch (e) { /* ignore */ }
  },
};
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', isTouch);
const settings = {
  station: store.get('station', 0),
  tilt: isTouch, // on touch devices tilt is the only way to steer
  music: store.get('music', true),
  sfx: store.get('sfx', true),
};
let best = store.get('best', 0);

// Feature flags. Turn one on with ?<flag>=1 and off with ?<flag>=0; the choice is remembered.
//  pedals: analogue GAS and BRAKE sliders (higher up = pressed harder), brake on the left, no turbo.
// GAS_ZONES is set here in the code, not from the URL: true = the gas is five separate zones
// stacked up the right edge (tap one to set that much gas, tap the lit top zone again to lift
// off). It's built on the pedals layout (brake slider on the left, no turbo), so it turns
// pedals on and hides the PEDALS toggle. false = everything as before.
const GAS_ZONES = false;
const GAS_LEVELS = 5;
// PRESSURE_PEDALS is also set here in the code: true = GAS and BRAKE are round on/off buttons
// stacked in the bottom-right corner, BRAKE under GAS. Built on the pedals layout too (no turbo), so it
// turns pedals on and hides the PEDALS toggle.
const PRESSURE_PEDALS = true;
const flags = (() => {
  const q = new URLSearchParams(location.search);
  const out = {};
  for (const f of ['pedals']) {
    if (q.has(f)) store.set('flag.' + f, q.get(f) !== '0');
    out[f] = !!store.get('flag.' + f, false);
  }
  out.zones = GAS_ZONES;
  out.press = PRESSURE_PEDALS && !GAS_ZONES;
  if (out.zones || out.press) out.pedals = true;
  return out;
})();
document.body.classList.toggle('zones', flags.zones);
document.body.classList.toggle('press', flags.press);
function setPedals(on) {
  flags.pedals = on;
  store.set('flag.pedals', on);
  document.body.classList.toggle('pedals', on);
  touch.gas = touch.brake = 0;
}
document.body.classList.toggle('pedals', flags.pedals);

// ---------------------------------------------------------------------------
// Track
// ---------------------------------------------------------------------------
let segments = [];
let stages = [];
let trackSeed = 1;

const lastY = () => (segments.length ? segments[segments.length - 1].p2.world.y : 0);
const easeIn = (a, b, p) => a + (b - a) * p * p;
const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEG = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

function addSegment(curve, y) {
  const n = segments.length;
  segments.push({
    index: n,
    p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
    p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} },
    curve, sprites: [], cars: [],
    ta: 0, tb: 0, bl: 0,
    rt: 'two', n: 1, med: 0, hw: LANE, barrier: false, center: 'dash',
    // lane gain on your side only: xw = extra width, nx = extra lanes that fit in it
    xw: 0, nx: 0,
    // fork: nL = lanes your side left of the split (null = no fork); sl/sr shift everything left/right
    // of the split; keep = which part survives a taper ('L'/'R'), tp = taper progress; gp = painted gore
    nL: null, sl: 0, sr: 0, keep: null, tp: 0, gp: false, rail: false,
    el: -LANE, er: LANE, g0: 0, g1: 0,
  });
}

function addRoad(enter, hold, leave, curve, hill) {
  enter = Math.round(enter); hold = Math.round(hold); leave = Math.round(leave);
  const sy = lastY(), ey = sy + hill * SEG, total = enter + hold + leave;
  for (let i = 0; i < enter; i++) addSegment(easeIn(0, curve, i / enter), easeInOut(sy, ey, i / total));
  for (let i = 0; i < hold; i++) addSegment(curve, easeInOut(sy, ey, (enter + i) / total));
  for (let i = 0; i < leave; i++) addSegment(easeInOut(curve, 0, i / leave), easeInOut(sy, ey, (enter + hold + i) / total));
}

function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function groundColor(T, side, alt) {
  return T.water && T.water.side === side ? T.rgb.water[alt] : T.rgb.grass[alt];
}

function colorize(from, to, a, b, blendStart, blendLen) {
  const A = THEMES[a], B = THEMES[b];
  for (let i = from; i < to; i++) {
    const s = segments[i];
    const t = clamp((i - blendStart) / blendLen, 0, 1);
    const alt = Math.floor(i / RUMBLE) % 2;
    s.ta = a; s.tb = b; s.bl = t;
    s.road = mix3(A.rgb.road[alt], B.rgb.road[alt], t);
    s.verge = mix3(A.rgb.verge[alt], B.rgb.verge[alt], t);
    s.pave = mix3(A.rgb.pave[alt], B.rgb.pave[alt], t);
    s.pv = (A.paved ? 1 - t : 0) + (B.paved ? t : 0);
    s.gg = mix3(A.rgb.grass[alt], B.rgb.grass[alt], t);
    s.alt = alt;
    s.lane = mix3(A.rgb.lane, B.rgb.lane, t);
    s.gl = mix3(groundColor(A, -1, alt), groundColor(B, -1, alt), t);
    s.gr = mix3(groundColor(A, 1, alt), groundColor(B, 1, alt), t);
    const ga = (A.grid ? 1 - t : 0) + (B.grid ? t : 0);
    s.gridA = ga;
    if (ga > 0) {
      s.gridC = (A.grid ? A : B).rgb.grid;
      if (i % 8 === 0) {
        s.gl = mix3(s.gl, s.gridC, ga);
        s.gr = mix3(s.gr, s.gridC, ga);
      }
    }
  }
}

function addSprite(i, key, offset) {
  const seg = segments[i];
  if (!seg) return;
  const side = offset < 0 ? -1 : 1;
  seg.sprites.push({ s: getSprite(key, side), offset });
}

// A sprite standing in the gore between the two branches of a fork, gf of the way across it.
const goreSprites = new Map();
function addGoreSprite(i, key, gf) {
  const seg = segments[i];
  if (!seg) return;
  if (!goreSprites.has(key)) goreSprites.set(key, { ...getSprite(key, 1), anchor: -0.5 });
  seg.sprites.push({ s: goreSprites.get(key), offset: 0, gf });
}

function decorate(from, to, themeIdx, densMul, seed) {
  const T = THEMES[themeIdx];
  const r = rng(seed);
  const total = T.objects.reduce((a, o) => a + o[1], 0);
  const pick = () => {
    let x = r() * total;
    for (const [type, w] of T.objects) if ((x -= w) <= 0) return type;
    return T.objects[0][0];
  };
  for (let i = from; i < to; i += 4) {
    for (const side of [-1, 1]) {
      if (T.water && T.water.side === side) continue;
      if (r() > T.density * densMul) continue;
      const type = pick();
      let off;
      if (type === 'building') off = 1.35 + r() * 0.5;
      else if (type === 'lamp') off = 1.12;
      else if (type === 'billboard') off = 1.3 + r() * 0.6;
      else off = 1.2 + r() * 2.2;
      addSprite(i + Math.floor(r() * 3), variantKey(type, r), side * off);
    }
  }
}

function stageDiff(row, col) {
  return 0.25 + row * 0.17 + (row ? col / row : 0) * 0.25;
}

function buildStage(st) {
  const r = rng(trackSeed * 1000 + st.row * 31 + st.col * 7);
  const d = st.diff;
  st.start = segments.length;
  if (st.row === 0) addRoad(0, 60, 0, 0, 0);
  while (segments.length - st.start < STAGE_BODY) {
    const k = r();
    const dir = r() < 0.5 ? -1 : 1;
    const curve = Math.min(6, 1.5 + r() * 4.5 * d);
    const cur = lastY() / SEG;
    let hill = r() < 0.45 ? 0 : (r() * 2 - 1) * (15 + 40 * d);
    if (Math.abs(cur + hill) > 70) hill = -Math.sign(cur) * Math.abs(hill);
    if (k < 0.16) addRoad(25, 40 + r() * 60, 25, 0, hill * 0.6);
    else if (k < 0.52) addRoad(25 + r() * 30, 30 + r() * 80, 25 + r() * 30, dir * curve, hill);
    else if (k < 0.68) {
      const n = 2 + Math.floor(r() * 2);
      for (let j = 0; j < n; j++) addRoad(25, 25 + r() * 30, 25, (j % 2 ? -dir : dir) * curve * 0.8, j === 0 ? hill * 0.5 : 0);
    } else if (k < 0.8) {
      const n = 2 + Math.floor(r() * 3);
      const h = 10 + 25 * d;
      for (let j = 0; j < n; j++) addRoad(18, 12, 18, 0, j % 2 ? -h : h);
    } else if (k < 0.92) addRoad(50, 100 + r() * 100, 50, dir * curve * 0.5, hill);
    else addRoad(40, 40, 40, dir * curve * 0.7, -cur);
  }
  // lead-in to the checkpoint: level out and straighten (long enough to hold the fork)
  const final = st.row === PYRAMID.length - 1;
  const leadin = (st.leadin = final ? LEADIN : LEADIN_FORK);
  addRoad(70, leadin - 140, 70, 0, -lastY() / SEG);
  st.cp = segments.length - 1;
  if (!final) {
    st.cut = st.cp - 20 - FK_TAPER; // the other branch has gone; yours widens back to a full road
    st.nose = st.cut - FK_AWAY - FK_GONE;
    st.g0 = st.nose - FK_PAINT;
  }
  addRoad(90, TAIL - 180, 90, final ? 0 : (r() < 0.5 ? -1.5 : 1.5), 0);
  st.end = segments.length;

  st.roads = pickRoads(st, r);
  // Every fork splits 4 lanes into 2 + 2, so neither branch is ever a single lane. For variety,
  // a stage either arrives at its fork on a 4 + 4 superhighway, or the road picks up lanes on
  // the right, one at a time, until there are 4 your way.
  if (!final) {
    if (r() < 0.5) st.roads[1] = 'super';
    else st.gain = 4 - ROADS[st.roads[1]].n;
  }
  const mid = st.start + Math.floor((st.cp - leadin - st.start) * (0.4 + r() * 0.2));
  setRoad(st.start, mid, st.roads[0], st.roads[0]);
  setRoad(mid, st.end, st.roads[0], st.roads[1]);
  if (st.gain) {
    // each new lane opens on the right over GAIN_LEN segments, done well before the gantries
    let at = st.g0 - 130 - st.gain * GAIN_LEN - (st.gain - 1) * GAIN_GAP;
    for (let k = 0; k < st.gain; k++, at += GAIN_LEN + GAIN_GAP) {
      for (let i = at; i < st.end; i++) {
        const s = segments[i];
        s.xw = k * LANE + LANE * easeInOut(0, 1, clamp((i - at) / GAIN_LEN, 0, 1));
        updGeo(s);
      }
    }
  }

  colorize(st.start, st.end, st.theme, st.theme, 0, 1);
  decorate(st.start + (st.row === 0 ? 20 : 0), st.cp - leadin + 20, st.theme, 1, r() * 1e9);
  if (st.row === 0) addSprite(10, 'arch:START', 0);

  // lead-in: fork signs and the fork itself (or goal signs) + sparse scenery
  const T = THEMES[st.theme];
  if (!final) {
    const L = THEMES[PYRAMID[st.row + 1][st.col]].name;
    const R = THEMES[PYRAMID[st.row + 1][st.col + 1]].name;
    for (let i = st.cp - leadin + 10; i < st.g0 - 110; i += 24) {
      addSprite(i, 'sign:-1:' + L, -1.25);
      addSprite(i, 'sign:1:' + R, 1.25);
    }
    // overhead gantries: one panel over each set of lanes
    const n = nSide(segments[st.g0], 1);
    const frac = Math.ceil(n / 2) / n;
    for (const i of [st.g0 - 90, st.g0 - 25]) {
      segments[i].sprites.push({ s: getSprite(`gantry:${L}:${R}:${frac.toFixed(3)}`), offset: 0, span: true });
    }
    setupFork(st, r);
  } else {
    for (let i = st.cp - leadin + 10; i < st.cp - 10; i += 30) {
      addSprite(i, 'billboard:0', -1.3);
      addSprite(i, 'billboard:0', 1.3);
    }
  }
  if (!T.water) decorate(st.cp - leadin, st.cp, st.theme, 0.25, r() * 1e9);
  addSprite(st.cp, final ? 'arch:GOAL' : 'arch:CHECKPOINT', 0);
  if (final) decorate(st.cp + 20, st.end, st.theme, 1, r() * 1e9);
}

function newStage(row, col) {
  return { row, col, theme: PYRAMID[row][col], diff: stageDiff(row, col), decided: false, passed: false };
}

// Gap between the fork's branches at segment i: a painted gore opens to the nose, then the
// branches spread apart (a smooth S, no kink at the nose).
function forkSpread(st, i) {
  if (i < st.g0) return 0;
  if (i < st.nose) return (FK_NOSE * (i - st.g0)) / FK_PAINT;
  const t = Math.min(1, (i - st.nose) / FK_SPREAD);
  const m = (FK_NOSE / FK_PAINT) * FK_SPREAD;
  return FK_NOSE + m * (t * t * t - 2 * t * t + t) + (FK_MAX - FK_NOSE) * (3 * t * t - 2 * t * t * t);
}
// ...and then, out in the fog, the other branch swings away off-screen before it ends.
function forkGap(st, i) {
  const a = i - st.nose - FK_AWAY;
  return forkSpread(st, i) + (a > 0 ? 45 * (a / FK_GONE) ** 2 : 0);
}

// The fork as it looks before you choose: the lanes left of the split carry straight on, the
// ones right of it (and the gore) drift off to the right.
function setupFork(st, r) {
  const nL = Math.ceil(nSide(segments[st.g0], 1) / 2);
  for (let i = st.g0; i < st.cut; i++) {
    const s = segments[i];
    s.nL = nL; s.sl = 0; s.sr = forkGap(st, i); s.keep = null; s.tp = 0;
    s.gp = i < st.nose; s.rail = i >= st.nose + FK_RAIL;
    updGeo(s);
  }
  addGoreSprite(st.nose, 'cushion', 0.5);
  // scenery on the island between the branches once it's wide enough
  const T = THEMES[st.theme];
  const total = T.objects.reduce((a, o) => a + o[1], 0);
  for (let i = st.nose + 24; i < st.cut - 4; i += 3) {
    const gap = forkGap(st, i);
    if (gap < 2.4 || r() > T.density) continue;
    let x = r() * total, type = T.objects[0][0];
    for (const [t, w] of T.objects) if ((x -= w) <= 0) { type = t; break; }
    if (type === 'billboard' || type === 'building' || type === 'umbrella') type = T.objects.find((o) => !['billboard', 'building', 'umbrella', 'lamp'].includes(o[0]))?.[0] || 'bush';
    if (type === 'lamp') continue;
    const room = Math.min(0.45, (gap / 2 - 1.1) / gap);
    addGoreSprite(i + Math.floor(r() * 3), variantKey(type, r), 0.5 + (r() * 2 - 1) * room);
  }
}

function decideFork(st, goRight) {
  st.decided = true;
  st.right = goRight;
  const next = newStage(st.row + 1, st.col + (goRight ? 1 : 0));
  colorize(st.cp + 1, st.end, st.theme, next.theme, st.cp + 1, 320);
  decorate(st.cp + 290, st.end, next.theme, 0.8, trackSeed * 77 + st.row);
  buildStage(next);
  stages.push(next);
  // Out of sight past the checkpoint, change over to the next stage's road.
  setRoad(st.cp + 10, st.end, st.roads[1], next.roads[0]);
  if (st.gain) {
    const x0 = segments[st.cp + 10].xw;
    for (let i = st.cp + 10; i < st.end; i++) {
      segments[i].xw = x0 * (1 - easeInOut(0, 1, clamp((i - st.cp - 10) / 70, 0, 1)));
      updGeo(segments[i]);
    }
  }
  // Where the other branch has swung away, yours widens back into a full road.
  const nL = segments[st.g0].nL;
  for (let i = st.cut; i < st.cut + FK_TAPER; i++) {
    const s = segments[i];
    s.nL = nL; s.sl = s.sr = 0; s.keep = goRight ? 'R' : 'L'; s.gp = false; s.rail = false;
    s.tp = easeInOut(0, 1, (i - st.cut + 1) / FK_TAPER);
    updGeo(s);
  }
  if (goRight) {
    // Re-centre the world on the right-hand branch. Nothing on screen moves: the player and
    // everything else shift by the same amount, and the branch's drift becomes a gentle S-bend.
    const c0 = forkGap(st, st.nose);
    const shiftAt = (i) => (i >= st.g0 - 60 && i < st.nose ? -c0 : i >= st.nose && i < st.cut ? -forkGap(st, i) : 0);
    for (const c of cars) if (c.state !== 'drive') c.offset += shiftAt(Math.floor(c.z / SEG));
    for (let i = Math.max(0, st.g0 - 60); i < st.cut; i++) {
      const s = segments[i];
      if (i < st.g0) s.sl = -c0;
      else if (i < st.nose) { s.sl = -c0; s.sr = forkGap(st, i) - c0; }
      else { s.sl = -forkGap(st, i); s.sr = 0; }
      updGeo(s);
    }
    const sh = (i) => (i <= st.nose ? 0 : ROAD_W * (forkSpread(st, i) - c0));
    for (let i = st.nose - 1; i <= st.nose + FK_SPREAD + 1; i++) segments[i].curve += sh(i + 2) - 2 * sh(i + 1) + sh(i);
    playerX -= c0;
    for (const c of cars) if (c.state === 'drive') c.offset = fx(findSegment(c.z), c.bx);
  }
  sound.click();
}

function resetTrack() {
  segments = [];
  trackSeed = Math.floor(Math.random() * 1e6);
  stages = [newStage(0, 0)];
  buildStage(stages[0]);
}

// ---------------------------------------------------------------------------
// Road types (US: traffic drives on the right; the player's side is +x)
// ---------------------------------------------------------------------------
const ROADS = {
  two: { n: 1, med: 0, center: 'dash' },          // 2-lane, one each way, passing allowed
  four: { n: 2, med: 0, center: 'double' },       // 4-lane undivided
  dual: { n: 2, med: 0.17, center: 'barrier' },   // divided highway: 2 + 2 with a barrier
  freeway: { n: 3, med: 0.22, center: 'barrier' }, // 3 + 3 with a central barrier
  super: { n: 4, med: 0.26, center: 'barrier' },   // 4 + 4 superhighway (only ever leading to a fork)
};
const GAIN_LEN = 60;  // segments over which a gained lane opens up
const GAIN_GAP = 40;  // segments between one gained lane and the next
// Lanes on one side of the road: your side (+1) can have gained extra ones.
const nSide = (s, side) => (side > 0 ? s.n + s.nx : s.n);
const roadHW = (t) => t.med + t.n * LANE;

// Lay a road type over segments [from, to), blending in from type a over `trans` segments.
function setRoad(from, to, a, b, trans = 70) {
  const A = ROADS[a], B = ROADS[b];
  for (let i = from; i < to && i < segments.length; i++) {
    const s = segments[i];
    const t = a === b ? 1 : clamp((i - from) / trans, 0, 1);
    const e = easeInOut(0, 1, t);
    const T = t < 0.5 ? A : B;
    s.rt = t < 0.5 ? a : b;
    s.n = T.n;
    s.med = lerp(A.med, B.med, e);
    s.hw = lerp(roadHW(A), roadHW(B), e);
    s.barrier = s.med > 0.07;
    s.center = s.barrier ? 'barrier' : (T.center === 'barrier' ? 'double' : T.center);
    updGeo(s);
  }
}

// Road edges (el, er) and the gore between a fork's branches (g0..g1), from the layout.
function updGeo(s) {
  const hw = s.hw, hr = s.hw + s.xw; // half-widths: oncoming side, your side
  // a gained lane counts (for traffic) once it's most of the way open
  s.nx = Math.floor(s.xw / LANE + 0.3);
  s.g0 = s.g1 = 0;
  if (s.nL === null) {
    s.el = -hw + s.sl; s.er = hr + s.sl;
    return;
  }
  const sp = (s.sp = s.med + s.nL * LANE);
  if (s.keep === 'L') { s.el = -hw + s.sl; s.er = sp + s.sl + s.tp * (hr - sp); }
  else if (s.keep === 'R') { s.er = hr + s.sr; s.el = sp + s.sr - s.tp * (sp + hw); }
  else { s.el = -hw + s.sl; s.er = hr + s.sr; s.g0 = sp + s.sl; s.g1 = sp + s.sr; }
}
// Layout position (as if unforked) -> actual lateral position.
const fx = (s, x) => x + (s.nL !== null && x > s.sp ? s.sr : s.sl);
const hasGore = (s) => s.g1 > s.g0;
// How far x is off the drivable road (negative = on it). A physical gore counts as off-road.
function offRoad(s, x) {
  let d = Math.max(s.el - x, x - s.er);
  if (hasGore(s) && !s.gp && x > s.g0 && x < s.g1) d = Math.max(d, Math.min(x - s.g0, s.g1 - x));
  return d;
}
// Nearest point on the road, at least m in from its edges.
function intoRoad(s, x, m) {
  x = clamp(x, s.el + m, s.er - m);
  if (hasGore(s) && !s.gp && x > s.g0 - m && x < s.g1 + m) x = x < (s.g0 + s.g1) / 2 ? s.g0 - m : s.g1 + m;
  return x;
}

function pickRoads(st, r) {
  const d = st.diff;
  const w = { freeway: Math.max(0.2, 1.6 - d), dual: 1.1, four: 0.6 + d * 0.6, two: 0.3 + d * 1.3 };
  const pick = (except) => {
    const keys = Object.keys(w).filter((k) => k !== except);
    let x = r() * keys.reduce((a, k) => a + w[k], 0);
    for (const k of keys) if ((x -= w[k]) <= 0) return k;
    return keys[0];
  };
  const a = st.row === 0 ? 'freeway' : pick();
  let b = pick(a);
  // The fork comes at the end of the second section; it needs at least two lanes your way.
  if (b === 'two') b = a === 'two' ? 'four' : a;
  return a === b ? [a, b === 'dual' ? 'freeway' : 'dual'] : [a, b];
}

// Lateral position of a lane centre. side +1 = the player's carriageway, lane 0 = innermost.
// laneB is the unforked layout position, laneX the actual one.
const laneB = (seg, side, lane) => side * (seg.med + (Math.min(lane, nSide(seg, side) - 1) + 0.5) * LANE);
const laneX = (seg, side, lane) => fx(seg, laneB(seg, side, lane));
// Is that lane there (not cut off by a fork's taper), with margin m to spare?
function laneOpen(seg, side, lane, m = 0.3) {
  if (seg.nL === null) return true;
  const x = laneX(seg, side, lane);
  return x > seg.el + m && x < seg.er - m;
}
// Roadside sprite offsets are stored relative to a road of half-width 1: keep their distance past the edge.
// Everything sits past the shoulder, so the shoulder itself is clear to drive on.
function sprX(seg, sp) {
  if (sp.gf !== undefined) return seg.g0 + (seg.g1 - seg.g0) * sp.gf;
  if (sp.span) return seg.sl + (seg.med + seg.hw + seg.xw) / 2;
  const off = sp.offset;
  if (off === 0) return seg.sl + seg.xw / 2;
  return off < 0 ? seg.el - SHOULDER + off + 1 : seg.er + SHOULDER + off - 1;
}
// Which way the player is heading at a fork: the right-hand lanes, or past the gore's middle.
function onRightBranch(seg) {
  if (hasGore(seg)) return playerX > (seg.g0 + seg.g1) / 2;
  return playerX > seg.sl + seg.med + LANE * Math.ceil(nSide(seg, 1) / 2);
}

const findSegment = (z) => segments[clamp(Math.floor(z / SEG), 0, segments.length - 1)];

// ---------------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------------
let state = 'title'; // title | countdown | playing | paused | timeup | goal | results
let prevState = 'playing';
let position = 0, speed = 0, playerX = 0, steerVal = 0;
let timeLeft = TIME_START, score = 0, stageIdx = 0, stageTime = 0, totalTime = 0;
let stageTimes = [];
let countdown = 0, endTimer = 0, crashTimer = 0, shake = 0, flash = 0;
let cars = [];
let particles = [];
let bgOff = [0, 0];
let gear = 1, rpm = 0;
let lastBeep = 0;
let braking = false;
let rain = [];
let turbo = 1, boosting = false, wipeT = 0, invuln = 0, scrapeT = 0, pzPrev = 0;

function resetRun() {
  resetTrack();
  resetPedals();
  position = 0; speed = 0; playerX = 0; steerVal = 0;
  timeLeft = TIME_START; score = 0; stageIdx = 0; stageTime = 0; totalTime = 0; stageTimes = [];
  crashTimer = 0; shake = 0; particles = []; bgOff = [0, 0];
  turbo = 1; boosting = false; wipeT = 0; invuln = 0;
  playerX = laneX(segments[0], 1, 0);
  pzPrev = PLAYER_Z;
  spawnTraffic();
}

// ---------------------------------------------------------------------------
// Traffic
// ---------------------------------------------------------------------------
// Traffic scales with the number of lanes, so a 2-lane road isn't as packed as a freeway.
function trafficCount() {
  const st = stages[stageIdx] || stages[0];
  const seg = findSegment(position + PLAYER_Z + 150 * SEG);
  return Math.round(((3 + st.diff * 3) * (2 * seg.n + seg.nx) + 2) * 0.85);
}

function makeCar(z, dir) {
  const models = carModels();
  const m = models[Math.floor(Math.random() * models.length)];
  if (dir === undefined) dir = Math.random() < 0.42 ? -1 : 1;
  // Lorries and slow cars keep right (the outer lanes); quicker cars spread across, but only the
  // quickest drive in the fast lane (the innermost), so dawdlers don't hold everyone up there.
  const slow = m.truck || Math.random() < 0.35;
  const base = MAX * (m.truck ? 0.28 + Math.random() * 0.1 : slow ? 0.33 + Math.random() * 0.1 : 0.42 + Math.random() * 0.22);
  // Find a spot that's free and doesn't fill every lane; failing that, try further up the road.
  let seg = findSegment(z), lane = 0;
  for (let k = 0; k < 6 && z < (segments.length - 20) * SEG; k++, z += 2 * WALL * SEG) {
    seg = findSegment(z);
    // Where a fork's taper has cut off one side, only use the lanes that are there.
    const lanesOf = (d) => [...Array(nSide(seg, d)).keys()].filter((l) => laneOpen(seg, d, l, 0.6));
    if (!lanesOf(dir).length) dir = -dir;
    const open = lanesOf(dir);
    if (!open.length) continue;
    const lanes = open.length > 1 && base < FAST_LANE ? open.filter((l) => l > 0) : open;
    const opts = slow ? [open[open.length - 1]] : shuffle(lanes);
    const ok = opts.find((l) => spotFree(seg, dir, l, z));
    lane = ok ?? opts[0];
    if (ok !== undefined) break;
  }
  const spr = dir > 0 ? m.rear : m.front;
  return {
    z, zp: z, dir, side: dir, lane, home: lane, spr, w: (spr.ww / ROAD_W) * (m.truck ? 1 : CAR_SCALE), truck: !!m.truck,
    len: m.truck ? SEG * 1.6 : SEG * 0.5,
    speed: base, base, offset: laneX(seg, dir, lane), bx: laneB(seg, dir, lane),
    eager: Math.random() < 0.65, cool: 1 + Math.random() * 4, passT: 0, yieldT: Math.random() * 0.3, gaveWay: false,
    state: 'drive', kz: 0, vx: 0, rot: 0, vr: 0, fade: 1, scored: false, hitP: false,
  };
}

function spawnTraffic() {
  cars = [];
  const n = trafficCount();
  for (let i = 0; i < n; i++) cars.push(makeCar(PLAYER_Z + (40 + (i * 520) / n + Math.random() * 20) * SEG));
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const isPassing = (c) => c.side !== c.dir || c.lane !== c.home;

// Cars in lane (side, lane) within WALL segments of z (all of them, or only those not overtaking).
function laneCars(seg, side, lane, z, self, settledOnly) {
  const x = laneX(seg, side, lane), out = [];
  for (const o of cars) {
    if (o === self || o.state !== 'drive' || Math.abs(o.offset - x) > 0.6) continue;
    if (settledOnly && isPassing(o)) continue;
    if (Math.abs(o.z - z) < WALL * SEG) out.push(o);
  }
  return out;
}

// If a car at (side, lane, z) completes a wall across its carriageway, the cars it walls in with.
function wallWith(seg, side, lane, z, self, settledOnly) {
  const n = nSide(seg, side);
  if (n < 2) return null;
  const all = [];
  for (let l = 0; l < n; l++) {
    if (l === lane) continue;
    const here = laneCars(seg, side, l, z, self, settledOnly);
    if (!here.length) return null;
    all.push(...here);
  }
  return all;
}

// A spawn spot: nobody right there, and it leaves at least one lane open.
function spotFree(seg, side, lane, z) {
  const x = laneX(seg, side, lane);
  for (const o of cars) {
    if (o.state === 'drive' && Math.abs(o.offset - x) < 0.6 && Math.abs(o.z - z) < 4 * SEG) return false;
  }
  return !wallWith(seg, side, lane, z);
}

// The player, as traffic sees it.
const me = { z: 0, offset: 0, dir: 1, speed: 0, state: 'drive', player: true };

// Is lane (side, lane) free from `back` to `fwd` segments around car c (measured along c's travel)?
function laneClear(c, seg, side, lane, back, fwd) {
  const x = laneX(seg, side, lane);
  for (const o of cars) {
    if (o === c || o.state !== 'drive' || Math.abs(o.offset - x) > 0.6) continue;
    const d = ((o.z - c.z) * c.dir) / SEG;
    if (d > back && d < fwd) return false;
  }
  return !meNear(c, x, back, fwd);
}

// Would moving to lateral position x put car c in your way? True if you're there within
// `back`..`fwd` segments of it, or coming up in that lane and due to reach it within 4
// seconds, so drivers never pull out in front of you.
function meNear(c, x, back, fwd) {
  if (Math.abs(me.offset - x) > LANE * 0.9) return false;
  const d = ((me.z - c.z) * c.dir) / SEG; // + = you're ahead of it (along its travel)
  if (d > back && d < fwd) return true;
  if (c.dir > 0 && d < 0 && d > -15) return true; // too close in front of you even at your speed
  const closing = c.dir > 0 ? (d < 0 ? me.speed - c.speed : 0) : d > 0 ? me.speed + c.speed : 0;
  return closing > 0 && (Math.abs(d) * SEG) / closing < 4;
}

// Can car c use lane `lane` of its own carriageway? Never across a fork's gore, and never into
// a lane that's about to end.
function laneOk(c, seg, ahead, lane) {
  const crosses = (s) => s.nL !== null && c.side > 0 && (lane < s.nL) !== (c.lane < s.nL);
  return !crosses(seg) && !crosses(ahead) && laneOpen(ahead, c.side, lane, 0.6);
}

// You're coming up a lot faster behind car c in its lane (60%+): it moves over to the right if
// there's room. Once it's given way it finishes moving over and won't pull back into your lane
// until you're past it (or have dropped well back).
function yieldToMe(c, seg, ahead) {
  c.yieldT = 0.3;
  if (c.dir < 0 || c.side !== c.dir || c.lane >= Math.min(nSide(seg, 1), nSide(ahead, 1)) - 1) return;
  const d = (c.z - me.z) / SEG;
  if (d <= 0 || d > 80 || Math.abs(me.offset - c.offset) > LANE * 0.6 || me.speed < c.speed * 1.6) return;
  if (laneOk(c, seg, ahead, c.lane + 1) && laneClear(c, seg, c.side, c.lane + 1, -5, 9)) {
    c.lane = c.home = c.lane + 1;
    c.cool = Math.max(c.cool, 2);
    c.gaveWay = true;
  }
}

// A car that's given way to you: would lane `lane` put it back in your way?
const backInMyWay = (c, seg, lane) => c.gaveWay && Math.abs(laneX(seg, c.side, lane) - me.offset) < LANE * 0.75;

// Before pulling into the oncoming lane of a 2-lane road: nothing coming for a long way.
function oncomingClear(c, seg) {
  const x = laneX(seg, -c.dir, 0);
  for (const o of cars) {
    if (o.dir === c.dir || o.state !== 'drive' || Math.abs(o.offset - x) > 0.6) continue;
    const d = ((o.z - c.z) * c.dir) / SEG;
    if (d > -3 && d < 170) return false;
  }
  // The player closes fast; only pull out when they're near the horizon or behind.
  const d = ((me.z - c.z) * c.dir) / SEG;
  return !(d > -3 && d < (c.dir < 0 ? 230 : 170));
}

function tryOvertake(c, seg, ahead) {
  c.cool = 0.6;
  // Giving way to you: finish moving over first, whatever's ahead.
  if (c.gaveWay && Math.abs(c.bx - laneB(seg, c.side, c.lane)) > 0.05) return;
  // Patient drivers hang back a little longer, but everyone overtakes in the end.
  if (!c.eager && Math.random() < 0.6) { c.cool = 0.5 + Math.random(); return; }
  if (nSide(seg, c.side) >= 2 && nSide(ahead, c.side) >= 2) {
    // Pass on the left (toward the centre) if there's room, otherwise on the right.
    const opts = [];
    if (c.lane > 0) opts.push(c.lane - 1);
    if (c.lane < nSide(seg, c.side) - 1) opts.push(c.lane + 1);
    for (const lane of opts) {
      if (!laneOk(c, seg, ahead, lane) || backInMyWay(c, seg, lane)) continue;
      if (laneClear(c, seg, c.side, lane, -4, 9)) {
        c.lane = lane; c.passT = 0;
        return;
      }
    }
  } else if (seg.n === 1 && ahead.n === 1 && !seg.barrier && !ahead.barrier && Math.random() < 0.6) {
    if (laneClear(c, seg, -c.dir, 0, -4, 12) && oncomingClear(c, seg)) {
      c.side = -c.dir; c.passT = 0;
      return;
    }
    c.cool = 1 + Math.random() * 2;
  }
}

function updateWreck(c, dt) {
  c.z += c.kz * dt;
  c.kz *= Math.exp(-1.6 * dt);
  c.offset += c.vx * dt;
  c.vx *= Math.exp(-1.1 * dt);
  c.rot += c.vr * dt;
  c.vr *= Math.exp(-1.8 * dt);
  const seg = findSegment(c.z);
  const sd = Math.sign(c.offset - seg.sl - c.vx * dt) || 1;
  // Slam into the central barrier and stop there.
  if (seg.barrier && Math.sign(c.vx) === -sd && Math.abs(c.offset - seg.sl) < seg.med + c.w / 2) {
    c.offset = seg.sl + sd * (seg.med + c.w / 2);
    c.vx = 0; c.vr *= 0.3;
  }
  if (offRoad(seg, c.offset) > 1.4) c.vx = 0;
}

function updateCars(dt) {
  const pz = position + PLAYER_Z;
  me.z = pz; me.offset = playerX; me.speed = speed;
  const trackEnd = segments.length * SEG;
  const want = trafficCount();
  while (cars.length < want) cars.push(makeCar(pz + (DRAW - 10 + Math.random() * 100) * SEG));
  // Squeezing between two cars in adjacent lanes: both drivers flinch and ease outward a little.
  for (const c of cars) c.flinch = 0;
  const close = cars.filter((c) => c.state === 'drive' && c.z - pz > -SEG && c.z - pz < 14 * SEG);
  for (const a of close) {
    for (const b of close) {
      if (a.offset >= b.offset || playerX <= a.offset || playerX >= b.offset) continue;
      if (b.offset - a.offset > LANE * 1.4 || Math.abs(a.z - b.z) > 4 * SEG) continue;
      if (!a.truck) a.flinch = -FLINCH; // lorry drivers don't budge
      if (!b.truck) b.flinch = FLINCH;
    }
  }
  for (const c of cars) {
    c.zp = c.z;
    if (c.state !== 'drive') {
      updateWreck(c, dt);
    } else {
      const seg = findSegment(c.z);
      const ahead = findSegment(c.z + c.dir * 45 * SEG);
      // A lane is ending: merge in.
      const nMax = Math.min(nSide(seg, c.side), nSide(ahead, c.side));
      if (c.lane >= nMax) { c.lane = nMax - 1; c.home = Math.min(c.home, c.lane); }
      const wrongSide = c.side !== c.dir;
      if (wrongSide && (seg.n > 1 || seg.barrier || ahead.barrier)) c.side = c.dir;

      // Nearest thing ahead in my lane.
      let lead = null, leadD = Infinity, threat = Infinity;
      const look = (o) => {
        if (o === c || o.state !== 'drive' || Math.abs(o.offset - c.offset) > 0.55) return;
        const d = (o.z - c.z) * c.dir;
        if (d <= 0) return;
        if (o.dir === c.dir) { if (d < leadD) { lead = o; leadD = d; } } else threat = Math.min(threat, d);
      };
      for (const o of cars) look(o);
      look(me);

      const passing = isPassing(c);
      // Overtakes are quick, and quicker still with the player closing in from behind.
      const relMe = (c.z - me.z) * c.dir;
      const pressed = passing && c.dir > 0 && relMe > 0 && relMe < 60 * SEG && me.speed > c.speed * 1.15;
      let target = passing ? Math.min(c.base * (pressed ? 1.6 : 1.4), MAX * 0.9) : c.base;
      const blocked = lead && leadD < 12 * SEG;
      if (!passing) {
        // Ordinary traffic that has drifted abreast across every lane breaks it up:
        // the slowest drops back, the quickest pulls ahead. (Overtakers may block briefly.)
        const wall = wallWith(seg, c.side, c.lane, c.z, c, true);
        if (wall) {
          if (wall.every((o) => c.base <= o.base)) target *= 0.75;
          else if (!blocked && wall.every((o) => c.base > o.base)) target = c.base * 1.3;
        }
        if ((c.yieldT -= dt) <= 0) yieldToMe(c, seg, ahead);
      }
      if (blocked) {
        target = Math.min(target, lead.speed * (leadD < 4 * SEG ? 0.85 : 1));
        if (c.cool <= 0 && !lead.player && c.base > lead.speed * 1.08) tryOvertake(c, seg, ahead);
      }
      // Something heading straight for me while I'm in the oncoming lane: duck back in.
      if (c.side !== c.dir && threat < 90 * SEG) { c.side = c.dir; target *= 0.8; }

      if (passing) {
        c.passT += dt;
        const back = c.side !== c.dir ? 0 : -3;
        // Back in once there's room; after a while even a tight gap will do, but never in front of you.
        const homeL = Math.min(c.home, nSide(seg, c.dir) - 1);
        const homeX = laneX(seg, c.dir, homeL);
        if (((c.passT > (pressed ? 0.5 : 1.2) && laneClear(c, seg, c.dir, c.home, back - 3, 5)) || (c.passT > 5 && !meNear(c, homeX, -6, 5))) && !backInMyWay(c, seg, homeL)) {
          if (c.side !== c.dir || pressed || Math.random() < 0.7) { c.side = c.dir; c.lane = homeL; }
          else if (c.lane > 0 || c.base >= FAST_LANE) c.home = c.lane; // happy to stay in this lane
          else c.lane = homeL; // only the quickest stay in the fast lane
          c.cool = 1 + Math.random() * 2;
        }
      }
      c.speed = lerp(c.speed, target, dt * (target < c.speed ? 3 : passing ? 2.5 : 1.2));
      c.z += c.dir * c.speed * dt;
      c.cool -= dt;
      // You've got past (or dropped well back): it's free to change lanes as it likes again.
      if (c.gaveWay && ((c.z - me.z) * c.dir < -2 * SEG || (c.z - me.z) * c.dir > 200 * SEG)) c.gaveWay = false;
      // Steer in layout space, so cars follow their branch of a fork without lagging behind it.
      const tx = laneB(seg, c.side, c.lane) + c.flinch;
      c.bx += clamp(tx - c.bx, -0.85 * dt, 0.85 * dt);
      const ns = findSegment(c.z);
      c.offset = fx(ns, c.bx);
      // A lane closing at a fork's taper: the car fades out as the edge closes in (it took the other road).
      c.fade = 1;
      if (ns.keep) {
        const room = Math.min(c.offset - ns.el, ns.er - c.offset);
        c.fade = clamp((room - 0.05) / 0.5, 0, 1);
      }
    }
    const rel = c.z - pz;
    const gone = (c.state === 'drive' ? rel < -40 * SEG || rel > 650 * SEG : rel < -20 * SEG || rel > 650 * SEG) || c.fade <= 0;
    if (gone && cars.length > want) {
      c.remove = true; // too many for this road: drop it while it's out of sight
    } else if (gone || c.z > trackEnd - SEG * 5) {
      Object.assign(c, makeCar(pz + (DRAW - 10 + Math.random() * 120) * SEG));
      if (c.z > trackEnd - SEG * 5) c.z = c.zp = pz - 60 * SEG; // park behind until track grows
    }
  }
  if (cars.some((c) => c.remove)) cars = cars.filter((c) => !c.remove);
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = {};
const touch = { gas: 0, brake: 0, turbo: false };
let tiltSteer = 0, tiltRaw = 0, tiltListening = false;
// Screen roll relative to gravity (radians, + = device rolled left) and the smoothed value the
// renderer counter-rotates by so the road stays level with the real horizon.
let horizonTarget = 0, horizonAngle = 0;

addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'KeyM') setMusic(!settings.music);
  if (e.code === 'Enter') {
    // Stop the focused button (if any) from also being activated by this Enter.
    e.preventDefault();
    if (state === 'title') requestStart();
    else if (state === 'results') startGame();
    else if (state === 'paused') togglePause();
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));
// Released keys are not reported while the window is unfocused; clear them to avoid stuck input.
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const controls = $('controls');
const TBTNS = [['tGas', 'gas'], ['tBrake', 'brake'], ['tTurbo', 'turbo']];
// Each touch goes to the nearest visible button on the same half of the screen, so a press on a
// button always hits that button, the split between two neighbours sits halfway between them,
// and a slightly missed thumb still counts. A touch well clear of every button presses nothing
// (so a thumb resting on the screen while you tilt doesn't fire turbo).
function readTouches(e) {
  e.preventDefault();
  touch.gas = touch.brake = touch.turbo = false;
  const half = innerWidth / 2;
  const btns = [];
  let reach = Infinity;
  for (const [id, key] of TBTNS) {
    const r = $(id).getBoundingClientRect();
    if (r.width) btns.push({ key, x: r.left + r.width / 2, y: r.top + r.height / 2, side: r.left + r.width / 2 < half });
    if (r.width) reach = Math.min(reach, (r.width * 1.1) ** 2);
  }
  for (const t of e.touches) {
    const side = t.clientX < half;
    let best = null, bestD = Infinity;
    for (const b of btns) {
      if (b.side !== side) continue;
      const d = (t.clientX - b.x) ** 2 + (t.clientY - b.y) ** 2;
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best && bestD <= reach) touch[best.key] = true;
  }
  for (const [id, key] of TBTNS) $(id).classList.toggle('on', touch[key]);
}
// Pedals flag: GAS (right) and BRAKE (left) are vertical sliders. Where your thumb sits on the
// track sets how hard the pedal is pressed, top = flat out. Both only press while your thumb is on
// them: lift off and the pedal springs back to zero.
// A touch counts if it's level with a track and within a thumb's width of it.
const SLIDERS = [['sGas', 'gas'], ['sBrake', 'brake']];
const PEDAL_DEAD = 0.06; // bottom of the track presses nothing
function showPedal(id, v) {
  const el = $(id);
  el.style.setProperty('--v', v.toFixed(3));
  el.classList.toggle('on', v > 0);
}
function readSliders(e) {
  e.preventDefault();
  touch.turbo = false;
  if (flags.press) return readPress(e);
  if (flags.zones) readZones(e);
  for (const [id, key] of SLIDERS) {
    if (flags.zones && key === 'gas') continue;
    const r = $(id).getBoundingClientRect();
    if (!r.width) continue;
    const pad = r.width * 0.75;
    let v = -1; // -1: no thumb on this pedal
    for (const t of e.touches) {
      if (t.clientX < r.left - pad || t.clientX > r.right + pad || t.clientY < r.top - pad || t.clientY > r.bottom + pad) continue;
      const f = clamp((r.bottom - t.clientY) / r.height, 0, 1);
      v = Math.max(v, f < PEDAL_DEAD ? 0 : (f - PEDAL_DEAD) / (1 - PEDAL_DEAD));
    }
    if (v >= 0) touch[key] = v;
    else touch[key] = 0; // no thumb, no pedal
    showPedal(id, touch[key]);
  }
}
function resetPedals() {
  touch.gas = touch.brake = 0;
  for (const [id] of SLIDERS) showPedal(id, 0);
  showZones();
  for (const [id] of PBTNS) showPress(id, 0);
}
// Gas zones (GAS_ZONES): only a new press counts, sliding a thumb across the zones does
// nothing. Zone 1 (bottom) is 1/5 gas, zone 5 (top) flat out. The gas stays set until you tap
// another zone, or tap the current one again to lift off.
function showZones() {
  const lvl = Math.round(touch.gas * GAS_LEVELS);
  for (const z of document.querySelectorAll('#gZones .zone')) {
    z.classList.toggle('lit', +z.dataset.z <= lvl);
    z.classList.toggle('cur', +z.dataset.z === lvl);
  }
}
function readZones(e) {
  if (e.type !== 'touchstart') return;
  const r = $('gZones').getBoundingClientRect();
  if (!r.width) return;
  const pad = r.width * 0.75;
  for (const t of e.changedTouches) {
    if (t.clientX < r.left - pad || t.clientX > r.right + pad || t.clientY < r.top - pad || t.clientY > r.bottom + pad) continue;
    const z = clamp(Math.floor((r.bottom - t.clientY) / r.height * GAS_LEVELS) + 1, 1, GAS_LEVELS);
    touch.gas = Math.round(touch.gas * GAS_LEVELS) === z ? 0 : z / GAS_LEVELS;
  }
  showZones();
}
// Round pedals (PRESSURE_PEDALS): a thumb on a round button presses it fully; lift off and it
// lets go. A touch counts within a little way of the button's edge.
const PBTNS = [['pGas', 'gas'], ['pBrake', 'brake']];
function showPress(id, v) {
  const el = $(id);
  el.style.setProperty('--v', v);
  el.classList.toggle('on', v > 0);
}
function readPress(e) {
  // The buttons are stacked close together, so each thumb presses only the nearest one in reach.
  const btns = [];
  for (const [id, key] of PBTNS) {
    const r = $(id).getBoundingClientRect();
    touch[key] = 0;
    if (r.width) btns.push({ key, cx: r.left + r.width / 2, cy: r.top + r.height / 2, reach: (r.width * 0.75) ** 2 });
  }
  for (const t of e.touches) {
    let best = null, bestD = Infinity;
    for (const b of btns) {
      const d = (t.clientX - b.cx) ** 2 + (t.clientY - b.cy) ** 2;
      if (d <= b.reach && d < bestD) { best = b; bestD = d; }
    }
    if (best) touch[best.key] = 1;
  }
  for (const [id, key] of PBTNS) showPress(id, touch[key]);
}
for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) controls.addEventListener(ev, (e) => (flags.pedals ? readSliders(e) : readTouches(e)), { passive: false });
// Stop iOS pinch / double-tap zoom and rubber-band scrolling.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.target === cvs) e.preventDefault(); }, { passive: false });

// World "up" in device coordinates is (-cos(b)sin(g), sin(b), cos(b)cos(g)); rotate it into
// screen coordinates. Steering is how far the screen's left-right axis is tipped from level:
// that works the same whether the phone is held upright like a wheel or tilted like a tray,
// and unlike raw beta/gamma it doesn't flip or stall when the phone is near vertical.
function onOrient(e) {
  const angle = (screen.orientation && screen.orientation.angle !== undefined) ? screen.orientation.angle : (window.orientation || 0);
  if (e.beta === null || e.gamma === null || e.beta === undefined || e.gamma === undefined) return;
  const b = e.beta * DEG, g = e.gamma * DEG, a = angle * DEG;
  const ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b);
  const sx = ux * Math.cos(a) - uy * Math.sin(a);
  const sy = ux * Math.sin(a) + uy * Math.cos(a);
  // + = right edge down (turn right).
  const roll = -Math.asin(clamp(sx, -1, 1)) / DEG;
  // Measured from true level, not a start-time calibration, so it agrees with the horizon lock:
  // when the road on screen looks level, you're driving straight.
  tiltRaw = roll;
  const d = roll;
  const raw = Math.abs(d) < 2.5 ? 0 : clamp((d - Math.sign(d) * 2.5) / 20, -1, 1);
  tiltSteer += (raw - tiltSteer) * 0.5; // take the edge off sensor jitter
  // Horizon lock: how far world up leans from the screen's up. Near flat that angle is noise,
  // so hold the last value.
  if (Math.hypot(sx, sy) >= 0.25) horizonTarget = clamp(Math.atan2(sx, sy), -1.05, 1.05);
}

async function enableTilt() {
  if (tiltListening) return true;
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== 'granted') return false;
    }
    addEventListener('deviceorientation', onOrient);
    tiltListening = true;
    return true;
  } catch (e) {
    return false;
  }
}

// iOS shows the motion prompt only from a user gesture, so it is asked on the first tap anywhere.
// START waits for the answer: the race begins only once motion access is granted.
const tiltNeedsPermission = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
let tiltAsk = null, startAfterTilt = false;
function askTilt() {
  if (tiltListening) return Promise.resolve(true);
  if (!tiltAsk) {
    tiltAsk = enableTilt().then((ok) => {
      tiltAsk = null;
      $('tiltMsg').classList.toggle('hidden', ok);
      if (ok && startAfterTilt && state === 'title') startGame();
      startAfterTilt = false;
      return ok;
    });
  }
  return tiltAsk;
}
function requestStart() {
  if (settings.tilt && tiltNeedsPermission && !tiltListening) {
    startAfterTilt = true;
    askTilt();
    return;
  }
  startGame();
}
function onFirstTap() {
  document.removeEventListener('touchend', onFirstTap, true);
  document.removeEventListener('click', onFirstTap, true);
  goLandscape();
  if (settings.tilt) askTilt();
}
document.addEventListener('touchend', onFirstTap, true);
document.addEventListener('click', onFirstTap, true);

function readInput() {
  // gas and brake run 0..1 (keys and buttons press fully, the pedal sliders anywhere between)
  let steer = 0, gas = 0, brake = 0, boost = false;
  if (keys.ShiftLeft || keys.ShiftRight || keys.KeyX || keys.KeyN) boost = true;
  if (touch.turbo) boost = true;
  if (keys.ArrowLeft || keys.KeyA) steer -= 1;
  if (keys.ArrowRight || keys.KeyD) steer += 1;
  if (keys.ArrowUp || keys.KeyW || keys.Space) gas = 1;
  if (keys.ArrowDown || keys.KeyS) brake = 1;
  gas = Math.max(gas, +touch.gas);
  brake = Math.max(brake, +touch.brake);
  if (settings.tilt) steer += tiltSteer;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    if (Math.abs(p.axes[0]) > 0.15) steer += p.axes[0];
    if (p.buttons[14] && p.buttons[14].pressed) steer -= 1;
    if (p.buttons[15] && p.buttons[15].pressed) steer += 1;
    if ((p.buttons[0] && p.buttons[0].pressed) || (p.buttons[7] && p.buttons[7].value > 0.2)) gas = 1;
    if ((p.buttons[1] && p.buttons[1].pressed) || (p.buttons[6] && p.buttons[6].value > 0.2)) brake = 1;
    if ((p.buttons[2] && p.buttons[2].pressed) || (p.buttons[5] && p.buttons[5].pressed)) boost = true;
  }
  if (flags.pedals) boost = false; // pedals: no turbo, the gas alone reaches turbo top speed
  if (boost) gas = 1;
  return { steer: clamp(steer, -1, 1), gas, brake, boost };
}

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------
function overlap(x1, w1, x2, w2, pct = 1) {
  const h = pct / 2;
  return !(x1 + w1 * h < x2 - w2 * h || x1 - w1 * h > x2 + w2 * h);
}

function update(dt) {
  const inp = readInput();
  const playing = state === 'playing';
  let { steer, gas, brake, boost } = inp;
  gas = +gas; brake = +brake;

  if (state === 'title') {
    // attract mode: auto-drive in the right-hand lane
    const seg = findSegment(position + PLAYER_Z);
    steer = clamp((laneX(seg, 1, seg.n - 1) - playerX) * 2 + seg.curve * 0.5, -1, 1);
    gas = speed < MAX * 0.6 ? 1 : 0;
    brake = 0;
    boost = false;
    if (position > Math.min(segments.length - DRAW - 50, stages[0].nose - 30) * SEG) { position = 0; playerX = laneX(segments[0], 1, 0); spawnTraffic(); }
  } else if (state === 'countdown') {
    countdown -= dt;
    const n = Math.ceil(countdown);
    if (n < lastBeep && n >= 0) {
      lastBeep = n;
      if (n > 0) { sound.beep(false); showMsg(String(n), 900); } else { sound.beep(true); showMsg('GO!', 900); }
    }
    if (countdown <= 0) state = 'playing';
    rpm = lerp(rpm, 0.15 + 0.75 * gas, dt * 4);
    sound.engine(rpm, gas, true);
    return;
  } else if (state === 'timeup' || state === 'goal') {
    gas = 0;
    boost = false;
    brake = state === 'goal' && speed > MAX * 0.3 ? 1 : 0;
    const seg = findSegment(position + PLAYER_Z);
    steer = clamp((laneX(seg, 1, 0) - playerX) * 1.5, -1, 1);
    endTimer += dt;
    if (endTimer > (state === 'goal' ? 4 : 3) && speed < MAX * 0.4) showResults(state === 'goal');
  } else if (state !== 'playing') {
    return;
  }

  if (crashTimer > 0) {
    crashTimer -= dt;
    gas = 0;
    boost = false;
    steer = 0;
    if (crashTimer <= 0) {
      const s0 = findSegment(position + PLAYER_Z);
      playerX = intoRoad(s0, playerX, 0.3);
    }
  }
  if (wipeT > 0) {
    wipeT -= dt;
    gas = 0; boost = false; brake = 0; steer = 0;
    speed = Math.max(0, speed - MAX * 1.1 * dt);
    if (wipeT <= 0) respawnAfterWipeout();
  }
  invuln = Math.max(0, invuln - dt);

  // turbo: needs TURBO_READY to start, but a boost already running can drain to empty
  boosting = boost && speed > MAX * 0.15 && (lastBoost ? turbo > 0.02 : turbo >= TURBO_READY);
  if (boosting) {
    if (!lastBoost) sound.turbo();
    turbo = Math.max(0, turbo - TURBO_BURN * dt);
  } else if (playing) {
    turbo = Math.min(1, turbo + TURBO_REFILL * dt);
  }
  lastBoost = boosting;

  const seg = findSegment(position + PLAYER_Z);
  const sp = speed / MAX;
  const dx = dt * 2 * Math.min(sp, 1.1);

  // smooth digital steering
  const rate = steer === 0 ? 10 : 7;
  steerVal += clamp(steer - steerVal, -rate * dt, rate * dt);

  const startZ = position;
  position = Math.min(position + speed * dt, (segments.length - DRAW) * SEG);
  playerX += dx * steerVal * 1.05 * (LANE / 0.7);
  playerX -= dx * sp * seg.curve * CENTRIFUGAL;

  const top = boosting || flags.pedals ? TURBO_TOP : MAX;
  // Everything picks up 50% quicker than it used to, and pedals a further 60% on top.
  const accel = (boosting ? MAX * 0.55 : MAX * (0.34 - 0.24 * Math.min(sp, 1))) * 1.5 * (flags.pedals ? 1.6 : 1);
  // Part throttle pulls less hard and settles at a lower speed; flat out is unchanged.
  if (flags.pedals) {
    // Gas and brake can both be on; the brake always wins, at full strength, whatever the gas.
    if (brake > 0) speed -= BRAKE * brake * dt;
    else if (gas > 0 && speed < top * gas) speed += accel * (0.35 + 0.65 * gas) * dt;
    else speed -= DECEL * dt;
  } else if (gas > 0 && speed < top * gas) speed += accel * (0.35 + 0.65 * gas) * dt;
  else if (brake > 0) speed -= BRAKE * brake * dt;
  else speed -= DECEL * dt;
  if (speed > top) speed -= DECEL * 1.5 * dt; // bleed off after a boost
  braking = brake > 0.05 && speed > 0;

  // slope: lose a little speed uphill, gain downhill
  const slope = (seg.p2.world.y - seg.p1.world.y) / SEG;
  speed -= slope * MAX * 0.12 * dt;

  // The shoulder costs a little top speed; past it is proper off-road.
  const edge = offRoad(seg, playerX);
  const offroad = edge > SHOULDER;
  const shoulder = edge > 0 && !offroad;
  if (shoulder) {
    if (speed > SHOULDER_LIMIT) speed -= SHOULDER_DECEL * dt;
    shake = Math.max(shake, 1.2 * sp);
  }
  if (edge > 0) {
    if (offroad && speed > OFF_LIMIT) speed -= OFF_DECEL * dt;
    if (offroad && speed > 400) {
      shake = Math.max(shake, 2 * sp);
      if (Math.random() < 0.6) spawnDust();
    }
  }
  // roadside (and gore) collisions
  for (const s of seg.sprites) {
    if (!s.s.cw || s.span || (s.gf !== undefined && !hasGore(seg))) continue;
    const sw = (s.s.ww / ROAD_W) * s.s.cw;
    const sx = sprX(seg, s) + (s.s.anchor + 0.5) * (s.s.ww / ROAD_W);
    if (overlap(playerX, PLAYER_W, sx, sw)) {
      if (speed > MAX * 0.45 && crashTimer <= 0) {
        crashTimer = 1.3;
        if (state !== 'title') sound.crash();
        shake = 12;
        sparks(14);
      } else {
        if (state !== 'title') sound.bump();
        shake = 5;
      }
      crashPenalty(null);
      speed = MAX / 10;
      position = Math.max(0, seg.p1.world.z - PLAYER_Z);
      playerX += (playerX < sx ? -1 : 1) * (s.gf !== undefined ? 0.35 : 0.15);
      break;
    }
  }

  // central barrier: scrape along it, never through it
  scrapeT = Math.max(0, scrapeT - dt);
  const scrape = (side) => {
    if (speed > MAX * 0.15) {
      speed -= speed * 0.9 * dt;
      shake = Math.max(shake, 4);
      if (Math.random() < 0.5) sparks(2, side);
      if (scrapeT <= 0 && state !== 'title') { sound.bump(); scrapeT = 0.35; }
    }
  };
  if (seg.barrier && seg.el < seg.sl - seg.med && seg.er > seg.sl + seg.med) {
    const lim = seg.med + PLAYER_W * 0.5;
    if (Math.abs(playerX - seg.sl) < lim) {
      const sd = playerX >= seg.sl ? 1 : -1;
      playerX = seg.sl + sd * lim;
      scrape(-sd);
    }
  }
  // guardrails along the gore between a fork's branches (you can use its shoulders, not cross it)
  if (seg.rail && hasGore(seg)) {
    const a = seg.g0 + SHOULDER - PLAYER_W * 0.5, b = seg.g1 - SHOULDER + PLAYER_W * 0.5;
    if (a < b && playerX > a && playerX < b) {
      const left = playerX < (seg.g0 + seg.g1) / 2;
      playerX = left ? a : b;
      scrape(left ? 1 : -1);
    }
  }

  // traffic collisions (swept, so fast closing speeds can't tunnel through)
  const pz = position + PLAYER_Z;
  if (state !== 'title' && wipeT <= 0) {
    for (const c of cars) {
      if (c.state !== 'drive') continue;
      const relNow = c.z - pz, relPrev = c.zp - pzPrev;
      if (relPrev > 0 && relNow <= 0) {
        // Overtook a car going our way: a little turbo for the trouble, and points (once per car).
        if (c.dir > 0 && Math.abs(c.offset - playerX) < 1.1) turbo = Math.min(1, turbo + 0.04);
        if (c.dir > 0 && !c.scored && Math.abs(c.offset - playerX) < 3) overtake(c);
        if (c.dir < 0 && Math.abs(c.offset - playerX) < 1.2) sound.swish();
        // Threaded past it with paint to spare: near miss.
        const gap = hitGap(c);
        if (gap >= 0 && gap < NEAR) nearMiss(c);
      }
      if (invuln > 0) continue;
      if (Math.max(relNow, relPrev) <= -c.len || Math.min(relNow, relPrev) >= PLEN) continue;
      if (hitGap(c) >= 0) continue;
      // Lorries don't give: hit one from any direction and you're the one who wipes out.
      if (c.dir < 0 || c.truck) { wipeout(c); break; }
      if (relPrev > PLEN * 0.4 && speed > c.speed) { rearEnd(c); break; }
      // Side-swipe under turbo: you barge them out of the way and keep your speed.
      if (boosting) { shove(c); continue; }
      // side-swipe: bounce apart
      crashPenalty(c);
      playerX += playerX < c.offset ? -0.06 : 0.06;
      speed *= 0.9;
      if (scrapeT <= 0) { sound.bump(); scrapeT = 0.3; shake = 4; }
    }
  }
  pzPrev = pz;
  hitCool = Math.max(0, hitCool - dt);
  nearT = Math.max(0, nearT - dt);

  playerX = clamp(playerX, seg.el - 2, seg.er + 2);
  speed = clamp(speed, 0, TURBO_TOP);

  updateCars(dt);

  // parallax
  const travelled = (position - startZ) / SEG;
  bgOff[0] = (bgOff[0] + seg.curve * travelled * 0.0007) % 1;
  bgOff[1] = (bgOff[1] + seg.curve * travelled * 0.0016) % 1;

  // gears & audio
  const s2 = Math.min(1, speed / MAX);
  gear = 1;
  while (gear < 5 && s2 >= GEARS[gear]) gear++;
  const lo = GEARS[gear - 1], hi = GEARS[gear];
  const target = (gear === 1 ? 0.15 : 0.35) + 0.65 * clamp((s2 - lo) / (hi - lo), 0, 1) + (speed > MAX ? (speed - MAX) / MAX : 0);
  rpm = lerp(rpm, target, dt * 10);
  const audible = state !== 'title';
  sound.engine(rpm, gas, audible);
  const skidAmt = wipeT > 0 || Math.abs(seg.curve) * s2 > 2.6 || (Math.abs(steerVal) > 0.8 && s2 > 0.85 && Math.abs(seg.curve) > 1.5) ? 1 : 0;
  sound.skid(audible && !offroad ? skidAmt * Math.max(s2, wipeT > 0 ? 0.8 : 0) : 0);
  sound.rumble(audible && edge > 0 ? s2 * (offroad ? 1 : 0.5) : 0);

  if (playing) {
    timeLeft -= dt;
    stageTime += dt;
    totalTime += dt;
    score += speed * dt * 0.012;
    if (timeLeft <= 10 && Math.ceil(timeLeft) !== Math.ceil(timeLeft + dt)) sound.tick();
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = 'timeup';
      endTimer = 0;
      showMsg('TIME UP', 3000);
      sound.beep(false);
      controls.classList.remove('active');
    }
    checkProgress();
  }

  // particles
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt;
  }
  particles = particles.filter((p) => p.life > 0);
  // a touch of shake at the very top end
  if (state !== 'title' && speed > MAX * 0.9) shake = Math.max(shake, (speed / MAX - 0.9) * (boosting ? 9 : 4));
  shake = Math.max(0, shake - dt * 20);
  flash = Math.max(0, flash - dt * 2);
}
let lastBoost = false;

// Rear-ending a car going your way: you lose speed, they get shoved off the road.
function rearEnd(c) {
  crashPenalty(c);
  const v = speed;
  // A heavy hit: you drop well below the speed of the car you ran into.
  speed = Math.min(speed * 0.2, c.speed * 0.35);
  boosting = false;
  sound.bump();
  sound.crash();
  shake = 10;
  sparks(12);
  c.state = 'knocked';
  c.kz = Math.max(c.speed, v * 0.85);
  const sd = c.offset >= playerX - 0.05 ? 1 : -1;
  c.vx = sd * (2.4 + Math.random() * 1.2);
  c.vr = sd * (2 + Math.random() * 2);
}

// Barging a car aside under turbo: it spins off the road, you carry on.
function shove(c) {
  const sd = c.offset >= playerX ? 1 : -1;
  c.state = 'knocked';
  c.kz = c.speed;
  c.vx = sd * (2.2 + Math.random() * 1.2);
  c.vr = sd * (1.5 + Math.random() * 1.5);
  sound.bump();
  shake = Math.max(shake, 6);
  sparks(10, sd);
  crashPenalty(c);
}

// Sideways clearance between the player's and a car's hitboxes (negative = touching).
// Hitboxes are 80% of the sprite width, except lorries, which are solid all the way across.
const hitGap = (c) => Math.abs(c.offset - playerX) - PLAYER_W * 0.4 - c.w * (c.truck ? 0.5 : 0.4);

// Points: near miss 500 (1000 for oncoming cars and lorries) x chain, overtake +100, any collision -1000.
const PTS_PASS = 100, PTS_HIT = -1000;
let nearT = 0, nearChain = 0;
let popAt = -1e9, popPri = 0, hitCool = 0;
// Score callout. A callout doesn't replace a more important one still showing.
function callout(text, cls, pri) {
  const now = performance.now();
  if (now - popAt < 700 && pri < popPri) return;
  popAt = now; popPri = pri;
  const el = $('near');
  el.textContent = text;
  el.className = cls;
  void el.offsetWidth;
  el.classList.add('pop');
}

// Near misses: turbo and points, more for oncoming cars and lorries, chained if you keep it up.
const NEAR = 0.06;      // hitbox clearance (road units) that counts as a near miss: paint-swapping close
function nearMiss(c) {
  if (state !== 'playing') return;
  const big = c.dir < 0 || c.truck;
  turbo = Math.min(1, turbo + (big ? 0.12 : 0.07));
  nearChain = nearT > 0 ? Math.min(nearChain + 1, 9) : 1;
  nearT = 2.5;
  const pts = (big ? 1000 : 500) * nearChain;
  score += pts;
  sound.swish();
  callout(`NEAR MISS${nearChain > 1 ? ' x' + nearChain : ''} +${pts}`, '', 1);
}

function overtake(c) {
  c.scored = true;
  if (state !== 'playing') return;
  score += PTS_PASS;
}

// Each collision costs points once: per car hit, and at most once a second for roadside objects.
function crashPenalty(c) {
  if (state !== 'playing') return;
  if (c) {
    if (c.hitP) return;
    c.hitP = true;
  } else {
    if (hitCool > 0) return;
    hitCool = 1;
  }
  score += PTS_HIT;
  callout(`CRASH ${PTS_HIT}`, 'bad', 2);
}
const fmtScore = (v) => (v < 0 ? '-' : '') + String(Math.abs(Math.trunc(v))).padStart(7, '0');

// Head-on with oncoming traffic: total wipeout.
function wipeout(c) {
  crashPenalty(c);
  sound.crash();
  setTimeout(() => sound.crash(), 120);
  shake = 18;
  flash = 0.5;
  sparks(30);
  smoke(18);
  wipeT = 2.4;
  boosting = false;
  if (!c.truck) {
    c.state = 'wreck';
    c.kz = speed * 0.25;
    c.vx = -(1.4 + Math.random());
    c.vr = 5 + Math.random() * 3;
  }
  // Bounce off: running into the back of something slower leaves you well below its speed.
  speed = c.dir > 0 ? Math.min(speed * 0.15, c.speed * 0.3) : speed * 0.15;
  showMsg('WIPEOUT!', 1800);
}

function respawnAfterWipeout() {
  const seg = findSegment(position + PLAYER_Z);
  let lane = 0;
  for (let i = 0; i < nSide(seg, 1); i++) if (Math.abs(laneX(seg, 1, i) - playerX) < Math.abs(laneX(seg, 1, lane) - playerX)) lane = i;
  playerX = laneX(seg, 1, lane);
  steerVal = 0;
  invuln = 2;
  // Clear the road right around the restart point.
  const pz = position + PLAYER_Z;
  for (const c of cars) {
    const rel = (c.z - pz) / SEG;
    if (c.state === 'drive' && rel > -6 && rel < 30 && (c.dir < 0 ? c.side > 0 : true)) {
      Object.assign(c, makeCar(pz + (DRAW - 10 + Math.random() * 100) * SEG));
    }
  }
}

function checkProgress() {
  const st = stages[stageIdx];
  const pz = position + PLAYER_Z;
  const final = st.row === PYRAMID.length - 1;
  // The choice is made as the camera passes the nose of the fork.
  if (!final && !st.decided && position >= st.nose * SEG) decideFork(st, onRightBranch(findSegment(pz)));
  if (!st.passed && pz >= st.cp * SEG) {
    st.passed = true;
    stageTimes.push(stageTime);
    if (final) {
      state = 'goal';
      endTimer = 0;
      score += Math.floor(timeLeft) * 2000;
      sound.fanfare();
      showMsg('GOAL!', 4000);
      controls.classList.remove('active');
      confetti();
    } else {
      stageIdx++;
      const next = stages[stageIdx];
      const bonus = TIME_BONUS[next.row];
      timeLeft += bonus;
      stageTime = 0;
      sound.checkpoint();
      turbo = Math.min(1, turbo + 0.5);
      flash = 0.6;
      showMsg(`CHECKPOINT +${bonus}s`, 2200);
      setTimeout(() => {
        if (state === 'playing') showMsg(`STAGE ${next.row + 1} · ${THEMES[next.theme].name}`, 2400);
      }, 2300);
    }
  }
}

function spawnDust() {
  const T = THEMES[findSegment(position + PLAYER_Z).tb];
  const c = T.water && Math.sign(playerX) === T.water.side ? '#e8f4ff' : T.grass[0];
  const side = Math.random() < 0.5 ? -1 : 1;
  particles.push({ x: W / 2 + side * xk * 0.32, y: cy + yk - 4, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 60, g: 120, life: 0.5, max: 0.5, c, r: 3 + Math.random() * 4 });
}
function sparks(n, side = 0) {
  for (let i = 0; i < n; i++)
    particles.push({ x: W / 2 + (side ? side * xk * 0.22 : (Math.random() - 0.5) * xk * 0.5), y: cy + yk - 20, vx: (side ? side * 150 : 0) + (Math.random() - 0.5) * 400, vy: -100 - Math.random() * 250, g: 600, life: 0.6, max: 0.6, c: Math.random() < 0.5 ? '#ffe066' : '#ff8c42', r: 2 });
}
function smoke(n) {
  for (let i = 0; i < n; i++)
    particles.push({ x: W / 2 + (Math.random() - 0.5) * xk * 0.4, y: cy + yk - 30, vx: (Math.random() - 0.5) * 80, vy: -30 - Math.random() * 60, g: -10, life: 1.6, max: 1.6, c: Math.random() < 0.5 ? '#555' : '#888', r: 8 + Math.random() * 10 });
}
function confetti() {
  for (let i = 0; i < 160; i++)
    particles.push({ x: Math.random() * W, y: -10 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 80, g: 30, life: 5, max: 5, c: ['#ff2e88', '#2ae8ff', '#fff27a', '#7cff6b'][i % 4], r: 3 });
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
const skyCache = new Map();
const layerCache = new Map();

function sky(theme) {
  const k = theme + ':' + W + 'x' + Math.ceil(cy);
  if (!skyCache.has(k)) {
    if (skyCache.size > 8) skyCache.clear();
    skyCache.set(k, drawSky(THEMES[theme], Math.round(W * RES), Math.round((Math.ceil(cy) + 2) * RES)));
  }
  return skyCache.get(k);
}

function layer(theme, which) {
  const k = theme + ':' + which;
  if (!layerCache.has(k)) {
    const T = THEMES[theme];
    layerCache.set(k, makeLayer(which ? T.near : T.far, theme * 13 + which * 101 + 5));
  }
  return layerCache.get(k);
}

function drawBackground(theme, alpha) {
  const T = THEMES[theme];
  ctx.globalAlpha = alpha;
  ctx.drawImage(sky(theme), 0, 0, W, Math.ceil(cy) + 2);
  const horizon = cy + 1;
  const layers = [[0, T.far, 0.34], [1, T.near, 0.2]];
  for (const [i, spec, hf] of layers) {
    if (!spec) continue;
    const img = layer(theme, i);
    const dh = Math.ceil(H * hf * (i ? 1 : 1.1));
    const dw = Math.ceil((LAYER_W * dh) / LAYER_H);
    let x = -(((bgOff[i] % 1) + 1) % 1) * dw;
    if (x > X0) x -= Math.ceil((x - X0) / dw) * dw;
    const y = horizon - dh;
    for (; x < X1; x += dw) ctx.drawImage(img, Math.floor(x), y, dw + 1, dh);
  }
  ctx.globalAlpha = 1;
}

function rgbStr(c, fog, f) {
  if (f > 0) c = mix3(c, fog, f);
  return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
}

function quad(x1, y1, w1, x2, y2, w2, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x1 - w1, y1);
  ctx.lineTo(x2 - w2, y2);
  ctx.lineTo(x2 + w2, y2);
  ctx.lineTo(x1 + w1, y1);
  ctx.closePath();
  ctx.fill();
}

function project(p, camX, camY, camZ) {
  p.camera.x = -camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  const s = (p.screen.scale = CAM_DEPTH / p.camera.z);
  p.screen.x = W / 2 + s * p.camera.x * xk;
  p.screen.y = cy - s * p.camera.y * yk;
  p.screen.u = s * ROAD_W * xk; // pixels per road unit
}

const YELLOW = [255, 196, 36];
const SH_W = 0.32;          // shoulder strip as drawn (road units)
const RAIL_H = 170;         // gore guardrail height (world units)
function drawSegment(seg, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const y1 = Math.ceil(p1.y), y2 = Math.floor(p2.y);
  if (y1 <= y2) return;
  const nx = segments[seg.index + 1] || seg;
  // Far-end geometry: the next segment's, unless a fork's gore starts or ends there (then this one's).
  const B = hasGore(nx) === hasGore(seg) ? nx : seg;
  const u1 = p1.u, u2 = p2.u;
  const X = (o1, o2) => [p1.x + u1 * o1, p2.x + u2 * o2];
  // a line at offset fn(segment) with half-width wd, and a band between two offsets
  const line = (fn, wd, col) => quad(p1.x + u1 * fn(seg), y1, u1 * wd, p2.x + u2 * fn(B), y2, u2 * wd, col);
  const band = (fa, fb, col) => {
    const a1 = fa(seg), b1 = fb(seg), a2 = fa(B), b2 = fb(B);
    quad(p1.x + (u1 * (a1 + b1)) / 2, y1, (u1 * (b1 - a1)) / 2, p2.x + (u2 * (a2 + b2)) / 2, y2, (u2 * (b2 - a2)) / 2, col);
  };

  // Ground, split so a sea can lie on one side: the split follows the road on that side.
  const wt = THEMES[seg.bl < 0.5 ? seg.ta : seg.tb].water;
  const gx = (s) => (wt && wt.side > 0 ? s.er - s.hw - s.xw : wt && wt.side < 0 ? s.el + s.hw : (s.el + s.er) / 2);
  const [m1, m2] = X(gx(seg), gx(B));
  const mid = Math.round((m1 + m2) / 2);
  ctx.fillStyle = rgbStr(seg.gl, fogC, f);
  ctx.fillRect(X0, y2, mid - X0, y1 - y2 + 1);
  ctx.fillStyle = rgbStr(seg.gr, fogC, f);
  ctx.fillRect(mid, y2, X1 - mid, y1 - y2 + 1);

  if (seg.gridA > 0.05) {
    const gc = rgbStr(seg.gridC, fogC, Math.max(f, 1 - seg.gridA));
    for (let k = 1; k <= 7; k++) {
      line((s) => s.el - 0.25 - k * 1.3, 0.02, gc);
      line((s) => s.er + 0.25 + k * 1.3, 0.02, gc);
    }
  }

  // Shoulders: paved on highways (and in town), gravel or dirt to suit the region on smaller roads.
  const paved = seg.pv > 0.5 || seg.rt === 'freeway' || seg.rt === 'dual' || seg.rt === 'super';
  const shc = rgbStr(paved ? seg.pave : seg.verge, fogC, f);
  const gore = hasGore(seg), solid = gore && !seg.gp;
  band((s) => s.el - SH_W, (s) => s.el, shc);
  band((s) => s.er, (s) => s.er + SH_W, shc);
  band((s) => s.el, (s) => s.er, rgbStr(seg.road, fogC, f));
  const wideGore = solid && seg.g1 - seg.g0 > 2 * SH_W && B.g1 - B.g0 > 2 * SH_W;
  if (solid) {
    // the island between a fork's branches: a shoulder each side, grass between
    band((s) => s.g0, (s) => s.g1, shc);
    if (wideGore) band((s) => s.g0 + SH_W, (s) => s.g1 - SH_W, rgbStr(seg.gg, fogC, f));
  }
  if (paved) {
    // rumble-strip grooves milled into the shoulder beside the edge line
    if (seg.index % 2 === 0) {
      const gc = rgbStr(mix3(seg.pave, [0, 0, 0], 0.22), fogC, f);
      band((s) => s.el - 0.11, (s) => s.el - 0.03, gc);
      band((s) => s.er + 0.03, (s) => s.er + 0.11, gc);
      if (solid) {
        band((s) => s.g0 + 0.03, (s) => s.g0 + 0.11, gc);
        band((s) => s.g1 - 0.11, (s) => s.g1 - 0.03, gc);
      }
    }
    if (seg.pv > 0.5) {
      // town: a concrete curb along the outside of the shoulder
      const cc = rgbStr(mix3(seg.pave, [235, 232, 225], 0.45), fogC, f);
      line((s) => s.el - SH_W, 0.025, cc);
      line((s) => s.er + SH_W, 0.025, cc);
    }
  }
  // thin ink lines along the road edges (and the outside of a paved shoulder)
  const ic = rgbStr(STYLE.ink, fogC, f);
  line((s) => s.el, STYLE.inkW, ic);
  line((s) => s.er, STYLE.inkW, ic);
  if (paved) {
    line((s) => s.el - SH_W, STYLE.inkW, ic);
    line((s) => s.er + SH_W, STYLE.inkW, ic);
  }
  if (solid) {
    line((s) => s.g0, STYLE.inkW, ic);
    line((s) => s.g1, STYLE.inkW, ic);
  }

  const lc = rgbStr(seg.lane, fogC, f);
  const yc = rgbStr(YELLOW, fogC, f);
  const on = (fn) => offRoad(seg, fn(seg)) < -0.02 && offRoad(B, fn(B)) < -0.02;
  // solid edge lines
  line((s) => s.el + 0.06, 0.016, lc);
  line((s) => s.er - 0.06, 0.016, lc);
  if (gore) {
    if (solid) {
      line((s) => s.g0 - 0.06, 0.016, lc);
      line((s) => s.g1 + 0.06, 0.016, lc);
    } else {
      // painted gore: two solid lines opening apart, hatched between
      line((s) => s.g0, 0.02, lc);
      line((s) => s.g1, 0.02, lc);
      if (seg.index % 4 < 2) band((s) => s.g0, (s) => s.g1, lc);
    }
  }
  // dashed lane dividers
  if (!seg.alt) {
    for (const d of [-1, 1]) {
      // a gained lane's divider appears once there's room for it
      const n = d > 0 ? seg.n + Math.ceil(seg.xw / LANE - 0.01) : seg.n, hh = d > 0 ? seg.hw + seg.xw : seg.hw;
      for (let k = 1; k < n; k++) {
        if (seg.med + k * LANE > hh - 0.15) break;
        if (d > 0 && gore && k === seg.nL) continue; // the split itself: gore lines instead
        const fn = (s) => fx(s, d * (s.med + k * LANE));
        if (on(fn)) line(fn, 0.018, lc);
      }
    }
  }
  // centre (only where that part of the road is there)
  if (on((s) => s.sl - s.med - 0.05) && on((s) => s.sl + s.med + 0.05)) {
    if (seg.center === 'barrier' || seg.med > 0.01) {
      band((s) => s.sl - s.med, (s) => s.sl + s.med, rgbStr(mix3(seg.road, [190, 188, 182], 0.45), fogC, f));
      line((s) => s.sl - s.med - 0.035, 0.014, yc);
      line((s) => s.sl + s.med + 0.035, 0.014, yc);
    } else if (seg.center === 'double') {
      line((s) => s.sl - 0.03, 0.012, yc);
      line((s) => s.sl + 0.03, 0.012, yc);
    } else if (!seg.alt) {
      line((s) => s.sl, 0.016, yc);
    }
  }
  // guardrails along the island
  if (seg.rail && wideGore) {
    drawRail(seg, B, (s) => s.g0 + SH_W, fogC, f);
    drawRail(seg, B, (s) => s.g1 - SH_W, fogC, f);
  }
}

// A low steel guardrail at offset fn: a ribbon with posts on alternate segments.
function drawRail(seg, B, fn, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const x1 = p1.x + p1.u * fn(seg), x2 = p2.x + p2.u * fn(B);
  const h1 = p1.scale * RAIL_H * yk, h2 = p2.scale * RAIL_H * yk;
  if (seg.index % 2 === 0) {
    ctx.fillStyle = rgbStr([90, 92, 98], fogC, f);
    const pw = Math.max(1, p1.u * 0.02);
    ctx.fillRect(x1 - pw / 2, p1.y - h1, pw, h1);
  }
  ctx.fillStyle = rgbStr(seg.alt ? [196, 200, 206] : [182, 186, 192], fogC, f);
  ctx.beginPath();
  ctx.moveTo(x1, p1.y - h1 * 0.55);
  ctx.lineTo(x2, p2.y - h2 * 0.55);
  ctx.lineTo(x2, p2.y - h2);
  ctx.lineTo(x1, p1.y - h1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgbStr(STYLE.ink, fogC, f);
  ctx.lineWidth = Math.max(1, p1.u * STYLE.inkW * 0.5);
  ctx.stroke();
}

// Concrete barrier down the middle: a wall with a top, showing the face toward the camera.
function drawBarrier(seg, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const y1 = p1.y, y2 = p2.y;
  if (y1 <= y2) return;
  const nx = segments[seg.index + 1] || seg;
  const x1 = p1.x + p1.u * seg.sl, x2 = p2.x + p2.u * nx.sl;
  const h1 = p1.scale * BARRIER_H * yk, h2 = p2.scale * BARRIER_H * yk;
  const b1 = p1.u * 0.06, b2 = p2.u * 0.06;
  const face = x1 < W / 2 ? 1 : -1;
  const col = seg.alt ? [178, 176, 170] : [168, 166, 160];
  ctx.fillStyle = rgbStr(col, fogC, f);
  ctx.beginPath();
  ctx.moveTo(x1 + face * b1, y1);
  ctx.lineTo(x2 + face * b2, y2);
  ctx.lineTo(x2 + face * b2 * 0.35, y2 - h2);
  ctx.lineTo(x1 + face * b1 * 0.35, y1 - h1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgbStr(STYLE.ink, fogC, f);
  ctx.lineWidth = Math.max(1, p1.u * STYLE.inkW * 0.5);
  ctx.stroke();
  ctx.fillStyle = rgbStr([222, 220, 214], fogC, f);
  ctx.beginPath();
  ctx.moveTo(x1 - b1 * 0.35, y1 - h1);
  ctx.lineTo(x1 + b1 * 0.35, y1 - h1);
  ctx.lineTo(x2 + b2 * 0.35, y2 - h2);
  ctx.lineTo(x2 - b2 * 0.35, y2 - h2);
  ctx.closePath();
  ctx.fill();
}

function drawSprite(img, ww, scale, x, y, anchor, alpha, rot = 0) {
  const dw = ww * scale * xk;
  if (dw < 1.5) return;
  const dh = (dw * img.height) / img.width;
  const dx = x + dw * anchor;
  const dy = y - dh;
  if (dx > X1 || dx + dw < X0 || dy > Y1) return;
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (rot) {
    ctx.save();
    ctx.translate(dx + dw / 2, y - dh * 0.4);
    ctx.rotate(rot);
    ctx.drawImage(img, -dw / 2, -dh * 0.6, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  if (alpha < 1) ctx.globalAlpha = 1;
}

const visible = [];

function render() {
  const base = findSegment(position);
  const basePct = (position % SEG) / SEG;
  const pSeg = findSegment(position + PLAYER_Z);
  const pPct = ((position + PLAYER_Z) % SEG) / SEG;
  const playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pPct);

  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  applyHorizonLock();

  // background with theme cross-fade
  if (X0 < 0 || Y0 < 0) fillSkyOverscan(pSeg.ta);
  drawBackground(pSeg.ta, 1);
  if (pSeg.bl > 0 && pSeg.tb !== pSeg.ta) drawBackground(pSeg.tb, pSeg.bl);
  const fogC = mix3(THEMES[pSeg.ta].rgb.fog, THEMES[pSeg.tb].rgb.fog, pSeg.bl);
  // base ground fill below horizon
  ctx.fillStyle = rgbStr(pSeg.gr, fogC, 0.6);
  ctx.fillRect(X0, cy, X1 - X0, Y1 - cy);

  // project front to back
  visible.length = 0;
  let x = 0, dx = -(base.curve * basePct);
  const camY = playerY + CAM_H;
  for (let n = 0; n < DRAW; n++) {
    const idx = base.index + n;
    if (idx >= segments.length) break;
    const seg = segments[idx];
    seg.fog = 1 / Math.pow(Math.E, (n / DRAW) * (n / DRAW) * FOG);
    seg.dn = n;
    project(seg.p1, playerX * ROAD_W - x, camY, position);
    project(seg.p2, playerX * ROAD_W - x - dx, camY, position);
    x += dx;
    dx += seg.curve;
    seg.cars.length = 0;
    if (seg.p1.camera.z <= CAM_DEPTH) continue;
    visible.push(seg);
  }

  // bucket cars into segments
  for (const c of cars) {
    const s = segments[Math.floor(c.z / SEG)];
    if (s && s.dn !== undefined && s.index >= base.index && s.index < base.index + DRAW) s.cars.push(c);
  }

  // draw back to front (painter's algorithm) with sprites interleaved
  for (let i = visible.length - 1; i >= 0; i--) {
    const seg = visible[i];
    const f = 1 - seg.fog;
    const shown = seg.p2.screen.y < seg.p1.screen.y;
    if (shown) drawSegment(seg, fogC, f);
    const alpha = seg.dn > DRAW * 0.8 ? clamp((DRAW - seg.dn) / (DRAW * 0.2), 0, 1) : 1;
    if (seg.cars.length > 1) seg.cars.sort((a, b) => b.z - a.z);
    if (seg.barrier && shown && seg.el < seg.sl - seg.med && seg.er > seg.sl + seg.med) {
      // things on the far side of the barrier go behind it
      const camSide = playerX >= seg.sl ? 1 : -1;
      drawSegItems(seg, alpha, (x) => (x - seg.sl) * camSide < 0);
      drawBarrier(seg, fogC, f);
      drawSegItems(seg, alpha, (x) => (x - seg.sl) * camSide >= 0);
    } else {
      drawSegItems(seg, alpha, null);
    }
  }

  // weather
  const T = THEMES[pSeg.bl > 0.5 ? pSeg.tb : pSeg.ta];
  if (T.rain) drawRain();

  // particles behind car (dust) and the player car
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
  }
  ctx.globalAlpha = 1;

  drawPlayer(pSeg);

  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flash * 0.5})`;
    ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  }
  ctx.restore();
}

function drawSegItems(seg, alpha, keep) {
  const sc = seg.p1.screen.scale;
  for (const sp of seg.sprites) {
    if (sp.gf !== undefined && !hasGore(seg)) continue;
    const ox = sprX(seg, sp);
    if (keep && !keep(ox)) continue;
    const sx = seg.p1.screen.x + sc * ox * ROAD_W * xk;
    // arches span the road, gantries your side of it
    const ww = sp.span ? (seg.hw + seg.xw - seg.med + 0.3) * ROAD_W * (640 / 602)
      : sp.offset === 0 && sp.gf === undefined ? sp.s.ww * (seg.hw + seg.xw / 2 + 0.17) / 1.17 : sp.s.ww;
    drawSprite(sp.s.img, ww, sc, sx, seg.p1.screen.y, sp.s.anchor, alpha);
  }
  for (const c of seg.cars) {
    if (keep && !keep(c.offset)) continue;
    if (c.fade <= 0) continue;
    const pct = (c.z % SEG) / SEG;
    const s = lerp(seg.p1.screen.scale, seg.p2.screen.scale, pct);
    const cx = lerp(seg.p1.screen.x, seg.p2.screen.x, pct) + s * c.offset * ROAD_W * xk;
    const cyy = lerp(seg.p1.screen.y, seg.p2.screen.y, pct);
    // Traffic sprites carry spare room for their outline and light glow (`over`), and smaller
    // copies for when they're far off.
    const ww = c.w * ROAD_W * (c.spr.over || 1);
    drawSprite(mipFor(c.spr, ww * s * xk * RES), ww, s, cx, cyy, -0.5, alpha * c.fade, c.rot);
  }
}

// In tilt mode, rotate the scene about the player's car opposite to the device roll so the
// horizon stays level with the real one, and widen the drawable extent to cover the corners.
function applyHorizonLock() {
  const target = settings.tilt && tiltListening && state !== 'title' && state !== 'results' ? horizonTarget : 0;
  horizonAngle += (target - horizonAngle) * 0.25;
  if (Math.abs(horizonAngle) < 0.002) horizonAngle = 0;
  if (horizonAngle === 0) {
    X0 = 0; Y0 = 0; X1 = W; Y1 = H;
    return;
  }
  // Pivot: the middle of the player's car as drawPlayer places it.
  const img = playerSprites()['0:0'];
  const dw = PLAYER_WW * PLAYER_OVERSCAN * (CAM_DEPTH / PLAYER_Z) * xk;
  const dh = (dw * img.height) / img.width;
  const px = W / 2, py = cy + yk - dh / 2;
  ctx.translate(px, py);
  ctx.rotate(horizonAngle);
  ctx.translate(-px, -py);
  // Bounding box of the screen's corners seen in the rotated scene frame.
  const c = Math.cos(-horizonAngle), sn = Math.sin(-horizonAngle);
  X0 = Y0 = Infinity; X1 = Y1 = -Infinity;
  for (const [qx, qy] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    const dx = qx - px, dy = qy - py;
    const x = px + dx * c - dy * sn, y = py + dx * sn + dy * c;
    X0 = Math.min(X0, x - 2); X1 = Math.max(X1, x + 2);
    Y0 = Math.min(Y0, y - 2); Y1 = Math.max(Y1, y + 2);
  }
}

// Sky beyond the canvas edges: the same vertical gradient (padded with its end colours).
function fillSkyOverscan(theme) {
  const sk = THEMES[theme].sky;
  const grad = ctx.createLinearGradient(0, 0, 0, Math.ceil(cy) + 2);
  grad.addColorStop(0, sk[0]);
  grad.addColorStop(0.55, sk[1]);
  grad.addColorStop(1, sk[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(X0, Y0, X1 - X0, cy + 2 - Y0);
}

function drawRain() {
  if (rain.length === 0) for (let i = 0; i < 140; i++) rain.push([Math.random(), Math.random(), 0.6 + Math.random() * 0.6]);
  ctx.strokeStyle = 'rgba(200,215,235,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const t = performance.now() / 1000;
  for (const r of rain) {
    const y = Y0 + ((r[1] + t * r[2] * 1.4) % 1) * (Y1 - Y0);
    const x = X0 + ((r[0] + t * 0.05 - steerVal * 0.02) % 1 + 1) % 1 * (X1 - X0);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 14 * r[2]);
  }
  ctx.stroke();
  if (Math.random() < 0.002) flash = 0.8;
}

function drawPlayer(pSeg) {
  const sprs = playerSprites();
  let turn = steerVal < -0.3 ? -1 : steerVal > 0.3 ? 1 : 0;
  if (crashTimer > 0) turn = Math.floor(crashTimer * 10) % 2 ? -1 : 1;
  if (wipeT > 0) turn = Math.floor(wipeT * 14) % 3 - 1;
  const img = sprs[turn + ':' + (braking ? 1 : 0)];
  const scale = CAM_DEPTH / PLAYER_Z;
  const dw = PLAYER_WW * PLAYER_OVERSCAN * scale * xk;
  const dh = (dw * img.height) / img.width;
  const sp = speed / MAX;
  const bounce = (Math.random() - 0.5) * 2 * sp * (offRoad(pSeg, playerX) > 0 ? 3 : 0.8);
  const dx = W / 2 - dw / 2;
  const dy = cy + yk - dh + bounce;
  if (invuln > 0 && Math.floor(invuln * 10) % 2) return; // blink after a restart
  if (wipeT > 0) {
    // spin out
    ctx.save();
    ctx.translate(W / 2, dy + dh * 0.6);
    ctx.rotate(Math.sin(wipeT * 9) * 0.5 * Math.min(1, wipeT));
    ctx.drawImage(img, -dw / 2, -dh * 0.6, dw, dh);
    ctx.restore();
    return;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
  if (boosting) {
    // exhaust flames
    for (const [ex, ey] of PLAYER_EXHAUSTS) {
      const fx = dx + dw * ex, fy = dy + dh * ey;
      const r = (dw / PLAYER_OVERSCAN) * (0.05 + Math.random() * 0.03);
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * 1.8);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.3, 'rgba(120,200,255,0.9)');
      g.addColorStop(0.6, 'rgba(255,140,40,0.6)');
      g.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(fx, fy + r * 0.3, r * 1.8, r * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// Resize
// ---------------------------------------------------------------------------
function resize() {
  const vw = innerWidth, vh = innerHeight;
  const s = Math.max(vw, vh) / LONG_SIDE;
  W = Math.round(vw / s);
  H = Math.round(vh / s);
  cvs.width = Math.round(W * RES);
  cvs.height = Math.round(H * RES);
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  X0 = 0; Y0 = 0; X1 = W; Y1 = H;
  const portrait = H > W;
  xk = Math.min(0.667 * H, 0.62 * W);
  yk = xk * 0.75;
  cy = H - yk - (portrait ? H * 0.2 : 0);
  ctx.imageSmoothingEnabled = true;
  skyCache.clear();
  document.body.classList.toggle('portrait', portrait);
  // Landscape only: turning a phone upright mid-race pauses it behind the rotate screen.
  if (portrait && isTouch && (state === 'playing' || state === 'countdown')) togglePause();
}

// Ask the browser to hold landscape where it can. Chrome on Android only locks in full screen,
// so a touch device goes full screen first; iOS ignores both and relies on the rotate screen.
function lockLandscape() {
  try {
    const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape');
    if (p && p.catch) p.catch(() => {});
  } catch (e) { /* not supported */ }
}
function goLandscape() {
  const el = document.documentElement;
  if (isTouch && !document.fullscreenElement && el.requestFullscreen) {
    try {
      const p = el.requestFullscreen({ navigationUI: 'hide' });
      if (p && p.then) { p.then(lockLandscape, lockLandscape); return; }
    } catch (e) { /* not allowed */ }
  }
  lockLandscape();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------------------------------------------------------------------------
// HUD + UI
// ---------------------------------------------------------------------------
const hud = { turbo: $('turboFill'), turboBox: $('turbo'), score: $('score'), time: $('time'), stage: $('stage'), lap: $('lap'), speed: $('speed'), gear: $('gear'), rev: $('revFill'), fork: $('fork'), forkL: $('forkL'), forkR: $('forkR') };
const lastHud = {};
function setText(el, key, v) {
  if (lastHud[key] !== v) {
    lastHud[key] = v;
    el.textContent = v;
  }
}
const fmtTime = (t) => {
  const m = Math.floor(t / 60), s = Math.floor(t % 60), c = Math.floor((t * 100) % 100);
  return `${m}'${String(s).padStart(2, '0')}"${String(c).padStart(2, '0')}`;
};

function updateHud() {
  setText(hud.score, 'score', fmtScore(score));
  setText(hud.time, 'time', String(Math.ceil(timeLeft)));
  hud.time.classList.toggle('warn', timeLeft <= 10 && state === 'playing');
  const st = stages[stageIdx];
  setText(hud.stage, 'stage', st ? `${st.row + 1}` : '1');
  setText(hud.lap, 'lap', fmtTime(stageTime));
  setText(hud.speed, 'speed', String(Math.round((speed / MAX) * 180)));
  hud.turbo.style.transform = `scaleX(${clamp(turbo, 0, 1).toFixed(3)})`;
  hud.turboBox.classList.toggle('on', boosting);
  hud.turboBox.classList.toggle('ready', turbo >= TURBO_READY && !boosting);
  setText(hud.gear, 'gear', speed < 5 && state !== 'playing' ? 'N' : String(gear));
  hud.rev.style.transform = `scaleX(${clamp(rpm, 0, 1).toFixed(3)})`;
  // fork hint
  let showFork = false;
  if (st && state === 'playing' && !st.decided && st.row < PYRAMID.length - 1) {
    const pz = (position + PLAYER_Z) / SEG;
    if (pz > st.cp - st.leadin - 120) {
      const right = onRightBranch(findSegment(pz * SEG));
      showFork = true;
      setText(hud.forkL, 'fl', '◀ ' + THEMES[PYRAMID[st.row + 1][st.col]].name);
      setText(hud.forkR, 'fr', THEMES[PYRAMID[st.row + 1][st.col + 1]].name + ' ▶');
      hud.forkL.classList.toggle('sel', !right);
      hud.forkR.classList.toggle('sel', right);
    }
  }
  hud.fork.classList.toggle('hidden', !showFork);
}

let msgTimer = 0;
function showMsg(text, ms) {
  const el = $('msg');
  el.textContent = text;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => el.classList.remove('pop'), ms);
}

function showScreen(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id !== id);
}

function renderRouteMap(el) {
  el.innerHTML = '';
  const path = stages.slice(0, stageIdx + 1);
  PYRAMID.forEach((row, ri) => {
    const r = document.createElement('div');
    r.className = 'map-row';
    row.forEach((theme, ci) => {
      const d = document.createElement('div');
      d.className = 'map-node';
      const on = path.some((s) => s.row === ri && s.col === ci);
      if (on) d.classList.add('on');
      d.title = THEMES[theme].name;
      d.style.setProperty('--c', THEMES[theme].sky[2]);
      r.appendChild(d);
    });
    el.appendChild(r);
  });
}

// Keep the screen awake (tilt steering means long stretches with no touches).
// The browser drops the lock whenever the page is hidden, so it is re-requested on return.
let wakeLock = null;
async function keepAwake() {
  if (wakeLock || document.hidden || !('wakeLock' in navigator)) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch (e) { wakeLock = null; }
}

function startGame() {
  sound.init();
  keepAwake();
  resetRun();
  state = 'countdown';
  countdown = 3;
  lastBeep = Math.ceil(countdown) + 1;
  showScreen(null);
  $('hud').classList.remove('hidden');
  controls.classList.toggle('hidden', !isTouch);
  controls.classList.add('active');
  if (settings.tilt && !tiltListening) {
    askTilt().then((ok) => {
      // Motion access refused: tilt is the only steering on touch, so say how to fix it.
      if (!ok) showMsg('ALLOW MOTION ACCESS TO STEER', 3000);
    });
  }
  goLandscape();
  sound.startMusic(settings.station);
  sound.setMusic(settings.music); // pause may have faded the music out
  showMsg(`STAGE 1 · ${THEMES[stages[0].theme].name}`, 1200);
}

function showResults(goal) {
  state = 'results';
  sound.stopLoops();
  const final = Math.trunc(score);
  const isBest = final > best;
  if (isBest) {
    best = final;
    store.set('best', best);
  }
  $('resTitle').textContent = goal ? 'GOAL!' : 'TIME UP';
  $('resScore').textContent = fmtScore(final);
  $('resBest').textContent = isBest ? 'NEW BEST!' : 'BEST ' + fmtScore(best);
  const lines = stageTimes.map((t, i) => `<div><span>STAGE ${i + 1} · ${THEMES[stages[i].theme].name}</span><span>${fmtTime(t)}</span></div>`);
  if (!goal) lines.push(`<div><span>STAGE ${stageIdx + 1} · ${THEMES[stages[stageIdx].theme].name}</span><span>—</span></div>`);
  $('resTimes').innerHTML = lines.join('');
  renderRouteMap($('resMap'));
  $('hud').classList.add('hidden');
  controls.classList.add('hidden');
  showScreen('results');
}

function togglePause() {
  if (state === 'paused') {
    state = prevState;
    showScreen(null);
    $('hud').classList.remove('hidden');
    if (isTouch && (state === 'playing' || state === 'countdown')) controls.classList.remove('hidden');
    sound.setMusic(settings.music);
  } else if (state === 'playing' || state === 'countdown' || state === 'timeup' || state === 'goal') {
    prevState = state;
    state = 'paused';
    sound.stopLoops();
    if (sound.ctx) sound.musicGain.gain.setTargetAtTime(0, sound.ctx.currentTime, 0.05);
    renderRouteMap($('pauseMap'));
    controls.classList.add('hidden');
    showScreen('pause');
  }
}

function toTitle() {
  state = 'title';
  resetRun();
  speed = MAX * 0.5;
  $('hud').classList.add('hidden');
  controls.classList.add('hidden');
  sound.stopLoops();
  sound.setMusic(settings.music);
  showScreen('title');
  syncSettingsUI();
}

function setMusic(on) {
  settings.music = on;
  store.set('music', on);
  if (state === 'paused') sound.musicOn = on; // stays muted until resume
  else sound.setMusic(on);
  syncSettingsUI();
}

function syncSettingsUI() {
  for (const b of document.querySelectorAll('[data-station]')) b.classList.toggle('sel', +b.dataset.station === settings.station);
  $('optMusic').textContent = 'MUSIC: ' + (settings.music ? 'ON' : 'OFF');
  $('optSfx').textContent = 'SOUND FX: ' + (settings.sfx ? 'ON' : 'OFF');
  $('optPedals').parentElement.classList.toggle('hidden', flags.zones || flags.press);
  $('optPedals').textContent = 'PEDALS (TEST): ' + (flags.pedals ? 'ON' : 'OFF');
  $('kbHint').textContent = flags.pedals ? '← → steer · ↑ / SPACE gas · ↓ brake · P pause · M music' : '← → steer · ↑ / SPACE gas · ↓ brake · SHIFT / X turbo · P pause · M music';
  $('pMusic').textContent = 'MUSIC: ' + (settings.music ? 'ON' : 'OFF');
  $('best').textContent = 'BEST ' + String(best).padStart(7, '0');
  $('kbHint').classList.toggle('hidden', isTouch);
}

function bindUI() {
  const on = (id, fn) => $(id).addEventListener('click', (e) => {
    e.preventDefault();
    sound.init();
    sound.click();
    fn(e);
  });
  for (const b of document.querySelectorAll('[data-station]')) {
    b.addEventListener('click', () => {
      sound.init();
      settings.station = +b.dataset.station;
      store.set('station', settings.station);
      sound.startMusic(settings.station);
      syncSettingsUI();
    });
  }
  on('startBtn', requestStart);
  on('optMusic', () => setMusic(!settings.music));
  on('optPedals', () => { setPedals(!flags.pedals); syncSettingsUI(); });
  on('optSfx', () => {
    settings.sfx = !settings.sfx;
    store.set('sfx', settings.sfx);
    sound.setSfx(settings.sfx);
    syncSettingsUI();
  });
  on('pauseBtn', togglePause);
  on('pResume', togglePause);
  on('pRestart', startGame);
  on('pMusic', () => setMusic(!settings.music));
  on('pQuit', toTitle);
  on('rAgain', startGame);
  on('rTitle', toTitle);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (state === 'playing' || state === 'countdown') togglePause();
      if (sound.ctx) sound.ctx.suspend();
    } else {
      if (sound.ctx) sound.ctx.resume();
      keepAwake();
      checkForUpdate();
    }
  });
  window.addEventListener('pageshow', checkForUpdate);
  keepAwake();
  document.addEventListener('pointerdown', keepAwake, { passive: true });
  // iOS can interrupt audio (calls, Siri); resume on next touch.
  document.addEventListener('touchend', () => { if (sound.ctx && sound.ctx.state !== 'running') sound.ctx.resume(); }, { passive: true });
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('a2hs').classList.toggle('hidden', !(iOS && !standalone));
  for (const s of STATIONS.keys()) document.querySelector(`[data-station="${s}"]`).textContent = STATIONS[s].name;
}

// Where no permission prompt is needed, listen straight away; iOS asks on the first tap.
if (settings.tilt && !tiltNeedsPermission) enableTilt();
document.body.classList.toggle('touch', isTouch);
sound.musicOn = settings.music;
sound.sfxOn = settings.sfx;

// ---------------------------------------------------------------------------
// Main loop (fixed 60 Hz simulation, render every frame)
// ---------------------------------------------------------------------------
const STEP = 1 / 60;
let last = performance.now(), acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  render();
  postFrame(ctx, W, H, { speed: state === 'title' ? 0 : speed / MAX, boosting, cx: W / 2, cy });
  if (state !== 'title' && state !== 'results') updateHud();
  requestAnimationFrame(frame);
}

resize();
showBuild();
bindUI();
toTitle();
requestAnimationFrame(frame);

// expose for debugging/tests
window.__offrun = { get state() { return state; }, get cars() { return cars; }, get speed() { return speed; }, get position() { return position; }, get stages() { return stages; }, get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, get playerX() { return playerX; }, set playerX(v) { playerX = v; }, get turbo() { return turbo; }, get tilt() { return [tiltRaw, tiltSteer]; }, get horizon() { return [horizonAngle, horizonTarget, tiltListening, settings.tilt]; }, get wipeT() { return wipeT; }, segAt: (z) => findSegment(z), setRoad: (t) => { setRoad(0, segments.length, t, t); spawnTraffic(); }, setTheme: (t) => { for (const sg of segments) { sg.sprites.length = 0; sg.ta = sg.tb = t; } colorize(0, segments.length, t, t, 0, 1); decorate(0, segments.length, t, 1, 7); }, get pz() { return position + PLAYER_Z; }, set position(v) { position = v; } };

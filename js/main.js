import {
  THEMES, PYRAMID, getSprite, dropForkSigns, variantKey, playerSprites, PLAYER_WW, PLAYER_OVERSCAN, carModels, mipFor,
  makeLayer, drawSky, skyBase, rng, LAYER_W, LAYER_H,
} from './art.js?v=__BUILD__';
import { AudioSys, STATIONS } from './audio.js?v=__BUILD__';
import { STYLE, postFrame, RES } from './style.js?v=__BUILD__';

// The deploy workflow replaces the build placeholder with the commit SHA (here and in the
// asset URLs) so each deploy gets fresh URLs that no cache has seen.
const BUILD = '__BUILD__';
const BUILD_TIME = '__BUILD_TIME__'; // commit time (ISO 8601), stamped at deploy

// Just after a deploy the CDN can answer this build's URL with the previous build's script, which
// then runs against the new page's markup and breaks. A stale copy knows: the build in its own URL
// isn't the one stamped inside it. It drops itself from the offline cache, says so on the title
// screen and reloads, backing off and giving up after a few tries; it stops before running any of
// the game.
if (!BUILD.startsWith('__') && new URL(import.meta.url).searchParams.get('v') !== BUILD) {
  for (const el of document.querySelectorAll('.build')) el.textContent = 'UPDATING… TRY AGAIN IN A MINUTE';
  (async () => {
    try {
      for (const key of await caches.keys()) await (await caches.open(key)).delete(import.meta.url);
    } catch { /* no cache storage */ }
    let tries;
    try {
      tries = +sessionStorage.getItem('offrun-stale') || 0;
      sessionStorage.setItem('offrun-stale', tries + 1);
    } catch { tries = 3; /* no storage: don't risk a reload loop */ }
    if (tries < 3) setTimeout(() => location.reload(), 2000 * 2 ** tries);
  })();
  throw new Error(`stale script: build ${BUILD} on a page for ${new URL(import.meta.url).searchParams.get('v')}`);
}
try { sessionStorage.removeItem('offrun-stale'); } catch { /* no storage */ }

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
    // Fetch the new build's offline copy now. The browser would get round to it,
    // but a resumed home-screen app may not check for a while. Harmless mid-race.
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration().catch(() => null);
    if (reg) await reg.update().catch(() => {});
    if (state !== 'title' && state !== 'results') return; // never interrupt a race
    // Guard against a reload loop if the CDN briefly serves the old page.
    try {
      if (sessionStorage.getItem('offrun-reload') === build) return;
      sessionStorage.setItem('offrun-reload', build);
    } catch { /* storage unavailable */ }
    // A new URL sidesteps any cached copy of index.html.
    location.replace(`./?v=${encodeURIComponent(build)}`);
  } catch { /* offline: keep running the current build */ }
}

// The service worker keeps a copy of the game on the device so the home-screen
// app still launches with no network. Deployed builds only: in local dev it
// would serve stale files.
if ('serviceWorker' in navigator && !BUILD.startsWith('__')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* unsupported or blocked */ });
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
const TOP = MAX * 1.35;      // flat-out speed: MAX is the 100% mark on the speedo, gauges and effects
const PLEN = SEG * 0.7;     // player car length (z)
const RECOVERY_TIME = 0.75;
const COAST_TIME = 2.1;
const SIDESWIPE_SPEED = 0.9;
const BARRIER_H = 380;      // central barrier height (world units)
const BRAKE = MAX / 0.55;   // twice the old MAX / 1.1
const DECEL = MAX / 7;
const OFF_DECEL = MAX * 1.6;
const OFF_LIMIT = MAX * 0.15;
const SHOULDER = 0.3;       // drivable shoulder past the road edge (paved, gravel or dirt by road and region)
const SHOULDER_LIMIT = MAX * 0.2;
const SHOULDER_DECEL = MAX * 0.98;
const FAST_LANE = MAX * 0.55; // only drivers at least this quick settle in the fast (innermost) lane
const WALL = 8;             // segments: ordinary traffic never fills every lane within this distance
const SINGLE = 0.55;        // a 2-lane road (one lane each way) carries this share of the traffic for its lanes
const SPACING = 40;         // segments: on a single lane, cars start at least this far apart
const UNSEEN = 200;         // segments: past this the fog hides a car, so it can be dropped or held back unseen
const WARN = 180;           // segments: an oncoming driver who sees you in their lane this close flashes and honks
const CENTRIFUGAL = 0.26;
// Drift: the car carries its sideways momentum, and grip takes DRIFT x speed² seconds (speed 1 =
// MAX) to bring it into line with where it's pointed, so the faster you go, the more it slides.
const DRIFT = 0.14;
const SKID_SLIP = 1.4;      // sliding this fast (road units/s) across the way the car points, the tyres squeal...
const SMOKE_SLIP = 1.8;     // ...and smoke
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
const TIME_START = 60;
const TIME_BONUS = [0, 58, 56, 54, 52];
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
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('offrun.' + k, JSON.stringify(v));
    } catch { /* ignore */ }
  },
};
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', isTouch);
const settings = {
  station: store.get('station', 0),
  // Touch steering: 'tilt' (the phone's motion sensor) or 'buttons' (◀ ▶ on the left). Remembered.
  steer: store.get('steer', 'tilt') === 'buttons' ? 'buttons' : 'tilt',
  get tilt() { return isTouch && this.steer === 'tilt'; },
  music: store.get('music', true),
  sfx: store.get('sfx', true),
};
let best = store.get('best', 0);

// Developer / tester mode, kept secret: tap the OFF-RUN logo 5 times on the title screen, type DEV
// there, or open the page with ?dev. It stays on, on this device, until it's switched OFF
// (which puts every setting back to the normal game's). Its
// settings are remembered too. Runs that use any of them don't count towards the best score.
const DEV_DEFAULTS = { timer: true, traffic: true, start: TIME_START, bonus: TIME_BONUS, pct: 100, row: 0, col: 0, only: false };
const dev = (() => {
  const d = { unlocked: false, ...DEV_DEFAULTS, ...store.get('dev', {}) };
  d.bonus = TIME_BONUS.map((v, i) => (Number.isFinite(d.bonus?.[i]) ? d.bonus[i] : v));
  delete d.screens;  // the old switch between two HUDs, now gone
  return d;
})();
const devOn = (k) => dev.unlocked && dev[k];
const devOff = (k) => dev.unlocked && !dev[k];
const devStage1 = () => !dev.row && !dev.col;
// The timer's default: on from stage 1, off when the run starts at a later stage.
const devTimerDefault = () => devStage1();
function devCheats() {
  return dev.unlocked && (!dev.timer || !dev.traffic || dev.start !== TIME_START || dev.pct !== 100 || dev.only || !devStage1()
    || dev.bonus.some((v, i) => v !== TIME_BONUS[i]));
}
function saveDev() { store.set('dev', dev); }
// A start or checkpoint time as the run uses it: scaled by ALL TIMES (whole seconds).
const devTime = (v) => Math.round((v * dev.pct) / 100);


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
// Repeatable pseudo-random number in [0, 1) for item i (and feature k): road details stay put.
function hash(i, k = 0) {
  let x = Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul((k + 0x165667b1) | 0, 0x9e3779b1);
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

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
    // The asphalt is laid in slabs of uneven length, alternately a shade lighter and darker.
    const c8 = Math.floor(i / 8);
    const slab = i % 8 < 3 + Math.floor(hash(c8, 1) * 3) ? 0.3 * hash(c8, 2) : 0.7 + 0.3 * hash(c8, 3);
    s.road = mix3(mix3(A.rgb.road[0], A.rgb.road[1], slab), mix3(B.rgb.road[0], B.rgb.road[1], slab), t);
    s.rim = mix3(A.rgb.rim, B.rgb.rim, t);
    s.sheen = mix3(A.rgb.sheen, B.rgb.sheen, t);
    s.shA = lerp(A.sheen[0], B.sheen[0], t);
    s.shB = lerp(A.sheen[1], B.sheen[1], t);
    s.nt = (A.night ? 1 - t : 0) + (B.night ? t : 0);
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

// The start arch stands this far up the road, so it's seen whole from the grid.
const START_AT = 24;
// An arch spans the whole road and its shoulders, its towers standing just beyond them.
const archSpan = (seg) => (2 * seg.hw + seg.xw + 2 * (SHOULDER + 0.15)).toFixed(2);

function addSprite(i, key, offset) {
  const seg = segments[i];
  if (!seg) return;
  const side = offset < 0 ? -1 : 1;
  seg.sprites.push({ s: getSprite(key, side), offset, key });
}

// A sprite standing in the gore between the two branches of a fork, gf of the way across it.
const goreSprites = new Map();
function addGoreSprite(i, key, gf) {
  const seg = segments[i];
  if (!seg) return;
  if (!goreSprites.has(key)) goreSprites.set(key, { ...getSprite(key, 1), anchor: -0.5 });
  seg.sprites.push({ s: goreSprites.get(key), offset: 0, gf, key });
}

// Whether a sprite with this key stands on this side of the road within gap segments of i.
function spriteNear(i, key, side, gap) {
  for (let j = Math.max(0, i - gap); j <= i + gap && j < segments.length; j++) {
    if (segments[j].sprites.some((sp) => sp.key === key && Math.sign(sp.offset) === side)) return true;
  }
  return false;
}
// The biggest scenery stands only one every so many segments along each side of the road, so
// they don't crowd together: pylons are 60 m tall, and a windmill's sails are 25 m across.
const GAP = { pylon: 150, windmill: 90 };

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
      if (type === 'building') off = 1.0 + r() * 0.4; // their fronts 5 to 7 m back from the road
      else if (type === 'lamp') off = 1.12;
      else if (type.startsWith('billboard')) off = 1.3 + r() * 0.6;
      else if (type === 'pylon') off = 2.4 + r() * 0.6;
      else if (type === 'windmill') off = 1.9 + r() * 1.4;
      else off = 1.2 + r() * 2.2;
      const at = i + Math.floor(r() * 3), key = variantKey(type, r);
      if (GAP[type] && spriteNear(at, key, side, GAP[type])) continue;
      addSprite(at, key, side * off);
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
  if (st.first) addRoad(0, 60, 0, 0, 0);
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
  decorate(st.start + (st.first ? START_AT + 4 : 0), st.cp - leadin + 20, st.theme, 1, r() * 1e9);
  if (st.first) addSprite(START_AT, 'arch:START:' + archSpan(segments[START_AT]), 0);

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
    const gkey = `gantry:${L}:${R}:${frac.toFixed(3)}`;
    for (const i of [st.g0 - 90, st.g0 - 25]) segments[i].sprites.push({ s: getSprite(gkey), offset: 0, span: true, key: gkey });
    setupFork(st, r);
  } else {
    const bb = 'billboard:' + (T.night ? 'night' : 'day') + ':0'; // the game's own
    for (let i = st.cp - leadin + 10; i < st.cp - 10; i += 30) {
      addSprite(i, bb, -1.3);
      addSprite(i, bb, 1.3);
    }
  }
  if (!T.water) decorate(st.cp - leadin, st.cp, st.theme, 0.25, r() * 1e9);
  addSprite(st.cp, (final ? 'arch:GOAL:' : 'arch:CHECKPOINT:') + archSpan(segments[st.cp]), 0);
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
  // billboards, buildings and beach umbrellas don't stand on a traffic island
  const offIsland = (t) => t.startsWith('billboard') || t === 'building' || t === 'umbrella';
  for (let i = st.nose + 24; i < st.cut - 4; i += 3) {
    const gap = forkGap(st, i);
    if (gap < 2.4 || r() > T.density) continue;
    let x = r() * total, type = T.objects[0][0];
    for (const [t, w] of T.objects) if ((x -= w) <= 0) { type = t; break; }
    if (offIsland(type)) type = T.objects.find((o) => !offIsland(o[0]) && o[0] !== 'lamp')?.[0] || 'bush';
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
    for (const c of cars) if (c.state === 'wreck') c.offset += shiftAt(Math.floor(c.z / SEG));
    for (let i = Math.max(0, st.g0 - 60); i < st.cut; i++) {
      const s = segments[i];
      if (i < st.g0) s.sl = -c0;
      else if (i < st.nose) { s.sl = -c0; s.sr = forkGap(st, i) - c0; }
      else { s.sl = -forkGap(st, i); s.sr = 0; }
      updGeo(s);
    }
    const sh = (i) => (i <= st.nose ? 0 : ROAD_W * (forkSpread(st, i) - c0));
    for (let i = st.nose - 1; i <= st.nose + FK_SPREAD + 1; i++) segments[i].curve += sh(i + 2) - 2 * sh(i + 1) + sh(i);
    // the bend markings around there are worked out again for the new curves
    for (let i = st.nose - 80; i <= st.nose + FK_SPREAD + 40; i++) if (segments[i]) segments[i].np = undefined;
    playerX -= c0;
    for (const c of cars) if (c.state !== 'wreck') c.offset = fx(findSegment(c.z), c.bx);
  }
  sound.click();
}

// play: a run is starting (not the title screen's attract mode), so dev mode may start it at a
// later stage.
function resetTrack(play) {
  segments = [];
  dropForkSigns();
  trackSeed = Math.floor(Math.random() * 1e6);
  stages = [play && dev.unlocked ? newStage(dev.row, dev.col) : newStage(0, 0)];
  stages[0].first = true;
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
let sideV = 0; // sideways speed (road units/s)
let blockedByCar = false;
let timeLeft = TIME_START, score = 0, stageIdx = 0, stageTime = 0;
let oncomingBonusShown = false;
let stageTimes = [];
let devRun = false; // this run uses dev settings, so it doesn't count towards the best score
let countdown = 0, endTimer = 0, crashTimer = 0, shake = 0, flash = 0;
let recoveryTicks = 0, recoveryDrag = 0;
let cars = [];
let particles = [];
let bgOff = [0, 0];
let gear = 1, rpm = 0;
let lastBeep = 0;
let braking = false;
let rain = [];
let scrapeT = 0, pzPrev = 0;

function resetRun(play = false) {
  resetTrack(play);
  resetPedals();
  position = 0; speed = 0; playerX = 0; steerVal = 0; sideV = 0;
  blockedByCar = false;
  timeLeft = play && dev.unlocked ? devTime(dev.start) : TIME_START; score = 0; stageIdx = 0; stageTime = 0; stageTimes = [];
  oncomingBonusShown = false;
  devRun = play && devCheats();
  crashTimer = 0; shake = 0; particles = []; bgOff = [0, 0];
  recoveryTicks = 0; recoveryDrag = 0;
  wrongRun = null;
  const start = findSegment(PLAYER_Z);
  playerX = laneX(start, 1, play ? nSide(start, 1) - 1 : 0);
  pzPrev = PLAYER_Z;
  spawnTraffic(play);
}

// ---------------------------------------------------------------------------
// Traffic
// ---------------------------------------------------------------------------
// Traffic scales with the number of lanes, so a 2-lane road isn't as packed as a freeway. With
// only one lane each way it's lighter still: there's nowhere to go round a car but the oncoming lane.
function trafficCount() {
  if (devOff('traffic')) return 0;
  const st = stages[stageIdx] || stages[0];
  const seg = findSegment(position + PLAYER_Z + 150 * SEG);
  const k = seg.n + seg.nx === 1 ? SINGLE : 1;
  return Math.round(((3 + st.diff * 3) * (2 * seg.n + seg.nx) + 2) * 0.85 * k);
}
// Is (side) of this segment a single lane, so cars on it can only queue?
const single = (seg, side) => nSide(seg, side) === 1;

function makeCar(z, dir, reserveOuterLane = false) {
  const models = carModels();
  const m = models[Math.floor(Math.random() * models.length)];
  if (dir === undefined) dir = Math.random() < 0.42 ? -1 : 1;
  // Lorries and slow cars keep right (the outer lanes); quicker cars spread across, but only the
  // quickest drive in the fast lane (the innermost), so dawdlers don't hold everyone up there.
  const slow = m.truck || Math.random() < 0.35;
  let base = MAX * (m.truck ? 0.28 + Math.random() * 0.1 : slow ? 0.33 + Math.random() * 0.1 : 0.42 + Math.random() * 0.22);
  // Find a spot that's free and doesn't fill every lane; failing that, try further up the road.
  let seg = findSegment(z), lane = 0;
  for (let k = 0; k < 6 && z < (segments.length - 20) * SEG; k++, z += 2 * WALL * SEG) {
    seg = findSegment(z);
    // Where a fork's taper has cut off one side, only use the lanes that are there.
    const lanesOf = (d) => {
      // Leave the player's outer lane free for the launch.
      const count = nSide(seg, d) - (reserveOuterLane && d > 0 ? 1 : 0);
      return [...Array(count).keys()].filter((l) => laneOpen(seg, d, l, 0.6));
    };
    if (!lanesOf(dir).length) dir = -dir;
    const open = lanesOf(dir);
    if (!open.length) continue;
    const lanes = open.length > 1 && base < FAST_LANE ? open.filter((l) => l > 0) : open;
    const opts = slow ? [open[open.length - 1]] : shuffle(lanes);
    const ok = opts.find((l) => spotFree(seg, dir, l, z));
    lane = ok ?? opts[0];
    if (ok !== undefined) break;
  }
  // On a single lane, start no quicker than the next car ahead, so it doesn't catch up and queue.
  if (single(seg, dir)) {
    for (const o of cars) {
      const d = ((o.z - z) * dir) / SEG;
      if (o.state === 'drive' && o.dir === dir && o.side === dir && d > 0 && d < 150) base = Math.min(base, o.base);
    }
  }
  const spr = dir > 0 ? m.rear : m.front;
  return {
    z, zp: z, dir, side: dir, lane, home: lane, spr, w: (spr.ww / ROAD_W) * (m.truck ? 1 : CAR_SCALE), truck: !!m.truck,
    len: m.truck ? SEG * 1.6 : SEG * 0.5,
    speed: base, base, offset: laneX(seg, dir, lane), bx: laneB(seg, dir, lane),
    warn: 0, warnT: 0, hornCD: 0, hornP: 0.92 + Math.random() * 0.16,
    eager: Math.random() < 0.65, cool: 1 + Math.random() * 4, passT: 0, yieldT: Math.random() * 0.3, gaveWay: false,
    state: 'drive', kz: 0, vx: 0, rot: 0, vr: 0, fade: 1, scored: false, hitP: false, truckContact: false,
  };
}

function spawnTraffic(atStart = false) {
  cars = [];
  const n = trafficCount();
  // On the starting freeway, run the same random traffic spread back past the grid.
  const firstDistance = atStart && !single(findSegment(PLAYER_Z), 1) ? -300 : 40;
  for (let i = 0; i < n; i++) {
    const distance = firstDistance + (i * 520) / n + Math.random() * 20;
    const behind = distance < 0;
    // Cars behind the grid travel toward it in lanes that can pass the parked player.
    cars.push(makeCar(PLAYER_Z + distance * SEG, behind ? 1 : undefined, behind));
  }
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

// A spawn spot: nobody right there (on a single lane, nobody for a good way), and it leaves at
// least one lane open.
function spotFree(seg, side, lane, z) {
  const x = laneX(seg, side, lane), gap = (single(seg, side) ? SPACING : 4) * SEG;
  for (const o of cars) {
    if (o.state !== 'wreck' && Math.abs(o.offset - x) < 0.6 && Math.abs(o.z - z) < gap) return false;
  }
  return !wallWith(seg, side, lane, z);
}

// The player, as traffic sees it.
const me = { z: 0, offset: 0, dir: 1, speed: 0, state: 'drive', player: true };

// Is lane (side, lane) free from `back` to `fwd` segments around car c (measured along c's travel)?
function laneClear(c, seg, side, lane, back, fwd) {
  const x = laneX(seg, side, lane);
  for (const o of cars) {
    if (o === c || o.state === 'wreck' || Math.abs(o.offset - x) > 0.6) continue;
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
    if (o.state === 'wreck' || (o.state === 'drive' && o.dir === c.dir) || Math.abs(o.offset - x) > 0.6) continue;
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

function updateCoastingCar(c, dt) {
  if (c.speed <= 0) return;
  const coastTime = Math.min(dt, c.speed / c.coastDecel);
  const nextSpeed = Math.max(0, c.speed - c.coastDecel * dt);
  const z = c.z + (c.speed + nextSpeed) * 0.5 * coastTime;
  const seg = findSegment(z);
  if (c.lane >= nSide(seg, c.side) || !laneOpen(seg, c.side, c.lane, c.w / 2 + Math.abs(c.coastOffset))) {
    c.speed = 0;
    return;
  }
  c.z = z;
  c.speed = nextSpeed;
  c.bx = laneB(seg, c.side, c.lane) + c.coastOffset;
  c.offset = fx(seg, c.bx);
}

function resolveCoastingCollisions(coasters, dt) {
  const contacts = new Map();
  for (const { car, speed: entrySpeed } of coasters) {
    if (car.z <= car.zp) continue;
    let first = null;
    let contact = 1;
    for (const target of cars) {
      if (target === car || target.state === 'wreck' || target.fade <= 0 || contacts.get(target) === car) continue;
      const before = target.zp - car.zp;
      const after = target.z - car.z;
      if (before <= -target.len) continue; // A car approaching from behind isn't being struck.
      const longitudinal = sweepWindow(before, after, -target.len, car.len);
      if (!longitudinal || longitudinal[0] >= contact) continue;
      const width = hitHalfWidth(car.w, target);
      const lateral = sweepWindow(target.offsetp - car.offsetp, target.offset - car.offset, -width, width);
      if (!lateral) continue;
      const entry = Math.max(longitudinal[0], lateral[0]);
      if (entry >= Math.min(contact, longitudinal[1], lateral[1])) continue;
      first = target;
      contact = entry;
    }
    if (!first) continue;
    contacts.set(car, first);

    const relativeZ = first.zp - car.zp;
    const impactSpeed = Math.max(car.speed, entrySpeed - car.coastDecel * dt * contact);
    const impact = trafficImpact(first, relativeZ, car.len, impactSpeed - first.speed);
    const alongside = relativeZ < car.len && Math.abs(first.offsetp - car.offsetp) >= hitHalfWidth(car.w, first);
    if (impact === 'sideswipe' || (impact === 'block' && (relativeZ <= 0 || alongside))) {
      separateCoastingCar(car, first);
      if (impact === 'sideswipe') car.speed *= SIDESWIPE_SPEED;
      continue;
    }

    car.z = lerp(car.zp, car.z, contact);
    if (impact === 'block') {
      car.z = Math.min(car.z, first.z - car.len);
      car.speed = Math.min(car.speed, first.speed);
    } else if (impact === 'rear-end') {
      first.z = Math.max(car.z + car.len, lerp(first.zp, first.z, contact));
      car.speed = Math.min(car.speed, rearEndSpeed(impactSpeed, first));
      startCoasting(first, impactSpeed);
    } else {
      car.speed = Math.min(car.speed, wipeoutSpeed(impactSpeed, first));
      if (first.truck) {
        // An oncoming lorry keeps moving through the contact point. Clear its path sideways.
        if (first.dir < 0 || relativeZ < car.len) separateCoastingCar(car, first);
        else car.z = Math.min(car.z, first.z - car.len);
      } else {
        first.z = lerp(first.zp, first.z, contact);
        wreckCar(first, impactSpeed);
      }
    }
  }
}

function separateCoastingCar(car, target) {
  const side = car.offsetp < target.offsetp ? -1 : 1;
  const x = target.offset + side * (hitHalfWidth(car.w, target) + 1e-6);
  const seg = findSegment(car.z);
  car.bx += x - fx(seg, car.bx);
  car.coastOffset = car.bx - laneB(seg, car.side, car.lane);
  car.offset = x;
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

function updateCars(dt, rearEnded) {
  const pz = position + PLAYER_Z;
  me.z = pz; me.offset = playerX; me.speed = speed;
  const trackEnd = segments.length * SEG;
  const want = trafficCount();
  while (cars.length < want) cars.push(makeCar(pz + (DRAW - 10 + Math.random() * 100) * SEG));
  let extra = cars.length - want;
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
  const coasters = [];
  for (const c of cars) {
    c.zp = c.z;
    c.offsetp = c.offset;
    if (c.state === 'coast') {
      if (c !== rearEnded && c.speed > 0) {
        coasters.push({ car: c, speed: c.speed });
        updateCoastingCar(c, dt);
      }
    } else if (c.state === 'wreck') {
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
        if (o === c || o.state === 'wreck' || o.fade <= 0 || Math.abs(o.offset - c.offset) > 0.55) return;
        const d = (o.z - c.z) * c.dir;
        if (d <= 0) return;
        if (o.dir === c.dir || o.state === 'coast') { if (d < leadD) { lead = o; leadD = d; } } else threat = Math.min(threat, d);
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
      // Stuck behind a slower car on a single lane, out of your sight: settle in behind it and let
      // the gap open up, so the road ahead doesn't fill with queues.
      const unseen = c.z - me.z > UNSEEN * SEG || c.z < me.z - 5 * SEG;
      if (blocked && lead.state === 'drive' && !passing && !lead.player && unseen && single(seg, c.side)) c.base = Math.min(c.base, lead.base * 0.9);
      if (blocked) {
        const leadSpeed = lead.dir === c.dir ? lead.speed : 0;
        target = Math.min(target, leadSpeed * (leadD < 4 * SEG ? 0.85 : 1));
        if (c.cool <= 0 && !lead.player && c.base > leadSpeed * 1.08) tryOvertake(c, seg, ahead);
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
      if (lead?.state === 'coast') c.speed = Math.min(c.speed, Math.max(0, leadD - c.len - lead.len) / dt);
      c.z += c.dir * c.speed * dt;
      c.cool -= dt;
      // You've got past (or dropped well back): it's free to change lanes as it likes again.
      if (c.gaveWay && ((c.z - me.z) * c.dir < -2 * SEG || (c.z - me.z) * c.dir > 200 * SEG)) c.gaveWay = false;
      // Steer in layout space, so cars follow their branch of a fork without lagging behind it.
      const tx = laneB(seg, c.side, c.lane) + c.flinch;
      c.bx += clamp(tx - c.bx, -0.85 * dt, 0.85 * dt);
      const ns = findSegment(c.z);
      c.offset = fx(ns, c.bx);
    }
  }
  // Compare both vehicles' movement before fading or recycling any traffic.
  if (coasters.length) resolveCoastingCollisions(coasters, dt);
  for (const c of cars) {
    if (c.state !== 'wreck') {
      // A lane closing at a fork's taper: the car fades out as the edge closes in (it took the other road).
      const ns = findSegment(c.z);
      c.fade = 1;
      if (ns.keep) {
        const room = Math.min(c.offset - ns.el, ns.er - c.offset);
        c.fade = clamp((room - 0.05) / 0.5, 0, 1);
      }
    }
    const rel = c.z - pz;
    // Cars approaching from before the first segment can still catch the player at the start.
    const enteringCourse = c.state === 'drive' && c.dir > 0 && c.z < 0;
    const gone = (!enteringCourse && rel < (c.state === 'drive' ? -40 : -20) * SEG) || rel > 650 * SEG || c.fade <= 0;
    // When the road narrows, the extra cars go as soon as they're out of sight (behind you or in
    // the fog), instead of all squeezing into what lanes are left.
    if (!enteringCourse && (gone || rel > UNSEEN * SEG || rel < -10 * SEG) && extra > 0) {
      c.remove = true; extra--; // too many for this road: drop it while it's out of sight
    } else if (gone || c.z > trackEnd - SEG * 5) {
      Object.assign(c, makeCar(pz + (DRAW - 10 + Math.random() * 120) * SEG));
      if (c.z > trackEnd - SEG * 5) c.z = c.zp = pz - 60 * SEG; // park behind until track grows
    }
  }
  if (cars.some((c) => c.remove)) cars = cars.filter((c) => !c.remove);
  warnPlayer(dt, pz);
}

// Oncoming drivers who find you in their lane flash their headlights and lean on the horn: short
// double flashes and toots while you're a way off, one long blast when you're close. Only the
// nearest honks, so a queue of them doesn't drown everything out.
function warnPlayer(dt, pz) {
  let near = null, nearD = Infinity;
  for (const c of cars) {
    c.hornCD -= dt;
    const d = (c.z - pz) / SEG;
    const seen = state === 'playing' && crashTimer <= 0 && c.state === 'drive' && c.dir < 0 && c.fade > 0.5 &&
      d > 1.5 && d < WARN && Math.abs(c.offset - playerX) < LANE * 0.6;
    if (seen) {
      c.warn = 0.6; // keeps it up a moment after you've moved over
      if (d < nearD) { near = c; nearD = d; }
    }
    if (c.warn > 0) { c.warn -= dt; c.warnT += dt; } else c.warnT = 0;
  }
  if (near && near.hornCD <= 0) {
    const dur = nearD < 60 ? 0.8 : 0.22;
    sound.horn(dur, clamp(1.1 - nearD / WARN, 0.2, 1), near.hornP, near.truck);
    near.hornCD = dur + (nearD < 60 ? 0.05 : 0.14);
  }
}
// Headlights flashing: two quick flashes, then a pause.
const flashing = (c) => c.warn > 0 && c.warnT % 0.8 < 0.36 && c.warnT % 0.18 < 0.11;

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = {};
const touch = { gas: 0, brake: 0, left: 0, right: 0 };
let tiltSteer = 0, tiltRaw = 0, tiltListening = false;
// Screen roll relative to gravity (radians, + = device rolled left) and the smoothed value the
// renderer counter-rotates by so the road stays level with the real horizon.
let horizonTarget = 0, horizonAngle = 0;

addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  devKey(e.code);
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
// Touch pedals: round GAS and BRAKE buttons stacked in the bottom-right corner, BRAKE under GAS.
// With button steering, round LEFT and RIGHT buttons sit side by side in the bottom-left corner
// (hidden, so ignored, with tilt steering). A thumb on a button presses it fully; lift off and it
// lets go. A touch counts within a little way of the button's edge.
const PBTNS = [['pGas', 'gas'], ['pBrake', 'brake'], ['pLeft', 'left'], ['pRight', 'right']];
function showPress(id, v) {
  const el = $(id);
  el.style.setProperty('--v', v);
  el.classList.toggle('on', v > 0);
}
function readPress(e) {
  e.preventDefault();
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
function resetPedals() {
  touch.gas = touch.brake = touch.left = touch.right = 0;
  for (const [id] of PBTNS) showPress(id, 0);
}
for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) controls.addEventListener(ev, readPress, { passive: false });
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
  } catch {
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
  // gas and brake run 0..1 (every input presses fully today; the speed model takes part throttle)
  let steer = 0, gas = 0, brake = 0;
  if (keys.ArrowLeft || keys.KeyA) steer -= 1;
  if (keys.ArrowRight || keys.KeyD) steer += 1;
  if (keys.ArrowUp || keys.KeyW || keys.Space) gas = 1;
  if (keys.ArrowDown || keys.KeyS) brake = 1;
  gas = Math.max(gas, +touch.gas);
  brake = Math.max(brake, +touch.brake);
  if (settings.tilt) steer += tiltSteer;
  else steer += touch.right - touch.left;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    if (Math.abs(p.axes[0]) > 0.15) steer += p.axes[0];
    if (p.buttons[14] && p.buttons[14].pressed) steer -= 1;
    if (p.buttons[15] && p.buttons[15].pressed) steer += 1;
    if ((p.buttons[0] && p.buttons[0].pressed) || (p.buttons[7] && p.buttons[7].value > 0.2)) gas = 1;
    if ((p.buttons[1] && p.buttons[1].pressed) || (p.buttons[6] && p.buttons[6].value > 0.2)) brake = 1;
  }
  return { steer: clamp(steer, -1, 1), gas, brake };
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
  let { steer, gas, brake } = inp;
  gas = +gas; brake = +brake;

  if (state === 'title') {
    // attract mode: auto-drive in the right-hand lane
    const seg = findSegment(position + PLAYER_Z);
    steer = clamp((laneX(seg, 1, seg.n - 1) - playerX) * 2 + seg.curve * 0.5, -1, 1);
    gas = speed < MAX * 0.6 ? 1 : 0;
    brake = 0;
    if (position > Math.min(segments.length - DRAW - 50, stages[0].nose - 30) * SEG) { position = 0; playerX = laneX(segments[0], 1, 0); sideV = 0; spawnTraffic(); }
  } else if (state === 'countdown') {
    countdown -= dt;
    const n = Math.ceil(countdown);
    if (n < lastBeep && n >= 0) {
      lastBeep = n;
      if (n > 0) { sound.beep(false); showMsg(String(n), 900, 'amber'); } else { sound.beep(true); showMsg('GO!', 900); }
    }
    updateCars(dt);
    if (countdown <= 0) state = 'playing';
    rpm = lerp(rpm, 0.15 + 0.75 * gas, dt * 4);
    sound.engine(rpm, gas, true);
    return;
  } else if (state === 'timeup' || state === 'goal') {
    gas = 0;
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
    steer = 0;
    if (crashTimer <= 0) {
      const s0 = findSegment(position + PLAYER_Z);
      playerX = intoRoad(s0, playerX, 0.3);
      sideV = 0;
    }
  }
  const recovering = recoveryTicks > 0;
  if (recovering) {
    recoveryTicks--;
    gas = 0;
  }
  const seg = findSegment(position + PLAYER_Z);
  const approachSpeed = speed;
  const sp = approachSpeed / MAX;
  // Keep enough steering response to pull out from behind a stopped car.
  const turn = 2 * clamp(sp, blockedByCar ? 0.15 : 0, 1.1);
  blockedByCar = false;

  // smooth digital steering
  const rate = steer === 0 ? 10 : 7;
  steerVal += clamp(steer - steerVal, -rate * dt, rate * dt);

  const startZ = position, startX = playerX;
  position = Math.min(position + speed * dt, (segments.length - DRAW) * SEG);
  // Steering points the car and a bend pushes it outward, but the car keeps its sideways momentum:
  // the faster you go, the longer it takes to answer the wheel and the further it slides on.
  const aimV = turn * steerVal * 1.05 * (LANE / 0.7);
  const wantV = aimV - turn * sp * seg.curve * CENTRIFUGAL;
  sideV += (wantV - sideV) * (1 - Math.exp(-dt / Math.max(0.001, DRIFT * sp * sp)));
  playerX += sideV * dt;
  const slip = Math.abs(sideV - aimV); // how fast it's sliding across the way it points

  const speedBeforeForces = speed;
  const accel = MAX * (0.34 - 0.24 * Math.min(sp, 1)) * 2.4;
  // Gas and brake can both be on; the brake always wins, at full strength, whatever the gas.
  // Part throttle pulls less hard and settles at a lower speed; flat out is unchanged.
  if (brake > 0) speed -= BRAKE * brake * dt;
  else if (gas > 0 && speed < TOP * gas) speed += accel * (0.35 + 0.65 * gas) * dt;
  else speed -= (recovering ? recoveryDrag : DECEL) * dt;
  braking = brake > 0.05 && speed > 0;

  // slope: lose a little speed uphill, gain downhill
  const slope = (seg.p2.world.y - seg.p1.world.y) / SEG;
  speed -= slope * MAX * 0.12 * dt;
  if (recovering) speed = Math.min(speed, speedBeforeForces);

  // Carry entry speed onto rough surfaces, then shed it even under full throttle or downhill.
  const edge = offRoad(seg, playerX);
  const offroad = edge > SHOULDER;
  const shoulder = edge > 0 && !offroad;
  if (edge > 0) {
    const limit = offroad ? OFF_LIMIT : SHOULDER_LIMIT;
    const decel = offroad ? OFF_DECEL : SHOULDER_DECEL;
    speed = Math.min(speed, Math.max(limit, speedBeforeForces - decel * dt));
  }
  if (shoulder) shake = Math.max(shake, 1.2 * sp);
  if (offroad && speed > 400) {
    shake = Math.max(shake, 2 * sp);
    if (Math.random() < 0.6) spawnDust();
  }
  // roadside (and gore) collisions
  for (const s of seg.sprites) {
    if (!s.s.cw || s.span || (s.gf !== undefined && !hasGore(seg))) continue;
    const sw = (s.s.ww / ROAD_W) * s.s.cw;
    // what you'd hit is in the middle of the sprite unless it says otherwise (hx)
    const sx = sprX(seg, s) + (s.s.anchor + (s.s.hx ?? 0.5)) * (s.s.ww / ROAD_W);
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
      sideV = 0;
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
      if (sideV * sd < 0) sideV = 0;
      scrape(-sd);
    }
  }
  // guardrails along the gore between a fork's branches (you can use its shoulders, not cross it)
  if (seg.rail && hasGore(seg)) {
    const a = seg.g0 + SHOULDER - PLAYER_W * 0.5, b = seg.g1 - SHOULDER + PLAYER_W * 0.5;
    if (a < b && playerX > a && playerX < b) {
      const left = playerX < (seg.g0 + seg.g1) / 2;
      playerX = left ? a : b;
      if (left ? sideV > 0 : sideV < 0) sideV = 0;
      scrape(left ? 1 : -1);
    }
  }

  // traffic collisions (swept, so fast closing speeds can't tunnel through)
  const pz = position + PLAYER_Z;
  let rearEnded;
  if (state !== 'title') {
    for (const c of cars) {
      if (c.state === 'wreck' || c.fade <= 0) continue;
      const relNow = c.z - pz, relPrev = c.zp - pzPrev;
      const gap = hitGap(c);
      const hit = gap < 0 && sweepWindow(relPrev, relNow, -c.len, PLEN) !== null;
      if (c.state === 'coast') {
        const atBumper = Math.abs(relNow - PLEN) < 1e-6 && gap < 0;
        if (!hit && !atBumper) continue;
        if (relPrev >= PLEN || (relPrev > 0 && hitGap(c, startX) < 0)) {
          position = Math.max(0, Math.min(position, c.z - PLEN - PLAYER_Z));
          speed = Math.min(speed, c.speed);
          blockedByCar = true;
        } else {
          // Already beside it: keep the player on the side they steered in from.
          playerX = c.offset + (startX < c.offset ? -1 : 1) * (PLAYER_W + c.w) * 0.4;
          sideV = 0;
        }
        break;
      }
      if (!hit && relPrev > 0 && relNow <= 0) {
        // Overtook a car going our way: points (once per car).
        if (c.dir > 0 && !c.scored && Math.abs(c.offset - playerX) < 3) {
          overtake(c, seg, gap);
        }
        if (c.dir < 0 && Math.abs(c.offset - playerX) < 1.2) sound.swish();
        // Threaded past it with paint to spare: near miss.
        if (gap >= 0 && gap < NEAR) nearMiss(c);
      }
      if (c.truck) {
        const alreadyTouching = c.truckContact;
        c.truckContact = hit;
        if (alreadyTouching) continue;
      }
      if (!hit) continue;
      const impact = trafficImpact(c, relPrev, PLEN, approachSpeed - c.speed);
      if (impact === 'wipeout') { wipeout(c, approachSpeed); break; }
      if (impact === 'rear-end') {
        // Stop at contact without moving back past the start of this step.
        position = Math.min(position, Math.max(startZ, c.z - PLEN - PLAYER_Z));
        rearEnd(c, approachSpeed);
        rearEnded = c;
        break;
      }
      // side-swipe: bounce apart
      crashPenalty(c);
      const away = playerX < c.offset ? -1 : 1;
      playerX += away * 0.06;
      if (sideV * away < 0) sideV = 0;
      speed *= SIDESWIPE_SPEED;
      if (scrapeT <= 0) { sound.bump(); scrapeT = 0.3; shake = 4; }
    }
  }
  pzPrev = position + PLAYER_Z;
  hitCool = Math.max(0, hitCool - dt);
  nearT = Math.max(0, nearT - dt);

  const xIn = clamp(playerX, seg.el - 2, seg.er + 2);
  if (xIn !== playerX) { playerX = xIn; sideV = 0; }
  speed = clamp(speed, 0, TOP);

  updateCars(dt, rearEnded);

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
  sound.engine(rpm, recoveryTicks > 0 ? 0 : gas, audible);
  // The tyres squeal as the car slides, louder the harder it slides.
  const skidAmt = clamp((slip - SKID_SLIP) / SKID_SLIP, 0, 1);
  sound.skid(audible && !offroad ? skidAmt * s2 : 0);
  if (!offroad && crashTimer <= 0 && s2 > 0.5 && slip > SMOKE_SLIP) tyreSmoke((slip - SMOKE_SLIP) / 1.2, Math.sign(sideV));
  sound.rumble(audible && edge > 0 ? s2 * (offroad ? 1 : 0.5) : 0);

  if (playing) {
    stageTime += dt;
    const playerSeg = findSegment(position + PLAYER_Z);
    const inOncomingLane = playerX >= playerSeg.el && playerX < playerSeg.sl - playerSeg.med;
    score += speed * dt * 0.012 * (inOncomingLane ? 2 : 1);
    trackWrongRun(playerSeg);
    if (!inOncomingLane) oncomingBonusShown = false;
    else if (!oncomingBonusShown) oncomingBonusShown = callout('ONCOMING LANE x2', 'good', -1);
    if (!devOff('timer')) timeLeft -= dt;
    if (devOff('timer')) { /* the clock is stopped */ } else if (timeLeft <= 10 && Math.ceil(timeLeft) !== Math.ceil(timeLeft + dt)) sound.tick();
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = 'timeup';
      endTimer = 0;
      showMsg('TIME UP', 3000, 'red');
      sound.beep(false);
      controls.classList.remove('active');
    }
    if (state === 'playing') checkProgress();
  }

  // particles
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt;
    if (p.gr) p.r += p.gr * dt;
  }
  particles = particles.filter((p) => p.life > 0);
  // a touch of shake at the very top end
  if (state !== 'title' && speed > MAX * 0.9) shake = Math.max(shake, (speed / MAX - 0.9) * 4);
  shake = Math.max(0, shake - dt * 20);
  flash = Math.max(0, flash - dt * 2);
}

// A rear-ended car picks up speed from the impact and rolls with its engine off.
function startCoasting(c, impactSpeed) {
  const seg = findSegment(c.z);
  c.side = Math.sign(c.bx) || c.side;
  c.lane = clamp(Math.floor((Math.abs(c.bx) - seg.med) / LANE), 0, nSide(seg, c.side) - 1);
  const room = Math.max(0, (LANE - c.w) / 2);
  c.coastOffset = clamp(c.bx - laneB(seg, c.side, c.lane), -room, room);
  c.speed = lerp(c.speed, impactSpeed, 0.65);
  c.coastDecel = c.speed / COAST_TIME;
  c.state = 'coast';
  c.warn = 0;
}

function rearEnd(c, impactSpeed) {
  crashPenalty(c);
  startRecovery(rearEndSpeed(impactSpeed, c));
  sound.bump();
  sound.crash();
  shake = 10;
  sparks(12);
  c.z = Math.max(c.z, position + PLAYER_Z + PLEN);
  startCoasting(c, impactSpeed);
}

function trafficImpact(target, relativeZ, strikerLength, closingSpeed) {
  if (target.state === 'coast') return 'block';
  // Lorries don't give, regardless of direction.
  if (target.dir < 0 || target.truck) return 'wipeout';
  if (relativeZ > strikerLength * 0.4 && closingSpeed > 0) return 'rear-end';
  return 'sideswipe';
}

// Portion of the tick spent inside an open interval, or null when the paths don't overlap.
function sweepWindow(start, end, min, max) {
  if (Math.max(start, end) <= min || Math.min(start, end) >= max) return null;
  if (start === end) return [0, 1];
  const enter = (min - start) / (end - start);
  const exit = (max - start) / (end - start);
  return [Math.max(0, Math.min(enter, exit)), Math.min(1, Math.max(enter, exit))];
}

// Sideways clearance between the player's and a car's hitboxes (negative = touching).
// Hitboxes are 80% of the sprite width, except lorries, which are solid all the way across.
const hitHalfWidth = (width, c) => width * 0.4 + c.w * (c.truck ? 0.5 : 0.4);
const hitGap = (c, x = playerX) => Math.abs(c.offset - x) - hitHalfWidth(PLAYER_W, c);

const PTS_PASS = 100, PTS_UNDERTAKE = 100, PTS_HIT = -1000;
// Wrong-way run: get to the end of a stretch of divided road (a central reservation) driving
// on the oncoming side of it, without hitting a vehicle. Scores per segment of it you drove the
// wrong way; short stretches don't count.
const PTS_WRONG_SEG = 10, WRONG_MIN = 150;
let wrongRun = null; // { from: start segment, clean } while on the wrong side of a reservation
// On the oncoming carriageway, beyond a central reservation.
const wrongSide = (seg) => seg.barrier && seg.el < seg.sl - seg.med && playerX < seg.sl;
function trackWrongRun(seg) {
  const at = Math.floor((position + PLAYER_Z) / SEG);
  if (seg.barrier) {
    if (wrongSide(seg)) { if (!wrongRun) wrongRun = { from: at, clean: true }; }
    else wrongRun = null;
    return;
  }
  if (!wrongRun) return;
  const len = at - wrongRun.from;
  if (wrongRun.clean && len >= WRONG_MIN) {
    const pts = Math.round((len * PTS_WRONG_SEG) / 100) * 100;
    score += pts;
    sound.beep(true);
    callout(`WRONG WAY RUN +${pts}`, 'good', 3);
  }
  wrongRun = null;
}
let nearT = 0, nearChain = 0;
let popAt = -1e9, popPri = 0, hitCool = 0;
// Score callout. Returns false when a higher-priority callout takes precedence.
function callout(text, cls, pri) {
  const now = performance.now();
  if (now - popAt < 700 && pri < popPri) return false;
  popAt = now; popPri = pri;
  const el = $('near');
  // the chain multiplier goes on a lit chip and the points glow (the text is the game's own)
  el.innerHTML = text.replace(/ (x\d+)/, ' <i>$1</i>').replace(/ ([+-]\d+s?)$/, ' <b>$1</b>');
  el.className = cls;
  void el.offsetWidth;
  el.classList.add('pop');
  return true;
}

// Near misses: points, more for oncoming cars and lorries, chained if you keep it up.
const NEAR = 0.06;      // hitbox clearance (road units) that counts as a near miss: paint-swapping close
function nearMiss(c) {
  if (state !== 'playing') return;
  const big = c.dir < 0 || c.truck;
  nearChain = nearT > 0 ? Math.min(nearChain + 1, 9) : 1;
  nearT = 2.5;
  const pts = (big ? 1000 : 500) * nearChain;
  score += pts;
  sound.swish();
  callout(`NEAR MISS${nearChain > 1 ? ' x' + nearChain : ''} +${pts}`, '', 1);
}

function overtake(c, seg, gap) {
  c.scored = true;
  if (state !== 'playing') return;
  score += PTS_PASS;
  const acrossFork = hasGore(seg) && c.offset <= seg.g0 && playerX >= seg.g1;
  if (playerX > c.offset && gap >= 0 && !c.hitP && !acrossFork) {
    score += PTS_UNDERTAKE;
    callout(`UNDERTAKE +${PTS_UNDERTAKE}`, 'good', 0);
  }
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
  if (c && wrongRun) wrongRun.clean = false;
  callout(`CRASH ${PTS_HIT}`, 'bad', 2);
}
const fmtScore = (v) => (v < 0 ? '-' : '') + String(Math.abs(Math.trunc(v))).padStart(7, '0');

const recoverySpeed = (impactSpeed, cap) => Math.min(impactSpeed * 0.01, cap);
const rearEndSpeed = (impactSpeed, c) => recoverySpeed(impactSpeed, c.speed * 0.35);
const wipeoutSpeed = (impactSpeed, c) => recoverySpeed(impactSpeed, c.dir > 0 ? c.speed * 0.3 : Infinity);

function startRecovery(cap) {
  speed = clamp(speed, 0, cap);
  recoveryTicks = Math.round(RECOVERY_TIME / STEP);
  recoveryDrag = speed / (2 * RECOVERY_TIME);
}

function wreckCar(c, impactSpeed) {
  c.state = 'wreck';
  c.warn = 0;
  c.kz = impactSpeed * 0.25;
  c.vx = -(1.4 + Math.random());
  c.vr = 5 + Math.random() * 3;
}

// A head-on hit or lorry impact leaves the player barely moving.
function wipeout(c, impactSpeed) {
  crashPenalty(c);
  sound.crash();
  sparks(30);
  sideV = 0;
  if (!c.truck) wreckCar(c, impactSpeed);
  startRecovery(wipeoutSpeed(impactSpeed, c));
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
    // dev mode can end the run at the first stage's checkpoint (THIS STAGE ONLY)
    const clear = !final && devOn('only');
    if (final || clear) {
      state = 'goal';
      endTimer = 0;
      score += Math.floor(timeLeft) * 2000;
      sound.fanfare();
      showMsg(clear ? 'STAGE CLEAR' : 'GOAL!', 4000, 'pink');
      controls.classList.remove('active');
      confetti();
    } else {
      stageIdx++;
      const next = stages[stageIdx];
      const bonus = dev.unlocked ? devTime(dev.bonus[next.row]) : TIME_BONUS[next.row];
      timeLeft += bonus;
      stageTime = 0;
      sound.checkpoint();
      flash = 0.6;
      showMsg(devOff('timer') ? 'CHECKPOINT' : `CHECKPOINT +${bonus}s`, 2200, 'amber');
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
// Tyre smoke: puffs off both rear tyres while the car slides, more the harder it slides (amt, 0-1).
// They swell and fade, drifting away from the way the car slides (dir), and are drawn over the car.
const TYRE_SMOKE = ['#f2eff5', '#d9d4e0', '#bdb6c8'];
function tyreSmoke(amt, dir) {
  for (const side of [-1, 1]) {
    if (Math.random() > Math.min(1, amt) * 0.8) continue;
    particles.push({ x: W / 2 + side * xk * (0.36 + Math.random() * 0.06), y: cy + yk - 4 - Math.random() * 10,
      vx: side * (30 + Math.random() * 50) - dir * (60 + Math.random() * 60), vy: -30 - Math.random() * 40, g: -20,
      life: 0.6, max: 0.6, c: TYRE_SMOKE[Math.floor(Math.random() * TYRE_SMOKE.length)], r: 8 + Math.random() * 6, gr: 40, a: 0.7, front: true });
  }
}
function sparks(n, side = 0) {
  for (let i = 0; i < n; i++)
    particles.push({ x: W / 2 + (side ? side * xk * 0.22 : (Math.random() - 0.5) * xk * 0.5), y: cy + yk - 20, vx: (side ? side * 150 : 0) + (Math.random() - 0.5) * 400, vy: -100 - Math.random() * 250, g: 600, life: 0.6, max: 0.6, c: Math.random() < 0.5 ? '#ffe066' : '#ff8c42', r: 2 });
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
    layerCache.set(k, makeLayer(which ? T.near : T.far, theme * 13 + which * 101 + 5, T, which === 1));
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

function project(p, camX, camY, camZ) {
  p.camera.x = -camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  const s = (p.screen.scale = CAM_DEPTH / p.camera.z);
  p.screen.x = W / 2 + s * p.camera.x * xk;
  p.screen.y = cy - s * p.camera.y * yk;
  p.screen.u = s * ROAD_W * xk; // pixels per road unit
}

// ---------------------------------------------------------------------------
// Road surface
// ---------------------------------------------------------------------------
// Drawn like the CG road of a Japanese street-racing anime and finished to match the player car:
// flat paint tones, a sky reflection fading in on the far asphalt, ink edges, rim light on concrete
// and steel, cool shade on faces turned away. The details are Japanese: crisp white paint with
// long dashes, an orange no-passing centre line through the bends of 2-lane roads, arrow-feather
// chevrons before the sharp ones, concrete gutters and curbs, white guardrails with amber
// reflectors, and asphalt that's been patched, sealed and marked by tyres.
const YELLOW = [250, 170, 34];    // Japanese road-marking orange-yellow (no passing, no crossing)
const SH_W = 0.32;                // shoulder strip as drawn (road units)
const RAIL_H = 170;               // gore guardrail height (world units)
const DASH = 12, DASH_ON = 5;     // lane dashes: 5 segments painted, 7 bare
const GUTTER = 0.075;             // concrete gutter along the edge of smaller roads (road units)
const CURB = 0.055;               // town curb (road units)
const SHEEN = [12, 24, 40, 80];   // the far asphalt's sky reflection fades in between these, and more between these (segments)
const BEND = 2.6;                 // a bend this sharp gets slow-down chevrons before it...
const NO_PASS = 1.8;              // ...and on a 2-lane road, this sharp a no-passing centre line
const CHEVRONS = [4, 11, 19, 28, 38, 49]; // segments before a sharp bend: they close up toward it
const CHEV_L = 4;                 // each chevron bar is this many segments long
const DETAIL = 80;                // fine details fade out by here (segments)...
const EDGE = 130;                 // ...and gutters and curbs by here, deep in the fog
const CONCRETE = [212, 208, 200], STEEL = [236, 238, 244], DARK = [16, 14, 24], AMBER = [255, 170, 40];
const INK = STYLE.ink;
// Cool cel shadow on faces turned away from the light (k = strength): blue-grey, so concrete and
// steel in shade don't turn purple.
const cool = (c, k = 1) => [c[0] * (1 - 0.36 * k), c[1] * (1 - 0.34 * k), c[2] * (1 - 0.18 * k) + 10 * k];
// How strongly the asphalt d segments ahead reflects the sky: fading in smoothly to the region's
// first strength between SHEEN[0] and SHEEN[1], then to its full strength between SHEEN[2] and
// SHEEN[3].
function sheen(seg, d) {
  const a = clamp((d - SHEEN[0]) / (SHEEN[1] - SHEEN[0]), 0, 1), b = clamp((d - SHEEN[2]) / (SHEEN[3] - SHEEN[2]), 0, 1);
  return seg.shA * easeInOut(0, 1, a) + seg.shB * easeInOut(0, 1, b);
}

// The segment being drawn: screen x, y, pixels per road unit and scale at its near (1) and far
// (2) edges. Offsets given to the helpers below are lateral, in road units.
const SG = { x1: 0, y1: 0, u1: 0, s1: 1, x2: 0, y2: 0, u2: 0, s2: 1 };
let frameT = 0, paintBlur = 0;
// The fill colour last set by the helpers (setting it costs a colour parse; null = unknown).
let lastFill = null;
// The rows the ground drawn so far this frame covers without a break, from groundTop down to just
// above groundEnd (see drawSegment).
let groundTop = Infinity, groundEnd = -Infinity;
function setFill(c) {
  if (c !== lastFill) ctx.fillStyle = lastFill = c;
}
// Fill a quad with horizontal top and bottom edges, unless it's entirely off-screen.
function fillQuad(ax, bx, ya, cx, dx, yb, c) {
  if (Math.max(ax, bx, cx, dx) < X0 || Math.min(ax, bx, cx, dx) > X1) return;
  setFill(c);
  ctx.beginPath();
  ctx.moveTo(ax, ya);
  ctx.lineTo(cx, yb);
  ctx.lineTo(dx, yb);
  ctx.lineTo(bx, ya);
  ctx.closePath();
  ctx.fill();
}

// Fill between offsets a1..b1 at the near edge and a2..b2 at the far edge.
function trap(a1, b1, a2, b2, c) {
  const g = SG;
  fillQuad(g.x1 + g.u1 * a1, g.x1 + g.u1 * b1, g.y1, g.x2 + g.u2 * a2, g.x2 + g.u2 * b2, g.y2, c);
}

// The same over part of the segment's length, t0..t1 (0 = near edge, 1 = far edge), between
// offsets a0..b0 at t0 and a1..b1 at t1 (perspective-correct).
function piece(t0, t1, a0, b0, a1, b1, c) {
  const g = SG, us = g.u1 / g.s1;
  const i0 = (1 - t0) / g.s1 + t0 / g.s2, i1 = (1 - t1) / g.s1 + t1 / g.s2;
  const k0 = t0 / g.s2 / i0, k1 = t1 / g.s2 / i1;
  const xa = g.x1 + (g.x2 - g.x1) * k0, ya = g.y1 + (g.y2 - g.y1) * k0, ua = us / i0;
  const xb = g.x1 + (g.x2 - g.x1) * k1, yb = g.y1 + (g.y2 - g.y1) * k1, ub = us / i1;
  fillQuad(xa + ua * a0, xa + ua * b0, ya, xb + ub * a1, xb + ub * b1, yb, c);
}

function quad4(ax, ay, bx, by, cx, cy, dx, dy, c) {
  setFill(c);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineTo(cx, cy);
  ctx.lineTo(dx, dy);
  ctx.closePath();
  ctx.fill();
}

// Markings that depend on the bends around a segment, worked out once per segment:
// np = a no-passing centre line (2-lane roads), yb = which part of a slow-down chevron this
// segment holds, from 0 (its back end) to CHEV_L - 1 (-1: none).
function marks(seg) {
  if (seg.np !== undefined) return seg;
  const i = seg.index, cv = (j) => Math.abs((segments[j] || seg).curve);
  let np = false;
  for (let j = i - 30; j <= i + 50 && !np; j++) np = cv(j) >= NO_PASS;
  let e = -1; // segments to the next sharp bend
  for (let d = 0; d <= 60; d++) if (cv(i + d) >= BEND && cv(i + d - 1) < BEND) { e = d; break; }
  seg.np = np;
  seg.yb = -1;
  if (e >= 0) for (let k = 0; k < CHEV_L; k++) if (CHEVRONS.includes(e + k)) { seg.yb = k; break; }
  return seg;
}

function drawSegment(seg, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const y1 = Math.ceil(p1.y), y2 = Math.floor(p2.y);
  if (y1 <= y2) return;
  const nx = segments[seg.index + 1] || seg;
  // Far-end geometry: the next segment's, unless a fork's gore starts or ends there (then this one's).
  const B = hasGore(nx) === hasGore(seg) ? nx : seg;
  const g = SG;
  lastFill = null; // sprites and cars drawn in between may have changed it
  g.x1 = p1.x; g.y1 = y1; g.u1 = p1.u; g.s1 = p1.scale;
  g.x2 = p2.x; g.y2 = y2; g.u2 = p2.u; g.s2 = p2.scale;
  const i = seg.index, n = seg.dz; // how far ahead its middle is (segments)
  const near = n < 45, mid = n < DETAIL, edge = n < EDGE; // levels of detail
  const fade = clamp((DETAIL - n) / 30, 0, 1), efade = clamp((EDGE - n) / 30, 0, 1); // fading out with distance
  const col = (c) => rgbStr(c, fogC, f);
  // a line at offset fn(segment) with half-width wd, and a band between two offsets
  const line = (fn, wd, c) => { const a = fn(seg), b = fn(B); trap(a - wd, a + wd, b - wd, b + wd, c); };
  const band = (fa, fb, c) => trap(fa(seg), fb(seg), fa(B), fb(B), c);
  const on = (a, b) => offRoad(seg, a) < -0.02 && offRoad(B, b) < -0.02;
  const T = THEMES[seg.bl < 0.5 ? seg.ta : seg.tb];
  const gore = hasGore(seg), solid = gore && !seg.gp;
  const wideGore = solid && seg.g1 - seg.g0 > 2 * SH_W && B.g1 - B.g0 > 2 * SH_W;
  const paved = seg.pv > 0.5 || seg.rt === 'freeway' || seg.rt === 'dual' || seg.rt === 'super';
  const town = paved && seg.pv > 0.5;
  const ic = col(INK), iw = STYLE.inkW;
  // The far asphalt reflects the sky, more and more toward the horizon (sheen). Where the
  // reflection changes along a segment tall enough on screen to show it, the asphalt, the paved
  // shoulders and the broad marks on them are filled with a gradient from the reflection at the
  // segment's near end to the one at its far end, so it's smooth from one segment to the next:
  // each segment in one flat tone, it went up in a staircase of bands. Thin marks are too small to
  // show the difference and take the reflection at the segment's middle.
  const sh1 = sheen(seg, n - 0.5), sh2 = sheen(seg, n + 0.5), sh = (sh1 + sh2) / 2;
  const graded = sh2 - sh1 > 0.003 && p1.y - p2.y > 1.5;
  const road = mix3(seg.road, seg.sheen, sh), pave = mix3(seg.pave, seg.sheen, sh);
  // the fill for surface c reflecting the sky (mixed k of the way to colour x, if given)
  const surface = (c, x = null, k = 0) => {
    const at = (s) => {
      const r = mix3(c, seg.sheen, s);
      return col(x ? mix3(r, x, k) : r);
    };
    if (!graded) return at(sh);
    const gr = ctx.createLinearGradient(0, y1, 0, y2);
    gr.addColorStop(0, at(sh1));
    gr.addColorStop(1, at(sh2));
    return gr;
  };

  // --- Ground, split so a sea can lie on one side: the split follows the road on that side.
  const wt = T.water;
  const gx = (s) => (wt && wt.side > 0 ? s.er - s.hw - s.xw : wt && wt.side < 0 ? s.el + s.hw : (s.el + s.er) / 2);
  const mx = Math.round((p1.x + p1.u * gx(seg) + p2.x + p2.u * gx(B)) / 2);
  // The ground starts a row below the far edge where farther ground already covers that row. If it
  // started on the same edge as the asphalt and paint, then whenever that edge falls between pixels
  // (the screen shakes at top speed, and tilt steering turns the scene) both would be blended
  // into it alike, and a thin line of ground would show across the road at every segment. The
  // farther ground has to reach the row without a break: over a crest it can stop well up the
  // screen, and starting lower would leave a gap along the top of the crest.
  const gy = y2 > groundTop && y2 < groundEnd ? y2 + 1 : y2, ge = gy + y1 - y2 + 1;
  if (gy <= groundEnd && ge >= groundTop) {
    groundTop = Math.min(groundTop, gy);
    groundEnd = Math.max(groundEnd, ge);
  } else {
    groundTop = gy;
    groundEnd = ge;
  }
  ctx.fillStyle = col(seg.gl);
  ctx.fillRect(X0, gy, mx - X0, y1 - y2 + 1);
  ctx.fillStyle = lastFill = col(seg.gr);
  ctx.fillRect(mx, gy, X1 - mx, y1 - y2 + 1);

  if (seg.gridA > 0.05) {
    // neon grid lines with a soft glow close up
    const ff = Math.max(f, 1 - seg.gridA), gc = rgbStr(seg.gridC, fogC, ff);
    const hc = n < 30 ? rgbStr(mix3(seg.gridC, [255, 255, 255], 0.55), fogC, ff) : null;
    for (let k = 1; k <= 7; k++) {
      for (const sd of [-1, 1]) {
        const fn = sd < 0 ? (s) => s.el - 0.25 - k * 1.3 : (s) => s.er + 0.25 + k * 1.3;
        if (hc) {
          ctx.globalAlpha = 0.3;
          line(fn, 0.07, gc);
          ctx.globalAlpha = 1;
          line(fn, 0.022, gc);
          line(fn, 0.008, hc);
        } else line(fn, 0.02, gc);
      }
    }
  }

  for (const sd of [-1, 1]) {
    // the outer edge of the shoulder on this side
    const o1 = sd < 0 ? seg.el - SH_W : seg.er + SH_W, o2 = sd < 0 ? B.el - SH_W : B.er + SH_W;
    if (wt && wt.side === sd) {
      // sea wall: a concrete cap with surf breaking against it, and sun glitter on the water
      if (edge) {
        ctx.globalAlpha = efade;
        trap(o1, o1 + sd * 0.06, o2, o2 + sd * 0.06, col(CONCRETE));
        if (mid) trap(o1 + sd * (0.06 - iw), o1 + sd * (0.06 + iw), o2 + sd * (0.06 - iw), o2 + sd * (0.06 + iw), ic);
        ctx.globalAlpha = 1;
      }
      if (mid) {
        const water = sd < 0 ? seg.gl : seg.gr, tb = Math.floor(frameT * 7);
        ctx.globalAlpha = (0.4 + 0.45 * hash(i, tb)) * fade;
        trap(o1 + sd * 0.07, o1 + sd * (0.1 + 0.05 * hash(i, tb + 1)), o2 + sd * 0.07, o2 + sd * 0.1, col(mix3(water, [255, 255, 255], 0.75)));
        ctx.globalAlpha = fade;
        const gc = col(seg.rim);
        for (let k = 0; k < 3; k++) {
          if (hash(i * 4 + k, tb) > 0.3) continue;
          const o = sd * (0.35 + 7 * hash(i, 50 + k)), w = 0.05 + 0.22 * hash(i, 60 + k);
          piece(0.3, 0.6, o1 + o - w, o1 + o + w, o2 + o - w, o2 + o + w, gc);
        }
        ctx.globalAlpha = 1;
      }
    } else if (mid && seg.gridA < 0.05) {
      // a hard cel shadow where the ground meets the shoulder
      const gc = sd < 0 ? seg.gl : seg.gr;
      ctx.globalAlpha = fade;
      trap(o1, o1 + sd * 0.12, o2, o2 + sd * 0.12, col(mix3(gc, INK, 0.22)));
      ctx.globalAlpha = 1;
      if (near) {
        // tufts in the grass (or sand, or snow) streaming past
        for (let k = 0; k < 4; k++) {
          const id = i * 8 + (sd > 0 ? 4 : 0) + k, h = hash(id, 90);
          if (h > 0.55) continue;
          const o = o1 + sd * (0.2 + 2.2 * hash(id, 91)), w = 0.012 + 0.03 * hash(id, 92), t0 = hash(id, 93) * 0.6;
          piece(t0, t0 + 0.35, o - w, o + w, o - w, o + w, col(mix3(gc, h < 0.2 ? [255, 255, 255] : INK, 0.13)));
        }
      }
    }
  }

  // --- Shoulders and asphalt
  const shc = paved ? surface(seg.pave) : col(seg.verge);
  band((s) => s.el - SH_W, (s) => s.el, shc);
  band((s) => s.er, (s) => s.er + SH_W, shc);
  band((s) => s.el, (s) => s.er, surface(seg.road));
  if (solid) {
    // the island between a fork's branches: a shoulder each side, curbed grass between
    band((s) => s.g0, (s) => s.g1, shc);
    if (wideGore) {
      band((s) => s.g0 + SH_W, (s) => s.g1 - SH_W, col(seg.gg));
      if (mid) {
        ctx.globalAlpha = fade;
        const gs = col(mix3(seg.gg, INK, 0.22));
        band((s) => s.g0 + SH_W, (s) => s.g0 + SH_W + 0.1, gs);
        band((s) => s.g1 - SH_W - 0.1, (s) => s.g1 - SH_W, gs);
        ctx.globalAlpha = 1;
      }
    }
  }

  // Shoulder details along each road edge (and the island's edges): sd = the way out from the road.
  const ne = wideGore ? 4 : 2;
  for (let e = 0; e < ne; e++) {
    const a = e === 0 ? seg.el : e === 1 ? seg.er : e === 2 ? seg.g0 : seg.g1;
    const b = e === 0 ? B.el : e === 1 ? B.er : e === 2 ? B.g0 : B.g1;
    const sd = e === 0 || e === 3 ? -1 : 1;
    const ca = a + sd * SH_W, cb = b + sd * SH_W; // outer edge of the shoulder
    if (paved) {
      if (near) {
        // rumble-strip grooves milled into the shoulder, each with the lit wall behind it
        const ga = a + sd * 0.03, gb = a + sd * 0.11, gc = col(mix3(pave, DARK, 0.22)), wc = col(mix3(pave, seg.rim, 0.2));
        for (const t of [0.08, 0.58]) {
          piece(t, t + 0.2, ga, gb, ga, gb, gc);
          piece(t + 0.2, t + 0.27, ga, gb, ga, gb, wc);
        }
      }
      if (town) {
        // raised concrete curb: its face in cool shade, a lit top with a rim-light edge
        if (edge) trap(ca - sd * (CURB + 0.016), ca - sd * CURB, cb - sd * (CURB + 0.016), cb - sd * CURB, col(cool(CONCRETE, 0.75)));
        trap(ca - sd * CURB, ca, cb - sd * CURB, cb, col(CONCRETE));
        if (mid) {
          trap(ca - sd * CURB, ca - sd * (CURB - 0.01), cb - sd * CURB, cb - sd * (CURB - 0.01), col(seg.rim));
          if (near && i % 4 === 0) piece(0, 0.08, ca - sd * CURB, ca, ca - sd * CURB, ca, col(cool(CONCRETE, 0.6)));
        }
      } else if (edge) {
        // a concrete gutter along the outside of the shoulder
        ctx.globalAlpha = efade;
        trap(ca - sd * 0.05, ca, cb - sd * 0.05, cb, col(mix3(CONCRETE, pave, 0.3)));
        ctx.globalAlpha = 1;
        if (near && i % 6 === 0) piece(0, 0.08, ca - sd * 0.05, ca, ca - sd * 0.05, ca, col(cool(CONCRETE, 0.6)));
      }
      trap(ca - iw, ca + iw, cb - iw, cb + iw, ic);
    } else {
      // a concrete U-gutter along the road edge, then the verge (gravel, dirt, sand or slush)
      const ga = a + sd * GUTTER, gb = b + sd * GUTTER;
      if (edge) {
        ctx.globalAlpha = efade;
        trap(a, ga, b, gb, col(mix3(CONCRETE, seg.verge, 0.4)));
        ctx.globalAlpha = 1;
      }
      if (mid) {
        ctx.globalAlpha = fade;
        trap(a + sd * 0.024, a + sd * 0.052, b + sd * 0.024, b + sd * 0.052, col(cool(mix3(CONCRETE, DARK, 0.38), 0.3)));
        trap(ga - iw * 0.6, ga + iw * 0.6, gb - iw * 0.6, gb + iw * 0.6, ic);
        ctx.globalAlpha = 1;
        if (near && i % 6 === 0) piece(0, 0.08, a, ga, a, ga, col(cool(CONCRETE, 0.6)));
      }
      if (near) {
        // pebbles, clods or lumps of snow in the verge
        for (let k = 0; k < 3; k++) {
          const h = hash(i * 8 + e * 3 + k, 70);
          if (h > 0.7) continue;
          const o = GUTTER + 0.02 + (SH_W - GUTTER - 0.04) * hash(i * 8 + e * 3 + k, 71), w = 0.006 + 0.01 * hash(i, 72 + k);
          const t0 = hash(i, 80 + k) * 0.6;
          piece(t0, t0 + 0.25, a + sd * o - w, a + sd * o + w, a + sd * o - w, a + sd * o + w, col(mix3(seg.verge, h < 0.35 ? [255, 255, 255] : DARK, 0.2)));
        }
      }
    }
  }

  // Asphalt details: oil down the middle of each lane, patched repairs, tyre marks. None of them
  // crosses the road: close up at speed, a thin dark mark across it is gone in a frame or two and
  // flickers like a glitch.
  if (mid) {
    ctx.globalAlpha = fade;
    const oc = surface(seg.road, DARK, 0.1);
    for (const d of [-1, 1]) {
      const nl = d > 0 ? seg.n + Math.ceil(seg.xw / LANE - 0.01) : seg.n;
      for (let k = 0; k < nl; k++) {
        const a = fx(seg, d * (seg.med + (k + 0.5) * LANE)), b = fx(B, d * (B.med + (k + 0.5) * LANE));
        if (on(a - 0.08, b - 0.08) && on(a + 0.08, b + 0.08)) trap(a - 0.075, a + 0.075, b - 0.075, b + 0.075, oc);
      }
    }
    // a patch of fresh, darker asphalt, sealed along its sides
    const cp = Math.floor(i / 29), p0 = cp * 29 + Math.floor(hash(cp, 4) * 17), plen = 3 + Math.floor(hash(cp, 5) * 9);
    if (hash(cp, 3) < 0.42 && i >= p0 && i < p0 + plen) {
      const d = hash(cp, 6) < 0.55 ? 1 : -1;
      const lane = Math.floor(hash(cp, 7) * (d > 0 ? nSide(seg, 1) : seg.n));
      const lx = lane + 0.25 + 0.5 * hash(cp, 8), hw = 0.1 + 0.16 * hash(cp, 9);
      const a = fx(seg, d * (seg.med + lx * LANE)), b = fx(B, d * (B.med + lx * LANE));
      if (on(a - hw, b - hw) && on(a + hw, b + hw)) {
        trap(a - hw, a + hw, b - hw, b + hw, surface(seg.road, DARK, 0.17));
        const sc = col(mix3(road, DARK, 0.42)), sw = 0.007;
        trap(a - hw - sw, a - hw + sw, b - hw - sw, b - hw + sw, sc);
        trap(a + hw - sw, a + hw + sw, b + hw - sw, b + hw + sw, sc);
      }
    }
    // tyre marks laid through the bends by drivers before you
    const ck = Math.floor(i / 40);
    for (const c of [ck, ck - 1]) {
      const s0 = c * 40 + Math.floor(hash(c, 20) * 12), len = 18 + Math.floor(hash(c, 21) * 22);
      if (i < s0 || i >= s0 + len || hash(c, 22) > 0.75) continue;
      const cv = (segments[s0 + (len >> 1)] || seg).curve;
      if (Math.abs(cv) < 1.6) continue;
      const d = hash(c, 23) < 0.65 ? 1 : -1, lane = Math.floor(hash(c, 24) * (d > 0 ? nSide(seg, 1) : seg.n));
      const x0 = (lane + 0.5) * LANE, sw = Math.sign(cv) * (0.18 + 0.2 * hash(c, 25));
      const tA = (i - s0) / len, tB = (i + 1 - s0) / len;
      const drift = (t) => sw * (1 - 2 * t * t * (3 - 2 * t)); // from one side of the lane to the other
      const xa = fx(seg, d * (seg.med + x0) + drift(tA)), xb = fx(B, d * (B.med + x0) + drift(tB));
      ctx.globalAlpha = fade * 0.9 * Math.sqrt(Math.sin((Math.PI * (tA + tB)) / 2));
      const kc = col(mix3(road, DARK, 0.62));
      for (const tw of [-0.15, 0.15]) {
        if (on(xa + tw, xb + tw)) trap(xa + tw - 0.022, xa + tw + 0.022, xb + tw - 0.022, xb + tw + 0.022, kc);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (near) {
    // grain in the asphalt, drawn out into streaks like a motion-blurred road
    const cg = Math.floor(i / 5);
    for (const c of [cg, cg - 1]) {
      for (let k = 0; k < 4; k++) {
        const id = c * 8 + k, h = hash(id, 30);
        if (h > 0.65) continue;
        const s0 = c * 5 + Math.floor(hash(id, 31) * 4), len = 2 + Math.floor(hash(id, 32) * 3);
        if (i < s0 || i >= s0 + len) continue;
        const fr = hash(id, 33), w = 0.004 + 0.007 * hash(id, 34);
        const a = seg.el + (seg.er - seg.el) * fr, b = B.el + (B.er - B.el) * fr;
        if (on(a, b)) trap(a - w, a + w, b - w, b + w, col(mix3(road, h < 0.3 ? [255, 255, 255] : DARK, 0.13)));
      }
    }
  }

  // thin ink lines along the road edges (and the island's)
  line((s) => s.el, iw, ic);
  line((s) => s.er, iw, ic);
  if (solid) {
    line((s) => s.g0, iw, ic);
    line((s) => s.g1, iw, ic);
  }

  // --- Paint
  const lc = col(seg.lane), yc = col(YELLOW);
  // solid edge lines
  line((s) => s.el + 0.06, 0.018, lc);
  line((s) => s.er - 0.06, 0.018, lc);
  if (gore) {
    if (solid) {
      line((s) => s.g0 - 0.06, 0.018, lc);
      line((s) => s.g1 + 0.06, 0.018, lc);
    } else {
      // painted gore: two solid lines opening apart, diagonal zebra stripes between them
      line((s) => s.g0, 0.02, lc);
      line((s) => s.g1, 0.02, lc);
      const w1 = seg.g1 - seg.g0, w2 = B.g1 - B.g0;
      for (let k = Math.ceil((i - 10 * w1 - 1) / 6); k <= Math.floor((i + 1) / 6); k++) {
        // stripe k leaves the left line at segment 6k and runs right 0.1 road units per segment
        const r1 = (i - 6 * k) * 0.1, r2 = r1 + 0.1;
        const l1 = clamp(r1 - 0.05, 0, w1), h1 = clamp(r1 + 0.05, 0, w1);
        const l2 = clamp(r2 - 0.05, 0, w2), h2 = clamp(r2 + 0.05, 0, w2);
        if (h1 - l1 > 0.001 || h2 - l2 > 0.001) trap(seg.g0 + l1, seg.g0 + h1, B.g0 + l2, B.g0 + h2, lc);
      }
    }
  }
  // dashed lane dividers: long dashes, smeared out a little by motion blur at speed
  const ph = i % DASH;
  const dashA = ph < DASH_ON ? 1 : ph === DASH_ON || ph === DASH - 1 ? paintBlur : 0;
  if (dashA > 0) {
    ctx.globalAlpha = dashA;
    for (const d of [-1, 1]) {
      // a gained lane's divider appears once there's room for it
      const nl = d > 0 ? seg.n + Math.ceil(seg.xw / LANE - 0.01) : seg.n, hh = d > 0 ? seg.hw + seg.xw : seg.hw;
      for (let k = 1; k < nl; k++) {
        if (seg.med + k * LANE > hh - 0.15) break;
        if (d > 0 && gore && k === seg.nL) continue; // the split itself: gore lines instead
        const a = fx(seg, d * (seg.med + k * LANE)), b = fx(B, d * (B.med + k * LANE));
        if (on(a, b)) trap(a - 0.016, a + 0.016, b - 0.016, b + 0.016, lc);
      }
    }
    ctx.globalAlpha = 1;
  }
  // centre (only where that part of the road is there)
  const median = seg.center === 'barrier' || seg.med > 0.01;
  if (on(seg.sl - seg.med - 0.05, B.sl - B.med - 0.05) && on(seg.sl + seg.med + 0.05, B.sl + B.med + 0.05)) {
    if (median) {
      // a strip of paler paving for the barrier to stand on, white edge lines either side
      band((s) => s.sl - s.med, (s) => s.sl + s.med, surface(seg.road, CONCRETE, 0.35));
      line((s) => s.sl - s.med - 0.04, 0.016, lc);
      line((s) => s.sl + s.med + 0.04, 0.016, lc);
    } else if (seg.center === 'double') {
      line((s) => s.sl - 0.035, 0.013, yc);
      line((s) => s.sl + 0.035, 0.013, yc);
    } else if (marks(seg).np) {
      line((s) => s.sl, 0.017, yc); // through the bends: solid orange, no passing
    } else if (dashA > 0) {
      ctx.globalAlpha = dashA;
      line((s) => s.sl, 0.016, lc); // straights: white dashes, passing allowed
      ctx.globalAlpha = 1;
    }
    // road studs along the centre line, glowing at night
    if (mid && !median && i % 8 === 2) {
      const a = seg.sl, b = B.sl;
      ctx.globalAlpha = fade;
      if (seg.nt > 0.5) {
        ctx.globalAlpha = fade * 0.35;
        piece(0.16, 0.48, a - 0.034, a + 0.034, b - 0.034, b + 0.034, col(seg.rim));
        ctx.globalAlpha = fade;
        piece(0.27, 0.37, a - 0.01, a + 0.01, b - 0.01, b + 0.01, col([255, 252, 240]));
      } else {
        piece(0.24, 0.42, a - 0.014, a + 0.014, b - 0.014, b + 0.014, col(mix3(road, DARK, 0.55)));
        piece(0.27, 0.37, a - 0.009, a + 0.009, b - 0.009, b + 0.009, col([240, 236, 224]));
      }
      ctx.globalAlpha = 1;
    }
  }
  // Arrow-feather chevrons before a sharp bend, inside both edges of each carriageway. They point
  // the way that side's traffic is going, and close up toward the bend so it feels faster.
  if (mid && marks(seg).yb >= 0) {
    const u0 = seg.yb / CHEV_L, u1 = (seg.yb + 1) / CHEV_L;
    ctx.globalAlpha = fade;
    for (const d of [-1, 1]) {
      const v0 = d > 0 ? u0 : 1 - u0, v1 = d > 0 ? u1 : 1 - u1; // along the bar, back to front
      const inA = seg.sl + d * (seg.med + 0.09), inB = B.sl + d * (B.med + 0.09);
      const outA = d > 0 ? seg.er - 0.1 : seg.el + 0.1, outB = d > 0 ? B.er - 0.1 : B.el + 0.1;
      for (const [eA, eB, w] of [[inA, inB, d], [outA, outB, -d]]) {
        const a = eA + w * 0.14 * v0, b = eB + w * 0.14 * v1;
        if (on(a, b)) trap(a - 0.022, a + 0.022, b - 0.022, b + 0.022, lc);
      }
    }
    ctx.globalAlpha = 1;
  }
  // guardrails along the island
  if (seg.rail && wideGore) {
    drawRail(seg, B, (s) => s.g0 + SH_W, fogC, f);
    drawRail(seg, B, (s) => s.g1 - SH_W, fogC, f);
  }
}

// A white steel W-beam guardrail at offset fn, Japanese style: posts on alternate segments, the
// beam's upper ridge lit and its lower ridge in cool shade, a rim-light top edge, ink along the
// top and bottom, and an amber reflector every few posts.
function drawRail(seg, B, fn, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const x1 = p1.x + p1.u * fn(seg), x2 = p2.x + p2.u * fn(B);
  const h1 = p1.scale * RAIL_H * yk, h2 = p2.scale * RAIL_H * yk;
  const col = (c) => rgbStr(c, fogC, f);
  const lw = Math.max(1, p1.u * STYLE.inkW * 0.5);
  if (seg.index % 2 === 0) {
    const pw = Math.max(1.5, p1.u * 0.026), py = p1.y - h1 * 0.9;
    setFill(col(STEEL));
    ctx.fillRect(x1 - pw / 2, py, pw, p1.y - py);
    setFill(col(cool(STEEL, 0.8)));
    ctx.fillRect(x1, py, pw / 2, p1.y - py);
    if (pw > 3) {
      ctx.strokeStyle = col(INK);
      ctx.lineWidth = lw * 0.7;
      ctx.strokeRect(x1 - pw / 2, py, pw, p1.y - py);
    }
  }
  const at = (x, y, h, k) => [x, y - h * k];
  const [ax, ay] = at(x1, p1.y, h1, 0.55), [bx, by] = at(x2, p2.y, h2, 0.55);
  const [cx, cy2] = at(x2, p2.y, h2, 0.78), [dx, dy] = at(x1, p1.y, h1, 0.78);
  quad4(ax, ay, bx, by, cx, cy2, dx, dy, col(cool(STEEL, 0.7)));
  quad4(dx, dy, cx, cy2, x2, p2.y - h2, x1, p1.y - h1, col(STEEL));
  // rim light along the top edge, ink along the top and bottom
  ctx.strokeStyle = col(seg.rim);
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, p1.y - h1 * 0.97);
  ctx.lineTo(x2, p2.y - h2 * 0.97);
  ctx.stroke();
  ctx.strokeStyle = col(INK);
  ctx.beginPath();
  ctx.moveTo(x1, p1.y - h1);
  ctx.lineTo(x2, p2.y - h2);
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  if (seg.index % 8 === 0 && seg.dn < 80) {
    const r = Math.max(1, h1 * 0.09);
    setFill(col(AMBER));
    ctx.fillRect(x1 - r, p1.y - h1 * 0.78 - r, r * 2, r * 2);
  }
}

// Concrete median barrier (a New Jersey profile), showing the face toward the camera: a sloped
// toe that catches the sky, a steep upper face in cool shade, a lit top with a rim-light edge,
// ink along its top and foot, joints between the precast sections and amber reflectors on top.
function drawBarrier(seg, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const y1 = p1.y, y2 = p2.y;
  if (y1 <= y2) return;
  const nx = segments[seg.index + 1] || seg;
  const x1 = p1.x + p1.u * seg.sl, x2 = p2.x + p2.u * nx.sl;
  const h1 = p1.scale * BARRIER_H * yk, h2 = p2.scale * BARRIER_H * yk;
  const b1 = p1.u * 0.06, b2 = p2.u * 0.06;
  const s = x1 < W / 2 ? 1 : -1; // the side we see
  const col = (c) => rgbStr(c, fogC, f);
  lastFill = null;
  const k = 0.3; // height of the toe
  const fx1 = x1 + s * b1, fx2 = x2 + s * b2; // foot
  const kx1 = x1 + s * b1 * 0.6, kx2 = x2 + s * b2 * 0.6, ky1 = y1 - h1 * k, ky2 = y2 - h2 * k; // crease
  const tx1 = x1 + s * b1 * 0.35, tx2 = x2 + s * b2 * 0.35, ty1 = y1 - h1, ty2 = y2 - h2; // top edge
  quad4(fx1, y1, fx2, y2, kx2, ky2, kx1, ky1, col(mix3(CONCRETE, seg.rim, 0.12)));
  quad4(kx1, ky1, kx2, ky2, tx2, ty2, tx1, ty1, col(cool(CONCRETE, 0.62)));
  quad4(x1 - b1 * 0.35, ty1, tx1, ty1, tx2, ty2, x2 - b2 * 0.35, ty2, col([234, 232, 226]));
  const lw = Math.max(1, p1.u * STYLE.inkW * 0.5), close = seg.dn < DETAIL;
  ctx.lineWidth = lw;
  if (close) {
    ctx.strokeStyle = col(seg.rim);
    ctx.beginPath();
    ctx.moveTo(tx1 - s * b1 * 0.12, ty1 + lw * 0.5);
    ctx.lineTo(tx2 - s * b2 * 0.12, ty2 + lw * 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = col(INK);
  ctx.beginPath();
  ctx.moveTo(tx1, ty1);
  ctx.lineTo(tx2, ty2);
  ctx.moveTo(fx1, y1);
  ctx.lineTo(fx2, y2);
  if (close && seg.index % 6 === 0) {
    // a joint between precast sections
    ctx.moveTo(fx1, y1);
    ctx.lineTo(kx1, ky1);
    ctx.lineTo(tx1, ty1);
  }
  ctx.stroke();
  if (close) {
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = lw * 0.6;
    ctx.beginPath();
    ctx.moveTo(kx1, ky1);
    ctx.lineTo(kx2, ky2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (close && seg.index % 8 === 4) {
    // an amber reflector on top, glowing at night
    const r = Math.max(1, b1 * 0.32);
    if (seg.nt > 0.5) {
      ctx.globalAlpha = 0.35;
      setFill(col(AMBER));
      ctx.fillRect(x1 - r * 2.5, ty1 - r * 3.5, r * 5, r * 4);
      ctx.globalAlpha = 1;
    }
    setFill(col(AMBER));
    ctx.fillRect(x1 - r, ty1 - r * 1.6, r * 2, r * 1.6);
  }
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
  frameT = performance.now() / 1000;
  paintBlur = clamp((speed / MAX - 0.55) / 0.45, 0, 1) * 0.45;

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
    // How far ahead the middle of the segment is (segments). The shading that deepens with
    // distance is worked out from this, not from the count n, which jumps by a whole segment as
    // each one passes: shading from it stepped back a segment at a time, juddering at speed.
    const d = n + 0.5 - basePct;
    seg.fog = 1 / Math.pow(Math.E, (d / DRAW) * (d / DRAW) * FOG);
    seg.dn = n;
    seg.dz = d;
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
  groundTop = Infinity;
  groundEnd = -Infinity;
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

  // particles behind the car (dust), the player car, then those over it (tyre smoke)
  drawParticles(false);
  drawPlayer(pSeg);
  drawParticles(true);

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
    // gantries span your side of the road (arches are drawn to fit theirs)
    const ww = sp.span ? (seg.hw + seg.xw - seg.med + 0.3) * ROAD_W * (640 / 602) : sp.s.ww;
    // course furniture carries spare room for its outline and glow (`over`), and smaller
    // copies for when it's far off
    const over = sp.s.over || 1, dw = ww * sc * xk;
    drawSprite(mipFor(sp.s, dw * over * RES), ww * over, sc, sx + dw * (sp.s.anchor + 0.5), seg.p1.screen.y, -0.5, alpha);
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
    if (c.spr.lamps && flashing(c)) drawHeadlampFlash(c, ww * s * xk, cx, cyy, alpha * c.fade);
  }
}

// Full beam flashed at you: a white-hot core in each headlamp, a cool bloom round it and a thin
// lens streak across, in the same light as the traffic's LED glow.
function drawHeadlampFlash(c, dw, cx, cy, alpha) {
  if (dw < 4) return;
  const dh = (dw * c.spr.img.height) / c.spr.img.width, x0 = cx - dw / 2, y0 = cy - dh;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  for (const [u, v, r] of c.spr.lamps) {
    // the bloom reads from far off, but doesn't swamp the car's whole front close up
    const x = x0 + u * dw, y = y0 + v * dh, R = Math.max(2, (r * dw * 2.6) / (1 + dw / 300));
    const g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(240,248,255,0.95)');
    g.addColorStop(0.45, 'rgba(190,222,255,0.45)');
    g.addColorStop(1, 'rgba(170,210,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - R, y - R, R * 2, R * 2);
    // the streak: a long, thin ellipse of the same light
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.07);
    const L = R * 3.2;
    const s = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
    s.addColorStop(0, 'rgba(235,245,255,0.9)');
    s.addColorStop(0.5, 'rgba(170,210,255,0.3)');
    s.addColorStop(1, 'rgba(170,210,255,0)');
    ctx.fillStyle = s;
    ctx.fillRect(-L, -L, L * 2, L * 2);
    ctx.restore();
  }
  ctx.restore();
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

// Sky beyond the canvas edges: the same gradient (padded with its end colours), and for a painted
// sky the glow around its sun and its clouds mirrored past its sides, so they run on rather than
// stop at a line.
function fillSkyOverscan(theme) {
  const sh = Math.ceil(cy) + 2, img = sky(theme), cl = img.clouds;
  skyBase(ctx, THEMES[theme], W, sh, X0, Y0, X1);
  if (!cl) return;
  const ch = (cl.height * sh) / img.height;
  ctx.save();
  ctx.scale(-1, 1);
  if (X0 < 0) ctx.drawImage(cl, 0, 0, W, ch);
  if (X1 > W) ctx.drawImage(cl, -2 * W, 0, W, ch);
  ctx.restore();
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
  if (state !== 'paused' && Math.random() < 0.002) flash = 0.8; // no lightning to freeze on the pause screen
}

function drawParticles(front) {
  for (const p of particles) {
    if (!p.front !== !front) continue;
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1) * (p.a ?? 1);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
  }
  ctx.globalAlpha = 1;
}

function drawPlayer(pSeg) {
  const sprs = playerSprites();
  let turn = steerVal < -0.3 ? -1 : steerVal > 0.3 ? 1 : 0;
  if (crashTimer > 0) turn = Math.floor(crashTimer * 10) % 2 ? -1 : 1;
  const img = sprs[turn + ':' + (braking ? 1 : 0)];
  const scale = CAM_DEPTH / PLAYER_Z;
  const dw = PLAYER_WW * PLAYER_OVERSCAN * scale * xk;
  const dh = (dw * img.height) / img.width;
  const sp = speed / MAX;
  const bounce = (Math.random() - 0.5) * 2 * sp * (offRoad(pSeg, playerX) > 0 ? 3 : 0.8);
  const dx = W / 2 - dw / 2;
  const dy = cy + yk - dh + bounce;
  ctx.drawImage(img, dx, dy, dw, dh);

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
  cy = H - yk;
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
  } catch { /* not supported */ }
}
function goLandscape() {
  const el = document.documentElement;
  if (isTouch && !document.fullscreenElement && el.requestFullscreen) {
    try {
      const p = el.requestFullscreen({ navigationUI: 'hide' });
      if (p && p.then) { p.then(lockLandscape, lockLandscape); return; }
    } catch { /* not allowed */ }
  }
  lockLandscape();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------------------------------------------------------------------------
// HUD + UI
// ---------------------------------------------------------------------------
const hud = { score: $('score'), time: $('time'), stage: $('stage'), region: $('region'), lap: $('lap'), speed: $('speed'), gear: $('gear'), rev: $('revFill'), fork: $('fork'), forkL: $('forkL'), forkR: $('forkR'), forkLn: $('forkLn'), forkRn: $('forkRn') };
const lastHud = {};
function setText(el, key, v) {
  if (lastHud[key] !== v) {
    lastHud[key] = v;
    el.textContent = v;
  }
}
// A figure with each character in a cell of its own (a span), changed only where it changes. The
// cells are as wide as a 0 (style.css), so the digits hold their places and the housings their size
// whatever widths the font gives its digits. The first `unlit` cells are unlit LEDs (.z), and the
// lap time's marks are .p.
function setFigure(el, key, v, unlit = 0) {
  if (lastHud[key] === v) return;
  if (lastHud[key] === undefined) el.textContent = '';
  lastHud[key] = v;
  const cells = el.children;
  while (cells.length > v.length) el.lastElementChild.remove();
  while (cells.length < v.length) el.appendChild(document.createElement('span'));
  for (let i = 0; i < v.length; i++) {
    const c = cells[i], cls = i < unlit ? 'z' : v[i] === "'" || v[i] === '"' ? 'p' : '';
    if (c.textContent !== v[i]) c.textContent = v[i];
    if (c.className !== cls) c.className = cls;
  }
}
// The tachometer lights whole LED cells, as many as the cells drawn in
// style.css (#rev::after).
const REV_CELLS = 16;
// Place names in title case, as the guide signs letter them.
const titleCase = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
const fmtTime = (t) => {
  const m = Math.floor(t / 60), s = Math.floor(t % 60), c = Math.floor((t * 100) % 100);
  return `${m}'${String(s).padStart(2, '0')}"${String(c).padStart(2, '0')}`;
};

function updateHud() {
  // The score in seven cells, padded with zeros that are unlit LEDs. A minus takes the place of the
  // last of them. (A score between -1 and 0 shows 0, not -0.)
  const sc = Math.trunc(score) || 0, fig = (sc < 0 ? '-' : '') + Math.abs(sc), pad = Math.max(0, 7 - fig.length);
  setFigure(hud.score, 'score', '0'.repeat(pad) + fig, pad);
  const clock = devOff('timer') && state !== 'title';
  setFigure(hud.time, 'time', clock ? '--' : String(Math.ceil(timeLeft)));
  hud.time.classList.toggle('warn', !clock && timeLeft <= 10 && state === 'playing');
  const st = stages[stageIdx];
  setText(hud.stage, 'stage', st ? `${st.row + 1}` : '1');
  setText(hud.region, 'region', st ? titleCase(THEMES[st.theme].name) : '');
  setFigure(hud.lap, 'lap', fmtTime(stageTime));
  setFigure(hud.speed, 'speed', String(Math.round((speed / MAX) * 180)));
  setFigure(hud.gear, 'gear', speed < 5 && state !== 'playing' ? 'N' : String(gear));
  const cells = Math.round(clamp(rpm, 0, 1) * REV_CELLS);
  if (lastHud.rev !== cells) {
    lastHud.rev = cells;
    hud.rev.style.clipPath = `inset(0 ${(100 - (cells * 100) / REV_CELLS).toFixed(3)}% 0 0)`;
  }
  // fork hint
  let showFork = false;
  if (st && state === 'playing' && !st.decided && st.row < PYRAMID.length - 1) {
    const pz = (position + PLAYER_Z) / SEG;
    if (pz > st.cp - st.leadin - 120) {
      const right = onRightBranch(findSegment(pz * SEG));
      showFork = true;
      setText(hud.forkLn, 'fl', titleCase(THEMES[PYRAMID[st.row + 1][st.col]].name));
      setText(hud.forkRn, 'fr', titleCase(THEMES[PYRAMID[st.row + 1][st.col + 1]].name));
      hud.forkL.classList.toggle('sel', !right);
      hud.forkR.classList.toggle('sel', right);
    }
  }
  hud.fork.classList.toggle('hidden', !showFork);
}

// Centre message. look: its LED colour, cyan by default, or 'amber', 'pink' or 'red'.
let msgTimer = 0;
function showMsg(text, ms, look = '') {
  const el = $('msg');
  $('msgText').textContent = text;
  el.className = look;
  void el.offsetWidth;
  el.classList.add('pop');
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => el.classList.remove('pop'), ms);
}

function showScreen(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id !== id);
}

// Which pyramid nodes the run has been through, is on, and can still reach. The next stage is
// fixed once you pass the nose of the fork, so from then on only that one is still reachable.
function routeState() {
  const path = stages.slice(0, stageIdx + 1);
  const cur = path[path.length - 1];
  const chosen = stages[stageIdx + 1];
  const done = (r, c) => path.some((s) => s.row === r && s.col === c);
  const reach = (r, c) => {
    if (r <= cur.row) return false;
    const [r0, c0] = chosen ? [chosen.row, chosen.col] : [cur.row, cur.col];
    if (chosen && r === chosen.row) return c === c0;
    return c >= c0 && c <= c0 + (r - r0);
  };
  return { path, cur, chosen, done, reach };
}

// The full route map (pause, results and title screens): the pyramid of stages, each one a little
// plate painted with its region's sky and ground and named, joined by the roads between them.
// Your route so far is lit, the stage you're on is marked, and stages you can no longer reach fade.
// It reads the way you drive: stage 1 at the bottom, the goal at the top. A fork's left road carries
// straight on, so it runs straight up the map; the right road is the one that bends away.
function renderRouteMap(el) {
  const { path, cur, chosen, done, reach } = routeState();
  const nodeState = (r, c) => (r === cur.row && c === cur.col ? 'cur' : done(r, c) ? 'done' : reach(r, c) ? (r === cur.row + 1 ? 'next' : 'reach') : 'off');
  const rows = PYRAMID.length;
  let lines = '';
  let nodes = '';
  let labels = '';
  const mx = (r, c) => c - (rows - 1) / 2; // left branch keeps its column: straight on
  const my = (r) => rows - 1 - r; // stage 1 at the bottom
  PYRAMID.forEach((row, r) => {
    labels = `<div class="map-lbl">${r + 1}</div>` + labels;
    row.forEach((theme, c) => {
      const T = THEMES[theme];
      const st = nodeState(r, c);
      const x = mx(r, c);
      nodes += `<div class="map-node ${st}" style="left:calc(50% + ${x} * var(--cw));top:calc(${my(r)} * var(--rh));--s0:${T.sky[0]};--s1:${T.sky[1]};--s2:${T.sky[2]};--g:${T.grass[0]}"><span>${T.name}</span></div>`;
      if (r < rows - 1) {
        for (const d of [0, 1]) {
          const r2 = r + 1, c2 = c + d;
          const took = path.some((s, i) => i > 0 && s.row === r2 && s.col === c2 && path[i - 1].col === c);
          const to = nodeState(r2, c2);
          let k = 'off';
          if (took) k = 'took';
          else if (st === 'cur' && (to === 'next')) k = 'next';
          else if ((st === 'reach' || st === 'next' || (st === 'cur' && chosen)) && (to === 'reach' || to === 'next')) k = 'reach';
          if (st === 'next' && chosen && to === 'reach') k = 'reach';
          lines += `<line class="${k}" x1="${x}" y1="${my(r) + 0.5}" x2="${mx(r2, c2)}" y2="${my(r2) + 0.5}"/>`;
        }
      }
    });
  });
  el.innerHTML = `<div class="map-lbls">${labels}</div><div class="map-tree" style="--rows:${rows}">`
    + `<svg viewBox="${-rows / 2} 0 ${rows} ${rows}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}</div>`;
}

// Keep the screen awake (tilt steering means long stretches with no touches).
// The browser drops the lock whenever the page is hidden, so it is re-requested on return.
let wakeLock = null;
async function keepAwake() {
  if (wakeLock || document.hidden || !('wakeLock' in navigator)) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch { wakeLock = null; }
}

function startGame() {
  sound.init();
  keepAwake();
  resetRun(true);
  state = 'countdown';
  countdown = 3;
  lastBeep = Math.ceil(countdown) + 1;
  showScreen(null);
  $('hud').classList.remove('hidden');
  controls.classList.toggle('hidden', !isTouch);
  controls.classList.add('active');
  if (settings.tilt && !tiltListening) {
    askTilt().then((ok) => {
      // Motion access refused: say how to steer anyway. The no-break space keeps OR with the
      // choice it offers when the message wraps.
      if (!ok) showMsg('ALLOW MOTION ACCESS OR\u00a0PICK BUTTON STEERING', 3000, 'red');
    });
  }
  goLandscape();
  sound.startMusic(settings.station);
  sound.setMusic(settings.music); // pause may have faded the music out
  showMsg(`STAGE ${stages[0].row + 1} · ${THEMES[stages[0].theme].name}`, 1200);
}

function showResults(goal) {
  state = 'results';
  sound.stopLoops();
  const final = Math.trunc(score);
  const isBest = !devRun && final > best;
  if (isBest) {
    best = final;
    store.set('best', best);
  }
  const last = stages[stageIdx];
  $('resTitle').textContent = !goal ? 'TIME UP' : last.row === PYRAMID.length - 1 ? 'GOAL!' : 'STAGE CLEAR';
  $('resScore').textContent = fmtScore(final);
  $('resBest').textContent = devRun ? 'DEV RUN · NOT SCORED' : isBest ? 'NEW BEST!' : 'BEST ' + fmtScore(best);
  const lines = stageTimes.map((t, i) => `<div><span>STAGE ${stages[i].row + 1} · ${THEMES[stages[i].theme].name}</span><span>${fmtTime(t)}</span></div>`);
  if (!goal) lines.push(`<div><span>STAGE ${last.row + 1} · ${THEMES[last.theme].name}</span><span>—</span></div>`);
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

// The full map from the title screen, for a look at the route before you start.
function showMapScreen() {
  renderRouteMap($('titleMap'));
  showScreen('mapScreen');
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
  $('pMusic').textContent = 'MUSIC: ' + (settings.music ? 'ON' : 'OFF');
  $('best').textContent = 'BEST ' + String(best).padStart(7, '0');
  $('kbHint').classList.toggle('hidden', isTouch);
  const steerLbl = 'STEER: ' + (settings.steer === 'buttons' ? 'BUTTONS' : 'TILT');
  $('optSteer').textContent = steerLbl;
  $('pSteer').textContent = steerLbl;
  for (const id of ['optDev', 'pDev']) $(id)?.classList.toggle('hidden', !dev.unlocked);
  document.body.classList.toggle('steer-buttons', settings.steer === 'buttons');
  if (!settings.tilt) $('tiltMsg').classList.add('hidden');
}

// Switch touch steering between tilt and the on-screen buttons. Switching to tilt asks for motion
// access (this runs from a tap, so iOS can show its prompt).
function setSteer(mode) {
  settings.steer = mode;
  store.set('steer', mode);
  resetPedals();
  tiltSteer = 0;
  if (settings.tilt) askTilt();
  syncSettingsUI();
}

// ---------------------------------------------------------------------------
// Dev mode screen
// ---------------------------------------------------------------------------
let devFrom = 'title'; // the screen DEV MODE was opened from, and goes back to
let devTaps = [], devTyped = '';
function unlockDev() {
  dev.unlocked = true;
  saveDev();
  syncSettingsUI();
  openDev();
}
function devKey(code) {
  if (state !== 'title') return;
  devTyped = (devTyped + (code.startsWith('Key') ? code.slice(3) : ' ')).slice(-3);
  if (devTyped === 'DEV' && !dev.unlocked) unlockDev();
}
function devLogoTap() {
  if (state !== 'title') return;
  const now = performance.now();
  devTaps = devTaps.filter((t) => now - t < 2500).concat(now);
  if (devTaps.length >= 5) {
    devTaps = [];
    if (dev.unlocked) openDev(); else unlockDev();
  }
}
function openDev() {
  devFrom = state === 'paused' ? 'pause' : 'title';
  renderDev();
  showScreen('devScreen');
}

// One setting: its label, the control, and what it is by default.
const devRow = (label, ctl, def) => `<div class="dev-row"><span class="dev-lbl">${label}</span><span class="dev-ctl">${ctl}</span><span class="dev-def">default ${def}</span></div>`;
const devToggle = (key, on, onTxt = 'ON', offTxt = 'OFF') => `<button class="chip${on ? ' sel' : ''}" data-dev="${key}">${on ? onTxt : offTxt}</button>`;
// (off: greyed out and can't be changed, as with the clock times while the timer is off)
// A time shows what ALL TIMES makes of it (60→54s) when that isn't 100%.
const devStepper = (key, v, off = false, unit = 's', big = 5) => {
  const btn = (d) => `<button class="chip dev-step" data-dev="${key}" data-d="${d}"${off ? ' disabled' : ''}>${String(d).replace('-', '−')}</button>`;
  const val = unit === 's' && dev.pct !== 100 ? `${v}<i>→${devTime(v)}</i>s` : v + unit;
  return btn('-' + big) + btn('-1') + `<b class="dev-val">${val}</b>` + btn('+1') + btn('+' + big);
};

function renderDev() {
  const T = (r, c) => THEMES[PYRAMID[r][c]].name;
  let html = devRow('DEV MODE', '<button class="chip sel dev-master" data-devoff>ON</button>', 'OFF');
  html += '<div class="section-lbl">CLOCK & ROAD</div>';
  html += devRow('TIMER', devToggle('timer', dev.timer), devTimerDefault() ? 'ON' : 'OFF (past stage 1)');
  html += devRow('TRAFFIC', devToggle('traffic', dev.traffic), 'ON');
  // The start time and checkpoint times only matter with the clock running.
  const off = !dev.timer;
  html += '<div class="section-lbl">START & CHECKPOINT TIMES</div>';
  html += `<div class="dev-timed${off ? ' off' : ''}">`;
  html += devRow('ALL TIMES', devStepper('pct', dev.pct, off, '%', 10), '100%');
  html += devRow('START TIME', devStepper('start', dev.start, off), TIME_START + 's');
  for (let r = 1; r < PYRAMID.length; r++) html += devRow(`INTO STAGE ${r + 1}`, devStepper('bonus' + r, dev.bonus[r], off), TIME_BONUS[r] + 's');
  html += '</div>';
  $('devOpts').innerHTML = html;
  // under the stage picker: where the run starts, and whether it carries on
  html = devRow(`STAGE ${dev.row + 1}`, `<span class="dev-pick">${T(dev.row, dev.col)}</span>`, 'STAGE 1 · ' + T(0, 0));
  const last = dev.row === PYRAMID.length - 1;
  html += devRow('PLAY', last ? '<span class="dev-pick">TO THE GOAL</span>'
    : devToggle('only', dev.only, 'THIS STAGE ONLY', 'ON TO THE GOAL'), 'ON TO THE GOAL');
  $('devStartAt').innerHTML = html;
  renderStagePicker($('devMap'));
  $('dStart').textContent = devFrom === 'pause' ? 'RESTART' : 'START';
}

// The route map as a picker: tap a stage to start the run there.
function renderStagePicker(el) {
  const rows = PYRAMID.length;
  const mx = (r, c) => c - (rows - 1) / 2;
  const my = (r) => rows - 1 - r;
  let lines = '', nodes = '', labels = '';
  PYRAMID.forEach((row, r) => {
    labels = `<div class="map-lbl">${r + 1}</div>` + labels;
    row.forEach((theme, c) => {
      const T = THEMES[theme];
      const sel = r === dev.row && c === dev.col;
      nodes += `<button class="map-node ${sel ? 'cur' : 'done'}" data-row="${r}" data-col="${c}" style="left:calc(50% + ${mx(r, c)} * var(--cw));top:calc(${my(r)} * var(--rh));--s0:${T.sky[0]};--s1:${T.sky[1]};--s2:${T.sky[2]};--g:${T.grass[0]}"><span>${T.name}</span></button>`;
      if (r < rows - 1) for (const d of [0, 1]) lines += `<line class="reach" x1="${mx(r, c)}" y1="${my(r) + 0.5}" x2="${mx(r + 1, c + d)}" y2="${my(r + 1) + 0.5}"/>`;
    });
  });
  el.innerHTML = `<div class="map-lbls">${labels}</div><div class="map-tree" style="--rows:${rows}">`
    + `<svg viewBox="${-rows / 2} 0 ${rows} ${rows}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}</div>`;
}

function devChange(btn) {
  const key = btn.dataset.dev, d = +btn.dataset.d;
  if (key === 'timer' || key === 'traffic' || key === 'only') dev[key] = !dev[key];
  else if (key === 'pct') dev.pct = clamp(dev.pct + d, 10, 500);
  else if (key === 'start') dev.start = clamp(dev.start + d, 5, 999);
  else if (key.startsWith('bonus')) { const r = +key.slice(5); dev.bonus[r] = clamp(dev.bonus[r] + d, 0, 999); }
  if (key === 'traffic' && !dev.traffic && state === 'paused') cars = [];
  saveDev();
  renderDev();
}
function devPick(r, c) {
  dev.row = r; dev.col = c;
  dev.timer = devTimerDefault(); // jumping to a later stage turns the clock off (it can go back on)
  saveDev();
  renderDev();
}

function bindDev(on) {
  if (new URLSearchParams(location.search).has('dev')) { dev.unlocked = true; saveDev(); }
  document.querySelector('#title .logo')?.addEventListener('click', devLogoTap);
  $('devScreen')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dev], [data-row], [data-devoff]');
    if (!b) return;
    sound.init();
    sound.click();
    if (b.hasAttribute('data-devoff')) leaveDev();
    else if (b.dataset.dev) devChange(b); else devPick(+b.dataset.row, +b.dataset.col);
  });
  on('optDev', openDev);
  on('pDev', openDev);
  on('dBack', () => showScreen(devFrom));
  on('dStart', () => (devFrom === 'pause' ? startGame() : requestStart()));
  on('dReset', () => {
    Object.assign(dev, DEV_DEFAULTS, { bonus: TIME_BONUS.slice() });
    if (state === 'paused' && !cars.length) spawnTraffic();
    saveDev();
    renderDev();
  });
}

// Dev mode OFF: every setting goes back to the normal game's and the DEV buttons go. Mid-run, the
// clock and traffic are back at once; the rest (start time, start stage) from the next start.
function leaveDev() {
  Object.assign(dev, DEV_DEFAULTS, { bonus: TIME_BONUS.slice(), unlocked: false });
  saveDev();
  if (state === 'paused' && !cars.length) spawnTraffic();
  syncSettingsUI();
  showScreen(devFrom);
}

function bindUI() {
  // (a button the page doesn't have is skipped, so a mismatched page and script can't stop the
  // rest of the game starting)
  const tap = (el, fn) => el?.addEventListener('click', (e) => {
    e.preventDefault();
    sound.init();
    sound.click();
    fn(e);
  });
  const on = (id, fn) => tap($(id), fn);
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
  on('optSfx', () => {
    settings.sfx = !settings.sfx;
    store.set('sfx', settings.sfx);
    sound.setSfx(settings.sfx);
    syncSettingsUI();
  });
  // There's no pause button: a tap on any of the HUD's housings pauses.
  for (const b of document.querySelectorAll('#hud .hud-box')) tap(b, togglePause);
  on('optMap', showMapScreen);
  on('optSteer', () => setSteer(settings.steer === 'buttons' ? 'tilt' : 'buttons'));
  on('pSteer', () => setSteer(settings.steer === 'buttons' ? 'tilt' : 'buttons'));
  on('mBack', () => showScreen('title'));
  on('pResume', togglePause);
  on('pRestart', startGame);
  on('pMusic', () => setMusic(!settings.music));
  on('pQuit', toTitle);
  on('rAgain', startGame);
  on('rTitle', toTitle);
  bindDev(on);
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
  // The plate under START that gets the game onto the home screen. Safari on iOS has no install
  // prompt a page can open, so there it says where Add to Home Screen is.
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('a2hs').classList.toggle('hidden', !(iOS && !standalone));
  // Chrome on Android hands the page its install prompt (beforeinstallprompt) only while the game
  // isn't installed. Keep it for the INSTALL plate, in place of Chrome's own banner. Each event
  // opens the prompt once, so the plate goes until Chrome sends another.
  if (/Android/.test(navigator.userAgent)) {
    let installPrompt = null;
    const installBtn = $('installBtn');
    addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installPrompt = e;
      installBtn.classList.remove('hidden');
    });
    addEventListener('appinstalled', () => {
      installPrompt = null;
      installBtn.classList.add('hidden');
    });
    on('installBtn', async () => {
      const p = installPrompt;
      installPrompt = null;
      try {
        if (p) await p.prompt();
      } catch { /* already used, or not allowed */ }
      installBtn.classList.add('hidden');
    });
  }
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
  postFrame(ctx, W, H, { speed: state === 'title' ? 0 : speed / MAX, cx: W / 2, cy });
  if (state !== 'title' && state !== 'results') updateHud();
  requestAnimationFrame(frame);
}

resize();
showBuild();
bindUI();
toTitle();
requestAnimationFrame(frame);

// expose for debugging/tests (tools/shots.js uses these). Setting position jumps the camera: the
// cars in between aren't driven through.
window.__offrun = { get state() { return state; }, get cars() { return cars; }, get speed() { return speed; }, get position() { return position; }, get stages() { return stages; }, get segments() { return segments; }, get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, get playerX() { return playerX; }, set playerX(v) { playerX = v; }, get tilt() { return [tiltRaw, tiltSteer]; }, get horizon() { return [horizonAngle, horizonTarget, tiltListening, settings.tilt]; }, segAt: (z) => findSegment(z), setRoad: (t) => { setRoad(0, segments.length, t, t); spawnTraffic(); }, setTheme: (t) => { for (const sg of segments) { sg.sprites.length = 0; sg.ta = sg.tb = t; } colorize(0, segments.length, t, t, 0, 1); decorate(0, segments.length, t, 1, 7); }, get pz() { return position + PLAYER_Z; }, set position(v) { position = v; pzPrev = v + PLAYER_Z; } };

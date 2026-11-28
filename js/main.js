import {
  THEMES, PYRAMID, getSprite, variantKey, playerSprites, PLAYER_WW, carSprites,
  makeLayer, drawSky, rng, LAYER_W, LAYER_H,
} from './art.js?v=__BUILD__';
import { AudioSys, STATIONS } from './audio.js?v=__BUILD__';

// The deploy workflow replaces the build placeholder with the commit SHA (here and in the
// asset URLs) so each deploy gets fresh URLs that no cache has seen.
const BUILD = '__BUILD__';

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
const RUMBLE = 3;           // segments per rumble strip
const ROAD_W = 2000;        // half road width
const LANES = 3;
const CAM_H = 1000;
const FOV = 100;
const DRAW = 300;           // segments drawn
const FOG = 5;
const CAM_DEPTH = 1 / Math.tan(((FOV / 2) * Math.PI) / 180);
const PLAYER_Z = CAM_H * CAM_DEPTH;
const MAX = 12000;          // top speed (world units / s)
const BRAKE = MAX / 1.1;
const DECEL = MAX / 7;
const OFF_DECEL = MAX / 1.8;
const OFF_LIMIT = MAX / 4;
const CENTRIFUGAL = 0.26;
const PLAYER_W = PLAYER_WW / ROAD_W;
const STAGE_BODY = 2700;
const LEADIN = 200;
const TAIL = 440;
const TIME_START = 75;
const TIME_BONUS = [0, 66, 64, 62, 60];
const GEARS = [0, 0.16, 0.34, 0.54, 0.76, 1.0001];
const LONG_SIDE = 960;      // internal render resolution (long side)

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
const settings = {
  station: store.get('station', 0),
  autoGas: store.get('autoGas', isTouch),
  tilt: store.get('tilt', false),
  music: store.get('music', true),
  sfx: store.get('sfx', true),
};
let best = store.get('best', 0);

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
    s.rumble = mix3(A.rgb.rumble[alt], B.rgb.rumble[alt], t);
    s.lane = alt ? null : mix3(A.rgb.lane, B.rgb.lane, t);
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
  // lead-in to the checkpoint: level out and straighten
  addRoad(70, LEADIN - 140, 70, 0, -lastY() / SEG);
  st.cp = segments.length - 1;
  st.decide = st.cp - 30;
  const final = st.row === PYRAMID.length - 1;
  addRoad(90, TAIL - 180, 90, final ? 0 : (r() < 0.5 ? -1.5 : 1.5), 0);
  st.end = segments.length;

  colorize(st.start, st.end, st.theme, st.theme, 0, 1);
  decorate(st.start + (st.row === 0 ? 20 : 0), st.cp - LEADIN + 20, st.theme, 1, r() * 1e9);
  if (st.row === 0) addSprite(10, 'arch:START', 0);

  // lead-in: fork signs (or goal signs) + sparse scenery
  const T = THEMES[st.theme];
  if (!final) {
    const L = THEMES[PYRAMID[st.row + 1][st.col]].name;
    const R = THEMES[PYRAMID[st.row + 1][st.col + 1]].name;
    for (let i = st.cp - LEADIN + 10; i < st.decide; i += 24) {
      addSprite(i, 'sign:-1:' + L, -1.25);
      addSprite(i, 'sign:1:' + R, 1.25);
    }
  } else {
    for (let i = st.cp - LEADIN + 10; i < st.cp - 10; i += 30) {
      addSprite(i, 'billboard:0', -1.3);
      addSprite(i, 'billboard:0', 1.3);
    }
  }
  if (!T.water) decorate(st.cp - LEADIN, st.cp, st.theme, 0.25, r() * 1e9);
  addSprite(st.cp, final ? 'arch:GOAL' : 'arch:CHECKPOINT', 0);
  if (final) decorate(st.cp + 20, st.end, st.theme, 1, r() * 1e9);
}

function newStage(row, col) {
  return { row, col, theme: PYRAMID[row][col], diff: stageDiff(row, col), decided: false, passed: false };
}

function decideFork(st, goRight) {
  st.decided = true;
  const next = newStage(st.row + 1, st.col + (goRight ? 1 : 0));
  colorize(st.cp + 1, st.end, st.theme, next.theme, st.cp + 1, 320);
  decorate(st.cp + 290, st.end, next.theme, 0.8, trackSeed * 77 + st.row);
  buildStage(next);
  stages.push(next);
  sound.click();
}

function resetTrack() {
  segments = [];
  trackSeed = Math.floor(Math.random() * 1e6);
  stages = [newStage(0, 0)];
  buildStage(stages[0]);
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

function resetRun() {
  resetTrack();
  position = 0; speed = 0; playerX = 0; steerVal = 0;
  timeLeft = TIME_START; score = 0; stageIdx = 0; stageTime = 0; totalTime = 0; stageTimes = [];
  crashTimer = 0; shake = 0; particles = []; bgOff = [0, 0];
  spawnTraffic();
}

// ---------------------------------------------------------------------------
// Traffic
// ---------------------------------------------------------------------------
function trafficCount() {
  const st = stages[stageIdx] || stages[0];
  return Math.round(12 + st.diff * 14);
}

function makeCar(z) {
  const sprs = carSprites();
  const lane = Math.floor(Math.random() * LANES) - 1;
  const spr = sprs[Math.floor(Math.random() * sprs.length)];
  return {
    z, offset: lane * 0.66 + (Math.random() - 0.5) * 0.1, target: lane * 0.66,
    speed: MAX * (0.3 + Math.random() * 0.3), base: 0, spr, w: spr.ww / ROAD_W,
    timer: 2 + Math.random() * 6,
  };
}

function spawnTraffic() {
  cars = [];
  const n = trafficCount();
  for (let i = 0; i < n; i++) {
    const c = makeCar(PLAYER_Z + (40 + (i * 520) / n + Math.random() * 20) * SEG);
    c.base = c.speed;
    cars.push(c);
  }
}

function updateCars(dt) {
  const pz = position + PLAYER_Z;
  const trackEnd = segments.length * SEG;
  const want = trafficCount();
  while (cars.length < want) {
    const c = makeCar(pz + (DRAW - 10 + Math.random() * 100) * SEG);
    c.base = c.speed;
    cars.push(c);
  }
  for (const c of cars) {
    // follow slower cars in the same lane
    let sp = c.base;
    for (const o of cars) {
      if (o === c) continue;
      const dz = o.z - c.z;
      if (dz > 0 && dz < SEG * 12 && Math.abs(o.offset - c.offset) < 0.5) {
        sp = Math.min(sp, o.speed);
        if (c.timer > 1) c.timer = 0.5;
      }
    }
    c.speed = lerp(c.speed, sp, dt * 2);
    c.z += c.speed * dt;
    c.timer -= dt;
    if (c.timer <= 0) {
      c.timer = 3 + Math.random() * 6;
      const lane = Math.round(c.target / 0.66) + (Math.random() < 0.5 ? -1 : 1);
      c.target = clamp(lane, -1, 1) * 0.66;
    }
    c.offset += clamp(c.target - c.offset, -0.45 * dt, 0.45 * dt);
    const rel = c.z - pz;
    if (rel < -40 * SEG || rel > 650 * SEG || c.z > trackEnd - SEG * 5) {
      Object.assign(c, makeCar(pz + (DRAW - 10 + Math.random() * 120) * SEG));
      c.base = c.speed;
      if (c.z > trackEnd - SEG * 5) c.z = pz - 60 * SEG; // park behind until track grows
    }
  }
  if (cars.length > want + 4) cars.length = want;
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
const keys = {};
const touch = { left: false, right: false, gas: false, brake: false };
let tiltSteer = 0, tiltNeutral = null, tiltRaw = 0, tiltListening = false;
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
    if (state === 'title') startGame();
    else if (state === 'results') startGame();
    else if (state === 'paused') togglePause();
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));
// Released keys are not reported while the window is unfocused; clear them to avoid stuck input.
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const controls = $('controls');
const TBTNS = [['tLeft', 'left'], ['tRight', 'right'], ['tBrake', 'brake'], ['tGas', 'gas']];
// Each touch goes to the nearest visible button on the same half of the screen, so a press on a
// button always hits that button, the split between two neighbours sits halfway between them,
// and a slightly missed thumb still counts.
function readTouches(e) {
  e.preventDefault();
  touch.left = touch.right = touch.gas = touch.brake = false;
  const half = innerWidth / 2;
  const btns = [];
  for (const [id, key] of TBTNS) {
    const r = $(id).getBoundingClientRect();
    if (r.width) btns.push({ key, x: r.left + r.width / 2, y: r.top + r.height / 2, side: r.left + r.width / 2 < half });
  }
  for (const t of e.touches) {
    const side = t.clientX < half;
    let best = null, bestD = Infinity;
    for (const b of btns) {
      if (b.side !== side) continue;
      const d = (t.clientX - b.x) ** 2 + (t.clientY - b.y) ** 2;
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best) touch[best.key] = true;
  }
  for (const [id, key] of TBTNS) $(id).classList.toggle('on', touch[key]);
}
for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) controls.addEventListener(ev, readTouches, { passive: false });
// Stop iOS pinch / double-tap zoom and rubber-band scrolling.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.target === cvs) e.preventDefault(); }, { passive: false });

function onOrient(e) {
  const angle = (screen.orientation && screen.orientation.angle !== undefined) ? screen.orientation.angle : (window.orientation || 0);
  let v;
  if (angle === 90) v = e.beta;
  else if (angle === -90 || angle === 270) v = -e.beta;
  else v = e.gamma;
  if (v === null || v === undefined) return;
  tiltRaw = v;
  if (tiltNeutral === null) tiltNeutral = v;
  const d = v - tiltNeutral;
  tiltSteer = Math.abs(d) < 2 ? 0 : clamp((d - Math.sign(d) * 2) / 18, -1, 1);
  updateHorizon(e.beta, e.gamma, angle);
}

// World "up" in device coordinates is (-cos(b)sin(g), sin(b), cos(b)cos(g)); rotate it into
// screen coordinates and measure how far it leans from the screen's up direction.
function updateHorizon(beta, gamma, screenAngle) {
  if (beta === null || gamma === null) return;
  const b = beta * DEG, g = gamma * DEG, a = screenAngle * DEG;
  const ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b);
  const sx = ux * Math.cos(a) - uy * Math.sin(a);
  const sy = ux * Math.sin(a) + uy * Math.cos(a);
  // Near flat the screen-plane component vanishes and the angle is noise: hold the last value.
  if (Math.hypot(sx, sy) < 0.25) return;
  horizonTarget = clamp(Math.atan2(sx, sy), -1.05, 1.05);
}

async function enableTilt() {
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

function readInput() {
  let steer = 0, gas = false, brake = false;
  if (keys.ArrowLeft || keys.KeyA) steer -= 1;
  if (keys.ArrowRight || keys.KeyD) steer += 1;
  if (keys.ArrowUp || keys.KeyW || keys.Space) gas = true;
  if (keys.ArrowDown || keys.KeyS) brake = true;
  if (touch.left) steer -= 1;
  if (touch.right) steer += 1;
  if (touch.gas) gas = true;
  if (touch.brake) brake = true;
  if (settings.tilt) steer += tiltSteer;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    if (Math.abs(p.axes[0]) > 0.15) steer += p.axes[0];
    if (p.buttons[14] && p.buttons[14].pressed) steer -= 1;
    if (p.buttons[15] && p.buttons[15].pressed) steer += 1;
    if ((p.buttons[0] && p.buttons[0].pressed) || (p.buttons[7] && p.buttons[7].value > 0.2)) gas = true;
    if ((p.buttons[1] && p.buttons[1].pressed) || (p.buttons[6] && p.buttons[6].value > 0.2)) brake = true;
  }
  if (isTouch && settings.autoGas && !brake && controls.classList.contains('active')) gas = true;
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

  if (state === 'title') {
    // attract mode: auto-drive
    const seg = findSegment(position + PLAYER_Z);
    steer = clamp(-playerX * 2 + seg.curve * 0.5, -1, 1);
    gas = speed < MAX * 0.6;
    brake = false;
    if (position > (segments.length - DRAW - 50) * SEG) { position = 0; spawnTraffic(); }
  } else if (state === 'countdown') {
    countdown -= dt;
    const n = Math.ceil(countdown);
    if (n < lastBeep && n >= 0) {
      lastBeep = n;
      if (n > 0) { sound.beep(false); showMsg(String(n), 900); } else { sound.beep(true); showMsg('GO!', 900); }
    }
    if (countdown <= 0) state = 'playing';
    rpm = lerp(rpm, gas ? 0.9 : 0.15, dt * 4);
    sound.engine(rpm, gas ? 1 : 0, true);
    return;
  } else if (state === 'timeup' || state === 'goal') {
    gas = false;
    brake = state === 'goal' && speed > MAX * 0.3;
    steer = clamp(-playerX * 1.5, -1, 1);
    endTimer += dt;
    if (endTimer > (state === 'goal' ? 4 : 3) && speed < MAX * 0.4) showResults(state === 'goal');
  } else if (state !== 'playing') {
    return;
  }

  if (crashTimer > 0) {
    crashTimer -= dt;
    gas = false;
    steer = 0;
    if (crashTimer <= 0) playerX = clamp(playerX, -0.9, 0.9);
  }

  const seg = findSegment(position + PLAYER_Z);
  const sp = speed / MAX;
  const dx = dt * 2 * sp;

  // smooth digital steering
  const rate = steer === 0 ? 10 : 7;
  steerVal += clamp(steer - steerVal, -rate * dt, rate * dt);

  const startZ = position;
  position = Math.min(position + speed * dt, (segments.length - DRAW) * SEG);
  playerX += dx * steerVal * 1.05;
  playerX -= dx * sp * seg.curve * CENTRIFUGAL;

  const accel = MAX * (0.34 - 0.24 * sp);
  if (gas) speed += accel * dt;
  else if (brake) speed -= BRAKE * dt;
  else speed -= DECEL * dt;
  braking = brake && speed > 0;

  // slope: lose a little speed uphill, gain downhill
  const slope = (seg.p2.world.y - seg.p1.world.y) / SEG;
  speed -= slope * MAX * 0.12 * dt;

  const offroad = Math.abs(playerX) > 1;
  if (offroad) {
    if (speed > OFF_LIMIT) speed -= OFF_DECEL * dt;
    if (speed > 400) {
      shake = Math.max(shake, 2 * sp);
      if (Math.random() < 0.6) spawnDust();
    }
    // roadside collisions
    for (const s of seg.sprites) {
      if (!s.s.cw) continue;
      const sw = (s.s.ww / ROAD_W) * s.s.cw;
      const sx = s.offset + Math.sign(s.offset) * (s.s.ww / ROAD_W) * 0.5;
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
        speed = MAX / 10;
        position = Math.max(0, seg.p1.world.z - PLAYER_Z);
        playerX -= Math.sign(playerX) * 0.15;
        break;
      }
    }
  }

  // traffic collisions
  const pz = position + PLAYER_Z;
  for (const c of cars) {
    const rel = c.z - pz;
    if (rel > -SEG * 0.3 && rel < SEG * 0.7 && speed > c.speed && overlap(playerX, PLAYER_W, c.offset, c.w, 0.8)) {
      if (state !== 'title') sound.bump();
      shake = 8;
      sparks(8);
      speed = c.speed * 0.75;
      position = c.z - PLAYER_Z - SEG * 0.75;
      playerX += playerX < c.offset ? -0.08 : 0.08;
      if (speed < MAX * 0.2 && crashTimer <= 0 && sp > 0.7) crashTimer = 0.6;
      break;
    }
  }

  playerX = clamp(playerX, -3, 3);
  speed = clamp(speed, 0, MAX);

  updateCars(dt);

  // parallax
  const travelled = (position - startZ) / SEG;
  bgOff[0] = (bgOff[0] + seg.curve * travelled * 0.0007) % 1;
  bgOff[1] = (bgOff[1] + seg.curve * travelled * 0.0016) % 1;

  // gears & audio
  const s2 = speed / MAX;
  gear = 1;
  while (gear < 5 && s2 >= GEARS[gear]) gear++;
  const lo = GEARS[gear - 1], hi = GEARS[gear];
  const target = (gear === 1 ? 0.15 : 0.35) + 0.65 * clamp((s2 - lo) / (hi - lo), 0, 1);
  rpm = lerp(rpm, target, dt * 10);
  const audible = state !== 'title';
  sound.engine(rpm, gas ? 1 : 0, audible);
  const skidAmt = Math.abs(seg.curve) * s2 > 2.6 || (Math.abs(steerVal) > 0.8 && s2 > 0.85 && Math.abs(seg.curve) > 1.5) ? 1 : 0;
  sound.skid(audible && !offroad ? skidAmt * s2 : 0);
  sound.rumble(audible && offroad ? s2 : 0);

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
  shake = Math.max(0, shake - dt * 20);
  flash = Math.max(0, flash - dt * 2);
}

function checkProgress() {
  const st = stages[stageIdx];
  const pz = position + PLAYER_Z;
  const final = st.row === PYRAMID.length - 1;
  if (!final && !st.decided && pz >= st.decide * SEG) decideFork(st, playerX > 0);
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
function sparks(n) {
  for (let i = 0; i < n; i++)
    particles.push({ x: W / 2 + (Math.random() - 0.5) * xk * 0.5, y: cy + yk - 20, vx: (Math.random() - 0.5) * 400, vy: -100 - Math.random() * 250, g: 600, life: 0.6, max: 0.6, c: Math.random() < 0.5 ? '#ffe066' : '#ff8c42', r: 2 });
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
    skyCache.set(k, drawSky(THEMES[theme], W, Math.ceil(cy) + 2));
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
  ctx.drawImage(sky(theme), 0, 0);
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
  p.screen.w = s * ROAD_W * xk;
}

function drawSegment(seg, fogC, f) {
  const p1 = seg.p1.screen, p2 = seg.p2.screen;
  const y1 = Math.ceil(p1.y), y2 = Math.floor(p2.y);
  if (y1 <= y2) return;
  // ground split at road centre (allows sea on one side)
  const mid1 = p1.x, mid2 = p2.x;
  const mid = Math.round((mid1 + mid2) / 2);
  ctx.fillStyle = rgbStr(seg.gl, fogC, f);
  ctx.fillRect(X0, y2, mid - X0, y1 - y2 + 1);
  ctx.fillStyle = rgbStr(seg.gr, fogC, f);
  ctx.fillRect(mid, y2, X1 - mid, y1 - y2 + 1);

  if (seg.gridA > 0.05) {
    const gc = rgbStr(seg.gridC, fogC, Math.max(f, 1 - seg.gridA));
    for (let k = 1; k <= 7; k++) {
      for (const sgn of [-1, 1]) {
        const o = sgn * (1.25 + k * 1.3);
        quad(p1.x + p1.w * o, y1, Math.max(0.5, p1.w * 0.02), p2.x + p2.w * o, y2, Math.max(0.5, p2.w * 0.02), gc);
      }
    }
  }

  const r1 = p1.w / 6, r2 = p2.w / 6;
  const rc = rgbStr(seg.rumble, fogC, f);
  quad(p1.x - p1.w - r1, y1, r1, p2.x - p2.w - r2, y2, r2, rc);
  quad(p1.x + p1.w + r1, y1, r1, p2.x + p2.w + r2, y2, r2, rc);
  quad(p1.x, y1, p1.w, p2.x, y2, p2.w, rgbStr(seg.road, fogC, f));
  if (seg.lane) {
    const l1 = p1.w / 32, l2 = p2.w / 32;
    const lc = rgbStr(seg.lane, fogC, f);
    const lw1 = (p1.w * 2) / LANES, lw2 = (p2.w * 2) / LANES;
    let lx1 = p1.x - p1.w + lw1, lx2 = p2.x - p2.w + lw2;
    for (let lane = 1; lane < LANES; lane++, lx1 += lw1, lx2 += lw2) quad(lx1, y1, l1, lx2, y2, l2, lc);
  }
}

function drawSprite(img, ww, scale, x, y, anchor, alpha) {
  const dw = ww * scale * xk;
  if (dw < 1.5) return;
  const dh = (dw * img.height) / img.width;
  const dx = x + dw * anchor;
  const dy = y - dh;
  if (dx > X1 || dx + dw < X0 || dy > Y1) return;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, dw, dh);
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
    seg.n = n;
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
    if (s && s.n !== undefined && s.index >= base.index && s.index < base.index + DRAW) s.cars.push(c);
  }

  // draw back to front (painter's algorithm) with sprites interleaved
  for (let i = visible.length - 1; i >= 0; i--) {
    const seg = visible[i];
    const f = 1 - seg.fog;
    if (seg.p2.screen.y < seg.p1.screen.y) drawSegment(seg, fogC, f);
    const alpha = seg.n > DRAW * 0.8 ? clamp((DRAW - seg.n) / (DRAW * 0.2), 0, 1) : 1;
    const sc = seg.p1.screen.scale;
    for (const sp of seg.sprites) {
      const sx = seg.p1.screen.x + sc * sp.offset * ROAD_W * xk;
      drawSprite(sp.s.img, sp.s.ww, sc, sx, seg.p1.screen.y, sp.s.anchor, alpha);
    }
    if (seg.cars.length > 1) seg.cars.sort((a, b) => a.z - b.z);
    for (const c of seg.cars) {
      const pct = (c.z % SEG) / SEG;
      const s = lerp(seg.p1.screen.scale, seg.p2.screen.scale, pct);
      const cx = lerp(seg.p1.screen.x, seg.p2.screen.x, pct) + s * c.offset * ROAD_W * xk;
      const cyy = lerp(seg.p1.screen.y, seg.p2.screen.y, pct);
      drawSprite(c.spr.img, c.spr.ww, s, cx, cyy, -0.5, alpha);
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

// In tilt mode, rotate the scene about the screen centre opposite to the device roll so the
// horizon stays level with the real one, and widen the drawable extent to cover the corners.
function applyHorizonLock() {
  const target = settings.tilt && tiltListening && state !== 'title' && state !== 'results' ? horizonTarget : 0;
  horizonAngle += (target - horizonAngle) * 0.25;
  if (Math.abs(horizonAngle) < 0.002) horizonAngle = 0;
  if (horizonAngle === 0) {
    X0 = 0; Y0 = 0; X1 = W; Y1 = H;
    return;
  }
  const cx = W / 2, cyc = H / 2;
  ctx.translate(cx, cyc);
  ctx.rotate(horizonAngle);
  ctx.translate(-cx, -cyc);
  // Bounding box of the screen rectangle seen in the rotated scene frame.
  const c = Math.abs(Math.cos(horizonAngle)), s = Math.abs(Math.sin(horizonAngle));
  const hw = (cx * c + cyc * s) + 2, hh = (cx * s + cyc * c) + 2;
  X0 = cx - hw; X1 = cx + hw; Y0 = cyc - hh; Y1 = cyc + hh;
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
  const img = sprs[turn + ':' + (braking ? 1 : 0)];
  const scale = CAM_DEPTH / PLAYER_Z;
  const dw = PLAYER_WW * scale * xk;
  const dh = (dw * img.height) / img.width;
  const sp = speed / MAX;
  const bounce = (Math.random() - 0.5) * 2 * sp * (Math.abs(playerX) > 1 ? 3 : 0.8);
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
  cvs.width = W;
  cvs.height = H;
  X0 = 0; Y0 = 0; X1 = W; Y1 = H;
  const portrait = H > W;
  xk = Math.min(0.667 * H, 0.62 * W);
  yk = xk * 0.75;
  cy = H - yk - (portrait ? H * 0.2 : 0);
  ctx.imageSmoothingEnabled = true;
  skyCache.clear();
  document.body.classList.toggle('portrait', portrait);
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------------------------------------------------------------------------
// HUD + UI
// ---------------------------------------------------------------------------
const hud = { score: $('score'), time: $('time'), stage: $('stage'), lap: $('lap'), speed: $('speed'), gear: $('gear'), rev: $('revFill'), fork: $('fork'), forkL: $('forkL'), forkR: $('forkR') };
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
  setText(hud.score, 'score', String(Math.floor(score)).padStart(7, '0'));
  setText(hud.time, 'time', String(Math.ceil(timeLeft)));
  hud.time.classList.toggle('warn', timeLeft <= 10 && state === 'playing');
  const st = stages[stageIdx];
  setText(hud.stage, 'stage', st ? `${st.row + 1}` : '1');
  setText(hud.lap, 'lap', fmtTime(stageTime));
  setText(hud.speed, 'speed', String(Math.round((speed / MAX) * 293)));
  setText(hud.gear, 'gear', speed < 5 && state !== 'playing' ? 'N' : String(gear));
  hud.rev.style.transform = `scaleX(${clamp(rpm, 0, 1).toFixed(3)})`;
  // fork hint
  let showFork = false;
  if (st && state === 'playing' && !st.decided && st.row < PYRAMID.length - 1) {
    const pz = (position + PLAYER_Z) / SEG;
    if (pz > st.cp - LEADIN - 120) {
      showFork = true;
      setText(hud.forkL, 'fl', '◀ ' + THEMES[PYRAMID[st.row + 1][st.col]].name);
      setText(hud.forkR, 'fr', THEMES[PYRAMID[st.row + 1][st.col + 1]].name + ' ▶');
      hud.forkL.classList.toggle('sel', playerX <= 0);
      hud.forkR.classList.toggle('sel', playerX > 0);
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

function startGame() {
  sound.init();
  resetRun();
  state = 'countdown';
  countdown = 3;
  lastBeep = Math.ceil(countdown) + 1;
  showScreen(null);
  $('hud').classList.remove('hidden');
  controls.classList.toggle('hidden', !isTouch);
  controls.classList.add('active');
  controls.classList.toggle('tilt', settings.tilt);
  controls.classList.toggle('autogas', settings.autoGas);
  tiltNeutral = null; // recalibrate on next reading
  if (settings.tilt && !tiltListening) {
    enableTilt().then((ok) => {
      if (ok) return;
      // Motion access refused: fall back to on-screen steering so the car stays drivable.
      settings.tilt = false;
      store.set('tilt', false);
      controls.classList.remove('tilt');
    });
  }
  sound.startMusic(settings.station);
  sound.setMusic(settings.music); // pause may have faded the music out
  showMsg(`STAGE 1 · ${THEMES[stages[0].theme].name}`, 1200);
}

function showResults(goal) {
  state = 'results';
  sound.stopLoops();
  const final = Math.floor(score);
  const isBest = final > best;
  if (isBest) {
    best = final;
    store.set('best', best);
  }
  $('resTitle').textContent = goal ? 'GOAL!' : 'TIME UP';
  $('resScore').textContent = String(final).padStart(7, '0');
  $('resBest').textContent = isBest ? 'NEW BEST!' : 'BEST ' + String(best).padStart(7, '0');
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
  $('optGas').textContent = 'AUTO-GAS: ' + (settings.autoGas ? 'ON' : 'OFF');
  $('optSteer').textContent = 'STEERING: ' + (settings.tilt ? 'TILT' : 'BUTTONS');
  $('optMusic').textContent = 'MUSIC: ' + (settings.music ? 'ON' : 'OFF');
  $('optSfx').textContent = 'SOUND FX: ' + (settings.sfx ? 'ON' : 'OFF');
  $('pMusic').textContent = 'MUSIC: ' + (settings.music ? 'ON' : 'OFF');
  $('best').textContent = 'BEST ' + String(best).padStart(7, '0');
  $('optGas').classList.toggle('hidden', !isTouch);
  $('optSteer').classList.toggle('hidden', !isTouch);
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
  on('startBtn', startGame);
  on('optGas', () => {
    settings.autoGas = !settings.autoGas;
    store.set('autoGas', settings.autoGas);
    syncSettingsUI();
  });
  on('optSteer', async () => {
    if (!settings.tilt) {
      const ok = await enableTilt();
      if (!ok) {
        $('optSteer').textContent = 'TILT NOT AVAILABLE';
        return;
      }
    }
    settings.tilt = !settings.tilt;
    store.set('tilt', settings.tilt);
    syncSettingsUI();
  });
  on('optMusic', () => setMusic(!settings.music));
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
      checkForUpdate();
    }
  });
  window.addEventListener('pageshow', checkForUpdate);
  // iOS can interrupt audio (calls, Siri); resume on next touch.
  document.addEventListener('touchend', () => { if (sound.ctx && sound.ctx.state !== 'running') sound.ctx.resume(); }, { passive: true });
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('a2hs').classList.toggle('hidden', !(iOS && !standalone));
  for (const s of STATIONS.keys()) document.querySelector(`[data-station="${s}"]`).textContent = STATIONS[s].name;
}

// iOS only grants motion access from a user gesture, so there tilt is re-enabled on START.
if (settings.tilt && !(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')) enableTilt();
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
  if (state !== 'title' && state !== 'results') updateHud();
  requestAnimationFrame(frame);
}

resize();
bindUI();
toTitle();
requestAnimationFrame(frame);

// expose for debugging/tests
window.__offrun = { get state() { return state; }, get cars() { return cars; }, get speed() { return speed; }, get position() { return position; }, get stages() { return stages; }, get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; }, get playerX() { return playerX; }, set position(v) { position = v; } };

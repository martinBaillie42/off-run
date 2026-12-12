#!/usr/bin/env node
// Screenshots of Off-Run for checking graphics work, taken in headless Chromium with Playwright.
// No web server is needed: Playwright serves the repo's files itself. Math.random is seeded, so
// a seed always builds the same track, scenery and traffic. The sound is off.
//
//   node tools/shots.js [options] <shot>...  screenshots in the game, paused for each one
//   node tools/shots.js --list               the sprites on the stage, and which segments they're on
//   node tools/shots.js --sheet [sprite]...  the sprites on their own (tools/sheet.html)
//   node tools/shots.js --smoke              drive to the goal and start again; fails on any error
//
// Each shot puts the camera somewhere and saves a screenshot named after the shot:
//   start         the start of the stage (in stage 1, the starting grid)
//   1200          segment 1200 of the track (stage 1 starts at 0)
//   gantry        12 segments before the stage's first sprite whose name starts with "gantry"
//   gantry-45     45 segments before it
//   gantry#2-8    8 segments before the second one
// Sprite names are getSprite keys (js/art.js). The course furniture is arch:START,
// arch:CHECKPOINT, arch:GOAL, sign:-1 (left), sign:1 (right), gantry and cushion. --list shows
// the scenery too.
//
// --sheet takes sprite names (add |L for the left-hand copy), car:N or car:N:front for traffic
// model N, player:T:B for your car (turn -1, 0 or 1; brake 0 or 1), or a whole group: furniture
// (the default), scenery, traffic or player.
//
// Options:
//   --out DIR      where the screenshots go (default: off-run-shots in the system temp folder)
//   --name NAME    start each file name with NAME-
//   --size WxH     window size in CSS pixels (default 960x540)
//   --dpr N        device pixel ratio (default 1; 2 or 3 for a phone's screen)
//   --seed N       seed for Math.random (default 7)
//   --stage N      take the shots in stage N (1 to 5), keeping left at each fork
//   --route LRRL   or pick the branches, one letter per fork: --route LRRL ends in stage 5
//   --theme T      repaint the track as region T: a number from 0, or a name such as "neon city"
//                  (with --sheet, the sky behind the sprites)
//   --lane N       put your car in lane N, counting out from the centre line (default 0)
//   --x X          or X road units across (0 is the centre line, a lane is 0.85)
//   --no-traffic   take the traffic off the road
//   --hud          keep the HUD, which is hidden by default so it doesn't cover the road
//
// Needs Playwright (preinstalled in Claude Code cloud sessions), which is deliberately not in
// package.json: npm ci would replace the preinstalled copy. Elsewhere:
//   npm install --no-save playwright && npx playwright install chromium
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'http://offrun.local';
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};
// The course furniture, which --theme keeps. Everything else by the road is the region's scenery.
const FURNITURE = '^(arch|sign|gantry|cushion)\\b';

function usage() {
  const lines = [];
  for (const l of fs.readFileSync(__filename, 'utf8').split('\n').slice(1)) {
    if (!l.startsWith('//')) break;
    lines.push(l.replace(/^\/\/ ?/, ''));
  }
  console.log(lines.join('\n'));
}

function fail(msg) {
  console.error(`shots: ${msg}`);
  process.exit(2);
}

function parseArgs(argv) {
  const o = {
    out: path.join(os.tmpdir(), 'off-run-shots'), name: '', size: [960, 540], dpr: 1, seed: 7, stage: 0, route: null,
    theme: null, lane: 0, x: null, traffic: true, hud: false, list: false, sheet: false, smoke: false, args: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => (i + 1 < argv.length ? argv[++i] : fail(`${a} needs a value`));
    const num = () => { const v = val(); return Number.isFinite(+v) ? +v : fail(`${a} needs a number, not ${v}`); };
    switch (a) {
      case '--out': o.out = path.resolve(val()); break;
      case '--name': o.name = val(); break;
      case '--size': {
        const m = val().match(/^(\d+)x(\d+)$/);
        o.size = m ? [+m[1], +m[2]] : fail('--size wants WxH, such as 960x540');
        break;
      }
      case '--dpr': o.dpr = num(); break;
      case '--seed': o.seed = num(); break;
      case '--stage': o.stage = num(); break;
      case '--route': o.route = val().toUpperCase(); break;
      case '--theme': o.theme = val(); break;
      case '--lane': o.lane = num(); break;
      case '--x': o.x = num(); break;
      case '--no-traffic': o.traffic = false; break;
      case '--hud': o.hud = true; break;
      case '--list': o.list = true; break;
      case '--sheet': o.sheet = true; break;
      case '--smoke': o.smoke = true; break;
      case '-h': case '--help': usage(); process.exit(0); break;
      default:
        if (a.startsWith('--')) fail(`unknown option ${a} (see --help)`);
        o.args.push(a);
    }
  }
  if (o.route !== null && !/^[LR]{1,4}$/.test(o.route)) fail('--route wants one to four letters, each L or R');
  if (o.stage && (o.stage < 1 || o.stage > 5 || o.stage % 1)) fail('--stage wants 1 to 5');
  if (o.route !== null && o.stage && o.stage !== o.route.length + 1) fail(`--route ${o.route} ends in stage ${o.route.length + 1}`);
  if (o.route === null) o.route = 'L'.repeat(Math.max(0, (o.stage || 1) - 1));
  if (!o.list && !o.sheet && !o.smoke && !o.args.length) { usage(); process.exit(2); }
  return o;
}

// "gantry#2-8" -> 8 segments before the second segment with a sprite whose key starts "gantry".
// A distance follows a dash, but not one straight after a colon: "sign:-1" is the left sign.
function parseShot(arg) {
  if (arg === 'start') return { label: arg, start: true };
  if (/^\d+$/.test(arg)) return { label: arg, seg: +arg };
  let prefix = arg, back = 12, nth = 1, m;
  if ((m = prefix.match(/^(.*[^:])-(\d+)$/))) { prefix = m[1]; back = +m[2]; }
  if ((m = prefix.match(/^(.+)#(\d+)$/))) { prefix = m[1]; nth = +m[2]; }
  return { label: arg, prefix, back, nth };
}

function outFile(o, label) {
  return path.join(o.out, `${o.name ? o.name + '-' : ''}${label.replace(/[^\w.-]+/g, '_')}.png`);
}

// A page with the repo served at ORIGIN, Math.random seeded and the sound off. Page errors and
// console errors go in o.problems; any request that would leave ORIGIN is blocked.
async function openPage(browser, o, [width, height]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: o.dpr });
  const problems = o.problems;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN) {
      problems.push(`blocked a request to ${url.href}`);
      return route.abort();
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return route.fulfill({ status: 404, body: 'not found' });
    }
    return route.fulfill({ status: 200, body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || 'application/octet-stream' });
  });
  await context.addInitScript((seed) => {
    // mulberry32: a small seeded generator in place of Math.random, so a run can be repeated
    window.__offrunSeed = (s) => {
      let a = s >>> 0;
      Math.random = () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    window.__offrunSeed(seed);
    try {
      localStorage.setItem('offrun.music', 'false');
      localStorage.setItem('offrun.sfx', 'false');
    } catch { /* storage unavailable */ }
  }, o.seed);
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console error: ${m.text()}`);
    else if (m.type() === 'warning') console.warn(`console warning: ${m.text()}`);
  });
  return page;
}

// Loads the game and presses START. The title screen's attract mode has been using random
// numbers, so they're seeded again first: the track is built from the seed alone.
async function startRace(page, seed) {
  await page.goto(`${ORIGIN}/index.html`);
  await page.waitForFunction(() => window.__offrun && window.__offrun.state === 'title');
  await page.evaluate((s) => window.__offrunSeed(s), seed);
  await page.click('#startBtn');
  await page.waitForFunction(() => window.__offrun.state === 'countdown');
}

const waitFor = (page, fn, arg, what, timeout = 10000) =>
  page.waitForFunction(fn, arg, { timeout }).catch(() => { throw new Error(`timed out waiting for ${what}`); });

// Jumps past the nose of stage k's fork on the chosen side of the gore, then to its checkpoint.
async function takeFork(page, k, right) {
  await page.evaluate(([k, right]) => {
    const o = window.__offrun, st = o.stages[k];
    o.timeLeft = 999;
    o.position = o.segments[st.nose].p1.world.z + 1;
    const seg = o.segAt(o.pz);
    o.playerX = right ? seg.g1 + 0.4 : seg.g0 - 0.4;
  }, [k, right]);
  await waitFor(page, (k) => window.__offrun.stages.length > k + 1, k, `the fork in stage ${k + 1}`);
  await page.evaluate((k) => {
    const o = window.__offrun, st = o.stages[k];
    o.position = o.segments[st.cp].p1.world.z - (o.pz - o.position) + 1;
    // You're standing still here: clear the traffic that could run into you (more comes along).
    for (let i = o.cars.length - 1; i >= 0; i--) if (Math.abs(o.cars[i].z - o.pz) < 60 * 200) o.cars.splice(i, 1);
  }, k);
  await waitFor(page, (k) => window.__offrun.stages[k].passed, k, `the checkpoint in stage ${k + 1}`);
}

// The stage's region and landmarks, and (for --list) every sprite on it with its segments.
function stageInfo(page, idx, withSprites) {
  return page.evaluate(async ([idx, withSprites]) => {
    const { THEMES } = await import('/js/art.js?v=__BUILD__');
    const o = window.__offrun, st = o.stages[idx], segs = o.segments;
    const info = { region: THEMES[st.theme].name, start: st.start, end: Math.min(st.end, segs.length) - 1, cp: st.cp, nose: st.nose, total: segs.length };
    if (withSprites) {
      const seen = new Map();
      for (let i = st.start; i <= info.end; i++) {
        for (const sp of segs[i].sprites) {
          if (!sp.key) continue;
          const at = seen.get(sp.key) || seen.set(sp.key, []).get(sp.key);
          if (at[at.length - 1] !== i) at.push(i);
        }
      }
      info.sprites = [...seen];
    }
    return info;
  }, [idx, withSprites]);
}

function printStage(n, info) {
  const fork = info.nose === undefined ? 'the goal' : `fork nose ${info.nose}, checkpoint`;
  console.log(`stage ${n}: ${info.region}, segments ${info.start}-${info.end}; ${fork} ${info.cp}`);
}

function printSprites(info) {
  const furniture = new RegExp(FURNITURE);
  const rows = info.sprites.sort((a, b) => furniture.test(b[0]) - furniture.test(a[0]) || b[1].length - a[1].length || a[1][0] - b[1][0]);
  const w = Math.max(...rows.map(([k]) => k.length));
  for (const [key, at] of rows) {
    const list = at.slice(0, 8).join(' ') + (at.length > 8 ? ' ...' : '');
    console.log(`  ${key.padEnd(w)}  x${String(at.length).padEnd(4)} ${list}`);
  }
}

async function game(browser, o) {
  const shots = o.args.map(parseShot);
  const page = await openPage(browser, o, o.size);
  await startRace(page, o.seed);
  if (o.route.length) {
    await waitFor(page, () => window.__offrun.state === 'playing', null, 'the countdown');
    for (let k = 0; k < o.route.length; k++) await takeFork(page, k, o.route[k] === 'R');
    await page.waitForTimeout(500); // let the checkpoint's flash fade before pausing
  }
  // Paused, nothing moves: the camera goes where it's put, and the traffic stays where it is.
  await page.keyboard.press('KeyP');
  await waitFor(page, () => window.__offrun.state === 'paused', null, 'the pause');
  const repaint = await page.evaluate(async ([theme, traffic, furniture]) => {
    const o = window.__offrun;
    if (!traffic) o.cars.length = 0;
    if (theme === null) return {};
    const { THEMES } = await import('/js/art.js?v=__BUILD__');
    const t = /^\d+$/.test(theme) ? +theme : THEMES.findIndex((T) => T.name.toLowerCase() === theme.toLowerCase());
    if (!THEMES[t]) return { error: `no region ${theme}: try 0-${THEMES.length - 1} or one of ${THEMES.map((T) => T.name.toLowerCase()).join(', ')}` };
    const re = new RegExp(furniture);
    const keep = o.segments.map((sg) => sg.sprites.filter((sp) => re.test(sp.key || '')));
    o.setTheme(t);
    o.segments.forEach((sg, i) => sg.sprites.push(...keep[i]));
    return { region: THEMES[t].name };
  }, [o.theme, o.traffic, FURNITURE]);
  if (repaint.error) throw new Error(repaint.error);
  await page.addStyleTag({ content: `#pause${o.hud ? '' : ', #hud, #msg, #controls'} { display: none !important; }` });

  const idx = o.route.length;
  const info = await stageInfo(page, idx, o.list);
  if (repaint.region) info.region += ` repainted as ${repaint.region}`;
  printStage(idx + 1, info);
  if (o.list) printSprites(info);
  for (const shot of shots) {
    const where = await page.evaluate(([idx, shot]) => {
      const o = window.__offrun, st = o.stages[idx], segs = o.segments;
      if (shot.start) return { seg: st.start };
      if (shot.seg !== undefined) return shot.seg < segs.length ? { seg: shot.seg } : { error: `the track so far is ${segs.length} segments long` };
      let n = 0;
      for (let i = st.start; i < Math.min(st.end, segs.length); i++) {
        const sp = segs[i].sprites.find((s) => s.key && s.key.startsWith(shot.prefix));
        if (sp && ++n === shot.nth) return { seg: Math.max(0, i - shot.back), at: i, key: sp.key };
      }
      return { error: `stage ${idx + 1} has ${n ? 'only ' + n : 'no'} sprite${n === 1 ? '' : 's'} starting "${shot.prefix}"` };
    }, [idx, shot]);
    if (where.error) {
      o.problems.push(`${shot.label}: ${where.error}`);
      continue;
    }
    await page.evaluate(([i, lane, x]) => {
      const o = window.__offrun;
      o.position = o.segments[i].p1.world.z;
      if (x !== null) { o.playerX = x; return; }
      // the lane's centre, worked out as laneX in js/main.js does
      const s = o.segAt(o.pz);
      const b = s.med + (Math.max(0, Math.min(lane, s.n + s.nx - 1)) + 0.5) * 0.85;
      o.playerX = b + (s.nL !== null && b > s.sp ? s.sr : s.sl);
    }, [where.seg, o.lane, o.x]);
    // two frames: one drawn with the camera in its new place, then that one on screen
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const file = outFile(o, shot.label);
    await page.screenshot({ path: file });
    console.log(`${file}  (camera at segment ${where.seg}${where.key ? `, ${where.key} at ${where.at}` : ''})`);
  }
}

async function sheet(browser, o) {
  const page = await openPage(browser, o, [1200, 800]);
  const q = new URLSearchParams();
  for (const k of o.args.length ? o.args : ['furniture']) q.append('k', k);
  if (o.theme !== null) q.set('theme', o.theme);
  await page.goto(`${ORIGIN}/tools/sheet.html?${q}`);
  await waitFor(page, () => window.__done || window.__error, null, 'the sheet', 30000);
  const err = await page.evaluate(() => window.__error);
  if (err) throw new Error(err);
  const file = outFile(o, 'sheet');
  await page.screenshot({ path: file, fullPage: true });
  console.log(file);
}

// Starts a race, drives through every fork to the goal, then starts again from the results.
async function smoke(browser, o) {
  const page = await openPage(browser, o, o.size);
  const step = async (what, fn) => {
    process.stdout.write(`${what}... `);
    try {
      await fn();
    } catch (e) {
      console.log('failed');
      throw e;
    }
    console.log('ok');
  };
  const jump = (seg) => page.evaluate((seg) => {
    // into the middle of the road ahead (of the left branch, at a fork)
    const o = window.__offrun;
    o.timeLeft = 999;
    o.position = o.segments[seg].p1.world.z;
    const s = o.segAt(o.pz);
    o.playerX = s.g1 > s.g0 ? (s.sl + s.g0) / 2 : (s.sl + s.er) / 2;
  }, seg);
  await step('start', async () => {
    await startRace(page, o.seed);
    await waitFor(page, () => window.__offrun.state === 'playing', null, 'the countdown');
  });
  await page.keyboard.down('ArrowUp');
  await step('accelerate', () => waitFor(page, () => window.__offrun.speed > 5000, null, 'the car to get going'));
  for (let k = 0; ; k++) {
    const st = await page.evaluate((k) => {
      const s = window.__offrun.stages[k];
      return { nose: s.nose, cp: s.cp };
    }, k);
    if (st.nose === undefined) {
      await step(`stage ${k + 1}: the goal`, async () => {
        await jump(st.cp - 30);
        await waitFor(page, () => window.__offrun.state === 'goal', null, 'the goal');
        await waitFor(page, () => window.__offrun.state === 'results', null, 'the results', 20000);
      });
      break;
    }
    await step(`stage ${k + 1}: the fork`, async () => {
      await jump(st.nose - 30);
      await waitFor(page, (k) => window.__offrun.stages.length > k + 1, k, 'the fork');
    });
    await step(`stage ${k + 1}: the checkpoint`, async () => {
      await jump(st.cp - 30);
      await waitFor(page, (k) => window.__offrun.stages[k].passed, k, 'the checkpoint');
    });
  }
  await page.screenshot({ path: outFile(o, 'smoke-results') });
  await step('race again', async () => {
    await page.click('#rAgain');
    await waitFor(page, () => window.__offrun.state === 'playing', null, 'the countdown');
    await waitFor(page, () => window.__offrun.speed > 5000, null, 'the car to get going');
  });
  await page.keyboard.up('ArrowUp');
  await page.screenshot({ path: outFile(o, 'smoke-again') });
  console.log(`${outFile(o, 'smoke-results')}\n${outFile(o, 'smoke-again')}`);
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    fail('needs Playwright: npm install --no-save playwright && npx playwright install chromium');
  }
  fs.mkdirSync(o.out, { recursive: true });
  o.problems = [];
  const browser = await chromium.launch();
  try {
    await (o.smoke ? smoke : o.sheet ? sheet : game)(browser, o);
  } catch (e) {
    o.problems.push(e.message);
  } finally {
    await browser.close();
  }
  for (const p of o.problems) console.error(p);
  if (o.problems.length) process.exit(1);
  if (o.smoke) console.log('smoke test passed');
}

main();

// Off-Run's art style: a mature, cel-animated anime look. Themes are colour-graded, every
// procedural canvas from art.js is finished with hard two-tone cel shading and thin linework at
// load time, skies get painted clouds, and each frame gets speed lines, a vignette and grain.

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STYLE = {
  ink: [30, 22, 40], // line colour
  inkW: 0.008, // road and barrier line width (road units)
};

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslToRgb([h, s, l]) {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => {
    t = (t + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
const hsl = (h, fn) => rgbToHex(hslToRgb(fn(rgbToHsl(hexToRgb(h)))));

// ---------------------------------------------------------------------------
// Theme grading
// ---------------------------------------------------------------------------
function mapColors(o, fn) {
  if (typeof o === 'string') return o[0] === '#' ? fn(o) : o;
  if (Array.isArray(o)) return o.map((v) => mapColors(v, fn));
  if (o && typeof o === 'object') {
    for (const k of Object.keys(o)) if (k !== 'name' && k !== 'objects' && k !== 'style') o[k] = mapColors(o[k], fn);
  }
  return o;
}

export function fxTheme(t) {
  // film grade: a touch less saturation, deeper upper sky
  mapColors(t, (h) => hsl(h, ([a, s, l]) => [a, s * 0.88, l]));
  t.sky[0] = hsl(t.sky[0], ([a, s, l]) => [a, Math.min(1, s * 1.15), l * 0.8]);
}

// Sharpness: on high-density screens the frame and the art are drawn at 2x so they are not
// stretched and smoothed. Capped at 2 to keep the frame rate on phones with 3x screens.
export const RES = (typeof devicePixelRatio === 'number' && devicePixelRatio > 1.25) ? 2 : 1;

// ---------------------------------------------------------------------------
// Pixel helpers
// ---------------------------------------------------------------------------
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}
function pixels(c) {
  const g = c.getContext('2d', { willReadFrequently: true });
  return [g, g.getImageData(0, 0, c.width, c.height)];
}

// Mask of pixels on a colour or alpha boundary.
function edgeMask(d, w, h, thr) {
  const m = new Uint8Array(w * h);
  const at = (x, y) => (y * w + x) * 4;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = at(x, y), a = d[i + 3] > 110;
      if (!a) continue;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) { m[y * w + x] = 1; break; }
        const j = at(nx, ny);
        if (d[j + 3] <= 110) { m[y * w + x] = 2; break; } // silhouette edge
        const diff = Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
        if (diff > thr && (d[i] + d[i + 1] + d[i + 2]) <= (d[j] + d[j + 1] + d[j + 2])) { m[y * w + x] = 1; break; }
      }
    }
  }
  return m;
}
function dilate(m, w, h, r) {
  let cur = m;
  for (let k = 0; k < r; k++) {
    const nx = new Uint8Array(cur);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = cur[y * w + x];
        if (!v) continue;
        if (x > 0 && !nx[y * w + x - 1]) nx[y * w + x - 1] = v;
        if (x < w - 1 && !nx[y * w + x + 1]) nx[y * w + x + 1] = v;
        if (y > 0 && !nx[(y - 1) * w + x]) nx[(y - 1) * w + x] = v;
        if (y < h - 1 && !nx[(y + 1) * w + x]) nx[(y + 1) * w + x] = v;
      }
    cur = nx;
  }
  return cur;
}

// Mature cel animation: hard two-tone shading (cool shadow side, warm rim light from the
// upper left), lightness flattened to flat paint, and a thin dark line on colour edges.
// opts.lines: a same-size canvas to trace the linework from instead of src (e.g. a version
// without reflections, so only real part edges get outlined).
function animeSprite(src, lineW, opts = {}) {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const [, img] = pixels(c);
  const d = img.data, w = c.width, h = c.height;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
  const ld = opts.lines ? pixels(opts.lines)[1].data : d;
  const lines = dilate(edgeMask(ld, w, h, 80), w, h, lineW - 1);
  const k = Math.max(2, Math.round(Math.min(w, h) * 0.16));
  const rim = Math.max(1, Math.round(k * 0.18));
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] <= 110) { out[i + 3] = 0; continue; }
      out[i + 3] = 255;
      let [hh, ss, ll] = rgbToHsl([d[i], d[i + 1], d[i + 2]]);
      ll = Math.round(ll * 5) / 5 * 0.6 + ll * 0.4; // flatten gradients into paint
      let rgb = hslToRgb([hh, ss, ll]);
      const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      if (lum < 235) {
        if (!solid(x + k, y + (k >> 1)) || !solid(x + (k >> 1), y + k)) {
          rgb = [rgb[0] * 0.58, rgb[1] * 0.56, rgb[2] * 0.72 + 14]; // cool shadow side
        } else if (!solid(x - rim, y - rim)) {
          rgb = rgb.map((v, q) => v + ([255, 236, 210][q] - v) * 0.45); // warm rim light
        }
      }
      if (lines[y * w + x]) rgb = rgb.map((v, q) => v * 0.22 + STYLE.ink[q] * 0.78);
      out[i] = rgb[0]; out[i + 1] = rgb[1]; out[i + 2] = rgb[2];
    }
  img.data.set(out);
  g.putImageData(img, 0, 0);
  return c;
}

// Painted cumulus banks with hard cel shading and thin cirrus streaks.
function animeClouds(c, theme) {
  const w = c.width, h = c.height;
  const g = c.getContext('2d');
  const r = rng(theme.name.length * 977 + theme.sky[0].charCodeAt(3));
  const night = (theme.stars || 0) > 0.5;
  const mixc = (a, b, t) => rgbToHex(hexToRgb(a).map((v, i) => v + (hexToRgb(b)[i] - v) * t));
  const warm = theme.sun ? theme.sun.c2 : '#cfd8ff';
  const lit = night ? mixc(theme.sky[1], '#8fa0d0', 0.35) : mixc(mixc(theme.sky[2], '#ffffff', 0.55), warm, 0.25);
  const mid = night ? mixc(theme.sky[0], theme.sky[1], 0.6) : mixc(theme.sky[1], theme.sky[2], 0.45);
  const shadow = night ? mixc(theme.sky[0], '#000000', 0.2) : mixc(theme.sky[1], theme.sky[0], 0.35);
  // cirrus
  g.save();
  g.globalAlpha = night ? 0.18 : 0.35;
  g.fillStyle = lit;
  for (let i = 0; i < 14; i++) {
    const y = h * (0.08 + r() * 0.35), x = r() * w, len = w * (0.08 + r() * 0.2);
    g.beginPath();
    g.ellipse(x, y, len, 1 + r() * 2.5, -0.03, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // cumulus
  const n = 4 + Math.floor(r() * 3);
  for (let b = 0; b < n; b++) {
    let cx = r() * w;
    if (theme.sun && Math.abs(cx - w / 2) < w * 0.12) cx += (cx < w / 2 ? -1 : 1) * w * 0.14;
    const base = h * (0.55 + r() * 0.3), size = h * (0.08 + r() * 0.12), spread = size * (2 + r() * 2.5);
    const puffs = [];
    for (let i = 0; i < 46; i++) {
      const px = cx + (r() - 0.5) * spread * 2;
      const t = Math.max(0, 1 - Math.abs(px - cx) / spread);
      const pr = size * (0.14 + r() * 0.26) * (0.45 + t * 0.8);
      puffs.push([px, base - pr * 0.3 - r() * size * 1.6 * t * t, pr]);
    }
    const draw = (col, dx, dy, sk) => {
      g.fillStyle = col;
      g.beginPath();
      for (const [x, y, pr] of puffs) {
        g.moveTo(x + dx + pr * sk * 1.5, y + dy);
        g.ellipse(x + dx, y + dy, pr * sk * 1.5, pr * sk, 0, 0, Math.PI * 2);
      }
      g.fill();
    };
    g.save();
    g.beginPath();
    g.rect(0, 0, w, base); // flat cloud base
    g.clip();
    draw(shadow, 0, 0, 1);
    draw(mid, -size * 0.1, -size * 0.12, 0.86);
    draw(lit, -size * 0.18, -size * 0.24, 0.64);
    g.restore();
  }
}

export function fxSprite(src, opts) {
  return animeSprite(src, (src.width / RES > 200 ? 2 : 1) * RES, opts);
}

export function fxLayer(c) {
  return animeSprite(c, RES);
}

export function fxSky(c, theme) {
  animeClouds(c, theme);
  return c;
}

// ---------------------------------------------------------------------------
// Per-frame finishing
// ---------------------------------------------------------------------------
let grain = null, vignette = null, vigKey = '';

export function postFrame(ctx, W, H, info) {
  // speed lines
  const sp = info.speed || 0;
  const amt = Math.max(0, (sp - 0.8) / 0.2) * 0.7 + (info.boosting ? 1 : 0);
  if (amt > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.6, amt * 0.45)})`;
    const R = Math.hypot(W, H);
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, wd = 0.004 + Math.random() * 0.01;
      const r0 = 0.36 + Math.random() * 0.16;
      ctx.moveTo(info.cx + Math.cos(a) * W * r0, info.cy + Math.sin(a) * H * r0);
      ctx.lineTo(info.cx + Math.cos(a - wd) * R, info.cy + Math.sin(a - wd) * R);
      ctx.lineTo(info.cx + Math.cos(a + wd) * R, info.cy + Math.sin(a + wd) * R);
    }
    ctx.fill();
    ctx.restore();
  }
  // vignette + film grain
  const k = W + 'x' + H;
  if (vigKey !== k) {
    vigKey = k;
    const [c, g] = canvas(W, H);
    const gr = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.48, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, 'rgba(10,6,20,0)');
    gr.addColorStop(1, 'rgba(10,6,20,0.45)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    vignette = c;
    const [n, ng] = canvas(128, 128);
    const img = ng.createImageData(128, 128), r = rng(3);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = r() * 22;
    }
    ng.putImageData(img, 0, 0);
    grain = ctx.createPattern(n, 'repeat');
  }
  ctx.drawImage(vignette, 0, 0);
  ctx.save();
  ctx.translate(-Math.random() * 128, -Math.random() * 128);
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, W + 128, H + 128);
  ctx.restore();
}

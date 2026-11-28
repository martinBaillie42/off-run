// Art-style layer: recolours themes, post-processes every procedural canvas at load time and
// adds an optional per-frame pass. The base art in art.js stays the same; a style changes how
// it is finished.

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STYLES = ['classic', 'pixel', 'comic', 'neon', 'watercolor', 'anime'];
const param = new URLSearchParams(location.search).get('style');
export const STYLE_NAME = STYLES.includes(param) ? param : 'classic';
export const STYLE = {
  name: STYLE_NAME,
  res: STYLE_NAME === 'pixel' ? 352 : 960, // internal render resolution (long side)
  smooth: STYLE_NAME !== 'pixel',
  ink: STYLE_NAME === 'anime' ? [30, 22, 40] : STYLE_NAME === 'comic' ? [24, 14, 36] : STYLE_NAME === 'watercolor' ? [92, 64, 48] : null,
  inkW: STYLE_NAME === 'comic' ? 0.03 : STYLE_NAME === 'anime' ? 0.008 : 0.016,
  // central barrier: [face, top] colours, or null for concrete
  barrier: STYLE_NAME === 'neon' ? [[14, 8, 26], [255, 60, 220]] : null,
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
const PAPER = [246, 236, 216];

// Neon accent of a colour: full saturation, bright. Greys get a magenta default.
const neonize = (h) => hsl(h, ([hh, s]) => (s < 0.15 ? [0.88, 1, 0.62] : [hh, 1, 0.6]));
const darkTint = (h, l) => hsl(h, ([hh, s, ll]) => [hh, Math.min(1, s * 1.2 + 0.1), Math.min(ll, l)]);

// ---------------------------------------------------------------------------
// Theme recolouring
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
  if (STYLE_NAME === 'comic') {
    mapColors(t, (h) => hsl(h, ([a, s, l]) => [a, Math.min(1, s * 1.25), l]));
  } else if (STYLE_NAME === 'anime') {
    // film grade: a touch less saturation, deeper upper sky
    mapColors(t, (h) => hsl(h, ([a, s, l]) => [a, s * 0.88, l]));
    t.sky[0] = hsl(t.sky[0], ([a, s, l]) => [a, Math.min(1, s * 1.15), l * 0.8]);
  } else if (STYLE_NAME === 'watercolor') {
    mapColors(t, (h) => {
      const c = hexToRgb(hsl(h, ([a, s, l]) => [a, s * 0.72, l]));
      return rgbToHex(c.map((v, i) => v + (PAPER[i] - v) * 0.3));
    });
  } else if (STYLE_NAME === 'neon') {
    const accent = neonize(t.rumble[1]);
    const accent2 = neonize(t.far && t.far.edge ? t.far.edge : t.sky[2]);
    t.sky = [darkTint(t.sky[0], 0.04), darkTint(t.sky[1], 0.1), darkTint(t.sky[2], 0.24)];
    t.stars = Math.max(t.stars || 0, 0.7);
    if (t.sun) t.sun = { c1: neonize(t.sun.c1 === '#ffffff' ? '#ffe14d' : t.sun.c1), c2: accent, r: Math.max(0.14, t.sun.r), stripes: true };
    if (t.far) Object.assign(t.far, { color: darkTint(t.far.color, 0.08), edge: accent2, snow: t.far.snow ? darkTint(t.far.color, 0.14) : undefined, lit: t.far.lit ? neonize(t.far.lit) : undefined });
    if (t.near) Object.assign(t.near, { color: darkTint(t.near.color, 0.05), edge: accent, lit: t.near.lit ? neonize(t.near.lit) : undefined });
    t.grass = [darkTint(t.grass[0], 0.06), darkTint(t.grass[0], 0.06)];
    if (t.water) t.water.c = [darkTint(t.water.c[0], 0.12), darkTint(t.water.c[0], 0.1)];
    t.road = [darkTint(t.road[0], 0.1), darkTint(t.road[0], 0.085)];
    t.rumble = [accent, rgbToHex(hexToRgb(accent).map((v) => v * 0.55))];
    t.lane = accent2;
    t.grid = accent;
    t.fog = darkTint(t.sky[2], 0.12);
    t.rain = false;
  }
}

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

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);
function ditherPosterize(c, levels, ditherAmt) {
  const [g, img] = pixels(c);
  const d = img.data, w = c.width;
  const step = 255 / (levels - 1);
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4, x = p % w, y = (p / w) | 0;
    const t = BAYER[(y & 3) * 4 + (x & 3)] * step * ditherAmt;
    for (let k = 0; k < 3; k++) d[i + k] = Math.round(clamp(d[i + k] + t, 0, 255) / step) * step;
    d[i + 3] = d[i + 3] > 110 ? 255 : 0;
  }
  g.putImageData(img, 0, 0);
  return c;
}

// ---------------------------------------------------------------------------
// Per-style canvas finishing
// ---------------------------------------------------------------------------
function pixelSprite(src) {
  // Halve the resolution, crush the palette and add a 1px dark outline.
  const w = Math.max(2, Math.round(src.width / 2)), h = Math.max(2, Math.round(src.height / 2));
  const [c, g] = canvas(w + 2, h + 2);
  g.imageSmoothingEnabled = true;
  g.drawImage(src, 1, 1, w, h);
  ditherPosterize(c, 6, 0.6);
  const [g2, img] = pixels(c);
  const d = img.data, W = c.width, H = c.height;
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3]) continue;
      let hit = -1;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = (ny * W + nx) * 4;
        if (d[j + 3]) { hit = j; break; }
      }
      if (hit >= 0) {
        out[i] = d[hit] * 0.25; out[i + 1] = d[hit + 1] * 0.2; out[i + 2] = d[hit + 2] * 0.3 + 20; out[i + 3] = 255;
      }
    }
  img.data.set(out);
  g2.putImageData(img, 0, 0);
  return c;
}

function inkSprite(src, ink, thick, alphaInk = 1, wash = false) {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const [, img] = pixels(c);
  const d = img.data, w = c.width, h = c.height;
  const m = dilate(edgeMask(d, w, h, wash ? 120 : 70), w, h, thick - 1);
  const r = rng(w * 31 + h);
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (wash) {
      // pastel wash, paper granulation and pigment pooling at the edges
      if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
      const n = 1 + (r() - 0.5) * 0.12;
      for (let k = 0; k < 3; k++) d[i + k] = (d[i + k] + (PAPER[k] - d[i + k]) * 0.2) * n;
      d[i + 3] = 255;
    } else if (d[i + 3] > 0) d[i + 3] = d[i + 3] > 110 ? 255 : 0;
    if (m[p] && d[i + 3]) {
      const a = alphaInk * (wash && m[p] === 1 ? 0.55 : 1);
      for (let k = 0; k < 3; k++) d[i + k] = d[i + k] + (ink[k] - d[i + k]) * a;
    }
  }
  if (wash) {
    // second, softer pooled rim just inside the silhouette
    const rim = dilate(edgeMask(d, w, h, 9999), w, h, 3);
    for (let p = 0; p < w * h; p++) if (rim[p] === 2) for (let k = 0; k < 3; k++) d[p * 4 + k] *= 0.88;
  }
  g.putImageData(img, 0, 0);
  return c;
}

// Flat comic colouring: lightness snapped to three tones, saturation pushed up.
function celShade(src) {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const [, img] = pixels(c);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const [h, s, l] = rgbToHsl([d[i], d[i + 1], d[i + 2]]);
    const L = l < 0.3 ? 0.18 : l < 0.62 ? 0.46 : l < 0.86 ? 0.72 : 0.95;
    const o = hslToRgb([h, Math.min(1, s * 1.3), L * 0.7 + l * 0.3]);
    d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
  }
  g.putImageData(img, 0, 0);
  return c;
}

function neonSprite(src) {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const [, img] = pixels(c);
  const d = img.data, w = c.width, h = c.height;
  const m = dilate(edgeMask(d, w, h, 50), w, h, 1);
  const src2 = new Uint8ClampedArray(d);
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (!src2[i + 3]) continue;
    const lum = 0.3 * src2[i] + 0.59 * src2[i + 1] + 0.11 * src2[i + 2];
    if (m[p]) {
      const n = hexToRgb(neonize(rgbToHex([src2[i], src2[i + 1], src2[i + 2]])));
      d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    } else if (lum > 200) {
      // lights and lit windows keep burning
    } else {
      const k = 0.16;
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k * 1.4 + 0.02;
      d[i + 3] = src2[i + 3] > 110 ? 255 : src2[i + 3];
    }
  }
  g.putImageData(img, 0, 0);
  // soft halo
  const [o, og] = canvas(w, h);
  const [s, sg] = canvas(Math.max(1, w >> 2), Math.max(1, h >> 2));
  sg.drawImage(c, 0, 0, s.width, s.height);
  og.globalAlpha = 0.9;
  og.drawImage(s, 0, 0, w, h);
  og.globalAlpha = 1;
  og.drawImage(c, 0, 0);
  return o;
}


// Mature cel animation: hard two-tone shading (cool shadow side, warm rim light from the
// upper left), lightness flattened to flat paint, and a thin dark line on colour edges.
function animeSprite(src, lineW) {
  const [c, g] = canvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const [, img] = pixels(c);
  const d = img.data, w = c.width, h = c.height;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
  const lines = dilate(edgeMask(d, w, h, 80), w, h, lineW - 1);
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

export function fxSprite(src) {
  switch (STYLE_NAME) {
    case 'pixel': return pixelSprite(src);
    case 'comic': return inkSprite(celShade(src), STYLE.ink, Math.max(2, Math.round(Math.min(src.width, src.height) / 70)));
    case 'watercolor': return inkSprite(src, STYLE.ink, 1, 0.8, true);
    case 'neon': return neonSprite(src);
    case 'anime': return animeSprite(src, src.width > 200 ? 2 : 1);
    default: return src;
  }
}

export function fxLayer(c) {
  switch (STYLE_NAME) {
    case 'pixel': return ditherPosterize(c, 7, 0.9);
    case 'comic': return inkSprite(celShade(c), STYLE.ink, 3);
    case 'watercolor': return inkSprite(c, STYLE.ink, 1, 0.5, true);
    case 'anime': return animeSprite(c, 1);
    default: return c;
  }
}

export function fxSky(c, theme) {
  const w = c.width, h = c.height;
  if (STYLE_NAME === 'anime') { animeClouds(c, theme); return c; }
  if (STYLE_NAME === 'pixel') return ditherPosterize(c, 7, 1);
  if (STYLE_NAME === 'comic') {
    // cel bands + pop-art halftone
    const [g, img] = pixels(c);
    const d = img.data, step = 255 / 5;
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / step) * step * 0.9 + d[i + k] * 0.1;
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(24,14,36,0.3)';
    const cell = 7;
    for (let y = 0; y < h; y += cell)
      for (let x = (y / cell) % 2 ? cell / 2 : 0; x < w; x += cell) {
        const r = (1 - y / h) * cell * 0.42;
        if (r < 0.4) continue;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    return c;
  }
  if (STYLE_NAME === 'watercolor') {
    const [g, img] = pixels(c);
    const d = img.data, r = rng(5);
    // soft blotches: a few random low-frequency waves
    const waves = Array.from({ length: 5 }, () => [r() * 0.02 + 0.004, r() * 0.03 + 0.006, r() * 6, r() * 6]);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (const [fx, fy, px, py] of waves) v += Math.sin(x * fx + px + Math.sin(y * fy + py) * 2);
        const k = 1 + v * 0.018 + (r() - 0.5) * 0.04;
        const i = (y * w + x) * 4;
        for (let q = 0; q < 3; q++) d[i + q] *= k;
      }
    g.putImageData(img, 0, 0);
    return c;
  }
  return c;
}

// ---------------------------------------------------------------------------
// Per-frame finishing
// ---------------------------------------------------------------------------
let bloomA = null, bloomB = null, paper = null, paperKey = '';
let grain = null, vignette = null, vigKey = '';

export function postFrame(ctx, cvs, W, H, info = {}) {
  if (STYLE_NAME === 'anime') {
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
    return;
  }
  if (STYLE_NAME === 'neon') {
    const bw = Math.max(1, W >> 3), bh = Math.max(1, H >> 3);
    if (!bloomA || bloomA[0].width !== bw * 2) {
      bloomA = canvas(bw * 2, bh * 2);
      bloomB = canvas(bw, bh);
    }
    bloomA[1].drawImage(cvs, 0, 0, bw * 2, bh * 2);
    bloomB[1].drawImage(bloomA[0], 0, 0, bw, bh);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.35;
    ctx.drawImage(bloomA[0], 0, 0, W, H);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(bloomB[0], 0, 0, W, H);
    ctx.restore();
    // scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  } else if (STYLE_NAME === 'watercolor') {
    const k = W + 'x' + H;
    if (paperKey !== k) {
      paperKey = k;
      const [c, g] = canvas(W, H);
      const img = g.createImageData(W, H);
      const d = img.data, r = rng(11);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const fib = Math.sin(x * 0.9 + Math.sin(y * 0.13) * 3) * 6;
          const stain = Math.sin(x * 0.011 + Math.sin(y * 0.017) * 2.5) * Math.sin(y * 0.009 + x * 0.004) * 14;
          const v = 232 + (r() - 0.5) * 34 + fib + stain;
          const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
          const vig = 1 - Math.max(0, dx * dx * 0.5 + dy * dy * 0.6 - 0.25) * 0.35;
          d[i] = v * vig + 10; d[i + 1] = v * vig + 4; d[i + 2] = v * vig - 8; d[i + 3] = 255;
        }
      g.putImageData(img, 0, 0);
      paper = c;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(paper, 0, 0);
    ctx.restore();
  }
}

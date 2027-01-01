'use strict';
/* ───────── 공통 도구 + 도트 그림 도구 ───────── */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
function rngOf(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const rgb = (r, g, b) => (clamp(r | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(b | 0, 0, 255);
function mix(a, b, t) {
  return rgb(lerp((a >> 16) & 255, (b >> 16) & 255, t), lerp((a >> 8) & 255, (b >> 8) & 255, t), lerp(a & 255, b & 255, t));
}
const mul = (c, k) => rgb(((c >> 16) & 255) * k, ((c >> 8) & 255) * k, (c & 255) * k);
const css = c => '#' + (c & 0xffffff).toString(16).padStart(6, '0');

/* 한 색에서 그림자 2단계 · 밝은면 2단계를 뽑는다 (그림자는 보랏빛, 밝은면은 누런빛으로) */
const RAMPS = new Map();
function ramp(c) {
  if (Array.isArray(c)) return c;
  let r = RAMPS.get(c);
  if (!r) {
    const lum = ((c >> 16) & 255) * .3 + ((c >> 8) & 255) * .59 + (c & 255) * .11, dk = clamp((lum - 40) / 80, 0, 1);
    RAMPS.set(c, r = [mix(mul(c, .5), 0x1e1238, .34), mix(mul(c, .76), 0x2c1b54, .2), c,
      mix(mix(mul(c, 1.42), 0xffd8c0, .05), mix(c, 0xfff0c0, .3), dk), mix(mix(mul(c, 1.95), 0xffe6d8, .1), mix(c, 0xffffff, .62), dk)]);
  }
  return r;
}

const LX = -.46, LY = -.66, LZ = .6;

class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.ox = 0; this.oy = 0; }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x]; }
  px(x, y, c) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c === null ? 0 : (0xff000000 | c) >>> 0; return this; }
  pxs(list, c) { for (let i = 0; i < list.length; i += 2) this.px(list[i], list[i + 1], c); return this; }
  /* fn(x,y) → 밝기(-1~1) 또는 NaN(바깥) */
  paint(x0, y0, x1, y1, fn, c, o) {
    o = o || {};
    const R = ramp(c), W = this.w, H = this.h, ox = this.ox, oy = this.oy;
    x0 = Math.max(0, Math.floor(x0 + ox)); y0 = Math.max(0, Math.floor(y0 + oy));
    x1 = Math.min(W - 1, Math.ceil(x1 + ox)); y1 = Math.min(H - 1, Math.ceil(y1 + oy));
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw <= 0 || bh <= 0) return this;
    const m = new Int8Array(bw * bh).fill(-1);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const t = fn(x + x0 + .5 - ox, y + y0 + .5 - oy);
      if (t !== t || t === null || t === undefined) continue;
      if (o.clip && !this.d[(y + y0) * W + x + x0]) continue;
      m[y * bw + x] = o.flat !== undefined ? o.flat : (t > .8 ? 4 : t > .42 ? 3 : t > -.2 ? 2 : t > -.6 ? 1 : 0);
    }
    const line = o.line !== 0, lc = o.lc !== undefined ? o.lc : R[0];
    const out = [];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = m[y * bw + x]; if (k < 0) continue;
      let col = R[k];
      if (line) {
        const gx = x + x0, gy = y + y0;
        const L = x > 0 ? m[y * bw + x - 1] : -1, Ri = x < bw - 1 ? m[y * bw + x + 1] : -1, U = y > 0 ? m[(y - 1) * bw + x] : -1, D = y < bh - 1 ? m[(y + 1) * bw + x] : -1;
        if ((L < 0 && this.at(gx - 1, gy)) || (Ri < 0 && this.at(gx + 1, gy)) || (U < 0 && this.at(gx, gy - 1)) || (D < 0 && this.at(gx, gy + 1))) col = lc;
      }
      out.push((y + y0) * W + x + x0, (0xff000000 | col) >>> 0);
    }
    for (let i = 0; i < out.length; i += 2) this.d[out[i]] = out[i + 1];
    return this;
  }
  ell(cx, cy, rx, ry, c, o) {
    o = o || {};
    const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), R = Math.max(rx, ry) + 1, b = o.bias || 0;
    const top = o.top === undefined ? -1e9 : o.top, bot = o.bot === undefined ? 1e9 : o.bot;
    return this.paint(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      if (y < top || y > bot) return NaN;
      const dx = x - cx, dy = y - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry, r2 = u * u + v * v;
      if (r2 > 1) return NaN;
      const nz = Math.sqrt(1 - r2), nx = u * cs - v * sn, ny = u * sn + v * cs;
      return nx * LX + ny * LY + nz * LZ + b - .1;
    }, c, o);
  }
  cap(x1, y1, x2, y2, r1, r2, c, o) {
    o = o || {}; if (r2 === undefined) r2 = r1;
    const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1e-6, R = Math.max(r1, r2) + 1, b = o.bias || 0;
    return this.paint(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const t = clamp(((x - x1) * dx + (y - y1) * dy) / L2, 0, 1), r = lerp(r1, r2, t), ex = x - x1 - dx * t, ey = y - y1 - dy * t, d = Math.hypot(ex, ey);
      if (d > r) return NaN;
      const u = ex / r, v = ey / r, nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return u * LX + v * LY + nz * LZ + b - .1;
    }, c, o);
  }
  poly(pts, c, o) {
    o = o || {};
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1, n = pts.length / 2, b = o.bias || 0;
    const kx = o.kx === undefined ? .75 : o.kx, ky = o.ky === undefined ? .35 : o.ky;
    return this.paint(x0, y0, x1, y1, (x, y) => {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins ? -((x - cx) / hw * kx + (y - cy) / hh * ky) + .12 + b : NaN;
    }, c, o);
  }
  rect(x, y, w, h, c, o) { return this.poly([x, y, x + w, y, x + w, y + h, x, y + h], c, o); }
  /* 1픽셀 선 */
  line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) this.px(Math.floor(lerp(x1, x2, i / n)), Math.floor(lerp(y1, y2, i / n)), c);
    return this;
  }
  /* 있는 픽셀 위에만 점 찍기 */
  on(x, y, c) { const X = Math.round(x + this.ox), Y = Math.round(y + this.oy); if (this.at(X, Y)) this.d[Y * this.w + X] = (0xff000000 | c) >>> 0; return this; }
  outline(c) {
    const W = this.w, H = this.h, s = this.d.slice();
    const A = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : s[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (s[y * W + x]) continue;
      const n = A(x, y - 1) || A(x - 1, y) || A(x + 1, y) || A(x, y + 1);
      if (n) this.d[y * W + x] = (0xff000000 | (c !== undefined ? c : mix(mul(n & 0xffffff, .3), 0x160d20, .55))) >>> 0;
    }
    return this;
  }
  blit(src, dx, dy, flip) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const v = src.d[y * src.w + (flip ? src.w - 1 - x : x)]; if (!v) continue;
      const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.d[Y * this.w + X] = v;
    }
    return this;
  }
  /* 색 전체를 다른 색 쪽으로 */
  tint(c, t) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = (0xff000000 | mix(this.d[i] & 0xffffff, c, t)) >>> 0; return this; }
  image() {
    const im = new ImageData(this.w, this.h), o = new Uint32Array(im.data.buffer), s = this.d;
    for (let i = 0; i < s.length; i++) { const v = s[i]; if (v) o[i] = ((v & 0xff00ff00) | ((v & 0xff) << 16) | ((v >>> 16) & 0xff)) >>> 0; }
    return im;
  }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(this.image(), 0, 0); return c; }
}

/* 값 노이즈 */
function noise2(seed) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const f = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  f.h = h; f.fbm = (x, y) => f(x, y) * .5 + f(x * 2.1 + 7, y * 2.1 + 3) * .3 + f(x * 4.3 + 1, y * 4.3 + 9) * .2;
  return f;
}

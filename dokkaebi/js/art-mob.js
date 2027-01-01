'use strict';
/* ───────── 요괴 도트 ─────────
   각 함수는 (p, f) 를 받아 4장짜리 움직임을 그린다. 발끝은 캔버스 아래에서 3칸 위 */
const SW = [0, 1, 0, -1], BB = [0, 1, 0, 1];
const MA = {
  eyes(p, x, y, g, c, big) { // 동그란 눈
    for (const s of [0, 1]) { const ex = x + s * g; p.ell(ex, y, big || 2.6, (big || 2.6) + .5, 0xffffff, { flat: 4 }); p.ell(ex + .7, y + .4, (big || 2.6) * .5, (big || 2.6) * .62, c || 0x241626, { flat: 2, line: 0 }); p.px(ex, y - 1, 0xffffff); }
  },
  dots(p, x, y, g, c) { for (const s of [0, 1]) { p.pxs([x + s * g, y - 1, x + s * g, y, x + s * g, y + 1, x + 1 + s * g, y - 1, x + 1 + s * g, y, x + 1 + s * g, y + 1], c || 0x241626); p.px(x + s * g, y - 1, 0xffffff); } },
  angry(p, x, y, g, c) { p.line(x - 2, y - 4, x + 1, y - 2, c || 0x241626); p.line(x + g + 2, y - 4, x + g - 1, y - 2, c || 0x241626); },
  grin(p, x, y, w, c) { p.paint(x, y, x + w, y + 4, (a, b) => { const u = (a - x - w / 2) / (w / 2), t = y + .4 + (1 - u * u) * 2.8; return Math.abs(u) < 1 && b > y && b < t ? 0 : NaN; }, c || 0x7a2430, { flat: 0, line: 0 }); for (let i = 1; i < w - 1; i += 2) p.on(x + i, y, 0xffffff); },
  foot(p, x, y, c, r) { p.ell(x, y, r || 3.2, (r || 3.2) * .62, c); },
  hand(p, x1, y1, x2, y2, c, r) { p.cap(x1, y1, x2, y2, r || 1.6, r || 1.6, c); p.ell(x2, y2, (r || 1.6) + .7, (r || 1.6) + .7, c); },
  flame(p, x, y, w, h, f, cs) { // 불꽃 3겹
    cs = cs || [0xe8482c, 0xff9a3a, 0xffe87a];
    for (let k = 0; k < 3; k++) { const s = 1 - k * .3, W = w * s, H = h * s; p.paint(x - W - 2, y - H - 2, x + W + 2, y + 3, (px, py) => { const t = (y - py) / H; if (t < -.18 || t > 1) return NaN; const sway = Math.sin(t * 5 + f * 1.57 + k) * W * .32 * t, ww = W * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t), 1.35))) * (t < 0 ? 1 + t * 3 : 1); return Math.abs(px - x - sway) < ww ? .2 + t * .2 : NaN; }, cs[k], { line: 0 }); }
  }
};

const MOB_ART = {
  /* ── 억새벌 ── */
  bitjaru: { w: 40, h: 46, d(p, f) { // 빗자루깨비
    const x = 20, b = BB[f];
    p.cap(x - 4, 38 + b, x - 6, 41, 2, 1.6, 0x8a5a34); p.cap(x + 4, 38 + b, x + 7, 41, 2, 1.6, 0x8a5a34); MA.foot(p, x - 7, 42, 0xd8b264); MA.foot(p, x + 8, 42, 0xd8b264);
    for (let i = 0; i < 13; i++) { const a = -2.62 + i * .175, L = 17 + (i % 3) * 2 + (i + f) % 2; p.cap(x + Math.cos(a) * 5, 19 + b, x + Math.cos(a) * L, 20 + b + Math.sin(a) * L, 2, .7, i % 2 ? 0xe4bd62 : 0xcf9f46, { line: i % 2 }); }
    MA.hand(p, x - 7, 28 + b, x - 13, 26 + SW[f] * 3, 0x8a5a34, 1.3); MA.hand(p, x + 7, 28 + b, x + 13, 26 - SW[f] * 3, 0x8a5a34, 1.3);
    p.poly([x - 7, 18 + b, x + 7, 18 + b, x + 8, 37 + b, x + 5, 40 + b, x - 5, 40 + b, x - 8, 37 + b], 0xb9824a); p.poly([x - 8, 17 + b, x + 8, 17 + b, x + 7.6, 21 + b, x - 7.6, 21 + b], 0xd8463c); p.line(x - 7, 19 + b, x + 7, 19 + b, 0xffb39a);
    MA.eyes(p, x - 2, 27 + b, 7); MA.grin(p, x - 3, 32 + b, 9);
  } },
  jipsin: { w: 40, h: 34, d(p, f) { // 짚신깨비
    const x = 20, b = [0, 2, 0, -1][f];
    p.ell(x, 27 + b * .5, 15, 5, 0xb98a3e); p.ell(x + 1, 22 + b, 15, 8, 0xe2bd68, { rot: .06 });
    for (let i = 0; i < 9; i++) p.on(x - 11 + i * 3, 25 + b + (i % 2), 0xa8782f), p.on(x - 10 + i * 3, 27 + b, 0xa8782f);
    for (let i = 0; i < 6; i++) p.line(x + 4 + i * 2, 15 + b + i, x + 7 + i * 1.6, 21 + b, i % 2 ? 0xf6dfa0 : 0xb98a3e);
    p.ell(x - 5, 17 + b, 8, 4.6, 0x4a2f22, { flat: 0 }); MA.eyes(p, x - 9, 15 + b, 7, 0x241626, 2.8); p.poly([x + 3, 26 + b, x + 13, 25 + b, x + 11, 30 + b, x + 6, 30 + b], 0xd85a5a); p.on(x + 5, 26 + b, 0xffffff); p.on(x + 9, 26 + b, 0xffffff); p.on(x + 12, 25 + b, 0xffffff);
    p.cap(x - 14, 20 + b, x - 17, 14 + b, 1, .8, 0xb98a3e);
  } },
  heosu: { w: 48, h: 52, d(p, f) { // 허수아비 졸개
    const x = 24, b = BB[f], s = SW[f] * 2;
    p.cap(x, 38, x, 48, 1.8, 1.6, 0x8a5a34); p.cap(x - 19, 25 + s, x + 19, 25 - s, 1.3, 1.3, 0x8a5a34);
    p.poly([x - 16, 22 + s, x - 5, 21, x - 5, 29, x - 16, 28 + s], 0x7b8fb8); p.poly([x + 5, 21, x + 16, 22 - s, x + 16, 28 - s, x + 5, 29], 0x7b8fb8);
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) p.line(x + q * 17, 25 + s * -q, x + q * (20 + i % 2), 22 + i * 3 + s * -q, 0xe4bd62);
    p.poly([x - 7, 20, x + 7, 20, x + 9, 39 + b, x - 9, 39 + b], 0x8ba0c8); p.poly([x + 1, 28, x + 6, 28, x + 6, 33, x + 1, 33], 0xd87a5a); p.poly([x - 8, 31, x + 8, 31, x + 8.4, 33.6, x - 8.4, 33.6], 0x9c6a3a);
    for (let i = 0; i < 6; i++) p.line(x - 8 + i * 3, 39 + b, x - 9 + i * 3.4, 42 + b, 0xe4bd62);
    p.ell(x + .5, 15 + b, 7.6, 7, 0xe8cf9c); p.pxs([x - 3, 14 + b, x - 2, 15 + b, x - 2, 13 + b, x - 4, 15 + b, x - 4, 13 + b], 0x4a2f22); p.ell(x + 5, 14 + b, 1.8, 1.8, 0x4a2f22, { flat: 0, line: 0 }); for (let i = 0; i < 4; i++) p.pxs([x - 2 + i * 2, 18 + b, x - 1 + i * 2, 19 + b], 0xa8443e);
    p.paint(x - 14, 0, x + 14, 12 + b, (px, py) => { const t = (py - b) / 11.5; if (t < 0 || t > 1) return NaN; const u = (px - x) / (t * 13.5 + .8); return Math.abs(u) < 1 ? -u * .7 + .1 + (Math.floor(u * 6 + 9) % 2 ? .2 : -.12) : NaN; }, 0xd8a84e);
  } },
  /* ── 대숲골 ── */
  juksun: { w: 36, h: 46, d(p, f) { // 죽순도령
    const x = 18, b = BB[f];
    MA.foot(p, x - 5 + SW[f], 42, 0x6a4a32); MA.foot(p, x + 5 - SW[f], 42, 0x6a4a32);
    MA.hand(p, x - 9, 30 + b, x - 14, 32 + SW[f] * 2 + b, 0x8dbb58, 1.6); MA.hand(p, x + 9, 30 + b, x + 14, 32 - SW[f] * 2 + b, 0x8dbb58, 1.6);
    p.paint(x - 12, 3 + b, x + 12, 42 + b, (px, py) => { const t = (py - 4 - b) / 36; if (t < 0 || t > 1) return NaN; const w = 1 + Math.pow(t, .72) * 10; const u = (px - x) / w; if (Math.abs(u) > 1) return NaN; const lay = ((t * 5.2 - Math.abs(u) * .7) % 1 + 1) % 1; return -u * .7 + .12 + (lay < .16 ? -.65 : lay > .8 ? .25 : 0); }, 0xb88a54);
    for (const [a, h] of [[-6, 34], [6, 31], [0, 14]]) p.poly([x + a - 3, h + b, x + a, h - 9 + b, x + a + 3, h + b], 0x86b24a, { line: 0 });
    p.ell(x + 1, 28.5 + b, 8, 6.6, 0xf3e4b8); MA.dots(p, x - 2, 28 + b, 6); p.on(x - 4, 31 + b, 0xf09a80); p.on(x + 7, 31 + b, 0xf09a80); p.pxs([x + 1, 32 + b, x + 2, 32 + b], 0x9a4a3a); p.poly([x - 2, 6 + b, x - 8, 1 + b, x, 3 + b], 0x9ccc5a); p.poly([x + 1, 6 + b, x + 7, 0 + b, x + 1, 3 + b], 0x7ab04a);
  } },
  yeoubul: { w: 38, h: 46, air: 7, d(p, f) { // 여우불
    const x = 19; MA.flame(p, x, 36, 13, 32, f, [0x2f62d8, 0x58b4f8, 0xcff6ff]);
    p.poly([x - 9, 23, x - 10, 11, x - 2, 18], 0x3f7be6); p.poly([x + 10, 23, x + 11, 11, x + 3, 18], 0x3f7be6); p.poly([x - 7, 20, x - 8, 14, x - 4, 18], 0xd6f4ff, { line: 0 }); p.poly([x + 8, 20, x + 9, 14, x + 5, 18], 0xd6f4ff, { line: 0 });
    p.ell(x + .5, 26, 10, 8, 0x8fd4ff); p.ell(x + 1, 29, 6, 4, 0xf2fdff, { line: 0 }); p.pxs([x - 5, 25, x - 4, 24, x - 3, 24, x - 2, 25, x + 4, 25, x + 5, 24, x + 6, 24, x + 7, 25], 0x1c2a5a); p.pxs([x + 1, 28, x + 2, 28, x + 1, 30, x + 2, 31, x, 31], 0x1c2a5a);
    p.on(x - 5, 28, 0xff9ac0); p.on(x + 8, 28, 0xff9ac0);
  } },
  gaeguri: { w: 42, h: 42, d(p, f) { // 청개구리 서생
    const x = 21, b = [0, 1, 2, 1][f];
    p.ell(x - 11, 35, 5.6, 4.4, 0x5aa83e); p.ell(x + 11, 35, 5.6, 4.4, 0x5aa83e); MA.foot(p, x - 12, 38, 0x8ad25a, 4.6); MA.foot(p, x + 12, 38, 0x8ad25a, 4.6);
    p.ell(x, 29 + b, 11.6, 9.4, 0x74c24a); p.ell(x + 1, 32 + b, 8, 6, 0xf4f0c0, { line: 0 }); p.cap(x - 6, 32 + b, x - 4, 37, 1.9, 1.6, 0x74c24a); p.cap(x + 7, 32 + b, x + 6, 37, 1.9, 1.6, 0x74c24a);
    p.ell(x - 7, 15 + b, 4.4, 4.4, 0x74c24a); p.ell(x + 8, 15 + b, 4.4, 4.4, 0x74c24a); p.ell(x + .5, 20 + b, 12.4, 7.4, 0x80cc54); MA.eyes(p, x - 7, 15 + b, 15, 0x241626, 2.7);
    p.line(x - 8, 23 + b, x - 3, 25 + b, 0x2f5a2a); p.line(x - 3, 25 + b, x + 6, 25 + b, 0x2f5a2a); p.line(x + 6, 25 + b, x + 10, 22 + b, 0x2f5a2a); p.on(x - 9, 21 + b, 0xff9a8a); p.on(x + 11, 20 + b, 0xff9a8a);
    p.poly([x - 5, 14 + b, x - 4, 4 + b, x + 6, 4 + b, x + 7, 14 + b], 0x2f2b38); p.poly([x - 6, 6 + b, x + 1, 2 + b, x + 8, 6 + b, x + 7, 8 + b, x - 5, 8 + b], 0x453f54);
  } },
  /* ── 잊힌 왕릉 ── */
  tou: { w: 38, h: 46, d(p, f) { // 토우병사
    const x = 19, b = BB[f], c = 0xcf8a5e;
    p.cap(x + 13, 8 + b, x + 13, 40, .9, .9, 0x8a5a34); p.poly([x + 11, 9 + b, x + 13, 2 + b, x + 15, 9 + b], 0xb9b3a6);
    p.cap(x - 4, 36 + b, x - 4 + SW[f], 41, 3, 3, c); p.cap(x + 4, 36 + b, x + 4 - SW[f], 41, 3, 3, c);
    p.poly([x - 7, 23 + b, x + 7, 23 + b, x + 9, 38 + b, x - 9, 38 + b], c); p.line(x - 8, 32 + b, x + 8, 32 + b, 0x8a4f34); for (let i = 0; i < 5; i++) p.on(x - 6 + i * 3, 35 + b, 0x8a4f34);
    p.cap(x - 8, 26 + b, x - 11, 32 + b, 2.2, 2, c); p.cap(x + 8, 26 + b, x + 12, 28 + b, 2.2, 2, c);
    p.ell(x, 15 + b, 9, 9.4, 0xd9966a); p.ell(x - 3, 14 + b, 1.8, 2, 0x4a2a22, { flat: 0, line: 0 }); p.ell(x + 5, 14 + b, 1.8, 2, 0x4a2a22, { flat: 0, line: 0 }); p.ell(x + 1, 19.5 + b, 1.9, 2.2, 0x4a2a22, { flat: 0, line: 0 });
    p.poly([x - 9, 11 + b, x - 6, 4 + b, x + 6, 4 + b, x + 9, 11 + b], 0xb9764e); p.ell(x, 4 + b, 2.6, 2.4, 0xb9764e); p.on(x - 5, 8 + b, 0x7aa05a); p.on(x - 4, 8 + b, 0x7aa05a); p.on(x + 6, 34 + b, 0x7aa05a);
  } },
  dalgyal: { w: 38, h: 48, air: 3, d(p, f) { // 달걀귀신
    const x = 19, b = SW[f];
    p.paint(x - 12, 24, x + 12, 46, (px, py) => { const t = (py - 25) / 20; if (t < 0) return NaN; const w = 5.5 + t * 4.4, u = (px - x - Math.sin(t * 4 + f * 1.57) * 1.4 * t) / w; return Math.abs(u) < 1 && py < 42 + Math.sin(px * 1.1 + f) * 2.4 ? -u * .6 + .2 : NaN; }, 0xe8e4f0);
    p.cap(x - 6, 28 + b * .5, x - 12, 32 + b, 2.4, 3, 0xf4f1f8); p.cap(x + 6, 28 + b * .5, x + 12, 32 - b, 2.4, 3, 0xf4f1f8); p.line(x, 26, x + 3, 30, 0xc05a6a); p.line(x + 3, 30, x + 1, 36, 0xc05a6a);
    p.paint(x - 12, 4, x + 12, 34, (px, py) => { const u = (px - x) / 11; return Math.abs(u) < 1 && py > 15 - Math.sqrt(1 - u * u) * 11 && py < 30 + Math.sin(px * 2) * 2 ? -u * .5 : NaN; }, 0x2a2434);
    p.ell(x + 1, 17, 8.4, 10, 0xfbf6ee, { bias: .2 }); p.pxs([x - 4, 15, x - 3, 15, x + 5, 15, x + 6, 15], 0xe4d8d8); p.paint(x - 8, 6, x + 10, 13, (px, py) => { const u = (px - x - 1) / 9; return py < 9.4 + Math.abs(px - x - 1) * .5 && u * u + ((py - 17) / 11) ** 2 < 1 ? .1 : NaN; }, 0x2a2434);
  } },
  dolho: { w: 50, h: 42, d(p, f) { // 돌호랑이
    const x = 25, b = BB[f], c = 0x9aa0a0;
    p.cap(x - 16, 26 + b, x - 20, 14 + b, 2, 1.8, c); p.ell(x - 7, 28 + b, 12, 8, c);
    for (const [a, o] of [[-14, 0], [-6, 1], [4, 0], [12, 1]]) { p.cap(x + a, 31, x + a + (o ? SW[f] : -SW[f]) * 1.5, 37, 3.2, 3.2, c); }
    p.ell(x + 9, 21 + b, 11.4, 10, 0xabb1b0); p.ell(x + 1, 12 + b, 3.4, 3.4, 0xabb1b0); p.ell(x + 17, 12 + b, 3.4, 3.4, 0xabb1b0);
    MA.eyes(p, x + 6, 19 + b, 9, 0x2a2a30, 2.6); p.ell(x + 11, 24 + b, 5.4, 3.6, 0xc6cac6); p.pxs([x + 10, 22 + b, x + 11, 22 + b, x + 12, 22 + b, x + 11, 23 + b], 0x4a4e52); p.line(x + 8, 26 + b, x + 14, 26 + b, 0x4a4e52); p.px(x + 9, 27 + b, 0xffffff); p.px(x + 13, 27 + b, 0xffffff);
    for (const [a, h] of [[-14, 24], [-9, 22], [-4, 23]]) p.line(x + a, h + b, x + a - 1, h + 5 + b, 0x6a7074); p.line(x + 11, 12 + b, x + 11, 15 + b, 0x6a7074); p.line(x + 8, 13 + b, x + 8, 15 + b, 0x6a7074); p.line(x + 14, 13 + b, x + 14, 15 + b, 0x6a7074);
    for (const q of [[-16, 27], [-12, 21], [-11, 21], [-10, 20], [3, 13], [2, 29], [3, 29], [-3, 34]]) p.on(x + q[0], q[1] + b, 0x7fa65a);
  } },
  /* ── 도깨비 장터 ── */
  oedari: { w: 48, h: 52, d(p, f) { // 외다리깨비
    const x = 22, b = [0, -2, 0, 1][f], sk = 0xd9694a;
    p.cap(x, 38 + b, x, 46, 3.6, 3.2, sk); MA.foot(p, x + 2, 47, 0x5a3b2a, 4.8);
    p.cap(x - 9, 25 + b, x - 14, 32 + b + SW[f], 2.6, 2.6, sk); p.ell(x, 30 + b, 10, 9.6, sk); p.poly([x - 10, 33 + b, x + 10, 33 + b, x + 7, 42 + b, x + 2, 39 + b, x - 3, 43 + b, x - 8, 40 + b], 0xe4b04a); for (const [i, j] of [[-6, 36], [-1, 38], [5, 36], [2, 35]]) p.ell(x + i, j + b, 1.2, 1.2, 0x5a3428, { flat: 1, line: 0 });
    for (let i = 0; i < 7; i++) { const a = -2.8 + i * .42; p.poly([x + 1 + Math.cos(a - .3) * 8, 17 + b + Math.sin(a - .3) * 8, x + 1 + Math.cos(a) * 14, 16 + b + Math.sin(a) * 13, x + 1 + Math.cos(a + .3) * 8, 17 + b + Math.sin(a + .3) * 8], 0x3a2a3a, { line: 0 }); }
    p.ell(x + 1, 18 + b, 10, 8.8, 0xe27a58); p.cap(x + 2, 11 + b, x + 3, 4 + b, 2.2, .7, 0xf6e8b8); MA.eyes(p, x - 2, 17 + b, 8, 0x33220a, 2.7); MA.angry(p, x - 2, 17 + b, 8, 0x3a2a3a); MA.grin(p, x - 3, 21 + b, 10); p.px(x - 2, 21 + b, 0xffffff);
    p.cap(x + 9, 25 + b, x + 15, 24 + b - SW[f] * 2, 2.6, 2.6, sk); const cy = 23 + b - SW[f] * 2; p.cap(x + 15, cy + 3, x + 18, cy - 5, 1.4, 1.8, 0x7a5230); p.cap(x + 19, cy - 7, x + 21, cy - 15, 3, 4, 0xa8743c); p.pxs([x + 18, cy - 9, x + 22, cy - 10, x + 19, cy - 14, x + 23, cy - 15], 0xf6e8b8);
  } },
  jangdok: { w: 44, h: 48, d(p, f) { // 장독깨비
    const x = 22, b = BB[f], l = [0, 1, 3, 1][f];
    MA.foot(p, x - 6 + SW[f], 44, 0xc78a5a, 3.6); MA.foot(p, x + 6 - SW[f], 44, 0xc78a5a, 3.6);
    MA.hand(p, x - 13, 28 + b, x - 18, 30 + SW[f] * 2 + b, 0xc78a5a, 1.9); MA.hand(p, x + 13, 28 + b, x + 18, 30 - SW[f] * 2 + b, 0xc78a5a, 1.9);
    p.paint(x - 15, 16 + b, x + 15, 43 + b, (px, py) => { const t = (py - 17 - b) / 25; if (t < 0 || t > 1) return NaN; const w = 8.6 + Math.sin(Math.pow(t, .72) * 3.0) * 6; const u = (px - x) / w; return Math.abs(u) < 1 ? -u * .85 + .05 + (u > -.62 && u < -.4 ? .5 : 0) : NaN; }, 0x7a4230);
    p.paint(x - 15, 29 + b, x + 15, 35 + b, (px, py) => Math.abs(py - (32 + b + Math.sin(px * .7) * 1.4)) < .8 && Math.abs(px - x) < 14 ? .2 : NaN, 0xb0744a, { line: 0, clip: 1 });
    p.ell(x, 18 + b, 9, 2.8, 0x3a1e1a, { flat: 0 }); if (l > 1) MA.dots(p, x - 3, 17 + b, 6, 0xffe27a); p.ell(x, 14 + b - l, 11, 3.4, 0x8a4c36); p.ell(x, 12 + b - l, 7, 2.6, 0x9a5a40); p.ell(x, 10 + b - l, 2.4, 1.8, 0x9a5a40);
    MA.eyes(p, x - 3, 25 + b, 9, 0x241626, 3); p.ell(x + 2, 31 + b, 2.6, 2.2, 0x3a1e1a, { flat: 0, line: 0 }); p.on(x - 7, 29 + b, 0xf08a6a); p.on(x + 10, 29 + b, 0xf08a6a);
  } },
  cheongsa: { w: 36, h: 50, air: 5, d(p, f) { // 청사초롱깨비
    const x = 18, b = SW[f];
    p.line(x, 2, x, 8, 0x8a5a34); p.cap(x - 6, 8, x + 6, 8, 1.2, 1.2, 0x8a5a34);
    p.paint(x - 12, 9, x + 12, 24, (px, py) => { const w = 9.5 + Math.sin((py - 9) / 14 * 1.4) * 1.6, u = (px - x) / w; return Math.abs(u) < 1 && py > 9 && py < 23 ? .35 - Math.abs(u) * .8 + (Math.floor((u + 1) * 3.5) % 2 ? .12 : 0) : NaN; }, 0xf0563c);
    p.paint(x - 12, 22, x + 12, 37, (px, py) => { const w = 11 - Math.max(0, py - 30) * .25, u = (px - x) / w; return Math.abs(u) < 1 && py > 22 && py < 36 ? .35 - Math.abs(u) * .8 + (Math.floor((u + 1) * 3.5) % 2 ? .12 : 0) : NaN; }, 0x3f7fe0);
    p.cap(x - 9, 37, x + 9, 37, 1.2, 1.2, 0x8a5a34); for (const q of [-7, 0, 7]) { p.line(x + q, 38, x + q + b, 43, 0xffd25e); p.px(x + q + b, 44, 0xf0563c); }
    p.ell(x + 1, 22, 7.6, 6.4, 0xfff0b8, { line: 0, bias: .4 }); MA.dots(p, x - 2, 21, 6, 0x5a2a1a); p.pxs([x, 25, x + 1, 26, x + 2, 26, x + 3, 25], 0xb8402c); MA.hand(p, x - 11, 26, x - 15, 23 + b * 2, 0xffd25e, 1.1); MA.hand(p, x + 11, 26, x + 15, 23 - b * 2, 0xffd25e, 1.1);
  } },
  /* ── 이무기 늪 ── */
  dukkeobi: { w: 50, h: 48, d(p, f) { // 두꺼비대감
    const x = 25, b = [0, 1, 2, 1][f], c = 0x9a8a48;
    p.ell(x - 14, 39, 7, 5.4, c); p.ell(x + 14, 39, 7, 5.4, c); MA.foot(p, x - 15, 43, 0xb8a65a, 5.4); MA.foot(p, x + 15, 43, 0xb8a65a, 5.4);
    p.ell(x, 33 + b, 16, 11.4, c); p.ell(x + 1, 37 + b, 11, 7, 0xe8dca8, { line: 0 }); p.cap(x - 8, 37 + b, x - 6, 43, 2.4, 2, c); p.cap(x + 9, 37 + b, x + 8, 43, 2.4, 2, c);
    p.ell(x, 22 + b, 15, 8.4, 0xaa9a52); p.ell(x - 8, 16 + b, 4.6, 4.4, 0xaa9a52); p.ell(x + 9, 16 + b, 4.6, 4.4, 0xaa9a52); p.pxs([x - 10, 16 + b, x - 9, 16 + b, x - 8, 16 + b, x - 7, 16 + b, x + 7, 16 + b, x + 8, 16 + b, x + 9, 16 + b, x + 10, 16 + b, x - 8, 17 + b, x + 9, 17 + b], 0x33220a);
    p.line(x - 11, 24 + b, x + 12, 24 + b, 0x4a3a1a); p.line(x - 11, 24 + b, x - 13, 22 + b, 0x4a3a1a); p.line(x + 12, 24 + b, x + 14, 22 + b, 0x4a3a1a); for (const q of [[-13, 31], [-10, 29], [12, 30], [14, 33], [-12, 20], [4, 19], [13, 20]]) p.ell(x + q[0], q[1] + b, 1.3, 1.2, 0xc8b868, { line: 0, flat: 3 });
    p.ell(x + 1, 11.5 + b, 13, 3, 0x2b2730); p.poly([x - 5, 11 + b, x - 4, 1 + b, x + 6, 1 + b, x + 7, 11 + b], 0x35303c); p.line(x - 5, 9 + b, x + 6, 9 + b, 0xb8402c);
    p.cap(x - 15, 32 + b, x - 21, 28 + SW[f] * 2, 2.2, 2, c); p.paint(x - 30, 16, x - 14, 30, (px, py) => { const ex = px - x + 21, ey = py - 27 - SW[f] * 2, d = Math.hypot(ex, ey); return d < 9 && d > 2 && ey < -1.5 - Math.abs(ex) * .25 ? (Math.floor(Math.atan2(ey, ex) * 5) % 2 ? .5 : 0) : NaN; }, 0xf2ead4);
  } },
  mulgwi: { w: 40, h: 50, d(p, f) { // 물귀신
    const x = 20, b = SW[f];
    p.ell(x, 44, 16, 4, 0x2f8a9a); p.ell(x + b * 2, 43.4, 10, 2.2, 0x8ae0e0, { line: 0 });
    p.paint(x - 12, 18, x + 12, 44, (px, py) => { const t = (py - 20) / 23, w = 7 + t * 4 + Math.sin(t * 6 + f * 1.57) * 1.1, u = (px - x) / w; return Math.abs(u) < 1 ? -u * .7 + .2 : NaN; }, 0x5fc0c4);
    p.cap(x - 8, 26, x - 14, 22 + b * 2, 2.4, 1.8, 0x7ad4d4); p.cap(x + 8, 26, x + 15, 28 - b * 2, 2.4, 1.8, 0x7ad4d4); p.ell(x - 15, 20 + b * 2, 2.2, 2.2, 0x9ae8e4); p.ell(x + 16, 29 - b * 2, 2.2, 2.2, 0x9ae8e4);
    p.ell(x, 15, 10, 9.6, 0x8adcd8);
    p.paint(x - 13, 2, x + 13, 34, (px, py) => { const u = (px - x) / 11.6; if (Math.abs(u) > 1 || py < 15 - Math.sqrt(1 - u * u) * 12.4) return NaN; const open = px > x + 1 && px < x + 7 && py > 10; const L = 24 + Math.sin(px * 1.7 + f * .8) * 4 + Math.abs(u) * 5; return open || py > L ? NaN : -u * .5 + (Math.floor(px) % 3 === 0 ? -.35 : .1); }, 0x20484c);
    p.ell(x + 4, 15.5, 2.4, 3, 0xfff6b0, { flat: 4 }); p.px(x + 4, 16, 0x20302c); p.px(x + 5, 16, 0x20302c); p.px(x + 4, 17, 0x20302c); p.pxs([x - 6, 27, x - 6, 31, x + 6, 34, x - 2, 36], 0xd6fbff); p.cap(x - 9, 8, x - 13, 5, 1, .7, 0x6ab04a); p.cap(x - 9, 9, x - 14, 10, 1, .7, 0x6ab04a);
  } },
  gamulchi: { w: 44, h: 52, d(p, f) { // 가물치 무사
    const x = 21, b = BB[f], c = 0x5a6a4a;
    p.cap(x + 15, 4 + b, x + 13, 46, 1, 1, 0x7a5230); p.poly([x + 12, 8 + b, x + 16, 0 + b, x + 19, 8 + b, x + 15, 11 + b], 0xc9d0da); p.cap(x + 13, 12 + b, x + 18, 14 + b, 1.2, .8, 0xd8463c);
    p.poly([x - 12, 24 + b, x - 19, 18 + b + SW[f], x - 17, 28 + b, x - 20, 36 + b + SW[f], x - 11, 33 + b], 0x7a8a5a); MA.foot(p, x - 5 + SW[f], 47, 0x8a9a5a, 4); MA.foot(p, x + 6 - SW[f], 47, 0x8a9a5a, 4); p.cap(x - 4, 40 + b, x - 5 + SW[f], 45, 2.2, 2, c); p.cap(x + 5, 40 + b, x + 6 - SW[f], 45, 2.2, 2, c);
    p.ell(x, 32 + b, 10.4, 11, c); p.poly([x - 9, 27 + b, x + 10, 27 + b, x + 9, 40 + b, x - 8, 40 + b], 0x8a3a34); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) p.on(x - 7 + i * 4, 30 + j * 4 + b, 0xf2c84a);
    p.poly([x - 4, 9 + b, x - 9, 1 + b, x + 2, 6 + b], 0x7a8a5a); p.ell(x + 2, 17 + b, 12, 9, 0x6a7a54, { rot: .12 }); p.ell(x + 5, 21 + b, 8, 4.4, 0xd8d8a8, { line: 0 }); for (const q of [[-6, 14], [-4, 18], [-1, 11], [-8, 19], [3, 10]]) p.ell(x + q[0], q[1] + b, 1.7, 1.4, 0x33402e, { flat: 1, line: 0 });
    MA.eyes(p, x + 1, 14 + b, 8, 0x241626, 2.5); p.line(x + 1, 21 + b, x + 13, 20 + b, 0x33402e); for (let i = 0; i < 5; i++) p.px(x + 3 + i * 2, 22 + b, 0xffffff); p.cap(x + 9, 30 + b, x + 14, 29 + b, 2.2, 2.2, c);
  } },
  /* ── 불가마 골짜기 ── */
  bulssi: { w: 34, h: 42, air: 4, d(p, f) { // 불씨
    const x = 17; MA.flame(p, x, 33, 12, 30, f); p.ell(x, 28, 9, 7.6, 0xff8a3a, { line: 0, bias: .2 }); MA.eyes(p, x - 3, 27, 7, 0x4a1410, 2.4); MA.angry(p, x - 3, 27, 7, 0x8a2414); MA.grin(p, x - 3, 31, 8, 0x7a1a10); p.cap(x - 9, 30, x - 13, 27 + SW[f] * 2, 1.4, 1, 0xffb04a, { line: 0 }); p.cap(x + 9, 30, x + 13, 27 - SW[f] * 2, 1.4, 1, 0xffb04a, { line: 0 });
  } },
  gamasot: { w: 50, h: 48, d(p, f) { // 가마솥깨비
    const x = 25, b = BB[f], l = [0, 2, 3, 1][f];
    p.cap(x - 9, 37 + b, x - 11 + SW[f], 43, 2.4, 2, 0x3a3c46); p.cap(x + 9, 37 + b, x + 11 - SW[f], 43, 2.4, 2, 0x3a3c46); p.cap(x, 38 + b, x, 44, 2.4, 2, 0x3a3c46); MA.flame(p, x - 5, 44, 3.4, 7, f); MA.flame(p, x + 5, 44, 3.4, 7, f + 1);
    p.ell(x, 28 + b, 17, 13, 0x4c505c, { top: 20 + b }); p.poly([x - 21, 21 + b, x + 21, 21 + b, x + 20, 25 + b, x - 20, 25 + b], 0x5c616e); p.ell(x, 20.5 + b, 16, 3.6, 0xe05a34, { flat: 1 }); p.ell(x - 5, 20 + b, 3, 1.6, 0xffb45a, { line: 0 }); p.ell(x + 6, 20.6 + b, 2.4, 1.3, 0xffd27a, { line: 0 });
    p.ell(x, 16 + b - l, 16, 5, 0x565a68, { bot: 18 + b - l }); p.ell(x, 11 + b - l, 2.8, 2, 0x6a6f7e); p.pxs([x - 11, 8 - l, x - 10, 6 - l, x - 11, 4 - l, x + 11, 7 - l, x + 12, 5 - l, x + 11, 3 - l], 0xf4f0ea);
    MA.eyes(p, x - 4, 30 + b, 11, 0x5a1a10, 3.2); MA.angry(p, x - 4, 29 + b, 11, 0x24262e); p.line(x - 2, 36 + b, x + 6, 36 + b, 0x24262e); p.px(x, 37 + b, 0xffffff); p.px(x + 4, 37 + b, 0xffffff);
  } },
  bulgae: { w: 54, h: 46, d(p, f) { // 불개
    const x = 26, b = [0, -1, 0, 1][f], c = 0x9a2f2a, S = [[-4, 3], [0, 0], [4, -3], [0, 0]][f];
    MA.flame(p, x - 18, 26 + b, 5, 16, f); for (const [a, k] of [[-12, 0], [-8, 1], [6, 1], [10, 0]]) { p.cap(x + a, 30 + b, x + a + S[k], 41, 2.6, 2, k ? c : 0x7a2424); MA.foot(p, x + a + S[k] + 1, 42, 0x4a1a1a, 2.6); }
    p.ell(x - 3, 28 + b, 14, 7.4, c); MA.flame(p, x + 3, 24 + b, 9, 17, f, [0xe8482c, 0xffa03a, 0xffe27a]); p.ell(x + 11, 20 + b, 8.6, 7.4, 0xb23a30); p.poly([x + 5, 15 + b, x + 4, 5 + b, x + 11, 13 + b], 0xb23a30); p.poly([x + 13, 14 + b, x + 17, 5 + b, x + 19, 16 + b], 0xb23a30);
    p.ell(x + 18, 23 + b, 5.4, 3.8, 0xc85a40); p.ell(x + 22, 21.4 + b, 1.5, 1.3, 0x2a1216, { flat: 0, line: 0 }); p.line(x + 15, 26 + b, x + 22, 25 + b, 0x4a1210); p.px(x + 17, 27 + b, 0xffffff); p.px(x + 20, 27 + b, 0xffffff); p.pxs([x + 9, 18 + b, x + 10, 19 + b, x + 11, 19 + b, x + 16, 18 + b, x + 17, 18 + b], 0xfff2a0); p.px(x + 11, 18 + b, 0xfff2a0);
  } },
  /* ── 구름마루 ── */
  mungge: { w: 48, h: 42, air: 6, d(p, f) { // 뭉게구름이
    const x = 24, b = SW[f] * .8, c = 0xf4f7ff;
    for (const [i, j, r] of [[-13, 27, 7.4], [13, 27, 7], [-6, 19, 8.4], [7, 18, 9], [0, 28, 10]]) p.ell(x + i, j + b * (i > 0 ? 1 : -1), r, r * .92, c, { line: 0 }); p.ell(x, 34, 17, 3.4, 0xb9c8f0, { line: 0 });
    p.ell(x + 1, 25, 11, 8, 0xffffff, { line: 0, bias: .2 }); MA.dots(p, x - 4, 24, 8, 0x3a4a7a); p.pxs([x, 28, x + 1, 29, x + 2, 29, x + 3, 28], 0x5a6aa0); p.on(x - 7, 27, 0xffa8b8); p.on(x - 6, 27, 0xffa8b8); p.on(x + 8, 27, 0xffa8b8); p.on(x + 9, 27, 0xffa8b8);
    if (f % 2) p.poly([x - 8, 35, x - 4, 35, x - 6, 38, x - 3, 38, x - 9, 42, x - 7, 38, x - 9, 38], 0xffe25a, { line: 0 }); else p.poly([x + 6, 35, x + 10, 35, x + 8, 38, x + 11, 38, x + 5, 42, x + 7, 38, x + 5, 38], 0xffe25a, { line: 0 });
  } },
  beongae: { w: 46, h: 50, air: 4, d(p, f) { // 번개동자
    const x = 23, b = SW[f];
    for (const [i, j, r] of [[-11, 41, 5.6], [11, 41, 5.4], [0, 42, 7.6], [-5, 39, 5], [6, 39, 5]]) p.ell(x + i, j, r, r * .7, 0xdfe6ff, { line: 0 });
    p.cap(x - 5, 34, x - 5, 38, 2.6, 2.2, 0xf6c89a); p.cap(x + 5, 34, x + 5, 38, 2.6, 2.2, 0xf6c89a); p.poly([x - 7, 24, x + 7, 24, x + 8, 36, x - 8, 36], 0x4a6ad8); p.poly([x - 7, 30, x + 7, 30, x + 7.4, 33, x - 7.4, 33], 0xffe25a);
    MA.hand(p, x - 7, 26, x - 14, 22 + b * 3, 0xf6c89a, 2); MA.hand(p, x + 7, 26, x + 14, 22 - b * 3, 0xf6c89a, 2); p.poly([x - 16, 20 + b * 3, x - 12, 12 + b * 3, x - 13, 17 + b * 3, x - 9, 16 + b * 3, x - 14, 25 + b * 3, x - 14, 20 + b * 3], 0xffe25a, { bias: .3 }); p.poly([x + 13, 20 - b * 3, x + 16, 12 - b * 3, x + 16, 17 - b * 3, x + 20, 16 - b * 3, x + 15, 25 - b * 3, x + 15, 20 - b * 3], 0xffe25a, { bias: .3 });
    for (let i = 0; i < 8; i++) { const a = -3 + i * .4; p.poly([x + Math.cos(a - .3) * 8, 14 + Math.sin(a - .3) * 7, x + Math.cos(a) * 14.5, 13 + Math.sin(a) * 13, x + Math.cos(a + .3) * 8, 14 + Math.sin(a + .3) * 7], 0xf6f0ff, { line: 0 }); }
    p.ell(x + .5, 15, 9.6, 8.6, 0xffd9ae); hairCap(p, x, 14, 10, 9.6, px => 11 + (Math.floor(px) % 3), 0xe8e0ff); MA.dots(p, x - 2, 16, 7, 0x2a3a8a); MA.angry(p, x - 2, 16, 7, 0x8a80b8); p.pxs([x + 1, 20, x + 2, 21, x + 3, 21, x + 4, 20], 0xb04a42); p.cap(x + 1, 6, x + 2, 1, 1.8, .6, 0xffe25a);
  } },
  hakseon: { w: 48, h: 58, d(p, f) { // 학선비
    const x = 22, b = BB[f];
    p.line(x - 2, 42, x - 4 + SW[f] * 2, 54, 0x3a3440); p.line(x + 3, 42, x + 4 - SW[f] * 2, 54, 0x3a3440); p.line(x - 4 + SW[f] * 2, 54, x - 1 + SW[f] * 2, 54, 0x3a3440); p.line(x + 4 - SW[f] * 2, 54, x + 7 - SW[f] * 2, 54, 0x3a3440);
    p.poly([x - 9, 32 + b, x - 20, 38 + b, x - 17, 42 + b, x - 6, 42 + b], 0x33303c); p.ell(x - 1, 36 + b, 11.4, 8.4, 0xfbfaf6, { rot: -.15 }); p.ell(x - 4, 36 + b - (f === 1 ? 2 : 0), 9, 5.4, 0xeeecf4, { rot: -.3 }); p.poly([x - 13, 38 + b, x - 5, 42 + b, x - 14, 43 + b], 0x33303c);
    p.cap(x + 6, 32 + b, x + 9, 18 + b, 3, 2.2, 0xfbfaf6); p.cap(x + 7, 27 + b, x + 8.6, 21 + b, 1.6, 1.2, 0x33303c, { line: 0 }); p.ell(x + 10, 14 + b, 5.6, 5, 0xfbfaf6); p.poly([x + 14, 13 + b, x + 25, 16 + b, x + 14, 17 + b], 0x8a9a6a); p.ell(x + 10, 10.6 + b, 3.4, 1.8, 0xe2483c, { line: 0 }); p.pxs([x + 12, 13 + b, x + 12, 14 + b], 0x241626); p.px(x + 13, 13 + b, 0xffffff);
    p.ell(x + 10, 9 + b, 12, 2.6, 0x2b2730); p.poly([x + 5, 9 + b, x + 6, 1 + b, x + 14, 1 + b, x + 15, 9 + b], 0x35303c); p.line(x + 6, 7 + b, x + 14, 7 + b, 0x6b5f78);
  } },
  /* ── 달빛 궁터 ── */
  daltokki: { w: 46, h: 54, d(p, f) { // 달토끼 병사
    const x = 21, b = BB[f], c = 0xf6f2fb;
    p.cap(x - 4, 11 + b, x - 7, 1 + b, 2.6, 2, c); p.cap(x + 6, 11 + b, x + 10, 1 + b, 2.6, 2, c); p.cap(x - 4.4, 10 + b, x - 6.6, 3 + b, 1, .8, 0xf5a7c0, { line: 0 }); p.cap(x + 6.4, 10 + b, x + 9.6, 3 + b, 1, .8, 0xf5a7c0, { line: 0 });
    MA.foot(p, x - 5 + SW[f], 50, c, 4.4); MA.foot(p, x + 6 - SW[f], 50, c, 4.4); p.ell(x - 10, 41 + b, 3, 3, c); p.ell(x, 38 + b, 10, 10.6, c); p.poly([x - 9, 31 + b, x + 9, 31 + b, x + 9.6, 43 + b, x - 9.6, 43 + b], 0x5a5aa8); p.line(x - 9, 37 + b, x + 9, 37 + b, 0xffe9a0); p.ell(x + 1, 37 + b, 2.6, 2.6, 0xffe9a0);
    p.ell(x + 1, 19 + b, 10.4, 9.4, c); MA.dots(p, x - 2, 19 + b, 7, 0x9a2c4a); p.pxs([x + 2, 22 + b, x + 3, 22 + b], 0xf07a9a); p.px(x + 2, 24 + b, 0x7a5a7a); p.px(x + 3, 24 + b, 0x7a5a7a); p.on(x - 5, 22 + b, 0xffb0c4); p.on(x + 9, 22 + b, 0xffb0c4); p.poly([x - 8, 14 + b, x + 10, 14 + b, x + 9, 17 + b, x - 7, 17 + b], 0x5a5aa8, { line: 1 }); p.paint(x - 3, 9 + b, x + 6, 17 + b, (px, py) => Math.hypot(px - x - 1, py - 13 - b) < 3.6 && Math.hypot(px - x - 2.6, py - 12 - b) > 2.8 ? .5 : NaN, 0xffe9a0);
    p.cap(x + 9, 33 + b, x + 15, 30 + b + SW[f], 2.2, 2.2, c); const my = 30 + b + SW[f]; p.cap(x + 16, my + 12, x + 16, my - 14, 1.6, 1.6, 0xb8864e); p.cap(x + 16, my - 10, x + 16, my - 18, 3.4, 3.4, 0xd8a868); p.cap(x + 16, my + 8, x + 16, my + 14, 3.2, 3.2, 0xd8a868);
  } },
  gungnyeo: { w: 42, h: 54, air: 2, d(p, f) { // 그림자 궁녀
    const x = 21, b = SW[f];
    p.paint(x - 16, 28, x + 16, 52, (px, py) => { const t = (py - 29) / 22; if (t < 0) return NaN; const w = 6 + Math.sin(clamp(t, 0, 1) * 1.5) * 9, u = (px - x) / w; return Math.abs(u) < 1 && py < 48 + Math.sin(px * .9 + f * 1.57) * 2.6 ? -u * .7 + (Math.floor((u + 1) * 4) % 2 ? .1 : -.25) : NaN; }, 0x3a2c6a);
    p.poly([x - 7, 24, x + 7, 24, x + 7.6, 32, x - 7.6, 32], 0x5a3f8e); p.line(x + 1, 24, x + 4, 29, 0xc79bff); p.line(x + 4, 29, x + 2, 36, 0xc79bff); p.cap(x - 7, 27, x - 13, 33 + b, 2.6, 4, 0x4a3680); p.cap(x + 7, 27, x + 13, 33 - b, 2.6, 4, 0x4a3680);
    p.cap(x - 9, 9, x + 9, 9, 6, 6, 0x1e1830); p.ell(x - 11, 14, 4, 5, 0x1e1830); p.ell(x + 11, 14, 4, 5, 0x1e1830); p.ell(x + 1, 17, 8, 8, 0x4a3f74); hairCap(p, x, 15, 9, 8.6, px => 13 + Math.abs(px - x - 1) * .2, 0x1e1830); p.line(x - 11, 7, x + 11, 6, 0xf2c84a); p.pxs([x - 12, 7, x + 12, 6], 0x57d6b0); p.ell(x, 4, 2, 2, 0xe2483c);
    p.pxs([x - 3, 17, x - 2, 17, x - 3, 18, x - 2, 18, x + 4, 17, x + 5, 17, x + 4, 18, x + 5, 18], 0xffffff); p.pxs([x + 1, 22, x + 2, 22], 0xe2483c);
  } },
  eoduk: { w: 46, h: 48, d(p, f) { // 꼬마 어둑시니
    const x = 23, b = [0, 1, 2, 1][f];
    p.paint(x - 21, 4, x + 21, 46, (px, py) => { const a = Math.atan2(py - 30, px - x), r = 14.5 + Math.sin(a * 5 + f * 1.57) * 1.8 + Math.sin(a * 9 - f * 1.57) * 1 + (py < 24 ? 2 - b : b * .4), d = Math.hypot(px - x, (py - 29 - b * .4) * (py > 30 ? 1.15 : .94)); return d < r ? .2 - d / r * .8 - (px - x) / 60 : NaN; }, 0x34284e);
    for (const q of [[-14, 14], [13, 11], [-17, 25], [18, 24], [3, 7]]) p.ell(x + q[0] + SW[f], q[1] - b, 1.6, 1.6, 0x4a3a6e, { line: 0 });
    p.ell(x - 5, 25 + b, 4.6, 5.4, 0xf6f2ff, { flat: 4 }); p.ell(x + 7, 25 + b, 4.6, 5.4, 0xf6f2ff, { flat: 4 }); p.ell(x - 4, 26 + b, 1.8, 2.2, 0x2a1a4a, { flat: 0, line: 0 }); p.ell(x + 8, 26 + b, 1.8, 2.2, 0x2a1a4a, { flat: 0, line: 0 }); MA.grin(p, x - 6, 33 + b, 14, 0xd2446a); p.cap(x - 8, 43, x - 8, 44, 3, 2, 0x34284e); p.cap(x + 8, 43, x + 8, 44, 3, 2, 0x34284e);
  } },
  /* ── 땅굴 ── */
  bakjwi: { w: 48, h: 36, air: 14, d(p, f) { // 박쥐
    const x = 24, w = [-7, -1, 5, -1][f];
    for (const s of [-1, 1]) p.poly([x + s * 6, 14, x + s * 14, 9 + w, x + s * 22, 14 + w * 1.4, x + s * 19, 20 + w, x + s * 15, 18 + w * .6, x + s * 12, 23 + w * .4, x + s * 8, 20], 0x6a4a8a);
    p.poly([x - 7, 12, x - 8, 3, x - 1, 9], 0x7a5a9a); p.poly([x + 8, 12, x + 9, 3, x + 2, 9], 0x7a5a9a); p.ell(x, 17, 9, 8.4, 0x7a5a9a); MA.eyes(p, x - 3, 16, 7, 0x5a1020, 2.5); p.pxs([x, 21, x + 1, 21, x + 2, 21, x + 3, 21], 0x33204a); p.px(x, 22, 0xffffff); p.px(x + 3, 22, 0xffffff); p.pxs([x - 2, 26, x + 3, 26], 0xe2b04a);
  } },
  dudeoji: { w: 44, h: 42, d(p, f) { // 두더지 도둑
    const x = 21, b = BB[f];
    p.ell(x - 11, 24 + b, 8.4, 9, 0xd8c49a); p.cap(x - 9, 14 + b, x - 5, 16 + b, 1.6, 1.6, 0xb8402c); MA.foot(p, x - 4 + SW[f], 38, 0xf0a08a, 3.8); MA.foot(p, x + 7 - SW[f], 38, 0xf0a08a, 3.8);
    p.ell(x + 1, 25 + b, 11, 12, 0x6a4a42); p.ell(x + 3, 30 + b, 7, 7, 0xa88474, { line: 0 }); p.paint(x - 11, 13 + b, x + 13, 21 + b, (px, py) => Math.abs(py - 17 - b) < 3 && ((px - x - 1) / 11.4) ** 2 + ((py - 23 - b) / 12.4) ** 2 < 1 ? .1 : NaN, 0x2a2434); MA.dots(p, x - 1, 17 + b, 7, 0xfff2b0); p.ell(x + 5, 22 + b, 3.6, 2.6, 0xf0a08a); p.px(x + 5, 21 + b, 0xffffff); p.px(x + 3, 26 + b, 0xffffff); p.px(x + 4, 26 + b, 0xffffff); p.px(x + 3, 27 + b, 0xffffff);
    for (const s of [-1, 1]) { const hx = x + 1 + s * 12, hy = 29 + b + SW[f] * s * 2; p.cap(x + 1 + s * 9, 26 + b, hx, hy, 2.8, 3.4, 0xf0a08a); for (let i = -1; i < 2; i++) p.px(hx + i * 2, hy + 4, 0xfff6e8); }
  } },
  sujeong: { w: 38, h: 58, d(p, f) { // 수정 장승
    const x = 19, b = BB[f] * .6, c = 0x66d6e0;
    p.poly([x - 9, 54, x - 10, 16 + b, x - 5, 8 + b, x + 6, 8 + b, x + 11, 16 + b, x + 10, 54], c, { kx: 1 }); p.poly([x - 9, 54, x - 10, 16 + b, x - 5, 8 + b, x - 3, 18 + b, x - 4, 54], 0xb8f6f4, { line: 0 }); p.poly([x - 6, 9 + b, x - 9, 1 + b, x - 1, 6 + b], 0x8aeaf0); p.poly([x + 3, 8 + b, x + 8, 0 + b, x + 9, 10 + b], 0x4ab4d0);
    p.ell(x - 3, 22 + b, 4, 4.4, 0xffffff, { flat: 4 }); p.ell(x + 6, 22 + b, 4, 4.4, 0xffffff, { flat: 4 }); p.ell(x - 2, 22.6 + b, 1.7, 2, 0x18486a, { flat: 0, line: 0 }); p.ell(x + 7, 22.6 + b, 1.7, 2, 0x18486a, { flat: 0, line: 0 }); p.line(x - 7, 16 + b, x - 1, 18 + b, 0x18486a); p.line(x + 10, 16 + b, x + 4, 18 + b, 0x18486a); p.poly([x, 25 + b, x + 4, 25 + b, x + 5, 30 + b, x - 1, 30 + b], 0x9af0f0); p.poly([x - 6, 33 + b, x + 9, 33 + b, x + 7, 40 + b, x - 4, 40 + b], 0x18486a, { flat: 1 }); for (let i = 0; i < 6; i++) p.px(x - 4 + i * 2, 34 + b, 0xffffff); p.px(x - 3, 39 + b, 0xffffff); p.px(x + 6, 39 + b, 0xffffff);
    for (let i = 0; i < 3; i++) p.line(x - 5, 45 + i * 3, x + 6, 45 + i * 3, 0x2f8aa8);
  } },
  geumdwaeji: { w: 44, h: 36, d(p, f) { // 금돼지
    const x = 21, b = [0, -1, 0, 1][f], S = [2, 0, -2, 0][f], c = 0xf6c43c;
    p.cap(x - 14, 18 + b, x - 17, 15 + b, 1, 1, c); for (const [a, k] of [[-9, 1], [-4, -1], [6, 1], [10, -1]]) p.cap(x + a, 26, x + a + S * k, 32, 2.4, 2.2, k > 0 ? c : 0xd89a24);
    p.ell(x - 1, 20 + b, 14.4, 9.8, c); p.ell(x + 11, 18 + b, 8, 7.6, 0xffd45a); p.poly([x + 5, 13 + b, x + 5, 6 + b, x + 11, 11 + b], c); p.poly([x + 13, 11 + b, x + 18, 6 + b, x + 18, 13 + b], c); p.ell(x + 16, 20 + b, 4, 3.2, 0xffb0a0); p.pxs([x + 15, 20 + b, x + 17, 20 + b], 0xa84a3a); MA.dots(p, x + 9, 16 + b, 6, 0x4a2a10); p.pxs([x - 7, 13 + b, x - 6, 12 + b, x - 5, 12 + b, x - 2, 11 + b], 0xffffff); p.line(x - 5, 17 + b, x + 1, 17 + b, 0xb87a1a); p.line(x - 2, 14 + b, x - 2, 21 + b, 0xb87a1a);
  } },

  /* ═══ 우두머리 (96×96) ═══ */
  B1: { w: 96, h: 100, boss: 1, d(p, f) { // 싸리대장군
    const x = 48, b = BB[f];
    p.cap(x + 32, 92, x + 26, 30 + b, 2, 2, 0x7a5230); for (let i = 0; i < 11; i++) { const a = -2.4 + i * .17; p.cap(x + 26, 32 + b, x + 25 + Math.cos(a) * (22 + i % 3 * 2), 30 + b + Math.sin(a) * (24 + i % 2 * 3), 2.2, .8, i % 2 ? 0xe4bd62 : 0xc8963c, { line: i % 2 }); } p.cap(x + 21, 32 + b, x + 31, 32 + b, 2.4, 2.4, 0xd8463c);
    p.cap(x - 10, 78, x - 12 + SW[f], 90, 6, 5, 0x5a4434); p.cap(x + 10, 78, x + 12 - SW[f], 90, 6, 5, 0x5a4434); p.ell(x - 13 + SW[f], 93, 8, 4, 0x33282e); p.ell(x + 14 - SW[f], 93, 8, 4, 0x33282e);
    p.cap(x - 20, 50 + b, x - 29, 64 + b, 7, 6, 0x9c3a34); p.ell(x - 30, 67 + b, 5, 5, 0xb9824a);
    p.poly([x - 21, 44 + b, x + 21, 44 + b, x + 25, 84 + b, x - 25, 84 + b], 0xb8443a); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) p.ell(x - 17 + i * 7 - (j % 2) * 2, 54 + j * 9 + b, 1.6, 1.6, 0xf2c84a, { line: 0 }); p.poly([x - 23, 66 + b, x + 23, 66 + b, x + 23.6, 72 + b, x - 23.6, 72 + b], 0x3a2a3a); p.ell(x + 1, 69 + b, 5, 4.6, 0xf2c84a);
    p.ell(x - 21, 46 + b, 9, 6.4, 0xd8564a); p.ell(x + 21, 46 + b, 9, 6.4, 0xd8564a); p.cap(x + 20, 50 + b, x + 27, 58 + b, 6.4, 6, 0x9c3a34); p.ell(x + 28, 60 + b, 5, 5, 0xb9824a);
    for (let i = 0; i < 15; i++) { const a = -2.7 + i * .165, L = 34 + (i % 3) * 3 + ((i + f) % 2) * 2; p.cap(x + Math.cos(a) * 10, 24 + b, x + Math.cos(a) * L, 26 + b + Math.sin(a) * L * .8, 3, .9, i % 2 ? 0xe4bd62 : 0xcf9f46, { line: i % 2 }); }
    p.poly([x - 16, 22 + b, x + 16, 22 + b, x + 17, 44 + b, x + 10, 50 + b, x - 10, 50 + b, x - 17, 44 + b], 0xb9824a); p.poly([x - 18, 19 + b, x + 18, 19 + b, x + 17, 27 + b, x - 17, 27 + b], 0x4a4e5c); p.line(x - 17, 21 + b, x + 17, 21 + b, 0xf2c84a); p.ell(x + 2, 22 + b, 4, 4, 0xf2c84a); p.ell(x + 2, 22 + b, 1.8, 1.8, 0xe2483c, { line: 0 });
    MA.eyes(p, x - 5, 35 + b, 15, 0x5a1010, 4.4); p.line(x - 11, 28 + b, x - 1, 32 + b, 0x3a2220); p.line(x - 11, 29 + b, x - 1, 33 + b, 0x3a2220); p.line(x + 16, 28 + b, x + 6, 32 + b, 0x3a2220); p.line(x + 16, 29 + b, x + 6, 33 + b, 0x3a2220); p.paint(x - 9, 41 + b, x + 13, 48 + b, (px, py) => { const u = (px - x - 2) / 10; return Math.abs(u) < 1 && py < 47.4 + b - u * u * 3 && py > 42 + b ? 0 : NaN; }, 0x5a1a1a, { flat: 0 }); for (let i = 0; i < 7; i++) p.on(x - 6 + i * 2.6, 43 + b, 0xffffff); p.on(x - 4, 46 + b, 0xffffff); p.on(x + 7, 46 + b, 0xffffff);
  } },
  B2: { w: 108, h: 100, boss: 1, d(p, f) { // 백 년 묵은 왕지네
    const pts = [[14, 88], [26, 92], [40, 91], [54, 88], [66, 82], [74, 73], [76, 62], [70, 52], [60, 46], [50, 42], [44, 34], [46, 24]];
    pts.forEach(([a, h], i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r = 6 + i * .55, w = Math.sin(i * 1.4 + f * 1.57) * 3;
      for (const s of [-1, 1]) { const kx = a + nx * s * (r + 5) + w * dx / l, ky = h + ny * s * (r + 5) + w * dy / l; p.cap(a + nx * s * r, h + ny * s * r, kx, ky, 1.5, 1.3, 0xf2a83a); p.cap(kx, ky, kx + nx * s * 3 + dx / l * 2, ky + ny * s * 3 + 3, 1.3, .7, 0xe2782a); } });
    pts.forEach(([a, h], i) => { const r = 7 + i * .6; p.ell(a, h, r, r * .92, i % 2 ? 0x8a2a30 : 0xa8343a); p.ell(a - 1, h - r * .35, r * .55, r * .3, 0xd85a4a, { line: 0 }); });
    const hx = 48, hy = 20 + SW[f]; p.cap(hx - 9, hy - 8, hx - 22, hy - 17 + SW[f], 1.4, .8, 0xe2782a); p.cap(hx + 9, hy - 8, hx + 24, hy - 15 - SW[f], 1.4, .8, 0xe2782a); p.ell(hx, hy, 15, 13, 0xb83a3a); p.ell(hx - 2, hy - 7, 8, 3.4, 0xe8705a, { line: 0 });
    p.cap(hx - 8, hy + 10, hx - 5, hy + 18 - BB[f] * 2, 2.6, 1, 0xf2c06a); p.cap(hx + 10, hy + 10, hx + 7, hy + 18 - BB[f] * 2, 2.6, 1, 0xf2c06a);
    p.ell(hx - 5, hy - 1, 4.4, 4.8, 0xffe25a, { flat: 3 }); p.ell(hx + 8, hy - 1, 4.4, 4.8, 0xffe25a, { flat: 3 }); p.ell(hx - 4, hy, 1.6, 3, 0x2a1016, { flat: 0, line: 0 }); p.ell(hx + 9, hy, 1.6, 3, 0x2a1016, { flat: 0, line: 0 }); p.line(hx - 11, hy - 7, hx - 1, hy - 4, 0x4a1218); p.line(hx + 14, hy - 7, hx + 4, hy - 4, 0x4a1218); p.paint(hx - 7, hy + 5, hx + 11, hy + 11, (px, py) => { const u = (px - hx - 2) / 7.4; return Math.abs(u) < 1 && py < hy + 10.4 - u * u * 3 && py > hy + 6 ? 0 : NaN; }, 0x4a0e14, { flat: 0, line: 0 }); for (let i = 0; i < 5; i++) p.on(hx - 3 + i * 2.6, hy + 7, 0xffffff);
    p.ell(hx + 1, hy - 14, 3.4, 2.4, 0xf2c84a); p.poly([hx - 3, hy - 14, hx - 5, hy - 21, hx, hy - 17, hx + 2, hy - 23, hx + 4, hy - 17, hx + 8, hy - 20, hx + 6, hy - 14], 0xf2c84a);
  } },
  B3: { w: 96, h: 108, boss: 1, d(p, f) { // 무인석 장군
    const x = 48, b = BB[f], c = 0xa3a89f;
    p.poly([x - 26, 98, x + 26, 98, x + 30, 104, x - 30, 104], 0x7c8078); p.poly([x - 22, 46 + b, x + 22, 46 + b, x + 25, 99, x - 25, 99], c); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) p.paint(x - 24 + i * 8, 52 + j * 6, x - 14 + i * 8, 60 + j * 6, (px, py) => Math.abs(Math.hypot(px - (x - 18 + i * 8 - (j % 2) * 4), py - (52 + j * 6 + b)) - 4) < .8 && py > 52 + j * 6 + b ? -.5 : NaN, c, { clip: 1, line: 0 });
    p.poly([x - 24, 82 + b, x + 24, 82 + b, x + 24, 87 + b, x - 24, 87 + b], 0x868b83); p.ell(x, 84 + b, 6, 5.4, 0xb8bdb2); p.pxs([x - 2, 83 + b, x + 2, 83 + b, x, 86 + b], 0x5a5f5a);
    p.cap(x - 20, 52 + b, x - 26, 66 + b, 7.4, 6.4, 0x989d95); p.cap(x + 20, 52 + b, x + 26, 66 + b, 7.4, 6.4, 0x989d95); p.ell(x - 21, 49 + b, 9, 7, 0xb0b5aa); p.ell(x + 21, 49 + b, 9, 7, 0xb0b5aa); p.cap(x - 26, 68 + b, x - 8, 66 + b, 5.6, 5, 0x989d95); p.cap(x + 26, 68 + b, x + 8, 66 + b, 5.6, 5, 0x989d95);
    p.cap(x, 58 + b, x, 96, 3.4, 2.6, 0xc4c9be); p.cap(x - 9, 68 + b, x + 9, 68 + b, 2.6, 2.6, 0x7c8078); p.cap(x, 54 + b, x, 62 + b, 2.4, 2.4, 0x7c8078); p.ell(x - 4, 65 + b, 4.6, 4.2, 0xb0b5aa); p.ell(x + 4, 63 + b, 4.6, 4.2, 0xb0b5aa);
    p.ell(x + 1, 32 + b, 15, 15.4, 0xb4b9ae); p.paint(x - 18, 8 + b, x + 20, 32 + b, (px, py) => { const u = (px - x - 1) / 17, v = (py - 28 - b) / 18; return u * u + v * v < 1 && py < 27 + b + Math.abs(u) * 10 ? u * LX + v * LY + .2 : NaN; }, 0x8a8f87); p.poly([x - 3, 11 + b, x + 1, 0 + b, x + 5, 11 + b], 0x9da298); p.line(x - 16, 24 + b, x + 18, 24 + b, 0x5a5f5a); p.ell(x + 1, 20 + b, 3.4, 3.4, 0xc4c9be); p.poly([x - 17, 28 + b, x - 12, 28 + b, x - 11, 44 + b, x - 19, 44 + b], 0x8a8f87); p.poly([x + 14, 28 + b, x + 19, 28 + b, x + 21, 44 + b, x + 13, 44 + b], 0x8a8f87);
    p.ell(x - 4, 32 + b, 3, 2.6, 0x3a3f3c, { flat: 0 }); p.ell(x + 8, 32 + b, 3, 2.6, 0x3a3f3c, { flat: 0 }); p.pxs([x - 4, 32 + b, x - 3, 32 + b, x + 8, 32 + b, x + 9, 32 + b, x - 4, 31 + b, x + 8, 31 + b], 0xff7a3c); p.line(x - 9, 28 + b, x - 1, 30 + b, 0x5a5f5a); p.line(x + 13, 28 + b, x + 5, 30 + b, 0x5a5f5a); p.poly([x + 1, 33 + b, x + 4, 33 + b, x + 5, 38 + b, x, 38 + b], 0xc4c9be); p.poly([x - 6, 41 + b, x + 10, 41 + b, x + 7, 52 + b, x + 2, 56 + b, x - 3, 52 + b], 0x9da298); p.line(x - 2, 42 + b, x + 6, 42 + b, 0x4a4f4c);
    for (const q of [[-20, 47], [-18, 45], [-17, 46], [22, 70], [23, 71], [-14, 90], [-13, 91], [-15, 91], [12, 13], [13, 14], [14, 15], [-22, 98], [8, 98], [18, 96]]) { p.on(x + q[0], q[1] + b, 0x7fa65a); p.on(x + q[0] + 1, q[1] + b, 0x9cc070); }
  } },
  B4: { w: 108, h: 104, boss: 1, d(p, f) { // 씨름왕 두억이
    const x = 54, b = BB[f], sk = 0x5a9ac8, s = SW[f] * 2;
    p.cap(x - 15, 76 + b, x - 20, 94, 10, 8, sk); p.cap(x + 15, 76 + b, x + 20, 94, 10, 8, sk); p.ell(x - 23, 97, 10, 4.6, 0x7ab4dc); p.ell(x + 23, 97, 10, 4.6, 0x7ab4dc);
    p.cap(x - 27, 48 + b, x - 40, 62 + s, 9, 8, sk); p.ell(x - 42, 66 + s, 8, 7.4, 0x7ab4dc); p.cap(x + 27, 48 + b, x + 40, 62 - s, 9, 8, sk); p.ell(x + 42, 66 - s, 8, 7.4, 0x7ab4dc);
    p.ell(x, 60 + b, 30, 26, 0x64a4d2); p.ell(x + 2, 66 + b, 20, 17, 0x9accea, { line: 0 }); p.px(x + 3, 68 + b, 0x3a6a94); p.px(x + 3, 69 + b, 0x3a6a94); p.cap(x - 14, 48 + b, x - 4, 51 + b, 1, 1, 0x4a84b0, { line: 0 }); p.cap(x + 8, 51 + b, x + 18, 48 + b, 1, 1, 0x4a84b0, { line: 0 });
    p.poly([x - 29, 74 + b, x + 29, 74 + b, x + 27, 82 + b, x - 27, 82 + b], 0xe2483c); p.poly([x - 6, 80 + b, x + 8, 80 + b, x + 5, 94 + b, x - 3, 94 + b], 0xe2483c); p.poly([x + 18, 74 + b, x + 27, 74 + b, x + 32, 92, x + 22, 90], 0xf4ecd8); p.line(x - 28, 76 + b, x + 28, 76 + b, 0xff9a8a);
    for (let i = 0; i < 9; i++) { const a = -3 + i * .36; p.poly([x + 2 + Math.cos(a - .24) * 17, 27 + b + Math.sin(a - .24) * 15, x + 2 + Math.cos(a) * 27, 25 + b + Math.sin(a) * 23, x + 2 + Math.cos(a + .24) * 17, 27 + b + Math.sin(a + .24) * 15], 0xd86a2a, { line: 0 }); }
    p.ell(x + 2, 29 + b, 18, 15.4, 0x74b0da); p.cap(x - 9, 16 + b, x - 14, 4 + b, 3.6, 1, 0xf6e8b8); p.cap(x + 13, 16 + b, x + 18, 4 + b, 3.6, 1, 0xf6e8b8); p.ell(x - 16, 31 + b, 3, 4, sk); p.poly([x - 15, 20 + b, x + 19, 20 + b, x + 19, 24 + b, x - 15, 24 + b], 0xf4ecd8);
    MA.eyes(p, x - 4, 29 + b, 13, 0x33220a, 4); p.line(x - 10, 23 + b, x - 1, 26 + b, 0x8a3a14); p.line(x - 10, 24 + b, x - 1, 27 + b, 0x8a3a14); p.line(x + 14, 23 + b, x + 6, 26 + b, 0x8a3a14); p.line(x + 14, 24 + b, x + 6, 27 + b, 0x8a3a14); p.ell(x + 3, 33 + b, 3, 2.2, 0x9accea); p.paint(x - 10, 35 + b, x + 16, 44 + b, (px, py) => { const u = (px - x - 3) / 11; return Math.abs(u) < 1 && py > 37 + b - (1 - u * u) * 1 && py < 42.6 + b - u * u * 4 ? 0 : NaN; }, 0x6a1a24, { flat: 0 }); for (let i = 0; i < 7; i++) p.on(x - 5 + i * 2.7, 37 + b, 0xffffff); p.poly([x - 5, 37 + b, x - 3, 32 + b, x - 1, 37 + b], 0xffffff); p.poly([x + 7, 37 + b, x + 9, 32 + b, x + 11, 37 + b], 0xffffff);
  } },
  B5: { w: 116, h: 104, boss: 1, d(p, f) { // 이무기
    const c = 0x2f7a72, w = Math.sin(f * 1.57) * 2;
    p.ell(60, 98, 50, 5, 0x1e5a6a); p.ell(58 + w, 97, 36, 2.6, 0x5ac0c0, { line: 0 });
    const seg = (P, r0, r1) => { for (let i = 0; i < P.length; i++) { const r = lerp(r0, r1, i / (P.length - 1)); p.ell(P[i][0], P[i][1], r, r * .95, c, { line: i % 3 === 0 }); p.ell(P[i][0] - 1, P[i][1] - r * .42, r * .5, r * .26, 0x58b09a, { line: 0 }); } };
    const A = []; for (let i = 0; i <= 14; i++) { const t = i / 14; A.push([18 + t * 34, 94 - Math.sin(t * Math.PI) * 28 + w * .4]); } seg(A, 5, 11);
    const B = []; for (let i = 0; i <= 14; i++) { const t = i / 14; B.push([60 + t * 38, 95 - Math.sin(t * Math.PI) * 34 - w * .4]); } seg(B, 12, 10);
    const N = []; for (let i = 0; i <= 13; i++) { const t = i / 13; N.push([42 + Math.sin(t * 3.4) * 13 + w * t, 94 - t * 66]); }
    for (let i = 0; i < N.length; i++) { const r = lerp(13, 10, i / 13); p.ell(N[i][0], N[i][1], r, r * .95, c, { line: i % 3 === 0 }); p.ell(N[i][0] + 3, N[i][1], r * .56, r * .62, 0xe8dca0, { line: 0, flat: i % 2 ? 2 : 1 }); if (i % 2) p.poly([N[i][0] - r, N[i][1] - 2, N[i][0] - r - 6, N[i][1] - 6, N[i][0] - r + 2, N[i][1] - 7], 0xd8563c, { line: 0 }); }
    const hx = 46 + w, hy = 24; p.cap(hx + 14, hy + 6, hx + 30, hy + 16 + w, 1.2, .7, 0xf2c06a); p.cap(hx + 12, hy + 8, hx + 24, hy + 24 - w, 1.2, .7, 0xf2c06a);
    for (let i = 0; i < 5; i++) p.poly([hx - 12, hy - 8 + i * 5, hx - 24 - i % 2 * 3, hy - 12 + i * 6 + w, hx - 10, hy - 2 + i * 5], 0xd8563c); p.ell(hx, hy, 15.4, 13, 0x3a8a80); p.ell(hx + 12, hy + 5, 13, 7.6, 0x46988c); p.ell(hx + 14, hy + 10, 10.4, 4, 0xe8dca0); p.ell(hx + 22, hy + 1, 2, 1.4, 0x1a4a48, { flat: 0, line: 0 }); p.line(hx + 5, hy + 9, hx + 24, hy + 8, 0x143a3a); for (let i = 0; i < 5; i++) p.poly([hx + 8 + i * 3.4, hy + 9, hx + 9.4 + i * 3.4, hy + 13, hx + 10.8 + i * 3.4, hy + 9], 0xffffff, { line: 0 });
    p.ell(hx + 3, hy - 3, 5, 4.4, 0xffe25a, { flat: 3 }); p.ell(hx + 4.4, hy - 2.4, 1.5, 3.4, 0x201018, { flat: 0, line: 0 }); p.line(hx - 3, hy - 9, hx + 9, hy - 6, 0x143a3a); p.line(hx - 3, hy - 8, hx + 9, hy - 5, 0x143a3a); p.cap(hx - 5, hy - 11, hx - 9, hy - 17, 2.6, 1.6, 0xc8b880); p.cap(hx + 4, hy - 11, hx + 3, hy - 16, 2.2, 1.4, 0xc8b880);
  } },
  B6: { w: 116, h: 100, boss: 1, d(p, f) { // 불가사리
    const x = 54, b = BB[f], c = 0x5c5f70, s = SW[f] * 1.6;
    p.cap(x - 34, 52 + b, x - 47, 66 + s, 3, 2, c); p.ell(x - 49, 70 + s, 5, 7, 0xe8703a);
    for (const [a, k] of [[-28, 1], [-14, -1], [14, 1], [28, -1]]) { p.cap(x + a, 70, x + a + s * k, 88, 9, 8, k > 0 ? c : 0x4a4d5c); p.ell(x + a + s * k + 2, 92, 9.4, 4.4, 0xe0a23a); for (let i = -1; i < 2; i++) p.poly([x + a + s * k + i * 5 + 2, 93, x + a + s * k + i * 5 + 5, 97, x + a + s * k + i * 5 + 6, 92], 0xfff2d8, { line: 0 }); }
    p.ell(x - 6, 57 + b, 34, 23, c); for (let i = 0; i < 6; i++) { const q = x - 32 + i * 10; p.poly([q - 5, 40 + b - Math.sin(i * .6) * 6, q + 1, 25 + b - Math.sin(i * .6) * 6, q + 7, 40 + b - Math.sin(i * .6) * 6], 0xb9bfd0); } for (const q of [[-22, 52, 8], [-8, 48, 10], [6, 52, 9], [-15, 62, 8], [0, 65, 8]]) { p.line(x + q[0], q[1] + b, x + q[0] - 3, q[1] + q[2] + b, 0xff8a3a); p.line(x + q[0] + 1, q[1] + b, x + q[0] - 2, q[1] + q[2] + b, 0xffd27a); }
    p.ell(x + 26, 44 + b, 21, 19, 0x6a6e82); p.ell(x + 10, 30 + b, 6.4, 8, c, { rot: -.5 }); p.ell(x + 42, 30 + b, 6, 8, c, { rot: .5 });
    const T = [[34, 50], [40, 57], [45, 64], [48, 72], [48, 80], [45, 86]]; T.forEach(([a, h], i) => { p.ell(x + a + s * i * .3, h + b, 7.4 - i * .7, 6.4 - i * .5, i % 2 ? 0x767b92 : 0x6a6e82); }); p.ell(x + 44 + s * 1.5, 89 + b, 3.4, 2.4, 0xff8a3a, { line: 0 });
    p.cap(x + 22, 56 + b, x + 26, 68 + b, 3.2, 1.2, 0xfff2d8); p.cap(x + 40, 55 + b, x + 38, 66 + b, 2.8, 1, 0xfff2d8); p.ell(x + 20, 42 + b, 4.4, 4, 0xffe25a, { flat: 3 }); p.ell(x + 36, 41 + b, 4, 3.8, 0xffe25a, { flat: 3 }); p.ell(x + 21, 42.6 + b, 1.7, 2.2, 0x3a1010, { flat: 0, line: 0 }); p.ell(x + 37, 41.6 + b, 1.7, 2.2, 0x3a1010, { flat: 0, line: 0 }); p.line(x + 13, 35 + b, x + 25, 38 + b, 0x2a2c38); p.line(x + 13, 36 + b, x + 25, 39 + b, 0x2a2c38); p.line(x + 42, 34 + b, x + 32, 38 + b, 0x2a2c38); p.line(x + 42, 35 + b, x + 32, 39 + b, 0x2a2c38);
    p.poly([x + 24, 28 + b, x + 29, 12 + b, x + 34, 28 + b], 0xd8dcea); for (let i = 0; i < 4; i++) p.on(x + 16 + i * 8, 31 + b + (i % 2) * 2, 0xff8a3a);
  } },
  B7: { w: 124, h: 104, boss: 1, air: 8, d(p, f) { // 해까마귀 삼족오
    const x = 62, w = [-9, -2, 7, -2][f], c = 0x2c2a44;
    p.ell(x, 44, 33, 33, 0xffb43a, { line: 0, flat: 3 }); p.ell(x, 44, 28, 28, 0xffd86a, { line: 0, flat: 3 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + f * .1; p.poly([x + Math.cos(a - .08) * 33, 44 + Math.sin(a - .08) * 33, x + Math.cos(a) * 41, 44 + Math.sin(a) * 41, x + Math.cos(a + .08) * 33, 44 + Math.sin(a + .08) * 33], 0xff8a2a, { line: 0, flat: 2 }); }
    for (const s of [-1, 1]) { for (let i = 5; i >= 0; i--) { const a = (-.34 + i * .24) , L = 48 - i * 4.4; p.cap(x + s * 12, 44 + i * 2, x + s * (12 + Math.cos(a) * L), 40 + Math.sin(a) * L + w * (1 - i * .1), 5.4, 2, i % 2 ? c : 0x3a3860); p.cap(x + s * (12 + Math.cos(a) * L * .72), 40 + Math.sin(a) * L * .72 + w * .75, x + s * (12 + Math.cos(a) * L * .96), 40 + Math.sin(a) * L * .96 + w * (1 - i * .1), 1.2, .8, 0xf2b43a, { line: 0 }); } }
    p.poly([x - 9, 70, x - 14, 90, x - 4, 82, x, 94, x + 5, 82, x + 14, 90, x + 9, 70], 0x33304e); for (const a of [-9, 0, 9]) { p.cap(x + a, 74, x + a * 1.3, 90, 1.8, 1.4, 0xf2a83a); for (const q of [-3, 0, 3]) p.line(x + a * 1.3, 91, x + a * 1.3 + q, 95, 0xf2a83a); }
    p.ell(x, 56, 16, 21, c); p.ell(x + 2, 60, 9, 13, 0x4a4672, { line: 0 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) p.on(x - 3 + i * 4 + (j % 2) * 2, 53 + j * 5, 0xf2b43a);
    p.ell(x + 2, 30, 12.4, 11.4, 0x36345a); p.poly([x + 9, 28, x + 28, 34, x + 9, 38], 0xf2a83a); p.line(x + 10, 34, x + 26, 34, 0x9a5a1a); for (const [a, h] of [[-6, 8], [0, 4], [6, 9]]) p.cap(x + a * .6, 21, x + a - 3, h, 2.2, .8, 0xe2483c); p.ell(x + 6, 28, 3.6, 3.8, 0xffe25a, { flat: 4 }); p.ell(x + 7, 28.4, 1.5, 2, 0x3a0a10, { flat: 0, line: 0 }); p.line(x + 1, 23, x + 9, 25, 0x14122a); p.line(x + 1, 24, x + 9, 26, 0x14122a); p.ell(x - 5, 29, 2.6, 3, 0xffe25a, { flat: 4 }); p.ell(x - 4.6, 29.4, 1.1, 1.6, 0x3a0a10, { flat: 0, line: 0 });
  } },
  B8: { w: 124, h: 116, boss: 1, d(p, f) { // 어둑시니 대왕
    const x = 62, b = BB[f], c = 0x2a2046, s = SW[f] * 2;
    p.paint(x - 56, 14, x + 56, 113, (px, py) => { const t = (py - 20) / 92; if (t < 0) return NaN; const w = 17 + Math.pow(clamp(t, 0, 1), .8) * 34 + Math.sin(t * 9 + f * 1.57) * 2.4 + Math.sin(t * 21 - f * 1.57) * 1.2, u = (px - x) / w; return Math.abs(u) < 1 && py < 108 + Math.sin(px * .42 + f * 1.57) * 3.4 ? .15 - u * .55 - t * .3 + (Math.sin(px * .5 + py * .16) > .8 ? .22 : 0) : NaN; }, c);
    for (const q of [[-46, 60], [45, 52], [-40, 34], [42, 30], [-52, 84], [52, 80], [-24, 14], [30, 12]]) p.ell(x + q[0] + s, q[1] - b * 2, 2.4, 2.4, 0x4a3a78, { line: 0 });
    for (const q of [-1, 1]) { p.cap(x + q * 30, 58 + b, x + q * 46, 72 + s * q, 8, 6, 0x33285a); p.ell(x + q * 47, 77 + s * q, 8.4, 7.4, 0x3d316a); for (let i = -1; i < 2; i++) p.cap(x + q * 47 + i * 5, 82 + s * q, x + q * 47 + i * 7, 91 + s * q, 2.2, .8, 0xb89aff); }
    p.ell(x, 40 + b, 27, 23, 0x33285a); p.ell(x - 10, 38 + b, 8, 9, 0xf6f2ff, { flat: 4 }); p.ell(x + 13, 38 + b, 8, 9, 0xf6f2ff, { flat: 4 }); p.ell(x - 8, 39 + b, 3.4, 5, 0xc02a5a, { flat: 1, line: 0 }); p.ell(x + 15, 39 + b, 3.4, 5, 0xc02a5a, { flat: 1, line: 0 }); p.px(x - 9, 37 + b, 0xffffff); p.px(x + 14, 37 + b, 0xffffff); p.ell(x + 1, 25 + b, 4, 4.6, 0xf6f2ff, { flat: 4 }); p.ell(x + 1.6, 25.6 + b, 1.8, 2.6, 0xc02a5a, { flat: 1, line: 0 }); p.line(x - 21, 27 + b, x - 4, 32 + b, 0x140e28); p.line(x - 21, 28 + b, x - 4, 33 + b, 0x140e28); p.line(x + 24, 27 + b, x + 8, 32 + b, 0x140e28); p.line(x + 24, 28 + b, x + 8, 33 + b, 0x140e28);
    p.paint(x - 20, 48 + b, x + 24, 64 + b, (px, py) => { const u = (px - x - 2) / 19; return Math.abs(u) < 1 && py > 50 + b - (1 - u * u) * 1.4 && py < 62 + b - u * u * 9 ? 0 : NaN; }, 0x8a1a3e, { flat: 0 }); for (let i = 0; i < 9; i++) { p.poly([x - 13 + i * 3.7, 50 + b, x - 11.4 + i * 3.7, 54 + b, x - 9.8 + i * 3.7, 50 + b], 0xffffff, { line: 0 }); } for (let i = 0; i < 5; i++) p.poly([x - 6 + i * 4, 61 + b, x - 4.4 + i * 4, 57 + b, x - 2.8 + i * 4, 61 + b], 0xffffff, { line: 0 });
    p.poly([x - 18, 20 + b, x + 20, 20 + b, x + 18, 13 + b, x - 16, 13 + b], 0xe0a83a); p.poly([x - 16, 13 + b, x - 19, 2 + b, x - 9, 9 + b, x - 5, -1 + b, x + 1, 9 + b, x + 6, -2 + b, x + 11, 9 + b, x + 20, 1 + b, x + 18, 13 + b], 0xf2c84a); for (const [i, k] of [[-10, 0xe2483c], [1, 0x57d6b0], [12, 0xe2483c]]) p.ell(x + i, 16.6 + b, 2.2, 2, k); for (const q of [[-31, 74], [28, 70], [-20, 88], [18, 92], [0, 80]]) { p.ell(x + q[0], q[1] + b, 3.4, 2.6, 0xf6f2ff, { flat: 4, line: 0 }); p.px(x + q[0], q[1] + b, 0xc02a5a); p.px(x + q[0] + 1, q[1] + b, 0xc02a5a); }
  } }
};
for (const [k, u] of [['bitjaru', 5], ['B1', 14], ['B2', 7], ['B8', 5], ['B4', 3], ['juksun', 2], ['daltokki', 2], ['geumdwaeji', 0]]) MOB_ART[k].up = u; // 위쪽 여유
function mobFrames(k) { const m = MOB_ART[k], up = m.up || 0, r = []; for (let f = 0; f < 4; f++) { const p = new Pix(m.w, m.h + up); p.oy = up; m.d(p, f); r.push(p.outline()); } return r; }

/* ───────── 탈것 (64×50, 발끝은 아래에서 3칸 위, seat=앉는 높이) ───────── */
const RUN4 = [[4, 0], [1, -2], [-4, 0], [-1, -1]];
const legs4 = (p, xs, y, L, f, c, d, foot) => xs.forEach((x, i) => { const s = RUN4[(f + (i % 2 ? 2 : 0) + (i > 1 ? 1 : 0)) % 4]; p.cap(x, y, x + s[0], y + L + s[1], 2.6, 2, i % 2 ? d : c); p.ell(x + s[0] + .6, y + L + 1.6 + s[1], 2.4, 1.6, foot); });
const MOUNT_ART = {
  pony: { seat: 27, d(p, f) { const b = BB[f], c = 0xb87a44, d = 0x9a6034; p.cap(12, 24 + b, 6, 34 + SW[f], 2.4, 1.4, 0x3a2622); legs4(p, [20, 25, 38, 43], 32, 11, f, c, d, 0x3a2622); p.ell(31, 28 + b, 17, 8.6, c); p.cap(43, 24 + b, 50, 13 + b, 5.4, 4, c); p.ell(54, 12 + b, 6.4, 4.4, c, { rot: .3 }); p.poly([48, 8 + b, 47, 2 + b, 51, 6 + b], c); for (let i = 0; i < 6; i++) p.ell(47 - i * 1.4, 7 + i * 3 + b, 2.4, 2.4, 0x3a2622, { line: 0 }); p.px(53, 11 + b, 0x201418); p.px(53, 10 + b, 0xffffff); p.px(59, 13 + b, 0x5a3020); p.poly([22, 20 + b, 38, 20 + b, 40, 30 + b, 20, 30 + b], 0xd8463c); p.line(21, 29 + b, 39, 29 + b, 0xf2c84a); p.line(48, 14 + b, 58, 15 + b, 0xf2c84a); } },
  boar: { seat: 26, d(p, f) { const b = BB[f], c = 0x6a4a3c, d = 0x54382e; p.cap(12, 25 + b, 8, 22 + b, 1.2, 1, d); legs4(p, [19, 24, 38, 43], 33, 9, f, c, d, 0x2a1c1a); p.ell(30, 28 + b, 18, 10.4, c); for (let i = 0; i < 8; i++) p.line(16 + i * 4, 19 + b - (i % 2), 14 + i * 4, 15 + b, 0x3a2822); p.ell(48, 29 + b, 10, 8.4, 0x74523f); p.poly([42, 22 + b, 41, 15 + b, 47, 20 + b], c); p.ell(57, 31 + b, 3.6, 4, 0xd89a88); p.pxs([57, 30 + b, 59, 31 + b], 0x5a2a28); p.cap(53, 34 + b, 56, 27 + b, 1.4, .7, 0xfff4e0); MA.dots(p, 49, 26 + b, 0, 0x201418); p.poly([22, 18 + b, 38, 18 + b, 39, 28 + b, 21, 28 + b], 0x4f79b5); p.line(22, 27 + b, 38, 27 + b, 0xf2c84a); } },
  toad: { seat: 25, d(p, f) { const b = [0, -3, -2, 1][f], c = 0x9a9a4a; p.ell(15, 38 + b * .4, 9, 7, c); p.ell(46, 39 + b * .4, 7, 6, c); p.ell(14, 44, 7, 3, 0xb8b85a); p.ell(48, 44, 6, 3, 0xb8b85a); p.ell(31, 32 + b, 20, 13, c); p.ell(36, 38 + b, 13, 7, 0xeae0a8, { line: 0 }); p.ell(46, 26 + b, 12, 9, 0xaaaa56); p.ell(42, 17 + b, 4.6, 4.6, 0xaaaa56); p.ell(52, 17 + b, 4.4, 4.4, 0xaaaa56); MA.eyes(p, 42, 17 + b, 10, 0x2a1a10, 2.8); p.line(38, 29 + b, 57, 28 + b, 0x5a5a24); for (const q of [[18, 25], [24, 22], [20, 33], [30, 40]]) p.ell(q[0], q[1] + b, 2, 1.7, 0xc8c870, { line: 0 }); p.poly([22, 20 + b, 35, 20 + b, 36, 28 + b, 20, 28 + b], 0xc05ac0); } },
  tiger: { seat: 27, d(p, f) { const b = BB[f], c = 0xf0a040, d = 0xd8862c; p.cap(13, 25 + b, 5, 16 + SW[f] * 2 + b, 2.2, 2, c); p.ell(4, 14 + SW[f] * 2 + b, 2.4, 2.4, 0x3a2622); legs4(p, [19, 24, 39, 44], 32, 10, f, c, d, 0xfff2dc); p.ell(30, 28 + b, 18, 9, c); for (const x of [16, 21, 40]) p.line(x, 20 + b, x - 1, 29 + b, 0x3a2622), p.line(x + 1, 20 + b, x, 28 + b, 0x3a2622); p.ell(49, 22 + b, 10.4, 9.4, 0xf6ae52); p.ell(42, 14 + b, 3.4, 3.4, 0xf6ae52); p.ell(55, 14 + b, 3.4, 3.4, 0xf6ae52); p.ell(52, 26 + b, 5, 3.6, 0xfff2dc); p.px(52, 24 + b, 0x3a2622); p.px(53, 24 + b, 0x3a2622); MA.dots(p, 46, 20 + b, 8, 0x201418); p.line(50, 13 + b, 50, 16 + b, 0x3a2622); p.line(47, 14 + b, 47, 16 + b, 0x3a2622); p.line(53, 14 + b, 53, 16 + b, 0x3a2622); p.line(50, 28 + b, 55, 28 + b, 0x8a4a2a); p.poly([22, 20 + b, 37, 20 + b, 38, 29 + b, 21, 29 + b], 0x3fae8a); p.line(21, 28 + b, 38, 28 + b, 0xf2c84a); } },
  cloud: { seat: 21, air: 1, d(p, f) { const b = SW[f]; for (const [x, y, r] of [[14, 36, 8], [26, 32, 11], [40, 32, 11], [51, 36, 8], [33, 38, 11]]) p.ell(x, y + (x > 30 ? b : -b) * .6, r, r * .74, 0xffffff, { line: 0 }); p.ell(33, 42, 20, 3.4, 0xb8ccf4, { line: 0 }); p.ell(48, 31 + b * .6, 6, 5, 0xffffff, { line: 0 }); MA.dots(p, 46, 34, 5, 0x4a5a8a); p.pxs([48, 38, 49, 38], 0x6a7ab0); } },
  haetae: { seat: 27, d(p, f) { const b = BB[f], c = 0x3f8fa8, d = 0x2f748c; MA.flame(p, 9, 28 + b, 5, 15, f, [0x2f748c, 0x7ad0d8, 0xe6fff4]); legs4(p, [19, 24, 39, 44], 32, 10, f, c, d, 0xf2d27a); p.ell(30, 28 + b, 18, 9.4, c); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.on(17 + i * 4 + (j % 2) * 2, 26 + j * 3 + b, 0x9ae0dc); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; p.ell(48 + Math.cos(a) * 9, 22 + b + Math.sin(a) * 8.4, 3.4, 3.4, 0xf2d27a, { line: 0 }); } p.ell(49, 22 + b, 9.4, 8.4, 0x55a8bc); MA.eyes(p, 45, 20 + b, 8, 0x201418, 2.6); p.ell(51, 25 + b, 4.6, 3, 0x9ad4d8); MA.grin(p, 46, 27 + b, 9); p.cap(49, 13 + b, 50, 7 + b, 2, .7, 0xfff2c8); p.ell(44, 32 + b, 2.4, 2.4, 0xf2c84a); p.poly([22, 20 + b, 37, 20 + b, 38, 29 + b, 21, 29 + b], 0xd8463c); p.line(21, 28 + b, 38, 28 + b, 0xf2c84a); } }
};
function mountFrames(k) { const r = []; for (let f = 0; f < 4; f++) { const p = new Pix(64, 50); MOUNT_ART[k].d(p, f); r.push(p.outline()); } return r; }

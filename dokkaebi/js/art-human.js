'use strict';
/* ───────── 사람 도트 (주인공 · 동료 · 마을 사람) ─────────
   56×56 칸, 발끝 y=52, 중심 x=28. view 0=앞모습(오른쪽 아래), 1=뒷모습(오른쪽 위) */
const HW = 56, HH = 56;

const HPOSE = {
  idle: [{ b: 0 }, { b: 1 }],
  walk: [
    { b: 0, n: [3, 0], f: [-3, -1], an: 62, af: 118 },
    { b: -1, n: [0, 0], f: [0, -2], an: 88, af: 92 },
    { b: 0, n: [-3, -1], f: [3, 0], an: 118, af: 62 },
    { b: -1, n: [0, -2], f: [0, 0], an: 92, af: 88 }],
  atk: [
    { b: 0, n: [-1, 0], f: [2, 0], an: 215, af: 70, wa: 235, lean: -1 },
    { b: 1, n: [-2, 0], f: [3, 0], an: 350, af: 110, wa: 340, lean: 2, sw: 1 },
    { b: 1, n: [-2, 0], f: [3, 0], an: 50, af: 120, wa: 60, lean: 2 }],
  dig: [
    { b: 3, n: [-2, 0], f: [2, 0], an: 35, af: 140, dig: 1, sq: 1 },
    { b: 4, n: [-2, 0], f: [2, 0], an: 38, af: 137, dig: 1, sq: 1, jx: 1 }],
  ride: [{ b: 0, an: 40, af: 130, ride: 1 }],
  down: [{ b: 0, down: 1 }]
};
const HFRAMES = [['idle', 0], ['idle', 1], ['walk', 0], ['walk', 1], ['walk', 2], ['walk', 3], ['atk', 0], ['atk', 1], ['atk', 2], ['dig', 0], ['dig', 1], ['ride', 0], ['down', 0]];

const SKIN = { fair: 0xf7cfa6, tan: 0xe3ad7c, goblin: 0x8fc6a0, blue: 0x8fb4de, pale: 0xf4e3dc, red: 0xe58a70 };
const DRILLS = [
  { body: 0xa8703c, cone: 0xb9b3a6, grip: 0x6d4526 }, { body: 0x5e6470, cone: 0xc9d0da, grip: 0x6d4526 }, { body: 0xc79436, cone: 0xf1d79a, grip: 0x5c3420 },
  { body: 0x7a3f92, cone: 0xd9b8f2, grip: 0x3a2350 }, { body: 0x2f7f86, cone: 0x9df0e0, grip: 0x26484c }, { body: 0xb8402c, cone: 0xffb45a, grip: 0x3c1c18 },
  { body: 0x3d6fc4, cone: 0xe8f6ff, grip: 0x24365e }, { body: 0xe9e2ff, cone: 0xffe9a8, grip: 0x6b5aa8 }];

function hairCap(p, cx, cy, rx, ry, line, c, o) {
  return p.paint(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, r2 = u * u + v * v;
    if (r2 > 1 || y > line(x)) return NaN;
    const nz = Math.sqrt(1 - r2); return u * LX + v * LY + nz * LZ - .12 + ((Math.floor(x + y * .5) % 5 === 0) ? .16 : 0);
  }, c, o);
}

/* 드릴: (x,y)=몸통 중심, a=날이 향하는 각도(도) */
function drawDrill(p, x, y, a, t, spin, k) {
  const D = DRILLS[t % DRILLS.length], r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx; k = k || 1;
  p.cap(x - dx * 6 * k + nx * 4, y - dy * 6 * k + ny * 4, x - dx * 6 * k - nx * 4, y - dy * 6 * k - ny * 4, 1.3, 1.3, D.grip);
  p.cap(x - dx * 5 * k, y - dy * 5 * k, x + dx * 1.5, y + dy * 1.5, 3.1, 3.5, D.body);
  p.cap(x - dx * 1.2, y - dy * 1.2, x - dx * .9, y - dy * .9, 3.6, 3.6, mix(D.body, 0xffffff, .35));
  const bx = x + dx * 3, by = y + dy * 3, L = 13 * k;
  p.paint(x - 20, y - 20, x + 20, y + 20, (px, py) => {
    const ex = px - bx, ey = py - by, u = ex * dx + ey * dy, v = ex * nx + ey * ny; if (u < 0 || u > L) return NaN;
    const w = 4.3 * (1 - u / L) + .4; if (Math.abs(v) > w) return NaN;
    const s = ((u * .62 + v * .55 + spin * 1.5) % 3 + 3) % 3; return s < .9 ? -.45 : (v * nx < 0 ? .1 : .5) + (s > 2 ? .4 : 0);
  }, D.cone);
}

/* 무기: 손 위치에서 각도 a로 뻗는다 */
function drawWeapon(p, w, x, y, a) {
  if (!w) return; const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, c = w.c || 0xd8dee8, g = w.g || 0x8a5a2c;
  if (w.t === 'sword') {
    p.cap(x - dx * 3, y - dy * 3, x + dx * 1, y + dy * 1, 1.2, 1.2, g);
    p.cap(x + dx * 2 + nx * 2, y + dy * 2 + ny * 2, x + dx * 2 - nx * 2, y + dy * 2 - ny * 2, 1, 1, 0xe0b04a);
    p.cap(x + dx * 3.5, y + dy * 3.5, x + dx * 17 + nx * 1.2, y + dy * 17 + ny * 1.2, 1.5, .9, c, { bias: .25 });
  } else if (w.t === 'club') {
    p.cap(x - dx * 3, y - dy * 3, x + dx * 6, y + dy * 6, 1.3, 1.6, g);
    p.cap(x + dx * 7, y + dy * 7, x + dx * 14, y + dy * 14, 2.8, 3.8, c);
    for (let i = 0; i < 4; i++) { const u = 8 + i * 2; p.on(x + dx * u + nx * (i % 2 ? 1.6 : -1.6), y + dy * u + ny * (i % 2 ? 1.6 : -1.6), ramp(c)[4]); }
  } else if (w.t === 'fan') {
    p.cap(x - dx, y - dy, x + dx * 3, y + dy * 3, 1, 1, g);
    p.paint(x - 16, y - 16, x + 16, y + 16, (px, py) => {
      const ex = px - x, ey = py - y, d = Math.hypot(ex, ey); if (d < 3 || d > 12.5) return NaN;
      let q = Math.atan2(ey, ex) - r; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) > 1.05) return NaN;
      return (Math.floor((q + 2) * 5.5) % 2 ? .1 : .55) - (d > 11 ? .5 : 0) - (d < 5 ? .5 : 0);
    }, c);
  } else if (w.t === 'bow') {
    p.paint(x - 14, y - 14, x + 14, y + 14, (px, py) => {
      const ex = px - (x - dx * 6), ey = py - (y - dy * 6), d = Math.hypot(ex, ey); if (d < 7 || d > 9.4) return NaN;
      let q = Math.atan2(ey, ex) - r; q = Math.atan2(Math.sin(q), Math.cos(q)); return Math.abs(q) > 1.45 ? NaN : .2;
    }, c);
    const ax = x - dx * 6 + Math.cos(r + 1.4) * 8.4, ay = y - dy * 6 + Math.sin(r + 1.4) * 8.4, bx = x - dx * 6 + Math.cos(r - 1.4) * 8.4, by = y - dy * 6 + Math.sin(r - 1.4) * 8.4;
    p.line(ax, ay, bx, by, 0xf4ecd8);
  } else if (w.t === 'gun') {
    p.cap(x - dx * 6, y - dy * 6 + 1, x - dx * 1, y - dy * 1, 2, 1.6, g); p.cap(x, y, x + dx * 15, y + dy * 15, 1.3, 1.2, c);
  } else if (w.t === 'bell') {
    p.cap(x, y, x + dx * 6, y + dy * 6, 1, 1, g); for (const [i, j] of [[8, 0], [6.5, 3], [6.5, -3]]) p.ell(x + dx * i + nx * j, y + dy * i + ny * j, 2.1, 2.1, c);
  } else if (w.t === 'staff') {
    p.cap(x - dx * 9, y - dy * 9, x + dx * 13, y + dy * 13, 1.2, 1.2, g); p.ell(x + dx * 15, y + dy * 15, 3, 3, c, { bias: .2 });
  } else if (w.t === 'mallet') {
    p.cap(x - dx * 3, y - dy * 3, x + dx * 13, y + dy * 13, 1.2, 1.2, g); p.cap(x + dx * 13 + nx * 4, y + dy * 13 + ny * 4, x + dx * 13 - nx * 4, y + dy * 13 - ny * 4, 3.2, 3.2, c);
  } else if (w.t === 'bolt') {
    p.poly([x + dx * 4 + nx * 1, y + dy * 4 + ny * 1, x + dx * 10 + nx * 3, y + dy * 10 + ny * 3, x + dx * 9, y + dy * 9, x + dx * 16 - nx * 1, y + dy * 16 - ny * 1, x + dx * 8 - nx * 3, y + dy * 8 - ny * 3, x + dx * 9 - nx * .5, y + dy * 9 - ny * .5], c, { bias: .4 });
  }
}

/* 머리에 쓰는 것. (x,y)=머리 중심 */
const HATS = {
  lampband(p, x, y, v, c) { // 발굴단 머리띠 + 호롱
    p.paint(x - 12, y - 8, x + 12, y + 1, (px, py) => { const u = (px - x) / 11.2, w = (py - y) / 10.4; const l = y - 4.6 + Math.abs(px - x) * .1; return u * u + w * w <= 1 && py > l - 1.8 && py < l + 1.4 ? .1 - u * .5 : NaN; }, c || 0xd8463c);
    if (!v) { p.ell(x + 3.4, y - 6, 3, 3, 0xd9a441); p.ell(x + 3.8, y - 5.8, 1.7, 1.7, 0xfff3b8, { flat: 4, line: 0 }); p.px(x + 3, y - 7, 0xffffff); }
    else { p.cap(x - 7, y - 3, x - 11, y + 2, 1.3, .7, c || 0xd8463c); p.cap(x - 7, y - 3, x - 9, y + 4, 1.2, .7, c || 0xd8463c); }
  },
  gat(p, x, y, v) {
    p.ell(x, y - 5.5, 15.5, 3.6, 0x2b2730); p.paint(x - 8, y - 17, x + 8, y - 4, (px, py) => { const t = (py - (y - 16)) / 11, w = 5 + t * 1.6; return Math.abs(px - x) < w && py < y - 5 && py > y - 16 ? -(px - x) / 9 + .1 : NaN; }, 0x35303c);
    p.line(x - 6, y - 7, x + 6, y - 7, 0x6b5f78); if (!v) { p.line(x - 7, y - 2, x - 5, y + 9, 0x3b3345); p.line(x + 9, y - 2, x + 8, y + 8, 0x3b3345); p.px(x + 7, y + 9, 0xe0b04a); p.px(x - 5, y + 10, 0xe0b04a); }
  },
  satgat(p, x, y) { p.paint(x - 17, y - 16, x + 17, y + 1, (px, py) => { const t = (py - (y - 15)) / 14.5; if (t < 0 || t > 1) return NaN; const w = t * 15.5 + 1.2, u = (px - x) / w; if (Math.abs(u) > 1 || py > y - 1 + (1 - u * u) * 1.6) return NaN; return -u * .7 + .1 + (Math.floor(u * 7 + 9) % 2 ? .22 : -.12) - (Math.floor(py) % 4 === 0 ? .3 : 0); }, 0xd8b264); },
  chorip(p, x, y, v) { p.ell(x, y - 5.5, 13, 3.2, 0xe2c069); p.ell(x, y - 9, 7.6, 5.2, 0xe9cb7a, { bot: y - 6 }); p.line(x - 7, y - 7, x + 7, y - 7, 0x9c4a3a); p.cap(x + 5, y - 11, x + 11, y - 18, 1.5, .8, 0x5aa66a); p.cap(x + 4, y - 11, x + 6, y - 19, 1.3, .7, 0xf0ece0); },
  hogeon(p, x, y, v) { // 호건
    p.ell(x - 7.6, y - 9.5, 3.6, 3.6, 0xf0a63a); p.ell(x - 7.4, y - 9.2, 1.8, 1.8, 0xffe2b8, { line: 0 }); p.ell(x + 8, y - 9.5, 3.6, 3.6, 0xf0a63a); p.ell(x + 8.2, y - 9.2, 1.8, 1.8, 0xffe2b8, { line: 0 });
    hairCap(p, x, y - .4, 11.8, 11, px => v ? y + 7 : y - 3.6 + Math.abs(px - x - 1) * .32, 0xf0a63a);
    if (!v) { p.line(x + 1, y - 10, x + 1, y - 7, 0x33222a); p.line(x - 2, y - 10, x - 3, y - 7, 0x33222a); p.line(x + 4, y - 10, x + 5, y - 7, 0x33222a); p.line(x - 10, y - 4, x - 8, y - 3, 0x33222a); p.line(x + 11, y - 4, x + 9, y - 3, 0x33222a); p.line(x - 2, y - 5, x + 4, y - 5, 0xd8463c); p.px(x + 1, y - 4, 0xd8463c); }
    else { for (let i = 0; i < 4; i++) p.line(x - 7 + i, y - 7 + i * 3, x - 2, y - 6 + i * 3, 0x33222a), p.line(x + 7 - i, y - 7 + i * 3, x + 2, y - 6 + i * 3, 0x33222a); }
  },
  tokki(p, x, y, v) { // 토끼 남바위
    p.cap(x - 5, y - 9, x - 7.5, y - 18, 2.7, 2.2, 0xf6f0ee); p.cap(x - 5.2, y - 10, x - 7.2, y - 17, 1.1, .8, 0xf5a7b0, { line: 0 }); p.cap(x + 6, y - 9, x + 9, y - 17.5, 2.7, 2.2, 0xf6f0ee); p.cap(x + 6.2, y - 10, x + 8.6, y - 16.5, 1.1, .8, 0xf5a7b0, { line: 0 });
    hairCap(p, x, y - .2, 12, 11, px => v ? y + 9 : y - 3.4 + Math.abs(px - x - 1) * .5, 0xf6f0ee); if (!v) { p.ell(x - 9.5, y + 5, 2.6, 4, 0xf6f0ee); p.ell(x + 11, y + 4, 1.8, 3.6, 0xf6f0ee); }
  },
  yeou(p, x, y, v) { // 여우 조바위
    p.poly([x - 11, y - 5, x - 9, y - 17, x - 2, y - 9], 0xe8743a); p.poly([x - 9, y - 8, x - 8, y - 14, x - 4, y - 9], 0x40252a, { line: 0 }); p.poly([x + 12, y - 5, x + 11, y - 17, x + 3, y - 9], 0xe8743a); p.poly([x + 10, y - 8, x + 9.6, y - 14, x + 5, y - 9], 0x40252a, { line: 0 });
    hairCap(p, x, y - .2, 11.9, 10.8, px => v ? y + 7 : y - 3.4 + Math.abs(px - x - 1) * .42, 0xe8743a); if (!v) { p.paint(x - 6, y - 8, x + 8, y - 2, (px, py) => Math.abs(px - x - 1) < 4.5 - (py - y + 8) * .5 ? .5 : NaN, 0xfff4e4, { line: 0 }); }
  },
  gom(p, x, y, v) { p.ell(x - 8, y - 8.5, 4, 4, 0x7a4e32); p.ell(x - 7.8, y - 8.2, 2, 2, 0xc99a72, { line: 0 }); p.ell(x + 9, y - 8.5, 4, 4, 0x7a4e32); p.ell(x + 9.2, y - 8.2, 2, 2, 0xc99a72, { line: 0 }); hairCap(p, x, y - .2, 12, 11, px => v ? y + 8 : y - 3.4 + Math.abs(px - x - 1) * .45, 0x7a4e32); if (!v) p.ell(x + 1, y - 6, 2.6, 1.8, 0xe2c09a), p.px(x + 1, y - 7, 0x2a1a18); },
  ppul(p, x, y, v) { // 뿔 감투
    p.cap(x - 5, y - 9, x - 7, y - 16, 2.2, .7, 0xf2e2b2); p.cap(x + 7, y - 9, x + 9.4, y - 16, 2.2, .7, 0xf2e2b2); hairCap(p, x, y - .5, 11.4, 10.8, px => v ? y : y - 4, 0x4c7fb8);
    p.paint(x - 12, y - 7, x + 12, y - 1, (px, py) => { const u = (px - x) / 11.6; return Math.abs(u) < 1 && Math.abs(py - (y - 4 + Math.abs(px - x) * .06)) < 1.6 ? .1 - u * .5 : NaN; }, 0xe0b04a);
  },
  kkot(p, x, y, v) { const F = [0xf07a9a, 0xffd25e, 0xffffff, 0xef5a5a, 0xb58ae8, 0xffb0c4]; for (let i = 0; i < 6; i++) { const a = -2.75 + i * .5, fx = x + Math.cos(a) * 10.4, fy = y - 1 + Math.sin(a) * 9.6; p.ell(fx, fy, 2.7, 2.7, F[i]); p.px(fx, fy, i === 1 ? 0xd8742a : 0xffe27a); if (i < 5) p.px(x + Math.cos(a + .25) * 11.6, y - 1 + Math.sin(a + .25) * 10.6, 0x5aa04e); } },
  geumgwan(p, x, y) { p.paint(x - 12, y - 8, x + 12, y - 2, (px, py) => { const u = (px - x) / 11.2; return Math.abs(u) < 1 && Math.abs(py - (y - 5 + Math.abs(px - x) * .06)) < 1.9 ? .4 - u * .6 : NaN; }, 0xf2c23c); for (const [i, h] of [[-7, 7], [0, 10], [7, 7]]) { p.cap(x + i, y - 6, x + i, y - 6 - h, .9, .7, 0xf6cf4e); p.line(x + i - 2, y - 7 - h * .4, x + i + 2, y - 7 - h * .4, 0xf6cf4e); p.line(x + i - 2, y - 7 - h * .75, x + i + 2, y - 7 - h * .75, 0xffe58a); p.px(x + i, y - 7 - h, 0x57d6b0); p.px(x + i - 2, y - 8 - h * .4, 0x57d6b0); p.px(x + i + 2, y - 8 - h * .4, 0x57d6b0); } },
  jokduri(p, x, y) { p.poly([x - 5, y - 8, x - 4, y - 14, x + 6, y - 14, x + 7, y - 8], 0x32303c); p.ell(x + 1, y - 14, 1.8, 1.8, 0xf4f4f4); p.px(x + 1, y - 11, 0xef5a5a); p.px(x - 2, y - 11, 0x57d6b0); p.px(x + 4, y - 11, 0xffd25e); p.line(x - 5, y - 8, x + 7, y - 8, 0xe0b04a); },
  jeonrip(p, x, y) { p.ell(x, y - 5, 14, 3.6, 0x3a3440); p.ell(x, y - 8.5, 7.4, 6, 0x453d4c, { bot: y - 5 }); p.line(x - 7, y - 6, x + 7, y - 6, 0xd8463c); p.ell(x, y - 14.5, 1.6, 1.6, 0xe0b04a); p.cap(x + 1, y - 14, x + 8, y - 11, 1.5, 2, 0xd8463c); p.cap(x - 6, y - 10, x - 11, y - 15, 1.2, .7, 0x57a0d6); },
  dugeon(p, x, y, v, c) { hairCap(p, x, y - .4, 11.4, 10.6, px => v ? y + 1 : y - 3.6 + Math.abs(px - x - 1) * .1, c || 0xe9e4d6); if (v) p.cap(x - 6, y, x - 9, y + 5, 1.6, .8, c || 0xe9e4d6), p.cap(x - 5, y, x - 5, y + 6, 1.5, .8, c || 0xe9e4d6); },
  yugeon(p, x, y) { p.poly([x - 8, y - 6, x - 7, y - 15, x + 9, y - 15, x + 9, y - 6], 0x2f2b38); p.poly([x - 8, y - 14, x + 2, y - 17, x + 10, y - 14, x + 9, y - 12, x - 7, y - 12], 0x3b3547); p.line(x - 8, y - 6, x + 9, y - 6, 0x5b5270); },
  tal(p, x, y, v) { if (v) { p.paint(x - 12, y - 6, x + 12, y, (px, py) => Math.abs((px - x) / 11.6) < 1 && Math.abs(py - y + 3) < 1.1 ? 0 : NaN, 0x7a2c2c); p.cap(x + 9, y - 8, x + 11, y - 3, 1.2, 2.4, 0xf2e6d0); return; } p.ell(x - 7, y - 8, 7, 7.6, 0xf6ead4, { rot: -.3, bias: .15 }); p.pxs([x - 11, y - 9, x - 10, y - 10, x - 9, y - 9, x - 6, y - 10, x - 5, y - 11, x - 4, y - 10], 0x33222a); p.pxs([x - 11, y - 6, x - 10, y - 6, x - 3, y - 7, x - 4, y - 7, x - 8, y - 13, x - 7, y - 13], 0xe2483c); p.pxs([x - 8, y - 5, x - 7, y - 4, x - 6, y - 4, x - 5, y - 5], 0xb8342c); },
  dal(p, x, y, v) { // 달 비녀
    p.paint(x - 14, y - 18, x + 4, y - 2, (px, py) => { const a = Math.hypot(px - (x - 6), py - (y - 10)), b = Math.hypot(px - (x - 3), py - (y - 12)); return a < 6.4 && b > 5.4 ? .4 : NaN; }, 0xffe9a0); p.px(x + 2, y - 13, 0xffffff);
  }
};

function drawHead(p, L, x, y, v, pose) {
  const sk = SKIN[L.skin] || L.skin || SKIN.fair, hc = L.hair === undefined ? 0x3a2a30 : L.hair, st = L.hs || 'daenggi';
  const blink = pose.blink;
  if (v === 0) {
    if (st === 'daenggi') { p.cap(x + 8, y + 4, x + 10.5, y + 14, 2.6, 1.8, hc); p.cap(x + 10.5, y + 14, x + 11.5, y + 18, 2, 1.3, L.rib || 0xd8463c); }
    if (st === 'long') p.paint(x - 14, y - 4, x + 13, y + 17, (px, py) => { const w = 11.5 + (py - y) * .1; return Math.abs(px - x) < w && py < y + 14 + Math.sin(px * 1.3) * 1.5 ? -(px - x) / 16 + .05 : NaN; }, hc);
    if (st === 'wild') for (let i = 0; i < 7; i++) { const a = -2.9 + i * .46; p.poly([x + Math.cos(a - .28) * 9, y + Math.sin(a - .28) * 8.4, x + Math.cos(a) * 16, y - 1 + Math.sin(a) * 14, x + Math.cos(a + .28) * 9, y + Math.sin(a + .28) * 8.4], hc, { line: 0 }); }
    if (st === 'twin') { p.ell(x - 9, y - 8, 4.4, 4.4, hc); p.ell(x + 9, y - 8.5, 4, 4, hc); }
    p.ell(x, y, 10.6, 9.6, sk, { bias: .12 });
    p.ell(x - 9.8, y + 2, 1.9, 2.4, sk);
    // 볼
    p.on(x - 5, y + 4, mix(sk, 0xf0685a, .42)); p.on(x - 4, y + 4, mix(sk, 0xf0685a, .42)); p.on(x + 8, y + 4, mix(sk, 0xf0685a, .42)); p.on(x + 7, y + 4, mix(sk, 0xf0685a, .3));
    // 머리칼
    const bang = L.bang || 0, ln = px => {
      const u = px - x;
      if (st === 'bald') return -99;
      if (bang === 1) return y - 3.5 + (Math.abs(u - 2) < 1.6 ? -2.5 : 0) + (u < -7 ? 5 : u > 9 ? 3 : 0); // 가운데 가르마
      if (bang === 2) return y - 4.8 + (u < -8 ? 4.5 : u > 9.5 ? 2 : 0);                               // 올백
      return y - 2.6 + ((Math.floor(u + 20) % 4) < 2 ? 1.4 : -.6) + (u < -7 ? 5 : u > 8.5 ? 2.6 : 0);     // 앞머리
    };
    hairCap(p, x, y - .5, 11.3, 10.4, ln, hc);
    // 눈
    const e = L.eye || 0x2a1c2a, ey = y + 1;
    if (L.face === 'dizzy') { for (const ex of [x - 1, x + 6]) p.pxs([ex - 1, ey - 1, ex + 1, ey - 1, ex, ey, ex - 1, ey + 1, ex + 1, ey + 1], e); }
    else if (blink) { p.pxs([x - 2, ey + 1, x - 1, ey + 1, x, ey + 1, x + 6, ey + 1, x + 7, ey + 1], e); }
    else if (L.face === 'old') { p.pxs([x - 3, ey, x - 2, ey - 1, x - 1, ey - 1, x, ey, x + 5, ey, x + 6, ey - 1, x + 7, ey], e); p.pxs([x - 4, ey + 4, x + 9, ey + 3], mix(sk, 0x7a3a2a, .35)); }
    else {
      for (let i = 0; i < 4; i++) p.px(x - 1, ey + i - 1, e), p.px(x - 2, ey + i - 1, i ? e : mix(e, sk, .3)), p.px(x + 6, ey + i - 1, e);
      p.px(x + 5, ey, mix(e, sk, .25)); p.px(x + 5, ey + 1, mix(e, sk, .25)); p.px(x + 5, ey + 2, e);
      p.px(x - 2, ey, 0xffffff); p.px(x + 5, ey, 0xffffff);
      const bc = mix(hc, e, .3); if (L.face === 'stern') p.pxs([x - 3, ey - 3, x - 2, ey - 2, x - 1, ey - 2, x + 5, ey - 2, x + 6, ey - 3], bc); else p.pxs([x - 2, ey - 3, x - 1, ey - 3, x + 5, ey - 3, x + 6, ey - 3], mix(bc, sk, .35));
    }
    // 입
    if (L.face === 'smile') { p.pxs([x + 1, y + 5, x + 2, y + 6, x + 3, y + 6, x + 4, y + 5], 0xa8443e); p.px(x + 2, y + 5, 0xffffff); p.px(x + 3, y + 5, 0xffffff); }
    else if (L.face === 'stern') p.pxs([x + 1, y + 6, x + 2, y + 6, x + 3, y + 6], 0x8c4038);
    else p.pxs([x + 2, y + 6, x + 3, y + 6], 0xb04a42);
    if (L.beard) { p.paint(x - 6, y + 3, x + 11, y + 16, (px, py) => { const u = px - x - 2, w = 6.6 - Math.max(0, py - y - 5) * .55; return py > y + 5.5 && Math.abs(u) < w && py < y + 13 + (Math.floor(px) % 3) ? .15 - u * .05 : NaN; }, L.beard); p.pxs([x + 1, y + 6, x + 3, y + 6], 0x8c4038); }
    if (L.horn) { p.cap(x + 1, y - 9, x + 2.5, y - 15, 2.3, .6, 0xf4e6b8); }
    if (L.fang) p.px(x + 1, y + 7, 0xffffff);
  } else {
    if (st === 'wild') for (let i = 0; i < 7; i++) { const a = -2.9 + i * .46; p.poly([x + Math.cos(a - .28) * 9, y + Math.sin(a - .28) * 8.4, x + Math.cos(a) * 16, y - 1 + Math.sin(a) * 14, x + Math.cos(a + .28) * 9, y + Math.sin(a + .28) * 8.4], hc, { line: 0 }); }
    if (st === 'twin') { p.ell(x - 9, y - 8, 4, 4, hc); p.ell(x + 9, y - 8.5, 4.4, 4.4, hc); }
    p.ell(x, y, 10.6, 9.6, sk); p.ell(x + 10, y + 2, 1.8, 2.3, sk);
    if (st !== 'bald') hairCap(p, x, y - .4, 11.4, 10.6, px => y + 7.4 - Math.abs(px - x) * .14, hc);
    if (st === 'daenggi') { p.cap(x - 1, y + 5, x - 3, y + 17, 2.9, 2, hc); for (let i = 0; i < 4; i++) p.on(x - 2 - i * .5, y + 6 + i * 3, ramp(hc)[0]); p.cap(x - 3, y + 17, x - 3.5, y + 21, 2.3, 1.5, L.rib || 0xd8463c); }
    if (st === 'long') p.paint(x - 13, y - 2, x + 13, y + 18, (px, py) => Math.abs(px - x) < 10.8 && py < y + 14 + Math.sin(px * 1.3) * 1.5 ? -(px - x) / 14 + (Math.floor(px) % 4 === 0 ? -.4 : .1) : NaN, hc);
    if (st === 'bun') { p.ell(x - 1, y + 5, 4.4, 3.4, hc); p.line(x - 7, y + 5, x + 6, y + 4, 0xe0b04a); p.px(x + 7, y + 4, 0x57d6b0); }
    if (L.horn) p.cap(x + 3, y - 9, x + 4.5, y - 15, 2.3, .6, 0xf4e6b8);
  }
  if (st === 'topknot') { p.ell(x + (v ? 0 : 0), y - 11.5, 3, 3.6, hc); p.line(x - 2, y - 9, x + 2, y - 9, L.rib || 0xd8463c); }
  if (st === 'bun' && !v) { p.cap(x - 9, y + 5, x - 12, y + 4, 2, 1.6, hc); p.px(x - 13, y + 4, 0x57d6b0); }
  if (L.hat && HATS[L.hat]) HATS[L.hat](p, x, y, v, L.hatc);
}

function drawHuman(L, v, act, f) {
  const p = new Pix(HW, HH), q = HPOSE[act][f], b = q.b || 0, x = 28, lean = q.lean || 0, sk = SKIN[L.skin] || L.skin || SKIN.fair;
  const top = L.top || 0xf2ecdc, bot = L.bot || 0x6f7fae, trim = L.trim || 0xd8463c, shoe = L.shoe || 0x4a3428, slv = L.slv || top, drill = L.drill;
  if (q.down) { // 주저앉아 어질어질
    p.cap(x - 3, 47, x - 11, 50, 3.6, 3, bot); p.cap(x + 4, 47, x + 12, 50, 3.6, 3, bot); p.ell(x - 13, 50.5, 2.6, 2.4, shoe); p.ell(x + 15, 50.5, 2.6, 2.4, shoe);
    p.poly([x - 6.5, 37, x + 6.5, 37, x + 7.4, 50, x - 7.4, 50], top, { ky: .2 }); p.line(x + 1, 37, x + 3, 41, 0xfffaf0); p.line(x + 6, 37, x + 4, 41, 0xfffaf0); p.line(x + 4, 42, x + 3, 47, trim);
    p.cap(x - 6, 39, x - 10, 46, 2.7, 2.6, slv); p.ell(x - 10, 47, 1.9, 1.9, sk); p.cap(x + 7, 39, x + 11, 46, 2.7, 2.6, slv); p.ell(x + 11, 47, 1.9, 1.9, sk);
    drawHead(p, Object.assign({}, L, { face: 'dizzy' }), x + 1, 28, 0, {}); return p.outline();
  }
  const by = b, ride = q.ride, legY = 52, hipY = 41 + (q.sq ? 2 : 0) + (b > 0 ? Math.min(b, 1) : 0);
  const S = (sx, sy, a, len) => [sx + Math.cos(a * Math.PI / 180) * len, sy + Math.sin(a * Math.PI / 180) * len];
  const an = q.an === undefined ? 100 : q.an, af = q.af === undefined ? 80 : q.af;
  const front = v === 0, nsx = x - 6 + lean, fsx = x + 6 + lean, sy = 33 + by;
  const digging = q.dig;
  // 등에 멘 드릴
  if (drill !== undefined && !digging && front) drawDrill(p, x - 9.5 + lean, 29 + by, -121, drill, 0, 1.12);
  const arm = (sx, a, back, w) => {
    const [hx, hy] = S(sx, sy, a, 7.5);
    if (w && back) drawWeapon(p, w, hx, hy, q.wa !== undefined ? (front ? q.wa : q.wa - 25) : front ? 62 : -58);
    p.cap(sx, sy, hx - (hx - sx) * .12, hy - (hy - sy) * .12, 2.7, 3, slv); p.ell(hx, hy, 1.9, 1.9, sk);
    if (w && !back) drawWeapon(p, w, hx, hy, q.wa !== undefined ? q.wa : 62);
  };
  const legs = () => {
    if (ride) { p.cap(x - 4, 40, x - 9, 45, 3.4, 3, bot); p.cap(x + 4, 40, x + 8, 45, 3.4, 3, bot); p.ell(x - 9, 48, 3, 2, shoe); p.ell(x + 9, 48, 3, 2, shoe); return; }
    const N = q.n || [0, 0], F = q.f || [0, 0];
    if (L.skirt) {
      p.ell(x - 3 + N[0], legY - 1.4 + N[1] * .5, 3.2, 2, shoe); p.ell(x + 4 + F[0], legY - 1.4 + F[1] * .5, 3.2, 2, shoe);
      p.paint(x - 14, 36, x + 14, 53, (px, py) => { const t = (py - 37 - by) / (51 - 37), w = 5 + Math.sin(clamp(t, 0, 1) * 1.45) * 6.4 + (Math.abs(N[0]) > 1 ? .8 : 0), u = (px - x) / w; return t > 0 && t < 1 && Math.abs(u) < 1 ? -u * .75 + .12 + (Math.floor((u + 1) * 4.5) % 2 ? .12 : -.18) : NaN; }, L.skirt); return;
    }
    const leg = (hx, o, fx) => { p.cap(hx, hipY, hx + o[0] * .7, legY - 5 + o[1], 3.5, 3.2, bot); p.line(hx + o[0] - 2, legY - 3 + o[1], hx + o[0] + 2, legY - 3 + o[1], mix(bot, 0xffffff, .5)); p.ell(hx + o[0] + (front ? 1 : .6), legY - 1.3 + o[1], 3.3, 1.9, shoe); };
    leg(x + 3.6, F); leg(x - 3.6, N);
  };
  const torso = () => {
    const T = 31 + by, B = 42 + by + (q.sq ? 1 : 0);
    p.poly([x - 6.5 + lean, T, x + 6.5 + lean, T, x + 7, B, x - 7, B], top, { ky: .2 });
    if (front) {
      p.line(x + 1 + lean, T, x + 3 + lean, T + 4, 0xfffaf0); p.line(x + 6 + lean, T, x + 4 + lean, T + 4, 0xfffaf0); p.line(x + 2 + lean, T, x + 4 + lean, T + 3, trim);
      p.line(x + 4 + lean, T + 5, x + 3 + lean, B - 2, trim); p.line(x + 5 + lean, T + 5, x + 6 + lean, B - 3, trim);
    } else { p.line(x + lean, T + 2, x, B - 1, ramp(top)[1]); p.line(x - 5 + lean, T, x + 5 + lean, T, 0xfffaf0); }
    p.poly([x - 7, B - 2.4, x + 7, B - 2.4, x + 7, B, x - 7, B], L.sash || trim);
    if (L.vest) { p.poly([x - 7 + lean, T, x - 1 + lean, T, x - 2, B - 2.5, x - 7.4, B - 2.5], L.vest, { line: 0 }); p.poly([x + 5.6 + lean, T, x + 7.4 + lean, T, x + 7.4, B - 2.5, x + 5, B - 2.5], L.vest, { line: 0 }); if (!front) p.poly([x - 7 + lean, T, x + 7 + lean, T, x + 7.3, B - 2.5, x - 7.3, B - 2.5], L.vest); }
  };
  const hx = x + 1 + lean, hy = 21 + by + (digging ? 1 : 0);
  if (front) {
    if (digging) {
      legs(); torso(); drawHead(p, L, hx, hy, 0, q);
      const dx = x + 3 + (q.jx || 0), dy = 39.5; drawDrill(p, dx, dy, 90, drill || 0, f * 2 + 1, 1);
      p.cap(nsx, sy, dx - 5, dy - 5, 2.7, 2.8, slv); p.ell(dx - 4.4, dy - 5, 2, 2, sk); p.cap(fsx, sy, dx + 5, dy - 5, 2.7, 2.6, slv); p.ell(dx + 4.4, dy - 5, 2, 2, sk);
    } else {
      arm(fsx, af, 1); legs(); torso();
      const up = an > 180 && an < 345; if (up) arm(nsx, an, 0, L.weapon);
      drawHead(p, L, hx, hy, 0, q); if (!up) arm(nsx, an, 0, L.weapon);
    }
  } else {
    arm(fsx, an, 1, L.weapon); legs(); arm(nsx, af, 0); torso();
    drawHead(p, L, x + lean, hy, 1, q);
    if (drill !== undefined && !digging) drawDrill(p, x + 2 + lean, 34 + by, -56, drill, 0, 1.05);
  }
  return p.outline();
}

/* 꼬마 도깨비 길잡이 '뚝이' 와 동료 · 마을 사람 생김새 */
const LOOKS = {
  hero: { skin: 'fair', hair: 0x3b2a33, hs: 'daenggi', bang: 0, hat: 'lampband', top: 0xf3ead4, bot: 0x4f79b5, trim: 0xd8463c, sash: 0xd8463c, shoe: 0x5a3b2a, face: 'smile', drill: 0, weapon: { t: 'club', c: 0xb98a52, g: 0x7a5230 } },
  yeondu: { skin: 'fair', hair: 0x2c2634, hs: 'daenggi', bang: 2, top: 0xa9cf5e, bot: 0x3f5a48, trim: 0x2c4a3a, sash: 0x2c4a3a, face: 'stern', rib: 0xf2f2e8, weapon: { t: 'sword', c: 0xe6edf4 } },
  ssuk: { skin: 'fair', hair: 0x6a4a34, hs: 'bun', bang: 1, top: 0xf7f1e2, skirt: 0x7fa65a, trim: 0x5d8a46, face: 'smile', weapon: { t: 'staff', c: 0xa7e07a, g: 0x7a5230 } },
  tang: { skin: 'tan', hair: 0x3a2f2a, hs: 'topknot', bang: 2, hat: 'beong', top: 0x8a6a4a, bot: 0x5b4a3c, trim: 0x3a2b20, vest: 0xc99a62, face: 'stern', beard: 0x4a3a30, weapon: { t: 'gun', c: 0x5e6470, g: 0x7a4a28 } },
  bau: { skin: 'tan', hair: 0x2a2226, hs: 'topknot', bang: 2, top: 0xe8dcc2, bot: 0x7a5a42, trim: 0x3b6fb0, sash: 0x3b6fb0, face: 'smile', beard: 0x2a2226, weapon: { t: 'mallet', c: 0x9aa0a8, g: 0x7a5230 } },
  bangul: { skin: 'pale', hair: 0x2a2030, hs: 'long', bang: 1, hat: 'jokduri', top: 0xf4d04a, skirt: 0xd8463c, trim: 0x3b6fb0, face: 'smile', weapon: { t: 'bell', c: 0xf2c84a, g: 0x8a3a3a } },
  sani: { skin: 'tan', hair: 0x8a8078, hs: 'short', bang: 2, hat: 'dugeon', hatc: 0xc8b48a, top: 0x9c8a5a, bot: 0x5f6a48, trim: 0x4a5232, face: 'old', beard: 0xd8d0c4, drill: 1, weapon: { t: 'staff', c: 0xe0a45a, g: 0x6a4a2a } },
  beon: { skin: 'blue', hair: 0xf6d84a, hs: 'wild', bang: 0, horn: 1, fang: 1, top: 0x4a4a78, bot: 0x33345a, trim: 0xf6d84a, sash: 0xf6d84a, face: 'smile', eye: 0x3a2a10, weapon: { t: 'bolt', c: 0xffe25a } },
  dallae: { skin: 'pale', hair: 0xe8dcf4, hs: 'twin', bang: 0, hat: 'tokki', top: 0xf6e6f2, skirt: 0x9f8fe0, trim: 0xf07aa0, face: 'smile', eye: 0x8a2c4a, weapon: { t: 'mallet', c: 0xd8a868, g: 0x9a6a3a } },
  halmi: { skin: 'tan', hair: 0xe6e2e0, hs: 'bun', bang: 1, top: 0xb7a7c8, skirt: 0x5f5478, trim: 0x8a5a9a, face: 'old' },
  soe: { skin: 'tan', hair: 0x2a2226, hs: 'topknot', bang: 2, top: 0x6a4a40, bot: 0x4a3a38, trim: 0xe07a3a, vest: 0x8a5a3a, face: 'stern', beard: 0x33282a, hat: 'dugeon', hatc: 0xd8463c, weapon: { t: 'mallet', c: 0x6a707a, g: 0x7a5230 } },
  bobu: { skin: 'fair', hair: 0x33282e, hs: 'short', bang: 0, hat: 'satgat', top: 0xf4f0e6, bot: 0x9a9080, trim: 0x5a86b8, vest: 0x86a7c8, face: 'smile' },
  meok: { skin: 'pale', hair: 0x2c2632, hs: 'daenggi', bang: 1, hat: 'yugeon', top: 0x7fb0b8, bot: 0xe6e0d2, trim: 0x2f5a66, face: 'smile', weapon: { t: 'staff', c: 0x33282e, g: 0xb08a5a } },
  ttuk: { skin: 'goblin', hair: 0xb8512e, hs: 'wild', bang: 0, horn: 1, fang: 1, top: 0xd8b878, bot: 0x8a6a3a, trim: 0x8a5a2a, sash: 0x6a4a2a, face: 'smile', eye: 0x33220a }
};
HATS.beong = (p, x, y) => { p.ell(x, y - 5.4, 13, 3.2, 0x6a4c34); p.ell(x, y - 8.6, 7.4, 5.4, 0x7a583c, { bot: y - 5.6 }); p.line(x - 7, y - 6, x + 7, y - 6, 0x3a2b20); p.cap(x + 6, y - 9, x + 12, y - 15, 1.4, .8, 0xe8e0d0); };

/* 한 사람의 모든 동작을 이어 붙인 시트: 앞 13칸 + 뒤 13칸 */
function humanSheet(L) {
  const fr = []; for (let v = 0; v < 2; v++) for (const [a, f] of HFRAMES) fr.push(drawHuman(L, a === 'dig' || a === 'down' ? 0 : v, a, f)); return fr;
}

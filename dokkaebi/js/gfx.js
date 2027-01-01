'use strict';
/* ───────── 3D 배경 + 도트 판 렌더러 ─────────
   땅과 건물은 3D, 사람·요괴·나무는 화면을 보는 도트 판. 그림자와 등불빛은 지도를 만들 때 빛 지도(LM)에 구워 둔다 */
const PXU = 1 / 24, R2 = Math.SQRT1_2;
const RIGHT = { x: R2, z: -R2 }, DOWN = { x: R2, z: R2 };
const SHX = RIGHT.x * .62 + DOWN.x * .2, SHZ = RIGHT.z * .62 + DOWN.z * .2; // 높이 1이 땅에 드리우는 그림자 방향
const CAM_PITCH = .82;                                                     // 카메라 내려다보는 각(라디안)
const UPK = 1 / Math.cos(CAM_PITCH) * .93;                                  // 세운 판이 눌려 보이는 만큼 키를 늘림

/* ── 도트 모음판 ── */
const Atlas = {
  S: 2048, y: 2, sh: [], map: new Map(), dirty: false, cv: null, g: null, tex: null,
  init() { this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = this.S; this.g = this.cv.getContext('2d', { willReadFrequently: true }); this.tex = new THREE.CanvasTexture(this.cv); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.generateMipmaps = false; this.tex.flipY = false; this.tex.premultiplyAlpha = false; },
  put(key, pix) {
    let e = this.map.get(key);
    if (!e || e.w !== pix.w || e.h !== pix.h) {
      let s = null; for (const q of this.sh) if (q.x + pix.w + 2 <= this.S && q.h >= pix.h && (!s || q.h < s.h)) s = q; // 키가 가장 비슷한 선반에 꽂는다
      if ((!s || s.h > pix.h * 1.25 + 4) && this.y + pix.h + 2 <= this.S) { const h = Math.min(Math.ceil(pix.h / 4) * 4, this.S - this.y - 2); s = { x: 2, y: this.y, h }; this.sh.push(s); this.y += h + 2; }
      if (!s) { console.warn('atlas full', key); return this.map.values().next().value; }
      e = { x: s.x, y: s.y, w: pix.w, h: pix.h }; this.map.set(key, e); s.x += pix.w + 2;
    }
    this.g.putImageData(pix.image(), e.x, e.y); this.dirty = true; return e;
  },
  get(key) { return this.map.get(key); },
  has(key) { return this.map.has(key); }
};
const Spr = {
  mob(k) { const id = 'm:' + k + ':0'; if (!Atlas.has(id)) mobFrames(k).forEach((p, f) => Atlas.put('m:' + k + ':' + f, p)); },
  prop(k, col) { const b = 'p:' + k + (col ? '#' + col : '') + ':'; if (!Atlas.has(b + '0')) propFrames(k, col).forEach((p, f) => Atlas.put(b + f, p)); return b; },
  human(id, look) { humanSheet(look).forEach((p, f) => Atlas.put('h:' + id + ':' + f, p)); },
  mount(k) { if (!Atlas.has('v:' + k + ':0')) mountFrames(k).forEach((p, f) => Atlas.put('v:' + k + ':' + f, p)); },
  humanOnce(id) { if (!Atlas.has('h:' + id + ':0')) this.human(id, LOOKS[id]); }
};

/* ── 재질 타일 (24×24) ── */
const MAT = {}, MATS = 16;
const MatAtlas = {
  tex: null, rows: 6,
  init() {
    const cv = document.createElement('canvas'); cv.width = 24 * MATS; cv.height = 24 * this.rows; const g = cv.getContext('2d'); let n = 0;
    const add = (k, f) => { const p = new Pix(24, 24); f(p, rngOf(n * 31 + 7)); g.putImageData(p.image(), (n % MATS) * 24, Math.floor(n / MATS) * 24); MAT[k] = [n % MATS, Math.floor(n / MATS)]; n++; };
    const fill = (p, c, R, a) => { const T = ramp(c); a = a === undefined ? .16 : a; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const r = R(); p.px(x, y, r < a ? mix(T[2], T[1], .45) : r > 1 - a ? mix(T[2], T[3], .5) : T[2]); } };
    add('plain', p => { for (let i = 0; i < 576; i++) p.px(i % 24, i / 24 | 0, 0xffffff); });
    add('noise', (p, R) => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const r = R(); p.px(x, y, r < .2 ? 0xe2dfe6 : r > .85 ? 0xffffff : 0xf2f0f2); } });
    add('soil', (p, R) => { fill(p, 0x8f6440, R, .2); for (let i = 0; i < 9; i++) { const x = R() * 24, y = R() * 24; p.px(x, y, 0xb98a5c); p.px(x + 1, y, 0xb98a5c); p.px(x, y + 1, 0x5c3c2a); } for (let x = 0; x < 24; x++) if (R() < .6) p.px(x, 11 + (R() * 3 | 0), 0x7a5234); });
    add('soilTop', (p, R) => { fill(p, 0x8f6440, R, .2); for (let i = 0; i < 6; i++) p.px(R() * 24, 8 + R() * 16, 0xb98a5c); for (let x = 0; x < 24; x++) { const h = 3 + ((x * 7) % 5 < 2 ? 2 : 0) + (R() * 2 | 0); for (let y = 0; y < h; y++) p.px(x, y, y === h - 1 ? 0x4c7a34 : y ? 0x6ea044 : 0x9cc85c); } });
    add('dryTop', (p, R) => { fill(p, 0x94683e, R, .2); for (let i = 0; i < 6; i++) p.px(R() * 24, 8 + R() * 16, 0xc0945c); for (let x = 0; x < 24; x++) { const h = 3 + ((x * 7) % 5 < 2 ? 2 : 0) + (R() * 2 | 0); for (let y = 0; y < h; y++) p.px(x, y, y === h - 1 ? 0x8a7a34 : y ? 0xb8a24a : 0xdcc868); } });
    const blocks = (p, R, c, bh, line) => { fill(p, c, R, .14); const T = ramp(c); for (let y = 0; y < 24; y += bh) { const o = (y / bh) % 2 ? 6 : 0; for (let x = 0; x < 24; x++) p.px(x, y, line || T[0]), p.px(x, y + 1, mix(T[2], T[3], .8)); for (let x = o; x < 24 + o; x += 12) for (let k = 0; k < bh; k++) p.px(x % 24, y + k, line || T[0]); } };
    add('stone', (p, R) => blocks(p, R, 0xa29e96, 8));
    add('marble', (p, R) => blocks(p, R, 0xd4d2ea, 12, 0x9a9ac8));
    add('brick', (p, R) => blocks(p, R, 0xa85a40, 6, 0x5a3230));
    add('rock', (p, R) => { fill(p, 0x8a8688, R, .2); for (let i = 0; i < 5; i++) { let x = R() * 24, y = R() * 24; for (let k = 0; k < 9; k++) { p.px((x + 24) % 24, (y + 24) % 24, 0x5a5662); p.px((x + 25) % 24, (y + 24) % 24, 0xaaa6a6); x += R() * 2 - 1; y += 1; } } });
    add('darkrock', (p, R) => { fill(p, 0x4a4450, R, .2); for (let i = 0; i < 5; i++) { let x = R() * 24, y = R() * 24; for (let k = 0; k < 9; k++) { p.px((x + 24) % 24, (y + 24) % 24, i < 2 ? 0xd8502c : 0x2a2632); x += R() * 2 - 1; y += 1; } } });
    add('cloudrock', (p, R) => { fill(p, 0xc2c8ec, R, .14); for (let y = 3; y < 24; y += 7) for (let x = 0; x < 24; x++) { const s = Math.sin(x * .8 + y) * 1.6; p.px(x, (y + s + 24) % 24, 0x9aa4d8); p.px(x, (y + s + 23) % 24, 0xf0f2ff); } });
    add('doldam', (p, R) => { for (let i = 0; i < 576; i++) p.px(i % 24, i / 24 | 0, 0x8a7458); for (const [x, y, r] of [[4, 4, 4.4], [13, 3, 4], [21, 5, 3.6], [8, 11, 4.2], [17, 11.6, 4.6], [2, 13, 3], [5, 19, 4.4], [14, 20, 4.4], [22, 19, 3.4]]) for (const ox of [-24, 0, 24]) p.ell(x + ox, y, r, r * .8, [0xa8a298, 0x98928c, 0xb4ac9c][(x + y) % 3 | 0], { lc: 0x5a4a40 }); });
    add('giwa', p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const k = x % 6; p.px(x, y, y % 8 === 7 ? 0x23232f : [0x2a2a38, 0x50526a, 0x767a94, 0x5c5f78, 0x3c3e52, 0x2e2e3e][k]); } });
    add('maksae', p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) p.px(x, y, 0x34343f); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { p.ell(3 + i * 6, 3 + j * 6, 2.6, 2.6, 0x8a8ea6, { line: 0 }); p.px(3 + i * 6, 3 + j * 6, 0x50526a); } });
    add('byeok', (p, R) => { fill(p, 0xf0e6d0, R, .1); for (let y = 0; y < 24; y++) for (const x of [0, 1, 23]) p.px(x, y, x === 1 ? 0x9a6440 : 0x6a4028); for (let x = 0; x < 24; x++) { p.px(x, 0, 0x6a4028); p.px(x, 1, 0x9a6440); p.px(x, 11, 0x8a583a); p.px(x, 22, 0x9a6440); p.px(x, 23, 0x6a4028); } });
    add('mun', p => { for (let i = 0; i < 576; i++) p.px(i % 24, i / 24 | 0, 0xfff2d2); for (let y = 0; y < 24; y++) for (const x of [0, 1, 11, 12, 22, 23]) p.px(x, y, 0x6a4028); for (let x = 0; x < 24; x++) { p.px(x, 0, 0x6a4028); p.px(x, 1, 0x8a583a); p.px(x, 23, 0x6a4028); p.px(x, 17, 0x8a583a); } for (let y = 3; y < 17; y += 3) for (let x = 2; x < 22; x++) p.px(x, y, 0xb98a5c); for (const x of [4, 7, 15, 18]) for (let y = 2; y < 17; y++) p.px(x, y, 0xb98a5c); for (let y = 18; y < 23; y++) for (let x = 2; x < 22; x++) if (x !== 11 && x !== 12) p.px(x, y, 0xa8704a); p.px(10, 12, 0x33222a); p.px(13, 12, 0x33222a); });
    add('namupan', (p, R) => { fill(p, 0x9a6a44, R, .16); for (let y = 0; y < 24; y++) for (const x of [0, 8, 16]) p.px(x, y, 0x5a3828), p.px(x + 1, y, 0xb98a5c); for (let i = 0; i < 6; i++) p.px(R() * 24, R() * 24, 0x6a4430); });
    add('namu', (p, R) => { fill(p, 0x8a583a, R, .18); for (let i = 0; i < 6; i++) { const x = R() * 24 | 0; for (let y = 0; y < 24; y++) if (R() < .7) p.px(x, y, 0x6a4028); } });
    add('dancheong', p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const k = Math.floor(y / 6) % 4; p.px(x, y, k === 0 ? 0x2f8a74 : k === 1 ? ((x + y) % 6 < 3 ? 0xe2583c : 0xf2c84a) : k === 2 ? 0x3f6fc0 : (x % 6 < 3 ? 0xf4ecd8 : 0x2f8a74)); } });
    add('jip', (p, R) => { fill(p, 0xd2a856, R, .2); for (let i = 0; i < 40; i++) { const x = R() * 24, y = R() * 24, c = R() < .5 ? 0xa8803a : 0xf0d088; for (let k = 0; k < 4; k++) p.px(x, (y + k) % 24, c); } for (let i = 0; i < 24; i++) { p.px(i, 12, 0x8a6428); if (i % 2) p.px(12, i, 0x9a7230); } });
    const cloth = (a, b) => p => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) p.px(x, y, mix(x % 12 < 6 ? a : b, 0x2a1a30, x % 6 === 5 ? .22 : 0)); };
    add('clothR', cloth(0xe2483c, 0xf6ecd8)); add('clothB', cloth(0x3f7fd0, 0xf6ecd8)); add('clothY', cloth(0xf2b43a, 0x9a3a3a)); add('clothP', cloth(0x8a5ac8, 0xf2d8ff));
    add('jan', (p, R) => { fill(p, 0x86aa4a, R, .22); for (let i = 0; i < 26; i++) { const x = R() * 24, y = R() * 24, c = R() < .5 ? 0x5f8a38 : 0xb4cc68; p.px(x, y, c); p.px(x, (y + 1) % 24, c); p.px(x, (y + 2) % 24, c); } });
    add('janD', (p, R) => { fill(p, 0xb89a48, R, .22); for (let i = 0; i < 26; i++) { const x = R() * 24, y = R() * 24, c = R() < .5 ? 0x8a7434 : 0xdcc470; p.px(x, y, c); p.px(x, (y + 1) % 24, c); p.px(x, (y + 2) % 24, c); } });
    add('ember', (p, R) => { for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const r = R(); p.px(x, y, r < .2 ? 0xff7a2c : r > .8 ? 0xffe27a : 0xffb040); } });
    add('mud', (p, R) => { fill(p, 0x4c4a3e, R, .2); for (let x = 0; x < 24; x++) { const h = 2 + (R() * 3 | 0); for (let y = 0; y < h; y++) p.px(x, y, y ? 0x4f7a5a : 0x7aa86a); } });
    add('ash', (p, R) => { fill(p, 0x4a4450, R, .2); for (let i = 0; i < 6; i++) p.px(R() * 24, R() * 24, 0xe8602c); for (let x = 0; x < 24; x++) p.px(x, 0, 0x7a7080); });
    add('goldm', (p, R) => { fill(p, 0xe8b440, R, .16); for (let x = 0; x < 24; x++) p.px(x, 0, 0xffe89a), p.px(x, 23, 0x9a6a1a); });
    add('ice', (p, R) => { fill(p, 0x8ad0ea, R, .16); for (let i = 0; i < 5; i++) { let x = R() * 24, y = R() * 24; for (let k = 0; k < 8; k++) { p.px((x + k) % 24, (y + 24 - k * .7) % 24, 0xe6fbff); } } });
    this.tex = new THREE.CanvasTexture(cv); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; this.tex.flipY = false;
  }
};

/* ── 건물 덩어리 쌓기 ── */
class MB {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.K = []; this.I = []; this.E = []; }
  /* 네 점(반시계) + 재질. uv는 [u0,v0,u1,v1] (타일 단위) */
  quad(a, b, c, d, mat, o) {
    o = o || {}; const n = this.P.length / 3, m = MAT[mat] || MAT.plain, t = o.t === undefined ? 0xffffff : o.t;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const uv = o.uv || [0, Math.hypot(vx, vy, vz), Math.hypot(ux, uy, uz), 0];
    for (const [q, U, V] of [[a, uv[0], uv[1]], [b, uv[2], uv[1]], [c, uv[2], uv[3]], [d, uv[0], uv[3]]]) { this.P.push(q[0], q[1], q[2]); if (o.n) this.N.push(o.n[0], o.n[1], o.n[2]); else this.N.push(nx, ny, nz); this.U.push(U, V); this.C.push(((t >> 16) & 255) / 255, ((t >> 8) & 255) / 255, (t & 255) / 255); this.K.push(m[0], m[1]); this.E.push(o.e || 0); }
    this.I.push(n, n + 1, n + 2, n, n + 2, n + 3); return this;
  }
  /* 보이는 면(+x,+z,윗면)만 만드는 상자. x,z=가운데 */
  box(x, y, z, w, h, d, mat, o) {
    o = o || {}; const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h, S = { t: o.t, e: o.e }, fit = o.fit;
    const F = Object.assign({}, S), R = Object.assign({}, S); if (fit) { F.uv = [0, 1, Math.max(1, Math.round(w)), 0]; R.uv = [0, 1, Math.max(1, Math.round(d)), 0]; }
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], o.front || mat, F); this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], o.right || mat, R);
    if (!o.notop) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.top || mat, S);
    if (o.back) { this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], mat, S); this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], mat, S); }
    return this;
  }
  beam(a, b, r, mat, o) { // 두 점을 잇는 네모 막대
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, u = [dx / l, dy / l, dz / l];
    let s = [-u[2], 0, u[0]]; const sl = Math.hypot(s[0], s[2]); s = sl < .01 ? [1, 0, 0] : [s[0] / sl * 1, 0, s[2] / sl]; const v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
    const c = (p, i, j) => [p[0] + s[0] * r * i + v[0] * r * j, p[1] + s[1] * r * i + v[1] * r * j, p[2] + s[2] * r * i + v[2] * r * j];
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4]; this.quad(c(a, A[0], A[1]), c(b, A[0], A[1]), c(b, B[0], B[1]), c(a, B[0], B[1]), mat, o); this.quad(c(a, B[0], B[1]), c(b, B[0], B[1]), c(b, A[0], A[1]), c(a, A[0], A[1]), mat, o); }
    return this;
  }
  grid(fn, nu, nv, mat, uvw, uvh, o) { // 곡면
    o = o || {}; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv); this.quad(a, b, c, d, mat, { t: o.t, e: o.e, uv: [i / nu * uvw, (1 - j / nv) * uvh, (i + 1) / nu * uvw, (1 - (j + 1) / nv) * uvh] }); }
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(); const A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    A('position', this.P, 3); A('normal', this.N, 3); A('aUv', this.U, 2); A('aCol', this.C, 3); A('aCell', this.K, 2); A('aEm', this.E, 1); g.setIndex(this.I); return g;
  }
}

/* ── 셰이더 ── */
const GL_COMMON = `
uniform sampler2D uLM; uniform vec2 uMS; uniform vec3 uAmb,uSun,uLamp,uFog; uniform vec2 uFogR; uniform float uTime,uNight; uniform vec4 uHL; uniform vec4 uHero;
vec4 lm(vec2 q){ return texture2D(uLM, clamp(q/uMS,0.,1.)); }
float headlamp(vec2 q){ float d=clamp(1.-distance(q,uHL.xy)/uHL.z,0.,1.); return uHL.w*d*d*(1.6-.6*d); }
vec3 shade(vec3 a, vec4 l, float ndl, vec2 q){ return a*(uAmb*(.5+.5*l.g)+uSun*l.r*ndl) + a*uLamp*(l.b*uNight+headlamp(q)); }
vec3 fogged(vec3 c, float d){ return mix(c,uFog,smoothstep(uFogR.x,uFogR.y,d)); }
`;
/* 주인공을 가리는 것은 점점이 비쳐 보이게 (조각 셰이더 전용) */
const GL_PEEK = `
float bay(vec2 p){ vec2 q=floor(mod(p,4.)); float a=mod(q.x+q.y*2.+floor(q.x*.5)*3.+floor(q.y*.5)*5.,8.); return (a+.5)/8.; }
void peek(float d){ float r=distance(gl_FragCoord.xy,uHero.xy); if(d<uHero.z-.55&&r<uHero.w){ float a=smoothstep(uHero.w*.5,uHero.w,r)*.85+.12; if(bay(gl_FragCoord.xy*.5)>a) discard; } }
`;
const GL_AA = `vec2 fat(vec2 uv, vec2 s){ vec2 p=uv*s; vec2 q=floor(p+.5); vec2 w=max(fwidth(p),vec2(1e-4)); return (q+clamp((p-q)/w,-.5,.5))/s; }`;

const G = {
  q: 1, w: 0, h: 0, zoom: 1, shake: 0, cx: 0, cy: 0, cz: 0, U: null, fps: 60, low: false, ready: false,
  init(cv) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
    r.autoClear = true; r.sortObjects = true; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 1, 90);
    Atlas.init(); MatAtlas.init();
    const blank = new THREE.DataTexture(new Uint8Array([255, 255, 0, 255]), 1, 1); blank.needsUpdate = true;
    this.U = { uLM: { value: blank }, uMS: { value: new THREE.Vector2(1, 1) }, uAmb: { value: new THREE.Color(1, 1, 1) }, uSun: { value: new THREE.Color(1, 1, 1) }, uLamp: { value: new THREE.Color(1, .72, .4) }, uFog: { value: new THREE.Color(.6, .7, .8) }, uFogR: { value: new THREE.Vector2(26, 44) }, uTime: { value: 0 }, uNight: { value: 0 }, uHL: { value: new THREE.Vector4(0, 0, 5, 0) }, uHero: { value: new THREE.Vector4(-999, -999, 0, 1) } };
    const U = x => Object.assign({}, this.U, x || {});
    const VSG = `varying vec2 vXZ; varying float vD; varying float vN; varying vec2 vUv2; varying vec2 vC; varying vec3 vCol; varying float vE; varying vec3 vNo;`;
    this.mGround = new THREE.ShaderMaterial({
      uniforms: U({ uMap: { value: null }, uTS: { value: new THREE.Vector2(1, 1) } }),
      vertexShader: GL_COMMON + `varying vec2 vXZ; varying float vD; void main(){ vXZ=position.xz; vec4 m=viewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`,
      fragmentShader: GL_COMMON + GL_AA + `uniform sampler2D uMap; uniform vec2 uTS; varying vec2 vXZ; varying float vD; void main(){ vec4 c=texture2D(uMap, fat(vXZ/uMS,uTS)); if(c.a<.5) discard; gl_FragColor=vec4(fogged(shade(c.rgb,lm(vXZ),1.,vXZ),vD),1.); }`
    });
    this.mSolid = new THREE.ShaderMaterial({
      uniforms: U({ uMap: { value: MatAtlas.tex } }),
      vertexShader: GL_COMMON + VSG + `attribute vec2 aUv,aCell; attribute vec3 aCol; attribute float aEm; void main(){ vUv2=aUv; vC=aCell; vCol=aCol; vE=aEm; vXZ=position.xz+normal.xz*.45; vNo=normal; vN=clamp(normal.y*.86+normal.z*.42-normal.x*.18,0.,1.); vec4 m=viewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`,
      fragmentShader: GL_COMMON + GL_PEEK + VSG + `uniform sampler2D uMap; void main(){ peek(vD); vec2 f=fract(vUv2); f=(floor(f*24.)+.5)/24.; vec4 c=texture2D(uMap,(vC+f)/vec2(${MATS}.,${MatAtlas.rows}.)); vec3 a=c.rgb*vCol; vec4 l=lm(vXZ); vec3 o=shade(a,vec4(1.,max(l.g,.55),l.b,1.),vN,vXZ); o=mix(o,a*1.15,vE); gl_FragColor=vec4(fogged(o,vD),1.); }`
    });
    this.mWater = new THREE.ShaderMaterial({
      uniforms: U({ uA: { value: new THREE.Color(0x2f7fa8) }, uB: { value: new THREE.Color(0x8ad8e0) }, uEm: { value: 0 } }),
      vertexShader: `varying vec2 vXZ; varying float vD; void main(){ vXZ=position.xz; vec4 m=viewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`,
      fragmentShader: GL_COMMON + `uniform vec3 uA,uB; uniform float uEm; varying vec2 vXZ; varying float vD;
        void main(){ vec2 p=floor(vXZ*24.)/24.; float t=uTime; float a=sin(p.x*2.1+sin(p.y*1.7+t*.7)*1.6+t*.5), b=sin(p.y*2.7-sin(p.x*1.3-t*.5)*1.8-t*.6); float w=a*b; vec4 l=lm(vXZ);
          vec3 c=mix(uA,uB,.18+.16*w); float s=smoothstep(.62,.66,w)*step(.5,fract(p.x*3.+p.y*5.)); c=mix(c,uB,s*.6); float e=l.a; float k=sin(t*1.6+p.x*5.+p.y*4.); float foam=step(.9+.04*k,e)*.8+step(.6+.05*k,e)*step(e,.67+.05*k)*.34; c=mix(c,mix(uB,vec3(1.),.4*(1.-uEm)),foam);
          vec3 o=mix(shade(c,l,.95,vXZ), c*(1.05+.12*w), uEm); gl_FragColor=vec4(fogged(o,vD),1.); }`
    });
    this.mVoid = new THREE.ShaderMaterial({ depthWrite: false, uniforms: U({ uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uStar: { value: 0 } }),
      vertexShader: `varying vec2 v; varying vec2 vW; void main(){ v=position.xy; vW=(modelMatrix*vec4(position,1.)).xz; gl_Position=vec4(position.xy,.9999,1.); }`,
      fragmentShader: GL_COMMON + `uniform vec3 uC1,uC2; uniform float uStar; varying vec2 v; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec3 c=mix(uC1,uC2,v.y*.5+.5); vec2 g=floor(gl_FragCoord.xy/3.); float s=step(.9965,h(g))*uStar; s*=.5+.5*sin(uTime*2.+h(g+3.)*40.); gl_FragColor=vec4(c+s,1.); }` });
    const quad = new THREE.PlaneGeometry(2, 2); this.sky = new THREE.Mesh(quad, this.mVoid); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    /* 도트 판 */
    const VSB = `attribute vec3 aPos; attribute vec2 aSize; attribute vec4 aUV; attribute vec4 aMisc; attribute vec4 aTint; varying vec2 vUv; varying float vD; varying vec4 vT; varying vec2 vF; varying vec4 vL;`;
    const spriteVS = GL_COMMON + VSB + `void main(){ vUv=vec2(mix(aUV.x,aUV.z,position.x+.5),mix(aUV.w,aUV.y,position.y)); vT=aTint; vF=vec2(aMisc.y,aMisc.z);
      float sw=aMisc.x*position.y*position.y*(sin(uTime*1.7+aPos.x*.9+aPos.z*1.3)*.09+sin(uTime*3.1+aPos.x*2.)*.03);
      vec3 p=aPos+vec3(${R2},0.,-${R2})*(position.x*aSize.x+sw+aMisc.w*position.y)+vec3(0.,position.y*aSize.y*${UPK.toFixed(4)},0.); vL=lm(aPos.xz); vL.b=vL.b*uNight+headlamp(aPos.xz);
      vec4 f=viewMatrix*vec4(aPos,1.); vD=-f.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
    const spriteFS = pk => GL_COMMON + (pk ? GL_PEEK : '') + GL_AA + `uniform sampler2D uMap; varying vec2 vUv; varying float vD; varying vec4 vT; varying vec2 vF; varying vec4 vL;
      void main(){ ${pk ? 'peek(vD);' : ''} vec4 c=texture2D(uMap,fat(vUv,vec2(2048.))); if(c.a<.5) discard; vec3 a=c.rgb/max(c.a,.5); a=mix(a,vT.rgb,vT.a); vec3 o=a*(uAmb*1.06+uSun*(.35+.65*vL.r)*.82)+a*uLamp*vL.b; o=mix(o,a,vF.x); o=mix(o,vec3(1.),vF.y); gl_FragColor=vec4(fogged(o,vD),1.); }`;
    this.mStat = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex } }), vertexShader: spriteVS, fragmentShader: spriteFS(true), side: THREE.DoubleSide });
    this.mDyn = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex } }), vertexShader: spriteVS, fragmentShader: spriteFS(false), side: THREE.DoubleSide });
    this.mGhost = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex } }), vertexShader: spriteVS, transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, side: THREE.DoubleSide,
      fragmentShader: GL_COMMON + GL_AA + `uniform sampler2D uMap; varying vec2 vUv; varying float vD; varying vec4 vT; varying vec2 vF; varying vec4 vL; void main(){ vec4 c=texture2D(uMap,fat(vUv,vec2(2048.))); if(c.a<.5) discard; gl_FragColor=vec4(mix(c.rgb,vec3(1.,.93,.72),.45),.34); }` });
    this.mShadow = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex }, uK: { value: .34 } }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide,
      vertexShader: GL_COMMON + VSB + `varying float vA; void main(){ vUv=vec2(mix(aUV.x,aUV.z,position.x+.5),mix(aUV.w,aUV.y,position.y)); vec2 g=aPos.xz+vec2(${R2},-${R2})*(position.x*aSize.x)+vec2(${SHX.toFixed(4)},${SHZ.toFixed(4)})*(position.y*aSize.y*1.25); vA=aTint.a*(.3+.7*lm(aPos.xz).r); gl_Position=projectionMatrix*viewMatrix*vec4(g.x,aPos.y+.03,g.y,1.); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uK; varying vec2 vUv; varying float vA; void main(){ vec4 c=texture2D(uMap,vUv); if(c.a<.5) discard; gl_FragColor=vec4(.05,.03,.12,uK*vA); }` });
    this.mDecal = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex } }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, side: THREE.DoubleSide,
      vertexShader: GL_COMMON + VSB + `void main(){ vUv=vec2(mix(aUV.x,aUV.z,position.x+.5),mix(aUV.w,aUV.y,position.y)); vT=aTint; float c=cos(aMisc.x),s=sin(aMisc.x); vec2 q=vec2(position.x*aSize.x,(position.y-.5)*aSize.y); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*viewMatrix*vec4(aPos.x+q.x,aPos.y+.05,aPos.z+q.y,1.); }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec4 vT; void main(){ vec4 c=texture2D(uMap,vUv); if(c.a<.02) discard; gl_FragColor=vec4(c.rgb*vT.rgb,c.a*vT.a); }` });
    const fxVS = GL_COMMON + VSB + `uniform vec3 uCU; void main(){ vUv=vec2(mix(aUV.x,aUV.z,position.x+.5),mix(aUV.w,aUV.y,position.y)); vT=aTint; float c=cos(aMisc.x),s=sin(aMisc.x); vec2 q=vec2(position.x*aSize.x,(position.y-.5)*aSize.y); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vec3 p=aPos+vec3(${R2},0.,-${R2})*q.x+uCU*q.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
    const fxFS = `uniform sampler2D uMap; varying vec2 vUv; varying vec4 vT; void main(){ vec4 c=texture2D(uMap,vUv); if(c.a<.02) discard; gl_FragColor=vec4(c.rgb*vT.rgb,c.a*vT.a); }`;
    const cu = { value: new THREE.Vector3(-Math.sin(CAM_PITCH) * R2, Math.cos(CAM_PITCH), -Math.sin(CAM_PITCH) * R2) };
    this.mFx = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex }, uCU: cu }), vertexShader: fxVS, fragmentShader: fxFS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mAdd = new THREE.ShaderMaterial({ uniforms: U({ uMap: { value: Atlas.tex }, uCU: cu }), vertexShader: fxVS, fragmentShader: fxFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.bShadow = new Batch(this.mShadow, 260, 1); this.bDecal = new Batch(this.mDecal, 160, 2); this.bDyn = new Batch(this.mDyn, 260, 3); this.bGhost = new Batch(this.mGhost, 4, 4); this.bFx = new Batch(this.mFx, 700, 5); this.bAdd = new Batch(this.mAdd, 700, 6);
    this.bStat = null; this.mapObjs = []; this.ready = true;
  },
  resize(w, h, dpr) {
    this.w = w; this.h = h; const base = Math.min(dpr, 2); this.pr = clamp(base * this.q, .75, 2); this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  },
  /* 지도 하나를 화면에 올린다 */
  setMap(M) {
    for (const o of this.mapObjs) { this.scene.remove(o); if (o.geometry) o.geometry.dispose(); } this.mapObjs = []; if (this.tGround) this.tGround.dispose(); if (this.tLM) this.tLM.dispose();
    const t = this.tGround = new THREE.CanvasTexture(M.ground); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; this.mGround.uniforms.uMap.value = t; this.mGround.uniforms.uTS.value.set(M.ground.width, M.ground.height);
    const l = this.tLM = new THREE.DataTexture(M.lm, M.lw, M.lh, THREE.RGBAFormat); l.magFilter = l.minFilter = THREE.LinearFilter; l.needsUpdate = true; this.U.uLM.value = l; this.U.uMS.value.set(M.W, M.H);
    const add = (g, m, o) => { const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = o; s.matrixAutoUpdate = false; this.scene.add(s); this.mapObjs.push(s); return s; };
    if (M.gTop) add(M.gTop, this.mGround, 0); if (M.mb.I.length) add(M.mb.geometry(), this.mSolid, 0); if (M.gWater) add(M.gWater, this.mWater, 0);
    const W = M.pal.water || [0x2f7fa8, 0x8ad8e0, 0]; this.mWater.uniforms.uA.value.setHex(W[0]); this.mWater.uniforms.uB.value.setHex(W[1]); this.mWater.uniforms.uEm.value = W[2] || 0; const lk = M.pal.lk || 1; this.U.uLamp.value.setRGB(1 * lk, .72 * lk, .42 * lk);
    const b = this.bStat = new Batch(this.mStat, Math.max(1, M.props.length), 1, true); this.mapObjs.push(b.mesh);
    for (const p of M.props) { const e = Atlas.get(p.key); if (!e) continue; b.sprite(p.x, p.y, p.z, e, p.k || 1, p.f, p.s || 0, p.e || 0, 0, 0); } b.flush();
  },
  begin() { this.bShadow.n = this.bDecal.n = this.bDyn.n = this.bGhost.n = this.bFx.n = this.bAdd.n = 0; },
  /* 움직이는 도트 한 장 + 그림자. o:{k 크기, f 좌우, flash, tint, ta, em, lean, up, sh} */
  actor(key, x, y, z, o) {
    const e = Atlas.get(key); if (!e) return; const k = o.k || 1, up = o.up || 0;
    this.bDyn.sprite(x, y + up, z, e, k, o.f, 0, o.em || 0, o.flash || 0, o.lean || 0, o.tint, o.ta, o.sy);
    if (o.sh !== 0) this.bShadow.sprite(x + SHX * up, y, z + SHZ * up, e, k, o.f, 0, 0, 0, 0, 0, (o.sh === undefined ? 1 : o.sh) * (up ? .7 : 1), o.sy);
    if (o.ghost) this.bGhost.sprite(x, y + up, z, e, k, o.f, 0, 0, 0, o.lean || 0, 0, 0, o.sy);
  },
  decal(key, x, y, z, w, h, rot, col, a) { const e = Atlas.get(key); if (e) this.bDecal.raw(x, y, z, w, h, e, rot || 0, 0, 0, 0, col, a); },
  fx(key, x, y, z, size, rot, col, a, add, sy) { const e = Atlas.get(key); if (e) (add ? this.bAdd : this.bFx).raw(x, y, z, size, size * (sy || e.h / e.w), e, rot || 0, 0, 0, 0, col === undefined ? 0xffffff : col, a === undefined ? 1 : a); },
  camera(x, y, z, dt) {
    const k = dt >= 1 ? 1 : 1 - Math.pow(.0012, dt); this.cx = lerp(this.cx, x, k); this.cy = lerp(this.cy, y, k); this.cz = lerp(this.cz, z, k);
    const as = this.w / this.h, tan = Math.tan(this.cam.fov * Math.PI / 360), need = Math.max(4.9 / as, as < 1 ? 7.2 : 5.6) / this.zoom, D = need / tan;
    let sx = 0, sy = 0; if (this.shake > .001) { sx = (Math.random() - .5) * this.shake; sy = (Math.random() - .5) * this.shake; this.shake *= Math.pow(.02, dt); }
    const off = (as < 1 ? .95 : .35) / this.zoom, sd = this.sd = lerp(this.sd || 0, this.side || 0, k), tx = this.cx + DOWN.x * off + RIGHT.x * (sx + sd), ty = this.cy + .8 + sy, tz = this.cz + DOWN.z * off + RIGHT.z * (sx + sd), ch = Math.cos(CAM_PITCH) * D, cv = Math.sin(CAM_PITCH) * D;
    this.cam.position.set(tx + DOWN.x * ch, ty + cv, tz + DOWN.z * ch); this.cam.lookAt(tx, ty, tz); this.cam.updateMatrixWorld(); this.D = D;
    this.U.uFogR.value.set(D + 7 * (this.fogK || 1), D + 21 * (this.fogK || 1));
  },
  _v: null,
  project(x, y, z) { const v = this._v || (this._v = new THREE.Vector3()); v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * this.w, (-v.y * .5 + .5) * this.h, v.z]; },
  /* 화면 점 → 높이 y 평면 위 땅 좌표 */
  unproject(px, py, y) { const v = new THREE.Vector3(px / this.w * 2 - 1, -(py / this.h) * 2 + 1, .5).unproject(this.cam), c = this.cam.position, dx = v.x - c.x, dy = v.y - c.y, dz = v.z - c.z, t = (y - c.y) / dy; return [c.x + dx * t, c.z + dz * t]; },
  render(heroX, heroY, heroZ) {
    if (Atlas.dirty) { Atlas.tex.needsUpdate = true; Atlas.dirty = false; }
    const s = this.project(heroX, heroY + .8, heroZ), v = this._v2 || (this._v2 = new THREE.Vector3()); v.set(heroX, heroY, heroZ).applyMatrix4(this.cam.matrixWorldInverse);
    this.U.uHero.value.set(s[0] * this.pr, (this.h - s[1]) * this.pr, -v.z, Math.min(this.w, 520) * .2 * this.pr * this.zoom * (this.pk = lerp(this.pk || 1, this.peekK || 1, .08)));
    for (const b of [this.bShadow, this.bDecal, this.bDyn, this.bGhost, this.bFx, this.bAdd]) b.flush();
    this.r.render(this.scene, this.cam);
  }
};

class Batch {
  constructor(mat, cap, order, stat) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); if (!stat) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.aP = A('aPos', 3); this.aS = A('aSize', 2); this.aU = A('aUV', 4); this.aM = A('aMisc', 4); this.aT = A('aTint', 4); this.n = 0; this.cap = cap;
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.matrixAutoUpdate = false; G.scene.add(this.mesh);
  }
  raw(x, y, z, w, h, e, m0, m1, m2, m3, col, a) {
    if (this.n >= this.cap) return; const i = this.n++, S = Atlas.S; this.aP.array.set([x, y, z], i * 3); this.aS.array[i * 2] = w; this.aS.array[i * 2 + 1] = h; const U = this.aU.array, j = i * 4; U[j] = e.x / S; U[j + 1] = e.y / S; U[j + 2] = (e.x + e.w) / S; U[j + 3] = (e.y + e.h) / S; const M = this.aM.array; M[j] = m0; M[j + 1] = m1; M[j + 2] = m2; M[j + 3] = m3; const T = this.aT.array; T[j] = ((col >> 16) & 255) / 255; T[j + 1] = ((col >> 8) & 255) / 255; T[j + 2] = (col & 255) / 255; T[j + 3] = a;
  }
  sprite(x, y, z, e, k, flip, sway, em, flash, lean, tint, ta, sy) {
    const w = e.w * PXU * k, h = e.h * PXU * k * (sy || 1); this.raw(x, y - 3 * PXU * k, z, w, h, e, sway, em, flash, lean, tint || 0, ta || 0);
    if (flip) { const j = (this.n - 1) * 4, U = this.aU.array, t = U[j]; U[j] = U[j + 2]; U[j + 2] = t; }
  }
  flush() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; for (const a of [this.aP, this.aS, this.aU, this.aM, this.aT]) { a.updateRange.offset = 0; a.updateRange.count = this.n * a.itemSize; a.needsUpdate = true; } }
}

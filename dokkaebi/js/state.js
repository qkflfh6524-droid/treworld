'use strict';
/* ───────── 저장 · 능력치 · 장비 · 보상 ───────── */
let S = null, ST = null;                       // S=저장되는 상태, ST=계산된 능력치
const SAVE_KEY = 'dokkaebigol.save.v1', LV_MAX = 120, ENH_MAX = 20;
const now = () => Date.now();

function newSave() {
  const s = {
    v: 1, name: '막내', look: { hat: 'lampband', hs: 'daenggi', hair: 0x3b2a33, top: 0xf3ead4, bot: 0x4f79b5, trim: 0xd8463c, skirt: 0 }, lv: 1, xp: 0, dl: 1, dx: 0, sp: 1, coin: 80, bead: 0, iron: 0, yak: 0, mats: [0, 0, 0, 0, 0, 0, 0, 0],
    inv: [], eq: {}, enh: { weapon: 0, hat: 0, cloth: 0, shoe: 0, acc: 0, drill: 0 }, ef: {}, nid: 1, sk: {}, slots: [null, null, null, null, null, null, null, null], pre: [null, null, null], pi: 0, kill: {}, mask: null, rel: {}, relNew: 0, comp: {}, party: [null, null], disp: {}, train: { atk: 0, hp: 0, def: 0, mag: 0, drill: 0, luck: 0 }, tq: null, hq: 1,
    ch: 0, qi: 0, qn: 0, qp: 0, fin: 0, bounty: [], bn: 0, zone: 'town', open: 1, bk: {}, dep: {}, cave: { best: 0, runs: 0 }, moon: 0, moonMax: 0, hats: ['lampband', 'dugeon', ''], mounts: [], mount: null, auto: { h: 0, d: 0, q: 0 }, set: { snd: 1, mus: 1, vib: 1, q: 0, sal: 1, zoom: 1, num: 1 }, t: now(), born: now(), play: 0, kills: 0, digs: 0, golds: 0, seen: {}, dur: 100, tod: .3
  };
  s.eq.weapon = { id: s.nid++, s: 'weapon', w: 'club', lv: 1, g: 0, t: 0, a: [] };
  return s;
}
/* 예전 저장을 불러와도 빠진 칸이 채워지도록 */
function fixSave(o) { const b = newSave(), m = (a, c) => { for (const k in a) if (c[k] === undefined || c[k] === null && a[k] !== null) c[k] = a[k]; else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && typeof c[k] === 'object') m(a[k], c[k]); return c; }; return m(b, o); }

/* ── 숫자 ── */
const nf = n => { n = Math.floor(n); if (n >= 1e8) return (n / 1e8).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, '') + '억'; if (n >= 1e5) return (n / 1e4).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + '만'; return n.toLocaleString('ko-KR'); };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); if (c < 0xac00 || c > 0xd7a3) return w + a; const k = (c - 0xac00) % 28; if (a === '으로') return w + (k && k !== 8 ? '으로' : '로'); return w + (k ? a : b); };
const eul = w => josa(w, '을', '를'), iga = w => josa(w, '이', '가'), eun = w => josa(w, '은', '는'), ro = w => josa(w, '으로', '로'), wa = w => josa(w, '과', '와');

const xpNeed = l => Math.round((8 + 1.75 * l) * (1 + Math.max(0, l - 74) * .08) * (6 + 2.4 * l + .05 * l * l)), dxNeed = d => Math.round(1.6 + d * .55);
const mobHp = m => 26 + 18 * m + 2.5 * m * m * (1 + Math.pow(m / 27, 1.9)), mobAtk = m => (8 + 2.5 * m + .095 * m * m) * Math.min(1, .52 + .06 * m), mobXp = m => 6 + 2.4 * m + .05 * m * m, mobCoin = m => 2.4 + .85 * m;
const itemBase = lv => 6 + 1.9 * lv + .035 * lv * lv;
const cardLv = k => { const n = S.kill[k] || 0, t = MOBS[k].pat ? [1, 3, 8, 20, 50] : [20, 60, 150, 400, 1000]; let l = 0; while (l < 5 && n >= t[l]) l++; return l; };
const cardNext = k => { const t = MOBS[k].pat ? [1, 3, 8, 20, 50] : [20, 60, 150, 400, 1000], l = cardLv(k); return l < 5 ? t[l] : 0; };
const zoneLv = i => S.moon > 0 ? 88 + S.moon * 6 + i : ZONES[i].lv, zoneNeed = i => S.moon > 0 ? 215 * (1 + .14 * S.moon) : [16, 30, 50, 76, 104, 136, 172, 215][i];
const relCount = () => Object.keys(S.rel).length, relSet = z => { for (let i = 0; i < 6; i++) if (!S.rel[z * 6 + i]) return false; return true; };

/* ── 장비 ── */
function itemMain(it, e) { // 장비 하나가 주는 기본 수치
  const m = itemBase(it.lv) * GM_K[it.g] * (1 + (e || 0) * .08);
  switch (it.s) { case 'weapon': return { atk: m }; case 'hat': return { hp: m * 3.2, def: m * .35 }; case 'cloth': return { hp: m * 2.2, def: m * .8 }; case 'shoe': return { hp: m * 1.6, def: m * .45 }; case 'acc': return { atk: m * .35, hp: m * 1.2 }; case 'drill': return { dp: (8 + 1.5 * it.lv) * Math.pow(GM_K[it.g], .6) * (1 + (e || 0) * .04) }; }
}
const itName = it => it.u ? UNIQ[it.u].n : `${GRADE[it.g].n} ${TIER_N[it.t]} ${BASE_N[it.s === 'weapon' ? it.w : it.s]}`, itIcon = it => 'g:' + (it.s === 'weapon' ? it.w : it.s) + it.t, itColor = it => GRADE[it.g].c;
function rollGrade(bonus, min) { const l = 1 + (ST ? ST.luck : 0) / 100 + (bonus || 0), w = [46, 34, 14.5, 4.4, .75, .05].map((v, i) => i < (min || 0) ? 0 : v * Math.pow(l, i * .75)); let r = Math.random() * w.reduce((a, b) => a + b), i = 0; while ((r -= w[i]) > 0 && i < 5) i++; return Math.min(i, 5); }
function mkItem(lv, g, o) {
  o = o || {}; const zi = o.z === undefined ? 0 : o.z; let u = o.u || null, s = o.s || pick(['weapon', 'weapon', 'hat', 'cloth', 'shoe', 'acc', 'drill']);
  if (!u && g >= 4 && !o.nou) { const c = Object.keys(UNIQ).filter(k => UNIQ[k].z <= zi && (o.boss ? true : !UNIQ[k].boss) && (!o.s || UNIQ[k].s === o.s)); if (c.length && Math.random() < .75) u = pick(c); }
  if (u) s = UNIQ[u].s; const w = s === 'weapon' ? (u ? UNIQ[u].w : o.w || pick(['club', 'sword', 'fan', 'bow'])) : undefined, it = { id: S.nid++, s, w, lv, g, t: Math.min(7, zi), a: [] }; if (u) it.u = u;
  const n = [0, 1, 2, 3, 3, 4][g], pool = AFF_POOL[s].slice(), k = .6 + Math.min(1, lv / 90) * .4 + g * .03; for (let i = 0; i < n && pool.length; i++) { const a = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], A = AFF[a], v = lerp(A[2], A[3], Math.pow(Math.random(), 1.3)) * k; it.a.push([a, A[3] < 5 ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v))]); }
  return it;
}
const affText = ([k, v]) => `${AFF[k][0]} ${k === 'dr' || k === 'cdr' ? '' : '+'}${v}${AFF[k][1]}`;
function itScore(it) { const m = itemMain(it, 0); let v = (m.atk || 0) * 3 + (m.hp || 0) * .28 + (m.def || 0) * 1.4 + (m.dp || 0) * 4; let b = 0; const W = { atk: 3, crit: 3.2, critd: .9, aspd: 3, mag: 2, cdr: 2.4, leech: 5, hp: 1.6, def: 1, move: 1, luck: .8, coin: .4, exp: .8, drill: 1.2, sense: 6, eva: 1.6, regen: 6, dr: 2.4, fire: .8, ice: .8, wind: .8, earth: .8, moon: .8 }; for (const [k, x] of it.a) b += x * W[k]; return v * (1 + b / 100 + (it.u ? .35 : 0)); }
const salvage = it => ({ iron: Math.round((3 + it.lv * .34) * [1, 1.9, 3.6, 7.5, 17, 36][it.g]), coin: Math.round(itemBase(it.lv) * [1, 1.6, 2.8, 5, 12, 26][it.g] * .6) });
function gainItem(it, quiet) {
  if (it.g < S.set.sal && !it.u) { const r = salvage(it); S.iron += r.iron; S.coin += r.coin; return UI.loot('u:iron', '쇳조각 ' + r.iron, '#c8ccd6'); }
  if (S.inv.length >= 60) { S.inv.sort((a, b) => itScore(a) - itScore(b)); const i = S.inv.findIndex(x => !x.lock); if (i >= 0) { const r = salvage(S.inv.splice(i, 1)[0]); S.iron += r.iron; S.coin += r.coin; } }
  it.nw = 1; S.inv.push(it); if (!quiet) UI.loot(itIcon(it), itName(it), itColor(it)); if (it.g >= 4) UI.reveal(it); S.gotGear = (S.gotGear || 0) + 1;
  const cur = S.eq[it.s]; if (!cur) equip(it.id, true);
}
function equip(id, quiet) { const i = S.inv.findIndex(x => x.id === id); if (i < 0) return; const it = S.inv[i], old = S.eq[it.s]; it.nw = 0; S.inv.splice(i, 1); if (old) S.inv.push(old); S.eq[it.s] = it; calc(); if (it.s === 'weapon' || it.s === 'drill') heroSheet(); if (!quiet) SFX.play('equip'); questEvent('equip'); }
function autoEquip() { let n = 0; for (const { k } of SLOTS) { const c = S.inv.filter(x => x.s === k).sort((a, b) => itScore(b) - itScore(a))[0]; if (c && (!S.eq[k] || itScore(c) > itScore(S.eq[k]) * 1.001)) { equip(c.id, true); n++; } } if (n) SFX.play('equip'); return n; }

/* 강화: 자리에 남고, 실패해도 확률이 쌓인다 */
const enhRate = e => clamp([1, 1, .95, .9, .85, .8, .72, .64, .56, .5, .44, .38, .33, .28, .24, .2, .17, .14, .11, .08][e] || .06, 0, 1), enhCost = e => ({ coin: Math.round(45 * Math.pow(1.56, e) + 45 * e), iron: Math.round(3 * Math.pow(1.41, e) + 1.5 * e) });
function enhance(k) { const e = S.enh[k]; if (e >= ENH_MAX) return 0; const c = enhCost(e); if (S.coin < c.coin || S.iron < c.iron) return -1; S.coin -= c.coin; S.iron -= c.iron; const r = enhRate(e) + (S.ef[k] || 0); questEvent('enh'); if (Math.random() < r) { S.enh[k]++; S.ef[k] = 0; calc(); questEvent('enhsum'); return 1; } S.ef[k] = (S.ef[k] || 0) + enhRate(e) * .35 + .02; return 2; }
const craftCost = z => ({ mat: 8, iron: 20 + z * 16, coin: Math.round(mobCoin(ZONES[z].lv) * 45) });
function craft(z, s) { const c = craftCost(z); if (S.mats[z] < c.mat || S.iron < c.iron || S.coin < c.coin) return null; S.mats[z] -= c.mat; S.iron -= c.iron; S.coin -= c.coin; const r = Math.random(), big = Math.random() < .12, out = []; for (let i = 0; i < (big ? 2 : 1); i++) { const q = Math.random(); out.push(mkItem(Math.max(zoneLv(z), Math.min(S.lv, zoneLv(z) + ZONES[z].up)), q < .02 ? 5 : q < .1 ? 4 : q < .42 ? 3 : 2, { s, z })); } questEvent('craft'); return { big, out }; }

/* ── 능력치 계산 ── */
let RUN = null; // 땅굴에서만 쓰는 가호
const BUFF = {};  // 잠깐 도는 효과 {키:{t:끝나는 시각, s:{}}}
function calc() {
  const p = { atk: 0, hp: 0, def: 0, crit: 5, critd: 60, aspd: 0, cdr: 0, move: 0, mag: 0, leech: 0, luck: 0, coin: 0, exp: 0, drill: 0, sense: 5, eva: 0, fire: 0, ice: 0, wind: 0, earth: 0, moon: 0, regen: .5, dr: 0 }, add = (s, k) => { for (const i in s) p[i] = (p[i] || 0) + s[i] * (k || 1); };
  let fa = 0, fh = 0, fd = 0, dp = 6 + S.dl * 1.6; const uq = {};
  for (const { k } of SLOTS) { const it = S.eq[k]; if (!it) continue; const m = itemMain(it, S.enh[k]); fa += m.atk || 0; fh += m.hp || 0; fd += m.def || 0; dp += m.dp || 0; for (const [a, v] of it.a) p[a] += v; if (it.u) uq[it.u] = 1; }
  for (const k in MOBS) { const l = cardLv(k); if (l) add(MOBS[k].c, l); }
  for (const i in S.rel) { const s = REL_STAT[i % 6]; p[s] += REL_VAL[s] * S.rel[i]; } for (let z = 0; z < 9; z++) if (relSet(z)) add(REL_SET[z].s);
  for (const c in S.comp) add(COMPS[c].s, S.comp[c].lv); for (const c of S.party) { if (c === 'bau') p.dr += 8; if (c === 'sani') { p.sense += 2; p.luck += 15; } }
  for (const t of TRAIN) p[t.k] += t.v * S.train[t.k];
  if (uq.L7) p.move += 15; if (uq.D1) { p.sense += 3; p.drill += 25; }
  const cnt = {}; for (const id of S.slots) if (id && S.sk[id]) { const e = SKILLS[id].el; cnt[e] = (cnt[e] || 0) + 1; } const res = {}; for (const e in cnt) if (cnt[e] >= 3) res[e] = 1; if (res.wind) p.cdr += 20; if (res.earth) { p.dr += 20; p.drill += 25; } if (res.moon) p.leech += 4;
  if (H.mask) add(MOBS[H.mask].tf.s); if (RUN) for (const b of RUN.bless) if (b.s) add(b.s); for (const k in BUFF) add(BUFF[k].s); if (H.fever > 0) { p.aspd += 40; p.drill += 100; p.coin += 60; p.luck += 30; }
  const L = S.lv, a0 = 9 + 2.6 * L + .05 * L * L, h0 = 110 + 24 * L + .55 * L * L, d0 = 4 + 1.6 * L + .03 * L * L;
  p.crit = Math.min(p.crit, 85); p.cdr = Math.min(p.cdr, 60); p.dr = Math.min(p.dr, 70); p.eva = Math.min(p.eva, 50); p.leech = Math.min(p.leech, 22);
  const old = ST ? ST.max : 0; ST = Object.assign(p, { ATK: (a0 + fa) * (1 + p.atk / 100), max: Math.round((h0 + fh) * (1 + p.hp / 100)), DEF: (d0 + fd) * (1 + p.def / 100), DP: dp, uq, res, cnt, spd: 4.1 * (1 + p.move / 100), wt: WT[(S.eq.weapon || { w: 'club' }).w], itv: 0, area: uq.D8 ? 1.25 : 1 }); ST.itv = .86 * ST.wt.sp / (1 + p.aspd / 100);
  if (old && H.hp > 0) H.hp = Math.min(ST.max, Math.max(1, H.hp * ST.max / old)); if (!old || H.hp === undefined) H.hp = ST.max;
  const cd = 1 + p.crit / 100 * p.critd / 100; ST.power = Math.round((ST.ATK * cd * (1 + p.aspd / 100) * (1 + p.mag / 260) * (1 + p.cdr / 200) * 6 + ST.max * .5 + ST.DEF * 4) * (1 + p.dr / 200 + p.leech / 200)); UI.dirty = true;
}
const setBuff = (k, dur, s) => { const n = !BUFF[k]; BUFF[k] = { t: GT.t + dur, s, d: dur }; calc(); }, dropBuff = k => { if (BUFF[k]) { delete BUFF[k]; calc(); } };

/* ── 성장 ── */
function gainXp(n) { n *= 1 + ST.exp / 100; if (S.lv >= LV_MAX) return; S.xp += n; let up = 0; while (S.lv < LV_MAX && S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; up++; if (S.lv % 5 === 0) S.sp++; } if (up) { calc(); H.hp = ST.max; UI.levelUp(S.lv); SFX.play('level'); if (SLOT_LV.includes(S.lv)) UI.toast('도술 칸이 하나 열렸어요', 'u:book'); } UI.dirty = true; }
function gainDx(n) { S.dx += n; let up = 0; while (S.dx >= dxNeed(S.dl)) { S.dx -= dxNeed(S.dl); S.dl++; S.sp++; up++; } if (up) { calc(); UI.toast(`발굴 레벨 ${S.dl}! 도술 점수 +${up}`, 'u:drill', 'gold'); SFX.play('level'); } UI.dirty = true; }
function gainCoin(n, q) { n = Math.round(n * (1 + ST.coin / 100)); S.coin += n; UI.dirty = true; if (!q) UI.loot('u:coin', '엽전 ' + nf(n), '#ffd76a'); return n; }
function gainBead(n, q) { S.bead += n; UI.dirty = true; if (!q) UI.loot('u:bead', '도깨비 구슬 ' + n, '#c9a2ff'); }
function gainMat(z, n, q) { S.mats[z] += n; if (!q) UI.loot('t:' + z, ZONES[z].mat + ' ' + n, '#d8e8c0'); }
function gainYak(n, q) { S.yak += n; if (!q) UI.loot('u:yak', '약과 ' + n, '#f0b878'); }
function gainIron(n, q) { S.iron += n; if (!q) UI.loot('u:iron', '쇳조각 ' + n, '#c8ccd6'); }
function gainRelic(i) { const nw = !S.rel[i]; if (!nw && S.rel[i] >= 5) { gainBead(2); return; } S.rel[i] = (S.rel[i] || 0) + 1; calc(); UI.relic(i, nw); SFX.play(nw ? 'relic' : 'get2'); if (nw) { questEvent('relic'); const z = Math.floor(i / 6); if (relSet(z)) UI.toast(`${z < 8 ? ZONES[z].n : '땅굴'} 유물 한 벌 완성! ${REL_SET[z].d}`, 'r:' + i, 'gold'); } }

/* ── 도술 ── */
function learn(id) { const l = S.sk[id] || 0, c = skCost(l); if (l >= 10 || S.sp < c || (l === 0 && S.dl < SKILLS[id].need)) return false; S.sp -= c; S.sk[id] = l + 1; if (l === 0) { const i = S.slots.findIndex((x, j) => !x && S.lv >= SLOT_LV[j]); if (i >= 0) S.slots[i] = id; questEvent('skill'); } calc(); SFX.play('learn'); return true; }
function resetSkills() { let n = 0; for (const k in S.sk) for (let l = 0; l < S.sk[k]; l++) n += skCost(l); S.sp += n; S.sk = {}; S.slots = S.slots.map(() => null); S.pre = [null, null, null]; calc(); }
function setSlot(i, id) { if (S.lv < SLOT_LV[i]) return; const j = S.slots.indexOf(id); if (j >= 0) S.slots[j] = S.slots[i]; S.slots[i] = id; calc(); }

/* ── 동료 · 본부 · 수련 · 파견 ── */
const compCost = l => ({ yak: 2 + Math.floor(l * 1.3), coin: Math.round(60 * Math.pow(1.17, l) + l * 40) }), compMax = () => 10 + S.hq * 5;
function compUp(id) { const c = S.comp[id], k = compCost(c.lv); if (c.lv >= compMax() || S.yak < k.yak || S.coin < k.coin) return false; S.yak -= k.yak; S.coin -= k.coin; c.lv++; calc(); SFX.play('equip'); return true; }
const hqCost = l => ({ coin: Math.round(700 * Math.pow(2.35, l - 1)), mat: 12 + l * 6, z: Math.min(7, l - 1) }), hqOff = () => Math.min(8, 4 + S.hq * .5), dispSlots = () => 1 + Math.floor(S.hq / 2);
function hqUp() { const c = hqCost(S.hq); if (S.hq >= 12 || S.coin < c.coin || S.mats[c.z] < c.mat) return false; S.coin -= c.coin; S.mats[c.z] -= c.mat; S.hq++; calc(); SFX.play('level'); return true; }
const trainCost = l => ({ coin: Math.round(90 * Math.pow(1.3, l) + l * 60), sec: Math.round(Math.min(4 * 3600, 20 * Math.pow(1.42, l))) });
function trainStart(k) { if (S.tq) return false; const c = trainCost(S.train[k]); if (S.coin < c.coin || S.train[k] >= 30) return false; S.coin -= c.coin; S.tq = { k, end: now() + c.sec * 1000, len: c.sec * 1000 }; questEvent('train'); return true; }
function dispStart(id, z) { if (Object.keys(S.disp).length >= dispSlots() || S.disp[id] || S.party.includes(id)) return false; S.disp[id] = { z, end: now() + (10 + z * 5) * 60000, len: (10 + z * 5) * 60000 }; questEvent('dispatch'); return true; }
function dispTake(id) { const d = S.disp[id]; if (!d || now() < d.end) return null; delete S.disp[id]; const l = S.comp[id].lv, k = 1 + l * .04, r = { coin: Math.round(mobCoin(ZONES[d.z].lv) * 55 * k), mat: Math.round((5 + d.z * .5) * k), iron: Math.round((14 + d.z * 9) * k), yak: 2 + Math.floor(d.z / 3) }; S.coin += r.coin; S.mats[d.z] += r.mat; S.iron += r.iron; S.yak += r.yak; return Object.assign(r, { z: d.z }); }
function timers() { if (S.tq && now() >= S.tq.end) { const k = S.tq.k; S.train[k]++; S.tq = null; calc(); UI.toast(`수련 끝! ${TRAIN.find(t => t.k === k).n} ${S.train[k]}단계`, 'u:up', 'gold'); SFX.play('level'); } }

/* ── 의뢰 ── */
function mkBounty() { const z = irnd(Math.max(0, S.open - 3), S.open - 1), r = Math.random(), L = zoneLv(z); let b; if (r < .5) { const m = pick(ZONES[z].mobs), n = irnd(12, 22); b = { t: 'hunt', m, n, z, x: `${MOBS[m].n} ${n}마리 잡기` }; } else if (r < .85) { const n = irnd(4, 7); b = { t: 'dig', n, z, x: `${ZONES[z].n}에서 보물 ${n}번 파기` }; } else { const n = irnd(6, 10); b = { t: 'gold', n, z: -1, x: `드릴 금빛 성공 ${n}번` }; } b.c = 0; b.id = Math.random().toString(36).slice(2, 9); b.rw = { coin: Math.round(mobCoin(L) * 26), bead: 3 + (Math.random() < .3 ? 2 : 0), xp: .12 }; return b; }
function newBounty(skip) { let b; for (let i = 0; i < 30; i++) { b = mkBounty(); const o = S.bounty.filter((q, j) => j !== skip); if (!o.some(q => q.t === b.t && (b.t === 'gold' || q.z === b.z && q.m === b.m))) break; } return b; }
function fillBounty() { while (S.bounty.length < 3) S.bounty.push(newBounty(-1)); }
function bountyTake(i) { const b = S.bounty[i]; if (!b || b.c < b.n) return; gainCoin(b.rw.coin); gainBead(b.rw.bead); gainXp(xpNeed(S.lv) * b.rw.xp); S.bn++; S.bounty[i] = newBounty(i); SFX.play('quest'); questEvent('bounty'); }

/* ── 이야기 임무 ── */
const Q = () => S.fin ? null : CH[S.ch] && CH[S.ch].q[S.qi];
function qNeed(q) { return q.n && !['cave', 'relic', 'enhsum'].includes(q.t) ? q.n : q.n || 1; }
function qHave(q) { if (!q) return 0; switch (q.t) { case 'relic': return relCount(); case 'cave': return S.cave.best; case 'enhsum': return Object.values(S.enh).reduce((a, b) => a + b, 0); case 'skill': return Object.keys(S.sk).length ? 1 : 0; case 'party': return S.party.some(Boolean) ? 1 : 0; case 'mask': return S.mask ? 1 : 0; case 'jar': return S.comp[ZONES[S.ch].comp] ? 1 : 0; default: return S.qn; } }
function questEvent(t, v) {
  for (const b of S.bounty) if (b.c < b.n && b.t === t && (b.z < 0 || b.z === GT.zi) && (t !== 'hunt' || b.m === v)) { b.c++; if (b.c >= b.n) UI.toast('의뢰 완료: ' + b.x, 'u:quest', 'gold'); }
  const q = Q(); if (!q || !S.qp) { UI.dirty = true; return; } if (q.t === t && (t !== 'hunt' || q.m === v) && (t !== 'dig' || GT.zi === S.ch) && (t !== 'boss' || v === ZONES[S.ch].boss)) S.qn++;
  if (qHave(q) >= qNeed(q)) questDone(q); UI.dirty = true;
}
function questDone(q) {
  S.qp = 0; S.qn = 0; const L = zoneLv(S.ch), last = q.t === 'boss', next = () => {
    gainCoin(mobCoin(L) * (last ? 120 : 28)); gainXp(xpNeed(S.lv) * (last ? .5 : .18)); if (last) gainBead(20); else if (S.qi % 2) gainBead(2); if (S.qi === 1 && S.ch === 0) gainItem(mkItem(2, 1, { s: 'weapon', w: 'sword', z: 0, nou: 1 }));
    S.qi++; if (S.qi >= CH[S.ch].q.length) { S.qi = 0; const c = S.ch; S.ch++; S.open = Math.max(S.open, Math.min(8, S.ch + 1)); if (S.ch >= CH.length) { S.fin = 1; S.ch = CH.length - 1; S.moonMax = Math.max(1, S.moonMax); UI.ending(); } else UI.chapter(S.ch); for (const m of MOUNTS) if (m.ch === c + 1 && !S.mounts.includes(m.id)) { S.mounts.push(m.id); if (!S.mount) S.mount = m.id; UI.toast(`탈것을 얻었어요: ${m.n}`, 'u:mount', 'gold'); } for (const h of HATLIST) if (h.ch === c + 1 && !S.hats.includes(h.id)) { S.hats.push(h.id); UI.toast(`새 모자: ${h.n}`, 'u:dye', 'gold'); } }
    SFX.play('quest'); UI.dirty = true; if (!S.fin) setTimeout(questStart, last ? 2600 : 500); save();
  }; if (q.end) UI.say(q.end, next); else next();
}
function questStart() { const q = Q(); if (!q || S.qp) return; const go = () => { S.qp = 1; S.qn = 0; UI.dirty = true; UI.questPop(q); if (typeof refreshSpots === 'function') refreshSpots(); if (qHave(q) >= qNeed(q) && q.t !== 'talk') questDone(q); }; if (q.pre) UI.say(q.pre, go); else go(); }

/* ── 저장 ── */
let saveT = 0;
function save(force) { if (!S || GT.noSave) return; S.t = now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } if (typeof Cloud !== 'undefined') Cloud.push(force); }
function loadLocal() { try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

/* 자리를 비운 동안 */
function offline(s) {
  const sec = Math.min((now() - s.t) / 1000, hqOff() * 3600); if (sec < 180) return null; const z = clamp(S.open - 1, 0, 7), L = Math.min(zoneLv(z), S.lv + 2), kills = Math.floor(sec / 9), digs = Math.floor(sec / 95), r = { sec, kills, digs, coin: Math.round(kills * mobCoin(L) * .8 * (1 + ST.coin / 100)), xp: kills * mobXp(L) * .55, iron: Math.round(kills * .12 * (1 + z)), mat: Math.floor(kills * .05), yak: Math.floor(digs * .12), rel: 0, dig: digs };
  S.coin += r.coin; S.iron += r.iron; S.mats[z] += r.mat; S.yak += r.yak; r.z = z; r.lv0 = S.lv; gainXp(r.xp); r.lv1 = S.lv; gainDx(digs * .5); return r;
}

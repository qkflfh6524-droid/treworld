'use strict';
/* ───────── 계정 저장 · 순위 · 같이 하기 (쓸 수 있을 때만 켜진다) ───────── */
const useCap = async n => { try { return window.DGNET ? window.DGNET[n] || null : window.claude && window.claude.use ? await window.claude.use(n) : null; } catch (e) { return null; } };
const Cloud = {
  db: null, uid: null, last: 0, busy: false, rd: false, ok: false, hold: false, at: 0, ready: null,
  init(found) { // found(save): 계정에 있던 저장을 찾으면 부른다
    this.ready = (async () => {
      const [db, user] = await Promise.all([useCap('db'), useCap('user')]); if (!db) return; this.db = db; this.rd = true; const id = user ? await user.id() : null; if (!id) return; this.uid = id; const can = await user.can('data.write');
      try { const s = await db.doc('data/users/' + id + '/save').get(); this.ok = can !== false; const d = s.exists ? s.data() : null; if (d && typeof d.s === 'string') { const o = JSON.parse(d.s); if (o && o.v) found(o); } } catch (e) { this.ok = false; }
    })().catch(() => { }); return this.ready;
  },
  push(force) { if (!this.ok || this.hold || this.busy || !S || GT.noSave) return; const n = now(); if (n - this.last < (force ? 8000 : 60000)) return; this.last = n; this.busy = true; this.db.doc('data/users/' + this.uid + '/save').set({ s: JSON.stringify(S), t: S.t, lv: S.lv }).then(() => { this.at = now(); }, e => { if (e && e.code === 'invalid_argument') this.ok = false; }).finally(() => { this.busy = false; }); },
  status() { return this.ok && this.at ? `이 기기와 내 계정에 저장됩니다. ${Math.max(0, Math.round((now() - this.at) / 1000))}초 전에 저장함` : '이 기기에 저장됩니다. 기기를 바꿀 때는 저장 코드를 쓰세요'; },
  code() { save(); const b = new TextEncoder().encode(JSON.stringify(S)); let t = ''; for (const c of b) t += String.fromCharCode(c); return 'DG1.' + btoa(t); },
  decode(t) { try { t = t.trim(); if (!t.startsWith('DG1.')) return null; const b = atob(t.slice(4)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); const o = JSON.parse(new TextDecoder().decode(a)); return o && o.v && o.lv && o.eq ? o : null; } catch (e) { return null; } },
  replace(o) { GT.noSave = true; try { if (o) localStorage.setItem(SAVE_KEY, JSON.stringify(o)); else localStorage.removeItem(SAVE_KEY); } catch (e) { } const go2 = () => { if (o) boot2(o); else boot2(null); }; if (this.ok) { const d = this.db.doc('data/users/' + this.uid + '/save'); (o ? d.set({ s: JSON.stringify(o), t: now(), lv: o.lv }) : d.delete()).then(go2, go2); } else go2(); }
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/* 순위: 저장된 기록 + 지금 접속한 사람 + 나 */
const Rank = {
  L: null, at: 0, pt: 0,
  push() { if (!Cloud.ok || !S || S.play < 120 || now() - this.pt < 20000) return; this.pt = now(); Cloud.db.doc('rank/' + Cloud.uid).set({ n: S.name.slice(0, 8), f: S.cave.best, p: ST.power, lv: S.lv, r: relCount(), t: now() }).catch(() => { }); },
  load() { if (!Cloud.rd || now() - this.at < 15000) return; this.at = now(); Cloud.db.collection('rank').orderBy('f', 'desc').limit(20).get().then(q => { this.L = q.docs.map(d => Object.assign({}, d.data(), { id: d.id })); if (UI.panel === 'quest' && UI.tab === 'rec') UI.render(); }, () => { }); },
  rows() {
    const m = new Map(), n = v => { v = Number(v); return isFinite(v) && v > 0 ? v : 0; };
    for (const r of this.L || []) if (r.id !== Cloud.uid) m.set(r.id, { n: String(r.n || '이름 없음').slice(0, 8), f: n(r.f), p: n(r.p), lv: n(r.lv), r: n(r.r) });
    for (const o of Peers.all.values()) if (!o.me) { const k = o.by || o.id, q = m.get(k); m.set(k, { n: o.n, f: Math.max(o.b, q ? q.f : 0), p: o.p, lv: o.lv, r: o.r, on: 1 }); }
    m.set('me', { n: S.name, f: S.cave.best, p: ST.power, lv: S.lv, r: relCount(), me: 1 }); return [...m.values()].sort((a, b) => b.f - a.f || b.p - a.p || b.lv - a.lv).slice(0, 20);
  },
  html() {
    if (!Cloud.rd && !Peers.room) return ''; this.push(); this.load(); const L = this.rows();
    return '<div class="hd">땅굴 순위 <small>이 게임을 함께 하는 사람들</small></div>' + L.map((r, i) => `<div class="row"${r.me ? ' style="box-shadow:inset 0 0 0 2px #f4c84c"' : ''}><b class="num" style="width:26px;text-align:center">${i + 1}</b><div class="gr"><h4>${esc(r.n)}${r.on ? ' <span class="ok sml">접속 중</span>' : ''}</h4><p>Lv.${r.lv}, 전투력 ${nf(r.p)}, 유물 ${r.r}</p></div><span class="num">${r.f * 10}m</span></div>`).join('') + (L.length < 2 ? '<p class="mu sml">다른 사람이 들어오면 여기서 겨룹니다.</p>' : '');
  }
};
/* ── 같이 하기: 지금 들어와 있는 사람끼리 서로 보인다 ── */
const HI = ['안녕하세요', '여기예요', '같이 파요', '도와주세요', '잘했어요', '잠깐만요'];
const Peers = {
  room: null, on: false, list: [], all: new Map(), t: 0, sig: '', n: 0, no: 0, e: null, bub: null, news: [], newsT: 0, bye: [], link: true,
  async init() {
    const r = await useCap('room'); if (!r) return; this.room = r; this.on = true; const end = () => { this.room = null; this.on = false; this.all.clear(); this.list = []; this.count(); };
    r.onPeers(c => { if (!this.on) return; for (const p of c.left) this.drop(p.peer); for (const p of c.peers) this.take(p); this.count(); }, end); if (r.onConnection) r.onConnection(b => { this.link = b; });
  },
  count() { if (this.n !== this.all.size) { this.n = this.all.size; UI.dirty = true; } const e = $('tnow'); if (e) e.textContent = this.n ? `지금 ${this.n}명이 하고 있습니다` : ''; },
  drop(id) { const o = this.all.get(id); if (!o) return; this.all.delete(id); this.news = this.news.filter(q => q !== o); if (o.told) this.bye.push({ id, n: o.n, t: now() }); },
  /* 남이 보낸 값은 모두 범위를 확인하고 쓴다 */
  take(p) {
    if (p.sameTab || p.kind !== 'viewer') return; const d = p.presence, num = (v, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : a, str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', name = str(d.n, 8).trim(); if (!name) { this.drop(p.peer); return; }
    let o = this.all.get(p.peer); if (!o) { this.all.set(p.peer, o = { id: p.peer, no: ++this.no, x: 0, z: 0, y: 0, tx: 0, tz: 0, sig: '', zn: '', ox: 0, oz: 0 }); const b = this.bye.findIndex(q => q.id === p.peer); if (b >= 0) { this.bye.splice(b, 1); o.told = 1; } else { this.news.push(o); this.newsT = now(); } } // 잠깐 끊겼다 돌아온 사람은 다시 알리지 않는다
    o.n = name; o.by = p.by; o.me = p.isMe; o.at = p.updatedAt; o.idle = !!d.i; o.lv = Math.round(num(d.l, 1, 999)); o.p = Math.round(num(d.p, 0, 1e12)); o.b = Math.round(num(d.b, 0, 9999)); o.r = Math.round(num(d.r, 0, 54)); o.c = Math.round(num(d.c, 0, 9999));
    const zn = str(d.z, 8); if (typeof d.x === 'number' && typeof d.y === 'number') { o.tx = num(d.x, 0, 200); o.tz = num(d.y, 0, 200); if (zn !== o.zn) { o.x = o.tx; o.z = o.tz; } } o.zn = zn;
    o.f = d.f ? 1 : 0; o.v = d.v ? 1 : 0; o.ds = !!d.d; o.a = !!d.a; const m = str(d.m, 12), tf = str(d.t, 16); o.mt = own(MOUNT_ART, m) ? m : null; o.tf = own(MOBS, tf) && own(MOB_ART, tf) ? tf : null; const k = str(d.k, 120); if (k && k !== o.sig) { o.sig = k; o.dirty = true; }
    const e = Array.isArray(d.e) ? [Math.floor(num(d.e[0], 0, HI.length - 1)), num(d.e[1], 0, 1e9)] : [0, 0]; if (o.eq !== undefined && e[1] !== o.eq && e[1]) o.bub = { s: HI[e[0]], t: now() + 4500 }; o.eq = e[1];
  },
  look(k) { const a = k.split(','), n = (i, d) => { const v = parseInt(a[i], 16); return v >= 0 && v <= 0xffffff ? v : d; }; return { skin: 'fair', hat: own(HATS, a[0]) ? a[0] : null, hs: HAIRS.some(h => h[0] === a[1]) ? a[1] : 'short', hair: n(2, 0x3b2a33), top: n(3, 0xf3ead4), bot: n(4, 0x4f79b5), skirt: a[6] === '1' ? n(4, 0x4f79b5) : 0, trim: n(5, 0xd8463c), sash: n(5, 0xd8463c), shoe: 0x5a3b2a, face: 'smile', drill: clamp(parseInt(a[8]) || 0, 0, 7), weapon: { t: own(WT, a[7]) ? a[7] : 'club', c: TC[clamp(parseInt(a[9]) || 0, 0, 7)], g: 0x7a5230 } }; },
  me() { const L = S.look, h = c => c.toString(16); return [L.hat || '', L.hs, h(L.hair), h(L.top), h(L.bot), h(L.trim), L.skirt ? 1 : 0, S.eq.weapon ? S.eq.weapon.w : 'club', S.eq.drill ? S.eq.drill.t : 0, S.eq.weapon ? S.eq.weapon.t : 0].join(','); },
  state() { const c = !!RUN, q = v => Math.round(v * 20) / 20; return { n: S.name, l: S.lv, p: Math.round(ST.power), b: S.cave.best, r: relCount(), z: c ? 'cave' : GT.id, c: c ? RUN.f : null, x: c ? null : q(H.x), y: c ? null : q(H.z), f: H.f ? 1 : 0, v: H.v ? 1 : 0, d: D ? 1 : null, a: H.act ? 1 : null, m: H.ride && S.mount && !H.mask ? S.mount : null, t: H.mask || null, k: this.me(), e: this.e, i: null }; },
  send(q) { if (this.room) this.room.presence(q).catch(() => { }); },
  hide() { if (this.sig) { this.sig = ''; this.send({ n: null, l: null, p: null, b: null, r: null, z: null, c: null, x: null, y: null, f: null, v: null, d: null, a: null, m: null, t: null, k: null, e: null, i: null }); } this.list = []; },
  away(b) { if (this.on && this.sig) { this.send({ i: b ? 1 : null }); } },
  hello(i) { i = clamp(+i || 0, 0, HI.length - 1); this.e = [i, (this.e ? this.e[1] : 0) + 1]; this.bub = { s: HI[i], t: now() + 4500 }; this.sig = ' '; },
  gone(o) { return o.idle || now() - o.at > 90000; },
  where(o) { return o.zn === 'cave' ? `땅굴 지하 ${o.c}층` : o.zn === 'town' ? '솟대마을' : own(ZI, o.zn) ? ZONES[ZI[o.zn]].n : '이동 중'; },
  folk() { return this.on ? [...this.all.values()].sort((a, b) => (b.zn === GT.id) - (a.zn === GT.id) || a.no - b.no) : []; },
  at(id) { const L = this.folk().filter(o => o.zn === id); return L.length ? `<p class="sml" style="color:#a8e4ff">${L.slice(0, 3).map(o => esc(o.n)).join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}명` : ''} 있음</p>` : ''; },
  tick(dt) {
    if (!this.on || !this.room) { this.list = []; return; } if (this.news.length && now() - this.newsT > 900) { const L = this.news.splice(0); for (const o of L) o.told = 1; UI.toast(L.length > 1 ? `${L[0].n} 님 외 ${L.length - 1}명이 들어왔어요` : `${L[0].n} 님이 들어왔어요`, 'u:team', 'gold'); }
    while (this.bye.length && now() - this.bye[0].t > 3000) UI.toast(`${this.bye.shift().n} 님이 나갔어요`, 'u:team');
    this.t += dt; if (this.t > .16 && GT.state !== 'load') { this.t = 0; const q = this.state(), s = JSON.stringify(q); if (s !== this.sig) { this.sig = s; this.send(q); } }
    const L = [], all = [...this.all.values()], near6 = all.filter(o => !RUN && o.zn === GT.id && o.sig).sort((a, b) => dist(a.tx, a.tz, H.x, H.z) - dist(b.tx, b.tz, H.x, H.z)).slice(0, 6), used = new Set(); for (const o of all) if (!near6.includes(o)) o.sl = undefined; else if (o.sl !== undefined) used.add(o.sl); let made = 0;
    for (const o of near6) {
      if (o.sl === undefined) { let n = 0; while (used.has(n)) n++; used.add(o.sl = n); o.dirty = true; o.ok = 0; } if (o.dirty && GT.map && !made) { made = 1; o.dirty = false; Spr.human('p' + o.sl, this.look(o.sig)); o.ok = 1; } if (o.mt && !Atlas.get('v:' + o.mt + ':0')) Spr.mount(o.mt); if (o.tf && !Atlas.get('m:' + o.tf + ':0')) Spr.mob(o.tf);
      const d = dist(o.x, o.z, o.tx, o.tz), k = Math.min(1, dt * 7); if (d > 6) { o.x = o.tx; o.z = o.tz; } o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k; o.mv = d > .12; if (o.ok) L.push(o);
    }
    const put = [[H.x, H.z]]; for (const o of L) { // 한자리에 겹쳐 서면 옆으로 비켜 그린다
      const k = Math.min(1, dt * 6), r = o.sl * 1.05 + .4, hit = !o.mv && put.some(q => dist(q[0], q[1], o.x, o.z) < .62); o.ox += ((hit ? Math.cos(r) * 1.05 : 0) - o.ox) * k; o.oz += ((hit ? Math.sin(r) * 1.05 : 0) - o.oz) * k; o.vx = o.x + o.ox; o.vz = o.z + o.oz; o.y = GT.map && GT.map.in(o.vx, o.vz) ? GT.map.y(o.vx, o.vz) : H.y; put.push([o.x, o.z]);
    } this.list = L;
  },
  toggle() { if (this.on) { this.hide(); this.on = false; this.all.clear(); this.news = []; this.bye = []; this.count(); } else if (this.room) { this.on = true; for (const p of this.room.peers()) this.take(p); this.count(); } },
  html() { return this.room ? `<div class="row"><div class="gr"><h4>함께 하기</h4><p>${this.on ? this.link ? `나를 포함해 ${this.n + 1}명이 접속해 있습니다` : '다시 연결하는 중' : '다른 사람에게 보이지 않습니다'}</p></div>${this.on ? '<button class="b sm" data-a="open:folk">보기</button>' : ''}<button class="b sm ${this.on ? 't' : 'g'}" data-a="peers">${this.on ? '켜짐' : '꺼짐'}</button></div>` : ''; }
};

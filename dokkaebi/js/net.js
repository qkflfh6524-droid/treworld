'use strict';
/* ───────── 링크만 연 사람끼리 이어 주기 (웹 공개판에만 들어간다) ─────────
   누구나 쓰는 무료 중계 서버 세 곳에 함께 붙는다. 한 곳이 막히거나 멈춰도 나머지로 서로 보인다.
   셋 다 막힌 사람은 기기끼리 직접 잇는다(PeerJS).
   보내는 것은 이름, 겉모습, 위치, 기록뿐이고, 이 게임을 연 사람만 풀 수 있게 잠가서 보낸다. */
window.DGNET = (() => {
  const C = window.DG_NET || {}, HUBS = C.hubs || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
  if (!C.room || !C.key || !window.WebSocket || !window.crypto || !crypto.subtle) return null;
  const te = new TextEncoder(), td = new TextDecoder(), T0 = () => Date.now(), hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const ID = hex(6), T = 'dgb/' + C.room + '/', stat = { tx: 0, rx: 0, out: 0, in: 0 }; let UID = ''; try { UID = localStorage.getItem('dgb_uid') || ''; if (!/^[0-9a-f]{12}$/.test(UID)) localStorage.setItem('dgb_uid', UID = hex(6)); } catch (e) { UID = hex(6); }

  /* ── 잠그고 풀기 ── */
  const key = crypto.subtle.importKey('raw', Uint8Array.from(C.key.match(/../g), h => parseInt(h, 16)), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const seal = async s => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key, te.encode(s))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); return b; };
  const unseal = async b => JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await key, b.subarray(12))));

  /* ── MQTT 3.1.1 꾸러미 ── */
  const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pack = (head, ...ps) => { let n = 0; for (const p of ps) n += p.length; const L = []; let v = n; do { let b = v % 128; v = Math.floor(v / 128); if (v) b |= 128; L.push(b); } while (v); const o = new Uint8Array(1 + L.length + n); o[0] = head; o.set(L, 1); let i = 1 + L.length; for (const p of ps) { o.set(p, i); i += p.length; } return o; };
  const SUB = pack(0x82, [0, 1], str(T + '+'), [0]), PING = new Uint8Array([0xC0, 0]), BYE = new Uint8Array([0xE0, 0]), pub = b => pack(0x30, str(T + ID), b);
  let will = null, leave = null, bye = null; const wills = Promise.all([seal(JSON.stringify({ i: ID, x: 2 })), seal(JSON.stringify({ i: ID, x: 1 }))]).then(([a, b]) => { will = a; bye = b; leave = pub(b); });

  class Hub {
    constructor(url, n) { this.url = url; this.n = n; this.up = false; this.wait = 1000; this.seen = this.ask = this.next = 0; this.ws = null; this.line = Promise.resolve(); }
    open() {
      this.next = 0; let ws; try { ws = new WebSocket(this.url, 'mqtt'); } catch (e) { this.later(); return; } this.ws = ws; ws.binaryType = 'arraybuffer'; this.born = this.seen = T0(); this.ask = 0; let buf = new Uint8Array(0);
      ws.onopen = () => { if (this.ws === ws) ws.send(pack(0x10, str('MQTT'), [4, 6, 0, 30], str('dgb-' + ID), str(T + ID), [will.length >> 8, will.length & 255], will)); };
      ws.onmessage = e => {
        if (this.ws !== ws || typeof e.data === 'string') return; this.seen = T0(); this.ask = 0; const u = new Uint8Array(e.data); stat.in += u.length + 6; if (buf.length) { const j = new Uint8Array(buf.length + u.length); j.set(buf); j.set(u, buf.length); buf = j; } else buf = u;
        for (; ;) {
          if (buf.length < 2) return; let p = 1, len = 0, m = 1, b; do { if (p >= buf.length) return; b = buf[p++]; len += (b & 127) * m; m *= 128; } while (b & 128 && p < 5); if (len > 65536) { this.drop(); return; } if (buf.length < p + len) return;
          const h = buf[0], q = buf.slice(p, p + len); buf = buf.slice(p + len);
          if (h >> 4 === 2) { if (q[1]) { this.drop(); return; } ws.send(SUB); } else if (h >> 4 === 9) { if (q[2] > 2) { this.drop(); return; } this.up = true; this.wait = 1000; turn(); }
          else if (h >> 4 === 3) { const n = (q[0] << 8 | q[1]) + 2 + (h & 6 ? 2 : 0), w = q.subarray(n); if (w.length > 28 && w.length < 4096 && !(h & 1)) { stat.rx++; this.line = this.line.then(() => got(w)).catch(() => { }); } }
        }
      };
      ws.onclose = () => { if (this.ws === ws) this.drop(); }; ws.onerror = () => { };
    }
    drop() { const w = this.ws, was = this.up; this.ws = null; this.up = false; if (w) try { w.close(); } catch (e) { } this.later(); if (was) turn(); }
    later() { this.next = T0() + this.wait * (.7 + Math.random() * .6); this.wait = Math.min(30000, this.wait * 2); }
    send(b, q) { if (this.up && this.ws.readyState === 1 && this.ws.bufferedAmount < 60000) { this.ws.send(q); stat.tx++; stat.out += q.length + 8; } }
    has(p) { return p.w >> this.n & 1; }
    tick(t) {
      if (!this.ws) { if (this.next && t >= this.next && !shut) this.open(); return; }
      if (!this.up) { if (t - this.born > 10000) this.drop(); return; }
      if (this.ask ? t - this.ask > 6000 : false) this.drop(); else if (!this.ask && t - this.seen > 20000) this.ping(t);
    }
    quit() { try { this.ws.send(BYE); } catch (e) { } this.drop(); }
    ping(t) { this.ask = t; try { this.ws.send(PING); } catch (e) { this.drop(); } }
    wake() { if (!this.ws) { this.wait = 1000; if (!shut) this.open(); } else if (this.up) this.ping(T0()); else if (T0() - this.born > 3000) { this.wait = 1000; this.drop(); this.next = T0(); } }
  }

  /* ── 예비 길 ── 모두가 자리(0~15) 하나를 잡고 기다리고, 중계 서버에 하나도 못 붙은 사람만 먼저 말을 건다 */
  const PID = k => 'dgb-' + C.room + '-' + k;
  class Mesh {
    constructor(n) { this.n = n; this.up = false; this.reg = false; this.k = Math.floor(Math.random() * 16); this.try = 0; this.next = 0; this.dialAt = 0; this.cs = new Set(); this.pr = null; this.wait = 3000; this.lost = T0(); }
    open() {
      this.next = 0; if (shut) return; let pr; try { pr = new window.Peer(PID(this.k), Object.assign({ debug: 0 }, C.peer)); } catch (e) { return; } this.pr = pr;
      pr.on('open', () => { if (this.pr !== pr) return; this.reg = true; this.wait = 3000; this.try = 0; turn(true); }); pr.on('connection', c => this.add(c));
      pr.on('disconnected', () => { if (this.pr === pr) { this.reg = false; turn(true); this.later(); } }); pr.on('close', () => { if (this.pr === pr) { this.pr = null; this.reg = false; this.later(); } });
      pr.on('error', e => { if (this.pr !== pr || e.type === 'peer-unavailable' || e.type === 'webrtc') return; if (e.type === 'unavailable-id' || e.type === 'invalid-id') { this.pr = null; pr.destroy(); if (++this.try < 16) { this.k = (this.k + 1) % 16; this.next = T0() + 150; } else { this.try = 0; this.next = T0() + 60000; } } else if (!this.reg) this.later(); });
    }
    later() { if (this.next) return; this.next = T0() + this.wait; this.wait = Math.min(60000, this.wait * 2); }
    add(c) {
      c.born = T0(); this.cs.add(c); c.on('open', () => { this.turn(); full(true); }); c.on('data', d => { const u = d instanceof ArrayBuffer ? new Uint8Array(d) : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : null; if (!u || u.length < 29 || u.length > 4096) return; stat.rx++; stat.in += u.length + 30; c.line = (c.line || Promise.resolve()).then(() => got(u, c)).catch(() => { }); });
      const end = () => { if (this.cs.delete(c)) this.turn(); }; c.on('close', end); c.on('error', end);
    }
    turn() { const b = [...this.cs].some(c => c.open); if (b !== this.up) { this.up = b; turn(); } }
    send(b) { for (const c of this.cs) if (c.open) { try { c.send(b.buffer); stat.tx++; stat.out += b.length + 30; } catch (e) { } } }
    has(p) { for (const c of this.cs) if (c.open && c.who === p.peer) return true; return false; }
    tick(t) {
      if (this.next && t >= this.next && !shut) { this.next = 0; if (this.pr && !this.pr.destroyed) { try { this.pr.reconnect(); } catch (e) { this.later(); } } else if (window.Peer) this.open(); }
      for (const c of [...this.cs]) if (!c.open && t - c.born > 15000) { try { c.close(); } catch (e) { } this.cs.delete(c); }
      if (hubs.some(h => h.up)) { this.lost = t; return; } if (!this.reg || t - this.lost < 7000 || t - this.dialAt < 12000) return; this.dialAt = t; const have = new Set([...this.cs].map(c => c.peer)); for (let k = 0; k < 16; k++) if (k !== this.k && !have.has(PID(k))) { const c = this.pr.connect(PID(k), { reliable: false, serialization: 'raw' }); if (c) this.add(c); }
    }
    wake() { if (this.pr && this.pr.disconnected && !this.pr.destroyed) { this.wait = 3000; this.next = T0(); } }
    quit() { try { this.pr.destroy(); } catch (e) { } this.pr = null; this.reg = this.up = false; this.cs.clear(); }
  }

  /* ── 사람들 ── */
  const hubs = HUBS.map((u, n) => new Hub(u, n)), mesh = C.peerjs && window.RTCPeerConnection ? new Mesh(hubs.length) : null, all = mesh ? [...hubs, mesh] : hubs, peers = new Map(), dead = new Map(); let mine = {}, base = {}, seq = 0, bq = 0, dirty = false, fullAt = 0, sentAt = 0, soon = 0, askAt = 0, onP = null, onC = null, link = null, shut = false, line = Promise.resolve(), sweep = 0;
  const ups = () => all.filter(h => h.up), mask = () => ups().reduce((a, h) => a | 1 << h.n, 0), obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, merge = (a, d) => { const o = Object.assign({}, a); for (const k of Object.keys(d)) if (d[k] === null) delete o[k]; else o[k] = d[k]; return o; };
  const emit = (left, ps) => { if (onP) onP({ left, peers: ps }); };
  /* 모두에게 닿는 가장 적은 서버만 골라 보낸다 */
  const route = () => { const u = ups(), o = new Set(u.slice(0, 1)); for (const p of peers.values()) if (![...o].some(h => h.has(p))) { const h = u.find(h => h.has(p)); if (h) o.add(h); } return [...o]; };
  const out = (m, to) => { const s = JSON.stringify(m); line = line.then(() => seal(s)).then(b => { const q = pub(b); for (const h of to) h.send(b, q); }).catch(() => { }); };
  const full = hello => { const u = ups(); if (!u.length) return; fullAt = sentAt = T0(); base = Object.assign({}, mine); dirty = false; soon = 0; bq = ++seq; const m = { i: ID, u: UID, q: seq, w: mask(), f: 1, d: base }; if (hello) { m.h = 1; askAt = T0(); } out(m, u); };
  const part = () => { const d = {}; for (const k of Object.keys(mine)) if (JSON.stringify(mine[k]) !== JSON.stringify(base[k])) d[k] = mine[k]; for (const k of Object.keys(base)) if (!(k in mine)) d[k] = null; dirty = false; sentAt = T0(); out({ i: ID, q: ++seq, b: bq, w: mask(), d }, route()); };
  const turn = quiet => { if (shut) return; const l = ups().length > 0 || !!(mesh && mesh.reg); if (!quiet) full(true); if (l !== link) { link = l; if (onC) onC(l); } };
  const got = async (b, c) => {
    const m = await unseal(b); if (!m || typeof m.i !== 'string' || !/^[0-9a-f]{12}$/.test(m.i) || m.i === ID) return; if (c) c.who = m.i; const t = T0(); let p = peers.get(m.i); if (m.x) { if (p) { p.x = m.x === 1; p.due = t + (p.x ? 1200 : 7000); } return; }
    const q = Number(m.q); if (!(q > 0 && q < 1e12)) return; const g = dead.get(m.i); if (g) { if (q <= g.q || g.x && t - g.t < 4000) return; dead.delete(m.i); }
    if (!p) { if (peers.size >= 60) return; peers.set(m.i, p = { peer: m.i, kind: 'viewer', by: null, isMe: false, sameTab: false, presence: {}, base: {}, bq: 0, q: 0, w: 0, due: 0 }); if (!m.f && t - askAt > 3000) { askAt = t; soon = t; hey = true; } }
    if (q <= p.q) return; p.q = q; p.at = p.updatedAt = t; if (!p.x) p.due = 0; if (Number.isInteger(m.w)) p.w = m.w & 255;
    if (m.f) { p.base = p.presence = merge({}, obj(m.d)); p.bq = q; if (typeof m.u === 'string' && /^[0-9a-f]{12}$/.test(m.u)) { p.by = m.u; p.isMe = m.u === UID; } } else p.presence = merge(m.b === p.bq ? p.base : p.presence, obj(m.d));
    if (m.h && !soon) soon = t + 60 + Math.random() * 300; emit([], [p]);
  };
  let hey = false; const kill = (p, t) => { peers.delete(p.peer); dead.set(p.peer, { q: p.q, t, x: p.x }); if (dead.size > 200) dead.delete(dead.keys().next().value); };
  const tick = () => {
    const t = T0(); for (const h of all) h.tick(t);
    if (t - sweep > 700) { if (sweep && t - sweep > 5000) for (const p of peers.values()) p.at = t; sweep = t; const L = []; for (const p of [...peers.values()]) if (p.due && t > p.due || t - p.at > 17000) { kill(p, t); L.push(p); } if (L.length) emit(L, []); } // 화면이 꺼져 있던 동안은 끊긴 것으로 치지 않는다
    if (shut || !link) return; if (soon && t >= soon) { full(hey); hey = false; } else if (t - fullAt > (peers.size ? 5000 : 12000)) full(false); else if (dirty && peers.size && t - sentAt >= Math.min(400, 150 + peers.size * 8)) part();
  };
  const wake = () => { if (shut) return; for (const h of all) h.wake(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }); addEventListener('online', wake);
  addEventListener('pagehide', () => { shut = true; for (const h of all) if (h.up) { h.send(bye, leave); h.quit(); } }); addEventListener('pageshow', e => { if (e.persisted) { shut = false; if (mesh) mesh.next = T0() + 1000; wake(); } });
  const room = {
    presence(d) { mine = merge(mine, d); dirty = true; return Promise.resolve(); }, peers: () => [...peers.values()],
    onPeers(f) { onP = f; if (peers.size) emit([], [...peers.values()]); }, onConnection(f) { onC = f; f(!!link); }
  };
  wills.then(() => { for (const h of hubs) h.open(); setInterval(tick, 50); if (mesh) setTimeout(() => { const s = document.createElement('script'); s.src = C.peerjs; s.onload = () => mesh.open(); document.head.append(s); }, C.peerWait || 2500); });
  return { room, id: ID, stat, hubs, mesh, peers };
})();

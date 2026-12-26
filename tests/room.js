// The room of an online match in node: who holds its code, and who comes back how. The game's own room (room.js, hand.js) in several copies, over a pretend PeerJS with a pretend matchmaking server.
//
//   node tests/room.js             all of them, four at a time
//   node tests/room.js polite      only this one
//   node tests/room.js polite --log   and what happens, second by second
//
// net.js plays the match itself over a line of its own; here it is the code, the lines and the clocks (timers run on pretend time, so a minute's wait takes no minute). A page can be closed, drop dead without a word, stop for a while or lose its connection.
// The server gives a code to one page only. It lets go of it at once when that page closes, and after 75 s when the page has stopped or has no connection.
// Never may two pages take themselves for the host for longer than it takes to find out, nobody who was out may be in again, and in the end everyone's page must tell the same story (since 2.46.0)
'use strict';
const load = require('./load.js').load, player = require('./player.js');
const LAT = 60, STEP = 1000 / 30, NAMES = ['Ann', 'Ben', 'Cy', 'Dee'];
// what happens: [second, page, what]. quit: leaves the match (pressed twice); close: the page closes; dead: it stops for good without a word; stop, go: it hangs, and goes on; off, on: no connection, and again; load: the page is loaded (again), and comes back by itself;
// part, meet: no word gets from this page to the first one or back, nor from the first one to the server, while everybody else goes on with it; and again;
// start: START or NEXT MATCH; join: a new page with the code; watch: WATCH THE MATCH; win: everyone but this player is beaten. hosts: at that second this page takes itself for the host (-1: no other page than the first one that something happens to). quick: nobody waits longer than that many seconds. two: for how many seconds there may be two hosts (6; a host asks the server every 3 to 15 s, so when a split line heals it can take that long to find out). want: how it must stand at the end: who is the host, who is in the room, and who plays its own trainer (host -1: there is nobody left who could. over: whose match has ended, with a word about it)
const GAMES = {
  polite: { people: 3, secs: 60, do: [[20, 0, 'quit'], [40, 1, 'quit']], hosts: [[24, 1], [44, 2]], want: { host: 2, room: [0, 1, 2], plays: [2] }, quick: 6 },
  shut: { people: 3, secs: 45, do: [[20, 0, 'close'], [23, 0, 'load']], hosts: [[25, 1]], want: { host: 1, room: [0, 1, 2], plays: [0, 1, 2] }, quick: 6 },
  dead: { people: 3, secs: 120, do: [[20, 0, 'dead'], [100, 0, 'load']], hosts: [[78, -1], [90, 1]], want: { host: 1, room: [0, 1, 2], plays: [0, 1, 2] } },
  hangs: { people: 3, secs: 70, do: [[20, 0, 'stop'], [55, 0, 'go']], hosts: [[54, -1], [58, 0]], want: { host: 0, room: [0, 1, 2], plays: [0, 1, 2] } },
  late: { people: 3, secs: 150, do: [[20, 0, 'stop'], [122, 0, 'go']], hosts: [[79, -1], [105, 1]], want: { host: 1, room: [0, 1, 2], plays: [0, 1, 2] } },
  offline: { people: 3, secs: 150, do: [[20, 0, 'off'], [122, 0, 'on']], hosts: [[79, -1], [105, 1]], want: { host: 1, room: [0, 1, 2], plays: [0, 1, 2] } },
  mine: { people: 3, secs: 130, do: [[20, 1, 'off'], [112, 1, 'on']], hosts: [[100, 0], [125, 0]], want: { host: 0, room: [0, 1, 2], plays: [0, 1, 2] } },
  two: { people: 2, secs: 50, do: [[20, 0, 'quit']], hosts: [[24, 1]], want: { host: 1, room: [0, 1], plays: [1] }, quick: 6 },
  lobby: { people: 3, secs: 45, start: 16, do: [[8, 0, 'close'], [16, 1, 'start']], hosts: [[12, 1]], want: { host: 1, room: [1, 2], plays: [1, 2] } },
  next: { people: 3, secs: 60, do: [[20, 0, 'quit'], [32, 1, 'win'], [40, 1, 'start']], hosts: [[24, 1]], want: { host: 1, room: [0, 1, 2], plays: [0, 1, 2] }, again: true },
  newer: { people: 3, secs: 60, join: 1, do: [[20, 0, 'quit'], [30, 3, 'join'], [36, 3, 'watch'], [48, 1, 'quit']], hosts: [[24, 1], [53, 2]], want: { host: 2, room: [0, 1, 2, 3], plays: [2] } },
  pick: { people: 3, secs: 40, slow: true, do: [[9, 0, 'close']], hosts: [[14, 1]], want: { host: 1, room: [1, 2], plays: [1, 2] } },
  both: { people: 3, secs: 90, do: [[20, 0, 'close'], [20.1, 1, 'close']], hosts: [[60, -1]], want: { host: -1, room: [], plays: [], over: [2] } },
  split: { people: 3, secs: 120, dep: true, two: 18, do: [[20, 1, 'part'], [83, 1, 'meet']], hosts: [[60, 0], [95, 0]], want: { host: 0, room: [0, 1, 2], plays: [0, 1, 2] } },
  first: { people: 3, secs: 50, dep: true, do: [[20, 1, 'close'], [20.2, 0, 'close']], hosts: [[25, 2]], want: { host: 2, room: [2], plays: [2] }, quick: 6 },
  bothdead: { people: 3, secs: 135, do: [[20, 0, 'dead'], [20.1, 1, 'dead']], hosts: [[60, -1]], want: { host: -1, room: [], plays: [], over: [2] } }
};

function play(name, log) {
  const O = Object.assign({}, GAMES[name]), t0 = Date.now(), P = [], bad = [], errs = []; let now = 1000, rs = 7, rm = 104729, code = '', rid = 0; const ids = new Map(), conns = [];
  Math.random = function () { rm = (rm * 16807) % 2147483647; return (rm - 1) / 2147483646; };
  console.error = function () { if (errs.length < 20) errs.push([].map.call(arguments, function (x) { return x && x.stack ? x.stack.split('\n').slice(0, 5).join(' | ') : String(x); }).join(' ').slice(0, 700)); };
  const say = function (what) { if (bad.indexOf(what) < 0) bad.push(what); }, wob = function () { rs = (rs * 48271) % 2147483647; return LAT * (0.7 + 0.6 * rs / 2147483647); };

  // ----- the pretend PeerJS -----
  const emitter = function (o) { const h = {}; o.on = function (k, f) { (h[k] = h[k] || []).push(f); }; o.emit = function (k, x) { (h[k] || []).slice().forEach(function (f) { f(x); }); }; return o; };
  const link = function (pg, to) { const c = emitter({ pg: pg, peer: to, open: false, q: [], other: null, due: 0, dataChannel: { readyState: 'connecting', bufferedAmount: 0 } });
    c.send = function (x) { const o = c.other; if (!c.open || !o || c.mute) return; o.due = Math.max(o.due, now + wob()); o.q.push([o.due, x]); };
    c.shut = function () { if (c.over) return; c.over = true; c.open = false; c.dataChannel.readyState = 'closed'; pg.later(0, function () { c.emit('close'); }); };
    c.fin = function () { if (c.q.length && c.open) c.end = true; else c.shut(); }; // (closed from the other end: what was sent before that is read first, however long ago it was. A page that wakes up finds a minute's worth, and it takes a moment until it sees that the line is closed)
    c.close = function () { const o = c.other; c.shut(); if (o) setIn(o.pg, wob() + 40, function () { o.fin(); }); }; conns.push(c); return c; };
  const setIn = function (pg, ms, f) { pg.t.push({ at: now + ms, f: f }); };
  const peers = function (pg) { return function Peer(id) {
    const p = emitter(this); if (typeof id !== 'string') id = 'x' + (++rid); p.id = id; p.pg = pg; p.destroyed = p.disconnected = p.open = false; p.links = []; pg.peers.push(p);
    const reg = function () { pg.later(wob() * 2, function () { if (p.destroyed || p.disconnected) return; if (!pg.net || pg.nosrv) { pg.later(5000, function () { if (!p.destroyed && !p.open) { p.emit('error', { type: 'network' }); if (p.was) p.disconnected = true; else p.destroy(); } }); return; }
      const q = ids.get(id); if (q && q !== p) { p.emit('error', { type: 'unavailable-id' }); if (p.was) p.disconnected = true; else p.destroy(); return; } ids.set(id, p); p.lost = 0; p.open = p.was = true; p.emit('open', id); }); };
    p.disconnect = function () { if (p.disconnected) return; p.disconnected = true; p.open = false; if (ids.get(id) === p && pg.net) ids.delete(id); }; p.reconnect = function () { if (!p.disconnected || p.destroyed) throw new Error('not disconnected'); p.disconnected = false; reg(); };
    p.destroy = function () { if (p.destroyed) return; p.disconnect(); p.destroyed = true; p.links.forEach(function (c) { c.close(); }); };
    p.connect = function (to) { const c = link(pg, to); p.links.push(c); pg.later(wob() * 2, function () { const q = ids.get(to); if (!pg.net) return; if (!q) { pg.later(4000, function () { if (!p.destroyed) p.emit('error', { type: 'peer-unavailable' }); }); return; }
      setIn(q.pg, wob(), function () { if (q.destroyed || c.over || !q.pg.net || !pg.net) return; const d = link(q.pg, id); d.other = c; c.other = d; q.links.push(d); q.emit('connection', d); [c, d].forEach(function (e) { setIn(e.pg, wob() * 2, function () { if (e.over) return; e.open = true; e.dataChannel.readyState = 'open'; e.emit('open'); }); }); }); }); return c; };
    reg(); }; };

  // ----- the pages -----
  const page = function (k, code) {
    const old = P[k], g = load(), pg = P[k] = { k: k, g: g, t: [], peers: [], net: true, on: true, was: null, keep: old ? old.keep : {}, joined: old ? old.joined : 0 }; let n = 0; g.setNow(now);
    pg.later = function (ms, f) { const id = ++n; pg.t.push({ id: id, at: now + Math.max(0, ms || 0), f: f }); return id; };
    Object.assign(g.ctx, { LATER: function (f, ms) { return pg.later(ms, f); }, EVERY: function (f, ms) { const id = ++n; pg.t.push({ id: id, at: now + ms, f: f, every: ms }); return id; }, NOT: function (id) { pg.t.forEach(function (t) { if (t.id === id) t.dead = true; }); }, PEER: peers(pg),
      STORE: { getItem: function (q) { return q in pg.keep ? pg.keep[q] : null; }, setItem: function (q, v) { pg.keep[q] = String(v); }, removeItem: function (q) { delete pg.keep[q]; } }, CRY: { getRandomValues: function (a) { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 4294967296); return a; } } });
    g.run('setTimeout = globalThis.LATER; setInterval = globalThis.EVERY; clearTimeout = clearInterval = globalThis.NOT; requestAnimationFrame = function (f) { return f === brFrame ? 0 : setTimeout(function () { f(performance.now()); }, 16); }; sessionStorage = globalThis.STORE; globalThis.crypto = globalThis.CRY; globalThis.Peer = globalThis.PEER; netLoad = function () { return { then: function (f) { f(); return { catch: function () { } }; } }; };');
    g.run(player(31 + k * 17, false, 200) + 'brInput = function () { return PLAY(BR); }; st.nick = ' + JSON.stringify(NAMES[k]) + '; st.rmr = "at=half"; globalThis.MAXROW = 0;'); if (code) pg.code = code; return pg; };
  const drop = function (pg) { // the page is gone: its lines go silent, and close a while later
    pg.on = false; pg.dead = true; pg.peers.forEach(function (p) { if (ids.get(p.id) === p) ids.delete(p.id); p.links.forEach(function (c) { const o = c.other; if (o) setIn(o.pg, pg.said ? 300 : 20000, function () { o.fin(); }); }); }); };
  const ACT = {
    quit: function (pg) { pg.g.run('brQuit(); if (BR) brQuit();'); }, close: function (pg) { pg.said = true; pg.g.fire('pagehide'); drop(pg); }, dead: drop,
    stop: function (pg) { pg.on = false; pg.off0 = now; }, go: function (pg) { pg.on = true; conns.forEach(function (c) { if (c.pg === pg) c.q.forEach(function (q) { q[0] = Math.max(q[0], now + 50); }); }); /* (its clocks run first, then it reads what lay there) */ pg.t.forEach(function (t) { if (t.every && t.at < now) t.at = now; }); pg.peers.forEach(function (p) { if (p.open && ids.get(p.id) !== p) { p.open = false; p.disconnected = true; } }); },
    off: function (pg) { pg.net = false; pg.off0 = now; }, on: function (pg) { pg.net = true; pg.off0 = 0; }, load: function (pg, k) { page(k).g.run('rmResume()'); if (!P[k].g.run('!!ROOM')) say('page ' + k + ' did not look for its room again'); },
    part: function (pg) { const A = P[0]; conns.forEach(function (c) { const o = c.other && c.other.pg; if ((c.pg === pg && o === A) || (c.pg === A && o === pg)) c.mute = true; }); A.nosrv = true; A.peers.forEach(function (p) { if (ids.get(p.id) === p) { ids.delete(p.id); p.open = false; p.disconnected = true; } }); }, meet: function () { P[0].nosrv = false; },
    start: function (pg) { pg.g.run('rmStart()'); }, join: function (pg, k) { page(k).g.run('rmJoin(' + JSON.stringify(code) + ')'); }, watch: function (pg) { pg.g.run('rmWatch()'); },
    win: function (pg) { P.forEach(function (q) { if (!q.on) return; q.g.run('{ const B = BR; if (B && B.self.alive && RN && RN.me !== ' + pg.g.run('RN.me') + ') { B.self.hp = 0; B.self.agN = 1; brElim(B, B.self, null); } }'); }); pg.g.run('BR.nt.slice(RN.H).forEach(function (t) { if (t.alive) brElim(BR, t, BR.self); })'); } };
  const KNOW = '(function () { const R = ROOM, B = BR; return JSON.stringify({ room: R ? { more: R.seats.map(function (s) { return [s.name, s.zz]; }), host: R.host && R.in, in: R.in, code: R.code, tn: R.tn, n: R.names.map(function (q) { return q[0] + q[1]; }), cards: R.names.map(function (q) { return q[3] ? q[3].n : "nobody"; }), play: R.play, nx: !!R.nx, cl: !!R.cl, hd: !!R.hd, dep: !!R.dep } : null, rule: R ? R.rule.map || "" : "", mpl: st.mpl, m: RN && B ? { host: RN.host, me: RN.me, sd: B.seed, mp: B.map.mp, mid: R ? R.got : 0, lost: !!RN.lost, over: RN.over, yd: !!RN.yd, hold: !!(RN.ho && RN.ho.T), quiet: Math.round(RN.quiet), pick: B.ph === "pick", dep: RN.dep, t: B.t - RN.sk, up: B.nt.map(function (t) { return t.alive ? 1 : 0; }), net: B.nt.map(function (t) { return t.net ? 1 : 0; }), hum: B.nt.map(function (t) { return t.hum ? 1 : 0; }), won: !!B.won, w: B.winner ? B.winner.ni : -1, place: B.place, self: B.self.alive ? 1 : 0, wa: RN.wa, note: RN.over ? "" : hoNote(), errs: RN.errs || 0, bg: B.self.party.map(function (P) { return P.dex; }).join() } : null, stat: $("rmstat").textContent }); })()';

  // ----- on they go -----
  for (let k = 0; k < O.people; k++) page(k); P[0].g.run('rmHost()'); let two = 0, last = [], gap = {}; const mps = [], outs = {}, trail = NAMES.map(function () { return ''; }), begun = O.start || 5;
  for (let f = 1; f <= O.secs * 30 && errs.length < 10; f++) {
    now += STEP; const s = f / 30, at = function (x) { return Math.round(x * 30) === f; };
    if (at(1.5)) code = P[0].g.run('ROOM.code'); for (let k = 1; k < O.people; k++) if (at(1.5 + k * 0.4)) P[k].g.run('rmJoin(' + JSON.stringify(code) + ')'); if (at(4)) P[0].g.run('ROOM.seats.forEach(function (s) { s.zz = { of: s.name, a: [1, "x"] }; s.zf = function () { }; s.zo = { s: s }; }); rmTell();'); /* (what another file might keep on a seat, and says so with rmTell as for a new name: it goes along, but for what is no plain data) */ if (!O.start && at(5)) P[0].g.run('rmStart()');
    if (at(O.do[0][0]) && (O.do[0][1] === 0 || O.dep) && P[0].g.run('ROOM.dep ? ROOM.seats.indexOf(ROOM.dep) + 1 : 0') === 2) { // (the one who carries on is the first who was there as the match began. Here that is Cy, so Ben and Cy change parts)
      const sw = function (k) { return k === 1 || k === 2 ? 3 - k : k; }, L = function (l) { return l && l.map(sw).sort(); }; O.do = O.do.map(function (u) { return [u[0], sw(u[1]), u[2]]; }); O.hosts = (O.hosts || []).map(function (u) { return [u[0], sw(u[1])]; }); O.want = { host: sw(O.want.host), room: L(O.want.room), plays: L(O.want.plays), over: L(O.want.over) }; }
    O.do.forEach(function (u) { if (!at(u[0])) return; if (log) console.log(s + ' s: ' + NAMES[u[1]] + ' ' + u[2]); const pg = P[u[1]]; if (pg) pg.g.setNow(now); ACT[u[2]](pg, u[1]); });
    ids.forEach(function (p, id) { const g = p.pg; if (g.on && g.net) return; if (now - g.off0 > 75000) ids.delete(id); });
    conns.forEach(function (c) { if (c.open && !c.pg.net && now - c.pg.off0 > 20000) { c.shut(); if (c.other) c.other.shut(); } });
    P.forEach(function (pg) { if (!pg.net && now - pg.off0 > 30000) pg.peers.forEach(function (p) { if (p.open) { p.open = false; p.disconnected = true; } }); });
    P.forEach(function (pg) { if (!pg.on) return; const g = pg.g; g.setNow(now); try {
      const T = pg.t.filter(function (t) { return t.at <= now && !t.dead; }).sort(function (a, b) { return a.at - b.at; }); T.forEach(function (t) { if (t.dead) return; if (t.every) t.at = Math.max(t.at + t.every, now); else t.dead = true; t.f(); }); if (f % 30 === 0) pg.t = pg.t.filter(function (t) { return !t.dead; });
      conns.forEach(function (c) { if (c.pg !== pg || c.over || !c.open) return; while (c.q.length && c.q[0][0] <= now && pg.net && c.other && c.other.pg.net) c.emit('data', c.q.shift()[1]); if (c.end && !c.q.length) { c.end = false; pg.later(1500, c.shut); } });
      if (g.run('!!(BR && RN)')) { if (g.run('BR.ph === "pick" && RN.pick < 0') && !O.slow) g.run('rnPick(BR, ' + pg.k + ')'); if (O.slow && s > 20) g.run('BR.ph === "pick" && rnPick(BR, ' + pg.k + ')'); g.run('rnFrame(' + STEP + ')'); }
    } catch (e) { errs.push(NAMES[pg.k] + ' at ' + s.toFixed(1) + ' s: ' + String(e.stack).split('\n').slice(0, 6).join(' | ')); } });
    if (f % 1000 === 0) for (let i = conns.length - 1; i >= 0; i--) if (conns[i].over) conns.splice(i, 1);
    if (f % 6) continue;
    const D = last = P.map(function (pg) { return pg.on ? JSON.parse(pg.g.run(KNOW)) : null; }), H = D.map(function (d, k) { return d && d.room && d.room.host ? k : -1; }).filter(function (k) { return k >= 0; }), live = H.filter(function (k) { return P[k].net; });
    if (live.length > 1) { two += 0.2; if (two > (O.two || 6)) say('two hosts, ' + live.map(function (k) { return NAMES[k]; }).join(' and ') + ', at ' + s.toFixed(1) + ' s'); } else two = 0;
    (O.hosts || []).forEach(function (u) { if (at(u[0]) && (u[1] < 0 ? H.some(function (k) { return k !== O.do[0][1]; }) : H.indexOf(u[1]) < 0)) say('at ' + u[0] + ' s the host is ' + (H.map(function (k) { return NAMES[k]; }).join(' and ') || 'nobody') + ', not ' + (NAMES[u[1]] || 'nobody')); });
    const hk = live.length === 1 ? live[0] : -1, h = hk >= 0 && D[hk].m; if (h && !mps.some(function (q) { return q[0] === h.sd; })) mps.push([h.sd, h.mp]); if (h && !h.pick && !h.hold && D[hk].mpl.indexOf(h.mp) < 0) say(NAMES[hk] + ' is the host and does not know that they were in ' + h.mp + ', only in ' + (D[hk].mpl.join() || 'none')); /* (the next surprise is to be another one) */ if (h && !h.pick && !h.hold) { if (outs.sd !== h.sd) { for (const i in outs) delete outs[i]; outs.sd = h.sd; } h.up.forEach(function (v, i) { if (v && outs[i]) say('trainer ' + i + ' was out and is in again, at ' + s.toFixed(1) + ' s'); if (!v) outs[i] = 1; }); }
    D.forEach(function (d, k) { const m = d && d.m, still = !!m && !m.pick && !m.over && !m.won && (m.t === (P[k].tick || -1)); if (still) gap[k] = (gap[k] || 0) + 0.2; else if (m) { if (gap[k] > 1) trail[k] += ' stood still ' + gap[k].toFixed(1) + ' s until ' + s.toFixed(1); P[k].most = Math.max(P[k].most || 0, gap[k] || 0); gap[k] = 0; } P[k].tick = m ? m.t : -1; if (O.quick && gap[k] > O.quick) say(NAMES[k] + ' stands still for more than ' + O.quick + ' s, at ' + s.toFixed(1) + ' s'); });
    if (log && f % 60 === 0) console.log(s + ' s: ' + D.map(function (d, k) { return NAMES[k] + ' ' + (!d ? '-' : (d.room ? (d.room.host ? 'HOST' : d.room.in ? 'in' : 'joining') + (d.room.cl ? ' claims' : '') + (d.room.nx ? ' dials' : '') + ' [' + d.room.n + ']' : 'no room') + (d.m ? ' ' + (d.m.host ? 'runs it' : 'plays') + (d.m.pick ? ' picks' : '') + (d.m.hold ? ' holds' : '') + (d.m.lost ? ' lost' : '') + (d.m.yd ? ' yielded' : '') + (d.m.over ? ' over:' + d.m.over : '') + (d.m.won ? ' won ' + d.m.w : '') + ' t' + d.m.t + ' dep ' + d.m.dep + (d.m.self ? '' : ' out #' + d.m.place) + (d.m.note ? ' "' + d.m.note + '"' : '') : '') + (d.stat && !d.m ? ' (' + d.stat + ')' : '')); }).join(' | '));
  }

  // ----- how it stands at the end -----
  const W = O.want, D = last, h = D[W.host], nm = function (L) { return L.map(function (k) { return NAMES[k]; }).join(', ') || 'nobody'; }, is = P.map(function (p, k) { return k; });
  if (W.host < 0) { if (last.some(function (d) { return d && d.room && d.room.host; })) say('somebody is the host in the end'); W.over.forEach(function (k) { const m = D[k] && D[k].m; if (!m || m.over !== 'lost' || m.note) say(NAMES[k] + '’s match has not ended: ' + JSON.stringify(m && [m.over, m.lost, m.note])); }); } else if (!h || !h.room || !h.room.host) say('the host is not ' + NAMES[W.host] + ' in the end'); const inn = is.filter(function (k) { return D[k] && D[k].room && D[k].room.in; }), own = is.filter(function (k) { return D[k] && D[k].m && !D[k].m.over && !D[k].m.lost && !D[k].m.wa && !D[k].m.yd; });
  if (String(inn) !== String(W.room)) say('in the room: ' + nm(inn) + ', not ' + nm(W.room)); if (String(own) !== String(W.plays)) say('in the match: ' + nm(own) + ', not ' + nm(W.plays));
  if (h && h.room) { if (h.rule !== 'any') say('the room no longer goes somewhere new each time: ' + h.rule); const L = mps.map(function (q) { return q[1]; }); if (L.some(function (m, i) { return i && m === L[i - 1]; })) say('twice in the same region: ' + L); } // (a room begins with a surprise)
  if (h && h.room && W.host) h.room.more.forEach(function (q) { const k = NAMES.indexOf(q[0]); if (k > 0 && k < O.people && !O.hosts.some(function (u) { return u[1] === k; }) && JSON.stringify(q[1]) !== JSON.stringify({ of: q[0], a: [1, 'x'] })) say('what was kept on the seat of ' + q[0] + ' has not come along: ' + JSON.stringify(q[1])); });
  if (h && h.room) { D.forEach(function (d, k) { if (!d || !d.room || !d.room.in) return; if (d.room.code !== code) say(NAMES[k] + ' has the code ' + d.room.code + ', not ' + code); if (String(d.room.n) !== String(h.room.n)) say(NAMES[k] + '’s list is ' + d.room.n + ', not ' + h.room.n); d.room.n.forEach(function (q, i) { if (d.room.cards[i] !== q.slice(0, -1)) say(NAMES[k] + ' has the trainer card of ' + d.room.cards[i] + ' for ' + q.slice(0, -1)); }); if (d.m && h.m && !d.m.over) { const a = d.m, b = h.m; if (a.mp !== b.mp || !b.mp) say(NAMES[k] + ' is in ' + (a.mp || 'the first island') + ', the host in ' + b.mp); if (a.mid !== b.mid) say(NAMES[k] + ' is in match ' + a.mid + ', not ' + b.mid); if (String(a.up) !== String(b.up)) say(NAMES[k] + ' has others standing than the host: ' + a.up.join('') + ', not ' + b.up.join('')); if (String(a.hum) !== String(b.hum)) say(NAMES[k] + ' has other people playing: ' + a.hum.join('') + ', not ' + b.hum.join('')); if (Math.abs(a.t - b.t) > 25) say(NAMES[k] + '’s clock is ' + (a.t - b.t) + ' off'); } if (d.m && d.m.note) say(NAMES[k] + ' still reads “' + d.m.note + '”'); if (d.m && d.m.errs) say(NAMES[k] + ' skipped ' + d.m.errs + ' bad messages'); });
    if (h.m && W.plays.some(function (k) { return D[k].m && k !== W.host && !h.m.hum[D[k].m.me]; })) say('someone’s trainer is not theirs: ' + h.m.hum.join('')); if (O.again && (!h.m || h.m.mid < 2)) say('no second match'); }
  const ok = !bad.length && !errs.length; console.log((ok ? 'PASS ' : 'FAIL ') + 'room ' + name + ': ' + O.people + ' people, ' + O.secs + ' s' + P.map(function (p, k) { return trail[k] ? '; ' + NAMES[k] + trail[k] : ''; }).join('') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)'); bad.slice(0, 12).concat(errs.slice(0, 6)).forEach(function (b) { console.log('     ' + b); }); return ok;
}

const args = process.argv.slice(2), one = args.filter(function (a) { return GAMES[a]; })[0];
if (one) process.exit(play(one, args.indexOf('--log') >= 0) ? 0 : 1);
else require('./many.js')(__filename, Object.keys(GAMES));

// Online matches in node: several copies of the game play one match over a pretend line, with a stand-in player each (player.js).
//
//   node tests/net.js              all of them, four at a time
//   node tests/net.js cuts         only this one
//   node tests/net.js cuts --log   and what everyone sees, every ten seconds
//
// Once a second every copy is asked what it knows: all trainers and their Pokémon, wild Pokémon near its own player, items, rides, the storm, the clock.
// They must agree with whoever decides about each (docs/ONLINE.md), give or take what is on its way: a wild Pokémon's HP has to be one the host had in the
// last half second, less the player's own hits it has not dealt with yet. In between, lines are cut, pages reload or freeze,
// and someone leaves.
'use strict';
const load = require('./load.js').load, player = require('./player.js');
const NAMES = ['Ann', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'];
// people: how many; secs: how long at most; hunt: 1 every other player looks for trouble, 2 all do;
// raid: [[number, second]]: this raid lands beside everyone at that second, with so much HP that it stays; its own attacks must be seen by all
// gym: from that second on everyone is in one Gym and takes its Leader on together; the one after it when that is won. All must see the same Leaders at the same stage, and who was there gets the badge
// cave: from that second on the host and the first guest walk through one cave together, in by one mouth, from lamp to lamp and out by the other, while the rest play on outside. All must know of the same lamps and wild Pokémon (since 2.20.0)
// house: from that second on the host and the first guest are in one house after another and strike at what stands there, while the rest play on outside. All must know of the same broken things (since 2.21.0)
// abil: from that second on the three of them strike at each other up close, one with Rough Skin, one with Flame Body and one with Static: what comes back at whoever struck is for their own machine to do, and everyone must see it (since 2.22.0)
// fish: from that second on the three of them stand at one shore after another and fish there, and throw balls at what they land. All must know of the same lines in the water and the same shadows gone (since 2.23.0)
// pay: [[who, second]]: the rival nearest to this player falls to them, on the host's machine; buy: they walk up to a Mart's counter and buy. Everyone's purse must be what they were paid less what they spent, and the host must know of it (since 2.27.0)
// same: at each of these seconds everyone's Pokémon and a few rivals' faint and the next one comes out in the same step, with just as much HP: everyone must see it standing (since 2.23.0)
// down: [[who, second]]: at that second this player is knocked out by the nearest rival, on the machine that decides about it. The first time the airship brings everyone back, the second time they are out (since 2.26.0)
// watch: [[from second, cut from, cut to, 1 for a page loaded again]]: someone who is not in the match comes to watch it then, and looks at another trainer every eight seconds. They must see what the host has where they look (since 2.26.0)
// cut, reload, freeze: [[who, from second, to second]]; leave: [[who, second]]. 0 is the host
const GAMES = {
  start: { seed: 51, people: 4, secs: 120, hunt: 1, cut: [[1, 30, 42]], reload: [[2, 60, 64]], freeze: [[3, 80, 92]] },
  reload: { seed: 57, people: 3, rule: { at: 'half' }, secs: 200, hunt: 2, reload: [[1, 30, 33], [2, 60, 63], [1, 100, 104], [2, 150, 152]] },
  eight: { seed: 59, people: 8, rule: { at: 'half' }, secs: 75, hunt: 1, cut: [[4, 20, 35]], reload: [[5, 40, 43]] },
  cuts: { seed: 53, people: 4, rule: { at: 'half' }, secs: 120, hunt: 1, cut: [[1, 15, 16], [1, 40, 41], [2, 60, 61.5], [3, 80, 110]], leave: [[2, 100]] },
  end: { seed: 55, people: 2, rule: { at: 'final' }, secs: 300, hunt: 2, cut: [[1, 40, 55]], watch: [[30]] },
  pairs: { seed: 61, people: 4, rule: { at: 'quick', team: '2' }, secs: 110, hunt: 1, cut: [[1, 20, 32]], reload: [[2, 50, 53]], leave: [[3, 90]] },
  raids: { seed: 67, people: 3, rule: { at: 'half' }, secs: 100, raid: [[382, 12], [40448, 34], [487, 56], [445, 78]], cut: [[1, 62, 66]] },
  gyms: { seed: 71, people: 3, rule: { at: 'half' }, secs: 85, gym: 8, cut: [[1, 40, 43]], reload: [[2, 60, 63]] },
  caves: { seed: 73, people: 3, rule: { at: 'half' }, secs: 80, cave: 8, cut: [[1, 34, 38]], reload: [[2, 50, 53]] },
  house: { seed: 79, people: 3, rule: { at: 'half' }, secs: 55, house: 8, cut: [[1, 24, 28]], reload: [[2, 38, 41]] },
  abilities: { seed: 83, people: 3, rule: { at: 'half' }, secs: 50, abil: 6, cut: [[1, 20, 23]], reload: [[2, 34, 37]] },
  fishing: { seed: 89, people: 3, rule: { at: 'half' }, secs: 90, fish: 6, cut: [[1, 34, 38]], reload: [[2, 56, 59]] },
  again: { seed: 101, people: 4, rule: { at: 'land' }, secs: 105, hunt: 1, down: [[0, 12], [1, 16], [2, 30], [3, 50.6], [1, 74], [0, 80]], cut: [[1, 20, 27], [3, 50.5, 56]], reload: [[2, 32, 35]] },
  watch: { seed: 103, people: 3, secs: 125, hunt: 1, watch: [[10, 34, 40], [70, 96, 99, 1]], cut: [[1, 60, 66]], leave: [[2, 85]] },
  money: { seed: 107, people: 3, rule: { at: 'half' }, secs: 46, pay: [[1, 6], [2, 9], [0, 12], [1, 21.6], [2, 38]], buy: [[1, 14], [0, 16], [2, 24]], cut: [[1, 21, 24.5]], reload: [[2, 30, 33]] },
  berries: { seed: 109, people: 3, rule: { at: 'land' }, secs: 60, tree: 6, cut: [[1, 26, 30]], reload: [[2, 38, 41]] },
  swaps: { seed: 97, people: 3, rule: { at: 'half' }, secs: 40, same: [14, 22, 30] },
  duo: { seed: 63, people: 3, rule: { at: 'final', team: '2', foes: 11 }, secs: 300, hunt: 1, cut: [[1, 30, 38]] }
};
const DELAY = 60, WOBBLE = 30; // (ms each way)
// The host's copy also writes down each wild one's HP whenever it changes: w.hpL, [tick, HP], as far back as half a second ago
const HPLOG = `const step0 = brStep; brStep = function (B, I) { const r = step0(B, I); if (RN && RN.host) RN.W.forEach(function (w) { const L = w.hpL = w.hpL || [], h = Math.max(1, Math.round(w.poke.hp)); if (!L.length || L[L.length - 1][1] !== h) L.push([B.t, h]); while (L.length > 1 && L[1][0] < B.t - 30) L.shift(); }); return r; };`;

// a raid beside everyone (RAIDAT: the host lets it land), and which own attacks this copy has seen begin, and end with a counter
const RAIDS = `globalThis.SEEN = []; const sgGo0 = sgGo, sgCount0 = sgCount; sgGo = function (B, w) { SEEN.push(w.dex); return sgGo0.apply(null, arguments); }; sgCount = function (B, w) { const A = sgNow(w), was = A && A.by; sgCount0.apply(null, arguments); if (A && !was && A.by) SEEN.push('c'); };
  globalThis.RAIDAT = function (d, k, x, y) { const B = BR, s = B.self; B.plan.raid = { d: d, x: x, y: y }; if (s.alive && s.poke) { rnUnride(B, s); s.x = x + [-130, 120, -60][k]; s.y = y + [20, 40, 90][k]; s.hp = s.mhp; s.party.forEach(function (P) { P.mhp = P.hp = 5000; P.x = s.x + 14; P.y = s.y; }); }
    if (k) return; if (B.raid) { B.raid.alive = false; B.raid.poke.hp = B.raid.poke.faintT = 0; brWildSweep(B); } B.raidAnnT = 0; const Z = B.zone, z = [Z.tcx, Z.tcy, Z.targetR]; Z.tcx = x; Z.tcy = y; Z.targetR = 500; brRaidSpawn(B); Z.tcx = z[0]; Z.tcy = z[1]; Z.targetR = z[2]; const w = B.raid; w.calmT = B.t; w.poke.mhp = w.poke.hp = 60000; w.sgT = B.t + 90; brWildRile(B, w, s, 1200); };`;

// everyone in the Gym: each strikes at the Leader's Pokemon, which hits nobody down
const GYMS = `globalThis.GYMAT = function (k) { const B = BR, s = B.self; if (!s.alive || !s.poke) return; const G = B.gyms.find(function (q) { return q.st !== 'won' && q.st !== 'shut'; }); if (!G) return; if (s.room !== G.R) { rnUnride(B, s); s.sky = 0; if (s.room) brWarp(B, s, s.room, false); brWarp(B, s, G.R, true); } s.hp = s.mhp; s.party.forEach(function (P) { if (P.lv < 34) P.lv = 34; P.mhp = P.hp = Math.max(P.mhp, 900); });
    if (!k && G.w && G.w.alive && G.w.poke.hp > G.w.poke.mhp * 0.3) G.w.poke.hp = G.w.poke.mhp * 0.3; if (!gyOn(G, s)) { s.x = G.x - 40 + k * 40; s.y = G.ay1 - 20 - k * 8; } }; globalThis.GYPLAY = function (B) { const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }, G = s.room && s.room.gy, w = G && G.w; if (w && w.alive && s.poke) { const dx = w.poke.x - s.poke.x, dy = w.poke.y - s.poke.y, d = Math.hypot(dx, dy) || 1; if (d > 70) { I.mx = dx / d; I.my = dy / d; } if (B.t % 11 === 0) I.move = Math.floor(B.t / 11) % 4; } if (s.poke && s.poke.hp < 300) s.poke.hp = s.poke.mhp; s.hp = s.mhp; return I; };`;

// two of them in the cave: from lamp to lamp towards the east mouth, out, and in again; those with a Fire or Electric Pokemon light them, and all strike at what is near
const CAVES = `globalThis.CVAT = function (k) { const B = BR, s = B.self, R = B.map.rooms.find(function (r) { return r.cave; }); if (!s.alive || !s.poke) return; s.hp = s.mhp; s.party.forEach(function (P) { P.mhp = Math.max(P.mhp, 900); if (P.hp < 300) P.hp = P.mhp; }); if (s.room === R || (s.room === null && globalThis.CVGO === 9)) { if (!s.room) globalThis.CVGO = 0; return; } rnUnride(B, s); s.sky = 0; if (s.room) brWarp(B, s, s.room, false); globalThis.CVGO = 0; brWarp(B, s, R, true, R.ways[0]); };
  globalThis.CVPLAY = function (B) { const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }, R = s.room; if (!R || !R.cave || !s.alive) return I; const L = R.lamps.slice().sort(function (a, b) { return a.x - b.x; }), i = globalThis.CVGO, g = i < L.length ? { x: L[i].x, y: L[i].y + 24 } : { x: R.ways[1].ex, y: R.fy1 - 20 }; if (Math.hypot(g.x - s.x, g.y - s.y) < 34) { if (i < L.length) globalThis.CVGO++; else { I.my = 1; globalThis.CVGO = 9; return I; } }
    s.destX = g.x; s.destY = g.y; const q = brNavStep(B, s, Math.hypot(g.x - s.x, g.y - s.y)) || g, d = Math.hypot(q.x - s.x, q.y - s.y) || 1; I.mx = (q.x - s.x) / d; I.my = (q.y - s.y) / d; if (B.t % 23 === 0) I.move = Math.floor(B.t / 23) % 4; if (B.t % 60 === 0 && s.poke && !cvBright(s.poke) && s.party.some(cvBright)) I.cmd = 'next'; return I; };`;

// two of them in a house: each strikes at the piece nearest to it; every 15 s they go on to the next one
const HOUSE = `globalThis.HSAT = function (k, i) { const B = BR, s = B.self, L = B.map.rooms.filter(function (r) { return r.kind === 'house' && !r.dead; }), R = L[i % L.length]; if (!s.alive || !s.poke) return; s.hp = s.mhp; s.party.forEach(function (P) { P.mhp = Math.max(P.mhp, 900); if (P.hp < 400) P.hp = P.mhp; }); if (s.room === R) return; rnUnride(B, s); s.sky = 0; if (s.room) brWarp(B, s, s.room, false); brWarp(B, s, R, true); };
  globalThis.HSPLAY = function (B) { const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }, R = s.room, P = s.poke; if (!R || R.cave || !s.alive || !P) return I; let f = null, bd = 1e9; R.furn.forEach(function (q) { if (q.flat || q.st > 1 || !FU[q.k][0]) return; const d = fuGap(q, P.x, P.y); if (d < bd) { bd = d; f = q; } }); if (!f) return I; const x = f.x + f.w / 2, y = f.y + f.h / 2, d = Math.hypot(x - P.x, y - P.y) || 1; if (bd > 40) { I.mx = (x - P.x) / d; I.my = (y - P.y) / d; } if (B.t % 17 === 0) { I.move = Math.floor(B.t / 17) % 4; I.fresh = true; I.aim = { x: (x - P.x) / d, y: (y - P.y) / d, f: 1 }; } return I; };`;

// all three at one shore: each casts at the shadow nearest to it, pulls when it should, and throws a ball at what lies there. When theirs has gone they move on to another stretch
const FISH = `globalThis.FIL = [0, 0, 0]; const fiSet0 = fiSet; fiSet = function (B, t, s, x, y, f, v) { if (s === 1) FIL[0]++; if (s === 7) { FIL[1]++; if (t.self) FIL[2]++; } return fiSet0(B, t, s, x, y, f, v); };
  globalThis.FIAT = function (k) { const B = BR, s = B.self, M = B.map, Z = B.zone; if (!s.alive || !s.poke) return; s.hp = s.mhp; s.shieldT = B.t + 90; s.bag.poke = Math.max(s.bag.poke || 0, 6); s.party.forEach(function (P) { P.hp = P.mhp; }); if (s.fi || B.wilds.some(function (w) { return w.alive && w.fish && Math.hypot(w.x - s.x, w.y - s.y) < 200; })) return;
    if (s.room) brWarp(B, s, s.room, false); rnUnride(B, s); s.sky = 0; if (fiNear(B, s.x, s.y, 150, null) && fiCan(B, s)) return; const q0 = { x: Z.tcx, y: Z.tcy }, L = B.fish.filter(function (f) { return !f.room && f.k !== 'rodice' && fiFree(B, f, null); }).sort(function (a, b) { return Math.hypot(a.x - q0.x, a.y - q0.y) - Math.hypot(b.x - q0.x, b.y - q0.y); }); for (let i = 0; i < 12 && i < L.length; i++) { const q = fiShoreBy(B, L[i], k * 0.5); if (!q) continue; s.x = q.x; s.y = q.y; s.vx = s.vy = 0; s.poke.x = q.x; s.poke.y = q.y; return; } };
  globalThis.FIPLAY = function (B) { const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }, F = s.fi; if (!s.alive || s.room) return I; if (F) { if ((F.s === 3 || F.s === 5) && F.k === 12) I.roll = true; return I; } const w = B.wilds.find(function (w) { return w.alive && w.fish && !w.cap && Math.hypot(w.x - s.x, w.y - s.y) < 200; }); if (B.t % 40 === 0) { if (w) { if (!w.arc) I.cmd = 'ball'; } else I.cmd = 'fish'; } return I; };`;

// three of them at arm's length in the open, each with one of its own kind, all their HP and close moves only
const ABIL = `globalThis.ABN = { did: {}, saw: 0 }; const abDo0 = abDo, abShow0 = abShow; abDo = function (B, o, by, c, n) { if (o.self) ABN.did[c] = (ABN.did[c] || 0) + 1; return abDo0(B, o, by, c, n); }; abShow = function (B, o, P, A) { if (o.net) ABN.saw++; return abShow0(B, o, P, A); };
  globalThis.ABAT = function (k) { const B = BR, s = B.self, M = B.map, Z = B.zone, ids = ['Slash', 'Strength', 'Headbutt', 'Slam'].map(function (n) { return BRM.findIndex(function (m) { return m && m.n === n; }); }), d = [445, 78, 181][k]; if (!s.alive) return; if (!globalThis.ABF) { for (let r = 0; r < 1500 && !globalThis.ABF; r += 40) for (let a = 0; a < 6.2; a += 0.4) { const x = Math.round(Z.tcx + Math.cos(a) * r), y = Math.round(Z.tcy + Math.sin(a) * r); let ok = true; for (let i = -120; i <= 120 && ok; i += 20) for (let j = -100; j <= 100 && ok; j += 20) ok = islFree(M, x + i, y + j) && islTerAt(M, x + i, y + j) > 1; if (ok) { globalThis.ABF = [x, y]; break; } } }
    rnUnride(B, s); s.sky = 0; if (s.room) brWarp(B, s, s.room, false); if (!s.poke || s.poke.dex !== d) { const N = brMon(d, 40, s.x + 20, s.y); if (s.party.length > 2) s.party.length = 2; s.party.push(N); brSwap(B, s, s.party.length - 1, true); } const P = s.poke; P.mv = ids; P.mhp = P.hp = Math.max(P.mhp, 900); if (B.t % 240 < 60) P.st = null; s.hp = s.mhp; s.shieldT = 0; const q = globalThis.ABF; if (Math.hypot(s.x - q[0], s.y - q[1]) > 110) { s.x = q[0] + [-40, 40, 0][k]; s.y = q[1] + [0, 0, 40][k]; P.x = s.x + 16; P.y = s.y; } };
  globalThis.ABPLAY = function (B) { const s = B.self, P = s.poke, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }; if (!P || !s.alive) return I; let f = null, bd = 1e9; B.nt.slice(0, 3).forEach(function (o) { if (o === s || !o.alive || !o.poke || o.poke.hp <= 0) return; const d = Math.hypot(o.poke.x - P.x, o.poke.y - P.y); if (d < bd) { bd = d; f = o.poke; } }); if (!f) return I; const x = (f.x - P.x) / (bd || 1), y = (f.y - P.y) / (bd || 1); if (bd > 34) { I.mx = x; I.my = y; } if (B.t % 13 === 0) { I.move = Math.floor(B.t / 13) % 4; I.fresh = true; I.aim = { x: x, y: y, f: 1 }; } return I; };`;

// everyone this copy plays for, and five rivals: two of a kind each, both with all their HP (SMSET); and one down, the other out at once (SMGO)
const SWAPS = `globalThis.SMOF = function (n) { const B = BR; return RN.host ? [B.self].concat(B.nt.slice(n, n + 5)) : [B.self]; }; globalThis.SMSET = function (n) { const B = BR; SMOF(n).forEach(function (t) { if (!t.alive) return; rnUnride(B, t); t.sky = 0; if (t.room) brWarp(B, t, t.room, false); t.hp = t.mhp; t.think = 1e9; t.shieldT = B.t + 1e4; t.party = [brMon(54, 22, t.x + 20, t.y), brMon(54, 22, t.x + 20, t.y)]; t.poke = t.party[0]; t.act = 0; }); };
  globalThis.SMGO = function (n) { const B = BR; SMOF(n).forEach(function (t) { if (!t.alive) return; const j = t.party.findIndex(function (P) { return P !== t.poke && P.hp > 0; }); t.party.forEach(function (P) { P.hp = P.mhp; }); brFaint(B, t, null); brSwap(B, t, j, true); }); };`;

// a rival falls to player k (on the host's machine), and a player at a Mart's counter
const MONEY = `globalThis.CASHIN = []; { const f0 = mtPay; mtPay = function (B, t, n, by) { if (t && t.alive && t.ni < RN.H) CASHIN.push([t.ni, Math.round(n), t.net ? 1 : 0]); return f0(B, t, n, by); }; } globalThis.PAYAT = function (k) { const B = BR, s = B.nt[k], o = B.nt.slice(RN.H).filter(function (q) { return q.alive && !q.sky; }).sort(function (a, b) { return Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y); })[0]; if (!o) return; o.cash = 1000; brElim(B, o, s); };
  globalThis.SAFE = function () { const s = BR.self; s.hp = s.mhp; s.shieldT = BR.t + 90; s.party.forEach(function (P) { P.hp = P.mhp; }); }; globalThis.BUYAT = function () { const B = BR, s = B.self, S = B.marts.find(function (q) { return mtOpen(B, q); }); if (!S || !s.alive) return -1; rnUnride(B, s); s.sky = 0; s.room = S.R; s.x = S.x; s.y = S.y; if (s.poke) { s.poke.x = s.x; s.poke.y = s.y; } s.pvpT = -1e9; brMgrOpen(B, 'shop'); if (!B.mgr) return -2; const c = s.cash; mtPick(B, 'poke'); mtDo(B, 1); mtDo(B, 1); brMgrClose(B); return c - s.cash; };`;

// everyone at a berry tree of their own: shakes it by hand or by a shot, walks over what falls and is hurt again every few seconds; the third goes from tree to tree
const TREES = `globalThis.BEL = [0, 0, 0, 0]; { const f0 = beFall, e0 = beEat, d0 = beDown; beFall = function () { BEL[0]++; return f0.apply(null, arguments); }; beEat = function (B, t) { BEL[1]++; if (t.self) BEL[2]++; return e0.apply(null, arguments); }; beDown = function () { BEL[3]++; return d0.apply(null, arguments); }; }
  globalThis.BEAT = function (k) { const B = BR, s = B.self, Z = B.zone, P = s.poke; if (!s.alive || !P) return; s.shieldT = B.t + 90; if (s.room) brWarp(B, s, s.room, false); rnUnride(B, s); s.sky = 0; if (B.bOn.some(function (q) { return Math.hypot(q.x - s.x, q.y - s.y) < 90; }) || B.t < (globalThis.BEW || 0)) return; globalThis.BEW = B.t + 200;
    const L = B.bTr.filter(function (b) { return b.rip <= B.t && Math.hypot(b.x - Z.tcx, b.y - Z.tcy) < Z.targetR - 60; }).sort(function (a, b) { return a.i % 3 === k ? -1 : b.i % 3 === k ? 1 : a.i - b.i; }), b = L[0]; if (!b) return; let x = b.x, y = b.y + 24; for (let a = 0; a < 6.2 && !(islFree(B.map, x, y) && islReach(B.map, x, y)); a += 0.4) { x = b.x + Math.sin(a) * 26; y = b.y + Math.cos(a) * 25; } s.x = x; s.y = y; P.x = x + 16; P.y = y; };
  globalThis.BEPLAY = function (B) { const s = B.self, P = s.poke, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }; if (!s.alive || !P) return I; if (B.t % 60 === 0) { s.hp = Math.min(s.hp, 60); P.hp = Math.max(1, Math.round(P.mhp * 0.5)); } const q = B.bOn.filter(function (o) { return beHere(B, o) && beFor(s, o.k); }).sort(function (a, b) { return Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y); })[0];
    if (q && Math.hypot(q.x - s.x, q.y - s.y) < 120) { const d = Math.hypot(q.x - s.x, q.y - s.y) || 1; I.mx = (q.x - s.x) / d; I.my = (q.y - s.y) / d; } else if (B.t % 40 === 0) I.cmd = 'fish'; return I; };`;

// knocked out at once, by whoever is nearest: 'back' if the airship comes for them
const DOWN = `globalThis.DOWN = function () { const B = BR, s = B.self; if (!s.alive || s.sky === 1) return 'not hit'; const o = B.others.filter(function (q) { return q.alive && !q.sky && !brOwn(q, s); }).sort(function (a, b) { return Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y); })[0]; s.hp = 0; brElim(B, s, o); return !s.alive ? 'out' : s.agD ? 'back' : '?'; };`;

// What a copy knows, as it runs inside the game. Trainers: [in, x, y, sky, HP, room, dex, level, HP of it, most, its number, ride, KOs, a puppet?, x, y of it, just through a door?]
const KNOWS = `globalThis.KNOWS = function () { const B = BR, W = {}, L = {}, Z = B.zone;
  const R = B.nt.map(function (t) { const P = t.poke; return [t.alive ? 1 : 0, t.sky ? 0 : t.x, t.sky ? 0 : t.y, t.sky, t.hp, t.room ? B.map.rooms.indexOf(t.room) : -1, P ? P.dex : 0, P ? P.lv : 0, P ? P.hp : 0, P ? P.mhp : 0, P ? P.no || 0 : 0,
    t.hop ? 200 + t.hop.W.id : !t.ride ? 0 : t.ride.W ? 100 + t.ride.W.id : t.ride.k, t.kills || 0, t.net ? 1 : 0, P ? P.x : 0, P ? P.y : 0, t.warpT > 0 ? 1 : 0, t.agN ? 1 : 0]; });
  const own = {}; RN.pc.forEach(function (c) { if (c.P) own[c.o.wid] = (own[c.o.wid] || 0) + c.v; });
  RN.W.forEach(function (w, id) { if (w.alive) W[id] = [w.x, w.y, w.poke.hp, w.poke.m.name, RN.host ? (w.hpL || []).map(function (q) { return q[1]; }) : own[id] || 0, lfOn(w), w.room ? B.map.rooms.indexOf(w.room) : -1]; }); for (const l of B.loot) L[l.id] = 1;
  return JSON.stringify({ ca: B.nt.slice(0, RN.H).map(function (t) { return t.cash; }), cam: [B.camX, B.camY], t: B.t - (RN.sk || 0), pick: B.ph === 'pick', R: R, W: W, L: L, Z: [Z.state, Z.phase, Z.r], M: B.mnts.map(function (m) { return [m.id, m.x, m.y, m.who ? m.who.ni : -1]; }), won: B.won ? 1 : 0, winner: B.winner ? B.winner.ni : -1, place: B.place, ws: !!B.wonSelf, ff: B.nt.some(function (t) { const m = brMate(B, t); return m && t.hurtBy && t.hurtBy[brIx(B, m)] > 0; }),
    ab: globalThis.ABN, hq: globalThis.HPQ, fiN: globalThis.FIL, beN: globalThis.BEL, bt: B.bTr.filter(function (b) { return b.n; }).map(function (b) { return b.i + ':' + b.n + (b.rip > B.t ? '' : 'r'); }).join(' '), bo: B.bOn.filter(function (q) { return beHere(B, q); }).map(function (q) { return [q.id, q.x, q.y].join(); }).sort().join(' '), fi: B.nt.map(function (t) { return t.fi ? 1 : 0; }).join(''), fs: B.fish.filter(function (f) { return f.n; }).map(function (f) { return f.i + ':' + f.n + ':' + f.base; }).join(' '), lost: !!RN.lost, errs: RN.errs || 0, ak: RN.host ? RN.peers.map(function (p) { return p ? p.ak : 0; }) : 0, open: RN.pc.length ? RN.pc[0].n : 0, future: B.nt.filter(function (t) { return t.fightT > B.t || t.nT > B.t; }).length, away: RN.host ? RN.peers.map(function (p) { return !!p && !!(p.away || p.off); }) : [], sg: (function () { const w = B.raid, A = w && sgNow(w); return [w && w.alive ? w.dex : 0, A ? A.s : '', w && w.openT > B.t ? 1 : 0, SEEN.join()]; })(), gy: B.gyms.map(function (G) { return [G.st === 'talk' || G.st === 'send' ? 'fight' : G.st, G.st === 'idle' || G.st === 'rest' ? 0 : G.n, G.st === 'won' && G.by ? G.by.ni : -1].join(' '); }), bdg: B.self.badges || 0, wx: wxNow(B), cl: cvLamps(B).map(function (q) { return q[1]; }).join(' '), cv: B.nt.filter(function (t) { return cvIn(t); }).length, fu: fuState(B).map(function (q) { return q.join(':'); }).join(' '), hs: B.nt.filter(function (t) { return t.room && t.room.kind === 'house'; }).length, team: B.self.party.map(function (p) { return p.m.name + ' ' + p.lv; }) }); };`;

function play(name, log) {
  const O = Object.assign({ rule: {}, down: [], cut: [], reload: [], freeze: [], leave: [], watch: [], hunt: 0 }, GAMES[name]), n = O.people, t0 = Date.now(), G = [], lines = [], bad = {}, errs = [];
  let now = 1000, rs = O.seed * 7919 + 13, rm = O.seed * 104729 + 7, sent = 0, big = 0;
  const wobble = function () { rs = (rs * 48271) % 2147483647; return rs / 2147483647 * WOBBLE; };
  Math.random = function () { rm = (rm * 16807) % 2147483647; return (rm - 1) / 2147483646; }; // (all copies draw from this one: each gets numbers of its own, the same in every run)
  console.error = function () { if (errs.length < 20) errs.push([].map.call(arguments, function (x) { return x && x.stack ? x.stack.split('\n').slice(0, 4).join(' | ') : String(x); }).join(' ').slice(0, 600)); };
  const say = function (what, s, k) { const b = bad[what] = bad[what] || { n: 0, first: k + ' at ' + s + ' s' }; b.n++; };
  // something is wrong only when it stays wrong: `times` looks in a row
  let busy = 0, downs = 0; const spent = {}; const saw = {}, since = {}, stays = function (yes, key, times) { since[key] = yes ? (since[key] || 0) + 1 : 0; return since[key] === times; };

  // ----- the line: messages arrive in order, a little late -----
  const line = function (a, b) {
    const c = { a: a, b: b, q: [], due: 0, down: false }; lines.push(c);
    return function (s) { if (c.down) return; sent += s.length; big = Math.max(big, s.length); c.due = Math.max(c.due, now + DELAY + wobble()); c.q.push([c.due, s]); };
  };
  const both = function (k, f) { lines.forEach(function (c) { if (c.a === k || c.b === k) f(c); }); }, out = [], back = [];
  const WA = 64, eyes = O.watch.map(function (u) { return { at: u[0], cut: [u[1], u[2]], page: !!u[3] }; }), names = NAMES.slice(0, n), seat = function (k) { return k < n ? k : WA + k - n; }; // (copies past the players watch)
  const fresh = function (k) {
    const g = G[k] = load(); g.setNow(now); g.ctx.RULE = O.rule;
    g.run(player((O.seed + k * 17) * 31 + 5, O.hunt === 2 || (O.hunt === 1 && k % 2 === 0), 200 + k * 260 + (O.seed % 5) * 80) + RAIDS + GYMS + CAVES + HOUSE + ABIL + FISH + SWAPS + MONEY + TREES + DOWN + KNOWS + (k ? '' : HPLOG) + 'brInput = function () { return globalThis.GYON ? GYPLAY(BR) : globalThis.CVON ? CVPLAY(BR) : globalThis.HSON ? HSPLAY(BR) : globalThis.ABON ? ABPLAY(BR) : globalThis.FION ? FIPLAY(BR) : globalThis.BEON ? BEPLAY(BR) : ' + (k < n ? 'PLAY(BR)' : '{ mx: BR.t % 480 < 2 ? 1 : 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }') + '; }; RN = rnNew(' + seat(k) + ', ' + n + ', ' + JSON.stringify(names) + ');' + (k < n ? '' : 'RN.wa = 1;'));
    return g;
  };
  const begin = function (g) { g.run('brSeedQ = ' + O.seed + '; brRuleQ = Object.assign({}, globalThis.RULE); brStart();'); };
  for (let k = 0; k < n; k++) { fresh(k); if (k) { out[k] = line(0, k); back[k] = line(k, 0); } }
  for (let k = 0; k < n; k++) {
    const g = G[k];
    if (k) { g.ctx.SEND = back[k]; g.run('RN.peers[0] = rnPeer(0, globalThis.SEND);'); } else for (let j = 1; j < n; j++) { g.ctx.SEND = out[j]; g.run('RN.peers[' + j + '] = rnPeer(' + j + ', globalThis.SEND);'); }
    begin(g); g.run('for (const p of RN.peers) if (p) p.last = performance.now();');
  }
  // someone comes to watch: a place for them, and the match as it stands
  const look = function (k, again) {
    both(k, function (c) { c.down = false; }); if (!again) { out[k] = line(0, k); back[k] = line(k, 0); } const h = G[0]; h.setNow(now); h.ctx.SEND = out[k]; h.run(again ? 'rnRejoin(BR, ' + seat(k) + ', globalThis.SEND)' : 'RN.peers[' + seat(k) + '] = waSeat(rnPeer(' + seat(k) + ', globalThis.SEND))');
    if (!again || eyes[k - n].page) { const g = fresh(k); g.run('RN.peers[0] = rnPeer(0, null);'); begin(g); } G[k].ctx.SEND = back[k]; G[k].run('rnRelink(BR, globalThis.SEND)');
  };
  // the line is back: the host lets this seat in again, on a new page or the old one
  const rejoin = function (k, page) {
    both(k, function (c) { c.down = false; }); const h = G[0]; h.setNow(now); h.ctx.SEND = out[k]; h.run('rnRejoin(BR, ' + k + ', globalThis.SEND)');
    if (page) { const g = fresh(k); g.run('RN.peers[0] = rnPeer(0, null);'); begin(g); }
    G[k].ctx.SEND = back[k]; G[k].run('rnRelink(BR, globalThis.SEND)');
  };

  // ----- the match -----
  const during = function (L, k, s, a, b) { return L.some(function (u) { return u[0] === k && s >= u[1] - (a || 0) && s < u[2] + (b || 0); }); };
  const gone = [], hit = [], G0 = O.pay ? JSON.parse(G[0].run('JSON.stringify(BR.nt.slice(0, ' + n + ').map(function (t) { return t.cash; }))')) : 0; let went = 0, over = 0, last = null, before = null;
  for (let f = 1; f <= O.secs * 60 && errs.length < 20; f++) {
    now += 1000 / 60; const s = f / 60, at = function (x) { return Math.round(x * 60) === f; };
    eyes.forEach(function (u, j) { const k = n + j; if (at(u.at)) look(k); if (at(u.cut[0])) { both(k, function (c) { c.down = true; c.q = []; }); G[0].run('waHold(RN.peers[' + seat(k) + '])'); } if (at(u.cut[1])) look(k, true); });
    for (let k = 0; k < G.length; k++) { if (!G[k]) continue;
      O.cut.concat(O.reload).forEach(function (u) { if (u[0] !== k) return; if (at(u[1])) both(k, function (c) { c.down = true; c.q = []; }); if (at(u[2])) rejoin(k, O.reload.indexOf(u) >= 0); });
      const g = G[k]; g.setNow(now); if (gone[k] || during(O.freeze, k, s) || (during(O.reload, k, s) && !O.reload.some(function (u) { return u[0] === k && at(u[2]); }))) continue;
      lines.forEach(function (c) { if (c.b !== k) return; while (c.q.length && c.q[0][0] <= now) { g.ctx.MSG = c.q.shift()[1]; g.run('rnIn(RN.peers[' + seat(c.a) + '], globalThis.MSG)'); } });
      if (f === 60 + k * 45 && k < n) g.run(O.cave ? 'rnPick(BR, Math.max(0, BR.offer.findIndex(function (d) { return ' + (k === 1 ? '' : '!') + 'cvBright({ hp: 1, m: BYDEX[d] }); })))' : 'rnPick(BR, ' + (O.seed + k) % 6 + ')'); // (in the caves the first guest is the one with the light)
      if (O.leave.some(function (u) { return u[0] === k && at(u[1]); })) { g.run("rnTo(0, ['bye']); for (const p of RN.peers) if (p) { const ev = p.ev; p.ev = []; rnSend(p, [BR.t, 0, ev, [], []]); }"); gone[k] = true; continue; }
      try { g.run('BR.zoom = brZoom(BR.zk); rnFrame(1000 / 60);'); } catch (e) { errs.push('copy ' + k + ' at ' + s.toFixed(1) + ' s: ' + String(e.stack).split('\n').slice(0, 5).join(' | ')); }
    }
    (O.raid || []).forEach(function (u) { if (!at(u[1])) return; const q = G[0].run('(function () { const s = BR.self, M = BR.map; for (let r = 0; r < 900; r += 40) for (let a = 0; a < 6.2; a += 0.5) { const x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r; let ok = true; for (let i = -180; i <= 180 && ok; i += 20) for (let j = -120; j <= 120 && ok; j += 20) ok = islFree(M, x + i, y + j); if (ok) return [Math.round(x), Math.round(y)].join(); } return s.x + "," + s.y; })()'); G.forEach(function (g, k) { if (!gone[k]) g.run('RAIDAT(' + u[0] + ', ' + k + ', ' + q + ')'); }); });
    if (O.gym && s >= O.gym && f % 60 === 20) G.forEach(function (g, k) { if (!gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.GYON = 1; GYMAT(' + k + ')'); });
    if (O.cave && s >= O.cave && f % 60 === 20) G.forEach(function (g, k) { if (k < 2 && !gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.CVON = 1; CVAT(' + k + ')'); });
    if (O.house && s >= O.house && f % 60 === 20) G.forEach(function (g, k) { if (k < 2 && !gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.HSON = 1; HSAT(' + k + ', ' + Math.floor((s - O.house) / 15) + ')'); });
    if (O.abil && s >= O.abil && f % 60 === 20) G.forEach(function (g, k) { if (!gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.ABON = 1; ABAT(' + k + ')'); });
    if (O.fish && s >= O.fish && f % 60 === 20) G.forEach(function (g, k) { if (!gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.FION = 1; FIAT(' + k + ')'); });
    if (O.tree && s >= O.tree && f % 60 === 20) G.forEach(function (g, k) { if (!gone[k] && !during(O.reload, k, s, 0, 1) && !during(O.cut, k, s)) g.run('globalThis.BEON = 1; BEAT(' + k + ')'); });
    (O.same || []).forEach(function (u) { if (at(u - 4)) G.forEach(function (g) { g.run('SMSET(' + n + ')'); }); if (at(u)) G.forEach(function (g) { g.run('SMGO(' + n + ')'); }); if (at(u + 1)) { const L = G.map(function (g) { return JSON.parse(g.run('JSON.stringify(BR.nt.slice(0, ' + (n + 5) + ').map(function (t) { return t.alive && t.poke ? Math.round(t.poke.hp) : -1; }))')); }); L[0].forEach(function (v, i) { if (v < 0) return; downs++; L.forEach(function (q, k) { const own = L[i < n ? i : 0][i]; if (own > 0 && q[i] <= 0) say('one just sent out', s, 'trainer ' + i + ' has ' + own + ' HP, ' + k + ' sees ' + q[i]); }); }); } });
    if (O.pay) { if (f % 30 === 0) G.forEach(function (g, k) { if (g && !during(O.reload, k, s, 0, 1)) g.run('if (BR.ph !== "pick") SAFE()'); }); O.pay.forEach(function (u) { if (at(u[1])) G[0].run('PAYAT(' + u[0] + ')'); }); O.buy.forEach(function (u) { if (at(u[1])) { const c = +G[u[0]].run('BUYAT()'); if (c !== 400) say('buying two Poké Balls', s, u[0] + ' paid ' + c); spent[u[0]] = (spent[u[0]] || 0) + c; } }); }
    O.down.forEach(function (u) { if (at(u[1]) && !gone[u[0]]) hit.push([u[0], s, G[u[0]].run('globalThis.DOWN()')]); });
    if (f % 60 === 42) G.forEach(function (g, k) { if (!gone[k]) g.run('globalThis.HPQ = BR.nt.map(function (t) { return [t.hp, t.poke ? t.poke.hp : 0]; })'); }); // (what everyone's HP was 0.3 s ago)
    if (f % 60) continue;
    const D = G.map(function (g, k) { return gone[k] ? null : JSON.parse(g.run('KNOWS()')); }); before = last; last = D; if (D[0].pick) continue; if (!went) went = s;
    for (let k = 1; k < G.length; k++) if (D[k] && !(k >= n && (s < eyes[k - n].at + 1.5 || (s >= eyes[k - n].cut[0] - 0.5 && s < eyes[k - n].cut[1] + 1.5))) && !D[k].lost && !during(O.freeze, k, s) && !during(O.cut.concat(O.reload), k, s, 0.5, 1.5) && !(O.raid || []).some(function (u) { return s >= u[1] && s < u[1] + 3; })) agree(D, k, s); // (everyone has just been carried to a raid: a moment for the word to get round)
    if (log && s % 10 === 0) console.log(s + ' s: ' + D[0].R.filter(function (r) { return r[0]; }).length + ' in, ' + D.map(function (d, k) { return k >= n ? 'a watcher over ' + d.cam.map(Math.round) : NAMES[k] + ' ' + (!d ? 'left' : d.R[k][0] ? Math.round(d.R[k][4]) + ' HP, ' + d.team.join(', ') : 'out, #' + d.place); }).join(' | '));
    if (!over && D.every(function (d) { return !d || d.won; })) over = s; if (over && s > over + 2) break;
  }

  // copy k and the ones that decide
  function agree(D, k, s) {
    const H = D[0], d = D[k], me = k < n && d.R[k][0] ? d.R[k] : [0, d.cam[0], d.cam[1], 0, 0, -1]; if (d.pick) { say('still choosing a partner', s, k); return; }
    if (Math.abs(d.t - H.t) > 25) say('the clock', s, k); if (d.future) say('something lies in the future', s, k); if (k < n && !H.away[k] && stays(H.ca[k] !== d.ca[k], 'ca' + k, 3)) say('a purse', s, 'the host sees ' + H.ca[k] + ' for ' + k + ', who has ' + d.ca[k]); if (d.open && before && before[0].ak[seat(k)] >= d.open) say('hits the host has long dealt with', s, k);
    for (let i = 0; i < H.R.length; i++) {
      const theirs = i > 0 && i < n && D[i] && !D[i].lost && !H.away[i] && !during(O.freeze, i, s) && !during(O.cut.concat(O.reload), i, s, 0.5, 1.5) ? i : 0; // who decides about trainer i just now
      if (i === k && k < n && H.away[k]) continue; // (a rival plays on for it)
      const a = D[theirs].R[i], b = theirs === k ? H.R[i] : d.R[i], key = i + '-' + (theirs === k ? 'host' : k), who = 'trainer ' + i + ' seen by ' + (theirs === k ? 0 : k); // its own trainer: what the host has of it
      if (stays(a[0] !== b[0], 'in' + key, 2)) say('who is still in', s, who); if (!a[0] || !b[0]) continue;
      const sees = [3, 5, 6, 10, 11, 17].map(function (q) { return b[q]; }).join(); if (saw[key] !== sees || a[16]) since['st' + key] = 0; saw[key] = sees; if (a[16]) since['at' + key] = since['pk' + key] = 0; // (it only counts while what they see stays the same: a swap, a take-off and a landing a second apart, each on its way for a tenth of a second, are not three seconds of one mistake; nor is someone who steps in and out of a door once a second, always seen just as the word of it is on its way)
      if (stays([3, 5, 6, 10, 11, 17].some(function (q) { return String(a[q]) !== String(b[q]); }), 'st' + key, 3)) say('what a trainer is doing', s, who + ': sky, room, kind, number, ride, second chance ' + sees + ', not ' + [3, 5, 6, 10, 11, 17].map(function (q) { return a[q]; }));
      const close = theirs === k || (!me[3] && Math.abs(a[1] - me[1]) < 1300 && Math.abs(a[2] - me[2]) < 1300); if (a[3] || b[3] || !close) continue; // (far away ones are told about once a second)
      if (stays(Math.hypot(a[1] - b[1], a[2] - b[2]) > 110, 'at' + key, 2)) say('where a trainer is', s, who);
      const one = a[10] === b[10]; if (stays(one && a[6] && a[8] > 0 && b[8] > 0 && Math.hypot(a[14] - b[14], a[15] - b[15]) > 140, 'pk' + key, 2)) say('where a Pokémon is', s, who);
      const hp = saw['hp' + key]; saw['hp' + key] = [b[4], b[8]]; if (hp && (Math.abs(hp[0] - b[4]) > 12 || Math.abs(hp[1] - b[8]) > 45 || (hp[1] > 0) !== (b[8] > 0))) since['hp' + key] = 0; /* (the same here: three hits, each on its way as this looks, are not one mistake) */
      const aq = one && D[theirs].hq && D[theirs].hq[i]; if (aq && Math.abs(aq[0] - b[4]) <= 12 && Math.abs(aq[1] - b[8]) <= 45 && (aq[1] > 0) === (b[8] > 0)) since['hp' + key] = 0; /* (right a moment ago: a hit just now is on its way) */
      else if (stays(Math.abs(a[4] - b[4]) > 12 || (one && (Math.abs(a[8] - b[8]) > 45 || (a[8] > 0) !== (b[8] > 0))), 'hp' + key, 3)) say('HP', s, who);
    }
    if (!me[3]) { // (someone who is out sees what their camera is over: until 2.26.0 this looked round the spot where they fell)
      Object.keys(H.W).forEach(function (id) {
        const w = H.W[id], q = d.W[id], key = k + '-' + id; if (w[6] !== me[5] || Math.abs(w[0] - me[1]) > 1300 || Math.abs(w[1] - me[2]) > 1300) { since['no' + key] = 0; return; } /* (since 2.24.0 only where the player is, and from anew each time: one who steps into a cave and out again every other second had it counted as one long wait for what lives in there) */ if (q && q[5]) busy++; if (stays(!!q && w[5] !== q[5], 'lf' + key, 4)) say('what a wild Pokémon is up to', s, w[3] + ' for ' + k + ': ' + q[5] + ', not ' + w[5]); /* (since 2.15.0) */
        if (stays(!q, 'no' + key, 2)) say('a wild Pokémon is missing', s, w[3] + ' for ' + k); if (!q) return;
        if (stays(Math.hypot(w[0] - q[0], w[1] - q[1]) > 90, 'wa' + key, 2)) say('where a wild Pokémon is', s, w[3] + ' for ' + k); if (q[2] > 0 && w[4].length && !w[4].some(function (h) { return Math.abs(q[2] - Math.max(1, h - q[4])) <= 1; })) say("a wild Pokémon's HP", s, w[3] + ' for ' + k + ', ' + Math.round(q[2]) + ' for ' + w[4].join(' or ') + (q[4] ? ' less ' + q[4] : '')); if (stays(w[3] !== q[3], 'wf' + key, 3)) say("a wild Pokémon's form", s, w[3] + ' for ' + k);
      });
      Object.keys(d.W).forEach(function (id) { if (stays(!H.W[id], 'gh' + k + '-' + id, 3)) say('a wild Pokémon that is gone', s, d.W[id][3] + ' for ' + k); });
    }
    Object.keys(Object.assign({}, H.L, d.L)).forEach(function (l) { const h = !!H.L[l], q = !!d.L[l], a = stays(h && !q, 'item' + k + '-' + l, 2), b = stays(q && !h, 'gone' + k + '-' + l, 2); if (a || b) say('an item on the ground', s, l + (q ? ' only' : ' not') + ' for ' + k); }); // (each by itself: some item or other is on its way at every fifth look)
    if (O.raid && stays(H.sg[0] !== d.sg[0] || H.sg[1] !== d.sg[1], 'sg' + k, 3)) say("a raid's own attack", s, k + ': ' + d.sg.slice(0, 2).join(' ') + ', not ' + H.sg.slice(0, 2).join(' ')); if (O.raid && stays(H.sg[2] !== d.sg[2], 'open' + k, 3)) say('when a raid is open', s, k);
    if (stays(String(H.gy) !== String(d.gy), 'gy' + k, 3)) say('the Gyms', s, k + ': ' + d.gy + ', not ' + H.gy);
    if (stays(H.cl !== d.cl, 'cl' + k, 3)) say('the lamps in the caves', s, k + ': ' + d.cl + ', not ' + H.cl);
    if (stays(H.fu !== d.fu, 'fu' + k, 3)) say('what is broken in the rooms', s, k + ': ' + d.fu + ', not ' + H.fu);
    if (stays(H.fs !== d.fs, 'fs' + k, 3)) say('which shadows are gone', s, k + ': ' + d.fs + ', not ' + H.fs);
    if (stays(H.bt !== d.bt, 'bt' + k, 3)) say('which berry trees are shaken', s, k + ': ' + d.bt + ', not ' + H.bt); if (stays(H.bo !== d.bo, 'bo' + k, 4)) say('the berries on the ground', s, k + ': ' + d.bo + ', not ' + H.bo);
    if (O.fish) H.fi.split('').forEach(function (v, i) { if (stays(v !== d.fi[i], 'fi' + k + '-' + i, 4)) say('a line in the water', s, k + ' sees ' + d.fi[i] + ' for ' + i + ', the host ' + v); });
    if (stays(H.wx !== d.wx, 'wx' + k, 3)) say('the weather', s, k + ': ' + d.wx + ', not ' + H.wx);
    if (!H.won && !d.won && stays(H.Z[0] !== d.Z[0] || H.Z[1] !== d.Z[1] || Math.abs(H.Z[2] - d.Z[2]) > 60, 'storm' + k, 2)) say('the storm', s, k);
    H.M.forEach(function (a) { const b = d.M.find(function (m) { return m[0] === a[0]; }); if (stays(!b || a[3] !== b[3] || (a[3] < 0 && Math.hypot(a[1] - b[1], a[2] - b[2]) > 40), 'ride' + k + '-' + a[0], 3)) say('a ride', s, a[0] + ' for ' + k); });
  }

  if (over) { const w = last.filter(Boolean).map(function (d) { return d.winner; }); if (w.some(function (x) { return x !== w[0]; })) say('who won', over, w.join()); } else if (O.rule.at === 'final') say('no winner', O.secs, 'everyone');
  if (O.rule.team) last.forEach(function (d, k) { // in teams: partners never hurt each other, and share the place and the win
    const m = last[k ^ 1]; if (d && d.ff) say('a partner that was hurt', O.secs, k); if (over && d && m && (d.ws !== m.ws || (d.place !== m.place && !gone[k] && !gone[k ^ 1]))) say("the team's place", over, k + ': #' + d.place + ' and #' + m.place); if (over && d && d.ws !== (last[0].winner >> 1 === k >> 1)) say('whose win it is', over, k); });
  hit.forEach(function (h, i) { const again = hit.slice(0, i).some(function (q) { return q[0] === h[0] && q[2] === 'back'; }); if (h[2] !== (again ? 'out' : 'back')) say('a knock-out', h[1].toFixed(1), h[0] + ': ' + h[2]); }); if (hit.length !== O.down.length) say('knock-outs', O.secs, hit.length); if (log && hit.length) console.log('Knocked out: ' + hit.map(function (h) { return NAMES[h[0]] + ' at ' + h[1].toFixed(1) + ' ' + h[2]; }).join(', '));
  if (O.raid) { const n0 = last[0].sg[3].split(','); O.raid.forEach(function (u) { if (n0.indexOf(String(u[0] % 40000)) < 0) say('a raid that never used its own attack', O.secs, u[0]); }); last.forEach(function (d, k) { if (k && d && !O.cut.some(function (u) { return u[0] === k; }) && d.sg[3] !== last[0].sg[3]) say("the raids' own attacks", O.secs, k + ' saw ' + d.sg[3] + ', not ' + last[0].sg[3]); }); if (log) console.log('own attacks: ' + last.map(function (d) { return d ? d.sg[3] : ''; }).join(' | ')); }
  if (O.cave) { const lit = last[0].cl.split(' ').reduce(function (a, v) { for (; +v; v = v >> 1) a += v & 1; return a; }, 0); if (lit < 4) say('lamps lit', O.secs, lit); if (last.some(function (d) { return d && d.cv < 2; })) say('who is in the cave', O.secs, last.map(function (d) { return d && d.cv; }).join()); if (log) console.log('Lamps lit: ' + lit); }
  if (O.house) { const two = (last[0].fu.match(/2/g) || []).length; if (two < 6) say('broken furniture', O.secs, last[0].fu); if (log) console.log('Broken: ' + last[0].fu); }
  if (O.pay) { const L = JSON.parse(G[0].run('JSON.stringify(CASHIN)')); last.forEach(function (d, k) { const got = L.filter(function (q) { return q[0] === k; }).reduce(function (a, q) { return a + q[1]; }, 0), first = d.ca[k] - got + (spent[k] || 0); if (log) console.log(NAMES[k] + ' was paid ' + got + ', spent ' + (spent[k] || 0) + ', has ' + d.ca[k] + ', so began with ' + first); if (got < 1000 || first !== G0[k]) say('what was paid', O.secs, k + ' was paid ' + got + ', spent ' + (spent[k] || 0) + ' and has ' + d.ca[k] + ', having begun with ' + G0[k]); }); }
  if (O.same && downs < 15) say('who fainted', O.secs, downs);
  if (O.fish) { last.forEach(function (d, k) { if (d.fiN[2] < (k ? 1 : 2) || d.fiN[1] < (k === 2 ? 1 : 3)) /* (the third began a new page on the way) */ say('what was fished up', O.secs, k + ': ' + d.fiN); }); if (log) console.log('Lines cast, landed, landed by themselves: ' + last.map(function (d) { return d.fiN.join('/'); }).join(' | ')); }
  if (O.tree) { last.forEach(function (d, k) { if (d.beN[0] < (k === 2 ? 3 : 9) || d.beN[2] < (k === 2 ? 2 : 6)) say('berries', O.secs, k + ': ' + d.beN); }); if (last[1].beN[3] !== last[0].beN[3] && !O.cut.length) say('who jumped out', O.secs, last.map(function (d) { return d.beN[3]; })); if (!last[1].beN[3]) say('who jumped out', O.secs, 'a guest saw nobody'); if (log) console.log('Trees shaken, berries eaten, by themselves, jumped out: ' + last.map(function (d) { return d.beN.join('/'); }).join(' | ')); }
  if (O.abil) { last.forEach(function (d, k) { const t = Object.values(d.ab.did).reduce(function (a, v) { return a + v; }, 0); if (t < (k === 2 ? 1 : 4) || d.ab.saw < 3) say('what abilities did', O.secs, k + ': ' + JSON.stringify(d.ab)); }); const all = Object.assign.apply(null, [{}].concat(last.map(function (d) { return d.ab.did; }))); [1, 4, 8].forEach(function (c) { if (!all[c]) say('an ability that never came back at anyone', O.secs, c); }); if (log) console.log('Abilities: ' + last.map(function (d) { return JSON.stringify(d.ab); }).join(' | ')); }
  if (O.gym) { const w = last[0].gy.filter(function (q) { return /^won/.test(q); }).length; if (w < 2) say('Gyms won', O.secs, last[0].gy.join()); const due = JSON.parse(G[0].run(`JSON.stringify(BR.nt.slice(0, ${n}).map(function (o) { return BR.gyms.filter(function (q) { let all = 0, top = 0; for (const j in q.hurt) { all += q.hurt[j]; top = Math.max(top, q.hurt[j]); } const h = q.hurt[BR.tr.indexOf(o)] || 0; return q.st === 'won' && h > 0 && (h === top || h >= all * 0.1); }).length; }))`)); /* (a tenth of the damage earns the badge; until 2.14.0 this took it that everybody always does that much) */ if (due.filter(Boolean).length < 2) say('who earned a badge', O.secs, due.join()); last.forEach(function (d, k) { if (d && !O.reload.some(function (u) { return u[0] === k; }) && d.bdg !== due[k]) say('a badge', O.secs, k + ' has ' + d.bdg + ', and not ' + due[k]); }); if (log) console.log('Gyms: ' + last.map(function (d) { return d ? d.gy.join() + ' / ' + d.bdg : ''; }).join(' | ')); }
  if (log) console.log('Wild Pokémon seen eating, drinking or playing by a guest: ' + busy); if (!busy) say('wild Pokémon with something to do', O.secs, 'a guest saw none');
  // how it went, which each machine notes for its own player: a trail, every catch and every knock-out, and an end if there was one (a page loaded again starts a new one, and what a rival caught for you while you were cut off is not in it)
  G.forEach(function (g, k) { if (!last[k] || gone[k] || k >= n || O.reload.some(function (u) { return u[0] === k; })) return; const w = g.run(`(function () { const B = BR, s = B.self, H = B.hw, n = function (k) { return H.e.filter(function (e) { return e.k === k; }).length; }; if (!H || H.p.length < 5) return 'no trail'; const out = !s.alive, win = !!(B.won && B.wonSelf), L = H.e[H.e.length - 1]; return (${O.cut.some(function (u) { return u[0] === k; })} ? n('catch') > (s.caught || 0) : n('catch') !== Math.min(s.caught || 0, HW_MAX)) ? n('catch') + ' catches of ' + s.caught : (${O.cut.some(function (u) { return u[0] === k; })} ? n('ko') > (s.kills || 0) : n('ko') !== (s.kills || 0)) ? n('ko') + ' KOs of ' + s.kills : !!H.end !== (out || win) ? 'its end' : (out || win) && !(hwOn(B) && hwTip(B).length > 20 && ['out', 'storm', 'win'].indexOf(L.k) >= 0) ? 'no tip, or ' + L.k + ' last' : win !== (L.k === 'win') ? 'the win' : ''; })()`); if (w) say('how it went', over || O.secs, k + ': ' + w); });
  last.forEach(function (d, k) { if (d && d.errs) errs.push('copy ' + k + ' skipped ' + d.errs + ' bad messages'); });
  const wrong = Object.keys(bad), ok = !wrong.length && !errs.length;
  console.log((ok ? 'PASS ' : 'FAIL ') + 'online ' + name + ': ' + n + ' people, ' + (over ? 'won by ' + (last[0].winner < n ? NAMES[last[0].winner] : 'a rival') + ' after ' + over + ' s' : O.secs + ' s') + ', ' + (sent / 1024 / ((over || O.secs) - went)).toFixed(0) + ' KB a second in all, biggest message ' + (big / 1024).toFixed(0) + ' KB (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)');
  wrong.forEach(function (w) { console.log('     they differ about ' + w + ', ' + bad[w].n + ' times, first: ' + bad[w].first); }); errs.slice(0, 6).forEach(function (e) { console.log('     ' + e); });
  return ok;
}

const args = process.argv.slice(2), one = args.filter(function (a) { return GAMES[a]; })[0];
if (one) process.exit(play(one, args.indexOf('--log') >= 0) ? 0 : 1);
else require('./many.js')(__filename, Object.keys(GAMES));

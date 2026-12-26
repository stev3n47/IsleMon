// Which first stages are good enough to be offered as a partner (since 2.5.0): every candidate against every other, one against one on open ground, in node.
// Both sides are played alike: a move about half a second after the last, picked and aimed as a rival does, keeping to the range its moves like, with the best four moves each can know
// by that level, and evolved as far as that level goes. A fight ends when one faints; after 45 seconds it is a draw. It prints how many of 100 fights each one won, and at which level.
//
// Usage: node tools/humanbots/partners.js [seconds=60] [dex,dex,…] [first]      (four processes at once; the default is all that can be offered, js/royale/plan.js)
// With 'first' at the end (since 2.40.0) those in the list fight the ones the first island offers, and not one another: for choosing a region's own (the slot start in its file).
// With 60 seconds each of the 46 has fought about 120 times, which is good to about 9 of 100. The ones on offer should win about 40 or more.
'use strict';
/* global BR, brWildSpawn:writable, brSeen:writable, brStep, brLand, brMon, brWildForm, brPref, brBotFight, brMvScore, islFree, islTerAt, ISL_W, TT, BR_LEARN, BRM */
const cp = require('child_process'), path = require('path'), load = require(path.join(__dirname, '../../tests/load.js')).load, LV = [5, 9, 14, 20, 27, 35], CHILD = process.argv[2] === 'part';
const secs = +process.argv[CHILD ? 4 : 2] || 60, FIRST = process.argv[CHILD ? 6 : 4] === 'first', list = (process.argv[CHILD ? 5 : 3] || '').split(',').filter(Boolean).map(Number);

function arena() { // runs inside the game: open ground, nobody else near, and DUEL and STEP to fight one fight on it
  const B = BR; for (const t of B.tr) if (t.sky) brLand(B, t); B.ph = 'play'; B.tips = []; brWildSpawn = function () { return null; }; brSeen = function () { return true; }; // (a rival holds its fire on you while it is off your screen: here there is none)
  let spot = null; for (let k = 0; k < 80000 && !spot; k++) { const x = 900 + Math.random() * (ISL_W - 1800), y = 900 + Math.random() * (ISL_W - 1800); let ok = true;
    for (let dx = -240; dx <= 240 && ok; dx += 16) for (let dy = -120; dy <= 120 && ok; dy += 16) if (!islFree(B.map, x + dx, y + dy) || islTerAt(B.map, x + dx, y + dy) === TT.SHAL) ok = false; if (ok) spot = { x: x, y: y }; }
  if (!spot) throw new Error('no open ground on this island: change brSeedQ');
  const best = function (P) { const L = BR_LEARN[P.dex] || [], ids = P.mv.slice(), r = []; for (let i = 0; i < L.length; i += 2) if (L[i] <= P.lv && ids.indexOf(L[i + 1]) < 0) ids.push(L[i + 1]);
    ids.filter(function (id) { return !BRM[id].boom; }).sort(function (a, b) { return brMvScore(P, b) - brMvScore(P, a); }).forEach(function (id) { const m = BRM[id]; if (r.length < 4 && !(m.p > 0 && r.filter(function (k) { return BRM[k].t === m.t; }).length >= 2)) r.push(id); }); return r; };
  const s = B.self, rv = B.others[0], press = function (Q, k, P, t, foe) { if (P.cast || P.act || P.gcd > 0) { Q[k] = 0; return; } if (!(Q[k] > 0)) Q[k] = 14 + Math.floor(Math.random() * 18); if (--Q[k] <= 0) brBotFight(B, t, foe); };
  globalThis.DUEL = function (a, b, L) {
    const Z = B.zone; B.t0 = B.t; Z.state = 'calm'; Z.closing = false; Z.left = Z.len = 1e9; Z.r = Z.targetR = Z.sr = 6000; B.wilds.length = B.proj.length = 0; B.all = [s, rv]; B.gz = []; B.txt = []; B.feed = []; B.learn = null; B.mnts = [];
    B.tr.forEach(function (t) { if (t === s || t === rv) return; t.x = t.y = 300; t.holdT = 99999; t.room = null; if (t.poke) { t.poke.x = t.x; t.poke.y = t.y; } });
    const put = function (t, dex, x) { const P = brMon(brWildForm(dex, L), L, x, spot.y + 2); P.mv = best(P); t.party = [P]; t.pen = []; t.poke = P; t.act = 0; t.pref = brPref(P); t.x = x + (x > spot.x ? 24 : -24); t.y = spot.y; t.hp = t.mhp; t.stagT = t.rollT = t.rollCd = t.vx = t.vy = t.shieldT = t.sky = t.z = 0; t.alive = true; t.room = t.ride = null; t.landT = -1e9; t.bag = { poke: 0 }; t.pcCd = 1e9; t.fightT = B.t; return P; };
    const A = put(s, a, spot.x - 90), D = put(rv, b, spot.x + 90); rv.tier = rv.agg = 1; rv.think = 10; rv.holdT = 0; rv.chase = s; return { A: A, D: D, a: 0, d: 0, k: 0 }; };
  globalThis.STEP = function (Q) { // 1: the first has won, -1: the second, 0: neither, null: they fight on
    const A = Q.A, D = Q.D, dx = D.x - A.x, dy = D.y - A.y, d = Math.hypot(dx, dy) || 1, far = brPref(A), v = d > far ? 1 / d : d < far - 70 ? -1 / d : 0; B.camX = s.x; B.camY = s.y; rv.meT = B.t; rv.meW = 0;
    press(Q, 'a', A, s, rv); press(Q, 'd', D, rv, s); rv.think = Math.min(rv.think, 20); rv.chase = s; brStep(B, { mx: dx * v, my: dy * v, move: -1, roll: false, sneak: false, cmd: null }); Q.k++;
    const a0 = A.hp <= 0 || s.poke !== A || !s.alive, d0 = D.hp <= 0 || rv.poke !== D || !rv.alive; return a0 && d0 ? 0 : a0 ? -1 : d0 ? 1 : Q.k > 2700 ? 0 : null; };
}
function part(n) { // one process: fights for so many seconds, then prints [dex, level, points] for both sides of every fight
  const g = load(); let now = 0, rs = n * 131 + 7; const tick = function () { now += 1000 / 60; g.setNow(now); }, rnd = function (k) { rs = (rs * 48271) % 2147483647; return Math.floor(rs / 2147483647 * k); };
  g.run('globalThis.RS = ' + (n * 7919 + 13) + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; }; brSeedQ = 8; brRuleQ = {}; brStart(); brPickStarter(BR, 1);');
  for (let k = 0; k < 1600 && g.run('BR.self.sky ? 1 : 0'); k++) { tick(); g.run('BR.zoom = brZoom(BR.zk); brStep(BR, { mx: 0, my: 0, move: -1, roll: BR.t > 40, sneak: false, cmd: null });'); }
  g.run('(' + arena.toString() + ')();'); const C = list.length ? list.filter(function (d) { return g.run('BYDEX[' + d + '] ? 1 : 0'); }) : g.run('brStartPoolGet()'), F = FIRST ? g.run('BR_START_3[0].concat(BR_START_3[1], BR_START_3[2], BR_START_MORE)') : C, T0 = Date.now(), out = [];
  while (Date.now() - T0 < secs * 1000) { const a = C[rnd(C.length)], L = LV[rnd(LV.length)]; let b = a, r = null; while (b === a) b = F[rnd(F.length)]; g.run('globalThis.Q = DUEL(' + a + ',' + b + ',' + L + ');'); while (r === null) { tick(); r = g.run('STEP(Q)'); } out.push([a, L, (r + 1) / 2], [b, L, (1 - r) / 2]); }
  console.log(JSON.stringify(out));
}
if (CHILD) part(+process.argv[3]); else Promise.all([1, 2, 3, 4].map(function (n) { return new Promise(function (ok, no) { cp.execFile(process.execPath, [__filename, 'part', n, secs, list.join(), FIRST ? 'first' : ''], { maxBuffer: 1 << 26 }, function (e, o) { if (e) no(e); else ok(JSON.parse(o)); }); }); })).then(function (all) {
  const g = load(), D = {}, pc = function (q) { return q ? String(Math.round(100 * q[0] / q[1])).padStart(3) : '  -'; }; [].concat.apply([], all).forEach(function (f) { const o = D[f[0]] || (D[f[0]] = { all: [0, 0] }); [o.all, o[f[1]] || (o[f[1]] = [0, 0])].forEach(function (q) { q[0] += f[2]; q[1]++; }); });
  console.log('won of 100          fights   at Lv ' + LV.map(function (l) { return String(l).padStart(3); }).join(' ')); Object.keys(D).sort(function (a, b) { return D[b].all[0] / D[b].all[1] - D[a].all[0] / D[a].all[1]; }).forEach(function (d) { console.log(pc(D[d].all) + '  ' + g.run('BYDEX[' + d + '].name').padEnd(14) + String(D[d].all[1]).padStart(6) + '         ' + LV.map(function (l) { return pc(D[d][l]); }).join(' ')); }); });

// How much an ability is worth: duels in node, one Pokémon against fifty others, with its ability and without (since 2.22.0).
//
//   node tests/duel.js              every ability, a hundred duels each way (four at a time: about two minutes)
//   node tests/duel.js 300          three hundred each way
//   node tests/duel.js 100 6,130    only these kinds (numbers of the Pokédex)
//
// Both fight as rivals do, at the same level, in an open field. A line says how often it won with its ability, how often without, how many points that is worth
// and how often its name came up in a fight. With a hundred duels a line is right to about six points. WX=1 (rain) to 4 and RG=1 (snow) to 4 (marsh) set the sky and the ground.
// tests/match.js abilities plays a few of each, to see that all of them together stay worth little.
'use strict';
const load = require('./load.js').load;
const POOL = [3, 6, 9, 26, 28, 34, 45, 57, 59, 62, 65, 68, 76, 94, 97, 103, 110, 112, 121, 123, 127, 128, 131, 143, 160, 181, 212, 214, 229, 248, 254, 260, 272, 286, 306, 310, 330, 365, 398, 405, 448, 461, 530, 553, 609, 625, 658, 700, 715, 752], LV = 30;
// inside the game: a field without trees, water or a region, and two rivals in it
const FIELD = `(function () { const B = BR, M = B.map; B.ship.t = B.ship.T; B.tr.forEach(function (t, i) { t.sky = 0; if (i > 2) t.alive = false; }); B.self.x = B.self.y = 300; B.self.hp = B.self.mhp = 1e9; B.zone.state = 'calm'; B.zone.left = B.zone.len = 1e9; B.zone.r = 2e4; B.plan.wx = [];
  let best = null, bd = -1; for (let y = 1500; y < 6500; y += 160) for (let x = 1500; x < 6500; x += 160) { let n = 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (islFree(M, x + i * 40, y + j * 40) && !rgAt(M, x + i * 40, y + j * 40) && islTerAt(M, x + i * 40, y + j * 40) > 2) n++; if (n > bd) { bd = n; best = [x, y]; } } globalThis.FLD = best;
  globalThis.SAID = {}; const say = abSay; abSay = function (B, o, P, big) { const A = abOf(P), was = P.abT; say(B, o, P, big); if (A && P.abT !== was) SAID[A.k] = (SAID[A.k] || 0) + 1; };
  globalThis.DUEL = function (a, b, off, L, seed) { RS = seed; B.wilds.length = B.proj.length = B.gz.length = B.loot.length = 0; [[B.tr[1], a, -1], [B.tr[2], b, 1]].forEach(function (q) { const t = q[0]; Object.assign(t, { alive: true, room: null, ride: null, hp: 1e6, mhp: 1e6, x: FLD[0] + q[2] * 90, y: FLD[1], pen: [], act: 0, bag: {}, sendT: 0, shieldT: 0, tier: 2, agg: 1, fightT: -1e9, pvpT: -1e9, stagT: 0, rollT: 0, hurtBy: {}, dotBy: {}, mc: null, foe: null, aimAt: null, smk: -99 }); t.party = [brMon(q[1], L, t.x, t.y)]; t.poke = t.party[0]; t.pref = brPref(t.poke); }); if (off) B.tr[1].poke.noAb = 1; B.t += 2000; B.all.length = 0; B.tr.forEach(function (t) { if (t.alive) B.all.push(t); }); };
  globalThis.RING = function () { const X = B.tr[1], Y = B.tr[2]; [X, Y].forEach(function (t) { const d = Math.hypot(t.x - FLD[0], t.y - FLD[1]); if (d > 220) { t.x = FLD[0] + (t.x - FLD[0]) * 220 / d; t.y = FLD[1] + (t.y - FLD[1]) * 220 / d; } t.hp = t.mhp; t.shieldT = 0; }); B.wilds.length = 0; B.self.x = B.self.y = 300; return X.poke.hp <= 0 ? 2 : Y.poke.hp <= 0 ? 1 : 0; };
  return bd; })()`;
function arena(wx, rg) { // a game with the field ready: { fight(a, b, off, seed) -> did a win?, said(k), kinds }
  const g = load(); let now = 0; g.ctx.RULE = {}; g.run('globalThis.RS = 7; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; }; globalThis.NOIN = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }; brSeedQ = 7; brRuleQ = {}; brStart(); brPickStarter(BR, 0);');
  const step = function (n) { for (let i = 0; i < n; i++) { now += 1000 / 60; g.setNow(now); g.run('BR.zoom = brZoom(BR.zk); brStep(BR, NOIN);'); } }; step(3); const room = g.run(FIELD); if (room < 100) throw new Error('no open field: ' + room); if (wx) g.run('wxHere = function () { return ' + wx + '; }'); if (rg) g.run('rgAt = function () { return ' + rg + '; }');
  const by = {}, ab = JSON.parse(g.run('JSON.stringify(AB_OF)')), sum = JSON.parse(g.run('JSON.stringify(Object.keys(AB_OF).reduce(function (o, d) { o[d] = BYDEX[d].st.reduce(function (a, b) { return a + b; }, 0); return o; }, {}))'));
  for (const d in ab) (by[ab[d].k] = by[ab[d].k] || []).push(+d); for (const k in by) by[k].sort(function (a, b) { return Math.abs(sum[a] - 500) - Math.abs(sum[b] - 500); }); // (those as strong as most others first: a duel nobody can lose says nothing)
  return { g: g, by: by, ab: ab, said: function (k) { return g.run('(function (k) { const n = SAID[k] || 0; SAID[k] = 0; return n; })("' + k + '")'); },
    fight: function (a, i, off) { g.run('DUEL(' + a + ', ' + POOL[(i * 7 + 3) % POOL.length] + ', ' + (off ? 1 : 0) + ', ' + LV + ', ' + (1000 + i * 77) + ')'); let r = 0; for (let k = 0; k < 150 && !r; k++) { step(20); r = g.run('RING()'); } return r === 1 || (!r && !!g.run('BR.tr[1].poke.hp / BR.tr[1].poke.mhp > BR.tr[2].poke.hp / BR.tr[2].poke.mhp')); } };
}
module.exports = { arena: arena };

if (require.main === module) {
  const a = process.argv.slice(2), sh = a.indexOf('--part'), part = sh >= 0 ? +a.splice(sh, 2)[1] : -1, N = +a[0] || 100, only = a[1] ? a[1].split(',').map(Number) : null;
  if (part < 0 && !only) { const cp = require('child_process'); console.log('ability       kinds       with  without  points  said'); [0, 1, 2, 3].forEach(function (p) { cp.spawn(process.execPath, [__filename, String(N), '--part', String(p)], { stdio: 'inherit' }); }); }
  else { const T = arena(+process.env.WX || 0, +process.env.RG || 0), jobs = only ? only.map(function (d) { return [T.ab[d].k, d, d]; }) : Object.keys(T.by).map(function (k) { return [k, T.by[k][0], T.by[k][1] || T.by[k][0]]; }).filter(function (j, i) { return i % 4 === part; });
    jobs.forEach(function (j) { const w = [0, 0]; let said = 0; for (let i = 0; i < N; i++) for (let off = 0; off < 2; off++) { if (T.fight(i % 2 ? j[2] : j[1], i, off)) w[off]++; if (!off) said += T.said(j[0]); else T.said(j[0]); }
      console.log(j[0].padEnd(12), String(j[1]).padStart(4), String(j[2]).padStart(5), (w[0] / N * 100).toFixed(0).padStart(9) + '%', (w[1] / N * 100).toFixed(0).padStart(6) + '%', ((w[0] - w[1]) / N * 100).toFixed(0).padStart(6), (said / N).toFixed(1).padStart(7)); }); }
}

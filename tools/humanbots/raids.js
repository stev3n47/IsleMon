// How hard should each raid hit? A stand-in player with three wild Pokémon at the middle level fights each raid over and over, and what the raid's
// attacks are multiplied by goes up a little after a win and down a little after a loss, until the stand-in wins as often as it should: three fights of
// four, and six of ten against one that Mega Evolves. The result belongs in BR_LGD and BR_MGD (js/royale/mega.js).
//
//   node tools/humanbots/raids.js              all of them (since 2.40.0 with those of the regions), in four parts at once, a minute
//   node tools/humanbots/raids.js 150 384      only these numbers
//   SECS=150 node tools/humanbots/raids.js     longer, for a steadier number
//   SKILL=0.9 node tools/humanbots/raids.js    how many of the marks it gets out of (0.65: two of three)
//
// The stand-in keeps its distance, strikes every quarter to half a second when a move is ready, sees a mark after a quarter of a second, walks out of it
// and rolls at the last moment. Now and then it rolls while the raid winds up an ordinary move. It switches when a Pokémon faints and uses no items.
'use strict';
const path = require('path'), cp = require('child_process'), load = require(path.join(__dirname, '..', '..', 'tests', 'load.js')).load;
const args = process.argv.slice(2), part = args[0] === '--part' ? JSON.parse(args[1]) : null;

// ----- one part: these raids, for so many seconds -----
const SETUP = `globalThis.I0 = function (o) { return Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {}); }; brSeedQ = 8; brRuleQ = {}; brStart(); brPickStarter(BR, 1);`;
const HEARTS = process.env.HEARTS || '2, 1, 1'; // (since 2.44.0) how attached its three are: what a team has by then
const FIELD = `(function () { const B = BR; for (const t of B.tr) if (t.sky) brLand(B, t); B.ph = 'play';
  { const o = B.tr.find(function (t) { return t !== B.self; }); B.tr = [B.self, o]; B.others = [o]; o.x = o.y = 300; o.holdT = 1e9; B.loot.length = 0; brPickup = function () {}; } brWildSpawn = function () { return null; }; brSeen = function () { return true; };
  const clear = function (x, y) { for (let i = -240; i <= 240; i += 16) for (let j = -120; j <= 120; j += 16) if (!islFree(B.map, x + i, y + j) || islTerAt(B.map, x + i, y + j) === TT.SHAL) return false; return true; };
  let sp = null; while (!sp) { const x = 900 + Math.random() * (ISL_W - 1800), y = 900 + Math.random() * (ISL_W - 1800); if (clear(x, y)) sp = { x: x, y: y }; }
  const pool = []; for (const h in BR_HAB) if (h !== 'water') BR_HAB[h].forEach(function (e) { pool.push(e[0]); });
  globalThis.RAID = function (d, L) { const s = B.self, Z = B.zone, o = B.others[0], D = d > MGA ? d - MGA : d; B.t0 = B.t; Z.state = 'calm'; Z.closing = false; Z.left = Z.len = 1e9; Z.r = Z.targetR = Z.sr = 6000; B.wilds.length = B.proj.length = 0; B.all = [s]; B.gz = []; B.txt = []; B.feed = []; B.learn = null; B.mnts = []; B.plan.raid = { d: d, x: sp.x, y: sp.y }; o.x = o.y = 300;
    s.party = [0, 1, 2].map(function () { return brMon(brWildForm(pool[Math.floor(Math.random() * pool.length)], L), L, sp.x - 110, sp.y + 2); }); s.pen = []; [${HEARTS}].forEach(function (h, i) { bdJoin(s.party[i], h); }); s.act = 0; s.poke = s.party[0]; s.pref = brPref(s.poke); s.x = sp.x - 130; s.y = sp.y; s.hp = s.mhp; s.stagT = s.rollT = s.rollCd = s.shieldT = s.sky = s.z = 0; s.alive = true; s.room = s.ride = null; s.landT = -1e9; s.bag = { poke: 0 }; s.pcCd = 1e9;
    const w = brWild(B, D, L + 5 - (BR_MGLV[D] || 0), sp.x + 110, sp.y, true); B.raid = w; w.calmT = B.t; w.poke.mv = brRaidMv(B, w.poke); if (d > MGA) { w.mgW = 1; w.pref = brPref(w.poke); } w.foe = s; globalThis.Q = { w: w, k: 0, h: 0 }; };
  globalThis.STEP = function () { const s = B.self, w = Q.w, A = s.poke, D = w.poke, I = {}; B.camX = s.x; B.camY = s.y;
    if (!A || A.hp <= 0) { const j = s.party.findIndex(function (p) { return p.hp > 0; }); if (j < 0) return -1; brSwap(B, s, j, true); }
    else { const dx = D.x - A.x, dy = D.y - A.y, d = Math.hypot(dx, dy) || 1, want = brPref(A), S = sgNow(w); if (d > want) { I.mx = dx / d; I.my = dy / d; } else if (d < want - 70) { I.mx = -dx / d; I.my = -dy / d; }
      if (S !== Q.S) { Q.S = S; Q.wait = Math.random() < SKILL; } const F = S && sgFlee(S, A.x, A.y); if (!F) Q.n = 0; else { if (!Q.n) Q.see = Math.random() < SKILL; Q.n = (Q.n || 0) + 1; if (Q.n > 15 && Q.see) { if (F[2] < 7) I.roll = true; if (F[2] < 7 || !F[3]) { I.mx = F[0]; I.my = F[1]; } } }
      if (!(S && S.s === 'stance' && !S.by && Q.wait) && !A.cast && !A.act && A.gcd <= 0) { if (!(Q.h > 0)) Q.h = 14 + Math.floor(Math.random() * 18); if (--Q.h <= 0) brBotFight(B, s, w); } else Q.h = 0; if (D.cast && Math.random() < 0.02) I.roll = true; }
    brStep(B, I0(I)); Q.k++; if (w.downed || D.hp <= 0 || !w.alive) return 1; if (!s.alive || s.party.every(function (p) { return p.hp <= 0; })) return -1; return Q.k > 60 * 120 ? 0 : null; };
  globalThis.HARD = function (d, v) { const T = d > MGA ? BR_MGD : BR_LGD, k = d > MGA ? d - MGA : d; if (v) T[k] = v; return T[k]; }; })();`;
function play(who, secs, seed) {
  const g = load(); let now = 0; const run = function (n, code) { now += n * 1000 / 60; g.setNow(now); return g.run(code); };
  g.run('globalThis.SKILL = ' + (+process.env.SKILL || 0.65) + '; globalThis.RS = ' + (seed * 7919 + 13) + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };');
  g.run(SETUP); while (g.run('BR.self.sky ? 1 : 0')) run(1, 'BR.zoom = brZoom(BR.zk); brStep(BR, I0({ roll: BR.t > 40 }));'); g.run(FIELD);
  const MGA = g.run('MGA'), M = {}, log = {}, t0 = Date.now(), LV = [12, 16, 20, 23];
  for (let i = 0; Date.now() - t0 < secs * 1000; i++) {
    const n = Math.floor(i / who.length), d = who[i % who.length], L = log[d] || (log[d] = []); if (!M[d]) M[d] = g.run('HARD(' + d + ')'); g.run('HARD(' + d + ', ' + M[d] + '); RAID(' + d + ', ' + LV[n % 4] + ');');
    let r = null; while (r === null) r = run(60, '(function () { let r = null; for (let i = 0; i < 60 && r === null; i++) r = STEP(); return r; })()');
    const p = d > MGA ? 0.6 : 0.75, step = n < 8 ? 0.2 : 0.1; if (n >= 8) L.push([Math.log(M[d]), r === 1 ? 1 : 0, g.run('Q.k') / 60]); M[d] *= Math.exp(r === 1 ? step * (1 - p) : -step * p);
  }
  const o = {}; for (const d in log) { const L = log[d], n = L.length || 1; o[d] = [g.run('monOf(' + d + ').name'), Math.exp(L.reduce(function (a, e) { return a + e[0]; }, 0) / n), L.reduce(function (a, e) { return a + e[1]; }, 0) / n, L.length, L.reduce(function (a, e) { return a + e[2]; }, 0) / n]; } return o;
}

if (part) { process.stdout.write(JSON.stringify(play(part.who, part.secs, part.seed))); process.exit(0); }
const g = load(), MGA = g.run('MGA'), all = g.run('BR_LEGEND.concat(Object.keys(BR_MEGA).map(function (d) { return MGA + +d; }), MP.reduce(function (a, P) { return a.concat((P.raids || []).filter(function (d) { return d < MGA && BR_LEGEND.indexOf(d) < 0 && a.indexOf(d) < 0; })); }, []))'), ask = args.map(Number), now = {};
const who = all.filter(function (d) { return !ask.length || ask.indexOf(d % MGA) >= 0; }), parts = [[], [], [], []]; who.forEach(function (d, i) { parts[i % 4].push(d); now[d] = g.run('(' + d + ' > MGA ? BR_MGD : BR_LGD)[' + d % MGA + ']'); });
parts.forEach(function (w, i) { if (!w.length) return; let out = ''; const c = cp.spawn(process.execPath, [__filename, '--part', JSON.stringify({ who: w, secs: +process.env.SECS || 55, seed: Date.now() % 1000 + i })], { stdio: ['ignore', 'pipe', 'inherit'] }); c.stdout.on('data', function (b) { out += b; });
  c.on('close', function () { const o = JSON.parse(out); for (const d in o) console.log(o[d][0].padEnd(18) + 'is ' + String(now[d]).padEnd(6) + 'should be ' + o[d][1].toFixed(2) + '   (won ' + Math.round(o[d][2] * 100) + '% of the last ' + o[d][3] + ', ' + Math.round(o[d][4]) + ' s each)'); }); });

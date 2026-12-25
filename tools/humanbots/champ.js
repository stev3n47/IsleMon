// How hard is a Champion (since 2.32.0)? A stand-in player with three wild Pokémon at the middle level steps into the ring and fights all four, the star last, with one Hyper Potion to spend.
// The numbers to turn: CM_WHO's d, CM_HP and CM_LV (js/royale/champ.js).
//
//   node tools/humanbots/champ.js            all three, three at once, about a minute
//   SECS=100 node tools/humanbots/champ.js   longer, for surer numbers
//
// The stand-in plays as in rocket.js: it keeps its distance, strikes every quarter to half a second when a move is ready, now and then rolls, switches when a Pokémon faints, and stays in the ring.
// It should win about every second time (four to six in ten): a team of three that is no better than the others' has an even chance, and whoever has caught good ones and healed first a better one.
'use strict';
const path = require('path'), cp = require('child_process'), load = require(path.join(__dirname, '..', '..', 'tests', 'load.js')).load;
const LV = [22, 27, 32, 37], part = process.argv[2] === '--part' ? JSON.parse(process.argv[3]) : null;
const SETUP = `globalThis.I0 = function (o) { return Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {}); }; brSeedQ = 9; brRuleQ = {}; brStart(); brPickStarter(BR, 1);`;
const FIELD = `(function () { const B = BR; for (const t of B.tr) if (t.sky) brLand(B, t); B.ph = 'play';
  { const o = B.tr.find(function (t) { return t !== B.self; }); B.tr = [B.self, o]; B.others = [o]; o.x = o.y = 300; o.holdT = 1e9; B.loot.length = 0; brPickup = function () {}; } brWildSpawn = function () { return null; }; brSeen = function () { return true; }; gyWant = rkWant = cmWant = function () { return null; };
  const pool = []; for (const h in BR_HAB) if (h !== 'water') BR_HAB[h].forEach(function (e) { pool.push(e[0]); }); const X = B.chp.x, Y = B.chp.y;
  globalThis.FIGHT = function (who, L) { const s = B.self, Z = B.zone, o = B.others[0]; B.t0 = B.t - 57600; Z.sdT = 0; Z.state = 'calm'; Z.closing = false; Z.left = Z.len = 1e9; Z.r = Z.targetR = Z.sr = 1e5; B.wilds.length = B.proj.length = B.loot.length = 0; B.all = [s]; B.gz = []; B.txt = []; B.feed = []; B.learn = null; B.mnts = []; o.x = o.y = 300; B.medLv = L; B.medT = 1e9;
    const W = CM_WHO[who], rest = W.team.slice(0, -1), dex = []; while (dex.length < CM_N - 1) dex.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]); dex.push(W.team[W.team.length - 1]); const K = B.chp, p = K.p; K.who = who; K.st = 'on'; K.t = K.t0 = B.t - 1000; K.end = 1e12; K.lv = 0; K.got = false; K.off = -1e9; K.L = []; p.L = W; p.dex = dex; p.n = 0; p.st = 'idle'; p.no = 0; p.w = null; p.hurt = {}; delete s.cmHas; delete s.champ;
    s.party = [0, 1, 2].map(function () { return brMon(brWildForm(pool[Math.floor(Math.random() * pool.length)], L), L, X, Y + 60); }); s.pen = []; s.act = 0; s.poke = s.party[0]; s.pref = brPref(s.poke); s.x = X; s.y = Y + 60; s.hp = s.mhp; s.stagT = s.rollT = s.rollCd = s.shieldT = s.sky = s.z = 0; s.alive = true; s.room = null; s.ride = null; s.landT = -1e9; s.bag = { poke: 0 }; s.pcCd = 1e9; globalThis.Q = { k: 0, h: 0, pot: 1, low: 0, out: 0 }; };
  globalThis.STEP = function () { const s = B.self, K = B.chp, p = K.p, I = {}, A = s.poke; B.camX = s.x; B.camY = s.y; const w = p.w && p.w.alive ? p.w : null, D = w ? w.poke : null;
    if (!A || A.hp <= 0) { const j = s.party.findIndex(function (p) { return p.hp > 0; }); if (j < 0) return -1; brSwap(B, s, j, true); }
    else if (D) { const dx = D.x - A.x, dy = D.y - A.y, d = Math.hypot(dx, dy) || 1, want = Math.min(170, brPref(A)); if (d > want) { I.mx = dx / d; I.my = dy / d; } else if (d < want - 60) { I.mx = -dx / d; I.my = -dy / d; } else { I.mx = -dy / d * (Q.k % 240 < 120 ? 1 : -1); I.my = dx / d * (Q.k % 240 < 120 ? 1 : -1); }
      if (Q.pot && p.n >= 1 && A.hp < A.mhp * 0.35) { Q.pot = 0; A.hp = Math.min(A.mhp, A.hp + Math.round(A.mhp * 0.8)); }
      if (!A.cast && !A.act && A.gcd <= 0) { if (!(Q.h > 0)) Q.h = 14 + Math.floor(Math.random() * 18); if (--Q.h <= 0) brBotFight(B, s, w); } if (D.cast && Math.random() < 0.02) I.roll = true; }
    else { const dx = K.x - s.x, dy = K.y + 50 - s.y, d = Math.hypot(dx, dy) || 1; if (d > 30) { I.mx = dx / d; I.my = dy / d; } }
    if (!cmIn(K, s.x + (I.mx || 0) * 20, s.y + (I.my || 0) * 20, -14)) { const dx = K.x - s.x, dy = K.y - s.y, d = Math.hypot(dx, dy) || 1; I.mx = dx / d; I.my = dy / d; } if (!cmIn(K, s.x, s.y, 16)) Q.out++;
    brStep(B, I0(I)); Q.k++; Q.n = p.n; if (K.st === 'won') return 1; if (!s.alive || s.party.every(function (p) { return p.hp <= 0; })) return -1; return Q.k > 60 * 240 ? 0 : null; }; })();`;
function play(who, secs, seed) {
  const g = load(); let now = 0; const run = function (n, code) { now += n * 1000 / 60; g.setNow(now); return g.run(code); };
  g.run('globalThis.RS = ' + (seed * 7919 + 13) + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };');
  g.run(SETUP); while (g.run('BR.self.sky ? 1 : 0')) run(1, 'BR.zoom = brZoom(BR.zk); brStep(BR, I0({ roll: BR.t > 40 }));'); g.run(FIELD); const log = {}, t0 = Date.now();
  for (let i = 0; Date.now() - t0 < secs * 1000; i++) { const n = Math.floor(i / who.length), k = who[i % who.length], L = log[k] || (log[k] = []); g.run('FIGHT(' + k + ', ' + LV[n % 4] + ');'); let r = null; while (r === null) r = run(60, '(function () { let r = null; for (let i = 0; i < 60 && r === null; i++) r = STEP(); return r; })()'); L.push([r === 1 ? 1 : 0, g.run('Q.k') / 60, LV[n % 4], r === 0 ? 1 : 0, g.run('Q.n'), g.run('Q.out') / 60]); }
  return log; }
if (part) { process.stdout.write(JSON.stringify(play(part.who, part.secs, part.seed))); process.exit(0); }
const sum = {}; let left = 0; [[0], [1], [2]].forEach(function (w, i) { left++; let out = ''; const c = cp.spawn(process.execPath, [__filename, '--part', JSON.stringify({ who: w, secs: +process.env.SECS || 50, seed: Date.now() % 1000 + i })], { stdio: ['ignore', 'pipe', 'inherit'] }); c.stdout.on('data', function (b) { out += b; });
  c.on('close', function () { const o = JSON.parse(out); for (const k in o) sum[k] = (sum[k] || []).concat(o[k]); if (--left) return; for (const k in sum) { const L = sum[k], av = function (f, q) { const Z = q ? L.filter(q) : L; return Z.reduce(function (a, e) { return a + f(e); }, 0) / (Z.length || 1); }; console.log(['Vela', 'Orrin', 'Selka'][k].padEnd(7) + 'won ' + Math.round(av(function (e) { return e[0]; }) * 100) + '% of ' + L.length + ' (at levels ' + LV.join(', ') + ': ' + LV.map(function (l) { return Math.round(100 * av(function (e) { return e[0]; }, function (e) { return e[2] === l; })); }).join(', ') + '), ' + Math.round(av(function (e) { return e[1]; })) + ' s; beaten when it lost: ' + av(function (e) { return e[4]; }, function (e) { return !e[0]; }).toFixed(1) + (av(function (e) { return e[3]; }) ? ', undecided ' + Math.round(100 * av(function (e) { return e[3]; })) + '%' : '')); } }); });

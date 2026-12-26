// How hard should each Gym Leader hit? A stand-in player with three wild Pokémon at the middle level takes each Leader on over and over, and how hard the Leader's
// Pokémon hit goes up a little after a win and down a little after a loss, until the stand-in wins six fights in ten. The result belongs in GY_LEAD's d (js/royale/gyms.js),
// or in that of the region's own Leaders (gyms in js/royale/map_<region>.js).
//
//   node tools/humanbots/gyms.js              all 11, in four parts at once, a minute
//   node tools/humanbots/gyms.js 1 8          only these (their place in GY_LEAD)
//   MAP=johto node tools/humanbots/gyms.js    those of a region (since 2.41.0)
//   SECS=200 node tools/humanbots/gyms.js     longer than 52 seconds, for surer numbers
//   FIX=1 node tools/humanbots/gyms.js        as they are now: how often it wins, how long a fight takes, and what it earns
//
// The stand-in keeps its distance, strikes every quarter to half a second when a move is ready, now and then rolls while they wind up, switches when a Pokémon faints, and uses no items.
'use strict';
const path = require('path'), cp = require('child_process'), load = require(path.join(__dirname, '..', '..', 'tests', 'load.js')).load;
const args = process.argv.slice(2), part = args[0] === '--part' ? JSON.parse(args[1]) : null, FIX = !!process.env.FIX, MAP = process.env.MAP || '', LEAD = `gyWho({ mp: '${MAP}' })`;

const SETUP = `globalThis.I0 = function (o) { return Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {}); }; brSeedQ = 8; brRuleQ = ${JSON.stringify(MAP ? { map: MAP } : {})}; brStart(); brPickStarter(BR, 1);`;
const HEARTS = process.env.HEARTS || '2, 1, 1'; // (since 2.44.0) how attached its three are: what a team has by then
const FIELD = `(function () { const B = BR; for (const t of B.tr) if (t.sky) brLand(B, t); B.ph = 'play';
  { const o = B.tr.find(function (t) { return t !== B.self; }); B.tr = [B.self, o]; B.others = [o]; o.x = o.y = 300; o.holdT = 1e9; B.loot.length = 0; brPickup = function () {}; } brWildSpawn = function () { return null; }; brSeen = function () { return true; }; gyWant = function () { return null; };
  const pool = []; for (const h in BR_HAB) if (h !== 'water') BR_HAB[h].forEach(function (e) { pool.push(e[0]); }); const G = B.gyms[0]; B.gyms = [G];
  globalThis.GYM = function (k, L) { const s = B.self, Z = B.zone, o = B.others[0], X = gyWho(B.map)[k], R = G.R; B.t0 = B.t; Z.state = 'calm'; Z.closing = false; Z.left = Z.len = 1e9; Z.r = Z.targetR = Z.sr = 1e5; B.wilds.length = B.proj.length = B.loot.length = 0; B.all = [s]; B.gz = []; B.txt = []; B.feed = []; B.learn = null; B.mnts = []; o.x = o.y = 300; B.medLv = L; B.medT = 1e9;
    const rest = X.team.slice(1); G.L = X; G.dex = []; for (let i = 0; i < GY_N - 1; i++) G.dex.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]); G.dex.push(X.team[0]); G.st = 'idle'; G.t = B.t; G.n = 0; G.w = null; G.items = {};
    s.party = [0, 1, 2].map(function () { return brMon(brWildForm(pool[Math.floor(Math.random() * pool.length)], L), L, G.x, G.ay1 - 20); }); s.pen = []; [${HEARTS}].forEach(function (h, i) { bdJoin(s.party[i], h); }); s.act = 0; s.poke = s.party[0]; s.pref = brPref(s.poke); s.x = G.x - 10; s.y = G.ay1 - 16; s.hp = s.mhp; s.stagT = s.rollT = s.rollCd = s.shieldT = s.sky = s.z = 0; s.alive = true; s.room = R; s.ride = null; s.landT = -1e9; s.bag = { poke: 0 }; s.pcCd = 1e9; globalThis.Q = { k: 0, h: 0 }; };
  globalThis.STEP = function () { const s = B.self, w = G.w, A = s.poke, D = w && w.alive ? w.poke : null, I = {}, R = G.R; B.camX = s.x; B.camY = s.y;
    if (!A || A.hp <= 0) { const j = s.party.findIndex(function (p) { return p.hp > 0; }); if (j < 0) return -1; brSwap(B, s, j, true); }
    else if (D) { const dx = D.x - A.x, dy = D.y - A.y, d = Math.hypot(dx, dy) || 1, want = Math.min(170, brPref(A)); if (d > want) { I.mx = dx / d; I.my = dy / d; } else if (d < want - 60) { I.mx = -dx / d; I.my = -dy / d; } else { I.mx = -dy / d * (Q.k % 240 < 120 ? 1 : -1); I.my = dx / d * (Q.k % 240 < 120 ? 1 : -1); } if (s.y > R.fy1 - 26 && I.my > 0) I.my = -0.2;
      if (!A.cast && !A.act && A.gcd <= 0) { if (!(Q.h > 0)) Q.h = 14 + Math.floor(Math.random() * 18); if (--Q.h <= 0) brBotFight(B, s, w); } if (D.cast && Math.random() < 0.02) I.roll = true; }
    brStep(B, I0(I)); Q.k++; if (G.st === 'won') return 1; if (!s.alive || s.party.every(function (p) { return p.hp <= 0; })) return -1; return Q.k > 60 * 180 ? 0 : null; };
  globalThis.HARD = function (k, v) { const X = gyWho(BR.map)[k]; if (v) X.d = v; return X.d; }; })();`;
function play(who, secs, seed) {
  const g = load(); let now = 0; const run = function (n, code) { now += n * 1000 / 60; g.setNow(now); return g.run(code); };
  g.run('globalThis.RS = ' + (seed * 7919 + 13) + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };');
  g.run(SETUP); while (g.run('BR.self.sky ? 1 : 0')) run(1, 'BR.zoom = brZoom(BR.zk); brStep(BR, I0({ roll: BR.t > 40 }));'); g.run(FIELD);
  const M = {}, log = {}, t0 = Date.now(), LV = [8, 12, 17, 23], p = 0.6;
  for (let i = 0; Date.now() - t0 < secs * 1000; i++) {
    const n = Math.floor(i / who.length), k = who[i % who.length], L = log[k] || (log[k] = []); if (!M[k]) M[k] = g.run('HARD(' + k + ')'); g.run('HARD(' + k + ', ' + M[k] + '); GYM(' + k + ', ' + LV[n % 4] + ');');
    let r = null; while (r === null) r = run(60, '(function () { let r = null; for (let i = 0; i < 60 && r === null; i++) r = STEP(); return r; })()');
    if (FIX || n >= 8) L.push([Math.log(M[k]), r === 1 ? 1 : 0, g.run('Q.k'), LV[n % 4], g.run('BR.self.party.reduce(function (a, p) { return Math.max(a, p.lv); }, 0)') - LV[n % 4]]); if (!FIX) M[k] *= Math.exp(r === 1 ? (n < 8 ? 0.2 : 0.1) * (1 - p) : -(n < 8 ? 0.2 : 0.1) * p);
  }
  const o = {}; for (const k in log) { const L = log[k], n = L.length || 1, av = function (f, q) { const Z = q ? L.filter(q) : L; return Z.reduce(function (a, e) { return a + f(e); }, 0) / (Z.length || 1); }; o[k] = { nm: g.run(LEAD + '[' + k + '].n'), v: Math.exp(av(function (e) { return e[0]; })), won: av(function (e) { return e[1]; }), n: L.length, s: av(function (e) { return e[2] / 60; }), up: av(function (e) { return e[4]; }, function (e) { return e[1]; }), at: LV.map(function (l) { return Math.round(100 * av(function (e) { return e[1]; }, function (e) { return e[3] === l; })); }) }; } return o;
}

if (part) { process.stdout.write(JSON.stringify(play(part.who, part.secs, part.seed))); process.exit(0); }
const g = load(), ask = args.map(Number), who = g.run(LEAD + '.map(function (L) { return L.k; })').filter(function (k) { return !ask.length || ask.indexOf(k) >= 0; }), parts = [[], [], [], []], now = g.run(LEAD + '.map(function (L) { return L.d; })'); who.forEach(function (k, i) { parts[i % 4].push(k); });
parts.forEach(function (w, i) { if (!w.length) return; let out = ''; const c = cp.spawn(process.execPath, [__filename, '--part', JSON.stringify({ who: w, secs: +process.env.SECS || 52, seed: Date.now() % 1000 + i })], { stdio: ['ignore', 'pipe', 'inherit'] }); c.stdout.on('data', function (b) { out += b; });
  c.on('close', function () { const o = JSON.parse(out); for (const k in o) { const q = o[k]; console.log(q.nm.padEnd(16) + 'is ' + String(now[k]).padEnd(6) + (FIX ? '' : 'should be ' + q.v.toFixed(2) + '   ') + 'won ' + Math.round(q.won * 100) + '% of ' + q.n + ' (at levels 8, 12, 17, 23: ' + q.at.join(', ') + '), ' + Math.round(q.s) + ' s a fight, best up ' + q.up.toFixed(1) + ' levels after a win'); } }); });

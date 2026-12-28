// How hard is a region's final match (since 2.60.0)? A stand-in player with three Pokémon that have won with it walks from the boat into the ring and fights all five, the star last, with what is in its bag.
// The numbers to turn: JN_FOE, JN_LV and JN_BAG (js/royale/journey.js); each Champion's own d (CM_WHO) counts here as well.
//
//   node tools/humanbots/journey.js          all nine, three at once, about a minute
//   SECS=100 node tools/humanbots/journey.js longer, for surer numbers
//   MAP=johto node tools/humanbots/journey.js one region; FOE=45 tries another level for theirs; LOST=2 after two lost tries (two more Hyper Potions)
//
// The stand-in plays as in champ.js: it keeps its distance, strikes every quarter to half a second when a move is ready, now and then rolls, switches when a Pokémon faints, heals when one is low, and stays in the ring.
// It should win about every second time: you try again for as long as you like, and with each lost try there is one more Hyper Potion.
'use strict';
const path = require('path'), cp = require('child_process'), load = require(path.join(__dirname, '..', '..', 'tests', 'load.js')).load;
const part = process.argv[2] === '--part' ? JSON.parse(process.argv[3]) : null, FOE = +process.env.FOE || 0, LOST = +process.env.LOST || 0;
// (whom it brings: three of those people win with, of a middling kind up to a strong one)
const SETUP = `globalThis.I0 = function (o) { return Object.assign({ mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null }, o || {}); }; st.br.n = 5; cryLoad = function () {}; globalThis.POOL = [6, 9, 3, 26, 65, 68, 94, 103, 121, 130, 131, 143, 134, 135, 136, 149, 59, 38, 160, 157, 154, 181, 212, 229, 248, 254, 257, 260, 282, 286, 306, 373, 376, 392, 395, 398, 405, 445, 448, 461, 497, 500, 503, 530, 609, 637, 612, 635, 658, 663, 700, 715, 724, 727, 730, 823, 815, 818, 812, 887, 908, 911, 914, 970, 998].filter(function (d) { return BYDEX[d]; });
  globalThis.GO = function (id, lost) { const T = []; while (T.length < 3) { const d = POOL[Math.floor(Math.random() * POOL.length)]; if (T.indexOf(d) < 0) T.push(d); } st.br.hf = [{ d: 1, p: 1, n: 16, m: 0, t: T.map(function (d) { return [d, 44, 0]; }), k: 1, c: 1, s: 900, w: 0 }]; st.br.jn = jnNew(); if (lost) st.br.jn.r[id] = [lost, 0, 0, 0, lost]; const L = gyWho({ mp: id }).length; if (id === 'kanto') st.br.bg = Array(L).fill(1); else st.br.bm[id] = Array(L).fill(1); BR = null; jnStart(id, T.map(wnBaby)); globalThis.Q = { k: 0, h: 0, out: 0, n: 0, used: 0 }; };
  globalThis.STEP = function () { const B = BR, s = B.self, K = B.chp, p = K.p, I = {}, A = s.poke; B.zoom = B.zk = 1; const w = p.w && p.w.alive ? p.w : null, D = w ? w.poke : null;
    if (!A || A.hp <= 0) { const j = s.party.findIndex(function (P) { return P.hp > 0; }); if (j >= 0) brSwap(B, s, j, true); }
    else if (D) { const dx = D.x - A.x, dy = D.y - A.y, d = Math.hypot(dx, dy) || 1, want = Math.min(170, brPref(A)); if (d > want) { I.mx = dx / d; I.my = dy / d; } else if (d < want - 60) { I.mx = -dx / d; I.my = -dy / d; } else { I.mx = -dy / d * (Q.k % 240 < 120 ? 1 : -1); I.my = dx / d * (Q.k % 240 < 120 ? 1 : -1); }
      if (A.hp < A.mhp * 0.3 && s.bag.hyper > 0 && Q.k - Q.used > 240) { s.bag.hyper--; Q.used = Q.k; A.hp = Math.min(A.mhp, A.hp + 120); } else if (A.hp < A.mhp * 0.3 && s.bag.full > 0 && Q.k - Q.used > 240) { s.bag.full--; Q.used = Q.k; A.hp = A.mhp; }
      if (!A.cast && !A.act && A.gcd <= 0) { if (!(Q.h > 0)) Q.h = 14 + Math.floor(Math.random() * 18); if (--Q.h <= 0) brBotFight(B, s, w); } if (D.cast && Math.random() < 0.02) I.roll = true; }
    else { const dx = K.x - s.x, dy = K.y + 50 - s.y, d = Math.hypot(dx, dy) || 1; if (d > 30) { I.mx = dx / d; I.my = dy / d; } }
    if (B.lg.st === 'fight' && !cmIn(K, s.x + (I.mx || 0) * 20, s.y + (I.my || 0) * 20, -14)) { const dx = K.x - s.x, dy = K.y - s.y, d = Math.hypot(dx, dy) || 1; I.mx = dx / d; I.my = dy / d; }
    brStep(B, I0(I)); Q.k++; Q.n = p.n; if (B.lg.st === 'won') return 1; if (B.lg.st === 'lost') return -1; return Q.k > 60 * 420 ? 0 : null; };`;
function play(ids, secs, seed) {
  const g = load(); let now = 0; const run = function (n, code) { now += n * 1000 / 60; g.setNow(now); return g.run(code); };
  g.run('globalThis.RS = ' + (seed * 7919 + 13) + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };'); g.run(SETUP); if (FOE) g.run('cmLv = function () { return ' + FOE + '; };'); const log = {}, t0 = Date.now();
  for (let i = 0; Date.now() - t0 < secs * 1000; i++) { const id = ids[i % ids.length], L = log[id] || (log[id] = []); g.run('GO(' + JSON.stringify(id) + ', ' + LOST + ')'); let r = null; while (r === null) r = run(60, '(function () { let r = null; for (let i = 0; i < 60 && r === null; i++) r = STEP(); return r; })()'); L.push([r === 1 ? 1 : 0, g.run('Q.k') / 60, g.run('Q.n'), r === 0 ? 1 : 0]); }
  return log; }
if (part) { process.stdout.write(JSON.stringify(play(part.ids, part.secs, part.seed))); process.exit(0); }
const ids = process.env.MAP ? [process.env.MAP] : JSON.parse(load().run('JSON.stringify(jnList().map(function (P) { return P.id; }))')), sum = {}, lanes = [0, 1, 2].map(function (i) { return ids.length < 3 ? ids : ids.filter(function (d, j) { return j % 3 === i; }); }); let left = 3;
lanes.forEach(function (w, i) { let out = ''; const c = cp.spawn(process.execPath, [__filename, '--part', JSON.stringify({ ids: w, secs: +process.env.SECS || 50, seed: Date.now() % 100000 + i * 17 })], { stdio: ['ignore', 'pipe', 'inherit'] }); c.stdout.on('data', function (d) { out += d; });
  c.on('close', function () { const o = JSON.parse(out); for (const k in o) sum[k] = (sum[k] || []).concat(o[k]); if (--left) return; let W = 0, N = 0; ids.forEach(function (k) { const L = sum[k] || [], av = function (f) { return L.reduce(function (a, e) { return a + f(e); }, 0) / (L.length || 1); }; L.forEach(function (e) { W += e[0]; N++; }); console.log(k.padEnd(8) + 'won ' + Math.round(av(function (e) { return e[0]; }) * 100) + '% of ' + L.length + ', ' + Math.round(av(function (e) { return e[1]; })) + ' s, ' + av(function (e) { return e[2]; }).toFixed(1) + ' of theirs down, no end ' + L.filter(function (e) { return e[3]; }).length); }); console.log('all: ' + Math.round(100 * W / N) + '% of ' + N); }); });

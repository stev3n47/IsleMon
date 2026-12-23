// Whole matches in node, played by a stand-in player (player.js).
//
//   node tests/match.js             all of them, four at a time
//   node tests/match.js 8           only the match with this number
//   node tests/match.js 8 --hash    and, every five seconds of play, one number made from everything in it
//
// Each match must run without an error, keep to the rules at every second (watch, below) and end with one winner; and a match number must give the
// same start every time. The random numbers of these runs are fixed, so --hash compares two versions: where the numbers are the same, nothing in the
// match has changed. PAGE=<index.html> picks the other version.
'use strict';
const load = require('./load.js').load, player = require('./player.js');
const MATCHES = { 3: {}, 12: { at: 'land', wild: 'many', diff: 'easy', storm: 'fast' }, 34: { storm: 'fast', bag: 'full' }, 21: { at: 'half', diff: 'hard' }, 5: { at: 'half' }, 77: { at: 'quick' }, 11: { at: 'half', storm: 'fast', diff: 'hard' }, 8: { at: 'final', diff: 'hard' }, 14: { storm: 'fast', team: '2' } };
const ORDER = [3, 12, 34, 14, 21, 5, 77, 11, 8, 'mates', 'sky', 'goals']; // (the long ones first: the first is a match as it usually is, the whole fifteen minutes)
const HUNTS = [5, 8, 21, 77], LONG = 20 * 60; // (seconds: no match may take longer)

// ----- what runs inside the game -----
// a match as it stands before the first step: the same for the same number
const START = `globalThis.START = function (B) { const at = function (o) { return [Math.round(o.x * 100), Math.round(o.y * 100)].join(); }, M = B.map;
  return JSON.stringify({ places: M.towns.map(function (t) { return t.name + ' ' + at(t); }), props: M.props.map(function (p) { return p.k + at(p); }).join(' '), rooms: M.rooms.length, offer: B.offer, ship: [B.ship.x0, B.ship.y0, B.ship.x1, B.ship.y1].map(Math.round),
    trainers: B.others.map(function (t) { return [t.dex, t.party.map(function (p) { return p.dex; }).join('+')].join(' '); }), items: B.loot.map(function (l) { return at(l) + JSON.stringify(l.items || 0); }), wild: B.wilds.map(function (w) { return w.dex + ' ' + at(w); }), rides: B.mnts.map(at), plan: B.plan }); };`;
// everything in a match as one number
const HASH = `globalThis.HASH = function (B) { let h = 2166136261; const mix = function (n) { h ^= n; h = Math.imul(h, 16777619); };
  const add = function (v) { if (typeof v === 'string') { for (let i = 0; i < v.length; i++) mix(v.charCodeAt(i)); return; } v = Math.round((+v || 0) * 1000) | 0; mix(v & 65535); mix(v >>> 16); };
  const all = function (L) { for (const v of L) add(v); };
  all([RS, B.t, B.loot.length, B.proj.length, B.balls.length, B.gz.length, B.zone.state, B.zone.r, B.zone.cx, B.zone.cy, B.feed.length, B.won, B.place]);
  for (const t of B.tr) { all([t.x, t.y, t.hp, t.alive, t.sky, t.kills || 0, t.dir, t.act, !!t.ride, JSON.stringify(t.bag)]);
    for (const p of t.party.concat(t.pen || [])) all([p.dex, p.lv, p.hp, p.xp, p.x, p.y, p.st ? p.st.k : 0, p.mv.join(), p.held || '', p.cds.join()]); }
  for (const w of B.wilds) all([w.dex, w.x, w.y, w.poke.hp, w.alive, w.foe ? B.tr.indexOf(w.foe) : -1]); for (const p of B.proj) all([p.x, p.y]); for (const f of B.feed) add(f.msg);
  return h | 0; };`;
// what must hold at every moment: the list of what does not
const WATCH = `globalThis.WATCH = function (B) { const bad = [], ok = function (yes, what) { if (!yes && bad.length < 5) bad.push(what); }, num = Number.isFinite, inside = function (o, room) { return num(o.x) && num(o.y) && (!!room || (o.x > -200 && o.y > -200 && o.x < BR_MAP_W + 200 && o.y < BR_MAP_H + 200)); }; // (rooms lie beside the island)
  const poke = function (p, who, room) { ok(p.hp >= 0 && p.hp <= p.mhp && num(p.hp), who + ': HP ' + p.hp + ' of ' + p.mhp); ok(p.lv >= 1 && p.lv <= 100, who + ': level ' + p.lv); ok(p.mv.length <= 4 && new Set(p.mv).size === p.mv.length && p.mv.every(function (m) { return !!BRM[m]; }), who + ': moves ' + p.mv); ok(inside(p, room), who + ' is at ' + p.x + ', ' + p.y); };
  for (const t of B.tr) { const who = brName(t) + ' (' + B.tr.indexOf(t) + ')'; ok(inside(t, t.room), who + ' is at ' + t.x + ', ' + t.y); ok(num(t.hp) && t.hp <= 100 && (t.alive ? t.hp > 0 : true), who + ': HP ' + t.hp + (t.alive ? ', standing' : ', out')); ok(t.party.length <= BR_PARTY && (t.pen || []).length <= BR_PEN, who + ' has ' + t.party.length + ' and ' + (t.pen || []).length);
    ok(Object.values(t.bag).every(function (n) { return num(n) && n >= 0; }), who + "'s bag " + JSON.stringify(t.bag)); if (t.alive) for (const p of t.party) poke(p, who + "'s " + p.m.name, t.room || p !== t.poke); } // (one in its ball keeps the place it was last at)
  for (const w of B.wilds) if (w.alive) poke(w.poke, 'a wild ' + w.poke.m.name);
  ok(B.wilds.length < 320 && B.proj.length < 400 && B.loot.length < 900 && B.txt.length < 400, 'too much: ' + [B.wilds.length, B.proj.length, B.loot.length, B.txt.length]); ok(num(B.zone.r) && num(B.zone.cx) && num(B.zone.cy), 'the circle: ' + [B.zone.cx, B.zone.cy, B.zone.r]);
  if (B.rule.team) for (const t of B.tr) { const m = brMate(B, t); ok(m && m !== t && m.tm === t.tm && !(t.hurtBy && t.hurtBy[brIx(B, m)] > 0), brName(t) + ' was hurt by a partner'); } if (B.won) ok(B.wonSelf === !!(B.winner && brOwn(B.winner, B.self)) && (!B.wonSelf || B.place === 1), 'whose win it is: ' + [B.wonSelf, B.place]);
  return bad; };`;

function start(seed, rule, rs) {
  const g = load(); g.ctx.RULE = rule;
  g.run('globalThis.RS = ' + rs + '; Math.random = function () { RS = (RS * 16807) % 2147483647; return (RS - 1) / 2147483646; };');
  g.run(START + HASH + WATCH + 'brSeedQ = ' + seed + '; brRuleQ = Object.assign({}, globalThis.RULE); brStart();');
  return g;
}
function play(seed, hash) {
  const rule = MATCHES[seed] || {}, bad = [], t0 = Date.now();
  // the same number, other random numbers: the same match. (The one that is played comes last: Math is one for both, and so is its random())
  const b = JSON.parse(start(seed, rule, 99991).run('START(BR)')), g = start(seed, rule, seed * 7919 + 13), a = JSON.parse(g.run('START(BR)'));
  Object.keys(a).forEach(function (k) { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) bad.push('at the start, ' + k + ' is not the same for the same number'); });
  g.run(player(seed * 31 + 5, HUNTS.indexOf(seed) >= 0, 300 + (seed % 5) * 200) + 'brPickStarter(BR, ' + (seed % 6) + ');');
  let now = 0, i = 0, left = 24, won = 0;
  for (i = 1; i <= LONG * 60 && !won; i++) {
    now += 1000 / 60; g.setNow(now);
    try { g.run('BR.zoom = brZoom(BR.zk); brStep(BR, PLAY(BR));'); } catch (e) { bad.push('at ' + (i / 60).toFixed(1) + ' s: ' + String(e.stack).split('\n').slice(0, 4).join(' | ')); break; }
    if (i % 60) continue;
    if (hash && i % 300 === 0) console.log(i / 60 + ' s  ' + g.run('HASH(BR)'));
    g.run('WATCH(BR)').forEach(function (w) { if (bad.length < 12) bad.push('at ' + i / 60 + ' s: ' + w); });
    const n = g.run('BR.tr.filter(function (t) { return t.alive; }).length'); if (n > left) bad.push('at ' + i / 60 + ' s: ' + n + ' trainers are in, and there were ' + left); left = n; won = g.run('BR.won ? 1 : 0');
  }
  if (!won && !bad.length) bad.push('no winner after ' + LONG / 60 + ' minutes, ' + left + ' are still in');
  const r = JSON.parse(g.run('JSON.stringify({ who: BR.winner ? brName(BR.winner) : "nobody", place: BR.place, kos: BR.self.kills || 0, caught: BR.self.caught || 0, team: BR.self.party.map(function (p) { return p.m.name + " " + p.lv; }) })'));
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'match ' + seed + ' ' + JSON.stringify(rule) + ': ' + (i / 3600).toFixed(1) + ' minutes, won by ' + r.who + '; the player: place ' + r.place + ', ' + r.kos + ' KOs, ' + r.caught + ' caught, ' + r.team.join(', ') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)');
  bad.forEach(function (w) { console.log('     ' + w); });
  return !bad.length;
}

// two partners and a rival in a row: every move there is goes at the partner, who must not feel it, and most reach the rival behind. Then the player
// goes down, the partner wins, and it is a win for both
const LINE = `rnXp = function () {}; /* (the two are held still by being 'another machine's', and there is none to send experience to) */ globalThis.LINE = function (B, id) { const L = B.nt.slice(0, 3), s = L[0], m = L[1], f = L[2], P = s.poke, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }; let felt = '', reach = 0; B.proj.length = B.gz.length = B.loot.length = 0; for (const w of B.wilds) w.alive = false; B.nt[3].alive = false;
  L.forEach(function (t, i) { t.sky = 0; t.alive = true; t.hp = t.mhp || 100; t.shieldT = 0; t.room = null; t.party.length = 1; const Q = t.poke = t.party[0]; Q.hp = Q.mhp; Q.st = Q.act = Q.cast = null; Q.conf = 0; Q.lv = 50; t.net = i > 0; });
  const row = function () { L.forEach(function (t, i) { if (!i && P.act) return; t.x = LAWN.x + [0, 60, 84][i]; t.y = LAWN.y; t.poke.x = t.x + (i ? 2 : 14); t.poke.y = t.y + 4; }); }, sore = function (t) { return t.hp < (t.mhp || 100) || t.poke.hp < t.poke.mhp || !!t.poke.st || t.poke.conf > 0; };
  row(); P.mv = [id]; P.own = [1]; P.cds = [0]; brCast(B, s, 0, m.x, m.y - 6); for (let i = 0; i < 150; i++) { row(); brStep(B, I); if (sore(m)) felt = id; if (sore(f)) reach = 1; } return [felt, reach]; };
globalThis.LAWN = (function () { const M = BR.map; for (let k = 0; k < 40000; k++) { const x = 2000 + Math.random() * (ISL_W - 4000), y = 2000 + Math.random() * (ISL_W - 4000); let ok = true; for (let a = -60; a <= 160 && ok; a += 20) for (let b = -50; b <= 50 && ok; b += 20) ok = brOpen(M, x + a, y + b); if (ok) return { x: x, y: y }; } })();`;
function mates() {
  const t0 = Date.now(), bad = [], g = start(7, { at: 'final', team: '2', storm: 'off', wild: 'none', foes: 3 }, 4242); g.run('brPickStarter(BR, 0); BR.zoom = brZoom(BR.zk);' + LINE); let reach = 0; const ids = g.run('Object.keys(BRM)');
  ids.forEach(function (id) { const r = g.run('LINE(BR, ' + JSON.stringify(id) + ')'); reach += r[1]; if (r[0] !== '') bad.push('a partner feels ' + g.run('BRM[' + JSON.stringify(id) + '].n')); }); if (reach < ids.length * 0.8) bad.push('only ' + reach + ' of ' + ids.length + ' moves reach a rival');
  const end = JSON.parse(g.run('(function () { const B = BR, s = B.self, m = B.nt[1], f = B.nt[2], I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }; B.won = false; B.rule = { team: "2" }; s.poke.hp = 0; s.hp = 0; s.alive = false; s.outAt = B.t; brGone(B, s, f); brStep(B, I); const mid = [!!B.won, B.place, st.br.t.n, st.br.t.w, B.spec === m]; f.alive = false; f.hp = 0; brStep(B, I); return JSON.stringify([mid, [!!B.won, B.wonSelf, B.place, st.br.t.n, st.br.t.w, st.br.t.best, st.br.n]]); })()'));
  if (JSON.stringify(end) !== '[[false,2,1,0,true],[true,true,1,1,1,1,0]]') bad.push('out, and then won by the partner: ' + JSON.stringify(end));
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'partners: ' + ids.length + ' moves, ' + reach + ' reach a rival (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)'); bad.slice(0, 12).forEach(function (w) { console.log('     ' + w); }); return !bad.length;
}

// the weather: the same for the same number, its spells in order and apart; what it does to moves, to a fire on the ground, to healing and to who comes out
const SKY = `(function () { const B = BR, s = B.self, P = s.poke, D = B.wilds.find(function (w) { return w.alive && !w.raid; }).poke, by = function (n) { return BRM[Object.keys(BRM).find(function (k) { return BRM[k].n === n; })]; }, set = function (k) { B.plan.wx = k ? [[-1e9, 1e9, k]] : []; B.wxT = -1; }, o = {};
  B.raid = null; ['Surf', 'Flamethrower', 'Thunderbolt', 'Solar Beam'].forEach(function (n) { o[n] = [0, 1, 2].map(function (k) { set(k); return +wxMul(by(n), P).toFixed(2); }); o[n + ' hurts'] = [0, 1, 2].map(function (k) { set(k); let sum = 0; for (let i = 0; i < 300; i++) sum += brDmg(P, by(n), 1, D).v; return sum; }).map(function (v, i, L) { return +(v / L[0]).toFixed(1); }); });
  o.fire = [0, 1, 2].map(function (k) { set(k); B.gz.length = 0; const S = by('Fire Spin'); brGzNew(B, s, S, s.x + 60, s.y); let n = 0; while (B.gz.length && n < 3000) { B.t++; brGzTick(B); n++; } return n; }); o.heal = [0, 1, 2].map(function (k) { set(k); return +wxHeal(by('Synthesis'), P).toFixed(2); }); o.charge = [0, 1, 2].map(function (k) { set(k); return +wxChg(by('Solar Beam'), P).toFixed(2); });
  o.indoors = (function () { set(1); const x = P.x; P.x = BR_MAP_W + 200; const v = wxMul(by('Surf'), P); P.x = x; return v; })(); o.out = [0, 1, 2].map(function (k) { set(k); return [wxWild(60), wxWild(37)].join(); }); set(0); o.raid = [382, 383, 384, 249].map(function (d) { B.raid = { dex: d, alive: true, poke: { hp: 1 } }; B.wxT = -1; return wxNow(B); }); B.raid = null; return JSON.stringify(o); })()`;
function sky() {
  const t0 = Date.now(), bad = [], eq = function (a, b, what) { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(what + ': ' + JSON.stringify(a) + ', not ' + JSON.stringify(b)); }, plan = function (g, n, r) { return JSON.parse(g.run('JSON.stringify(wxPlan(' + n + ', ' + JSON.stringify(r) + ', 0))')); }, g = start(7, { at: 'land', storm: 'off' }, 4242); g.run('brPickStarter(BR, 0); BR.zoom = brZoom(BR.zk); BR.ph = "play"; BR.self.sky = 0;'); const both = [0, 0, 0];
  for (let n = 1; n < 200; n++) { const L = plan(g, n, {}), a = JSON.stringify(L); if (a !== JSON.stringify(plan(g, n, {}))) bad.push('match ' + n + ' has two kinds of weather'); L.forEach(function (w, i) { both[w[2]]++; if (!(w[1] - w[0] >= 74 * 60 && w[1] - w[0] <= 121 * 60) || (i && w[0] - L[i - 1][1] < 54 * 60)) bad.push('match ' + n + ': spell ' + w); }); if (!(L[0][0] >= 99 * 60 && L[0][0] <= 171 * 60)) bad.push('match ' + n + ' begins with ' + L[0]); }
  if (both[1] < both[2] * 0.85 || both[2] < both[1] * 0.85) bad.push('rain and sun: ' + both.slice(1)); eq(plan(g, 7, { sky: 'off' }), [], 'always fair'); eq(plan(g, 7, { sky: 'rain' })[0][2], 1, 'always rain'); eq(plan(g, 7, { sky: 'sun' })[0][2], 2, 'always sun');
  const o = JSON.parse(g.run(SKY)); eq(o.Surf, [1, 1.3, 0.7], 'Water moves'); eq(o.Flamethrower, [1, 0.7, 1.3], 'Fire moves'); eq(o.Thunderbolt, [1, 1, 1], 'other moves'); eq(o['Solar Beam'], [1, 0.7, 1], 'Solar Beam'); eq(o['Surf hurts'], [1, 1.3, 0.7], 'what Surf does'); eq(o['Flamethrower hurts'], [1, 0.7, 1.3], 'what Flamethrower does');
  if (!(o.fire[1] < o.fire[0] * 0.45 && o.fire[2] > o.fire[0] * 1.3)) bad.push('a fire lasts ' + o.fire); eq(o.heal, [0.5, 0.33, 0.67], 'Synthesis'); eq(o.charge, [1, 1, 0.33], 'charging Solar Beam'); eq(o.indoors, 1, 'indoors'); eq(o.out, ['1,1', '2.5,1', '1,2.5'], 'who comes out'); eq(o.raid, [1, 2, 0, 0], 'what the raids bring');
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'weather: ' + both[1] + ' showers and ' + both[2] + ' sunny spells in 199 matches, a fire lasts ' + o.fire.map(function (n) { return (n / 60).toFixed(1); }).join(', ') + ' s (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)'); bad.slice(0, 12).forEach(function (w) { console.log('     ' + w); }); return !bad.length;
}

// the goals: one situation after another, each on its own, and what the card should say then; then a first match's steps, one by one
const GOALS = `(function () { const B = BR, s = B.self, R = [], at = { x: s.x, y: s.y }, mon = function (d, l) { return brMon(d, l, s.x, s.y); }, tick = function (n) { for (let i = 0; i < n; i++) { B.t++; glStep(B); } }, on = function (k) { return s.poke && s.poke.mv.findIndex(function (id) { return BRM[id].p > 0; }) === k; };
  const calm = function () { Object.assign(B.zone, { state: 'calm', phase: 0, closing: false, cx: s.x, cy: s.y, r: 9000, left: 1e9 }); B.gl = null; B.wilds.length = 0; B.loot.length = 0; B.raid = null; B.centers.length = 0; B.others.forEach(function (o) { o.x = s.x + 5000; o.y = s.y; o.party = [mon(16, 10)]; o.poke = o.party[0]; o.room = null; o.sky = 0; }); B.medT = -1e9; s.party = [mon(6, 14), mon(18, 13), mon(61, 13)]; s.poke = s.party[0]; s.pen = []; s.hp = s.mhp; s.pvpT = -1e9; s.hurtBy = {}; s.bag = { poke: 5, potion: 4, super: 2 }; s.room = null; s.kills = 0; B.t0 = B.t - 400 * 60; };
  const see = function (what, set, want, then) { calm(); if (set) set(); tick(20); let G = B.gl && B.gl.g, k = G ? G.k + ': ' + G.tx : 'none'; const r = { what: what, got: k, ok: want.test(k) }; if (then && r.ok) { const n = B.gl.n, bag = JSON.stringify(s.bag), pz = G.pz; then(G); const was = JSON.stringify(s.bag); tick(20); r.done = B.gl.n === n + 1; r.paid = pz ? (s.bag[pz[0]] || 0) - (JSON.parse(was)[pz[0]] || 0) === pz[1] : bag !== null; r.pz = pz; } R.push(r); };
  const wild = function (d, l, x) { return brWild(B, d, l, s.x + x, s.y, false, true); }, foe = function (l, x) { const o = B.others[0]; o.x = s.x + x; o.y = s.y; o.party = [mon(20, l)]; o.poke = o.party[0]; return o; };
  see('one Pokémon', function () { s.party.length = 1; wild(16, 10, 200); }, /^catch: Catch a second/, function () { s.caught++; }); see('none that can fight', function () { s.party.length = 1; s.poke.hp = 0; wild(16, 10, 200); }, /^catch: Catch a Pokémon to fight/); see('no balls', function () { s.party.length = 1; s.bag = { potion: 1 }; wild(16, 10, 200); B.loot.push({ x: s.x + 200, y: s.y }); }, /^balls/);
  see('hurt', function () { s.poke.hp = 3; }, /^heal: Heal/, function () { s.poke.hp = s.poke.mhp; }); see('fainted, with a Revive', function () { s.poke.hp = 0; s.bag.revive = 1; }, /^heal: Revive/); see('hurt, nothing to heal with', function () { s.poke.hp = 3; s.bag = {}; }, /^send/, function (G) { s.poke = G.m; }); see('all hurt, a Center near', function () { s.party.forEach(function (p) { p.hp = 9; }); s.bag = {}; B.centers.push({ x: s.x + 300, y: s.y }); }, /^rest/);
  see('behind', function () { B.others.forEach(function (o) { o.party[0].lv = 20; }); }, /^level: Catch up: reach Lv 16/, function (G) { s.poke.lv = 16; }); see('ahead', null, /^(level: Stay ahead|evolve)/); see('a stronger one near', function () { foe(24, 300); }, /^away/); see('a weaker one near', function () { foe(9, 300); }, /^rival: Beat/, function (G) { G.o.alive = false; s.kills++; });
  B.others[0].alive = true; see('outside the next circle', function () { Object.assign(B.zone, { phase: 1, state: 'wait', closing: true, tcx: s.x + 2500, tcy: s.y, targetR: 500, left: 60 }); }, /^circle: Get into/, function () { B.zone.tcx = s.x; }); see('in the storm', function () { Object.assign(B.zone, { phase: 1, state: 'hold', cx: s.x + 900, r: 500 }); s.party.length = 1; wild(16, 10, 200); }, /^circle: Get out/); see('a raid you can win', function () { s.party.forEach(function (p) { p.lv = 30; }); B.raid = brWild(B, 6, 32, s.x + 400, s.y, true, false); }, /^raid/); see('a raid you can not win yet', function () { s.party.length = 1; B.raid = brWild(B, 6, 32, s.x + 300, s.y, true, false); }, /^shun/); see('a Rare Candy', function () { s.bag.candy = 1; }, /^candy/, function () { s.bag.candy = 0; });
  calm(); s.party.length = 1; wild(16, 10, 200); tick(20); const a = B.gl.g.k; glSkip(B); tick(20); R.push({ what: 'tapped away', got: a + ', then ' + (B.gl.g && B.gl.g.k), ok: !!B.gl.g && B.gl.g.k !== a }); st.goal = false; tick(20); R.push({ what: 'turned off', got: String(B.gl.g && B.gl.g.k), ok: !B.gl.g }); st.goal = true;
  calm(); st.gd = 0; s.landT = B.t; s.party.length = 1; const w = wild(16, 4, 400), G = []; w.agg = w.shy = false; const look = function () { tick(130); G.push(B.gl.g ? B.gl.g.k : 'none'); }; look(); const calm0 = glCalm(B, s); w.poke.x = s.x + 100; look(); w.poke.hp = Math.floor(w.poke.mhp * 0.4); B.loot.push({ x: s.x + 200, y: s.y }); look(); s.caught++; look(); s.nGot = (s.nGot || 0) + 1; tick(130); const calm1 = glCalm(B, s), kept = st.gd; Object.assign(B.zone, { phase: 1, state: 'wait', closing: true, tcx: s.x, tcy: s.y, targetR: 900, left: 3600 }); look(); tick(400); R.push({ what: 'the first steps', got: G.join(' ') + ', kept ' + kept + ' then ' + st.gd + ', left alone ' + calm0 + ' then ' + calm1, ok: G.join() === '0,1,2,3,4' && kept === 4 && st.gd === 5 && calm0 && !calm1 }); st.gd = 5; return JSON.stringify(R); })()`;
function goals() {
  const t0 = Date.now(), g = start(7, { at: 'land', storm: 'off' }, 4242); g.run('brPickStarter(BR, 0); BR.zoom = brZoom(BR.zk); BR.ph = "play"; st.goal = true; st.gd = 5;'); const R = JSON.parse(g.run(GOALS)), bad = [];
  R.forEach(function (r) { if (!r.ok) bad.push(r.what + ': the card says "' + r.got + '"'); if (r.done === false) bad.push(r.what + ': "' + r.got + '" was done and does not count'); else if (r.paid === false) bad.push(r.what + ': the prize ' + r.pz + ' did not come'); });
  console.log((bad.length ? 'FAIL ' : 'PASS ') + 'goals: ' + R.length + ' situations, ' + R.filter(function (r) { return r.done; }).length + ' seen through to the end (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s to play)'); bad.forEach(function (w) { console.log('     ' + w); }); return !bad.length;
}

const args = process.argv.slice(2), hash = args.indexOf('--hash') >= 0, one = args.filter(function (a) { return /^\d+$/.test(a); })[0];
if (args.indexOf('mates') >= 0) process.exit(mates() ? 0 : 1);
else if (args.indexOf('sky') >= 0) process.exit(sky() ? 0 : 1);
else if (args.indexOf('goals') >= 0) process.exit(goals() ? 0 : 1);
else if (one) process.exit(play(+one, hash) ? 0 : 1);
else require('./many.js')(__filename, ORDER, hash ? ['--hash'] : []);

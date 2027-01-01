'use strict';
// Royale: a match from its number: the six partners on offer, the rules it is played by, who starts where, the storm.
// ---- the six partners on offer (since 1.44.0; since 2.5.0 three true starters and three more that hold their own) ----
// Drawn from the match's number: one Grass, one Fire and one Water starter, of any region, and three others. No type twice among the six, so each is another choice. All of them were measured, one
// against one at six levels of a match with the best moves each knows by then (tools/humanbots/partners.js): these win 38 to 72 of 100 fights against each other. Before, whatever evolved and had fair base stats was
// on offer, and Dratini, Gastly, Nidoran, Abra and Pikachu won about 30 against the same field. Left out for the same reason, but on the island all the same: Treecko, Cyndaquil and Snivy.
const BR_START_3 = [[1, 152, 387, 650, 722, 810, 906], [4, 255, 390, 498, 653, 725, 813, 909], [7, 158, 258, 393, 501, 656, 728, 816, 912]]; // Grass, Fire, Water
const BR_START_MORE = [66, 447, 81, 179, 403, 374, 304, 624, 679, 371, 443, 610, 782, 996, 231, 529, 74, 280, 175, 736, 396, 821]; // Machop, Riolu; Magnemite, Mareep, Shinx; Beldum, Aron, Pawniard, Honedge; Bagon, Gible, Axew, Jangmo-o, Frigibax; Phanpy, Drilbur, Geodude; Ralts, Togepi; Grubbin; Starly, Rookidee
let brStartL = null; function brStartPoolGet() { if (brStartL) return brStartL; const L = brStartL = BR_START_3[0].concat(BR_START_3[1], BR_START_3[2], BR_START_MORE); MP.forEach(function (P) { (P.start || []).forEach(function (r) { r.forEach(function (d) { if (L.indexOf(d) < 0) L.push(d); }); }); }); return L.sort(function (a, b) { return a - b; }); } // (and what the maps offer of their own: maps.js)
function brStartFair(L) { const ty = {}; return L.every(function (d) { return BYDEX[d].ty.every(function (t) { return !ty[t] && (ty[t] = 1); }); }); } // no type shared by any two of them
function brStartOffer(seed, map) { // the same number always offers the same six, the three starters first. map: the map's id; one can have starters of its own (since 2.37.0)
  const S = mpOf(map).start, S3 = S ? S.slice(0, 3) : BR_START_3, own = S && S[3] || []; // (since 2.40.0 a fourth row: others of its own, taken first)
  const R = islRng((seed ^ 0x51a7e5) >>> 0), one = function (L) { return L[Math.floor(R() * L.length)]; };
  for (let k = 0; k < 400; k++) { const L = S3.map(one), more = own.concat(BR_START_MORE).map(function (d, i) { return [R() + (i < own.length ? 0 : 1), d]; }).sort(function (a, b) { return a[0] - b[0]; });
    for (let i = 0; i < more.length && L.length < 6; i++) if (brStartFair(L.concat([more[i][1]]))) L.push(more[i][1]);
    if (L.length === 6 && brStartFair(L)) return L; }
  return BR_STARTERS.slice(); }
function brStartLine(dex, L) { // the card's line: what it becomes and when, and when it starts carrying you ("→ Charizard at 25 · flies")
  let d = dex, lv = BR_LV0, ride = null, rLv = 0, ride2 = null, r2Lv = 0;
  for (let k = 0; k < 4; k++) { const kd = brRideKind({ dex: d, m: BYDEX[d] }); if (kd && !ride) { ride = kd; rLv = lv; } else if (kd && kd !== ride && !ride2) { ride2 = kd; r2Lv = lv; } const e = k < 3 && brEvoNext(d); if (!e) break; d = e[0]; lv = e[1]; } // ride2: a later form carries you another way (Dratini surfs, Dragonite flies: since 1.65.0)
  const W = { fly: 'flies', surf: 'surfs', land: 'rides' };
  return (d !== dex ? '→ ' + BYDEX[d].name + ' at ' + lv : L > BR_LV0 ? 'Lv ' + L : BYDEX[d].name) + (ride ? ' · ' + W[ride] + (rLv <= BR_LV0 ? ' now' : rLv === lv && !ride2 ? '' : ' at ' + rLv) : '') + (ride2 ? ' · ' + W[ride2] + ' at ' + r2Lv : ''); }
let brSeedQ = Math.floor(+QS.get('seed')) || 0; // ?seed=N plays that match (the first one only; PLAY AGAIN draws a new number)
// ---- a match from its number, and the rules it is played by (since 1.120.0) ----
// The number decides everything before the first step: the island and the six partners, who the rivals are, how good, what they bring and where they land, the airship's path,
// every item ball and what is in it, the first wild Pokemon, all six storm circles, the raid and where it lands, and the supply drops. From there on it is up to you and them.
function brRng(seed, k) { return islRng((seed ^ Math.imul(k, 0x9e3779b1)) >>> 0); } // every part draws from a stream of its own, so a change to one (fewer rivals, another level) leaves the others as they were
function brWith(R, f) { const M = Math.random; Math.random = R; try { return f(); } finally { Math.random = M; } } // f throws R's dice: for setting up, which runs in one go with nothing in between
const BR_RULE = { // what can be changed: [its name in a link, its row on the sheet, the choices]
  map: ['map', 'Where to', [['any', 'Surprise me'], ['first', MP[0].n]].concat(MP.slice(1).map(function (P) { return [P.id, P.n]; }))], // (since 2.37.0; without it: the first island. where.js)
  at: ['start', 'Start', [['', 'Airship'], ['quick', 'Quick match'], ['land', 'On foot'], ['half', 'Halfway'], ['final', 'Final circle'], ['raid', 'Raid night']]],
  leg: ['boss', 'Against', []], // (since 2.68.0: which legendary a raid night is against, by its number: nraid.js. The sheet shows them as cards)
  team: ['team', 'Teams', [['', 'Everyone alone'], ['2', 'Teams of two']]], // (since 2.7.0)
  back: ['back', 'Second chance', [['', 'On'], ['no', 'Off']]], // (since 2.26.0; only for a room: again.js)
  dbl: ['battles', 'Battles', [['', 'Single'], ['2', 'Double']]], // (since 2.84.0: two of your Pokémon out at once: double.js)
  foes: ['foes', 'Rivals', [[1, '1'], [5, '5'], [11, '11'], [19, '19'], [23, '23']]],
  lv: ['lv', 'Level', [[5, '5'], [20, '20'], [30, '30'], [40, '40'], [50, '50']]],
  storm: ['storm', 'Storm', [['', 'Normal'], ['mid', '15 min'], ['fast', 'Fast'], ['off', 'Off']]], // (since 2.24.0 mid: the length a whole match had before)
  bag: ['bag', 'Bag', [['', 'Normal'], ['full', 'Full'], ['none', 'Empty']]],
  sky: ['sky', 'Weather', [['', 'Changing'], ['rain', 'Rain'], ['sun', 'Sun'], ['off', 'Fair']]], // (since 2.10.0)
  wild: ['wilds', 'Wild ones', [['', 'Normal'], ['many', 'Many'], ['none', 'None']]],
  diff: ['diff', 'Difficulty', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]] };
const BR_AT = { // for each start: how many circles have closed, and by then the usual level, number of rivals and Pokemon each (as measured in matches between bots)
  '': [0, BR_LV0, BR_ROSTER - 1, 1], land: [0, BR_LV0, BR_ROSTER - 1, 1], quick: [1, 12, 11, 2], half: [2, 20, 19, 3], final: [5, 40, 5, 3], raid: [1, 30, 3, 3],
  learn: [0, BR_LV0, 1, 1], camp: [0, BR_LV0, 0, 0], league: [0, 40, 0, 0], duel: [0, 40, 1, 0], tower: [0, 40, 1, 0], explore: [0, BR_LV0, 0, 1] }; // (since 2.33.0: the training island, practice.js: it is on no sheet and no link can ask for it. Nor for camp, your camp: camp.js, since 2.59.0; nor for league, a region's final match: journey.js, since 2.60.0; nor for duel, two friends in the ring: duel.js, since 2.72.0; nor for explore: explore.js, since 2.88.0)
const BR_BAGS = { full: { great: 8, ultra: 4, super: 4, hyper: 3, revive: 3, fullheal: 2, soda: 2, xatk: 2, xspd: 2 }, none: {}, late: { poke: 4, great: 4, super: 3, hyper: 1, revive: 1, fullheal: 1, soda: 1 } }; // (late: the usual bag of a match that starts halfway or later)
function brRuleV(r, k) { const A = BR_AT[r.at || '']; return k === 'lv' ? r.lv || A[1] : k === 'foes' ? r.foes || A[2] : k === 'diff' ? r.diff || ldDiff() : r[k] || (k === 'map' ? 'first' : ''); } // what a rule comes to: one not set is the usual for that start
function brRuleSet(r, k, v) { r[k] = v; const A = BR_AT[r.at || '']; if (r.lv === A[1]) r.lv = 0; if (r.foes === A[2]) r.foes = 0; if (r.diff === ldDiff()) r.diff = ''; if (r.storm === 'mid' && A[0]) r.storm = ''; if (r.at !== 'raid') r.leg = 0; else if (typeof nrTidy === 'function') nrTidy(r); /* (a link is read before nraid.js is there: bindBrSheet puts it right) */ for (const q in r) if (!r[q]) delete r[q]; return r; } // (set to the usual, it is no rule)
const BR_QUICK = 0.6; // (since 2.6.0) a quick match: everyone on the ground inside the first circle, two Pokemon each, and the storm takes this much of its usual time
function brQuick(B) { return B.rule.at === 'quick'; }
function brRuleAny(r) { for (const k in r) if (k !== 'diff' && k !== 'team' && k !== 'dbl' && k !== 'back' && k !== 'map' && k !== 'dare' && r[k] && r[k] !== 'quick' && r[k] !== 'mid') return true; return false; } // a changed match is practice: it is not in your record (a quick one and one in teams are no practice: they have records of their own; a match counts the same on every map, and, since 2.100.0, with a dare)
function brRuleRead(q) { const r = {}, num = function (k, a, b) { const v = Math.floor(+q.get(BR_RULE[k][0])); return v >= a && v <= b ? v : 0; }; // the rules in a link, whatever else is in it
  ['map', 'at', 'team', 'dbl', 'back', 'storm', 'sky', 'bag', 'wild', 'diff'].forEach(function (k) { let v = q.get(BR_RULE[k][0]); if (v === '0') v = k === 'storm' || k === 'sky' ? 'off' : 'none'; if (v && (k === 'diff' ? ldIs(v) : BR_RULE[k][2].some(function (o) { return o[0] === v; }))) r[k] = v; }); if (!r.at && q.get('drop') === '0') r.at = 'land';
  r.foes = num('foes', 1, BR_ROSTER - 1); r.lv = num('lv', BR_LV0, BR_LVMAX); r.leg = num('leg', 1, 99999); return brRuleSet(r, 'at', r.at || ''); }
function brRuleTxt(r) { const A = BR_AT[r.at || ''], L = [], f = brRuleV(r, 'foes'), nm = function (k, a, b) { if (r[k]) L.push(r[k] === 'fast' || r[k] === 'full' || r[k] === 'many' ? a : b); }; // 'Hoenn · Final circle · 5 rivals · Lv 40'
  if (prIs(r)) return 'Training island'; if (exIs(r)) return 'Exploring' + (r.map && r.map !== 'first' ? ' ' + mpNm(r.map) : ''); if (cpIs(r)) return 'Your camp'; if (btIs(r)) return 'The Battle Tower'; if (duIs(r)) return 'Three against three in the ring'; if (jnIs(r)) return 'The final match' + mpSay(r.map); if (nrIs(r)) return 'Raid night: ' + nrNm(r.leg) + mpSay(r.map); if (r.map && r.map !== 'first') L.push(mpNm(r.map));
  if (r.at) L.push(BR_RULE.at[2].find(function (o) { return o[0] === r.at; })[1]); const q = r.at === 'quick'; if (r.foes || (A[0] && !q)) L.push(f + (f === 1 ? ' rival' : ' rivals')); if (r.lv || (A[0] && !q)) L.push('Lv ' + brRuleV(r, 'lv'));
  if (r.team) L.push('teams of two'); if (r.dbl) L.push('double battles'); if (r.back) L.push('no second chance'); if (r.storm === 'mid') L.push('15 minutes'); else nm('storm', 'fast storm', 'no storm'); if (r.sky) L.push(r.sky === 'rain' ? 'always rain' : r.sky === 'sun' ? 'always sun' : 'fair weather'); nm('bag', 'full bags', 'empty bags'); nm('wild', 'many wild Pokémon', 'no wild Pokémon'); if (r.diff) L.push(ldOf(r.diff) < 0 ? r.diff : ldSay(r.diff)); return L.length ? cap(L.join(' · ')) : ''; }
function brRuleQs(r) { const q = []; for (const k in BR_RULE) if (r[k]) q.push(BR_RULE[k][0] + '=' + r[k]); return q.join('&'); }
function brLink(seed, r) { return location.href.split(/[?#]/)[0] + '?seed=' + seed + '&' + brRuleQs(Object.assign(mpAim(r, seed), { diff: brRuleV(r, 'diff') })); } // (the difficulty always: it decides how good the rivals are)
let brRuleQ = (function () { const r = brRuleRead(QS); return Object.keys(r).length ? r : null; })(); // the next match's rules, when a link or the sheet set any
function brTeamAt(d, L, n, not) { // a team as it stands at level L: d, or what it has become by then, and wild-caught ones a little below it (none that is in the list not)
  const T = [brMon(brWildForm(d, L), L, 0, 0)];
  for (let k = 0; k < 60 && T.length < n; k++) { const q = Math.max(2, L - 1 - Math.floor(Math.random() * 3)), f = brWildForm(brWildPick(['tall', 'forest', 'rock', 'shore', 'snow', 'desert', 'volcano', 'swamp'][Math.floor(Math.random() * 8)], 1), q); if (!T.some(function (P) { return P.dex === f; }) && !(not && not.indexOf(f) >= 0)) T.push(brMon(f, q, 0, 0)); }
  return T; }
function brRaidPick(R, L) { const N = L.filter(function (d) { return d > 245; }); L = L.concat(N); return L[Math.floor(R() * L.length)]; } // (since 2.9.0) the newer ones come twice as often as the first thirteen: about every second raid is one of the eight
function brPlan(M, seed, z0, rule) { // the storm's six circles, each inside the one before, and the raid (its number: a Mega's from MGA up) with its landing spot in the second (in a match that starts halfway, the third)
  if (nrIs(rule)) return nrPlan(M, seed, rule);
  const C = [], Z = { cx: z0.x, cy: z0.y, r: 6000 };
  brWith(brRng(seed, 5), function () { const S = brClk(rule).st; for (let i = 0; i < S.length; i++) { const r = S[i][2] * ISL_W, c = brZoneCenter(M, Z, r); C.push({ x: c.x, y: c.y, r: r }); Z.cx = c.x; Z.cy = c.y; Z.r = r; } });
  const n = BR_AT[rule.at || ''][0], N = C[Math.max(1, n)], R = brRng(seed, 6), own = mpOf(M.mp).raids, d = brRaidPick(R, own || BR_LEGEND), q = N && islLand(M, R, N.x, N.y, Math.max(60, N.r * 0.6), 120) || N, mg = !own && R() < 0.5 ? MGA + brRaidPick(R, Object.keys(BR_MEGA).map(Number)) : 0; // (since 1.127.0 in about half the matches it is one that Mega Evolves; it lands where the legendary would have. A map with raids of its own has them all in one list)
  return { z: C, raid: rule.wild === 'none' || n > 3 ? null : { d: mg || d, x: q.x, y: q.y } }; } // (the last circles are for trainers: none in a match that starts there)
function brCircle(B, nr) { const Z = B.zone, c = B.plan.z[Z.phase - 1]; return c && Math.hypot(c.x - Z.cx, c.y - Z.cy) <= Z.r - nr + 1 ? c : brZoneCenter(B.map, Z, nr); } // the next circle, as the number has it
function brSpots(B) { // a match without the airship: where everyone stands as it begins. On foot the rivals are where they would have landed and you are in a town; later in a match you are all spread out inside the circle
  const M = B.map, R = Math.random, late = BR_AT[B.rule.at][0], C = late ? B.plan.z[late - 1] : null, L = C ? B.nt : B.hum, put = C ? [] : B.nt.filter(function (t) { return !t.hum; }).map(function (t) { return { x: t.dropX, y: t.dropY }; });
  let gap = C ? C.r * 1.5 / Math.sqrt(L.length) : 900; const clear = function (q) { return put.every(function (p) { return (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) > gap * gap; }); };
  for (let i = 0; i < L.length; i++) { let q = null;
    for (let k = 0; k < 500; k++) { const T = C ? { x: C.x, y: C.y, r: C.r * 0.85 } : M.towns[Math.floor(R() * M.towns.length)], p = T ? islLand(M, R, T.x, T.y, T.r, 30) : islLand(M, R); if (!p) continue; if (!q) q = p; if (clear(p)) { q = p; break; } if (k % 8 === 7) gap *= 0.94; }
    if (!q) q = C ? { x: C.x, y: C.y } : islLand(M, R) || { x: ISL_W / 2, y: ISL_W / 2 }; put.push(q); L[i].dropX = q.x; L[i].dropY = q.y; }
  brTeamSpots(B); }
function brSetDown(B) { // and as you choose your partner, there you all are (later in a match nobody is new to the ground: the rivals fight as they do by then. But everyone is safe for three seconds first, you for five or until you attack)
  const s = B.self, late = BR_AT[B.rule.at][0]; for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; t.x = t.dropX; t.y = t.dropY; t.z = 0; brLand(B, t); if (late) { t.landT = B.t - (t.hum ? BR_FRESH - 300 : B.clk.quiet * 60); t.shieldT = B.t + (t.hum ? 300 : 180); } } B.ph = 'play'; B.camX = s.x; B.camY = s.y; B.zk = 1;
  if (B.nr) { nrBegin(B); return; }
  if (s.tm) B.feed.push({ msg: 'Your partner: ' + brName(brMate(B, s)), col: '#8ff0b0', life: 300, dex: brMate(B, s).dex });
  if (late) { B.banner = { name: brQuick(B) ? 'Quick match' : late > 3 ? 'Final circle' : 'Halfway', t: B.t }; B.feed.push({ msg: s.tm ? B.tr.length / 2 + ' teams of two' : B.tr.length + (brQuick(B) ? ' trainers' : ' trainers left'), col: '#ffd23f', life: 240 }, { msg: 'Safe for 5 seconds, or until you attack', col: '#ff8ab0', life: 300 }); } }

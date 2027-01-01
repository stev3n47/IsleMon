'use strict';
// Royale: dares (since 2.100.0): fifteen ways to make a match of your own harder, each worth a star on your trainer card. How they look: darekit.js.
// ===== DARES =====
// A dare is one more rule of a solo match (rule.dare, its id), chosen on the start screen. It binds you and nobody else, and the match counts as any other: for your record, your rank and your medals.
// What a dare forbids can't be done, so nobody loses a star by a slip of the thumb: the game says why, and that is all (daNo). What it asks for is counted (daGot), and read once more as you win (daMet).
// Online there are none. Nothing here draws a random number of the match's.
//
// One more dare is one more row here and its emblem in DA_ART (darekit.js). id: never change it, saves know it. f: how hard, 1 to 3; its star is of bronze, silver or gold. n: its name; t: what it asks, in full; s: the
// same in a word or two, for the match; w: what you are told when you try what it forbids; of: how many, where something is counted, and u: of what
const DA = [
  { id: 'foot', f: 1, n: 'On foot', t: 'Win without riding anybody, and without a sky taxi.', s: 'No rides', w: 'Your dare: on foot' },
  { id: 'wild', f: 1, n: 'Under the open sky', t: 'Win without Pokémon Centers and Poké Marts. What the island gives has to do.', s: 'No Centers, no Marts', w: 'Your dare: not in there' },
  { id: 'plain', f: 1, n: 'No tricks', t: 'Win without finishers, Mega Evolution, Z-Moves, Dynamax and Tera types.', s: 'No finishers, no Megas', w: 'Your dare: no tricks' },
  { id: 'kinds', f: 1, n: 'Mixed bag', t: 'Catch eight different kinds in one match, and win it.', s: 'Catch 8 kinds', of: 8, u: 'kinds' },
  { id: 'badge', f: 1, n: 'Two badges', t: 'Win two Gym battles in one match, and then the match.', s: 'Win 2 Gym battles', of: 2, u: 'badges' },
  { id: 'type', f: 2, n: 'True to type', t: 'Catch only Pokémon that share a type with your first partner.', s: 'One type only' },
  { id: 'dry', f: 2, n: 'Tough it out', t: 'Win without potions, Revives, drinks and berries. A Pokémon Center is fine.', s: 'No medicine', w: 'Your dare: no medicine' },
  { id: 'hunter', f: 2, n: 'On the hunt', t: 'Knock out six trainers yourself, and win.', s: 'Knock out 6', of: 6, u: 'KOs' },
  { id: 'alpha', f: 2, n: 'Leader of the pack', t: 'Win with an Alpha Pokémon on your team.', s: 'Win with an Alpha' },
  { id: 'karp', f: 2, n: 'King of the pond', t: 'Set out with a Magikarp, and win with it still on your team.', s: 'Keep your Magikarp', w: 'Your dare: it stays' },
  { id: 'lone', f: 3, n: 'Just the two of us', t: 'Win with your first partner alone. Nobody else comes along.', s: 'You two alone', w: 'Your dare: just you two' },
  { id: 'young', f: 3, n: 'Forever young', t: 'None of your Pokémon evolves, and only those that still could may join.', s: 'Nobody evolves', w: 'Your dare: forever young' },
  { id: 'gone', f: 3, n: 'Gone for good', t: 'A Pokémon of yours that faints leaves you for good.', s: 'Who faints is gone', w: 'Your dare: gone for good' },
  { id: 'trick', f: 3, n: 'One-trick pony', t: 'Each of your Pokémon uses only its first move.', s: 'First move only', w: 'Your dare: only the first move' },
  { id: 'glass', f: 3, n: 'Made of glass', t: 'You yourself have 25 HP, not 100.', s: 'You have 25 HP' }
];
const DA_ID = {}, DA_HP = 25, DA_GONE = 70, DA_BAN = { dry: ['heal', 'rev', 'drink', 'cure', 'ash'], gone: ['rev', 'ash'], young: ['evo'], plain: ['mega', 'pow'] }, DA_KARP = 129; DA.forEach(function (D, i) { D.i = i; DA_ID[D.id] = D; }); // (DA_GONE: how long one that has fainted is still to be seen)
function daOf(B) { return B && !RN && B.rule && B.rule.dare && DA_ID[B.rule.dare] || null; } // the dare of this match, or null
function daIs(t, id) { return !!t && !!t.self && !RN && !!BR && BR.rule.dare === id; } // is t you, and on this dare?
function daSay(B, t, w) { const A = B.da; if (!A) return; if (!(A.no > B.t - 70)) { brTxt(B, t.x, t.y - 62, w, '#ffe08a', false, t.y); sfx('deny'); } A.no = B.t; } // (A.no: the sign shakes, darekit.js)
function daNo(B, t, id) { if (!daIs(t, id)) return false; daSay(B, t, DA_ID[id].w); return true; } // it is forbidden: you are told, and nothing comes of it
// ----- a match begins -----
function daInit(B) { // (from brStart, once everything stands)
  const D = daOf(B); if (!D) return; B.da = { L: [], ty: [], p: null, no: -999, up: -999, got: 0, nw: 0 }; B.gl = null; B.mates = []; const s = B.self; if (D.id === 'glass') s.hp = s.mhp = DA_HP;
  if (D.id === 'karp') { B.offer = [DA_KARP]; B.old = []; } else if (D.id === 'young') { const own = B.offer.filter(daYoung), more = [1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393].filter(function (d) { return BYDEX[d] && own.indexOf(d) < 0; }); for (let i = B.seed % more.length; own.length < B.offer.length && more.length; i = (i * 7 + 3) % Math.max(1, more.length)) own.push(more.splice(Math.min(i, more.length - 1), 1)[0]); B.offer = own; B.old = []; }
  B.offer.forEach(function (d) { scGet(d, true); brOw(d); cryLoad(d); }); }
function daSet(B) { // your partner is chosen
  const A = B.da; if (!A) return; const P = B.self.poke; A.p = P; A.ty = P.m.ty.slice(); if (B.rule.dare === 'trick') daFirst(P); }
function daYoung(d) { return !!BR_EVO[d]; } // can this kind still become another?
function daFirst(P) { // (One-trick pony) its best attack comes first. Which one it is can be changed as it learns another
  let b = 0, bv = -1; P.mv.forEach(function (m, i) { const M = BRM[m], v = M && M.p ? M.p * (P.m.ty.indexOf(M.t) >= 0 ? 1.5 : 1) * (M.q && M.q.cd ? Math.min(1, 90 / M.q.cd) : 1) : 0; if (v > bv) { bv = v; b = i; } }); if (!b) return;
  [P.mv, P.own, P.cds].forEach(function (L) { if (!L || L.length <= b) return; const x = L[0]; L[0] = L[b]; L[b] = x; }); }
// ----- who may come along -----
function daWhy(B, t, dex) { // why this kind can't ('' if it can)
  if (!t || !t.self || !B.da) return ''; const k = B.rule.dare; if (k === 'lone') return DA_ID.lone.w; if (k === 'young') return daYoung(dex) ? '' : 'Your dare: only ones that can still evolve';
  if (k === 'type' && !daFits(B, dex)) return 'Your dare: only ' + B.da.ty.map(function (i) { return cap(TY[i]); }).join(' or ') + ' types'; return ''; }
function daFits(B, dex) { const M = BYDEX[dex]; return !!M && M.ty.some(function (i) { return B.da.ty.indexOf(i) >= 0; }); }
function daAway(B, t, N, w) { // one that comes by itself (an egg, a fossil): it can't stay, and goes its own way
  if (N.held) { t.bag[N.held] = (t.bag[N.held] || 0) + 1; N.held = null; } B.feed.push({ msg: w + '. ' + N.m.name + ' goes its own way', col: '#ffe08a', life: 300, dex: t.dex }); B.da.no = B.t; }
function daKeep(t, P) { // may P not be let go? (King of the pond: it would cost you the star)
  return daIs(t, 'karp') && BR.da && P === BR.da.p ? DA_ID.karp.w : ''; }
function daBar(t, K) { // may t not use things of kind K?
  return !!t && !!t.self && !RN && !!BR && !!BR.da && (DA_BAN[BR.rule.dare] || []).indexOf(K) >= 0; }
// ----- what is counted -----
function daGot(B) { // [how many, of how many], or null
  const D = daOf(B), A = B.da; if (!D || !D.of || !A) return null; return [Math.min(D.of, D.id === 'kinds' ? A.L.length : (D.id === 'hunter' ? B.self.kills : B.self.badges) || 0), D.of]; }
function daCaught(B, t, N) { // (brCaught) one is yours
  const A = B.da; if (!A || !t.self) return; if (B.rule.dare === 'trick') daFirst(N); if (A.L.indexOf(N.dex) < 0) A.L.push(N.dex); }
function daTick(B) { // once a tick
  const A = B.da; if (!A || B.ph === 'pick') return; const q = daGot(B); if (q && q[0] !== A.q) { if (A.q !== undefined && q[0] > A.q) { A.up = B.t; daCount(B, q); } A.q = q[0]; }
  if (B.rule.dare !== 'gone' || B.won) return; const s = B.self, all = s.party.concat(s.pen || []); all.forEach(function (P) {
    if (P.hp > 0 || P.evo) return; if (!P.gone) { P.gone = B.t; P.ko = 0; return; } if (B.t - P.gone < DA_GONE || s.party.length + (s.pen || []).length < 2 || B.mgr) return; // (the last one stays with you, out for good, until somebody takes its place)
    if (P.held) { s.bag[P.held] = (s.bag[P.held] || 0) + 1; P.held = null; } B.feed.push({ msg: P.m.name + ' is gone for good', col: '#c5cde4', life: 300, dex: s.dex }); daBye(B, P); pwOff(P); if (P.m.base) brForm(P, false); brPart(B, s, P); hc.brMon = -1; }); }
// ----- the end -----
function daMet(B) { // is all of it done, as the match stands?
  const D = daOf(B), A = B.da, s = B.self, all = s.party.concat(s.pen || []).filter(function (P) { return P && P.m; }); if (!D || !A) return false; const q = daGot(B); if (q) return q[0] >= q[1];
  if (D.id === 'alpha') return all.some(function (P) { return P.al; }); if (D.id === 'karp') return all.indexOf(A.p) >= 0; if (D.id === 'lone') return all.length === 1 && all[0] === A.p; if (D.id === 'young') return all.every(function (P) { return daYoung(P.dex); }); return true; }
function daDone(B) { // the match has gone into your record (brRecord; once more if the crown comes to you after all)
  const D = daOf(B), A = B.da; if (!D || !A) return; const R = st.br.da; if (!A.end) { A.end = 1; R.n[D.id] = (R.n[D.id] || 0) + 1; } if (B.place !== 1 || A.got || !daMet(B)) return; A.got = 1; const e = R.s[D.id]; if (e) e[1]++; else { R.s[D.id] = [brDayNow(), 1]; A.nw = 1; } }
// ----- what is kept: st.br.da = { s: { dare: [the day of the first time, how many times] }, n: { dare: how many tries }, at: the one you looked at last } -----
function daNew() { return { s: {}, n: {}, at: DA[0].id }; }
function daRead(v, cnt) { const X = daNew(), o = function (q) { return q && typeof q === 'object' && !Array.isArray(q) ? q : {}; }, V = o(v), S = o(V.s), N = o(V.n), own = function (q, k) { return Object.prototype.hasOwnProperty.call(q, k) ? q[k] : undefined; };
  DA.forEach(function (D) { const e = own(S, D.id), n = cnt(own(N, D.id)); if (Array.isArray(e) && cnt(e[1]) > 0) X.s[D.id] = [cnt(e[0]), cnt(e[1])]; if (n) X.n[D.id] = n; }); if (typeof V.at === 'string' && own(DA_ID, V.at)) X.at = V.at; return X; }
function daHas() { return DA.filter(function (D) { return !!st.br.da.s[D.id]; }).length; } // how many stars you have
function daBits() { return DA.reduce(function (a, D) { return a | (st.br.da.s[D.id] ? 1 << D.i : 0); }, 0); } // and which, for your trainer card
// ----- off you go -----
function daRule(id) { return Object.assign({ map: st.mp }, KP_LEN[st.brn === 'quick' ? 'mid' : st.brn || ''], { dare: id }); } // on the map and the clock you have chosen over PLAY (a quick match is too short for one: then it is the 15 minute one)
function daGo(id) { if (!DA_ID[id] || BR || brLoadEl) return; st.br.da.at = id; save(); const r = daRule(id); kpAsk(function () { if (nvTake(0, r, st.mp === 'any')) return; brLaunch(function () { const n = brSeedQ, q = brRuleQ; brSeedQ = 0; brRuleQ = r; try { brStart(); } finally { brSeedQ = n; brRuleQ = q; } }, r.map); }); }
// ----- goals -----
const DA_GL = { lone: ['catch', 'balls', 'wish', 'streak', 'outbreak', 'roam', 'egg', 'fossil', 'alpha', 'fish'], wild: ['rest', 'shop'], dry: ['heal', 'berry'], young: ['stone', 'evolve'], plain: ['mega', 'power'] }; // what a dare makes pointless
function daSkip(B, k) { const D = daOf(B), L = D && DA_GL[D.id]; return !!L && L.indexOf(k) >= 0; }
function daMore(B, k) { const D = daOf(B); return D && (D.id === 'alpha' ? k === 'alpha' && !daMet(B) : D.id === 'badge' && k === 'gym' && daGot(B)[0] < 2) ? 22 : 0; } // what it asks for comes sooner
function daGoal(B, s, V, G) { // (Mixed bag) one you haven't caught in this match
  const A = B.da; if (!A || B.rule.dare !== 'kinds' || (V.balls < 1 && !brHas(s, 'master'))) return 0; const n = A.L.length; if (!G.k) { if (n >= DA_ID.kinds.of) return 0; G.n0 = n; } else if (n > G.n0) { G.p = 1; return 80; }
  const w = glWild(B, s, V, G, function (w, P) { return A.L.indexOf(P.dex) >= 0 || P.lv - V.hb > 8 || brBallNo(B, s, w) ? 1e9 : (w.agg ? 120 : w.shy ? 220 : 0) + Math.max(0, P.lv - V.hb) * 60; }); if (!w) return 0; G.o = w; G.ic = 'poke'; G.p = clamp((1 - w.poke.hp / w.poke.mhp) * 0.8, 0, 0.8); G.tx = 'Catch another kind'; glDraw(B, V, w, G); G.sub = n + ' of ' + DA_ID.kinds.of + ' · ' + G.sub; return V.up.length + V.pen.length ? 70 - n : 50; }

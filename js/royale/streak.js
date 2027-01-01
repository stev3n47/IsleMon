'use strict';
// Royale: catch streaks (since 2.99.0): the rules. What they look and sound like: streakkit.js.
// ===== THE SAME KIND IN A ROW =====
// t.ks = { d: whom you caught last, b: the first of its line, n: how many of that line in a row }. Only a catch of another line ends it: a ball that misses or a lost fight doesn't. Who comes to you by another
// road (a raid, an Alpha, a legendary, a gift, an egg, a fossil) neither counts nor ends it. What it does, step by step: more of them come out near you (KS_COME), shiny ones get likelier (KS_SHINY), from three on
// they are about as strong as your best (KS_UP), from four on one joins you with a heart and from seven on with two (ksHearts), every third catch brings a Rare Candy, and the EXP for a catch goes up (ksXp).
// With a full party, one more that is no better than the one of its line you have takes no place: it teaches that one half a level, and goes (ksExtra). So a streak raises your own, and can go on with the pen full.
// Only people have them. Each page counts everybody's (brCaught, rnCaught), so a new host knows them; rnPack carries yours past a page loaded again, and from one trip of Explore to the next.
// Without a streak no random number is drawn here: such a match is what it was.
const KS_COME = [0.15, 0.3, 0.4, 0.5], KS_MOST = 3, KS_SHINY = [300, 150, 90, 60, 40, 30, 20], KS_UP = [[-3, 0], [-3, 0], [-1, 0], [-1, 0], [0, 1], [0, 1], [1, 2]], KS_CANDY = 3, KS_SIGN = 3; // (after one, two, three … in a row) how often the next one to come out near you is one of them, and how many of them may be about; one in how many is shiny; how far from your best they are; every how many a Rare Candy; from how many on a stranger's sign warns that it would end
function ksOn(B) { return !!B && !B.prac && !B.du && !B.nr && !B.camp; }
function ksCan(w) { return !!w && !!w.wild && !w.raid && !w.roam && !w.ap && !w.gym && !w.gift && !w.pr && !RU_MV[w.dex]; } // does catching this one count?
function ksAt(L, n) { return L[clamp(n, 1, L.length) - 1]; }
function ksFits(t, w) { return !!t && !!t.ks && ksCan(w) && brBase(w.dex) === t.ks.b; } // would it go on with t's streak?
function ksHit(B, t, w) { // t has caught w: one more, or the first of another line. How many in a row that makes (0: it doesn't count)
  if (!ksOn(B) || !ksCan(w) || B.hum.indexOf(t) < 0) return 0; const b = brBase(w.dex), K = t.ks; t.ks = { d: w.dex, b: b, n: K && K.b === b ? Math.min(99, K.n + 1) : 1 }; return t.ks.n; }
function ksXp(n) { return n > 1 ? Math.min(3, 0.75 + 0.25 * n) : 1; } // the EXP for it: a quarter more for each in a row, up to three times
function ksHearts(n) { return n >= 7 ? 2 : n >= 4 ? 1 : 0; }
function ksOdds(B, n) { return (twIs(B, 'shiny') ? 2 : 1) / ksAt(KS_SHINY, n); }
// ----- whom it teaches -----
function ksKin(t) { // the best of that line you have: one that stands before one that has fainted
  const L = t.party.concat(t.pen || []).filter(function (P) { return brBase(P.dex) === t.ks.b; }); let X = null; L.forEach(function (P) { if (!X || (P.hp > 0) > (X.hp > 0) || ((P.hp > 0) === (X.hp > 0) && P.lv > X.lv)) X = P; }); return X; }
function ksRoom(t) { let i = -1; (t.pen || []).forEach(function (P, j) { if (brBase(P.dex) === t.ks.b && !P.shiny && !P.held && (i < 0 || P.lv < t.pen[i].lv)) i = j; }); return i; } // the one in your pen that a better one of its line would take the place of
function ksMay(t, w) { return ksFits(t, w) && !!ksKin(t) && (!w.shiny || ksRoom(t) >= 0); } // with your party and your pen full: may you throw at it all the same?
function ksExtra(B, t, N) { // N has been caught with a full party: the one of yours it teaches, for it takes no place. null: it is kept like any other
  if (!t.self || !t.ks || t.ks.n < 2 || t.party.length < BR_PARTY || brBase(N.dex) !== t.ks.b) return null; const X = ksKin(t), full = (t.pen || []).length >= BR_PEN && !B.ex; if (!X) return null; if (!N.shiny && N.lv <= X.lv && X.hp > 0) return X; if (!full) return null;
  const i = ksRoom(t); if (i < 0) return X; B.feed.push({ msg: t.pen[i].m.name + ' made room for it, and went', col: '#c5cde4', life: 220, dex: t.dex }); t.pen.splice(i, 1); return null; }
function ksTeach(B, t, X) { const a = X.lv, b = a + 1; brGain(B, t, X, Math.round((b * b * b - a * a * a) / 2)); } // half a level
function ksGot(B, t, n, was, w, X) { // (your own page) what you get for it, and word of it. was: the streak before this catch
  const P = w.poke; if (n >= 3 && mlOk(B)) { const C = st.br.ml.c; if (n > C.chain) { C.chain = n; save(); mlSee(B); } }
  let candy = 0; if (n > 1 && n % KS_CANDY === 0) candy = brGive(t, { candy: 1 }) ? -1 : 1; if (candy < 0 && t.poke && t.poke.hp > 0) { ksTeach(B, t, t.poke); ksTeach(B, t, t.poke); } // (no room for another: what it is worth goes to the one that is out)
  if (n >= KS_SIGN) { const H = hwOf(B), e = H.ks; if (e && e.b === t.ks.b && e.n === n - 1 && H.e.indexOf(e) >= 0) { const q = brMePos(B); e.n = n; e.d = w.dex; e.t = B.t; e.x = q.x; e.y = q.y; H.e.sort(function (a, b) { return a.t - b.t; }); } else H.ks = hwAdd(B, 'streak', { d: w.dex, n: n, b: t.ks.b }); }
  ksGotFx(B, t, n, was, P, candy, X); }
// ----- more of them -----
function ksPick(B, t) { // the next wild one that comes out near t: one of them? Then where it lives, or null
  const K = t && t.ks; if (!K || !ksOn(B) || Math.random() >= ksAt(KS_COME, K.n)) return null; const x = islX(t), y = islY(t); let n = 0; for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (w.alive && !w.ob && Math.abs(w.poke.x - x) < 900 && Math.abs(w.poke.y - y) < 900 && ksFits(t, w)) n++; } if (n >= KS_MOST) return null;
  const W = wsWays(K.d, mpOf(B.rule.map)), H = W.wild.filter(function (h) { return B.hab[h] && B.hab[h].length; }); if (!H.length || !W.d0) return null; const g = rgAt(B.map, x, y), here = g ? RG_K[g] : ''; return { h: here && H.indexOf(here) >= 0 ? here : H[Math.floor(Math.random() * H.length)], d: W.d0, n: K.n }; }
function ksLv(K, lv) { const u = ksAt(KS_UP, K.n); return clamp(lv + u[0] + Math.floor(Math.random() * (u[1] - u[0] + 1)), BR_LV0, BR_LVMAX - 5); }
function ksShine(B, t, w) { // one of them has come out near t: a better chance that it is shiny
  if (!w || w.shiny || !ksOn(B) || !ksFits(t, w) || t.ks.n < 2 || Math.random() >= ksOdds(B, t.ks.n)) return; w.shiny = w.poke.shiny = 1; scGet(w.dex + SHI); }
function ksNear(B, w) { let b = 0; if (ksOn(B)) for (let i = 0; i < B.hum.length; i++) { const t = B.hum[i]; if (t.alive && t.ks && t.ks.n > 1 && ksFits(t, w) && Math.hypot(islX(t) - w.poke.x, islY(t) - w.poke.y) < 1500) b = Math.max(b, ksOdds(B, t.ks.n)); } return b; } // (an outbreak of the very kind: the better of the two chances counts)
// ----- the goal -----
function ksGoal(B, s, V, G) { // one more of them, when one is near
  const K = s.ks; if (G.k && K && K.b === G.kb && K.n > G.kn) { G.p = 1; return 80; } if (!K || K.n < 2 || !ksOn(B) || (G.k && K.b !== G.kb) || !V.P || V.wet || V.balls < 1 || (!G.k && V.hot) || (B.zone.phase >= 5 && V.n)) return 0;
  const w = glWild(B, s, V, G, function (w) { return ksFits(s, w) && w.free !== s ? (w.shiny ? -900 : 0) : 1e9; }); if (!w || !ksFits(s, w)) return 0; if (!G.k) { G.kb = K.b; G.kn = K.n; } const d = glFar(V, w), f = w.poke.hp / w.poke.mhp, n = K.n + 1;
  G.o = w; G.ic = 'streak'; G.give = true; G.p = clamp((1 - f) * 0.8, 0, 0.8); G.tx = w.shiny ? 'A shiny ' + w.poke.m.name + '!' : 'Catch another ' + w.poke.m.name; glDraw(B, V, w, G); if (d > 300) G.sub = n % KS_CANDY ? K.n + ' in a row: shiny ones get likelier' : 'One more brings a Rare Candy'; return (w.shiny ? 86 : 63 + Math.min(10, K.n * 2)) - d / 200; }
// ----- to keep and to tell -----
function ksOut(t) { return t.ks ? [t.ks.d, t.ks.n] : 0; }
function ksIn(v) { return Array.isArray(v) && BYDEX[v[0]] && v[1] >= 1 ? { d: v[0] | 0, b: brBase(v[0] | 0), n: Math.round(rnN(v[1], 1, 99)) } : null; }

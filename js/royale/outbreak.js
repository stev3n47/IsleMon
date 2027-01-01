'use strict';
// Royale: outbreaks (since 2.71.0): for a few minutes lots of one Pokémon gather in one place, and shiny ones are far more common there. The rules; how it looks and sounds: outbreakkit.js.
// ===== OUTBREAKS =====
// Twice in a long match, once in the shorter one (BR_CLK's ob: when; obn: how many come in all; obt: how long they stay). Where, who and when follow from the match's number (obInit), so everybody who
// plays today's match has the same. A few are there at once and more keep coming out of the grass until all of them have been. The fewer are still to come, the better the odds that the next one is shiny, so it
// pays to stay, and to fight for the place: rivals who hear of it go there too, a little after you do. Half way through a big one comes out, a stage further on if it can evolve: beaten, it leaves something behind.
// They are ordinary wild Pokémon otherwise (w.ob is what makes one of them this crowd's), only never shy and never the ones to start a fight: with this many of its own about, none of them worries.
//
// Online the host makes them; a guest hears when it begins, how many are left and when it is over (ob), and sees them like any other wild one.
const OB_R = 190, OB_GAP = 42, OB_UP = 9, OB_HEAD = 720, OB_BOT = 1700, OB_BOTS = 4, OB_SHINY = [1 / 20, 1 / 10], OB_BIG = 1.35, OB_KS = ['wait', 'on', 'done']; // how far the crowd spreads; the room between two; how many are about at once; the rivals' delay (12 s), how far they come for it and how many at once; how often one is shiny, before and after half of them have been; how big the big one is
const OB_HAB = [['tall', 3], ['grass', 2], ['forest', 1.5], ['shore', 1], ['rock', 0.6]], OB_NOT = new Set([11, 14, 63, 64, 113, 129]); // where, and how likely (each region that is there counts 2); not the cocoons, nor those that teleport away, and nobody wants to see thirty Magikarp on dry land
function obInit(B) { // as a match is set up (with random numbers of its own)
  B.ob = null; const C = B.clk; if ((B.rule.at && B.rule.at !== 'land') || !C.ob || !B.wk || B.nr || !B.hab || !B.plan) return; const L = [];
  C.ob.forEach(function (s, i) { const at = Math.round((s + Math.random() * 30 - 15) * 60 * B.sk), q = B.plan.z[i] ? obSpot(B, B.plan.z[i], L) : null, d = q ? obWho(B, q.h, L) : 0; if (d) L.push({ at: at, x: q.x, y: q.y, b: d, d: obForm(d, obLv(B, at)) }); });
  if (L.length) B.ob = { st: 'wait', i: 0, t: 0, n: 0, left: 0, big: 0, L: L }; }
function obLv(B, at) { return Math.max(BR_LV0, Math.round(4 + 44 * Math.min(1, at / 60 / (480 * brClkK(B)))) - 2); } // about how far the wild ones have got by then (brWildBand)
function obForm(b, lv) { let d = b; for (let k = 0; k < 2; k++) { const e = brEvoNext(d); if (!e || lv < e[1] || BYDEX[e[0]].bst > 480) break; d = e[0]; } return d; } // as far as that kind has evolved by then, but never thirty Charizard: at most the one that leads them is one
function obSpot(B, Z, L) { // open ground well inside circle Z, away from the towns, where such a Pokémon would live
  const M = B.map, H = B.hab, W = OB_HAB.filter(function (h) { return H[h[0]] && H[h[0]].length; }); for (let k = 1; k < RG_K.length; k++) if (RG_K[k] && H[RG_K[k]] && H[RG_K[k]].length > 60) W.push([RG_K[k], 2]); let all = 0; W.forEach(function (h) { all += h[1]; }); let b = null, bs = -1;
  for (let k = 0; k < 90 && !(k > 30 && bs > 0.92); k++) { let r = Math.random() * all, h = W[0]; for (let i = 0; i < W.length; i++) { h = W[i]; r -= h[1]; if (r <= 0) break; } const A = H[h[0]], c = A[Math.floor(Math.random() * A.length)], x = (c % ISL_N) * 8 + 4, y = Math.floor(c / ISL_N) * 8 + 4;
    if (Math.hypot(x - Z.x, y - Z.y) > Math.max(120, Z.r * 0.8 - OB_R * 0.5) || !islReach(M, x, y) || M.towns.some(function (T) { return Math.hypot(T.x - x, T.y - y) < 420; }) || L.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 900; }) || (B.chp && Math.hypot(B.chp.x - x, B.chp.y - y) < 420)) continue;
    let n = 0; for (let j = 0; j < 32; j++) { const a = j * 2.39996, e = OB_R * Math.sqrt((j + 0.5) / 32), X = x + islCos(a) * e, Y = y + islSin(a) * e; if (islFree(M, X, Y) && islTerAt(M, X, Y) > TT.SHAL && islReach(M, X, Y)) n++; } if (n / 32 > bs) { bs = n / 32; b = { x: x, y: y, h: h[0] }; } }
  return bs > 0.4 ? b : null; }
function obWho(B, h, L) { // one of those who live there; the rare ones have a better chance than in the wild
  const A = ((brMix || BR_HAB)[h] || []).filter(function (e) { return BYDEX[e[0]] && !OB_NOT.has(e[0]) && !L.some(function (q) { return q.b === e[0]; }); }); let r = A.reduce(function (a, e) { return a + Math.sqrt(e[1]); }, 0) * Math.random(); for (let i = 0; i < A.length; i++) { r -= Math.sqrt(A[i][1]); if (r <= 0) return A[i][0]; } return A.length ? A[0][0] : 0; }
function obOn(B) { return !!B.ob && B.ob.st === 'on'; }
function obNow(B) { return obOn(B) ? B.ob.L[B.ob.i] : null; } // the one going on: where, and who (d)
function obName(B) { return BYDEX[B.ob.L[B.ob.i].d].name; }
function obDry(B, E) { const Z = B.zone; return Z.state === 'off' || Math.hypot(E.x - Z.cx, E.y - Z.cy) < Z.r - OB_R * 0.6; } // is it clear of the storm there?
function obLen(B) { return B.clk.obt * 60 * B.sk; }
function obIn(E, x, y, m) { return (x - E.x) * (x - E.x) + (y - E.y) * (y - E.y) < (OB_R + m) * (OB_R + m); }
function obOf(B, w) { const E = obNow(B); return !!E && w.wild && w.alive && !w.raid && !w.roam && !w.gym && !w.room && (w.ob ? true : !!RN && !RN.host && obIn(E, w.poke.x, w.poke.y, 160) && brBase(w.dex) === brBase(E.b)); } // is it one of the crowd? (a guest goes by its kind)
// ----- each step -----
function obStep(B) { // (the host; a guest hears of it)
  const K = B.ob; if (!K || K.st === 'done') return; if (RN && !RN.host) { if (K.st === 'on' && K.big > 1 && B.t % 20 === 7) { const w = RN.W.get(K.big); if (w && w.alive) w.poke.big = OB_BIG; } return; } const E = K.L[K.i];
  if (K.st === 'wait') { if (B.t % 30 || B.ph !== 'play' || B.won || brClock(B) < E.at) return; if (!obDry(B, E) || brClock(B) > E.at + obLen(B)) obNext(B); else obBegin(B); return; } /* (a match that starts after it, or a circle that has gone over it: not that one) */
  if (B.t % 40 !== 7) return; let up = 0; for (let i = 0; i < B.wilds.length; i++) if (B.wilds[i].ob && B.wilds[i].alive) up++;
  if (B.t - K.t > obLen(B) || !obDry(B, E) || B.won) { obOver(B, 1); return; } if (up < Math.min(OB_UP, 3 + Math.round(B.clk.obn / 3)) && K.n > 0 && obPut(B, K, E, true)) up++; const left = K.n + up; if (!left) { obOver(B, 0); return; } if (left !== K.left) { K.left = left; if (RN) rnEmit(['ob', 1, left, K.big]); } }
function obBegin(B) { const K = B.ob, E = K.L[K.i]; K.st = 'on'; K.t = B.t; K.n = Math.max(8, Math.round(B.clk.obn * clamp(B.wk, 0.5, 1.2))); K.all = K.n; K.big = 0; for (let i = 0; i < OB_UP; i++) obPut(B, K, E, false); K.left = K.all; if (RN) rnEmit(['ob', 0, K.i, K.all]); obCameFx(B); }
function obNext(B) { const K = B.ob; K.t = B.t; K.n = K.left = K.big = 0; if (K.i + 1 < K.L.length) { K.i++; K.st = 'wait'; } else K.st = 'done'; }
function obOver(B, how) { // how: 1 those that are left move on, 0 there are none left
  obOverFx(B, how); if (RN && RN.host) rnEmit(['ob', 2, how]); for (let i = 0; i < B.wilds.length; i++) B.wilds[i].ob = 0; obNext(B); }
function obOdds(B, K) { return OB_SHINY[K.n > K.all / 2 ? 0 : 1] * (twIs(B, 'shiny') ? 2 : 1); }
function obPut(B, K, E, sees) { // one more of them; sees: it comes out while people may be looking
  const M = B.map, Z = B.zone; for (let k = 0; k < 24; k++) { const a = Math.random() * 6.2832, e = OB_R * Math.sqrt(Math.random()), x = Math.round(E.x + Math.cos(a) * e), y = Math.round(E.y + Math.sin(a) * e * 0.8); if (!islFree(M, x, y) || islTerAt(M, x, y) <= TT.SHAL || !islReach(M, x, y) || Math.hypot(x - Z.cx, y - Z.cy) > Z.r - 30) continue;
    let no = false; for (let i = 0; i < B.wilds.length && !no; i++) { const o = B.wilds[i]; no = o.alive && !o.room && Math.abs(o.poke.x - x) < OB_GAP && Math.abs(o.poke.y - y) < OB_GAP * 0.8; } for (let i = 0; i < B.tr.length && !no && sees; i++) { const t = B.tr[i]; no = t.alive && !t.sky && !t.room && Math.abs(t.x - x) < 60 && Math.abs(t.y - y) < 50; } if (no && k < 20) continue;
    const med = B.ex ? exMid(B, E.x, E.y) : brMedLv(B), big = !K.big && K.n <= K.all / 2, ev = big ? brEvoNext(E.d) : null, L = big ? clamp(med + 2, BR_LV0 + 2, BR_LVMAX - 5) : Math.max(BR_LV0, med - 1 - Math.floor(Math.random() * 4)), w = brWild(B, ev && L >= ev[1] - 8 ? ev[0] : E.d, L, x, y, false, false), P = w.poke; w.ob = 1; w.shy = false; if (P.nap && Math.random() < 0.6) P.nap = 0;
    if (!w.shiny && Math.random() < Math.max(obOdds(B, K), ksNear(B, w))) { w.shiny = P.shiny = 1; scGet(P.dex + SHI); } if (big) { K.big = w.wid || 1; w.ob = 2; P.big = OB_BIG; P.nap = 0; P.hpx *= 1.7; P.mhp = P.hp = Math.round(P.mhp * 1.7); } K.n--; if (sees) obPutFx(B, w); return w; }
  return null; }
function obDown(B, w) { if (w.ob !== 2) return; const D = w.poke; brDrop(B, { x: D.x, y: D.y, tier: 2, kind: 'drop', items: { candy: 1, ultra: 2, hyper: 1 }, drop: true, ph: 0 }); } // the big one is beaten
// ----- the rivals -----
function obWant(B, t, zx, zy, zr) { // does this rival go there? It has heard of it, it is fit, and there is still something to be had
  const K = B.ob, E = obNow(B); if (!E || B.t - K.t < OB_HEAD || K.left < 3 || t.ride || !t.poke || t.poke.hp < t.poke.mhp * 0.5 || t.sky || (brIx(B, t) * 7 + B.seed) % 10 > 6) return null; const d = Math.hypot(E.x - t.x, E.y - t.y); if (d > OB_BOT || Math.hypot(E.x - zx, E.y - zy) > zr || B.t - (t.pvpT || -1e9) < 240) return null;
  if (t.obG === E) return E; let n = 0; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive && B.others[i].obG === E) n++; return n < OB_BOTS ? E : null; }
function obWay(B, t) { // on its way. false: it is there (and sees to those near it), or it is over
  const E = t.obG; if (E !== obNow(B)) { t.obG = null; return false; } const i = brIx(B, t), x = E.x + (i % 3 - 1) * 70, y = E.y + (i % 2 ? 40 : -40); if (Math.hypot(x - t.x, y - t.y) < 60) return false; t.destX = x; t.destY = y; t.goIn = false; t.holdT = 0; t.why = 'crowd'; return true; }
// ----- online -----
function obNews(B, p, a) { // (a guest) word from the host
  const K = B.ob; if (!K) return; if (a[1] === 0) { if (!K.L[a[2]]) return; K.i = a[2] | 0; K.st = 'on'; K.t = B.t; K.all = K.left = clamp(a[3] | 0, 1, 99); K.big = 0; obCameFx(B); return; } if (K.st !== 'on') return; if (a[1] === 1) { K.left = clamp(a[2] | 0, 0, 99); K.big = rnN(a[3], 0, 1e9); } else if (a[1] === 2) obOver(B, a[2] ? 1 : 0); }
function obState(B) { const K = B.ob; return !K ? 0 : [OB_KS.indexOf(K.st), K.i, B.t - K.t, K.all || 0, K.left, K.big]; } // (for who comes back, or as one starts)
function obStateIn(B, D) { const K = B.ob; if (!K || !Array.isArray(D) || !OB_KS[D[0]] || !K.L[D[1]]) return; K.st = OB_KS[D[0]]; K.i = D[1] | 0; K.t = B.t - rnN(D[2], 0, 1e6); K.all = clamp(D[3] | 0, 0, 99); K.left = clamp(D[4] | 0, 0, 99); K.big = rnN(D[5], 0, 1e9); }
function obTake(B, D) { // (this page is the host from here on) who is one of them the old host's notes say; how many are still to come follows from how many are left
  const K = B.ob; if (!K || K.st !== 'on') return; let up = 0; B.wilds.forEach(function (w) { if (!w.ob || !w.alive) return; up++; if (K.big && w.wid === K.big) { w.ob = 2; w.poke.big = OB_BIG; } }); K.n = D ? clamp(D[0] | 0, 0, 99) : Math.max(0, K.left - up); }

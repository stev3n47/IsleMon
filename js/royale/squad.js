'use strict';
// Royale: a rival's whole team: everyone in it grows, and the right one comes out.
// ===== RIVALS RAISE THEIR WHOLE TEAM (since 2.64.0) =====
// A rival had one Pokémon it fought with, and two it had once caught. Whoever beat that one walked through the rest, so the last fights of a match were the easiest.
// Now it trains them all: out of a fight it sends out one that has fallen behind and looks for wild ones that suit it. When a trainer comes near, its best comes out, and a good
// trainer picks whichever is strong against what stands opposite, and changes again when you do. How many it raises, and how well it picks, goes by its rank.
const SQ_N = [1, 2, 3, 3], SQ_EYE = [0, 0.5, 1, 1], SQ_NEED = [9, 0.4, 0.25, 0.18], SQ_GAP = 3, SQ_SHARE = 0.06; // by rank, Rookie to Leader: how many it raises; how much it goes by types; how much better one has to be to be sent out in a fight. The levels behind at which one is trained; and what each level behind its best adds to a benched one's share of the EXP (yours too)
const SQ_HIT = [[0, 0.6], [0.3, 0.75], [0.6, 0.86], [1.5, 1], [3, 1.2], [9, 1.32]], SQ_TAKE = [[0, 1.2], [0.3, 1.14], [0.6, 1.08], [1.5, 1], [3, 0.86], [9, 0.76]]; // what being strong or weak is worth: [up to this multiplier, times]
function sqBy(T, m) { for (let i = 0; i < T.length; i++) if (m <= T[i][0]) return T[i][1]; return 1; }
function sqShare(t, P) { let b = 0; for (let i = 0; i < t.party.length; i++) b = Math.max(b, t.party[i].lv); return 0.5 + Math.min(0.5, Math.max(0, b - P.lv - SQ_GAP) * SQ_SHARE); } // a benched one's part of what the one out earns: half, and up to all of it the further behind it is
function sqTypes(P, D) { // how P's kind and moves stand against D: over 1 is good for P
  let a = 0; for (let i = 0; i < P.mv.length; i++) { const m = BRM[P.mv[i]]; if (m && m.p > 0) a = Math.max(a, typeMul(m.t, D.m) * (P.m.ty.indexOf(m.t) >= 0 ? 1 : 0.8)); } let d = 0; for (let i = 0; i < D.m.ty.length; i++) d = Math.max(d, typeMul(D.m.ty[i], P.m)); return sqBy(SQ_HIT, a) * sqBy(SQ_TAKE, d); }
function sqWorth(t, P, D) { const e = SQ_EYE[t.tier] || 0; return bdWorth(P) * (0.6 + 0.4 * P.hp / P.mhp) * (D && e ? 1 + (sqTypes(P, D) - 1) * e : 1); } // what sending it out is worth right now
function sqPick(t, D) { let j = -1, b = -1; for (let i = 0; i < t.party.length; i++) { const p = t.party[i], v = p.hp > 0 && !p.evo && !(t.two && t.two.poke === p) ? sqWorth(t, p, D) : -1; if (v > b) { b = v; j = i; } } return j; }
function sqFoe(B, t) { // the trainer it is up against: the nearest within 460, with a Pokémon out
  let F = null, b = 460 * 460; for (let i = 0; i < B.tr.length; i++) { const o = B.tr[i]; if (!o.alive || o.sky || brOwn(o, t) || !o.poke || o.poke.hp <= 0 || (o.room || null) !== (t.room || null)) continue; const dx = o.x - t.x, dy = o.y - t.y, d = dx * dx + dy * dy; if (d < b) { b = d; F = o; } } return F; }
function sqTrain(B, t) { // the one to be trained now: of those it raises, the lowest that is fit and has fallen behind; -1: none
  if (!(SQ_N[t.tier] > 1) || t.party.length < 2 || B.zone.phase > 3 || B.t - (t.pvpT || -1e9) < 600 || t.gyG || t.cmG || t.rkG || t.ride) return -1; const L = t.party.slice().sort(function (a, b) { return bdWorth(b) - bdWorth(a); }).slice(0, SQ_N[t.tier]), top = L.reduce(function (n, p) { return Math.max(n, p.lv); }, 0); let W = null;
  L.forEach(function (p) { if (p.hp > p.mhp * 0.6 && !p.evo && !(t.two && t.two.poke === p) && top - p.lv >= SQ_GAP && (!W || p.lv < W.lv)) W = p; }); return W ? t.party.indexOf(W) : -1; }
function sqTurn(B, t) { // three times a second, for each rival: is somebody else's turn? true: it has sent one out
  const P = t.poke; if (!P || P.hp <= 0 || P.evo || t.swapCd > 0) return false; const F = sqFoe(B, t);
  if (F) { const need = t.sqT ? 0.05 : SQ_NEED[t.tier] === undefined ? 9 : SQ_NEED[t.tier]; if (!t.sqT && B.t - (t.sqL || -1e9) < 480) return false; const j = sqPick(t, F.poke); if (j < 0 || t.party[j] === P || sqWorth(t, t.party[j], F.poke) < sqWorth(t, P, F.poke) * (1 + need)) { if (j >= 0) t.sqT = 0; return false; }
    if (!brSwap(B, t, j)) return false; t.sqT = 0; t.sqL = B.t; if (F.self && brNear(B, t.x, t.y)) brTxt(B, t.x, t.y - 62, 'Go, ' + t.poke.m.name + '!', '#ffe08a', false, t.y); return true; } // (t.sqT: the one out is only being trained, so its best takes over at once)
  if (brFoeNear(B, t, 420)) return false; const j = sqTrain(B, t);
  if (j < 0) { t.sqT = 0; return bdBack(B, t); } if (t.party[j] === P) { t.sqT = 1; return false; } if (B.t - (t.sqL || -1e9) < 900) return false; if (!brSwap(B, t, j)) return false; t.sqT = 1; t.sqL = B.t; return true; }

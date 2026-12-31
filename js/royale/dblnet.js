'use strict';
// Royale: double battles online (since 2.84.0). The rules: double.js; how a match is shared: online.js.
// ===== TWO AT YOUR SIDE, ONLINE =====
// The second one is told of as the first is: by the machine that decides about its trainer. It has a row of its own beside the trainer's (id 500 + ni: where it is, who it is, its HP and what ails it).
// Whatever it does, or is done to it, travels in the same events as ever, with that number in place of its trainer's: before such an event is read the two change places here too (dbOpen), so that
// everything in online.js goes for it as it stands, and right after they change back. When the two change over for good the trainer's row names the other one, and the second's row follows it.
const DB_EV = { c: [1], ra: [1], cq: [1], cx: [1], uh: [1], hl: [1], ab: [1], fn: [1], ft: [1, 2], at: [1, 2], h: [2, 1], n: [2, 1], g: [1], hc: [2], xc: [1], xp: [0, 1] }; // where in an event the number of whoever it is about stands (it has to be out), and that of who did it (0: nobody has to)
function dbSec(t, P) { return !!t.two && !!P && P === (t.dbl ? t.poke : t.two.poke); } // is P the second of t's two, whichever stands where just now?
function dbPid(t, P) { return dbSec(t, P) ? 500 + t.ni : rnId(t); }
function dbObj(B, id) { return id >= 500 && id < 1000 ? (B.nt[id - 500] || {}).two || null : rnObj(B, id); } // whom somebody holds: the second itself, not its trainer
function dbOpen(B, p, e) { // before an event is read. null: it is about one that is no longer out here
  const k = Array.isArray(e) ? e[0] : '', S = rnHas(DB_EV, k) ? DB_EV[k] : null, F = []; if (!S) return F; const turn = function (t) { if (!t || !t.two || !t.two.poke || t.dbl) return false; dbFlip(t); F.push(t); return true; }, of = function (i) { const v = i ? e[i] : -1; return v >= 500 && v < 1000 ? B.nt[v - 500] || null : null; };
  if (of(S[0]) && !turn(of(S[0]))) return null; if (of(S[1])) turn(of(S[1])); if ((k === 'hc' && e[12]) || (k === 'xc' && e[5])) turn(B.nt[p.ni]); return F; }
function dbShut(F) { F.forEach(function (t) { if (t.dbl) dbFlip(t); }); }
// ----- its row -----
function dbRowS(B, t) { // where it is, which way it faces, its number, kind and level, HP, what ails it, what it evolves into, what it holds. All 0: there is none out
  const u = t.two; if (u.nRt === B.t) return u.nR; u.nRt = B.t; if (t.net && u.nS) return u.nR = u.nS.slice(); const P = t.alive ? u.poke : null; if (P && !P.no) P.no = t.noN = (t.noN || 0) + 1;
  return u.nR = P ? [Math.round(P.x * 2), Math.round(P.y * 2), rnA(P.fx, P.fy), P.no, P.dex, P.lv, rnHpN(P.hp, 1), P.mhp, rnBits(P), P.evo ? P.evo.to : 0, rnGear(P)] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }
function dbHot(S, O) { return !O || S[3] !== O[3] || S[4] !== O[4] || (S[6] > 0) !== (O[6] > 0) || S[9] !== O[9] || !!((S[8] ^ O[8]) & 508928) || Math.abs(S[0] - O[0]) + Math.abs(S[1] - O[1]) > 800; } // told at once: another one, whatever changes how it looks, or that it went through a door
function dbDiff(t, S, O) { if (O && S[3] !== O[3]) { O = O.slice(); O[6] = -1; } return rnDiff(500 + t.ni, S, O); }
function dbTell(B, p, s, T) { // (the host, after the trainers' rows) as often as theirs
  for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (!t.two || (t === s && t.net)) continue; const R = p.T.get(500 + i), S = dbRowS(B, t); if (!dbHot(S, R && R.S) && !(t.nUp >= R.t) && B.t - R.t < (!S[3] ? 60 : rnSees(p, S[0] / 2, S[1] / 2, RN_CLOSE) ? 4 : brOwn(t, s) ? 8 : rnSees(p, S[0] / 2, S[1] / 2) ? 12 : 60)) continue; const a = dbDiff(t, S, R && R.S); p.T.set(500 + i, { S: S, t: B.t }); if (a) T.push(a); } }
function dbTellOwn(B, s, T) { // (a guest) and yours
  const u = s.two; if (!u) return; const O = RN.sS2, S = dbRowS(B, s); if (O && B.t - RN.sT2 < 3 && B.t >= RN.sT2 && !dbHot(S, O)) return; const a = dbDiff(s, S, O); RN.sS2 = S; RN.sT2 = B.t; if (a) T.push(a); }
function dbRow(B, p, a) { // word of somebody's second
  const t = B.nt[a[0] - 500], u = t && t.two; if (!u || !t.net || t.self || (RN.host && t.ni !== p.ni)) return; const first = !u.nS, S = first ? (u.nS = []) : u.nS, x0 = S[0] / 2, y0 = S[1] / 2, n0 = S[3], dt = B.t - (u.nT || 0); rnPatch(S, a); if (!t.alive) return; let P = u.poke; const no = S[3], X = S[0] / 2, Y = S[1] / 2, see = !first && !t.sky && brNear(B, X, Y); const go = !first && no === n0 && (S[8] & 32) && dt > 0 && dt < 20 && Math.hypot(X - x0, Y - y0) < 7 * dt ? 1 / dt : 0; u.nT = B.t; u.nvx = go ? (X - x0) * go : 0; u.nvy = go ? (Y - y0) * go : 0; // (how fast it was going: what is between two words of it)
  if (!no || !BYDEX[S[4]]) { if (P && P.hp > 0) { if (see) brBallIn(B, P); u.poke = null; } return; }
  if (!P || P.no !== no) { if (P && !P.no && P.dex === S[4]) P.no = no; else {
    const L = RN.host ? t.party.filter(function (q) { return q !== P && q !== t.poke; }) : []; let N = L.find(function (q) { return q.no === no; }) || L.find(function (q) { return !q.no && q.dex === S[4]; }); if (N) { N.x = X; N.y = Y; N.z = 0; N.cast = N.act = N.evo = null; } else N = brMon(S[4], S[5], X, Y); if (P) { if (see && P.hp > 0) brBallIn(B, P); else abIn(P); }
    N.no = no; N.an = ''; N.mgN = B.t; N.faintT = 0; u.poke = P = N; if (see && S[6] > 0) { sfx('swap'); pfxPlay('spawn/poof', N.x, N.y + 2); cry(brVo(N), 1, 0.18); if (S[8] & 16) { N.shiny = 1; brShine(B, N); } } } }
  if (RN.host) { const L = t.party, i = L.findIndex(function (q) { return q === P || q.no === P.no; }); if (i >= 0) L[i] = P; else if (L.length < BR_PARTY) L.push(P); }
  dbAs(t, function () { rnMonRow(B, t, P, S[4], S[5], S[6], S[7], S[8], S[9], S[10] | 0, see); }); dbNetHp(t); }
function dbNetHp(t) { // its HP as it was last told, less what your own moves have done since
  const u = t.two, S = u.nS, P = u.poke; if (!t.net || !S || !P || !t.alive || !(S[6] > 0) || P.no !== S[3]) return; let v = 0; for (let i = 0; i < RN.pc.length; i++) if (RN.pc[i].P === P) v += RN.pc[i].v; P.hp = Math.max(1, S[6] - v); }
function dbCross(t, no) { const u = t.two, P = t.poke; if (u && no && u.poke && u.poke.no === no && !(P && P.no === no)) { t.poke = u.poke; u.poke = P; } } // (from rnTrRow) the two have changed over there: so they do here, without a ball
// ----- the puppets, and whoever takes them over -----
function dbPup(B, t) { // (from rnPups) another machine's second, a tick at a time
  const u = t.two, S = u.nS, P = u.poke; if (P && S) { dbFlip(t); try { const n = Math.min(14, B.t - (u.nT || 0)); if (P.hp > 0 && P.no === S[3]) rnMonAt(P, S[0] / 2 + (u.nvx || 0) * n, S[1] / 2 + (u.nvy || 0) * n, S[2], S[8]); rnMonTick(B, t); } finally { if (t.dbl) dbFlip(t); } if (u.poke && u.poke.hp <= 0 && !(u.poke.faintT > 0)) u.poke = null; } dbLike(u); }
function dbDrive(B, t) { // (from rnDrive) from here on this page moves it
  const u = t.two, P = u.poke; u.nS = null; u.nRt = -1; u.foe = u.last = null; u.sendT = 0; u.think = 20; if (!P) return; if (t.party.indexOf(P) < 0) { u.poke = null; return; } P.guard = P.haste = P.power = 0; if (P.st) P.st.t = Math.min(P.st.t, BR_STT[P.st.k]); if (P.conf > 0) P.conf = 60; P.seed = null; dbEvo(B, t); if (u.poke) u.pref = brPref(u.poke); }
function dbEvo(B, t) { if (t.two && t.two.poke && t.two.poke.evo) dbAs(t, function () { rnEvoNow(B, t); }); }
function dbAt(t) { return t.two && t.two.poke ? t.party.indexOf(t.two.poke) : undefined; } // (for the copy of a party) which of them is the second; for a match with one each it isn't there at all
function dbBack(t, i) { const u = t.two; if (!u) return; u.poke = null; u.next = Number.isInteger(i) ? t.party[i] || null : null; u.nS = null; u.nRt = -1; u.foe = u.last = u.lock = null; u.sendT = DB_TURN; } // a party that has just come over the wire: it comes out again by itself
function dbOff(t) { const u = t.two; if (!u) return; if (u.poke) u.poke.cast = u.poke.act = null; u.poke = null; u.alive = false; } // t is out

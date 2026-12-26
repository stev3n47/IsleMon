'use strict';
// Royale: what wild Pokémon do while nobody bothers them (since 2.15.0): they graze, drink, play, stalk each other, keep out of the rain or dance in it, leap out of
// the water, look up as you pass, and run from the storm; herds go about together, and some have their young with them. wilds.js asks what is next (lfPick) and
// where that leads (lfStep). None of it touches what counts: not their strength, not their temper, not how easily they are caught.
const LF = { EAT: 1, DRINK: 2, SHADE: 3, DANCE: 4, SHAKE: 5, LEAP: 6, PLAY: 7, FLEE: 8, STALK: 9, LOOK: 10, BASK: 11, GO: 12 }; // w.lk: what it is doing right now (0: nothing, or on its way there); GO: only going somewhere
const LF_PREY = { 16: [10, 13], 21: [10, 13, 19], 396: [10, 13], 661: [10, 13], 821: [10, 13], 198: [10, 13, 19], 278: [767, 98], 52: [19, 16, 396], 23: [19, 16], 58: [52], 228: [179, 19], 403: [19, 161], 744: [19, 50], 215: [16, 396, 220], 335: [336], 336: [335], 163: [10, 13, 165, 19], 276: [265, 10, 13], 519: [540, 10, 13], 731: [736, 10], 261: [263, 161], 509: [504, 572], 734: [19, 731], 827: [819, 824] }; // who goes after whom, by the first of their line (as the Pokédex tells it). Nobody is ever caught
const LF_DRY = new Set(['fire', 'ghost', 'steel', 'rock', 'ground']), LF_NOFOOD = new Set(['ghost', 'steel', 'poison', 'electric', 'ice', 'dark', 'dragon']), LF_V = [0, 0, 0], LF_LEAP = 46;
function lfIs(m, S) { return m.ty.some(function (t) { return S.has(TY[t]); }); }
function lfLine(w) { return w.ln0 === w.dex ? w.lnB : (w.ln0 = w.dex, w.lnB = brBase(w.dex)); } // the first of its line, worked out once
function lfCalm(w) { const P = w.poke; return w.alive && !w.raid && !w.roam && !w.gym && !w.net && !w.cocoon && !w.foe && !(w.fleeT > 0) && !w.cap && !P.nap && !P.evo && !P.st && !w.free && P.hp >= P.mhp; } // nothing on its mind
function lfWho(B, P, r) { let q = null, bd = r * r; for (let i = 0; i < B.tr.length; i++) { const o = B.tr[i]; if (!o.alive || o.sky || o.room || o.sneak) continue; const d = (o.x - P.x) * (o.x - P.x) + (o.y - P.y) * (o.y - P.y); if (d < bd) { bd = d; q = o; } } return q; } // the nearest trainer it would notice
function lfWay(M, x0, y0, x1, y1, cut) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.floor((d - (cut || 0)) / 8); for (let i = 1; i <= n; i++) { const k = i * 8 / d; if (!islFree(M, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k)) return false; } return true; } // nothing in between
function lfShore(M, P) { // the nearest place to drink: where to stand, and which way the water is
  if (islTerAt(M, P.x, P.y) <= TT.SHAL) return null; let best = null, bd = 190; for (let k = 0; k < 16; k++) { const a = k * 0.3927, c = Math.cos(a), s = Math.sin(a); let r = 8; for (; r < bd; r += 8) { const x = P.x + c * r, y = P.y + s * r; if (islTerAt(M, x, y) <= TT.SHAL) { if (r > 16) { bd = r; best = { x: P.x + c * (r - 9), y: P.y + s * (r - 9), fx: c, fy: s }; } break; } if (!islFree(M, x, y)) break; } } return best; }
function lfTree(B, w, R) { // the nearest tree to stand under, a little to one side so that two find room
  const M = B.map, P = w.poke; let best = null, bd = R; for (let cj = Math.max(0, Math.floor((P.y - R) / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor((P.y + R) / ISL_CH)); cj++) for (let ci = Math.max(0, Math.floor((P.x - R) / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor((P.x + R) / ISL_CH)); ci++) { const bin = M.bins[cj * ISL_NCH + ci]; if (!bin) continue;
    for (let k = 0; k < bin.length; k++) { const p = bin[k]; if (!/tree$/.test(p.k) || p.big || p.gone) continue; const d = Math.hypot(p.x - P.x, p.y + 7 - P.y); if (d >= bd) continue; const x = p.x + ((w.hx | 0) % 3 - 1) * 13, y = p.y + 7; if (!islFree(M, x, y) || !lfWay(M, P.x, P.y, x, y, 4)) continue; bd = d; best = { x: x, y: y, fx: 0, fy: 1 }; } }
  return best; }
function lfIn(B, x, y, m) { const Z = B.zone, q = Z.closing, r = (q ? Z.targetR : Z.r) - m, dx = x - (q ? Z.tcx : Z.cx), dy = y - (q ? Z.tcy : Z.cy); return r > 0 && dx * dx + dy * dy < r * r; } // well inside the circle (the next one, once it is known)
function lfPlan(w, k, x, y, sp, t, o) { w.lk = 0; w.lp = Object.assign({ k: k, x: x, y: y, sp: sp, t: t, T: t + 700, b: 0, fx: 0, fy: 0 }, o); return true; } // t: how long, once it is there
function lfDo(B, w, k) { w.lk = k; w.l0 = B.t; }
function lfEnd(w) { w.lp = null; w.lk = 0; w.wT = 40 + Math.floor(Math.random() * 120); }
function lfBump(B, w) { w.lc = ((w.lc || 0) + 1) & 7; w.lh = B.t; } // a hop, and a note or a ! over its head (counted, so that a guest hears of each)
function lfHerd(w) { const r = w.group && w.group.alive ? w.group : w; return r.herd ? [r].concat(r.herd) : [w]; } // everybody it belongs to, the one they follow first
function lfPick(B, w) { // it has stood about for a while: what next? true: it has something to do
  if (w.net || w.raid || w.gym || w.cocoon || w.free) return false; const P = w.poke, M = B.map, m = P.m, wx = wxNow(B), kin = wx && wxKin(m, wx), r = Math.random();
  if (w.aqua) return r < 0.42 ? lfPlan(w, LF.LEAP, P.x, P.y, 0.5, LF_LEAP) : false;
  if (w.group && !w.group.alive) w.group = null; const top = w.group;
  if (top && Math.hypot(top.hx - w.hx, top.hy - w.hy) > 70) { const q = islLand(M, Math.random, top.hx, top.hy, 40, 12); if (q && lfWay(M, P.x, P.y, q.x, q.y)) { w.hx = q.x | 0; w.hy = q.y | 0; return lfPlan(w, LF.GO, q.x, q.y, 0.8, 1); } } // it catches up with its own
  if (wx === 1 && !kin && r < 0.85) { const q = lfTree(B, w, 170); if (q) return lfPlan(w, LF.SHADE, q.x, q.y, 1.05, 200, { wx: 1, fy: 1 }); }
  if (wx === 1 && kin && r < 0.6) return lfPlan(w, LF.DANCE, w.hx + Math.random() * 40 - 20, w.hy + Math.random() * 40 - 20, 0.6, 144 + Math.floor(Math.random() * 5) * 48, { a: Math.floor(Math.random() * 4) });
  if (wx === 2) { if (kin && r < 0.5) return lfPlan(w, LF.BASK, P.x, P.y, 0.5, 260 + Math.floor(Math.random() * 300), { fy: 1 }); if (!kin && r < 0.3) { const q = lfTree(B, w, 130); if (q) return lfPlan(w, LF.SHADE, q.x, q.y, 0.6, 240, { wx: 2, fy: 1 }); } }
  const q = Math.random(), calm = lfCalm(w) && !lfWho(B, P, 170);
  if (calm && q < 0.16) { const o = lfMate(B, w); if (o) { const C = { cx: (w.hx + o.hx) / 2, cy: (w.hy + o.hy) / 2 }; [w, o].forEach(function (e, i) { lfPlan(e, LF.PLAY, 0, 0, 0, 460, Object.assign({ o: i ? w : o, it: !i, n: 0, cd: 20, a: Math.random() * 6.28 }, C)); lfDo(B, e, LF.PLAY); }); return true; } }
  if (calm && q < 0.34 && LF_PREY[lfLine(w)]) { const o = lfFind(B, w, 260, function (e) { return LF_PREY[w.lnB].indexOf(lfLine(e)) >= 0 && lfWay(M, P.x, P.y, e.poke.x, e.poke.y, 10); }); if (o) { lfPlan(w, LF.STALK, 0, 0, 0, 500, { o: o }); lfDo(B, w, LF.STALK); return true; } }
  if (w.herd && q > 0.8) { const g = lfRoam(B, w); if (g) return true; }
  if (!lfIs(m, LF_DRY) && q > 0.34 && q < 0.5) { let any = false; lfHerd(w).forEach(function (e) { if (e !== w && (!lfCalm(e) || e.group !== w)) return; const s = lfShore(M, e.poke); if (s && lfIn(B, s.x, s.y, 20)) { lfPlan(e, LF.DRINK, s.x, s.y, 0.6, 180 + Math.floor(Math.random() * 160), { fx: s.fx, fy: s.fy }); any = any || e === w; } }); if (any) return true; } // (a herd goes to the water together)
  if (!lfIs(m, LF_NOFOOD) && q < 0.75) { for (let k = 0; k < 4; k++) { const a = Math.random() * 6.2832, d = 10 + Math.random() * 44, x = w.hx + Math.cos(a) * d, y = w.hy + Math.sin(a) * d, g = islTerAt(M, x, y); if ((g === TT.GRASS || g === TT.TALL || g === TT.FOREST) && islFree(M, x, y) && lfWay(M, P.x, P.y, x, y)) return lfPlan(w, LF.EAT, x, y, 0.5, 170 + Math.floor(Math.random() * 230)); } }
  return false; }
function lfFind(B, w, R, f) { const P = w.poke; let q = null, bd = R * R; for (let i = 0; i < B.wilds.length; i++) { const e = B.wilds[i]; if (e === w || !lfCalm(e) || e.aqua || (e.lp && e.lp.o)) continue; const d = (e.poke.x - P.x) * (e.poke.x - P.x) + (e.poke.y - P.y) * (e.poke.y - P.y); if (d < bd && f(e)) { bd = d; q = e; } } return q; }
function lfMate(B, w) { return w.agg ? null : lfFind(B, w, 150, function (e) { return !e.agg && (e.group === w || w.group === e || (w.group && e.group === w.group) || lfLine(e) === lfLine(w)) && lfWay(B.map, w.poke.x, w.poke.y, e.poke.x, e.poke.y); }); } // someone of its own kind to play with
function lfRoam(B, w) { // the herd moves on to fresh grass, one after another
  const M = B.map, q = islLand(M, Math.random, w.hx, w.hy, 230, 14); if (!q || Math.hypot(q.x - w.hx, q.y - w.hy) < 100 || !lfIn(B, q.x, q.y, 90) || islTerAt(M, q.x, q.y) < TT.GRASS || islTerAt(M, q.x, q.y) > TT.FOREST || !lfWay(M, w.poke.x, w.poke.y, q.x, q.y)) return false;
  lfHerd(w).forEach(function (e, i) { if (e !== w && !lfCalm(e)) return; const s = i ? islLand(M, Math.random, q.x, q.y, 34, 10) || q : q; e.hx = s.x | 0; e.hy = s.y | 0; lfPlan(e, LF.GO, s.x, s.y, 0.72, 1, { wait: i * 22 }); }); return true; }
function lfStep(B, w) { // one step of it: LF_V is which way and how fast. false: it is through with it
  const P = w.poke, L = w.lp, V = LF_V; V[0] = V[1] = V[2] = 0; if (--L.T <= 0 || L.b > 30) { lfEnd(w); return false; }
  if (L.o && !lfGame(B, w, L, V)) { lfEnd(w); return false; } if (L.o) return true; if (L.wait > 0) { L.wait--; return true; }
  if (!w.lk) { const dx = L.x - P.x, dy = L.y - P.y, d = Math.hypot(dx, dy); if (d > 3) { V[0] = dx / d; V[1] = dy / d; V[2] = L.sp; return true; } if (L.k === LF.GO) { lfEnd(w); return false; } lfDo(B, w, L.k); if (L.fx || L.fy) { P.fx = L.fx; P.fy = L.fy; } }
  if (L.k === LF.DANCE && (B.t - w.l0) % 48 === 0) { L.a++; P.fx = [0, 1, 0, -1][L.a & 3]; P.fy = [1, 0, -1, 0][L.a & 3]; }
  if (L.k === LF.LEAP) { V[0] = P.fx; V[1] = P.fy; V[2] = 0.9; }
  if (--L.t > 0) return true; if (L.k === LF.SHADE && wxNow(B) === L.wx) { L.t = 60 + Math.floor(Math.random() * 60); L.T = L.t + 700; return true; } // (until it is over)
  if (L.k === LF.SHADE && L.wx === 1) { L.k = LF.SHAKE; L.t = L.T = 44; lfDo(B, w, LF.SHAKE); return true; } if (L.k === LF.LEAP && Math.random() < 0.4) { L.t = LF_LEAP; L.T = 700; lfDo(B, w, LF.LEAP); return true; }
  lfEnd(w); return false; }
function lfGame(B, w, L, V) { // two of them: tag, or one after the other
  const P = w.poke, o = L.o, Q = o.poke, dx = Q.x - P.x, dy = Q.y - P.y, d = Math.hypot(dx, dy) || 1, go = function (x, y, sp) { const l = Math.hypot(x, y) || 1; V[0] = x / l; V[1] = y / l; V[2] = sp; };
  if (!o.alive || o.foe || o.cap || Q.nap || (w.fleeT > 0) || ((B.t + (w.hx | 0)) % 10 === 0 && lfWho(B, P, 110))) return false; // (somebody is coming: they stop)
  if (L.k === LF.STALK) { if (o.lp && o.lp.o) return false; if (d > 90) { go(dx, dy, 0.6); return d < 330; } lfPlan(o, LF.FLEE, 0, 0, 0, 170, { o: w }); lfDo(B, o, LF.FLEE); lfBump(B, o); L.k = LF.PLAY; L.it = true; L.hu = true; L.T = 190; lfDo(B, w, LF.PLAY); return true; } // creeping up. Then the other one sees it, and off they go
  if (L.k === LF.FLEE) { const a = Math.atan2(-dy, -dx) + w.fa, Z = B.zone, zx = Z.cx - P.x, zy = Z.cy - P.y, zd = Math.hypot(zx, zy) || 1, e = zd > Z.r - 130 ? 1.4 : 0; go(Math.cos(a) + zx / zd * e, Math.sin(a) + zy / zd * e, 1.42); if (L.T > 1 && d < 250 && o.lp && o.lp.o === w) return true; w.hx = P.x | 0; w.hy = P.y | 0; w.fa = 0; return false; } // it always gets away, and stays where it is safe
  if (!o.lp || o.lp.o !== w) return false; if (L.hu) { go(dx, dy, d < 30 ? 0.7 : 1.34 * lfPace(o) / lfPace(w)); return true; } /* (never quite as fast as who it is after, whatever they are) */
  if (L.cd > 0) L.cd--; if (L.it) { if (L.cd > 0) { P.fx = dx / d; P.fy = dy / d; return true; } go(dx, dy, 1.36 * lfPace(o) / lfPace(w)); if (d < 17) { L.it = false; L.n++; o.lp.it = true; o.lp.n = L.n; o.lp.cd = 34; lfBump(B, w); if (L.n > 4) return false; } return true; } // caught: now the other one is it, and gives a start
  L.a += 0.035 * ((w.hx & 1) * 2 - 1); const x = L.cx + Math.cos(L.a) * 50, y = L.cy + Math.sin(L.a) * 40, ex = x - P.x, ey = y - P.y; if (Math.hypot(ex, ey) > 4) go(ex, ey, d < 50 ? 1.24 : 0.9); return true; }
function lfPace(w) { return clamp(0.8 + w.poke.m.st[5] / 260, 0.8, 1.3); } // how fast its kind is (as in brWildTick)
function lfTurn(B, w, hit) { // from the step's end: something was in the way
  const L = w.lp; if (!L) return; if (L.k === LF.FLEE) w.fa = hit ? (w.fa + (w.dex & 1 ? 0.45 : -0.45)) % 6.2832 : w.fa * 0.97; else if (hit) L.b++; }
function lfMind(B, w) { // ten times a second at most: what makes it stop what it is doing
  const P = w.poke, Z = B.zone; if (!lfCalm(w) || w.aqua) return;
  if (Z.state === 'shrink' && !(w.lsT > B.t)) { const dx = Z.cx - P.x, dy = Z.cy - P.y, d = Math.hypot(dx, dy) || 1; if (d > Z.r - 150 && d > 300) { w.lsT = B.t + 90; for (let k = 0; k < 3; k++) { const q = islLand(B.map, Math.random, P.x + dx / d * 220, P.y + dy / d * 220, 90, 4); if (q && lfWay(B.map, P.x, P.y, q.x, q.y)) { w.hx = q.x | 0; w.hy = q.y | 0; lfPlan(w, LF.GO, q.x, q.y, 1.4, 1); return; } } } } // the storm is coming: away from it
  if (w.agg || w.shy || w.loT > B.t || (w.lp && (w.lp.o || w.lp.k === LF.GO || w.lp.k === LF.SHADE))) return; const o = lfWho(B, P, 96); if (!o || P.fx * (o.x - P.x) + P.fy * (o.y - P.y) <= 0) return; // (from behind it does not notice you)
  w.loT = B.t + 1100; const d = Math.hypot(o.x - P.x, o.y - P.y) || 1; lfPlan(w, LF.LOOK, P.x, P.y, 0.5, 80, { fx: (o.x - P.x) / d, fy: (o.y - P.y) / d }); }
function lfScare(B, w, t) { // you went for one of them: the rest of the herd bolts a little way
  lfHerd(w).forEach(function (e) { if (e === w || !lfCalm(e) || e.agg || e.tele || Math.hypot(e.poke.x - w.poke.x, e.poke.y - w.poke.y) > 200) return; const c = e.fleeCd; brWildFlee(B, e, t); if (e.fleeT > 0) { e.fleeT = 34 + Math.floor(Math.random() * 26); e.fleeCd = c; } }); }
function lfYoung(B, w, L, cx, cy, zr) { // one that has evolved may have a little one or two with it
  const b = brBase(w.dex); if (b === w.dex || w.agg || w.aqua || w.cocoon || BR_PACK[w.dex] || Math.random() > 0.24) return; const e = brEvoNext(b), top = e ? e[1] - 1 : L, n = Math.random() < 0.4 ? 2 : 1;
  for (let i = 0; i < n; i++) { const q = islLand(B.map, Math.random, w.x, w.y, 34, 8), l = Math.max(2, Math.max(L - 8, Math.min(L - 2 - i, top || L))); if (!q || (q.x - cx) * (q.x - cx) + (q.y - cy) * (q.y - cy) > zr * zr) continue; const k = brWild(B, b, l, Math.round(q.x), Math.round(q.y), false, false); k.group = w; k.young = true; (w.herd || (w.herd = [])).push(k); } }
// ----- how it looks (on every machine, from w.lk, w.l0 and w.lc alone) -----
function lfOn(w) { const P = w.poke; return w.lk && !w.foe && !(w.fleeT > 0) && !w.cap && !P.nap && P.hp > 0 && !P.st && !P.evo ? w.lk : 0; }
function lfCode(w) { return lfOn(w) + ((w.lc || 0) << 4); } // for the others in a room
function lfNet(B, w, c) { const k = c & 15, n = c >> 4, first = w.lc === undefined; if (k !== (w.lk || 0)) { w.lk = k; w.l0 = B.t; } if (n !== w.lc) { if (!first) w.lh = B.t; w.lc = n; } }
function lfZ(B, w) { // how high it is off the ground
  if (RMQ.matches) return 0; const k = lfOn(w), T = B.t - (w.l0 || 0), h = B.t - (w.lh || -99); if (k === LF.LEAP) { const u = clamp((T - 6) / (LF_LEAP - 10), 0, 1); return 4 * u * (1 - u) * 34; } if (k === LF.DANCE) return Math.sin(T % 24 / 24 * Math.PI) * 7; return h >= 0 && h < 14 ? Math.sin(h / 14 * Math.PI) * 9 : 0; }
function lfTo(B, w) { // how far it is bent down (feelMon's spring follows)
  const k = lfOn(w), T = B.t - w.l0, q = brFlies(w.poke) ? 26 : 50; return k === LF.EAT ? T % 200 < 150 && T % q < q * 0.42 ? 0.15 : 0 : k === LF.DRINK ? T % 60 < 34 ? 0.16 : 0 : k === LF.STALK ? 0.15 : k === LF.BASK ? 0.13 + Math.sin(T * 0.05) * 0.03 : k === LF.SHADE ? 0.05 : k === LF.LEAP && T > 5 && T < 22 ? -0.12 : 0; }
function lfTick(B) { // from feelTick, with random numbers of its own
  if (RMQ.matches) return; for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], k = lfOn(w); if (!k) continue; const P = w.poke; if (!brNear(B, P.x, P.y)) continue; const T = B.t - w.l0, s = feelOf(P), mx = P.x + P.fx * 12, my = P.y + P.fy * 9;
    if (k === LF.EAT) { const q = brFlies(P) ? 26 : 50; if (T % 200 < 150 && T % q === 8) { mdPush(mx, my, 13, P.fx * 0.9, P.fy * 0.7, 0.5); if (Math.random() < 0.7) mdBit(B.map, mx, my, 0.8); } }
    else if (k === LF.DRINK) { if (T % 60 === 12 || T % 60 === 24) { const x = P.x + P.fx * 17, y = P.y + P.fy * 13; wvPush(x, y, 8, -0.5); if (T % 60 === 24) emit('water', x, y, 2, 2, { spd: 0.5, up: 1, life: 12, s: 2, jx: 4, c: '#e6f6ff' }); } }
    else if (k === LF.DANCE) { if (T % 24 === 0 && T) { s.sv += 0.16; wxFoot(B, P.x, P.y, true); mdRing(P.x, P.y, 26, 0.5); if (P.m.ty.indexOf(T_WATER) < 0 && P.m.ty.some(function (t) { return TY[t] === 'electric'; })) emit('elec', P.x, P.y, 10, 2, { spd: 0.7, life: 8, jx: 12, jz: 8, s: 2 }); } }
    else if (k === LF.SHADE) { if (WX.wet > 0.4 && T % 110 < 14) s.jvx += T % 4 < 2 ? 0.7 : -0.7; }
    else if (k === LF.SHAKE) { if (T < 34) { s.jvx += T % 6 < 3 ? 1.5 : -1.5; if (T % 3 === 0) emit('water', P.x, P.y, 14, 2, { spd: 1.6, up: 1, life: 14, s: 2, jx: 10, jz: 8, c: '#dff2ff' }); } }
    else if (k === LF.LEAP) { if (T === 5 || T === LF_LEAP - 4) { wvPush(P.x, P.y, 15, T > 9 ? -0.9 : 0.6); emit('water', P.x, P.y, 2, T > 9 ? 9 : 5, { spd: 1.3, up: 2.2, life: 18, s: 3, jx: 9, c: '#e6f6ff' }); s.sv += T > 9 ? 0.2 : -0.16; } }
    else if (k === LF.BASK) { if (T % 34 === 9 && P.m.ty.some(function (t) { return TY[t] === 'fire'; })) emit('fire', P.x, P.y, 12, 1, { spd: 0.3, up: 0.8, life: 20, s: 2.5, jx: 10, ty: 9 }); } } }
const LF_ART = { n: ['..###', '..#.#', '..#.#', '.##.#', '##.##', '...##'], x: ['##', '##', '##', '##', '..', '##'] };
function lfDraw(B, w, x, y) { // a note, or a !, over its head
  const T = B.t - (w.lh || -99); if (T < 0 || T > 40 || !lfOn(w)) return; const k = w.lk === LF.FLEE ? 'x' : 'n', A = LF_ART[k], W = A[0].length + 2, H = A.length + 2, c = pxKeep('lf' + k, W, H, function (d) { const on = function (i, j) { const r = A[j - 1]; return !!r && r.charAt(i - 1) === '#'; }, a = pxWord(k === 'x' ? '#8fd0ff' : '#fff2b0'), b = pxWord('#1a2140'); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = on(i, j) ? a : on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1) ? b : 0; });
  const g = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = g * clamp((40 - T) / 12, 0, 1); ctx.drawImage(c, Math.round((x - W + Math.sin(T * 0.15) * 3) / 2) * 2, Math.round((y - H * 2 - T * 0.35) / 2) * 2, W * 2, H * 2); ctx.globalAlpha = g; ctx.imageSmoothingEnabled = sm; }

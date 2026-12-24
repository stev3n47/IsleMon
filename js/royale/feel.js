'use strict';
// Royale: weight: bodies that squash and stretch, a blow that holds the frame and kicks the camera, health bars that drain after it, footprints, and the shadows the sun throws.
// ===== WEIGHT (since 2.2.0; looks only) =====
// feelTick watches the match from outside, once a step and after it: it compares every body near you with how it stood the step before, and answers with
// a spring. Nothing here writes to a match or draws a random number while a step runs, so matches play out as they did and online ones stay in step.
// What a hook inside a step (feelHit, feelLand, feelBlow, feelOut) is told, it only notes down here.
// Offline a hard hit of yours, or on you, also holds the match still for a moment (feelPace gives it less time, never other steps). Online nothing can wait.
// SHAKE OFF turns off the held frames and the kicks; a device set to reduce motion, the squash and the jolts too.
const FEEL = { B: null, R: null, m: new WeakMap(), cut: new WeakSet(), kicks: [], hold: 0, slow: 0, free: 0, me: -9, pr: [], pi: 0, at: null, ag: null, sh: [], shA: 0.3, ms: 16, last: 0, lite: false }, FEEL_PR = 260, FEEL_PRT = 900;
const FEEL_CUT = /cut|slash|claw|scythe|blade|swipes|scratch|shear/i; // the moves that mow
function feelOn() { return st.shake && !RMQ.matches; }
function feelOf(o) { let s = FEEL.m.get(o); if (!s) FEEL.m.set(o, s = { t: -9, x: o.x, y: o.y, z: 0, sq: 0, sv: 0, pp: 0, jx: 0, jy: 0, jvx: 0, jvy: 0, jt: 0, d: 0, ft: 1, mv: false, hit: 0, hp: o.hp, hl: o.hp, ht: 0, ca: false, fi: 0, rl: false, P: undefined, set: null, an: '', tm: 0, row: 0, sc: 1, dr: -9 }); return s; } // what is kept of a body (a trainer or a Pokemon): its spring (sq: above 0 squat, below it drawn up), its jolt, the health its bar still shows, and how it was last drawn
function feelReset(B) { FEEL.B = B; FEEL.R = brRng(B.seed, 700); FEEL.kicks.length = FEEL.pr.length = 0; FEEL.pi = FEEL.hold = FEEL.slow = 0; FEEL.lite = false; FEEL.ms = 16; }
function feelTick(B) { if (FEEL.B !== B) feelReset(B); brWith(FEEL.R, function () { // after each step (brFrame, rnFrame), with random numbers of its own: a leaf that falls must not change what the match draws next
  const out = !B.vr; LT.nb.length = 0;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], P = o.poke, sn = out && !o.room && !brUnseen(B, o); /* (one hidden from you in smoke leaves no trace either: no grass that parts, no prints, no birds that fly up) */ if (!o.wild && o.alive && !o.sky && brNear(B, o.x, o.y)) feelTr(B, o, sn); if (P && (P.hp > 0 || P.faintT > 0) && brNear(B, P.x, P.y)) feelMon(B, o, P, sn); }
  if (out) { for (let i = 0; i < B.proj.length; i++) { const p = B.proj[i]; if (brNear(B, p.x, p.y)) mdPush(p.x, p.y + 12, p.small ? 12 : 17, p.vx * 0.3, p.vy * 0.3, 0.25); } // a shot skims over the grass
    for (let i = 0; i < B.fx.length; i++) { const f = B.fx[i]; if (f.k !== 'slash' || FEEL.cut.has(f)) continue; FEEL.cut.add(f); const ux = Math.cos(f.a), uy = Math.sin(f.a); if (FEEL_CUT.test(f.n || '')) mdMow(B, f.x - ux * 8, f.y + 12, f.a, f.r * 1.05); mdPush(f.x + ux * f.r * 0.5, f.y + 12 + uy * f.r * 0.5, f.r * 0.8, ux * 2.4 - uy, uy * 1.8 + ux, 0.2); } }
  mdTick(B); ltTick(B); wxTick(B); lfTick(B); bgmTick(B); });
}
function feelNew(B, s, o, z) { s.x = o.x; s.y = o.y; s.z = z; s.sq = s.sv = s.jx = s.jy = s.jvx = s.jvy = s.jt = s.pp = s.ht = 0; s.hp = s.hl = o.hp; s.mv = false; s.hit = 9; } // first seen, or seen again: at rest
function feelSpring(s, to) { s.sv = (s.sv + (to - s.sq) * 0.24) * 0.74; s.sq += s.sv; if (s.sq > 0.42) s.sq = 0.42; else if (s.sq < -0.34) s.sq = -0.34; if (!to && Math.abs(s.sq) < 0.012 && Math.abs(s.sv) < 0.01) s.sq = s.sv = 0;
  s.jvx = (s.jvx - s.jx * 0.3) * 0.68; s.jvy = (s.jvy - s.jy * 0.3) * 0.68; s.jx += s.jvx; s.jy += s.jvy; if (s.jt > 0) s.jt--; if (s.pp > 0) s.pp--; if (Math.abs(s.jx) + Math.abs(s.jy) < 0.15 && Math.abs(s.jvx) + Math.abs(s.jvy) < 0.15) s.jx = s.jy = s.jvx = s.jvy = 0; }
function feelHpT(s, hp) { if (hp < s.hp) { s.ht = 24; if (s.hl < s.hp) s.hl = s.hp; } s.hp = hp; if (s.hl < hp) s.hl = hp; else if (s.ht > 0) s.ht--; else { s.hl += (hp - s.hl) * 0.14; if (s.hl - hp < 0.2) s.hl = hp; } }
function feelHp(o) { const s = FEEL.m.get(o); return s && s.hl > o.hp && o.hp >= 0 ? s.hl : o.hp; } // the health a bar has yet to drain away
function feelTr(B, t, out) { // a trainer on foot or in the saddle
  const s = feelOf(t); if (s.t !== B.t - 1) { feelNew(B, s, t, 0); s.P = t.poke; s.rl = t.rollT > 0; s.t = B.t; return; } s.t = B.t;
  const vx = t.x - s.x, vy = t.y - s.y, sp = Math.hypot(vx, vy); s.x = t.x; s.y = t.y; if (sp > 40) return; const mv = sp > 0.15, rl = t.rollT > 0, fly = t.ride && t.ride.k === 'fly';
  if (rl && !s.rl) { s.sv += 0.12; if (out) { feelPuff(B, t.x, t.y, -vx, -vy, 3); ltShake(B, t.x, t.y, 32, 0, 0, 0.8, false); } } else if (!rl && s.rl) s.sv += 0.15; else if (mv !== s.mv) { s.sv += mv ? -0.035 : 0.06; if (!mv && out && !t.ride) feelPuff(B, t.x, t.y, vx, vy, 1); } s.rl = rl; s.mv = mv;
  feelSpring(s, 0); feelHpT(s, t.hp); if (t.poke !== s.P) { s.P = t.poke; if (t.poke && t.poke.hp > 0) { const q = feelOf(t.poke); feelNew(B, q, t.poke, 0); q.t = B.t - 1; q.pp = 10; q.sv = -0.16; } } // (the next one out of its ball springs up from small)
  if (!out || fly) return; const on = !t.ride; mdBody(t.x, t.y, vx, vy, on ? 17 : 25); LT.nb.push([t.x, t.y, sp]); s.d += sp; const L = rl ? 9 : on ? 15 : 19; if (s.d >= L) { s.d = 0; s.ft = -s.ft; feelStep(B, t.x, t.y, vx / (sp || 1), vy / (sp || 1), s.ft * (on ? 3 : 6), rl || !on, on ? 1 : 2); } }
function feelMon(B, t, P, out) {
  const s = feelOf(P), bg = P.big || 1, rd = t.ride && t.alive && t.ride.P === P; if (s.t !== B.t - 1) { feelNew(B, s, P, P.z || 0); s.ca = !!P.cast; s.fi = P.fireT || 0; s.t = B.t; return; } s.t = B.t;
  const vx = P.x - s.x, vy = P.y - s.y, sp = Math.hypot(vx, vy), A = P.act, z = P.z || 0, bur = !!A && A.k === 'burrow'; s.x = P.x; s.y = P.y; const mv = !!P.moving && sp > 0.1; let to = 0;
  if (P.hp <= 0) to = 0.3; // (it folds as it faints)
  else if (P.cast) to = 0.1 * Math.min(1, (P.cast.t0 - P.cast.t) / 6 + 0.3); // it gathers itself
  else if (A && (A.k === 'dash' || A.k === 'roll') && sp > 1) to = Math.abs(vx) > Math.abs(vy) ? 0.09 : -0.09; // drawn out along its way
  else if (z > 6 && s.z > z) to = -0.08; else if (t.lk) to = lfTo(B, t); // (since 2.15.0 a wild one that eats or drinks bends down to it)
  if (s.ca && !P.cast && P.hp > 0) { s.sv -= 0.13; if (!A) { s.jvx -= (P.fx || 0) * 1.5; s.jvy -= (P.fy || 0) * 1.1; } } else if ((P.fireT || 0) > s.fi + 2 && !A) s.sv -= 0.07; s.ca = !!P.cast; s.fi = P.fireT || 0; // the move goes off: up out of the crouch, and a little recoil
  if (s.z > 6 && z <= 1) { s.sv += 0.24; if (out) { mdRing(P.x, P.y, 56 * bg, 1.1); feelPuff(B, P.x, P.y, 0, 0, 5); } } else if (s.z <= 1 && z > 2) s.sv -= 0.14; s.z = z; // down, and up
  if (mv !== s.mv && sp < 40) s.sv += mv ? -0.03 : 0.05; s.mv = mv; const h = P.hit || 0; if (h > s.hit && h >= 6 && !s.jt) { s.sv += 0.07; s.jt = 4; } s.hit = h; feelSpring(s, to); feelHpT(s, P.hp);
  if (!out || t.cap || rd || sp > 40 || z > 8 || P.evo) return;
  if (A && A.k === 'beam') { const n = Math.min(30, Math.floor(Math.hypot(A.ex - P.x, A.ey - P.y) / 15)); for (let i = 1; i <= n; i++) mdPush(P.x + A.ux * i * 15, P.y + A.uy * i * 15, 15, A.ux * 0.6, A.uy * 0.5, 0.35); } // a beam lays it flat
  if (bur) { mdPush(P.x, P.y, 20, 0, 0, 0.8); return; } const hv = brHovers(P); mdBody(P.x, P.y, vx * (hv ? 0.6 : 1), vy * (hv ? 0.6 : 1), Math.min(56, (hv ? 13 : 16) * bg)); LT.nb.push([P.x, P.y, sp]); if (hv) return; s.d += sp; if (s.d >= 13 * bg) { s.d = 0; s.ft = -s.ft; feelStep(B, P.x, P.y, vx / (sp || 1), vy / (sp || 1), s.ft * 3.5 * bg, sp > 3, bg > 1.4 ? 2 : 1); } }
function feelStep(B, x, y, ux, uy, sd, hard, n) { // a foot comes down: a print in the sand, dust off the path, a leaf knocked loose
  const M = B.map, k = islTerAt(M, x, y), r = Math.random(); ltShake(B, x, y, 22, ux, uy, 0.7, true); if (WX.wet > 0.3) wxFoot(B, x, y, hard); if (k === TT.SAND) { const q = FEEL.pr.length < FEEL_PR ? (FEEL.pr[FEEL.pr.length] = [0, 0, 0, 0]) : FEEL.pr[FEEL.pi = (FEEL.pi + 1) % FEEL_PR]; q[0] = Math.round((x - uy * sd) / 2) * 2; q[1] = Math.round((y + ux * sd * 0.7) / 2) * 2; q[2] = B.t; q[3] = n; if (hard) feelPuff(B, x, y, -ux, -uy, 1); }
  else if (k === TT.PATH) { if (hard || r < 0.4) feelPuff(B, x, y, -ux, -uy, 1); } else if (k === TT.TALL ? hard || r < 0.5 : k === TT.FOREST ? hard || r < 0.4 : k === TT.GRASS && (hard || r < 0.14)) mdBit(M, x, y, hard ? 1.3 : 0.8); }
function feelPuff(B, x, y, vx, vy, n) { const k = islTerAt(B.map, x, y); if (k === TT.SAND || k === TT.PATH || k === TT.TOWN || k === TT.ROCK) { if (WX.wet < 0.5) emit('dust', x, y, 1, n, { spd: 0.5, vx: vx * 0.25, vy: vy * 0.25, life: 15, s: 3 }); } /* (no dust off wet ground) */ else if (k > TT.SAND) for (let i = 0; i < n; i++) mdBit(B.map, x, y, 1.1); }
function feelPrints(g, B, x0, y0, x1, y1) { // the prints, on the ground: they fade as the wind fills them
  const L = FEEL.pr; if (FEEL.B !== B || !L.length) return; for (let i = 0; i < L.length; i++) { const p = L[i], k = 1 - (B.t - p[2]) / FEEL_PRT; if (k <= 0 || p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) continue; const w = p[3] * 2 + 2; g.globalAlpha = 0.42 * Math.min(1, k * 1.6); g.fillStyle = '#6e4a26'; g.fillRect(p[0] - w / 2, p[1] - 2, w, 2); g.globalAlpha *= 0.9; g.fillStyle = '#fff4cf'; g.fillRect(p[0] - w / 2, p[1], w, 2); } g.globalAlpha = 1; }
// ----- the blow -----
function feelHit(B, A, mv, tgt, mon, v, e, back, ax, ay) { // a hit landed (from brHitFx, inside a step): the harder it was, the further everything gives
  const o = mon ? tgt.poke : tgt; if (!brNear(B, o.x, o.y)) return; const k = mv.k, me = A === B.self.poke || !!tgt.self, dx = o.x - ax, dy = o.y - ay, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, s = feelOf(o); if (me) FEEL.me = B.t;
  const w = clamp(0.2 + v / Math.max(1, o.mhp) * 1.6 + (e > 1 ? 0.2 : 0) + (back ? 0.15 : 0) + (mv.p >= 90 ? 0.15 : 0), 0.2, 1.2) * (k === 'beam' ? 0.25 : k === 'multi' || k === 'flurry' || k === 'hold' || k === 'rage' ? 0.55 : 1);
  s.sv += 0.06 + 0.16 * w; s.jvx += ux * (1 + 3.4 * w); s.jvy += uy * (0.8 + 2.4 * w); s.jt = k === 'beam' ? 3 : Math.round(5 + 6 * w); mdPush(o.x, o.y, 30 + 22 * w, ux * 3 * w, uy * 2.2 * w, 0.2);
  if (!me || k === 'beam') return; feelKick(ux, uy, tgt.self ? 2.5 + 4 * w : 1.5 + 4.5 * w); if (!tgt.self && w > 0.55) buzz(Math.round(8 + 12 * w)); /* (yours went home) */ feelHold(24 + 56 * w, 0); }
// A phone buzzes in your hand where a controller rumbles (since 2.8.0). It knows only how long, not how strong, so a blow is told by its length: a tap for
// a light one, longer as it hurts more. Android only: an iPhone lets no page do it. BUZZ in Settings turns it off.
let buzzT = 0; function buzzOk() { return !!navigator.vibrate && matchMedia('(pointer:coarse)').matches; }
function buzz(p) { const now = performance.now(), n = Array.isArray(p) ? p.reduce(function (a, b) { return a + b; }, 0) : p; if (!st.buzz || padOn || !BR || !BR.touch || !buzzOk() || (now < buzzT && n < 60)) return; buzzT = now + n + 70; try { navigator.vibrate(p); } catch (e) { } } // (light ones never run into each other: a flurry would be one long hum)
function brBuzz(ms, lo, hi) { padRumble(ms, lo, hi); buzz(Math.round(ms * (0.12 + 0.3 * lo))); }
function brBuzzPill() { const b = el('button', 'pill'); b.type = 'button'; b.classList.add('buzzpill'); b.onclick = function () { st.buzz = !st.buzz; save(); brHudPills(); if (st.buzz && buzzOk()) try { navigator.vibrate(40); } catch (e) { } }; return b; }
function feelKick(ux, uy, a) { if (!feelOn()) return; if (FEEL.kicks.length > 2) FEEL.kicks.shift(); FEEL.kicks.push([ux * a, uy * a, performance.now()]); }
const FEEL_C = { x: 0, y: 0 };
function feelCam() { // how far the camera is off its place, in world px: knocked along the blow at once, back in a fifth of a second (by the clock, so it still moves while the frame is held)
  FEEL_C.x = FEEL_C.y = 0; if (!FEEL.kicks.length) return FEEL_C; const now = performance.now(); for (let i = FEEL.kicks.length - 1; i >= 0; i--) { const q = FEEL.kicks[i], u = now - q[2]; if (u > 320 || u < 0) { FEEL.kicks.splice(i, 1); continue; } const k = Math.exp(-u / 70) * Math.cos(u * 0.024); FEEL_C.x += q[0] * k; FEEL_C.y += q[1] * k; } return FEEL_C; }
function feelHold(ms, slow) { if (RN || !feelOn()) return; const now = performance.now(); if (now < FEEL.free && !slow) return; FEEL.hold = Math.max(FEEL.hold, ms); FEEL.slow = Math.max(FEEL.slow, slow); FEEL.free = now + ms + slow + 210; } // (a flurry of hits holds the frame once, not on every blow: the match never drags)
function feelPace(dt) { // the time a frame gives the match (offline only): none while it is held, then for a knock-out a little less than all
  if (FEEL.hold > 0) { const h = Math.min(dt, FEEL.hold); FEEL.hold -= h; dt -= h; } if (FEEL.slow > 0 && dt > 0) { const h = Math.min(dt, FEEL.slow); FEEL.slow -= h; dt -= h * 0.55; } return dt; }
function feelOut(B, D, big) { // a knock-out: yours, or by you, is given a moment
  if (!brNear(B, D.x, D.y)) return; const s = feelOf(D); s.sv += 0.16; mdRing(D.x, D.y, big ? 150 : 90, big ? 2 : 1.3); if (FEEL.me === B.t || D === B.self.poke || D === B.self) feelHold(big ? 120 : 80, big ? 380 : 200); }
function feelLand(B, t) { const s = feelOf(t); s.t = B.t; s.x = t.x; s.y = t.y; s.P = t.poke; s.hp = s.hl = t.hp; s.sq = -0.2; s.sv = 0.34; mdRing(t.x, t.y, 130, 1.8); ltShake(B, t.x, t.y, 90, 0, 0, 1.4, false); if (t.self) feelKick(0, 1, 7); } // out of the sky: down hard, on bent knees
function feelBlow(B, e) { const y = (e.y || 0) + 14; if (!brNear(B, e.x, y)) return; mdRing(e.x, y, e.big ? 84 : 44, e.big ? 1 : 0.45); ltShake(B, e.x, y, e.big ? 58 : 34, e.vx || 0, e.vy || 0, e.big ? 1.7 : 1.1, false); } // a shot or a blow ends here
// ----- drawing a body -----
function feelDraw(g, o, set, an, tm, row, x, y, sc, wash) { // scDraw, its feet at (x, y), with whatever its spring is doing to it
  const s = feelOf(o); s.set = set; s.an = an; s.tm = tm; s.row = row; s.sc = sc; s.dr = FEEL.B ? FEEL.B.t : 0; const k = RMQ.matches ? 0 : s.sq, m = s.pp > 0 && !RMQ.matches ? 1 - 0.7 * (s.pp / 10) * (s.pp / 10) : 1; let jx = 0, jy = 0; if (!RMQ.matches) { jx = s.jx; jy = s.jy; if (s.jt > 0 && st.shake) jx += (Math.floor(performance.now() / 34) & 1 ? 0.5 : -0.5) * Math.min(3, s.jt * 0.5); }
  if (!k && m === 1 && !jx && !jy) { pxDraw(g, set, an, tm, row, x, y, sc, wash); return; }
  g.save(); g.translate(x + jx, y + jy); g.scale(m * (1 + k * 0.85), m * (1 - k)); g.translate(-x, -y); scDraw(g, set, an, tm, row, x, y, sc, wash); g.restore(); }
// ----- the shadows the sun throws -----
// The voxel houses and trees throw theirs up and to the right (STK.SH: so far a voxel of height). So does everybody: their own picture, all dark, laid
// along the ground the same way. All of them go through one sheet, so the screen's canvas waits for it once a frame and not once a body.
function feelShades(B, ents, cs, sn, up) {
  if (FEEL.lite || FEEL.B !== B) return; if (!FEEL.at) { const c = FEEL.at = document.createElement('canvas'); c.width = 1024; c.height = 768; FEEL.ag = c.getContext('2d'); } const g = FEEL.ag, L = FEEL.sh; let n = 0, ax = 0, ay = 0, rh = 0; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1024, FEEL.aH || 768);
  for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (e.e !== 1 && e.e !== 2) continue; const t = e.t, rd = e.e === 1 && t.ride && t.alive ? t.ride : null, o = e.e === 2 ? t.poke : rd ? rd.P : t; if (e.e === 2 && (t.cap || (o.act && o.act.k === 'burrow') || o.evo)) continue; const s = FEEL.m.get(o); if (!s || !s.set || s.set.ow || B.t - s.dr > 4 || s.dr > B.t) continue;
    const x = rd ? t.x : o.x, y = rd ? t.y + 1 : o.y, z = rd ? (rd.k === 'fly' ? 24 : 0) : o.z || 0; if (z < 3 && islTerAt(B.map, x, y) <= TT.SHAL) continue; // (in the water there is nothing for it to lie on)
    const C = scCell(s.set, s.an, s.tm, s.row), a = C.a, w = a.fw, h = a.fh; if (ax + w > 1024) { ax = 0; ay += rh; rh = 0; } if (w > 1024 || ay + h > 768) continue; g.drawImage(a.img, C.col * w, C.r * h, w, h, ax, ay, w, h);
    const q = L[n] || (L[n] = {}); n++; q.x = x; q.y = y; q.z = z; q.u = ax; q.v = ay; q.w = w; q.h = h; q.s = s; q.f = s.set.foot; q.a = o.hp <= 0 && o.faintT > 0 ? o.faintT / 30 : o.alive === false ? (o.elimT || 0) / 45 : 1; ax += w; if (h > rh) rh = h; }
  FEEL.aH = ay + rh; if (!n) return; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#121a36'; g.fillRect(0, 0, 1024, ay + rh); const sx = cs * STK.SH[0] - sn * STK.SH[1]; let sy = sn * STK.SH[0] + cs * STK.SH[1]; if (Math.abs(sy) < 0.1) sy = sy < 0 ? -0.1 : 0.1; // (never so thin that it is a line)
  for (let i = 0; i < n; i++) { const q = L[i], s = q.s, k = RMQ.matches ? 0 : s.sq, sc = s.sc, W = q.w * sc * (1 + k * 0.85), H = q.h * sc * (1 - k); up(q.x, q.y); ctx.transform(1, 0, -sx, -sy, q.x + sx * q.z, q.y + sy * q.z); ctx.globalAlpha = Math.min(0.5, FEEL.shA * wxShade()) * q.a * Math.max(0.35, 1 - q.z / 160); ctx.drawImage(FEEL.at, q.u, q.v, q.w, q.h, -W / 2 + s.jx, -q.f * sc * (1 - k) - H / 2, W, H); } ctx.globalAlpha = 1; }
function feelWatch() { // a machine that can't keep up goes without them (until the next match)
  const now = performance.now(), d = now - FEEL.last; FEEL.last = now; if (d > 4 && d < 250) { FEEL.ms += (d - FEEL.ms) * 0.01; if (FEEL.ms > 27) FEEL.lite = true; } }
function feelKey(B, i, cd) { // a key of the move bar: [how far down it is, how white]: pressed as its move goes off, up with a flash when it is ready again
  const L = FEEL.keys || (FEEL.keys = []), k = L[i] || (L[i] = { cd: 0, dn: -99, up: -99 }); if (cd > k.cd + 5) k.dn = B.t; else if (k.cd > 0 && cd <= 0) k.up = B.t; k.cd = cd; const a = B.t - k.dn, b = B.t - k.up; if (a >= 0 && a < 9) return [a < 6 ? 3 : 1, 0]; return b >= 0 && b < 10 && !RMQ.matches ? [b < 5 ? -2 : 0, 0.5 * (1 - b / 10)] : [0, 0]; }

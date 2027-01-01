'use strict';
// Royale: fishing: the shadows in the water, the cast, the bite and the pull, what comes ashore, and how the rivals do it.
// ===== FISHING (since 2.23.0) =====
// Wherever there is water, shadows swim off the shore: in the sea, in lakes and ponds, in the Great Marsh, in the pools of a cave, and under holes in the ice of Mt. Silver. Where they are and
// what each of them is comes from the match's number (fiInit, fiFresh), how they swim from the clock (fiAt). So every machine sees the same ones, without being told.
// You cast from the shore or the shallows (F, or a tap). The nearest shadow comes to look, nibbles, and bites: the float goes under, and you pull before the ring round it has closed. A bigger one
// runs first, and is pulled in again each time it tires; pulling while it runs strains the line. What you land lies on the shore, dazed for a few seconds: the moment to throw a ball.
// Left alone it goes back into the water.
// t.fi is a trainer's line in the water: { s: the stage, k: ticks in it, x, y: where the float was thrown, f: the shadow it is for (null: none near, then something small or an item bites), n: pulls so far, N: how many it takes }.
// The stages: 1 out there waiting, 3 it bites, 4 it runs, 5 it is tired. The words that go round (fiSet): 0 reeled in, 1 cast, 2 a nibble, 3 to 5 as above, 6 whose shadow it is after all (two cast at one), 7 landed, 8 lost (0 too soon, 1 too late, 2 the line broke), 9 an item.
// Online your own machine decides when it bites and whether you pulled in time, and tells the others ('fi'); the host puts what you landed on the shore ('fa').
const FI_R = 200, FI_MIN = 34, FI_COME = 120, FI_CAST = 26, FI_WIN = [50, 46, 42], FI_TIRE = 54, FI_FLY = 34, FI_DAZE = 270, FI_GONE = 3600, FI_SCARE = 480; // how far you cast (px), and how near at least; from how far off a shadow comes to look; the throw (ticks); how long you have when it bites, by its size, and when it tires; its way through the air; how long it lies there; when the next one takes its place, and when one you scared is back
const FI_FIND = [['poke', 2, 4], ['potion', 1, 4], ['great', 1, 3], ['super', 1, 2], ['water', 1, 1], ['candy', 1, 0.6], ['revive', 1, 0.6]]; // what hangs on the hook now and then where no shadow swims: [what, how many, how often]
const FI_P = { x: 0, y: 0, z: 0, al: 1 };
// ----- where they are -----
function fiSea(M) { // which water is the sea: all that hangs together with the island's edge
  if (M.sea) return M.sea; const N = ISL_N, S = M.sea = new Uint8Array(N * N), Q = new Int32Array(N * N); let h = 0, n = 1; S[0] = 1;
  while (h < n) { const c = Q[h++], x = c % N; for (let k = 0; k < 4; k++) { if ((k === 0 && !x) || (k === 1 && x === N - 1)) continue; const j = c + [-1, 1, -N, N][k]; if (j < 0 || j >= N * N || S[j] || M.ter[j] > TT.SHAL) continue; S[j] = 1; Q[n++] = j; } }
  return S; }
function fiInit(B) { // (from brStart) a few to every stretch of shore
  const M = B.map, N = ISL_N, R = brRng(B.seed, 15), S = fiSea(M), L = { rodsea: [], rodlake: [], rodswamp: [], rodice: [] }; B.fish = []; B.fiN = null; if (!B.wk) return;
  const O = [[-3, 0], [3, 0], [0, -2], [0, 2], [-2, -1], [2, -1], [-2, 1], [2, 1]], D = []; for (let r = 6; r <= 18; r += 3) for (let k = 0; k < 16; k++) D.push(Math.round(islSin(k * 0.3927) * r) * N + Math.round(islCos(k * 0.3927) * r));
  for (let cy = 22; cy < N - 22; cy += 2) for (let cx = 22; cx < N - 22; cx += 2) { const i = cy * N + cx, ice = M.reg[i] === RG.ICE; if (!ice && M.ter[i] > TT.SHAL) continue; let ok = true;
    for (let k = 0; k < 8 && ok; k++) { const j = i + O[k][1] * N + O[k][0]; ok = ice ? M.reg[j] === RG.ICE && !M.sol[j] : M.ter[j] <= TT.SHAL; } if (ok) L[ice ? 'rodice' : S[i] ? 'rodsea' : rgAt(M, cx * 8, cy * 8) === 4 ? 'rodswamp' : 'rodlake'].push(i); }
  const add = function (k, x, y, room) { const f = { i: B.fish.length, k: k, x: x, y: y, room: room || null, n: 0, back: 0, by: null, fl: -1e9, fa: 0, ph: R() * 6.2832, sp: 0.8 + R() * 0.5, base: 0, sz: 0, rare: false }; B.fish.push(f); fiFresh(B, f); };
  [['rodsea', 95, 170], ['rodlake', 48, 120], ['rodswamp', 14, 120], ['rodice', 9, 110]].forEach(function (q) { const A = L[q[0]]; let n = q[1]; for (let j = 0; j < q[1] * 30 && n > 0 && A.length; j++) { const i = A[Math.floor(R() * A.length)], x = (i % N) * 8 + 4, y = Math.floor(i / N) * 8 + 4;
    if (B.fish.some(function (f) { return Math.abs(f.x - x) < q[2] && Math.abs(f.y - y) < q[2] * 0.8; }) || !D.some(function (d) { return M.walk[i + d] && M.reach[i + d] < 65535 && M.ter[i + d] >= TT.SAND; })) continue; add(q[0], x, y); n--; } });
  (M.rooms || []).forEach(function (Q) { if (!Q.cave || Q.sea) return; const P = Q.S.pool, A = []; for (let cy = 14; cy < Q.H - 6; cy++) for (let cx = 6; cx < Q.W - 6; cx++) { const i = cy * Q.W + cx; if (P[i] && P[i - 2] && P[i + 2] && P[i - Q.W] && P[i + Q.W]) A.push(i); }
    let n = 3; for (let j = 0; j < 60 && n > 0 && A.length; j++) { const i = A[Math.floor(R() * A.length)], x = Q.x + (i % Q.W) * 8 + 4, y = Q.y + Math.floor(i / Q.W) * 8 + 4; if (B.fish.some(function (f) { return f.room === Q && Math.abs(f.x - x) < 90 && Math.abs(f.y - y) < 70; })) continue; add('rodcave', x, y, Q); n--; } }); }
function fiFresh(B, f) { // which kind the next one there is: the island's own mix again (brMixOf), by the match's number
  const R = brRng(B.seed, 20000 + f.i * 40 + f.n % 40), L = (brMix || BR_HAB)[f.k]; let r = R() * L.reduce(function (a, e) { return a + e[1]; }, 0), e = L[0]; for (let i = 0; i < L.length; i++) { r -= L[i][1]; if (r <= 0) { e = L[i]; break; } } { const w = wsRod(B, f); if (w) e = [w, 2]; } /* (the one you look for: wish.js) */
  const b = BYDEX[e[0]] ? BYDEX[e[0]].bst : 300; f.base = e[0]; f.sz = b < 330 ? 0 : b < 465 ? 1 : 2; f.rare = e[1] < 2; }
function fiLoop(f, T, o) { const a = T * 0.011 * f.sp + f.ph, b = a * 0.41 + f.ph * 2, q = f.k === 'rodice' ? 0.3 : f.sz > 1 ? 0.65 : 1; o.x = f.x + (Math.cos(a) * 11 + Math.cos(b) * 5) * q; o.y = f.y + (Math.sin(a) * 6 + Math.sin(b * 1.3) * 3) * q; o.z = 0; o.al = 1; return o; }
function fiAt(B, f, o) { // where shadow f is this tick, and how clearly you see it (al)
  o = fiLoop(f, B.t, o || FI_P); if (B.map.low && !f.room && ieBare(B.map, f.x, f.y)) { o.al = 0; return o; } /* (the sea is out there just now) */ const t = f.by, F = t && t.fi, u = B.t - f.fl;
  if (u < 60) { const k = u / 60, e = 1 - (1 - k) * (1 - k); o.x = f.lx + (o.x - f.lx) * k * 0.3 + Math.cos(f.fa) * e * 52; o.y = f.ly + (o.y - f.ly) * k * 0.3 + Math.sin(f.fa) * e * 38; o.al = 1 - k; return o; } // off in a fright
  if (B.t < f.back) { o.al = 0; return o; } if (f.back && B.t - f.back < 90) o.al = (B.t - f.back) / 90;
  if (F && F.f === f) { const c = B.t * 0.055 + f.ph, x0 = o.x, y0 = o.y; let k = clamp((F.k - FI_CAST - 14) / F.come, 0, 1), x = F.x + Math.cos(c) * 12, y = F.y + 3 + Math.sin(c) * 6; if (F.s > 1) { k = 1; const q = fiFloat(B, t); x = q.x; y = q.y + 2; } else { const n = B.t - (F.nib === undefined ? -99 : F.nib), e = n < 16 ? Math.sin(n / 16 * Math.PI) : 0; x += (F.x - x) * e; y += (F.y + 2 - y) * e; } k = k * k * (3 - 2 * k); o.x = x0 + (x - x0) * k; o.y = y0 + (y - y0) * k; }
  return o; }
function fiFree(B, f, room) { return !f.by && !(B.map.low && !f.room && ieBare(B.map, f.x, f.y)) && B.t >= f.back && f.room === (room || null) && B.t - f.fl > 60; } // is it there, and nobody's?
function fiNear(B, x, y, r, room) { let b = null, bd = r * r; for (let i = 0; i < B.fish.length; i++) { const f = B.fish[i]; if (Math.abs(f.x - x) > r + 20 || Math.abs(f.y - y) > r + 20 || !fiFree(B, f, room)) continue; const p = fiAt(B, f), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; b = f; } } return b; } // the nearest shadow within r
function fiHab(B, x, y) { // what bites at (x, y): the name of its list in BR_HAB, '' where there is nothing to cast into
  const M = B.map; if (x > ISL_W) return cvAt(M, x, y) && islTerAt(M, x, y) <= TT.SHAL ? 'rodcave' : ''; const cx = Math.floor(x / 8), cy = Math.floor(y / 8), i = cy * ISL_N + cx; if (cx < 1 || cy < 1 || cx >= ISL_N - 1 || cy >= ISL_N - 1) return 'rodsea';
  if (M.reg[i] === RG.ICE) return B.fish.some(function (f) { return f.k === 'rodice' && Math.abs(f.x - x) < 15 && Math.abs(f.y - y) < 8; }) ? 'rodice' : ''; return islWaterAt(M, x, y) ? (M.sea[i] ? 'rodsea' : rgAt(M, x, y) === 4 ? 'rodswamp' : 'rodlake') : ''; }
// ----- casting -----
function fiReach(B, t) { return t.self ? clamp(brViewW(B, t) * 0.44, 110, FI_R) : 170; } // (on a phone held upright the float would land off the screen)
function fiAim(B, t, p) { // where a cast would go: at p (where you point or tapped), else to the nearest shadow, else to the water ahead. null: nothing within reach
  const R = t.room || null, r = fiReach(B, t), at = function (x, y) { return fiHab(B, x, y) ? { x: Math.round(x), y: Math.round(y), f: fiNear(B, x, y, FI_COME, R) } : null; };
  const to = function (f) { if (f.k === 'rodice') return { x: f.x, y: f.y, f: f }; const q = fiAt(B, f), dx = t.x - q.x, dy = t.y - q.y, d = Math.hypot(dx, dy) || 1, x = q.x + dx / d * 15, y = q.y + dy / d * 15, on = fiHab(B, x, y); return { x: Math.round(on ? x : q.x), y: Math.round(on ? y : q.y), f: f }; };
  if (p) { const f = fiNear(B, p.x, p.y, 30, R), dx = p.x - t.x, dy = p.y - t.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, r); if (f && Math.hypot(f.x - t.x, f.y - t.y) < r + 24) return to(f); const q = d >= FI_MIN ? at(t.x + dx / d * s, t.y + dy / d * s) : null; if (q) return q; if (p.only) return null; }
  const f = fiNear(B, t.x, t.y, r, R); if (f) return to(f); const a0 = Math.atan2(t.fy, t.fx);
  for (let s = Math.min(84, r); s <= r; s += 26) for (let j = 0; j < 16; j++) { const a = a0 + (j & 1 ? 1 : -1) * Math.ceil(j / 2) * 0.3927, q = at(t.x + Math.cos(a) * s, t.y + Math.sin(a) * s); if (q) return q; } return null; }
function fiStick(B, s, A) { const a = B.sa || 0, c = Math.cos(a), n = Math.sin(a); return { x: s.x + (c * A.x + n * A.y) * 150, y: s.y + (c * A.y - n * A.x) * 150 }; } // where the right stick points, in the camera's turn
function fiCan(B, t) { return !!B.fish && B.fish.length > 0 && B.ph === 'play' && t.alive && !t.sky && !t.ride && !B.won && t.rollT <= 0 && !(t.stagT > 0) && !(t.room && !t.room.cave) && islTerAt(B.map, t.x, t.y) !== TT.DEEP; } // on your own feet, by water that has anything in it
function fiGo(B, t, p) { // cast. True: the line is out
  if (t.fi) { fiPull(B, t); return true; } const no = function (s) { if (t.self) { brTxt(B, t.x, t.y - 62, s, '#c5cde4', false, t.y); sfx('deny'); } return false; };
  if (!fiCan(B, t)) return no(t.ride ? 'Get down to fish (' + brKey(B, 'M', 'D-pad left', 'GET DOWN') + ')' : t.room && !t.room.cave ? 'No water in here' : !B.fish || !B.fish.length ? 'Nothing bites here' : 'Not now');
  const A = fiAim(B, t, p); if (!A) return no('No water within reach'); fiCast(B, t, A); return true; }
function fiTap(B, s, p) { // (on a touch screen) a tap: on the float it pulls, on a shadow or open water it casts. False: it meant something else
  if (s.fi) { fiPull(B, s); return true; } if (!fiCan(B, s) || B.t - (s.pvpT || -1e9) < 240 || Math.hypot(p.x - s.x, p.y - s.y) > fiReach(B, s) + 40) return false;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (brOwn(o, s) || !o.alive || o.cap || (o.room || null) !== (s.room || null)) continue; const q = brTgtPt(o); if (Math.hypot(q.x - p.x, q.y - p.y) < 60) return false; }
  if (!fiHab(B, p.x, p.y) && !fiNear(B, p.x, p.y, 30, s.room)) return false; const A = fiAim(B, s, { x: p.x, y: p.y, only: true }); if (!A) return false; fiCast(B, s, A); return true; }
function fiCast(B, t, A) { fiSay(B, t, 1, 0, A); const F = t.fi, wet = wxNow(B) === 1 && !t.room ? 0.65 : 1, L = F.at = []; let k = FI_CAST + 14; // the times of its nibbles, then of the bite (in the rain they are hungrier)
  if (A.f) { k += F.come; for (let i = Math.floor(Math.random() * 3); i > 0; i--) { k += (34 + Math.random() * 50) * wet; L.push([k, 2]); } k += (40 + Math.random() * 64) * wet; } else { k += (170 + Math.random() * 260) * wet; L.push([k, 2]); k += 30 + Math.random() * 50; } L.push([k, 3]);
  if (t.self) { F.mv = true; if (!B.tipFloat) { B.tipFloat = true; brTip(B, 'Wait until the float goes under, then pull: ' + brKey(B, 'F, Space or a click', 'A', 'tap anywhere'), 2, '', 300, function () { return !!B.self.fi; }); } } }
// ----- the words that go round -----
function fiSay(B, t, s, v, A) { // it happens here, and the others hear of it
  const F = t.fi, x = A ? A.x : F.x, y = A ? A.y : F.y, f = A ? A.f : F.f; fiSet(B, t, s, x, y, f, v || 0); if (RN) rnEmit(['fi', rnId(t), s, Math.round(x), Math.round(y), f ? f.i : -1, v || 0].concat(s === 7 ? [A.lx, A.ly] : []), s && s < 7 ? x : undefined, s && s < 7 ? y : undefined); }
function fiNews(B, p, a) { // (online) somebody else's line
  const s = a[2], tie = s === 6 && !RN.host, t = tie ? rnObj(B, a[1]) : rnOwn(B, p, a[1]); if (!t || !B.fish || (s === 6 && !tie)) return; const f = B.fish[a[5]] || null, F0 = t.fi; if (tie) { if (F0 && F0.f !== f) { fiLoose(F0); F0.f = f; F0.N = f ? f.sz + 1 : 1; if (f) f.by = t; } return; }
  const x = rnN(a[3], -500, 1e5), y = rnN(a[4], -500, 1e5); if (RN.host && t.hum && Math.hypot(x - t.x, y - t.y) > FI_R + 160) return; const F = t.fi;
  if (s === 1 && f && f.by && f.by !== t && f.by.fi && f.by.fi.f === f) { fiSet(B, t, 1, x, y, null, 0); t.fi.tie = RN.host ? f.by : null; return { x: x, y: y }; } // (two after the same one: it goes to whoever's word reached the host first, and the host tells all of them, 6: fiTick)
  if (s === 7 && RN.host) { if (!F || F.s < 3) return; fiSet(B, t, 7, x, y, F.f, 0); fiShore(B, t, x, y, F.f, rnN(a[7], t.x - 90, t.x + 90), rnN(a[8], t.y - 90, t.y + 90)); return true; }
  fiSet(B, t, s, x, y, F ? F.f : f, a[6]); return s && s < 7 ? { x: x, y: y } : true; }
function fiSet(B, t, s, x, y, f, v) { // what each of those words does, on every machine
  let F = t.fi; const see = brNear(B, x, y) && (t.room || null) === (B.vr || null), P = fiFloat(B, t), px = F ? P.x : x, py = F ? P.y : y;
  if (s === 1 || (!F && s > 1 && s < 7)) { if (F) fiLoose(F); const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy) || 1, q = f ? fiAt(B, f) : null; F = t.fi = { s: 1, k: s === 1 ? 0 : FI_CAST + 1, x: x, y: y, f: f, n: 0, N: f ? f.sz + 1 : 1, come: q ? Math.round(clamp(Math.hypot(q.x - x, q.y - y) / 0.85, 30, 150)) : 60, run: 0, room: t.room || null, tx: t.x, ty: t.y, ox: x, oy: y, sl: 0, pl: -99, nib: undefined };
    if (f) f.by = t; t.fx = dx / d; t.fy = dy / d; t.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 6) : dy > 0 ? 0 : 4; if (s === 1) { if (see) fiSnd(B, 'cast', t.x); return; } }
  if (!F) { if (s >= 7 && f) fiTaken(B, t, f, s); return; }
  if (s === 2) { F.nib = B.t; if (see) { wvPush(x, y, 9, -0.6); fiSnd(B, 'nib', x); if (t.self) brBuzz(30, 0.1, 0.15); } return; }
  if (s === 3) { F.s = 3; F.k = 0; if (see) { wvPush(x, y, 12, -0.9); emit('water', x, y, 2, 7, { spd: 1.1, up: 2.6, life: 26, s: 2.6 }); fiSnd(B, 'bite', x); } if (t.self) brBuzz(140, 0.45, 0.5); return; }
  if (s === 4) { F.ox = px; F.oy = py; F.s = 4; F.k = 0; F.run = v; F.n++; F.pl = B.t; if (see) fiHeave(B, t, px, py, 1); return; }
  if (s === 5) { F.s = 5; F.k = 0; if (see) { wvPush(px, py, 11, 0.6); fiSnd(B, 'tire', px); } if (t.self) brBuzz(90, 0.3, 0.4); return; }
  t.fi = null; if (F.f) F.f.by = null; if (F.f) fiTaken(B, t, F.f, s, px, py); if (!see) return;
  if (s === 7 || s === 9) fiHeave(B, t, px, py, s === 7 ? 2 : 1); else fiSnd(B, s === 8 && v === 2 ? 'snap' : 'reel', t.x);
  if (s === 8) { wvPush(px, py, 11, -0.6); emit('water', px, py, 2, 5, { spd: 1.2, up: 1.8, life: 20, s: 2.4 }); if (t.self) brTxt(B, t.x, t.y - 62, ['Too soon!', 'It got away', 'The line broke'][v] || 'It got away', '#c5cde4', true, t.y); } }
function fiTaken(B, t, f, s, x, y) { // the shadow afterwards: gone for a good while, or only for as long as the fright lasts
  if (f.by === t) f.by = null; if (s === 7) { f.was = f.base; f.n++; f.back = B.t + FI_GONE; f.fl = -1e9; fiFresh(B, f); return; } if (s !== 8 && s !== 0) return;
  const q = x === undefined ? fiAt(B, f) : { x: x, y: y }; f.lx = q.x; f.ly = q.y; f.fa = Math.atan2(q.y - t.y, q.x - t.x) + (f.i & 1 ? 0.6 : -0.6); if (s === 8) { f.fl = B.t; f.back = B.t + FI_SCARE; } else f.back = B.t - 30; }
function fiLoose(F) { if (F.f) F.f.by = null; }
function fiStop(B, t) { if (!t.fi) return; if (t.net) fiSet(B, t, 0, t.fi.x, t.fi.y, t.fi.f, 0); else fiSay(B, t, 0); }
function fiHeave(B, t, x, y, k) { // somebody pulls: the water breaks, and it is felt
  const d = Math.hypot(x - t.x, y - t.y) || 1; wvPush(x, y, 9 + k * 5, 0.5 + k * 0.45); emit('water', x, y, 3, 6 + k * 7, { spd: 1.2 + k * 0.5, up: 2.2 + k * 1.1, life: 30, s: 3 }); fiSnd(B, k > 1 ? 'out' : 'pull', x); if (t.self) { feelKick((t.x - x) / d, (t.y - y) / d, 2 + k * 2); brBuzz(60 + k * 40, 0.4, 0.3); if (k > 1) feelHold(50, 130); } }
function fiFloat(B, t) { // where the float is: in the air, riding the water, or dragged about
  const F = t.fi, o = { x: t.x, y: t.y, z: 0 }; if (!F) return o; if (F.s === 1 && F.k < FI_CAST) { const u = clamp((F.k / FI_CAST - 0.38) / 0.62, 0, 1); o.x = t.x + t.fx * 12 + (F.x - t.x - t.fx * 12) * u; o.y = t.y + (F.y - t.y) * u; o.z = (1 - u) * 26 + Math.sin(u * Math.PI) * 34; return o; }
  o.x = F.x; o.y = F.y; if (F.s < 4) return o; const dx = F.x - t.x, dy = F.y - t.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, p = F.s === 5 ? 1 : clamp(F.k / Math.max(1, F.run), 0, 1), sd = (F.n + (F.f ? F.f.i : 0)) & 1 ? 1 : -1, w = Math.sin(p * 4.712) * 24 * sd, out = Math.sin(p * Math.PI) * 13, q = F.f && F.f.k === 'rodice' ? 0.25 : 1;
  const pull = F.n * 0.13 * d; for (let c = 1; c > 0; c -= 0.34) { const x = F.x + (-uy * w + ux * (out - pull)) * c * q, y = F.y + (ux * w * 0.8 + uy * (out - pull)) * c * q; if (c < 0.4 || q < 1 || (fiHab(B, x - 16, y) && fiHab(B, x + 16, y) && fiHab(B, x, y - 10) && fiHab(B, x, y + 10))) { const e = F.s === 5 ? 1 : Math.min(1, F.k / 14); o.x = F.ox + (x - F.ox) * e; o.y = F.oy + (y - F.oy) * e; return o; } } return o; } // (never up the beach)
// ----- pulling -----
function fiPull(B, t) { // your hand on the rod
  const F = t.fi; if (!F || t.net) return; if (F.s === 1) { if (F.k < FI_CAST) return; fiSay(B, t, F.f && F.k > FI_CAST + 14 + F.come * 0.6 ? 8 : 0, 0); return; } // (nothing was near it yet: only reeled in)
  if (F.s === 4) { if (F.k < 12) return; if (F.sl) { fiSay(B, t, 8, 2); return; } F.sl = 1; F.shk = B.t; if (t.self) { brTxt(B, t.x, t.y - 62, 'Let it run!', '#ff9a8a', true, t.y); fiSnd(B, 'strain', t.x); brBuzz(120, 0.6, 0.6); } return; } // once is forgiven
  if (F.n + 1 < F.N) { fiSay(B, t, 4, 58 + Math.floor(Math.random() * 46)); return; } fiLand(B, t); }
function fiLand(B, t) { // out it comes
  const F = t.fi, P = fiFloat(B, t), M = B.map; if (!F.f && Math.random() < 0.28) { const L = FI_FIND.filter(function (q) { return (t.bag[q[0]] || 0) + q[1] <= (BR_CAP[q[0]] || 5); }); let r = Math.random() * L.reduce(function (a, q) { return a + q[2]; }, 0); for (let i = 0; i < L.length; i++) { r -= L[i][2]; if (r > 0) continue; const id = L[i][0]; fiSay(B, t, 9);
    if (t.self) { if (!brHas(t, id)) { t.bagNew = t.bagNew || {}; t.bagNew[id] = B.t; } brTxt(B, t.x, t.y - 62, '+' + L[i][1] + ' ' + BR_IT[id][0], '#ffe08a', false, t.y); B.feed.push({ msg: 'You fished up ' + (L[i][1] > 1 ? L[i][1] + ' × ' : 'a ') + BR_IT[id][0], col: '#ffe08a', life: 220 }); sfx('item'); } brGive(t, { [id]: L[i][1] }); return; } }
  let lx = t.x, ly = t.y; const a0 = Math.atan2(t.y - P.y, t.x - P.x); for (let j = 0, ok = false; j < 26 && !ok; j++) { const a = a0 + (j & 1 ? 1 : -1) * Math.ceil((j % 13) / 2) * 0.42 + (j < 13 ? 1.1 : 0), r = j < 13 ? (F.f && F.f.sz > 1 ? 54 : 40) : 28, x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r * 0.85; ok = islFree(M, x, y) && islReach(M, x, y) && islTerAt(M, x, y) > TT.SHAL; if (ok) { lx = x; ly = y; } } // beside you, on dry ground
  const f = F.f, A = { x: Math.round(P.x), y: Math.round(P.y), f: f, lx: Math.round(lx), ly: Math.round(ly) }; t.fiN = (t.fiN || 0) + 1; if (t.self && f) { if (f.sz > 1) mlDid(B, 'big'); if (f.rare) mlDid(B, 'glint'); } fiSay(B, t, 7, 0, A); if (!RN || RN.host) fiShore(B, t, A.x, A.y, f, A.lx, A.ly); }
function fiShore(B, t, x, y, f, lx, ly) { // (the host) what it was: near your own level, a big one two above, dazed where it lands
  const k = f ? f.k : fiHab(B, x, y) || 'rodsea', L = (brMix || BR_HAB)[k].filter(function (e) { return e[1] >= 3; }), hb = B.ex ? exMid(B, x, y) : (t.party || []).reduce(function (a, p) { return Math.max(a, p.lv); }, 0) || brMedLv(B); let base = f ? f.was : 0; if (!base) { const A = L.length ? L : (brMix || BR_HAB)[k]; base = A[Math.floor(Math.random() * A.length)][0]; }
  const big = BYDEX[base].bst >= 465, lv = clamp(hb - 1 + Math.floor(Math.random() * 3) + (big ? 2 : 0), BR_LV0, Math.min(50, Math.max(brMedLv(B), hb) + 3)), dex = brWildKind(base, lv), w = brWild(B, dex, lv, lx, ly, false, brWildAgg(B, dex) && !BR_SHY.has(dex)), P = w.poke; w.room = t.room || null; P.nap = 0; w.cocoon = 0;
  w.fish = { x: x, y: y, t: B.t + 1500 }; w.dazeT = B.t + FI_FLY + FI_DAZE; w.calmT = w.dazeT + 60; P.fx = (t.x - lx) / 40; P.fy = (t.y - ly) / 40 || 0.1; scGet(P.dex, true); ksShine(B, t, w); fiFly(B, w, x, y, lx, ly, 0); return w; }
// ----- through the air, and on the shore -----
function fiFly(B, w, x0, y0, x1, y1, out) { // out: back into the water
  w.arc = { t: B.t, x0: x0, y0: y0, x1: x1, y1: y1, out: out }; w.fish = w.fish || { x: x0, y: y0, t: 1e12 }; w.poke.x = w.x = x0; w.poke.y = w.y = y0; if (RN && RN.host) rnEmit(['fa', w.wid, out, x0, y0, x1, y1]); const P = w.poke; if (!out && brNear(B, x0, y0) && (w.room || null) === (B.vr || null)) { cry(brVo(P), 1, 0.3); if (B.self.alive && Math.hypot(B.self.x - x1, B.self.y - y1) < 90) B.banner = { name: 'Fished up: ' + P.m.name, t: B.t, w: 90 }; } }
function fiFlyIn(B, p, a) { const w = RN.W.get(a[1]), A = a.slice(2).map(function (v) { return rnN(v, -500, 1e5); }); if (w) fiFly(B, w, A[1], A[2], A[3], A[4], A[0]); else (B.fiA || (B.fiA = {}))[a[1]] = A; } // (a guest: its row may come after the word of it)
function fiFlyNew(B, w) { const A = B.fiA && B.fiA[w.wid]; if (A) { delete B.fiA[w.wid]; fiFly(B, w, A[1], A[2], A[3], A[4], A[0]); } }
function fiWild(B, w) { // one that came out of the water, each tick. True: that is all it does now
  const P = w.poke, A = w.arc, q = w.fish; if (A) { const k = (B.t - A.t) / FI_FLY; if (k < 1) { P.x = w.x = A.x0 + (A.x1 - A.x0) * k; P.y = w.y = A.y0 + (A.y1 - A.y0) * k; P.z = Math.sin(k * Math.PI) * 44; w.vx = w.vy = 0; P.moving = false; if (B.t % 3 === 0 && brNear(B, P.x, P.y)) emit('water', P.x, P.y, P.z + 10, 1, { spd: 0.5, up: 0.4, life: 22, s: 2.4 }); return true; }
    w.arc = null; P.x = w.x = w.hx = A.x1; P.y = w.y = w.hy = A.y1; P.z = 0; const see = brNear(B, A.x1, A.y1) && (w.room || null) === (B.vr || null);
    if (A.out) { if (see) { wvPush(A.x1, A.y1, 14, -1.1); emit('water', A.x1, A.y1, 2, 12, { spd: 1.5, up: 3, life: 30, s: 3 }); fiSnd(B, 'plop', A.x1); } w.alive = false; P.hp = 0; P.faintT = 0; return true; }
    if (see) { emit('dust', A.x1, A.y1, 2, 7, { spd: 1.3, life: 18, s: 4 }); emit('water', A.x1, A.y1, 4, 8, { spd: 1.4, up: 1.6, life: 22, s: 2.6 }); fiSnd(B, 'thud', A.x1); const s = B.self; if (s.alive && Math.hypot(s.x - A.x1, s.y - A.y1) < 90) { feelKick(0, 1, 2.5); if (!B.tipLand) { B.tipLand = true; brTip(B, P.m.name + ' is dazed for a moment: ' + glKeyBall(B).replace(/^./, function (c) { return c.toLowerCase(); }), 2, '', 260, function () { return w.alive && !w.cap; }); } } } }
  if (w.dazeT > B.t) { const u = (B.t + (w.hx | 0)) % 46; P.z = u < 15 && !(P.st && (P.st.k === 2 || P.st.k === 3)) ? Math.sin(u / 15 * Math.PI) * 5 : 0; if (u === 15 && brNear(B, P.x, P.y) && (w.room || null) === (B.vr || null)) { emit('water', P.x, P.y, 3, 2, { spd: 0.9, up: 1, life: 14, s: 2 }); feelOf(P).sq = -0.12; } w.fz = 1; return false; } // it flops about
  if (w.fz) { w.fz = 0; if (!P.act) P.z = 0; } if (w.net || w.cap) return false; if (w.foe || P.act || P.cast || P.hp <= 0 || brGripped(P) || (P.st && (P.st.k === 2 || P.st.k === 3))) { q.t = Math.max(q.t, B.t + 600); return false; }
  const d = Math.hypot(q.x - P.x, q.y - P.y); if (d > 330) { w.fish = null; return false; } if (w.fleeT > 0 || B.t > q.t) { fiFly(B, w, Math.round(P.x), Math.round(P.y), q.x, q.y, 1); return true; } return false; } // (what runs from you jumps back in; so does what nobody wanted)
// ----- a tick -----
function fiIn(B, s, inp) { // (from brStep, before you move) with a line out your keys pull; walking away reels it in
  const F = s.fi, c = inp.cmd, go = Math.hypot(inp.mx || 0, inp.my || 0) > 0.35; let pull = false; if (F.mv && (!go || F.k > 24)) F.mv = false;
  if (inp.roll) { pull = true; inp.roll = false; held.dodgeT = 0; } if (c === 'fish' || (c === 'lock' && inp.at)) { pull = true; inp.cmd = null; } else if (c === 'ball') fiStop(B, s); // (your hands are needed for that)
  if (inp.move >= 0) { if (B.touch) fiStop(B, s); else { if (inp.fresh) pull = true; inp.move = -1; held.moveT = 0; held.fresh = 0; } }
  if (pull && s.fi) { fiPull(B, s); inp.mx = inp.my = 0; } else if (s.fi && go) { if (F.mv) inp.mx = inp.my = 0; else fiStop(B, s); } }
function fiTick(B, t) { // a line in the water
  const F = t.fi; if (F.tie) { [t, F.tie].forEach(function (o) { if (o.fi) rnEmit(['fi', rnId(o), 6, o.fi.x, o.fi.y, o.fi.f ? o.fi.f.i : -1, 0]); }); F.tie = null; }
  F.k++; if (!t.alive || t.sky || t.ride || B.won || (t.room || null) !== F.room || (t.net ? F.k > 1500 : t.hit > 0 || t.stagT > 0 || t.rollT > 0 || Math.hypot(t.x - F.tx, t.y - F.ty) > 26)) { fiStop(B, t); return; }
  if (F.s === 1 && F.k === FI_CAST && brNear(B, F.x, F.y) && F.room === (B.vr || null)) { wvPush(F.x, F.y, 9, -0.7); emit('water', F.x, F.y, 2, 6, { spd: 0.9, up: 1.8, life: 22, s: 2.4 }); fiSnd(B, 'plop', F.x); }
  if (F.s === 4 && F.k % 5 === 0) { const q = fiFloat(B, t); if (brNear(B, q.x, q.y) && F.room === (B.vr || null)) { wvPush(q.x, q.y, 7, 0.34); if (F.k % 10 === 0) { emit('water', q.x, q.y, 2, 2, { spd: 0.8, up: 1.6, life: 18, s: 2.4 }); if (t.self) fiSnd(B, 'run', q.x); } } } if (t.net) return;
  if (F.s === 1) { const a = F.at && F.at[0]; if (a && F.k >= a[0]) { F.at.shift(); fiSay(B, t, a[1]); if (!t.self) t.fiR = Math.random() < 0.86 ? 12 + Math.floor(Math.random() * 20 * brTdf(t, 2)) : 999; } }
  else if (F.s === 3) { if (F.k > FI_WIN[F.f ? F.f.sz : 0]) fiSay(B, t, 8, 1); } else if (F.s === 4) { if (F.k >= F.run) { fiSay(B, t, 5); if (!t.self) t.fiR = Math.random() < 0.88 ? 12 + Math.floor(Math.random() * 24) : 999; } } else if (F.s === 5 && F.k > FI_TIRE) fiSay(B, t, 8, 1);
  if (t.fi && !t.self && t.fi.s !== 1 && t.fi.s !== 4 && t.fi.k >= t.fiR) fiPull(B, t); }
function fiStep(B) { // (from brStep) every line, and the shadow you could cast to
  if (!B.fish) return; for (let i = 0; i < B.tr.length; i++) if (B.tr[i].fi) fiTick(B, B.tr[i]); if (B.ph === 'play') fiLife(B); const s = B.self; if (B.t % 6) return;
  B.fiN = fiCan(B, s) && !s.fi && B.t - (s.pvpT || -1e9) > 240 ? fiNear(B, s.x, s.y, fiReach(B, s) - 12, s.room) : null; if (B.fiN && !B.tipFish && B.t % 30 === 0 && !(s.fightT > B.t - 240)) { B.tipFish = true; brTip(B, 'A shadow in the water: ' + brKey(B, 'press F', 'hold View and press A', 'tap it') + ' to cast your rod', true, 'fish', 420, function () { return !!B.fiN; }); } }
// ----- a rival at the shore -----
function fiShoreBy(B, f, a0) { // a dry spot to stand on within a cast of shadow f, starting to look at angle a0
  const M = B.map; for (let k = 0; k < 12; k++) for (let r = 48; r < 150; r += 14) { const x = f.x + Math.cos(a0 + k * 0.5236) * r, y = f.y + Math.sin(a0 + k * 0.5236) * r; if (islFree(M, x, y) && islTerAt(M, x, y) > TT.SHAL && islReach(M, x, y)) return { x: x, y: y }; } return null; }
function fiWant(B, t, near, zr, dz) { // it has nowhere to be, and there is a shadow about: does it cast a line, or stroll over to one?
  if (near || t.fi || t.net || (t.fiCd || 0) > B.t || !B.fish || !B.fish.length || B.zone.phase > 3 || dz > zr - 60 || !(t.poke && t.poke.hp > 0) || !fiCan(B, t)) return false;
  if (fiNear(B, t.x, t.y, 165, t.room)) { const A = t.fiGo > B.t || Math.random() < (t.crK === 'fish' ? 1 : 0.7) ? fiAim(B, t) : null; t.fiGo = 0; t.fiCd = B.t + (A ? t.crK === 'fish' ? 900 : 3000 : 900); /* (since 2.91.0 a Fisherman and a Sailor hardly do anything else) */ if (!A) return false; fiCast(B, t, A); return true; }
  if (t.room || t.fiGo > B.t || Math.random() < (t.crK === 'fish' ? 0.05 : 0.45)) return false; const f = fiNear(B, t.x, t.y, t.crK === 'fish' ? 900 : 460), q = f && fiShoreBy(B, f, Math.atan2(t.y - f.y, t.x - f.x)); if (!q) return false; t.destX = q.x; t.destY = q.y; t.holdT = 20; t.fiGo = B.t + 900; return false; }
function fiBot(B, t, near, nd2, dz, zr) { // still at it? True: it stands there with its rod
  if ((near && nd2 < 230 * 230 && !(near.fish && near.arc)) || dz > zr || !(t.poke && t.poke.hp > 0)) { fiStop(B, t); return false; } t.vx = t.vy = 0; t.why = 'fish'; return true; }
// ----- online: which are gone, for someone who comes in later -----
function fiState(B) { return (B.fish || []).filter(function (f) { return f.n || f.back > B.t; }).map(function (f) { return [f.i, f.n, Math.max(0, f.back - B.t)]; }); }
function fiStateIn(B, L) { (B.fish || []).forEach(function (f) { f.by = null; }); B.nt.forEach(function (t) { t.fi = null; }); (L || []).forEach(function (q) { const f = B.fish && B.fish[q[0]]; if (!f) return; f.n = q[1] | 0; f.back = B.t + rnN(q[2], 0, FI_GONE); fiFresh(B, f); }); }

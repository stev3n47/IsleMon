'use strict';
// Royale: the meadow: the tall grass, the lawn's tufts and its flowers, each stamp of them moving: in the wind, round whoever walks in it, under a blast; and what fire, frost and blades do to it.
// ===== THE MEADOW (since 2.2.0; looks only) =====
// The ground's picture holds only the bed (ground.js); GRD.grows lists what stands on it, and here every stamp in view is written into a layer of texels
// each frame, row by row from its root up, each row pushed further along than the one under it. Upright at every turn of the camera, as the trees are.
// How far a stamp leans comes from two things: the wind, a slow swell of gusts that runs over the island the way the clouds drift; and the lean field, a
// grid of springs of 12 x 8 world px. Bodies part it, a blow runs through it as a ring, a beam lays it down; it swings back and comes to rest. The
// field covers 3072 x 2048 px round the camera and wraps, each cell knowing whose it is, so nothing has to be kept for the whole island.
// A cell can also be cut, charred or frosted: it grows (or thaws) back by the match's clock. None of this is part of the match: whoever hides in burnt
// grass is as well hidden as before, so it never burns away wholly.
const MD = (function () {
  const n = 65536, w = GRD.words, S = GRD.stamps.map(function (rows, k) { // the stamps, as numbers: -1 nothing, 0 to 10 a tone of the ramp, from 100 on a colour of its own
    const W = rows[0].length, H = rows.length, a = new Int16Array(W * H), K = Object.keys(w); let fl = false; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j].charAt(i); a[j * W + i] = ch === '.' ? -1 : /\d/.test(ch) ? +ch * 2 : 100 + K.indexOf(ch); if (/[a-z]/i.test(ch)) fl = true; } return { W: W, H: H, a: a, fl: fl && (k < GRD.tall2 || k > GRD.tall2 + 2), tall: k < 3 || (k >= GRD.tall2 && k < GRD.low2) }; });
  const ST = []; for (let k = 0; k < 3; k++) { const s = S[k], m = new Int16Array(s.a.length); for (let j = 0; j < s.H; j++) for (let i = 0; i < s.W; i++) m[j * s.W + i] = s.a[j * s.W + s.W - 1 - i]; ST.push(s, { W: s.W, H: s.H, a: m, fl: false, tall: true }); }
  const q = function (a) { return Uint32Array.from(GRD.rp(a).map(GRD.pk)); }, F = function () { return new Float32Array(n); };
  return { S: ST.concat(S.slice(3)), K: Uint32Array.from(Object.keys(w).map(function (k) { return w[k]; })), n: n, ux: F(), uy: F(), vx: F(), vy: F(), pr: F(), kt: F(), key: new Int32Array(n).fill(-1), kind: new Uint8Array(n), on: new Uint8Array(n), act: new Int32Array(n), na: 0,
    rings: [], bits: [], embers: [], M: null, L: pxLayer(), char: q(['#130e12', '#1e171b', '#2d2327', '#403336', '#54443f', '#6b574b']), curse: q(['#160f24', '#231838', '#36254f', '#4c3569', '#664a86', '#8566a6']), frost: q(['#3f7299', '#5b93b9', '#7eb7d7', '#a6d4eb', '#cfebf8', '#f4fcff']),
    glow: [pxWord('#fff3a0'), pxWord('#ffb03a'), pxWord('#f0601a')], cap: 0, m: 0, head: null, nx: null, X: null, Y: null, I: null, B: null, R: null, T: null, C: null, slot: [], si: 0, tx: 0, gust: 1 };
})(), MD_CUT = 1500, MD_BURN = 1800, MD_ICE = 540;
function mdReset(M) { MD.M = M; MD.key.fill(-1); MD.on.fill(0); MD.na = 0; MD.rings.length = MD.bits.length = MD.embers.length = 0; }
function mdCell(cx, cy, add) { // the place of cell (cx, cy) in the field; -1 when it is at rest and untouched (add: then it is taken over)
  if (cx < 0 || cy < 0) return -1; const i = (cx & 255) | ((cy & 255) << 8), k = cy * 1024 + cx; if (MD.key[i] === k) return i; if (!add) return -1; MD.key[i] = k; MD.ux[i] = MD.uy[i] = MD.vx[i] = MD.vy[i] = MD.pr[i] = MD.kind[i] = 0; return i; }
function mdWake(i) { if (!MD.on[i]) { MD.on[i] = 1; MD.act[MD.na++] = i; } }
function mdOver(x, y, r, f) { // f(cell, dx, dy, distance) for each cell within r of (x, y) (an ellipse a little flatter than it is wide, as the ground is seen)
  for (let cy = Math.floor((y - r * 0.8) / 8); cy <= Math.floor((y + r * 0.8) / 8); cy++) for (let cx = Math.floor((x - r) / 12); cx <= Math.floor((x + r) / 12); cx++) { const dx = cx * 12 + 6 - x, dy = cy * 8 + 4 - y, d = Math.sqrt(dx * dx + dy * dy * 1.56); if (d > r) continue; const i = mdCell(cx, cy, true); if (i >= 0) f(i, dx, dy, d); } }
function mdBody(x, y, vx, vy, r) { // someone standing or walking in it: it parts round them, leans the way they go and stays trodden a moment behind them
  mdOver(x, y, r, function (i, dx, dy, d) { const q = 1 - d / r, u = d || 1; MD.vx[i] += (dx / u * 4.6 * q + vx * 1.1 * q - MD.ux[i]) * 0.3; MD.vy[i] += (dy / u * 3.4 * q + vy * 1.1 * q - MD.uy[i]) * 0.3; if (q * 1.15 > MD.pr[i]) MD.pr[i] = Math.min(1, q * 1.15); mdWake(i); }); }
function mdPush(x, y, r, fx, fy, pr) { mdOver(x, y, r, function (i, dx, dy, d) { const q = 1 - d / r; MD.vx[i] += fx * q; MD.vy[i] += fy * q; if (pr && pr * q > MD.pr[i]) MD.pr[i] = pr * q; mdWake(i); }); }
function mdRing(x, y, R, f) { if (MD.rings.length > 11) MD.rings.shift(); MD.rings.push({ x: x, y: y, r: 0, R: R, f: f }); } // a blow running out through it
function mdMark(B, k, x, y, r, e) { // what a hit does to what grows there (brScar's kinds: every mark on the ground comes by here)
  if (MD.M !== B.map) return; const t = B.t;
  if (k === 'trail') { const n = Math.min(40, Math.ceil(Math.hypot(e.x2 - x, e.y2 - y) / 12)); for (let i = 0; i <= n; i++) mdPush(x + (e.x2 - x) * i / n, y + (e.y2 - y) * i / n, 16, (e.x2 - x) / 90, (e.y2 - y) / 90, 1); return; }
  const kd = k === 'scorch' || k === 'scorchD' ? 2 : k === 'burn2' ? 4 : k === 'frost' ? 3 : k === 'zap' ? 2 : k === 'crater' || k === 'hole' || k === 'quake' || k === 'crack' ? 1 : 0, R = r * (k === 'zap' ? 0.6 : k === 'crack' ? 0.9 : 1.15) + 6; mdRing(x, y, R * 2 + 30, kd === 1 ? 1.6 : 1.1); if (MD.bits.length < 24) MD.bits.push([x, y, R, kd === 1 ? 14 : 7]); if (kd && k !== 'zap') ltShake(B, x, y, R * 1.6 + 10, 0, 0, 1.6, false);
  if (!kd) { mdPush(x, y, R, 0, 0.4, 0.8); return; }
  mdOver(x, y, R, function (i, dx, dy, d) { if (islHash(MD.key[i], kd, 77) < (d / R - 0.55) * 1.6) return; if (kd === 1 && (MD.kind[i] === 2 || MD.kind[i] === 4) && t - MD.kt[i] < 600) return; MD.kind[i] = kd; MD.kt[i] = t + (kd === 1 ? 0 : Math.round(d * 0.7)); }); // (a ragged edge; burnt stays burnt; fire and frost creep outward)
  if (kd === 2 && k !== 'zap') MD.embers.push({ x: x, y: y, R: R, t: 0 }); }
function mdMow(B, x, y, a, r) { // a blade through it: the arc in front is cut, and what is cut flies
  const t = B.t; mdOver(x, y, r, function (i, dx, dy, d) { let da = Math.abs(Math.atan2(dy, dx) - a) % 6.2832; if (da > Math.PI) da = 6.2832 - da; if (da > 1.2 || (MD.kind[i] && MD.kind[i] !== 1 && t - MD.kt[i] < 600)) return; MD.kind[i] = 1; MD.kt[i] = t; }); if (MD.bits.length < 24) MD.bits.push([x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, 9]); }
const MD_BITS = ['#5ca553', '#8cc65f', '#3f874a', '#76bb5f'], MD_PET = ['#f7f4ec', '#ee8db0', '#f3c544', '#88b0ec', '#f2944e'];
const MD_RB = [null, ['#ffffff', '#dceafa', '#9cc4cc'], ['#dcc270', '#b8983e', '#f0e0a0'], ['#8a5630', '#c0824a', '#2a2228', '#ff9a3a'], ['#7d8c4a', '#5a6c38', '#a2ae66'], null, null, ['#c23b34', '#e0672e', '#edb13c', '#a9612f'], ['#36904f', '#5ab356', '#98d668', '#22704a'], ['#fffaf0', '#ff9cc6', '#ffd84e', '#c09af2', '#78bb58'], ['#52897e', '#82b096', '#7fe6d6', '#c09af2']]; // (since 2.19.0 what comes loose in each region)
function mdBit(M, x, y, k) { // a leaf or a petal knocked loose at (x, y), if anything grows there
  const t = islTerAt(M, x, y), z = rgAt(M, x, y), RB = MD_RB[z] || (!z && SE_BITS[SE.n]); if (RB) { if (t < TT.GRASS || t > TT.FOREST || (t !== TT.TALL && Math.random() < 0.5)) return; const L = RB; emit('leaf', x, y, 3 + Math.random() * 6, 1, { spd: 1.2 * k, up: 1.5 * k, life: 32, s: 2.5, c: L[(Math.random() * L.length) | 0] }); return; }
  if (t === TT.TALL) emit('leaf', x, y, 4 + Math.random() * 8, 1, { spd: 1.3 * k, up: 1.7 * k, life: 34, s: 2.6, c: MD_BITS[(Math.random() * 4) | 0] });
  else if (t === TT.GRASS && Math.random() < 0.5) emit('leaf', x, y, 2, 1, { spd: 1.1 * k, up: 1.4 * k, life: 30, s: 2.4, c: Math.random() < 0.4 ? MD_PET[(Math.random() * 5) | 0] : MD_BITS[(Math.random() * 4) | 0] });
  else if (t === TT.FOREST && Math.random() < 0.4) emit('leaf', x, y, 2, 1, { spd: 1.1 * k, up: 1.2 * k, life: 30, s: 2.4, c: Math.random() < 0.5 ? '#857538' : '#6e5a32' }); }
function mdTick(B) { // one step of the field, after the match's own (from brFrame and rnFrame, never from brStep: nothing here may touch a match)
  if (MD.M !== B.map) mdReset(B.map); const M = B.map;
  for (let k = MD.bits.length - 1; k >= 0; k--) { const b = MD.bits[k]; for (let i = 0; i < b[3]; i++) { const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * b[2]; mdBit(M, b[0] + Math.cos(a) * d, b[1] + Math.sin(a) * d * 0.8, 1.2); } } MD.bits.length = 0;
  for (let k = MD.embers.length - 1; k >= 0; k--) { const e = MD.embers[k]; if (WX.r > 0.4) { e.t += 2; if (e.t % 5 < 3) { const a = Math.random() * 6.2832, d = Math.random() * e.R; emit('mist', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, 3, 1, { spd: 0.3, up: 0.9, life: 30, s: 3.4 }); } } /* (since 2.10.0 the rain puts it out, hissing) */ if (++e.t > e.R * 0.7 + 50) { MD.embers.splice(k, 1); continue; } if (e.t % 3 === 0) { const a = Math.random() * 6.2832, d = Math.min(e.R, e.t / 0.7) * (0.6 + Math.random() * 0.4), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.8, t = islTerAt(M, x, y); if (t === TT.TALL || t === TT.GRASS) emit('spark', x, y, 3, 1, { spd: 0.6, up: 2.4, life: 18 }); } } // (the fire creeping outward. Sparks, not flames: a flame that dies draws a random number of the match's, and these must not)
  for (let k = MD.rings.length - 1; k >= 0; k--) { const g = MD.rings[k], r0 = g.r; g.r += 5.5; if (r0 > g.R) { MD.rings.splice(k, 1); continue; } const f = g.f * (1 - r0 / g.R), r1 = g.r; mdOver(g.x, g.y, r1 + 5, function (i, dx, dy, d) { if (d < r0 - 5) return; const u = d || 1; MD.vx[i] += dx / u * f; MD.vy[i] += dy / u * f; mdWake(i); }); }
  const ux = MD.ux, uy = MD.uy, vx = MD.vx, vy = MD.vy, pr = MD.pr, act = MD.act; let m = 0;
  for (let k = 0; k < MD.na; k++) { const i = act[k]; vx[i] = (vx[i] - ux[i] * 0.1) * 0.89; vy[i] = (vy[i] - uy[i] * 0.1) * 0.89; ux[i] += vx[i]; uy[i] += vy[i]; pr[i] *= 0.978; if (Math.abs(ux[i]) + Math.abs(uy[i]) < 0.08 && Math.abs(vx[i]) + Math.abs(vy[i]) < 0.05 && pr[i] < 0.05) { ux[i] = uy[i] = vx[i] = vy[i] = pr[i] = 0; MD.on[i] = 0; } else act[m++] = i; } MD.na = m;
}
function mdGrows(M, ci, cj) { return Int16Array.from(GRD.grows(ci * ISL_CB, cj * ISL_CB, ISL_CB, function (bx, by) { return islTexTer(M, bx, by); }, function (bx, by) { const cx = bx >> 2, cy = by >> 2; return cx >= 0 && cy >= 0 && cx < ISL_N && cy < ISL_N && M.sol[cy * ISL_N + cx]; }, islHash)); } // what stands on one chunk of the ground
function mdGrow(n) { MD.cap = n; const A = function (T) { return new T(n); }; MD.nx = A(Int32Array); MD.X = A(Int16Array); MD.Y = A(Int16Array); MD.I = A(Uint16Array); MD.B = A(Float32Array); MD.R = A(Uint8Array); MD.T = A(Int8Array); MD.C = A(Uint8Array); }
function mdDraw(g, B, M, x0, y0, x1, y1, now) { // every stamp in view, the ones further up the screen first
  if (MD.M !== M) mdReset(M); const L = pxFit(MD.L), W = L.W, H = L.H, cs = PV.cs, sn = PV.sn, still = RMQ.matches, S = MD.S, fs = GRD.fs, t = now, bt = B.t; if (!MD.cap) mdGrow(6000);
  if (!MD.head || MD.head.length !== H + 24) MD.head = new Int32Array(H + 24); MD.head.fill(-1); let m = 0;
  const Z = B.zone, edge = Z.phase > 0 ? Math.hypot(B.camX - Z.cx, B.camY - Z.cy) - Z.r : -1e9; MD.gust += (Math.max(edge > -300 ? 1.7 : 1, 1 + 0.6 * WX.c) - MD.gust) * 0.02; const G = MD.gust, rug = qlRugAt(B) || foRugAt(B) || cpRugAt(B); // (it blows harder by the storm)
  for (let cj = Math.max(0, Math.floor(y0 / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor((y1 + 16) / ISL_CH)); cj++) for (let ci = Math.max(0, Math.floor(x0 / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor(x1 / ISL_CH)); ci++) {
    const ch = M.chunks[cj * ISL_NCH + ci]; if (!ch) continue; const gr = ch.gr || (ch.gr = mdGrows(M, ci, cj));
    for (let k = 0; k < gr.length; k += 3) { const s = S[gr[k + 2] & 127], wx = gr[k] * 2 + s.W, wy = (gr[k + 1] + s.H) * 2 - 1; if (wx < x0 || wx > x1 || wy < y0 || wy > y1 + 16 || (rug && wx > rug[0] && wx < rug[2] && wy > rug[1] && wy < rug[3])) continue;
      const lx = Math.round((cs * wx - sn * wy - s.W) / 2) - L.l, ly = Math.round((sn * wx + cs * wy - 1) / 2) - L.t; if (lx < -10 || lx > W + 2 || ly < 0 || ly >= H + 12) continue;
      if (m >= MD.cap) { const o = [MD.nx, MD.X, MD.Y, MD.I, MD.B, MD.R, MD.T, MD.C]; mdGrow(MD.cap * 2); [MD.nx, MD.X, MD.Y, MD.I, MD.B, MD.R, MD.T, MD.C].forEach(function (a, j) { a.set(o[j]); }); }
      let b = 0, v = 0, hs = 1, tone = 0, kind = 0, a = 0;
      if (!still) { const p = (wx * 0.92 + wy * 0.38) * 0.0105 - t * 1.5, q = (fs(p) * 0.6 + fs(p * 0.43 + wy * 0.006 + 1.3) * 0.55 - 0.3) * 1.3, gu = q > 1 ? 1 : q > 0 ? q : 0, l = (fs(t * 1.9 + wx * 0.05 + wy * 0.07) * 0.55 + gu * (1.7 + 0.6 * fs(t * 6.3 + wx * 0.11 + wy * 0.05))) * G; b = l * cs - l * 0.35 * sn; v = l * sn; if (gu > 0.55) tone = 1; } // (a gust: it leans over, and its tips catch the light)
      const i = mdCell(Math.floor(wx / 12), Math.floor(wy / 8), false);
      if (i >= 0) { b += MD.ux[i] * cs - MD.uy[i] * sn; v += MD.ux[i] * sn + MD.uy[i] * cs; hs -= MD.pr[i] * 0.62; kind = MD.kind[i]; if (kind) { a = bt - MD.kt[i]; if (a < 0) kind = 0; else if (kind === 1) { if (a > MD_CUT) kind = MD.kind[i] = 0; else hs *= 0.36 + 0.64 * a / MD_CUT; } else if (kind === 3) { if (a > MD_ICE) kind = MD.kind[i] = 0; else if (a > MD_ICE - 200 && islHash(gr[k], gr[k + 1], 5) < (a - MD_ICE + 200) / 200) kind = 0; else b *= 0.3; } // (frozen stiff; it thaws stamp by stamp)
        else { if (a > MD_BURN) kind = MD.kind[i] = 0; else { hs *= 0.5 + 0.5 * Math.max(0, a - 500) / (MD_BURN - 500); if (kind === 2 && a < (WX.r > 0.4 ? 9 : 34)) kind = 5; else if (a > 500 && islHash(gr[k], gr[k + 1], 5) < (a - 500) / 900) kind = 6; } } } } // (burnt: glowing, then black, then green again blade by blade, and short for a while)
      if (ELX.f.size && elGrass(B, wx, wy, islHash(gr[k], gr[k + 1], 5))) { kind = ELK.k; hs *= ELK.h; if (kind) b *= kind === 5 ? 0.7 : 0.35; } // (since 2.89.0: elementskit.js)
      hs -= Math.min(0.3, Math.abs(v) * 0.06); if (!s.tall) b *= 0.55; b = b > 4.4 ? 4.4 : b < -4.4 ? -4.4 : b;
      MD.X[m] = lx; MD.Y[m] = ly; MD.I[m] = gr[k + 2]; MD.B[m] = b; MD.R[m] = Math.max(1, Math.round(s.H * hs)); MD.T[m] = tone; MD.C[m] = kind; MD.nx[m] = MD.head[ly]; MD.head[ly] = m++; } }
  MD.m = m; MD.si = 0; if (!wlLie(L, M, x0, y0, x1, y1, cs, sn) && !m) return; for (let y = 0; y < H + 12; y++) for (let k = MD.head[y]; k >= 0; k = MD.nx[k]) mdStamp(L.d, W, H, k, 0, 0); pxShow(L, g);
}
function mdStamp(d, W, H, k, ox, oy) { // one stamp into d (W x H texels, its corner at (ox, oy) of the layer)
  const s = MD.S[MD.I[k] & 127], b = MD.B[k], n = MD.R[k], w = s.W, h = s.H, a = s.a, kind = MD.C[k], x0 = MD.X[k] - ox, y0 = MD.Y[k] - oy, up = MD.T[k], R = kind === 2 || kind === 5 ? MD.char : kind === 4 ? MD.curse : kind === 3 ? MD.frost : GRD.tones[(s.tall ? TT.TALL : TT.GRASS) + (MD.I[k] >> 7) * 10], bare = kind && kind !== 3 && s.fl;
  for (let j = 0; j < n; j++) { const y = y0 - j; if (y < 0) break; if (y >= H) continue; const f = j / (h - 1), o = Math.round(b * f * (0.45 + 0.55 * f)), sr = (h - 1 - Math.floor(j * h / n)) * w, lit = up > 0 && j < 3 ? 0 : up;
    for (let i = 0; i < w; i++) { const c = a[sr + i]; if (c < 0) continue; const x = x0 + i + o; if (x < 0 || x >= W) continue;
      if (c >= 100) { if (!bare) d[y * W + x] = kind === 3 ? R[c & 1 ? 9 : 7] : MD.K[c - 100]; continue; } // (a flower burnt or mown has lost its head)
      if (kind === 5 && j > 1 && c > 5) { d[y * W + x] = MD.glow[(x * 7 + y * 3 + (k & 3)) % 3]; continue; }
      const q = c + lit; d[y * W + x] = R[q > 10 ? 10 : q]; } } }
function mdFront(g, x, y, w) { // what stands in front of the feet at (x, y), again over them: whoever wades through it is in it, not on it
  if (!MD.m || !MD.head) return; const L = MD.L, X = (PV.cs * x - PV.sn * y) / 2 - L.l, Y = Math.round((PV.sn * x + PV.cs * y) / 2) - L.t, hw = w / 4 + 2, x0 = Math.floor(X - hw) - 6, W = 64, H = 24, y0 = Y - 12; if (Y < 0 || Y + 2 >= L.H) return;
  let q = MD.slot[MD.si]; if (!q) { const c = document.createElement('canvas'); c.width = W; c.height = H; const sg = c.getContext('2d', { willReadFrequently: true }), im = sg.createImageData(W, H); q = MD.slot[MD.si] = { c: c, g: sg, im: im, d: new Uint32Array(im.data.buffer) }; } else q.d.fill(0); MD.si = Math.min(23, MD.si + 1);
  let any = false;
  for (let r = Y + 1; r <= Math.min(L.H + 11, Y + 8); r++) for (let k = MD.head[r]; k >= 0; k = MD.nx[k]) { const mx = MD.X[k] + MD.S[MD.I[k] & 127].W / 2; if (mx < X - hw || mx > X + hw) continue; mdStamp(q.d, W, H, k, x0, y0); any = true; }
  if (!any) return; const cl = clAt(x, y, performance.now() / 1000), a = (cl > 0.56 ? 0.2 : cl > 0.44 ? 0.1 : 0) * wxCloud(), d = q.d; if (a) for (let i = 0; i < d.length; i++) { const v = d[i]; if (v) d[i] = (0xff000000 | (((v >> 16 & 255) * (1 - a) + 54 * a) << 16) | (((v >> 8 & 255) * (1 - a) + 22 * a) << 8) | ((v & 255) * (1 - a) + 12 * a)) >>> 0; } // (under a cloud it is as dark as what is round it: clTile's shade)
  q.g.putImageData(q.im, 0, 0); g.save(); pxAt(g); g.imageSmoothingEnabled = false; g.drawImage(q.c, (x0 + L.l) * 2, (y0 + L.t) * 2, W * 2, H * 2); g.restore(); }

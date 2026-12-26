'use strict';
// Royale: the bridges: each one's own line across the water, and how its deck, rails, edge and shadow are painted along it.
// ===== BRIDGES (since 2.39.0) =====
// To the match a bridge is a strip of cells one can walk on, laid by islMake, and that has not changed. But each step of a road made a path of the bridge its last step had laid (TT.BRIDGE was left at the edges
// only), so a bridge was a ragged dirt road with odd planks beside it. So islMake now also writes down the line each bridge follows (M.brg) and which of the roads' cells were water (M.brw), and GRD asks here how
// far along it and how far off its middle a texel lies: the deck is cut straight, its planks or stones lie across the way one walks, and what sticks out of it is water again. No random number is drawn for any of
// it: the same island, the same match.
//   M.brg    [{ p: [x, y, x, y ...] in cells, h: half its width in cells, k: what it is made of (HS_K) }]
const HS_K = { // by what a region says (bridge), or by how wide it is. a: a plank or a course of stones in texels, along the bridge; r: the ramp of GRD it is painted with; rail: how wide its edge is; bay: from one post to the next
  wood: { a: 4, r: 'wood', rail: 2, bay: 14 }, plank: { a: 3, r: 'wood', rail: 1, bay: 10 }, stone: { a: 6, r: 'stone', rail: 3, bay: 22 }, sand: { a: 6, r: 'sandst', rail: 3, bay: 22 }, brick: { a: 4, r: 'brick', rail: 3, bay: 20 }, steel: { a: 8, r: 'slate', rail: 2, bay: 18 } };
const HS_CUT = 32, HS_Q = { u: 0, v: 0, h: 0, k: null, e: 0, x: 0 }; // cells to a square of the index; the answer of hsAt, one object used over and over (it is asked for every texel)
function hsLay(L, way, h, k) { // way: [x, y, wet] for every step of a road, in cells. Each wet stretch of it becomes a bridge, a little longer than the water at both ends
  for (let i = 0; i < way.length; i++) { if (!way[i][2]) continue; let j = i; while (j + 1 < way.length && (way[j + 1][2] || (j + 3 < way.length && (way[j + 2][2] || way[j + 3][2])))) j++; /* (a step or two on dry ground is still the same bridge) */
    const a = Math.max(0, i - 2), b = Math.min(way.length - 1, j + 2), p = []; for (let q = a; q <= b; q += q + 3 > b && q < b ? b - q : 3) { let x = 0, y = 0, n = 0; for (let d = -4; d <= 4; d++) { const w = way[Math.max(0, Math.min(way.length - 1, q + d))]; x += w[0]; y += w[1]; n++; } p.push(x / n + 0.5, y / n + 0.5); } /* (every third step, smoothed: a line, not a staircase) */
    if (p.length >= 4) L.push({ p: p, h: h, k: k }); i = j; } }
function hsTidy(L, W, ter, N) { // a region's own places are laid after the roads, and one can lie over a bridge: what is no longer road there is no bridge either. Changes L and W, never the ground
  const G = new Set(); W.forEach(function (i) { if (ter[i] !== TT.PATH && ter[i] !== TT.BRIDGE) G.add(i); }); if (!G.size) return; G.forEach(function (i) { W.delete(i); });
  const road = function (x, y) { for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (G.has((Math.floor(y) + v) * N + Math.floor(x) + u)) return false; return true; };
  const keep = []; L.forEach(function (b) { let p = []; const put = function () { if (p.length >= 4) keep.push({ p: p, h: b.h, k: b.k }); p = []; }; for (let i = 0; i < b.p.length; i += 2) { if (road(b.p[i], b.p[i + 1])) p.push(b.p[i], b.p[i + 1]); else put(); } put(); }); L.length = 0; keep.forEach(function (b) { L.push(b); }); }
function hsIndex(M) { // which pieces of which bridges lie in or near each square of 32 cells
  const n = Math.ceil(M.N / HS_CUT), I = { n: n, c: [] }; (M.brg || []).forEach(function (b) { let u = 0; for (let i = 0; i + 3 < b.p.length; i += 2) { const x = b.p[i], y = b.p[i + 1], dx = b.p[i + 2] - x, dy = b.p[i + 3] - y, l = Math.sqrt(dx * dx + dy * dy); if (!l) continue;
    const s = { x: x, y: y, dx: dx / l, dy: dy / l, l: l, u: u, h: b.h, k: HS_K[b.k] || HS_K.wood, a: i === 0, z: i + 5 >= b.p.length }, m = b.h + 4; u += l;
    for (let cy = Math.max(0, Math.floor((Math.min(y, y + dy) - m) / HS_CUT)); cy <= Math.min(n - 1, Math.floor((Math.max(y, y + dy) + m) / HS_CUT)); cy++) for (let cx = Math.max(0, Math.floor((Math.min(x, x + dx) - m) / HS_CUT)); cx <= Math.min(n - 1, Math.floor((Math.max(x, x + dx) + m) / HS_CUT)); cx++) (I.c[cy * n + cx] || (I.c[cy * n + cx] = [])).push(s); } }); return I; }
function hsNear(M, x0, y0, x1, y1) { // the pieces that can matter between two corners in cells; null: no bridge there, and the painter need not ask
  const I = M.brgI || (M.brgI = hsIndex(M)), L = []; for (let cy = Math.max(0, Math.floor(y0 / HS_CUT)); cy <= Math.min(I.n - 1, Math.floor(y1 / HS_CUT)); cy++) for (let cx = Math.max(0, Math.floor(x0 / HS_CUT)); cx <= Math.min(I.n - 1, Math.floor(x1 / HS_CUT)); cx++) (I.c[cy * I.n + cx] || []).forEach(function (s) { if (L.indexOf(s) < 0) L.push(s); });
  return L.length ? L : null; }
function hsAt(L, x, y) { // the nearest bridge to a spot in cells: HS_Q with u (along it) and v (off its middle, below 0 on its left) in texels; null: none within reach
  let b = null, bd = 1e9, bu = 0, bv = 0; for (let i = 0; i < L.length; i++) { const s = L[i], px = x - s.x, py = y - s.y, t = px * s.dx + py * s.dy, v = py * s.dx - px * s.dy, c = t < 0 ? (s.a ? 0 : t) : t > s.l ? (s.z ? 0 : t - s.l) : 0; if (t < 0 && s.a || t > s.l && s.z) continue; /* (it ends squarely) */
    const d = Math.sqrt(v * v + c * c); if (d < bd) { bd = d; b = s; bu = s.u + Math.max(0, Math.min(s.l, t)); bv = c ? (v < 0 ? -d : d) : v; } }
  if (!b || bd > b.h + 3) return null; HS_Q.u = bu * 4; HS_Q.v = bv * 4; HS_Q.h = b.h * 4; HS_Q.k = b.k; HS_Q.x = Math.abs(b.dx); HS_Q.e = HS_Q.h - Math.abs(HS_Q.v); return HS_Q; } // (e: how far in from its edge, below 0 outside; x: how much it runs across the screen, 0 to 1)
function hsTone(q, H, bx, by) { // the tone (0 to 5) of a texel of the deck
  const k = q.k, u = q.u, a = Math.floor(u / k.a), o = u - a * k.a, r = k.rail; if (q.e < r) { const p = u % k.bay; return p < 2.5 ? (p < 1 ? 5 : 1) : q.e < 1 ? 0.5 : q.v < 0 ? 4.5 : 3.5; } // the rail, lit from the west, a post in it at every bay
  if (q.e < r + 1) return 1; // (the rail's own shadow on the deck)
  if (k.r === 'wood') { const h = H(a, 7, 13), n = h < 0.2 ? 2 : h > 0.86 ? 3.5 : 3; return o < 1 ? 1 : o < 2 ? n + 1 : H(bx, by, 14) < 0.05 ? n - 0.5 : n; } // planks: a gap, a lit edge, each one its own shade
  const w = k.a * 1.7, c = q.v + (a & 1 ? w / 2 : 0) + 400, s = Math.floor(c / w), h = H(a, s, 13), n = h < 0.28 ? 2.5 : h > 0.84 ? 4 : 3; return o < 1 || c - s * w < 1 ? 1.5 : o < 2 || c - s * w < 2 ? n + 1 : n; } // stones, each course half a stone along

'use strict';
// Royale: building interiors, walls and doors, walking, pathfinding for the bots, and ground kept ready in chunks.
// ---- building interiors: every door leads to a room in "room space", a strip east of the island, out of sight of it ----
const ISL_RX = ISL_N + 128, ISL_RN = 984, ISL_RH = 624, ISL_RSW = 64, ISL_RSH = 48, ISL_RCOL = 8; // (map cells) where room space starts, its size, and one slot per building, so many to a row (104 slots: since 1.46.0 a town has up to 90 buildings; since 2.20.0 the caves lie east of them: caves.js)
const ISL_RDIM = { house: [14, 8], center: [18, 9], mart: [16, 8], gym: [22, 12] }; // floor size in room tiles (a tile is 2x2 map cells, 16 px, drawn at the outdoor pixel size)
const ISL_RNAME = { house: 'House', center: 'Pokémon Center', mart: 'Poké Mart', gym: 'Gym' };
function* islRoomsBy(M) { // (in steps: islMakeBy) the room behind each door: walls, a doorway, furniture (solid where it stands), and the building's item ball moved inside
  M.rsol = new Uint8Array(ISL_RN * ISL_RH).fill(1); M.rooms = [];
  const cols = ISL_RCOL, slots = cols * Math.floor(ISL_RH / ISL_RSH);
  for (let i = 0; i < M.props.length && M.rooms.length < slots; i++) { const p = M.props[i]; if (p.k !== 'bld') continue;
    const k = M.rooms.length, D = ISL_RDIM[p.kind] || ISL_RDIM.house, W = D[0], H = D[1], ox = ISL_RX + (k % cols) * ISL_RSW + (((ISL_RSW >> 1) - W - 2) >> 1) * 2, oy = Math.floor(k / cols) * ISL_RSH + 4;
    const X = function (u) { return (ox + u * 2) * 8; }, Y = function (v) { return (oy + v * 2) * 8; }; // a room tile's corner in world px (u: 0 left wall, 1..W floor; v: 0-2 back wall, 3..H+2 floor, H+3 front wall)
    const set = function (u, v, val) { for (let y = oy + v * 2; y < oy + v * 2 + 2; y++) for (let x = ox + u * 2; x < ox + u * 2 + 2; x++) { const rx = x - ISL_RX; if (rx >= 0 && rx < ISL_RN && y >= 0 && y < ISL_RH) M.rsol[y * ISL_RN + rx] = val; } };
    const mid = W >> 1, du = 1 + mid; // the doorway: three tiles centred on du
    for (let v = 0; v <= H + 3; v++) for (let u = 0; u <= W + 1; u++) set(u, v, v >= 3 && v < H + 3 && u >= 1 && u <= W ? 0 : 2);
    for (let u = du - 1; u <= du + 1; u++) set(u, H + 3, 0);
    const R = { i: k, kind: p.kind, b: p, W: W, H: H, x: X(0), y: Y(0), w: (W + 2) * 16, h: (H + 4) * 16, fx0: X(1), fy0: Y(3), fx1: X(W + 1), fy1: Y(H + 3),
      ex: X(du) + 8, inX: X(du) + 8, inY: Y(H + 3) - 14, dx: p.x, dy: p.y, outX: p.x, outY: p.y + 12, furn: [], lx: X(du) + 8, ly: Y(6) + 8 };
    fuRoom(M, R, p); // (what stands in it: furnish.js)
    p.room = k; M.rooms.push(R); if (!(k & 7)) yield; }
  for (let i = 0; i < M.loot.length; i++) { const L = M.loot[i]; if (L.bi == null || M.props[L.bi].room == null) continue; const R = M.rooms[M.props[L.bi].room]; L.x = R.lx; L.y = R.ly; L.room = R.i; } // a building's item ball waits inside
  yield* cvRoomsBy(M); yield* dvRoomsBy(M);
}
function islTerAt(M, x, y) { const cx = Math.floor(x / ISL_C), cy = Math.floor(y / ISL_C); if (cx >= ISL_RX && M.rter && cx < ISL_RX + ISL_RN && cy >= 0 && cy < ISL_RH) return M.rter[cy * ISL_RN + cx - ISL_RX]; return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? TT.DEEP : M.ice && M.ice[cy * ISL_N + cx] ? TT.BRIDGE : M.ter[cy * ISL_N + cx]; } // (since 2.20.0 a cave has a ground of its own: rock, and pools; a house's floor is still DEEP, which nobody asks about)
function islFree(M, x, y) { return !islSol(M, x - 6, y) && !islSol(M, x + 6, y) && !islSol(M, x, y - 3) && !islSol(M, x, y + 3); } // the feet are a flat 12x6 oval
function islMove(M, e, dx, dy) { // slide along walls one axis at a time; returns true when something stopped us
  let hit = false; const ax = Math.abs(dx), ay = Math.abs(dy);
  if (dx) { if (islFree(M, e.x + dx, e.y)) e.x += dx; else if (!(ax >= ay * 2 && islNudge(M, e, dx, 0, Math.sign(dy)))) hit = true; }
  if (dy) { if (islFree(M, e.x, e.y + dy)) e.y += dy; else if (!(ay >= ax * 2 && islNudge(M, e, 0, dy, Math.sign(dx)))) hit = true; }
  return hit;
}
function islNudge(M, e, dx, dy, pref) { // (since 1.71.0) pushing nearly straight at the corner of a tree or wall: if a step of up to 5 px to one side clears it, slide that way, 1.5 px a tick. A quarter of the dead stops while walking had been such corners
  for (let o = 1; o <= 5; o++) for (let k = 0; k < 2; k++) { const sg = (pref || 1) * (k ? -1 : 1), m = Math.min(o, 1.5), nx = dy ? sg * o : 0, ny = dx ? sg * o : 0, mx = dy ? sg * m : 0, my = dx ? sg * m : 0;
    if (islFree(M, e.x + dx + nx, e.y + dy + ny) && islFree(M, e.x + mx, e.y + my)) { e.x += mx; e.y += my; return true; } }
  return false;
}
function islFreeA(M, x, y) { // the water-body version of islFree: open water is the floor, land and walls are solid (aquatic wilds only)
  const ok = function (px, py) { return islTerAt(M, px, py) <= TT.SHAL && islSol(M, px, py) !== 2; };
  return ok(x - 6, y) && ok(x + 6, y) && ok(x, y - 3) && ok(x, y + 3);
}
function islMoveA(M, e, dx, dy) { let hit = false; if (dx) { if (islFreeA(M, e.x + dx, e.y)) e.x += dx; else hit = true; } if (dy) { if (islFreeA(M, e.x, e.y + dy)) e.y += dy; else hit = true; } return hit; }
function islLand(M, rnd, x0, y0, r, tries) { // a random spot a trainer can stand on, near (x0, y0) when given
  for (let k = 0; k < (tries || 200); k++) {
    const a = rnd() * 6.2832, d = r === undefined ? 0 : Math.sqrt(rnd()) * r, x = r === undefined ? 64 + rnd() * (ISL_W - 128) : x0 + islCos(a) * d, y = r === undefined ? 64 + rnd() * (ISL_W - 128) : y0 + islSin(a) * d;
    if (islFree(M, x, y) && islFree(M, x + 10, y) && islFree(M, x - 10, y) && islFree(M, x, y - 8) && islFree(M, x, y + 8) && islTerAt(M, x, y) > TT.SHAL && islTerAt(M, x, y) !== TT.BRIDGE && islReach(M, x, y)) return { x: x, y: y }; // (dry ground: never in the water)
  }
  return null;
}
function islFlow(M, tx, ty) { // steps from every walkable cell to (tx, ty), so bots outside the circle walk round lakes and woods instead of into them
  const N = ISL_N;
  const D = new Uint16Array(N * N).fill(65535), Q = new Int32Array(N * N); let h = 0, n = 0;
  let sx = clamp(Math.floor(tx / 8), 0, N - 1), sy = clamp(Math.floor(ty / 8), 0, N - 1);
  for (let r = 0; r < 8 && !M.walk[sy * N + sx]; r++) for (let k = 0; k < 8; k++) { const x = clamp(sx + [r, -r, 0, 0, r, -r, r, -r][k], 0, N - 1), y = clamp(sy + [0, 0, r, -r, r, r, -r, -r][k], 0, N - 1); if (M.walk[y * N + x]) { sx = x; sy = y; break; } }
  D[sy * N + sx] = 0; Q[n++] = sy * N + sx;
  while (h < n) { const c = Q[h++], cx = c % N, d = D[c] + 1;
    if (cx > 0 && M.walk[c - 1] && D[c - 1] > d) { D[c - 1] = d; Q[n++] = c - 1; }
    if (cx < N - 1 && M.walk[c + 1] && D[c + 1] > d) { D[c + 1] = d; Q[n++] = c + 1; }
    if (c >= N && M.walk[c - N] && D[c - N] > d) { D[c - N] = d; Q[n++] = c - N; }
    if (c < N * (N - 1) && M.walk[c + N] && D[c + N] > d) { D[c + N] = d; Q[n++] = c + N; } }
  return D;
}
function islFlowDir(D, x, y) { // the centre of the next cell downhill on a flow field (never cutting a corner); null when already there or cut off
  const N = ISL_N, cx = clamp(Math.floor(x / 8), 1, N - 2), cy = clamp(Math.floor(y / 8), 1, N - 2), c = cy * N + cx; let best = D[c], bx = 0, by = 0;
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { if (!ox && !oy) continue; const v = D[c + oy * N + ox]; if (v >= best) continue; if (ox && oy && (D[c + ox] === 65535 || D[c + oy * N] === 65535)) continue; best = v; bx = ox; by = oy; }
  if (!bx && !by) return null; return { x: (cx + bx) * 8 + 4, y: (cy + by) * 8 + 4 };
}
// ---- pathfinding for the bots: A* over a 16 px grid of the island, then string-pulled down to the corners that matter (Recast/Detour's path corridor, done on our tile grid) ----
const NAV_S = 16, NAV_N = ISL_W / NAV_S, NAV_DX = [1, -1, 0, 0, 1, 1, -1, -1], NAV_DY = [0, 0, 1, -1, 1, -1, 1, -1];
let navG = null, navF = null, navP = null, navSeen = null, navHeap = null, navId = 0;
function islNavBuild(M) { const n = NAV_N, A = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * NAV_S + 8, y = j * NAV_S + 8; A[j * n + i] = islFree(M, x, y) && islReach(M, x, y) ? (islTerAt(M, x, y) === TT.SHAL ? 2 : 1) : 0; } M.nav = A; } // (2: shallow water, walkable but slow)
function islClear(M, x0, y0, x1, y1, dry) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; if (!islFree(M, x, y) || (dry && islTerAt(M, x, y) === TT.SHAL)) return false; } return true; } // a straight walk with no wall, tree or water on it (dry: and no wading, since 1.100.0)
function islNavSnap(A, x, y, n, h, M, X, Y) { // the grid node for a spot, or the nearest open one (n by h nodes). With M (since 2.95.0) rather one that can be walked to from (X, Y): from a nook in a hedge the way had begun on its other side
  const i = clamp(Math.floor(x / NAV_S), 0, n - 1), j = clamp(Math.floor(y / NAV_S), 0, h - 1); if (A[j * n + i]) return j * n + i;
  if (M) { let b = -1, bd = 1e9; for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) { const a = i + ox, c = j + oy, px = (a + 0.5) * NAV_S, py = (c + 0.5) * NAV_S, d = Math.hypot(px - x, py - y); if (a >= 0 && c >= 0 && a < n && c < h && d < bd && A[c * n + a] && islClear(M, X, Y, X + px - x, Y + py - y)) { bd = d; b = c * n + a; } } if (b >= 0) return b; }
  for (let r = 1; r <= 3; r++) for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) { if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue; const a = i + ox, b = j + oy; if (a >= 0 && b >= 0 && a < n && b < h && A[b * n + a]) return b * n + a; }
  return -1;
}
function islPath(M, x0, y0, x1, y1, cap, K) { // the corners to walk through from (x0, y0) to (x1, y1); null when it is cut off or the search runs past cap nodes; K: a cave's own grid (since 2.20.0: cvNav)
  const A = K ? K.a : M.nav, n = K ? K.w : NAV_N, nh = K ? K.h : NAV_N, KX = K ? K.x : 0, KY = K ? K.y : 0, s = islNavSnap(A, x0 - KX, y0 - KY, n, nh, M, x0, y0), g = islNavSnap(A, x1 - KX, y1 - KY, n, nh); if (s < 0 || g < 0) return null;
  if (!navG) { const N2 = NAV_N * NAV_N; navG = new Float32Array(N2); navF = new Float32Array(N2); navP = new Int32Array(N2); navSeen = new Uint32Array(N2); navHeap = new Int32Array(N2 * 2); }
  const op = 2 * ++navId, cl = op + 1, gx = g % n, gy = (g / n) | 0; let hn = 0, it = 0, found = s === g;
  const hOf = function (c) { const dx = Math.abs(c % n - gx), dy = Math.abs(((c / n) | 0) - gy); return dx > dy ? dx + 0.4142 * dy : dy + 0.4142 * dx; };
  const push = function (c) { let k = hn++; navHeap[k] = c; while (k > 0) { const p = (k - 1) >> 1; if (navF[navHeap[p]] <= navF[c]) break; navHeap[k] = navHeap[p]; navHeap[p] = c; k = p; } };
  const pop = function () { const top = navHeap[0], last = navHeap[--hn]; if (hn > 0) { navHeap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < hn && navF[navHeap[l]] < navF[navHeap[m]]) m = l; if (r < hn && navF[navHeap[r]] < navF[navHeap[m]]) m = r; if (m === k) break; const tmp = navHeap[k]; navHeap[k] = navHeap[m]; navHeap[m] = tmp; k = m; } } return top; };
  navSeen[s] = op; navG[s] = 0; navF[s] = hOf(s); navP[s] = -1; push(s);
  while (!found && hn > 0 && it++ < cap && hn < NAV_N * NAV_N * 2 - 8) { const c = pop(); if (navSeen[c] === cl) continue; navSeen[c] = cl; if (c === g) { found = true; break; }
    const cx = c % n, cy = (c / n) | 0;
    for (let k = 0; k < 8; k++) { const ox = NAV_DX[k], oy = NAV_DY[k], x = cx + ox, y = cy + oy; if (x < 0 || y < 0 || x >= n || y >= nh) continue; const q = y * n + x; if (!A[q] || navSeen[q] === cl) continue;
      if (ox && oy && (!A[cy * n + x] || !A[y * n + cx])) continue; // never cut a corner
      const ng = navG[c] + (ox && oy ? 1.4142 : 1) * (A[q] === 2 ? 1.6 : 1); if (navSeen[q] === op && ng >= navG[q]) continue; // (wading is slow: round the shallows when that is about as short)
      navSeen[q] = op; navG[q] = ng; navF[q] = ng + hOf(q) * 1.05; navP[q] = c; push(q); } }
  if (!found) return null;
  const pts = [], nook = s !== clamp(Math.floor((y0 - KY) / NAV_S), 0, nh - 1) * n + clamp(Math.floor((x0 - KX) / NAV_S), 0, n - 1), node = function (c) { pts.push({ x: KX + (c % n) * NAV_S + 8, y: KY + ((c / n) | 0) * NAV_S + 8, wet: A[c] === 2 }); }; for (let c = g; c >= 0 && c !== s; c = navP[c]) node(c); if (nook) node(s); /* (since 2.95.0: from a nook the first square as well, or the first step could lead through a bush) */ pts.reverse(); pts.push({ x: x1, y: y1, wet: islTerAt(M, x1, y1) === TT.SHAL }); // (ending on the spot itself)
  const wc = [0]; for (let k = 0; k < pts.length; k++) wc.push(wc[k] + (pts[k].wet ? 1 : 0)); // (how many of the path's points so far are in the shallows)
  const out = []; let ax = x0, ay = y0, i = -1, aw = islTerAt(M, x0, y0) === TT.SHAL; // string-pull: from each corner, on to the farthest one still in plain sight (since 1.100.0 across the shallows only where the path itself wades, so the search's choice to go round them stands)
  while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && !islClear(M, ax, ay, pts[j].x, pts[j].y, !aw && wc[j + 1] === wc[i + 1])) j--; const q = pts[j]; q.wade = aw || wc[j + 1] > wc[i + 1]; out.push(q); ax = q.x; ay = q.y; aw = q.wet; i = j; }
  return out;
}
function islReach(M, x, y) { if (!M.reach) return true; const cx = Math.floor(x / 8), cy = Math.floor(y / 8); if (cx >= ISL_RX) return islTerAt(M, x, y) !== TT.DEEP; return cx >= 0 && cy >= 0 && cx < ISL_N && cy < ISL_N && M.reach[cy * ISL_N + cx] < 65535; } // (in a cave everything can be reached: cvShape sees to it)
function islBakeChunk(M, ci, cj) { // one 512 px chunk of ground, a texel to 2 world px
  const c = document.createElement('canvas'); c.width = c.height = ISL_CB; const g = c.getContext('2d'); g.putImageData(islPaint(M.low ? ieLook0(M) : M, ci * ISL_CH, cj * ISL_CH, ISL_CB).im, 0, 0);
  return { c: c, art: true }; // (art: nothing here waits for the atlas any more)
}
// (since 2.46.15) the sea goes on past the border of the map: the airship comes in from out there, and a turned view shows its corners. It had been one flat blue, with a straight edge. The floor out there mirrors what lies inside and sinks as it goes, so a shallow or a beach at the border rounds off into deep water. Nobody can go there: looks only
function islFloor(M, cx, cy) { // how high the ground is (hg: 0 the deepest) at a cell, on the map or off it
  const N = ISL_N; if (cx >= 0 && cy >= 0 && cx < N && cy < N) return M.hg[cy * N + cx]; const x = clamp(cx, 0, N - 1), y = clamp(cy, 0, N - 1), far = Math.abs(cx - x) + Math.abs(cy - y), mx = clamp(x * 2 - cx, 0, N - 1), my = clamp(y * 2 - cy, 0, N - 1);
  return Math.max(0, Math.min(M.hg[my * N + mx], M.hg[y * N + x] + 4) - far * 3); }
function islTerOut(M, cx, cy) { const h = islFloor(M, cx, cy); return h > 97 ? TT.SAND : h > 56 ? TT.SHAL : TT.DEEP; } // and what it is there (the island's own heights for them: island.js)
function islTexTer(M, bx, by) { // the terrain (since 2.19.0 and the region: rgTexCode) under a texel, through a small warp so cell edges wobble instead of stepping (islWaterAt's warp)
  const N = ISL_N, wx = bx * 2 + 1, wy = by * 2 + 1, ox = 3.5 * Math.sin(wy * 0.11 + 1.7 * Math.sin(wx * 0.043)), oy = 3.5 * Math.sin(wx * 0.13 + 1.3 * Math.sin(wy * 0.051));
  const cx = Math.floor((wx + ox) / 8), cy = Math.floor((wy + oy) / 8); return cx < 0 || cy < 0 || cx >= N || cy >= N ? islTerOut(M, cx, cy) : rgTexCode(M, cy * N + cx, bx, by); }
function islPaint(M, X0, Y0, B) { // B x B texels of ground from (X0, Y0), painted by GRD (our own ground): a whole chunk, or since 1.112.0 the patch under a mark. The same texels either way, as each comes from its place alone (X0 and Y0 on a 16 px step, B a multiple of 8: the slow noise's grid)
  const P = 6, W = B + P * 2, N = ISL_N, im = new ImageData(B, B), bx0 = X0 >> 1, by0 = Y0 >> 1, tq = new Uint8Array(W * W);
  const warpTer = function (bx, by) { return islTexTer(M, bx, by); };
  const fs = GRD.fs, sx = new Float32Array(W), sy = new Float32Array(W); for (let i = 0; i < W; i++) { sx[i] = 1.7 * Math.sin(((bx0 + i - P) * 2 + 1) * 0.043); sy[i] = 1.3 * Math.sin(((by0 + i - P) * 2 + 1) * 0.051); } // (the warp's inner waves, once a row and column)
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const wx = (bx0 + x - P) * 2 + 1, wy = (by0 + y - P) * 2 + 1, cx = Math.floor((wx + 3.5 * fs(wy * 0.11 + sx[x])) / 8), cy = Math.floor((wy + 3.5 * fs(wx * 0.13 + sy[y])) / 8);
    const i = cy * N + cx; tq[y * W + x] = cx < 0 || cy < 0 || cx >= N || cy >= N ? islTerOut(M, cx, cy) : M.reg[i] || M.se !== 1 ? rgTexCode(M, i, bx0 + x - P, by0 + y - P) : M.ter[i]; }
  const ter = function (bx, by) { const x = bx - bx0, y = by - by0; return x >= -P && y >= -P && x < B + P && y < B + P ? tq[(y + P) * W + x + P] : warpTer(bx, by); };
  const G = B / 8 + 1, mg = new Float32Array(G * G); // slow noise every 16 world px, smoothed between
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) mg[j * G + i] = M.mot((X0 + i * 16) / 80, (Y0 + j * 16) / 80, 2);
  const mot = function (x, y) { const fx = (x < 0 ? 0 : x) / 8, fy = (y < 0 ? 0 : y) / 8, i = Math.min(G - 2, fx | 0), j = Math.min(G - 2, fy | 0), u = fx - i, v = fy - j, a = mg[j * G + i], b2 = mg[j * G + i + 1], c2 = mg[(j + 1) * G + i], d2 = mg[(j + 1) * G + i + 1]; return a + (b2 - a) * u + (c2 - a) * v + (a - b2 - c2 + d2) * u * v; };
  const hv = function (wx, wy) { const fx = wx / 8 - 0.5, fy = wy / 8 - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0; // (the sea's depth, smoothed between cells)
    const a = islFloor(M, x0, y0), b = islFloor(M, x0 + 1, y0), c3 = islFloor(M, x0, y0 + 1), d3 = islFloor(M, x0 + 1, y0 + 1);
    return a + (b - a) * u + (c3 - a) * v + (a - b - c3 + d3) * u * v; };
  const sol = function (bx, by) { const cx = bx >> 2, cy = by >> 2; return cx >= 0 && cy >= 0 && cx < N && cy < N && M.sol[cy * N + cx]; };
  const ts = M.tsty, sty = ts ? function (bx, by) { const cx = bx >> 2, cy = by >> 2; if (cx < 1 || cy < 1 || cx >= N - 1 || cy >= N - 1) return 0; const i = cy * N + cx; return ts[i] || ts[i - 1] || ts[i + 1] || ts[i - N] || ts[i + N]; } : null; // (a town's paving style; the warp can put paving a cell off its own)
  const c0x = X0 >> 3, c0y = Y0 >> 3, c1x = c0x + (B >> 2), c1y = c0y + (B >> 2), deco = (M.deco || []).filter(function (e) { return e.x1 >= c0x && e.x0 < c1x && e.y1 >= c0y && e.y0 < c1y; });
  const brw = function (bx, by) { const i = (by >> 2) * N + (bx >> 2); for (let v = -N; v <= N; v += N) if (M.brw.has(i + v) || M.brw.has(i + v - 1) || M.brw.has(i + v + 1)) return true; return false; }; // (was it water before a road came over it? The warp can put a texel a cell off its own)
  GRD.paint({ B: B, P: P, X0: X0, Y0: Y0, tq: tq, d: im.data, H: islHash, ter: ter, sol: sol, mot: mot, hv: hv, sty: sty, deco: deco, brg: hsNear(M, X0 / 8 - 6, Y0 / 8 - 6, (X0 + B * 2) / 8 + 6, (Y0 + B * 2) / 8 + 6), brw: brw });
  return { im: im, tq: tq, W: W, P: P };
}
const ISL_OUT = 4; // how many chunks past the border the sea is painted
function islGround(g, M, x0, y0, x1, y1, pad) { // draw the baked chunks under the view; pad: world px each chunk spills over its edges (the stacked view's turned ground, so no seam shows between them)
  let n = 0; const art = !!artImg(ATL_URL), need = function (ch) { return !ch || (art && !ch.art); };
  const i0 = Math.floor(x0 / ISL_CH), i1 = Math.floor(x1 / ISL_CH), j0 = Math.floor(y0 / ISL_CH), j1 = Math.floor(y1 / ISL_CH);
  for (let cj = Math.max(0, j0); cj <= Math.min(ISL_NCH - 1, j1); cj++)
    for (let ci = Math.max(0, i0); ci <= Math.min(ISL_NCH - 1, i1); ci++) {
      const key = cj * ISL_NCH + ci; let ch = M.chunks[key];
      if (need(ch)) { n++; ch = M.chunks[key] = pfChunk(M, ci, cj); } // (all that is in view, since 2.36.0: it is nearly always painted already, and where you jump to unpainted ground, one long picture is better than holes in it)
      if (ch && g) { const p = pad || 0; g.drawImage(ch.c, ci * ISL_CH - p, cj * ISL_CH - p, ISL_CH + p * 2, ISL_CH + p * 2); } // (no g: only bake)
    }
  if (g && (i0 < 0 || j0 < 0 || i1 >= ISL_NCH || j1 >= ISL_NCH)) { const O = M.out || (M.out = new Map()), p = pad || 0; for (let cj = Math.max(-ISL_OUT, j0); cj <= Math.min(ISL_NCH - 1 + ISL_OUT, j1); cj++) for (let ci = Math.max(-ISL_OUT, i0); ci <= Math.min(ISL_NCH - 1 + ISL_OUT, i1); ci++) { if (ci >= 0 && cj >= 0 && ci < ISL_NCH && cj < ISL_NCH) continue;
    const key = cj * 64 + ci; let c = O.get(key); if (c) O.delete(key); else { n++; c = islBakeChunk(M, ci, cj).c; if (O.size > 63) for (const k of O.keys()) { O.delete(k); break; } } O.set(key, c); g.drawImage(c, ci * ISL_CH - p, cj * ISL_CH - p, ISL_CH + p * 2, ISL_CH + p * 2); } } // (the sea past the border, kept while it is looked at; at most 16 MB of it)
  M.bakedNow = n > 0 || pfAhead(M, i0, i1, j0, j1, 0); // (since 2.36.0 what lies just outside is painted ahead in pieces, a few ms a picture: smooth.js)
}
function islPrebake(M, sky) { // while nobody can see the ground move (sky: the starter card, the airship), the rest of the island too, and in play a little at a time where the phone has room (since 2.36.0 from where the camera is outwards, and in pieces: a chunk a picture held a weak phone to fifteen pictures a second all through the flight)
  if (M.bakedNow || M.allBaked || (!sky && pfBusy > 9)) return; if (!pfAhead(M, 0, 0, 0, 0, sky ? 1 : 2)) M.allBaked = true;
}

'use strict';
// Royale: what stands in every room, and what a fight does to it: pieces that wear down, break and leave the way open.
// ===== FURNITURE (since 2.21.0: before, a room had a handful of boxes nothing could move) =====
// A room (places.js) is a grid of tiles, 16 px each; FU_ROOM says what stands where in it, by the kind of building. A piece is solid where it stands: it stops shots and feet alike.
// Shots, beams, blasts and charges that meet one wear it down (fuHit): battered at half of what it takes (f.st 1), in pieces at the end of it (f.st 2), and then nothing is in the way there any more.
// Online the host decides (['fu', room, piece, state]); how a piece shakes and what falls out of it is looks only, and every machine makes its own (roomfx.js).
const FU = { // what each kind takes, and what it sounds like (0: it never gives way)
  counter: [0, 'wood'], serve: [0, 'wood'], hearth: [0, 'stone'], pc: [70, 'metal'], plant: [18, 'leaf'], bench: [60, 'wood'], shelf: [110, 'goods'], till: [90, 'metal'], statue: [100, 'stone'], bed: [90, 'soft'], books: [80, 'wood'], tv: [40, 'glass'], table: [50, 'wood'], desk: [120, 'wood'],
  lamp: [18, 'glass'], stove: [110, 'metal'], sink: [90, 'wood'], fridge: [100, 'metal'], sofa: [80, 'soft'], crate: [45, 'wood'], barrel: [45, 'wood'], tank: [50, 'glass'], case: [50, 'glass'], fossil: [100, 'stone'], grave: [100, 'stone'], candle: [18, 'metal'], clock: [60, 'wood'] };
const FU_ROOM = { // [kind, across, down, wide, deep], in tiles from the floor's top left. The way from the door to the middle, where the item ball lies, stays clear
  center: [['counter', 5, 0, 8, 2], ['pc', 15, 0, 2, 1], ['plant', 0, 0, 1, 1], ['plant', 17, 0, 1, 1], ['bench', 1, 7, 3, 1], ['plant', 0, 7, 1, 1]],
  mart: [['serve', 6, 0, 4, 2], ['shelf', 2, 0, 4, 2], ['shelf', 10, 0, 4, 2], ['shelf', 1, 5, 4, 1], ['shelf', 11, 5, 4, 1], ['fridge', 0, 0, 1, 1], ['fridge', 1, 0, 1, 1], ['plant', 15, 0, 1, 1], ['crate', 15, 7, 1, 1], ['crate', 14, 7, 1, 1]],
  gym: [['statue', 1, 0, 1, 2], ['statue', 20, 0, 1, 2], ['statue', 1, 9, 1, 2], ['statue', 20, 9, 1, 2]],
  shop: [['shelf', 1, 0, 4, 2], ['shelf', 9, 0, 4, 2], ['till', 9, 3, 1, 2], ['plant', 0, 7, 1, 1], ['bench', 10, 6, 3, 1], ['crate', 13, 0, 1, 1]],
  dept: [['serve', 5, 0, 4, 2], ['shelf', 1, 0, 4, 2], ['shelf', 9, 0, 4, 2], ['shelf', 1, 5, 3, 1], ['case', 10, 5, 3, 1], ['plant', 0, 7, 1, 1], ['plant', 13, 7, 1, 1]],
  station: [['desk', 4, 0, 6, 2], ['bench', 0, 6, 3, 1], ['bench', 11, 6, 3, 1], ['clock', 11, 0, 1, 1], ['crate', 13, 0, 1, 1], ['crate', 12, 0, 1, 1], ['plant', 0, 0, 1, 1], ['bench', 0, 3, 3, 1]],
  museum: [['fossil', 5, 0, 4, 2], ['case', 1, 0, 2, 1], ['case', 11, 0, 2, 1], ['case', 2, 5, 2, 1], ['case', 10, 5, 2, 1], ['statue', 0, 2, 1, 2], ['statue', 13, 2, 1, 2], ['rug', 5, 3, 4, 2]],
  tower: [['candle', 4, 0, 1, 1], ['candle', 9, 0, 1, 1], ['statue', 7, 0, 1, 2], ['rug', 5, 3, 4, 2]].concat([1, 3, 5].reduce(function (L, r) { return L.concat([2, 4, 9, 11].map(function (c) { return ['grave', c, r, 1, 1]; })); }, [])),
  lab: [['pc', 0, 0, 2, 1], ['pc', 2, 0, 2, 1], ['tank', 5, 0, 1, 1], ['tank', 7, 0, 1, 1], ['tank', 9, 0, 1, 1], ['books', 12, 0, 2, 1], ['table', 9, 3, 3, 1], ['table', 1, 4, 3, 1], ['plant', 0, 7, 1, 1]],
  school: [['books', 0, 0, 2, 1], ['plant', 13, 0, 1, 1]].concat([2, 4, 6].reduce(function (L, r) { return L.concat([1, 4, 9, 12].map(function (c) { return ['table', c, r, 2, 1]; })); }, [])),
  gate: [['desk', 4, 0, 6, 2], ['bench', 0, 6, 3, 1], ['bench', 11, 6, 3, 1], ['plant', 0, 0, 1, 1], ['plant', 13, 0, 1, 1]],
  dock: [['desk', 4, 0, 6, 2], ['bench', 0, 6, 3, 1], ['barrel', 11, 0, 1, 1], ['barrel', 12, 0, 1, 1], ['crate', 13, 0, 1, 1], ['crate', 13, 1, 1, 1], ['crate', 0, 0, 1, 1], ['barrel', 13, 7, 1, 1]],
  mansion: [['hearth', 6, 0, 3, 1], ['statue', 3, 5, 1, 2], ['statue', 11, 6, 1, 2], ['books', 0, 0, 2, 1], ['clock', 13, 0, 1, 1], ['plant', 0, 7, 1, 1], ['plant', 13, 7, 1, 1], ['sofa', 1, 3, 3, 1], ['table', 10, 4, 3, 1], ['lamp', 0, 5, 1, 1], ['rug', 5, 2, 5, 3]],
  house: [[['bed', 0, 0, 2, 3], ['lamp', 2, 0, 1, 1], ['tv', 6, 0, 2, 1], ['books', 10, 0, 2, 1], ['plant', 13, 0, 1, 1], ['table', 9, 3, 2, 1], ['rug', 5, 3, 4, 2]], // a bedroom,
    [['stove', 0, 0, 2, 1], ['sink', 2, 0, 3, 1], ['fridge', 5, 0, 1, 1], ['table', 9, 3, 3, 2], ['books', 12, 0, 2, 1], ['plant', 0, 7, 1, 1], ['lamp', 13, 7, 1, 1], ['rug', 1, 3, 4, 2]], // a kitchen,
    [['hearth', 6, 0, 3, 1], ['books', 0, 0, 2, 1], ['clock', 13, 0, 1, 1], ['lamp', 0, 4, 1, 1], ['sofa', 1, 3, 3, 1], ['books', 12, 7, 2, 1], ['table', 10, 3, 2, 1], ['plant', 0, 7, 1, 1], ['rug', 5, 2, 5, 3]], // a living room with a fire,
    [['tv', 0, 0, 2, 1], ['sofa', 0, 3, 3, 1], ['pc', 8, 0, 2, 1], ['bed', 12, 3, 2, 3], ['books', 6, 0, 2, 1], ['plant', 0, 6, 1, 1], ['crate', 0, 7, 1, 1], ['lamp', 11, 6, 1, 1], ['rug', 6, 3, 4, 2]]] }; // and somebody's den
const FU_MID = 0.55; // how much of it is left when a piece starts to look it
function fuRoom(M, R, p) { // what stands in R, for the building p (from islRooms, as the island is made)
  const T = FU_ROOM, rg = rgAt(M, p.x, p.y), n = rg === 1 ? 2 : Math.floor(islHash(R.i, 5, 217) * 4); R.rg = rg; R.v = Math.floor(islHash(R.i, 9, 218) * 4); // (in the snow there is always a fire going)
  if (p.kind === 'gym') { const f = fuPut(M, R, ['arena', 3, 3, 16, 7]); f.flat = true; } const L = T[p.kind] && p.kind !== 'house' ? T[p.kind] : T[p.sty] && p.sty !== 'house' ? T[p.sty] : T.house[n]; for (let i = 0; i < L.length; i++) fuPut(M, R, L[i]);
  const X = function (u) { return R.x + u * 16; }, Y = function (v) { return R.y + v * 16; }; if (p.kind === 'center') { R.heal = { x: X(10), y: Y(5) + 9 }; R.lx = X(R.W - 2) + 8; R.ly = Y(R.H) + 8; } else if (p.kind === 'gym') R.ly = Y(4) + 8; else if (p.kind === 'mart' || p.sty === 'dept') R.ly = Y(8) + 8; } /* (a shop's item ball lies clear of the mat at the counter: marts.js) */
function fuPut(M, R, q) { const k = q[0], c = q[1], r = q[2], w = q[3], h = q[4], f = { k: k, i: R.furn.length, R: R, cx: (1 + c) * 8, cy: (3 + r) * 8, cw: w * 8, ch: h * 8, x: R.fx0 + c * 16, y: R.fy0 + r * 16, w: w * 16, h: h * 16, st: 0, hp: FU[k] ? FU[k][0] : 0, flat: !FU[k] }; f.hp0 = f.hp; R.furn.push(f); if (!f.flat) fuCells(M, f, 2); return f; } // (flat: it lies on the floor, a rug or an arena)
function fuCells(M, f, v) { const x0 = Math.round(f.x / 8) - ISL_RX, y0 = Math.round(f.y / 8); for (let y = y0; y < y0 + f.h / 8; y++) for (let x = x0; x < x0 + f.w / 8; x++) if (x >= 0 && x < ISL_RN && y >= 0 && y < ISL_RH) M.rsol[y * ISL_RN + x] = v; }
function fuGap(f, x, y) { const dx = Math.max(f.x - x, 0, x - f.x - f.w), dy = Math.max(f.y - y, 0, y - f.y - f.h); return Math.sqrt(dx * dx + dy * dy); } // how far (x, y) on the floor is from it
function fuAt(R, x, y, pad) { let b = null, bd = pad; for (let i = 0; i < R.furn.length; i++) { const f = R.furn[i]; if (f.flat || f.st > 1) continue; const d = fuGap(f, x, y); if (d <= bd) { bd = d - 0.01; b = f; } } return b; } // the standing piece nearest to it, within pad
function fuIn(B, x, y) { const c = Math.floor((x / 8 - ISL_RX) / ISL_RSW), r = Math.floor(y / 8 / ISL_RSH); if (c < 0 || c >= ISL_RCOL || r < 0) return null; const R = B.map.rooms[r * ISL_RCOL + c]; return R && !R.cave ? R : null; } // the room (not a cave) whose place that is
// ----- wear -----
function fuHit(B, f, dmg, dx, dy) { // dmg: a move's power, or part of it; (dx, dy): which way it came
  if (!f || f.flat || f.st > 1 || !f.hp0 || !(dmg > 0) || (RN && !RN.host)) return; f.hp -= dmg; const st = f.hp <= 0 ? 2 : f.hp < f.hp0 * FU_MID ? 1 : 0; if (st > f.st) { fuSet(B, f, st, dx || 0, dy || 0); if (RN) rnEmit(['fu', f.R.i, f.i, st, Math.round((dx || 0) * 9), Math.round((dy || 0) * 9)]); } }
function fuSet(B, f, st, dx, dy, quiet) { // it is battered now (1), or in pieces (2)
  if (st <= f.st) return; f.st = st; if (st > 1) fuCells(B.map, f, 0); if (!quiet) fuWreck(B, f, st, dx, dy); f.R.lmK = ''; }
function fuShot(B, p) { // a shot has ended against something solid in a room
  const R = fuIn(B, p.x, p.y + 12); if (!R) return; const l = Math.hypot(p.vx, p.vy) || 1, f = fuAt(R, p.x, p.y + 12, 10); if (f) fuHit(B, f, Math.max(15, p.mv.p || 15), p.vx / l, p.vy / l); }
function fuBlast(B, mv, frac, x, y, r, a, half) { // a blast or a swing: every piece it reaches takes some of it
  const R = fuIn(B, x, y), w = (mv.p || 40) * Math.min(1, frac) * 0.6; if (!R) return; for (let i = 0; i < R.furn.length; i++) { const f = R.furn[i]; if (f.flat || f.st > 1) continue; const px = clamp(x, f.x, f.x + f.w), py = clamp(y, f.y, f.y + f.h), d = Math.hypot(px - x, py - y) || 1; if (brIn(x, y, r, a, half, px, py)) fuHit(B, f, w, (px - x) / d, (py - y) / d); } }
function fuBump(B, P, ux, uy, dmg) { const R = fuIn(B, P.x, P.y), f = R && fuAt(R, P.x + ux * 12, P.y + uy * 9, 9); if (!f) return; fuHit(B, f, dmg, ux, uy); if (brNear(B, P.x, P.y)) fuJolt(f, ux, uy, clamp(dmg / 45, 0.7, 2.4)); } // a charge that runs into one
// ----- online -----
function fuNews(B, p, a) { const R = B.map.rooms[a[1]], f = R && R.furn[a[2]]; if (f && !f.flat) fuSet(B, f, Math.min(2, a[3] | 0), (a[4] || 0) / 9, (a[5] || 0) / 9); } // the host's word of it
function fuState(B) { const L = []; B.map.rooms.forEach(function (R) { if (R.furn.some(function (f) { return f.st > 0; })) L.push([R.i, R.furn.map(function (f) { return f.st; }).join('')]); }); return L; } // for someone who comes in later
function fuStateIn(B, L) { (L || []).forEach(function (q) { const R = B.map.rooms[q[0]]; if (R) R.furn.forEach(function (f, i) { const s = +String(q[1]).charAt(i); if (s > 0 && !f.flat) fuSet(B, f, Math.min(2, s), 0, 0, true); }); }); }

'use strict';
// Royale: the ground, painted texel by texel from our own ramps, and the marks fights leave on it.
// ===== OUR GROUND (since 1.40.0): the island's ground painted texel by texel from our own colour ramps and pixel stamps =====
// A ramp is six tones of one material, dark to light, hue-shifted (shadows lean blue, lights lean yellow). A texel takes its terrain's
// base tone, moved a step by slow noise (patches), by a pattern of the terrain's own (blades, tufts, ripples, flagstones, cracks) and by
// what lies beside it: grass stands a little above bare ground, so blade tips poke up over the ground above it and it throws a short
// shadow on the ground below; sand darkens where the sea wets it, and the sea turns pale and foams along the shore. Then stamps
// (tufts, flowers, clover, leaves, pebbles, shells), small grids of tones drawn by hand, are dropped on a jittered grid. Every texel
// comes from its world position alone, so neighbouring chunks meet without a seam. No tile, here or anywhere in the ground, is ripped.
// What grows (the clumps of tall grass, the lawn's tufts and flowers) is not in this picture since 2.2.0: grows() lists where each one
// stands, and the meadow (meadow.js) draws the same stamps on top, moving. Here is only the bed they grow from.
const GRD = (function () {
  const hx = function (s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; };
  const rp = function (a) { const c = a.map(hx), o = []; for (let i = 0; i < 6; i++) { o.push(c[i]); if (i < 5) o.push([0, 1, 2].map(function (j) { return Math.round((c[i][j] + c[i + 1][j]) / 2); })); } return o; }; // (eleven: a half step between each tone)
  const R = { // dark to light
    grass: rp(['#24533f', '#2f6c47', '#40874f', '#57a257', '#76bb5f', '#a0d36e']),
    tall: rp(['#173d33', '#1f5239', '#2b6b41', '#3f874a', '#5ca553', '#8cc65f']),
    forest: rp(['#1c4236', '#25553d', '#316a44', '#41814c', '#579a55', '#7db35f']),
    dirt: rp(['#5a3d2c', '#79553b', '#96704a', '#b0895a', '#c9a26d', '#dfbe88']),
    sand: rp(['#a3844f', '#bea06a', '#d5ba82', '#e5cd96', '#f1dfb0', '#fbf0d2']),
    rock: rp(['#4a423c', '#63584f', '#7c6f62', '#968776', '#afa08b', '#c9bba3']),
    stone: rp(['#4f5866', '#6b7583', '#87919e', '#a2abb6', '#bbc3cb', '#d5dbe0']),
    sea: rp(['#123478', '#1a4693', '#225bb0', '#2b72cb', '#4690e2', '#86c3f4']),
    wood: rp(['#4a2f1c', '#6a4428', '#875a34', '#a47244', '#bd8a55', '#d6a66c']),
    // a town's paving (since 1.46.0), by its style (ISL_THEME's pave; stone above is style 0)
    sandst: rp(['#7f6a4f', '#9c8461', '#b79e76', '#ccb58b', '#dfcba4', '#efe1c2']),
    slate: rp(['#363d4a', '#47505e', '#5a6472', '#6e7987', '#87919f', '#a3adb9']),
    bluec: rp(['#3b5070', '#4d6688', '#627ea0', '#7a97b8', '#97b0cd', '#b9cde2']),
    brick: rp(['#55281f', '#76382a', '#954a36', '#af5c42', '#c4785a', '#d9997d']),
    tile: rp(['#787d84', '#93989f', '#adb1b7', '#c3c6cb', '#d6d8db', '#e7e8ea']),
    lava: rp(['#2b2022', '#402e2c', '#563b35', '#6c4940', '#835c4d', '#9d735f'])
  };
  const K = { w: hx('#f7f4ec'), y: hx('#f3c544'), p: hx('#ee8db0'), q: hx('#fff1a6'), b: hx('#88b0ec'), r: hx('#e0574f'), l: hx('#6e5a32'), o: hx('#857538'), m: hx('#4d6330'),
    s: hx('#f3e7d2'), t: hx('#d9a789'), f: hx('#eef8ff'), g: hx('#c8e6f6'), n: hx('#f2944e'), v: hx('#b48ce4'),
    R: hx('#cf2f45'), S: hx('#ff7480'), P: hx('#ec5f9f'), Q: hx('#ffaccd'), V: hx('#7d50c8'), W: hx('#c09af2'), Y: hx('#fbbd2a'), Z: hx('#ffeb8e'), O: hx('#ee7426'), N: hx('#ffb562'), I: hx('#fffaf0'), J: hx('#d9cfe4'), X: hx('#5c3826'), H: hx('#efe2c4'), E: hx('#cdb48a'), C: hx('#3fd6c6'), D: hx('#b6fff0'), M: hx('#8f72f2'), L: hx('#dacbff') }; // (since 2.38.0 the capitals: tulips, lavender, plumes, and what glows)
  const D = 0, S = 1, SAND = 2, G = 3, TL = 4, F = 5, RK = 6, PA = 7, TW = 8, BR = 9; // (TT's numbers)
  const pk = function (c) { return ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }; // (a colour as one 32-bit word of ImageData: ABGR on little-endian machines)
  const SN = new Float32Array(4096); for (let i = 0; i < 4096; i++) SN[i] = Math.sin(i * Math.PI / 2048);
  const fs = function (a) { return SN[(a * 651.8986469) & 4095]; }; // (a sine from a table: plenty for wobbles and ripples)
  const CL = [0, 0, 1, 2, 2, 2, 1, 1, 1, 3]; // 0 water, 1 bare ground, 2 grass, 3 bridge
  const RP = [R.sea, R.sea, R.sand, R.grass, R.tall, R.forest, R.rock, R.dirt, R.stone, R.wood], KQ = {};
  // (since 2.19.0) what lies under a texel is a number: the terrain, and ten times the region it is in (regions.js): 13 is a snowfield, 56 lava. BT gives the terrain back, SNW the ones that are snow
  const BT = [], SNW = []; for (let c = 0; c < RG_CODES; c++) { const t = c % 10; BT.push(t); if (c > 9) { CL.push(RG_CL[c] || CL[t]); RP.push(RG_RAMP[c] ? rp(RG_RAMP[c]) : RP[t]); } SNW.push(c === 13 || c === 14 || c === 15 ? 1 : 0); }
  const RQ = RP.map(function (r) { return Uint32Array.from(r.map(pk)); });
  const RQB = {}; ['wood', 'stone', 'sandst', 'brick', 'slate'].forEach(function (k) { RQB[k] = Uint32Array.from(R[k].map(pk)); }); // (what bridges are made of: HS_K)
  const TWQ = [R.stone, R.sandst, R.slate, R.bluec, R.brick, R.tile, R.lava].map(function (r) { return Uint32Array.from(r.map(pk)); }); // (a town's paving, by style)
  const course = function (H, bx, by, sw, sh, off, sd) { // a course of stones sw x sh texels, each course off along: lit top and left, shaded bottom and right, a dark joint
    const ry = Math.floor(by / sh), oy = by - ry * sh, sx = bx + (ry & 1) * off, rx = Math.floor(sx / sw), ox = sx - rx * sw, hs = H(rx, ry, sd);
    const b = hs < 0.3 ? 2 : hs > 0.85 ? 4 : 3; return ox === sw - 1 || oy === sh - 1 ? 1 : oy === 0 || ox === 0 ? Math.min(5, b + 1) : oy === sh - 2 || ox === sw - 2 ? b - 1 : b; };
  for (const k in K) KQ[k] = pk(K[k]);
  // tall grass: clumps of blades on a jittered grid of 6 x 4 texels, overlapping, the nearer (lower) clump in front; between them the
  // dark at the roots. A clump stands only where its root is tall grass, so blade tips poke up over the ground above a patch.
  const TC = [['...5....', '.4.4..5.', '.434.44.', '43332434', '33233333', '32223223', '.211122.'], ['..5....', '.44.5..', '4343.4.', '3332343', '3222332', '.21112.'],
    ['.5...5', '.4..4.', '434.43', '332433', '.2122.']];
  // stamps: a digit is a tone of the terrain's own ramp, a letter a colour of K, '.' leaves the ground as it is
  const ST = {};
  ST[G] = [ // [weight, rows]
    [5, ['.4..4', '.3.4.', '4332.', '.21..']], [5, ['4...4', '.4.3.', '.343.', '..2..']], [4, ['.5.', '43.', '32.']], [3, ['.4.4.', '4.34.', '.323.']],
    [2, ['.w.', 'wyw', '.w2']], [2, ['.p.', 'pqp', '.p2']], [1, ['.b.', 'bwb', '.b2']], [1, ['.y.', 'yry', '.y2']],
    [2, ['.4.4', '4344', '.42.']], [1, ['.w..w.', 'wyw.wy', '.w2.2w', '..w...', '.wyw..', '..w2..']], [2, ['.n.', 'nyn', '.n2']],
    [2, ['.w...n.', 'wyw.nyn', '.w2..n2', '...p...', '..pqp..', '...p2..']], [1, ['.n....', 'nyn...', '.n2.w.', '...wyw', '....w2']]];
  ST[F] = [[4, ['l.', '.o']], [3, ['o.', 'lm']], [3, ['..l', '.l.', 'l..']], [2, ['.4.', '434', '.2.']], [2, ['m.', '.l', 'o.']], [1, ['.t.', 'tst', '.2.']]];
  ST[PA] = [[5, ['5.', '42']], [3, ['.5', '42', '1.']], [2, ['54.', '321']], [2, ['4', '2']]];
  ST[SAND] = [[3, ['s.', 'st']], [2, ['.s.', 'sts', '.2.']], [3, ['5', '2']], [1, ['..t..', 'ttttt', '.ttt.', '.t.t.']]]; // (shells, pebbles and a starfish)
  ST[RK] = [[4, ['.5.', '543', '.21']], [4, ['54', '31']], [2, ['5.4', '3.2', '.1.']], [2, ['4', '1']]];
  function plate(H, bx, by) { // [the gap between the nearest two plate centres (small on a crack), the plate's own hash, whether the crack lies below or right]
    const gx = Math.floor(bx / 11), gy = Math.floor(by / 9); let d1 = 1e9, d2 = 1e9, h1 = 0, dx1 = 0, dy1 = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, px = cx * 11 + H(cx, cy, 21) * 11, py = cy * 9 + H(cx, cy, 22) * 9, dd = (bx - px) * (bx - px) + (by - py) * (by - py);
      if (dd < d1) { d2 = d1; d1 = dd; h1 = H(cx, cy, 23); dx1 = bx - px; dy1 = by - py; } else if (dd < d2) d2 = dd; }
    return [Math.sqrt(d2) - Math.sqrt(d1), h1, dx1 + dy1 > 0];
  }
  // (since 2.19.0) the regions' own: snow lumps, paw prints and sticks; pebbles, a bleached rib; cinders; roots and mud
  ST[13] = [[4, ['5']], [2, ['2..', '..2', '2..', '..2']], [1, ['.55.', '4554', '.33.']], [1, ['l..', '.ll']]]; ST[15] = [[3, ['l.', '.o']], [2, ['.5.', '454', '.2.']], [2, ['..l', '.l.', 'l..']]]; ST[16] = [[4, ['.5.', '553', '.21']], [3, ['55', '31']], [2, ['5.5', '3.2', '.1.']]]; ST[17] = ST[PA]; ST[12] = ST[27] = ST[37] = ST[47] = ST[PA];
  ST[22] = [[4, ['5', '1']], [2, ['54.', '321']], [2, ['.4.4', '3.3.']], [1, ['sss.', '..ts']], [2, ['.1..', '1.11', '..1.']]]; ST[26] = ST[RK]; ST[25] = [[3, ['.4.', '434', '.2.']], [2, ['5', '2']]]; ST[32] = [[4, ['5', '1']], [3, ['54', '21']]];
  ST[33] = [[5, ['4', '1']], [4, ['54.', '321', '.1.']], [3, ['.1.', '1.1', '..1']], [1, ['n', '1']]]; ST[35] = [[4, ['0..', '.00']], [3, ['4', '1']], [2, ['..0', '00.']], [1, ['r', '0']]]; ST[36] = ST[RK];
  ST[42] = [[3, ['.1.', '141']], [2, ['54', '21']], [2, ['l.', '.l']]]; ST[43] = [[4, ['.1.', '101', '.4.']], [3, ['4.4', '.2.']], [1, ['.w.', 'wyw', '.w2']]]; ST[45] = [[4, ['l..', '.ll', '...l']], [3, ['.t.', 'tst', '.2.']], [3, ['m.', '.l', 'o.']]]; ST[46] = ST[RK];
  // (since 2.38.0) the four newer countries' wood floors, paths and rocks; what grows there, moving, is in TALLS and LAWNS below
  ST[75] = [[3, ['.t.', 'tst', '.2.']], [2, ['l..', '.ll', '...l']], [2, ['.S.', 'SRO', '.R.']], [2, ['.Z.', 'ZYO', '.Y.']], [2, ['.N.', 'NOR', '.O.']]]; ST[77] = ST[PA]; ST[76] = ST[RK];
  ST[85] = [[4, ['.4.4.', '4.3.4', '.424.', '..1..']], [3, ['.4..', '4334', '.21.']], [2, ['l...', '.lll']], [1, ['.r.', 'ryr', '.r2']]]; ST[87] = ST[PA]; ST[86] = ST[RK]; ST[95] = [[3, ['.4.', '434', '.2.']], [2, ['.Q.', 'QIQ', '.Q2']], [2, ['l.', '.o']]]; ST[97] = ST[PA]; ST[96] = ST[RK];
  ST[105] = [[3, ['.C.', 'CDC', '.J.']], [2, ['.MM.', 'MLLM', '.JJ.']], [3, ['.4.', '434', '.2.']], [2, ['l..', '.ll']]]; ST[107] = ST[PA]; ST[106] = ST[RK];
  const PICK = {}; for (const t in ST) { const a = ST[t]; let s = 0; a.forEach(function (e) { s += e[0]; }); PICK[t] = { a: a, s: s }; }
  const STP = [0, 0, 0.45, 0.55, 0, 0.6, 0.5, 0.3, 0, 0]; for (const t in ST) if (t > 9) STP[t] = { 13: 0.2, 22: 0.2, 33: 0.4, 43: 0.3, 75: 0.3, 105: 0.3 }[t] || 0.45; // the share of stamp cells that get one, by terrain
  function pickOf(pk, h) { let r = h * pk.s; for (let i = 0; i < pk.a.length; i++) { r -= pk.a[i][0]; if (r < 0) return i; } return pk.a.length - 1; }
  function clear(ter, t, ax, ay, sw, sh) { // is the stamp clear of its terrain's edge?
    for (let j = -1; j <= sh; j += sh + 1) for (let i = -1; i <= sw; i += 2) if (ter(ax + i, ay + j) !== t) return false; return ter(ax - 1, ay + (sh >> 1)) === t && ter(ax + sw, ay + (sh >> 1)) === t; }
  // what grows with its root in the n x n texels from (bx0, by0), as [left, top, stamp] in turn: first TC's clumps in the tall grass (on a jittered grid of
  // 6 x 4 texels, odd ones mirrored: 0 to 5), then the lawn's stamps (from GROW on, in ST's order)
  // Since 2.19.0 a stamp's number has 128 times its region added (32 until 2.38.0). The snow's, the dry grass's and the marsh's lawns have only tufts (LAWN: how often), and some of the marsh's and the desert's tall
  // clumps are others: cattails, and grass gone to seed (TC2, numbered on from the lawn's last)
  const GROW = TC.length * 2, LAWN = [1, 0.3, 0.75, 0, 0.8, 0, 0, 0.8, 1.1, 1.7, 1, 1.4, 0.75, 0.5], TC2 = [['..l...', '..l...', '..4..l', '4.4..l', '.434.4', '.334.4', '43343.', '33334.', '32332.', '.2112.'], ['...l.', '...l.', '.l.4.', '.l.44', '.4.4.', '443.4', '33434', '33333', '.2212'], ['..q..q', '.q4.4.', '.4.434', '434334', '333333', '.2112.']], GR2 = GROW + ST[G].length;
  // (since 2.38.0) the newer countries' own: TALLS, what stands in their tall growth (bracken and plumes; broad leaves; tulips by colour, then lavender; ferns with lights at their tips), numbered on from TC2, and LAWNS, what stands on their lawns
  const tulip = function (a, b) { return [['..' + b + '..' + a + '.', '.' + b + a + '.' + b + a + '.', '.' + a + a + '.' + a + a + '.', '..4...4', '4.4.4.4', '.43.434', '3.33333', '3332332', '.21221.'], ['.' + b + '....', b + a + '..' + b + '.', a + a + '.' + b + a + a, '.4..' + a + a, '.4.4.4', '434.43', '333333', '233232', '.2112.']]; };
  const TALLS = { 7: [['4.....4', '.44.44.', '4.343.4', '.44344.', '..333..', '4.323.4', '.43334.', '..222..'], ['..4..4.', '.43.434', '4.343.4', '.33433.', '3.323.3', '.33233.', '..212..'], ['..H....', '.HE..H.', '.HE.HE.', '..4.HE.', '..4..4.', '.4.4.4.', '.434.4.', '4334343', '3323332', '.21122.']],
    8: [['...455...', '..44345..', '.4433345.', '.43323345', '..433234.', '45.4334..', '434.23.44', '.332.2434', '..12.2332', '....121..'], ['4...5...4', '34.454.43', '.3434343.', '4.34543.4', '34.343.43', '.3323233.', '..32123..', '...212...'], ['......45.', '.....4454', '44..4433.', '3445433..', '.334532..', '..33432..', '...232...', '...121...'], ['...SS...', '..SRRS..', '..RRYR..', '...RR4..', '.4..4.44', '434.4434', '3343343.', '.323232.', '..2121..']],
    9: tulip('R', 'S').concat(tulip('Y', 'Z'), tulip('P', 'Q'), tulip('J', 'I'), tulip('O', 'N'), [['W..W...', 'VW.V.W.', 'WV.WWV.', 'VW.V.W.', '.4.4.V.', '.4.4.4.', '434344.', '3334333', '.21222.'], ['.W...W.', '.VW.WV.', 'WWV.VW.', 'V.WW.4.', '4.V4.4.', '.44.44.', '3434343', '3332333', '.22122.']]),
    10: [['D.....D', '.4...4.', '..4.4..', 'D.434.D', '.44344.', '..333..', '4.323.4', '.43334.', '..212..'], ['..C..C.', '.4..4..', '.44.4.4', '4.434.4', '.33433.', '3.323.3', '.33233.', '..212..'], ['..LM...', '..MV.L.', '...4.ML', '...4.4.', '.4.4.4.', '434344.', '3334343', '3323332', '.21122.']] };
  const LAWNS = { 7: [[4, ['.4..4', '.3.4.', '4332.', '.21..']], [4, ['4...4', '.4.3.', '.343.', '..2..']], [3, ['.4.4.', '4.34.', '.323.']], [2, ['..H..', '.HE..', '..4.4', '4.43.', '.332.']], [2, ['.tt.', 'tsst', '.ss.', '.s2.']]],
    8: [[3, ['4.4.4', '.434.', '43334', '.323.', '..1..']], [3, ['.44.44', '433433', '.3223.', '..11..']], [2, ['..r..', '.ryr.', '4.r.4', '.434.', '..2..']], [2, ['.P.P.', 'PZPQP', '.P4P.', '.4332']], [2, ['.4..4', '.3.4.', '4332.', '.21..']]],
    9: [[4, ['.I..I.', 'IyI.Iy', '.I4.4I', '..4.4.', '.I43..', 'IyI2..']], [4, ['.Q..P.', 'QPQ.PQ', '.4.Q4.', '.4QPQ.', '..434.', '...2..']], [4, ['.Y..Z.', 'YOY.Y.', '.4..4.', '.43.4.', '..332.']], [3, ['W..W.', 'V.WV.', 'VWVV.', '4V.4.', '.442.']], [2, ['..YYY..', '.YXXXY.', '.YXXXY.', '..YYY..', '...4...', '.4.4.4.', '..434..', '...2...']], [2, ['.S..', 'SRS.', '.S4.', '.42.']]],
    10: [[4, ['.4..4', '.3.4.', '4332.', '.21..']], [3, ['.C...', 'CDC..', '.J.C.', '.J.J.', '.2.2.']], [2, ['..D..', '.4.4.', '..4..', '.434.', '..2..']], [2, ['.LL.', 'LMML', '.JJ.', '.J2.']], [3, ['.4.4.', '4.34.', '.323.']]] };
  const MORE = [], T0 = {}, L0 = {}; for (let z = 7; z < 11; z++) { T0[z] = GR2 + TC2.length + MORE.length; TALLS[z].forEach(function (a) { MORE.push(a); }); } const LOW = GR2 + TC2.length + MORE.length; for (let z = 7; z < 11; z++) { L0[z] = GR2 + TC2.length + MORE.length; LAWNS[z].forEach(function (a) { MORE.push(a[1]); }); const a = LAWNS[z]; let q = 0; a.forEach(function (e) { q += e[0]; }); PICK[z * 10 + G] = { a: a, s: q }; }
  function field(bx, by, H) { // which flower grows at a texel of the flower fields: plots as wide as a house, each with its rows laid its own way, two or three kinds in turn; [kind (0 to 5), or -1 in the furrow between two rows]
    far(H, bx * 0.62, by * 0.62); const f = gF, a = f * 9.7 % 1 < 0.5 ? 0.32 : -0.4, r = (by + bx * a) / 15, k = Math.floor(r), n = 2 + (f * 31 % 1 < 0.5 ? 1 : 0), u = Math.floor(f * 17 % 1 * 6); return r - k < 0.17 ? -1 : (u + (((k % n) + n) % n) * (f * 53 % 1 < 0.5 ? 1 : 2)) % 6; }
  function tallOf(z, cx, cy, rx, ry, H) { const h = H(cx, cy, 16), e = H(cx, cy, 15) < 0.5 ? 0 : 1; if (z === 9) { const k = field(rx, ry, H); return k < 0 ? -1 : T0[9] + k * 2 + e; } if (z === 7) { const d = drift(rx, ry, 0.03, 0.022); return T0[7] + (d > 0.25 ? (h < 0.6 ? 2 : e) : h < 0.08 ? 2 : e); } if (z === 8) return h < 0.22 ? -1 : T0[8] + (h < 0.27 ? 3 : h < 0.56 ? 0 : h < 0.8 ? 1 : 2); return T0[10] + (h < 0.12 ? 2 : e); } // (which stamp; -1: none)
  function grows(bx0, by0, n, ter, sol, H) {
    const out = [], bx1 = bx0 + n, by1 = by0 + n, C = 9;
    for (let cy = Math.floor((by0 - 9) / 4); cy <= Math.floor(by1 / 4); cy++) for (let cx = Math.floor((bx0 - 8) / 6); cx <= Math.floor(bx1 / 6); cx++) {
      const h = H(cx, cy, 5), k = h < 0.4 ? 0 : h < 0.75 ? 1 : 2, sh = TC[k], ax = cx * 6 + Math.floor(H(cx, cy, 6) * 4), ay = cy * 4 + Math.floor(H(cx, cy, 14) * 3), rx = ax + (sh[0].length >> 1), ry = ay + sh.length - 1;
      if (rx < bx0 || rx >= bx1 || ry < by0 || ry >= by1) continue; const q = ter(rx, ry), z = q / 10 | 0; if (BT[q] !== TL) continue; if (z > 6 && T0[z]) { const i = tallOf(z, cx, cy, rx, ry, H); if (i >= 0) out.push(ax, ry + 1 - MORE[i - GR2 - TC2.length].length, i + z * 128); continue; } const h2 = z > 1 ? H(cx, cy, 16) : 1; if (z === 4 && h2 < 0.17) out.push(ax, ay - 3, GR2 + (h2 < 0.09 ? 0 : 1) + 512); else if (z === 2 && h2 < 0.3) out.push(ax, ay, GR2 + 2 + 256); else out.push(ax, ay, k * 2 + (H(cx, cy, 15) < 0.5 ? 0 : 1) + z * 128); } // (rooted in the tall grass)
    const pk = PICK[G]; for (let cy = Math.floor((by0 - 8) / C); cy <= Math.floor(by1 / C); cy++) for (let cx = Math.floor((bx0 - 8) / C); cx <= Math.floor(bx1 / C); cx++) {
      const ax = cx * C + Math.floor(H(cx, cy, 32) * (C - 2)), ay = cy * C + Math.floor(H(cx, cy, 33) * (C - 2)); if (ax < bx0 || ax >= bx1 || ay < by0 || ay >= by1 || H(cx, cy, 31) > 0.95) continue; const t = ter(ax, ay), z = t / 10 | 0; if (BT[t] !== G || sol(ax, ay) || H(cx, cy, 31) > STP[G] * LAWN[z]) continue;
      if (z > 6 && z < 11) { const pn = PICK[t], i = pickOf(pn, z === 9 ? clamp(0.5 + 0.27 * drift(ax, ay, 0.021, 0.017) + (H(cx, cy, 34) - 0.5) * 0.3, 0, 0.999) : H(cx, cy, 34)), rows = pn.a[i][1]; if (clear(ter, t, ax, ay, rows[0].length, rows.length)) out.push(ax, ay, L0[z] + i + z * 128); continue; }
      const i = z && z !== 11 ? Math.floor(H(cx, cy, 34) * 4) : pickOf(pk, z ? 0.42 + 0.579 * H(cx, cy, 34) : H(cx, cy, 34)), rows = pk.a[i][1]; /* (11: in spring there are flowers in every second tuft) */ if (clear(ter, t, ax, ay, rows[0].length, rows.length)) out.push(ax, ay, GROW + i + z * 128); }
    return out;
  }
  // ----- the regions' own grounds (since 2.19.0): the tone of texel (bx, by) of code t; m the slow noise there. A colour of its own goes into gC -----
  let gC = 0; const LAV = RQ[56];
  function far(H, bx, by) { const gx = Math.floor(bx / 30), gy = Math.floor(by / 22); let d1 = 1e9, d2 = 1e9, h1 = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, px = cx * 30 + H(cx, cy, 71) * 30, py = cy * 22 + H(cx, cy, 72) * 22, dd = (bx - px) * (bx - px) + (by - py) * (by - py); if (dd < d1) { d2 = d1; d1 = dd; h1 = H(cx, cy, 73); } else if (dd < d2) d2 = dd; } gF = h1; return Math.sqrt(d2) - Math.sqrt(d1); } // (plates as wide as a house: how near a crack between two of them; gF: the plate's own number)
  let gF = 0;
  function own(t, bx, by, m, H) {
    const h = H(bx, by, 9); switch (t) {
      case 13: { const p = by * 0.075 + 2.1 * fs(bx * 0.019 + 1.4 * fs(by * 0.013)) + m * 6, s = fs(p), r = fs(by * 0.55 + 2.4 * fs(bx * 0.061) + m * 8); let n = s > 0.5 ? 4.5 : s < -0.72 ? 3 : s < -0.35 ? 3.5 : 4; if (s > 0.965) n = 5; else if (r > 0.94 && fs(bx * 0.083 + by * 0.031) > 0) n -= 0.5; return h > 0.997 ? 5 : h < 0.03 ? n - 0.5 : n; } // drifts, a fine crust of wind marks on them, a glitter
      case 15: return h < 0.07 ? 2 : h > 0.95 ? 4 : m > 0.55 ? 3.5 : 3;
      case 16: { const v = plate(H, bx, by), w = plate(H, bx - 1, by - 1), sn = v[1] < 0.42 || m > 0.6; return v[0] < 1.1 ? (sn ? 3 : 0.5) : w[0] < 1.1 ? 5 : sn ? (v[0] < 2.2 && v[2] ? 4 : h < 0.1 ? 4 : 4.5) : v[1] > 0.75 ? 2.5 : 2; } // (some plates under snow, some blown bare)
      case 12: case 42: return h < 0.12 ? 2 : h > 0.93 ? 4 : m > 0.58 ? 3.5 : m < 0.4 ? 2.5 : 3;
      case 66: { const c = far(H, bx + 3 * fs(by * 0.3), by), q = fs((bx + by * 1.8) * 0.085 + m * 5); if (c < 0.75) return 5; if (c < 1.6) return 2.5; if (m > 0.63 && h < (m - 0.6) * 9) return 5; return q > 0.93 ? 4.5 : q > 0.72 ? 3.5 : gF < 0.4 ? 2.5 : 3; } // ice: long cracks, a sheen across it, snow blown over it
      case 22: { const p = by * 0.043 + 1.7 * fs(bx * 0.0135 + 1.1 * fs(by * 0.009)) + m * 3.4, f = p / 6.2831853 - Math.floor(p / 6.2831853), r = fs(by * 0.8 + 2.2 * fs(bx * 0.07) + m * 10), d = ((bx + by) & 1) * 0.045; // dunes: a long lit slope, a sharp crest, a short one in the shade
        let n = f < 0.02 ? 5 : f > 0.86 + d ? 2 : f > 0.74 + d ? 2.5 : f > 0.55 + d ? 3 : f > 0.25 + d ? 3.5 : 4; if (r > 0.92 && f > 0.02 && fs(bx * 0.055 + m * 9) > -0.2) n -= 0.5; return h > 0.997 ? 5 : n; }
      case 26: { const v = plate(H, bx, by), w = plate(H, bx - 1, by - 1), l = Math.floor((by + 3 * fs(bx * 0.045) + m * 14) / 4); return v[0] < 1 ? 1 : w[0] < 1 ? 4.5 : [2.5, 3, 3.5, 3, 2][((l % 5) + 5) % 5]; } // (red rock in layers)
      case 32: { const s = fs(by * 0.6 + 3 * fs(bx * 0.09) + m * 5); return s > 0.92 ? 4 : s < -0.93 ? 2 : h > 0.985 ? 5 : 3; }
      case 33: { const c = Math.abs(fs(bx * 0.057 + 2.3 * fs(by * 0.041)) + fs(by * 0.071 + 2.1 * fs(bx * 0.052))); if (c < 0.05) { if (m > 0.58) gC = LAV[c < 0.022 ? 7 : 4]; return 0.5; } if (c < 0.12 && m > 0.58) return 2; return h < 0.08 ? 2 : h > 0.965 ? 4 : m > 0.62 ? 3.5 : m < 0.38 ? 2.5 : 3; } // ash, with cracks in it that glow here and there
      case 35: if (h > 0.9975) gC = LAV[6]; return h < 0.12 ? 1.5 : h > 0.92 ? 3.5 : m > 0.55 ? 3 : 2.5;
      case 36: { const v = plate(H, bx, by), w = plate(H, bx - 1, by - 1); if (v[0] < 1.1) { if (m > 0.5) gC = LAV[m > 0.6 ? 7 : m > 0.55 ? 5 : 3]; return 0; } return w[0] < 1.1 ? 4 : v[0] < 2.2 && v[2] ? 2 : v[1] < 0.3 ? 2 : v[1] > 0.75 ? 3 : 2.5; }
      case 56: { const v = plate(H, bx * 0.72 + 2 * fs(by * 0.2), by * 0.8 + 2 * fs(bx * 0.17)); return v[0] < 1 ? 5 : v[0] < 1.9 ? 4 : v[0] < 2.8 ? 3 : v[1] < 0.45 ? 1 : v[1] < 0.8 ? 1.5 : 2; } // lava: a dark skin, broken into plates, the melt between them
      case 46: { const v = plate(H, bx, by), w = plate(H, bx - 1, by - 1); return v[0] < 1.1 ? 0.5 : w[0] < 1.1 ? 4 : v[1] < 0.4 ? 2 : 3; }
      default: return h < 0.03 ? 2 : m > 0.64 ? 3.5 : m < 0.36 ? 2.5 : 3; } } // (the paths)
  // ----- the four newer countries (since 2.38.0): as own() for the grounds, pool() for the still waters. drift: a slow noise, -2 to 2, that says where leaves and flowers lie thick, and of which kind -----
  const drift = function (bx, by, a, b) { return fs(bx * a + 1.8 * fs(by * b + 0.7)) + fs(by * a * 1.3 + 1.7 * fs(bx * b * 0.8 + 2.1)); };
  const wd = function (L) { return L.map(function (c) { return pk(hx(c)); }); }, LEAF = [wd(['#c23b34', '#8c2430']), wd(['#e0672e', '#a5401f']), wd(['#edb13c', '#b27a24']), wd(['#a9612f', '#71402a'])], PETAL = wd(['#ffd3e4', '#ffb4d0', '#fff3f7', '#f48cb8']), CARP = [['#ffffff', '#e8e4f2', '#f6cf4a'], ['#ff9cc6', '#ea69a4', '#ffd9ea'], ['#a98cf0', '#7f60cf', '#d5c6ff'], ['#ffd84e', '#eda928', '#fff2a0']].map(wd), MYC = wd(['#2a6f86', '#3fa3a8', '#7fe6d6']);
  const LSH = [[1, 2, 0, 0, 0, 0], [1, 0, 0, 0, 2, 0], [1, 1, 0, 2, 0, 0], [0, 1, 0, 0, 2, 2], [0, 0, 1, 0, 2, 0], [1, 2, 0, 0, 2, 0]]; // (leaves, three texels by two: 1 lit, 2 in the shade)
  function leafy(bx, by, q, g, H) { // fallen leaves, one to three texels by two: q how thick they lie, g which colours lie here
    const ry = by >> 1, X = bx + (H(ry, 3, 81) * 3 | 0), cx = Math.floor(X / 3), h = H(cx, ry, 82); if (h > q) return false; const v = LSH[H(cx, ry, 86) * 6 | 0][X - cx * 3 + (by & 1) * 3]; if (!v) return false; const e = H(cx, ry, 83) + g * 0.22, k = e < 0.3 ? 0 : e < 0.62 ? 1 : e < 0.98 ? 2 : 3; gC = LEAF[k][v - 1]; return true; }
  function carpet(bx, by, H, lo) { // small flowers in drifts, each patch of its own colour, white where two of them meet
    const d = drift(bx, by, 0.021, 0.017), e = drift(bx + 400, by - 90, 0.03, 0.021), f = Math.abs(d) - (lo || 0); if (f < 0.62) return false; const k = d > 0 ? (e > 0.1 ? 1 : 3) : e > 0.1 ? 2 : 0, cx = Math.floor((bx + (by >> 1 & 1)) / 2), cy = by >> 1, h = H(cx, cy, 84); if (h > (f - 0.55) * 0.75) return false; const x = (bx + (by >> 1 & 1)) & 1, y = by & 1; if (x && y) return false; gC = CARP[k][!x && !y ? (H(cx, cy, 85) < 0.3 ? 2 : 0) : y ? 1 : 0]; return true; }
  function land(t, bx, by, m, H) {
    const h = H(bx, by, 9); switch (t) {
      case 73: { const d = drift(bx, by, 0.019, 0.015); if (leafy(bx, by, 0.07 + 0.26 * Math.max(0, d) + 0.4 * Math.max(0, m - 0.48), d * 0.8, H)) return 3; break; }
      case 75: { const d = drift(bx, by, 0.019, 0.015); if (leafy(bx, by, 0.62 + 0.14 * d + 0.4 * (m - 0.5), d * 0.8, H)) return 3; return h < 0.12 ? 2 : h > 0.93 ? 4 : m > 0.56 ? 3 : 2.5; }
      case 77: if (leafy(bx, by, 0.05 + Math.max(0, m - 0.5) * 0.9, drift(bx, by, 0.019, 0.015) * 0.8, H)) return 3; return h < 0.04 ? 2 : m > 0.6 ? 3.5 : 3;
      case 76: case 86: case 96: case 106: { const v = plate(H, bx, by), w = plate(H, bx - 1, by - 1), g = t === 76 || t === 86 ? (v[1] < 0.34 ? 1 : 0) + (m > 0.58 ? 1 : 0) : 0; if (v[0] < 1.1) { if (t === 106 && m > 0.52) gC = MYC[m > 0.6 ? 1 : 0]; return 0.5; } if (t === 76 && leafy(bx, by, 0.05 + 0.12 * g, 0.4, H)) return 3; if (g && h < 0.62) { gC = RQ[t - 1][h < 0.12 ? 4 : t === 86 && h > 0.5 ? 8 : 6]; if (t === 76) gC = RQ[73][h < 0.14 ? 2 : h > 0.5 ? 6 : 4]; return 3; } return w[0] < 1.1 ? 4 : v[0] < 2.2 && v[2] ? 2.5 : v[1] > 0.75 ? 3.5 : 3; } // (moss on some of the plates; in the glowing wood a light in the cracks)
      case 83: { const p = fs(bx * 0.33 + 2 * fs(by * 0.19)) * fs(by * 0.41 + 2 * fs(bx * 0.17)); if (p > 0.72) return 4; if (p < -0.74) return 2; break; } // (broad leaves lying over one another)
      case 85: { const r = Math.abs(fs(bx * 0.05 + 2.4 * fs(by * 0.036)) + fs(by * 0.062 + 2.2 * fs(bx * 0.047))); if (r < 0.055) { gC = RQ[87][r < 0.026 ? 5 : 3]; return 2; } if (r < 0.1) return 1.5; const o = H(by >> 1, 3, 86) < 0.5 ? 1 : 0, l = H((bx + o * 2) >> 2, by >> 1, 87); if (l < 0.06) { gC = RQ[87][(by & 1) ? 4 : 7]; return 3; } return l > 0.9 ? 4 : h < 0.1 ? 1.5 : m > 0.56 ? 3 : 2.5; } // (roots over the ground, big brown leaves)
      case 93: if (carpet(bx, by, H)) return 3; break;
      case 95: { const o = H(bx >> 1, by, 88); if (o < 0.05 + Math.max(0, m - 0.46) * 0.6) { gC = PETAL[H(bx, by, 89) * 3.99 | 0]; return 4; } break; } // (petals under the trees)
      case 113: if (carpet(bx, by, H, 0.5)) return 3; break; /* (since 2.66.0: spring at home, */
      case 115: { const o = H(bx >> 1, by, 88); if (o < 0.015 + Math.max(0, m - 0.5) * 0.45) { gC = PETAL[H(bx, by, 89) * 3.99 | 0]; return 4; } break; }
      case 123: { const d = drift(bx, by, 0.023, 0.018); if (leafy(bx, by, 0.02 + 0.2 * Math.max(0, d - 0.35), d * 0.8, H)) return 3; break; } /* autumn) */
      case 125: { const d = drift(bx, by, 0.023, 0.018); if (leafy(bx, by, 0.44 + 0.14 * d, d * 0.8, H)) return 3; return h < 0.1 ? 2 : m > 0.56 ? 3 : 2.5; }
      case 97: if (H(bx >> 1, by, 88) < Math.max(0, m - 0.6) * 0.4) { gC = PETAL[bx & 1]; return 4; } return h < 0.03 ? 2 : m > 0.62 ? 3.5 : m < 0.36 ? 2.5 : 3;
      case 103: if (h > 0.9965) { gC = MYC[2]; return 4; } break;
      case 105: { const r = Math.abs(drift(bx, by, 0.047, 0.036)); if (r < 0.05) { gC = MYC[r < 0.02 && m > 0.5 ? 1 : 0]; return 3; } if (h > 0.997) { gC = MYC[2]; return 4; } return h < 0.1 ? 1.5 : h > 0.93 ? 4 : m > 0.56 ? 3 : 2.5; } // (threads of light in the soil)
      default: return h < 0.03 ? 2 : m > 0.64 ? 3.5 : m < 0.36 ? 2.5 : 3; }
    let n = m > 0.66 ? 4 : m > 0.57 ? 3.5 : m < 0.34 ? 2.5 : 3; if (H(bx, by, 7) < 0.06) n -= 1; else if (H(bx, by + 1, 7) < 0.06) n += 1; return n; } // (blades, as at home)
  function pool(t, bx, by, m, H) { // still water: dark, with leaves afloat; turquoise, with a net of light on its bed; blue, with petals; and the glowing wood's, that holds the moon
    const g = fs(by * 0.21 + 3 * fs(bx * 0.031)) > 0.95; if (t === 71) { if (leafy(bx, by, Math.max(0, drift(bx, by, 0.045, 0.031) - 0.5) * 0.45, 0.2, H)) return 3; return g && m > 0.45 ? 4 : m > 0.58 ? 2.5 : m < 0.4 ? 1.5 : 2; }
    if (t === 81) { const c = Math.abs(fs(bx * 0.115 + 2 * fs(by * 0.075)) + fs(by * 0.15 + 2 * fs(bx * 0.09))); return c < 0.1 ? 4 : c < 0.2 ? 3.5 : m > 0.55 ? 3 : m < 0.4 ? 2 : 2.5; }
    if (t === 91) { if (H(bx >> 1, by, 88) < Math.max(0, drift(bx, by, 0.05, 0.033) - 0.6) * 0.3) { gC = PETAL[bx & 1]; return 3; } return g ? 4.5 : m > 0.58 ? 3 : m < 0.4 ? 2 : 2.5; }
    if (H(bx, by, 9) > 0.996) return 5; return g && m > 0.4 ? 4 : m > 0.6 ? 2.5 : m < 0.4 ? 1.5 : 2; }
  const DUCK = [pk(hx('#5d7a35')), pk(hx('#7e9a42')), pk(hx('#a3bd58'))];
  function murk(bx, by, m, H) { // a pool in the marsh: brown-green water, a skin of duckweed over parts of it, a glint here and there
    const w = fs(bx * 0.061 + 2.2 * fs(by * 0.047 + 0.8)) + fs(by * 0.093 + 1.8 * fs(bx * 0.039)) + (H(bx, by, 74) - 0.5) * 0.5; if (w > 0.62) { const h = H(bx, by, 75); gC = DUCK[h < 0.3 ? 0 : h < 0.85 ? 1 : 2]; return 2; } if (w > 0.45 && H(bx, by, 76) < 0.3) { gC = DUCK[1]; return 2; }
    return m > 0.5 && fs(by * 0.21 + 3 * fs(bx * 0.031)) > 0.95 ? 4 : m > 0.6 ? 2.5 : m < 0.4 ? 1.5 : 2; }
  // o: B (texels a side), X0/Y0 (the chunk's corner, world px), P (pad of tq), tq (terrain under each texel, B + 2P a side, warped),
  // ter(bx, by) (terrain under any texel, the same warp), sol(bx, by) (something solid stands there), mot(x, y) (slow noise 0..1 at a
  // texel of the chunk), hv(wx, wy) (the sea's depth 0..255), H(x, y, s) (hash 0..1), d (the ImageData's bytes)
  function paint(o) {
    const B = o.B, P = o.P, W = B + 2 * P, tq = o.tq, d = new Uint32Array(o.d.buffer), H = o.H, bx0 = o.X0 >> 1, by0 = o.Y0 >> 1;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const k = (y + P) * W + x + P, bx = bx0 + x, by = by0 + y, wx = bx * 2, wy = by * 2; let t = tq[k], cl = CL[t], calm = false;
      if (o.brg && (cl === 0 || cl === 3 || BT[t] === PA)) { const q = hsAt(o.brg, (bx + 0.5) / 4, (by + 0.5) / 4); if (q && q.e >= 0) { const r = q.k.r, n = hsTone(q, H, bx, by); d[y * B + x] = RQB[r][Math.round(Math.max(0, Math.min(5, n)) * 2)]; continue; } if (q && o.brw(bx, by)) { calm = true; if (cl) { t = o.hv(wx, wy) > 56 ? S : D; cl = 0; } } } // (since 2.39.0 a bridge is cut along its own line: bridges.js)
      const bt = BT[t];
      const up = tq[k - W], dn = tq[k + W], lf = tq[k - 1], rt = tq[k + 1], up2 = tq[k - 2 * W];
      let ramp = RQ[t], n = 3, col = 0;
      if (cl === 2) { // ----- grass, tall grass, forest floor
        const m = o.mot(x, y);
        if (bt === TL) { const h = H(bx, by >> 1, 7); n = h < 0.3 ? 0.5 : h > 0.8 ? 1.5 : 1; } // (the dark at the roots: the clumps stand over it)
        else if (t === 13 || t === 15) { n = own(t, bx, by, m, H); if (BT[up] === TL || BT[lf] === TL) n -= 1; }
        else if (t > 69) { gC = 0; n = land(t, bx, by, m, H); col = gC; if (BT[up] === TL || BT[lf] === TL) { n = 1; col = 0; } }
        else { n = bt === F ? (m > 0.55 ? 3 : 2.5) : m > 0.66 ? 4 : m > 0.57 ? 3.5 : m < 0.34 ? 2.5 : 3;
          if (H(bx, by, 7) < 0.06) n -= 1; else if (H(bx, by + 1, 7) < 0.06) n += 1; // (a blade: a lit tip over a dark base)
          else if (H(bx, by, 8) > 0.996) n = 5;
          if (BT[up] === TL || BT[lf] === TL) n = 1; else if (bt === G && (BT[up2] === TL || BT[tq[k - 2]] === TL)) n = Math.min(n, 2); } // (tall grass throws a short shadow, away from the sun)
        const cd = CL[dn], cu = CL[up]; if (cd !== 2 || cu !== 2) col = 0;
        if (SNW[t]) { if (cd !== 2 || !SNW[dn]) n = 2; else if (cu !== 2 || !SNW[up]) n = 5; else if (!SNW[lf] || !SNW[rt]) n = 3; } /* (snow lies on top of whatever it ends at: a blue edge below, a bright one above) */
        else if (SNW[up]) n = Math.max(1, n - 1);
        else if (cd === 0 || cd === 1) n = 1; // (the dark side of grass standing over the ground below it)
        else if (cu === 0 || cu === 1) n = Math.min(5, n + 1); // (its sunlit top edge)
        else if (CL[lf] === 0 || CL[lf] === 1 || CL[rt] === 0 || CL[rt] === 1) n = Math.max(1, n - 1);
      } else if (cl === 1) { // ----- bare ground: sand, dirt paths, rock, paving
        const m = o.mot(x, y);
        if (t > 9 && bt !== TW) { gC = 0; n = t > 69 ? land(t, bx, by, m, H) : own(t, bx, by, m, H); col = gC; }
        else if (t === SAND) { const w0 = fs(wx * 0.045) * 3 + m * 5, s = fs(wy * 0.3 + w0), s2 = fs((wy + 2) * 0.3 + w0);
          n = s > 0.92 ? 2 : s2 > 0.92 ? 4 : 3; if (n !== 3 && fs(wx * 0.06 + fs(wy * 0.045) * 2.5 + m * 3) < -0.15) n = 3; if (H(bx, by, 9) > 0.997) n = 5; } // (ripples: a shaded trough under a lit crest, broken into lengths so they don't run the whole beach like a map's contours)
        else if (t === PA) { n = m > 0.64 ? 3.5 : m < 0.36 ? 2.5 : 3; if (H(bx, by, 9) < 0.03) n = Math.max(1, n - 1); }
        else if (t === RK) { const v = plate(H, bx, by), v2 = plate(H, bx - 1, by - 1); n = v[0] < 1.1 ? 1 : v2[0] < 1.1 ? 4 : v[0] < 2.2 && v[2] ? 2.5 : v[1] < 0.3 ? 2.5 : v[1] > 0.75 ? 3.5 : 3; } // (plates split by cracks, each crack lit on its far lip)
        else { // paving, in the town's style: grey cobbles 7 x 5 texels (each course half a stone along), sandstone slabs, slate, small blue
          // cobbles, bricks, pale tiles in a checker, dark volcanic stones split like the rocks
          const sv = o.sty ? o.sty(bx, by) : 0; ramp = TWQ[sv > 0 ? sv - 1 : 0];
          if (sv <= 1) n = course(H, bx, by, 7, 5, 3, 4); else if (sv === 2) n = course(H, bx, by, 11, 7, 5, 24); else if (sv === 3) n = course(H, bx, by, 10, 6, 3, 25);
          else if (sv === 4) n = course(H, bx, by, 5, 4, 2, 26); else if (sv === 5) n = course(H, bx, by, 6, 3, 3, 27);
          else if (sv === 6) { const ox = bx % 6, oy = by % 6; n = ox === 5 || oy === 5 ? 1.5 : ox === 0 || oy === 0 ? 4 : ((bx / 6 | 0) + (by / 6 | 0)) & 1 ? 3.5 : 3; }
          else { const v = plate(H, bx, by), v2 = plate(H, bx - 1, by - 1); n = v[0] < 1.1 ? 0.5 : v2[0] < 1.1 ? 3.5 : v[1] < 0.35 ? 2 : v[1] > 0.7 ? 3 : 2.5; }
          if (t > 9 && t < 40) { const w = fs(bx * 0.071 + 2.1 * fs(by * 0.053)) + fs(by * 0.11 + 1.9 * fs(bx * 0.047)) + (H(bx, by, 74) - 0.5) * 0.6; if (w > (t === 18 ? 0.25 : 0.75)) { ramp = RQ[t === 28 ? 22 : t - 5]; n = t === 18 ? (w > 0.5 ? 4 : 3.5) : 3; } }
          else if (t === 78) { gC = 0; if (leafy(bx, by, Math.max(0.012, m - 0.56) * 0.9, 0, H)) col = gC; } else if (t === 98 && H(bx >> 1, by, 88) < Math.max(0.006, m - 0.6) * 0.6) col = PETAL[bx & 1]; } // (a dusting of the region's own over it: snow, sand, ash; leaves, petals)
        const g1 = CL[dn] === 2 ? dn : 0, gu = CL[up] === 2, gu2 = CL[up2] === 2;
        if (g1 && H(bx, by, 11) < 0.5) { ramp = RQ[g1]; n = 4; col = 0; } // (blade tips of the grass below poke up over the ground)
        else if (t === 56 || t === 66) { const e = up !== t || lf !== t || dn !== t || rt !== t, e2 = up2 !== t || tq[k - 2] !== t || tq[k + 2 * W] !== t || tq[k + 2] !== t; if (t === 66) n = e ? 5 : e2 ? 4.5 : n; else if (e) n = 0; else if (e2) n = 2.5; } /* (a rim of snow round the ice; a dark crust along the lava's bank) */
        else if (gu) n = Math.max(0, n - 2); else if (gu2) n = Math.max(0, n - 1); // (the grass above throws a short shadow)
        else if (CL[lf] === 2 || CL[rt] === 2) n = Math.max(0, n - 1);
        if (bt === TW && (CL[up] === 2 || CL[lf] === 2 || CL[rt] === 2 || CL[dn] === 2) && H(bx, by, 12) < 0.35) { ramp = RQ[CL[up] === 2 ? up : CL[lf] === 2 ? lf : CL[rt] === 2 ? rt : dn]; n = 3; } // (moss in the joints by the grass)
        const wd = CL[up] === 0 || CL[dn] === 0 || CL[lf] === 0 || CL[rt] === 0 ? 1 : CL[up2] === 0 || CL[tq[k + 2 * W]] === 0 || CL[tq[k - 2]] === 0 || CL[tq[k + 2]] === 0 ? 2 : 0;
        if (wd && !(g1 && ramp !== RQ[t])) { ramp = RQ[t]; col = 0; n = wd === 1 ? 1 : Math.min(n, 2); } // (wet by the water)
      } else if (cl === 0) { // ----- the sea
        const hv = o.hv(wx, wy), m = o.mot(x, y);
        if ((t > 39 && t < 43) || t > 69) { gC = 0; n = t > 69 ? pool(t, bx, by, m, H) : murk(bx, by, m, H); col = gC; const w = CL[up] && CL[lf] && CL[rt] && CL[dn] ? 0 : CL[up] ? 1 : CL[dn] || CL[lf] || CL[rt] ? 2 : 0; if (w) { col = 0; n = w === 1 ? 0.5 : 1; } else if (CL[up2]) { col = 0; n = 1; } } else { // (the marsh's pools: the bank's shade on the water, no surf)
        const dz = ([0, 0.5, 0.75, 0.25][(bx & 1) | ((by & 1) << 1)] - 0.375) * 6; n = t === S ? 3 : hv + dz < 35 ? 0 : hv + dz < 75 ? 1 : 2; // (a checker where one depth meets the next)
        if (t === S && (up === D || dn === D || lf === D || rt === D)) n = 4; // (a pale rim along the drop-off)
        if (m > 0.52 && fs(wy * 0.17 + fs(wx * 0.027) * 4) > 0.95) n = Math.min(5, n + 1); // (a slow swell; the crests and their sparkles are drawn over it: islCrests)
        const land = function (q) { return CL[q] === 1 || CL[q] === 2; }, br = calm || up === BR || dn === BR || lf === BR || rt === BR; /* (calm: beside a bridge, whose hidden cells are no shore) */
        if (!br && (land(up) || land(dn) || land(lf) || land(rt))) col = KQ.f; // (foam on the shore)
        else if (!br && (land(up2) || land(tq[k + 2 * W]) || land(tq[k - 2]) || land(tq[k + 2]))) n = 5; }
      } else { // ----- a bridge: planks across, rails along the water
        n = by % 4 === 0 ? 1 : H(bx, Math.floor(by / 4), 13) < 0.2 ? 2 : 3; if (by % 4 === 1) n = 4;
        if (CL[lf] === 0 || CL[rt] === 0 || CL[up] === 0 || CL[dn] === 0) n = (bx + by) & 2 ? 0 : 2; else if (t === 19 && o.mot(x, y) > 0.5 && by % 4 !== 0) { ramp = RQ[13]; n = 4; } }
      if (o.brg && cl === 0 && !col) { const q = hsAt(o.brg, (bx + 0.5) / 4 - 0.9, (by + 0.5) / 4 + 0.5); if (q && q.e >= 0) n -= 1.5; const p = hsAt(o.brg, (bx + 0.5) / 4, (by + 0.5) / 4 - 0.75); if (p && p.x > 0.35 && p.e >= 0 && p.e < 4 && p.u % p.k.bay < 2.5) { ramp = RQB[p.k.r]; n = p.u % p.k.bay < 1 ? 2 : 0.5; } } // (its shadow on the water, away from the sun, and the posts it stands on)
      d[y * B + x] = col || ramp[n < 0 ? 0 : n > 5 ? 10 : Math.round(n * 2)];
    }
    // stamps on a jittered grid of 9-texel cells; a stamp is drawn where every texel under it (and a texel round it) is its terrain
    const C = 9, cx0 = Math.floor((bx0 - 8) / C), cx1 = Math.floor((bx0 + B) / C), cy0 = Math.floor((by0 - 8) / C), cy1 = Math.floor((by0 + B) / C);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const ax = cx * C + Math.floor(H(cx, cy, 32) * (C - 2)), ay = cy * C + Math.floor(H(cx, cy, 33) * (C - 2)), t = o.ter(ax, ay), pk = PICK[t];
      if (!pk || t === G || t === 23 || (t > 69 && BT[t] === G) || H(cx, cy, 31) > STP[t] || o.sol(ax, ay)) continue; // (the lawn's grow: see grows)
      if (o.brg && BT[t] === PA) { const q = hsAt(o.brg, (ax + 1.5) / 4, (ay + 1.5) / 4); if (q && (q.e > -4 || o.brw(ax, ay))) continue; } // (no pebbles on a bridge)
      const rows = pk.a[pickOf(pk, H(cx, cy, 34))][1], sh = rows.length, sw = rows[0].length, ramp = RQ[t]; if (!clear(o.ter, t, ax, ay, sw, sh)) continue;
      for (let j = 0; j < sh; j++) { const yy = ay + j - by0; if (yy < 0 || yy >= B) continue; const row = rows[j];
        for (let i = 0; i < sw; i++) { const xx = ax + i - bx0, ch = row.charCodeAt(i); if (xx < 0 || xx >= B || ch === 46) continue;
          const c = ch >= 48 && ch <= 53 ? ramp[(ch - 48) * 2] : KQ[row[i]]; if (c) d[yy * B + xx] = c; } }
    }
    // flower beds (since 1.46.0: a town's front yards and gardens): a flower every 4 texels, each row half a flower along, on darker grass
    const FB = ['.c..', 'cqc.', '.cl.', '..l.'];
    if (o.deco) for (let q = 0; q < o.deco.length; q++) { const e = o.deco[q], cs = e.c || 'wyp', ex0 = e.x0 * 4, ey0 = e.y0 * 4, ex1 = e.x1 * 4 + 3, ey1 = e.y1 * 4 + 3, mx = (ex0 + ex1 + 1) / 2, my = (ey0 + ey1 + 1) / 2;
      for (let by = Math.max(ey0, by0); by <= Math.min(ey1, by0 + B - 1); by++) for (let bx = Math.max(ex0, bx0); bx <= Math.min(ex1, bx0 + B - 1); bx++) {
        if (e.skip && (bx >> 2) >= e.skip[0] && (bx >> 2) <= e.skip[1]) continue; const gt = o.ter(bx, by); if (BT[gt] !== G) continue;
        if (e.round) { const u = (bx + 0.5 - mx) / ((ex1 - ex0 + 1) / 2), v = (by + 0.5 - my) / ((ey1 - ey0 + 1) / 2); if (u * u + v * v > 1) continue; }
        const iy = by >> 2, ix = (bx + (iy & 1) * 2) >> 2, ch = FB[by & 3].charAt((bx + (iy & 1) * 2) & 3), pc = cs.charAt((ix * 7 + iy * 3) % cs.length);
        d[(by - by0) * B + bx - bx0] = ch === 'c' ? KQ[pc] : ch === 'q' ? (pc === 'y' ? KQ.n : KQ.q) : ch === 'l' ? RQ[G][2] : RQ[gt][gt === 13 ? 7 : 4]; }
    }
  }
  return { R: R, K: K, paint: paint, fs: fs, ramp: function (t) { return RP[t]; }, grows: grows, drift: drift, GROW: GROW, stamps: TC.concat(ST[G].map(function (e) { return e[1]; }), TC2, MORE), tall2: TC.length + ST[G].length, low2: TC.length + LOW - GROW, words: KQ, pk: pk, rp: rp, tones: RQ };
})();
const ISL_PAL = []; for (let c = 0; c < RG_CODES; c++) { const t = c % 10, r = GRD.ramp(c), b = t === TT.DEEP ? 2 : t === TT.FOREST ? 5 : 6; ISL_PAL.push([r[b], r[b - 2], r[b + 2]]); } // each terrain's colours (base, dark, light), for the minimap; since 2.19.0 each region's too
function islBuild(seed, id) { return islRun(islBuildBy(seed, id)); } // id: the map (maps.js)
function* islBuildBy(seed, id) { // (in steps, as islMakeBy)
  const M = id === 'camp' ? cpMake(seed) : id === 'duel' ? duMake(seed) : id === 'tower' ? btMake(seed) : id.slice(0, 3) === 'jn:' ? jnMake(seed, id.slice(3)) : yield* islMakeBy(seed, id), N = M.N; M.se = seNow(); seMade(M, M.towns); yield; yield* islRoomsBy(M); yield; M.wet = islWetDepth(M); yield; M.fbins = islFloats(M); yield;
  M.chunks = {}; M.bins = []; for (let i = 0; i < ISL_NCH * ISL_NCH; i++) M.bins.push([]);
  M.props.forEach(function (p) { const ci = clamp(Math.floor(p.x / ISL_CH), 0, ISL_NCH - 1), cj = clamp(Math.floor(p.y / ISL_CH), 0, ISL_NCH - 1); M.bins[cj * ISL_NCH + ci].push(p); p.ph = islHash(p.x | 0, p.y | 0, 3) * 6.28; });
  M.mot = islNoise(seed + 99);
  M.walk = new Uint8Array(N * N); for (let cy = 0; cy < N; cy++) { if (!(cy & 127)) yield; for (let cx = 0; cx < N; cx++) M.walk[cy * N + cx] = islFree(M, cx * 8 + 4, cy * 8 + 4) ? 1 : 0; } yield;
  const T0 = M.towns[0]; M.reach = T0 ? islFlow(M, T0.x, T0.y) : null; // spots cut off from the main island (islets, walled-in pockets) are never used
  yield; islNavBuild(M); yield;
  const mc = document.createElement('canvas'); mc.width = mc.height = N / 2; const mg = mc.getContext('2d'), mi = mg.createImageData(N / 2, N / 2), md = mi.data;
  for (let y = 0; y < N / 2; y++) for (let x = 0; x < N / 2; x++) { const i = (y * 2) * N + x * 2, t = M.ter[i], q = M.reg[i], c = M.sol[i] === 2 && t !== TT.FOREST ? (q === 1 ? [92, 106, 132] : [70, 60, 56]) : ISL_PAL[seMini(M, i)][t === TT.FOREST && rgGreen(q) ? 1 : 0], o = (y * (N / 2) + x) * 4; md[o] = c[0]; md[o + 1] = c[1]; md[o + 2] = c[2]; md[o + 3] = 255; }
  mg.putImageData(mi, 0, 0); yield;
  rgMini(mg, M); yield;
  M.props.forEach(function (p) { if (p.k === 'bld') { mg.fillStyle = p.roof; mg.fillRect(Math.round((p.x - p.w / 2) / 16), Math.round((p.y - p.d) / 16), Math.max(2, Math.round(p.w / 16)), Math.max(2, Math.round(p.d / 16))); } });
  M.mini = mc;
  return M;
}
function islWetDepth(M) { // how many cells out from the beach each shallow cell is (1 to 4, and 4 for the deep): how deep you wade there
  const N = ISL_N, T = M.ter, D = new Uint8Array(N * N), Q = new Int32Array(N * N); let h = 0, n = 0;
  for (let i = 0; i < N * N; i++) { if (T[i] > TT.SHAL) continue; D[i] = 4; if (T[i] !== TT.SHAL) continue; const x = i % N;
    if ((x > 0 && T[i - 1] > TT.SHAL) || (x < N - 1 && T[i + 1] > TT.SHAL) || (i >= N && T[i - N] > TT.SHAL) || (i < N * (N - 1) && T[i + N] > TT.SHAL)) { D[i] = 1; Q[n++] = i; } }
  while (h < n) { const c = Q[h++], d = D[c] + 1; if (d >= 4) continue; const x = c % N;
    const go = function (j) { if (T[j] === TT.SHAL && D[j] > d) { D[j] = d; Q[n++] = j; } };
    if (x > 0) go(c - 1); if (x < N - 1) go(c + 1); if (c >= N) go(c - N); if (c < N * (N - 1)) go(c + N); }
  return D;
}
function islSol(M, x, y) { const cx = Math.floor(x / ISL_C), cy = Math.floor(y / ISL_C); if (cx >= ISL_N && M.rsol) { const rx = cx - ISL_RX; return rx >= 0 && rx < ISL_RN && cy >= 0 && cy < ISL_RH ? M.rsol[cy * ISL_RN + rx] : 1; } return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? 1 : M.sol[cy * ISL_N + cx]; } // (past the east edge: the rooms)
// ===== MARKS ON THE ISLAND (since 1.112.0; looks only) =====
// Big hits mark the Royale's ground as they do Battle's floor: craters, scorched earth, puddles, frost, torn turf, the track of a dash.
// A mark is a small picture of its own on the ground's texel grid, painted by Battle's scarPaint over the very ground it lies on
// (islPaint paints that patch again, so nothing is read back from the screen's canvas, which is slow on a phone). It lasts a minute and
// a half and fades. Only hits near the camera leave one, and none on water, where a hit splashes instead. One is painted at a
// time, over two frames (its ground, then the mark), so that a slow phone does not hitch.
const BMK_MAX = 40, BMK_T = 5400, BMK_F = 600;
const BMK_D = (function () { const q = function (a) { return a.map(scRGB); }, soil = q(['#2e1d10', '#4d3320', '#d0a870', '#94703f']), sand = q(['#5a4024', '#7a5a34', '#fbe8b4', '#c8a468']), rock = q(['#2a2622', '#46403a', '#cfc6b8', '#8a8278']), o = {};
  o[TT.SAND] = sand; o[TT.ROCK] = o[TT.TOWN] = rock; o[TT.GRASS] = o[TT.TALL] = o[TT.FOREST] = o[TT.PATH] = o[TT.BRIDGE] = soil; return o; })(); // the pit, its wall, its lit rim and the loose dirt, by ground
const BMK_R = [null, ['#3c4c6e', '#7b92b8', '#ffffff', '#b9cde6'], ['#6b4022', '#96602f', '#ffe6b0', '#d8a266'], ['#8c1c0c', '#231c22', '#ff9a2c', '#4a4045'], ['#141c18', '#2a3424', '#6f8a4a', '#40372a']].map(function (a) { return a && a.map(scRGB); }); // (since 2.19.0 the regions': blue in the snow, melt at the bottom by the volcano)
let bmkS = 1; const bmkRnd = function () { bmkS = (bmkS * 16807) % 2147483647; return (bmkS - 1) / 2147483646; }; // (its own dice: a match's stay as they were)
function brScar(B, k, x, y, r, e) { // a hit asks for a mark at (x, y); e: a streak's other end (x2, y2) and its type
  if (x < BR_MAP_W && brNear(B, x, y)) mdMark(B, k, x, y, r, e); // (and what grows there feels it)
  if (x > BR_MAP_W) { if (brNear(B, x, y)) fuScar(B, { k: k, x: x, y: y, r: r, e: e || null }); return; } // (since 2.21.0 a room's floor takes marks too)
  const q = B.mkQ || (B.mkQ = []); if (q.length >= 8 || !brNear(B, x, y)) return;
  const t = islTerAt(B.map, x, y); if (t === TT.DEEP || t === TT.SHAL) return;
  if (t === TT.BRIDGE && (k === 'crater' || k === 'hole' || k === 'quake')) k = 'splinter';
  q.push({ k: k, x: x, y: y, r: r, e: e || null, t: t, g: rgAt(B.map, x, y) }); }
function brScarHit(B, mv, x, y, r) { brScar(B, mv.k === 'burrow' ? (mv.t === T_GHOST ? 'burn2' : mv.t === T_WATER ? 'puddle' : 'hole') : mv.k === 'nova' && mv.t === T_GROUND ? 'quake' : scarKind(mv.t), x, y, r); }
function brScarGround(B, a) { // the first frame: how far the mark reaches, and the ground under it. Returns what the second one needs, or null for no mark
  let k = a.k; const M = B.map, L = B.marks || (B.marks = []), drg = k === 'scorchD', streak = k === 'trail'; if (drg) k = 'scorch';
  const r = Math.min(a.r, k === 'quake' ? 48 : 40); if (!streak) { let near = 0; for (let i = 0; i < L.length; i++) if (!L[i].s && Math.hypot(L[i].x - a.x, L[i].y - a.y) < Math.max(r, L[i].r) * 0.7) near++; if (near >= 3) return null; }
  const cx = a.x / 2, cy = a.y / 2, ax = streak ? a.e.x2 / 2 : cx, ay = streak ? a.e.y2 / 2 : cy, R = Math.max(2.5, r / 2), ext = scarExt(k, streak, R), ey = streak ? ext : ext * 0.8, HW = ISL_W >> 1;
  const x0 = Math.max(0, Math.floor(Math.min(cx, ax) - ext)), x1 = Math.min(HW, Math.ceil(Math.max(cx, ax) + ext)), y0 = Math.max(0, Math.floor(Math.min(cy, ay) - ey)), y1 = Math.min(HW, Math.ceil(Math.max(cy, ay) + ey)); if (x1 <= x0 || y1 <= y0) return null;
  const gx = x0 & ~7, gy = y0 & ~7, S0 = Math.max(x1 - gx, y1 - gy) + 7 & ~7, G = islPaint(M, gx * 2, gy * 2, S0);
  return { a: a, k: k, streak: streak, r: r, R: R, cx: cx, cy: cy, ax: ax, ay: ay, x0: x0, y0: y0, bw: x1 - x0, bh: y1 - y0, gx: gx, gy: gy, S0: S0, G: G }; }
function brScarPaint(B, J) { // the second: the mark itself
  const L = B.marks, a = J.a, x0 = J.x0, y0 = J.y0, bw = J.bw, bh = J.bh, x1 = x0 + bw, y1 = y0 + bh, gx = J.gx, gy = J.gy, S0 = J.S0, G = J.G, gd = G.im.data, n = bw * bh, base = new Float32Array(n * 3), out = new Float32Array(n * 3), set = new Uint8Array(n);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const p = (j * bw + i) * 3, q = ((y0 + j - gy) * S0 + x0 + i - gx) * 4; base[p] = gd[q]; base[p + 1] = gd[q + 1]; base[p + 2] = gd[q + 2]; }
  for (let m = 0; m < L.length; m++) { const o = L[m], i0 = Math.max(x0, o.x0), i1 = Math.min(x1, o.x0 + o.w), j0 = Math.max(y0, o.y0), j1 = Math.min(y1, o.y0 + o.h); if (i0 >= i1 || j0 >= j1) continue; // (over an earlier mark: it goes on top of what that one left)
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const q = ((j - o.y0) * o.w + i - o.x0) * 4; if (!o.d[q + 3]) continue; const p = ((j - y0) * bw + i - x0) * 3; base[p] = o.d[q]; base[p + 1] = o.d[q + 1]; base[p + 2] = o.d[q + 2]; } }
  out.set(base); scarPaint(J.k, -1, J.streak ? a.e.ty : undefined, J.streak, J.cx, J.cy, J.ax, J.ay, J.R, x0, y0, bw, bh, base, out, set, (a.t === TT.TOWN || a.t === TT.BRIDGE ? null : BMK_R[a.g]) || BMK_D[a.t] || BMK_D[TT.GRASS], bmkRnd);
  const im = new ImageData(bw, bh), d = im.data; for (let p = 0; p < n; p++) if (set[p]) { const t = G.tq[(y0 + (p / bw | 0) - gy + G.P) * G.W + x0 + p % bw - gx + G.P] % 10; if (t === TT.DEEP || t === TT.SHAL) continue; const q = p * 4; d[q] = out[p * 3]; d[q + 1] = out[p * 3 + 1]; d[q + 2] = out[p * 3 + 2]; d[q + 3] = 255; } // (it stops at the water's edge)
  const c = document.createElement('canvas'); c.width = bw; c.height = bh; c.getContext('2d').putImageData(im, 0, 0);
  L.push({ x: a.x, y: a.y, r: J.r, s: J.streak, x0: x0, y0: y0, w: bw, h: bh, d: d, c: c, t0: B.t }); if (L.length > BMK_MAX) L.shift().c.width = 0; }
function brScars(g, B, x0, y0, x1, y1) { // draw them on the ground just drawn
  const L = B.marks; if (!L || !L.length) return;
  for (let i = 0; i < L.length; i++) { const m = L[i], a = (m.t0 + BMK_T - B.t) / BMK_F; if (m.x0 * 2 > x1 || (m.x0 + m.w) * 2 < x0 || m.y0 * 2 > y1 || (m.y0 + m.h) * 2 < y0) continue; g.globalAlpha = a >= 1 ? 1 : Math.max(0, Math.ceil(a * 8) / 8); g.drawImage(m.c, m.x0 * 2, m.y0 * 2, m.w * 2, m.h * 2); }
  g.globalAlpha = 1; }
function brScarTick(B) { const L = B.marks; while (L && L.length && B.t - L[0].t0 > BMK_T) L.shift().c.width = 0; if (B.mkJ) { brScarPaint(B, B.mkJ); B.mkJ = null; } else if (B.mkQ && B.mkQ.length) B.mkJ = brScarGround(B, B.mkQ.shift()); }

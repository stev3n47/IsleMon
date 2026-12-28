'use strict';
// Royale: the maps: the first island and one for each region of the games, how each one's coast is made, and which one a match is played on.
// ===== MAPS (since 2.37.0) =====
// A match is played on a map. The first island (its id is '') is made anew by every number, as it always was: the same number is the same island still. The others are the regions of the games, Kanto to
// Paldea: coast, towns, landmarks, caves and countries lie where a player knows them, and are the same every time; the number decides the rest: woods, rocks, lawns, what lies about, small bends of the shore.
// Each region has a file of its own (map_kanto.js ...) which hands one of these to mpAdd. Places are in hundredths of the map's side, from the top left; lengths too.
//   id       its name in links, saves and rooms (never change it)
//   gen, n   which generation it is; what it is called
//   say      one plain sentence for its card
//   s        a number of its own for the bends of its coast
//   land     what is land: rounds [x, y, r] and strips [x, y, x2, y2, r], melted into one another
//   sea      what is cut out of it again: bays, straits, rivers, lakes (3 or more: deep in the middle, so it takes a bridge; less: you can wade)
//   isle     land once more, after the cuts: islands in a bay
//   rough    how ragged the coast is, in cells (40 if not given)
//   peaks    where the mountains are, woods where the forests: rounds and strips; there the rock, the trees gather
//   towns    ten to twelve of { n, x, y, gym: 1 for one with a Gym, th: its look, as ISL_THEME has it }. The first should lie well inland
//   spots    the places between them: { n, k: 'ruins', 'dock', 'camp' or 'hall', x, y, hall: [sign, roof, and if it has a model of its own its name in HS_LM: 'great0' to 'great8'], cave: { look, up, hab, star, trove } }. cave (with ruins): two mouths and a cave between them (CV in caves.js says what the
//            words mean; look also decides how it runs). At least two halls, or caves: Team Rocket wants one
//   lands    its countries, 2 to 5: { k: the kind (RG), n: its name, x, y, r, x2, y2: a round or a strip, want: the kind it is to be once that one is painted (RG_ON), big: a great thing of its own: { k, w, d, h } as in RG_BIG }.
//            Each kind once at most. No k: no country, until the one it wants is there. at: [x, y], where its great thing stands, if not in the middle;
//            also: [{ n, x, y, r }], further pieces of it with a name of their own (no great thing there)
//   roads    pairs of names that must be joined, or [a, b, 'bar']: over water by a sandbank, not a bridge. The rest finds itself: the cheapest way round, water counting three times. loops: how many short cuts are added (4)
//   bars     1: every road over water is a sandbank
//   bridge   what its bridges are made of (HS_K in bridges.js: wood, plank, stone, sand, brick, steel); if not given, planks for a lane and boards for a road
// And, all optional, what makes a region more itself. What is not there is as on the first island:
//   gyms     its Leaders, as in GY_LEAD (at: the town's n, or a hall's sign; without k and t, which gyWho adds), pic: their picture in assets/ with its ?v=, laid out like br_leaders.png: 'br_johto.png?v=1'. Badges are kept
//            in the save by the map (st.br.bm). None: the Leaders of Kanto on tour (gyWho)
//   bdg      what those badges are called on the start screen, where they are none: 'Z-Crystals'
//   start    the three rows its Grass, Fire and Water partners are drawn from, and (since 2.40.0) a fourth with others of its own, taken before those of the first island: [[152], [155], [158], [179, 231 ...]]. No two of the six
//            share a type, and tools/humanbots/partners.js says who can fight
//   wild     { own: how much of what comes is of its own generation, where three kinds of it or more live (0.5; it is more by itself in Kanto), add: { tall: [[number, weight] ...] ... }, not: [numbers of BR_HAB and MP_HAB that do not live there; add can put them back, fewer or elsewhere] }. Those in add count as its own, and one that is only in add of some region lives nowhere else. The first partners of a journey (LG_FIRST) live wild in their own region only. How it comes out: tools/humanbots/homes.js
//   raids    who can come as its raid (each needs its attack in SG and its moves, HP and how hard it hits: legends.js; from MGA up: one that Mega Evolves). roam: who can be its legend on the run (each needs its line in RO_LOOK and in RO_MV)
//   team     who takes over a hall or a cave there; none: Team Rocket. Or a list of them, and the number draws one. What is left out is as Team Rocket has it (rkTeam in rocket.js):
//            { n: 'Team Magma', s: 'Magma' (alone, as in 'Magma Grunt'; if not given, n without 'Team'), pic: 'br_magma.png?v=1' (32 px each, in one row, as br_rocket.png), pics: [[0], [1], [2], [3]] (which of those pictures each of who has), who: [two grunts, then one or more bosses: as RK_WHO],
//            mon: [what grunts bring], loot: [what they steal], col: { a: their colour ('#e83848'; the rest is made from it, or say pale, ring, won, spray, on, off, cloth: [four, dark to light], band) },
//            sign: their emblem, as rows of '#' and '.' (about 13 by 14), say: { out, last (@: who comes), ran, heal }: what a boss says, got: 'borrowed' where 'stolen' would be too hard a word }
//            Its n stands in the news, on the card, in the goal, on the map and in your story, so it must read well in 'Throw Team Magma out' and 'Team Magma is beaten'.
// A town's look can also name a way of building (th.k: a kit of HS_KIT in townkit.js): its houses, street lamps and small things follow it. Without one they are as on the first island.
//   champ    its Champion (since 2.43.0): one line of CM_WHO (champ.js) with last and look besides. None: one of the First Island's three
// A town's landmark (th.lm.sty) and a hall take any look stacked.js knows: a new one is made there.
const MP = [{ id: '', gen: 0, n: 'First Island', say: 'Kanto’s towns, laid out anew every time. No two are alike.', c: '#9be36b' }], MP_BY = { '': MP[0] };
function mpAdd(P) { // a region's file hands its map over
  MP.push(P); MP_BY[P.id] = P; P.towns.forEach(function (T) { T.th = Object.assign({}, ISL_THEME_DEF, T.th); }); P.caves = P.spots.filter(function (S) { return S.cave; }).map(function (S) { return Object.assign({ name: S.n }, S.cave); });
  [P.pic].concat([].concat(P.team || []).map(function (T) { return T.pic; })).forEach(function (f) { if (f) ART_TAG[f.replace(/\?.*$/, '')] = f.replace(/^[^?]*/, ''); }); }
function mpLandK(L) { return L.want && RG_ON[L.want] ? L.want : L.k || 0; } // which kind a country is: the one it wants, as soon as that one is painted
function mpOf(id) { return MP_BY[id || ''] || MP[0]; }
function mpTh(sz, pave, sq, fence, roofs, wall, fl, more) { return Object.assign({ sz: sz, road: sz ? 'town' : 'path', pave: pave, sq: sq, fence: fence, roofs: roofs, wall: wall, fl: fl, two: [0.1, 0.25, 0.4][sz], mail: sz < 2 ? 1 : 0, lamp: sz > 1 ? 1 : 0, gym: roofs[0] }, more); } // (a town's look in one line)
const MP_LMB = { fbPrism: [14, 9], fbMastery: [14, 9], fbSundial: [13, 9], fbWheel: [17, 8], fbDragon: [12, 9], fbBridge: [18, 8], fbAcademy: [18, 9], fbCascade: [16, 9], fbSunflora: [14, 8], fbAether: [18, 9], fbShady: [18, 8], fbWailmer: [15, 8], fbHammer: [18, 9], fbRose: [13, 9], fbMotor: [18, 9], fbStadium: [16, 9] }; // the footprints of the landmarks in fame_b.js, in cells; all of them stand in the north row (three storeys)
function mpLm(sty, sign, name, roof, wall, fl) { const S = { lab: [16, 8], school: [16, 8], museum: [18, 9], shop: [13, 7], dock: [18, 8], tower: [10, 8], dept: [18, 9], station: [18, 9], gate: [16, 8], mansion: [18, 9], beacon: [10, 8], mill: [12, 8], stars: [15, 9], wheel: [16, 8], kettle: [16, 9], garden: [16, 9], lodge: [13, 8], baths: [16, 9], frost: [15, 8], court: [12, 9], crane: [16, 8], clock: [12, 9], chime: [13, 8], spires: [15, 9], carousel: [15, 9], shell: [14, 8], torch: [13, 8], caps: [13, 8], lights: [16, 9] }[sty] || MP_LMB[sty]; return { sty: sty, sign: sign, name: name, roof: roof, wall: wall, w: S[0], d: S[1], fl: fl || { tower: 4, dept: 4, station: 2, mansion: 2, beacon: 4, mill: 3, stars: 3, wheel: 4, kettle: 3, garden: 3, lodge: 4, baths: 2, frost: 3, court: 3, crane: 3, clock: 4, chime: 3, spires: 4, carousel: 3, shell: 3, torch: 3, caps: 3, lights: 3 }[sty] || (MP_LMB[sty] ? 3 : 1) }; }
const MP_GEN = [null, [1, 151], [152, 251], [252, 386], [387, 493], [494, 649], [650, 721], [722, 809], [810, 905], [906, 1025]]; // whose Pokémon are whose
const MP_LMA = { faTower: [12, 9, 5], faSilph: [14, 9, 5], faAnne: [18, 9, 3], faBell: [14, 9, 5], faSprout: [11, 8, 4], faRadio: [13, 9, 5], faSpace: [18, 9, 4], faTree: [18, 9, 4], faGalactic: [14, 9, 5], faTv: [15, 9, 5], faVista: [12, 9, 5] }; // the landmarks of fame_a.js: width and depth in cells, storeys (from three on one stands in the north row)
function mpFa(sty, sign, name, roof, wall) { const S = MP_LMA[sty]; return { sty: sty, sign: sign, name: name, roof: roof, wall: wall, w: S[0], d: S[1], fl: S[2] }; } // (mpLm for these)
// ----- the coast -----
const MP_F = 256, MP_U = ISL_N / 100, MP_TSZ = [[33, 16, 5], [37, 17, 6], [46, 17, 7]]; // the coast is worked out on so fine a grid and drawn out from there; cells to a hundredth; a village, a town, a city: half width and height, the square's half size
function mpPieces(L, k) { return (L || []).map(function (p) { const s = p.length > 3, dx = s ? (p[2] - p[0]) * k : 0, dy = s ? (p[3] - p[1]) * k : 0; return [p[0] * k, p[1] * k, dx, dy, s ? 1 / Math.max(1e-6, dx * dx + dy * dy) : 0, (s ? p[4] : p[2]) * k]; }); }
function mpFar(p, x, y) { const u = x - p[0], v = y - p[1], t = p[4] ? Math.max(0, Math.min(1, (u * p[2] + v * p[3]) * p[4])) : 0, a = u - p[2] * t, b = v - p[3] * t; return Math.sqrt(a * a + b * b) - p[5]; } // how far outside a piece (below 0: inside)
function mpMelt(a, b, k) { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); } // the nearer of the two, the corner between them rounded off
function mpField(P, n, seed) { return islRun(mpFieldBy(P, n, seed)); }
function* mpFieldBy(P, n, seed) { // (in steps: islMakeBy) how far inland each point of an n by n grid is, in cells (below 0: out at sea)
  const f = new Float32Array(n * n), k = ISL_N / n, land = mpPieces(P.land, MP_U), sea = mpPieces(P.sea, MP_U), isle = mpPieces(P.isle, MP_U), own = islNoise(P.s), now = islNoise((seed ^ 0x6d617073) >>> 0), ra = P.rough === undefined ? 40 : P.rough;
  const pad = P.towns.map(function (T) { const z = MP_TSZ[T.th.sz]; return [T.x * MP_U, T.y * MP_U, z[0] + 5, z[1] + 5]; }).concat(P.spots.map(function (S) { return [S.x * MP_U, S.y * MP_U, 7, 6]; }));
  for (let j = 0; j < n; j++) { if (!(j & 15)) yield; for (let i = 0; i < n; i++) { const x = (i + 0.5) * k, y = (j + 0.5) * k; let d = 1e4;
    for (let q = 0; q < land.length; q++) d = mpMelt(d, mpFar(land[q], x, y), 26); for (let q = 0; q < sea.length; q++) d = -mpMelt(-d, mpFar(sea[q], x, y), 14); for (let q = 0; q < isle.length; q++) d = mpMelt(d, mpFar(isle[q], x, y), 14);
    if (d < 90) { d += (own(x / 38, y / 38, 4) - 0.5) * 2 * ra + (own(x / 97 + 40, y / 97, 2) - 0.5) * 1.3 * ra + (seed ? (now(x / 24, y / 24, 3) - 0.5) * 9 : 0);
      for (let q = 0; q < pad.length; q++) { const p = pad[q], u = Math.max(0, Math.abs(x - p[0]) - p[2]), v = Math.max(0, Math.abs(y - p[1] - (p[2] > 20 ? 3 : 0)) - p[3] - (p[2] > 20 ? 4 : 0)); if (u > 60 || v > 60) continue; d = mpMelt(d, Math.sqrt(u * u + v * v) - 13, 12); } } // (ground under every town and place, however the coast bends)
    d = Math.max(d, 26 - Math.min(x, y, ISL_N - x, ISL_N - y)); // (and always sea along the map's edge)
    f[j * n + i] = -d; } }
  return f; }
function* mpHeightBy(P, seed, N) { // the height of the land, cell by cell, as islMake wants it: 0.5 is where the grass begins, 0.38 the waterline, below 0.22 it is deep
  const n = MP_F, k = N / n, f = yield* mpFieldBy(P, n, seed || 1), H = new Float32Array(N * N), fine = islNoise((seed ^ 0x73686f72) >>> 0);
  for (let cy = 0; cy < N; cy++) { if (!(cy & 127)) yield; const v = Math.max(0, Math.min(n - 1.001, (cy + 0.5) / k - 0.5)), j = Math.floor(v), b = v - j; for (let cx = 0; cx < N; cx++) { const u = Math.max(0, Math.min(n - 1.001, (cx + 0.5) / k - 0.5)), i = Math.floor(u), a = u - i, o = j * n + i; let s = (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + n] * (1 - a) + f[o + n + 1] * a) * b;
    if (s > -34 && s < 34) s += (fine(cx / 9, cy / 9, 2) - 0.5) * 9; const t = Math.max(0, Math.min(1, 0.5 - s * (s > 0 ? 0.0095 : 0.0068))); H[cy * N + cx] = 1 - t * t * (3 - 2 * t); } }
  return H; }
function mpGather(L) { // where the peaks or the woods are: how much, 0 to 1, on the coarse grid (null: none are given)
  if (!L || !L.length) return null; const n = MP_F, f = new Float32Array(n * n), Q = mpPieces(L, MP_U), k = ISL_N / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = 0; q < Q.length; q++) { const d = mpFar(Q[q], (i + 0.5) * k, (j + 0.5) * k); v = Math.max(v, Math.min(1, 0.5 - d / 26)); } f[j * n + i] = v; } return f; }
function mpIn(f, cx, cy) { return f ? f[(cy >> 2) * MP_F + (cx >> 2)] : 0; } // (that field at a cell)
// ----- the countries -----
function* mpLandsBy(P, seed, N, H) { // which cells are whose, as rgLay has it for the first island. Each piece of a country is an entry of C (more: a further piece of one, without a great thing of its own)
  const reg = new Uint8Array(N * N), dep = new Uint8Array(N * N), wob = islNoise(P.s + 211), now = islNoise(seed + 211), C = [];
  P.lands.forEach(function (L) { const k = mpLandK(L); if (!k) return; [L].concat(L.also || []).forEach(function (q, i) { const p = mpPieces([q.x2 === undefined ? [q.x, q.y, q.r] : [q.x, q.y, q.x2, q.y2, q.r]], MP_U)[0], at = i ? null : L.at; C.push({ k: k, n: q.n || L.n, cx: Math.round(at ? at[0] * MP_U : p[0] + p[2] / 2), cy: Math.round(at ? at[1] * MP_U : p[1] + p[3] / 2), more: i > 0, big: i ? null : L.big || null, p: p }); }); });
  for (const c of C) { const p = c.p, m = p[5] + 50, x0 = Math.min(p[0], p[0] + p[2]) - m, x1 = Math.max(p[0], p[0] + p[2]) + m, y0 = Math.min(p[1], p[1] + p[3]) - m, y1 = Math.max(p[1], p[1] + p[3]) + m, amp = Math.min(100, p[5]); let n = 0, sx = 0, sy = 0;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(N, y1); y++) { if (!(y & 31)) yield; for (let x = Math.max(0, Math.floor(x0)); x < Math.min(N, x1); x++) { const i = y * N + x; if (H[i] < 0.38) continue; const e = -mpFar(p, x, y) + (wob(x / 30, y / 30, 4) - 0.5) * amp + (now(x / 16, y / 16, 2) - 0.5) * 12; if (e <= 0 || (reg[i] && dep[i] >= e)) continue; reg[i] = c.k; dep[i] = Math.min(255, Math.ceil(e)); n++; sx += x; sy += y; } }
    c.x = (n ? sx / n : c.cx) * 8; c.y = (n ? sy / n : c.cy) * 8; delete c.p; }
  return { reg: reg, dep: dep, C: C }; }
function mpName(M, k, x, y) { // what the country of that kind is called on this map (at (x, y), where it has several pieces)
  if (!M.mp) return RG_N[k]; let b = '', bd = 1e18; M.rgc.forEach(function (c) { if (c.k !== k) return; const d = x === undefined ? (c.more ? 1 : 0) : (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y); if (d < bd) { bd = d; b = c.n; } }); return b || RG_N[k]; }
function mpHall(P, n) { const S = P.id ? P.spots.find(function (q) { return q.n === n; }) : null; return S && S.hall || (P.id ? null : ISL_HALL[n]); } // a lone hall's sign and roof
// ----- who lives there -----
const MP_HAB = { // the new kinds' own (RG 7 to 10), beside BR_HAB and not in it: what stands in BR_HAB is counted as an island's mix is drawn, so a name more there would change every first island
  autumn: [[285, 6], [214, 3], [708, 5], [198, 4], [736, 4], [46, 3], [167, 4], [37, 3], [355, 3], [16, 3], [835, 4], [821, 4]], jungle: [[43, 4], [69, 4], [102, 4], [114, 3], [123, 2], [127, 2], [270, 4], [316, 4], [46, 3], [48, 3], [193, 4], [434, 3], [455, 3], [595, 4]],
  flowers: [[175, 2], [179, 5], [280, 4], [35, 3], [39, 3], [661, 4], [10, 4], [13, 4], [333, 5], [921, 4], [43, 3], [778, 1.5]], glow: [[92, 4], [200, 3], [607, 4], [355, 4], [778, 4], [856, 5], [885, 1], [704, 2], [285, 5], [971, 4], [708, 5], [35, 3]] };
const LG_FIRST = new Set([1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912]); // (since 2.40.0) the partners a journey starts with: each lives in its own region only
function mpMix(P, C) { // the island's mix on a region's map: its own generation lives there whatever the draw, and comes oftener. C: the mix as drawn
  const g = MP_GEN[P.gen], W = P.wild || {}, most = W.own || 0.5, off = W.not || [], out = {}; [BR_HAB, MP_HAB].forEach(function (T) { for (const h in T) { const add = W.add && W.add[h] || [], own = function (d) { return d >= g[0] && d <= g[1]; }, L = T[h].filter(function (e) { return off.indexOf(e[0]) < 0 && (!LG_FIRST.has(e[0]) || own(e[0])); }).concat(add), Q = L.filter(function (e) { return own(e[0]) || add.indexOf(e) >= 0 || !C[h] || C[h].some(function (q) { return q[0] === e[0]; }); });
    const R = Q.length ? Q : L, home = function (e) { return own(e[0]) || add.indexOf(e) >= 0; }; let a = 0, b = 0, n = 0; R.forEach(function (e) { if (home(e)) { a += e[1]; n++; } else b += e[1]; }); const w = Math.min(most, 0.2 + 0.1 * n), f = a ? Math.max(1, Math.min(8, w / (1 - w) * b / a)) : 1; /* (their share, not so many times: of some generations three kinds live in the long grass, of the first thirty. One kind alone is a third of who comes at most, from three on half) */
    out[h] = R.map(function (e) { return [e[0], e[1] * (home(e) ? f : 1)]; }); } }); return out; }
// ----- the roads -----
function mpRoads(P, towns, ter, N) { // which places are joined, [a, b, 1 for a sandbank]: first those that must be, then the cheapest way to have them all, then a few that save a long way round
  const n = towns.length, cost = [], up = towns.map(function (T, i) { return i; }), root = function (i) { while (up[i] !== i) i = up[i]; return i; }, E = [], ix = function (nm) { return towns.findIndex(function (T) { return T.name === nm; }); }, put = function (a, b, bar) { up[root(a)] = root(b); E.push([a, b, bar || P.bars ? 1 : 0]); };
  const price = function (A, B) { const l = islHyp(A.cx - B.cx, A.cy - B.cy), m = Math.max(2, Math.round(l / 5)); let c = 0; for (let s = 1; s < m; s++) { const x = Math.round(A.cx + (B.cx - A.cx) * s / m), y = Math.round(A.cy + (B.cy - A.cy) * s / m); c += ter[y * N + x] <= TT.SHAL ? 3 : 1; } return l * (c + 1) / m; };
  (P.roads || []).forEach(function (r) { const a = ix(r[0]), b = ix(r[1]); if (a >= 0 && b >= 0) put(a, b, r[2] === 'bar'); });
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) cost.push([price(towns[a], towns[b]), a, b]); cost.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; });
  cost.forEach(function (c) { if (root(c[1]) !== root(c[2])) put(c[1], c[2]); });
  const W = function (a, b) { const c = cost.find(function (q) { return q[1] === Math.min(a, b) && q[2] === Math.max(a, b); }); return c ? c[0] : 1e9; }, way = function (a, b) { const D = towns.map(function () { return 1e9; }), done = {}; D[a] = 0; for (let k = 0; k < n; k++) { let i = -1; for (let j = 0; j < n; j++) if (!done[j] && (i < 0 || D[j] < D[i])) i = j; if (i === b) break; done[i] = 1; E.forEach(function (e) { const o = e[0] === i ? e[1] : e[1] === i ? e[0] : -1; if (o >= 0) D[o] = Math.min(D[o], D[i] + W(i, o)); }); } return D[b]; };
  let more = P.loops === undefined ? 4 : P.loops; for (let i = 0; i < cost.length && more > 0; i++) { const c = cost[i]; if (towns[c[1]].small || towns[c[2]].small || c[0] > 420) continue; if (way(c[1], c[2]) > c[0] * 2.1) { put(c[1], c[2]); more--; } }
  return E; }

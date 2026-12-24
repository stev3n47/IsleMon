'use strict';
// Royale: the island's four regions: where the snow, the desert, the volcano and the swamp lie, what grows and stands there, and their colours.
// ===== REGIONS (since 2.19.0) =====
// Every island has all four, a quarter turn apart, each out towards the coast, so the middle stays green whatever the number. Which lies where, how far out and how its edge runs comes from the
// match's number, with random numbers of their own. M.reg says what each cell is; M.ter keeps meaning what it always has (tall grass hides, rock is rock, shallows are waded through), so walking,
// hiding, the rivals' paths and the shots need to know nothing of it. M.rgd: how far in from the region's edge a cell lies, in cells (0 to 255): near the edge the ground is patched with the green
// next door, texel by texel (rgTex), and the grass and the footprints ask the same question, so they agree.
// Two kinds of ground are the regions' own: ice (snow; you walk on it) and lava (volcano; like deep water it stops your feet and not a shot, but nobody swims in it).
const RG = { SNOW: 1, SAND: 2, FIRE: 3, MARSH: 4, LAVA: 5, ICE: 6 }, RG_OF = [0, 1, 2, 3, 4, 3, 1]; // (which region each kind of cell belongs to)
const RG_K = ['', 'snow', 'desert', 'volcano', 'swamp'], RG_N = ['', 'Mt. Silver', 'Desert Resort', 'Mt. Ember', 'Great Marsh'], RG_C = ['', '#bfe4ff', '#ffd98a', '#ff9a6a', '#b8e08a']; // (BR_HAB's name for who lives there; the name on the map; the banner's colour)
const RG_R = 150, RG_HOME = { 'Pewter City': 1, 'Cinnabar Island': 3, 'Fuchsia City': 4 }; // how far a region reaches (cells); the towns that belong in one, when there is room for them there
function rgLay(seed, N, H) { // which cells are whose: a wobbly disc round each centre. H: the height of the land (0.38 is the waterline)
  const reg = new Uint8Array(N * N), dep = new Uint8Array(N * N), R = islRng(seed ^ 0x5265676e), wob = islNoise(seed + 211), C = [], ks = [1, 2, 3, 4]; for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = ks[i]; ks[i] = ks[j]; ks[j] = t; }
  const a0 = R() * 6.2832; for (let i = 0; i < 4; i++) { const a = a0 + i * 1.5708 + (R() - 0.5) * 0.3, d = N * (0.262 + R() * 0.03); C.push({ k: ks[i], cx: Math.round(N / 2 + islCos(a) * d), cy: Math.round(N / 2 + islSin(a) * d) }); }
  for (let q = 0; q < 4; q++) { const c = C[q], m = RG_R + 34; for (let y = Math.max(0, c.cy - m); y < Math.min(N, c.cy + m); y++) for (let x = Math.max(0, c.cx - m); x < Math.min(N, c.cx + m); x++) { const i = y * N + x; if (H[i] < 0.38) continue;
    const e = RG_R - islHyp(x - c.cx, y - c.cy) + (wob(x / 30, y / 30, 4) - 0.5) * 74; if (e <= 0 || (reg[i] && dep[i] >= e)) continue; reg[i] = c.k; dep[i] = Math.min(255, Math.ceil(e)); } }
  return { reg: reg, dep: dep, C: C }; }
// ----- the ground: what share of each region is what. Quantiles within the region, so every island has its share of all of it -----
const RG_TER = { // lake: shallows, ice or lava, and how much; rock, wood, tall: shares of what is left
  1: { lake: 0.06, rock: 0.17, wood: 0.27, tall: 0.17 }, 2: { lake: 0.012, rock: 0.11, wood: 0.05, tall: 0.15 }, 3: { lake: 0.055, rock: 0.27, wood: 0.12, tall: 0.17 }, 4: { lake: 0.17, rock: 0.03, wood: 0.26, tall: 0.3 } };
function rgTer(X, ter, H, F, N) { // F: the fields the island's own woods, rocks, grass and lakes come from
  const mk = new Uint8Array(N * N); for (let k = 1; k <= 4; k++) { const T = RG_TER[k]; for (let i = 0; i < N * N; i++) mk[i] = X.reg[i] === k && H[i] >= 0.5 ? 1 : 0; // (not the beach)
    { const c = X.C.find(function (q) { return q.k === k; }); let n = 0, sx = 0, sy = 0; for (let i = 0; i < N * N; i += 3) if (mk[i]) { n++; sx += i % N; sy += Math.floor(i / N); } c.x = n ? sx / n * 8 : c.cx * 8; c.y = n ? sy / n * 8 : c.cy * 8; } // (its middle, for its name on the map)
    const qL = islQuant(F.L, mk, T.lake), qO = islQuant(F.L, mk, T.lake + T.wood), qR = islQuant(F.R, mk, T.rock), qM = islQuant(F.M, mk, T.wood), qG = islQuant(F.G, mk, T.tall * 1.5);
    for (let i = 0; i < N * N; i++) { if (!mk[i]) continue; const e = X.dep[i], in2 = e > 7;
      if (F.L[i] > qL && e > 14 && H[i] > 0.9) { if (k === 1) { ter[i] = TT.ROCK; X.reg[i] = RG.ICE; } else if (k === 3) { ter[i] = TT.ROCK; X.reg[i] = RG.LAVA; } else ter[i] = TT.SHAL; }
      else if (k === 2) ter[i] = F.L[i] > qO && in2 ? TT.FOREST : F.R[i] > qR && in2 ? TT.ROCK : F.G[i] > qG && F.M[i] < qM + 0.1 ? TT.TALL : e < 6 ? TT.GRASS : TT.SAND; // (its woods are the oases, round its pools; dry grass at its edge)
      else ter[i] = F.R[i] > qR && in2 && H[i] > 0.7 ? TT.ROCK : F.M[i] > qM ? TT.FOREST : F.G[i] > qG ? TT.TALL : TT.GRASS; } } }
function rgTidy(X, ter) { for (let i = 0; i < ter.length; i++) if (X.reg[i] > 4 && ter[i] !== TT.ROCK) X.reg[i] = RG_OF[X.reg[i]]; } // where a road, a town or a yard has been laid over the ice or the lava, it is plain ground
// ----- what stands there -----
const RG_TREE = ['hg_tree', 'rg_pinetree', 'rg_palmtree', 'rg_burnttree', 'rg_bogtree'], RG_ROCK = ['hg_rock', 'rg_snowrock', 'rg_redrock', 'rg_blackrock', 'rg_mossrock'], RG_TUFT = ['hg_tuft', 'rg_icetuft', 'rg_drytuft', 'rg_ashtuft', 'rg_reedtuft'];
const RG_WILD = { // what else, by the ground it stands on: [kind, how often (of the 3 x 3 cell squares), cells wide (0: you walk through it), size]
  1: { 3: [['rg_pinetree', 0.022, 2, 1.5], ['rg_snowman', 0.0011, 2, 1], ['rg_snowrock', 0.006, 2, 1.2], ['rg_icetuft', 0.03, 0, 1]], 6: [['rg_crystalrock', 0.03, 2, 1]] },
  2: { 2: [['rg_cactus', 0.02, 2, 1], ['rg_redrock', 0.009, 2, 1.3], ['rg_bones', 0.004, 3, 1], ['rg_drytuft', 0.03, 0, 1]], 3: [['rg_cactus', 0.02, 2, 1], ['rg_drytuft', 0.05, 0, 1]], 6: [['rg_spirerock', 0.035, 3, 1]] },
  3: { 3: [['rg_burnttree', 0.018, 2, 1.5], ['rg_blackrock', 0.02, 2, 1.3], ['rg_ashtuft', 0.022, 0, 1]], 6: [['rg_ventrock', 0.016, 2, 1]] },
  4: { 3: [['rg_bogtree', 0.03, 2, 1.5], ['rg_shroom', 0.022, 2, 1], ['rg_stump', 0.012, 2, 1], ['rg_reedtuft', 0.05, 0, 1]], 5: [['rg_shroom', 0.03, 2, 1]], 6: [['rg_mossrock', 0.05, 2, 1.2]] } };
const RG_BIG = [null, { k: 'rg_peak', w: 27, d: 18, h: 0 }, { k: 'rg_ruin', w: 25, d: 17, h: 0 }, { k: 'rg_crater', w: 27, d: 18, h: 0 }, { k: 'rg_oldtree', w: 7, d: 5, h: 0 }]; // the one great thing in the middle of each: how many cells it covers
function rgBig(X, ter, sol, towns, props, loot, N, seed) { // each as near the middle of its region as there is room, with three item balls round it, better than most
  const R = islRng(seed ^ 0x62696721); X.big = [];
  X.C.forEach(function (c) { const G = RG_BIG[c.k], hw = (G.w >> 1) + 3, hd = G.d + 3; let at = null;
    const ok = function (cx, cy) { for (let y = cy - hd; y <= cy + 5; y += 1) for (let x = cx - hw; x <= cx + hw; x += 1) { if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) return false; const i = y * N + x, t = ter[i]; if (RG_OF[X.reg[i]] !== c.k || t <= TT.SHAL || t === TT.PATH || t === TT.BRIDGE || t === TT.TOWN || sol[i] === 2) return false; }
      return towns.every(function (T) { return Math.abs(T.cx - cx) > T.rx + hw + 6 || Math.abs(T.cy - cy) > T.ry + hd + 12; }); };
    for (let r = 0; r < 118 && !at; r += 3) for (let k = 0; k < Math.max(1, r); k += 2) { const a = k / Math.max(1, r) * 6.2832 + r, x = Math.round(c.cx + islCos(a) * r), y = Math.round(c.cy + islSin(a) * r); if (ok(x, y)) { at = [x, y]; break; } }
    if (!at) return; const cx = at[0], cy = at[1]; X.big.push({ k: c.k, cx: cx, cy: cy, x: cx * 8 + 4, y: (cy + 1) * 8 });
    for (let y = cy - hd; y <= cy + 5; y++) for (let x = cx - hw; x <= cx + hw; x++) { const i = y * N + x, u = (x - cx) / hw, v = (y - (cy - hd / 2 + 1.5)) / (hd / 2 + 4); if (u * u + v * v > 1.05 + (islHash(x, y, seed + 61) - 0.5) * 0.2) continue; X.reg[i] = c.k; ter[i] = c.k === 2 ? TT.SAND : c.k === 4 ? TT.FOREST : TT.ROCK; if (sol[i] === 1) sol[i] = 0; } // (its own ground round it)
    for (let y = cy - G.d + 1; y <= cy; y++) for (let x = cx - (G.w >> 1); x <= cx + (G.w >> 1); x++) { const u = (x - cx) / (G.w / 2 + 0.2), v = (y - (cy - (G.d - 1) / 2)) / (G.d / 2 + 0.2); if (c.k === 2 || u * u + v * v <= 1) sol[y * N + x] = 2; } // (a pyramid is square, the others are round)
    props.push({ x: cx * 8 + 4, y: (cy + 1) * 8, k: G.k, s: 1, sol: true, tall: true, big: c.k, bd: G.d * 8, w: G.w * 8 });
    for (let k = 0; k < 3; k++) { const a = 1.5708 + (k - 1) * 1.15; loot.push({ x: cx * 8 + 4 + islCos(a) * (hw * 8 + 2), y: (cy - (G.d >> 1)) * 8 + islSin(a) * ((G.d >> 1) * 8 + 34), tier: k === 1 || R() < 0.4 ? 2 : 1, town: -1, kind: 'lm' }); } }); }
function rgNear(X, props, cx, cy) { return X.big.some(function (b) { const G = RG_BIG[b.k]; return Math.abs(b.cx - cx) < (G.w >> 1) + 3 && cy - b.cy < 4 && b.cy - cy < G.d + 2; }); } // (nothing grows against it)
function rgKinds(X, props, towns, N) { // at the end: the green country's trees, rocks and tufts give way to each region's own; roofs and lamps in the snow carry some
  for (let i = 0; i < props.length; i++) { const p = props[i], cx = clamp(Math.floor(p.x / 8), 0, N - 1), cy = clamp(Math.floor(p.y / 8) - 1, 0, N - 1), k = RG_OF[X.reg[cy * N + cx]]; if (!k) continue;
    if (p.k === 'hg_tree') p.k = k === 3 && islInTown(towns, cx, cy) ? RG_TREE[2] : RG_TREE[k]; else if (p.k === 'hg_rock') p.k = RG_ROCK[k]; else if (p.k === 'hg_tuft') p.k = RG_TUFT[k]; else if (k === 1 && (p.k === 'bld' || /^(tw|cp)_/.test(p.k))) p.sn = 1; } } // (a town by the volcano plants palms)
// ----- asking the map -----
function rgAt(M, x, y) { const cx = Math.floor(x / 8), cy = Math.floor(y / 8); return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? 0 : RG_OF[M.reg[cy * ISL_N + cx]]; } // which region (x, y) lies in (0: none)
function rgKindAt(M, x, y) { const cx = Math.floor(x / 8), cy = Math.floor(y / 8); return cx < 0 || cy < 0 || cx >= ISL_N || cy >= ISL_N ? 0 : M.reg[cy * ISL_N + cx]; } // (and lava and ice told apart)
function rgPatch(M, i, bx, by) { // is texel (bx, by), on cell i of a region, one of the patches of green left near its edge?
  const e = M.rgd[i]; if (e > 11) return false; const fs = GRD.fs, v = 0.5 + 0.27 * fs(bx * 0.21 + 2.1 * fs(by * 0.113 + 1.3)) + 0.23 * fs(by * 0.27 + 1.9 * fs(bx * 0.137)) + (islHash(bx, by, 63) - 0.5) * 0.16; return v > (e - 0.5) / 9.5; }
function rgTexCode(M, i, bx, by) { const t = M.ter[i], r = M.reg[i]; return !r || (r < 5 && M.rgd[i] <= 11 && rgPatch(M, i, bx, by)) ? (r === 2 && t === TT.SAND ? TT.GRASS : t) : r * 10 + t; } // what the painter is told lies under a texel: the terrain, and ten times the region
// ----- the colours: a ramp (dark to light, as GRD's) for each region's grounds -----
const RG_RAMP = {
  13: ['#7d9ccb', '#9fbbe0', '#bfd5ee', '#dbe9f7', '#eff6fd', '#ffffff'], 14: ['#2c5360', '#3f7078', '#66969d', '#98c0c6', '#cbe3ea', '#f6fcff'], 15: ['#6f8dbc', '#8facd3', '#afc8e4', '#cbdef1', '#e4eff9', '#fafdff'],
  16: ['#38435a', '#525f78', '#717f96', '#96a5b9', '#c9d7e6', '#f6fbff'], 17: ['#6f6d7c', '#8a8997', '#a6a6b3', '#bebfca', '#d5d7df', '#eceef3'], 12: ['#66707f', '#838e9c', '#a3adb9', '#bfc8d2', '#dae2ea', '#f2f7fb'], 66: ['#3f7db4', '#5f9fd0', '#86c0e6', '#aadaf3', '#d0eefb', '#f6feff'],
  22: ['#a06a38', '#c18a4e', '#dba966', '#ecc081', '#f7d8a3', '#fff0cf'], 23: ['#7d6a33', '#988443', '#b39d56', '#c9b76c', '#deca86', '#f0e2a8'], 24: ['#5a4420', '#7a6030', '#9c8040', '#c0a252', '#dfc673', '#f8e8a6'], 25: ['#24553a', '#2f6d45', '#41894f', '#5ba65b', '#7fc366', '#abdc7e'],
  26: ['#5a2c22', '#7c402e', '#9f583b', '#be734b', '#d79462', '#efb888'], 27: ['#744627', '#965e39', '#b3784c', '#c98f61', '#dcaa7c', '#eec89d'],
  33: ['#1f1a20', '#302930', '#433a40', '#564b4f', '#6b5e5f', '#877878'], 32: ['#1a181f', '#29262f', '#393540', '#4a4551', '#5f5966', '#7e7785'], 34: ['#2b1917', '#4a2920', '#6e3d28', '#955a33', '#bd7f47', '#e3ab66'], 35: ['#1a1519', '#282026', '#382d33', '#493c41', '#5c4d50', '#776667'],
  36: ['#121017', '#1f1c25', '#2f2b36', '#413c49', '#57515f', '#787181'], 37: ['#3d3236', '#534549', '#6b5a5d', '#827073', '#9a8889', '#b5a5a4'], 56: ['#5c0f0b', '#a5270f', '#e0500e', '#fa861c', '#ffc044', '#fff3ac'],
  41: ['#16302f', '#20413d', '#2d564c', '#3f6e5b', '#5b8c70', '#8db894'], 42: ['#38291d', '#4d3a29', '#645038', '#7b6549', '#947e60', '#b29e7e'], 43: ['#26392a', '#354c33', '#48613c', '#5f7a48', '#7d955b', '#a3b678'], 44: ['#22301e', '#334428', '#4b5e33', '#6a7c42', '#929f5b', '#c0c783'],
  45: ['#1f2c22', '#2c3c2a', '#3c4f33', '#50653f', '#6b804f', '#8f9f69'], 46: ['#323a34', '#48524a', '#616c5f', '#7c8875', '#9ba68e', '#c0c8ab'], 47: ['#46341f', '#5e482e', '#78603f', '#907652', '#a98f69', '#c5ae88'] };
const RG_LAND = 0.47; // about how much of an island they cover together (the Pokédex reckons with it)
const RG_CL = { 32: 1, 33: 1, 35: 1, 22: 1 }; // (what is bare ground there and grass or the like at home; the rest is as in GRD's CL)
function rgMini(g, M) { M.rgb.forEach(function (b) { const G = RG_BIG[b.k], x = b.cx / 2, y = (b.cy - G.d / 2) / 2, w = G.w / 4, h = G.d / 4, el = function (r, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w * r, h * r, 0, 0, 6.2832); g.fill(); }; // the great thing in the middle of each, on the minimap
  if (b.k === 1) { el(1, '#5b6a86'); el(0.72, '#dfeaf6'); el(0.4, '#ffffff'); } else if (b.k === 3) { el(1, '#1d1a21'); el(0.72, '#3a2f36'); el(0.4, '#ff8a24'); } else if (b.k === 4) { el(1.6, '#2d4a24'); el(1.1, '#4c7434'); } else for (let i = 0; i < 4; i++) { const q = 1 - i * 0.24; g.fillStyle = ['#8a5a34', '#b98350', '#d9a86c', '#f4d49a'][i]; g.fillRect(x - w * q, y - h * q, w * 2 * q, h * 2 * q); } }); }

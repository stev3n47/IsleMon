// Who lives in a region, in figures (since 2.40.0): how much of what comes is of its own generation, place by place and over the whole land.
//
//   node tools/humanbots/homes.js [region, all of them] [how many islands, 12] [-v: who comes most often in each place]
//
// A place's figure is what brWildPick draws there at the middle of the island. "met" is the land itself: every wild Pokémon of so many islands as a match begins, and again once
// they have grown (at level 20 and 35). "first": the long grass and the lawns at the rim, where a journey begins. docs/GAME.md has the numbers.
'use strict';
const g = require('../../tests/load.js').load(process.env.PAGE), args = process.argv.slice(2), V = args.indexOf('-v') >= 0, A = args.filter(function (a) { return a !== '-v'; }), n = +(A.find(function (a) { return /^\d+$/.test(a); }) || 12), who = A.find(function (a) { return !/^\d+$/.test(a); });
g.run(`globalThis.HM = { mix: function (P, s) { brMix = brMixOf(s, P); }, own: function (P, d) { const q = MP_GEN[P.gen], b = brBase(d); return d >= q[0] && d <= q[1] || b >= q[0] && b <= q[1]; },
  place: function (P, h, tier, k) { const o = {}; let a = 0; for (let i = 0; i < k; i++) { const d = brWildPick(h, tier); o[d] = (o[d] || 0) + 1; if (HM.own(P, d)) a++; } return [a / k, o]; },
  met: function (P, s, L) { brRuleQ = Object.assign({}, brRuleQ, { map: P.id }); brSeedQ = s; BR = null; brStart(); const B = BR, w = B.wilds.filter(function (o) { return !o.raid; }); let a = 0; const D = {}; w.forEach(function (o) { const d = L ? brWildKind(brBase(o.dex), L) : o.dex; D[d] = (D[d] || 0) + 1; if (HM.own(P, d)) a++; }); return [a, w.length, D]; } }`);
g.run('MP').forEach(function (P) {
  if (!P.id || (who && P.id !== who)) return; const H = g.run('Object.keys(Object.assign({}, BR_HAB, MP_HAB))'), at = {}, top = {}; H.forEach(function (h) { at[h] = 0; top[h] = {}; }); let first = 0;
  for (let s = 1; s <= n; s++) { g.ctx.HM.mix(P, s * 7919); H.forEach(function (h) { const r = g.ctx.HM.place(P, h, 1, 600); at[h] += r[0] / n; for (const d in r[1]) top[h][d] = (top[h][d] || 0) + r[1][d] / 600 / n; }); first += (g.ctx.HM.place(P, 'tall', 0, 600)[0] + g.ctx.HM.place(P, 'grass', 0, 600)[0]) / 2 / n; }
  const has = {}; P.lands.forEach(function (L) { const k = g.run('mpLandK')(L); if (k) has[g.run('RG_K')[k]] = 1; }); P.caves.forEach(function (c) { has[c.hab] = 1; }); ['tall', 'forest', 'grass', 'rock', 'shore', 'water', 'rodsea', 'rodlake', 'rodcave', 'tree'].forEach(function (h) { has[h] = 1; });
  let a = 0, b = 0; const kinds = {}; for (let s = 1; s <= Math.min(n, 6); s++) { const r = g.ctx.HM.met(P, s * 7919, 0); a += r[0]; b += r[1]; for (const d in r[2]) kinds[d] = 1; }
  console.log(P.n.padEnd(7) + ' met ' + Math.round(a / b * 100) + '%  first ' + Math.round(first * 100) + '%  ' + Object.keys(kinds).length + ' kinds  | ' + H.filter(function (h) { return has[h]; }).map(function (h) { return h + ' ' + Math.round(at[h] * 100); }).join(', '));
  if (V) H.forEach(function (h) { if (has[h]) console.log('    ' + h.padEnd(9), Object.keys(top[h]).sort(function (x, y) { return top[h][y] - top[h][x]; }).slice(0, 14).map(function (d) { return g.run('BYDEX[' + d + '].name') + ' ' + (top[h][d] * 100).toFixed(1); }).join(', ')); });
});

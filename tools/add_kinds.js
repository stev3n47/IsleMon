// Gives kinds of Pokémon that are new to the island their level-up moves, their TMs and their weight (js/royale/items.js, between the BR_MOVES markers).
//
//   npm install --no-save @pkmn/dex        (MIT: the main games' data, as Pokémon Showdown keeps it)
//   node tools/add_kinds.js                every kind that lives on the island (BR_HAB), or grows from one that does, and has no moves yet
//   node tools/add_kinds.js 170 171        these, again
//
// The same rules as in build_br_moves.py, which made the tables: a kind takes the level-up moves of one generation, of those it is in the one that teaches it the most moves this game has;
// what an evolved form can only relearn (level 1) is left out, and what it learns by evolving (level 0) comes at the level it evolves at. It learns a TM's move if any game from
// Sun and Moon back to Black and White, or Sword and Shield or Scarlet and Violet, teaches it that by machine or tutor. MORE fills the longest waits, each checked against the data.
// Since 2.23.0, for those that only bite on a rod.
'use strict';
const fs = require('fs'), path = require('path'), { Dex } = require(process.env.PKDEX || '@pkmn/dex'), ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'js/royale/items.js');
const g = require('../tests/load.js').load(), J = function (s) { return JSON.parse(g.run('JSON.stringify(' + s + ')')); }, norm = function (s) { return s.toLowerCase().replace(/[^a-z0-9]/g, ''); };
const pw = J('MOVES.map(function (m) { return m ? m.p : 0; })'), names = J('MOVES.map(function (m) { return m && m.n; })'), ix = {}; names.forEach(function (n, i) { if (n) ix[norm(n)] = i; });
const EVO = J('BR_EVO'), pre = {}; Object.keys(EVO).forEach(function (f) { EVO[f].forEach(function (e) { pre[e[0]] = [+f, typeof e[1] === 'number' ? e[1] : e[2] || 36]; }); });
const MORE = { // [kind]: what later or earlier games teach it, where it would wait too long or have nothing strong of its own type
  287: [[14, 'Headbutt']], 299: [[18, 'Rock Blast']], 599: [[1, 'Thunder Shock'], [12, 'Charge Beam'], [24, 'Discharge']], 621: [[10, 'Dragon Tail'], [15, 'Metal Claw']], 739: [[13, 'Pursuit']], 173: [[16, 'Magical Leaf']]
};
let src = fs.readFileSync(OUT, 'utf8'); const grab = function (n) { const m = src.match(new RegExp('const ' + n + ' = (.*?);( //.*)?\\n')); return [JSON.parse(m[1]), m]; };
(async function () {
  const [L, mL] = grab('BR_LEARN'), [T, mT] = grab('BR_TMS'), [K, mK] = grab('BR_KG_N'), all = J('(function () { const S = {}, add = function (d) { if (S[d] || !BYDEX[d]) return; S[d] = 1; (BR_EVO[d] || []).forEach(function (e) { add(e[0]); }); }; for (const h in BR_HAB) BR_HAB[h].forEach(function (e) { add(e[0]); }); return Object.keys(S).map(Number); })()'), arg = process.argv.slice(2).map(Number), todo = (arg.length ? arg : all.filter(function (d) { return d > 151 && !L[d]; })).sort(function (a, b) { return a - b; });
  for (const d of todo) {
    const S = Dex.species.all().find(function (s) { return s.num === d && !s.forme; }), R = (await Dex.learnsets.get(S.id)).learnset, by = {}, tm = {}, at = {};
    for (const m in R) { const i = ix[m]; if (i === undefined) continue; R[m].forEach(function (c) { const q = c.match(/^(\d)([LMT])(\d*)/); if (!q || +q[1] < 5) return; if (q[2] === 'L') { (by[q[1]] = by[q[1]] || []).push([+q[3], i]); (at[i] = at[i] || []).push(+q[3]); } else tm[i] = 1; }); }
    const gen = Object.keys(by).sort(function (a, b) { return new Set(by[b].map(function (e) { return e[1]; })).size - new Set(by[a].map(function (e) { return e[1]; })).size || b - a; })[0], got = {};
    (by[gen] || []).forEach(function (e) { let lv = e[0]; if (lv === 0) lv = pre[d] ? pre[d][1] : 1; else if (lv === 1 && (pre[d] || pw[e[1]] >= 80)) return; /* (none starts with a Hydro Pump) */ if (!(got[e[1]] <= lv)) got[e[1]] = lv; });
    (MORE[d] || []).forEach(function (e) { const i = ix[norm(e[1])]; if (i === undefined || !(at[i] || []).includes(e[0])) throw new Error(S.name + ' does not learn ' + e[1] + ' at ' + e[0]); got[i] = e[0]; });
    L[d] = Object.keys(got).map(function (i) { return [got[i], +i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).reduce(function (a, e) { return a.concat(e); }, []); K[d] = S.weightkg;
    T.forEach(function (t) { let v = BigInt('0x' + t[2]); const bit = 1n << BigInt(d - 1); v = tm[t[1]] ? v | bit : v & ~bit; t[2] = v.toString(16); });
    console.log(String(d).padStart(4), S.name.padEnd(12), 'gen ' + gen, L[d].reduce(function (a, v, i) { return i % 2 ? a + v[0] : a + (i ? ', ' : '') + v + ' '; }, '').replace(/(\d+) undefined/g, '$1'), '|', L[d].filter(function (v, i) { return i % 2; }).map(function (i) { return names[i]; }).join(', '));
  }
  const line = function (m, n, v) { src = src.replace(m[0], function () { return 'const ' + n + ' = ' + JSON.stringify(v) + ';' + (m[2] || '') + '\n'; }); }; line(mL, 'BR_LEARN', L); line(mT, 'BR_TMS', T); line(mK, 'BR_KG_N', K); if (todo.length) fs.writeFileSync(OUT, src); console.log(todo.length + ' kinds');
})();

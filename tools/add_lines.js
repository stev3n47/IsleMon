// Gives kinds that are new to the game their evolutions (BR_EVO in js/royale/items.js) and their abilities (AB_LATE in js/royale/ability.js), between the LATE markers.
//
//   npm install --no-save @pkmn/dex        (MIT: the main games' data, as Pokémon Showdown keeps it)
//   node tools/add_lines.js                writes both, for every kind that has moves (BR_LEARN) and is in neither table's older part; then
//   node tools/add_kinds.js 162 164 ...    again for those that evolve from another (it prints the numbers): what they can only relearn goes, now that the game knows where they come from
//
// The rules the older part was made by. By level: at that level, but a first evolution at 48 or later comes 10 levels sooner (Larvesta, Deino, Dreepy). By stone: with that stone (the game
// has no Dusk and Dawn Stone: Moon and Shiny). By trade, with an item or without: with a Link Cable. By a move it has to know: at the level it learns it. The rest is in HAND. Where a line parts, one way
// comes by level and the others with a stone, so that it is up to you (as Eevee, Poliwhirl and Kirlia have it).
// An ability: the first of its own that the game has, by its name or by what it does (SAME: called what the main games call it, doing what one here does). Since 2.40.0.
'use strict';
const fs = require('fs'), path = require('path'), { Dex } = require(process.env.PKDEX || '@pkmn/dex'), ROOT = path.join(__dirname, '..'), ITEMS = path.join(ROOT, 'js/royale/items.js'), ABIL = path.join(ROOT, 'js/royale/ability.js');
const g = require('../tests/load.js').load(), J = function (s) { return JSON.parse(g.run('JSON.stringify(' + s + ')')); };
const STONE = { 'Fire Stone': 'fire', 'Water Stone': 'water', 'Thunder Stone': 'thunder', 'Leaf Stone': 'leaf', 'Moon Stone': 'moon', 'Dusk Stone': 'moon', 'Sun Stone': 'sun', 'Ice Stone': 'ice', 'Shiny Stone': 'shiny', 'Dawn Stone': 'shiny' };
const HAND = { // [into, how, the level without it]
  172: [[25, 15]], 173: [[35, 15]], 174: [[39, 15]], 298: [[183, 15]], 406: [[315, 15]], 433: [[358, 20]], 440: [[113, 25]], 446: [[143, 30]], // friendship: babies early
  527: [[528, 25]], 541: [[542, 30]], 427: [[428, 28]], // ... and the others like Riolu
  236: [[237, 20], [106, 'fire'], [107, 'thunder']], 265: [[266, 7], [268, 'moon']], 290: [[291, 20], [292, 'moon']], 412: [[413, 20], [414, 'sun']], // where a line parts
  840: [[841, 'fire'], [842, 'leaf'], [1011, 'sun']], 1011: [[1019, 48]], 854: [[855, 'moon']], 1012: [[1013, 'leaf']], 868: [[869, 'shiny']], 884: [[1018, 'cable', 50]], // tart, sweet and syrupy apples, teapots, a Sweet, an alloy
  217: [[901, 'moon', 45]], 234: [[899, 36]], 299: [[476, 'thunder']], 600: [[601, 46]], 519: [[521, 32]], 928: [[930, 35]] // a full moon; psychic charges; a magnetic field as Magneton's; Klang; and Pidove and Smoliv, whose middle form nobody has drawn yet
};
const SAME = { // [what the main games call it]: the one here that does it
  Truant: 'regen', 'Wonder Guard': 'veil', 'Pure Power': 'huge', 'Toxic Boost': 'guts', Forecast: 'protean', 'Honey Gather': 'pick', 'Flower Gift': 'chloro', Unburden: 'run', Mummy: 'cursed', 'Wandering Spirit': 'cursed', 'Perish Body': 'cursed', Symbiosis: 'healer', Hospitality: 'healer',
  'Fur Coat': 'filter', Fluffy: 'filter', 'Sweet Veil': 'focus', Comatose: 'focus', Unaware: 'focus', Contrary: 'bounce', 'Good as Gold': 'bounce', Magician: 'pick', Dancer: 'boost', Schooling: 'multi', 'Shields Down': 'multi', 'Leaf Guard': 'chloro', 'Queenly Majesty': 'press', Receiver: 'lord',
  Steelworker: 'adapt', 'Gulp Missile': 'rough', 'Ice Face': 'veil', 'Hunger Switch': 'protean', Stalwart: 'mold', Stakeout: 'sniper', 'Well-Baked Body': 'ffire', Harvest: 'glut',
  'Turboblaze': 'mold', 'Teravolt': 'mold', 'Fairy Aura': 'adapt', 'Dark Aura': 'adapt', 'Aura Break': 'mold', 'Electric Surge': 'adapt', 'Psychic Surge': 'adapt', 'Grassy Surge': 'adapt', 'Misty Surge': 'adapt', 'Full Metal Body': 'focus', 'Shadow Shield': 'multi', 'Prism Armor': 'filter', 'Intrepid Sword': 'claws', 'Dauntless Shield': 'stance',
  'Chilling Neigh': 'moxie', 'Grim Neigh': 'moxie', 'Orichalcum Pulse': 'drought', Protosynthesis: 'chloro', 'Quark Drive': 'boost', 'Tera Shift': 'multi', Prankster: 'run', Defiant: 'guts', 'Beads of Ruin': 'adapt'
};
const PICK = { 566: 'Tough Claws', 567: 'Tough Claws', 759: 'Fluffy', 831: 'Fluffy', 874: 'Sturdy', 645: 'Sheer Force' }; // (Archeops' own would only make it weaker; Stonjourner's needs others beside it)
const LEG = [380, 381, 481, 483, 484, 488, 641, 642, 643, 644, 645, 646, 716, 717, 718, 785, 786, 787, 788, 791, 792, 800, 888, 889, 890, 896, 897, 1004, 1005, 1007, 1009, 1017, 1024]; // the legendaries of the regions: no moves by level, but an ability once they are yours
const between = function (file, a, b, text) { let s = fs.readFileSync(file, 'utf8'); const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < i) throw new Error(file + ' has no ' + a); s = s.slice(0, i + a.length) + text + s.slice(j); fs.writeFileSync(file, s); };
const old = function (file, a, b) { const s = fs.readFileSync(file, 'utf8'); return s.slice(s.indexOf(a) + a.length, s.indexOf(b)); };
(async function () {
  const S = {}; Dex.species.all().forEach(function (s) { if (s.num > 0 && !S[s.num] && !s.forme) S[s.num] = s; });
  const EVO = J('BR_EVO'), has = new Set(J('MONS.map(function (m) { return m.dex; })')), L = J('Object.keys(BR_LEARN).map(Number)').sort(function (a, b) { return a - b; });
  { const was = Function('return {' + old(ITEMS, '/* LATE */', '/* /LATE */').replace(/^,/, '') + '}')(); Object.keys(was).forEach(function (d) { delete EVO[d]; }); } // (what this script wrote before is worked out again)
  const rows = [], again = []; for (const d of L) {
    if (EVO[d]) continue; const s = S[d]; let E = HAND[d]; if (!E) { E = []; for (const n of s.evos || []) {
      const t = Dex.species.get(n); if (t.forme || !has.has(t.num) || t.num === 900 || d === 0) continue; if (E.some(function (e) { return e[0] === t.num; })) continue; let how;
      if (!t.evoType) how = t.evoLevel >= 48 && !s.prevo ? t.evoLevel - 10 : t.evoLevel; else if (t.evoType === 'trade') how = 'cable'; else if (t.evoType === 'useItem') how = STONE[t.evoItem];
      else if (t.evoType === 'levelMove') { const R = (await Dex.learnsets.get(s.id)).learnset[Dex.moves.get(t.evoMove).id] || []; how = Math.max.apply(null, R.map(function (c) { const q = c.match(/^\dL(\d+)/); return q ? +q[1] : 0; })); }
      if (!how) throw new Error(s.name + ' -> ' + t.name + ': ' + t.evoType + ' ' + (t.evoItem || t.evoCondition || '')); E.push([t.num, how]); } }
    E = E.filter(function (e) { if (!has.has(e[0])) throw new Error('no picture of ' + e[0]); return true; }); if (!E.length) continue; rows.push(d + ': [' + E.map(function (e) { return '[' + e.map(function (v) { return typeof v === 'string' ? '\'' + v + '\'' : v; }).join(', ') + ']'; }).join(', ') + ']'); E.forEach(function (e) { again.push(e[0]); }); }
  const lines = []; for (let i = 0; i < rows.length; i += 22) lines.push('\n  ' + rows.slice(i, i + 22).join(', ')); between(ITEMS, '/* LATE */', '/* /LATE */', ',' + lines.join(',') + ' '); console.log(rows.length + ' that evolve');
  // ----- abilities -----
  const AB = J('AB'), OF = J('AB_OF'), late = Function('return {' + old(ABIL, '/* LATE */', '/* /LATE */') + '}')(), was = {}; Object.keys(late).forEach(function (w) { late[w].split(' ').forEach(function (d) { was[d] = 1; }); }); const key = {}; for (const k in AB) key[AB[k][0]] = [k, k]; for (const d in OF) if (!was[d] && !key[OF[d].n]) key[OF[d].n] = [OF[d].k, OF[d].k + '|' + OF[d].n]; for (const n in SAME) if (!key[n]) key[n] = [SAME[n], SAME[n] + '|' + n];
  const by = {}; L.concat(LEG.filter(function (d) { return L.indexOf(d) < 0; })).forEach(function (d) { if (OF[d] && !was[d]) return; const A = S[d].abilities, q = PICK[d] ? [PICK[d]] : [A[0], A[1], A.H].filter(Boolean), n = q.find(function (n) { return key[n]; }); if (!n) throw new Error(S[d].name + ' has only ' + q.join(', ')); (by[key[n][1]] = by[key[n][1]] || []).push(d); });
  const ks = Object.keys(by), out = []; let row = ''; ks.forEach(function (k, i) { const t = (/^\w+$/.test(k) ? k : '\'' + k + '\'') + ': \'' + by[k].join(' ') + '\'' + (i < ks.length - 1 ? ',' : ''); if (row.length + t.length > 330) { out.push(row); row = ''; } row += ' ' + t; }); out.push(row); between(ABIL, '/* LATE */', '/* /LATE */', '\n ' + out.join('\n ') + '\n');
  console.log(Object.keys(by).reduce(function (a, k) { return a + by[k].length; }, 0) + ' abilities'); if (process.argv.indexOf('-v') > 0) ks.forEach(function (k) { console.log(k.padEnd(24), by[k].map(function (d) { return S[d].name; }).join(', ')); });
  const old0 = new Set(J('Array.from(LG_OLDER)')); console.log('node tools/add_kinds.js ' + Array.from(new Set(again)).filter(function (d) { return !old0.has(d); }).sort(function (a, b) { return a - b; }).join(' '));
})();

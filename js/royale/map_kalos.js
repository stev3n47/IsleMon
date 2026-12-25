'use strict';
// Royale: the map of Kalos. The form is in maps.js.
mpAdd({ id: 'kalos', gen: 6, n: 'Kalos', say: 'A star of land in three parts, with the great city in the middle of it.', c: '#ff9ac0', s: 1606, rough: 38,
  land: [[50, 49, 29], [24, 28, 34, 32, 8], [54, 30, 60, 13, 8], [62, 44, 84, 27, 10], [60, 58, 83, 77, 10], [49, 66, 53, 86, 9], [36, 60, 19, 76, 9], [30, 56, 13, 58, 6], [16, 34, 6]],
  sea: [[4, 46, 19, 46, 4], [45, 36, 40, 26, 1.8], [40, 26, 43, 0, 2.6], [44, 46, 38, 62, 1.7], [38, 62, 32, 88, 2.2], [62, 36, 70, 26, 1.6], [70, 26, 72, 10, 3], [62, 50, 76, 50, 1.6], [76, 50, 100, 54, 2.6]], isle: [[8, 36, 2.6]],
  peaks: [[80, 24, 90, 32, 4.4], [86, 70, 90, 80, 3.6], [18, 82, 3], [72, 60, 3]], woods: [[55, 76, 4.5], [80, 66, 4.5], [40, 47, 3], [24, 46, 4], [52, 16, 3]],
  towns: [
    { n: 'Lumiose City', x: 53, y: 41, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#5a7a9a', '#8a94a8', '#6a8ab0', '#c8a05a'], '#f6f2ea', 'prw', { two: 0.8, lm: mpLm('tower', 'PRISM TOWER', 'Prism Tower', '#5ab0d8', '#e8eef4', 4) }) },
    { n: 'Vaniville Town', x: 52, y: 88, th: mpTh(0, 1, 'fountain', 'fs', ['#c86a4a', '#b05a42', '#d88a5a'], '#f4ead8', 'rwp', {}) },
    { n: 'Santalune City', x: 55, y: 68, gym: 1, th: mpTh(1, 1, 'fountain', 'fh', ['#d08a4a', '#c06a4a', '#8aa05a'], '#f2e8d2', 'yrw', { lm: mpLm('school', 'SCHOOL', 'Trainers’ School', '#a86a4a', '#f2e6d0', 2) }) },
    { n: 'Camphrier Town', x: 35, y: 55, th: mpTh(0, 2, 'garden', 'fs', ['#8a6a5a', '#7a7a6a', '#9a8a6a'], '#e6dcc8', 'vy', { lm: mpLm('mansion', 'SHABBOU', 'Shabboneau Castle', '#6a7a8a', '#dcd6c8', 2) }) },
    { n: 'Ambrette Town', x: 17, y: 77, th: mpTh(0, 1, 'none', 'fb', ['#d8a05a', '#c8804a', '#8ab0b8'], '#f4e8cc', 'yn', { rocks: 1, lm: mpLm('museum', 'AQUARIUM', 'Aquarium', '#4a9ab8', '#eaf2f4') }) },
    { n: 'Cyllage City', x: 12, y: 58, gym: 1, th: mpTh(1, 1, 'statue', 'fs', ['#8a7a6a', '#a08a6a', '#b06a4a'], '#e6dac4', 'nw', { rocks: 1 }) },
    { n: 'Shalour City', x: 16, y: 34, gym: 1, th: mpTh(1, 2, 'statue', 'fs', ['#5a7ab0', '#7a8aa0', '#4a6a8a'], '#eae8e2', 'bw', { lm: mpLm('tower', 'MASTERY', 'Tower of Mastery', '#5a6a9a', '#eee8d8', 4) }) },
    { n: 'Coumarine City', x: 32, y: 27, gym: 1, th: mpTh(1, 5, 'garden', 'fw', ['#5ab09a', '#7ac0a8', '#e0b05a'], '#f4f6ee', 'yrb', { water: 'harbor' }) },
    { n: 'Laverre City', x: 60, y: 15, gym: 1, th: mpTh(1, 0, 'tree', 'fb', ['#a05a9a', '#8a5aa0', '#c07ab0'], '#eee0ea', 'pv', { water: 'pond' }) },
    { n: 'Anistar City', x: 85, y: 34, gym: 1, th: mpTh(1, 3, 'tablet', 'fs', ['#7a6ab0', '#5a7ac0', '#a08ac8'], '#ecebf4', 'vb', { rocks: 1 }) },
    { n: 'Snowbelle City', x: 82, y: 78, gym: 1, th: mpTh(1, 2, 'tree', 'fs', ['#6a7a9a', '#8a9ab8', '#a86a5a'], '#eef2f8', 'bw', {}) }],
  spots: [
    { n: 'Connecting Cave', k: 'ruins', x: 25, y: 47, cave: { look: 0, up: 0, hab: 'moon', star: [703, 715, 681], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Terminus Cave', k: 'ruins', x: 84, y: 62, cave: { look: 1, up: 1, hab: 'tunnel', star: [697, 681, 706], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Victory Road', k: 'ruins', x: 92, y: 84, cave: { look: 2, up: 2, hab: 'victory', star: [715, 706, 681], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Glittering Cave', k: 'ruins', x: 27, y: 68, cave: { look: 3, up: 1, hab: 'cerulean', star: [703, 697, 699], trove: { ultra: 4, full: 1, candy: 2 } } },
    { n: 'Poké Ball Factory', k: 'hall', x: 52, y: 25, hall: ['FACTORY', '#c84a4a'] }, { n: 'Power Plant', k: 'hall', x: 72, y: 38, hall: ['POWER', '#c8a02a'] }, { n: 'Santalune Forest', k: 'camp', x: 52, y: 78 }, { n: 'Frost Cavern', k: 'camp', x: 88, y: 20 },
    { n: 'Pokémon Village', k: 'camp', x: 70, y: 70 }, { n: 'Azure Bay', k: 'dock', x: 8, y: 38 }, { n: 'Couriway Falls', k: 'dock', x: 74, y: 56 }],
  lands: [{ k: 1, n: 'Frost Cavern', x: 84, y: 22, r: 11, also: [{ n: 'Snowbelle Woods', x: 83, y: 76, r: 10 }] }, { k: 2, n: 'Lumiose Badlands', x: 69, y: 38, r: 7.5 }, { k: 4, n: 'Laverre Swamp', x: 58, y: 17, r: 10.5 }, { want: 9, n: 'Rivière Walk', x: 36, y: 45, r: 8.5 }],
  wild: { own: 0.7, add: {
    tall: [[659, 7], [664, 5], [669, 3.5], [667, 3], [672, 3], [677, 2.5], [674, 2], [676, 2], [702, 1.5], [682, 1], [684, 1], [707, 0.4], [696, 0.2]], forest: [[664, 6], [659, 3], [672, 3], [674, 3], [677, 3], [710, 3], [682, 2.5], [684, 2.5], [702, 2]], grass: [[659, 6], [667, 4], [676, 3], [677, 3], [669, 3], [702, 2], [682, 1.5], [684, 1.5], [707, 1]], rock: [[659, 4], [674, 3.5], [701, 3], [667, 2], [686, 2], [703, 2], [696, 1], [707, 1]], shore: [[686, 5], [688, 5], [692, 4], [690, 3]], water: [[688, 5], [690, 5], [692, 5], [686, 2]],
    snow: [[659, 3], [674, 2], [708, 2], [661, 2], [703, 1.5], [677, 1]], desert: [[659, 5], [667, 3], [674, 2], [701, 2], [696, 1]], swamp: [[710, 3], [690, 3], [664, 3], [686, 2], [669, 2], [682, 1.5], [684, 1.5]], flowers: [[669, 7], [664, 5], [672, 3], [684, 2], [682, 2], [702, 2]], autumn: [[710, 4], [672, 3], [677, 2]], moon: [[714, 4], [659, 3], [703, 2.5], [707, 1.5]], tunnel: [[714, 4], [703, 2], [659, 2], [696, 1], [704, 1]], victory: [[714, 4], [679, 3], [686, 3], [704, 2], [701, 1]], cerulean: [[703, 5], [707, 2], [698, 0.8], [696, 0.8]],
    rodsea: [[686, 2], [656, 0.6]], rodlake: [[690, 3], [688, 2], [692, 2], [704, 1.5], [656, 0.6]], rodswamp: [[704, 3], [692, 2], [686, 1]], rodice: [[688, 2], [692, 2], [690, 2], [712, 1]], rodcave: [[704, 3], [688, 2], [690, 2]], tree: [[664, 4], [702, 3], [710, 2], [684, 1.5], [682, 1.5]] } },
  start: [[650], [653], [656], [679, 704, 674, 702, 707, 684, 677]],
  raids: [716, 717, 718],
  roam: [144, 145, 146],
  roads: [['Vaniville Town', 'Santalune Forest'], ['Santalune Forest', 'Santalune City'], ['Santalune City', 'Lumiose City'], ['Lumiose City', 'Camphrier Town'], ['Lumiose City', 'Coumarine City'], ['Lumiose City', 'Power Plant'], ['Snowbelle City', 'Terminus Cave'], ['Snowbelle City', 'Santalune City'], ['Shalour City', 'Azure Bay', 'bar']] });

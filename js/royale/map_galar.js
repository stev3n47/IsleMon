'use strict';
// Royale: the map of Galar. The form is in maps.js.
mpAdd({ id: 'galar', gen: 8, n: 'Galar', say: 'Long and tall: meadows in the south, the Wild Area in the middle, towers in the north.', c: '#c08aff', s: 1808, rough: 36,
  land: [[50, 88, 50, 70, 8.5], [36, 74, 68, 66, 9], [50, 66, 50, 40, 12], [34, 48, 62, 42, 10], [38, 33, 66, 30, 10], [50, 26, 50, 12, 8], [74, 38, 5], [30, 42, 6]],
  sea: [[80, 54, 90, 50, 8], [20, 60, 23, 58, 5], [28, 16, 6], [74, 14, 6], [44, 56, 2.6], [56, 60, 2.4]], isle: [[90, 78, 6], [14, 90, 7]],
  peaks: [[34, 34, 40, 44, 3], [64, 22, 70, 30, 3.6], [50, 32, 3], [12, 90, 3.4]], woods: [[34, 33, 5.5], [44, 86, 4], [92, 80, 4], [60, 84, 3]],
  towns: [
    { n: 'Hammerlocke', x: 51, y: 40, gym: 1, th: mpTh(2, 2, 'statue', 'fs', ['#5a6a8a', '#7a5a5a', '#6a6a7a', '#8a7a6a'], '#dad4ca', 'vn', { rocks: 1, lm: mpLm('mansion', 'THE VAULT', 'Hammerlocke Vault', '#5a5a72', '#ccc6bc', 2) }) },
    { n: 'Postwick', x: 50, y: 89, th: mpTh(0, 0, 'garden', 'fs', ['#a0703c', '#7a8a5a', '#8a5a42'], '#f0e6d0', 'ywp', {}) },
    { n: 'Motostoke', x: 50, y: 70, gym: 1, th: mpTh(2, 4, 'statue', 'fs', ['#a0583c', '#8a4a3a', '#b8703c', '#6a5a52'], '#dcc2a4', 'nr', { lm: mpLm('station', 'STATION', 'Motostoke Station', '#8a4a3a', '#d8b894', 2) }) },
    { n: 'Turffield', x: 31, y: 74, gym: 1, th: mpTh(0, 0, 'tablet', 'fh', ['#5a9a4a', '#7ab05a', '#8a7a4a'], '#efe8d0', 'yw', {}) },
    { n: 'Hulbury', x: 71, y: 65, gym: 1, th: mpTh(1, 3, 'fountain', 'fw', ['#4a8ac0', '#e07a5a', '#5ab0b8'], '#f4f0e4', 'bry', { water: 'harbor', lm: mpLm('tower', 'LIGHTHOUSE', 'Hulbury Lighthouse', '#c84a4a', '#f6f4ee', 4) }) },
    { n: 'Stow-on-Side', x: 31, y: 48, gym: 1, th: mpTh(0, 1, 'tablet', 'fs', ['#b07a4a', '#c8965a', '#8a6a4a'], '#ecd8b4', 'ny', { rocks: 1 }) },
    { n: 'Ballonlea', x: 37, y: 31, gym: 1, th: mpTh(0, 0, 'tree', 'fb', ['#a04a9a', '#5a4ab0', '#c86ab0'], '#e8dcec', 'pvb', {}) },
    { n: 'Circhester', x: 63, y: 28, gym: 1, th: mpTh(1, 1, 'fountain', 'fs', ['#7a8aa8', '#6a7a92', '#a08a6a'], '#eee8da', 'wb', { water: 'pond' }) },
    { n: 'Spikemuth', x: 75, y: 37, gym: 1, th: mpTh(0, 6, 'none', 'fs', ['#3a3a4a', '#5a3a6a', '#4a4a5a'], '#8a8494', 'pv', { road: 'town', lamp: 1 }) },
    { n: 'Wyndon', x: 50, y: 11, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#5a6a9a', '#8a94b0', '#a05a6a', '#6a8ab0'], '#eeece8', 'rwb', { two: 0.7, lm: mpLm('tower', 'ROSE TOWER', 'Rose Tower', '#a04a6a', '#eef0f6', 4) }) }],
  spots: [
    { n: 'Galar Mine', k: 'ruins', x: 40, y: 64, cave: { look: 1, up: 0, hab: 'tunnel', star: [863, 874, 867], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Max Lair', k: 'ruins', x: 13, y: 90, cave: { look: 3, up: 2, hab: 'cerulean', star: [887, 884, 873], trove: { ultra: 4, full: 1, ice: 1 } } },
    { n: 'Warm-Up Tunnel', k: 'ruins', x: 90, y: 75, cave: { look: 0, up: 0, hab: 'moon', star: [874, 880, 881], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Giant’s Cap', k: 'ruins', x: 61, y: 53, cave: { look: 2, up: 2, hab: 'victory', star: [887, 884, 862], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Energy Plant', k: 'hall', x: 63, y: 42, hall: ['POWER', '#c84a6a'] }, { n: 'Battle Tower', k: 'hall', x: 56, y: 22, hall: ['TOWER', '#5a6ab0'] }, { n: 'Slumbering Weald', k: 'camp', x: 42, y: 85 }, { n: 'Glimwood Tangle', k: 'camp', x: 33, y: 38 },
    { n: 'Lake of Outrage', k: 'dock', x: 40, y: 54 }, { n: 'Isle of Armor', k: 'dock', x: 92, y: 82 }, { n: 'Wedgehurst', k: 'camp', x: 58, y: 82 }],
  lands: [{ k: 1, n: 'Crown Tundra', x: 14, y: 90, r: 12, also: [{ n: 'Route 8 Snows', x: 66, y: 25, r: 10 }] }, { k: 2, n: 'Dusty Bowl', x: 53, y: 54, r: 7.5 }, { k: 4, want: 10, n: 'Glimwood Tangle', x: 33, y: 33, r: 9 }, { want: 9, n: 'Turffield Meadows', x: 34, y: 78, r: 8 }],
  wild: { own: 0.75, add: {
    tall: [[819, 7], [831, 5.5], [827, 5], [824, 4.5], [829, 4], [877, 1.5], [840, 1], [859, 1], [868, 1], [848, 1], [876, 0.8], [862, 0.5], [884, 0.2]], forest: [[819, 5], [824, 5], [827, 3], [829, 3], [859, 3], [840, 1.5], [868, 1.5], [877, 1], [876, 1], [862, 0.6], [864, 0.3]], grass: [[831, 8], [819, 5], [827, 4], [829, 3], [824, 3], [877, 1.5], [868, 1.2], [863, 1], [876, 1], [840, 0.8]], rock: [[837, 5], [878, 3], [874, 1.5], [863, 1.2], [852, 1], [862, 1], [867, 0.8], [884, 0.8]], shore: [[833, 6], [845, 5], [852, 5], [871, 4], [846, 2]],
    water: [[846, 7], [833, 5], [845, 4], [871, 3], [882, 0.3], [883, 0.3]], snow: [[878, 3], [875, 2.5], [831, 2], [821, 2], [837, 1], [881, 0.3], [883, 0.3]], desert: [[837, 3], [878, 3], [874, 3], [867, 2], [862, 1], [880, 0.3]], swamp: [[833, 4], [829, 3], [859, 3]], glow: [[859, 6], [755, 3], [868, 3], [854, 2.5], [877, 2], [829, 2], [864, 1]], flowers: [[829, 6], [824, 4], [831, 3], [868, 3], [840, 2], [827, 1]], autumn: [[819, 5], [829, 3], [824, 3], [840, 2]], moon: [[837, 4], [878, 3], [874, 2], [843, 2], [862, 1]],
    tunnel: [[837, 6], [878, 2], [863, 1.5], [874, 1], [850, 1]], victory: [[848, 3], [884, 2], [874, 2], [862, 2], [867, 1.5]], cerulean: [[833, 3], [856, 2], [875, 2], [854, 2], [864, 1.5], [884, 0.8]], rodsea: [[871, 4], [833, 3], [852, 3], [845, 1], [816, 0.5], [882, 0.2]], rodlake: [[846, 3], [845, 1], [852, 1], [816, 0.5]], rodswamp: [[846, 2], [845, 1], [871, 1]], rodice: [[846, 3], [871, 3], [833, 2], [875, 1], [883, 0.4]], rodcave: [[833, 3], [846, 2], [852, 1]], tree: [[819, 7], [840, 3], [824, 3], [868, 1], [810, 1.2]] } },
  raids: [888, 889, 890],
  roam: [896, 897],
  roads: [['Postwick', 'Slumbering Weald'], ['Turffield', 'Max Lair'], ['Hulbury', 'Warm-Up Tunnel'], ['Motostoke', 'Hammerlocke'], ['Stow-on-Side', 'Glimwood Tangle'], ['Glimwood Tangle', 'Ballonlea'], ['Circhester', 'Battle Tower'], ['Battle Tower', 'Wyndon'], ['Postwick', 'Max Lair', 'bar']] });

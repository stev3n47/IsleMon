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
    { n: 'Galar Mine', k: 'ruins', x: 40, y: 64, cave: { look: 1, up: 0, hab: 'tunnel', star: [839, 208, 305], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Max Lair', k: 'ruins', x: 13, y: 90, cave: { look: 3, up: 2, hab: 'cerulean', star: [131, 148, 221], trove: { ultra: 4, full: 1, ice: 1 } } },
    { n: 'Warm-Up Tunnel', k: 'ruins', x: 90, y: 75, cave: { look: 0, up: 0, hab: 'moon', star: [142, 36, 611], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Giant’s Cap', k: 'ruins', x: 61, y: 53, cave: { look: 2, up: 2, hab: 'victory', star: [887, 247, 444, 611], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Energy Plant', k: 'hall', x: 63, y: 42, hall: ['POWER', '#c84a6a'] }, { n: 'Battle Tower', k: 'hall', x: 56, y: 22, hall: ['TOWER', '#5a6ab0'] }, { n: 'Slumbering Weald', k: 'camp', x: 42, y: 85 }, { n: 'Glimwood Tangle', k: 'camp', x: 33, y: 38 },
    { n: 'Lake of Outrage', k: 'dock', x: 40, y: 54 }, { n: 'Isle of Armor', k: 'dock', x: 92, y: 82 }, { n: 'Wedgehurst', k: 'camp', x: 58, y: 82 }],
  lands: [{ k: 1, n: 'Crown Tundra', x: 14, y: 90, r: 12, also: [{ n: 'Route 8 Snows', x: 66, y: 25, r: 10 }] }, { k: 2, n: 'Dusty Bowl', x: 53, y: 54, r: 7.5 }, { k: 4, want: 10, n: 'Glimwood Tangle', x: 33, y: 33, r: 9 }, { want: 9, n: 'Turffield Meadows', x: 34, y: 78, r: 8 }],
  roads: [['Postwick', 'Slumbering Weald'], ['Turffield', 'Max Lair'], ['Hulbury', 'Warm-Up Tunnel'], ['Motostoke', 'Hammerlocke'], ['Stow-on-Side', 'Glimwood Tangle'], ['Glimwood Tangle', 'Ballonlea'], ['Circhester', 'Battle Tower'], ['Battle Tower', 'Wyndon'], ['Postwick', 'Max Lair', 'bar']] });

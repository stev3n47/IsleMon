'use strict';
// Royale: the map of Sinnoh. The form is in maps.js.
mpAdd({ id: 'sinnoh', gen: 4, n: 'Sinnoh', say: 'Mt. Coronet cuts it in two, with snow in the north and a marsh in the south.', c: '#8ab4ff', s: 1404, rough: 42,
  bridge: 'stone',
  land: [[16, 58, 84, 58, 10], [26, 46, 46, 44, 8.5], [22, 76, 9.5], [66, 74, 76, 77, 7.5], [48, 14, 48, 44, 7], [72, 46, 86, 45, 7], [90, 58, 5], [40, 18, 58, 16, 6.5], [37, 72, 6.5], [62, 46, 7]],
  sea: [[50, 94, 48, 82, 6], [15, 52, 15, 70, 1.6], [17, 78, 2.4], [87, 71, 2.6], [38, 17, 2.6]], isle: [[84, 17, 8], [9, 60, 4.5], [9, 37, 4.6]],
  peaks: [[50, 26, 50, 76, 4.6], [84, 15, 3], [90, 36, 3]], woods: [[34, 40, 5.5], [46, 26, 4], [24, 84, 3], [68, 50, 3]],
  towns: [
    { n: 'Hearthome City', x: 62, y: 63, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#c86a7a', '#8a5a9a', '#d8a05a', '#5a7ab0'], '#f6eee6', 'prv', { k: 'slate', lm: mpLm('museum', 'CONTEST HALL', 'Contest Hall', '#b05a7a', '#f6ecec') }) },
    { n: 'Twinleaf Town', x: 25, y: 82, th: mpTh(0, 0, 'garden', 'fw', ['#5aa654', '#4a8a6a', '#7ab05a'], '#f4f0e0', 'yw', { k: 'timber', water: 'pond' }) },
    { n: 'Jubilife City', x: 25, y: 61, th: mpTh(2, 5, 'statue', 'fh', ['#5a7ab0', '#4a90a0', '#8a94a6', '#d0704a'], '#eceef0', 'yb', { k: 'city', lm: mpLm('faTv', 'JUBILIFE TV', 'Jubilife TV', '#3f6ab8', '#eef1f5') }) },
    { n: 'Canalave City', x: 9, y: 60, gym: 1, th: mpTh(1, 2, 'statue', 'fs', ['#5a6a7a', '#6a7a8a', '#4a6a8a'], '#e2e2e0', 'bw', { k: 'brick', water: 'canal', lm: mpLm('museum', 'LIBRARY', 'Library', '#5a6a7a', '#e6e0d4') }) },
    { n: 'Oreburgh City', x: 39, y: 63, gym: 1, th: mpTh(1, 4, 'statue', 'fs', ['#7a6a5a', '#8a7a6a', '#a06a4a'], '#ddd2c2', 'ny', { k: 'brick', rocks: 1, lm: mpLm('museum', 'MINING MUSEUM', 'Mining Museum', '#6b6055', '#e0d6c6') }) },
    { n: 'Eterna City', x: 38, y: 45, gym: 1, th: mpTh(1, 1, 'tree', 'fh', ['#4a8a5a', '#5a7a4a', '#8a7a5a'], '#ece6d4', 'yw', { k: 'timber', lm: mpLm('faGalactic', 'GALACTIC', 'Galactic Building', '#4c5a7c', '#aeb8c8') }) },
    { n: 'Celestic Town', x: 63, y: 46, th: mpTh(0, 2, 'tablet', 'fb', ['#6a5a4a', '#7a6a52', '#5a6a5a'], '#e6dcc6', 'vw', { k: 'tile', rocks: 1 }) },
    { n: 'Veilstone City', x: 81, y: 46, gym: 1, th: mpTh(2, 2, 'statue', 'fs', ['#8a6a9a', '#6a5a7a', '#a08a6a', '#7a7a8a'], '#e0dcd8', 'vn', { k: 'city', rocks: 1, lm: mpLm('dept', 'DEPT. STORE', 'Department Store', '#7a5a8a', '#ece8f0', 4) }) },
    { n: 'Pastoria City', x: 72, y: 79, gym: 1, th: mpTh(1, 0, 'garden', 'fb', ['#5a9a8a', '#7aa05a', '#4a8aa0'], '#eee8d4', 'gyb', { k: 'log', water: 'pond', lm: mpLm('gate', 'GREAT MARSH', 'Great Marsh Gate', '#5a8a5a', '#e6dcc2') }) },
    { n: 'Snowpoint City', x: 49, y: 11, gym: 1, th: mpTh(1, 5, 'tree', 'fs', ['#8aa8c8', '#6a8ab0', '#a8bcd0'], '#f2f6fa', 'bw', { k: 'log', lm: mpLm('frost', 'LANTERN HOUSE', 'Frost Lantern House', '#4a6a9a', '#b98f66') }) },
    { n: 'Sunyshore City', x: 91, y: 60, gym: 1, th: mpTh(1, 5, 'fountain', 'fw', ['#e0b83a', '#4a9ac8', '#f0c860'], '#f8f6ea', 'yb', { k: 'shore', water: 'harbor', lm: mpLm('faVista', 'VISTA LIGHTHOUSE', 'Vista Lighthouse', '#f0b03a', '#f8f8f4') }) }],
  spots: [
    { n: 'Mt. Coronet', k: 'ruins', x: 50, y: 52, cave: { look: 2, up: 2, hab: 'victory', star: [444, 247, 375, 372], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Oreburgh Mine', k: 'ruins', x: 38, y: 74, cave: { look: 1, up: 0, hab: 'tunnel', star: [208, 95, 305], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Stark Mountain', k: 'ruins', x: 77, y: 17, cave: { look: 0, up: 0, hab: 'moon', star: [142, 208, 36], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Snowpoint Temple', k: 'ruins', x: 60, y: 15, cave: { look: 3, up: 2, hab: 'cerulean', star: [148, 131, 221], trove: { ultra: 4, full: 1, ice: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 89, y: 37, hall: ['LEAGUE', '#3f8fa8', 'great1'] }, { n: 'Valley Windworks', k: 'hall', x: 17, y: 46, hall: ['WINDWORKS', '#4a90b8', 'faWind'] }, { n: 'Eterna Forest', k: 'camp', x: 32, y: 36 }, { n: 'Floaroma Meadow', k: 'camp', x: 26, y: 46 },
    { n: 'Lake Verity', k: 'dock', x: 20, y: 74 }, { n: 'Lake Valor', k: 'dock', x: 84, y: 67 }, { n: 'Lake Acuity', k: 'dock', x: 41, y: 21 }, { n: 'Fight Area', k: 'camp', x: 90, y: 22 }, { n: 'Iron Island', k: 'dock', x: 9, y: 37 }],
  lands: [{ k: 1, n: 'Route 217 Snows', x: 48, y: 13, x2: 48, y2: 24, r: 14, at: [49, 26] }, { k: 3, n: 'Battle Zone', x: 84, y: 16, r: 11 }, { k: 4, n: 'Great Marsh', x: 73, y: 72, r: 8.5 }, { want: 9, n: 'Floaroma Meadow', x: 24, y: 47, r: 8 }],
  roads: [['Jubilife City', 'Canalave City'], ['Mt. Coronet', 'Celestic Town'], ['Eterna City', 'Mt. Coronet'], ['Oreburgh City', 'Hearthome City'], ['Pokémon League', 'Fight Area'], ['Canalave City', 'Iron Island']] });

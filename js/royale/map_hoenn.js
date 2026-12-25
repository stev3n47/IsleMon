'use strict';
// Royale: the map of Hoenn. The form is in maps.js.
mpAdd({ id: 'hoenn', gen: 3, n: 'Hoenn', say: 'Half jungle, half sea: a volcano on land, and a white town in a crater out on the water.', c: '#5ad0b0', s: 1303, rough: 42,
  land: [[12, 22, 12, 62, 6], [26, 16, 27, 71, 9], [38, 16, 42, 64, 8], [44, 15, 70, 19, 8], [16, 63, 28, 71, 6.5], [70, 24, 6.5], [50, 38, 5], [52, 28, 6]],
  sea: [[62, 50, 66, 76, 8], [4, 82, 30, 85, 2.6]], isle: [[15, 91.5, 4.6], [88, 34, 6.5], [71, 53, 7.6], [90, 68, 5], [57, 88, 4], [53, 70, 3], [90, 14, 3.4], [74, 82, 2.4], [80, 85, 2], [66, 90, 1.6]],
  peaks: [[27, 30, 27, 38, 4.4], [12, 22, 4], [90, 68, 3], [66, 47, 76, 47, 1.7], [64, 50, 64, 56, 1.7], [78, 50, 78, 56, 1.7]], woods: [[16, 48, 5], [50, 26, 6], [56, 10, 5], [40, 12, 4]],
  towns: [
    { n: 'Mauville City', x: 41, y: 47, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#e0b83a', '#d8903a', '#5a8ac0', '#c8a040'], '#f4efdc', 'yn', { lm: mpLm('station', 'GAME CORNER', 'Game Corner', '#d8703a', '#f6ecd0', 2) }) },
    { n: 'Littleroot Town', x: 28, y: 74, th: mpTh(0, 0, 'garden', 'fw', ['#8a5a3a', '#a0703c', '#6a9a5a'], '#f2ead6', 'ryw', { lm: mpLm('lab', 'LAB', 'Birch’s Lab', '#8a94a6', '#f8f8f4') }) },
    { n: 'Petalburg City', x: 14, y: 62, gym: 1, th: mpTh(1, 0, 'garden', 'fh', ['#7ab85a', '#5aa67a', '#4a9ad0'], '#f2f0e2', 'wyp', { water: 'pond' }) },
    { n: 'Rustboro City', x: 12, y: 36, gym: 1, th: mpTh(1, 4, 'statue', 'fs', ['#8a6a5a', '#a07a62', '#6b7583'], '#e0d4c4', 'wr', { lm: mpLm('museum', 'DEVON CORP.', 'Devon Corporation', '#7a7f8c', '#ece6da') }) },
    { n: 'Dewford Town', x: 15, y: 92, gym: 1, th: mpTh(0, 1, 'none', 'fb', ['#4a90b8', '#5ab0a8', '#7a9a6a'], '#f2ecd8', 'by', { rocks: 1 }) },
    { n: 'Slateport City', x: 43, y: 65, th: mpTh(2, 1, 'fountain', 'fb', ['#5ab0c8', '#e08a5a', '#4a8ac0', '#f0b050'], '#f8f0dc', 'rby', { water: 'harbor', lm: mpLm('museum', 'OCEANIC', 'Oceanic Museum', '#4a90b0', '#f0f4f4') }) },
    { n: 'Lavaridge Town', x: 27, y: 24, gym: 1, th: mpTh(0, 6, 'tablet', 'fs', ['#a04a34', '#8a3a30', '#c86a3a'], '#eedccc', 'rn', { rocks: 1, water: 'pond' }) },
    { n: 'Fortree City', x: 55, y: 14, gym: 1, th: mpTh(1, 0, 'tree', 'fb', ['#5a9a4a', '#3f8a5a', '#7aa04a'], '#e8dcc0', 'gyw', { road: 'path' }) },
    { n: 'Lilycove City', x: 71, y: 23, th: mpTh(2, 5, 'fountain', 'fw', ['#d06a8a', '#5a8ad0', '#6ab0a0', '#e09a5a'], '#f6f2ec', 'prw', { water: 'harbor', lm: mpLm('dept', 'DEPT. STORE', 'Department Store', '#5a8a9a', '#eef2f2', 4) }) },
    { n: 'Mossdeep City', x: 88, y: 35, gym: 1, th: mpTh(1, 3, 'statue', 'fw', ['#6a8ab0', '#8a94b8', '#5aa6a0'], '#eef0f2', 'bw', { lm: mpLm('station', 'SPACE CENTER', 'Space Center', '#7c8296', '#f0f2f4', 2) }) },
    { n: 'Sootopolis City', x: 71, y: 53, gym: 1, th: mpTh(1, 5, 'fountain', 'fs', ['#e8ecf0', '#c8d8e4', '#a8c4d8'], '#ffffff', 'wb', { water: 'canal' }) }],
  spots: [
    { n: 'Meteor Falls', k: 'ruins', x: 13, y: 20, cave: { look: 0, up: 0, hab: 'moon', star: [373, 337, 338], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Granite Cave', k: 'ruins', x: 27, y: 58, cave: { look: 1, up: 0, hab: 'tunnel', star: [306, 302, 303], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Victory Road', k: 'ruins', x: 90, y: 68, cave: { look: 2, up: 2, hab: 'victory', star: [376, 373, 308, 297], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Seafloor Cavern', k: 'ruins', x: 58, y: 88, cave: { look: 3, up: 2, hab: 'cerulean', star: [350, 321, 369], trove: { ultra: 4, full: 1, water: 1 } } },
    { n: 'New Mauville', k: 'hall', x: 51, y: 39, hall: ['POWER', '#c8a02a'] }, { n: 'Weather Institute', k: 'hall', x: 44, y: 12, hall: ['WEATHER', '#4a90b8'] }, { n: 'Petalburg Woods', k: 'camp', x: 15, y: 49 }, { n: 'Safari Zone', k: 'camp', x: 60, y: 24 },
    { n: 'Shoal Cave', k: 'dock', x: 90, y: 14 }, { n: 'Abandoned Ship', k: 'dock', x: 53, y: 70 }, { n: 'Fallarbor Farm', k: 'camp', x: 27, y: 11 }],
  lands: [{ k: 2, n: 'Route 111 Desert', x: 40, y: 34, r: 7.5 }, { k: 3, n: 'Mt. Chimney', x: 27, y: 35, r: 9.5 }, { k: 4, want: 8, n: 'Route 119 Jungle', x: 48, y: 18, x2: 60, y2: 14, r: 9 }],
  wild: { own: 0.75, add: {
    tall: [[261, 7], [263, 7], [276, 6], [265, 4.5], [273, 3.5], [293, 2.5], [290, 2], [300, 2], [315, 2], [313, 1.8], [314, 1.8], [327, 1.6], [311, 1.5], [312, 1.5], [335, 1.5], [336, 1.5], [287, 1], [352, 0.7], [351, 0.5], [280, 1.2]], forest: [[265, 7], [273, 5], [290, 3.5], [276, 3], [287, 2.5], [315, 2.5], [357, 1], [352, 0.8], [353, 2]], grass: [[263, 7], [276, 6], [261, 4], [300, 3], [311, 2], [312, 2], [327, 2], [283, 1.5], [313, 1.5], [314, 1.5], [315, 1.5], [298, 0.8], [280, 1.2]],
    rock: [[296, 4], [307, 4], [293, 3.5], [299, 3], [325, 3], [302, 1.5], [303, 1.5], [337, 1.2], [338, 1.2], [345, 0.5], [347, 0.5]], shore: [[283, 5], [298, 2], [341, 2], [320, 1]], water: [[320, 4], [370, 3], [366, 2], [283, 2], [369, 0.6]], desert: [[335, 1.5], [345, 1.2], [347, 1.2], [327, 1], [299, 1]], volcano: [[325, 5], [327, 4], [296, 2], [338, 1], [299, 1]], swamp: [[283, 4], [357, 1], [315, 2]], jungle: [[283, 4], [357, 3], [315, 3], [273, 3], [265, 3], [352, 2], [313, 2], [314, 2], [287, 1.5]], autumn: [[273, 5], [265, 4], [353, 3]],
    flowers: [[280, 2.5], [315, 4], [300, 3], [313, 2], [314, 2]], moon: [[337, 4], [338, 4], [358, 1.5], [293, 2]], tunnel: [[296, 5], [302, 3], [303, 3], [299, 3]], victory: [[307, 3], [296, 3], [293, 3], [303, 2], [302, 2]], cerulean: [[363, 4], [320, 3], [366, 3], [318, 3], [369, 2]], rodlake: [[339, 4], [318, 2], [283, 2], [298, 1]], rodcave: [[318, 2], [366, 1.5]], tree: [[273, 5], [276, 5], [265, 4], [287, 2], [313, 2], [314, 2], [357, 1], [290, 1]] }, not: [280] },
  raids: [382, 383, MGA + 384],
  roam: [380, 381],
  roads: [['Petalburg City', 'Dewford Town', 'bar'], ['Abandoned Ship', 'Seafloor Cavern', 'bar'], ['Lilycove City', 'Mossdeep City', 'bar'], ['Mossdeep City', 'Sootopolis City', 'bar'], ['Lilycove City', 'Sootopolis City'], ['Mossdeep City', 'Victory Road', 'bar'], ['Mossdeep City', 'Shoal Cave', 'bar'], ['Slateport City', 'Abandoned Ship']] });

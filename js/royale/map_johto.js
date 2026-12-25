'use strict';
// Royale: the map of Johto. The form is in maps.js.
mpAdd({ id: 'johto', gen: 2, n: 'Johto', say: 'Old towns under tall trees, a red lake in the north, islands in the west.', c: '#ffb84a', s: 1202, rough: 40,
  land: [[26, 33, 84, 31, 9.5], [56, 16, 88, 15, 7], [37, 40, 37, 64, 8], [62, 44, 88, 46, 8], [47, 74, 60, 80, 8], [66, 64, 88, 66, 6.5], [42, 70, 7], [87, 20, 87, 62, 5.5], [20, 38, 7], [50, 52, 10]],
  sea: [[68, 11, 5], [76, 82, 92, 84, 7], [16, 54, 24, 86, 8]], isle: [[11, 76, 6], [14, 56, 2.4], [20, 60, 2], [15, 63, 1.8], [21, 54, 1.4]],
  peaks: [[52, 24, 60, 22, 3.4], [77, 24, 80, 34, 3.4], [92, 36, 92, 54, 3.6], [58, 65, 3]], woods: [[42, 74, 5.5], [42, 27, 5], [34, 51, 4], [70, 54, 4], [28, 30, 3]],
  towns: [
    { n: 'Ecruteak City', x: 42, y: 36, gym: 1, th: mpTh(2, 1, 'tree', 'fh', ['#a0583c', '#c8843a', '#8a4a3a', '#d8a03a'], '#f2e6d2', 'rny', { lm: mpLm('tower', 'BELL TOWER', 'Bell Tower', '#8a4a3a', '#f0dcb8', 4) }) },
    { n: 'New Bark Town', x: 86, y: 68, th: mpTh(0, 0, 'garden', 'fw', ['#5aa654', '#4a8ed0', '#7cb85a'], '#f6f2e6', 'wyb', { lm: mpLm('lab', 'LAB', 'Elm’s Lab', '#8a94a6', '#f8f8f4') }) },
    { n: 'Cherrygrove City', x: 69, y: 65, th: mpTh(1, 1, 'garden', 'fw', ['#d0709c', '#c85a8c', '#e08aac'], '#f8ece8', 'pw', { water: 'pond' }) },
    { n: 'Violet City', x: 65, y: 46, gym: 1, th: mpTh(1, 1, 'fountain', 'fh', ['#7a5ec0', '#6a5a9a', '#8a6ad0'], '#efe6da', 'vw', { water: 'canal', lm: mpLm('tower', 'SPROUT', 'Sprout Tower', '#6a4a3a', '#eadcc0', 3) }) },
    { n: 'Azalea Town', x: 53, y: 82, gym: 1, th: mpTh(0, 0, 'tree', 'fb', ['#8a5a3a', '#a0703c', '#6a7a3a'], '#efe2c6', 'yr', { water: 'pond' }) },
    { n: 'Goldenrod City', x: 35, y: 63, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#e0b040', '#d8903a', '#c8703a', '#5a7ab0'], '#f4eee0', 'yrn', { lm: mpLm('dept', 'DEPT. STORE', 'Department Store', '#c89a3a', '#f2ecd8', 4) }) },
    { n: 'Olivine City', x: 19, y: 37, gym: 1, th: mpTh(1, 3, 'fountain', 'fw', ['#4a8ab8', '#6aa0b8', '#5a7a9a'], '#eef2f0', 'bw', { water: 'harbor', lm: mpLm('tower', 'LIGHTHOUSE', 'Glitter Lighthouse', '#c84a4a', '#f6f4ee', 4) }) },
    { n: 'Cianwood City', x: 11, y: 76, gym: 1, th: mpTh(0, 1, 'none', 'fb', ['#5a8ab0', '#4a7a8a', '#7a9ab0'], '#efe8d6', 'bw', { rocks: 1, lm: mpLm('shop', 'PHARMACY', 'Pharmacy', '#7ab08a') }) },
    { n: 'Mahogany Town', x: 67, y: 28, gym: 1, th: mpTh(0, 2, 'tree', 'fs', ['#7a4a34', '#8a5a40', '#6a4a3a'], '#e8dcc8', 'rw', { lm: mpLm('shop', 'SOUVENIRS', 'Souvenir Shop', '#7a4a34') }) },
    { n: 'Blackthorn City', x: 88, y: 28, gym: 1, th: mpTh(1, 2, 'statue', 'fs', ['#4a4a62', '#5a5a7a', '#6a5a6a'], '#dedae0', 'vb', { rocks: 1, water: 'pond' }) }],
  spots: [
    { n: 'Union Cave', k: 'ruins', x: 60, y: 69, cave: { look: 0, up: 0, hab: 'moon', star: [131, 95, 246], trove: { water: 1, candy: 2, ultra: 2 } } },
    { n: 'Mt. Mortar', k: 'ruins', x: 54, y: 24, cave: { look: 1, up: 0, hab: 'tunnel', star: [208, 95, 305], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Dragon’s Den', k: 'ruins', x: 87, y: 12, cave: { look: 2, up: 2, hab: 'victory', star: [148, 247, 444, 611], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Ice Path', k: 'ruins', x: 78, y: 30, cave: { look: 3, up: 1, hab: 'cerulean', star: [131, 148, 221], trove: { ultra: 3, ice: 1, candy: 2 } } },
    { n: 'Radio Tower', k: 'hall', x: 50, y: 60, hall: ['RADIO', '#c84a4a'] }, { n: 'Rocket Hideout', k: 'hall', x: 60, y: 17, hall: ['STORE', '#5a5a6a'] }, { n: 'Ilex Forest', k: 'camp', x: 42, y: 75 }, { n: 'National Park', k: 'camp', x: 33, y: 50 },
    { n: 'Moomoo Farm', k: 'camp', x: 29, y: 29 }, { n: 'Lake of Rage', k: 'dock', x: 75, y: 13 }, { n: 'Whirl Islands', k: 'dock', x: 17, y: 59 }, { n: 'Ruins of Alph', k: 'camp', x: 53, y: 51 }],
  lands: [{ k: 1, n: 'Mt. Silver', x: 92, y: 47, r: 10 }, { k: 2, n: 'Ruins of Alph', x: 53, y: 51, r: 7.5 }, { k: 4, n: 'Lake of Rage', x: 67, y: 12, r: 10.5 }, { want: 7, n: 'Ecruteak Woods', x: 38, y: 28, r: 11 }],
  roads: [['Olivine City', 'Whirl Islands'], ['Whirl Islands', 'Cianwood City'], ['Mahogany Town', 'Ice Path'], ['Ice Path', 'Blackthorn City'], ['Ecruteak City', 'Olivine City'], ['Goldenrod City', 'National Park'], ['National Park', 'Ecruteak City'], ['Azalea Town', 'Ilex Forest'], ['Ilex Forest', 'Goldenrod City'], ['Violet City', 'Union Cave'], ['Union Cave', 'Azalea Town']] });

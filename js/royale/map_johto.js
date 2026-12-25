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
    { n: 'Union Cave', k: 'ruins', x: 60, y: 69, cave: { look: 0, up: 0, hab: 'moon', star: [131, 213, 208], trove: { water: 1, candy: 2, ultra: 2 } } },
    { n: 'Mt. Mortar', k: 'ruins', x: 54, y: 24, cave: { look: 1, up: 0, hab: 'tunnel', star: [237, 232, 217], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Dragon’s Den', k: 'ruins', x: 87, y: 12, cave: { look: 2, up: 2, hab: 'victory', star: [149, 230, 248, 227], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Ice Path', k: 'ruins', x: 78, y: 30, cave: { look: 3, up: 1, hab: 'cerulean', star: [221, 461, 131], trove: { ultra: 3, ice: 1, candy: 2 } } },
    { n: 'Radio Tower', k: 'hall', x: 50, y: 60, hall: ['RADIO', '#c84a4a'] }, { n: 'Rocket Hideout', k: 'hall', x: 60, y: 17, hall: ['STORE', '#5a5a6a'] }, { n: 'Ilex Forest', k: 'camp', x: 42, y: 75 }, { n: 'National Park', k: 'camp', x: 33, y: 50 },
    { n: 'Moomoo Farm', k: 'camp', x: 29, y: 29 }, { n: 'Lake of Rage', k: 'dock', x: 75, y: 13 }, { n: 'Whirl Islands', k: 'dock', x: 17, y: 59 }, { n: 'Ruins of Alph', k: 'camp', x: 53, y: 51 }],
  lands: [{ k: 1, n: 'Mt. Silver', x: 92, y: 47, r: 10 }, { k: 2, n: 'Ruins of Alph', x: 53, y: 51, r: 7.5 }, { k: 4, n: 'Lake of Rage', x: 67, y: 12, r: 10.5 }, { want: 7, n: 'Ecruteak Woods', x: 38, y: 28, r: 11 }],
  wild: { own: 0.75, add: {
    tall: [[161, 7], [163, 7], [165, 5], [187, 5], [191, 3], [190, 2.5], [209, 2.5], [216, 2.5], [234, 2.2], [203, 1.6], [241, 1.6], [206, 1], [172, 1], [236, 0.8], [239, 0.6]], forest: [[163, 6], [165, 6], [167, 6], [204, 5], [190, 3.5], [187, 3], [177, 2.5], [234, 1.5], [216, 1.5], [206, 0.8], [172, 0.8]], grass: [[161, 7], [187, 5], [179, 5], [191, 4], [163, 3], [165, 3], [209, 2.5], [241, 2], [173, 1], [174, 1], [206, 0.6], [239, 0.5]], rock: [[207, 3], [185, 2.5], [216, 2], [236, 1.2], [213, 1], [177, 1]], shore: [[170, 3], [223, 3], [222, 3], [211, 2]],
    water: [[170, 4], [223, 4], [222, 3], [211, 3], [226, 1.5]], snow: [[231, 3], [216, 2.5], [234, 2], [207, 2], [246, 1]], desert: [[201, 2.5], [177, 6], [231, 4], [206, 2], [185, 2], [163, 2], [213, 0.8]], swamp: [[129, 6], [163, 3], [187, 3], [183, 3], [203, 2], [209, 1]], autumn: [[163, 5], [234, 4], [204, 4], [190, 3], [216, 3], [191, 2], [187, 2], [203, 1.5]], flowers: [[187, 5], [191, 4], [165, 3]], moon: [[206, 2.5], [194, 3], [213, 2], [173, 2], [207, 2]], tunnel: [[231, 4], [183, 3], [236, 2.5], [216, 2], [206, 1], [246, 1]],
    victory: [[147, 2.5], [215, 3], [207, 3], [227, 2], [213, 1.5]], cerulean: [[220, 6], [215, 5], [225, 4], [238, 2], [200, 2]], rodsea: [[226, 2]], rodlake: [[170, 2], [194, 3]], rodice: [[223, 3], [226, 1], [225, 0.8]], rodcave: [[170, 3], [194, 3], [183, 2], [223, 2]], rodswamp: [[183, 3], [223, 2], [129, 5]], tree: [[190, 6], [204, 6], [163, 5], [165, 4], [198, 2], [177, 1.5]] } },
  raids: [249, 250],
  roam: [243, 244, 245],
  roads: [['Olivine City', 'Whirl Islands'], ['Whirl Islands', 'Cianwood City'], ['Mahogany Town', 'Ice Path'], ['Ice Path', 'Blackthorn City'], ['Ecruteak City', 'Olivine City'], ['Goldenrod City', 'National Park'], ['National Park', 'Ecruteak City'], ['Azalea Town', 'Ilex Forest'], ['Ilex Forest', 'Goldenrod City'], ['Violet City', 'Union Cave'], ['Union Cave', 'Azalea Town']] });

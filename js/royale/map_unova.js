'use strict';
// Royale: the map of Unova. The form is in maps.js.
mpAdd({ id: 'unova', gen: 5, n: 'Unova', say: 'A city on its bridges, a desert behind it, rivers all round.', c: '#b0b8d0', s: 1505, rough: 30,
  land: [[14, 28, 14, 58, 6], [24, 15, 78, 16, 8], [20, 54, 30, 66, 6.5], [46, 42, 48, 88, 8], [40, 45, 88, 43, 8], [70, 68, 88, 66, 8], [80, 84, 88, 87, 6.5], [88, 26, 90, 40, 5], [32, 27, 70, 26, 5], [70, 80, 5]],
  sea: [[62, 100, 60, 60, 3.4], [60, 60, 72, 54, 2.2], [72, 54, 100, 54, 2.6], [36, 100, 34, 42, 3], [34, 42, 30, 35, 2], [30, 35, 62, 33, 2], [62, 33, 78, 28, 1.8], [78, 28, 78, 0, 2]], isle: [[95, 74, 1.4]],
  peaks: [[14, 20, 24, 24, 4], [84, 14, 90, 20, 3.4], [56, 8, 2.4], [13, 44, 3]], woods: [[69, 78, 5], [80, 40, 5], [42, 20, 4], [66, 40, 3.4], [26, 64, 3]],
  towns: [
    { n: 'Nimbasa City', x: 48, y: 48, gym: 1, th: mpTh(2, 5, 'fountain', 'fh', ['#e0c040', '#d06a9a', '#5a9ad0', '#7ac070'], '#f8f2e4', 'ypr', { lm: mpLm('station', 'MUSICAL', 'Musical Theater', '#c84a8a', '#f8eef2', 2) }) },
    { n: 'Nuvema Town', x: 86, y: 87, th: mpTh(0, 0, 'garden', 'fw', ['#5a8ab0', '#7ab0a0', '#8a9ab8'], '#f4f2ea', 'wyb', { lm: mpLm('lab', 'LAB', 'Juniper’s Lab', '#8a94a6', '#f8f8f4') }) },
    { n: 'Striaton City', x: 87, y: 66, gym: 1, th: mpTh(1, 1, 'garden', 'fh', ['#7a9a5a', '#a06a5a', '#5a8a7a'], '#f0e8d8', 'ryb', { lm: mpLm('school', 'DREAMYARD', 'Trainers’ School', '#9a6a8a', '#f0e6e0', 2) }) },
    { n: 'Nacrene City', x: 70, y: 67, gym: 1, th: mpTh(1, 4, 'statue', 'fb', ['#8a6a4a', '#a0583c', '#6a6a6a'], '#e6d8c4', 'ny', { lm: mpLm('museum', 'MUSEUM', 'Nacrene Museum', '#8a7a6a', '#eae2d2') }) },
    { n: 'Castelia City', x: 48, y: 86, gym: 1, th: mpTh(2, 2, 'fountain', 'fh', ['#6b7583', '#5a6a8a', '#8a8a94', '#4a5a72'], '#e2e4e8', 'yw', { two: 0.8, lm: mpLm('dept', 'BATTLE COMPANY', 'Battle Company', '#5a6a7a', '#dfe6ee', 4) }) },
    { n: 'Driftveil City', x: 23, y: 57, gym: 1, th: mpTh(1, 4, 'statue', 'fs', ['#a0703c', '#8a5a3a', '#c08a4a'], '#e8dcc4', 'nr', { water: 'harbor', rocks: 1, lm: mpLm('shop', 'MARKET', 'Driftveil Market', '#c87a3a') }) },
    { n: 'Mistralton City', x: 14, y: 33, gym: 1, th: mpTh(1, 0, 'garden', 'fb', ['#5a8ac8', '#8ab0d8', '#7a9a6a'], '#eef2ee', 'wyr', { lm: mpLm('station', 'CARGO', 'Cargo Service', '#6a8ab0', '#eef0f4', 2) }) },
    { n: 'Icirrus City', x: 30, y: 15, gym: 1, th: mpTh(1, 2, 'tree', 'fs', ['#6a8a9a', '#8a9aa8', '#7a6a8a'], '#e6eaec', 'bv', { water: 'pond' }) },
    { n: 'Opelucid City', x: 61, y: 19, gym: 1, th: mpTh(2, 2, 'statue', 'fs', ['#5a5a72', '#7a6a5a', '#4a6a7a', '#8a7a9a'], '#dcdcde', 'vb', { rocks: 1 }) },
    { n: 'Undella Town', x: 91, y: 35, th: mpTh(0, 1, 'none', 'fw', ['#5ac0c8', '#8ad0d0', '#f0c878'], '#fbf6ea', 'byw', {}) },
    { n: 'Black City', x: 74, y: 43, th: mpTh(1, 6, 'statue', 'fs', ['#2f3140', '#3a3a52', '#4a4a5a'], '#8a8c9a', 'v', { two: 0.7, lamp: 1, lm: mpLm('tower', 'MARKET', 'Black Market', '#2a2c3a', '#7a7c90', 4) }) }],
  spots: [
    { n: 'Wellspring Cave', k: 'ruins', x: 78, y: 73, cave: { look: 0, up: 0, hab: 'moon', star: [526, 530, 528], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Twist Mountain', k: 'ruins', x: 21, y: 24, cave: { look: 1, up: 1, hab: 'tunnel', star: [615, 534, 530], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Victory Road', k: 'ruins', x: 48, y: 10, cave: { look: 2, up: 2, hab: 'victory', star: [612, 635, 621], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Chargestone Cave', k: 'ruins', x: 13, y: 47, cave: { look: 3, up: 1, hab: 'cerulean', star: [604, 601, 598], trove: { ultra: 4, full: 1, thunder: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 56, y: 9, hall: ['LEAGUE', '#4a6ac0'] }, { n: 'Cold Storage', k: 'hall', x: 28, y: 67, hall: ['STORAGE', '#5a8ab0'] }, { n: 'Pinwheel Forest', k: 'camp', x: 69, y: 78 }, { n: 'White Forest', k: 'camp', x: 83, y: 41 },
    { n: 'Village Bridge', k: 'dock', x: 77, y: 27 }, { n: 'Liberty Pier', k: 'dock', x: 55, y: 76 }, { n: 'Relic Castle', k: 'camp', x: 45, y: 67 }],
  lands: [{ k: 1, n: 'Twist Mountain', x: 19, y: 20, r: 10.5 }, { k: 2, n: 'Desert Resort', x: 47, y: 66, r: 10 }, { k: 3, n: 'Reversal Mountain', x: 87, y: 17, r: 8 }, { k: 4, n: 'Moor of Icirrus', x: 42, y: 20, r: 8 }, { want: 7, n: 'Abundant Shrine', x: 81, y: 39, r: 8 }],
  wild: { own: 0.75, add: {
    tall: [[504, 7], [506, 7], [519, 7], [509, 5], [546, 3], [548, 3], [585, 3], [572, 2.5], [588, 2], [540, 1.5], [543, 1.5], [531, 1.5], [559, 1.5], [568, 1.5], [574, 1.5], [577, 1.5], [587, 1.5], [590, 1.5], [517, 1], [532, 1], [605, 1], [627, 1], [629, 1], [617, 0.3]], forest: [[540, 6], [543, 6], [546, 4], [548, 4], [590, 4], [585, 3], [588, 3], [587, 2.5], [517, 2], [511, 1], [513, 0.6], [515, 0.6]], grass: [[506, 7], [519, 7], [504, 5], [509, 4], [572, 3], [568, 3], [574, 2], [577, 2], [531, 1.5], [587, 1.5]],
    rock: [[524, 7], [527, 4.5], [532, 4], [557, 3.5], [559, 3], [619, 1.5], [627, 1.5], [629, 1.5], [632, 1.5], [539, 1.2], [599, 1], [621, 0.8], [566, 0.5]], shore: [[580, 6], [557, 4], [535, 4], [515, 1], [568, 1]], water: [[580, 6], [550, 5], [594, 4], [535, 3], [515, 0.8]], snow: [[524, 3], [585, 2], [532, 1], [627, 1.5], [615, 1.5]], desert: [[557, 5], [559, 4], [562, 4], [543, 1], [566, 0.4]], volcano: [[524, 3], [527, 3], [632, 2], [532, 1]], swamp: [[588, 4], [590, 4], [580, 3], [543, 1.5], [617, 0.5]],
    autumn: [[585, 6], [590, 5], [546, 3], [548, 3], [540, 2], [517, 2], [607, 1.5], [511, 1]], flowers: [[546, 5], [548, 5], [585, 3], [572, 2]], jungle: [[543, 4], [511, 3], [540, 4]], moon: [[527, 6], [524, 5], [529, 3], [532, 2]], tunnel: [[524, 5], [527, 4], [532, 2.5], [597, 2], [615, 1]], victory: [[619, 3], [532, 3], [632, 3], [621, 2], [559, 2], [539, 1.5]], cerulean: [[599, 5], [595, 5], [597, 4], [602, 2], [524, 2]], rodsea: [[550, 4], [535, 3], [515, 0.5]], rodlake: [[535, 4], [580, 3], [602, 1], [515, 0.6]], rodice: [[550, 4], [594, 2], [580, 2]],
    rodcave: [[535, 2], [594, 1]], tree: [[540, 5], [587, 4], [519, 4], [595, 3], [511, 2], [513, 1], [515, 1]] } },
  raids: [643, 644, 646],
  roam: [641, 642, 645],
  roads: [['Nacrene City', 'Pinwheel Forest'], ['Pinwheel Forest', 'Castelia City'], ['Castelia City', 'Relic Castle'], ['Relic Castle', 'Nimbasa City'], ['Nimbasa City', 'Driftveil City'], ['Driftveil City', 'Chargestone Cave'], ['Icirrus City', 'Opelucid City'], ['Nimbasa City', 'Black City'], ['Village Bridge', 'Undella Town'], ['Nacrene City', 'Black City'], ['Opelucid City', 'Village Bridge'], ['Nimbasa City', 'Opelucid City']] });

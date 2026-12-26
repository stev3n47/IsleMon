'use strict';
// Royale: the map of Kanto. The form is in maps.js.
mpAdd({ id: 'kanto', gen: 1, n: 'Kanto', say: 'Two long shores, a bay between them, and a volcano out at sea.', c: '#ff8a6a', s: 1101, rough: 40,
  land: [[20, 15, 20, 62, 8.5], [20, 21, 84, 20, 9], [32, 36, 84, 36, 7.5], [58, 44, 64, 53, 8], [87, 24, 87, 72, 5], [86, 76, 58, 80, 6], [52, 80, 7], [77, 9, 4.5]],
  sea: [[36, 67, 74, 66, 5.5], [37, 54, 40, 92, 4.5]], isle: [[20, 90, 6.5], [41, 92, 4]],
  peaks: [[36, 15, 50, 13, 3.4], [75, 16, 82, 22, 3.4], [10, 20, 11, 40, 3], [20, 87, 2]], woods: [[20, 34, 5], [66, 80, 5], [48, 45, 4], [33, 27, 3]],
  towns: [
    { n: 'Saffron City', x: 64, y: 37, gym: 1, th: Object.assign({}, ISL_THEME['Saffron City'], { k: 'city', lm: mpFa('faSilph', 'SILPH CO.', 'Silph Co.', '#3f8fb0', '#eef1f4') }) }, { n: 'Pallet Town', x: 20, y: 63, th: Object.assign({}, ISL_THEME['Pallet Town'], { k: 'timber' }) }, { n: 'Viridian City', x: 20, y: 45, gym: 1, th: Object.assign({}, ISL_THEME['Viridian City'], { k: 'timber' }) },
    { n: 'Pewter City', x: 22, y: 24, gym: 1, th: Object.assign({}, ISL_THEME['Pewter City'], { k: 'brick' }) }, { n: 'Cerulean City', x: 63, y: 19, gym: 1, th: Object.assign({}, ISL_THEME['Cerulean City'], { k: 'shore' }) }, { n: 'Vermilion City', x: 63, y: 55, gym: 1, th: Object.assign({}, ISL_THEME['Vermilion City'], { k: 'shore', lm: mpFa('faAnne', 'S.S. ANNE', 'S.S. Anne', '#d0483c', '#f6f4ee') }) },
    { n: 'Lavender Town', x: 86, y: 36, th: Object.assign({}, ISL_THEME['Lavender Town'], { k: 'slate', lm: mpFa('faTower', 'TOWER', 'Pokémon Tower', '#7450b4', '#d6cbe6') }) }, { n: 'Celadon City', x: 45, y: 36, gym: 1, th: Object.assign({}, ISL_THEME['Celadon City'], { k: 'city' }) }, { n: 'Fuchsia City', x: 53, y: 80, gym: 1, th: Object.assign({}, ISL_THEME['Fuchsia City'], { k: 'tile' }) },
    { n: 'Cinnabar Island', x: 20, y: 91, gym: 1, th: Object.assign({}, ISL_THEME['Cinnabar Island'], { k: 'sun' }) }],
  spots: [
    { n: 'Mt. Moon', k: 'ruins', x: 43, y: 17, cave: { look: 0, up: 0, hab: 'moon', star: [36, 138, 140, 142], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Rock Tunnel', k: 'ruins', x: 82, y: 19, cave: { look: 1, up: 0, hab: 'tunnel', star: [95, 68, 105], trove: { thunder: 1, maxrev: 1, great: 4 } } },
    { n: 'Victory Road', k: 'ruins', x: 12, y: 36, cave: { look: 2, up: 2, hab: 'victory', star: [149, 112, 68, 76], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Cerulean Cave', k: 'ruins', x: 53, y: 11, cave: { look: 3, up: 2, hab: 'cerulean', star: [149, 65, 113, 131], trove: { ultra: 4, full: 1, candy: 2 } } },
    { n: 'Indigo Plateau', k: 'hall', x: 11, y: 14, hall: ['LEAGUE', '#4a6ac0', 'great0'] }, { n: 'Power Plant', k: 'hall', x: 91, y: 25, hall: ['POWER', '#c8a02a'] }, { n: 'Viridian Forest', k: 'camp', x: 20, y: 34 },
    { n: 'Safari Zone', k: 'camp', x: 70, y: 79 }, { n: 'Bill’s Cottage', k: 'dock', x: 78, y: 9 }, { n: 'S.S. Anne Dock', k: 'dock', x: 73, y: 57 }, { n: 'Silence Bridge', k: 'dock', x: 88, y: 60 }, { n: 'Seafoam Islands', k: 'dock', x: 41, y: 92 }],
  lands: [{ k: 1, n: 'Seafoam Islands', x: 41, y: 92, r: 8 }, { k: 3, n: 'Cinnabar Volcano', x: 20, y: 89, r: 10, at: [20, 86] }, { k: 4, n: 'Safari Zone', x: 68, y: 79, r: 9 }, { want: 9, n: 'Celadon Gardens', x: 41, y: 42, r: 8 }],
  wild: { own: 0.8, add: {
    snow: [[86, 5], [90, 4], [124, 2], [41, 3], [131, 0.8], [54, 2], [120, 2]], volcano: [[88, 2], [126, 1], [111, 1.5]], swamp: [[29, 3], [32, 3], [102, 4], [111, 3], [84, 3], [46, 3], [118, 2], [128, 1.6], [123, 1.2], [127, 1.2], [115, 1], [113, 0.8], [147, 0.5]], flowers: [[69, 3], [52, 2], [114, 1.5], [102, 2], [133, 1], [25, 1.5]], tree: [[56, 3], [16, 3], [63, 1]] } },
  start: [[1], [4], [7], [66, 74, 81, 39, 35, 127, 96, 128]],
  raids: [144, 145, 146, MGA + 150],
  roam: [243, 244, 245],
  champ: { n: 'Blue', ti: 'Pallet Town', d: 1.54, tone: '#6ca4f4', fly: 18, big: 1.5, team: [65, 103, 59, 112, 9], gift: 'left',
    hi: ['About time! I was getting bored of winning.', 'You made it this far? Let me see if that was luck.'], out: ['What? No way! Fine. Take it, before I change my mind.'], off: 'Nobody dares? Figures. I have better things to do.', last: 'Playtime is over. @, show them why I am the best!',
    look: { c: '#4c84e0', l: '#dceaff', d: '#24386c', g: '120,170,255', bg: ['#1c2448', '#54489c'], ty: 10, fx: 'wind', e: ['...aaaaa...', '..a.....a..', '.a..aaa..a.', 'a..aaaaa..a', 'a.aa...aa.a', 'aaaa.a.aaaa', 'a.aa...aa.a', 'a..aaaaa..a', '.a..aaa..a.', '..a.....a..', '...aaaaa...'] } },
  roads: [['Celadon City', 'Fuchsia City'], ['Pallet Town', 'Cinnabar Island'], ['Cinnabar Island', 'Seafoam Islands'], ['Seafoam Islands', 'Fuchsia City'], ['Lavender Town', 'Silence Bridge'], ['Silence Bridge', 'Safari Zone'], ['Pewter City', 'Mt. Moon'], ['Mt. Moon', 'Cerulean City']] });

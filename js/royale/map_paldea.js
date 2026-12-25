'use strict';
// Royale: the map of Paldea. The form is in maps.js.
mpAdd({ id: 'paldea', gen: 9, n: 'Paldea', say: 'Round as a coin, with the Great Crater in the middle of it.', c: '#ff7ac0', s: 1909, rough: 34,
  land: [[50, 51, 34.5], [22, 22, 8.5], [17, 32, 6], [77, 24, 9], [23, 76, 8.5], [77, 75, 9], [52, 13, 52, 30, 8], [54, 70, 55, 90, 7], [12, 57, 5], [87, 62, 6]],
  sea: [[25, 27, 5], [38, 96, 38, 87, 3], [68, 95, 69, 87, 3]],
  peaks: [[42, 19, 48, 26, 5], [38, 42, 62, 42, 2.4], [38, 58, 62, 58, 2.4], [37, 44, 37, 56, 2.4], [63, 44, 63, 56, 2.4], [84, 40, 3], [20, 78, 3]], woods: [[74, 26, 5.5], [68, 80, 4], [42, 70, 3.6], [84, 54, 3], [32, 62, 3]],
  towns: [
    { n: 'Mesagoza', x: 50, y: 73, th: mpTh(2, 1, 'fountain', 'fh', ['#d08a4a', '#c86a4a', '#5a7ab0', '#e0a85a'], '#f6ead2', 'rpv', { lm: mpLm('dept', 'ACADEMY', 'The Academy', '#c8643c', '#f4e4c8', 4) }) },
    { n: 'Cabo Poco', x: 55, y: 90, th: mpTh(0, 1, 'garden', 'fw', ['#d8804a', '#e09a5a', '#c86a4a'], '#fbf4e4', 'pyr', { lm: mpLm('tower', 'LIGHTHOUSE', 'Poco Lighthouse', '#d85a4a', '#fbf8f0', 3) }) },
    { n: 'Cortondo', x: 33, y: 73, gym: 1, th: mpTh(0, 1, 'fountain', 'fs', ['#c8743c', '#a8603c', '#d89a5a'], '#f4e6c8', 'yg', { lm: mpLm('shop', 'BAKERY', 'Patisserie Soapberry', '#d88a9a') }) },
    { n: 'Artazon', x: 71, y: 71, gym: 1, th: mpTh(1, 5, 'garden', 'fh', ['#5aa05a', '#e0b84a', '#d0705a'], '#f6f0de', 'ypr', { lm: mpLm('museum', 'GALLERY', 'Artazon Gallery', '#6aa07a', '#f4f0e2') }) },
    { n: 'Levincia', x: 87, y: 62, gym: 1, th: mpTh(2, 5, 'fountain', 'fw', ['#4ab0d8', '#7a6ad8', '#e05aa0', '#f0c84a'], '#f0f4fa', 'bpv', { water: 'harbor', lm: mpLm('station', 'STUDIO', 'Levincia Studio', '#5a5ac8', '#eaf0fa', 2) }) },
    { n: 'Cascarrafa', x: 24, y: 53, gym: 1, th: mpTh(2, 1, 'fountain', 'fs', ['#4a9ab8', '#d8a05a', '#c8804a', '#5ab0a8'], '#f6e8cc', 'by', { water: 'canal' }) },
    { n: 'Medali', x: 32, y: 37, gym: 1, th: mpTh(1, 4, 'statue', 'fs', ['#a86a4a', '#8a5a4a', '#c08a5a'], '#eedcc0', 'rn', { lm: mpLm('shop', 'EATERY', 'Treasure Eatery', '#b8503c') }) },
    { n: 'Montenevera', x: 52, y: 13, gym: 1, th: mpTh(0, 2, 'statue', 'fs', ['#6a7a9a', '#5a6a8a', '#8a9ab0'], '#eceff4', 'vw', { rocks: 1 }) },
    { n: 'Alfornada', x: 17, y: 80, gym: 1, th: mpTh(0, 1, 'fountain', 'fs', ['#c86a4a', '#a85a42', '#d88a5a'], '#f0dcc0', 'pr', { rocks: 1 }) },
    { n: 'Porto Marinada', x: 11, y: 57, th: mpTh(0, 1, 'none', 'fw', ['#4a90b8', '#e08a5a', '#5aa8b8'], '#f8f0dc', 'bw', { water: 'harbor', lm: mpLm('shop', 'AUCTION', 'Auction House', '#4a7ab0') }) },
    { n: 'Zapapico', x: 81, y: 37, th: mpTh(0, 4, 'statue', 'fs', ['#8a6a5a', '#a07a5a', '#7a6a6a'], '#e6d6c0', 'n', { rocks: 1 }) }],
  spots: [
    { n: 'Dalizapa Passage', k: 'ruins', x: 41, y: 31, cave: { look: 0, up: 0, hab: 'moon', star: [998, 959, 934], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Alfornada Cavern', k: 'ruins', x: 24, y: 66, cave: { look: 1, up: 0, hab: 'tunnel', star: [968, 970, 934], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Zero Gate', k: 'ruins', x: 50, y: 61, cave: { look: 3, up: 2, hab: 'cerulean', star: [970, 984, 987, 992, 1006], trove: { ultra: 4, full: 1, candy: 2 } } },
    { n: 'Glaseado Trail', k: 'ruins', x: 60, y: 24, cave: { look: 2, up: 2, hab: 'victory', star: [998, 975, 983], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 41, y: 81, hall: ['LEAGUE', '#4a6ac0'] }, { n: 'Star Barrage', k: 'hall', x: 69, y: 38, hall: ['STAR', '#e0a03a'] }, { n: 'Tagtree Thicket', k: 'camp', x: 73, y: 25 }, { n: 'Los Platos', k: 'camp', x: 60, y: 82 },
    { n: 'Casseroya Lake', k: 'dock', x: 15, y: 30 }, { n: 'Dragonspine', k: 'camp', x: 34, y: 25 }, { n: 'East Beach', k: 'dock', x: 88, y: 50 }],
  lands: [{ k: 1, n: 'Glaseado Mountain', x: 47, y: 20, r: 11.5, at: [46, 24] }, { k: 2, n: 'Asado Desert', x: 20, y: 44, r: 9.5 }, { k: 3, want: 10, n: 'Area Zero', x: 50, y: 50, r: 11.5, at: [50, 51] }, { want: 7, n: 'Tagtree Thicket', x: 75, y: 27, r: 9 }, { want: 9, n: 'South Province', x: 62, y: 84, r: 9 }],
  wild: { own: 0.75, add: {
    tall: [[915, 8], [917, 4.5], [919, 4.5], [928, 3.5], [926, 3], [924, 2], [940, 1.5], [955, 1.5], [965, 1.5], [951, 1], [938, 1], [957, 1], [935, 0.8], [967, 0.8], [1000, 0.15]], forest: [[917, 6], [919, 5], [915, 4], [928, 4], [840, 1.5], [924, 1.5], [953, 1.5], [1012, 0.8]], grass: [[915, 8], [921, 4], [926, 4], [924, 3], [928, 3], [919, 3], [965, 3], [940, 2], [967, 1]], rock: [[932, 6], [965, 2], [969, 1.5], [962, 1], [955, 1], [968, 1], [951, 0.8]], shore: [[960, 8], [940, 7], [938, 2], [962, 1.5], [978, 1.5], [980, 1.2]],
    water: [[963, 6], [976, 4], [960, 3], [978, 2], [977, 0.6]], snow: [[932, 3], [957, 2], [968, 1], [924, 1], [962, 0.6]], desert: [[953, 5], [951, 4], [955, 4], [968, 2], [932, 2], [965, 1]], volcano: [[951, 3], [935, 2], [965, 2]], glow: [[969, 6], [955, 1], [984, 0.5], [985, 0.5], [987, 0.5], [988, 0.5], [989, 0.5], [991, 0.5], [992, 0.5], [994, 0.5], [995, 0.5], [1006, 0.25]], autumn: [[971, 4], [917, 4], [919, 4], [915, 3], [928, 3], [924, 2], [965, 2], [957, 1.5], [1012, 0.8]], flowers: [[915, 4], [928, 4], [926, 3], [917, 2], [951, 1.5], [940, 1]],
    swamp: [[980, 4], [938, 3]], moon: [[932, 4], [957, 3], [965, 2], [996, 1.5], [969, 1]], tunnel: [[932, 4], [968, 2], [969, 2], [965, 2], [935, 2]], victory: [[974, 4], [957, 3], [932, 2], [968, 2], [967, 1]], cerulean: [[969, 5], [984, 0.7], [985, 0.7], [987, 0.7], [988, 0.7], [989, 0.7], [991, 0.7], [992, 0.7], [994, 0.7], [995, 0.7], [1006, 0.4]], rodsea: [[960, 2]], rodlake: [[980, 3], [938, 3], [960, 3], [976, 2], [963, 1], [912, 0.5]], rodice: [[976, 3], [960, 1], [977, 0.5], [978, 1]], rodcave: [[938, 3], [960, 2], [976, 2], [978, 1]],
    rodswamp: [[980, 4], [938, 3], [912, 0.5]], tree: [[917, 4], [919, 3], [924, 3], [840, 3], [921, 2], [928, 2]] } },
  raids: [1007, 1005, 1024],
  roam: [1017, 1009],
  roads: [['Mesagoza', 'Zero Gate'], ['Mesagoza', 'Artazon'], ['Mesagoza', 'Cortondo'], ['Medali', 'Dalizapa Passage'], ['Dalizapa Passage', 'Glaseado Trail'], ['Glaseado Trail', 'Montenevera'], ['Medali', 'Cascarrafa'], ['Star Barrage', 'Zapapico'], ['Cortondo', 'Alfornada']] });

'use strict';
// Royale: the map of Alola. The form is in maps.js.
mpAdd({ id: 'alola', gen: 7, n: 'Alola', say: 'Four warm islands and a white one in the middle, with sandbanks from each to the next.', c: '#ffd84a', s: 1707, rough: 40, bars: 1, loops: 3,
  land: [[25, 15, 25, 34, 9], [17, 27, 6.5], [33, 24, 4], [66, 14, 78, 20, 8.5], [80, 20, 85, 36, 7], [66, 26, 7], [73, 28, 73, 35, 4], [70, 64, 88, 64, 8], [86, 64, 77, 86, 9.5], [66, 70, 8], [18, 74, 28, 74, 7], [26, 74, 24, 88, 6.5], [32, 80, 5]],
  sea: [[8, 14, 3], [94, 50, 3]], isle: [[48, 50, 5.5], [39, 83, 2.2], [43, 90, 1.6], [36, 92, 2], [12, 88, 1.8]],
  peaks: [[18, 18, 3.4], [82, 16, 3.6], [78, 74, 5], [30, 76, 24, 74, 4]], woods: [[30, 24, 4], [66, 16, 6], [62, 74, 4], [18, 74, 4]],
  towns: [
    { n: 'Aether Paradise', x: 48, y: 50, th: mpTh(0, 5, 'fountain', 'fw', ['#f4f6fa', '#e0e8f0', '#d8e4ee'], '#ffffff', 'wy', { road: 'town', lm: mpLm('lab', 'AETHER', 'Aether Foundation', '#e8d070', '#ffffff') }) },
    { n: 'Iki Town', x: 26, y: 14, gym: 1, th: mpTh(0, 0, 'tablet', 'fb', ['#8a6a42', '#a07a4a', '#7a5a3a'], '#ecdcb8', 'yr', {}) },
    { n: 'Hau’oli City', x: 25, y: 35, gym: 1, th: mpTh(2, 1, 'fountain', 'fw', ['#e08a4a', '#4aa0c0', '#d05a5a', '#f0b84a'], '#faf2de', 'rpy', { water: 'harbor', lm: mpLm('station', 'CITY HALL', 'City Hall', '#4a90b0', '#f6f2e4', 2) }) },
    { n: 'Paniola Town', x: 80, y: 23, gym: 1, th: mpTh(0, 0, 'statue', 'fb', ['#a0583c', '#8a4a34', '#b87a4a'], '#eadcc0', 'yn', { lm: mpLm('gate', 'NURSERY', 'Pokémon Nursery', '#8a5a3a', '#e8d8b8') }) },
    { n: 'Heahea City', x: 65, y: 26, gym: 1, th: mpTh(1, 1, 'garden', 'fw', ['#f0a05a', '#5ab8c0', '#e87a7a'], '#fbf4e2', 'pry', { water: 'pond', lm: mpLm('museum', 'HOTEL', 'Hano Resort', '#5ab0c0', '#fcf6e8') }) },
    { n: 'Konikoni City', x: 85, y: 37, gym: 1, th: mpTh(1, 4, 'statue', 'fs', ['#c84a4a', '#4a8a7a', '#d8a03a'], '#f4e6cc', 'rn', { lm: mpLm('shop', 'STONES', 'Olivia’s Jewelry', '#c86a8a') }) },
    { n: 'Malie City', x: 88, y: 64, gym: 1, th: mpTh(1, 3, 'garden', 'fh', ['#5a6a8a', '#8a4a4a', '#6a7a6a'], '#f0e8dc', 'pw', { water: 'pond', lm: mpLm('museum', 'LIBRARY', 'Malie Library', '#7a4a4a', '#f2e8d8') }) },
    { n: 'Po Town', x: 64, y: 66, th: mpTh(0, 2, 'none', 'fs', ['#5a5a72', '#6a5a7a', '#4a4a5a'], '#b8b4c0', 'v', { lm: mpLm('mansion', '', 'Shady House', '#4a4258', '#a8a4b4', 2) }) },
    { n: 'Tapu Village', x: 73, y: 88, gym: 1, th: mpTh(0, 2, 'tablet', 'fs', ['#7a8a9a', '#8a9aa8', '#6a7a8a'], '#e4e8ea', 'wb', { rocks: 1 }) },
    { n: 'Seafolk Village', x: 23, y: 87, gym: 1, th: mpTh(0, 1, 'none', 'fb', ['#4a9ab0', '#e0905a', '#5ab09a'], '#f4ead0', 'by', { water: 'harbor' }) }],
  spots: [
    { n: 'Verdant Cavern', k: 'ruins', x: 14, y: 25, cave: { look: 0, up: 0, hab: 'moon', star: [778, 745, 774], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Diglett’s Tunnel', k: 'ruins', x: 72, y: 36, cave: { look: 1, up: 0, hab: 'tunnel', star: [745, 750, 738], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Vast Poni Canyon', k: 'ruins', x: 26, y: 73, cave: { look: 2, up: 2, hab: 'victory', star: [784, 780, 760], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Seaward Cave', k: 'ruins', x: 84, y: 82, cave: { look: 3, up: 1, hab: 'cerulean', star: [781, 752, 748], trove: { ultra: 4, full: 1, ice: 1 } } },
    { n: 'Hokulani Observatory', k: 'hall', x: 78, y: 63, hall: ['OBSERVATORY', '#5a6ab0'] }, { n: 'Geothermal Plant', k: 'hall', x: 76, y: 49, hall: ['POWER', '#c8a02a'] }, { n: 'Lush Jungle', k: 'camp', x: 66, y: 13 }, { n: 'Melemele Meadow', k: 'camp', x: 32, y: 24 },
    { n: 'Brooklet Hill', k: 'dock', x: 57, y: 17 }, { n: 'Exeggutor Island', k: 'dock', x: 38, y: 82 }, { n: 'Ruins of Hope', k: 'camp', x: 14, y: 76 }],
  lands: [{ k: 1, n: 'Mount Lanakila', x: 80, y: 77, r: 8.5 }, { k: 2, n: 'Haina Desert', x: 72, y: 72, r: 7.5, at: [70, 75] }, { k: 3, n: 'Wela Volcano Park', x: 82, y: 13, r: 8.5 }, { k: 4, want: 8, n: 'Lush Jungle', x: 64, y: 15, r: 8 }, { want: 9, n: 'Melemele Meadow', x: 32, y: 23, r: 6 }],
  wild: { own: 0.7, add: {
    tall: [[731, 7], [734, 7], [749, 3.5], [753, 3.5], [742, 3], [761, 2.5], [741, 2], [759, 2], [777, 2], [764, 0.8], [766, 0.6], [775, 0.6], [780, 0.3]], forest: [[731, 4], [753, 4], [755, 4], [761, 4], [759, 2.5], [742, 2], [764, 1.5], [766, 1.2], [775, 1]], grass: [[734, 7], [731, 6], [742, 3], [749, 3], [777, 2.5], [741, 2], [761, 2], [739, 1], [775, 0.6]], rock: [[739, 3], [749, 3], [734, 3], [757, 2], [774, 2], [741, 1.5], [777, 1], [780, 0.4]], shore: [[739, 5], [747, 5], [769, 4], [746, 3], [734, 2]], water: [[746, 7], [747, 5], [779, 4], [781, 0.5]],
    snow: [[739, 4], [734, 2], [744, 2], [780, 1.5], [774, 1.5]], desert: [[769, 4], [749, 3], [774, 2], [734, 2], [741, 1]], volcano: [[741, 3], [744, 2], [734, 2], [739, 1]], swamp: [[753, 3], [755, 3]], jungle: [[753, 5], [761, 5], [755, 4], [731, 4], [736, 3], [742, 3], [764, 2], [766, 2], [759, 2], [775, 1]], flowers: [[742, 6], [741, 5], [764, 3], [734, 2], [753, 2], [761, 2]], moon: [[734, 4], [774, 2], [755, 2]], tunnel: [[744, 4], [734, 3], [749, 2], [736, 2]], victory: [[744, 4], [774, 3], [780, 2], [759, 2], [766, 1]],
    cerulean: [[746, 4], [747, 3], [751, 3], [767, 2], [781, 1]], rodsea: [[746, 6], [747, 4], [767, 1], [728, 0.5], [781, 0.5]], rodlake: [[751, 4], [746, 2], [747, 1], [728, 0.5]], rodswamp: [[751, 5], [747, 2], [746, 2]], rodice: [[746, 4], [779, 2], [747, 2]], rodcave: [[751, 3], [746, 3], [747, 2], [781, 0.5]], tree: [[731, 5], [761, 5], [739, 4], [742, 2], [764, 1]] } },
  start: [[722], [725], [728], [736, 782, 749, 742, 759, 777, 778]],
  raids: [791, 792, 800],
  roam: [785, 786, 787, 788],
  roads: [['Hau’oli City', 'Aether Paradise', 'bar'], ['Heahea City', 'Aether Paradise', 'bar'], ['Po Town', 'Aether Paradise', 'bar'], ['Vast Poni Canyon', 'Aether Paradise', 'bar'], ['Iki Town', 'Hau’oli City'], ['Hau’oli City', 'Heahea City', 'bar'], ['Konikoni City', 'Malie City', 'bar'], ['Tapu Village', 'Exeggutor Island', 'bar'], ['Hau’oli City', 'Vast Poni Canyon', 'bar']] });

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
    { n: 'Dalizapa Passage', k: 'ruins', x: 41, y: 31, cave: { look: 0, up: 0, hab: 'moon', star: [36, 998, 142], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Alfornada Cavern', k: 'ruins', x: 24, y: 66, cave: { look: 1, up: 0, hab: 'tunnel', star: [208, 305, 95], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Zero Gate', k: 'ruins', x: 50, y: 61, cave: { look: 3, up: 2, hab: 'cerulean', star: [148, 131, 113], trove: { ultra: 4, full: 1, candy: 2 } } },
    { n: 'Glaseado Trail', k: 'ruins', x: 60, y: 24, cave: { look: 2, up: 2, hab: 'victory', star: [998, 247, 444, 611], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 41, y: 81, hall: ['LEAGUE', '#4a6ac0'] }, { n: 'Star Barrage', k: 'hall', x: 69, y: 38, hall: ['STAR', '#e0a03a'] }, { n: 'Glaseado Gym', k: 'hall', x: 42, y: 17, hall: ['GYM', '#5a9ac0'] }, { n: 'Tagtree Thicket', k: 'camp', x: 73, y: 25 }, { n: 'Los Platos', k: 'camp', x: 60, y: 82 },
    { n: 'Casseroya Lake', k: 'dock', x: 15, y: 30 }, { n: 'Dragonspine', k: 'camp', x: 34, y: 25 }, { n: 'East Beach', k: 'dock', x: 88, y: 50 }],
  lands: [{ k: 1, n: 'Glaseado Mountain', x: 47, y: 20, r: 11.5, at: [46, 24] }, { k: 2, n: 'Asado Desert', x: 20, y: 44, r: 9.5 }, { k: 3, want: 10, n: 'Area Zero', x: 50, y: 50, r: 11.5, at: [50, 51] }, { want: 7, n: 'Tagtree Thicket', x: 75, y: 27, r: 9 }, { want: 9, n: 'South Province', x: 62, y: 84, r: 9 }],
  // its Leaders and their badges (since 2.41.0), in the order of the picture (tools/gym/paldea.py). Seven towns have a Gym; Grusha's stands alone, up on the mountain
  pic: 'br_paldea.png?v=1', gyms: [
    { n: 'Katy', at: 'Cortondo', ty: 'Bug', badge: 'Bug Badge', tm: 'Aerial Ace', tone: '#f0bc48', team: [918, 919, 953, 214], d: 1.15, fl: ['#b0b870', '#bcc47c'], ar: '#c8b464', wall: '#7a6c3c', hi: 'The cake’s in the oven, so there’s time. Shall we?', out: 'How sweet! The Bug Badge is yours, and a bun for the road.' },
    { n: 'Brassius', at: 'Artazon', ty: 'Grass', badge: 'Grass Badge', tm: 'Solar Beam', tone: '#90c858', team: [192, 548, 928, 951], d: 1.4, fl: ['#9cb070', '#a8bc7c'], ar: '#b4bc78', wall: '#5c6c40', hi: 'Stand still! The light, the fear… A picture for the ages!', out: 'I weep! Such a masterpiece! The Grass Badge is yours.' },
    { n: 'Iono', at: 'Levincia', ty: 'Electric', badge: 'Electric Badge', tm: 'Thunder', tone: '#f8dc48', team: [939, 940, 404, 25], d: 1.1, fl: ['#54507c', '#5e5a88'], ar: '#6c64a0', wall: '#443f6c', hi: 'And we’re live! Wave to everyone before I zap you!', out: 'The chat’s all hearts for you! The Electric Badge is yours!' },
    { n: 'Kofu', at: 'Cascarrafa', ty: 'Water', badge: 'Water Badge', tm: 'Surf', tone: '#58a8f0', team: [976, 961, 963, 594], d: 0.9, fl: ['#c8d8d8', '#d4e2e2'], ar: '#4ca4c8', wall: '#5c8094', hi: 'Fresh from the market! Today I’m serving a big splash!', out: 'What a rich taste! The Water Badge is yours.' },
    { n: 'Larry', at: 'Medali', ty: 'Normal', badge: 'Normal Badge', tm: 'Facade', tone: '#b8bcc8', team: [982, 775, 396, 924], d: 0.87, fl: ['#b8a888', '#c4b494'], ar: '#ccbc9c', wall: '#6c604c', hi: 'It’s my lunch break. Let’s keep this short.', out: 'More work than I planned. The Normal Badge is yours.' },
    { n: 'Ryme', at: 'Montenevera', ty: 'Ghost', badge: 'Ghost Badge', tm: 'Shadow Ball', tone: '#b088f0', team: [971, 353, 778, 93], d: 0.7, fl: ['#40385a', '#494064'], ar: '#342c4c', wall: '#2c2542', hi: 'Mic check! My ghosts bring the beat. You bring the heat!', out: 'You stole my show! The Ghost Badge is yours.' },
    { n: 'Tulip', at: 'Alfornada', ty: 'Psychic', badge: 'Psychic Badge', tm: 'Psychic', tone: '#f484b8', team: [981, 955, 280, 96], d: 1.0, fl: ['#ccacc8', '#d6bad2'], ar: '#b484b8', wall: '#806088', hi: 'True beauty is in the mind. Let me see yours.', out: 'Flawless! The Psychic Badge suits you.' },
    { n: 'Grusha', at: 'GYM', ty: 'Ice', badge: 'Ice Badge', tm: 'Blizzard', tone: '#98d8f4', team: [614, 974, 872, 712], d: 0.85, fl: ['#c0d8e6', '#cee2ee'], ar: '#a4d0ea', wall: '#7898b4', hi: 'It’s cold up here, and a fall hurts. Still want to?', out: 'Nice landing. The Ice Badge is yours. Keep warm.' }],
  // Team Star (since 2.42.0; tools/rocket/star.py): pupils who would rather not go to school, and the bosses of four of their squads
  team: { n: 'Team Star', pic: 'br_star.png?v=1', pics: [[0], [1], [2], [3], [4], [5]], col: { a: '#f0b030', ring: '#c088ff', pale: '#dcc0ff', cloth: ['#1a1028', '#2e1e48', '#3e2a60', '#54407e'], band: '#2a1c44' }, mon: [965, 434, 228, 757, 624, 88, 453, 543, 56, 209, 39], loot: [996, 935, 921, 978, 967, 969, 926, 633, 147, 479, 885],
    sign: ['......#......', '......#......', '.....###.....', '.....###.....', '#############', '.###########.', '..#########..', '...#######...', '...#######...', '..####.####..', '..###...###..', '.##.......##.', '.#.........#.'],
    say: { out: 'Squad! Show them the school gate!', last: 'Start the engine! @, full speed!', ran: 'Skipping this lesson, too?', heal: 'A Super Potion! That much I did learn.' }, who: [
      { n: 'Star Grunt', d: 0.85, tone: '#b890f0', hi: ['No lessons today! And no visitors!', 'Halt! Show me your star! No star? Then out!', 'This is our hide-out. Class dismissed!'], out: ['And I still have homework…', 'Wait till I’ve cleaned my glasses!'] },
      { n: 'Star Grunt', d: 0.85, tone: '#f0a058', hi: ['Star glasses, star helmet. Jealous?', 'Got a note from your teacher? Didn’t think so!', 'We stick together here. You’re on your own!'], out: ['My helmet’s all crooked now!', 'The boss will put it right. Right?'] },
      { n: 'Mela', d: 1.05, tone: '#f86850', team: [228, 324, 965], hi: ['You walked right up to the fire. Mind your fingers.'], out: ['Burned out… But nobody splits up my squad!'] },
      { n: 'Giacomo', d: 0.95, tone: '#b088f0', team: [624, 198, 965], hi: ['You’re not on the guest list. I’ll play you out!'], out: ['Lights on, music off. Party’s over, everyone…'] },
      { n: 'Atticus', d: 1.12, tone: '#e070b0', team: [88, 434, 965], hi: ['Hold, stranger! Thou hast found the ninja’s den.'], out: ['Alas, I am undone! Squad, into the mist!'] },
      { n: 'Ortega', d: 0.75, tone: '#f4a8dc', team: [926, 183, 965], hi: ['Do you know who my father is? No? Then look at ME!'], out: ['That’s not fair! I had everything just the way I like it!'] }] },
  roads: [['Mesagoza', 'Zero Gate'], ['Mesagoza', 'Artazon'], ['Mesagoza', 'Cortondo'], ['Medali', 'Dalizapa Passage'], ['Dalizapa Passage', 'Glaseado Trail'], ['Glaseado Trail', 'Montenevera'], ['Medali', 'Cascarrafa'], ['Star Barrage', 'Zapapico'], ['Cortondo', 'Alfornada']] });

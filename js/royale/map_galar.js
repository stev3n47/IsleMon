'use strict';
// Royale: the map of Galar. The form is in maps.js.
mpAdd({ id: 'galar', gen: 8, n: 'Galar', say: 'Long and tall: meadows in the south, the Wild Area in the middle, towers in the north.', c: '#c08aff', s: 1808, rough: 36,
  bridge: 'brick',
  land: [[50, 88, 50, 70, 8.5], [36, 74, 68, 66, 9], [50, 66, 50, 40, 12], [34, 48, 62, 42, 10], [38, 33, 66, 30, 10], [50, 26, 50, 12, 8], [74, 38, 5], [30, 42, 6]],
  sea: [[80, 54, 90, 50, 8], [20, 60, 23, 58, 5], [28, 16, 6], [74, 14, 6], [44, 56, 2.6], [56, 60, 2.4]], isle: [[90, 78, 6], [14, 90, 7]],
  peaks: [[34, 34, 40, 44, 3], [64, 22, 70, 30, 3.6], [50, 32, 3], [12, 90, 3.4]], woods: [[34, 33, 5.5], [44, 86, 4], [92, 80, 4], [60, 84, 3]],
  towns: [
    { n: 'Hammerlocke', x: 51, y: 40, gym: 1, th: mpTh(2, 2, 'statue', 'fs', ['#5a6a8a', '#7a5a5a', '#6a6a7a', '#8a7a6a'], '#dad4ca', 'vn', { k: 'brick', rocks: 1, lm: mpLm('fbHammer', 'THE VAULT', 'Hammerlocke Castle', '#5a5a78', '#cfc8ba') }) },
    { n: 'Postwick', x: 50, y: 89, th: mpTh(0, 0, 'garden', 'fs', ['#a0703c', '#7a8a5a', '#8a5a42'], '#f0e6d0', 'ywp', { k: 'timber' }) },
    { n: 'Motostoke', x: 50, y: 70, gym: 1, th: mpTh(2, 4, 'statue', 'fs', ['#a0583c', '#8a4a3a', '#b8703c', '#6a5a52'], '#dcc2a4', 'nr', { k: 'brick', lm: mpLm('fbMotor', 'STEAM WORKS', 'Motostoke Steamworks', '#5a6a7a', '#b8644a') }) },
    { n: 'Turffield', x: 31, y: 74, gym: 1, th: mpTh(0, 0, 'tablet', 'fh', ['#5a9a4a', '#7ab05a', '#8a7a4a'], '#efe8d0', 'yw', { k: 'timber', lm: mpLm('fbStadium', 'STADIUM', 'Turffield Stadium', '#58a848', '#eef0f4') }) },
    { n: 'Hulbury', x: 71, y: 65, gym: 1, th: mpTh(1, 3, 'fountain', 'fw', ['#4a8ac0', '#e07a5a', '#5ab0b8'], '#f4f0e4', 'bry', { k: 'shore', water: 'harbor', lm: mpLm('beacon', 'LIGHTHOUSE', 'Hulbury Lighthouse', '#c84a4a', '#f6f4ee') }) },
    { n: 'Stow-on-Side', x: 31, y: 48, gym: 1, th: mpTh(0, 1, 'tablet', 'fs', ['#b07a4a', '#c8965a', '#8a6a4a'], '#ecd8b4', 'ny', { k: 'sun', rocks: 1 }) },
    { n: 'Ballonlea', x: 37, y: 31, gym: 1, th: mpTh(0, 0, 'tree', 'fb', ['#a04a9a', '#5a4ab0', '#c86ab0'], '#e8dcec', 'pvb', { k: 'timber', lm: mpLm('caps', 'GLOWCAPS', 'Glowcap Houses', '#a04a9a', '#efe6f2') }) },
    { n: 'Circhester', x: 63, y: 28, gym: 1, th: mpTh(1, 1, 'fountain', 'fs', ['#7a8aa8', '#6a7a92', '#a08a6a'], '#eee8da', 'wb', { k: 'timber', water: 'pond' }) },
    { n: 'Spikemuth', x: 75, y: 37, gym: 1, th: mpTh(0, 6, 'none', 'fs', ['#3a3a4a', '#5a3a6a', '#4a4a5a'], '#8a8494', 'pv', { k: 'steel', road: 'town', lamp: 1 }) },
    { n: 'Wyndon', x: 50, y: 11, th: mpTh(2, 5, 'fountain', 'fh', ['#5a6a9a', '#8a94b0', '#a05a6a', '#6a8ab0'], '#eeece8', 'rwb', { k: 'city', two: 0.7, lm: mpLm('fbRose', 'ROSE TOWER', 'Rose Tower', '#e04a7a', '#ece8f0') }) }],
  spots: [
    { n: 'Galar Mine', k: 'ruins', x: 40, y: 64, cave: { look: 1, up: 0, hab: 'tunnel', star: [839, 208, 305], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Max Lair', k: 'ruins', x: 13, y: 90, cave: { look: 3, up: 2, hab: 'cerulean', star: [131, 148, 221], trove: { ultra: 4, full: 1, ice: 1 } } },
    { n: 'Warm-Up Tunnel', k: 'ruins', x: 90, y: 75, cave: { look: 0, up: 0, hab: 'moon', star: [142, 36, 611], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Giant’s Cap', k: 'ruins', x: 61, y: 53, cave: { look: 2, up: 2, hab: 'victory', star: [887, 247, 444, 611], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 41, y: 10, hall: ['LEAGUE', '#8a3a6a', 'great8'] },
    { n: 'Energy Plant', k: 'hall', x: 63, y: 42, hall: ['POWER', '#c84a6a'] }, { n: 'Battle Tower', k: 'hall', x: 56, y: 22, hall: ['TOWER', '#5a6ab0'] }, { n: 'Slumbering Weald', k: 'camp', x: 42, y: 85 }, { n: 'Glimwood Tangle', k: 'camp', x: 33, y: 38 },
    { n: 'Lake of Outrage', k: 'dock', x: 40, y: 54 }, { n: 'Isle of Armor', k: 'dock', x: 92, y: 82 }, { n: 'Wedgehurst', k: 'camp', x: 58, y: 82 }],
  lands: [{ k: 1, n: 'Crown Tundra', x: 14, y: 90, r: 12, also: [{ n: 'Route 8 Snows', x: 66, y: 25, r: 10 }] }, { k: 2, n: 'Dusty Bowl', x: 53, y: 54, r: 7.5 }, { k: 4, want: 10, n: 'Glimwood Tangle', x: 33, y: 33, r: 9 }, { want: 9, n: 'Turffield Meadows', x: 34, y: 78, r: 8 }],
  // its Leaders and their badges (since 2.41.0), in the order of the picture (tools/gym/galar.py). Eight Gyms, as many as Leaders: Wyndon has the league instead of one
  pic: 'br_galar.png?v=1', gyms: [
    { n: 'Milo', at: 'Turffield', ty: 'Grass', badge: 'Grass Badge', tm: 'Bullet Seed', tone: '#8cc850', team: [830, 829, 420, 546], d: 1.5, fl: ['#8fae5c', '#9ab866'], ar: '#a8bc68', wall: '#5a6a38', hi: 'Morning! I’ve been lifting hay bales, so I’m nice and warm!', out: 'What a harvest! The Grass Badge is yours.' },
    { n: 'Nessa', at: 'Hulbury', ty: 'Water', badge: 'Water Badge', tm: 'Dive', tone: '#4aa8f0', team: [834, 118, 846, 279], d: 0.9, fl: ['#bcd8e4', '#c8e2ec'], ar: '#48a4d8', wall: '#4a7ca0', hi: 'I hope you can swim. My waves are big ones!', out: 'Swept off my own feet! The Water Badge is yours.' },
    { n: 'Kabu', at: 'Motostoke', ty: 'Fire', badge: 'Fire Badge', tm: 'Fire Blast', tone: '#f86a40', team: [851, 38, 58, 77], d: 0.97, fl: ['#6c4238', '#774b3f'], ar: '#5a302a', wall: '#4c2a26', hi: 'All these years, and my fire still burns. Come!', out: 'You lit a new fire in me! The Fire Badge is yours.' },
    { n: 'Bea', at: 'Stow-on-Side', ty: 'Fighting', badge: 'Fighting Badge', tm: 'Bulk Up', tone: '#f09858', team: [68, 237, 674, 853], d: 0.82, fl: ['#c0a078', '#ccac84'], ar: '#dcc490', wall: '#6c4c38', hi: 'I won’t waste words. My stance is ready. Is yours?', out: 'A strong arm and a calm heart. The Fighting Badge is yours.' },
    { n: 'Opal', at: 'Ballonlea', ty: 'Fairy', badge: 'Fairy Badge', tm: 'Calm Mind', tone: '#f0a0d8', team: [869, 303, 176, 684], d: 1.15, fl: ['#d4b4d4', '#dec2de'], ar: '#c494c8', wall: '#8a6090', hi: 'First a question, dear. How old do I look? Think hard!', out: 'There’s just enough pink in you! The Fairy Badge, dear.' },
    { n: 'Gordie', at: 'Circhester', ty: 'Rock', badge: 'Rock Badge', tm: 'Rock Tomb', tone: '#e0c080', team: [874, 213, 688, 837], d: 0.95, fl: ['#9c8c7c', '#a89888'], ar: '#b8a482', wall: '#6c5c50', hi: 'Got your eyes on me? Good. Now mind the rocks!', out: 'You moved a mountain! The Rock Badge is yours.' },
    { n: 'Marnie', at: 'Spikemuth', ty: 'Dark', badge: 'Dark Badge', tm: 'Thief', tone: '#f0609c', team: [861, 877, 559, 509], d: 0.85, fl: ['#40384c', '#494056'], ar: '#32293c', wall: '#2c2434', hi: 'Sorry ’bout the noise. They’re my fans. Ready?', out: 'You were ace. The Dark Badge is yours. No hard feelin’s.' },
    { n: 'Raihan', at: 'Hammerlocke', ty: 'Dragon', badge: 'Dragon Badge', tm: 'Dragon Claw', tone: '#f89048', team: [884, 443, 330, 610, 704], d: 0.7, fl: ['#54506a', '#5e5a74'], ar: '#40446a', wall: '#383450', hi: 'Smile! I take the picture before I win.', out: 'Right, this one I don’t post. The Dragon Badge is yours.' }],
  // Team Yell (since 2.42.0; tools/rocket/yell.py): Marnie's fans. They mean no harm, and it shows: they have only borrowed it
  team: { n: 'Team Yell', pic: 'br_yell.png?v=1', pics: [[0], [1], [2]], got: 'borrowed', col: { a: '#f0409c', cloth: ['#141218', '#26222e', '#36303f', '#463e50'], band: '#2a2230' }, mon: [263, 827, 859, 509, 559, 686, 434, 877, 835, 52], loot: [885, 884, 848, 876, 875, 878, 831, 610, 143, 131],
    sign: ['##.........##', '###.......###', '####.....####', '.####...####.', '..####.####..', '...#######...', '....#####....', '.....####....', '....####.....', '.....####....', '....####.....', '....###......', '....##.......', '....#........'],
    say: { out: 'Oi, you lot! Sing louder!', last: 'One more song! @, you’re on!', ran: 'Off before the encore? Fair enough.', heal: 'A Super Potion! The show goes on!' }, who: [
      { n: 'Yell Grunt', d: 0.85, tone: '#f470b0', hi: ['TOOOT! No ticket, no entry!', 'Shhh! It’s only a loan, for Marnie’s big show!', 'Go, Marnie! Oh. You’re not Marnie.'], out: ['My horn! You bent my horn!', 'Good match! Want a scarf?'] },
      { n: 'Yell Grunt', d: 0.85, tone: '#f470b0', hi: ['Hold my towel! No, the other end!', 'You can’t come in! We’re practisin’ our song!', 'Are you a fan too? No? Then shoo!'], out: ['I’ve no voice left anyway…', 'Please don’t tell Marnie!'] },
      { n: 'Piers', d: 0.65, tone: '#d8d8f0', team: [559, 686, 862], hi: ['Sorry ’bout this lot. They mean well. Let’s make it loud!'], out: ['That was the last song. Give it back, you lot, and go home.'] }] },
  roads: [['Postwick', 'Slumbering Weald'], ['Turffield', 'Max Lair'], ['Hulbury', 'Warm-Up Tunnel'], ['Motostoke', 'Hammerlocke'], ['Stow-on-Side', 'Glimwood Tangle'], ['Glimwood Tangle', 'Ballonlea'], ['Circhester', 'Battle Tower'], ['Battle Tower', 'Wyndon'], ['Postwick', 'Max Lair', 'bar']] });

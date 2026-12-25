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
    { n: 'Lavaridge Town', x: 27, y: 24, gym: 1, th: mpTh(0, 6, 'tablet', 'fs', ['#a04a34', '#8a3a30', '#c86a3a'], '#eedccc', 'rn', { rocks: 1, lm: mpLm('baths', 'STEAM BATHS', 'Steam Baths', '#8a4438', '#eedccc') }) },
    { n: 'Fortree City', x: 55, y: 14, gym: 1, th: mpTh(1, 0, 'tree', 'fb', ['#5a9a4a', '#3f8a5a', '#7aa04a'], '#e8dcc0', 'gyw', { road: 'path', lm: mpLm('lodge', 'CANOPY LODGE', 'Canopy Lodge', '#5f8f4a', '#e8dcc0') }) },
    { n: 'Lilycove City', x: 71, y: 23, th: mpTh(2, 5, 'fountain', 'fw', ['#d06a8a', '#5a8ad0', '#6ab0a0', '#e09a5a'], '#f6f2ec', 'prw', { water: 'harbor', lm: mpLm('dept', 'DEPT. STORE', 'Department Store', '#5a8a9a', '#eef2f2', 4) }) },
    { n: 'Mossdeep City', x: 88, y: 35, gym: 1, th: mpTh(1, 3, 'statue', 'fw', ['#6a8ab0', '#8a94b8', '#5aa6a0'], '#eef0f2', 'bw', { lm: mpLm('stars', 'STAR HOUSE', 'Star House', '#4f9c86', '#e9ebf0') }) },
    { n: 'Sootopolis City', x: 71, y: 53, gym: 1, th: mpTh(1, 5, 'fountain', 'fs', ['#e8ecf0', '#c8d8e4', '#a8c4d8'], '#ffffff', 'wb', { water: 'canal' }) }],
  spots: [
    { n: 'Meteor Falls', k: 'ruins', x: 13, y: 20, cave: { look: 0, up: 0, hab: 'moon', star: [371, 246, 142], trove: { moon: 1, candy: 2, ultra: 2 } } },
    { n: 'Granite Cave', k: 'ruins', x: 27, y: 58, cave: { look: 1, up: 0, hab: 'tunnel', star: [305, 208, 95], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Victory Road', k: 'ruins', x: 90, y: 68, cave: { look: 2, up: 2, hab: 'victory', star: [372, 247, 444, 375], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Seafloor Cavern', k: 'ruins', x: 58, y: 88, cave: { look: 3, up: 2, hab: 'cerulean', star: [131, 148, 350], trove: { ultra: 4, full: 1, water: 1 } } },
    { n: 'Pokémon League', k: 'hall', x: 90, y: 76, hall: ['LEAGUE', '#2f8a9a', 'great5'] },
    { n: 'New Mauville', k: 'hall', x: 51, y: 39, hall: ['POWER', '#c8a02a'] }, { n: 'Weather Institute', k: 'hall', x: 44, y: 12, hall: ['WEATHER', '#4a90b8'] }, { n: 'Petalburg Woods', k: 'camp', x: 15, y: 49 }, { n: 'Safari Zone', k: 'camp', x: 60, y: 24 },
    { n: 'Shoal Cave', k: 'dock', x: 90, y: 14 }, { n: 'Abandoned Ship', k: 'dock', x: 53, y: 70 }, { n: 'Fallarbor Farm', k: 'camp', x: 27, y: 11 }],
  lands: [{ k: 2, n: 'Route 111 Desert', x: 40, y: 34, r: 7.5 }, { k: 3, n: 'Mt. Chimney', x: 27, y: 35, r: 9.5 }, { k: 4, want: 8, n: 'Route 119 Jungle', x: 48, y: 18, x2: 60, y2: 14, r: 9 }],
  // its Leaders and their badges (since 2.41.0), in the order of the picture (tools/gym/hoenn.py)
  pic: 'br_hoenn.png?v=1', gyms: [
    { n: 'Roxanne', at: 'Rustboro City', ty: 'Rock', badge: 'Stone Badge', tm: 'Rock Tomb', tone: '#e0b090', team: [299, 74, 140, 138], d: 0.93, fl: ['#a09074', '#aa9a7e'], ar: '#bca678', wall: '#7a6850', hi: 'Lesson one: rocks. Please show me what you have learned!', out: 'Full marks! The Stone Badge is yours. Class dismissed.' },
    { n: 'Brawly', at: 'Dewford Town', ty: 'Fighting', badge: 'Knuckle Badge', tm: 'Bulk Up', tone: '#70bcf0', team: [297, 66, 308, 237], d: 0.75, fl: ['#c8b48a', '#d2be94'], ar: '#b8ccc0', wall: '#4c7088', hi: 'A big wave’s rolling in, dude. Can you ride it?', out: 'You rode it all the way to the beach! The Knuckle Badge is yours.' },
    { n: 'Wattson', at: 'Mauville City', ty: 'Electric', badge: 'Dynamo Badge', tm: 'Thunder', tone: '#f8cc40', team: [309, 81, 100, 179], d: 1.03, fl: ['#6a6450', '#756f5a'], ar: '#7c7868', wall: '#4c4638', hi: 'Wahahaha! You found the switch! Now for the big one!', out: 'Wahahaha! I’m out of sparks! The Dynamo Badge is yours.' },
    { n: 'Flannery', at: 'Lavaridge Town', ty: 'Fire', badge: 'Heat Badge', tm: 'Overheat', tone: '#f87848', team: [324, 218, 322, 228], d: 0.92, fl: ['#6c4034', '#77493c'], ar: '#56302a', wall: '#4c2c26', hi: 'I had a whole speech ready… Oh, forget it! Let’s burn!', out: 'I tried too hard, didn’t I? The Heat Badge is yours!' },
    { n: 'Norman', at: 'Petalburg City', ty: 'Normal', badge: 'Balance Badge', tm: 'Facade', tone: '#e88880', team: [288, 287, 327, 264], d: 0.8, fl: ['#a88a62', '#b2946c'], ar: '#d0b88c', wall: '#6c543c', hi: 'I won’t go easy on you. That would be no gift at all.', out: 'I lost, and I’m glad of it. The Balance Badge is yours.' },
    { n: 'Winona', at: 'Fortree City', ty: 'Flying', badge: 'Feather Badge', tm: 'Aerial Ace', tone: '#c0b0f8', team: [334, 277, 278, 227, 357], d: 0.95, fl: ['#94b894', '#a0c4a0'], ar: '#94c4e0', wall: '#587c60', hi: 'My birds and I dance above the clouds. Come up!', out: 'Such grace, with both feet on the ground! The Feather Badge is yours.' },
    { n: 'Tate and Liza', two: 1, at: 'Mossdeep City', ty: 'Psychic', badge: 'Mind Badge', tm: 'Calm Mind', tone: '#f0a0d0', team: [338, 337, 343, 178], d: 1.08, fl: ['#5c5488', '#665e94'], ar: '#504a80', wall: '#3c3664', hi: 'Tate: We share one mind! Liza:\u00a0And it says you lose!', out: 'Tate: Two of us… Liza:\u00a0…and one of you! The Mind Badge is yours.' },
    { n: 'Wallace', at: 'Sootopolis City', ty: 'Water', badge: 'Rain Badge', tm: 'Water Pulse', tone: '#68d0e0', team: [350, 118, 339, 341], d: 0.94, fl: ['#c0d8e0', '#cee4ea'], ar: '#50acd8', wall: '#6c9cb0', hi: 'Water can be gentle, and it can be cruel. Watch closely.', out: 'Bravo! What a performance! The Rain Badge is yours.' }],
  // the number says which of the two is about (since 2.42.0; tools/rocket/magma.py and aqua.py)
  team: [
    { n: 'Team Magma', pic: 'br_magma.png?v=1', pics: [[0], [1], [2], [3], [4]], col: { a: '#f06838', cloth: ['#1c0c10', '#4a1820', '#64202a', '#802c34'], band: '#2c1c20' }, mon: [261, 41, 322, 109, 218, 74, 343, 88, 66, 228], loot: [374, 371, 328, 359, 324, 303, 347, 280, 335, 246],
      sign: ['##.........##', '###.......###', '####.....####', '##.##...##.##', '##..##.##..##', '##...###...##', '##....#....##', '##.........##', '##.........##', '##....#....##', '##...###...##', '....#####....', '...#######...'],
      say: { out: 'You there! Smoke them out!', last: 'Then burn it all down. @, go!', ran: 'Running? How sensible.', heal: 'We came prepared. A Super Potion!' }, who: [
      { n: 'Magma Grunt', d: 0.85, tone: '#f07048', hi: ['This place is Team Magma’s now. Go home!', 'More land for everyone! None of it for you!', 'Nice hood? Thanks. Now scram!'], out: ['It’s hot under this hood anyway…', 'The leader will be furious!'] },
      { n: 'Magma Grunt', d: 0.85, tone: '#f07048', hi: ['You’re not from Aqua, are you? Out, either way!', 'We’re making history. And you’re in the way.', 'Don’t touch the drill!'], out: ['I only joined for the outfit!', 'Fine! See if I care!'] },
      { n: 'Maxie', d: 0.97, tone: '#f06070', team: [261, 41, 323], hi: ['The land feeds us all. We shall have more of it. Step aside.'], out: ['A miscalculation. Everyone out, before it erupts!'] },
      { n: 'Tabitha', d: 0.98, tone: '#d88098', team: [41, 109, 322], hi: ['Hee hee! Somebody took the wrong stairs!'], out: ['Oof… Not a word of this to Maxie!'] },
      { n: 'Courtney', d: 1.08, tone: '#c898e8', team: [261, 218, 322], hi: ['I have watched you… Your odds are… poor.'], out: ['Unexpected… I shall have to… study you.'] }] },
    { n: 'Team Aqua', pic: 'br_aqua.png?v=1', pics: [[0], [1], [2], [3], [4]], col: { a: '#4890f0', cloth: ['#0c1428', '#16305c', '#1e4078', '#2a5498'], band: '#182238' }, mon: [261, 41, 318, 88, 72, 320, 341, 278, 339, 116], loot: [349, 351, 131, 369, 366, 320, 363, 147, 222, 302],
      sign: ['......#......', '.....###.....', '....##.##....', '....##.##....', '...##...##...', '...##...##...', '..#########..', '..#########..', '.##.......##.', '.##.......##.', '##.........##', '###.......###', '.#.........#.'],
      say: { out: 'All hands! Over the side with them!', last: 'Here comes the big wave! @, sink them!', ran: 'Ha! Swim home, little fish!', heal: 'A drop of Super Potion, and off we go!' }, who: [
      { n: 'Aqua Grunt', d: 0.85, tone: '#68a8f4', hi: ['This place sails under Aqua’s flag now!', 'Land lubber! Off with you!', 'Seen anyone in a red hood? No? Then you’ll do!'], out: ['Man overboard!', 'The boss will make me scrub the deck…'] },
      { n: 'Aqua Grunt', d: 0.85, tone: '#68a8f4', hi: ['The sea was here first. So were we!', 'You’re out of your depth, sweetie.', 'Who let you on board?'], out: ['I’m seasick anyway!', 'Abandon ship!'] },
      { n: 'Archie', d: 0.98, tone: '#58b0f8', team: [261, 41, 319], hi: ['Ahoy, scamp! The sea wants its own back, and I’m its hand!'], out: ['Har har! You’ve got guts! Weigh anchor, we’re off!'] },
      { n: 'Shelly', d: 1.12, tone: '#70c8f0', team: [261, 88, 318], hi: ['Look at that. A minnow swims right into my net.'], out: ['Tch! Slippery little thing. Keep it, then.'] },
      { n: 'Matt', d: 1.05, tone: '#e0a070', team: [41, 72, 318], hi: ['Feel that, bro? That’s my heart! Come on, let’s go!'], out: ['Whoa! You hit like the tide, bro! I’m all fired up!'] }] }],
  roads: [['Petalburg City', 'Dewford Town', 'bar'], ['Abandoned Ship', 'Seafloor Cavern', 'bar'], ['Lilycove City', 'Mossdeep City', 'bar'], ['Mossdeep City', 'Sootopolis City', 'bar'], ['Lilycove City', 'Sootopolis City'], ['Mossdeep City', 'Victory Road', 'bar'], ['Mossdeep City', 'Shoal Cave', 'bar'], ['Slateport City', 'Abandoned Ship']] });

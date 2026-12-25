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
    { n: 'Olivine City', x: 19, y: 37, gym: 1, th: mpTh(1, 3, 'fountain', 'fw', ['#4a8ab8', '#6aa0b8', '#5a7a9a'], '#eef2f0', 'bw', { water: 'harbor', lm: mpLm('beacon', 'BEACON', 'Harbour Beacon', '#3a8f98', '#f4efe2') }) },
    { n: 'Cianwood City', x: 11, y: 76, gym: 1, th: mpTh(0, 1, 'none', 'fb', ['#5a8ab0', '#4a7a8a', '#7a9ab0'], '#efe8d6', 'bw', { rocks: 1, lm: mpLm('shop', 'PHARMACY', 'Pharmacy', '#7ab08a') }) },
    { n: 'Mahogany Town', x: 67, y: 28, gym: 1, th: mpTh(0, 2, 'tree', 'fs', ['#7a4a34', '#8a5a40', '#6a4a3a'], '#e8dcc8', 'rw', { lm: mpLm('shop', 'SOUVENIRS', 'Souvenir Shop', '#7a4a34') }) },
    { n: 'Blackthorn City', x: 88, y: 28, gym: 1, th: mpTh(1, 2, 'statue', 'fs', ['#4a4a62', '#5a5a7a', '#6a5a6a'], '#dedae0', 'vb', { rocks: 1, water: 'pond', lm: mpLm('chime', 'CHIMES', 'Chime House', '#4f6a8a', '#dedae0') }) }],
  spots: [
    { n: 'Union Cave', k: 'ruins', x: 60, y: 69, cave: { look: 0, up: 0, hab: 'moon', star: [131, 95, 246], trove: { water: 1, candy: 2, ultra: 2 } } },
    { n: 'Mt. Mortar', k: 'ruins', x: 54, y: 24, cave: { look: 1, up: 0, hab: 'tunnel', star: [208, 95, 305], trove: { maxrev: 1, great: 4, candy: 1 } } },
    { n: 'Dragon’s Den', k: 'ruins', x: 87, y: 12, cave: { look: 2, up: 2, hab: 'victory', star: [148, 247, 444, 611], trove: { candy: 3, maxrev: 1, key: 1 } } },
    { n: 'Ice Path', k: 'ruins', x: 78, y: 30, cave: { look: 3, up: 1, hab: 'cerulean', star: [131, 148, 221], trove: { ultra: 3, ice: 1, candy: 2 } } },
    { n: 'Pokémon League', k: 'hall', x: 91, y: 60, hall: ['LEAGUE', '#a8483a', 'great4'] },
    { n: 'Radio Tower', k: 'hall', x: 50, y: 60, hall: ['RADIO', '#c84a4a'] }, { n: 'Rocket Hideout', k: 'hall', x: 60, y: 17, hall: ['STORE', '#5a5a6a'] }, { n: 'Ilex Forest', k: 'camp', x: 42, y: 75 }, { n: 'National Park', k: 'camp', x: 33, y: 50 },
    { n: 'Moomoo Farm', k: 'camp', x: 29, y: 29 }, { n: 'Lake of Rage', k: 'dock', x: 75, y: 13 }, { n: 'Whirl Islands', k: 'dock', x: 17, y: 59 }, { n: 'Ruins of Alph', k: 'camp', x: 53, y: 51 }],
  lands: [{ k: 1, n: 'Mt. Silver', x: 92, y: 47, r: 10 }, { k: 2, n: 'Ruins of Alph', x: 53, y: 51, r: 7.5 }, { k: 4, n: 'Lake of Rage', x: 67, y: 12, r: 10.5 }, { want: 7, n: 'Ecruteak Woods', x: 38, y: 28, r: 11 }],
  // its Leaders and their badges (since 2.41.0), in the order of the picture (tools/gym/johto.py)
  pic: 'br_johto.png?v=1', gyms: [
    { n: 'Falkner', at: 'Violet City', ty: 'Flying', badge: 'Zephyr Badge', tm: 'Fly', tone: '#8cc4f8', team: [16, 164, 84, 277], d: 1.35, fl: ['#a8c4dc', '#b4cfe5'], ar: '#8fbce4', wall: '#5c7c9c', hi: 'My father gave me these birds. Let me show you the sky!', out: 'Down to earth again… The Zephyr Badge is yours. Fly well!' },
    { n: 'Bugsy', at: 'Azalea Town', ty: 'Bug', badge: 'Hive Badge', tm: 'Giga Drain', tone: '#a8d048', team: [123, 10, 13, 127], d: 1.3, fl: ['#7c9a54', '#87a65e'], ar: '#a4bc58', wall: '#4f6a3a', hi: 'I know all there is to know about bugs. Take notes!', out: 'Wow! That goes into my notebook. The Hive Badge is yours.' },
    { n: 'Whitney', at: 'Goldenrod City', ty: 'Normal', badge: 'Plain Badge', tm: 'Strength', tone: '#f898b8', team: [241, 39, 203, 190], d: 0.62, fl: ['#e4bcc8', '#ecc8d2'], ar: '#f4d8d0', wall: '#b87890', hi: 'Aren’t they cute? Mine are! And now they roll you flat!', out: 'Waaah! You meanie! *sniff* Fine, here’s your Plain Badge.' },
    { n: 'Morty', at: 'Ecruteak City', ty: 'Ghost', badge: 'Fog Badge', tm: 'Shadow Ball', tone: '#a890f8', team: [92, 200, 425, 354], d: 1.35, fl: ['#43384f', '#4b4058'], ar: '#352c4c', wall: '#2e2742', hi: 'I can see what others can’t. Right now I see you losing.', out: 'That, I did not see. The Fog Badge is yours.' },
    { n: 'Chuck', at: 'Cianwood City', ty: 'Fighting', badge: 'Storm Badge', tm: 'Brick Break', tone: '#e89060', team: [62, 56, 237, 308], d: 0.95, fl: ['#8a6a4c', '#957456'], ar: '#d0bc84', wall: '#5a4030', hi: 'Wahaha! I train under a waterfall! What do YOU do?', out: 'Wahaha! What a punch! The Storm Badge is yours!' },
    { n: 'Jasmine', at: 'Olivine City', ty: 'Steel', badge: 'Mineral Badge', tm: 'Iron Tail', tone: '#a8ccdc', team: [208, 81, 227, 304], d: 0.8, fl: ['#8e9aa8', '#99a5b3'], ar: '#b0bcc8', wall: '#5c6878', hi: 'Um… Steel looks cold, but it’s warm inside. Shall we?', out: 'You are strong, and kind too. Please take the Mineral Badge.' },
    { n: 'Pryce', at: 'Mahogany Town', ty: 'Ice', badge: 'Glacier Badge', tm: 'Ice Beam', tone: '#98e0f8', team: [221, 87, 215, 225], d: 0.83, fl: ['#bcd8e6', '#cae2ee'], ar: '#a8daf0', wall: '#7aa4c0', hi: 'Fifty winters I have trained in the snow. Mind your step.', out: 'So even this ice melts. The Glacier Badge is yours.' },
    { n: 'Clair', at: 'Blackthorn City', ty: 'Dragon', badge: 'Rising Badge', tm: 'Dragon Claw', tone: '#7898f8', team: [230, 147, 334, 371], d: 1, fl: ['#3c4460', '#454e6c'], ar: '#34487a', wall: '#2c3350', hi: 'Nobody masters dragons as I do. You? Don’t make me laugh!', out: 'I don’t accept this! …Fine. The Rising Badge. Now go!' }],
  // Team Rocket, as it is here (since 2.42.0; tools/rocket/johto.py)
  team: { n: 'Team Rocket', pic: 'br_rocket_johto.png?v=1', pics: [[0], [1], [2], [3], [4], [5]], mon: [19, 41, 109, 23, 88, 96, 48, 228, 198, 43, 167, 190], loot: [79, 147, 246, 175, 131, 214, 241, 227, 213, 234], who: [
    { n: 'Rocket Grunt', d: 1, tone: '#e04858', hi: ['Team Rocket is back! And this place is ours!', 'Move along! There’s nothing to steal here. Not any more!', 'Another kid? Go, my Pokémon!'], out: ['I should have stayed in Mahogany…', 'The bosses will have my hat for this!'] },
    { n: 'Rocket Grunt', d: 1, tone: '#e04858', hi: ['No visitors! We’re on the air!', 'You don’t look like one of us, honey.', 'Hands off! We stole it first!'], out: ['Hmph! Beginner’s luck!', 'I’m going back to selling souvenirs!'] },
    { n: 'Petrel', d: 1.08, tone: '#b088e0', team: [41, 19, 109], hi: ['Who am I today? The Director? Your grandma? Guess!'], out: ['Not even my best mask helps now… Exit, stage left!'] },
    { n: 'Proton', d: 1.05, tone: '#68c8b4', team: [19, 41, 109], hi: ['They say nobody here is scarier than me. They are right.'], out: ['Enjoy it while it lasts. I never forget a face.'] },
    { n: 'Archer', d: 1.05, tone: '#78c8d8', team: [41, 109, 228], hi: ['Giovanni will come back to us. You won’t be in his way.'], out: ['All that work… undone by one trainer. Team Rocket, fall back!'] },
    { n: 'Ariana', d: 1.12, tone: '#e05050', team: [23, 43, 198], hi: ['What a brave little face. It will look better in tears.'], out: ['Keep the poor thing, then. We take what we want anyway!'] }] },
  roads: [['Olivine City', 'Whirl Islands'], ['Whirl Islands', 'Cianwood City'], ['Mahogany Town', 'Ice Path'], ['Ice Path', 'Blackthorn City'], ['Ecruteak City', 'Olivine City'], ['Goldenrod City', 'National Park'], ['National Park', 'Ecruteak City'], ['Azalea Town', 'Ilex Forest'], ['Ilex Forest', 'Goldenrod City'], ['Violet City', 'Union Cave'], ['Union Cave', 'Azalea Town']] });

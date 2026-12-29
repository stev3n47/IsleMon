'use strict';
// Royale: the day's twist (since 2.51.0): what is different about today's match, the same for everyone.
// ===== A TWIST EVERY DAY =====
// Today's match has one rule of its own, by the date (twOf): twenty-one of them take turns. There are ten maps, so the same twist comes to the same map again only after 210 days.
// It goes with the day, not with the rules: a link to today's match needs nothing more, the match counts as it always did, and played from a link days later it is a match like any other.
// B.tw is its name ('' in every other match), plain data, so a match you left comes back with it. What each does stands where that happens: twIs(B, 'xp') in brXp, and so on; this file has the words,
// the pictures and what a day does to who lives here and who you can start with.
const TW_KIND = { water: T_WATER, fire: T_FIRE, grass: T_GRASS, elec: T_ELEC, ghost: T_GHOST, ice: T_ICE, dragon: T_DRAGON, fairy: T_FAIRY, fight: T_FIGHT }; // the days of one type
const TW_DAYS = ['key', 'water', 'egg', 'shiny', 'fire', 'xp', 'eevee', 'ghost', 'rich', 'giant', 'elec', 'heart', 'rain', 'dragon', 'bag', 'grass', 'sale', 'ice', 'sun', 'fairy', 'fight']; // (the order they come in; never change it for days that have been)
const TW = { // each: its name, what it does (after "Today" or on its own), its picture and colour
  key: ['Mega day', 'Everyone starts with a Key Stone, and all six partners can Mega Evolve once they are fully grown.', 'helix', '#ff9ae0'],
  egg: ['Egg day', 'There are nests all over the island, and eggs hatch twice as fast.', 'egg', '#ffe9b8'],
  shiny: ['Glitter day', 'Shiny Pokémon come 15 times as often.', 'spark', '#ffe14a'],
  xp: ['Growth day', 'Every Pokémon gets twice the EXP.', 'sprout', '#9be36b'],
  eevee: ['Eevee day', 'Everyone starts with one of Eevee’s evolutions.', 'paw', '#e0b27a'],
  rich: ['Payday', 'Everyone starts with ₽5000, and whoever you beat pays you double.', 'coin', '#ffd23f'],
  giant: ['Little giants', 'Everyone starts with one of the rare ones that grow strongest, like Dratini or Beldum.', 'claw', '#8fb4ff'],
  heart: ['Friendship day', 'Whoever you catch is attached to you at once, with two hearts.', 'heart', '#ff7aa8'],
  rain: ['Rainy day', 'It rains from start to end. Water moves hit harder, Fire moves softer.', 'drop', '#7ac0ff'],
  sun: ['Sunny day', 'The sun burns from start to end. Fire moves hit harder, Water moves softer.', 'sun', '#ffc04a'],
  bag: ['Full bags', 'Everyone sets out with a bag full of good things.', 'bag', '#ff9a5a'],
  sale: ['Sale', 'Everything at the Poké Marts costs half.', 'tag', '#7fe0c0'],
  water: ['Water day', 'Every wild Pokémon is a Water type.', 'drop', '#5aa8ff'], fire: ['Fire day', 0, 'flame', '#ff8a4a'], grass: ['Grass day', 0, 'leaf', '#7fd86a'], elec: ['Electric day', 0, 'bolt', '#ffe04a'], ghost: ['Ghost day', 0, 'candle', '#b79cff'],
  ice: ['Ice day', 0, 'flake', '#a8ecff'], dragon: ['Dragon day', 0, 'claw', '#8c9cff'], fairy: ['Fairy day', 0, 'star', '#ffb4dc'], fight: ['Fighting day', 0, 'clash', '#ff9066'] };
function twOf(n) { const k = TW_DAYS.length; return TW_DAYS[((n - MP_DAY0) % k + k) % k]; } // the twist of a day (never change this: everyone has to get the same)
function twIs(B, k) { return !!B && B.tw === k; }
function twNm(k) { return TW[k] ? TW[k][0] : ''; }
function twWhat(k) { return !TW[k] ? '' : TW[k][1] || 'Every wild Pokémon on land is ' + (/^(Ice|Elec)/.test(TW[k][0]) ? 'an ' : 'a ') + TW[k][0].slice(0, -4) + ' type.'; }
function twSay(B) { return B && B.tw ? twNm(B.tw) + ': ' + twWhat(B.tw) : ''; } // in a line, on the partners' card
// ----- who lives here: a day of one type -----
function twPure(d, ty) { const line = [d]; for (let i = 0; i < line.length; i++) (BR_EVO[line[i]] || []).forEach(function (e) { if (line.indexOf(e[0]) < 0) line.push(e[0]); }); return line.every(function (k) { return !!BYDEX[k] && BYDEX[k].ty.indexOf(ty) >= 0; }); } // of this type now and whatever it becomes
function twMix(C, seed, tw) { // C: the island's mix. Everywhere on land only those of the type are left, and where that is too few some from elsewhere fill it up; on Water day in the water as well
  const ty = TW_KIND[tw]; if (ty === undefined) return C; const R = brRng(seed, 25), O = {}, all = [], K = {}, has = function (d) { return K[d] === undefined ? (K[d] = twPure(d, ty)) : K[d]; }, seen = {};
  [C, BR_HAB, MP_HAB].forEach(function (T, i) { for (const h in T) if (!/^rod/.test(h) && h !== 'water') T[h].forEach(function (e) { if (!seen[e[0]] && has(e[0]) && !(i && LG_FIRST.has(e[0]))) { seen[e[0]] = 1; all.push([R() + (i ? 1 : 0), e[0]]); } }); }); all.sort(function (a, b) { return a[0] - b[0]; }); // (those of this island first)
  for (const h in C) { const sea = h === 'water' || /^rod/.test(h); if (sea && ty !== T_WATER) { O[h] = C[h]; continue; } const L = C[h].filter(function (e) { return has(e[0]); }); if (!sea || !L.length) for (let i = 0; i < all.length && L.length < 7; i++) if (!L.some(function (e) { return e[0] === all[i][1]; })) L.push([all[i][1], 5]); O[h] = L; } return O; }
// ----- who you can start with: three of the days have partners of their own -----
const TW_START = { key: [4, 252, 246, 92, 280, 63, 447, 228, 79, 318, 333, 309, 602, 361, 529, 353, 427, 559, 322], giant: EG_RARE, eevee: [134, 135, 136, 196, 197, 470, 471, 700] };
function twOffer(seed, tw) { // six of them, for Mega day no two alike; null: the usual six
  const L = TW_START[tw]; if (!L) return null; const R = brRng(seed, 26); for (let k = 0; ; k++) { const Q = L.map(function (d) { return [R(), d]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }), O = []; Q.forEach(function (d) { if (O.length < 6 && (tw !== 'key' || k > 60 || brStartFair(O.concat([d])))) O.push(d); }); if (O.length === 6) return O; } }
function twFoes(B) { // (from brStart, with random numbers of its own) the rivals start with the same kind of partner on those days that say "everyone", and everyone has what the day gives
  const L = B.tw === 'giant' || B.tw === 'eevee' ? TW_START[B.tw] : null; if (L) B.others.forEach(function (o) { o.poke = brMon(L[Math.floor(Math.random() * L.length)], B.lv0, o.poke.x, o.poke.y); o.party = [o.poke]; o.pref = brPref(o.poke); });
  if (B.tw === 'key') B.tr.forEach(function (t) { t.bag.key = 1; }); if (B.tw === 'rich') B.tr.forEach(function (t) { t.cash = MT_CASH * 10; }); }
function twPartners(seed, map, tw) { return twOffer(seed, tw) || brStartOffer(seed, map); } // the six of a match
function twTell(B) { if (B.tw || B.cup) brTip(B, B.cup ? cuTip(B) : twSay(B), false, '', 420); } // as you set out
function twStrip(B, x, y, w) { // on the partners' card: its picture, its name, and what it does. Without y: how high it will be
  if (!B.tw && !B.cup) return 0; const S = B.cup ? cuStrip(B) : [(B.day ? 'TODAY: ' : 'THAT DAY: ') + twNm(B.tw).toUpperCase(), twWhat(B.tw), TW[B.tw][3], twPic(B.tw)]; /* (or, since 2.52.0, which match of a cup it is) */ ctx.font = '700 12px system-ui,sans-serif'; const L = brWrapTxt(S[1], w - 58), h = 28 + L.length * 15; if (y === undefined) return h + 8;
  const c = S[2], I = S[3]; hudRound(ctx, x, y, w, h, 10); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); hudRound(ctx, x, y, 4, h, 2); ctx.fillStyle = c; ctx.fill(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; { const k = I.width === 17 ? 2 : 1.6; ctx.drawImage(I, Math.round(x + 28 - I.width * k / 2), Math.round(y + h / 2 - I.height * k / 2), I.width * k, I.height * k); } ctx.imageSmoothingEnabled = sm;
  ctx.textAlign = 'left'; ctx.font = '900 13px system-ui,sans-serif'; ctx.fillStyle = c; ctx.fillText(S[0], x + 54, y + 18); ctx.font = '700 12px system-ui,sans-serif'; ctx.fillStyle = '#e4e8ff'; for (let i = 0; i < L.length; i++) ctx.fillText(L[i], x + 54, y + 34 + i * 15); return h + 8; }
// ----- its picture: 17 by 17, like the medals' -----
const TW_ART = { drop: '........#......../.......#o#......./.......#o#......./......#ooo#....../......#ooo#....../.....#ooooo#...../....#ooooooo#..../....#ooooooo#..../...#ooooooooo#.../...#o*ooooooo#.../...#o*ooooooo#.../...#o**oooooo#.../...#oo**ooooo#.../....#oo**ooo#..../.....#ooooo#...../......#####....../.................',
  coin: '................./.....#######...../....#ooooooo#..../...#oo#####oo#.../..#oo##ooo##oo#../..#oo#o***o#oo#../..#oo#o*o**#oo#../..#oo#o***o#oo#../..#oo#o*ooo#oo#../..#oo#o*ooo#oo#../..#oo##ooo##oo#../...#oo#####oo#.../....#ooooooo#..../.....#######...../................./................./.................',
  bag: '......#####....../.....#o...o#...../.....#o...o#...../....#########..../...#ooooooooo#.../..#ooooooooooo#../..#o#########o#../..#ooooo#ooooo#../..#oooo#*#oooo#../..#ooooo#ooooo#../..#ooooooooooo#../..#o*********o#../..#o*********o#../..#ooooooooooo#../...###########.../................./.................',
  tag: '.........######../........#ooooo#../.......#ooo##o#../......#oooo##o#../.....#oooooooo#../....#o*oooooo#.../...#ooo*ooo*o#.../..#oooooo*ooo#.../.#oo*ooo*ooo#..../.#ooo*ooooo#...../.#oooooo*o#....../..#ooooo*#......./...#oooo#......../....#oo#........./.....##........../................./.................',
  leaf: '................./...........#####./........###oooo#./......##ooooo*o#./.....#oooooo*oo#./....#oooooo*ooo#./...#oooooo*ooo#../...#ooooo*oooo#../..#ooooo*ooooo#../..#oooo*ooooo#.../..#ooo*ooooo#..../..#oo*ooooo#...../...#*ooo###....../..#*####........./.#*#............./.##............../.................',
  flake: '........#......../.....#.#.#......./......###......../.#..#..#..#..#.../..##...#...##..../..###..#..###..../.....#.#.#......./......###......../.#############.../......###......../.....#.#.#......./..###..#..###..../..##...#...##..../.#..#..#..#..#.../......###......../.....#.#.#......./........#........',
  paw: '................./....##...##....../...#oo#.#oo#...../...#oo#.#oo#...../.##.##...##.##.../#oo#.......#oo#../#oo#..###..#oo#../.##..#ooo#..##.../....#ooooo#....../...#ooooooo#...../..#ooooooooo#..../..#ooooooooo#..../..#oo#####oo#..../...##.....##...../................./................./.................' };
const twPics = {}; function twPic(k) { // a canvas of it
  if (twPics[k]) return twPics[k]; const v = document.createElement('canvas'), W = TW[k]; v.width = v.height = 17; const g = v.getContext('2d'), A = TW_ART[W[2]] ? TW_ART[W[2]].split('/') : mlEmb(W[2]), flat = !/o/.test(A.join('')), C = { '#': flat ? W[3] : '#2a1430', o: W[3], '*': '#ffffff' };
  A.forEach(function (r, j) { for (let i = 0; i < 17; i++) { const c = C[r[i]]; if (c) { g.fillStyle = c; g.fillRect(i, j, 1, 1); } } }); return (twPics[k] = v); }

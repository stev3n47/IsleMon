'use strict';
// Royale: medals (since 2.34.0): what there is to win, what counts for it, and what is kept. How they look is in medalart.js, the moment you get one in medalkit.js, the trainer card in medalcard.js.
// ===== MEDALS =====
// They are honour only: nothing in a match is easier or harder for having one. What a medal asks for is a number that only grows: read from your record where that holds it already (so an old save has its
// medals the moment it is opened), and counted in st.br.ml where nothing did. The rules for what counts are the record's own (brRecord): the whole match, the quick one, teams of two, today's match and a room with
// the usual rules do; a match with changed rules, practice (B.prac) and watching do not.
//
// One more medal is one more row in ML, and its emblem in ML_ART. A row: id (never change it: saves know it), g its group, a its emblem, c2 the emblem's second colour, n its name, v what each step takes, m the metal of
// each step (without: by how many there are), t what to do, for the first step and for a higher one ('#' is the number; or a function of the step), h a hint: the medal stays hidden until you have it.
// How far you are comes from f(R, X, B): R is st.br, X is st.br.ml, B the match going on if it counts and is not in your record yet; or from k, a counter other files add to with mlDid(B, k, n); or from l, a list
// of different things, by number, that they add to with mlKind(B, l, v). A new list says what may stand in it: ok(v). A new counter or list needs nothing else, and a new group is one more row in ML_GR.
const ML_GR = [ // the groups: name, enamel, and the ribbon's stripes from the outside in
  { n: 'The way up', en: '#1f3a7a', rb: ['#f2c94c', '#1c2f66', '#3558b0', '#ffffff'] }, { n: 'Battle', en: '#8c2030', rb: ['#f4f0e6', '#7a1626', '#d23a44', '#f4f0e6'] }, { n: 'Catching', en: '#1c6a44', rb: ['#f2e29a', '#145236', '#36a868', '#f2e29a'] },
  { n: 'The island', en: '#125c74', rb: ['#ff9f4a', '#0f4a60', '#2a9ab4', '#ff9f4a'] }, { n: 'Heart', en: '#5e2f80', rb: ['#ff9ec4', '#4a2068', '#9a5cc8', '#ff9ec4'] }];
const ML_MN = ['Bronze', 'Silver', 'Gold', 'Platinum'], ML_BY = [[], [2], [0, 2], [0, 1, 2], [0, 1, 2, 3]]; // the metals' names, and which a medal's steps have
const ML_THIN = 15, ML_DRY = 1; // with how much HP left a win hangs by a thread, and how many KOs a quiet one may have
const ML_BG = 11, ML_REG = 4, ML_SKYS = [1, 2], ML_RIDE = ['land', 'surf', 'fly']; // the badges and the landscapes these medals mean: as many as the island had Leaders in 2.34.0, the first eleven in GY_LEAD, and snow, desert, volcano and swamp (rgAt), however many come later; the skies that count (wxNow: rain, sun), the ways to ride
function mlSum(R, k) { return R[k] + R.q[k] + R.t[k]; } // over all three records: whole matches, quick ones, teams of two
function mlBgs(R, a, n) { return R.bg.slice(a, a + n).filter(Boolean).length; } // how many different badges you have of the n Leaders from place a on in GY_LEAD (more of them may come after these)
function mlBgAll(R) { return Object.keys(R.bm || {}).reduce(function (n, k) { return n + R.bm[k].filter(Boolean).length; }, mlBgs(R, 0, ML_BG)); } // and of all regions together (since 2.46.9: whoever played in Hoenn got nowhere with this medal)
const ML = [], ML_ID = {}, ML_C = ['top', 'streak', 'best', 'day', 'rstreak', 'rbest', 'most', 'chain']; // every medal, by number and by id; and every counter that is kept
let mlTw = null; function mlTowns() { if (!mlTw) { mlTw = ISL_TOWNS.slice(); MP.forEach(function (P) { (P.towns || []).forEach(function (T) { if (mlTw.indexOf(T.n) < 0) mlTw.push(T.n); }); }); } return mlTw; } // every town there is, Kanto's first (since 2.46.3: for eight regions none had counted). A save keeps their places in this list, so a new one may only come at its end
const ML_L = { free: function (v) { return !!BYDEX[v]; }, mega: function (v) { return !!MEGA[v]; }, reg: function (v) { return v > 0 && v <= ML_REG; }, wreg: function (v) { return v > 0 && v <= ML_REG; }, town: function (v) { return v < mlTowns().length; }, sky: function (v) { return ML_SKYS.indexOf(v) >= 0; }, ride: function (v) { return v < ML_RIDE.length; }, type: function (v) { return v < TY.length; } }; // every list, and what may stand in it
function mlAdd(L) { L.forEach(function (M) { M.i = ML.length; ML.push(M); ML_ID[M.id] = M; if (M.k && ML_C.indexOf(M.k) < 0) ML_C.push(M.k); if (M.l && M.ok) ML_L[M.l] = M.ok; }); } // rows for the table. Another file may add its own, as long as it stands before room.js, which reads the save
mlAdd([
  { id: 'land', g: 0, a: 'land', c2: '#ff7a5a', n: 'First landing', v: [1, 25, 100], t: ['Play a match to its end', 'Play # matches to the end'], f: function (R) { return mlSum(R, 'n'); } },
  { id: 'win', g: 0, a: 'crown', c2: '#ff5a6a', n: 'Last one standing', v: [1, 10, 50, 150], t: ['Win a match', 'Win # matches'], f: function (R) { return mlSum(R, 'w'); } },
  { id: 'top', g: 0, a: 'steps', c2: '#ffe27a', n: 'So close', v: [1, 10, 40], t: ['Finish in the top three', 'Finish in the top three # times'], f: function (R, X) { return X.c.top; } },
  { id: 'row', g: 0, a: 'flame', c2: '#ffb02e', n: 'On a roll', v: [2, 3, 5], t: ['Win # matches in a row', 'Win # matches in a row'], f: function (R, X) { return X.c.best; } },
  { id: 'quick', g: 0, a: 'glass', c2: '#ffd98a', n: 'Short and sweet', v: [1, 10, 30], t: ['Win a quick match', 'Win # quick matches'], f: function (R) { return R.q.w; } },
  { id: 'day', g: 0, a: 'sun', c2: '#ffb02e', n: 'Every morning', v: [1, 7, 30], t: ['Play today’s match', 'Play today’s match on # different days'], f: function (R, X) { return X.c.day; } },
  { id: 'rung', g: 0, a: 'ladder', c2: '#ffe27a', n: 'Up the ladder', v: [3, 6, 9, LD_TOP], t: function (n) { return 'Reach ' + ldNm(n) + ' on the ladder'; }, f: function (R) { return R.ld.b; } },
  { id: 'champ', g: 0, a: 'laurel', c2: '#ffd23f', n: 'Better than the best', v: [1, 5, 20], t: ['Beat the Champion', 'Beat the Champion # times'], k: 'champ' },
  { id: 'journey', g: 0, a: 'flag', c2: '#ffe27a', n: 'The long way round', v: [1, 3, 6, 9], t: ['Beat a region’s Champion in the final match', 'Beat the Champions of # regions in the final match'], f: function () { return jnWins(); } }, // (since 2.60.0)
  { id: 'tower', g: 0, a: 'tower', c2: '#ffe08a', n: 'Head in the clouds', v: [5, 10, 20, 30], t: ['Beat # floors of the Battle Tower in one climb', 'Beat # floors of the Battle Tower in one climb'], f: function (R) { return R.bt.b; } }, // (since 2.75.0)
  { id: 'photo', g: 3, a: 'camera', c2: '#ffd9a0', n: 'Good eye', v: [5, 12, 20, 30], t: ['Find # things from the list of your photo album', 'Find # things from the list of your photo album'], f: function () { return alHas(); } }, // (since 2.76.0)
  { id: 'rival', g: 0, a: 'clash', c2: '#ffe27a', n: 'Always ahead', v: [3, 5, 10], t: ['Do better than your rival # matches in a row', 'Do better than your rival # matches in a row'], f: function (R, X) { return X.c.rbest; } },
  { id: 'ko', g: 1, a: 'burst', c2: '#ffc04a', n: 'Knockout', v: [1, 50, 250, 1000], t: ['Knock out a trainer', 'Knock out # trainers'], f: function (R, X, B) { return mlSum(R, 'k') + (B ? B.self.kills || 0 : 0); } },
  { id: 'hunt', g: 1, a: 'claw', c2: '#ffffff', n: 'Unstoppable', v: [3, 5, 8], t: ['Knock out # trainers in one match', 'Knock out # trainers in one match'], f: function (R, X, B) { return Math.max(X.c.most, B ? B.self.kills || 0 : 0, R.hf.reduce(function (a, W) { return Math.max(a, W.k); }, R.day ? R.day.k : 0)); } },
  { id: 'gym', g: 1, a: 'gem', c2: '#6fd8ff', n: 'Challenger', v: [1, 10, 50], t: ['Win a Gym battle', 'Win # Gym battles'], f: function (R) { return Object.keys(R.bm || {}).reduce(function (n, k) { return n.concat(R.bm[k]); }, R.bg).reduce(function (a, b) { return a + b; }, 0); } }, // (since 2.41.0 with those of the regions)
  { id: 'badge', g: 1, a: 'ring', c2: '#ffe27a', n: 'Badge case', v: [3, 7, ML_BG], t: ['Win # different badges, in any region', 'Win # different badges, in any region'], f: function (R) { return mlBgAll(R); } },
  { id: 'raid', g: 1, a: 'comet', c2: '#ff9a3a', n: 'Giant problem', v: [1, 5, 20], t: ['Do the most to bring down a raid Pokémon', 'Do the most to bring down a raid Pokémon # times'], k: 'raid' },
  { id: 'alpha', g: 1, a: 'glare', c2: '#ff5a44', n: 'King of the hill', v: [1, 5, 20], t: ['Beat or catch an Alpha Pokémon', 'Beat or catch # Alpha Pokémon'], k: 'alpha' }, // (since 2.98.0)
  { id: 'alphac', g: 2, a: 'glare', c2: '#ffd23f', n: 'Those red eyes', v: [1, 3, 10], t: ['Catch an Alpha Pokémon', 'Catch # Alpha Pokémon'], k: 'alphac' },
  { id: 'dare', g: 0, a: 'dare', c2: '#ffe27a', n: 'Dared and done', v: [1, 5, 10, 15], t: ['Win a match with a dare', 'Win # different dares'], f: function () { return daHas(); } },
  { id: 'chain', g: 2, a: 'chain', c2: '#7fe3c0', n: 'One more of those', v: [3, 5, 8], t: ['Catch # of the same kind in a row', 'Catch # of the same kind in a row'], f: function (R, X) { return X.c.chain; } },
  { id: 'dodge', g: 1, a: 'gust', c2: '#9fe8ff', n: 'Not a scratch', v: [1, 10, 50], t: ['Dodge a raid Pokémon’s whole attack', 'Dodge # whole attacks of raid Pokémon'], k: 'dodge' },
  { id: 'rocket', g: 1, a: 'streak', c2: '#fff0a0', n: 'Blasting off', v: [1, 5, 20], t: ['Help to beat a villain team’s boss', 'Help to beat a villain team’s boss # times'], k: 'rocket' },
  { id: 'free', g: 1, a: 'key', c2: '#ffe27a', n: 'Set free', v: [1, 3, 5], t: ['Free a Pokémon from a villain team’s cage', 'Free # different kinds from a villain team’s cage'], l: 'free' },
  { id: 'egg', g: 2, a: 'egg', c2: '#ffe07a', n: 'Day Care', v: [1, 5, 20, 60], t: ['Hatch an egg', 'Hatch # eggs'], k: 'egg' }, // (since 2.50.0)
  { id: 'fossil', g: 2, a: 'bone', c2: '#f4e6c4', n: 'Long, long ago', v: [1, 5, 15], t: ['Bring a fossil back to life', 'Bring # fossils back to life'], k: 'revive' }, // (since 2.83.0)
  { id: 'mega', g: 1, a: 'helix', c2: '#ffb0f0', n: 'Beyond evolution', v: [1, 5, 12, 25], t: ['Mega Evolve one of your Pokémon', 'Mega Evolve # different kinds'], l: 'mega' }, // (since 2.48.0)
  { id: 'net', g: 2, a: 'net', c2: '#d8ffe0', n: 'Good throw', v: [5, 100, 1000], t: ['Catch # Pokémon', 'Catch # Pokémon'], f: function (R, X, B) { return mlSum(R, 'c') + (B ? B.self.caught || 0 : 0); } },
  { id: 'dex', g: 2, a: 'book', c2: '#ff6a5a', n: 'Know them all', v: [25, 100, 250, 0], t: function (n) { return n === mlMax() ? 'Have every kind in your Pokédex' : 'Have ' + n + ' kinds in your Pokédex'; }, f: function (R) { return R.dx.length; } },
  { id: 'shiny', g: 2, a: 'spark', c2: '#fff2a0', n: 'A different colour', v: [1, 5, 20], t: ['Have a shiny Pokémon', 'Have # different shiny Pokémon'], f: function (R) { return R.sh.length; } },
  { id: 'run', g: 2, a: 'bolt', c2: '#fff0a0', n: 'Faster than the wind', v: [1, 3, 10], t: ['Catch the legendary that runs', 'Catch the legendary that runs # times'], k: 'run' },
  { id: 'three', g: 2, a: 'three', c2: '#ffd23f', n: 'All three', v: [3], t: ['Have had Raikou, Entei and Suicune', ''], f: function (R) { return RO_DEX.filter(function (d) { return R.dx.indexOf(d) >= 0; }).length; } },
  { id: 'big', g: 2, a: 'hook', c2: '#8fe0ff', n: 'A big one', v: [1, 10, 40], t: ['Pull in a big one while fishing', 'Pull in # big ones while fishing'], k: 'big' },
  { id: 'glint', g: 2, a: 'shell', c2: '#ffb8d8', n: 'Something glinted', v: [1, 5, 15], t: ['Pull in a shadow that glints', 'Pull in # shadows that glint'], k: 'glint', h: 'Not every shadow in the water is dark.' },
  { id: 'berry', g: 3, a: 'berry', c2: '#ff5a72', n: 'Berry picker', v: [3, 50, 250], t: ['Shake # berry trees', 'Shake # berry trees'], k: 'berry' },
  { id: 'lamps', g: 3, a: 'lamp', c2: '#ffd23f', n: 'Light the way', v: [1, 5, 15], t: ['Light every lamp in a cave', 'Light every lamp in a cave # times'], k: 'lamps' },
  { id: 'ruin', g: 3, a: 'eye', c2: '#8fe8ff', n: 'The writing on the wall', v: [1, 5, 15], t: ['Be there as a riddle in the ruins is solved', 'Be there as # riddles in the ruins are solved'], k: 'ruin' }, // (since 2.90.0)
  { id: 'dive', g: 3, a: 'helmet', c2: '#8fe0ff', n: 'Out of your depth', v: [1, 5, 20], t: ['Dive down to the sea floor', 'Dive down to the sea floor # times'], k: 'dive' }, // (since 2.101.0)
  { id: 'pearl', g: 3, a: 'pearl', c2: '#ffe6f2', n: 'Pearl diver', v: [1, 10, 40], t: ['Take a pearl from a clam', 'Take # pearls from clams'], k: 'pearl' },
  { id: 'far', g: 3, a: 'compass', c2: '#ff6a4a', n: 'To every corner', v: [1, ML_REG], t: ['Set foot in snow, desert, volcano or swamp', 'Set foot in snow, desert, volcano and swamp'], l: 'reg' },
  { id: 'towns', g: 3, a: 'sign', c2: '#5b3a22', n: 'Around the towns', v: [3, 6, 10], t: ['Visit # different towns', 'Visit # different towns'], l: 'town' },
  { id: 'sky', g: 3, a: 'sky', c2: '#ffc83a', n: 'Rain or shine', v: [1, 2], m: [1, 2], t: ['Win a match in the rain or in bright sun', 'Win in the rain, and win in bright sun'], l: 'sky' },
  { id: 'wild', g: 3, a: 'peak', c2: '#ff5a5a', n: 'Home of the wild', v: [1, 2, ML_REG], t: function (n) { return 'Win in ' + (n > 1 && n < ML_REG ? n + ' of ' : '') + 'snow, desert, volcano ' + (n > 1 ? 'and' : 'or') + ' swamp'; }, l: 'wreg' },
  { id: 'ride', g: 3, a: 'wing', c2: '#bff0ff', n: 'Everything carries you', v: [1, 3], t: ['Ride a Pokémon', 'Ride on land, over water and in the air'], l: 'ride' },
  { id: 'loyal', g: 4, a: 'heart', c2: '#ffb0c8', n: 'First friend', v: [1, 10, 40], t: ['Win with your first partner still in the team', 'Win # times with your first partner still in the team'], k: 'loyal' },
  { id: 'one', g: 4, a: 'target', c2: '#ffb0e0', n: 'Two of a kind and one more', v: [1, 3, 8], t: ['Win with three or more Pokémon that all share a type', 'Win with such a team of # different types'], l: 'type' },
  { id: 'camp', g: 4, a: 'tent', c2: '#ffb84a', n: 'Under the stars', v: [1, 10, 30], t: ['Win without being healed in a Pokémon Center', 'Win # times without being healed in a Pokémon Center'], k: 'camp' },
  { id: 'duo', g: 4, a: 'link', c2: '#7ee0ff', n: 'Better together', v: [1, 5, 20], t: ['Win in a team of two with a friend', 'Win # times in a team of two with a friend'], k: 'duo' },
  { id: 'cup', g: 4, a: 'cup', c2: '#ffd95a', n: 'Cup winner', v: [1, 3, 10], t: ['Win a cup with friends', 'Win # cups with friends'], k: 'cup' }, // (since 2.52.0)
  { id: 'grow', g: 4, a: 'sprout', c2: '#7ee08a', n: 'Growing up', v: [1, 50, 250], t: ['See one of your Pokémon evolve', 'See your Pokémon evolve # times'], k: 'evo' },
  { id: 'lone', g: 4, a: 'moon', c2: '#fff0a0', n: 'One is enough', v: [1], t: ['Win with your partner alone, and catch nobody', ''], k: 'lone', h: 'Must it always be a team?' },
  { id: 'thin', g: 4, a: 'candle', c2: '#ffb02e', n: 'By a thread', v: [1], m: [1], t: ['Win with ' + ML_THIN + ' HP or less of your own', ''], k: 'thin', h: 'A win is a win, however close.' },
  { id: 'clean', g: 4, a: 'shield', c2: '#8fe8ff', n: 'Spotless', v: [1], m: [3], t: ['Win without once being hurt yourself', ''], k: 'clean', h: 'What if nobody ever touched you?' },
  { id: 'quiet', g: 4, a: 'feather', c2: '#ffe27a', n: 'Soft steps', v: [1], m: [1], t: ['Win with no more than one KO', ''], k: 'quiet', h: 'The storm can do most of the work.' }
]);
const ML_CARD = 3, ML_USED = 40; // how many medals your trainer card shows, and of how many kinds it is known how often you had them with you at the end of a match
function mlMax() { return brDexSet().size; }
function mlNeed(M, i) { return M.v[i] || mlMax(); } // what step i (from 0) takes
function mlMet(M, s) { return (M.m || ML_BY[M.v.length])[clamp(s, 1, M.v.length) - 1]; } // the metal of step s (from 1)
function mlSay(M, i) { const n = mlNeed(M, i); return Array.isArray(M.t) ? M.t[i ? 1 : 0].replace('#', n) : M.t(n); }
function mlArt(M) { const G = ML_GR[M.g]; return { a: M.a, c2: M.c2, en: G.en, rb: G.rb }; } // what mlPaint wants to know
// ----- what is kept: st.br.ml -----
// { e: { medal: [step, the day of the first, of the second, …] } (day 0: a save from before medals had earned it), o: the medals in the order they came, u: the ones you have not looked at yet, c: counters, l: lists,
//   m: [match, { counter: how much of it is in c already }, the medals it brought] (a match can be gone on with from an earlier moment: nothing is to count twice, and nothing to be missing from its result), s: the medals on your trainer card, f: the Pokemon on it (0: the one you have had
//   with you most), us: { kind: how many matches ended with it in your team } }
function mlNew() { const X = { e: {}, o: [], u: [], c: {}, l: {}, m: [0, {}, []], s: [], f: 0, us: {} }; ML_C.forEach(function (k) { X.c[k] = 0; }); for (const k in ML_L) X.l[k] = []; return X; }
function mlRead(v, cnt) { // out of a save: whatever is not what it should be is left out
  const obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }, own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }, V = obj(v), X = mlNew(), E = obj(V.e), C = obj(V.c), L = obj(V.l), U = obj(V.us), ids = function (q, f) { return (Array.isArray(q) ? q : []).filter(function (k, i, A) { return typeof k === 'string' && own(X.e, k) && A.indexOf(k) === i && (!f || f(k)); }); };
  ML.forEach(function (M) { const e = own(E, M.id); if (!Array.isArray(e)) return; const n = Math.min(M.v.length, cnt(e[0])); if (n) { X.e[M.id] = [n]; for (let i = 1; i <= n; i++) X.e[M.id].push(cnt(e[i])); } });
  X.o = ids(V.o); ML.forEach(function (M) { if (X.e[M.id] && X.o.indexOf(M.id) < 0) X.o.unshift(M.id); }); X.u = ids(V.u); X.s = ids(V.s).slice(0, ML_CARD);
  ML_C.forEach(function (k) { X.c[k] = cnt(own(C, k)); }); X.c.best = Math.max(X.c.best, X.c.streak); X.c.rbest = Math.max(X.c.rbest, X.c.rstreak); for (const k in ML_L) { const q = own(L, k); X.l[k] = (Array.isArray(q) ? q : []).filter(function (n, i, A) { return Number.isInteger(n) && n >= 0 && A.indexOf(n) === i && ML_L[k](n); }); }
  if (Array.isArray(V.m)) { X.m[0] = Number.isSafeInteger(V.m[0]) && V.m[0] > 0 ? V.m[0] : 0; const c = obj(V.m[1]); ML_C.forEach(function (k) { const n = cnt(own(c, k)); if (n) X.m[1][k] = n; }); X.m[2] = ids(V.m[2]); }
  if (BYDEX[V.f] && V.f < 1026) X.f = +V.f; Object.keys(U).filter(function (d) { return BYDEX[d] && +d < 1026 && cnt(U[d]); }).slice(0, ML_USED).forEach(function (d) { X.us[d] = cnt(U[d]); }); return X; }
// ----- how far you are -----
function mlStep(M) { const e = st.br.ml.e[M.id]; return e ? e[0] : 0; } // the step you have (0: none)
function mlVal(M, B) { const R = st.br, X = R.ml, n = M.f ? M.f(R, X, B && !B.rec ? B : null) : M.l ? X.l[M.l].length : X.c[M.k], s = mlStep(M); return Math.max(n || 0, s ? mlNeed(M, s - 1) : 0); } // (never less than what you were given it for)
function mlHid(M) { return !!M.h && !mlStep(M); }
function mlHas() { return ML.filter(mlStep).length; }
function mlOk(B) { return !!B && !B.prac && !brRuleAny(B.rule) && !(RN && RN.wa) && !!st.br.ml; } // does this match count?
function mlSee(B) { // has a step been reached? Each is given once, and for good. B: the match it happened in (without: what a save proves by itself)
  const X = st.br.ml, N = []; ML.forEach(function (M) { const a = mlStep(M), n = mlVal(M, B); let b = a; while (b < M.v.length && n >= mlNeed(M, b)) b++; if (b === a) return; const e = X.e[M.id] || (X.e[M.id] = [0]); for (let i = a; i < b; i++) e[i + 1] = B ? brDayNow() : 0; e[0] = b;
    const o = X.o.indexOf(M.id); if (o >= 0) X.o.splice(o, 1); X.o.push(M.id); if (X.u.indexOf(M.id) < 0) X.u.push(M.id); N.push([M.id, b]); });
  if (N.length && B) { const L = mlOf(B), G = mlHere(L)[2]; N.forEach(function (q) { if (G.indexOf(q[0]) < 0) G.push(q[0]); const i = L.got.findIndex(function (g) { return g.i === q[0]; }); if (i >= 0) L.got.splice(i, 1); L.got.push({ i: q[0], s: q[1], t: B.t, d: 0 }); }); save(); } return N; } // (got: this match's, for the moment and for the result; d: it has been shown)
function mlBack() { // your save has just been read: what it proves, though nobody counted it then (since 2.34.0; the counters never fall below it), and the medals for all of it
  const R = st.br, C = R.ml.c; C.top = Math.max(C.top, mlSum(R, 'w'), [R, R.q, R.t].some(function (q) { return q.best > 0 && q.best < 4; }) ? 1 : 0); if (R.day) C.day = Math.max(C.day, 1); if (R.rv && R.rv.w) C.rbest = Math.max(C.rbest, 1); if (mlSum(R, 'w')) C.best = Math.max(C.best, 1); mlSee(null); }
// ----- what a match adds -----
function mlOf(B) { return B.ml || (B.ml = { u: Math.max(Date.now(), st.br.ml.m[0] + 1), t0: B.t, c: {}, got: [], n: 0 }); } // u: which match this is (the moment it was first asked for); t0: from when on it is being watched; c: what it has added; n: how many medals it has shown while it went on
function mlHere(L) { const X = st.br.ml; if (X.m[0] !== L.u) { X.m = [L.u, {}, []]; for (const q in L.c) if (q[0] !== '_') X.m[1][q] = L.c[q]; } return X.m; } // what the save knows of this match
function mlDid(B, k, n) { // something a medal counts has happened to you. A key that begins with _ is only for this match
  if (!mlOk(B)) return; const X = st.br.ml, L = mlOf(B); if (n === undefined) n = 1; if (k[0] === '_') { L.c[k] = (L.c[k] || 0) + n; return; } if (X.c[k] === undefined) return;
  mlHere(L); const was = X.m[1][k] || 0, now = L.c[k] = (L.c[k] || 0) + n; if (now > was) { X.c[k] += now - was; X.m[1][k] = now; save(); mlSee(B); } } // (gone on with from an earlier moment, a match does some of it again: only what goes beyond the last time counts)
function mlKind(B, l, v) { if (!mlOk(B) || !ML_L[l] || !Number.isInteger(v) || v < 0 || !ML_L[l](v)) return; const L = st.br.ml.l[l]; if (L.indexOf(v) >= 0) return; L.push(v); save(); mlSee(B); }
function mlSaw(B, k, o) { // what your match's story notes (hwAdd)
  if (k === 'evo') mlDid(B, 'evo'); else if (k === 'raid') mlDid(B, 'raid'); else if (k === 'champ') mlDid(B, 'champ'); else if (k === 'catch' && o && o.r === 2) mlDid(B, 'run'); }
function mlSg(B, w, P, A) { // a raid's big attack goes on: are you in the middle of it? And at its end: did none of it touch your Pokemon?
  const s = B.self, D = s.poke; if (!s.alive || s.sky || s.room || !D || D.hp <= 0) { A.mlX = 1; return; } const d = Math.hypot(D.x - P.x, D.y - P.y); if (d < 260) A.mlN = (A.mlN || 0) + 1; if (A.end && A.s !== 'stance' && !A.mlX && (A.mlN || 0) >= A.t * 0.6) { A.mlX = 1; mlDid(B, 'dodge'); } } // (the stance is no attack to dodge: it is one to leave alone)
function mlLamp(B, R, L) { const s = B.self; if (s.alive && s.room === R && Math.hypot(s.x - L.x, s.y - L.y) < 260 && R.lamps.every(function (q) { return q.on; })) mlDid(B, 'lamps'); } // the last lamp of a cave wakes, and you are there
function mlTick(B) { // once a tick
  if (B.ph === 'pick' || !mlOk(B)) return; const s = B.self, L = mlOf(B); if (!L.p && s.party.length) L.p = s.party[0]; mlShow(B); if (B.t % 15 !== 7 || !s.alive || B.won) return;
  if (s.sky) return; if (s.hp < (s.mhp || 100)) L.c._hurt = 1; if (s.ride) mlKind(B, 'ride', ML_RIDE.indexOf(s.ride.k)); if (!s.room) { const r = rgAt(B.map, s.x, s.y), T = B.map.towns[B.town]; if (r) mlKind(B, 'reg', r); if (T) mlKind(B, 'town', mlTowns().indexOf(T.name)); }
  if (B.t % 60 === 7) mlSee(B); } // (KOs, catches, the Pokedex: whatever your record holds)
function mlDone(B) { // the match has gone into your record (brRecord; and once more if the crown comes to you after all)
  if (!mlOk(B)) return; const s = B.self, L = mlOf(B), X = st.br.ml, C = X.c, win = B.place === 1, all = s.party.concat(s.pen || []).filter(function (P) { return P && P.m; });
  const R = B.rec; if (!L.end && R && R.w0 !== undefined) { L.end = 1; L.w0 = R.w0; L.top = R.top; } // (since 2.46.3: your page was loaded again after it had been counted)
  if (!L.end) { L.end = 1; L.w0 = C.streak; if (!win) C.streak = 0; C.most = Math.max(C.most, s.kills || 0); if (B.dayN === 1) C.day++; if (B.rvR) { C.rstreak = B.rvR > 0 ? C.rstreak + 1 : 0; C.rbest = Math.max(C.rbest, C.rstreak); }
    all.forEach(function (P) { X.us[P.dex] = (X.us[P.dex] || 0) + 1; }); const U = Object.keys(X.us); if (U.length > ML_USED) U.sort(function (a, b) { return X.us[b] - X.us[a]; }).slice(ML_USED).forEach(function (d) { delete X.us[d]; }); }
  if (B.place > 0 && B.place < 4 && !L.top) { L.top = 1; C.top++; }
  if (win && !L.win) { L.win = 1; C.streak = L.w0 + 1; C.best = Math.max(C.best, C.streak); if (s.alive) mlWin(B, s, L, all); const m = brMate(B, s); if (RN && m && m.hum) mlDid(B, 'duo'); }
  if (R) { R.w0 = L.w0; R.top = L.top; }
  mlHere(L)[2].forEach(function (k) { if (!L.got.some(function (g) { return g.i === k; })) L.got.push({ i: k, s: mlStep(ML_ID[k]), t: B.t, d: 1 }); }); mlSee(B); mlRoom(); } // (your friends in the room see your card as it is now)
function mlWin(B, s, L, all) { // you are the last one standing: how?
  const whole = L.t0 < 3600 && !(RN && ROOM && ROOM.re), W = s.room ? { x: s.room.outX, y: s.room.outY } : s, sky = wxNow(B), r = rgAt(B.map, W.x, W.y); /* (whole: seen from its start on. Not a match kept by an older version, nor one of a room whose page was loaded again) */ if (sky) mlKind(B, 'sky', sky); if (r) mlKind(B, 'wreg', r);
  if (L.p && all.indexOf(L.p) >= 0) mlDid(B, 'loyal'); if (all.length > 2) all[0].m.ty.forEach(function (t) { if (all.every(function (P) { return P.m.ty.indexOf(t) >= 0; })) mlKind(B, 'type', t); });
  if (all.length === 1 && !s.caught) mlDid(B, 'lone'); if (s.hp <= ML_THIN) mlDid(B, 'thin'); if ((s.kills || 0) <= ML_DRY) mlDid(B, 'quiet'); if (whole && !L.c._pc) mlDid(B, 'camp'); if (whole && !L.c._hurt && s.hp >= (s.mhp || 100)) mlDid(B, 'clean'); }
// ----- your trainer card's choices -----
function mlBest() { // the medals on your card: the ones you chose, or else the finest, the newest of them first
  const X = st.br.ml; if (X.s.length) return X.s.map(function (k) { return ML_ID[k]; }); return X.o.map(function (k) { return ML_ID[k]; }).reverse().sort(function (a, b) { return mlMet(b, mlStep(b)) - mlMet(a, mlStep(a)); }).slice(0, ML_CARD); }
function mlPut(id) { const S = st.br.ml.s, i = S.indexOf(id); if (i >= 0) S.splice(i, 1); else { if (!ML_ID[id] || !mlStep(ML_ID[id])) return; S.push(id); if (S.length > ML_CARD) S.shift(); } save(); } // on it, or off again (a fourth takes the first one's place)
function mlFavs() { const X = st.br.ml, N = {}; for (const d in X.us) N[d] = X.us[d]; st.br.hf.forEach(function (W) { W.t.forEach(function (e) { N[e[0]] = (N[e[0]] || 0) + 1; }); }); return Object.keys(N).map(Number).sort(function (a, b) { return N[b] - N[a] || a - b; }); } // the kinds you have had with you most, the most of all first
function mlFav() { const X = st.br.ml; return X.f || mlFavs()[0] || st.br.dx[0] || 0; }

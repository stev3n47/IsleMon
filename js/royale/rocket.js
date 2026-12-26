'use strict';
// Royale: Team Rocket (since 2.29.0): when they come and what they seize, the grunts and their boss, the Pokémon they stole, and the rivals who want it too. How it all looks: rocketkit.js.
// ===== TEAM ROCKET =====
// Once a match, while the first circle waits, they take over a hall that has no Leader (Silph Co., the Power Plant, the Pokémon Lab) or a cave: which, comes from the match's number, inside the circles
// it has drawn, so there is time to get there. Everybody hears of it. Two lookouts stand outside, two grunts inside, and the boss at the back beside a cage with a rare Pokémon in it.
// Come within sight of one and they send out what they have, one after another. The boss fights once the grunts inside are beaten; walk up before that and they all come at once. Beat the boss and the cage
// opens: the Pokémon goes with whoever did the most. When the storm reaches the place they are gone, and it with them.
// Each of them is a post (p). Its Pokémon is made like a Gym Leader's: a wild one with w.gym = its post, in B.all but not in B.wilds, so nobody can catch it, and its blows never hurt a trainer.
// Online the host runs all of it and says what changes ('tk'); where they stand and what they bring comes from the number.
// Since 2.37.0 a map can have a team of its own, or several of which the number draws one (team: the form is in maps.js). Everything that names them, sends them out or paints them asks rkTeam who they are; it follows
// from the map and the number, so it need not travel nor be kept. Without one it is Team Rocket. (Here they are called rk all the same.)
const RK_WHO = [ // in the order of their pictures. n: what they are called; own: whose each Pokémon is, where that is not the same; d: how hard they hit, of a trainer's own; team: the boss's; hi, out: what they say
  { n: 'Rocket Grunt', d: 0.85, tone: '#e04858', hi: ['Hey! This place belongs to Team Rocket now!', 'No kids allowed. Get lost!', 'You saw nothing! Go, my Pokémon!'], out: ['I’m getting out of here!', 'The boss won’t like this…'] },
  { n: 'Rocket Grunt', d: 0.85, tone: '#e04858', hi: ['Stop right there, hero!', 'You picked the wrong door, sweetie.', 'Nosy, are we? I’ll fix that!'], out: ['Tch! You were lucky!', 'Fine! I never liked this job.'] },
  { n: 'Jessie and James', own: ['Jessie', 'James', 'Team Rocket'], d: 1.12, tone: '#e878b8', two: true, team: [23, 109, 52], as: [52], hi: ['Prepare for trouble! And make it double!'], out: ['Looks like Team Rocket’s blasting off again!'] },
  { n: 'Archer', d: 1.12, tone: '#78c8d8', team: [41, 109, 228], hi: ['You made it past my grunts? They will hear about it.'], out: ['Impossible… Team Rocket will be back!'] },
  { n: 'Ariana', d: 1.12, tone: '#e05050', team: [23, 43, 198], hi: ['How sweet. A child who wants to play the hero.'], out: ['Hmph! Keep it, then. There are others to steal.'] }];
const RK_MON = [19, 23, 41, 109, 88, 52, 96, 228, 198, 261, 316, 434], RK_LOOT = [131, 143, 142, 147, 246, 137, 610, 633, 704, 885, 443, 371]; // what grunts bring; what they steal
const RK_SAY = { out: 'Grunts! Throw them out!', last: 'Enough of this! @, finish them!', ran: 'Ha! Ran away!', heal: 'We steal Super Potions, too!' }; // what every boss says: as the grunts are to throw you out; with the last ball (@: who comes); as you run; with a potion
const RK_T0 = { n: 'Team Rocket', s: 'Rocket', got: 'stolen', who: RK_WHO, mon: RK_MON, loot: RK_LOOT, say: RK_SAY, pic: '', pics: null, sign: null, col: { a: '#e83848', pale: '#ff8a9a', ring: '#ff5a6a', won: '#ff9aa8', spray: '#b83044', on: '#ff5060', off: '#8a2030', cloth: ['#101018', '#23252f', '#303344', '#40445c'] } }, RK_TS = new Map([[RK_T0, RK_T0]]);
function rkTeam(M) { // who they are on this map
  const L = M && mpOf(M.mp).team, t = !L ? RK_T0 : Array.isArray(L) ? L[Math.floor(islRng((M.seed ^ 0x7465616d) >>> 0)() * L.length)] : L; let T = RK_TS.get(t); if (T) return T; const a = (t.col && t.col.a) || RK_T0.col.a, sn = t.s || t.n.replace(/^Team /, ''), own = function (s) { return s.replace(/Team Rocket/g, t.n).replace(/Rocket/g, sn); };
  T = Object.assign({}, RK_T0, { who: RK_WHO.map(function (w) { return Object.assign({}, w, { n: own(w.n), hi: w.hi.map(own), out: w.out.map(own) }); }) }, t, { s: sn, say: Object.assign({}, RK_SAY, t.say), col: !t.col ? RK_T0.col : Object.assign({ a: a, pale: mixHex(a, 0.42), ring: mixHex(a, 0.18), won: mixHex(a, 0.5), spray: mixHex(a, -0.22), on: mixHex(a, 0.14), off: mixHex(a, -0.42), cloth: RK_T0.col.cloth }, t.col) }); RK_TS.set(t, T); return T; } // (what it does not say is as Team Rocket has it, and one colour is enough: the others are made from it)
const RK_ST = ['idle', 'spot', 'send', 'fight', 'out'], RK_SEE = 112, RK_LOOK = 146, RK_SPOT = 78, RK_LOSE = 260, RK_ROAM = 200, RK_KEEP = 340, RK_XP = 1.25, RK_JOIN = 170; // the states of a post, as they travel; how near you are seen, inside and outside; how long the word before a fight takes; how long after you have gone they call it off; how far from its post a Pokémon goes, and after whom; how much experience each is worth; when the freed one is with you
const RK_PAY = 45, RK_BOSS = 130, RK_BOTS = 3, RK_HEAD = 3000; // what they pay per level; how many rivals set out for them at a time, and how long after the news the first of them does (so that you can be there first)
function rkInit(B) { // as a match is set up: where they would go, the best place first, who comes, and what is in the cage
  B.rkt = null; if ((B.rule.at && B.rule.at !== 'land') || !B.clk.tr) return; const M = B.map, tm = rkTeam(M), A = [];
  [1, 0].forEach(function (z) { const C = B.plan.z[z], L = []; M.rooms.forEach(function (R, i) { if (A.indexOf(i) >= 0 || !(R.cave || (R.b.kind === 'gym' && !R.gy))) return; if ((R.ways || [R]).every(function (w) { return Math.hypot(w.dx - C.x, w.dy - C.y) < C.r - 220; })) L.push(i); }); while (L.length) A.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); });
  const who = 2 + Math.floor(Math.random() * (tm.who.length - 2)), dex = tm.loot[Math.floor(Math.random() * tm.loot.length)]; if (A.length) B.rkt = { st: 'wait', t: 0, at: B.clk.tr * 60 * B.sk, L: A, R: null, who: who, dex: dex, shiny: Math.random() < 1 / 60 ? 1 : 0, lv: 0, form: 0, P: [], cx: 0, cy: 0, to: null, got: false }; }
function rkFree(M, x, y) { for (let r = 0; r < 14; r++) for (let k = 0; k < (r ? 8 : 1); k++) { const a = k * 0.7854 + r * 0.39, X = Math.round(x + islCos(a) * r * 8), Y = Math.round(y + islSin(a) * r * 6); if (islFree(M, X, Y) && islFree(M, X - 7, Y) && islFree(M, X + 7, Y)) return { x: X, y: Y }; } return { x: x, y: y }; } // the nearest spot somebody can stand on
function rkPosts(B, R, K) { // who stands where: the lookouts, the grunts inside, and last the boss, with the cage beside them
  const M = B.map, tm = rkTeam(M), L = [], r = islRng((B.seed ^ 0x526f6b74) >>> 0), pick = function (n) { const Q = []; while (Q.length < n) { const d = tm.mon[Math.floor(r() * tm.mon.length)]; if (Q.indexOf(d) < 0) Q.push(d); } return Q; };
  const put = function (x, y, room, who, dex) { const q = rkFree(M, x, y), h = rkFree(M, q.x, q.y + 36); L.push({ rk: 1, i: L.length, boss: who > 1, R: room, room: room, x: q.x, y: q.y, hx: h.x, hy: h.y, L: tm.who[who], dex: dex, n: 0, st: 'idle', t: -1e9, w: null, lv: 0, by: null, pot: who > 1 ? 1 : 0, hurt: {}, say: '', sayT: -1e9, sayL: 0, seen: -1e9, down: 0, no: 0 }); };
  const g = function () { return r() < 0.5 ? 0 : 1; };
  if (R.cave) { const he = R.S.heart, hx = R.x + he.x * 8 + 4, hy = R.y + he.y * 8 + 4, s = r() < 0.5 ? 1 : -1; R.ways.forEach(function (w, i) { put(w.outX + (i ? -46 : 46), w.outY + 20, null, g(), pick(1)); }); put(hx - he.rx * 4.6 * s, hy + 26, R, g(), pick(2)); put(hx + he.rx * 4.6 * s, hy + 8, R, g(), pick(2)); put(R.trove.x + 6, R.trove.y + 40, R, K.who, tm.who[K.who].team.slice()); }
  else { const s = r() < 0.5 ? 1 : -1, m = (R.fx0 + R.fx1) / 2; put(R.dx - 54, R.dy + 24, null, g(), pick(1)); put(R.dx + 54, R.dy + 24, null, g(), pick(1)); put(m - 104 * s, R.fy1 - 62, R, g(), pick(2)); put(m + 104 * s, R.fy0 + 98, R, g(), pick(2)); put(m, R.fy0 + 40, R, K.who, tm.who[K.who].team.slice()); }
  const b = L[L.length - 1], c = rkFree(M, b.x + (tm.who[K.who].two ? 78 : 62), b.y - 2); K.cx = c.x; K.cy = c.y; return L; }
function rkBossOf(K) { return K.P[K.P.length - 1]; }
function rkLv(B, p) { return clamp(brMedLv(B) + (p.boss ? 2 : p.R ? 0 : -1), 5, BR_LVMAX - 4); } // about as strong as the middle trainer still standing
function rkForm(p) { const as = p.boss && p.L.as; return as && as.indexOf(p.dex[p.n]) >= 0 ? p.dex[p.n] : lgForm(p.dex[Math.min(p.n, p.dex.length - 1)], p.lv + 2, p.dex); } // who comes next (as: some stay as they are, as Jessie and James's Meowth does)
function rkName(K) { return K.R ? K.R.b.name : ''; }
function rkOwner(p) { return p.L.own ? p.L.own[clamp(p.n, 0, p.L.own.length - 1)] : p.L.n; } // whose the one that is out is
function rkOn(B) { return !!B.rkt && B.rkt.st === 'on'; }
function rkLeft(K) { let n = 0; for (let i = 0; i < K.P.length; i++) if (K.P[i].R && !K.P[i].boss && K.P[i].st !== 'out') n++; return n; } // how many grunts still stand between you and the boss
function rkIn(B, R) { const Z = B.zone; return Z.state === 'off' || (R.ways || [R]).some(function (w) { return Math.hypot(w.dx - Z.cx, w.dy - Z.cy) < Z.r + 40; }); } // is it still clear of the storm?
// ----- they come, and what they do from there on -----
function rkStep(B) { // every tick (a guest hears of it from the host, all but the last part)
  const K = B.rkt; if (!K) return; if (K.st === 'won' && !K.got && B.t - K.t >= RK_JOIN) { K.got = true; rkGive(B, K); }
  if (RN && !RN.host) return;
  if (K.st === 'wait') { if (B.t % 30 || B.ph !== 'play' || brClock(B) < K.at) return; const i = K.L.find(function (q) { const R = B.map.rooms[q]; return !R.dead && rkIn(B, R); }); if (i === undefined) { K.st = 'gone'; return; }
    rkCome(B, i, clamp(brMedLv(B) + 4, 12, BR_LVMAX - 2)); if (RN) rnEmit(['tk', 0, i, K.lv]); return; }
  if (K.st !== 'on') return; if (K.R.dead || !rkIn(B, K.R)) { rkGone(B); if (RN) rnEmit(['tk', 3]); return; }
  for (let i = 0; i < K.P.length; i++) rkPost(B, K, K.P[i]); }
function rkCome(B, i, lv) { // here they are
  const K = B.rkt, R = B.map.rooms[i]; if (!K || !R) return; K.st = 'on'; K.t = B.t; K.R = K.room = R; K.lv = lv; K.form = brWildForm(K.dex, lv); K.P = rkPosts(B, R, K); scGet(K.form + (K.shiny ? SHI : 0)); rkTeam(B.map).who[K.who].team.forEach(function (d) { scGet(d); });
  if (R.cave && !(RN && !RN.host)) { B.wilds.forEach(function (w) { if (w.star && w.room === R && w.alive && !w.foe && !w.cap) { w.alive = false; w.gone = -4; w.poke.hp = 0; w.poke.faintT = 0; } }); for (let k = 0; k < R.lamps.length; k++) { const l = R.lamps[k]; if (Math.hypot(l.x - rkBossOf(K).x, l.y - rkBossOf(K).y) < 260) cvWake(B, R, l, false); } } // (whatever kept the treasure has been driven off, and they have lit the hall)
  rkCameFx(B, K); }
function rkCan(p, o) { return !o.wild && o.alive && !o.sky && !o.ride && (o.room || null) === p.R && !!o.party && o.party.some(function (P) { return P.hp > 0; }); } // someone here who can fight
function rkSee(B, p, o, r) { const d2 = (o.x - p.x) * (o.x - p.x) + (o.y - p.y) * (o.y - p.y); return d2 < r * r && !(o.shieldT > B.t) && !brHid(B, o, p.x, p.y); }
function rkPost(B, K, p) {
  const I = p.st, T = B.t - p.t; if (I === 'out' || (I === 'idle' && (B.t + p.i * 3) % 8)) return; let who = null, bd = 1e12;
  for (let k = 0; k < B.tr.length; k++) { const o = B.tr[k]; if (!rkCan(p, o)) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd && (I === 'idle' ? rkSee(B, p, o, (p.R ? RK_SEE : RK_LOOK) * (o.sneak ? 0.5 : 1)) && islClear(B.map, o.x, o.y, p.hx, p.hy) : d < RK_KEEP)) { bd = d; who = o; } } if (who) p.seen = B.t;
  if (I === 'idle') { if (!who || p.no > B.t) return; if (p.boss && rkLeft(K)) { p.no = B.t + 420; rkSay(B, p, rkTeam(B.map).say.out, 150); if (RN) rnEmit(['tk', 4, p.i]); K.P.forEach(function (q) { if (q.R && !q.boss && q.st === 'idle') rkCall(B, q, who); }); return; } rkCall(B, p, who); return; } // (the boss has people for that)
  if (B.t - p.seen > RK_LOSE) { gyGone(B, p); p.no = B.t + 120; rkSet(B, p, 'idle'); return; } // nobody left to fight: back to their post. Whoever they have lost stays lost
  if (I === 'spot') { if (T >= RK_SPOT) rkSet(B, p, 'send'); } else if (I === 'send') { if (T >= GY_SEND) { rkOut(B, p); rkSet(B, p, 'fight'); } }
  else if (!p.w || !p.w.alive) { if (++p.down > 44) { p.w = null; p.n++; if (p.n >= p.dex.length) rkBeat(B, K, p); else rkSet(B, p, 'send'); } } }
function rkCall(B, p, who) { p.by = who; p.seen = B.t; p.lv = rkLv(B, p); rkSet(B, p, 'spot'); }
function rkSet(B, p, st) { // from here on it is so, here and on every other machine
  p.st = st; p.t = B.t; p.down = 0; const L = p.L, see = brNear(B, p.x, p.y);
  if (st === 'spot') { rkSay(B, p, L.hi[p.i % L.hi.length], 150); if (see) sfx('alert'); } else if (st === 'send') { const nm = BYDEX[rkForm(p)].name; rkSay(B, p, p.boss && p.n === p.dex.length - 1 ? (L.last || rkTeam(B.map).say.last).replace('@', nm) : 'Go, ' + nm + '!', 100); if (see) sfx('throw'); } else if (st === 'idle' && see) { rkSay(B, p, rkTeam(B.map).say.ran, 110); }
  if (RN && RN.host) rnEmit(['tk', 1, p.i, RK_ST.indexOf(st), p.n, p.lv, p.by ? p.by.ni : -1]); }
function rkSay(B, p, s, T) { p.say = s; p.sayT = B.t; p.sayL = T; }
function rkOut(B, p) { // a ball opens
  const last = p.boss && p.n === p.dex.length - 1, w = brWild(B, rkForm(p), p.lv + (last ? 2 : 0), p.hx, p.hy, false, false, true), P = w.poke; B.wilds.splice(B.wilds.indexOf(w), 1); if (RN) { w.wid = ++RN.wn; RN.W.set(w.wid, w); }
  w.gym = p; bdBoss(w); w.room = p.R || undefined; w.tier = last ? 3 : p.boss ? 2 : 1; w.shy = w.agg = false; w.think = 26; w.pref = clamp(w.pref, 80, 170); w.sT = 0; w.sD = 1; P.nap = 0; const h = (p.boss ? 1.15 : 0.95) * clamp(450 / P.m.bst, 0.8, 1.6); P.hpx *= h; P.mhp = P.hp = Math.round(P.mhp * h); p.w = w; gyOutFx(B, p, w); return w; }
function rkFoe(B, p, w) { // whose Pokémon it goes for: the nearest, and it sticks to that one a while
  const P = w.poke, F = w.foe, ok = function (o) { const D = o.poke; return rkCan(p, o) && !!D && D.hp > 0 && !(o.shieldT > B.t) && (o.x - p.x) * (o.x - p.x) + (o.y - p.y) * (o.y - p.y) < RK_KEEP * RK_KEEP && !brHid(B, o, P.x, P.y); }; if (F && w.foeT > B.t && !F.wild && ok(F)) return F; let b = null, bd = 1e12;
  for (let i = 0; i < B.tr.length; i++) { const o = B.tr[i]; if (!ok(o)) continue; const d = (o.poke.x - P.x) * (o.poke.x - P.x) + (o.poke.y - P.y) * (o.poke.y - P.y); if (d < bd) { bd = d; b = o; } } w.foeT = B.t + 180; return b; }
function rkTick(B, w) { // its turn, as gyTick has it for a Leader's: here it keeps near its post, wherever that is
  const p = w.gym, P = w.poke; if (P.hp <= 0 || w.net) return; brMonTick(B, w); if (P.hp <= 0 || !w.alive) return; const F = w.foe = rkFoe(B, p, w); let ux = 0, uy = 0, sp = 0;
  if (F) { if (--w.think <= 0) { w.think = (p.boss ? 10 : 16) + Math.floor(Math.random() * 16); brBotFight(B, w, F); }
    const D = F.poke, dx = D.x - P.x, dy = D.y - P.y, d = Math.hypot(dx, dy) || 1, far = d > w.pref * 1.15 || (F.hum && !brSeen(B, F, P.x, P.y - 12, 8)); if (--w.sT <= 0) { w.sT = 40 + Math.floor(Math.random() * 60); w.sD = Math.random() < 0.5 ? -1 : 1; }
    if (far) { ux = dx / d; uy = dy / d; sp = 1.3; } else if (d < w.pref * 0.55) { ux = -dx / d; uy = -dy / d; sp = 1.1; } else { ux = -dy / d * w.sD; uy = dx / d * w.sD; sp = 0.9; } }
  { const hx = p.hx - P.x, hy = p.hy - P.y, h = Math.hypot(hx, hy) || 1; if (h > RK_ROAM || (!F && h > 8)) { ux = hx / h; uy = hy / h; sp = F ? 1.2 : 0.8; w.sD = -w.sD; w.sT = 50; } }
  if (p.boss && p.n === p.dex.length - 1 && p.pot && P.hp < P.mhp * GY_POT) { p.pot = 0; P.hp = Math.min(P.mhp, P.hp + Math.round(P.mhp * GY_POT)); P.st = null; rkSay(B, p, rkTeam(B.map).say.heal, 120); if (RN) rnEmit(['tk', 5, p.i]); gyPotFx(B, P); }
  const ox = P.x, oy = P.y; if (sp && !P.cast && !P.act && !brGripped(P) && !(P.st && (P.st.k === 2 || P.st.k === 3))) { sp *= (P.gzT >= B.t - 1 ? 0.45 : 1) * clamp(0.8 + P.m.st[5] / 260, 0.8, 1.3) * (P.st && P.st.k === 1 ? 0.75 : 1) * (P.haste > 0 ? 1.3 : 1); if (islMove(B.map, P, ux * sp, uy * sp)) { w.sD = -w.sD; w.sT = 40; } }
  w.vx = P.x - ox; w.vy = P.y - oy; P.moving = Math.abs(w.vx) + Math.abs(w.vy) > 0.15 || !!P.act;
  if (P.aimT <= 0 && !P.cast && F) { const D = F.poke, l = Math.hypot(D.x - P.x, D.y - P.y) || 1; P.fx = (D.x - P.x) / l; P.fy = (D.y - P.y) / l; } P.row = brRowOf(P.fx, P.fy); w.x = P.x; w.y = P.y; }
function rkDown(B, w, src) { // one of theirs fainted
  const p = w.gym, D = w.poke; D.hp = 0; D.faintT = 30; D.st = null; D.cast = D.act = null; D.z = 0; D.seed = D.grip = null; w.alive = false; w.gone = -2; brWildDownFx(B, w); abOut(B, w, D, src); p.down = 0; for (const k in w.dmg) p.hurt[k] = (p.hurt[k] || 0) + w.dmg[k];
  if (src && !src.wild && src.poke) { const n = Math.round(brXpFor(D.lv, src.poke.lv) * RK_XP); brXp(B, src, n); brTeamXp(B, src, n); } }
function rkTop(B, H) { // who did the most of it, and everyone who did their part
  let all = 0, top = null, tb = 0; for (const k in H) { const o = B.tr[k]; all += H[k]; if (o && o.alive && H[k] > tb) { tb = H[k]; top = o; } } const L = []; for (const k in H) { const o = B.tr[k]; if (o && o.alive && (o === top || H[k] >= all * 0.1 || (top && brOwn(o, top)))) L.push(o); } return { top: top, L: L }; }
function rkBeat(B, K, p) { // this one has nobody left
  const Q = rkTop(B, p.hurt); p.by = Q.top; rkSet(B, p, 'out'); rkOutFx(B, p); Q.L.forEach(function (o) { mtPay(B, o, (p.boss ? RK_BOSS : RK_PAY) * p.lv, -50 - rkTeam(B.map).who.indexOf(p.L)); }); if (!p.boss) { if (p.R && !rkLeft(K)) rkBossOf(K).no = B.t + 40; return; } // (with the last grunt gone the boss has nobody to send)
  K.P.forEach(function (q) { if (q.st !== 'out') { gyGone(B, q); rkSet(B, q, 'out'); rkOutFx(B, q); } }); // (without a boss the rest run for it)
  const it = { candy: 2, maxrev: 1, hyper: 2, ultra: 3 }; it['tm' + Math.floor(islRng(B.seed + 29)() * BR_TMS.length)] = 1; brDrop(B, { x: p.x, y: p.y + 44, tier: 2, kind: 'drop', items: it, drop: true, ph: 0, room: K.R, res: Q.top, resT: B.t + 900 });
  const ni = Q.top ? Q.top.ni : -1, lv = clamp(Math.max(K.lv, brMedLv(B) + 2), 1, BR_LVMAX), L = Q.L.map(function (o) { return o.ni; }); rkWon(B, ni, lv, L); if (RN) rnEmit(['tk', 2, ni, lv, L]); }
function rkWon(B, ni, lv, L) { const K = B.rkt; K.st = 'won'; K.t = B.t; K.to = B.nt[ni] || null; K.lv = lv; rkWonFx(B, K, L); }
function rkGone(B) { const K = B.rkt; if (K.st !== 'on') return; K.st = 'gone'; K.t = B.t; K.P.forEach(function (p) { if (p.st === 'out') return; if (!p.w || !p.w.net) gyGone(B, p); p.w = null; p.st = 'out'; p.t = B.t - 400; }); const tm = rkTeam(B.map); B.feed.push({ msg: tm.n + ' got away with the ' + tm.got + ' ' + BYDEX[K.form].name, col: tm.col.pale, life: 300 }); }
function rkGive(B, K) { // it has picked its new trainer (each machine sees to its own; one whose trainer is out by now stays on the island)
  const t = K.to; if (t && t.alive && t.net) return; if (t) t.rkHas = 1; if (!t || !t.alive) { if (RN && !RN.host) return; const w = brWild(B, K.form, K.lv, K.cx, K.cy + 20, false, false, true); w.room = K.R; if (K.shiny) w.shiny = w.poke.shiny = 1; if (RN) { w.wid = ++RN.wn; RN.W.set(w.wid, w); } return; }
  if (t.self && t.party.length >= BR_PARTY && t.pen && t.pen.length >= BR_PEN) { let j = 0; t.pen.forEach(function (P, i) { if (P.lv < t.pen[j].lv) j = i; }); const P = t.pen.splice(j, 1)[0]; if (P.held) t.bag[P.held] = (t.bag[P.held] || 0) + 1; B.feed.push({ msg: 'Party and pen full: ' + P.m.name + ' went free to make room', col: '#c5cde4', life: 260, dex: t.dex }); }
  const P = brMon(K.form, K.lv, t.x, t.y); if (K.shiny) P.shiny = 1; brCaught(B, { poke: P, alive: true, cap: null, gift: 1, room: K.R }, t); }
function rkOwed(B, t) { const K = B.rkt; if (K && K.st === 'won' && K.got && K.to === t && t.alive && !t.rkHas) rkGive(B, K); } // (the host, as it takes over for someone whose line went just before the freed one was with them)
// ----- online -----
function rkNews(B, p, a) { // (a guest) word from the host
  const K = B.rkt, k = a[1]; if (!K) return; if (k === 0) { if (K.st === 'wait' && B.map.rooms[a[2]]) rkCome(B, a[2] | 0, clamp(a[3] | 0, 5, BR_LVMAX)); return; } if (k === 2) { if (K.st === 'on') rkWon(B, a[2] | 0, clamp(a[3] | 0, 1, BR_LVMAX), Array.isArray(a[4]) ? a[4] : []); return; } if (k === 3) { rkGone(B); return; }
  const q = K.P[a[2]]; if (!q) return; if (k === 4) { rkSay(B, q, rkTeam(B.map).say.out, 150); return; } if (k === 5) { rkSay(B, q, rkTeam(B.map).say.heal, 120); if (q.w) gyPotFx(B, q.w.poke); return; }
  const s = RK_ST[a[3]]; if (!s) return; q.n = clamp(a[4] | 0, 0, q.dex.length); q.lv = clamp(a[5] | 0, 0, BR_LVMAX); q.by = B.nt[a[6]] || null; if (s === 'idle' && q.w) { if (brNear(B, q.x, q.y)) sfx('recall'); q.w = null; } if (s === 'send' && q.w && !q.w.alive) q.w = null; rkSet(B, q, s); if (s === 'out') rkOutFx(B, q); }
function rkNet(B, w) { // (a guest) is this one of theirs? The nearest post that has just thrown a ball
  if (!rkOn(B)) return false; const P = w.poke; let b = null, bd = 420; for (let i = 0; i < B.rkt.P.length; i++) { const p = B.rkt.P[i]; if (p.st !== 'fight' && p.st !== 'send') continue; if (p.w && p.w.alive && p.w !== w) continue; const d = Math.hypot(p.hx - P.x, p.hy - P.y); if (d < bd) { bd = d; b = p; } }
  if (!b) return false; const i = B.wilds.indexOf(w); if (i >= 0) B.wilds.splice(i, 1); w.gym = b; bdBoss(w); w.room = b.R || undefined; w.tier = 2; b.w = w; gyOutFx(B, b, w); return true; }
function rkState(B) { const K = B.rkt; return !K ? 0 : [RK_KS.indexOf(K.st), K.R ? K.R.i : -1, K.lv, K.to ? K.to.ni : -1, B.t - K.t, K.P.map(function (p) { return [RK_ST.indexOf(p.st), p.n, p.lv, p.by ? p.by.ni : -1]; })]; } // (for who comes back, or as one starts)
const RK_KS = ['wait', 'on', 'won', 'gone'];
function rkStateIn(B, D) { const K = B.rkt; if (!K || !Array.isArray(D)) return; const s = RK_KS[D[0]]; if (!s || s === 'wait') return; if (B.map.rooms[D[1]] && (K.st === 'wait' || !K.R)) { B.rkQ = 1; rkCome(B, D[1], clamp(D[2] | 0, 5, BR_LVMAX)); B.rkQ = 0; } K.st = s; K.to = B.nt[D[3]] || null; K.t = B.t - Math.max(0, +D[4] || 0); K.lv = clamp(D[2] | 0, 5, BR_LVMAX); if (s === 'won' && B.t - K.t >= RK_JOIN) K.got = true;
  (D[5] || []).forEach(function (r, i) { const p = K.P[i]; if (!p || !RK_ST[r[0]]) return; p.st = RK_ST[r[0]]; p.t = B.t - 400; p.n = r[1] | 0; p.lv = r[2] | 0; p.by = B.nt[r[3]] || null; if (p.w && RN && !RN.W.has(p.w.wid)) p.w = null; }); }
function rkHot(B) { // are you in a fight with them? (for the music, and the goal)
  const s = B.self; return rkOn(B) && s.alive && !s.sky && B.rkt.P.some(function (p) { return (p.st === 'spot' || p.st === 'send' || p.st === 'fight') && (p.R || null) === (s.room || null) && Math.hypot(p.x - s.x, p.y - s.y) < RK_KEEP; }); }
function rkBall(B, t) { // a ball at one of theirs? It stays in your bag (with a wild one in reach it goes at that)
  if (!rkOn(B)) return false; const r = BR_BALL_R + 30, near = function (w) { return w && w.alive && (w.room || null) === (t.room || null) && Math.hypot(w.poke.x - t.x, w.poke.y - t.y) < r; }; if (!B.rkt.P.some(function (p) { return near(p.w); }) || B.wilds.some(near)) return false; if (t.self) { brTxt(B, t.x, t.y - 62, 'Not theirs! ' + rkTeam(B.map).n + '’s Pokémon can’t be caught', '#ffb060', false, t.y); sfx('deny'); } return true; }
// ----- rivals: some want that Pokémon too -----
function rkWant(B, t, zx, zy, zr) { // would this one go there? It is strong enough, near enough, and not too many are on their way
  const K = B.rkt; if (!rkOn(B) || B.t - B.rkt.t < RK_HEAD || !(t.tier >= 1) || t.ride || t.tm || t.rkNo > B.t || (t.ni * 7 + B.seed) % 5 > 2) return null; const P = t.poke; let n = 0, hb = 0; for (let k = 0; k < t.party.length; k++) if (t.party[k].hp > t.party[k].mhp * 0.6) { n++; hb = Math.max(hb, t.party[k].lv); } if (n < 2 || !P || P.hp < P.mhp * 0.7 || hb < brMedLv(B) - 1) return null;
  const W = cvDoor(K.R, t.x, t.y), on = B.others.reduce(function (a, o) { return a + (o !== t && o.alive && o.rkG ? 1 : 0); }, 0); if (!t.rkG && on >= RK_BOTS) return null; return Math.hypot(W.dx - t.x, W.dy - t.y) < 2200 && Math.hypot(W.dx - zx, W.dy - zy) < Math.max(0, zr - 80) ? K : null; }
function rkWay(B, t) { // on its way there: past the lookouts, or in
  const K = B.rkt; if (!rkOn(B)) { t.rkG = null; return false; } const W = cvDoor(K.R, t.x, t.y), g = K.P.find(function (p) { return !p.R && p.st !== 'out' && Math.hypot(p.x - W.dx, p.y - W.dy) < 130; }); t.holdT = 0; t.why = 'rocket';
  if (g) { t.destX = g.hx; t.destY = g.hy + 26; t.goIn = false; } else { t.destX = W.dx; t.destY = W.dy + 6; t.goIn = true; t.goR = K.R; } return true; }
function rkBot(B, t) { // inside: up to the next one who still stands (what they send out it fights as any wild one). false: it is done here
  const K = B.rkt; if (!rkOn(B) || t.room !== K.R) return false; const P = t.poke, up = t.party.reduce(function (n, p) { return n + (p.hp > p.mhp * 0.35 ? 1 : 0); }, 0); if (!t.rkG && t.tier >= 1 && up > 1 && B.t - K.t >= RK_HEAD) t.rkG = K; if (!t.rkG) return false; t.inT = (t.inT || 0) + 1; if (!P || !up || t.inT > 5400) { t.rkG = null; t.rkNo = B.t + 5400; return false; }
  let g = null, bd = 1e12; for (let i = 0; i < K.P.length; i++) { const p = K.P[i]; if (!p.R || p.st === 'out' || (p.boss && rkLeft(K))) continue; const d = Math.hypot(p.hx - t.x, p.hy - t.y); if (d < bd) { bd = d; g = p; } } if (!g) return false; t.goOut = false; t.holdT = 0; t.why = 'rocket'; const w = g.w && g.w.alive ? g.w : null, k = Math.floor(B.t / 70 + t.ni) % 2 ? 1 : -1; let x = g.hx + k * 30, y = g.hy + 40;
  if (w) { const Q = w.poke, dx = Q.x - t.x, dy = Q.y - t.y, d = Math.hypot(dx, dy) || 1, pr = clamp(t.pref, 80, 150); if (d > pr * 1.15) { x = Q.x; y = Q.y; } else if (d < pr * 0.6) { x = t.x - dx / d * 60; y = t.y - dy / d * 60; } else { x = t.x - dy / d * 46 * k; y = t.y + dx / d * 46 * k; } } t.destX = clamp(x, K.R.fx0 + 20, K.R.fx1 - 20); t.destY = clamp(y, K.R.fy0 + 20, K.R.fy1 - 20); return true; }

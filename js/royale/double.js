'use strict';
// Royale: double battles (since 2.84.0): everyone has two Pokémon out at once.
// ===== TWO AT YOUR SIDE =====
// With the rule 'dbl' everyone starts with two partners, and both of them fight: you steer one, the other sees for itself. It goes for whom you have locked onto, or else for whom you hit, for who
// hits you, or for a wild one that is after you; it leaves a worn out wild one for your ball. A tap on it, or Q and E, and you steer it instead. Whoever faints makes room for the next in the party, and
// a trainer can only be hurt while neither of the two stands.
// To everything else in the match a trainer has one Pokémon out: t.poke. The other one stands in an entry of its own in B.all, t.two: { of: t, poke: it, ... }. It is there to be aimed at, hit and drawn
// like anybody else (where somebody has to be a trainer, .of says whose it is, and that it is none). When it is hit, or does something, the two change places for that moment (dbFlip, t.dbl: 1), so all
// the rules there are go for it as they stand. What it does right after a match is set up, and who goes with whom, stands with the match's number.
const DB_SEE = 420, DB_GO = 130, DB_SIDE = 34, DB_WAIT = 300, DB_SPARE = 0.35, DB_LEARN = 0.75, DB_TURN = 24, DB_PICK = 1e5, DB_HIT = 0.65, DB_HITT = 0.4, DB_RUN = 0.42, DB_XP = 0.65, DB_FAST = 5.5; // how far from you it goes for somebody, and how far it runs; how far beside your line to them; how long it stays with whom you hit; when it leaves a wild one be; its part of what the other one earns; the least time between two changes; two picks in one number; how hard they hit another trainer's Pokémon and a trainer; and what the two have to have left between them for a rival to stay in a fight; the part of the usual EXP a win is worth (two win twice as often); how fast the second runs, px a tick (a trainer on foot: 1.5 to 2)
function dbIs(r) { return !!r.dbl && !nrIs(r) && !prIs(r) && !cpIs(r) && !jnIs(r) && !duIs(r); }
function dbOut(t, P) { return !!P && (P === t.poke || (!!t.two && t.two.poke === P)); } // is P out, at t's side?
function dbUp(t) { const u = t.two; return !!u && !!u.poke && u.poke.hp > 0; } // is there another one that stands (whichever of the two t.poke is just now)?
function dbFlip(t) { const u = t.two, P = t.poke, a = t.aimAt; t.poke = u.poke; u.poke = P; t.aimAt = u.aimAt; u.aimAt = a; t.dbl = t.dbl ? 0 : 1; }
function dbAs(t, f) { const d = t.dbl | 0; dbFlip(t); const r = f(); if ((t.dbl | 0) !== d) dbFlip(t); return r; } // f, with the other one as the one that is out. (Should one faint in there and the two change for good, it comes out right)
// ----- hits: from brHit, brHex and brNip, when it is the second that is struck, or that struck -----
function dbHit(B, src, mv, frac, u, mon, ax, ay, A, H) { return mon && u.alive ? dbAs(u.of, function () { return brHit(B, src, mv, frac, u.of, true, ax, ay, A, H); }) : false; }
function dbBy(t, A) { return !!t.two && !!A && A !== t.poke && A === t.two.poke; } // did t's other one throw this?
function dbHard(src, tgt, mon) { return src.wild || tgt.wild ? 1 : mon ? DB_HIT : DB_HITT; } // with twice as many blows about each does a little less, and on a trainer half: a fight takes as long as it does one against one
function dbStruck(B, t, o) { const u = t.two; if (!u || t.dbl) return; u.last = o.dbl ? o.two : o; u.lastT = B.t; } // whom you hit: the second joins in
// ----- the match is set up -----
function dbInit(B) { // everybody has their team: who has only one gets another of the partners, and all get their places
  if (!B.dbl) return; const pool = brStartPoolGet(); B.nt.forEach(function (t) {
    if (t.two) return; if (t.poke && t.party.length < 2 && !t.net) brWith(brRng(B.seed, 2800 + t.ni), function () { let d = 0; for (let k = 0; k < 20 && !d; k++) { const q = brWildForm(pool[Math.floor(Math.random() * pool.length)], B.lv0); if (q !== t.poke.dex) d = q; } if (!d) return; t.party.push(brMon(d, B.lv0, t.x - 18, t.y + 2)); scGet(d, !!t.self); brOw(d); });
    dbSeat(B, t); }); }
function dbSeat(B, t) { const u = t.two = { of: t, ni: t.ni, dex: t.dex, poke: null, next: t.party[1] || null, alive: false, sky: 0, z: 0, ride: null, party: [], x: t.x, y: t.y, vx: 0, vy: 0, fx: 0, fy: 1, dir: 0, step: 0, hp: 1, mhp: 1, hit: 0, sendT: DB_TURN, think: 0, foeT: 0, foe: null, last: null, lastT: -1e9, aimAt: null, pref: 150, turnT: 0 }; dbLike(u); B.all.push(u); }
const DB_LIKE = ['self', 'hum', 'net', 'nick', 'dex', 'tm', 'tier', 'rv', 'pl', 'champ', 'rollT', 'sneak', 'shieldT', 'safeT', 'offT', 'landT', 'fightT', 'pvpT', 'stagT', 'smk', 'showT', 'vhw', 'vhh'];
function dbLike(u) { // what goes for a trainer goes for their second; where it is, it is by itself
  const t = u.of, P = u.poke; for (let i = 0; i < DB_LIKE.length; i++) u[DB_LIKE[i]] = t[DB_LIKE[i]]; u.room = t.room || null; u.alive = !!t.alive && !t.sky && !t.ride && !!P && P.hp > 0; u.dir = t.dir;
  if (!P) { u.x = t.x; u.y = t.y; u.vx = u.vy = 0; return; } const vx = P.x - u.x, vy = P.y - u.y, far = Math.abs(vx) + Math.abs(vy) > 24; u.vx = far ? 0 : vx; u.vy = far ? 0 : vy; u.x = P.x; u.y = P.y; u.fx = P.fx; u.fy = P.fy; }
// ----- its turn, once a step (from pfMon) -----
function dbTick(B, u) {
  const t = u.of; if (t.dbl) dbFlip(t); if (t.net) { if (!t.alive) { if (t.elimT <= 0) u.poke = null; dbLike(u); } return; } if (u.sendT > 0) u.sendT--; if (u.turnT > 0) u.turnT--;
  if (u.poke && t.party.indexOf(u.poke) < 0) u.poke = null; // (let go, given away, or in the pen)
  if (!t.alive) { if (u.poke) { u.poke.cast = u.poke.act = null; u.poke.z = 0; if (t.elimT <= 0) u.poke = null; } dbLike(u); return; }
  if (u.poke && (t.sky || t.ride || !t.poke || u.poke === t.poke)) { const P = u.poke; u.poke = null; if (P !== t.poke) { u.next = P; brBallIn(B, P); } u.sendT = DB_TURN; } // you ride: it waits in its ball till you get down
  if (dbUp(t) && !(t.poke.hp > 0)) dbRole(B, t);
  if (!u.poke && !t.sky && !t.ride && t.poke && t.poke.hp > 0 && !(u.sendT > 0) && !(t.pcT > 0)) { const N = dbNext(B, t); if (N) dbSend(B, t, N); else u.sendT = 20; }
  if (u.poke) dbAs(t, function () { dbTurn(B, t, u, t.poke); }); if (u.poke && u.poke.hp <= 0 && !(u.poke.faintT > 0)) u.poke = null; // (back in its ball)
  dbLike(u); if (!t.hum && u.alive && (B.t + t.ni) % 20 === 0) dbMind(B, t, u);
  if (t.self && u.alive && !B.tipDb && st.br.d.n < 4 && !(t.landT > B.t - 200)) { B.tipDb = 1; brTip(B, 'Both fight at your side. You steer the one with the gold ring. ' + brKey(B, 'Q or E changes over', 'LB or RB changes over', 'Tap the other’s picture to change over'), 1, '', 420); } /* (no names: it can wait in line until the two have changed over) */
}
function dbTurn(B, t, u, P) { // (the two have changed places: t.poke is the second, P)
  const far = (u.room || null) !== (t.room || null) || Math.abs(P.x - t.x) + Math.abs(P.y - t.y) > 520; if (far && P.hp > 0) { P.cast = P.act = null; P.z = 0; dbPlace(B, t, P); } // (through a door, or off a ride)
  brMonTick(B, t); if (!t.dbl || t.poke !== P || P.hp <= 0 || !t.alive) return;
  if (u.foe && !dbFit(B, t, u.foe)) u.foe = null; if (t.hum && --u.foeT <= 0) { u.foeT = 8; u.foe = dbFoe(B, t); }
  if (u.foe && --u.think <= 0 && !P.evo && !(t.pcT > 0) && !(t.shieldT > B.t) && !(t.rvT > B.t)) { u.think = Math.round((8 + Math.random() * 16) * brTdf(t, 2)); const F = u.foe, W = F.poke; if (!(t.hum && brSpare(F) && W.hp < W.mhp * DB_SPARE)) brBotFight(B, t, F); }
  if (t.dbl && t.poke === P) brTrot(B, t, P); }
function dbPlace(B, t, N) { N.x = t.x + (t.dir === 6 ? 24 : -24); N.y = t.y + 5; if (!islFree(B.map, N.x, N.y)) { N.x = t.x; N.y = t.y + 2; } } // on the other side of you
function dbNext(B, t) { // who comes out beside the first: whoever was there before; else, of yours, the next that can fight, and of a rival's the one worth most
  const u = t.two, ok = function (p) { return !!p && p !== t.poke && p.hp > 0 && !p.evo && t.party.indexOf(p) >= 0; }; if (ok(u.next)) return u.next; if (t.hum) return t.party.find(ok) || null;
  const D = (sqFoe(B, t) || t).poke; let N = null, b = -1; t.party.forEach(function (p) { const v = ok(p) ? sqWorth(t, p, D) : -1; if (v > b) { b = v; N = p; } }); return N; }
function dbSend(B, t, N) { const u = t.two; dbPlace(B, t, N); N.cast = N.act = null; N.z = 0; N.faintT = 0; N.gcd = 20; N.an = ''; N.hit = 0; N.fx = t.fx || 0; N.fy = t.fy || 1; u.poke = u.next = N; u.sendT = 0; u.foe = null; u.pref = brPref(N); u.x = N.x; u.y = N.y; dbLike(u);
  if (brNear(B, N.x, N.y)) { sfx('swap'); pfxPlay('spawn/poof', N.x, N.y + 2); cry(brVo(N), 1, 0.18); if (N.shiny) brShine(B, N); if (N.al) apShow(B, N); } abCome(B, u, N); if (t.self) { msndWantMv(N.mv); brMfxWant(N.mv); if (B.t - t.landT > 120) B.feed.push({ msg: N.m.name + ' joins in!', col: '#9fe0ff', life: 150, dex: t.dex }); } }
// ----- whom it goes for -----
function dbFit(B, t, F) { if (!F.alive || F.cap || F.sky || brOwn(F, t) || (F.room || null) !== (t.room || null) || brHid(B, F, t.poke.x, t.poke.y)) return false; const q = brTgtPt(F); return (q.x - t.x) * (q.x - t.x) + (q.y - t.y) * (q.y - t.y) < DB_SEE * DB_SEE; }
function dbFoe(B, t) { // yours (a rival's goes for whom the rival is at: pfBot)
  const u = t.two, L = t.lock; if (L && dbFit(B, t, L)) return L; if (u.last && B.t - u.lastT < DB_WAIT && dbFit(B, t, u.last)) return u.last; const h = brHitBy(B, t, DB_SEE); if (h && dbFit(B, t, h)) return h;
  let W = null, b = 1e9; for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (w.foe !== t || !dbFit(B, t, w)) continue; const d = Math.hypot(w.poke.x - t.x, w.poke.y - t.y); if (d < b) { b = d; W = w; } } return W; }
function dbPick(B, t, F) { // (from brBotFight) which of F's two t's Pokémon goes for: the nearer, the more worn, the one its moves do more to; and it stays with it for a while
  const u = F.two, P = t.poke; if (!u.alive) return F; if (!F.poke || F.poke.hp <= 0) return u; if (P.dbT > B.t && (P.dbF === F.poke || P.dbF === u.poke)) return P.dbF === F.poke ? F : u;
  const w = function (D) { let e = 0; for (let i = 0; i < 4; i++) { const mv = BRM[P.mv[i]]; if (mv && brAtk(mv)) e = Math.max(e, typeMul(mv.t, D.m)); } return Math.hypot(D.x - P.x, D.y - P.y) + 90 * D.hp / D.mhp - 60 * Math.min(2, e); };
  const o = w(u.poke) < w(F.poke) ? u : F; P.dbF = o.poke; P.dbT = B.t + 150; return o; }
function dbAim(B, t, mi) { const F = t.two.foe, P = t.poke; return F && F.alive ? brLeadPt(t, F.two ? dbPick(B, t, F) : F, mi) : { x: P.x + P.fx * 200, y: P.y - 12 + P.fy * 200 }; } // (from brAimPt: your second doesn't look at your cursor)
function dbSpot(B, t, P) { // (from brTrot) where it runs to: out toward its foe, as near as its moves like, never far from you; null: along at your side
  const F = t.two.foe; if (!F || !F.alive || t.pcT > 0 || t.sneak || (!t.hum && t.why === 'run')) return null; const q = brTgtPt(F.two ? dbPick(B, t, F) : F), dx = q.x - t.x, dy = q.y + 12 - t.y, d = Math.hypot(dx, dy) || 1, g = clamp(d - t.two.pref, 0, DB_GO); if (g < 20) return null;
  const s = (t.two.side || (t.two.side = dx * (P.y - t.y) - dy * (P.x - t.x) > 0 ? 1 : -1)) * (DB_SIDE + 14 * Math.sin(B.t * 0.035 + t.ni)); return { x: t.x + dx / d * g - dy / d * s, y: t.y + dy / d * g + dx / d * s }; }
// ----- changing over -----
function dbRole(B, t) { // the second is the one you steer from here on (or the first fell, and it steps in)
  const u = t.two, O = t.poke, L = B.self.lock; dbFlip(t); t.dbl = 0; t.act = Math.max(0, t.party.indexOf(t.poke)); t.pref = brPref(t.poke); u.next = O && O.hp > 0 ? O : null; if (O) u.pref = brPref(O); u.side = 0; u.turnT = DB_TURN; if (t.poke.hp > 0) t.sendT = 0; const f = u.foe; dbLike(u); u.x = O ? O.x : t.x; u.y = O ? O.y : t.y; u.vx = u.vy = 0; u.foe = f;
  if (L === u) B.self.lock = t; else if (L === t && O && O.hp > 0) B.self.lock = u; // (your lock stays on the one you chose, while it stands)
  if (t.self) { if (O) dbMark(B, t, O.x, O.y); hc.brMon = -1; held.move = -1; held.moveT = 0; brAimReset(); } }
function dbSwap(B, t, force) { // you ask for it, or a rival thinks better of it
  const u = t.two; if (!dbUp(t)) return false; if (!force && (u.turnT > 0 || (t.poke && t.poke.hp > 0 && brGripped(t.poke)))) return false; dbRole(B, t); if (brNear(B, t.x, t.y) && t.self) { sfx('cursor'); cry(brVo(t.poke), 1.06, 0.2); } return true; }
function dbMind(B, t, u) { // three times a second, a rival's: heal the second, call it back, or let it take over
  const P = u.poke, O = t.poke, h = P.hp / P.mhp; if (O && O.hp > 0 && O.hp < O.mhp * 0.35 && h > 0.5 && !O.evo && !P.evo && !O.cast && !O.act) { dbSwap(B, t); return; }
  if (P.evo || (h >= 0.4 && !P.st)) return; if (t.itemCd <= 0 && dbAs(t, function () { return brHealSmart(B, t); })) return;
  if (h < 0.3 && !brMidMv(P) && !brGripped(P)) { let N = null, b = 0.5; t.party.forEach(function (p) { if (!dbOut(t, p) && !p.evo && p.hp > b * p.mhp) { b = p.hp / p.mhp; N = p; } }); if (N) { brBallIn(B, P); dbSend(B, t, N); } } }
function dbLow(t) { // (from pfBot) are the two of them, or the one and whoever comes next, too worn to go on?
  const u = t.two, P = t.poke, a = P && P.hp > 0 ? P.hp / P.mhp : 0; let b = u.poke && u.poke.hp > 0 ? u.poke.hp / u.poke.mhp : 0; if (!b) t.party.forEach(function (p) { if (!dbOut(t, p) && p.hp > 0) b = Math.max(b, p.hp / p.mhp); }); return (a + b) / 2 < DB_RUN; }
function dbHurt(t) { const u = t.two; return !!u && !t.dbl && u.alive && !!t.poke && t.poke.hp > 0 && u.poke.hp < u.poke.mhp * 0.7 && u.poke.hp / u.poke.mhp < t.poke.hp / t.poke.mhp - 0.05; } // (from brHealPick) does the second need it more?
function dbStorm(B, u, d) { // (from pfRest) the storm takes from both of them, while their trainer stands in it
  const t = u.of, P = u.poke, Z = B.zone, x = islX(t) - Z.cx, y = islY(t) - Z.cy; if (!P || P.hp <= 0 || t.ride || x * x + y * y <= Z.r * Z.r) return; P.sAcc = (P.sAcc || 0) + d; if (P.sAcc < 1) return; const n = Math.floor(P.sAcc), h0 = P.hp; P.sAcc -= n; P.hp = Math.max(0, h0 - n);
  dbAs(t, function () { if (P.hp <= 0) bdHang(B, t, P, h0); if (P.hp <= 0) brFaint(B, t, null); }); }
// ----- choosing two -----
const DB_C = '#7cd2ff'; // the second's colour, in your party and at its feet
function dbB(n) { return Math.floor(n / DB_PICK) - 1; } // (online the two go as one number: the first, and this one)
function dbNum(a, b) { return a + (b + 1) * DB_PICK; }
function dbAny(B) { const n = B.offer.length, a = Math.floor(Math.random() * n); return dbNum(a, (a + 1 + Math.floor(Math.random() * (n - 1))) % n); } // (somebody whose time was up)
function dbChoose(B, i) { // one more of the two; true: both are chosen. The same one again takes it back, and a third (online, while you wait) takes the place of the first
  const L = B.dbL || (B.dbL = []), k = L.indexOf(i); if (!wnDex(B, i)) return false; if (k >= 0) { if (L.length < 2) { L.splice(k, 1); sfx('cancel'); } return false; }
  if (L.length === 1 && wnDex(B, L[0]) === wnDex(B, i)) L.length = 0; if (L.length > 1) L.shift(); L.push(i); if (L.length < 2) { sfx('cursor'); cry(wnDex(B, i), 1, 0.25); } return L.length > 1; }
function dbPn(B, i) { return (B.dbL || []).indexOf(i) + 1; } // is it the first (1) or the second (2) you have chosen?
function dbHead(B) { return (B.dbL || []).length === 1 ? 'And who goes with it?' : 'Choose two partners'; }
function dbHint(B) { const L = B.dbL || []; if (L.length === 1) return BYDEX[wnDex(B, L[0])].name + ' is in. ' + (B.touch ? 'Tap' : 'Choose') + ' the one that fights beside it'; return 'Both fight at your side. ' + (B.touch ? 'Tap two' : padOn ? 'A picks one, then another' : 'Click two or press 1 to 6 twice'); }
function dbMine(B, i) { const s = B.self, d = wnDex(B, i) || B.offer[(B.offer.indexOf(s.poke.dex) + 1) % B.offer.length], Q = brMon(d, B.lv0, s.x - 18, s.y + 2); s.party = [s.poke, Q].concat(B.mates.slice(1)); scGet(d, 2); cryLoad(d); msndWantMv(Q.mv); brMfxWant(Q.mv); return Q; } // (one who would have come along anyway stays home: you go with as many as everybody)
function dbTheirs(B, t, n) { const d = wnDex(B, dbB(n)); if (d) { t.party.push(brMon(d, B.lv0, t.x - 18, t.y + 2)); scGet(d); } } // (online: another player's two)

'use strict';
// Royale: the bond: what a Pokémon gains by growing up at your side.
// ===== THE BOND (since 2.44.0) =====
// A wild Pokémon late in a match had come with everything one raised from the start had: the level, the last form, four good moves. So nobody kept theirs. After ten minutes two
// trainers in five still had their first partner, and in the last three nobody fought with one: three in five had one out they had caught less than three minutes before.
// Now each level a Pokémon grows at its trainer's side counts toward its hearts, three at most. With each it hits harder and is hurt less, and with all three it can hang on
// where another would faint. A new catch has none yet. The first partner sets out with one.
// All of it follows from the level it joined at (P.bl), so there is nothing to keep count of; of another player's Pokémon the hearts come over the wire (P.bd: online.js).
const BD_AT = [3, 8, 14], BD_X = 0.05, BD_HANG = 3600, BD_SAFE = 45; // the levels grown for each heart; how much harder each lets it hit, and how much softer it is hit; how long until it can hang on again, and for how long nothing knocks it out once it has
function bdOf(P) { if (P.bl === undefined) return P.bd || 0; const n = P.lv - P.bl; return n >= BD_AT[2] ? 3 : n >= BD_AT[1] ? 2 : n >= BD_AT[0] ? 1 : 0; } // its hearts, 0 to 3
function bdJoin(P, h) { P.bl = P.lv - (h ? BD_AT[h - 1] : 0); } // it joins a trainer, with h hearts
function bdStart(B) { // everyone sets out: the first partner has a heart already, and in a match that starts late as many as it would have by then
  const h = B.lv0 < 15 ? 1 : B.lv0 < 35 ? 2 : 3; B.tr.forEach(function (t) { if (!t.net) t.party.forEach(function (P, i) { bdJoin(P, i > (B.dbl ? 1 : 0) ? h - 1 : crBond(t, h)); if (!i) P.fp = 1; }); }); } // (since 2.84.0 both of the two you set out with)
function bdBoss(w) { w.poke.bd = w.gym && w.gym.cm ? 3 : 1; } // whoever waits for you raised theirs too: a heart for a Leader's and a villain's, all three for a Champion's (a raid, which has nobody, is as tough: else a team that has grown together would walk through them all)
function bdMul(A, D) { return (1 + BD_X * bdOf(A)) * (1 - BD_X * bdOf(D)); } // what the two bonds make of a blow from A to D
function bdWorth(P) { return P.lv + 2 * bdOf(P) + (P.fp ? 2 : 0) + (P.vit ? 2 * P.vit.reduce(function (a, v) { return a + v; }, 0) : 0); } // what it is worth to its trainer, in levels (a vitamin counts as two)
function bdHang(B, t, D, hp0) { // it would faint: with three hearts it hangs on, once a minute, and for a moment nothing can knock it out
  if (D.bsT > B.t) { D.hp = 1; return; } if (bdOf(D) < 3 || hp0 < 2 || D.bhT > B.t) { qlSash(B, t, D, hp0); return; } D.hp = 1; D.bhT = B.t + BD_HANG; D.bsT = B.t + BD_SAFE;
  if (brNear(B, D.x, D.y)) { brTxt(B, D.x, D.y - 126, t.self ? 'HUNG ON FOR YOU!' : 'HUNG ON!', '#ff9abc', true, D.y); sfx('ult'); cry(brVo(D), 1.15, 0.35); }
  if (t.self) { feelHold(110, 300); brBuzz(160, 0.7, 0.5); B.feed.push({ msg: D.m.name + ' hung on so you wouldn\u2019t be sad!', col: '#ffb0c8', life: 260, dex: t.dex }); }
}
function bdRound(P) { return BR_ROUND_T - 500 * bdOf(P); } // how long it stays down after a faint: 45 s, and 8 less for each heart
function bdSoon(t) { return t.party.some(function (p) { return p.hp <= 0 && !p.evo && bdRound(p) - (p.ko || 0) < 900 && bdOf(p) > 0; }); } // one of a rival's own is back in a moment: no need to go and catch a stranger
function bdXp(P) { return 1 + 0.07 * bdOf(P); } // and it learns a little faster, as a friend does in the games
function bdNext(t) { // the one a rival sends out next: the one worth most, if it isn't too worn (you choose your own by the order they stand in)
  if (t.hum) return t.party.findIndex(function (p) { return p.hp > 0; }); let j = -1, b = -1; t.party.forEach(function (p, i) { const v = p.hp > 0 ? bdWorth(p) * (0.6 + 0.4 * p.hp / p.mhp) : -1; if (v > b) { b = v; j = i; } }); return j; }
function bdBack(B, t) { // a rival out of a fight, whose best Pokémon has rested, calls it out again (it had stayed with whichever had come in last)
  const P = t.poke; if (!P || P.hp <= 0 || P.evo || t.swapCd > 0) return false; let j = -1, b = bdWorth(P) + 1.5; t.party.forEach(function (p, i) { if (!dbOut(t, p) && p.hp > p.mhp * 0.7 && !p.evo && bdWorth(p) > b) { b = bdWorth(p); j = i; } }); return j >= 0 && brSwap(B, t, j); }
// ----- what you see of it -----
const BD_ART = ['.oo.oo.', 'owooooo', 'ooooooo', '.oooox.', '..oox..', '...x...'], BD_ARTS = ['oo.oo', 'ooooo', '.ooo.', '..o..'], BD_C = { o: '#ff5f92', w: '#ffd6e2', x: '#cf3868' }, BD_E = { o: '#3a3354', w: '#544c74', x: '#2c2644' }; // a heart, and one that is still empty
function bdPic(A, on) { const W = A[0].length + 2, H = A.length + 2; return pxKeep('bd' + W + on, W, H, function (d) { const at = function (i, j) { const r = A[j - 1]; return r && r.charAt(i - 1) !== '.' && r.charAt(i - 1) || ''; }, rim = pxWord('#1a1230'), C = on ? BD_C : BD_E;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = at(i, j); d[j * W + i] = c ? pxWord(C[c]) : at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1) ? rim : 0; } }); }
function bdRow(P, x, y, k) { // its three hearts on a card, 25 k wide: the next one fills from its tip as it grows
  const n = bdOf(P), f = P.bl === undefined || n > 2 ? 0 : (P.lv - P.bl - (n ? BD_AT[n - 1] : 0)) / (BD_AT[n] - (n ? BD_AT[n - 1] : 0)), on = bdPic(BD_ART, 1), off = bdPic(BD_ART, 0), sm = ctx.imageSmoothingEnabled, up = BR && BR.t - (P._bdT === undefined ? -999 : P._bdT), a = ctx.globalAlpha; ctx.imageSmoothingEnabled = false; if (P.hp <= 0) ctx.globalAlpha = a * 0.5;
  for (let i = 0; i < 3; i++) { const X = x + i * 8 * k, q = i < n ? 8 : i === n ? Math.round(clamp(f, 0, 0.99) * 6) + (f > 0 ? 1 : 0) : 0, hop = i === n - 1 && up < 40 && !RMQ.matches ? Math.round(Math.sin(up / 40 * 3.1416) * 5) : 0; if (q < 8) ctx.drawImage(off, X, y, 9 * k, 8 * k); if (q) ctx.drawImage(on, 0, 8 - q, 9, q, X, y - hop * k + (8 - q) * k, 9 * k, q * k); }
  ctx.globalAlpha = a; ctx.imageSmoothingEnabled = sm; }
function bdTag(P, x, y) { const n = bdOf(P); if (!n) return; const c = bdPic(BD_ARTS, 1), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) pxBlit(ctx, c, x + 3.5 + i * 6, y + 3, 7, 6); ctx.imageSmoothingEnabled = sm; } // under its health on the island, whoever's it is
function bdSay(P) { const n = bdOf(P), p = Math.round(n * BD_X * 100); return (n ? 'Bond: ' + n + ' of 3 hearts. It hits ' + p + '% harder and takes ' + p + '% less' + (n > 2 ? ', and can hang on with 1 HP' : '') : 'Bond: no hearts yet') + (n > 2 || P.bl === undefined ? '' : '. ' + (n ? 'The next' : 'The first') + ' comes at Lv ' + (P.bl + BD_AT[n])); } // (on the Pokémon screen)
function bdTick(B) { // three times a second: has one gained a heart? (however it grew; yours waits until LEVEL UP! has gone; `_`: a match picked up again starts looking afresh)
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (!t.alive || t.sky) continue; for (let k = 0; k < t.party.length; k++) { const P = t.party[k], n = bdOf(P), was = P._bh; if (n > was && t.self && B.t - (B.lvUp === undefined ? -1e9 : B.lvUp) < 150) continue; P._bh = n; if (was !== undefined && n > was) bdUp(B, t, P, n); } } }
function bdUp(B, t, P, n) { // it has
  if (t.self || dbOut(t, P)) P._bdT = B.t; if (!t.self) return; if (dbOut(t, P) && P.hp > 0) { sfx('heal'); cry(brVo(P), 1.12, 0.25); brTxt(B, P.x, P.y - 78, n > 2 ? 'BEST FRIENDS!' : 'BOND UP!', '#ff9abc', true, P.y); }
  B.feed.push({ msg: n > 2 ? P.m.name + ' would do anything for you: it can hang on with 1 HP' : 'Your bond with ' + P.m.name + ' grew: it hits harder and takes less', col: '#ffb0c8', life: 260, dex: t.dex });
  if (!B.tipBd && (st.br.n || 0) < 6) { B.tipBd = 1; brTip(B, 'The longer a Pokémon grows at your side, the more hearts it has. With each it hits harder and takes less. A new catch starts with none', true, 'mon'); } }
function bdHeart(x, y, k, a, c) { ctx.globalAlpha = a; const p = c || bdPic(BD_ART, 1), w = p.width * k, h = p.height * k; ctx.drawImage(p, Math.round((x - w / 2) / 2) * 2, Math.round((y - h / 2) / 2) * 2, w, h); }
function bdDraw(B, t, P, x, y) { // over its head: hearts that burst from it as the bond grows, one that beats while it hangs on, and now and then a small one when all is quiet
  if (t.wild) return; const T = B.t - (P._bdT === undefined ? -999 : P._bdT), n = bdOf(P), sm = ctx.imageSmoothingEnabled, g = ctx.globalAlpha, S = bdPic(BD_ARTS, 1), still = RMQ.matches; ctx.imageSmoothingEnabled = false;
  if (T >= 0 && T < 90) { const p = still ? 1 : T < 8 ? T / 8 * 1.3 : T < 14 ? 1.3 - (T - 8) / 6 * 0.3 : 1 + 0.06 * Math.sin(T * 0.35); bdHeart(x, y - 16 - Math.min(T, 26) * 0.5, 3 * p, g * clamp((90 - T) / 16, 0, 1));
    if (!still) for (let i = 0; i < 9; i++) { const u = T - i * 1.5; if (u < 0 || u > 54) continue; const a = -1.571 + (i - 4) * 0.33, v = 3.1 + (i * 7 % 5) * 0.35; bdHeart(x + Math.cos(a) * v * u * 0.72 + Math.sin(u * 0.2 + i) * 3, y + 4 + Math.sin(a) * v * u * 0.8 + 0.034 * u * u, i % 3 ? 2 : 3, g * clamp((54 - u) / 14, 0, 1), S); } }
  else if (P.bhT - B.t > BD_HANG - 150 && P.bhT - B.t < BD_HANG - 22) { const u = BD_HANG - (P.bhT - B.t), b = still ? 1 : 1 + 0.35 * Math.pow(Math.max(0, Math.sin(u * 0.32)), 6); bdHeart(x, y - 20, (still ? 4 : Math.min(4, (u - 22) * 0.6)) * b, g * clamp((150 - u) / 24, 0, 1)); } // (once the numbers of the blow have risen)
  else if (n > 1 && P.hp > 0 && !still && !P.moving && B.t - (t.fightT || -1e9) > 480) { const u = (B.t + (P.dex * 137 + (t.ni || 0) * 311) % 1300) % (n > 2 ? 760 : 1300); if (u < 60) bdHeart(x + Math.sin(u * 0.13) * 4, y - 6 - u * 0.4, 2, g * clamp(Math.min(u / 8, (60 - u) / 16), 0, 1), S); }
  ctx.globalAlpha = g; ctx.imageSmoothingEnabled = sm; }

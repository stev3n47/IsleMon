'use strict';
// Royale: the pace of a match: experience, levels, evolution and learning moves.
// ---- the Royale's pace (since 1.44.0): a 15-minute match is not a playthrough ----
// Evolutions and level-up moves come at 70% of the games' levels (Charmeleon at 11, Charizard at 25). A Pokemon that needs a
// stone or a Link Cable in the games also evolves by level here, at what would be 34 or 38 in the games (the item still does it
// at once); Eevee still needs a stone, to choose which.
const BR_PACE = 0.7, BR_EVO_FB = { cable: 38, fire: 34, water: 34, thunder: 34, leaf: 34, moon: 34, sun: 34, ice: 34, shiny: 34 };
function brPaceLv(L) { return L <= 1 ? 1 : Math.max(2, Math.round(L * BR_PACE)); }
let brShCan = null; function brShinyCan(dex) { // (since 1.124.0) can you have a shiny one in the Royale: 1 yes, 2 yes, and by evolving one too, 0 no (the legendaries, and what never appears wild)
  if (!brShCan) { brShCan = {}; const add = function (d, k) { if (!BYDEX[d] || (brShCan[d] && brShCan[d] <= k)) return; brShCan[d] = k; (BR_EVO[d] || []).forEach(function (e) { add(e[0], 2); }); }; for (const h in BR_HAB) BR_HAB[h].forEach(function (e) { add(e[0], 1); }); MP.forEach(function (P) { const W = P.wild && P.wild.add || {}; for (const h in W) W[h].forEach(function (e) { add(e[0], 1); }); }); }
  return brShCan[dex] || 0; }
function brEvoNext(dex) { const E = BR_EVO[dex]; if (!E) return null; // [what it becomes, the level it does at] by level, or null
  for (let i = 0; i < E.length; i++) { const e = E[i][1], L = typeof e === 'number' ? e : dex === 133 ? 0 : E[i][2] || BR_EVO_FB[e] || 0; if (L && BYDEX[E[i][0]]) return [E[i][0], Math.max(BR_LV0 + 2, Math.round(L * BR_PACE))]; }
  return null; }
(function () { // a species learns each move at the earliest level any stage of its line does (Blastoise's Hydro Pump at Squirtle's 47, not 68), at the Royale's pace
  const pre = {}, src = {}; for (const f in BR_EVO) BR_EVO[f].forEach(function (e) { if (!LG_OLDER.has(e[0])) pre[e[0]] = +f; }); for (const d in BR_LEARN) src[d] = BR_LEARN[d];
  for (const d in src) { const at = {}, ord = []; for (let x = +d, k = 0; x && k < 3; x = pre[x], k++) { const L = src[x]; if (L) for (let i = 0; i < L.length; i += 2) { const id = L[i + 1]; if (!(id in at)) { at[id] = L[i]; ord.push(id); } else if (L[i] < at[id]) at[id] = L[i]; } }
    const r = []; ord.map(function (id, i) { return [brPaceLv(at[id]), i, id]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).forEach(function (e) { r.push(e[0], e[2]); }); BR_LEARN[d] = r; }
})();
function brNext(P) { // what a Pokemon's next levels bring: mv [move, level] and evo [what it becomes, level, the moves only that form knows by then]; null where nothing is left (since 1.116.0)
  const L = BR_LEARN[P.dex] || [], e = brEvoNext(P.dex), E = P.evo && !P.evo.mg, to = E ? P.evo.to : e ? e[0] : 0, at = E ? P.lv : e ? Math.max(e[1], P.lv + 1) : 0, had = {}, nw = []; let mv = null; // (while it is evolving the level is 0: now)
  for (let i = 0; i < L.length; i += 2) { if (L[i] > P.lv && P.mv.indexOf(L[i + 1]) < 0 && (!mv || L[i] < mv[1])) mv = [L[i + 1], L[i]]; if (L[i] <= at) had[L[i + 1]] = 1; }
  if (to) { const N = BR_LEARN[to] || []; for (let i = 0; i < N.length; i += 2) if (N[i] <= at && !had[N[i + 1]] && P.mv.indexOf(N[i + 1]) < 0) nw.push(N[i + 1]); }
  return { mv: mv, evo: to ? [to, E ? 0 : at, nw] : null }; }
function brGrows(dex) { // how a line grows over a match: its first form, what that starts with, and [level, move or -1, what it becomes] in order (since 1.116.0)
  const pre = {}; for (const f in BR_EVO) BR_EVO[f].forEach(function (e) { if (!LG_OLDER.has(e[0])) pre[e[0]] = +f; });
  let d = dex; while (pre[d] && brEvoNext(pre[d])) d = pre[d]; // (Vaporeon starts its own line: which stone Eevee gets is up to you)
  const first = d, mv0 = brMovesAt(BYDEX[d], BR_LV0), have = {}, ev = []; let lv = BR_LV0; mv0.forEach(function (id) { have[id] = 1; });
  { const L = BR_LEARN[d] || []; for (let i = 0; i < L.length; i += 2) if (L[i] <= BR_LV0) have[L[i + 1]] = 1; }
  for (;;) { const e = brEvoNext(d), hi = e ? Math.max(e[1], d === first ? 0 : lv + 1) : BR_LVMAX /* (it evolves once a level: Metapod at 7, Butterfree at 8) */, L = BR_LEARN[d] || []; for (let i = 0; i < L.length; i += 2) if (L[i] <= hi && !have[L[i + 1]]) { have[L[i + 1]] = 1; ev.push([Math.max(lv, L[i]), L[i + 1], 0]); }
    if (!e) break; d = e[0]; lv = hi; ev.push([hi, -1, d]); }
  return { first: first, mv0: mv0, ev: ev, last: d }; }
function brEvoLv(P) { const e = brEvoNext(P.dex); return e && P.lv >= e[1] ? e[0] : 0; }
function brEvoItem(P, id) { const E = BR_EVO[P.dex]; if (!E || P.evo) return 0; for (let i = 0; i < E.length; i++) if (E[i][1] === id && BYDEX[E[i][0]]) return E[i][0]; return 0; }
function brWildKind(dex, L) { // (since 2.5.0) a wild one where its line parts: any of the ways, so there are Politoed as well as Poliwrath, and out here an Eevee of that level has found a stone of some kind
  for (let k = 0; k < 3; k++) { const E = BR_EVO[dex], e = brEvoNext(dex) || (dex === 133 ? [0, brPaceLv(BR_EVO_FB.moon)] : null); if (!e || L < e[1]) break; dex = E.length > 1 ? E[Math.floor(Math.random() * E.length)][0] : e[0]; } return dex; }
function brWildForm(dex, L) { for (let k = 0; k < 3; k++) { const e = brEvoNext(dex); if (!e || L < e[1]) break; dex = e[0]; } return dex; }
const LG_AS = { 261: 1, 315: 0, 476: 1 }; // (since 2.40.0) kinds nobody meets on the First Island but in a trainer's hands: Team Rocket's Poochyena, Erika's Roselia, the Champion Orrin's Probopass. There they are as they always were: none evolves, and those with a 1 have no ability (Roselia always had hers)
function lgAs(dex) { return !!BR && !BR.map.mp && LG_AS[dex] !== undefined; }
function lgForm(dex, L, T) { if (lgAs(dex)) return dex; for (let k = 0; k < 3; k++) { const e = brEvoNext(dex); if (!e || L < e[1] || T.indexOf(e[0]) >= 0) break; dex = e[0]; } return dex; } // what a trainer's Pokémon is by that level: as far along its line as it gets without being one that stands in the team T already (Milo's Gossifleur beside his Eldegoss)
// ---- experience, levels and evolution ----
function brGain(B, t, P, n) { // n experience for one Pokemon; levels it up and starts an evolution it has earned
  if (!P || P.hp <= 0 || P.lv >= BR_LVMAX || n <= 0) return; P.xp += n; let up = false; const lv0 = P.lv;
  while (P.lv < BR_LVMAX && P.xp >= (P.lv + 1) * (P.lv + 1) * (P.lv + 1)) { brLevel(P, P.lv + 1); up = true; }
  if (!up) return;
  const L = BR_LEARN[P.dex]; if (L) for (let i = 0; i < L.length; i += 2) if (L[i] > lv0 && L[i] <= P.lv) brOffer(B, t, P, L[i + 1]); // the moves its species learns on the way
  const act = dbOut(t, P); if (act && t.self) B.lvUp = B.t; // (a medal waits for its big words: medalkit.js)
  if (act && t.self) { const low = B.touch && Math.min(vw, vh) < 560, near = brNear(B, P.x, P.y), lu = near && pfxPlay('ui/level-up', P.x, P.y, { opt: Object.assign({ actor: pfxBrActor(B, P) }, low ? { text: ' ' } : null), f: function () { return P.hp > 0 ? { x: P.x, y: P.y - P.z } : null; } });
    if (low) P._lw = B.t; else if (!lu) brTxt(B, P.x, P.y - 64, 'LEVEL UP!', '#7fe0ff', true, P.y); // (low: on a phone the effect's own big word stood behind your cards or the clock: lvWords, since 2.46.16)
    if (near && !lu) { emit('magic', P.x, P.y + 2, 4, 24, { spd: 0.8, up: 1.6, life: 30, s: 4, jx: 26, jy: 12, ty: 12 }); let k = 50; efkPlay('power', P.x, P.y, { c: [127, 224, 255], f: function () { return --k > 0 && P.hp > 0 ? { x: P.x, y: P.y, z: P.z || 0 } : null; } }); } }
  if (t.self) { if (act) sfx('lvl'); B.feed.push({ msg: P.m.name + ' grew to Lv ' + P.lv + '!', col: '#7fe0ff', life: 200, dex: t.dex }); }
  const to = brEvoLv(P); if (to) brEvolve(B, t, P, to, !act);
}
function lvWords(B, lab) { // (since 2.46.16) LEVEL UP! on a phone: gold, letter by letter, under the feet of your Pokemon or wherever there is room next to that
  const P = B.self.poke, T = P ? B.t - P._lw - 12 : -1; if (!(T >= 0 && T < 120) || P.hp <= 0) return; const S = 'LEVEL UP!', still = RMQ.matches; lab(P.x, P.y, P.x, P.y + 30); const w = pxWide(ctx, S, 21), x = P.x - w / 2, y = P.y + 30; syKeep(B, x - 3, y, w + 6, 24, P, 5, 220); const a = clamp((120 - T) / 14, 0, 1);
  for (let i = 0; i < S.length; i++) { const t = still ? 99 : T - i * 2.2; if (S[i] === ' ' || t < 0) continue; const k = clamp(t / 9, 0, 1), d = still ? 0 : (1 - k * k) * -30 + (k < 1 ? 0 : -Math.abs(Math.sin((t - 9) * 0.35)) * 5 * Math.max(0, 1 - (t - 9) / 18)), n = (T - 44) / 1.6 - i; ctx.globalAlpha = a * Math.min(1, t / 3 + 0.2); pxSay(ctx, S[i], t < 9 || (!still && n >= 0 && n < 2.2) ? '#ffffff' : '#ffd23f', x + pxWide(ctx, S.slice(0, i + 1), 21) - pxWide(ctx, S[i], 21), y + 19 + d, 0, 21); } ctx.globalAlpha = 1; } // (then a shine runs over it)
// ---- learning moves: a level-up or a TM offers a move; you pick the one to forget (or skip), bots decide for themselves ----
function brMvScore(P, id) { const m = BRM[id]; if (m.k === 'hold') return 58; if (!(m.p > 0)) return m.k === 'heal' ? 60 : m.k === 'zone' ? 54 : m.k === 'hex' ? 50 : 44; return (m.wo || (m.kg ? 72 : m.k === 'zone' ? m.p * 1.7 : m.p)) * (P.m.ty.indexOf(m.t) >= 0 ? 1.3 : 1); } // (a patch by what all its bites come to)
function brOffer(B, t, P, id, tm, ask) { // tm: the bag key of the TM that teaches it (spent only if the move is learned); ask: show you the card even with a free slot (a TM you just picked up)
  if (P.mv.indexOf(id) >= 0) return false;
  if (P.mv.length < 4 && !(ask && t.self)) { brTeach(t, P, P.mv.length, id); if (tm) t.bag[tm]--; if (t.self) brLearned(B, t, P, null, id); return true; } // a free slot: no need to forget anything
  if (!t.self) return rnKept(t) ? rnLater(t, P, id, tm) : brBotLearn(t, P, id, tm);
  B.learn = B.learn || []; if (B.learn.some(function (o) { return o.P === P && o.id === id; })) return false;
  B.learn.push({ P: P, id: id, tm: tm || null, t: 0, arm: 0 }); if (B.learn.length === 1) sfx('pick'); return true;
}
function brBotLearn(t, P, id, tm) { // swap out the weakest move if the new one is clearly better, keeping at least two that do damage
  if (BRM[id].boom) { const j = P.mv.findIndex(function (k) { return BRM[k].boom; }); if (j >= 0) { brTeach(t, P, j, id); if (tm) t.bag[tm]--; return true; } } const nd = brAtk(BRM[id]); let dmg = 0, lo = -1, ls = 1e9; for (let i = 0; i < 4; i++) if (brAtk(BRM[P.mv[i]])) dmg++;
  for (let i = 0; i < 4; i++) { const m = BRM[P.mv[i]]; if (!nd && brAtk(m) && dmg <= 2) continue; const s = brMvScore(P, P.mv[i]); if (s < ls) { ls = s; lo = i; } }
  if (lo < 0 || brMvScore(P, id) < ls * 1.1) return false;
  brTeach(t, P, lo, id); if (tm) t.bag[tm]--; return true;
}
function brTeach(t, P, slot, id) { P.mv[slot] = id; P.own[slot] = 1; if (P.cds[slot] < 30) P.cds[slot] = 30; if (t.poke === P) t.pref = brPref(P); } // (a new move starts half a second from ready)
function brLearned(B, t, P, old, id) { sfx('pick'); if (t.self) { msndWantMv([id]); brMfxWant([id]); } B.feed.push({ msg: P.m.name + (old ? ' forgot ' + old + ' and' : '') + ' learned ' + BRM[id].n + '!', col: '#7fe0ff', life: 260, dex: t.dex }); if (t.self) brNote(B, BRM[id]); if (dbOut(t, P) && P.hp > 0) brTxt(B, P.x, P.y - 64, 'NEW MOVE!', '#7fe0ff', true, P.y); }
function brOwns(t, P) { return t.party.indexOf(P) >= 0 || !!(t.pen && t.pen.indexOf(P) >= 0); } // in the party or the pen
function brLearnPick(B, t, slot) { // forget slot (0-3) for the move on offer; -1 skips it
  const o = B.learn && B.learn[0]; if (!o) return; B.learn.shift(); const P = o.P;
  if (slot < 0) { if (!o.tm) B.feed.push({ msg: P.m.name + ' did not learn ' + BRM[o.id].n, col: '#c5cde4', life: 160, dex: t.dex }); return; }
  if (!brOwns(t, P) || P.mv.indexOf(o.id) >= 0 || (o.tm && !(t.bag[o.tm] > 0))) return;
  if (P.mv[slot] === undefined) slot = P.mv.length; const old = slot < P.mv.length ? brMvN(P, slot) : null; brTeach(t, P, slot, o.id); if (o.tm) t.bag[o.tm]--; brLearned(B, t, P, old, o.id);
}
function brLearnTick(B, s) { // the offer on screen waits about 15 s (not while you are choosing), then lapses
  if (!B.learn || !B.learn.length) return; if (!s.alive || B.won) { B.learn.length = 0; return; }
  const o = B.learn[0]; if (!brOwns(s, o.P) || o.P.mv.indexOf(o.id) >= 0) { B.learn.shift(); return; }
  if (o.arm > B.t || ++o.t <= 900) return; if (o.tm) { brLearnPick(B, s, -1); return; } // (a TM offer lapses into the bag: T offers it again)
  B.learn.shift(); (B.learnLater || (B.learnLater = [])).push(o); B.feed.push({ msg: o.P.m.name + ' can still learn ' + BRM[o.id].n + ': open your Pokémon (' + brKey(B, 'Tab', 'View', 'tap POKÉMON') + ')', col: '#9fe0ff', life: 300, dex: s.dex }); // since 1.64.0 a move offered mid-fight is kept, not lost
}
function brLearnBack(B, s) { // the Pokemon screen offers the moves that lapsed again: the match waits there
  const L = B.learnLater; if (!L || !L.length) return; const Q = B.learn || (B.learn = []);
  for (let i = 0; i < L.length; i++) { const o = L[i]; if (brOwns(s, o.P) && o.P.mv.indexOf(o.id) < 0 && !Q.some(function (q) { return q.P === o.P && q.id === o.id; })) { o.t = 0; o.arm = 0; Q.push(o); } }
  L.length = 0;
}
const LD_FREE = 2, LD_STEP = 0.2, LD_MIN = 0.06;
function brLead(B, t, P) { // (since 2.85.0) a rival's Pokémon far above the middle of those still standing learns more slowly, the further the more: until then whoever got ahead by minute 10 beat the others for more and more experience and met you 10 to 15 levels above everybody. A Rookie may be 2 levels ahead, a Leader 5
  if (t.hum || t.self || t.rv || B.nr) return 1; brMedLv(B); const m = B.midLv === undefined ? B.medLv : B.midLv, o = P.lv - m - LD_FREE - (t.tier || 0); return o > 0 ? Math.max(LD_MIN, 1 - LD_STEP * o) : 1; }
function brXp(B, t, n) { // the Pokemon out gets it all, the rest of the party half (Exp. Share), and more the further behind it is (squad.js)
  if (!t || t.wild || !t.party || B.du) return; if (t.net) { rnXp(B, t, n); return; }
  n *= BR_XPX * B.clk.ex / B.sk * (B.ex ? EX_XP : 1) * (twIs(B, 'xp') ? 2 : 1) * (B.dbl ? DB_XP : 1); if (t.self) { let hb = 0; for (let i = 0; i < t.party.length; i++) hb = Math.max(hb, t.party[i].lv); const gp = brMedLv(B) - hb; if (gp > 0) n *= Math.min(2.5, 1 + 0.15 * gp); } if (t.rv && B.self.alive) { const o = rvBest(t) - rvBest(B.self) - t.tier; if (o > 0) n *= o > 3 ? 0.08 : 0.25; } /* (since 2.14.0: your rival keeps pace with you, no more) */ // catching up (since 1.68.0): below the middle trainer still standing, your EXP is 15% more for each level between you, up to two and a half times (until 2.85.0 10%, up to double)
  for (let i = 0; i < t.party.length; i++) { const P = t.party[i]; if (P.hp > 0) brGain(B, t, P, Math.round((P === t.poke ? n : n * (dbOut(t, P) ? Math.max(DB_LEARN, sqShare(t, P)) : sqShare(t, P))) * (P.held === 'egg' ? 1.5 : 1) * bdXp(P) * brLead(B, t, P))); } // (a Lucky Egg: half again)
}
function brFoeNear(B, t, R, big) { // a rival trainer (or a wild Pokemon after this one) within R; big: a trainer or the raid, no other wild one
  const P = t.poke, x = P ? P.x : t.x, y = P ? P.y : t.y;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (brOwn(o, t) || !o.alive || o.sky || o.cap || (o.wild && (big ? !o.raid : o.foe !== t)) || (o.room || null) !== (t.room || null)) continue; const D = o.poke, ox = D && D.hp > 0 ? D.x : o.x, oy = D && D.hp > 0 ? D.y : o.y; if ((ox - x) * (ox - x) + (oy - y) * (oy - y) < R * R) return true; }
  return false;
}
function brEvolve(B, t, P, to, now) { // now: no animation (a Pokemon resting in its ball)
  if (P.evo || !BYDEX[to] || daIs(t, 'young')) return false; scGet(to, !!t.self); if (P.shiny) scGet(to + SHI, !!t.self); brOw(to);
  if (now || !dbOut(t, P) || P.hp <= 0 || (t.ride && t.ride.W) || brFoeNear(B, t, 360)) { brEvoDone(B, t, P, to); return true; } // in a fight it evolves on the spot: the scene would be a free two seconds of safety
  P.evo = { t: 0, T: 130, to: to }; cryLoad(to); P.cast = null; P.act = null; P.z = 0;
  if (t.self) B.feed.push({ msg: 'What? ' + P.m.name + ' is evolving!', col: '#ffe08a', life: 160, dex: t.dex });
  return true;
}
function brEvoFx(B, t, P) { if (brNear(B, P.x, P.y)) { cry(P.dex, 1, 0.32); pfxPlay('ui/confetti', P.x, P.y - 4, { opt: { seed: 7 } }); efkPlay('burst', P.x, P.y, { z: 20, life: 26 }); sfx('ult'); esPop(B, P); brTxt(B, P.x, P.y - 64, P.m.name.toUpperCase() + '!', '#ffe08a', true, P.y); if (t.self) B.shake = Math.min(14, B.shake + 6); } }
function brEvoDone(B, t, P, to) { if (to > MGA) { brMgDone(B, t, P); return; }
  const from = P.m.name, od = P.dex, old = { dex: od, a: esStat(P) }; P.evo = null; P.dex = to; P.m = BYDEX[to]; if (P.te) pwTera(P, P.te - 1); brLevel(P, P.lv); P.an = ''; // the cooldowns carry on: evolving is no free reset
  if (t.poke === P) t.pref = brPref(P);
  if (!esDone(B, t, P, old) && dbOut(t, P)) brEvoFx(B, t, P); // (since 2.96.0 the scene has its own)
  if (t.self) { hwAdd(B, 'evo', { m: from, d: to, s: P.shiny ? 1 : 0 }); B.feed.push({ msg: from + ' evolved into ' + P.m.name + '!', col: '#ffe08a', life: 260, dex: t.dex }); if (P.shiny) brShinyGot(B, t); } // (each kind on the way counts for your shiny collection)
  { const L = BR_LEARN[P.dex], O = BR_LEARN[od] || [], had = {}; for (let i = 0; i < O.length; i += 2) if (O[i] <= P.lv) had[O[i + 1]] = 1; // what the new form knows by now that the old one could not learn (Butterfree's Confusion, Charizard's Heat Wave and Wing Attack)
    if (L) for (let i = 0; i < L.length; i += 2) if (L[i] <= P.lv && !had[L[i + 1]]) brOffer(B, t, P, L[i + 1]); }
  const nx = P.hp > 0 && brEvoLv(P); if (nx) brEvolve(B, t, P, nx, !dbOut(t, P)); // a big jump in level can be worth two stages
}

'use strict';
// Royale: the last trader (since 2.58.0): Quill comes down in a balloon late in a match and swaps what you don't need for one great thing. How it looks: traderkit.js, the card: traderui.js.
// ===== QUILL =====
// The last trainers standing carried 26 to 45 things they never got to use, and by then hardly a Poké Mart is clear of the storm. So once the third circle has closed a balloon comes down in the
// open inside the fifth, a rug is rolled out, and whoever stands on it may put a pile of what they have on the scales: worth what the Marts pay for it, against one of four things nobody else has.
// One swap for each trainer, rivals too. No money: that is for the Marts. They leave as the storm gets near: that is four minutes or so (any later, and with everybody in one small circle there is no quiet moment left to trade in). Where and when follows from the match's number and its clock, so every machine works
// it out for itself and nothing is sent; what you swap, your own machine sees to, as with a shop.
const QL_FLY = 600, QL_PACK = 100, QL_UP = 430, QL_STAND = 14, QL_NEAR = 96, QL_RX = 45, QL_RY = 24, QL_SOON = 25, QL_CALM = 100; // ticks on the way down, to pack up, on the way up; standing on the rug before the scales come out; from how far the key works; how big the rug is; how many seconds after the third circle has closed the balloon comes into sight; how long after a blow from another trainer they will trade
const QL_COST = { ash: 5500, orb: 5000, vest: 4500, xl: 4500, key: 4000, sash: 3500 }, QL_MID = 0.6, QL_N = 4; // what it takes, in what the Marts pay for things; less in the shorter matches, where nobody has as much; how many of them Quill has with them
const QL_BOT = 1000; // how far a rival walks for it
[['orb', 'Life Orb', 60, 'its moves hit 25% harder, each one costs it 2% of its HP'], ['sash', 'Focus Sash', 61, 'once, it stays up with a third of its HP instead of fainting'], ['vest', 'Assault Vest', 62, 'takes 20% less damage']].forEach(function (a) { BR_HELD[a[0]] = [a[1], a[2], a[3]]; BR_IT[a[0]] = [a[1], a[2], 'held']; BR_CAP[a[0]] = 1; BR_BAG.push(a[0]); }); // (after the rest, so that neither an item ball nor a Mart ever has one: BR_HSPEC, mtInit)
BR_IT.ash = ['Sacred Ash', 59, 'ash', 1]; BR_IT.xl = ['Exp. Candy XL', 63, 'xl', 5]; BR_CAP.ash = BR_CAP.xl = 1; BR_BAG.push('ash', 'xl');
const QL_GEAR = ['orb', 'sash', 'vest']; // (in this order over the wire, after the type boosters: rnGear)
function qlInit(B) { // as a match is set up: where they will land, and what they have (with random numbers of its own: what else a match's number brings stays as it was)
  B.ql = null; if ((B.rule.at && B.rule.at !== 'land' && B.rule.at !== 'half') || B.prac || !B.plan || !B.plan.z[4]) return; Math.random(); const L = Object.keys(QL_COST), of = []; while (of.length < QL_N) of.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); of.sort(function (a, b) { return QL_COST[b] - QL_COST[a]; });
  const s = qlSpot(B); if (s) { qlClear(B, s); B.ql = { st: 'wait', at: Math.round((brClkAt(B.clk, 3) + QL_SOON) * 60 * B.sk), t0: 0, off: -1, x: s.x, y: s.y, of: of, say: '', sayT: -1e9, sayL: 0, k: 0, no: false, hi: 0, n: 0, c: { alive: true, sky: 0, room: null, x: s.x, y: s.y } }; } } // (c: what wild ones run from)
function qlClear(B, s) { // the stall stands in a small clearing: what grows there is not there from the start on, on every machine alike (the island is made anew for each match)
  const M = B.map; M.props.forEach(function (p) { const dx = Math.abs(p.x - s.x), dy = p.y - s.y; if (dx > 104 || dy < -62 || dy > 74 || (dy > 44 && dx > 62) || !(fwIs(p) || /tuft$/.test(p.k))) return; p.gone = true; if (p.sol) fwCells(p).forEach(function (k) { if (M.sol[k] === 2) M.sol[k] = 0; });
    const L = M.bins[clamp(Math.floor(p.y / ISL_CH), 0, ISL_NCH - 1) * ISL_NCH + clamp(Math.floor(p.x / ISL_CH), 0, ISL_NCH - 1)], i = L.indexOf(p); if (i >= 0) L.splice(i, 1); }); } // (and out of what is drawn: only the storm leaves something behind of a tree)
function qlSpot(B) { // open ground for the rug, the basket behind it and the crates beside it, inside the fifth circle and rather out of the middle: the last fight is there. Trees to the south would hide it
  const M = B.map, C = B.plan.z[4], D = B.plan.z[5] || C, K = B.chp, a = Math.random() * 6.2832, e = C.r * (0.45 + 0.2 * Math.random()), tx = C.x + islCos(a) * e, ty = C.y + islSin(a) * e, S = 16, N = Math.ceil(C.r / S), G = new Map(), at = function (i, j) { const k = i * 4096 + j; let v = G.get(k); if (v === undefined) { const x = C.x + i * S, y = C.y + j * S; G.set(k, v = islTerAt(M, x, y) <= TT.SHAL ? 2 : islFree(M, x, y) ? 0 : 1); } return v; };
  const P = M.props.filter(function (p) { return p.sol && !p.gone && islHyp(p.x - C.x, p.y - C.y) < C.r + 120; }).map(function (p) { return [p.x, p.y, fwIs(p) ? 30 : 180]; }); // (a tree can go, a rock stays)
  let b = null, bc = 9e9; for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) { const x = C.x + i * S, y = C.y + j * S, d = islHyp(x - C.x, y - C.y); if (d > C.r - 70) continue; let c = islHyp(x - tx, y - ty) * 0.4 + Math.max(0, 90 - islHyp(x - D.x, y - D.y)) + (K && islHyp((x - K.x) / (K.rx + 90), (y - K.y) / (K.ry + 80)) < 1 ? 300 : 0); if (c >= bc) continue; for (let k = 0; k < P.length; k++) { const q = P[k], dy = q[1] - y; if (dy > -70 && dy < 100 && Math.abs(q[0] - x) < 100) c += q[2]; } if (c >= bc) continue;
    for (let v = -5; v <= 5 && c < bc; v++) for (let u = -6; u <= 6; u++) { const g = at(i + u, j + v), far = u < -4 || u > 4 || v < -3 || v > 2; if (g === 2) c += far ? 40 : 9e9; else if (g) c += far ? 6 : 25; if (c >= bc) break; } if (c < bc && islReach(M, x, y) && islFree(M, x, y)) { bc = c; b = { x: x, y: y }; } } return b; }
function qlPrice(B, id) { return Math.round(QL_COST[id] * (B.clk === BR_CLK.mid ? QL_MID : 1) / 100) * 100; }
function qlDry(B, K) { const Z = B.zone; return Z.state === 'off' || Math.hypot(K.x - Z.cx, K.y - Z.cy) < Z.r - 60; } // is it still clear of the storm there?
function qlHot(B, t) { return B.t - (t.pvpT || -1e9) < QL_CALM; } // (a shop waits longer: here everybody is close together)
function qlOn(B) { return !!B.ql && B.ql.st === 'on'; }
function qlSay(B, K, s, T) { K.say = s; K.sayT = B.t; K.sayL = T || 170; }
// ----- they come, and go -----
function qlStep(B) { // every tick, on every machine
  const K = B.ql; if (!K || K.st === 'gone') return;
  if (K.st === 'wait') { if (B.t % 30 || B.ph !== 'play' || B.won || brClock(B) < K.at) return; if (!qlDry(B, K)) { K.st = 'gone'; return; } const late = brClock(B) - K.at > 240; K.st = 'come'; K.t0 = B.t - (late ? QL_FLY + 200 : 0); if (!late) qlCameFx(B, K); return; } // (late: whoever joins a match, or a match that starts after it: they are there already)
  if (K.st === 'come') { if (B.t - K.t0 >= QL_FLY) { K.st = 'on'; qlSay(B, K, 'Quill’s the name! Bring me what you don’t need, and pick one great thing.', 260); } return; }
  if (B.t % 20 === 0) { qlShoo(B, K); if (!qlDry(B, K) && !B.won) { K.st = 'gone'; K.off = B.t; qlSay(B, K, K.n ? 'Here comes the storm. Good trading! Win it for me!' : 'Here comes the storm. Up, up and away!', QL_PACK); if (B.mgr && B.mgr.ql) brMgrClose(B); qlGoneFx(B, K); return; } }
  const s = B.self; if (!s.alive || s.room || s.sky || s.ride) { K.k = 0; return; } qlWall(B, K, s); const d = Math.hypot(s.x - K.x, s.y - K.y); if (d > 420) K.hi = 0; else if (d < 170 && !K.hi) { K.hi = 1; if (B.t - K.sayT > 120) qlSay(B, K, s.qlGot ? 'Did it serve you well?' : 'Come closer! Stand on the rug and we’ll weigh it up.', 170); }
  if (!qlRug(K, s)) { K.k = 0; K.no = false; return; } if (K.no || B.mgr || B.won || (B.learn && B.learn.length && B.learn[0].arm > B.t)) return; if (Math.abs(s.vx || 0) + Math.abs(s.vy || 0) > 0.2 || s.rollT > 0 || qlHot(B, s)) { K.k = 0; return; } if (++K.k >= QL_STAND) qlGo(B, K); }
function qlWall(B, K, s) { const dx = s.x - K.x, dy = s.y - (K.y - 40), u = dx / 34, v = dy / 13, r = u * u + v * v; if (r >= 1 || s.rollT > 0) return; const l = Math.sqrt(r) || 1, x = K.x + (r ? u / l : 0) * 34, y = K.y - 40 + (r ? v / l : 1) * 13; if (islFree(B.map, x, y)) { s.x = x; s.y = y; } } // the basket is in the way: round it
function qlShoo(B, K) { for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], P = w.poke; if (!w.alive || w.raid || w.roam || w.gym || w.cap || w.room || w.net || w.aqua || Math.hypot(P.x - K.x, (P.y - K.y) * 1.4) > 100 || (w.foe && B.t - (w.hurtT || -1e9) < 120)) continue; P.nap = 0; w.foe = null; w.hunt = false; w.awake = true; w.fleeFrom = K.c; w.fleeT = 80; } } // wild ones keep off the rug
function qlRug(K, t) { const u = (t.x - K.x) / QL_RX, v = (t.y - K.y) / QL_RY; return u * u + v * v <= 1; }
function qlAt(B, s) { const K = B.ql; return qlOn(B) && s.alive && !s.room && !s.sky && !s.ride && Math.hypot(s.x - K.x, s.y - K.y) < QL_NEAR ? K : null; } // Quill, if you are near enough to talk
function qlGo(B, K) { // to the scales
  K.no = true; K.k = 0; const s = B.self, L = qlGives(s); if (qlHot(B, s)) { qlSay(B, K, 'Not with somebody after you! Shake them off first.', 150); sfx('deny'); return; } if (s.qlGot) { qlSay(B, K, 'One swap for each trainer, that’s my rule. Use it well!', 170); return; }
  if (!L.length) { qlSay(B, K, 'Your bag is empty, friend! Come back with something in it.', 170); sfx('deny'); return; } brMgrOpen(B, 'swap'); }
function qlAct(B, s) { const K = qlAt(B, s); if (!K || B.mgr) return false; qlGo(B, K); return true; } // the key, or a tap on the words by the rug
// ----- the pile -----
function qlGives(t) { return BR_BAG.filter(function (id) { return t.bag[id] > 0 && (id === 'key' || !QL_COST[id]) && mtHalf(id) > 0; }); } // what could go on the scales: not their own things back
function qlWorth(P) { let n = 0; for (const id in P) n += P[id] * mtHalf(id); return n; }
function qlAll(t) { const P = {}; qlGives(t).forEach(function (id) { P[id] = t.bag[id]; }); return qlWorth(P); } // everything t could give, together
function qlMons(t) { return t.party.concat(t.pen || []); }
function qlNeed(t, id, k) { // how much t would miss the k-th of these (1: the last one it has): 0 not at all
  const K = BR_IT[id][2], v = BR_IT[id][3], L = qlMons(t), full = L.length >= BR_PARTY + (t.pen ? BR_PEN : 0);
  if (K === 'evo') return L.some(function (p) { return p.hp > 0 && brEvoItem(p, id); }) ? 6 : 0; if (K === 'pow') return 8; if (K === 'mega') return L.some(function (p) { return MEGA[p.dex] && !p.m.base; }) ? 9 : 0; if (K === 'tm') return brTmFor(t, id, t.poke) ? 1 : 0; if (K === 'held') return 1;
  if (K === 'vit') return L.some(function (p) { return p.hp > 0 && (p.vit ? p.vit[v] : 0) < 3; }) ? 3 : 0; if (K === 'ball') return full ? 0 : k > 6 ? 0.5 : k > 3 ? 1 : 3; if (K === 'x' || K === 'cure') return k > 2 ? 1 : 3; if (K === 'drink') return k > 2 ? 1 : 4;
  if (K === 'heal') return id === 'potion' ? (k > 2 ? 1 : 2) : id === 'super' ? (k > 3 ? 1.5 : 4) : k > 3 ? 4 : 6; if (K === 'rev') return k > 2 ? 4 : 8; return 7; }
function qlPile(B, t, id) { // the things t needs least, as many as this one takes (all there is, when that is not enough)
  const cost = qlPrice(B, id), U = [], P = {}; let n = 0; qlGives(t).forEach(function (x) { for (let k = t.bag[x]; k > 0; k--) U.push({ x: x, w: mtHalf(x), n: qlNeed(t, x, k) }); }); U.sort(function (a, b) { return a.n - b.n || b.w - a.w; });
  let e = 0; while (e < U.length && n < cost) n += U[e++].w; for (let i = e - 1; i >= 0; i--) if (n - U[i].w >= cost) { n -= U[i].w; U[i].x = null; } for (let i = 0; i < e; i++) if (U[i].x) P[U[i].x] = (P[U[i].x] || 0) + 1; return P; } // (and back out of it what it turns out not to take)
// ----- the four things -----
function qlFit(B, t, id) { // how much this one would help t, 0: not at all
  const L = qlMons(t), top = L.reduce(function (a, p) { return Math.max(a, p.lv); }, 1), gone = L.reduce(function (a, p) { return a + 1 - Math.max(0, p.hp) / p.mhp; }, 0) / Math.max(1, L.length); if ((t.bag[id] || 0) >= (BR_CAP[id] || 5) || L.some(function (p) { return p.held === id; })) return 0;
  if (id === 'key') return !brHas(t, 'key') && t.party.some(function (p) { return MEGA[p.dex] && !p.m.base; }) ? 90 : 0; if (id === 'xl') return L.some(function (p) { return p.lv < BR_LVMAX && !p.evo; }) ? 45 + 3 * clamp(brMedLv(B) - top, 0, 8) : 0; return id === 'ash' ? 50 + 45 * gone : id === 'orb' ? 60 : id === 'sash' ? 56 : 53; }
function qlBest(B, t) { const all = qlAll(t); let b = null, bs = 0; B.ql.of.forEach(function (id) { if (qlPrice(B, id) > all) return; const v = qlFit(B, t, id); if (v > bs) { bs = v; b = id; } }); return b; } // the one t should take, of those it can pay for
function qlWhy(B, t, id, P) { // why not ('': it's a deal)
  const n = qlWorth(P), cost = qlPrice(B, id); return !qlOn(B) ? 'Quill has left' : t.qlGot ? 'One swap for each trainer' : (t.bag[id] || 0) - (P[id] || 0) >= (BR_CAP[id] || 5) ? 'You have one already' : n < cost ? (qlAll(t) < cost ? 'You don’t have enough for it: ' + mtY(cost - qlAll(t)) + ' short' : 'Add ' + mtY(cost - n) + ' more to the pile') : ''; }
function qlSwap(B, t, id, P) { if (qlWhy(B, t, id, P) || B.ql.of.indexOf(id) < 0) return false; for (const x in P) if (P[x] > (t.bag[x] || 0) || !(P[x] >= 0) || (QL_COST[x] && x !== 'key')) return false; for (const x in P) t.bag[x] -= P[x]; t.bag[id] = (t.bag[id] || 0) + 1; t.qlGot = 1; B.ql.n++; return true; }
// ----- what they do -----
function qlHit(A, D) { return (A.held === 'orb' ? 1.25 : 1) * (D && D.held === 'vest' ? 0.8 : 1); } // in the damage of every move
function qlOrb(P, mv) { if (P.held === 'orb' && mv.p > 0 && P.hp > 1) P.hp = Math.max(1, P.hp - Math.max(1, Math.round(P.mhp * 0.02))); } // what a Life Orb takes for it, move by move
function qlSash(B, t, D, hp0) { // it would faint, but for its sash. That one is spent
  if (D.held !== 'sash' || hp0 < 2) return false; D.held = null; D.hp = Math.max(1, Math.round(D.mhp / 3)); D.bsT = B.t + BD_SAFE; if (brNear(B, D.x, D.y)) { brTxt(B, D.x, D.y - 72, 'FOCUS SASH!', '#ff8a8a', true, D.y); sfx('ult'); emit('spark', D.x, D.y - 14, 8, 18, { spd: 2.2, up: 1.6, life: 26 }); mdRing(D.x, D.y, 120, 1.2); }
  if (t.self) { feelHold(110, 300); brBuzz(160, 0.7, 0.5); B.feed.push({ msg: D.m.name + '’s Focus Sash kept it on its feet!', col: '#ffb0a8', life: 260, dex: t.dex }); } return true; }
function qlAsh(t, P) { return P.evo ? 0 : P.hp <= 0 ? 2 : P.hp < P.mhp || P.st || P.conf > 0 ? 1 : 0; } // would the ash do anything for this one?
function qlAshGo(B, t) { // everybody up, with all their HP. How many it helped
  let n = 0; qlMons(t).forEach(function (P) { if (!qlAsh(t, P)) return; n++; P.hp = P.mhp; P.faintT = 0; P.ko = 0; P.st = null; P.conf = 0; P.seed = null; P.cast = P.act = null; if (P === t.poke) { if (t.sendT > 0) { P.x = t.x + 18; P.y = t.y + 4; } t.sendT = 0; } }); if (n && brNear(B, t.x, t.y)) { mdRing(t.x, t.y, 220, 1.4); emit('spark', t.x, t.y, 10, 34, { spd: 2.6, up: 2.2, life: 40, jx: 40, jy: 20 }); light(t.x, t.y - 20, 180, '255,220,130', 0.5); } return n; }
// ----- rivals -----
function qlWant(B, t, zx, zy, zr) { // would this rival go there? It has enough, it isn't far, and the way there is clear of the storm
  const K = B.ql; if (!K || (K.st !== 'on' && !(K.st === 'come' && B.t - K.t0 > QL_FLY - 200)) || t.qlGot || t.ride || !t.poke || t.poke.hp <= 0 || Math.hypot(K.x - t.x, K.y - t.y) > QL_BOT || Math.hypot(K.x - zx, K.y - zy) > zr * 1.05 || B.t - (t.pvpT || -1e9) < 40) return null; return qlBest(B, t) ? K : null; }
function qlWay(B, t) { // on its way, and a moment at the scales. false: nothing more for it here
  const K = B.ql; if (!K || K.st === 'gone' || t.qlGot) { t.qlG = null; return false; } const i = brIx(B, t); t.destX = K.x + (i % 3 - 1) * 22; t.destY = K.y + 8 + i % 2 * 6; t.goIn = false; t.holdT = 0; t.why = 'swap'; if (K.st !== 'on' || !qlRug(K, t)) { t.qlT = 0; return true; }
  if ((t.qlT = (t.qlT || 0) + 1) < 60) return true; t.qlG = null; t.qlT = 0; const id = qlBest(B, t); if (id && qlSwap(B, t, id, qlPile(B, t, id))) { qlBotUse(B, t, id); if (brNear(B, K.x, K.y)) { qlSay(B, K, 'A pleasure, ' + brName(t) + '!', 120); qlDealFx(B, K, id); } } return false; }
function qlBotUse(B, t, id) { // what it got is of use at once, or the first time it is needed (brBotItems)
  const P = t.poke; if (BR_IT[id][2] === 'held' && P && !P.evo) brHold(B, t, P, id); else if (id === 'xl') { t.itemCd = 0; brUse(B, t, 'xl'); } }
function qlBotAsh(B, t) { const L = t.party, n = L.filter(function (p) { return p.hp <= 0; }).length; return brHas(t, 'ash') && n > 0 && (n >= L.length - 1 || !t.poke || t.poke.hp <= 0) && brUse(B, t, 'ash'); } // a rival with one Pokémon left, or none

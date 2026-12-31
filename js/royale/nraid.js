'use strict';
// Royale: raid night (since 2.68.0): all of you on one side against one legendary, in a match of its own that takes about eight minutes. How it looks: nraidkit.js.
// ===== RAID NIGHT =====
// Friends could only ever play against each other. Here the first four seats are one team (whoever is missing is a trainer who helps, so it can be played alone as well; a room of more than four plays
// with as many as it has). You begin in a town at Lv 30 with a partner and two more, and have three minutes to train, catch and shop, while the storm closes round an open place nearby: the ring.
// Then the legendary of your choice comes down there, larger and much tougher than in a usual match, and you have five minutes. At two thirds and at one third of its health it throws up a barrier:
// hardly anything gets through until all of you together have hit it often enough. Then it breaks, and the legendary lies open for a moment.
// Nobody is ever out: whoever has nothing left that can fight, or is knocked out, drops in again after eight seconds with their team back on its feet, but it costs all of you fifteen seconds.
// It is a usual match with rules of its own (rule.at 'raid', B.nr): the same islands, storm, wild Pokémon, items and raid (raid.js), with the clock BR_CLK.raid. Nothing in it counts for your record or
// the ladder. What is kept is whom you have beaten, how often and how fast (st.br.nr), and the legendary goes into your Pokédex.
// Online the host decides about the legendary, the barrier and the time, and says so once a second and whenever something changes ('nr' 0); each machine says when a trainer of its own goes down ('nr' 1).
const NR_LV = 30, NR_FOE = 42, NR_TEAM = 3, NR_N = 4; // the level you begin at and its own, how many Pokémon each has, how many trainers at least
const NR_PREP = 150, NR_SHUT = 35, NR_FIGHT = 300; // seconds: until the storm moves, until it is round the ring (and the legendary there), and to beat it in
const NR_OUT = 1750, NR_R = 560, NR_BIG = 2.4; // px: how far you can go before that, how far the ring reaches; how large it is
const NR_DOWN = 480, NR_COST = 15, NR_BACK = 0.7; // ticks until you drop in again, seconds it costs, and with how much health your team is back
const NR_BAR = 0.2, NR_BAR_T = 1500, NR_BAR_N = [6, 5], NR_CHIP = 40, NR_OPEN = 260; // the barrier: what gets through, how long it holds by itself, how many hits (and more for each of you), how soon the same trainer counts again; how long it lies open after
const NR_HP = [2.6, 3.3, 2.2], NR_PACE = [1, 0.8, 0.62], NR_HIT = [2.1, 2.5, 2.9], NR_SOFT = { 791: [0.78, 0.65] }, NR_FACE = 220; // its health, of a raid's: to begin with, for each person, for each who helps; how soon its own attack comes again and how much harder than a usual raid it hits, by thirds, and what share of that health and of those hits some have (Solgaleo: little hurts it, and a hit of its took 1.7 times what Lunala’s and Zamazenta’s did; less of the one or of the other alone was not enough); how often it turns to somebody else
const NR_BAG = { great: 5, ultra: 3, super: 5, hyper: 2, revive: 2, fullheal: 2, soda: 2 }, NR_CASH = 1500, NR_WILD = [26, 34], NR_TIER = 2; // what everyone has in the bag and to spend, how strong the wild ones are, and how good the Marts
const NR_ST = ['wait', 'prep', 'come', 'on', 'won', 'lost'];
// ----- whom there is -----
let nrAllL = null;
function nrList(id) { const P = mpOf(id); return P.raids ? P.raids.slice() : BR_LEGEND.concat(Object.keys(BR_MEGA).map(function (d) { return MGA + +d; })).filter(function (d) { return !!SG[d]; }); } // the ones of a map (from MGA up: one that Mega Evolves)
function nrAll() { // [map, number] of every one, each once: the regions' own first in the order of the games, then the First Island's
  if (nrAllL) return nrAllL; const L = [], got = {}; MP.filter(function (P) { return P.raids; }).concat(MP.filter(function (P) { return !P.raids && P.id !== 'any'; })).forEach(function (P) { nrList(P.id).forEach(function (d) { if (got[d]) return; got[d] = 1; L.push([P.id || '', d]); }); }); return (nrAllL = L); }
function nrMapOf(d) { const q = nrAll().find(function (o) { return o[1] === d; }); return q ? q[0] : ''; }
function nrIsLeg(d) { return nrAll().some(function (o) { return o[1] === d; }); }
function nrNm(d) { return monOf(d).name; }
function nrNight(day) { const L = nrAll(); return L[((day || brDayNow()) * 11 + 5) % L.length]; } // tonight's, the same for everyone: [map, number]
// ----- what is kept: st.br.nr = { n: how many you have tried, w: { number: [how often beaten, the best time in seconds, the day of the first] } } -----
function nrNew() { return { n: 0, w: {} }; }
function nrRead(v, cnt) { const X = nrNew(), V = v && typeof v === 'object' && !Array.isArray(v) ? v : {}, W = V.w && typeof V.w === 'object' && !Array.isArray(V.w) ? V.w : {}; for (const k in W) if (nrIsLeg(+k) && Array.isArray(W[k]) && cnt(W[k][0])) X.w[+k] = [cnt(W[k][0]), cnt(W[k][1]), cnt(W[k][2])]; X.n = cnt(V.n); return X; }
function nrGot() { return Object.keys(st.br.nr.w).length; } // how many different ones you have beaten
// ----- the match -----
function nrIs(rule) { return !!rule && rule.at === 'raid'; }
function nrRule(d) { const r = { at: 'raid', leg: d }, m = nrMapOf(d); if (m) r.map = m; return r; }
function nrTidy(r) { ['team', 'dbl', 'back', 'storm', 'sky', 'bag', 'wild', 'foes', 'lv', 'diff'].forEach(function (k) { delete r[k]; }); if (r.leg && !nrIsLeg(r.leg)) delete r.leg; if (!r.leg) r.leg = (r.map && r.map !== 'any' ? nrList(r.map)[0] : 0) || nrNight()[1]; { const m = nrMapOf(r.leg); if (nrList(r.map === 'any' ? '' : r.map).indexOf(r.leg) < 0) { if (m) r.map = m; else delete r.map; } } return r; } // (none of the other rules means anything here, and it is fought where it lives)
function nrPlan(M, seed, rule) { // where it all is: a town with a Pokémon Center to begin in, and not far from it the most open ground there is, where the legendary comes down
  const R = brRng(seed, 29), L = nrList(M.mp), d = L.indexOf(rule.leg) >= 0 ? rule.leg : L[Math.floor(R() * L.length)], C = M.props.filter(function (p) { return p.k === 'bld' && p.kind === 'center'; }).map(function (p) { let y = p.y + 30; while (y < p.y + 90 && !islFree(M, p.x, y)) y += 6; return { x: p.x, y: y }; }).filter(function (q) { return islReach(M, q.x, q.y); }); let b = null, bv = -1e9;
  if (!C.length) { const q = islLand(M, R) || { x: ISL_W / 2, y: ISL_W / 2 }; C.push(q); } const near = M.towns.concat([]), off = R() * 6.2832;
  C.forEach(function (T, i) { for (let k = 0; k < 40; k++) { const a = off + k * 2.4 + i, r = 720 + (k * 37 % 40) * 13, x = Math.round(T.x + Math.cos(a) * r), y = Math.round(T.y + Math.sin(a) * r); if (x < 700 || y < 700 || x > ISL_W - 700 || y > ISL_W - 700 || !islFree(M, x, y) || !islReach(M, x, y)) continue;
    let n = 0, ok = 0; for (let v = -NR_R; v <= NR_R; v += 56) for (let u = -NR_R; u <= NR_R; u += 56) { const e = u * u + v * v; if (e > NR_R * NR_R) continue; const w = e < 0.4 * NR_R * NR_R ? 2 : 1; n += w; const t = islTerAt(M, x + u, y + v); if (t > TT.SHAL && t !== TT.BRIDGE && (islFree(M, x + u, y + v) || t === TT.FOREST)) ok += w; } // (its trees come down: felled.js)
    let s = ok / n; near.forEach(function (q) { if (Math.hypot(q.x - x, q.y - y) < NR_R + (q.r || 200) * 0.6) s -= 0.12; }); if (s > bv) { bv = s; b = { x: x, y: y, T: T, v: s }; } } });
  if (!b) { const T = C[0], q = islLand(M, R, T.x, T.y, 1000, 200) || T; b = { x: q.x, y: q.y, T: T, v: 0 }; }
  const c = islLand(M, R, b.x, b.y, 46, 40) || b; return { z: [{ x: Math.round((b.x + b.T.x) / 2), y: Math.round((b.y + b.T.y) / 2), r: NR_OUT }, { x: b.x, y: b.y, r: NR_R }], raid: { d: d, x: c.x, y: c.y }, town: b.T, v: b.v }; }
function nrSpots(B) { // where everybody stands as it begins: side by side before the Pokémon Center
  const T = B.plan.town, M = B.map, n = B.nt.length; B.nt.forEach(function (t, i) { const x = T.x + (i - (n - 1) / 2) * 46, y = T.y + 26 + (i % 2) * 14, q = islFree(M, x, y) && islReach(M, x, y) ? { x: x, y: y } : islLand(M, Math.random, T.x, T.y + 30, 90, 60) || T; t.dropX = q.x; t.dropY = q.y; }); }
function nrInit(B) { // the island is built, and everything that a usual match has on it is there: what has no place here goes
  B.gyms.forEach(function (G) { G.R.gy = null; }); B.gyms = []; B.nr = { st: 'wait', t: 0, end: 0, d: B.plan.raid.d, x: B.plan.raid.x, y: B.plan.raid.y, ph: 0, bar: 0, barN: 0, barT: 0, brT: -1e9, phT: -1e9, chT: -1e9, dn: 0, on: 0, L: B.nt.map(function () { return { dn: 0, dm: 0 }; }), res: null, turn: 0, ck: 0 }; B.tr.forEach(function (t) { t.cash = NR_CASH; }); if (!(RN && RN.wa)) { st.br.nr.n++; save(); } }
function nrBegin(B) { const T = B.map.towns.find(function (q) { return brInTown(q, B.self.x, B.self.y); }); if (T) B.town = B.map.towns.indexOf(T); /* (its name comes in the news, and not over this) */ B.banner = { name: 'Raid night: ' + nrNm(B.nr.d), t: B.t, col: nrC(B.nr.d).l }; if (T) B.feed.push({ msg: 'You begin in ' + T.name, col: '#8ff0b0', life: 240 }); } // (from brSetDown, as you have chosen your partner)
function nrStormSay(B) { B.feed.push({ msg: 'The storm is closing round the shining sign. Come inside!', col: '#ec96ff', life: 260 }); }
function nrXp(B, t, n) { nrMates(B, t).forEach(function (m) { if (m.alive && !m.sky && m.poke && (m.room || null) === (t.room || null) && Math.abs(m.x - t.x) < 900 && Math.abs(m.y - t.y) < 900) brXp(B, m, n * 0.5); }); } // what one of you wins, the others close by get half of as well
function nrHelp(B) { return B.nt.length - B.hum.length; } // how many trainers help out
function nrHpK(B) { return (NR_HP[0] + NR_HP[1] * B.hum.length + NR_HP[2] * nrHelp(B)) * (NR_SOFT[B.nr.d] || [1])[0]; }
function nrLeft(B) { return Math.max(0, B.nr.end - B.t); } // ticks: until it lands, or until your time is up
function nrMates(B, t) { return B.nt.filter(function (o) { return o !== t; }); }
function nrMate(B, t) { // whom t keeps to (team.js): a helper to one of the people, each to another as far as there are enough; a person to the next one
  const H = B.hum; if (!t.hum) return H[(t.ni - H.length) % H.length] || null; if (H.length > 1) return H[(H.indexOf(t) + 1) % H.length]; return B.nt.find(function (o) { return o !== t; }) || null; }
function nrOn(B) { return !!B.nr && B.nr.st === 'on' && !!B.raid && B.raid.alive; } // the fight is on
function nrFoe(B, t) { const w = B.raid, P = w.poke; if (t.room) return null; pfD2 = (P.x - t.x) * (P.x - t.x) + (P.y - t.y) * (P.y - t.y); return w; } // whom a helper goes for (match.js, pfBot)
function nrBusy(B) { return !!B.nr && (B.nr.st === 'come' || B.nr.st === 'on'); }
// ----- as it goes on -----
function nrSet(B, k, left, ph, bar, barN, dn) { // how things stand: from the host's own reckoning, or from what it says. What is seen and heard of a change comes from here, on every machine
  const G = B.nr, was = G.st, now = NR_ST[k] || 'wait'; G.end = B.t + left; if (now !== was && k < 4) { G.st = now; G.t = B.t; if (now === 'on') G.on = B.t; nrTurn(B, now); }
  if (ph > G.ph) { G.ph = ph; G.phT = B.t; nrRage(B); } if (bar > 0 && !G.bar) { G.barT = B.t; } else if (bar < G.bar) { G.chT = B.t; if (!bar) { G.brT = B.t; nrShatter(B, dn >= 0 && nrLies(B)); } else nrChip(B); } G.bar = bar; G.barN = barN; if (dn > G.dn) G.dnT = B.t; G.dn = Math.max(0, dn); }
function nrLies(B) { const w = B.raid; if (!w || !w.alive) return false; if (w.net) w.openT = B.t + NR_OPEN; return w.openT > B.t; } // it lies open: a guest hears of it by the barrier being gone
function nrTell(B, not) { const G = B.nr; G.ck = 0; if (RN && RN.host) rnEmit(['nr', 0, NR_ST.indexOf(G.st), Math.round(G.end - B.t), G.ph, G.bar, G.barN, G.dn], undefined, undefined, not); }
function nrTick(B) { // once a tick, after everything else
  const G = B.nr, Z = B.zone, host = !RN || RN.host; if (B.ph !== 'play') return;
  for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (t.agN && !t.sky) { t.agN = 0; if (t.self) nrIn(B); } if (B.won || t.net || !t.alive || t.sky || t.nrQ || (B.t + i) % 12) continue; if (!nrFit(t)) nrGo(B, t); }
  const w = B.raid; if (w && w.alive && w.poke.big !== NR_BIG) { w.poke.big = NR_BIG; if (w.net) w.poke.hpx = (BR_RHP[w.poke.m.dex] || 3.5) * nrHpK(B); }
  if (G.st === 'won' || G.st === 'lost') return; if (!host) { if (G.st === 'wait') nrSet(B, 1, (NR_PREP + NR_SHUT) * 60, 0, 0, 0, 0); return; }
  let new0 = false; if (G.st === 'wait') { nrSet(B, 1, (NR_PREP + NR_SHUT) * 60, 0, 0, 0, 0); new0 = true; }
  else if (G.st === 'prep' && nrLeft(B) <= 200) { nrSet(B, 2, nrLeft(B), 0, 0, 0, G.dn); B.wk = 0; nrShoo(B); new0 = true; }
  else if (G.st === 'come' && nrLeft(B) <= 0) { nrLand(B); nrSet(B, 3, NR_FIGHT * 60, 0, 0, 0, G.dn); new0 = true; }
  else if (G.st === 'on') { new0 = nrFight(B, w); if (B.won) return; }
  if (new0 || (RN && ++G.ck >= 60)) nrTell(B); }
function nrShoo(B) { B.wilds.forEach(function (o) { if (o.raid || !o.alive || o.cap || o.room) return; o.alive = false; o.gone = -1; o.poke.hp = 0; o.poke.faintT = 0; if (brNear(B, o.poke.x, o.poke.y)) pfxPlay('spawn/poof', o.poke.x, o.poke.y + 2); }); } // whatever lives there runs from what is coming
function nrLand(B) { // the host: there it is
  const G = B.nr, d = G.d, mg = d > MGA, w = brWild(B, mg ? d - MGA : d, NR_FOE - (BR_MGLV[d - MGA] || 0), G.x, G.y, true), P = w.poke, k = nrHpK(B); P.hpx *= k; P.mhp = Math.round(P.mhp * k); P.hp = P.mhp; P.big = NR_BIG; B.raid = w; w.leash = 3000; w.calmT = B.t + 130; w.sgT = B.t + 420; P.mv = brRaidMv(B, P); if (mg) { w.mgW = 1; w.pref = brPref(P); } }
function nrFight(B, w) { // the host: the thirds, the barrier, whom it turns to, and the time. True: something has changed
  const G = B.nr, P = w && w.poke; if (!w || !w.alive) return false; let ch = false; const f = P.hp / P.mhp, ph = f > 0.6667 ? 0 : f > 0.3333 ? 1 : 2;
  if (ph > G.ph && !G.bar && !P.evo) { const n = NR_BAR_N[0] + NR_BAR_N[1] * B.nt.length; w.openT = 0; w.sgT = Math.min(w.sgT || 1e9, B.t + 110); nrSet(B, 3, nrLeft(B), G.ph + 1, n, n, G.dn); ch = true; }
  if (G.bar && B.t - G.barT > NR_BAR_T) { nrSet(B, 3, nrLeft(B), G.ph, 0, G.barN, G.dn); ch = true; } /* (it lets it fall by itself: nothing is won by it) */ if (G.dirty) { G.dirty = 0; ch = true; }
  if (B.t >= G.turn || !w.foe) { G.turn = B.t + NR_FACE; const L = B.all.filter(function (o) { return !o.wild && o.alive && !o.sky && !o.room && !(o.shieldT > B.t) && o.poke && o.poke.hp > 0 && Math.hypot(o.x - P.x, o.y - P.y) < 760; }), q = L.length > 1 ? L.filter(function (o) { return o !== w.foe; }) : L; if (q.length) { w.foe = q[Math.floor(Math.random() * q.length)]; w.foeT = 900; w.hunt = false; } }
  if (nrLeft(B) <= 0) nrEnd(B, false); return ch; }
function nrStruck(B, w, src) { // the host: it has been hit (combat.js). A barrier counts who hits it, not how hard, and each of you again after a moment
  const G = B.nr; if (!G.bar || !src || src.wild || src.nrC > B.t || (RN && !RN.host)) return; src.nrC = B.t + NR_CHIP; const n = G.bar - 1; if (!n) { w.openT = B.t + NR_OPEN; w.poke.cast = null; w.sgT = w.openT + 60; const A = sgNow(w); if (A) sgOver(B, w, w.poke, A, true); } nrSet(B, 3, nrLeft(B), G.ph, n, G.barN, G.dn); G.dirty = 1; }
function nrSoft(o) { const B = BR; return B && B.nr && o.raid && B.nr.bar > 0 ? NR_BAR : 1; } // what a hit on it is multiplied by while the barrier stands (raid.js, sgHurt)
function nrPace(B) { return B.nr ? NR_PACE[B.nr.ph] : 1; } // how soon its own attack comes again (raid.js)
function nrFar(B) { return B.nr ? 520 : SG_FAR; }
// ----- down, and back -----
function nrFit(t) { return t.party.some(function (P) { return P.hp > 0; }) || (t.pen || []).some(function (P) { return P.hp > 0; }) || t.bag.revive > 0 || t.bag.maxrev > 0; } // has t anything left to fight with?
function nrGo(B, t) { if (t.nrQ || t.sky || !t.alive) return; t.hp = 0.1; t.offT = B.t + 3; t.nrQ = 1; } // t goes down: the rest follows as the next step begins (the lists it stands in are being gone through just now)
function nrStep(B) { for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (!t.nrQ) continue; t.nrQ = 0; if (t.net || !t.alive || t.sky) continue; if (B.won) { t.hp = Math.max(1, t.hp); continue; } if (RN) rnUnride(B, t); else if (t.ride) brDismount(B, t, 2); nrHeal(B, t); nrUp(B, t); if (RN) rnEmit(['nr', 1, t.ni]); if (!RN || RN.host) nrPay(B, t); } }
function nrHeal(B, t) { rnEvoNow(B, t); if (t.poke) { const g = brGripped(t.poke); if (g) brUnhold(B, g.P, '', true, t.net); brUnhold(B, t.poke, '', false, t.net); } t.party.concat(t.pen || []).forEach(function (P) { P.cast = P.act = P.st = P.seed = P.grip = null; P.conf = P.guard = P.haste = P.power = P.z = P.faintT = P.hurtT = P.hit = P.gcd = 0; P.hp = Math.max(P.hp, Math.round(P.mhp * NR_BACK)); P.an = ''; }); }
function nrUp(B, t) { // off the ground, on every machine
  const s = t.self, x = t.x, y = t.y; B.nr.L[t.ni].dn++; if (brNear(B, x, y)) sfx('ko'); feelOut(B, t, true); if (s) brBuzz(450, 1, 0.7); agUp(B, t, null); t.agT = B.t + NR_DOWN; if (s) { B.camX = x; B.camY = y; } B.feed.push({ msg: (s ? 'You were' : brName(t) + ' was') + ' knocked out. Back in ' + Math.round(NR_DOWN / 60) + ' seconds', col: s ? '#ff6060' : '#ffb060', life: 260, dex: t.dex }); }
function nrPay(B, t) { const G = B.nr, on = G.st === 'on'; nrSet(B, NR_ST.indexOf(G.st), Math.max(on ? 60 : 0, nrLeft(B) - (on ? NR_COST * 60 : 0)), G.ph, G.bar, G.barN, G.dn + 1); G.dirty = 1; nrTell(B); } // the host: what it costs (before the legendary is there: nothing)
function nrBack(B, t) { // a tick of it (again.js, agSky): true while t is not back
  if (B.t < t.agT) return true; const G = B.nr, w = B.raid, c = nrBusy(B) ? w && w.alive ? w.poke : G : { x: t.x, y: t.y }, a = Math.random() * 6.2832, M = B.map; let q = null; for (let k = 0; k < 14 && !q; k++) { const b = a + k * 0.9, x = c.x + Math.cos(b) * 250, y = c.y + Math.sin(b) * 210; if (islFree(M, x, y) && islReach(M, x, y) && Math.hypot(x - B.zone.cx, y - B.zone.cy) < B.zone.r - 60) q = { x: x, y: y }; } q = q || islLand(M, Math.random, c.x, c.y, 320, 80) || c;
  t.sky = 2; t.fT = Math.floor(BR_FALL_T * 0.5); t.x = t.dropX = q.x; t.y = t.dropY = q.y; t.z = BR_SHIP_Z * 0.5; if (t.self) { B.fadeT = 12; B.camX = q.x; B.camY = q.y; sfx('fall'); } return true; }
function nrIn(B) { B.feed.push({ msg: 'You’re back in it, with your whole team!', col: '#9fe0ff', life: 200 }); }
function nrLook(B) { const w = B.raid, s = B.self; return !nrBusy(B) ? s : w && w.alive ? w.poke : B.nr; } // what you watch meanwhile
function nrWait(B) { return !!B.nr && B.self.sky === 1 && !!B.self.agN; } // you are down, and not back yet
// ----- the end -----
function nrShare(B) { const w = B.raid, D = w && w.dmg || {}, all = w && w.dmgAll || 1; return B.nt.map(function (t) { return Math.round((D[brIx(B, t)] || 0) / all * 100); }); } // who did how much of it, in hundredths
function nrEnd(B, won) { const G = B.nr, r = { won: !!won, s: Math.max(1, Math.round((B.t - G.on) / 60)), hp: B.raid && B.raid.alive ? Math.max(1, Math.round(B.raid.poke.hp / B.raid.poke.mhp * 100)) : 0, L: nrShare(B), D: G.L.map(function (q) { return q.dn; }) }; if (RN) rnEmit(['nr', 2, won ? 1 : 0, r.s, r.hp, r.L, r.D]); nrDone(B, r); } // the host: it is decided
function nrBeat(B, w) { nrEnd(B, true); } // (wilds.js) the legendary is down
function nrDone(B, r) { // on every machine: that was it
  const G = B.nr, s = B.self, d = G.d; if (B.won) return; G.res = r; G.st = r.won ? 'won' : 'lost'; G.t = B.t; G.bar = 0; B.won = true; B.wonSelf = r.won; B.wonT = r.won ? B.t : B.t + 60; B.place = r.won ? 1 : 0; B.winner = r.won ? s : null; B.winnerDex = r.won ? s.dex : null; B.outT = B.t; if (RN && RN.host) { if (ROOM) ROOM.lw = [ROOM.mid, -1, nrOut(B)[8]]; rmTell(); }
  const w = B.raid; if (r.won) { const W = st.br.nr.w, q = W[d] || [0, 0, brDayNow()]; r.first = !q[0]; r.best = !!q[1] && r.s < q[1]; q[0]++; q[1] = q[1] ? Math.min(q[1], r.s) : r.s; W[d] = q; save(); r.dex = !(RN && RN.wa) && brDexGot(B, d % MGA); r.n = nrGot(); if (RN && RN.wa) { music('victory'); return; } B.nt.forEach(function (t) { if (t.net || !t.alive || !t.sky) return; t.sky = 2; t.agT = 0; brLand(B, t); t.agN = 0; }); nrGather(B); music('victory'); const sn = Math.sin(B.sa || 0), cs = Math.cos(B.sa || 0); [-78, 78].forEach(function (k) { pfxPlay('ui/confetti', s.x + k * cs - 20 * sn, s.y - k * sn - 20 * cs, { opt: { seed: k + 90 } }); }); }
  else { if (w && w.alive) { w.alive = false; w.gone = -1; w.poke.hp = 0; w.poke.faintT = 0; w.poke.act = w.poke.cast = null; nrFlown(B, w); } music('defeat'); } }
function nrGather(B) { // you all come together where it fell, side by side, each with their Pokémon (fame.js shows it)
  const M = B.map, w = B.raid, c = w ? w.poke : B.self, n = B.nt.length, sn = Math.sin(B.sa || 0), cs = Math.cos(B.sa || 0), q0 = islFree(M, c.x, c.y) ? c : islLand(M, Math.random, c.x, c.y, 120, 60) || B.self, L = [], me = B.self.ni; B.nt.forEach(function (t, i) { const k = (i - (n - 1) / 2) * Math.min(66, 300 / n), row = n > 4 && i % 2 ? -30 : 0, x = q0.x + k * cs + row * sn, y = q0.y + row * cs - k * sn, ok = islFree(M, x, y) || islTerAt(M, x, y) <= TT.SHAL; if (!t.net) { t.ride = null; t.x = ok ? x : q0.x; t.y = ok ? y : q0.y; t.vx = t.vy = 0; t.dir = 0; } if (t.poke) L.push({ P: t.poke, t: t, x: (ok ? x : q0.x) + 23 * cs, y: (ok ? y : q0.y) - 23 * sn + 3 * cs, i: i }); });
  B.fm = { t: B.t, T: B.self, end: FM_END, nr: 1, L: L.map(function (o) { return { P: o.P, x: o.x, y: o.y, x0: o.x, y0: o.y, at: o.t.ni === me ? 0 : 18 + o.i * 13, i: o.i }; }) }; B.banner = null; }
// ----- what the others say -----
function nrHear(B, p, a) { // 'nr': 0 how things stand (the host), 1 a trainer has gone down (whoever plays them), 2 it is over (the host)
  const G = B.nr; if (!G) return null; const k = a[1] | 0;
  if (k === 1) { const t = rnOwn(B, p, a[2]); if (!t || t.wild || !t.alive || t.sky === 1) return null; nrUp(B, t); if (RN.host) { rnEmit(['nr', 1, t.ni], undefined, undefined, p.ni); nrPay(B, t); } return null; }
  if (RN.host) return null; if (k === 0) { if (!B.won) nrSet(B, clamp(a[2] | 0, 0, 3), rnN(a[3], 0, 36000), clamp(a[4] | 0, 0, 2), clamp(a[5] | 0, 0, 99), clamp(a[6] | 0, 0, 99), clamp(a[7] | 0, 0, 999)); }
  else if (k === 2) nrOver(B, a.slice(2));
  return null; }
function nrOver(B, v) { // (a guest) how it ended: [beaten?, seconds, HP left in hundredths, who did how much, who went down how often]
  if (B.won || !Array.isArray(v)) return; const w = B.raid, L = function (q) { return B.nt.map(function (t, i) { return Array.isArray(q) ? rnN(q[i], 0, 999) : 0; }); }; if (v[0] && w && w.alive) { brWildDownFx(B, w); w.alive = false; w.gone = -2; w.poke.hp = 0; w.poke.faintT = 30; w.poke.act = w.poke.cast = null; } nrDone(B, { won: !!v[0], s: rnN(v[1], 1, 9999), hp: rnN(v[2], 0, 100), L: L(v[3]), D: L(v[4]) }); }
function nrOut(B) { const G = B.nr, r = G && G.res; return G ? [NR_ST.indexOf(G.st), Math.round(G.end - B.t), G.ph, G.bar, G.barN, G.dn, Math.round(B.t - (G.on || B.t)), G.L.map(function (q) { return q.dn; }), r ? [r.won ? 1 : 0, r.s, r.hp, r.L, r.D] : 0] : 0; } // all there is to know, for a page that was away, one that comes to watch, and the one that would carry on
function nrCome(B, v) { // and there it is. Nothing of it is news, so nothing is seen or heard of it
  const G = B.nr; if (!G || !Array.isArray(v) || B.won) return; const st = NR_ST[clamp(v[0] | 0, 0, 3)]; if (G.st !== st) { G.st = st; G.t = B.t - 600; } G.end = B.t + rnN(v[1], 0, 36000); G.ph = clamp(v[2] | 0, 0, 2); G.bar = clamp(v[3] | 0, 0, 99); G.barN = clamp(v[4] | 0, 0, 99); G.barT = B.t; G.dn = rnN(v[5], 0, 999); G.on = B.t - rnN(v[6], 0, 36000); G.L.forEach(function (q, i) { q.dn = Array.isArray(v[7]) ? rnN(v[7][i], 0, 999) : 0; }); if (v[8]) nrOver(B, v[8]); }
function nrTake(B, D) { // (hand.js) the host is gone, and this page carries on: it turns to somebody anew, and the others hear at once how things stand
  const G = B.nr, w = B.raid; if (!G) return; nrCome(B, D); G.turn = 0; G.ck = 60; if (G.st === 'on') B.wk = 0; if (w && w.alive) { w.leash = 3000; w.poke.big = NR_BIG; } }

'use strict';
// Royale: finishers: the one huge move of a Pokémon that has grown with its trainer, charged by fighting (since 2.57.0). How they look: finishfx.js.
// Late in a match the strongest trainers have what there is to have, and a fight went on as the one before it. A Pokémon of Lv FN_LV or more whose bond is whole (three hearts) now fills up by fighting,
// with what it deals and with what it takes, and once it is full it has one huge move of its own type: in a circle where you point (o) or down a lane (l). Everybody sees where it will come down FN_W
// ticks before it does, long enough to walk out of it or to roll as it lands: it wins a fight for whoever chooses the moment, and never out of nowhere.
// One under way is a thing of the match's own (B.fns), not of the Pokémon's: the wind-up ends with whoever makes it, but what has left it comes down. The mark is of the kind the raids' attacks have
// (raid.js), so rivals get out of it as they do there (sgFlee). Online whoever makes one says so ('fn'), and each machine plays it out: what you dodged on your screen, you dodged.
const FN_LV = 40, FN_W = 66, FN_END = 84, FN_GAIN = 0.32, FN_R = 112, FN_FAR = 320, FN_L = 430, FN_LW = 44, FN_V = 13, FN_P = 330, FN_MIN = 0.45; // from which level; the wind-up; how long its scene goes on after it; how much a whole health bar dealt or taken fills it; the circle, how far off it may be; the lane: how long, half as wide, how fast (px a tick); its power, and what it takes of another trainer's Pokémon at the least
const FN_T = [ // by type: its name, and whether it is a circle or a lane
  ['Full Heart', 'o'], ['Hundred Fists', 'o'], ['Eye of the Storm', 'o'], ['Black Lake', 'o'], ['Split Earth', 'l'], ['Mountainfall', 'o'], ['Great Swarm', 'o'], ['Grave Hour', 'o'], ['Iron Rain', 'o'],
  ['Rising Sun', 'o'], ['High Tide', 'l'], ['Great Bloom', 'o'], ['Thunder’s Call', 'o'], ['Third Eye', 'o'], ['Deep Winter', 'l'], ['Dragon’s Road', 'l'], ['Lights Out', 'o'], ['Moonrise', 'o']];
const FN_ID = BRM.length; FN_T.forEach(function (q, i) { BRM.push({ n: q[0], t: i, k: 'finish', p: FN_P, fin: 1, lab: 'Finisher', q: { cd: 60, wind: FN_W, r: FN_R } }); }); // (as moves they have a number of their own, for the hits that travel online and for a match that is kept)
function fnTy(P) { const L = P.m.ty; return L[0] === 0 && L.length > 1 ? L[1] : L[0]; } // the type it shows: its first (of a Normal and something else, the other)
function fnMv(P) { return BRM[FN_ID + fnTy(P)]; }
function fnMay(P) { return P.fnz > 0 || (P.lv >= FN_LV && bdOf(P) > 2); } // is it one that has a finisher?
function fnUp(P) { return !!P && P.fn >= 1 && P.hp > 0; } // is it charged?
function fnNow(P) { return !!(P && P.act && P.act.k === 'fn'); } // is it making one?
function fnBan(t) { return daIs(t, 'plain') || daIs(t, 'trick'); } // (since 2.100.0) a dare without them
function fnGain(B, P, k) { // it dealt or took k of a whole health bar
  if (!P || P.hp <= 0 || P.fn >= 1 || !(k > 0) || !fnMay(P) || fnNow(P) || (fnBan(B.self) && B.self.party.indexOf(P) >= 0)) return; P.fn = Math.min(1, (P.fn || 0) + Math.min(1, k) * FN_GAIN); if (P.fn < 1) return; const s = B.self; if (P !== s.poke) return; const sec = s.dbl === 1; /* (since 2.84.0: your second? You steer it to let it go) */
  sfx('ult'); brBuzz(220, 0.3, 0.6); brTxt(B, P.x, P.y - 62, 'CHARGED!', TLT0[fnTy(P)], true, P.y); B.feed.push({ msg: P.m.name + ' is charged: ' + (sec ? 'steer it for ' + fnMv(P).n + '!' : fnMv(P).n + ' is ready!'), col: '#ffe08a', life: 260, dex: s.dex });
  if (!B.tipFn && !sec) { B.tipFn = true; brTip(B, brKey(B, 'Press 5', 'Press L3 and R3 together', 'Tap the button over your moves') + ' for ' + fnMv(P).n + '. Everyone sees where it comes down a second before: use it on someone who is busy', 2, '', 900); } }
const TLT0 = TCOL.map(function (c) { return mixHex(c, 0.45); }); // each type's light colour, as the pixel letters take it
function fnHurt(B, A, mv, tgt, D, n) { // A took n HP from tgt's Pokémon D with mv (said once, by the machine that knows A)
  if (A && D && n > 0 && !mv.fin) fnGain(B, A, n / D.mhp * (tgt.wild && !tgt.raid ? 0.5 : 1)); }
function fnLeast(v, D, tgt, e) { return tgt.wild ? v : Math.max(v, Math.round(D.mhp * FN_MIN * clamp(e, 0.5, 1) * (fnNow(D) ? 0.5 : 1))); } // however sturdy the other one is, it was worth the wait
function fnWhy(B, t) { // why it can't go off just now ('' if it can, 'wait' if it can in a moment)
  if (fnBan(t)) return DA_ID[BR.rule.dare].w; const P = t.poke; if (!P || P.hp <= 0) return 'Send out a Pokémon first'; if (!fnMay(P)) return 'A finisher takes three hearts and Lv ' + FN_LV; if (!(P.fn >= 1)) return Math.floor((P.fn || 0) * 100) + '% charged: fight on'; if (t.ride) return 'Not while it carries you'; if (t.room) return 'There is no room for it in here';
  if (P.evo || P.cast || P.act || P.gcd > 0) return 'wait'; if (P.st && (P.st.k === 2 || P.st.k === 3)) return P.m.name + (P.st.k === 2 ? ' is asleep' : ' is frozen'); return ''; }
function fnAsk(B, t) { // you ask for it
  const w = fnWhy(B, t); if (w && w !== 'wait') { if (!(B.fnSayT > B.t)) { B.fnSayT = B.t + 60; brTxt(B, t.x, t.y - 62, w, '#c5cde4', false, t.y); } return; } t.fnQ = B.t + 45; fnOwn(B, t); }
function fnOwn(B, t) { // (each step while it is asked for) as soon as the move before it is over, it goes
  if (!(t.fnQ >= B.t)) return; const w = fnWhy(B, t); if (w === 'wait') return; t.fnQ = 0; if (w) return; const a = brAimPt(B, t); fnCast(B, t, a.x, a.y + 12); }
function fnCast(B, t, ax, ay) { // here it goes: at (ax, ay) on the ground
  const P = t.poke; fnGo(B, t, fnTy(P), Math.round(P.x), Math.round(P.y), Math.round(ax), Math.round(ay)); if (RN) rnEmit(['fn', rnId(t), fnTy(P), Math.round(P.x), Math.round(P.y), Math.round(ax), Math.round(ay)], P.x, P.y); }
function fnGo(B, t, ty, x, y, ax, ay) { // the wind-up begins, here or on another machine
  const P = t.poke, dx = ax - x, dy = ay - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = Math.atan2(uy, ux), r = Math.min(d, FN_FAR), o = FN_T[ty][1] === 'o';
  const m = o ? { k: 'o', x: Math.round(clamp(x + ux * r, 40, ISL_W - 40)), y: Math.round(clamp(y + uy * r, 40, ISL_W - 40)), r: FN_R, t: FN_W, T: FN_W, n: 0 } : { k: 'l', x: x, y: y, ux: ux, uy: uy, a: a, L: FN_L, W: FN_LW, t: FN_W, T: FN_W, d: 0, v: FN_V, n: 0 };
  const z = P.fnz ? 1 : 0; P.fn = 0; if (z) P.fnz = 0; P.cast = null; P.x = x; P.y = y; P.z = 0; P.fx = ux; P.fy = uy; P.act = { k: 'fn', t: 0, T: FN_W + (o ? 14 : 26) }; P.aimT = P.act.T; P.gcd = P.gcd0 = P.act.T + 26; t.showT = B.t + BR_SM_SHOW; t.shieldT = 0;
  const F = { own: t, P: P, ty: ty, a: a, m: m, mk: [m], t: 0, T: P.act.T, s: (x * 7 + y * 13 + ty) % 997, hit: new Set() }; if (z) F.z = 1; /* (since 2.67.0: a Z-Move) */ B.fns.push(F); fnSay(B, F); return F; }
function fnOff(B, F, i) { B.fns.splice(i, 1); if (fnNow(F.P)) F.P.act = null; if (!F.own.net && F.P.hp > 0) { F.P.fn = F.z ? 1 : 0.5; if (F.z) F.P.fnz = 1; } } // called off in the wind-up: half of the charge is left
function fnTick(B) { // all that are under way, once a step
  const L = B.fns; for (let i = L.length - 1; i >= 0; i--) { const F = L[i], P = F.P, t = F.own, m = F.m; F.t++;
    if (F.t <= FN_W && (!t.alive || P.hp <= 0 || !dbOut(t, P) || !fnNow(P))) { fnOff(B, F, i); continue; }
    if (F.t < FN_W) { m.t = FN_W - F.t; continue; } m.t = 0; if (F.t === FN_W) { F.mk = []; if (m.k === 'o') fnDown(B, F, m.x, m.y, m.r); }
    if (m.k === 'o') { if (F.t <= FN_W + 5) fnHit(B, F, function (x, y) { return (x - m.x) * (x - m.x) + (y - m.y) * (y - m.y) < (m.r + 4) * (m.r + 4) ? m : null; }, 0); }
    else if (m.d < m.L) { const d0 = m.d; m.d = Math.min(m.L, m.d + m.v); if (Math.floor(m.d / 60) > Math.floor(d0 / 60)) fnDown(B, F, m.x + m.ux * m.d, m.y + m.uy * m.d, m.W);
      fnHit(B, F, function (x, y) { const q = sgIn(m, x, y); return q[0] > -6 && q[0] < m.d + 12 && q[0] > d0 - 34 && Math.abs(q[1]) < m.W + 6 ? { x: x - m.ux * 30, y: y - m.uy * 30 } : null; }, 1); }
    if (F.t >= F.T && fnNow(P)) P.act = null; if (F.t >= FN_W + FN_END) L.splice(i, 1); } }
function fnDown(B, F, x, y, r) { // walls and fires where it comes down
  const ty = F.ty, own = F.own; if (B.gz.length) brGzDouse(B, own, ty, x, y, r); elHit(B, own, BRM[FN_ID + ty], 1, x, y, r); const b = own.net && !own.hum ? null : brBldAt(B.map, x, y, r); if (b) brBldHit(B, b, F.m.k === 'o' ? 220 : 90); }
function fnHit(B, F, on, far) { // whoever on(x, y) says it reaches, once each. (Someone who rolls as it lands has got away with it)
  const t = F.own, mv = BRM[FN_ID + F.ty]; if (!t.alive) return; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (F.hit.has(o) || brOwn(o, t) || !o.alive || o.cap || o.sky || o.room || (o.wild && !o.awake && !o.raid)) continue; const D = o.poke, up = !!D && D.hp > 0; if (o.wild && !up) continue;
    const q = up ? D : o, p = on(q.x, q.y); if (!p) continue; if (o.rollT > 0) { F.hit.add(o); if (brNear(B, q.x, q.y)) brTxt(B, q.x, q.y - 46, 'DODGE', '#8fd0ff', true, q.y); if (o.self) fnFree(B, F); continue; } if (!o.wild && brTruce(B, t, o)) { F.hit.add(o); continue; }
    if (!brHit(B, t, mv, 1, o, up, p.x, p.y, F.P)) continue; F.hit.add(o); if (o.self) { B.shake = 16; brBuzz(260, 0.9, 0.7); } if (up && brNear(B, D.x, D.y)) brImp({ ty: F.ty, x: D.x, y: D.y - 14, vx: D.x - p.x, vy: D.y - p.y, big: true, pw: 200, hit: true, d: F.P.dex, mn: mv.n, br: 1 }); } }
function fnFree(B, F) { if (!B.tipFnD) { B.tipFnD = true; B.feed.push({ msg: 'You rolled right through ' + brName(F.own) + '’s ' + FN_T[F.ty][0] + '!', col: '#8fd0ff', life: 240, dex: F.own.dex }); } }
function fnCam(B) { // yours: the camera leans toward where it comes down
  if (RMQ.matches) return null; for (let i = 0; i < B.fns.length; i++) { const F = B.fns[i], m = F.m, k = Math.min(1, F.t / 30) * clamp((FN_W + 70 - F.t) / 26, 0, 1); if (F.own !== B.self || k <= 0) continue; const l = m.k === 'l' ? FN_L * 0.5 : 0; return { x: (m.x + (m.ux || 0) * l - B.self.x) * 0.42 * k, y: (m.y + (m.uy || 0) * l - 24 - B.self.y) * 0.42 * k }; } return null; }
// ---- rivals ----
function fnWant(B, t, foe) { // (from brBotFight, a rival that is about to pick a move) is this the moment for it? Not on a wild one, nor on someone nearly beaten, and the cautious wait for a foe who is busy
  const P = t.poke; if (!fnUp(P) || t.wild || foe.wild || fnWhy(B, t)) return false; const D = foe.poke && foe.poke.hp > 0 ? foe.poke : null, q = D || foe, d = Math.hypot(q.x - P.x, q.y - P.y); if (!D || D.hp < D.mhp * 0.35 || typeMul(fnTy(P), D.m) === 0 || d > (FN_T[fnTy(P)][1] === 'o' ? FN_FAR : FN_L * 0.75)) return false;
  if (Math.random() > (D.cast || D.act || foe.stagT > 0 ? 0.5 : 0.14)) return false; const k = 14 + Math.random() * 22; fnCast(B, t, q.x + (foe.vx || 0) * k, q.y + (foe.vy || 0) * k); return true; }
function fnAway(B, t) { // a rival who stands in the mark of one: once it has noticed, and if it is up to it, it walks out, and rolls as it lands. True while it is about it
  const P = t.poke, q = P && P.hp > 0 ? P : t; if (t.ride || t.room || fnNow(P)) return false; let F = null, E = null; for (let i = 0; i < B.fns.length; i++) { const f = B.fns[i]; if (brOwn(f.own, t) || (f.m.k === 'o' && f.t >= FN_W) || Math.abs(f.m.x - q.x) > 700) continue; const e = sgFlee({ mk: [f.m], a: f.a }, q.x, q.y); if (e && (!E || e[2] < E[2])) { F = f; E = e; } }
  if (!F) { t.fnN = 0; return false; } if (t.fnA !== F.s) { t.fnA = F.s; t.fnN = 0; t.fnK = Math.random() < 0.4 + brTdf(t, 1); } if (++t.fnN < 12 + 12 * brTdf(t, 2) || !t.fnK) return false;
  if (E[2] < 7 && t.rollCd <= 0) { brRoll(t, E[0], E[1]); return true; } brWalkOut(B, t, E[0], E[1], 'raid'); return true; }
// ---- online ----
function fnTold(B, p, a) { // another machine's Pokémon begins one
  const t = rnOwn(B, p, a[1]), P = t && t.poke, ty = a[2]; if (!P || !t.alive || P.hp <= 0 || !FN_T[ty]) return null; if (P.act && P.act.k === 'hold') brUnhold(B, P, '', false, true); const n = function (i) { return rnN(a[i], 0, 1e5); }; fnGo(B, t, ty, n(3), n(4), n(5), n(6)); return t; }

'use strict';
// Royale: giving your partner a Pokémon or an item, in teams of two (since 2.54.0). GIVE stands in the bag and on the Pokémon screen, and what is given flies over where everybody near can see it.
// A Pokémon that evolves with a Link Cable evolves as it changes hands, as in the games. It begins a new bond there, and remembers the old one: given back, it has its hearts again (P.ot: who had it, the levels grown there, was it their first).
// Online each page looks after its own bag and party, so a gift is a question: ['gi', who gives, its number, a Pokémon?, what, its number with them] goes to the partner's page, by way of the host, and ['gk', who gave, the number, taken?] comes back.
// The giver keeps a note of it (_gf), to have it back if there was no room, and the host one for a partner it has passed it on to (_gfq): if their line drops first, it hands it over itself (gfHeld).
// When another page takes the match over, what was under way then may be anywhere. So the notes are kept for a while after the answer too, everybody asks once more (gfAgain), and whoever gets a gift remembers the last few by their number (gfR), so that none is taken twice.
// All three, the count (gfN), what came (gfR) and the notes, travel with a trainer's bag and party (rnPack).
// A rival who is your partner gives you things too (gfKind): it is on your side.
const GF_R = 700, GF_T = 42, GF_REST = 2700, GF_KEPT = 600, GF_LAST = 6, GF_BARE = /^(TM|Leftovers|Black Glasses|Never-Melt|Silver Powder|Soft Sand)/; // how close partners have to be; how long a gift is in the air; how long a rival waits between two; how long the note of a gift is kept, and how many gifts are remembered; what takes no "a"
function gfMate(B) { const s = B.self; if (!(s.tm > 0) || !s.alive || B.won || B.ph !== 'play') return null; const m = brMate(B, s); return m && m.alive ? m : null; } // whom you could give something to
function gfNear(a, b, r) { return (a.room || null) === (b.room || null) && Math.abs(a.x - b.x) < r && Math.abs(a.y - b.y) < r; }
function gfRoom(t, P, id, c) { return P ? t.party.length < BR_PARTY || (t.self || t.hum || rnKept(t) ? (t.pen || []).length < BR_PEN : !!brReplaced(t, P.lv)) : (t.bag[id] || 0) + (c || 1) <= (BR_CAP[id] || 5); } // has t room for it?
function gfWhy(B, P, id) { // why you cannot give P, or one of item id, just now ('' if you can)
  const s = B.self, m = gfMate(B); if (!m) return 'Your partner is out of the match'; if (s.sky || m.sky) return 'Wait until you have both landed'; if (!gfNear(s, m, GF_R)) return brName(m) + ' is too far away: go closer';
  if (P) { if (P.m.base) return P.m.name + ' is a Mega: it stays with you'; const w = brRelWhy(s, P); if (w) return w; } else if (!brHas(s, id)) return 'You have none left'; if (m.net && !(RN && RN.host)) return ''; /* (only the host knows what another player has: they will say) */
  return gfRoom(m, P, id) ? '' : P && !(m.hum || rnKept(m)) ? brName(m) + ' would rather keep the three they have' : brName(m) + ' has no room for ' + (P ? 'another Pokémon' : 'more of those'); }
function gfNm(id, c) { const n = BR_IT[id][0]; return c > 1 ? c + ' ' + n + 's' : GF_BARE.test(n) ? n : (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; }
function gfPack(s, m, P) { // P as it arrives at m's side
  const a = rnMonOut(P), o = P.ot, h = P.bl === undefined ? 0 : P.lv - P.bl, back = o && o[0] === m.ni; a[0] = 0; a[12] = back ? P.lv - o[1] : P.lv; a[13] = back ? o[2] : 0; a[15] = [s.ni, h, P.fp ? 1 : 0]; return a; }
function gfGo(B, s, m, P, id, c) { // s (you, or a rival this page moves) gives it to its partner. That there is room was asked before, where it can be known
  const v = P ? gfPack(s, m, P) : [id, c || 1], n = s.gfN = (s.gfN || 0) + 1, no = P && P.no || 0; if (P) { brPart(B, s, P); if (s.self) sfx('recall'); } else s.bag[id] -= v[1];
  if (s.self) B.feed.push({ msg: P ? 'You gave ' + P.m.name + ' to ' + brName(m) + (gfEvo(P) ? '. It evolves on the way!' : '') : 'You gave ' + brName(m) + ' ' + gfNm(id, v[1]), col: '#8ff0b0', life: 220, dex: s.dex });
  gfFly(B, s, m, P ? '' : id, P ? P.dex : 0); if (RN) rnEmit(['gs', s.ni, P ? '' : id, P ? P.dex : 0], s.x, s.y);
  if (!m.net) gfIn(B, s, m, P ? 1 : 0, v, n); if (!RN) return; const a = ['gi', s.ni, n, P ? 1 : 0, v, no]; s._gf = gfNotes(B, s); s._gf.push({ a: a, P: P || null, t: B.t, ok: m.net ? 0 : 1 }); if (!m.net) return; if (RN.host) (m._gfq = m._gfq || []).push(a); rnTo(m.ni, a); }
function gfNotes(B, t) { return (t._gf || []).filter(function (G) { return Math.abs(B.t - G.t) < (G.ok ? 1 : 6) * GF_KEPT; }); }
function gfEvo(P) { return P.evo ? 0 : brEvoItem(P, 'cable'); } // what it becomes on the way to a partner (0: it stays as it is)
function gfIn(B, f, t, k, v, n) { // gift number n of f's is here: into t's bag, or its party. False: t has no room for it
  const R = t.gfR = t.gfR || [], h = R.find(function (q) { return q[0] === n; }); if (h) return !!h[1]; if (R.length >= GF_LAST && n < R[0][0]) return true; /* (it has been here before) */ const ok = gfTake(B, f, t, k, v); R.push(k ? [n, ok ? 1 : 0, 1, v && v[1], v && v[2]] : [n, ok ? 1 : 0, 0, v && v[0], v && v[1]]); if (R.length > GF_LAST) R.shift(); return ok; }
function gfTake(B, f, t, k, v) {
  if (!t.alive || B.won || !Array.isArray(v)) return false; const s = B.self;
  if (!k) { const id = v[0], c = Math.round(rnN(v[1], 1, 20)); if (!rnHas(BR_IT, id) || !gfRoom(t, null, id, c)) return false; if (t.self && !brHas(t, id)) { t.bagNew = t.bagNew || {}; t.bagNew[id] = B.t; } t.bag[id] = (t.bag[id] || 0) + c; if (t.self) B.feed.push({ msg: brName(f) + ' gave you ' + gfNm(id, c), col: '#8ff0b0', life: 260, dex: f.dex }); return true; }
  const P = rnMonIn(v, t.x + 18, t.y + 2); if (!P || !gfRoom(t, P)) return false; P.no = 0; let pen = false;
  if (t.party.length < BR_PARTY) t.party.push(P); else if (t.self || t.hum || rnKept(t)) { (t.pen = t.pen || []).push(P); pen = true; } else { const R = brReplaced(t, P.lv); if (R.held) t.bag[R.held] = (t.bag[R.held] || 0) + 1; t.party[t.party.indexOf(R)] = P; }
  scGet(P.dex, !!t.self); if (P.shiny) scGet(P.dex + SHI, !!t.self); brOw(P.dex); const to = gfEvo(P);
  if (t.self) { const fresh = brDexGot(B, P.dex); msndWantMv(P.mv); brMfxWant(P.mv); B.feed.push({ msg: brName(f) + ' gave you ' + (P.shiny ? 'a shiny ' : '') + P.m.name + '!' + (P.ot && P.bl < P.lv && bdOf(P) ? ' It remembers you' : fresh ? ' New in your Pokédex (' + brDexSay() + ')' : '') + (pen ? ' It waits in your pen (' + t.pen.length + '/' + BR_PEN + ')' : ''), col: '#ffd23f', life: 300, dex: f.dex }); if (P.shiny) brShinyGot(B, t); }
  if (to) brEvolve(B, t, P, to, true); if (!pen && P.hp > 0 && (!t.poke || t.poke.hp <= 0)) brSwap(B, t, t.party.indexOf(P), true); else if (t.poke) t.act = Math.max(0, t.party.indexOf(t.poke));
  if (pen && !(t.sendT > 0) && !t.party.some(function (p) { return p.hp > 0; })) brPenIn(B, t); if (to && f === s && !t.self) B.feed.push({ msg: P.m.name + ' is with ' + brName(t) + ' now', col: '#ffe08a', life: 240, dex: t.dex }); return true; }
// ----- over the wire -----
function gfCame(B, p, a) { // a gift for a partner, from another page
  const f = B.nt[a[1]], m = f && brMate(B, f); if (!m) return; if (!RN.host) { if (m.self) rnTo(0, ['gk', f.ni, a[2], gfIn(B, f, m, a[3], a[4], a[2]) ? 1 : 0]); return; } if (f.ni !== p.ni || !f.net || !Array.isArray(a[4])) return;
  gfLess(f, a[2], a[3], a[3] ? a[4][1] : a[4][0], a[3] ? a[4][2] : a[4][1], a[5]);
  if (m.net) { (m._gfq = m._gfq || []).push(a); rnTo(m.ni, a); } else gfTell(B, f, a, gfIn(B, f, m, a[3], a[4], a[2])); }
function gfLess(f, n, k, d, c, no) { // (the host's own idea of what f has) it has given that away: gone from there at once, or it would be there twice if f's line drops now. d, c: a kind and its level, or an item and how many
  if (n <= (f.gfN || 0)) return; f.gfN = n; if (!k) { if (rnHas(BR_IT, d) && f.bag[d] > 0) f.bag[d] = Math.max(0, f.bag[d] - rnN(c, 1, 20)); return; }
  const L = f.party.concat(f.pen || []), P = no && L.find(function (q) { return q.no === no && q.dex === d; }) || L.find(function (q) { return !(no && q.no) && q.dex === d && q.lv === c; }); if (!P) return; [f.party, f.pen || []].forEach(function (Q) { const i = Q.indexOf(P); if (i >= 0) Q.splice(i, 1); }); if (f.poke === P) { f.act = Math.max(0, f.party.findIndex(function (q) { return q.hp > 0; })); f.poke = f.net ? null : f.party[f.act] || null; } } /* (it was out: their next word says who is now) */
function gfKnown(B, p, a) { // and the answer
  const f = B.nt[a[1]]; if (!f) return; if (!RN.host) { if (f.self) gfDone(B, f, a[2], a[3]); return; } const m = brMate(B, f), Q = m && m.ni === p.ni && m._gfq, i = Q ? Q.findIndex(function (q) { return q[1] === a[1] && q[2] === a[2]; }) : -1; if (i >= 0) gfTell(B, f, Q.splice(i, 1)[0], !!a[3]); }
function gfTell(B, f, a, ok) { // (the host) whoever gave it hears whether it was taken
  if (f.self) { gfDone(B, f, a[2], ok); return; } if (!ok) gfBack(B, f, a); f._gf = (f._gf || []).filter(function (G) { if (G.a[2] === a[2]) G.ok = 1; return ok || G.a[2] !== a[2]; }); if (f.net) rnTo(f.ni, ['gk', f.ni, a[2], ok ? 1 : 0]); }
function gfBack(B, f, a, P) { // it was not taken: f has it again, with its hearts
  const v = a[4]; if (!a[3]) { if (rnHas(BR_IT, v[0])) f.bag[v[0]] = Math.min(99, (f.bag[v[0]] || 0) + Math.round(rnN(v[1], 1, 20))); return; } if (!P) { P = rnMonIn(v, f.x + 18, f.y + 4); if (!P) return; const o = P.ot; P.ot = null; if (o && o[0] === f.ni) { P.bl = P.lv - o[1]; if (o[2]) P.fp = 1; } }
  P.faintT = 0; P.x = f.x + 18; P.y = f.y + 4; rnKeep(f, P); if (f.self && (!f.poke || f.poke.hp <= 0) && P.hp > 0) brSwap(B, f, Math.max(0, f.party.indexOf(P)), true); }
function gfDone(B, f, n, ok) { // (the giver) the answer
  const L = f._gf = gfNotes(B, f), i = L.findIndex(function (G) { return G.a[2] === n; }); if (i < 0) return; const G = L[i], a = G.a; if (ok) { G.ok = 1; G.P = null; return; } L.splice(i, 1); if (!f.alive) return; gfBack(B, f, a, G.P);
  const m = brMate(B, f); B.feed.push({ msg: brName(m) + ' has no room for ' + (a[3] ? BYDEX[a[4][1]].name + ': it is back with you' : gfNm(a[4][0], a[4][1]) + ': it is back in your bag'), col: '#ffb060', life: 300, dex: m.dex }); sfx('deny'); }
function gfHeld(B, t) { const Q = t._gfq; t._gfq = null; if (Q) Q.forEach(function (a) { const f = B.nt[a[1]]; if (f) gfTell(B, f, a, gfIn(B, f, t, a[3], a[4], a[2])); }); } // (the host) t's line dropped, and a rival plays on for it: what was still on its way to them
function gfAgain(B, t) { // the match is on another page now: did all that t gave lately get there?
  const m = brMate(B, t); t._gf = gfNotes(B, t); if (m) t._gf.forEach(function (G) { const a = G.a; if (!RN.host) { rnTo(0, a); return; } if (m.net) { (m._gfq = m._gfq || []).push(a); rnTo(m.ni, a); } else gfTell(B, t, a, gfIn(B, t, m, a[3], a[4], a[2])); }); }
function gfSettle(B) { // (the new host, as the match goes on) whoever it has only the copy of may have given something just before the old one went
  B.nt.forEach(function (t) { if (t.net || !(t.tm > 0) || !t.alive) return; const m = brMate(B, t); if (m && !t.self) (m.gfR || []).forEach(function (q) { if (q[1]) gfLess(t, q[0], q[2], q[3], q[4], 0); }); gfAgain(B, t); }); }
function gfQueue(B, p) { const Q = B.nt[p.ni]._gfq; if (Q) Q.forEach(function (a) { rnTo(p.ni, a); }); } // (the new host) someone is back whose partner was back before them
function gfOut(t) { const L = (t._gf || []).slice(-GF_LAST); return t.gfN || t.gfR ? [t.gfN || 0, t.gfR || [], L.map(function (G) { return [G.a, G.t, G.ok]; })] : 0; } // for rnPack
function gfRead(t, a) { // and back
  if (!Array.isArray(a)) { t.gfN = 0; t.gfR = null; t._gf = null; return; } const L = function (q) { return (Array.isArray(q) ? q : []).filter(Array.isArray).slice(-GF_LAST); }; t.gfN = Math.round(rnN(a[0], 0, 1e6)); t.gfR = L(a[1]); t._gf = L(a[2]).filter(function (q) { return Array.isArray(q[0]) && Array.isArray(q[0][4]) && q[0][1] === t.ni && (q[0][3] ? BYDEX[q[0][4][1]] : rnHas(BR_IT, q[0][4][0])); }).map(function (q) { return { a: q[0], P: null, t: +q[1] || 0, ok: q[2] ? 1 : 0 }; }); }
// ----- what you see of it -----
function gfFly(B, a, b, id, dex) { (B._gfA = B._gfA || []).push({ a: a, b: b, id: id || 'poke', dex: dex, t: B.t, x: a.x, y: a.y, z: 0 }); if (brNear(B, a.x, a.y)) sfx('throw'); if (dex) scGet(dex); }
function gfSeen(B, p, a) { const f = B.nt[a[1]], m = f && brMate(B, f); if (!m || (RN.host && f.ni !== p.ni) || !(a[2] === '' || rnHas(BR_IT, a[2]))) return null; gfFly(B, f, m, a[2], BYDEX[a[3]] ? a[3] : 0); return f; }
function gfTick(B) { // each step: what is in the air lands, and three rivals in four have a look at how their partner is doing
  const L = B._gfA; if (L) for (let i = L.length - 1; i >= 0; i--) { const G = L[i], b = G.b; if (B.t - G.t < GF_T) continue; L.splice(i, 1); if (!brNear(B, b.x, b.y)) continue; sfx('pick'); emit('spark', b.x, b.y, 22, 12, { spd: 1.5, up: 1.4, life: 26, s: 3 }); if (G.dex) { pfxPlay('spawn/poof', b.x, b.y - 4); cry(G.dex, 1, 0.24); } brTxt(B, b.x, b.y - 62, (G.dex ? BYDEX[G.dex].name : BR_IT[G.id][0]).toUpperCase(), '#8ff0b0', b.self || G.a.self, b.y); }
  if (B.won || B.t % 45 || (RN && !RN.host)) return; const s = B.self; for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (t.tm > 0 && !t.net && !t.hum && !t.self && t.alive && !t.sky && !rnKept(t)) gfKind(B, t); }
  if (!B.tipGf && s.tm > 0 && s.alive && !s.sky) { const m = gfMate(B); if (m && !m.sky && m.poke && gfNear(s, m, GF_R) && !(s.fightT > B.t - 240) && m.poke.hp < m.poke.mhp * 0.4 && BR_BAG.some(function (id) { return s.bag[id] > 0 && BR_IT[id][2] === 'heal' && !gfWhy(B, null, id); })) { B.tipGf = 1; brTip(B, brName(m) + '’s ' + m.poke.m.name + ' is hurt. You can help: open your bag, choose a Potion and press GIVE', false, 'gift', 260); } } }
function gfKind(B, t) { // a rival has something its partner, who is a person, needs more: at most one thing every 45 s, and never in a fight
  const m = brMate(B, t); if (t.gfT === undefined) t.gfT = B.t + 900; if (!m || !(m.hum || m.self) || !m.alive || m.sky || t.gfT > B.t || !m.poke || !gfNear(t, m, 320) || brFoeNear(B, t, 420)) return; const T = t.party, M = m.party, can = function (id, c) { return t.bag[id] >= (c || 1) && gfRoom(m, null, id, c); }, kind = function (k) { return BR_BAG.filter(function (id) { return BR_IT[id][2] === k; }); }, none = function (k) { return !kind(k).some(function (id) { return m.bag[id] > 0; }); }, give = function (id, c) { t.gfT = B.t + GF_REST; gfGo(B, t, m, null, id, c); };
  let id = BR_EVOIT.find(function (e) { return can(e) && !brHas(m, e) && M.some(function (p) { return brEvoItem(p, e); }) && !T.some(function (p) { return brEvoItem(p, e); }); }); if (id) { give(id); return; } // a stone for one of yours
  if (M.some(function (p) { return p.hp <= 0; }) && none('rev') && !T.some(function (p) { return p.hp <= 0; }) && (id = kind('rev').find(function (e) { return can(e); }))) { give(id); return; }
  if (m.poke.hp > 0 && m.poke.hp < m.poke.mhp * 0.6 && none('heal') && !(t.poke && t.poke.hp < t.poke.mhp * 0.5) && (id = kind('heal').find(function (e) { return can(e); }))) { give(id); return; }
  if (m.hp < m.mhp * 0.6 && none('drink') && t.hp > t.mhp * 0.6 && (id = kind('drink').find(function (e) { return can(e); }))) { give(id); return; }
  if (none('ball') && (id = kind('ball').find(function (e) { return e !== 'master' && t.bag[e] >= 6 && can(e, 3); }))) give(id, 3); }
function gfDraw(B, put) { // what is in the air, over an arc, with a trail of sparks
  const L = B._gfA; if (L) for (let i = 0; i < L.length; i++) { const G = L[i], k = clamp((B.t - G.t) / GF_T, 0, 1), e = k * k * (3 - 2 * k), d = Math.hypot(G.b.x - G.x, G.b.y - G.y), x = G.x + (G.b.x - G.x) * e, y = G.y + (G.b.y - G.y) * e, z = 14 + Math.sin(k * Math.PI) * Math.min(90, 34 + d * 0.16); if (put) put(x, y);
    ctx.globalAlpha = 0.3; pxEll(ctx, x, y + 1, 6, 2.5, '#121a36'); ctx.globalAlpha = 1; if (!RMQ.matches) for (let j = 1; j < 5; j++) { const q = clamp(k - j * 0.045, 0, 1), u = q * q * (3 - 2 * q), zz = 14 + Math.sin(q * Math.PI) * Math.min(90, 34 + d * 0.16); if (q <= 0) break; ctx.globalAlpha = 0.75 - j * 0.15; ctx.fillStyle = j % 2 ? '#d8ffe6' : '#8ff0b0'; brStar(ctx, G.x + (G.b.x - G.x) * u, G.y + (G.b.y - G.y) * u - zz - 6 + Math.sin(j * 9) * 3, 4.4 - j * 0.7); } ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x, y - z - 6); ctx.rotate(G.dex ? k * 14 : Math.sin(k * 9) * 0.35); brIcon(ctx, G.id, 0, 0, pxSc(G.dex ? 0.62 : 0.8)); ctx.restore(); } }
// ----- GIVE, in the bag and on the Pokémon screen -----
function gfNo(B, why) { brMgrMsg(B, why, '#ffb0a0'); sfx('deny'); }
function gfBag(B) { const id = B.mgr.it, m = gfMate(B); if (!id || !(B.self.tm > 0)) return; const why = gfWhy(B, null, id); if (why) { gfNo(B, why); return; } gfGo(B, B.self, m, null, id, 1); brMgrMsg(B, 'You gave ' + brName(m) + ' ' + gfNm(id, 1), '#8ff0b0'); brBagFix(B); }
function gfArm(B, P) { const g = B.mgr.gf; return !!g && g.P === P && performance.now() < g.t; }
function gfMon(B) { // twice, as for RELEASE: it is not a small thing
  const s = B.self, M = B.mgr, P = brMgrSel(B), m = gfMate(B); if (!P || !(s.tm > 0)) return; M.swap = null; M.rel = null; const why = gfWhy(B, P); if (why) { gfNo(B, why); return; } const to = gfEvo(P);
  if (!gfArm(B, P)) { M.gf = { P: P, t: performance.now() + 5000 }; brMgrMsg(B, brKey(B, 'Click GIVE (or G)', 'Press L3', 'Tap GIVE') + ' again to give ' + P.m.name + ' to ' + brName(m) + (to ? '. It will evolve into ' + BYDEX[to].name + '!' : P.ot && P.ot[0] === m.ni ? '. It will be glad to be back' : '. Its bond with you stays behind'), '#8ff0b0'); return; }
  M.gf = null; const nm = P.m.name; gfGo(B, s, m, P); brMgrSel(B); brMgrMsg(B, nm + ' is off to ' + brName(m) + '!', '#8ff0b0'); }
function gfBtn(B, P, id, x, y, w, h, touch, U) { // the button. Green, as all that is your partner's
  const m = brMate(B, B.self), no = gfWhy(B, P, id), arm = !!P && gfArm(B, P), nm = m ? brName(m).toUpperCase() : ''; hudRound(ctx, x, y, w, h, 10); ctx.fillStyle = arm ? '#6ae08a' : no ? 'rgba(255,255,255,.04)' : 'rgba(106,224,138,.16)'; ctx.fill(); ctx.strokeStyle = no ? 'rgba(255,255,255,.1)' : '#6ae08a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = arm ? '#16203a' : no ? '#6f7899' : '#a8f5c0'; ctx.font = '900 12px system-ui,sans-serif'; ctx.fillText(arm ? 'SURE?' : 'GIVE', x + w / 2, y + 18, w - 8); ctx.font = '800 9px system-ui,sans-serif'; ctx.fillText('TO ' + nm + (touch ? '' : padOn ? (P ? ' · L3' : ' · X') : ' · G'), x + w / 2, y + 31, w - 8); ctx.textAlign = 'left';
  U(x, y, w, h, function () { const S0 = BR; if (S0 && S0.mgr) (P ? gfMon : gfBag)(S0); }); }

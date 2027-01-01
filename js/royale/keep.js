'use strict';
// Royale: a match on your own is kept as you play (since 2.25.0), so it goes on where it was after the page has been closed.
//
// A phone may close a page it can't see, and a whole match takes 25 minutes. What is kept is everything a running match consists of (BR), but for what its number
// makes again: the island, the kinds and moves, the fields that lead to the circle. Of the island only what has changed is kept: worn and fallen buildings, broken
// furniture, lamps, the Gyms. To go on, brStart builds the same match anew and all of it is put in place of what stands there (kpIn).
//
// The packed form is JSON. An object stands where it is met first, and later mentions of it say its number, counted in the order they are met: '&12'. Things that are
// there anyway go by name: '@r3' the third room (KP_AT). '$u' is undefined, and a text that begins with one of these signs has a ~ before it.
// Someone who adds something to the island that a match changes adds it to kpMap too: node tests/match.js keep fails until then.
const KP_KEY = SITE.id + '.run', KP_EVERY = 3600, KP_WAIT = 7200; // kept every minute, once nobody fights you; after two in any case (it takes a phone a few frames; when the page goes out of sight it is kept as well)
const KP_VAL = [['$u', undefined], ['$n', NaN], ['$i', Infinity], ['$m', -Infinity]], KP_SKIP = { map: 1, hab: 1, touch: 1, ui: 1, uiP: 1, uiHold: 1, dropHold: 1, hudDom: 1, hudDomT: 1, mgr: 1, marks: 1, mkQ: 1, mkJ: 1 }; // (KP_SKIP: made anew, or of the moment: buttons, a finger held down, the open screen; marks: what fights have burnt into the ground, which are pictures and fade anyway)
function kpAt(M) { // everything that is there anyway, and what it is called
  const A = new Map(), put = function (o, n) { if (o && typeof o === 'object' && !A.has(o)) A.set(o, n); }, all = function (L, c) { for (const i in L) put(L[i], '@' + c + i); };
  all(MONS, 'k'); all(MEGA, 'm'); all(PW_REC, 'x'); all(BRM, 'b'); all(MOVES, 'v'); all(BR_CLK, 'c'); all(gyWho(M), 'g'); all(rkTeam(M).who, 'q'); all(CM_WHO, 'h'); all(SG, 's'); put(M, '@M'); all(M.rooms, 'r'); all(M.props, 'p'); all(M.towns, 't');
  M.rooms.forEach(function (R, i) { ['ways', 'furn', 'lamps', 'balls'].forEach(function (k) { if (R[k]) for (let j = 0; j < R[k].length; j++) put(R[k][j], '@R' + i + '.' + k + '.' + j); }); if (R.cave) { put(R.cave, '@C' + i); if (R.cave.trove) put(R.cave.trove, '@T' + i); } });
  return A;
}
function kpNamed(M, s) { // the other way: '@r3' -> the room
  const c = s[1], n = s.slice(2); if (c === 'M') return M; if (c === 'x') return pwRec(Math.floor(n / 18), n % 18); if (c === 'C') return M.rooms[n].cave; if (c === 'T') return M.rooms[n].cave.trove;
  if (c === 'R') { const p = n.split('.'); return M.rooms[p[0]][p[1]][p[2]]; } return { k: MONS, m: MEGA, b: BRM, v: MOVES, c: BR_CLK, g: gyWho(M), q: rkTeam(M).who, h: CM_WHO, s: SG, r: M.rooms, p: M.props, t: M.towns }[c][n];
}
function kpPack(o, A) { // o and all it leads to, as plain JSON. A: kpAt
  const no = new Map();
  const go = function (v) {
    if (typeof v === 'string') return /^[&@$~]/.test(v) ? '~' + v : v; if (typeof v === 'number') return isFinite(v) ? v : isNaN(v) ? '$n' : v > 0 ? '$i' : '$m';
    if (v === null || typeof v === 'boolean') return v; if (typeof v !== 'object') return '$u'; const a = A.get(v); if (a) return a; const n = no.get(v); if (n !== undefined) return '&' + n;
    const P = Object.getPrototypeOf(v), arr = Array.isArray(v), map = v instanceof Map, set = v instanceof Set; if (!arr && !map && !set && P !== null && P.constructor !== Object && P.constructor.name !== 'Object') return '$u'; /* (a picture, a sound: made again when it is wanted) */ no.set(v, no.size);
    if (arr) { const L = new Array(v.length); for (let i = 0; i < v.length; i++) L[i] = go(v[i]); return L; }
    if (map) { const L = []; v.forEach(function (x, k) { L.push([go(k), go(x)]); }); return { $M: L }; } if (set) { const L = []; v.forEach(function (x) { L.push(go(x)); }); return { $S: L }; }
    const O = {}; for (const k in v) O[k] = go(v[k]); return O; };
  return go(o);
}
function kpOpen(j, M) { // and back
  const no = []; const go = function (v) {
    if (typeof v === 'string') { const c = v[0]; if (c === '&') return no[+v.slice(1)]; if (c === '@') return kpNamed(M, v); if (c === '~') return v.slice(1); if (c === '$') return KP_VAL.find(function (q) { return q[0] === v; })[1]; return v; }
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) { const L = []; no.push(L); for (let i = 0; i < v.length; i++) L.push(go(v[i])); return L; }
    if (v.$M) { const m = new Map(); no.push(m); v.$M.forEach(function (e) { const k = go(e[0]); m.set(k, go(e[1])); }); return m; } if (v.$S) { const s = new Set(); no.push(s); v.$S.forEach(function (e) { s.add(go(e)); }); return s; }
    const O = {}; no.push(O); for (const k in v) O[k] = go(v[k]); return O; };
  return go(j);
}
// ----- the island -----
function kpMap(B) { // what the match has changed of it
  const M = B.map; return { p: M.props.reduce(function (L, p, i) { if (p.k === 'bld' && (p.stg || p.gone || p.wear !== undefined)) L.push([i, p.stg || 0, p.gone ? 1 : 0, p.wear === undefined ? null : p.wear, p.wear0 || 0]); return L; }, []),
    f: M.rooms.reduce(function (L, R, i) { (R.furn || []).forEach(function (f, j) { if (f.st || (f.hp0 && f.hp < f.hp0)) L.push([i, j, f.hp, f.st]); }); return L; }, []),
    l: M.rooms.reduce(function (L, R, i) { (R.lamps || []).forEach(function (l, j) { if (l.on) L.push([i, j, l.on]); }); return L; }, []) };
}
function kpMapIn(B, D) {
  const M = B.map; D.p.forEach(function (q) { const p = M.props[q[0]]; if (q[2]) brBldFall(B, p, true); if (q[1]) p.stg = q[1]; if (q[3] !== null) { p.wear = q[3]; p.wear0 = q[4]; } });
  D.f.forEach(function (q) { const f = M.rooms[q[0]].furn[q[1]]; f.hp = q[2]; if (q[3] > 1 && f.st < 2) fuCells(M, f, 0); f.st = q[3]; }); D.l.forEach(function (q) { M.rooms[q[0]].lamps[q[1]].on = q[2]; });
}
// ----- the match -----
function kpMay(B) { return !!B && !RN && !B.prac && !B.ex && !B.nr && !B.du && B.ph === 'play' && B.self.landT !== undefined && B.self.alive && !B.won; } // from your landing until you are out: leaving before that counts nothing anyway
function kpOut(B) { // the match as text: a line about it for the start screen, and then all of it
  const Q = Object.assign({}, B); for (const k in Q) if (KP_SKIP[k] || /^_/.test(k)) delete Q[k]; Q.zone = Object.assign({}, B.zone, { flow: B.zone.flow ? 1 : 0 }); if (B.tips) Q.tips = B.tips.filter(function (T) { return !T.on; }); /* (a hint that waits for something on screen: a function, which can't be kept) */
  if (!B.kpA) B.kpA = kpAt(B.map); const A = B.kpA; delete Q.kpA; return JSON.stringify(kpSay(B)) + '\n' + JSON.stringify({ seed: B.seed, rule: B.rule, D: kpMap(B), B: kpPack(Q, A) });
}
function kpSay(B) { return { v: VERSION, t: brClock(B), n: B.tr.filter(function (t) { return t.alive; }).length, of: B.tr.length, m: B.self.dex, w: B.map.mp, s: B.seed, dr: B.rule.dare || '', p: B.self.party.map(function (P) { return [P.dex, P.lv, P.hp > 0 ? 1 : 0, P.shiny ? 1 : 0]; }) }; }
function kpIn(K) { // K: what kpOut wrote, read. The match has just been built anew (brStart), and becomes the one that was kept
  const B = BR, M = B.map, hab = B.hab, touch = B.touch; kpMapIn(B, K.D); const Q = kpOpen(K.B, M); for (const k in B) delete B[k]; Object.assign(B, Q); B.map = M; B.hab = hab; brMix = twMix(brMixOf(B.seed, mpOf(B.rule.map)), B.seed, B.tw); /* (the day may be over by now: since 2.51.0) */ B.touch = touch; B.ui = []; B.uiP = [];
  M.rooms.forEach(function (R) { R.gy = null; }); B.gyms.forEach(function (G) { G.R.gy = G; }); M.rooms.forEach(function (R) { R.mt = null; }); B.marts.forEach(function (S) { S.R.mt = S; }); B.bTr.forEach(function (b) { beShow(M.props[b.p], beStage(B, b)); });
  B.all.forEach(function (o) { if (o.poke) { scGet(o.poke.dex, 1); brOw(o.poke.dex); } }); const s = B.self; s.party.forEach(function (P) { cryLoad(P.dex); }); if (s.poke) { msndWantMv(s.poke.mv); brMfxWant(s.poke.mv); }
  elSync(B); ruSync(B); B.zone.flow = B.zone.flow ? islFlow(M, B.zone.tcx, B.zone.tcy) : null; /* (once the boulders that are broken are out of the way: since 2.89.0) */ FWM.B = null; fwStep(B); /* (the trees the storm has torn down by now are gone at once, also behind the card that says Welcome back: since 2.61.0) */
  $('battle').classList.toggle('brsky', !!s.sky); bgmStart(B); B.zoom = brZoom(B.zk); kpT = B.t;
}
// ----- when -----
let kpT = 0, kpH, kpFresh = false, kpOn = false, kpLook = false; // when it was last kept, in the match's steps (0: not yet); what the browser holds, in a line (undefined: not looked yet); kpFresh: you chose to start a new one; kpOn: one is being brought back; kpLook: this page has looked before, so one of another version is from a newer page in another tab, and is left alone
function kpKeep(B) { if (!kpMay(B)) return; kpT = B.t; try { localStorage.setItem(KP_KEY, kpOut(B)); kpH = undefined; } catch (e) { } } // (no room left in the browser: then it is not kept, as before 2.25.0)
function kpDrop() { kpH = null; kpT = 0; try { localStorage.removeItem(KP_KEY); } catch (e) { } }
function kpTick(B) { // after each step
  if (RN) return; if (!kpMay(B)) { if (kpT && (!B.self.alive || B.won)) kpDrop(); return; } if (!kpT || kpT > B.t) kpT = B.t; const d = B.t - kpT; if (d >= KP_WAIT || (d >= KP_EVERY && !(B.self.fightT > B.t - 240))) kpKeep(B); }
function kpHead() { // the match you can go on with: { t how long it has gone on, n how many of them (of) are left, m your trainer, p your party }, or null. One from another version can't go on: its parts may have changed (old)
  if (kpH !== undefined) return kpH && !kpH.old ? kpH : null; kpH = null; try { const s = localStorage.getItem(KP_KEY), i = s ? s.indexOf('\n') : 0; if (i > 0) { const h = JSON.parse(s.slice(0, i)); if (h && Array.isArray(h.p) && h.t > 0) { kpH = h; h.old = h.v !== VERSION; if (h.old) { if (kpLook) kpH = null; else localStorage.removeItem(KP_KEY); } } } kpLook = true; } catch (e) { } return kpH && !kpH.old ? kpH : null; }
function kpTxt(h) { return (DA_ID[h.dr] ? DA_ID[h.dr].n + ' \u00b7 ' : '') + (mpOf(h.w).id ? mpOf(h.w).n + ' \u00b7 ' : '') + mmss(Math.floor(h.t / 60)) + ' in \u00b7 ' + h.n + ' of ' + h.of + ' left'; }
function kpNewGo() { if (kpOn) return; kpDrop(); kpFresh = false; } // (a new match takes the place of the one that was kept)
function kpGo() { // go on with it. It waits, paused, until you are ready
  brLaunch(function () { let ok = false; kpOn = true; try { const s = localStorage.getItem(KP_KEY) || '', K = JSON.parse(s.slice(s.indexOf('\n') + 1)); brSeedQ = K.seed; brRuleQ = K.rule; brStart(); kpIn(K); ok = true; } catch (e) { console.error(e); } kpOn = false; kpH = undefined;
    if (ok) { togglePause(); $('paused').firstElementChild.textContent = 'Welcome back'; return; } kpDrop(); if (BR) brQuit(); toast('That match can\u2019t be brought back, sorry.', 'OK'); }, (kpHead() || {}).w); }
function kpAsk(go) { // before another match starts: the one under way ends with that
  const h = kpHead(); if (!h || kpFresh) { go(); return; } $('kpsp').textContent = kpTxt(h) + '. It ends when another one starts.'; $('kpsc').onclick = function () { hideSheet('kpset'); kpGo(); }; $('kpsn').onclick = function () { hideSheet('kpset'); go(); }; openSheet('kpset'); }
function kpLater() { const B = BR; if (!kpMay(B)) return; kpKeep(B); brQuit(); if (!kpHead()) toast('Your browser has no room to keep it, sorry.', 'OK'); }
function kpBind() { // a page that goes out of sight may never come back
  bindSheet('kpset'); const f = function () { if (BR && BR.ex) exKeep(BR); else if (BR) kpKeep(BR); }; document.addEventListener('visibilitychange', function () { if (document.hidden) f(); }); window.addEventListener('pagehide', f); $('later').onclick = kpLater; $('brnew').onclick = function () { kpFresh = true; brgoSub(); $('brgo').focus({ preventScroll: true }); }; }
// ----- how long (since 2.25.0) -----
const KP_LEN = { '': null, mid: { storm: 'mid' }, quick: { at: 'quick' } }; // 25 minutes, 15, or a quick match of about 6: chosen over PLAY and remembered (st.brn)
function brLenPick(k) { st.brn = k; brSeedQ = 0; brRuleQ = null; save(); brgoSub(); } // (in place of a match from a link)
function brGoMain() { // PLAY, or CONTINUE
  if (brSeedQ > 0 || brRuleQ) { kpAsk(function () { brLaunch(); }); return; } // (a match from a link)
  if (kpHead() && !kpFresh) { kpGo(); return; } const r = KP_LEN[st.brn]; brRuleQ = Object.assign({ map: st.mp }, r); brLaunch(); }
function brgoSub() { // the menu button: what it starts, and what it says of it
  const b = $('brgo'), s = b.lastElementChild, link = brSeedQ > 0 || !!brRuleQ, h = !link && !kpFresh ? kpHead() : null, q = st.brn === 'quick', R = q ? st.br.q : st.br, L = st.br.ld;
  b.firstElementChild.textContent = h ? 'CONTINUE' : 'PLAY'; const W = link ? brSeedQ > 0 ? brDayOf(brSeedQ, brRuleQ || {}) ? 'Today\u2019s match' : 'Match ' + brSeedQ % 2147483647 + mpSay((brRuleQ || {}).map) : 'Your rules' : h ? kpTxt(h) : (st.mp === 'any' ? '' : mpNm(st.mp) + ' \u00b7 ') + (L.on && st.br.n ? ldNm(L.n) + ' \u00b7 ' : '') + (R.n ? (R.w ? plur(R.w, 'win') + ' \u00b7 ' : '') + 'best #' + R.best + (L.on ? '' : ' \u00b7 ' + R.n + ' played') : q ? '12 trainers in one circle' : '24 trainers'); s.textContent = ''; W.split(' \u00b7 ').forEach(function (w, i, A) { const m = i < A.length - 1; s.appendChild(el('bdi', '', w + (m ? ' \u00b7' : ''))); if (m) s.appendChild(document.createTextNode(' ')); }); // (a line ends between two of them, never inside Poké Ball 3)
  $('brnew').classList.toggle('hid', !h); $('brlen').classList.toggle('hid', !!h); [].forEach.call($('brlen').children, function (c) { const on = !link && c.dataset.l === (st.brn || ''); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }

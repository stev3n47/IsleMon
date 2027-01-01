'use strict';
// Royale: your photo album (since 2.76.0). Every picture you take in photo mode (photo.js) stays in the game, and there is a list of things to find: a Snorlax asleep, two at play, the storm wall with you before it, a landmark of every island.
// ===== THE LIST =====
// The game knows what is on a picture from the match itself, not from the picture: alSee looks at who and what stands inside the frame as the shutter falls. One star for having it there, one for being near enough, one for having all of it near the middle.
// What you have found is in the save (st.br.al), so a save code brings it along; the pictures themselves stay on this device (IndexedDB), as they are far too big for a code. Where the picture is missing, the album draws the scene from what it knows of it (alScene, albumkit.js).
const AL_G = ['Wild lives', 'Big moments', 'Light and places', 'You and yours', 'Postcards'];
const AL_K = [ // [what, its group, its name, what to look for, the Pokémon of its sketch]
  ['nap', 0, 'Fast asleep', 'A wild Pokémon asleep in the grass', 52], ['snor', 0, 'The big sleeper', 'A Snorlax, asleep. In every second match or so one lies across a road', 143], ['leap', 0, 'Out of the water', 'One leaping out of the sea', 129],
  ['drink', 0, 'A long drink', 'One drinking at the water’s edge', 234], ['play', 0, 'Tag!', 'Two of them chasing each other', 133], ['prowl', 0, 'On the prowl', 'One creeping up on another', 215],
  ['bask', 0, 'Sunbathing', 'One lying in the strong sun', 37], ['baby', 0, 'Stay close', 'A young one with its parent', 115], ['herd', 0, 'The whole family', 'Four or more of one herd', 179],
  ['look', 0, 'Eye to eye', 'One that has stopped to look at you', 163], ['shiny', 0, 'A rare colour', 'A shiny Pokémon, wild or your own', 25],
  ['alpha', 1, 'Red eyes', 'An Alpha Pokémon on its own ground', 130], ['crowd', 1, 'So many!', 'Three or more of an outbreak', 19], ['raid', 1, 'The giant', 'The raid boss, still standing', 249], ['roam', 1, 'There it goes', 'A legend on the run', 245], ['champ', 1, 'The Champion', 'A Champion waiting for a challenger', 149],
  ['rock', 1, 'Caught in the act', 'A villain team at a takeover', 109], ['wall', 1, 'Edge of the storm', 'You, with the storm wall in the picture', 642],
  ['air', 2, 'From up here', 'The island, from the airship', 18], ['cave', 2, 'By this light', 'Your Pokémon lighting up a cave', 4], ['sea', 2, 'Down below', 'You, in one of the valleys under the sea', 370], ['tower', 2, 'Up in the clouds', 'You, on floor 10 or higher of the Battle Tower', 333],
  ['bow', 2, 'After the rain', 'You, under a rainbow', 134], ['rain', 2, 'Soaked', 'You, out in the rain', 60], ['dusk', 2, 'Last light', 'You by the sea. Set Light to Late sun or Sunset', 131], ['snow', 2, 'Cold feet', 'You, up in the snow', 361],
  ['team', 3, 'Say cheese', 'Three of your team. Set Pose to Team', 26], ['ride', 3, 'Hold on tight', 'You, riding a Pokémon', 78], ['power', 3, 'At full power', 'Yours as a Mega, or with its region’s power', 6], ['egg', 3, 'Hello there', 'An egg, just as it hatches', 175], ['fossil', 1, 'Long time no see', 'A tank at work in a field lab', 142],
  ['bite', 3, 'Something’s biting', 'You, with your line in the water', 118], ['camp', 3, 'Round the fire', 'Three or more of them by the fire at your camp', 155]];
const AL_BY = Object.create(null); AL_K.forEach(function (K) { AL_BY[K[0]] = K; });
const AL_HANG = 5, AL_MAX = 60, AL_NEAR = 0.15, AL_NEARS = 0.28; // how many hang at your camp; how many pictures are kept; how much of the picture one has to fill for its second star, and a group
const AL_POST = 'at.'; // a postcard's name in the list: this and the island's
function alPosts() { return MP.map(function (P) { return AL_POST + P.id; }); }
function alMap(k) { return k.indexOf(AL_POST) === 0 ? MP.find(function (P) { return AL_POST + P.id === k; }) || null : null; }
function alIs(k) { return typeof k === 'string' && (!!AL_BY[k] || !!alMap(k)); }
function alName(k) { const P = alMap(k); return P ? 'Postcard from ' + P.n : AL_BY[k] ? AL_BY[k][2] : 'A picture'; }
// ----- what is kept -----
// f: what you have found: { what: [stars, day, island (its place in MP), who, shiny, light, which picture (0: none here)] }, h: what hangs at your camp: [picture, what ('': nothing from the list), island, who, shiny, light, stars], n: how many you have taken
function alNew() { return { f: {}, h: [], n: 0 }; }
function alRead(v, cnt) { const X = alNew(), V = v && typeof v === 'object' && !Array.isArray(v) ? v : {}, F = V.f && typeof V.f === 'object' && !Array.isArray(V.f) ? V.f : {}, m = function (a) { return Math.min(MP.length - 1, cnt(a)); }, who = function (d) { return BYDEX[d] && +d < 1026 ? +d : 0; }, st3 = function (a) { return Math.max(1, Math.min(3, cnt(a))); }, li = function (a) { return Math.min(5, cnt(a)); };
  Object.keys(F).filter(alIs).forEach(function (k) { const a = F[k]; if (Array.isArray(a)) X.f[k] = [st3(a[0]), cnt(a[1]), m(a[2]), who(a[3]), a[4] ? 1 : 0, li(a[5]), alPid(a[6])]; });
  X.h = (Array.isArray(V.h) ? V.h : []).filter(Array.isArray).map(function (a) { return [alPid(a[0]), alIs(a[1]) ? a[1] : '', m(a[2]), who(a[3]), a[4] ? 1 : 0, li(a[5]), alIs(a[1]) ? st3(a[6]) : 0]; }).slice(0, AL_HANG); X.n = cnt(V.n); return X; }
function alPid(v) { return typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 1e14 ? v : 0; }
function alJoined(o) { // what another tab has found (tabs.js), added to what this one has: the better one of each. Its pictures are in the same store, so it is read again
  const F = st.br.al.f; let n = 0; Object.keys(o.f).forEach(function (k) { if (!F[k] || F[k][0] < o.f[k][0]) { F[k] = o.f[k]; n++; } }); if (o.n > st.br.al.n) { st.br.al.n = o.n; st.br.al.h = o.h; n++; } if (!AL.q) AL.P = null; return n > 0; }
function alHas() { const F = st.br.al.f; return AL_K.filter(function (K) { return F[K[0]]; }).length; }
function alCards() { const F = st.br.al.f; return alPosts().filter(function (k) { return F[k]; }).length; }
function alStars() { const F = st.br.al.f; return Object.keys(F).reduce(function (n, k) { return n + F[k][0]; }, 0); }
function alNext() { // what to look for next: something that is still missing, another one each day
  const F = st.br.al.f, L = AL_K.filter(function (K) { return !F[K[0]]; }), E = L.filter(function (K) { return AL_FIRST.indexOf(K[0]) >= 0; }), Q = E.length ? E : L; return Q.length ? Q[brDayNow() % Q.length] : null; }
const AL_FIRST = ['nap', 'look', 'air', 'team', 'ride', 'drink', 'rain', 'dusk']; // these come up in nearly every match: a beginning
// ----- where something is on the picture -----
function alPt(B, x, y) { const a = st.stk && !B.vr ? B.ca || 0 : 0, c = Math.cos(a), s = Math.sin(a), z = B.zoom || 1, dx = x - B.camX, dy = y - B.camY; return [vw / 2 + (c * dx - s * dy) * z, vh / 2 + (s * dx + c * dy) * z]; }
function alTall(P) { const S = brPk(P); return ((S && S.h) || 24) * 1.3 * (P.big || 1); }
function alBox(B, x, y, H, w) { const q = alPt(B, x, y), z = B.zoom || 1; return [q[0] - w * z / 2, q[1] - H * z, q[0] + w * z / 2, q[1]]; } // it stands at (x, y), so high and so wide
function alRate(P, b, many) { // how well box b sits on picture P: 0 not on it, 1 to 3 stars; and what the next one wants
  const w = b[2] - b[0], h = b[3] - b[1], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, u = (cx - P[0]) / P[2], v = (cy - P[1]) / P[3], ix = Math.min(b[2], P[0] + P[2]) - Math.max(b[0], P[0]), iy = Math.min(b[3], P[1] + P[3]) - Math.max(b[1], P[1]);
  if (u < 0.03 || u > 0.97 || v < 0.03 || v > 0.97 || ix <= 0 || iy <= 0 || ix * iy < Math.min(w, P[2]) * Math.min(h, P[3]) * 0.55) return { s: 0, w: '' }; const near = Math.max(w / P[2], h / P[3]) >= (many ? AL_NEARS : AL_NEAR), all = ix * iy > w * h * 0.94, mid = Math.abs(u - 0.5) < 0.2 && Math.abs(v - 0.5) < 0.23 && all;
  return { s: 1 + (near ? 1 : 0) + (mid ? 1 : 0), w: !near ? 'go closer' : mid ? '' : !all && (w > P[2] * 0.85 || h > P[3] * 0.85) ? 'step back a little' : 'put it in the middle' }; }
function alSeen(B, x, y, R) { // can you make it out at all, or is it in the dark, in smoke, or in another room?
  const s = B.self; if ((s.room || null) !== (R || null)) return false; return !R || !R.cave || Math.hypot(x - s.x, y - s.y) < CV_SEE || cvLitAt(B, R, x, y); }
function alSpots(B) { // everything on the list that is about right now: [what, boxes, who, shiny, is it a group]
  const L = [], s = B.self, R = s.room || null, out = !R, P = s.poke && s.poke.hp > 0 ? s.poke : null, Z = B.zone, mon = function (Q) { const h = alTall(Q); return alBox(B, Q.x, Q.y - (Q.z || 0), h, h * 0.9); }, add = function (k, b, d, sh, many) { L.push([k, b, d || 0, sh ? 1 : 0, !!many]); };
  if (B.camp) { alSpotsCamp(B, L, add); return L; }
  const me = []; if (!s.sky) { me.push(alBox(B, s.x, s.y - (s.z || 0), 30, 20)); if (P && !s.ride) me.push(mon(P)); } const mine = function (k) { me.forEach(function (b, i) { add(k, [b], i && P ? P.dex : (P || {}).dex, i && P ? P.shiny : 0); }); }; // (with you in it: you, or your Pokémon, whichever is the better picture)
  const Y = {}, wild = !B.du && !B.lg; if (wild) for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], Q = w.poke; if (!w.alive || Q.hp <= 0 || w.cap || !alSeen(B, Q.x, Q.y, w.room) || brUnseen(B, w)) continue; const b = [mon(Q)], a = function (k) { add(k, b, w.dex, Q.shiny); };
    if (Q.shiny) a('shiny'); if (w.raid) { if (!w.downed) a('raid'); continue; } if (w.roam) { a('roam'); continue; } if (w.ap) { a('alpha'); continue; } if (Q.nap > 0 && !w.cocoon || w.snor && Q.nap > 0) { if (w.dex === 143) a('snor'); a('nap'); } const k = lfOn(w); if (k === LF.LEAP) a('leap'); else if (k === LF.DRINK) a('drink'); else if (k === LF.PLAY || k === LF.FLEE) { if (w.lp && w.lp.o && w.lp.o.poke) add('play', [b[0], mon(w.lp.o.poke)], w.dex, Q.shiny, true); } else if (k === LF.STALK) a('prowl'); else if (k === LF.BASK) a('bask'); else if (k === LF.LOOK) a('look');
    if (w.young && w.group && w.group.alive && !(w.group.room || null) && w.group.poke.hp > 0) add('baby', [b[0], mon(w.group.poke)], w.group.dex, w.group.poke.shiny, true);
    const g = w.ob ? 'ob' : w.group ? 'g' + w.group.hx + ',' + w.group.hy : BR_PACK[w.dex] ? 'g' + w.hx + ',' + w.hy : ''; if (g) (Y[g] || (Y[g] = [])).push([b[0], w]); }
  Object.keys(Y).forEach(function (g) { const E = Y[g], ob = g === 'ob'; if (E.length >= (ob ? 3 : 4)) add(ob ? 'crowd' : 'herd', E.map(function (e) { return e[0]; }), E[0][1].dex, 0, ob ? 3 : 4); });
  if (P && P.shiny && !s.ride) add('shiny', [mon(P)], P.dex, 1); if (P && !s.ride && pwHas(P)) add('power', [mon(P)], P.dex, P.shiny);
  if (s.ride && !s.sky) { const h = alTall(s.ride.P || P || { dex: 78, m: {} }) + 16; add('ride', [alBox(B, s.x, s.y - (s.z || 0), h, h * 0.8)], s.ride.P ? s.ride.P.dex : 0, 0); }
  if (PH && PH.o.pose === 2 && PH.team.length + (P ? 1 : 0) >= 3) add('team', [me[0]].concat(P ? [mon(P)] : [], PH.team.map(function (q) { const h = alTall(q.P); return alBox(B, q.x, q.y, h, h * 0.9); })), P ? P.dex : 0, 0, true);
  if (s.fi && s.fi.s > 1 && out) mine('bite'); if (B.egFx) B.egFx.forEach(function (o) { if (o.ni === s.ni) mine('egg'); }); if (B.fo && out) B.fo.L.forEach(function (L) { if (L.n >= 0 && alSeen(B, L.x, L.y - 40, null)) add('fossil', [alBox(B, L.x, L.y - 28, 84, 50)], B.fo.S[L.n].d, 0); }); if (R && R.cave && !R.sea && P && cvBright(P)) add('cave', [mon(P)], P.dex, P.shiny); if (R && R.sea) mine('sea'); if (B.bt && B.bt.r && B.bt.r.f >= 10) mine('tower'); if (s.sky === 1) add('air', [alBox(B, B.camX, B.camY + 20, 60, 60)], 18, 0);
  if (B.chp && wild && out && cmStands(B)) { const q = cmPlace(B); add('champ', [alBox(B, q.x, q.y, 34, 24)], B.chp.p.dex[0], 0); }
  const K = B.rkt; if (K && K.R && wild && K.st === 'on') K.P.forEach(function (p) { if ((p.R || null) === R && alSeen(B, p.x, p.y, R)) add('rock', [alBox(B, p.x, p.y, 32, 22)], 109, 0); });
  if (!out || s.sky || B.du || B.lg) return L; const M = B.map;
  if (Z.state !== 'off') { const d = Math.hypot(s.x - Z.cx, s.y - Z.cy) || 1, q = alPt(B, Z.cx + (s.x - Z.cx) / d * Z.r, Z.cy + (s.y - Z.cy) / d * Z.r); if (PH || BR === B) { const L0 = PH ? phLay().P : [0, 0, vw, vh]; if (q[0] > L0[0] && q[0] < L0[0] + L0[2] && q[1] > L0[1] && q[1] < L0[1] + L0[3]) mine('wall'); } }
  if (wxNow(B) === 1 && WX.r > 0.3) mine('rain'); if (wxBowOn() > 0.25) mine('bow'); if (rgAt(M, s.x, s.y) === RG.SNOW) mine('snow'); if (alLight() >= 2 && alLight() <= 3 && alSea(M, s.x, s.y)) mine('dusk');
  for (let i = 0; i < M.props.length; i++) { const p = M.props[i]; if (!p.lmk || p.gone || Math.abs(p.x - B.camX) > 900 || Math.abs(p.y - B.camY) > 900) continue; const H = islPropH(p) * (st.stk ? 0.9 : 1), b = alBox(B, p.x, p.y, H, islPropW(p)); add(AL_POST + M.mp, [b], 0, 0); }
  return L; }
function alSpotsCamp(B, L, add) { const F = CP_AT.fire, E = B.camp.L.filter(function (q) { return Math.hypot(q.x - CP_X - F[0], (q.y - CP_Y - F[1]) * 1.3) < 150; }); if (B.camp.vi || E.length < 3) return; add('camp', E.map(function (q) { const h = alTall(q.P) * (q.big / (q.P.big || 1)); return alBox(B, q.x, q.y - q.z, h, h * 0.9); }), E[0].f, E[0].sh, 3); }
function alLight() { return PH ? PH.o.light || (LT.d > 0.9 ? 4 : LT.d > 0.6 ? 3 : LT.d > 0.3 ? 2 : 1) : LT.d > 0.6 ? 3 : LT.d > 0.3 ? 2 : 1; } // what light it is taken in, as photo mode counts them (PH_SUN)
function alSea(M, x, y) { for (let r = 30; r <= 150; r += 30) for (let i = 0; i < 12; i++) if (islTerAt(M, x + islCos(i * 0.5236) * r, y + islSin(i * 0.5236) * r) <= TT.SHAL) return true; return false; }
function alJoin(P, L, n) { // several boxes as one: those that are on the picture, if they are n or more (true: all of them)
  const I = L.filter(function (b) { return alRate(P, b).s > 0; }); if (I.length < (n === true ? L.length : n)) return null; return I.reduce(function (a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }); }
function alSee(B, P) { // what is on picture P ([x, y, w, h], screen px): [{ k: what, s: stars, w: what one more star wants, d: who, sh, b: where }], the best first and what is new before all
  const O = {}; alSpots(B).forEach(function (q) { const b = q[4] ? alJoin(P, q[1], q[4]) : q[1][0]; if (!b) return; const r = alRate(P, b, q[4]); if (!r.s) return; const o = O[q[0]]; if (!o || r.s > o.s) O[q[0]] = { k: q[0], s: r.s, w: r.w, d: q[2], sh: q[3], b: b }; });
  const F = st.br.al.f, up = function (o) { return !F[o.k] ? 2 : o.s > F[o.k][0] ? 1 : 0; }; return Object.keys(O).map(function (k) { return O[k]; }).sort(function (a, b) { return up(b) - up(a) || b.s - a.s; }); }
// ----- a picture is taken -----
function alTake(B, F, c) { // F: what is on it (alSee), c: the picture, on a canvas. It goes into the album, and what is new on it into your list. Gives back what to tell: [{ k, s, n: 2 new, 1 better than before, 0 had it, w }]
  const X = st.br.al, id = alId(), m = Math.max(0, MP.indexOf(mpOf(B.lg ? B.lg.id : B.map.mp))), li = alLight(), day = brDayNow(), say = []; X.n = Math.min(99999, X.n + 1);
  F.forEach(function (o) { const e = X.f[o.k], n = !e ? 2 : o.s > e[0] ? 1 : 0, up = X.h.some(function (h) { return h[0] === id; }); say.push({ k: o.k, s: o.s, n: n, w: o.w }); if (n || !alHere(e[6])) X.f[o.k] = [Math.max(o.s, e ? e[0] : 0), day, m, o.d, o.sh, li, id]; if (n === 2 && !up && X.h.length < AL_HANG) X.h.push([id, o.k, m, o.d, o.sh, li, o.s]); else if (n === 1 && !up) X.h.forEach(function (h) { if (h[1] === o.k) { h[0] = id; h[2] = m; h[3] = o.d; h[4] = o.sh; h[5] = li; h[6] = o.s; } }); });
  const W = phPlace(B); alKeep(c, { i: id, t: W[0], u: W[1] || '', m: m, l: li, d: day, K: F.map(function (o) { return [o.k, o.s]; }), x: F.length ? F[0].d : B.self.poke ? B.self.poke.dex : 0, sh: F.length ? F[0].sh : 0 }); save(); mlSee(); return say; }
let alLast = 0; function alId() { return alLast = Math.max(alLast + 1, Date.now()); } // its number: the moment it was taken
function alHangs(id) { return st.br.al.h.some(function (h) { return h[0] === id; }); }
function alHang(q) { // a picture (as the album has it) onto the line at your camp, or off it again. False: there is no peg left
  const X = st.br.al, i = X.h.findIndex(function (h) { return h[0] === q.i; }); if (i >= 0) { X.h.splice(i, 1); save(); return true; } if (X.h.length >= AL_HANG) return false; const K = q.K.length ? q.K.slice().sort(function (a, b) { return b[1] - a[1]; })[0] : null; X.h.push([q.i, K ? K[0] : '', q.m, q.x, q.sh, q.l, K ? K[1] : 0]); save(); return true; }
function alHung() { const o = viHis(); return o ? o.al : st.br.al.h; } // what hangs on the line: yours, or the friend's whose camp it is
// ===== THE PICTURES =====
const AL = { db: null, P: null, no: false, u: {}, th: {}, q: null }; // the store, once it is open; the pictures, the newest first (null: not read yet); it does not work here; their addresses for the page; the small ones for the camp; who waits for them
function alDb(ok, bad) { if (AL.db) { ok(AL.db); return; } if (AL.no || typeof indexedDB === 'undefined' || !indexedDB) { AL.no = true; bad(); return; } let q; try { q = indexedDB.open('islemon-album', 1); } catch (e) { AL.no = true; bad(); return; }
  q.onupgradeneeded = function () { q.result.createObjectStore('p', { keyPath: 'i' }); }; q.onsuccess = function () { AL.db = q.result; AL.db.onversionchange = function () { AL.db.close(); AL.db = null; }; ok(AL.db); }; q.onerror = function () { AL.no = true; bad(); }; } // (a private window may have no store at all)
function alAll(cb) { // reads them all, once
  if (AL.P) { cb(); return; } if (AL.q) { AL.q.push(cb); return; } AL.q = [cb]; const end = function (L) { const now = AL.P || []; AL.P = now.concat(L.filter(function (o) { return alOk(o) && !now.some(function (p) { return p.i === o.i; }); })).sort(function (a, b) { return b.i - a.i; }); const Q = AL.q; AL.q = null; Q.forEach(function (f) { f(); }); };
  alDb(function (db) { try { const r = db.transaction('p').objectStore('p').getAll(); r.onsuccess = function () { end(r.result || []); }; r.onerror = function () { end([]); }; } catch (e) { end([]); } }, function () { end([]); }); }
function alOk(o) { return !!o && alPid(o.i) > 0 && o.b instanceof Blob && Array.isArray(o.K); }
function alPic(id) { return id && AL.P ? AL.P.find(function (o) { return o.i === id; }) || null : null; }
function alHere(id) { return !!id && (!AL.P || !!alPic(id)); } // is that picture on this device? (not read yet: it is thought to be)
function alUrl(o) { return AL.u[o.i] || (AL.u[o.i] = URL.createObjectURL(o.b)); }
function alWrite(f, cb) { alDb(function (db) { try { const t = db.transaction('p', 'readwrite'); f(t.objectStore('p')); t.oncomplete = function () { if (cb) cb(true); }; t.onerror = t.onabort = function () { if (cb) cb(false); }; } catch (e) { if (cb) cb(false); } }, function () { if (cb) cb(false); }); }
let alKept = null; // a word for the sheet: what came of the last one, once it is known
function alKeep(c, o) { // on a canvas of its own, at most 960 px, as a small file; and room is made for it
  const k = Math.min(1, 960 / Math.max(c.width, c.height)), d = document.createElement('canvas'), end = function (b) { if (!b) { alSaid(false); return; } o.b = b; alAll(function () { AL.P.unshift(o); const old = alSpare(); alWrite(function (S) { S.put(o); old.forEach(function (i) { S.delete(i); }); }, function (ok) { if (!ok) { AL.P = AL.P.filter(function (p) { return p !== o; }); alSaid(false); return; } old.forEach(alGone); alSaid(true); }); }); };
  d.width = Math.max(1, Math.round(c.width * k)); d.height = Math.max(1, Math.round(c.height * k)); const g = d.getContext('2d'); if (!g) return; g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); try { d.toBlob(function (b) { if (b && b.type === 'image/webp') end(b); else d.toBlob(end, 'image/jpeg', 0.92); }, 'image/webp', 0.9); } catch (e) { alSaid(false); } } // (Safari writes no WebP: a JPEG then)
function alSaid(ok) { if (alKept) alKept(ok); }
function alPins() { const X = st.br.al, S = new Set(X.h.map(function (h) { return h[0]; })); Object.keys(X.f).forEach(function (k) { S.add(X.f[k][6]); }); return S; } // the ones that stay whatever comes: the best of everything on the list, and what hangs at your camp
function alSpare() { const n = AL.P.length - AL_MAX, S = alPins(); return n > 0 ? AL.P.slice(1).reverse().filter(function (o) { return !S.has(o.i); }).slice(0, n).map(function (o) { return o.i; }) : []; } // the oldest of the others, when there are too many
function alGone(i) { AL.P = AL.P.filter(function (o) { return o.i !== i; }); if (AL.u[i]) { URL.revokeObjectURL(AL.u[i]); delete AL.u[i]; } delete AL.th[i]; }
function alDrop(i) { // you throw one away. What you found on it stays found
  const X = st.br.al; X.h = X.h.filter(function (h) { return h[0] !== i; }); Object.keys(X.f).forEach(function (k) { if (X.f[k][6] === i) X.f[k][6] = 0; }); save(); alGone(i); alWrite(function (S) { S.delete(i); }); }
// ===== IN A MATCH =====
function alSnore(B) { // (as a match is set up, with random numbers of its own) in about every second one a Snorlax lies asleep across a road, and nobody's steps wake it: only a hit or a ball
  B.snor = 0; if ((B.rule.at && B.rule.at !== 'land' && !exIs(B.rule)) || !B.wk || B.nr || !B.plan || TW_KIND[B.tw] !== undefined /* (since 2.77.1: not on a day when every wild Pokémon is of one type) */ || (RN && !RN.host) || Math.random() < 0.5) return; const M = B.map, N = ISL_N, Z = B.plan.z[0] || { x: ISL_W / 2, y: ISL_W / 2, r: ISL_W / 2 }, road = function (cx, cy) { return M.ter[cy * N + cx] === TT.PATH; };
  for (let k = 0; k < 2600; k++) { const cx = 20 + Math.floor(Math.random() * (N - 40)), cy = 20 + Math.floor(Math.random() * (N - 40)), x = cx * 8 + 4, y = cy * 8 + 4; if (!road(cx, cy) || !road(cx - 1, cy) || !road(cx + 1, cy) || !road(cx, cy - 1) || !islReach(M, x, y) || Math.hypot(x - Z.x, y - Z.y) > Z.r * 0.8) continue;
    if (M.towns.some(function (T) { return Math.hypot(T.x - x, T.y - y) < T.r + 220; }) || B.wilds.some(function (w) { return Math.hypot(w.hx - x, w.hy - y) < 70; })) continue; const w = brWild(B, 143, Math.max(BR_LV0, brWildBand(B)[1]), x, y, false, false); w.cocoon = w.snor = 1; w.poke.nap = 1e9; w.poke.big = 1.3; B.snor = 1; return; } }
const alEye = { B: null, n: 0, at: 0, k: {} }; // (this page's own: nothing of the match depends on it)
function alNudge(B) { // now and then a word, when something from the list is right there before you and you have time for it. At most twice in a match
  const E = alEye, s = B.self; if (E.B !== B) { E.B = B; E.n = 0; E.at = B.t + 900; E.k = {}; } if (B.t < E.at || E.n >= 2 || !phMay(B) || B.du || B.lg || B.camp || B.prac || st.br.n + st.br.q.n + st.br.t.n + st.br.d.n < 1 || s.sky || s.ride || s.fightT > B.t - 300 || s.hp < s.mhp * 0.5) return; E.at = B.t + 90;
  const T = AL_NOW, q = alSee(B, [vw * 0.12, vh * 0.16, vw * 0.76, vh * 0.62]).find(function (o) { return T[o.k] && !st.br.al.f[o.k] && !E.k[o.k]; }); if (!q) return; E.k[q.k] = 1; E.n++; E.at = B.t + 3600; brTip(B, T[q.k] + ' One for your album: pause, then Photo mode', false, 'album', 540); }
const AL_NOW = { snor: 'A Snorlax, fast asleep.', nap: 'Look, it’s asleep.', leap: 'One is leaping out of the water.', play: 'Two of them are playing tag.', baby: 'A young one, with its parent.', herd: 'A whole herd.', crowd: 'So many of them.', alpha: 'Those eyes…', shiny: 'That one has a rare colour.', roam: 'A legend!', bow: 'A rainbow.' };

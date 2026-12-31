'use strict';
// Royale: a short replay of how you were knocked out (since 2.93.0). While you play, the last few seconds round you are written down: who stood where, what was in the air, every blow on you. When you are out it all
// runs backwards for a moment and then once more, drawn by the match's own brRender with a camera that has whoever did it in the picture, slowly at the end. (The looks of it: replaykit.js)
// It only looks. For each picture the match has its places changed for what was written down, and gets them back before anything else runs (krDraw). A match on your own waits meanwhile; one with others goes on behind it.
const KR_LONG = 330, KR_TAIL = 46, KR_FAR = 640, KR_MIN = 50, KR_BACK = 620, KR_HOLD = 1500; // ticks that are kept, and how many after you went; how far round you, in px; the least there must be to show, in ticks; ms it takes to run back, and that the last picture stands
const KR_DEEP = ['act', 'cast', 'cap', 'evo', 'fi', 'grip']; // what changes inside one of them, so that it needs a copy of its own
let KR = null; // { B its match, L what was written down, oldest first, H the blows on you, ko the tick you went (0: you are in it), by who did it, storm, loot what lay about before your bag fell, end: nothing more is written, P: it is on the screen (krPlay) }
function krMay(B) { return !(B.du || B.nr || B.camp || B.lg || B.bt || B.prac || B.ex) && !!B.self && !(RN && RN.wa); }
function krTick(B) { // after every step of the match (brTick)
  if (!KR || KR.B !== B) { KR = null; if (!krMay(B)) return; KR = { B: B, L: [], H: [], ko: 0, by: null, storm: false, loot: null, end: false, P: null }; }
  const K = KR, L = K.L, s = B.self; if (K.end) return; if (s.sky || B.ph !== 'play' || agWait(B) || (B.won && s.alive)) { L.length = K.H.length = 0; return; }
  if (!s.alive && !K.ko) K.ko = B.outT || B.t; if (K.ko && B.t >= K.ko + KR_TAIL) { K.end = true; if (st.kr && krHas(B) && !(RN && RN.over)) krPlay(); return; }
  if (B.t % (K.calm ? 6 : 2) || (FEEL.lite && B.t % 4)) return; K.calm = krCalm(B, s); while (L.length && L[L.length - 1].t >= B.t) L.pop(); /* (online the clock can be set back a little) */ L.push(krShot(B, s)); while (L[0].t < B.t - KR_LONG) L.shift(); while (K.H.length && K.H[0].t < B.t - KR_LONG) K.H.shift(); }
function krCalm(B, s) { if (s.hp < s.mhp || !s.alive || B.t - Math.max(s.fightT || -999, s.pvpT || -999) < 300) return false; for (let i = 0; i < B.others.length; i++) { const o = B.others[i]; if (o.alive && Math.abs(o.x - s.x) < KR_FAR && Math.abs(o.y - s.y) < KR_FAR) return false; } return true; } // nobody about and nothing the matter: a third of the notes will do (they cost a little of every step)
function krHit(B, A, mv, tgt, mon, v, e) { if (tgt.self && KR && KR.B === B && !KR.ko) KR.H.push({ t: B.t, v: v, mv: mv, A: A, mon: mon, e: e, n: 0 }); } // a blow on you or yours (from brHitFx, so on every machine)
function krOut(B, t, src, storm) { if (!t.self || !KR || KR.B !== B) return; KR.ko = B.t; KR.by = src && src !== t ? src : null; KR.storm = !!storm; KR.loot = B.loot.slice(); } // you are out (from brOutSay, before your bag falls)
function krHas(B) { const K = KR; return !!K && K.B === B && K.end && K.ko > 0 && K.L.length > 8 && K.L[0].t <= K.ko - KR_MIN && K.L[K.L.length - 1].t >= K.ko; } // is there one to show?
function krOn(B) { return !!KR && !!KR.P && KR.B === B; }
// ----- writing it down -----
function krCopy(o) { const c = { ...o }; for (let i = 0; i < KR_DEEP.length; i++) { const v = c[KR_DEEP[i]]; if (v && typeof v === 'object') c[KR_DEEP[i]] = { ...v }; } return c; } // (twice as fast as Object.assign)
function krOne(o) { return { ...o }; }
function krFeel(o) { const s = FEEL.m.get(o); return s ? [s.sq, s.jx, s.jy, s.jt, s.pp, s.hl] : null; } // how squashed it is just now, and what its health bar has yet to lose
function krAll(L) { return L.map(krOne); }
function krShot(B, s) { // E: everybody near you, six to each: who, how they are, how they give; and the same for their Pokémon
  const x = s.x, y = s.y, E = [], R = s.room || null, near = function (o) { return Math.abs(o.x - x) < KR_FAR && Math.abs(o.y - y) < KR_FAR; };
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], P = o.poke; if ((o.room || null) !== R || (!near(o) && !(P && near(P))) || (!o.wild && !o.of && !o.alive && o.elimT <= 0)) continue; E.push(o, krCopy(o), krFeel(o), P || null, P ? krCopy(P) : null, P ? krFeel(P) : null); }
  return { t: B.t, cx: B.camX, cy: B.camY, zk: B.zk, sh: B.shake, hp: s.alive ? s.hp / s.mhp : 0, Z: Object.assign({}, B.zone), E: E, pr: B.proj.slice(), pc: krAll(B.proj), br: B.balls.slice(), bc: krAll(B.balls), gz: krAll(B.gz), fn: krAll(B.fns), fx: krAll(B.fx), tx: krAll(B.txt), v: krAll(vfx), p: FEEL.lite ? [] : krAll(parts), d: krAll(dfx), k: krAll(akFx), g: krAll(GS), ok: false }; }
// ----- putting it back -----
// Each of them has one stand-in for the whole replay, so whatever goes by who it is (springs, tags) holds. krLink: in one picture's notes, whoever is named is the stand-in.
function krLink(P, F) { if (F.ok) return; F.ok = true; const M = P.M, one = function (c) { for (const k in c) { const v = c[k]; if (v && typeof v === 'object' && M.has(v)) c[k] = M.get(v); } }, deep = function (c) { one(c); for (let i = 0; i < KR_DEEP.length; i++) { const v = c[KR_DEEP[i]]; if (v && typeof v === 'object' && v !== M.get(v)) one(v); } };
  F.ix = new Map(); for (let i = 0; i < F.E.length; i += 6) { F.ix.set(F.E[i], i); deep(F.E[i + 1]); if (F.E[i + 4]) deep(F.E[i + 4]); } [F.pc, F.bc, F.gz, F.fn, F.fx, F.k].forEach(function (L) { L.forEach(one); }); }
function krWear(q, c, f) { for (const k in q) if (!(k in c)) delete q[k]; Object.assign(q, c); if (f) { const s = feelOf(q); s.sq = f[0]; s.jx = f[1]; s.jy = f[2]; s.jt = f[3]; s.pp = f[4]; s.hl = f[5]; } }
function krMix(q, a, b, k) { if (!b || Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > 60) return; q.x = a.x + (b.x - a.x) * k; q.y = a.y + (b.y - a.y) * k; if (a.z !== undefined && b.z !== undefined) q.z = a.z + (b.z - a.z) * k; } // part of the way to where they are in the next one (not when they were put somewhere else)
function krPose(K, P) { // everybody as they were at P.t: who is there
  const L = K.L; let i = P.i; if (!(i >= 0) || i >= L.length) i = 0; while (i < L.length - 1 && L[i + 1].t <= P.t) i++; while (i > 0 && L[i].t > P.t) i--; P.i = i; const F = L[i], G = L[Math.min(L.length - 1, i + 1)], k = G === F ? 0 : clamp((P.t - F.t) / (G.t - F.t), 0, 1); krLink(P, F); krLink(P, G); const all = [];
  for (let j = 0; j < F.E.length; j += 6) { const q = P.M.get(F.E[j]), n = G.ix.get(F.E[j]); krWear(q, F.E[j + 1], F.E[j + 2]); krMix(q, F.E[j + 1], n === undefined ? null : G.E[n + 1], k); q.poke = null; all.push(q);
    if (F.E[j + 3]) { const m = P.M.get(F.E[j + 3]); krWear(m, F.E[j + 4], F.E[j + 5]); if (n !== undefined && G.E[n + 3] === F.E[j + 3]) { krMix(m, F.E[j + 4], G.E[n + 4], k); const a = m.act, b = G.E[n + 4].act; if (a && b && a.k === 'beam' && b.k === 'beam') { m.act = Object.assign({}, a, { ex: a.ex + (b.ex - a.ex) * k, ey: a.ey + (b.ey - a.ey) * k }); } } q.poke = m; } }
  const fly = function (R, C, S, D) { return C.map(function (c, j) { const q = Object.assign({}, c), n = S.indexOf(R[j]); krMix(q, c, n < 0 ? null : D[n], k); return q; }); };
  return { F: F, all: all, pr: fly(F.pr, F.pc, G.pr, G.pc), bl: fly(F.br, F.bc, G.br, G.bc) }; }
function krFill(A, L) { A.length = 0; for (let i = 0; i < L.length; i++) A.push(L[i]); }
function krDraw(B, dt) { // one picture of it, in place of the match's own
  const K = KR, P = K.P; krClock(K, P, dt); if (!K.P) { brRender(B); return; } const Q = krPose(K, P), F = Q.F, me = P.M.get(B.self), was = Object.assign({}, B), w = [vfx, parts, lights, lightsNext, PFX, EFK, dfx.slice(), akFx.slice(), GS.slice(), dT0, dT1], cp = function (o) { return Object.assign({}, o); };
  try { me.self = true; Object.assign(B, { t: Math.floor(P.t), all: Q.all, self: me, proj: Q.pr, balls: Q.bl, gz: F.gz, fns: F.fn, fx: F.fx, txt: F.tx.map(cp), zone: F.Z, shake: F.sh * 0.5, loot: P.t < K.ko && K.loot ? K.loot : B.loot, ui: [], uiP: [], cov: [], covP: [], won: false, wonSelf: false, fm: null, outT: 0, specOn: false, spec: null, mgr: null, learn: [], wp: null, birds: [], _sy: undefined, outCls: !me.alive, bN: -1, mntN: null, ukGo: true });
    vfx = F.v.map(cp); parts = F.p.map(cp); lights = P.l0 || []; lightsNext = P.l1 || []; PFX = EFK = null; krFill(dfx, F.d.map(cp)); krFill(akFx, F.k.map(cp)); krFill(GS, F.g.map(cp)); krLook(K, P, B, me, dt); brRender(B); P.l0 = lights; P.l1 = lightsNext; } // (the shared effects count down as they are drawn: they get copies)
  catch (x) { brOops(x); P.bad = true; } // (a fault in it costs the replay, not the match)
  finally { for (const k in B) if (!(k in was)) delete B[k]; Object.assign(B, was); vfx = w[0]; parts = w[1]; lights = w[2]; lightsNext = w[3]; PFX = w[4]; EFK = w[5]; krFill(dfx, w[6]); krFill(akFx, w[7]); krFill(GS, w[8]); dT0 = w[9]; dT1 = w[10]; } if (P.bad) { krStop(); return; }
  B.ui.length = 0; B.uiP = []; B.ui.push({ x: 0, y: 0, w: vw, h: vh, f: krSkip, ox: 0, oy: 0 }); } // (a tap anywhere goes on to the result)
// ----- its clock -----
function krPlay() { // from its end back to where it began, and then once more
  const K = KR, B = K && K.B; if (!B || BR !== B || K.P || !krHas(B)) return; const L = K.L, M = new Map(), Z = L[L.length - 1], h = K.H.find(function (q) { return q.t > K.ko - 280; }), hp = [];
  L.forEach(function (F) { for (let i = 0; i < F.E.length; i += 6) { if (!M.has(F.E[i])) M.set(F.E[i], {}); if (F.E[i + 3] && !M.has(F.E[i + 3])) M.set(F.E[i + 3], {}); } hp.push([F.t, F.hp]); }); if (!M.has(B.self)) return; if (B.mgr) brMgrClose(B);
  const t0 = clamp(h ? h.t - 55 : K.ko - 200, L[0].t, K.ko - Math.min(130, K.ko - L[0].t)); K.H.forEach(function (q) { q.n = 0; }); // (it begins a second before the first of the blows that did it, if that isn't too long ago)
  K.P = { M: M, t0: t0, t1: Z.t, t: Z.t, i: L.length - 1, ph: RMQ.matches ? 'go' : 'back', ms: 0, all: 0, v: 1, x: Z.cx, y: Z.cy, z: 0, hp: hp, W: krWhat(K), l0: null, l1: null }; if (RMQ.matches) { K.P.t = t0; K.P.x = L[0].cx; K.P.y = L[0].cy; } brAimReset(); krSnd(0); }
function krStop() { if (!KR || !KR.P) return; KR.P = null; brStkT = -1e9; pfTap = performance.now(); }
function krSkip() { if (KR && KR.P && KR.P.all > 700) krStop(); } // (not by a key you were still hammering as you went down)
function krClock(K, P, dt) { dt = paused ? 0 : Math.min(dt, 60); P.ms += dt; P.all += dt; if (BR !== K.B || (RN && RN.over)) { krStop(); return; }
  if (P.ph === 'back') { const k = clamp(P.ms / KR_BACK, 0, 1), e = k * k * (3 - 2 * k); P.t = P.t1 + (P.t0 - P.t1) * e; if (k >= 1) { P.ph = 'go'; P.ms = 0; } return; }
  if (P.ph === 'go') { const d = P.t - K.ko, v = d < -26 ? 1 : d < 3 ? 0.3 : 0.55; P.v += (v - P.v) * (1 - Math.exp(-dt / 80)); P.t += dt / TICK * P.v; K.H.forEach(function (h) { if (!h.n && h.t <= P.t && h.t > P.t0) { h.n = 1; krSnd(h.t >= K.ko - 1 ? 2 : 1, h); } }); if (P.t >= P.t1) { P.t = P.t1; P.ph = 'hold'; P.ms = 0; } return; }
  if (P.ms > KR_HOLD) krStop(); }
// ----- its camera: you and whoever did it, both in the picture -----
function krFoe(K, P) { const by = K.by, q = by && P.M.get(by); if (!q || K.L[P.i].ix === undefined || !K.L[P.i].ix.has(by)) return null; return q; } // their stand-in, if they are near enough to be in it just now
function krLook(K, P, B, me, dt) {
  const q = krFoe(K, P), o = q && (q.poke && q.poke.hp > 0 ? q.poke : q), a = st.stk && !me.room ? B.ca || 0 : 0, c = Math.cos(a), n = Math.sin(a), dx = o ? o.x - me.x : 0, dy = o ? o.y - me.y : 0, sx = c * dx - n * dy, sy = n * dx + c * dy, b1 = brZoom(1), u = 2 * pfDpr(), L = krBars(), late = P.t > K.ko - 26, rm = me.room || null;
  let z = Math.min(vw / (Math.abs(sx) + 190), (vh - L.t - L.b) / (Math.abs(sy) + 150)) * (late ? 1.12 : 1); z = clamp(z, b1 * 0.72, b1 * 1.7); z = Math.max(1, Math.round(z * u)) / u; const k = P.ph === 'back' ? 1 : 1 - Math.exp(-dt / 260); if (!P.z) P.z = brZoom(B.zk || 1); P.z += (z - P.z) * (P.ph === 'back' ? 1 - Math.exp(-dt / 200) : 1 - Math.exp(-dt / 420)); if (Math.abs(P.z - z) < 0.01) P.z = z; // (it comes to rest where a pixel is a whole number of the screen's)
  const w = late ? 0.42 : 0.5, up = (L.b - L.t) / 2 / P.z; let x = me.x + dx * w, y = me.y - 12 + dy * w; if (rm) { B.zoom = P.z; const r = brRoomCam(B, rm, x, y); x = r.x; y = r.y; } else { x += n * up; y += c * up; const hw = vw / 2 / P.z, hh = vh / 2 / P.z; x = clamp(x, Math.min(hw, ISL_W / 2), Math.max(ISL_W - hw, ISL_W / 2)); y = clamp(y, Math.min(hh, ISL_W / 2), Math.max(ISL_W - hh, ISL_W / 2)); }
  P.x += (x - P.x) * k; P.y += (y - P.y) * k; B.camX = P.x; B.camY = P.y; B.zk = P.z / b1; }

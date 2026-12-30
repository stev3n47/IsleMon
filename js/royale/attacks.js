'use strict';
// Royale: the moves as Pokémon Mystery Dungeon draws them: jaws for Bite, a ring of leaves for Leaf Storm, a bolt for Thunder.
// ===== AUTHENTIC ATTACKS (since 2.80.0; looks only) =====
// The Pokémon are Mystery Dungeon's own sprites, and so are their moves' effects. js/core/movefx.js has played them for long, but a third of the
// moves borrowed another's, a beam was its pieces in a row, every piece was drawn a third larger than a pixel, and what the game paints itself
// was mixed in: balls of light, rings, glows, trails of sparks. This is the island's own way with them, from Pokémon Arena 1.137.0: each move has
// its own art (js/royale/attackart.js), in the same whole pixels as the Pokémon; what gathers as a move is readied, what a charge leaves behind
// it, a guard, a boost, a status and a beam are the games' own pictures too. Only the ground is ours: marks, dust, cracks, burns.
// The files are loaded and kept by js/core/movefx.js (mfxImg). Where one isn't in yet the drawn effect plays, so nothing is ever missing, and
// MOVE ART: CLASSIC turns all of it off. Nothing here changes a match, and nothing here draws a match's random numbers (akR has its own).
const AK_SC = 1.3; // world px to a pixel of the art, before it is made a whole number of screen pixels (as big as the Pokémon's own)
const AKN = {}, AKM = {}, AKI = {}; // a file's number by name; a move's parts by name; a move by name (the island's own ones too)
AK_MORE.split('|').forEach(function (s) { const q = s.split(':'); MFX_F.push({ n: q[0], b: q[1] === 'b', v: q[2].split(',').map(Number) }); }); MFX_F.forEach(function (F, i) { AKN[F.n] = i; });
let akS = 1; function akR() { akS = akS * 16807 % 2147483647; return (akS - 1) / 2147483646; }
// An effect: { f: its file, ft: ticks a frame, s, n: first frame and how many, d: a facing it keeps, u: behind the Pokémon, h: how high, v: how fast it rises (art pixels, a tick), k: how many times as big }
function akEff(s) {
  const q = s.split('/'), f = AKN[q[0]], F = MFX_F[f], n = F.b ? F.v[0] : F.v[3], E = { f: f, ft: +q[1], s: 0, n: n, d: -1, u: false, h: 0, v: 0, k: 1 };
  for (let i = 2; i < q.length; i++) { const c = q[i][0], v = +q[i].slice(1); if (c === 'd') E.d = v; else if (c === 'u') E.u = true; else if (c === 'h') E.h = v; else if (c === 'v') E.v = v / 60; else if (c === 'x') E.k = v; else { const r = q[i].split('-'); E.s = Math.min(+r[0], n - 1); E.n = Math.max(1, Math.min(+r[1], n - 1) - E.s + 1); } }
  return E; }
function akRow(s) { const o = {}; s.split('; ').forEach(function (r) { o[r[0]] = r.slice(2).split(', ').map(akEff); }); return o; }
function akOld(L) { return L.map(function (a) { const F = MFX_F[a[0]], n = F.b ? F.v[0] : F.v[3], s = a[2] >= 0 ? Math.min(a[2], n - 1) : 0, e = a[3] >= 0 ? Math.min(a[3], n - 1) : n - 1; return { f: a[0], ft: Math.max(1, a[1]), s: s, n: Math.max(1, e - s + 1), d: a[4] === undefined ? -1 : a[4], u: !!a[5], h: 0, v: 0, k: 1 }; }); } // as js/core/movefx.js writes it
AK_MOVES.trim().split('\n').forEach(function (l) { const k = l.indexOf(': '); AKM[l.slice(0, k)] = akRow(l.slice(k + 2)); });
BRM.forEach(function (m) { if (!m) return; AKI[m.n] = m; const M = MFX[m.n]; if (AKM[m.n] || !M) return; const R = AKM[m.n] = {}; for (const r in M) if (M[r]) R[r] = akOld(M[r]); });
const AKB = AK_TYPES.trim().split('\n').map(function (l) { return akRow(l.slice(l.indexOf(': ') + 2)); }); // by type
const AK_HIT = akEff('Hit_Neutral/4/1-9'), AK_SUP = akEff('Hit_Super_Effective/4/1-4'), AK_TICK = akEff('Hit_Neutral/3/1-9'); // the spark of any blow, of a super effective one, and of each tick of a beam (without the ball of light it begins with: on a Pokémon that flashes white it looked like an eye)
const AK_INKS = { White: 0, Pink: T_PSY, Blue: T_WATER, Green: T_GRASS, Purple: T_DRAGON, Red: T_FIRE, Yellow: T_ELEC, Brown: T_GROUND, Black: T_DARK, 2: T_WATER, Beam: T_ELEC }, AK_SELF = { heal: 1, guard: 1, haste: 1, power: 1 }, AK_DIG = [akEff('Puff_Purple/3'), akEff('Brine_Splashes/2/10-20'), akEff('Rock_Climb_Piece/3')];
function akTypes(a, b, L) { return L.split(' ').map(function (c) { return akEff(a + c + b); }); }
const AK_GATHER = akTypes('Circle_Small_', '_In/2', 'White Yellow White Purple Yellow Yellow Green Purple White Yellow Blue Green Yellow Pink Blue Purple Purple Pink'), AK_PUFF = akTypes('Puff_', '/2', 'White Red White Purple Brown Brown Green Black White Red Blue Green Yellow Pink Blue Purple Black Pink'); // by type: what gathers as a move is readied, and the puff of a shot with no burst of its own, a charge, the edge of a blast
const AK_SHADE = 'White Red White Purple Yellow Yellow Green Purple White Red Blue Green Yellow Pink Blue Purple Purple Pink', AK_LINE = akTypes('Stat_', '_Line/2/d4', AK_SHADE), AK_HOOP = akTypes('Stat_', '_Ring/3/u', AK_SHADE); // by type: the light that rises round whoever's power does, and the ring at its feet
const AK_GLINT = akEff('Thief_Hit_Light/2'), AK_STARS = akEff('Flash_Cannon_Sparkle_Gather/3'), AK_DOME = akEff('Protect/5'), AK_MEND = akEff('Synthesis_Sparkle/3'); // a glint as a blow is drawn back; stars drawn in to a big charge; a guard; what a seed saps, on its way
const AK_ILL = [null, ['Spark/3', 26], ['Sleep_Z/20/h14/v18', 34], ['Ice_Shard_Hit_Sparkle/3', 22], ['Ember/3/1-8', 11], ['Bubbles_Purple/4/v22', 13]].map(function (q) { return q && { E: akEff(q[0]), gap: q[1] }; }); // by status (STAT): what it shows, and how often
const AK_RISE = { heal: T_GRASS, power: T_FIRE, haste: T_ELEC, guard: T_WATER }; // whose colour rises round it: green, red, yellow, blue, as in the games
const AK_COL = akTypes('', '/3', 'Column_White Column_Blue Column_White Column_Purple Column_Brown Column_Brown Column_Green Column_Purple Column_White Column_Red Column_Blue Column_Green Column_Yellow Column_Pink Beam_2 Column_Purple Column_Black Beam_Pink'); // by type: the beam of a move with no sheet of its own
function akFew() { return RMQ.matches || FEEL.lite ? 0.6 : 1; } // (fewer pieces with the device set to reduce motion, and on a phone that is short of breath)
function akIn(L) { if (!L) return false; let ok = true; for (let i = 0; i < L.length; i++) if (!mfxImg(L[i].f)) ok = false; return ok; } // all of it is here (what isn't is asked for)
function akAsk(L) { if (L) L.forEach(function (E) { mfxImg(E.f); }); }

// ----- which effect a move plays for each part -----
const AK_FAM = { shot: 's', multi: 's', hex: 's', beam: 'b', cone: 'c', nova: 'n', air: 'n', leap: 'n', burrow: 'n' }, akLent = {}, akParts = {};
const AK_OWN = { Bonemerang: 1, 'Bone Rush': 1, Electroweb: 1, Snarl: 1, Uproar: 1, 'Struggle Bug': 1, 'Razor Wind': 1, 'Alluring Voice': 1, 'Secret Power': 1, Barrage: 1 }; // too much their own move's to lend (a bone, a web, notes)
function akBmOf(mv) { const M = AKM[mv.n]; return (M && M.b || [AK_COL[mv.t]])[0]; }
function akInk(mv) { if (mv.k !== 'beam') return mv.t; const n = MFX_F[akBmOf(mv).f].n, k = n.slice(n.lastIndexOf('_') + 1); return k in AK_INKS ? AK_INKS[k] : mv.t; } // whose colours a move's light and puffs are in, by type: a beam's are those of its own sheet
function akWide(L) { let w = 0; for (let i = 0; i < L.length; i++) w = Math.max(w, MFX_F[L[i].f].b ? 32 : MFX_F[L[i].f].v[0]); return w; } // in art pixels
function akLend(ty, fam, parts, most) { // art of the same type from another move of the kind, for a move with none for that part; no wider than most
  const key = ty + fam + parts; if (key in akLent) return akLent[key]; let R = null;
  for (let j = 0; j < parts.length && !R; j++) for (let i = 0; i < MOVES.length && !R; i++) { const m = MOVES[i], M = m && AKM[m.n]; if (M && m.t === ty && !AK_OWN[m.n] && fam.indexOf(AK_FAM[m.k] || '-') >= 0 && M[parts[j]] && akWide(M[parts[j]]) <= most) R = M[parts[j]]; }
  return akLent[key] = R; }
// Everything move mv can play, by part, worked out once: its own, then what it borrows. fly: a shot; run: along a beam; pour: out of a
// spray (thrown, or set down all over it); fill: all over a blast. k: the kind it is used as, when that isn't its own (a raid's attack goes off as a blast).
function akOf(mv, k) {
  const M = AKM[mv.n], key = mv.n + '|' + (k = k || mv.k); let P = akParts[key]; if (P !== undefined) return P; if (!M) return akParts[key] = null;
  P = Object.assign({}, M); const f = AK_FAM[k], slim = function (L, w) { return L && akWide(L) <= w ? L : null; };
  if (f === 's' && !P.x && !P.h && !P.z) P.x = [AK_PUFF[mv.t]];
  if (f === 's') P.fly = M.t || slim(M.s, 48) || slim(M.a, 40) || akLend(mv.t, 's', 'ts', 48) || M.a;
  if (f === 'b') P.run = slim(M.s, 64) || M.t || slim(M.a, 72) || (M.b ? null : akLend(mv.t, 'b', 'st', 64) || akLend(mv.t, 's', 'ts', 48)); // (one with a sheet of its own can do without)
  if (k === 'dash' && P.a && !P.k && !P.h && !P.x) P.h = P.a;
  if (f === 'c') { P.pour = M.s || M.t; P.thrown = !!P.pour; P.pour = P.pour || M.a || M.h || akLend(mv.t, 'cn', 'sa', 80); if (!P.pour) { P.pour = AKB[mv.t].s; P.thrown = true; } if (akWide(P.pour) < 24 || /^(Wave_Circle|Bubble)/.test(MFX_F[P.pour[0].f].n)) P.thrown = true; } // (small things are thrown, however it has them; so are bubbles and rings of sound)
  if (f === 'n') P.fill = M.a || (M.x || M.z || M.k ? null : slim(M.s, 96) || M.h || akLend(mv.t, 'cn', 'a', 80) || AKB[mv.t].x);
  delete P.b; return akParts[key] = P; }
function akNeed(mv, k) { // asks for all of mv's, before it is wanted
  const P = akOf(mv, k); if (!P) return; for (const r in P) if (Array.isArray(P[r])) akAsk(P[r]); k = mv.k; akAsk([AK_HIT, AK_SUP, AK_PUFF[mv.t], AK_PUFF[akInk(mv)]]);
  if (AK_FAM[k]) akAsk([AK_GATHER[akInk(mv)]]); if (k === 'beam') akAsk([akBmOf(mv)]); if (k === 'dash' || k === 'roll') akAsk(AKB[mv.t].h); if (AK_SELF[k]) akAsk([AK_LINE[AK_RISE[k]], AK_HOOP[AK_RISE[k]]]); else if (!AK_FAM[k] || k === 'leap' || k === 'air') akAsk([AK_GLINT]); if (k === 'guard') akAsk([AK_DOME]); if (mv.chg) akAsk([AK_STARS, AK_LINE[mv.t], AK_HOOP[mv.t]]); }
function akWant(ids) { if (mfxOn()) ids.forEach(function (i) { const m = BRM[i]; if (m) akNeed(m); }); }
const akMet = new WeakSet(); function akMeet(P) { if (!P.mv || akMet.has(P)) return; akMet.add(P); const c = navigator.connection; if (!(c && c.saveData)) akWant(P.mv); } // one that is about to fight you: its attacks are in before the first of them (not for a visitor who saves data)

// ----- playing them -----
// One playing: { E, x, y (on the ground), up (world px off it), a: the way it faces, t0, L: how long, o: whom it stays on, run: only while it
// charges, vx, vy, col: a bolt, arc: how high it is thrown, fl: mirrored, u: behind the Pokémon }
// akNow: what is drawn this frame alone (akPut). akBeams: the beams of this frame.
const akFx = [], akNow = [], akBeams = [], akGap = new WeakMap(); let akK = AK_SC, akB = null; // akK: world px to a pixel of the art just now; akB: the match they belong to
function akStop() { akFx.length = akNow.length = akBeams.length = 0; }
// Play effect E at (x, y). o: late (ticks before it starts), up, o, run, vx, vy, L, col, arc, fl. False if its file isn't in.
function akAdd(E, x, y, a, o) {
  if (!mfxImg(E.f)) return false; if (akFx.length >= (FEEL.lite ? 90 : 190)) return true; o = o || {}; const n = E.n * E.ft; // (a still is held for 24 ticks, and one of a few frames goes round for 10 at least, as the games hold them)
  akFx.push({ E: E, x: x, y: y, up: o.up === undefined ? 10 : o.up, a: a || 0, t0: BR.t + (o.late || 0), L: o.L || (n >= 10 ? n : E.n === 1 ? 24 : n * Math.ceil(10 / n)), o: o.o || null, run: !!o.run, vx: o.vx || 0, vy: o.vy || 0, col: !!o.col, arc: o.arc || 0, fl: !!o.fl, u: o.u === undefined ? E.u : o.u }); return true; }
function akPlay(L, x, y, a, o) { let ok = false; if (L) for (let i = 0; i < L.length; i++) ok = akAdd(L[i], x, y, a, o) || ok; return ok; }
function akPut(E, fr, x, y, up, a, al) { akNow.push({ E: E, fr: fr, x: x, y: y, up: up, a: a, al: al || 1 }); } // one frame of it for this picture alone, over the Pokémon
function akNext(L, i) { return L.length > 1 && akWide(L) <= 24 ? [L[i % L.length]] : L; } // small pieces come one kind, then the next; big ones are the back and the front of one thing
function akLong(L) { let n = 0; if (L) for (let i = 0; i < L.length; i++) n = Math.max(n, L[i].n * L[i].ft); return n; }
function akOnce(o, k, gap) { let G = akGap.get(o); if (!G) akGap.set(o, G = {}); const t = BR.t; if (G[k] > t && G[k] - t <= gap) return false; G[k] = t + gap; return true; } // for o, not again for so many ticks
// Those behind the Pokémon (under), or those over them, beams first. (Drawn on the screen itself, in the Pokémon's own pixels. V: the turned view, see dfxV.)
function akDraw(under) {
  if (!mfxOn() || akB !== BR) { akStop(); akB = BR; if (!mfxOn()) return; } if (!akFx.length && !akNow.length && !akBeams.length) return; const T = BR.t, V = dfxV; ctx.save(); akK = pxSc(AK_SC); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; let j = 0;
  if (!under) { for (let i = 0; i < akBeams.length; i++) akBmLay(akBeams[i], V); akBeams.length = 0; }
  for (let i = 0; i < akFx.length; i++) { const e = akFx[i], q = T - e.t0; if (q >= e.L || q < -200 || !akStay(e)) continue; akFx[j++] = e; if (e.u === under && q >= 0) akItem(e, q, V); }
  akFx.length = j; if (!under) { for (let i = 0; i < akNow.length; i++) { const e = akNow[i]; if (V) V.up(e.x, e.y, 0); ctx.globalAlpha = e.al; const K = akK; akK = K * e.E.k; akBlit(ctx, e.E.f, e.fr, e.x, e.y - e.up, e.a + (V ? V.a : 0), e.E.d); akK = K; } akNow.length = 0; } ctx.restore(); }
function akStay(e) { const P = e.o; if (!P) return true; if (e.run && !(P.act && (P.act.k === 'dash' || P.act.k === 'roll'))) return false; if (P.hp > 0) { e.x = P.x; e.y = P.y; e.z = P.z || 0; } return true; } // (where whoever it is on fell, it goes on to its end)
function akItem(e, q, V) {
  const E = e.E, x = e.x + e.vx * q, y = e.y + e.vy * q, up = e.up + (e.z || 0) + (E.h + E.v * q + (e.arc ? e.arc * 4 * q / e.L * (1 - q / e.L) : 0)) * akK, f = E.s + Math.floor(q / E.ft) % E.n; if (!brNear(BR, x, y)) return; if (V) V.up(x, y, 0);
  const K = akK; akK = K * E.k; if (e.col) akBolt(E.f, f, x, y - up); else akBlit(ctx, E.f, f, x, y - up, e.a + (V ? V.a : 0), E.d, e.fl); akK = K; }
function akDir(a) { return ((Math.round((a - 1.5708) / 0.7854) % 8) + 8) % 8; } // an angle as the games' eight facings: 0 down, then clockwise
// How a sheet is turned to face a, by its kind: drawn once (0), drawn downwards and turned (1), down and down-left (2), five facings with the rest mirrored
// (3), all eight (4), or one mirrored (5). [its row, how far round in sixteenths, mirrored]
function akFace(k, a, d) {
  if (d >= 0) a = 1.5708 + d * 0.7854; const q = akDir(a); let row = 0, r = 0, m = false;
  if (k === 1) r = a - 1.5708; else if (k === 2) { row = q & 1; r = a - 1.5708 - row * 0.7854; } else if (k === 3) { row = q <= 4 ? q : 8 - q; m = q > 4; } else if (k === 4) row = q; else if (k === 5) m = q > 4;
  return [row, ((Math.round(r / 0.3927) % 16) + 16) % 16, m]; }
// One frame about (x, y), facing a as its sheet has it. Turned in sixteenths, pixel by pixel, so it keeps to the grid.
function akBlit(g, f, fr, x, y, a, d, fl) {
  const im = mfxImg(f); if (!im) return; const v = MFX_F[f].v, w = v[0], h = v[1], K = akK, F = akFace(v[2], a, d), row = F[0], n = F[1], m = fl ? !F[2] : F[2], zd = PV.z * dpr;
  const X = Math.round(x * zd) / zd, Y = Math.round(y * zd) / zd, c = n ? akTurned(f, im, fr, row, w, h, n) : im, W = n ? c.width : w, H = n ? c.height : h, sx = n ? 0 : fr * w, sy = n ? 0 : row * h;
  if (!m) { g.drawImage(c, sx, sy, W, H, X - (W >> 1) * K, Y - (H >> 1) * K, W * K, H * K); return; }
  g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(c, sx, sy, W, H, -(W >> 1) * K, -(H >> 1) * K, W * K, H * K); g.restore(); }
const akSpin = new Map(); // frames turned by so many sixteenths of a round
function akTurned(f, im, fr, row, w, h, n) {
  const key = ((f * 128 + fr) * 8 + row) * 16 + n; let c = akSpin.get(key); if (c) return c; if (akSpin.size > 500) akSpin.delete(akSpin.keys().next().value); const s = n % 4 ? Math.ceil(Math.hypot(w, h) / 2) * 2 : Math.max(w, h); c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(s / 2, s / 2); g.rotate(n * 0.3926991); g.drawImage(im, fr * w, row * h, w, h, -w / 2, -h / 2, w, h); akSpin.set(key, c); return c; }
// A beam's sheet as a bolt: its head where it strikes, its body standing up from there, out of the top of the picture.
function akBolt(f, fr, x, y) { const zd = PV.z * dpr, H = 230; ctx.save(); ctx.translate(Math.round(x * zd) / zd, Math.round(y * zd) / zd - H * akK); ctx.scale(akK, akK); akRod(ctx, f, fr, H, 1); ctx.restore(); }

// ----- what each thing in a fight plays (asked first; false: draw it as before) -----
const AK_ONE = /^(Sleep|Emote|Print|Circle|Slash|Stat_\w+_Ring)/, AK_BLOW = { melee: 1, flurry: 1, dash: 1, air: 1, leap: 1, burrow: 1, hold: 1, rage: 1, roll: 1 }, AK_AIM = { shot: 1, multi: 1, hex: 1, beam: 1, cone: 1 };
function akHas(d) { return mfxOn() && !pfxX(d); }
function akGot(mv, d) { return akHas(d) && !!akOf(mv); }
function akOn(L, P, a, o) { // on P itself: small ones (a sparkle, a note, a rising line) come up all round it, one after another
  const g = P.big || 1; let ok = false; for (let i = 0; i < L.length; i++) { const E = L[i], F = MFX_F[E.f], w = F.b ? 99 : F.v[0], n = E.u || w > 32 ? 1 : w > 24 ? 3 : w > 16 ? 4 : 6;
    if (n === 1 || AK_ONE.test(F.n)) { ok = akAdd(E, P.x, P.y, a, Object.assign({ o: P, up: 14 * g }, o)) || ok; continue; }
    for (let j = 0; j < n; j++) { const q = j * 2.4 + i; ok = akAdd(E, P.x + Math.cos(q) * 22 * g, P.y + 2 + Math.sin(q) * 11 * g, a, Object.assign({ late: j * 5 }, o)) || ok; } } return ok; }
function akRise(ty, P, n) { // light in ty's colour comes up round P, n lines of it, over a ring that opens on the ground
  const g = P.big || 1; akAdd(AK_HOOP[ty], P.x, P.y, 0, { up: 0 }); for (let j = 0; j < n; j++) { const q = j * 2.4 + 0.6; akAdd(AK_LINE[ty], P.x + Math.cos(q) * 18 * g, P.y + Math.sin(q) * 8 * g, 0, { late: j * 3, up: 16, u: Math.sin(q) < 0 }); } return akIn([AK_LINE[ty], AK_HOOP[ty]]); }
// An area's effects, over a blast R wide about (x, y): from the middle out, each ring of them a moment after the last.
function akTall(L) { const v = MFX_F[L[0].f].v; return !MFX_F[L[0].f].b && v[1] > 60 && v[1] > v[0] * 1.3; } // a spout, a pillar of flame
function akFill(L, x, y, R, most) {
  if (/^Smoke/.test(MFX_F[L[0].f].n)) return akRing(L, x, y, R, 9); // (smoke is pushed out in a ring, clear of whoever is under it)
  const W = akWide(L) * akK * 0.8, n = clamp(Math.round(2.4 * R * R / (W * W) * akFew()), 1, most), a0 = akR() * 6.2832; let ok = false;
  if (n > 1 && akTall(L)) { const N = clamp(n, 5, 9); for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, s = Math.sin(a); ok = akPlay(L, x + Math.cos(a) * R * 0.8, y + s * R * 0.5, a, { late: Math.round((s + 1) * 5), u: s < 0.1 }) || ok; } return ok; } // (a ring of them, the further ones behind, so that nobody in the middle is lost to sight)
  for (let i = 0; i < n; i++) { const q = i ? Math.sqrt(i / n) : 0, a = a0 + i * 2.4; ok = akPlay(L, x + Math.cos(a) * R * q * 0.88, y + Math.sin(a) * R * q * 0.58, a, { late: Math.round(q * 9) }) || ok; } return ok; }
function akRing(L, x, y, R, n, back) { // n of them pushed out from (x, y) to the edge of a blast R wide (back: all of them behind the Pokémon)
  const T = Math.max(14, akLong(L)); for (let i = 0; i < n; i++) { const a = i * 6.2832 / n + 0.4, c = Math.cos(a), s = Math.sin(a); akPlay(L, x + c * R * 0.34, y + s * R * 0.24, a, { vx: c * R * 0.6 / T, vy: s * R * 0.4 / T, late: i & 1, u: back || s < -0.2 }); } return akIn(L); }
// A spray's, r long and h to each side: thrown from the mouth in waves, or set down over it row by row.
function akPour(L, e, thrown) {
  const W = Math.min(akWide(L) * akK, e.r * 0.6), few = akFew(); let ok = false; // (some sheets are mostly room for a tall spout)
  if (thrown) { const n = Math.round(clamp(e.r * e.h * 2 / (W * 0.45), 10, 24) * few); for (let i = 0; i < n; i++) { const a = e.a + ((i * 0.618 % 1) * 2 - 1) * e.h * 0.92, d = e.r * (0.75 + 0.25 * akR()), T = 16 + i % 3 * 2; ok = akPlay(akNext(L, i), e.x + Math.cos(a) * 14, e.y + Math.sin(a) * 14, a, { late: Math.floor(i * 14 / n), vx: Math.cos(a) * d / T, vy: Math.sin(a) * d / T, L: T, up: 12, arc: L[0].v > 2 ? 34 : 0 }) || ok; } return ok; }
  for (let d = Math.max(28, W * 0.45); d < e.r; d += W * 0.62) { const n = Math.max(1, Math.round(2 * e.h * d / (W * 0.72) * few)); for (let i = 0; i < n; i++) { const a = e.a + (n > 1 ? (i + 0.5) / n * 2 - 1 : 0) * e.h * 0.86; ok = akPlay(L, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, { late: Math.round(d / 16) }) || ok; } } return ok; }

// A move is begun (C: its wind-up): its own art on the user, a glint as a blow is drawn back. A charge plays it over and over (brChgArt).
function akStart(P, C) {
  const mv = C.mv, k = mv.k, M = akHas(P.dex) && akOf(mv); if (!M) return false; akNeed(mv); if (AK_SELF[k]) return true;
  if (M.c && k !== 'melee' && k !== 'flurry' && k !== 'rage' && k !== 'hold' && k !== 'zone') akOn(M.c, P, Math.atan2(P.fy, P.fx), k === 'dash' || k === 'roll' ? { u: true } : null); // (a charge wears its light behind it, so that whoever is running is never hidden by it)
  if (AK_BLOW[k]) akAdd(AK_GLINT, P.x + P.fx * 13, P.y + P.fy * 10, 0, { up: 17, late: Math.max(0, C.t - 10) }); return !M.c || akIn(M.c); }
// It goes off: what a boost, a heal or a guard shows, and what flies with a charge. True if a boost's was shown.
function akFire(mv, P, a) {
  const M = akHas(P.dex) && akOf(mv); if (!M) return false;
  if (AK_SELF[mv.k]) { const L = (M.c || []).concat(M.h || M.a || []), own = L.some(function (E) { return /^Stat_/.test(MFX_F[E.f].n); }); if (!akIn(L)) return false; const ok = akOn(L, P, 1.5708); return !own && akRise(AK_RISE[mv.k], P, 6) || ok; }
  if (mv.k === 'dash') { const o = { run: 1, L: 90, u: true }; if (M.t) akPlay(M.t, P.x, P.y, a, Object.assign({ o: P, up: 14 }, o)); if (M.c && akLong(M.c) < 60) akOn(M.c.filter(function (E) { return akWide([E]) > 40; }), P, a, o); }
  return false; }
// A Pokémon as it is this frame (brDrawMon): light drawn together at the mouth of what it is about to throw, or in the middle of one that sets off a
// blast; the puffs behind a charge; its guard; a boost that lasts; what ails it. Says which of these it showed, for brDrawMon to leave out its own.
function akBody(B, t, P, guard) {
  const C = P.cast, A = P.act, g = P.big || 1, s = B.self; if (!akHas(P.dex)) return 0; if (t !== s && (!t.wild || t.foe === s || t.raid)) akMeet(P);
  if (C) { const mv = C.mv, k = mv.k, M = akOf(mv), G = AK_GATHER[akInk(mv)]; if (M && AK_FAM[k] && !(AK_BLOW[k] && !mv.chg) && mfxImg(G.f)) { const dx = C.ax - P.x, dy = C.ay - (P.y - 12), d = Math.hypot(dx, dy) || 1, q = AK_AIM[k] ? 18 * g : 0; akPut(G, G.s + G.n - 1 - Math.floor(Math.max(0, C.t) / G.ft) % G.n, P.x + dx / d * q, P.y + dy / d * q, 13 * g + (P.z || 0), 0); } // (it closes just as the move goes off)
    if (M && mv.chg && !still()) akMight(P, mv.t); }
  if (A && (A.k === 'dash' || (A.k === 'roll' && A.t < A.mv.q.t)) && !still()) { const E = AK_PUFF[A.mv.t], h = AKB[A.mv.t].h; if (akIn([E]) && akOnce(P, 'tr', akFew() < 1 ? 8 : 4)) { const odd = B.t >> 2 & 1; akPlay(odd ? h : [E], P.x - A.ux * 14 + (akR() - 0.5) * 14, P.y - A.uy * 12 + (akR() - 0.5) * 8, Math.atan2(A.uy, A.ux), { up: odd ? 8 + akR() * 16 : 7, u: true }); } } // what a charge leaves behind it: puffs in its type's colour, and crumbs of what that type breaks into
  let on = 0; if (guard && akIn([AK_DOME])) { on |= 1; akPut(AK_DOME, AK_DOME.s + (RMQ.matches ? 0 : Math.floor(B.t / AK_DOME.ft) % AK_DOME.n), P.x, P.y, 15 * g + (P.z || 0), 0, 0.5); } // the games' own dome, seen through
  if (P.power > 0) akBuff(B, P, 'power'); if (P.haste > 0) { akBuff(B, P, 'haste'); on |= 4; } if (P.fn >= 1 && P.act === null) akBuff(B, P, 'fn'); // (one whose finisher is charged glows in its own colour)
  const I = P.st && AK_ILL[P.st.k]; if (I && akIn([I.E])) { on |= 2; if (!still() && akOnce(P, 'il', I.gap)) { const z = P.st.k === 2; akAdd(I.E, P.x + (z ? 14 : (akR() - 0.5) * 26) * g, P.y + (P.st.k === 4 ? 1 : 0), 0, { up: (z ? 26 : 6 + akR() * 20) * g + (P.z || 0) }); } } // sparks, a Z, frost, a flame, bubbles
  return on; }
function akMight(P, ty) { // something big is coming (a charge, a raid's attack): stars are drawn in to it, and light rises round it
  const few = akFew() < 1 ? 2 : 1, g = P.big || 1; if (akOnce(P, 'us', 33)) akAdd(AK_STARS, P.x, P.y, 0, { o: P, up: 18 * g }); if (akOnce(P, 'uh', 14 * few)) akAdd(AK_HOOP[ty], P.x, P.y, 0, { o: P, up: -2 });
  if (akOnce(P, 'ul', 4 * few)) { const q = BR.t * 0.6; akAdd(AK_LINE[ty], P.x + Math.cos(q) * 24 * g, P.y + Math.sin(q) * 10 * g, 0, { up: 16, u: Math.sin(q) < 0 }); } return akIn([AK_STARS, AK_HOOP[ty], AK_LINE[ty]]); }
function akBuff(B, P, k) { const E = AK_LINE[k === 'fn' ? fnTy(P) : AK_RISE[k]]; if (still() || !akIn([E]) || !akOnce(P, 'bf' + k, akFew() < 1 ? 40 : 20)) return; const q = B.t * 0.9, g = P.big || 1; akAdd(E, P.x + Math.cos(q) * 17 * g, P.y + Math.sin(q) * 7 * g, 0, { up: 16, u: Math.sin(q) < 0 }); } // a boost that lasts: a line of its colour comes up now and then
function akDig(B, P) { // whoever is under the ground, going along: a shadow's wisps, spray, or clods of earth thrown up
  const ty = P.act ? P.act.mv.t : T_GROUND, E = ty === T_GHOST ? AK_DIG[0] : ty === T_WATER ? AK_DIG[1] : AK_DIG[2]; if (!akHas(P.dex) || !akIn([E])) return false; if (still() || !akOnce(P, 'dg', akFew() < 1 ? 10 : 5)) return true; const a = akR() * 6.2832; akAdd(E, P.x + Math.cos(a) * 14, P.y + 2 + Math.sin(a) * 6, a, { up: 4, arc: E === AK_DIG[2] ? 14 : 0, vx: Math.cos(a) * 0.5, vy: Math.sin(a) * 0.3 }); return true; }
// A blow lands on o (a Pokémon or a trainer), struck along a: the spark of it, and what the move does to whoever it hits. on: one more tick of a beam
function akHit(mv, o, a, sup, beam, d) {
  const M = akHas(d) && akOf(mv); if (!M || !akIn([AK_HIT])) return false; const g = o.big || 1, hi = 14 * g, z = o.z || 0, L = { o: o, up: 12 * g }, by = function (k, E, p) { return E && akOnce(o, mv.n + k, akLong(E)) && akPlay(E, o.x, o.y, a, p || L); };
  if (beam) { if (!akOnce(o, 'bt', 9)) return true; akAdd(AK_TICK, o.x, o.y, 0, { up: hi + z }); by('h', M.h); by('x', M.x); return true; } // (no more of one than has finished)
  if (!akAdd(sup ? AK_SUP : AK_HIT, o.x, o.y, 0, { up: hi + z })) return false; akPlay(M.h, o.x, o.y, a, L);
  if (AK_BLOW[mv.k]) { akPlay(M.x, o.x, o.y, a, { up: hi + z }); akPlay(M.z, o.x, o.y, 0, { col: 1, up: z }); if (mv.k === 'dash' || mv.k === 'roll') akPlay(M.k, o.x, o.y, a, { up: hi + z }); } return true; }
// a close blow swings (a slash in B.fx): jaws, claws and fists close on whoever it reaches; what the user sweeps goes round it
function akSlash(B, f) {
  const mv = AKI[f.n], M = mv && akHas(f.d) && akOf(mv), P = f.P; if (!M || !P) return false; const a = f.a, fx = Math.cos(a), fy = Math.sin(a), g = P.big || 1; let Q = null, bd = 1e9, ok = false;
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], up = o.poke && o.poke.hp > 0; [up ? o.poke : null, o.wild ? null : o].forEach(function (D) { if (!D || D === P || o.poke === P || !(D.hit > 4)) return; const dx = D.x - P.x, dy = D.y - P.y, e = Math.hypot(dx, dy) || 1; if (e < bd && e < f.r + BR_PR + 20 && (e < 30 || (dx * fx + dy * fy) / e > 0.2)) { bd = e; Q = D; } }); }
  const X = Q ? Q.x : P.x + fx * f.r * 0.75, Y = Q ? Q.y : P.y + fy * f.r * 0.65, h = Q ? 14 * (Q.big || 1) + (Q.z || 0) : 16; if (M.k) ok = akPlay(M.k, X, Y, Q ? Math.atan2(Q.y - P.y, Q.x - P.x) : a, { up: h, fl: f.fl && P.act && P.act.n & 1 }); if (M.c) ok = akOn(M.c, P, a) || ok;
  const F = M.t || M.a; if (F && !M.k) ok = akPlay(F, P.x + fx * f.r * 0.65, P.y + fy * f.r * 0.6, a, { up: 14 * g }) || ok; return ok || (!!Q && akIn([AK_HIT])) || akPlay(AKB[mv.t].k, X, Y, a, { up: h }); } // (one that has nothing to show for a swing swings as its type does)
// a shot ends at (e.x, e.y), or an area's blow lands there (e.ar: its blast went off already). Whoever it struck shows its hit in akHit
function akImpact(e) {
  const mv = AKI[e.mn], M = mv && akHas(e.d) && akOf(mv, AK_FAM[mv.k] === 's' ? mv.k : 'shot'), a = Math.atan2(e.vy || 0, e.vx || 0), struck = e.br ? !e.wall : !!e.hit, y = e.y + 12, o = { up: 12 }; if (!M) return false; const s = AK_FAM[mv.k] === 's'; let ok = false;
  if (s && !e.ar) { ok = akPlay(M.x, e.x, y, a, o); ok = akPlay(M.z, e.x, y, 0, { col: 1, up: 4 }) || ok; if (struck && mv.k === 'hex' && e.br) ok = akPlay(M.h, e.x, y, a, o) || ok; } // (a status shot: no blow lands)
  if (!struck && !ok) ok = akPlay(M.h, e.x, y, a, o) || akAdd(AK_TICK, e.x, y, 0, o); return ok || (struck && akIn([AK_HIT])); }
// a blast of reach e.r: a bolt from the sky and what goes off at its heart, its area filled, and puffs in its type's colour pushed out to its edge
function akNova(e) {
  const mv = AKI[e.mn], M = mv && akHas(e.d) && akOf(mv, AK_FAM[e.k] === 'n' ? e.k : 'nova'); if (!M) return false; const R = e.r || 60, L = M.fill, E = AK_PUFF[mv.t]; let ok = false; akK = pxSc(AK_SC);
  if (M.z) ok = akPlay(M.z, e.x, e.y, 0, { col: 1, up: 4 }); if (M.x) ok = akPlay(M.x, e.x, e.y, 1.5708, { up: 14 }) || ok; if (L && L !== M.x) ok = akFill(L, e.x, e.y, R, 14) || ok; if (M.k) ok = akPlay(M.k, e.x, e.y, 1.5708, { up: 14 }) || ok;
  if (akIn([E])) ok = akRing([{ f: E.f, ft: 3, s: 0, n: E.n, d: -1, u: false, h: 0, v: 0, k: 1 }], e.x, e.y, R, Math.round(clamp(R / 8, 7, 12) * akFew())) || ok; return ok; }
function akArea(mv, parts, x, y, R, d) { const M = akHas(d) && akOf(mv); if (!M) return false; akK = pxSc(AK_SC); for (let i = 0; i < parts.length; i++) if (M[parts[i]]) return akIn(M[parts[i]]) && akFill(M[parts[i]], x, y, R, 12); return false; } // the first of those parts it has, all over a patch
// a cone breathed from (e.x, e.y) along e.a, e.r long and e.h wide to each side
function akSpray(e) {
  const mv = AKI[e.mn], M = mv && akHas(e.d) && akOf(mv, 'cone'); akK = pxSc(AK_SC); if (!M || !akPour(M.pour, e, M.thrown)) return false; if (M.thrown && M.a && M.a !== M.pour) akPour(M.a, e, false); return true; } // (rocks flung over a field of fire)
// A shot in flight: what flies, turned along its way, its shadow, and what it sheds.
function akShot(p, t) {
  const mv = p.mv, M = akHas(p.d) && akOf(mv, AK_FAM[mv.k] === 's' ? mv.k : 'shot'), L = M && M.fly, V = dfxV; if (!L || !akIn(L)) return false; const a = Math.atan2(p.vy, p.vx), W = akWide(L), n = mv.k === 'hex' && W <= 16 ? 6 : 1, R = n > 1 ? 13 : 0; // (a powder or a tune is a small cloud of them)
  ctx.save(); akK = pxSc(AK_SC); if (V) V.up(p.x, p.y, 12); ctx.globalAlpha = 0.24; pxEll(ctx, p.x, p.y + 13, clamp(W * 0.3, 5, 14), 3.4, '#121a36'); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; const b = a + (V ? V.a : 0), c = Math.cos(b), k = Math.sin(b), t0 = t - (p.t0 || 0);
  for (let j = n - 1; j >= 0; j--) { const q = t * 0.12 + j * 6.2832 / n, o = Math.sin(q) * R * (j & 1 ? 0.5 : 1), l = Math.cos(q) * R * 1.1, X = p.x + c * l - k * o, Y = p.y + k * l + c * o; for (let i = 0; i < L.length; i++) { const E = L[i]; if (!MFX_F[E.f].b) akBlit(ctx, E.f, E.s + Math.floor((t0 + j * 4) / E.ft) % E.n, X, Y, b, E.d); } } ctx.restore();
  if (M.s && M.s !== L && !still() && akOnce(p, 's', 5)) akPlay(M.s, p.x, p.y + 12, a, { up: 12 }); return true; }

// ----- beams -----
// Mystery Dungeon has beams of its own: those of Solar Beam and Hyper Beam, and the pillars of light it stands on the ground, in nine colours, which
// swell open, throb, and close. Laid along the way a beam goes, they are what every beam is made of, in the Pokémon's own pixels, with what the move
// itself is made of (flames, foam, petals) running down it.
const akPg = []; // a small canvas for each beam of a frame: it is drawn on it small, turned, and laid down large, so it keeps to the grid
function akBmFrame(E, age, left, t) { const n = MFX_F[E.f].v[0], calm = RMQ.matches; if (n < 14) return calm ? 0 : Math.floor(t / E.ft) % Math.min(3, n); if (left <= 6) return 13 - (left >> 1); return age < 6 ? age >> 1 : calm ? 5 : 3 + Math.floor(t / 3) % 7; } // age: ticks since it went off, left: to go. A pillar opens over three pictures, throbs, and closes over three
function akRod(g, f, fr, n, s) { // a beam in g from (0, 0) downwards, n of its pixels long and s times as wide as its sheet has it, rounded at both ends
  const im = mfxImg(f); if (!im) return false; const v = MFX_F[f].v, w = v[3] * s, h = v[2] >> 1, cap = function () { g.drawImage(im, fr * v[1], h, v[1], h, -v[1] * s / 2, 0, v[1] * s, h * s); };
  if (v[4] <= 1) g.drawImage(im, fr * v[3], v[2], v[3], 1, -w / 2, 0, w, n); else for (let y = 0; y < n; y += v[4]) { const q = Math.min(v[4], n - y); g.drawImage(im, fr * v[3], v[2], v[3], q, -w / 2, y, w, q); }
  if (v[1] <= 1) return true; g.save(); g.translate(0, n); cap(); g.restore(); if (v[6] > 1) { const q = v[6] >> 1; g.drawImage(im, fr * v[5], v[2] + v[4], v[5], q, -v[5] * s / 2, -q * s, v[5] * s, q * s); } else { g.save(); g.scale(1, -1); cap(); g.restore(); } return true; }
function akBeam(B, P) { // P's beam as it is this frame. False: its sheet isn't in
  const A = P.act, mv = A.mv, M = akHas(P.dex) && akOf(mv, 'beam'), E = akBmOf(mv), G = AK_GATHER[akInk(mv)], g = P.big || 1, t = B.t; if (!M || !akIn([E])) return false; const ux = A.ux, uy = A.uy, L0 = Math.max(4, (A.ex - P.x) * ux + (A.ey - (P.y - 12)) * uy - 12), age = Math.max(0, A.dur - A.t), w = A.w;
  const v = MFX_F[E.f].v, wide = Math.min(w * 2.24, BR_PR * 2 + w), k = clamp((v[2] >> 1) * wide / v[3] - 8, 0, L0 * 0.4), x1 = P.x + ux * (12 + k), y1 = P.y + uy * (12 + k), L = Math.max(4, L0 - k), n = L * Math.min(1, (age + 1) / 4), a = Math.atan2(uy, ux); // (its round end is as far back as it is wide: it starts at the mouth, and whoever fires it is seen)
  akBeams.push({ E: E, x: x1, y: y1, a: a, n: n, w: wide, fr: akBmFrame(E, age, A.t, t), q: v[0] < 14 ? Math.min(1, (age + 2) / 6, Math.max(0.2, A.t / 5)) : 1 });
  if (mfxImg(G.f) && age > 3) akPut(G, G.s + (w < 16 ? 6 : 4) + (RMQ.matches ? 1 : Math.floor(t / 3) % (w < 16 ? 2 : 3)), x1, y1, 12, 0); if (still()) return true; const X = x1 + ux * n, Y = y1 + uy * n;
  if (age > 3 && n > L - 1) { if (akOnce(P, 'be', akFew() < 1 ? 14 : 6)) akAdd(AK_PUFF[akInk(mv)], X + (akR() - 0.5) * w, Y + (akR() - 0.5) * w, 0, { up: 12 }); if (M.z && akOnce(P, 'bz', 18)) akPlay(M.z, X, Y, 0, { col: 1, up: 4 }); }
  if (!M.run || !akIn(M.run) || age < 4 || A.t < 3) return true; const W = akWide(M.run), gap = Math.max(W < 24 ? 2 : 3, Math.round(W / 12)) * (akFew() < 1 ? 2 : 1), T = clamp(Math.round(L / 20), 12, 24); if (akOnce(P, 'br', gap)) { const o = (akR() - 0.5) * w * 0.9; akPlay(akNext(M.run, Math.floor(t / gap)), x1 - uy * o, y1 + ux * o, a, { up: 12, vx: ux * L / T, vy: uy * L / T, L: T }); } return true; }
function akBmLay(b, V) { // a beam 12 px off the ground, from (b.x, b.y) along b.a (V: on a turned view)
  const K = akK, zd = PV.z * dpr, a = b.a + (V ? V.a : 0), c = Math.cos(a), s = Math.sin(a), pad = Math.ceil(b.w * 1.1 / K) + 4, i = akBeams.indexOf(b); if (V) V.up(b.x, b.y - 12, 12); const x = Math.round(b.x * zd) / zd, y = Math.round((b.y - 12) * zd) / zd;
  const x0 = Math.floor(Math.min(0, c * b.n) / K) - pad, y0 = Math.floor(Math.min(0, s * b.n) / K) - pad, W = Math.ceil(Math.abs(c) * b.n / K) + pad * 2 + 1, H = Math.ceil(Math.abs(s) * b.n / K) + pad * 2 + 1; let p = akPg[i]; if (!p) { p = akPg[i] = document.createElement('canvas'); p.width = p.height = 1; p.g = p.getContext('2d'); } if (p.width < W || p.height < H) { p.width = Math.max(p.width, W); p.height = Math.max(p.height, H); }
  const g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.imageSmoothingEnabled = false; g.translate(-x0, -y0); g.rotate(a - 1.5708); akRod(g, b.E.f, b.fr, b.n / K, b.w / K / MFX_F[b.E.f].v[3] * b.q); ctx.drawImage(p, 0, 0, W, H, x + x0 * K, y + y0 * K, W * K, H * K); }

// ----- odds and ends of a fight -----
// Small pieces of the games' own for what the island used to draw as sparks: what a patch bites with, a raid's wake, an ability that shows
const AK_BIT = { fire: 'Ember/3/1-8/v12', water: 'Water_Spout_Splash/3', elec: 'Charge_Beam_Particle/3', leaf: 'Leaf_Storm_Leaf_Rotating/2', ice: 'Ice_Shard_Hit_Sparkle/3', magic: 'Natural_Gift_Sparkle/3', shade: 'Puff_Black/3', spark: 'Sparkle_RSE/3', debris: 'Rock_Climb_Piece/3', dust: 'Puff_Brown/3', wind: 'Gust_Wind/2', mist: 'Puff_White/3', gas: 'Bubbles_Purple/4/v22', foam: 'Bubbles_Blue/4/v22', mind: 'Circle_Small_Pink_In/2', blast: 'Explosion/3' }; for (const k in AK_BIT) AK_BIT[k] = akEff(AK_BIT[k]);
const AK_GZ = { fire: 'fire', sand: 'dust', whirl: 'foam', gas: 'gas', fate: 'mind' }; // by what lies on the ground
function akBits(kind, x, y, n, ty, R) { // n of them fly out from (x, y), up to R away. ty: whose colours, for one that is only light
  const E = kind === 'magic' && ty ? AK_LINE[ty] : AK_BIT[kind]; if (!E || !akIn([E])) return false; const up = kind === 'debris' || kind === 'spark' ? 18 : 0; n = Math.max(1, Math.round(n * akFew())); const a0 = akR() * 6.2832;
  for (let i = 0; i < n; i++) { const a = a0 + i * 2.4, r = R * (0.45 + 0.55 * akR()), T = Math.max(14, E.n * E.ft); akAdd(E, x + Math.cos(a) * 5, y + Math.sin(a) * 3, a, { late: i % 3, up: 8 + akR() * 12, vx: Math.cos(a) * r / T, vy: Math.sin(a) * r * 0.6 / T, arc: up, L: T }); } return true; }
function akDown(D) { const E = AK_PUFF[D.m.ty[0]]; if (!akHas(D.dex) || !akIn([E, AK_HIT, AK_PUFF[0]])) return false; akAdd(AK_SUP, D.x, D.y, 0, { up: 14 }); akRing([AK_PUFF[0]], D.x, D.y, 40, 7); akRing([E], D.x, D.y, 62, 6); return true; } // it faints: a last spark, and puffs, its type's and white ones
function akCut(p) { if (!mfxOn()) return false; const E = AK_CUT, ok = akIn([E]) && akAdd(E, p.x, p.y + 12, Math.atan2(p.vy, p.vx), { up: 12 }); if (ok && p.mv && akIn([AK_PUFF[p.mv.t]])) akAdd(AK_PUFF[p.mv.t], p.x, p.y + 12, 0, { up: 12, late: 3 }); return ok; } // a shot cut in two
const AK_CUT = akEff('Slash_RSE/3'), AK_SEED = akEff('Absorb/3');
function akSap(f, Q, k) { if (!mfxOn() || !akIn([AK_SEED])) return false; for (let j = 0; j < 4; j++) { const u = clamp((1 - k) * 1.5 - j * 0.14, 0, 1); if (u <= 0 || u >= 1) continue; const e = u * u * (3 - 2 * u); akPut(AK_SEED, Math.floor(u * AK_SEED.n) % AK_SEED.n, f.x + (Q.x - f.x) * e, f.y + 12 + (Q.y - f.y - 12) * e, 12 + Math.sin(u * Math.PI) * 16, 0); } return true; } // what a seed saps, on its way
function akRoll(P, A) { const M = akHas(P.dex) && akOf(A.mv); return !!M && !!M.a && akPlay(M.a, P.x, P.y, Math.atan2(A.uy, A.ux), { o: P, up: 10 }); }

// ----- finishers -----
// Their scenes were pictures of our own (js/royale/finishfx.js, which still paints their ground, and all of it with the older look). Since 2.80.0
// what stands and flies in them is Mystery Dungeon's too, its biggest pieces twice and three times as large.
const AKF = AK_FIN.trim().split('\n').map(function (l) { return akRow(l.slice(l.indexOf(': ') + 2)); });
function akFinAsk(ty) { if (!mfxOn()) return; for (const r in AKF[ty]) akAsk(AKF[ty][r]); }
function akFinOn(F) { const M = AKF[F.ty]; if (!akHas(F.P.dex)) return false; for (const r in M) if (!akIn(M[r])) return false; return true; }
function akFin(B, F) { // a step of it. u: ticks since it came down
  if (still()) return; const M = AKF[F.ty], m = F.m, P = F.P, u = F.t - FN_W, few = akFew(), T = F.t; akK = pxSc(AK_SC);
  if (u < 0) { const k = 1 + u / FN_W, X = m.k === 'o' ? m : P, R = m.k === 'o' ? m.r : 70;
    akMight(P, F.ty); if (T % (few < 1 ? 5 : 3) === 0) { const a = T * 0.83 + F.s, n = 20; akPlay(akNext(M.g, T / 3 | 0), X.x + Math.cos(a) * R, X.y + Math.sin(a) * R * 0.7, a + 3.1416, { vx: -Math.cos(a) * R * 0.8 / n, vy: -Math.sin(a) * R * 0.56 / n, L: n, up: 8 + 30 * k }); }
    if (M.o) [2, 24, 46].forEach(function (t, i) { if (T === t) akPlay(akBig(M.o, i + 1, 150), m.x, m.y, 1.5708, { L: 22, up: 14 + i * 12 }); }); }
  if (M.f) for (let i = 0; i < 10; i++) { const one = M.f[0].k > 2, p = one ? [0, 0, 0] : F.ty === 1 ? fnBlow(F, i) : i < 9 ? fnBlade(F, i) : null, n = one ? 22 : 13; if (!p || (one && i)) continue; const h = one ? 420 : 260; // what comes down, each on its own spot in its own time
    if (u === p[2] - n) akPlay(M.f.map(function (E) { return Object.assign({}, E, { v: -h / akK / n, h: h / akK }); }), m.x + p[0], m.y + p[1], 1.5708, { L: n, up: 6 }); if (u === p[2]) akPlay(M.l, m.x + p[0], m.y + p[1], 1.5708, { up: 14 }); }
  if (u < 0) return;
  if (m.k === 'o') { const R = m.r; if (u === 0) { akPlay(M.x, m.x, m.y, 1.5708, { up: 14 }); akPlay(M.z, m.x, m.y, 0, { col: 1, up: 4 }); akFill(M.a, m.x, m.y, R, 12); akThrow(M.r, m.x, m.y, R * 1.15, Math.round(14 * few)); }
    if (u === 8 && !M.f && M.l) akRing(M.l, m.x, m.y, R * 0.9, 6); if (u === 16) akThrow(M.r, m.x, m.y, R * 0.8, Math.round(9 * few));
    if (M.z && u < 26 && u % 5 === 3) { const a = u * 1.7 + F.s; akPlay(M.z, m.x + Math.cos(a) * R * 0.72, m.y + Math.sin(a) * R * 0.5, 0, { col: 1, up: 4 }); }
    if (u > 10 && u < 56 && u % (few < 1 ? 8 : 5) === 0) { const a = u * 2.4 + F.s, q = R * Math.sqrt((u * 0.618) % 1) * 0.9; akPlay(akNext(M.a, u), m.x + Math.cos(a) * q, m.y + Math.sin(a) * q * 0.75, 1.5708, { u: Math.sin(a) < 0 }); } return; }
  const a = Math.atan2(m.uy, m.ux), n = Math.max(1, Math.ceil(m.L / m.v)); if (u === 0) for (let i = -1, w = akWide(M.p) < 64 ? 1 : 0; i < 2; i++) if (Math.abs(i) <= w) akPlay(M.p, m.x - m.uy * i * m.W * 0.62, m.y + m.ux * i * m.W * 0.62, a, { vx: m.ux * m.v, vy: m.uy * m.v, L: n - Math.abs(i) * 2, late: Math.abs(i) * 2, up: 14 }); // (down a lane: it runs along it, and what comes up behind it stands a while)
  const g = Math.max(2, Math.round(akWide(M.w) * AK_SC * 0.42 / m.v)); if (u <= n && u % g === 1) { const s = u * m.v, i = u / g | 0, p = [0, 0.62, -0.62, 0.3, -0.3][i % 5] * m.W; akPlay(M.w, m.x + m.ux * s - m.uy * p, m.y + m.uy * s + m.ux * p, a, { up: 14 }); [1, -1].forEach(function (d) { akPlay(M.e, m.x + m.ux * s - m.uy * d * m.W, m.y + m.uy * s + m.ux * d * m.W, a, { up: 8, late: 4, arc: 22, vx: -m.uy * d * 0.8, vy: m.ux * d * 0.8 }); }); } }
function akBig(L, k, most) { k = Math.max(1, Math.min(k, Math.floor(most / (akWide(L) * AK_SC)))); return L.map(function (E) { return Object.assign({}, E, { k: k }); }); } // k times as large, but no wider than most
function akThrow(L, x, y, R, n) { if (!L) return; const T = 24; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n + 0.2; akPlay(akNext(L, i), x + Math.cos(a) * 14, y + Math.sin(a) * 10, a, { vx: Math.cos(a) * R / T, vy: Math.sin(a) * R * 0.72 / T, L: T, up: 14, arc: 26, u: Math.sin(a) < -0.3 }); } } // thrown out from the middle

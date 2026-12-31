'use strict';
// Royale: a battle between two friends (since 2.72.0): a roped ring at the camp, and each brings three Pokémon that have won with them. How it looks: duelkit.js.
// ===== THE DUEL =====
// Two in a room who want to battle each other say so (duAsk). That travels with what everybody says of themselves (viOut), and once two want each other the host starts it (duTry).
// It is a match of the room like any other, only that its go message has m.du: the two seats, and whom each of them brings. So a line that drops, a host who leaves and friends who come later to watch work as they always do.
// The ground is an island of its own with nothing on it but the ring. The other people in the room come along and sit round it (they are out from the start), and so do the winners the two have left at home.
// Three each, all at the same level and with all their hearts, one out at a time. Trainers are never hurt. Whoever has nobody left has lost: their own page says so (brElim), and the host's rule of the last one standing does the rest.
// After four minutes everybody out in the ring loses health, faster and faster, until it is decided.
// Nothing in it counts for the record, the ladder or the Hall of Fame. What is kept is how it stands between you and each friend.
const DU_RULE = { at: 'duel', storm: 'off', sky: 'off', wild: 'none' }, DU_X = 4096, DU_Y = 4096, DU_RX = 290, DU_RY = 212; // the ring: its middle, and how far it reaches
const DU_TEAM = 3, DU_LV = 40, DU_HIT = 0.55, DU_BAG = { hyper: 1, fullheal: 1 }; // how many each brings, their level, how much of its usual force a blow has (so that a fight has room for a plan), and what is in the bag
const DU_SEE = 150, DU_SET = 230, DU_LONG = 14400, DU_FALL = 50, DU_LOAD = 240; // in ticks: the card with the two of you, the count to the start, how long until it gets serious, from the last faint to the end, and how much longer the card may stay up while pictures are on their way
const DU_AT = [[-116, 58], [116, -58]]; // where the two stand as it begins, from the middle
const DU_KEEP = 40; // with how many friends the score is kept
// ----- what is kept: st.br.du = { t: whom you brought last (the youngest of each line), f: { friend: [won, lost] } } -----
function duNew() { return { t: [], f: {}, l: 0 }; }
function duReadKept(v, cnt) { const X = duNew(), V = v && typeof v === 'object' && !Array.isArray(v) ? v : {}, F = V.f && typeof V.f === 'object' && !Array.isArray(V.f) ? V.f : {}; X.t = (Array.isArray(V.t) ? V.t : []).filter(function (d, i, A) { return BYDEX[d] && d < 1026 && A.indexOf(d) === i; }).slice(0, DU_TEAM); X.l = V.l > 0 && V.l < 4294967296 ? Math.floor(V.l) : 0; /* (a match's number, which can be larger than any count: until 2.84.0 it was cut off at a thousand million, which about half of them are above, and then a duel counted again when the page was loaded once more after it) */ Object.keys(F).slice(-DU_KEEP).forEach(function (k) { const n = rmName(k), q = F[k]; if (n && Array.isArray(q)) X.f[n] = [cnt(q[0]), cnt(q[1])]; }); return X; }
function duScore(n) { const F = st.br.du.f; return Object.prototype.hasOwnProperty.call(F, n) ? F[n] : null; } // [won, lost] against this friend, null: not yet
function duCount(n, won) { // one more
  if (!n) return; const F = st.br.du.f, q = duScore(n) || [0, 0]; delete F[n]; q[won ? 0 : 1]++; F[n] = q; const K = Object.keys(F); if (K.length > DU_KEEP) delete F[K[0]]; save(); } // (whom you met last stands last: the one you have not met for longest is forgotten first)
// ----- whom you bring -----
function duWho() { // everybody who has won with you, the newest first; and as long as those are few, the ones you play with most and the first partners of the island
  const L = cpAll(), by = {}; L.forEach(function (o) { by[o.d] = 1; }); mlFavs().concat(brStartOffer(JN_SEED, '')).forEach(function (f) { const d = wnBaby(f); if (L.length < 6 && !by[d]) { by[d] = 1; L.push({ d: d, f: f, lv: 0, sh: 0, n: 0 }); } }); return L; }
function duPicks() { const W = duWho(), L = st.br.du.t.filter(function (d) { return W.some(function (o) { return o.d === d; }); }); W.forEach(function (o) { if (L.length < DU_TEAM && L.indexOf(o.d) < 0) L.push(o.d); }); return L.slice(0, DU_TEAM); } // the three you had last, or the first three
function duTeam(L) { const W = duWho(); return L.map(function (d) { const o = W.find(function (q) { return q.d === d; }); return o ? [o.f, o.sh ? 1 : 0] : null; }).filter(Boolean); } // as they travel: [which, shiny]
function duTeamRead(v) { // from another machine: null if it is no three
  const T = (Array.isArray(v) ? v : []).filter(function (q) { return Array.isArray(q) && Number.isInteger(q[0]) && q[0] > 0 && q[0] < 1026 && !!BYDEX[q[0]]; }).slice(0, DU_TEAM).map(function (q) { return [q[0], q[1] ? 1 : 0]; }); return T.length === DU_TEAM ? T : null; }
function duRead(v, n) { // the duel in a go message: { p: the two seats, T: whom each brings, m: the marks of their pages }. n: how many seats there are
  if (!v || typeof v !== 'object' || !Array.isArray(v.p) || !Array.isArray(v.T)) return null; const a = v.p[0], b = v.p[1], A = duTeamRead(v.T[0]), Z = duTeamRead(v.T[1]); return Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a < n && b < n && a !== b && A && Z ? { p: [a, b], T: [A, Z], m: [0, 1].map(function (k) { const q = Array.isArray(v.m) ? v.m[k] : ''; return viId(q) ? q : ''; }) } : null; }
// ----- in the room: who wants to battle whom. ROOM.du = { to: the mark of the friend's page, T: your three } -----
function duOut() { const W = ROOM && ROOM.du; return W ? [W.to, W.T] : 0; } // (it travels with your camp: viOut)
function duWish(v) { const T = Array.isArray(v) && viId(v[0]) ? duTeamRead(v[1]) : null; return T ? [v[0], T] : 0; } // and off the wire
function duMine(q) { return !!ROOM && !!ROOM.du && !!q && !!q[4] && ROOM.du.to === q[4].i; } // have you asked them?
function duHis(q) { return !!ROOM && !!q && !!q[4] && !!q[4].b && q[4].b[0] === ROOM.vi; } // have they asked you?
function duMay(R, q) { return !!R && R.in && !R.q && !R.play && !!q && !!q[4] && q[4].i !== R.vi && q[1] !== 2; } // could it be them, now?
function duAsk(i, L) { // you want to battle whoever goes by that mark, with these three
  const R = ROOM, T = duTeam(L); if (!R || !R.in || T.length !== DU_TEAM || !viRow(R, i)) return false; st.br.du.t = L.slice(); save(); R.du = { to: i, T: T }; duSay(R); return true; }
function duDrop() { const R = ROOM; if (R && R.du) { R.du = null; duSay(R); } } // no, not after all
function duSay(R) { if (R.host) rmTell(); else { rmMeSay(); rmUi(); } }
function duFetch(T) { T.forEach(function (o) { const f = duForm(o[0]); scGet(o[1] ? f + SHI : f); }); } // the pictures of three who may soon be in the ring: from the moment somebody asks
function duTidy(R) { if (R.du && !viRow(R, R.du.to)) R.du = null; } // whoever you had asked is gone
function duTry(R) { // (the host) do two of them want each other? Then off they go
  if (!R.host || !R.in || R.q || (R.on && !(BR && BR.won))) return; const N = R.names.filter(function (q) { return q[4] && q[4].b && q[1] !== 2; }); for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i][4], b = N[j][4]; if (a.b[0] === b.i && b.b[0] === a.i) { rmStart({ du: [a.i, b.i], T: [a.b[1], b.b[1]] }); return; } } }
function duGoMsg(R, D) { // the two seats, once it is known who sits where (rmStart)
  const at = function (i) { return i === R.vi ? 0 : R.seats.findIndex(function (s) { return s.vi && s.vi.i === i; }) + 1 || -1; }; return { p: D.du.map(at), T: D.T, m: D.du }; }
// ----- the island -----
function duP(x, y) { const u = (x - DU_X) / DU_RX, v = (y - DU_Y) / DU_RY; return Math.sqrt(u * u + v * v); } // how far out that is: 1 at the ropes
function duMake(seed) { // as islMake: everything a match needs to know of its ground
  const N = ISL_N, C = ISL_C, m = N / 2, ter = new Uint8Array(N * N), sol = new Uint8Array(N * N).fill(1), hg = new Uint8Array(N * N), props = [], deco = [], waves = [], brg = [], a = islNoise(seed), b = islNoise(seed + 7), rnd = islRng(seed);
  for (let y = m - 84; y < m + 84; y++) for (let x = m - 104; x < m + 104; x++) { const i = y * N + x, u = (x + 0.5 - m) / 68, v = (y + 0.5 - m) / 52, r = Math.sqrt(u * u + v * v), d = (1 - r) * 46 + (a(x / 13, y / 13, 3) - 0.5) * 12, p = duP((x + 0.5) * C, (y + 0.5) * C); // (how far inland, in cells; and how far from the ring's middle)
    hg[i] = Math.round(clamp(d >= 0 ? 128 + Math.min(d, 9) * 7 : d > -5 ? 128 + d * 5 : d > -13 ? 98 + (d + 5) * 4.6 : 56 + (d + 13) * 4, 0, 255)); ter[i] = d >= 0 ? TT.GRASS : d > -5 ? TT.SAND : d > -13 ? TT.SHAL : TT.DEEP; if (d <= -13) continue; sol[i] = 0;
    if (p < 1) { ter[i] = TT.SAND; continue; } if (p < 1.09) sol[i] = 1; /* the ropes: nobody gets over them, but a shot does */ if (p < 1.34 + (b(x / 6, y / 6, 2) - 0.5) * 0.16) { ter[i] = TT.PATH; continue; } if (d < 3) continue; // and the ground worn bare by those who watch
    const w = b(x / 11 + 40, y / 11, 3), up = y < m - 8; if (p > 1.62 && (up ? w > 0.4 : w > 0.66 && p > 1.95)) ter[i] = TT.FOREST; else if (p > 1.6 && a(x / 9 + 70, y / 9, 3) > 0.56) ter[i] = TT.TALL; }
  for (let y = m + 36; y < m + 62; y++) for (let x = m - 3; x <= m + 2; x++) { const i = y * N + x + Math.round(Math.sin(y / 6)); if (ter[i] >= TT.GRASS) ter[i] = TT.PATH; } // the way up from the water
  const free = function (x0, y0, x1, y1) { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const t = ter[y * N + x]; if (sol[y * N + x] || t === TT.PATH || t <= TT.SAND) return false; } return true; };
  const hides = function (x, y) { for (let j = 0; j <= 12; j += 3) if (y > m && duP((x + 1) * C, (y - j) * C) < 1.4) return true; return DU_CAMP.some(function (q) { return Math.hypot((x + 1) * C - DU_X - q[0], ((y + 1) * C - DU_Y - q[1]) * 1.3) < 62; }); }; // would a tree there stand before the ring, or in one of the tents?
  for (let gy = m - 52; gy < m + 52; gy += 3) for (let gx = m - 68; gx < m + 68; gx += 3) { const x = gx + Math.floor(rnd() * 3), y = gy + Math.floor(rnd() * 3), t = ter[y * N + x], r = rnd(), big = rnd() < 0.4; if (t === TT.FOREST ? r < 0.8 : t === TT.GRASS && r < 0.05) { if (free(x, y, x + 1, y) && !hides(x, y)) { for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) sol[(y - v) * N + x + u] = 2; props.push({ x: (x + 1) * C, y: (y + 1) * C, k: 'hg_tree', s: big ? 2 : 1.5, sol: true, tall: true }); } }
    else if (t === TT.GRASS && r < 0.13) props.push({ x: x * C + 4, y: (y + 1) * C, k: 'hg_tuft', s: 2, sol: false }); else if (t === TT.GRASS && r < 0.24 && free(x, y, x + 2, y + 1)) deco.push({ x0: x, y0: y, x1: x + 2, y1: y + 1, c: ['wyp', 'ryw', 'bw'][Math.floor(rnd() * 3)], round: true }); else if (t === TT.SAND && r < 0.03 && duP(x * C, y * C) > 1.5 && Math.abs(x - m) > 9) { sol[y * N + x] = sol[y * N + x + 1] = 2; props.push({ x: (x + 1) * C, y: (y + 1) * C, k: 'hg_rock', s: 1, sol: true }); } }
  duLamps().forEach(function (q) { props.push({ x: q[0], y: q[1], k: 'cp_lantern', s: 1, sol: false }); });
  for (let y = m - 82; y < m + 82; y++) for (let x = m - 102; x < m + 102; x++) if (ter[y * N + x] === TT.SHAL && [1, -1, N, -N].some(function (o) { return ter[y * N + x + o] === TT.SAND; }) && islHash(x, y, seed + 5) < 0.3) waves.push({ x: x * C + 4, y: y * C + 4, ph: islHash(y, x, seed) * 6.28 });
  return { mp: '', seed: seed, N: N, C: C, ter: ter, sol: sol, hg: hg, towns: [{ cx: m, cy: m, x: DU_X, y: DU_Y, name: 'The ring', rx: 30, ry: 22, r: 240, small: true, lm: 'camp' }], props: props, loot: [], waves: waves, tsty: new Uint8Array(N * N), deco: deco, reg: new Uint8Array(N * N), rgd: new Uint8Array(N * N), rgc: [], rgb: [], caves: [], brg: brg, brw: new Set() }; }
const DU_CAMP = [[-396, -96], [396, -96]]; // the two tents, one on each side
function duRim(g, k) { const r = g * Math.PI / 180; return [Math.round(DU_X + islCos(r) * DU_RX * k), Math.round(DU_Y + islSin(r) * DU_RY * k)]; } // a place round the ring: at so many degrees, so far out
function duLamps() { return [24, 66, 114, 156, 204, 246, 294, 336].map(function (g) { return duRim(g, 1.13); }); }
const DU_SEATS = [[90, 74, 106, 58, 122], [180, 168, 194, 152, 210, 222], [0, 12, -14, 28, -30, -42]]; // in degrees: where people sit (at the foot of the ring), and the Pokémon of whoever is on the left and on the right
// ----- the match -----
let duQ = null; // the duel that is about to be built (rmPlay, duAlone): { p, T }
function duIs(rule) { return !!rule && (rule.at === 'duel' || btIs(rule)); } // (since 2.75.0 the Battle Tower is built on it: tower.js. Where the two differ, B.bt says so)
function duAlone(T, seed) { const n = brSeedQ, r = brRuleQ, a = mpAny; brSeedQ = seed || Math.floor(Math.random() * 2147483646) + 1; brRuleQ = Object.assign({}, DU_RULE); mpAny = false; duQ = { p: [0, 1], T: T }; try { brStart(); } finally { brSeedQ = n; brRuleQ = r; mpAny = a; duQ = null; } } // against the computer, on this page alone
function duInit(B) { // the island is built, and everybody waits for the others
  if (btIs(B.rule)) { btInit(B); return; }
  const q = duQ || { p: [0, 1], T: [duTeam(duPicks()), duTeam(duPicks())] }, W = function (ni) { const r = RN && ROOM ? ROOM.names[ni] : null; return r && r[4] ? viKin(r[4]) : RN && ni !== RN.me ? [] : ni === B.self.ni ? cpAll() : []; }; B.loot = []; B.mnts = []; B.mntN = null; B.gyms = []; B.marts = []; B.centers = []; B.chp = B.rkt = B.roam = B.ql = B.ob = null;
  const D = B.du = { p: q.p.slice(), T: q.T, m: q.m || null, dd: null, st: 'see', t: B.t, go: 0, end: 0, sd: 0, n: [DU_TEAM, DU_TEAM], fl: [-999, -999], chT: [-999, -999], F: [], P: [], off: -1, s: 0, won: -1 };
  D.T.forEach(function (T) { T.forEach(function (o) { const f = duForm(o[0]); scGet(o[1] ? f + SHI : f, true); brOw(f); cryLoad(f); }); }); // (their pictures, attacks and cries, before they are needed)
  D.p.forEach(function (ni) { scGet(B.nt[ni].dex, true); });
  [0, 1].forEach(function (k) { const S = DU_SEATS[k + 1], mine = D.T[k].map(function (o) { return wnBaby(o[0]); }); W(D.p[k]).filter(function (o) { return o.n > 0 && mine.indexOf(o.d) < 0; }).slice(0, S.length).forEach(function (o, i) { const p = duRim(S[i], 1.24); scGet(o.sh ? o.f + SHI : o.f); D.F.push({ f: o.f, sh: o.sh ? 1 : 0, k: k, i: i, x: p[0], y: p[1], t: -999 }); }); });
  B.nt.forEach(function (t) { if (D.p.indexOf(t.ni) >= 0) return; const p = duRim(DU_SEATS[0][D.P.length % 5], 1.25); D.P.push({ t: t, x: p[0], y: p[1], c: -999 }); }); B.nt.forEach(function (t) { const k = D.p.indexOf(t.ni), at = DU_AT[Math.max(0, k)]; t.x = t.dropX = DU_X + at[0]; t.y = t.dropY = DU_Y + at[1]; t.sky = 0; t.z = 0; });
  B.camX = DU_X; B.camY = DU_Y; B.zk = 0.8; }
function duForm(f) { return BR && BR.bt ? f : brWildForm(f, DU_LV); } // (up in the tower everybody is named as they stand)
function duK(B, t) { return B.du.p.indexOf(t.ni); } // which of the two t is; -1: neither
function duMan(B, k) { return B.nt[B.du.p[k]]; }
function duUp(t) { let n = 0; for (let i = 0; i < t.party.length; i++) if (t.party[i].hp > 0) n++; return n; }
function duMon(o, x, y) { const P = brMon(duForm(o[0]), DU_LV, x, y); if (o[1]) P.shiny = 1; bdJoin(P, 3); return P; }
function duWait(B) { // (from brStep, as long as not everybody is there) your page says by itself that it is ready, once you have seen who faces whom
  if (B.bt) { btWait(B); return; } const D = B.du; if (B.t - D.t < DU_SEE || (B.t - D.t < DU_SEE + DU_LOAD && !duSeen(B))) return; if (!RN) { B.t = 1000; duGo(B); } else if (RN.pick < 0 && !RN.wa) rnPick(B, 0); }
function duSeen(B) { return B.du.T.every(function (T) { return T.every(function (o) { const f = duForm(o[0]); return !!scGet(o[1] ? f + SHI : f, true); }); }) && B.du.p.every(function (ni) { return !!scGet(B.nt[ni].dex, true); }); } // are the pictures of all of them there? (With a slow line it goes on without them after a while)
function duGo(B) { // everybody is there: into the ring
  const D = B.du; D.st = 'set'; D.t = B.t; D.go = B.t + DU_SET; D.end = D.go + DU_LONG; B.ph = 'play'; B.t0 = D.go;
  B.nt.forEach(function (t) { const k = duK(B, t); t.pen = []; t.sky = 0; t.z = 0; t.kills = 0; if (k < 0) { t.alive = false; t.hp = 0; t.outAt = -1; t.elimT = 0; t.poke = null; t.party = []; return; }
    const at = DU_AT[k], w = k ? -1 : 1; t.x = DU_X + at[0]; t.y = DU_Y + at[1]; t.dir = k ? 6 : 2; t.fx = w; t.fy = 0; t.hp = t.mhp; t.landT = B.t; t.bag = Object.assign({}, DU_BAG); t.party = D.T[k].map(function (o) { return duMon(o, t.x + w * 24, t.y + 5); }); t.act = 0; t.poke = t.party[0]; t.poke.fx = w; t.poke.fy = 0; t.pref = brPref(t.poke); if (!t.hum) t.tier = 2; if (B.all.indexOf(t) < 0) B.all.push(t); });
  const s = B.self, P = s.poke; B.learn = []; hc.brMon = -1; if (s.alive) { msndWantMv(P.mv); brMfxWant(P.mv); } else { B.specOn = true; B.spec = duMan(B, 0); } $('battle').classList.remove('brsky');
  if (RN && RN.host) D.p.forEach(function (ni) { const p = RN.peers[ni]; if (p && p.off) D.off = ni; }); duGoFx(B); }
function duHeld(B) { return B.bt ? btHeld(B) : B.ph === 'play' && B.t < B.du.go; } // nobody may do anything yet
function duHush(inp) { inp.mx = inp.my = 0; inp.move = -1; inp.roll = false; inp.cmd = null; held.moveT = held.dodgeT = 0; held.brCmd = null; }
function duTick(B) { // once a tick, after everything else
  if (B.bt) { btTick(B); return; } const D = B.du; if (B.ph !== 'play') return; if (B.t >= D.go && D.st === 'set') { D.st = 'on'; } duFx(B); if (B.won) return;
  if (D.off >= 0) { const t = B.nt[D.off]; D.off = -1; if (t.alive && !t.net) brElim(B, t, null); return; } // (the host) one of the two had left before it began
  for (let k = 0; k < 2; k++) { const t = duMan(B, k), n = t.alive ? duUp(t) : 0; if (n < D.n[k]) { D.n[k] = n; D.fl[k] = B.t; duDownFx(B, k); } if (!t.alive || t.net) continue; if (n) t.duT = 0; else if (!t.duT) t.duT = B.t; else if (B.t - t.duT > DU_FALL) { brElim(B, t, duMan(B, 1 - k)); return; } }
  duSudden(B); }
function duSudden(B) {
  const D = B.du; if (B.t < D.end) return; if (!D.sd) { D.sd = B.t; duLateFx(B); } if (B.t % 20) return; const f = 0.008 + (B.t - D.sd) / 60 * 0.0004; // it gets serious: a fortieth of its health a second for whoever is out, and more and more
  for (let k = 0; k < 2; k++) { const t = duMan(B, k), P = t.poke; if (!t.alive || t.net || !P || P.hp <= 0 || t.sendT > 0) continue; P.hp = Math.max(0, P.hp - Math.max(1, Math.round(P.mhp * f))); if (P.hp <= 0) brFaint(B, t, duMan(B, 1 - k)); } }
function duEnd(B, last) { // (brWin) it is decided
  if (B.bt) { btLost(B); return; }
  const D = B.du, me = duK(B, B.self), w = last ? duK(B, last) : -1; D.won = w; D.s = Math.max(0, Math.round((B.t - D.go) / 60)); D.st = 'end'; D.dd = [duGone(B, 0), duGone(B, 1)]; const o = me >= 0 ? duMan(B, 1 - me) : null; if (RN && !RN.wa && o && w >= 0) duNote(B, o.nick, w === me);
  if (last && (last.net || RN)) { const P = last.poke, T = D.T[Math.max(0, w)].map(function (q) { return duMon(q, last.x, last.y); }), i = P ? T.findIndex(function (q) { return q.dex === P.dex; }) : -1; if (i >= 0) T[i] = P; if (last.net) last.party = T; } /* (another page's three are only known by their number here) */ if (last && !B.wonSelf) { if (me < 0) fmGo(B, last); } duEndFx(B); }
function duNote(B, n, won) { if (st.br.du.l === B.seed) return; st.br.du.l = B.seed; duCount(n, won); } // each duel counts once, also if your page was loaded again after it
function duLeft(B) { const me = duK(B, B.self); if (me >= 0 && !B.won) duNote(B, duMan(B, 1 - me).nick, false); } // (rmBack) you walk out of the ring: then it goes to the other one
function duBack(B) { // (keep.js, rnBack) your line was down, or the match has changed hands: how it stands is in the match itself
  const D = B.du; for (let k = 0; k < 2; k++) D.n[k] = duMan(B, k).alive ? duUp(duMan(B, k)) : 0; }
// ----- the computer: for somebody whose line has dropped, and on your own -----
function duBot(B, t) {
  const D = B.du, k = duK(B, t), F = k < 0 ? null : duMan(B, 1 - k), P = t.poke; if (!F || !F.alive || B.won || B.t < D.go) { t.vx = t.vy = 0; return; } const Q = F.poke && F.poke.hp > 0 ? F.poke : null, X = Q || F, up = P && P.hp > 0, dx = X.x - t.x, dy = X.y - t.y, d = Math.hypot(dx, dy) || 1, pr = Math.max(80, t.pref || 120);
  if (up && P.hp < P.mhp * 0.34 && !P.act && t.bag.hyper > 0 && !(t.itemCd > 0) && B.t % 40 === 7) brUse(B, t, 'hyper'); if (up && P.st && t.bag.fullheal > 0 && !(t.itemCd > 0) && B.t % 60 === 9) brUse(B, t, 'fullheal');
  if (up && --t.think <= 0) { t.think = Math.round((10 + Math.floor(Math.random() * 16)) * (B.bt ? B.bt.H.q : 1)); if (Q) brBotFight(B, t, F); }
  if (!(--t.strT > 0)) { t.strT = 40 + Math.floor(Math.random() * 60); t.strD = Math.random() < 0.5 ? -1 : 1; } let ux = 0, uy = 0, sp = 1.4; const far = d > pr * 1.12 || (F.hum && !brSeen(B, F, P ? P.x : t.x, (P ? P.y : t.y) - 12, 10)); if (!up) { ux = -dx / d; uy = -dy / d; } else if (far) { ux = dx / d; uy = dy / d; } else if (d < pr * 0.55) { ux = -dx / d; uy = -dy / d; } else { ux = -dy / d * t.strD; uy = dx / d * t.strD; sp = 1.15; }
  if (duP(t.x + ux * 22, t.y + uy * 22) > 0.9) { const mx = DU_X - t.x, my = DU_Y - t.y, l = Math.hypot(mx, my) || 1; ux = ux * 0.35 + mx / l; uy = uy * 0.35 + my / l; const h = Math.hypot(ux, uy) || 1; ux /= h; uy /= h; t.strD = -t.strD; t.strT = 40; } // (off the ropes)
  sp *= brSpd(t); const ox = t.x, oy = t.y; if (brTrMove(B.map, t, ux * sp, uy * sp)) t.strD = -t.strD; t.vx = t.x - ox; t.vy = t.y - oy; const v = Math.hypot(t.vx, t.vy); if (v > 0.1) { t.fx = t.vx / v; t.fy = t.vy / v; } t.dir = Math.abs(t.vx) > Math.abs(t.vy) ? t.vx > 0 ? 2 : 6 : t.vy > 0 ? 0 : 4; t.step++; }

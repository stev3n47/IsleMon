'use strict';
// Royale: the ladder (since 2.14.0): every win makes your next match's rivals a little better, from Poké Ball 1 to Champion. It never takes a rung away; you can step down by hand.
const LD_TOP = 12, LD_NM = ['Poké Ball', 'Great Ball', 'Ultra Ball', 'Master Ball'], LD_ID = ['poke', 'great', 'ultra', 'master'], LD_COL = ['#f05a50', '#4f93f0', '#f2c230', '#b06cf0'];
const BR_TIER_MIX = { easy: [0.55, 0.35, 0.10, 0], normal: [0.35, 0.40, 0.20, 0.05], hard: [0.15, 0.35, 0.35, 0.15] }; // who is in a match with one of the three difficulties that stay as they are
const LD_MIX = [BR_TIER_MIX.easy, BR_TIER_MIX.normal, BR_TIER_MIX.hard, [0.03, 0.17, 0.45, 0.35]]; // who is in a match (beginners, good ones, very good ones, leaders) at the rungs 0, 4, 8 and 12; in between, in between
let ldFix = false; // the next match keeps the difficulty this one had, though you have moved on (SAME MATCH after a win): it is not one of the ladder's
function ldNm(n) { return n >= LD_TOP ? 'Champion' : LD_NM[Math.floor(n / 3)] + ' ' + (n % 3 + 1); }
function ldCol(n) { return n >= LD_TOP ? '#ffd23f' : LD_COL[Math.floor(n / 3)]; }
function ldOf(v) { const m = /^l(\d\d?)$/.exec(v || ''); return m && +m[1] <= LD_TOP ? +m[1] : -1; } // a difficulty as a rung ('l7'); -1 for one of the three that stay as they are
function ldIs(v) { return v === 'easy' || v === 'normal' || v === 'hard' || ldOf(v) >= 0; }
function ldDiff() { const L = st.br && st.br.ld; return !L ? '' : L.on ? 'l' + L.n : st.diff; } // how good your rivals are when nothing else is said ('' while the page is still loading: a link's rules are read before your save is)
function ldMix(v) { const n = ldOf(v); if (n < 0) return BR_TIER_MIX[v] || BR_TIER_MIX.normal; const i = Math.min(2, Math.floor(n / 4)), k = (n - i * 4) / 4; return LD_MIX[i].map(function (a, j) { return a + (LD_MIX[i + 1][j] - a) * k; }); }
function ldTier(v) { const n = ldOf(v); return n < 0 ? v === 'easy' ? 1 : v === 'hard' ? 3 : 2 : n < 3 ? 1 : n < 8 ? 2 : 3; } // and how good your own rival is
function ldHard(v) { return v === 'hard' || ldOf(v) >= 8; } // (the graver music)
function ldSay(v) { const n = ldOf(v); return n < 0 ? v + ' difficulty' : 'rivals of ' + ldNm(n); }
function ldWho(v) { const M = ldMix(v), N = M.map(function (a) { return Math.floor(a * 23); }); let left = 23 - N.reduce(function (a, b) { return a + b; }, 0); // of the 23, how many of each
  M.map(function (a, i) { return [a * 23 - N[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) { if (left > 0) { N[q[1]]++; left--; } });
  const L = [plur(N[0], 'beginner'), N[1] + ' good', N[2] + ' very good', plur(N[3], 'leader')].filter(function (t, i) { return N[i] > 0; }); return L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]; }
function ldRead(v, cnt, wins) { const o = { on: true, n: 0, b: 0, c: 0, l: 0 }; // out of a save (n: the rung you are on, b: your highest, c: wins as Champion, l: matches in a row without a win)
  if (!v || typeof v !== 'object') { o.n = o.b = Math.min(4, wins); o.on = st.diff === 'normal'; return o; } // (a save from before: your wins count, as far as the difficulty you know. Whoever had chosen Easy or Hard keeps it)
  o.on = v.on !== false; o.b = Math.min(LD_TOP, cnt(v.b)); o.n = Math.min(o.b, cnt(v.n)); o.c = cnt(v.c); o.l = cnt(v.l); return o; }
function ldFor(rule) { return !RN && st.br.ld.on && !rule.diff && !brRuleAny(rule) ? st.br.ld.n : -1; } // the rung a match is played on; -1: none (in a room, today's match, practice, a difficulty of your choice)
function ldDone(B) { // a match has gone into your record
  const L = st.br.ld, n = B.rank; if (!(n >= 0) || B.rkR) return; if (B.place > 1) { if (!B.rkL && !B.rule.dare) { B.rkL = true; L.l++; } return; }
  L.l = 0; if (n >= LD_TOP) L.c++; L.n = Math.min(LD_TOP, Math.max(L.n, n + 1)); L.b = Math.max(L.b, L.n); B.rkR = { a: n, b: L.n, c: L.c }; }
function ldStep(d) { const L = st.br.ld; L.n = clamp(L.n + d, 0, L.b); L.l = 0; save(); }
// ----- its pictures -----
function ldCup(g, x, y, k) { // the Champion's cup, 11 by 12 squares, its foot at (x, y)
  const P = ['.yyyyyyyyy.', 'yoywyyyyyoy', 'y.owyyyyo.y', 'yoowyyyyooy', '.yowyyyyoy.', '...wyyyo...', '....yyo....', '.....y.....', '.....y.....', '....yyo....', '...ooooo...', '...bbbbb...'], C = { y: '#ffd23f', o: '#c8861c', w: '#fff6c8', b: '#5b3a22' };
  for (let j = 0; j < 12; j++) for (let i = 0; i < 11; i++) { const c = C[P[j][i]]; if (c) { g.fillStyle = c; g.fillRect(x + (i - 5.5) * k, y + (j - 12) * k, k, k); } } }
function ldMark(g, n, x, y, s, dim) { // a rank's sign centred on (x, y), about s across: its ball with one to three stars' worth of pips, or the cup
  const a = g.globalAlpha; if (dim) g.globalAlpha = a * 0.4; if (n >= LD_TOP) ldCup(g, x, y + s / 2, s / 12); else { brIcon(g, LD_ID[Math.floor(n / 3)], x, y - s * 0.1, s / 30); const m = n % 3 + 1; for (let i = 0; i < 3; i++) { const px = x + (i - 1) * s * 0.3, r = s * 0.1; g.fillStyle = '#0a0e1c'; g.fillRect(px - r - 1, y + s * 0.42 - 1, r * 2 + 2, r * 2 + 2); g.fillStyle = i < m ? ldCol(n) : '#4c5470'; g.fillRect(px - r, y + s * 0.42, r * 2, r * 2); } } g.globalAlpha = a; }
function ldPaint(g, W, H, f, o) { // the way up: thirteen steps in a hillside at sunset, you on yours (o.x: it may be between two, on the way), your rival two behind or ahead (o.r), and the cup on top
  const px = function (c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, N = LD_TOP + 1, sw = Math.floor((W - 6) / N), x0 = Math.floor((W - sw * N) / 2), rise = 4, base = H - 9, top = function (i) { return base - 5 - i * rise; };
  [['#3a3f86', 0, 12], ['#5a4a9a', 12, 9], ['#8a5aa6', 21, 8], ['#c46f9e', 29, 7], ['#ee9a86', 36, 7], ['#ffc584', 43, H]].forEach(function (b) { px(b[0], 0, b[1], W, b[2]); });
  for (let i = 0; i < Math.ceil(W / 9); i++) { const x = Math.imul(i + 3, 2654435761) >>> 8, y = (x >>> 9) % 22; if ((i * 7 + (f >> 3)) % 9) px(i % 3 ? '#c9c4f0' : '#ffffff', x % W, y, 1, 1); }
  { const sx = Math.round(W * 0.2); for (let r = 0; r < 12; r++) { const w = Math.round(Math.sqrt(144 - r * r)) * 2; px(r > 6 ? '#fff6d0' : r > 2 ? '#fff0b0' : '#ffdf90', sx - w / 2, base - 12 - r, w, 1); } }
  for (let i = 0; i < Math.ceil(W / 60) + 1; i++) { const x = ((i * 71 - f * 0.12) % (W + 60) + W + 60) % (W + 60) - 40, y = 14 + i * 11 % 17; px('#f7b7b0', x, y + 2, 26, 2); px('#ffd9c0', x + 5, y, 13, 2); px('#d98aa8', x + 3, y + 4, 19, 1); }
  for (let x = 0; x < W; x++) { const h = 7 + Math.sin(x * 0.06) * 4 + Math.sin(x * 0.17 + 2) * 2; px('#7d5a92', x, base - 4 - h, 1, h + 6); } px('#5e8fc0', 0, base - 4, W, 14); for (let i = 0; i < W / 12; i++) px('#a8d0e8', ((i * 23 + f * 0.2) % (W + 6)) - 5, base - 3 + i % 6, 5, 1);
  for (let i = 0; i < N; i++) { const x = x0 + i * sw, y = top(i), on = i <= o.n, c = ldCol(i), last = i === N - 1, w = last ? W - x : sw; // each step: grass on top, rock under it, a band of its rank's colour once you have been there
    px('#4a3a4e', x, y, w, H - y); px('#6a5262', x, y + 3, w - 1, H - y); for (let k = 0; k < (H - y) / 7; k++) { px('#7e6470', x + (k * 5 + i * 3) % Math.max(1, sw - 4), y + 7 + k * 7, 3, 1); px('#553f50', x + (k * 7 + i * 5) % Math.max(1, sw - 3), y + 10 + k * 7, 2, 1); }
    px(on ? '#6fc05a' : '#4f7a56', x, y, w, 2); px(on ? '#a5e07a' : '#648f66', x, y, w, 1); px(on ? '#3f8c48' : '#3e6148', x, y + 2, w, 1); px(on ? c : '#5c5468', x, y + 4, w - 1, 2); if (on) px(mixHex(c, 0.45), x, y + 4, w - 1, 1); }
  for (let q = 0; q < 4; q++) { const x = x0 + (q * 3 + 1) * sw + sw / 2, y = top(q * 3 + 1) + 12, on = o.b >= q * 3, a = g.globalAlpha; if (!on) g.globalAlpha = 0.35; px('rgba(20,14,30,.35)', x - 5, y + 6, 11, 1); ldBall(g, q, Math.round(x - 4), Math.round(y - 4)); g.globalAlpha = a; }
  { const x = x0 + LD_TOP * sw + Math.max(sw, 12) / 2, y = top(LD_TOP); if (o.b < LD_TOP) g.globalAlpha = 0.75; if (o.x < LD_TOP - 0.4) ldCup(g, Math.round(x) + 0.5, y, 1); g.globalAlpha = 1; if ((f >> 2) % 9 === 0) px('#ffffff', x - 3, y - 10, 1, 3); }
  const who = function (d, at, dir, hop, k) { const set = d ? scGet(d, true) : null, x = x0 + (at + 0.5) * sw, y = top(Math.round(at)) + 1 - hop; if (!set) return !d; px('rgba(20,14,30,.4)', x - 6, y + hop - 1, 12, 2); g.imageSmoothingEnabled = false; scDraw(g, set, hop || k ? 'Walk' : 'Idle', f * 5, dir, Math.round(x), Math.round(y), 1); return true; };
  let ok = true; if (o.r) ok = who(o.r, o.ra, o.ra > o.x ? 6 : 2, 0, 0); return who(o.m, o.x, 2, o.hop || 0, o.hop) && ok; }
function ldBall(g, q, x, y) { // a ball, nine squares across, in the colours of its rank
  const R = ['..kkkkk..', '.krrwwrk.', 'krrwwrrrk', 'krrrrrrrk', 'kkkkwkkkk', 'kssswsssk', 'kssssssgk', '.ksssggk.', '..kkkkk..'], D = [{ r: '#f04848', w: '#ffb0a0' }, { r: '#3f7fe8', w: '#f05a50' }, { r: '#30303c', w: '#ffd23f' }, { r: '#8a48d0', w: '#ff9ad0' }][q], C = { k: '#1c1626', s: '#ffffff', g: '#c4c8dc', r: D.r, w: D.w };
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { let c = R[j][i]; if (c === '.') continue; c = j === 4 && c === 'w' || j === 5 && c === 'w' ? '#ffffff' : C[c]; g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } }
function ldRes(B, x, y, W) { // on the result card: your rank, which moves up before your eyes after a win, and how it stands between you and your rival
  if (!B.ldT) B.ldT = B.t; const V = st.br.rv, two = B.rank >= 0 && B.rvR && V, w = two ? (W - 8) / 2 : W, T = B.t - B.ldT, box = function (bx, c) { hudRound(ctx, bx, y, w, 40, 10); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); if (c) { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); } },
    say = function (bx, a, b, ca) { const m = w - 50; ctx.textAlign = 'left'; let f = 14; do ctx.font = '900 ' + --f + 'px "Trebuchet MS",system-ui,sans-serif'; while (f > 10 && ctx.measureText(a).width > m); ctx.fillStyle = ca; ctx.fillText(a, bx + 42, y + 18, m); ctx.font = '700 10px system-ui,sans-serif'; ctx.fillStyle = '#aab4d2'; ctx.fillText(b, bx + 42, y + 32, m); };
  if (B.rank >= 0) { const R = B.rkR, up = R && (RMQ.matches || T > 40), n = up ? R.b : B.rank, k = up && !RMQ.matches ? clamp((T - 40) / 26, 0, 1) : 1; if (R && T === 41 && !B.ldS) { B.ldS = true; sfx('lvl'); brBuzz(120, 0.6, 0.4); }
    box(x, up ? ldCol(n) : ''); if (k < 1) { ctx.globalAlpha *= 1 - k; pxRing(ctx, x + 21, y + 19, 10 + k * 26, 10 + k * 26, ldCol(n)); ctx.globalAlpha /= 1 - k; } ldMark(ctx, n, x + 21, y + 18, 24 * (k < 1 ? 1 + Math.sin(k * Math.PI) * 0.35 : 1));
    say(x, ldNm(n) + (n >= LD_TOP && st.br.ld.c > 1 ? ' ×' + st.br.ld.c : ''), !R ? 'A win takes you up' : R.a === R.b ? 'Still the best there is' : up && n >= LD_TOP ? 'The top of the ladder!' : up ? 'Up from ' + ldNm(R.a) : 'Moving up…', ldCol(n)); }
  if (B.rvR && V) { const bx = two ? x + w + 8 : x; box(bx, B.rvR > 0 ? '#6ae08a' : ''); drawPortraitCircle(ctx, B.rv.dex, bx + 21, y + 20, 13); say(bx, rvRes(V, B.rvR), rvScore(V), B.rvR > 0 ? '#8ff0b0' : '#ffb0a8'); } ctx.textAlign = 'left'; }

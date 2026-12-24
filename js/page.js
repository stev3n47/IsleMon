'use strict';
// The start screen: how a match goes or your record, today's match, the difficulty, and the Pokédex, a guide to the island's Pokemon that fills in. PLAY itself and the sheets for a room
// and for changed rules are the game's (js/royale/).
const DIFF_SAY = { easy: 'More than half of your rivals are beginners: slow to react, wide of the mark.', normal: 'A mix of beginners and good trainers, with a leader or two.', hard: 'Good trainers for the most part, and three or four who hardly miss.' };
function lobbyDraw() { // after a match, and as the page opens
  const R = st.br, r = $('rec'), out = function (n, v, c) { const d = el('div', c || ''); d.appendChild(el('dt', '', n)); d.appendChild(el('dd', '', String(v))); r.appendChild(d); };
  $('steps').classList.toggle('hid', R.n > 0); r.classList.toggle('hid', !R.n); r.textContent = '';
  if (R.n) { out('Best place', '#' + R.best, R.best === 1 ? 'w' : ''); out(R.w === 1 ? 'Win' : 'Wins', R.w, R.w ? 'w' : ''); out('Played', R.n); out('KOs', R.k); out('Caught', R.c); out('Pokédex', R.dx.length); r.lastElementChild.querySelector('dd').appendChild(el('small', '', '/' + brDexSet().size)); }
  { const Q = R.q; $('brqks').textContent = '12 trainers in one circle, about 6 minutes.' + (Q.n ? ' Best #' + Q.best + (Q.w ? ', ' + plur(Q.w, 'win') : '') + ' in ' + plur(Q.n, 'match', 'matches') + '.' : ''); }
  dayDraw(); gdMark(); whoCard(); bdgDraw(); hofDraw(); diffDraw();
}
function bdgDraw() { // your Gym badges (since 2.12.0): the ones you haven't won as shadows
  const R = st.br.bg, n = R.filter(Boolean).length, p = $('bdgp'); $('bdgn').textContent = n + ' of ' + GY_LEAD.length; p.textContent = '';
  GY_LEAD.forEach(function (L, i) { const b = el('button', R[i] ? 'on' : ''), pc = el('i'), at = L.at === 'DOJO' ? 'the Fighting Dojo' : L.at; b.type = 'button'; pc.style.backgroundImage = 'url(' + GY_URL + ')'; pc.style.backgroundPosition = -32 * i + 'px -64px'; b.appendChild(pc); b.setAttribute('aria-label', L.badge + (R[i] ? '' : ': not yet yours')); b.onclick = function () { p.querySelectorAll('.at').forEach(function (q) { q.classList.remove('at'); }); b.classList.add('at'); $('bdgs').textContent = L.badge + ': ' + L.n + ', ' + at + '. ' + (R[i] ? 'Beaten ' + (R[i] === 1 ? 'once' : R[i] === 2 ? 'twice' : R[i] + ' times') + '.' : L.ty + ' types.'); }; p.appendChild(b); });
  $('bdgs').textContent = n ? n < GY_LEAD.length ? 'Every match, some of the Leaders are on the island. Look for their Gyms on the map.' : 'All of them. Nobody can teach you anything now.' : 'Walk into a town’s Gym, beat the Leader’s three Pokémon and the badge is yours for good.'; }
let dayOn = 0; function dayDraw() { // the card of today's match: its six partners, and how your first try went (since 2.4.0)
  const n = brDayNow(), D = st.br.day, had = !!D && D.d === n; $('todayd').textContent = brDayName(n);
  if (dayOn !== n) { dayOn = n; const p = $('todayp'); p.textContent = ''; brStartOffer(brDaySeed(n)).forEach(function (d) { const im = pimg(d); im.style.setProperty('--c', TCOL[BYDEX[d].ty[0]]); p.appendChild(im); }); }
  $('todays').textContent = had ? 'Your first try is the one that counts. Play it again if you like: a new one comes at midnight.' : 'The same island for everyone, new every day. Pick one of these six and see how far you get.';
  $('todayr').classList.toggle('hid', !had); if (had) { const t = brResTxt(D.p, BR_ROSTER, D.k, D.c, D.s), i = t.indexOf(' · '); $('todayn').textContent = t.slice(0, i); $('todayk').textContent = t.slice(i + 3); const F = fmDay(D); if (F) fmFile(F); } // (its picture, ready for SHARE)
}
// ===== THE HALL OF FAME (since 2.13.0): your wins, the last one on the podium =====
const hofStage = { at: -1, R: null, on: false, raf: 0, f: -1 }; // which win stands there (-1: none yet), whether it can be seen, the last picture drawn
function hofDraw() { hofStage.at = st.br.hf.length - 1; hofPick(); }
function hofPick() {
  const L = st.br.hf, S = hofStage, R = S.R = L[S.at] || null, l = $('hofl'), R0 = st.br, old = R0.w + R0.q.w + R0.t.w - L.length; $('hofn').textContent = L.length ? plur(L.length, 'win') : ''; $('hofr').classList.toggle('hid', !R); l.classList.toggle('hid', L.length < 2);
  if (R) { $('hoft').textContent = brDayName(R.d); $('hofk').textContent = fmMode(R) + ' · ' + plur(R.k, 'KO') + ' · ' + R.c + ' caught · ' + mmss(R.s); fmFile(R); }
  $('hofs').textContent = R ? R.t.map(function (e) { return (e[2] ? '★ ' : '') + BYDEX[e[0]].name + ' Lv ' + e[1]; }).join(' · ') : 'Win a match, and you and your team stand here.' + (old > 0 ? ' (You have won ' + (old === 1 ? 'once' : old + ' times') + ' before this place was built.)' : '');
  if (l.childElementCount !== L.length) { l.textContent = ''; for (let i = L.length - 1; i >= 0; i--) { const W = L[i], b = el('button'), p = el('span'); b.type = 'button'; b.dataset.i = i; W.t.slice(0, 3).forEach(function (e) { p.appendChild(pimg(e[0])); }); b.appendChild(p); b.appendChild(el('b', '', brDayName(W.d))); b.setAttribute('aria-label', 'The win of ' + brDayName(W.d)); b.onclick = function () { S.at = +this.dataset.i; hofPick(); }; l.appendChild(b); } }
  l.querySelectorAll('button').forEach(function (b) { const on = +b.dataset.i === S.at; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); hofRun(); }
function hofRun() { const c = $('hofc'), W = $('hofs').clientWidth, d = devicePixelRatio || 1, k = Math.max(1, Math.round((innerWidth >= 700 ? 3 : 2.4) * d)) / d, w = Math.max(60, Math.floor(W / k)); if (W && c.width !== w) { c.width = w; c.style.width = w * k + 'px'; } if (c.height !== 78) c.height = 78; if (!hofStage.raf && hofStage.on) hofStage.raf = requestAnimationFrame(hofStep); hofStage.f = -1; }
function hofStep(now) { const S = hofStage, f = Math.floor(now / 83), c = $('hofc'); S.raf = S.on && !game() && !document.hidden ? requestAnimationFrame(hofStep) : 0; if (f === S.f || !S.raf || (RMQ.matches && S.f >= 0 && S.ok)) return; S.f = f; S.ok = fmPaint(c.getContext('2d'), c.width, c.height, S.R || { p: 1, m: 0, t: [] }, RMQ.matches ? 40 : f, { n: clamp(Math.floor((c.width - 40) / 22) - 1, 2, 6), gap: 38, low: 0, live: true }); }
// ===== WHO YOU ARE (since 2.8.0): your trainer walks the island on their card; the sheet behind it is the game's (js/royale/who.js) =====
function whoCard() {
  const w = brWhoMe(), nx = brWhoNext(), N = brWhoNew(), n = st.br.dx.length; $('whon').textContent = w ? TRAINER[w].name : 'Anyone'; $('who').style.setProperty('--c', w ? TRAINER[w].tone : '#8fd0a0'); $('who').classList.toggle('new', N.length > 0);
  $('whos').textContent = N.length ? 'New: ' + N.slice(0, 2).map(function (d) { return TRAINER[d].name; }).join(' and ') + (N.length > 2 ? ' and ' + (N.length - 2) + ' more' : '') + '!' : nx ? TRAINER[nx[1]].name + ' comes at ' + plur(brWhoAt(nx[1]), 'kind') + ' in your Pokédex. You have ' + n + '.' : 'All 26 are here.'; whoStage.w = w; whoRun(); }
const whoStage = { w: 0, on: false, raf: 0, f: -1 }; // who walks there (0: one after another), whether it can be seen, the last picture drawn
function whoRun() { { const c = $('whoc'), w = innerWidth >= 700 ? 240 : 96; if (c.width !== w) c.width = w; } if (!whoStage.raf && whoStage.on) whoStage.raf = requestAnimationFrame(whoStep); whoStage.f = -1; }
function whoStep(now) { const S = whoStage, f = Math.floor(now / 83); S.raf = S.on && !game() && !document.hidden ? requestAnimationFrame(whoStep) : 0; if (f === S.f || !S.raf) return; if (RMQ.matches && S.f >= 0 && S.still) return; S.f = f; S.still = whoScene($('whoc').getContext('2d'), RMQ.matches ? 40 : f, S.w); } // (12 pictures a second, as pixel art moves; one, and then it rests, for who asked for less motion)
function whoScene(g, f, w) { // sky, sea, hills, trees and grass go by at their own pace while they walk
  const W = g.canvas.width, H = 60, sp = W / 96, px = function (c, x, y, a, b) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); }, md = function (v, m) { return ((v % m) + m) % m; };
  px('#8fd3f5', 0, 0, W, 14); px('#a9e0f7', 0, 14, W, 8); px('#c8eefa', 0, 22, W, 6);
  for (let i = 0; i < 3 * sp; i++) { const x = md(i * 47 - f * 0.12, 47 * Math.ceil(3 * sp)) - 24, y = 5 + i * 5 % 9; px('#ffffff', x, y + 2, 18, 3); px('#ffffff', x + 4, y, 8, 3); px('#dff4fc', x + 1, y + 5, 14, 1); }
  px('#3f8fd0', 0, 28, W, 5); for (let i = 0; i < 6 * sp; i++) px('#9fd8f5', md(i * 19 - f * 0.3, 19 * Math.ceil(6 * sp)) - 6, 29 + i % 3, 5, 1);
  for (let x = 0; x < W; x++) { const u = x + f * 0.4, h = 5 + Math.sin(u * 0.07) * 4 + Math.sin(u * 0.19 + 1) * 1.6; px('#5fae6a', x, 34 - h, 1, h + 6); px('#7cc77e', x, 34 - h, 1, 1); }
  for (let i = 0; i < Math.ceil(5 * sp); i++) { const x = md(i * 29 - f * 0.9, 29 * Math.ceil(5 * sp)) - 20, k = i % 2; px('#5a3b28', x + 5, 33, 3, 8); for (let r = 0; r < 6; r++) { const a = [5, 9, 11, 13, 13, 9][r]; px(['#7fd06a', '#5cb457', '#479c4e', '#3b8746', '#2f7340', '#276338'][r], x + 6.5 - a / 2, 20 + k * 2 + r * 2.4, a, 3); } }
  px('#66b552', 0, 40, W, 20); px('#79c75f', 0, 40, W, 2); px('#d9bd84', 0, 49, W, 7); px('#c7a66d', 0, 55, W, 1); px('#e8d09c', 0, 49, W, 1);
  for (let i = 0; i < 9 * sp; i++) { const x = md(i * 13.7 - f * 1.5, 13.7 * Math.ceil(9 * sp)) - 5, y = 43 + i * 7 % 5; px('#3f9145', x, y, 1, 3); px('#4fa24d', x + 2, y - 1, 1, 4); px('#3f9145', x + 4, y, 1, 3); if (i % 3 === 0) { px(['#ffd23f', '#ff8ab0', '#ffffff'][i / 3 % 3], x + 2, y - 2, 2, 2); } px('#c2a067', md(i * 23 - f * 1.5, 23 * Math.ceil(9 * sp)), 51 + i % 4, 2, 1); }
  const one = function (d, x) { const set = scGet(d, true); if (!set) return false; px('rgba(40,50,30,.28)', x - 7, 53, 14, 2); px('rgba(40,50,30,.28)', x - 5, 52, 10, 4); const n = set.an.Walk ? 'Walk' : 'Idle'; g.imageSmoothingEnabled = false; scDraw(g, set, n, f * 5, 2, Math.round(x), 54, 1); if (f % 5 === 0) S0.push([x - 5, 54, f]); return true; }, S0 = whoStage.dust || (whoStage.dust = []);
  let ok = true; if (w) ok = one(w, W / 2); else for (let i = 0, m = Math.ceil(2 * sp), T = 64 * m; i < m; i++) { const q = f * 0.9 + i * 64, n = Math.floor(q / T), L = TRAINER_IDS; ok = one(L[(n * 7 + i * 5) % L.length], md(q, T) - 16) && ok; } /* (anyone: they pass one after another) */
  while (S0.length && f - S0[0][2] > 5) S0.shift(); S0.forEach(function (s) { const a = f - s[2]; if (a >= 0) px('rgba(240,222,180,' + (0.8 - a * 0.14).toFixed(2) + ')', s[0] - a * 1.6, s[1] - a * 0.6, 2, 2); });
  for (let i = 0; i < 6 * sp; i++) { const x = md(i * 21 - f * 2.4, 21 * Math.ceil(6 * sp)) - 6; px('#2f7d3c', x, 57, 1, 3); px('#3f9145', x + 1, 55, 1, 5); px('#58ad4f', x + 3, 56, 1, 4); px('#2f7d3c', x + 5, 57, 1, 3); }
  return ok; }
function diffDraw() { // your rank, who that puts in your way, and the three difficulties that stay as they are (since 2.14.0; the difficulty alone before)
  const d = $('diffrow'), L = st.br.ld, V = st.br.rv, n = L.n; d.textContent = '';
  const K = ['ladder', 'easy', 'normal', 'hard'], at = L.on ? 'ladder' : st.diff; K.forEach(function (k, i) { const b = el('button', at === k ? 'on' : '', cap(k)); b.type = 'button'; b.setAttribute('aria-pressed', at === k ? 'true' : 'false'); b.onclick = function () { L.on = k === 'ladder'; if (!L.on) st.diff = k; save(); brgoSub(); diffDraw(); $('diffrow').children[i].focus({ preventScroll: true }); }; d.appendChild(b); });
  $('diffsub').textContent = L.on ? 'Next time: ' + ldWho('l' + n) + '.' : DIFF_SAY[st.diff];
  $('ladn').textContent = ldNm(n) + (n >= LD_TOP && L.c > 1 ? ' ×' + L.c : ''); $('ladn').style.color = ldCol(n); $('lad').classList.toggle('off', !L.on);
  $('lads').textContent = !L.on ? 'Your rank waits for you here. Matches of a fixed difficulty don’t change it.' : n >= LD_TOP ? L.c ? 'Nobody is above you. Can you stay there?' : 'The last step. Win once more and the cup is yours.' : (L.l > 2 && n ? 'A tough step. You can go one down and come back stronger.' : 'Win a match and you go up to ' + ldNm(n + 1) + '. You never fall back.');
  $('laddn').classList.toggle('hid', !L.on || !n); $('ladup').classList.toggle('hid', !L.on || n >= L.b); $('ladb').classList.toggle('hid', !L.on || (!n && n >= L.b));
  $('rvgo').classList.toggle('hid', !V); $('rvn').textContent = V ? V.n + ', your rival' : 'Your rival'; $('rvs').textContent = V ? (V.r ? 'Last time: ' + rvRes(V, V.r).replace(/^You/, 'you') + '. ' : '') + rvScore(V) : 'Somebody out there has an eye on you. You meet in your next match.'; ladRun();
}
// ===== THE LADDER'S PICTURE (since 2.14.0): you on your step, your rival two away: ahead if they lasted longer last time, behind if you did =====
const ladStage = { on: false, raf: 0, f: -1, x: -1, ok: false }; // x: the step you stand on in the picture (after a win you hop up to the new one)
function ladRun() { const c = $('ladc'), W = $('lads').clientWidth, d = devicePixelRatio || 1, k = Math.max(1, Math.round((innerWidth >= 700 ? 3 : 2.4) * d)) / d, w = Math.max(90, Math.floor(W / k)); if (W && c.width !== w) { c.width = w; c.style.width = w * k + 'px'; } ladStage.f = -1; if (!ladStage.raf && ladStage.on) ladStage.raf = requestAnimationFrame(ladStep); }
function ladStep(now) {
  const S = ladStage, f = Math.floor(now / 83), L = st.br.ld, V = st.br.rv; S.raf = S.on && !game() && !document.hidden ? requestAnimationFrame(ladStep) : 0; if (f === S.f || !S.raf || (RMQ.matches && S.f >= 0 && S.ok && S.x === L.n)) return; S.f = f;
  if (S.x < 0 || RMQ.matches || Math.abs(S.x - L.n) > 4) S.x = L.n; let hop = 0; if (S.x !== L.n) { const s = Math.sign(L.n - S.x); S.x = Math.round((S.x + s * 0.125) * 8) / 8; hop = Math.round(Math.sin((S.x - Math.floor(S.x)) * Math.PI) * 9); }
  const me = brWhoMe() || (st.br.hf.length ? st.br.hf[st.br.hf.length - 1].m : 0) || TRAINER_IDS[0], ahead = V && V.r < 0 ? L.n + 2 <= LD_TOP ? 2 : -2 : L.n >= 2 ? -2 : 2; S.ok = ldPaint($('ladc').getContext('2d'), $('ladc').width, 92, RMQ.matches ? 40 : f, { n: L.n, b: L.b, x: S.x, hop: hop, m: me, r: V ? V.d : 0, ra: L.n + ahead });
  $('rvc').classList.toggle('no', !V); S.ok = rvFace($('rvc'), V ? V.d : 30023, RMQ.matches ? 40 : f, 1) && S.ok; } // (not met yet: a shadow)
function rvFace(c, d, f, k) { const g = c.getContext('2d'), s = scGet(d, true); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); if (s) scDraw(g, s, 'Idle', f * 5, 0, c.width / 2, c.height - 6 * k, k); return !!s; }
function rvSheet() { // their name and looks
  const V = st.br.rv, I = TRAINER_IDS, show = function () { $('rvlk').textContent = TRAINER[V.d].name; let n = 0; const go = function () { if (!rvFace($('rvbig'), V.d, 40, 2) && n++ < 40) setTimeout(go, 120); }; go(); }, turn = function (s) { do V.d = I[(I.indexOf(V.d) + s + I.length) % I.length]; while (V.d === brWhoMe()); save(); show(); diffDraw(); };
  if (!V) return; $('rvl').onclick = function () { turn(-1); }; $('rvrt').onclick = function () { turn(1); }; $('rvin').value = V.n; $('rvin').oninput = function () { const n = rmName(this.value); if (n) { V.n = n; save(); diffDraw(); } }; $('rvin').onchange = function () { this.value = V.n; }; $('rvin').onkeydown = function (e) { if (e.key === 'Enter') closeSheet('rvset'); }; show(); openSheet('rvset'); }


// ===== THE ISLAND BEHIND THE TITLE MOVES (since 2.3.0) =====
// A clip of the game (tools/lobby_pictures.js) over the picture, which is its first frame: so the picture is there at once, nothing jumps when the clip
// starts, and where it can't play (no connection, a phone saving power) the picture just stays. It is fetched whole, after the game itself, because
// Safari plays a clip only from a server or a blob that hands it out in parts, and a loop then never waits for the network.
const FILM = { v: null, src: '', url: '', see: true, due: false }; // the clip, where it is from and its blob; see: the top of the page can be seen; due: the game has loaded
function filmOk() { const c = navigator.connection; return !RMQ.matches && !(c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))); } // not for who asked for less motion or less data, nor on a slow line
function filmGet() { // the clip that belongs to the picture on show (an upright phone has its own)
  const im = $('art').querySelector('img'), src = (im.currentSrc || '').replace(/\.webp$/, '.mp4'); if (!FILM.due || !FILM.see || !filmOk() || !/\.mp4$/.test(src) || src === FILM.src) return; FILM.src = src;
  fetch(src).then(function (r) { if (!r.ok) throw r; return r.blob(); }).then(function (b) { if (FILM.src !== src) return; // (turned the other way meanwhile)
    if (FILM.v) FILM.v.remove(); if (FILM.url) URL.revokeObjectURL(FILM.url); const v = FILM.v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.disablePictureInPicture = true; v.disableRemotePlayback = true;
    const on = function () { if (!RMQ.matches) v.classList.add('on'); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); v.addEventListener('timeupdate', function () { if (v.currentTime > 0) on(); }); /* (its first frame is up) */ v.src = FILM.url = URL.createObjectURL(b); im.parentNode.parentNode.appendChild(v); filmRun(); }).catch(function () { if (FILM.src === src) FILM.src = ''; }); }
function filmRun() { // it plays while it can be seen, and never behind a match
  const v = FILM.v; if (!v) return; if (RMQ.matches) v.classList.remove('on'); if (!FILM.see || document.hidden || RMQ.matches) { v.pause(); return; }
  const p = v.play(); if (p) p.catch(function () { addEventListener('pointerup', filmRun, { once: true }); }); } // (an iPhone in Low Power Mode wants a tap first: any will do)
function filmStart() {
  const im = $('art').querySelector('img'), go = function () { setTimeout(function () { FILM.due = true; filmGet(); }, 400); }; if (!window.IntersectionObserver || !window.fetch) return;
  new IntersectionObserver(function (es) { FILM.see = es[es.length - 1].isIntersecting; filmGet(); filmRun(); }).observe($('hero')); // (during a match the whole start screen is away, which counts as out of sight)
  document.addEventListener('visibilitychange', filmRun); im.addEventListener('load', filmGet); if (RMQ.addEventListener) RMQ.addEventListener('change', function () { filmGet(); filmRun(); });
  if (document.readyState === 'complete') go(); else addEventListener('load', go); }

// ===== THE POKÉDEX: the island's Pokemon, what each is like there, and how it grows =====
const GD_WHERE = { tall: 'long grass', forest: 'the woods', rock: 'rocky ground', shore: 'beaches and shallows', grass: 'open grass', water: 'the open sea', snow: 'Mt. Silver', desert: 'the Desert Resort', volcano: 'Mt. Ember', swamp: 'the Great Marsh', moon: 'Mt. Moon', tunnel: 'Rock Tunnel', victory: 'Victory Road', cerulean: 'Cerulean Cave' };
const GD_RIDE = { fly: 'It carries you over anything on the island.', surf: 'It carries you across the water.', land: 'You can ride it, faster than on foot.' };
const GD_SETS = [
  { n: 'Caught', c: '#8fe0ff', dex: 1, has: function (m) { return st.br.dx.indexOf(m.dex) >= 0; } },
  { n: 'Missing', c: '#c5cde4', dex: 1, has: function (m) { return brDexSet().has(m.dex) && st.br.dx.indexOf(m.dex) < 0; } },
  { n: 'Partners', c: '#9be36b', has: function (m) { return brStartPoolGet().indexOf(m.dex) >= 0; } },
  { n: 'Rides', c: '#5ab0ff', has: function (m) { return !!brRideKind({ dex: m.dex, m: m }); } },
  { n: 'Raids', c: '#d69cff', has: function (m) { return gdRaid(m.dex) > 0; } },
  { n: 'Shiny', c: '#ffd23f', has: function (m) { return st.br.sh.indexOf(m.dex) >= 0; } } ];
const gdCards = {}, gdL = MONS.filter(function (m) { return m.dex === 151 || brDexSet().has(m.dex); }); let gdSet = -1, gdReg = -1, gdType = -1, gdCur = null, gdLive = [], gdRaf = 0; // the cards; which set, region and type is chosen; the card that Tab stops at; the moving pictures on the open page
const GD_REG = [['Kanto', 151], ['Johto', 251], ['Hoenn', 386], ['Sinnoh', 493], ['Unova', 649], ['Kalos', 721], ['Alola', 809], ['Galar', 905], ['Paldea', 1025]], gdHead = []; // (since 2.5.0) the regions, each with the last number of its own, and their headings in the grid
function gdRegOf(d) { return GD_REG.findIndex(function (r) { return d <= r[1]; }); }
function gdRaid(d) { return BR_LEGEND.indexOf(d) >= 0 ? 1 : BR_MEGA[d] ? 2 : 0; } // 1 a legendary bird or beast, 2 one that Mega Evolves
let gdHomes = null; function gdHome(dex) { // where it lives, the likeliest place first, and its share of all the wild ones that come (what it grew from counts: a wild one of a higher level has evolved)
  if (!gdHomes) { gdHomes = {}; const land = function (q) { return q[0] !== 'water' && q[0] !== 'shore'; }, all = BR_HABW.filter(land).reduce(function (a, q) { return a + q[1]; }, 0); /* (since 2.19.0 the regions take their share of the land; since 2.20.0 there are the caves as well) */ BR_HABW.map(function (q) { return [q[0], land(q) ? q[1] * (1 - RG_LAND) : q[1]]; }).concat(RG_K.slice(1).map(function (k) { return [k, all * RG_LAND / 4]; })).concat(CV.map(function (q) { return [q.hab, all * 0.05]; })).forEach(function (h) { const L = BR_HAB[h[0]], w = L.map(function (e) { const p = BR_PACK[e[0]]; return e[1] / (p ? (p[0] + p[1]) / 2 : 1); }), sum = w.reduce(function (a, b) { return a + b; }, 0);
    L.forEach(function (e, i) { const put = function (d, v) { const o = gdHomes[d] || (gdHomes[d] = {}), E = BR_EVO[d]; o[h[0]] = (o[h[0]] || 0) + v; if (E) E.forEach(function (n) { put(n[0], v / E.length); }); }; put(e[0], h[1] * e[1] / sum); }); }); }
  const o = gdHomes[dex] || {}; return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).map(function (k) { return [k, o[k]]; }); }
function gdTemper(d) { return d === 11 || d === 14 ? 'Hangs still until it is hit.' : d === 63 || d === 64 ? 'Teleports away when you come close. It is often asleep.' : BR_AGG.has(d) ? 'Attacks your Pokémon on sight.' : BR_SHY.has(d) ? 'Runs away when you come close.' : 'Fights back once you start it.'; }
function gdFrom(dex) { for (const f in BR_EVO) { const e = BR_EVO[f].find(function (q) { return q[0] === dex; }); if (e) return [+f, e[1]]; } return null; } // what it evolves from, and by what
const GD_STONE = { fire: 'a Fire Stone', water: 'a Water Stone', thunder: 'a Thunder Stone', leaf: 'a Leaf Stone', moon: 'a Moon Stone', cable: 'a Link Cable', sun: 'a Sun Stone', ice: 'an Ice Stone', shiny: 'a Shiny Stone' };
function gdEvo(d) { // "From Charmeleon at Lv 25", "At Lv 24 or with a Thunder Stone it becomes Raichu"
  const out = [], f = gdFrom(d), by = function (from, how, to) { const n = brEvoNext(from), lv = n && n[0] === to ? 'at Lv ' + n[1] : '', it = GD_STONE[how] ? 'with ' + GD_STONE[how] : ''; return lv && it ? lv + ' or ' + it : lv || it; };
  if (f) out.push('From ' + BYDEX[f[0]].name + ', ' + by(f[0], f[1], d) + '.');
  const E = BR_EVO[d]; if (E) { if (E.length > 1) out.push('Becomes ' + E.map(function (e) { return BYDEX[e[0]].name + ' ' + by(d, e[1], e[0]); }).join(', ') + '.'); else out.push('Becomes ' + BYDEX[E[0][0]].name + ' ' + by(d, E[0][1], E[0][0]) + '.'); }
  return out.join(' '); }
function typeDots(m) { const w = el('i', 'dots'); m.ty.forEach(function (t) { const d = el('u'); d.style.background = TCOL[t]; d.title = TY[t]; w.appendChild(d); }); return w; }
function gdText(m) { // what the search looks through: its name, types, moves and home
  if (m.gs) return m.gs; const L = BR_LEARN[m.dex] || [], t = [m.name].concat(m.ty.map(function (i) { return TY[i]; })); for (let i = 1; i < L.length; i += 2) t.push(BRM[L[i]].n); gdHome(m.dex).forEach(function (h) { t.push(GD_WHERE[h[0]]); });
  if (AB_OF[m.dex]) t.push(AB_OF[m.dex].n); if (gdRaid(m.dex)) t.push('raid' + (gdRaid(m.dex) > 1 ? ' mega' : ' legendary')); return (m.gs = t.join(' | ').toLowerCase()); }
function gdFilter() {
  const q = $('q').value.trim().toLowerCase(), num = /^#?\d+$/.test(q) ? +q.replace('#', '') : 0; let n = 0; $('qx').classList.toggle('hid', !q);
  const seen = {}; gdL.forEach(function (m) { const ok = (gdSet < 0 || GD_SETS[gdSet].has(m)) && (gdReg < 0 || gdRegOf(m.dex) === gdReg) && (gdType < 0 || m.ty.indexOf(gdType) >= 0) && (!q || (num ? m.dex === num : gdText(m).indexOf(q) >= 0)); gdCards[m.dex].classList.toggle('hid', !ok); if (ok) { n++; seen[gdRegOf(m.dex)] = 1; } }); gdHead.forEach(function (h, i) { h.classList.toggle('hid', !seen[i]); });
  gdStop(gdCur); const on = [gdSet >= 0 ? GD_SETS[gdSet].n : '', gdReg >= 0 ? GD_REG[gdReg][0] : '', gdType >= 0 ? cap(TY[gdType]) : ''].filter(Boolean);
  $('count').textContent = n === gdL.length ? brDexSet().size + ' kinds, from nine regions. Every island has its own mix, about half of them. Nobody has ever met Mew.' : n ? n + ' of ' + (gdSet >= 0 && GD_SETS[gdSet].dex ? brDexSet().size : gdL.length) : on.length ? 'None with ' + on.join(' and ') + ' on. Turn ' + (on.length > 1 ? 'them' : 'it') + ' off, or try another name.' : 'None. Try a name, a type like fire, a move like surf, or a place like the woods.'; }
function gdStop(c) { if (!c || c.classList.contains('hid')) c = gdL.map(function (m) { return gdCards[m.dex]; }).find(function (x) { return !x.classList.contains('hid'); }) || null; if (gdCur && gdCur !== c) gdCur.tabIndex = -1; gdCur = c; if (c) c.tabIndex = 0; } // the grid is one Tab stop: the arrow keys move inside it
function gdArrow(c, e) {
  const k = e.key; if (!/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(k) || e.altKey || e.ctrlKey || e.metaKey) return false;
  const L = gdL.map(function (m) { return gdCards[m.dex]; }).filter(function (x) { return !x.classList.contains('hid'); }), i = L.indexOf(c); if (i < 0) return false;
  const row = function (v) { let j = i + v; while (L[j] && L[j].offsetTop === c.offsetTop) j += v; if (!L[j]) return i; const y = L[j].offsetTop; let b = j; for (; L[j] && L[j].offsetTop === y; j += v) if (Math.abs(L[j].offsetLeft - c.offsetLeft) < Math.abs(L[b].offsetLeft - c.offsetLeft)) b = j; return b; }; // the one above or below, past a region's heading too
  const j = k === 'Home' ? 0 : k === 'End' ? L.length - 1 : k === 'ArrowUp' ? row(-1) : k === 'ArrowDown' ? row(1) : i + (k === 'ArrowLeft' ? -1 : 1), n = L[clamp(j, 0, L.length - 1)]; e.preventDefault(); if (n !== c) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } return true; }
function gdMark() { // what your Pokédex has: a ball on every kind you have had, the others in grey; a gold star on those you have had shiny; and how many
  const X = st.br.dx, N = brDexSet().size, t = $('dext'); X.forEach(function (d) { const c = gdCards[d]; if (!c || c.classList.contains('has')) return; c.classList.add('has'); const s = el('i', 'got'); s.title = 'Caught'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'caught'); c.appendChild(s); });
  gdHead.forEach(function (h, i) { const S = Array.from(brDexSet()).filter(function (d) { return gdRegOf(d) === i; }); h.lastChild.textContent = X.filter(function (d) { return S.indexOf(d) >= 0; }).length + '/' + S.length; }); $('grid').classList.toggle('dex', X.length > 0); $('dexb').style.width = X.length / N * 100 + '%'; t.textContent = ''; t.appendChild(el('b', '', String(X.length))); t.appendChild(document.createTextNode(' of ' + N + ' caught' + (X.length >= N ? '. Your Pokédex is complete!' : X.length ? '' : st.br.c ? '. Until now the game did not note which kinds you caught, so it starts from here.' : '. Every kind you catch or evolve in a match stays here.')));
  if (st.br.sh.length) { t.appendChild(document.createTextNode(' · ')); t.appendChild(el('em', '', '★ ' + st.br.sh.length + ' shiny')); }
  if (!$('gdshiny')) return; ['gdcaught', 'gdmissing'].forEach(function (id, i) { $(id).classList.toggle('hid', !X.length || (i && X.length >= N)); }); if (GD_SETS[gdSet] && GD_SETS[gdSet].dex) gdFilter(); // (not built yet as the page opens)
  const L = st.br.sh, b = $('gdshiny'); L.forEach(function (d) { const c = gdCards[d]; if (!c || c.querySelector('.shs')) return; const s = el('i', 'shs', '★'); s.title = 'You have had a shiny one'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'shiny one caught'); c.appendChild(s); });
  b.classList.toggle('hid', !L.length); b.textContent = '★ Shiny ' + L.length; if (GD_SETS[gdSet] && GD_SETS[gdSet].n === 'Shiny') gdFilter(); }
function gdBuild() {
  const ch = $('chips'), chip = function (t, c, ink, f) { const b = el('button', 'chip', t); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); if (c) { b.style.setProperty('--c', c); b.style.setProperty('--ti', ink); } b.onclick = f; ch.appendChild(b); return b; };
  const show = function () { [].forEach.call(ch.querySelectorAll('.chip'), function (b) { const on = b === all ? gdSet < 0 && gdReg < 0 && gdType < 0 : b === S1[gdSet] || b === R1[gdReg] || b === T1[gdType]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); gdFilter(); }, S1 = {}, R1 = {}, T1 = {};
  const all = chip('All', '', '', function () { gdSet = gdReg = gdType = -1; show(); });
  GD_SETS.forEach(function (s, i) { S1[i] = chip(s.n, s.c, '#16203a', function () { gdSet = gdSet === i ? -1 : i; show(); }); if (s.dex || s.n === 'Shiny') S1[i].id = 'gd' + s.n.toLowerCase(); }); ch.appendChild(el('i', 'sep'));
  GD_REG.forEach(function (r, i) { R1[i] = chip(r[0], '#c5cde4', '#16203a', function () { gdReg = gdReg === i ? -1 : i; show(); }); }); ch.appendChild(el('i', 'sep'));
  TY.forEach(function (t, i) { if (gdL.some(function (m) { return m.ty.indexOf(i) >= 0; })) T1[i] = chip(t, TCOL[i], TINK[i], function () { gdType = gdType === i ? -1 : i; show(); }); });
  const g = $('grid'), F = document.createDocumentFragment();
  gdL.forEach(function (m) { const k = gdRegOf(m.dex); if (!gdHead[k]) { const h = gdHead[k] = el('h3', 'reg', GD_REG[k][0]); h.appendChild(el('small')); F.appendChild(h); } const c = el('div', 'card'); c.setAttribute('role', 'button'); c.tabIndex = -1; c.dataset.dex = m.dex; c.style.setProperty('--c', TCOL[m.ty[0]]); c.appendChild(el('em', '', String(m.dex))); c.appendChild(pimg(m.dex)); c.appendChild(el('span', '', m.name)); c.appendChild(typeDots(m)); gdCards[m.dex] = c; F.appendChild(c); }); g.appendChild(F);
  g.addEventListener('click', function (e) { const c = e.target.closest('.card'); if (c) gdOpen(BYDEX[+c.dataset.dex]); });
  g.addEventListener('focusin', function (e) { const c = e.target.closest('.card'); if (c) gdStop(c); });
  g.addEventListener('keydown', function (e) { const c = e.target.closest('.card'); if (!c || gdArrow(c, e) || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); gdOpen(BYDEX[+c.dataset.dex]); });
  $('q').addEventListener('input', gdFilter); $('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('q').blur(); }); $('qx').onclick = function () { $('q').value = ''; gdFilter(); $('q').focus(); };
  gdMark(); show(); bindSheet('detail'); }
function gdOpen(m) {
  const box = $('dbox'), d = m.dex, X = function (h, t) { if (!t) return; F.appendChild(el('dt', '', h)); F.appendChild(el('dd', '', t)); }, F = el('dl', 'facts'); $('detail').setAttribute('aria-label', m.name); box.textContent = ''; box.scrollTop = 0; gdLive = [];
  box.appendChild(el('div', 'grab')); { const x = el('button', 'shx', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = function () { closeSheet('detail'); }; box.appendChild(x); }
  { const top = el('div', 'dtop'), im = pimg(d, true), t = el('div'), g = el('div'); im.width = im.height = 80; t.appendChild(el('h2', '', m.name)); t.appendChild(el('span', 'num', '#' + String(d).padStart(3, '0'))); m.ty.forEach(function (k) { g.appendChild(tagEl(k)); }); t.appendChild(g); top.appendChild(im); top.appendChild(t); box.appendChild(top); }
  X('Pokédex', st.br.dx.indexOf(d) >= 0 ? 'Caught.' : brDexSet().has(d) ? 'Not caught yet.' : 'Nobody has ever met it on the island.');
  { const A = AB_OF[d]; if (A) X('Ability', A.n + '. ' + A.s); } // (since 2.22.0)
  const wk = [], rs = [], im0 = []; for (let t = 0; t < TY.length; t++) { const e = typeMul(t, m); if (e === 0) im0.push(cap(TY[t])); else if (e > 1) wk.push(cap(TY[t]) + (e >= 4 ? ' ×4' : '')); else if (e < 1) rs.push(cap(TY[t]) + (e <= 0.25 ? ' ×¼' : '')); }
  X('Weak to', wk.join(', ')); X('Resists', rs.join(', ')); X('Immune to', im0.join(', '));
  const H = gdHome(d), sum = H.reduce(function (a, h) { return a + h[1]; }, 0), R = gdRaid(d), names = H.filter(function (h) { return h[1] >= sum * 0.08; }).map(function (h) { return GD_WHERE[h[0]]; });
  X('Lives in', names.length ? cap(names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + (sum < 0.0025 ? '. Rare.' : sum > 0.01 ? '. Common.' : '.') : R ? 'Comes only as a raid.' : 'Never wild.');
  if (names.length) X('Temper', gdTemper(d)); X('Evolves', gdEvo(d));
  { const k = brRideKind({ dex: d, m: m }); X('Ride', k ? GD_RIDE[k] : ''); }
  X('Partner', brStartPoolGet().indexOf(d) >= 0 ? 'Can be one of the six you choose from.' : '');
  X('Raid', R === 1 ? 'Lands in the middle of some matches. Beat it for a Master Ball.' : R === 2 ? 'Comes to the middle of some matches and Mega Evolves. With a Key Stone, yours does too, for 90 seconds.' : '');
  if (R) { const S = SG[R === 2 ? MGA + d : d]; X('Big attack', sgName(S) + ' (as a raid). ' + SG_SAY[S.k] + '.'); }
  box.appendChild(F); GAMES.forEach(function (g) { g.mon(m, box, gdLive); });
  { const L = []; BR_TMS.forEach(function (T, i) { if (brTmOk(d, i)) L.push(BRM[T[1]].n); }); if (L.length) { const p = el('p', 'dwk'); p.appendChild(el('b', '', 'Learns from TMs ')); p.appendChild(document.createTextNode(L.sort().join(', ') + '.')); box.appendChild(p); } }
  { const s = el('div', 'stats2'); ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'].forEach(function (n, i) { const r = el('div', 'stat'), b = el('i'), u = el('u'); u.style.width = Math.min(100, m.st[i] / 1.8) + '%'; b.appendChild(u); r.appendChild(el('span', '', n)); r.appendChild(b); r.appendChild(el('b', '', String(m.st[i]))); s.appendChild(r); }); box.appendChild(s); }
  const cr = el('p', '', 'Sprites: loading artist credits…'); box.appendChild(cr);
  Promise.all([scCredit(d), scCredit(d, true)]).then(function (r) { cr.textContent = r[0].length ? 'Sprites by ' + r[0].join(', ') + (r[1].length ? '; shiny colours by ' + r[1].join(', ') + ',' : '') + ' via PMD Sprite Collab (CC BY-NC 4.0).' : 'Sprites via PMD Sprite Collab, CC BY-NC 4.0 (the list of artists needs a connection).'; });
  openSheet('detail'); if (!gdRaf) gdRaf = requestAnimationFrame(gdLoop); }
function gdLoop(now) { // the moving pictures on the open page; it stops when the page closes
  if (!$('detail').classList.contains('open') || game()) { gdRaf = 0; return; } gdRaf = requestAnimationFrame(gdLoop);
  gdLive.forEach(function (s) { const set = scGet(s.dex, true); if (!set) return; const C = scCell(set, 'Idle', now / 16.7, 0); if (s.a === C.a && s.c === C.col && s.r === C.r) return; s.a = C.a; s.c = C.col; s.r = C.r; const g = s.cv.getContext('2d'); g.clearRect(0, 0, 144, 144); g.imageSmoothingEnabled = false; scDraw(g, set, 'Idle', now / 16.7, 0, 72, s.y, Math.min(4, s.mh / set.h, 144 / C.a.fw), null); }); }

function howNav() { // the sections of How to play, one tap each
  const n = $('howto'); [].forEach.call($('how').querySelectorAll('section'), function (s) { const b = el('button', '', s.querySelector('h3').textContent); b.type = 'button'; b.onclick = function () { s.scrollIntoView({ block: 'start', behavior: RMQ.matches ? 'auto' : 'smooth' }); }; n.appendChild(b); }); }

$('glagain').onclick = function () { glAgain(); this.textContent = game() ? 'The card shows them now' : 'Your next match shows them'; }; $('whogo').onclick = whoOpen; $('todaygo').onclick = brDayGo; $('brqk').onclick = brQuickGo; $('hofsh').onclick = function () { const R = hofStage.R; if (R) { if (navigator.share) brShare(fmTxt(R), location.href.split(/[?#]/)[0], this, 'Share', fmGot(R)); else brShOpen(false, R); } }; $('todaysh').onclick = function () { brDayShare(this); }; document.addEventListener('visibilitychange', function () { if (!document.hidden && !game()) { dayDraw(); whoRun(); } }); // (a page left open overnight shows the new day)
PAGE.first = 'brgo'; PAGE.back = lobbyDraw; PAGE.shiny = function () { gdMark(); if (!game()) whoCard(); };
pageStart(function () { $('skipb').onclick = function () { $('brgo').focus(); }; lobbyDraw(); howNav(); bindSheet('rvset'); $('rvx').onclick = function () { closeSheet('rvset'); }; $('rvgo').onclick = rvSheet; $('laddn').onclick = function () { ldStep(-1); brgoSub(); diffDraw(); }; $('ladup').onclick = function () { ldStep(1); brgoSub(); diffDraw(); }; if (window.IntersectionObserver) new IntersectionObserver(function (es) { ladStage.on = es[es.length - 1].isIntersecting; ladRun(); }).observe($('lad')); else { ladStage.on = true; ladRun(); } addEventListener('resize', ladRun); gdBuild(); filmStart(); if (window.IntersectionObserver) new IntersectionObserver(function (es) { whoStage.on = es[es.length - 1].isIntersecting; whoRun(); }).observe($('who')); else { whoStage.on = true; whoRun(); } if (window.IntersectionObserver) new IntersectionObserver(function (es) { hofStage.on = es[es.length - 1].isIntersecting; hofRun(); }).observe($('hof')); else { hofStage.on = true; hofRun(); } addEventListener('resize', hofRun); music('town'); });

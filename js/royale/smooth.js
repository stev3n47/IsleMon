'use strict';
// Royale: running smoothly on weaker phones (since 2.36.0). Here: what the match's hottest loops share.

// ----- who is near a bot -----
// Every bot looks through everybody on the island 60 times a second. Nearly all of them are wild Pokémon far out of its reach, so where those stand is
// written down once a step, and only one that may be near enough is looked at properly. PF_SLACK: how far one may have been knocked since, within that step.
const PF_SLACK = 96; let pfO = [], pfXY = new Float64Array(512), pfN = 0, pfD2 = 0; // pfD2: how far off the one pfNear found is, squared and weighed
function pfWhere(B) { // (from brStep, before the bots) those in a cave are left out, as the light on them goes by the first look at it, and so is the one that runs, as bots reserve it by looking
  const A = B.all, n = pfN = A.length; if (pfXY.length < n * 2) pfXY = new Float64Array(n * 3); if (pfO.length > n) pfO.length = n;
  for (let i = 0; i < n; i++) { const o = A[i]; if (o.wild && !o.roam && !(o.room && o.room.cave)) { pfO[i] = o; pfXY[i * 2] = o.x; pfXY[i * 2 + 1] = o.y; } else pfO[i] = null; } }
// ----- a list in the order it is drawn -----
let pfK = new Float64Array(512), pfK2 = new Float64Array(512), pfL2 = [];
function pfKeys(n) { if (pfK.length < n) { pfK = new Float64Array(n * 2); pfK2 = new Float64Array(n * 2); } return pfK; }
function pfSort(L) { // sorts L by the numbers in pfK, equal ones staying in their order, as Array.sort does, but without a call and a number made for every comparison
  const n = L.length; let A = L, a = pfK, b = pfK2, C = pfL2; for (let i = 0; i < n; i += 8) for (let j = i + 1, e = Math.min(n, i + 8); j < e; j++) { const k = a[j], q = L[j]; let m = j - 1; while (m >= i && a[m] > k) { a[m + 1] = a[m]; L[m + 1] = L[m]; m--; } a[m + 1] = k; L[m + 1] = q; }
  for (let w = 8; w < n; w *= 2) { for (let i = 0; i < n; i += w * 2) { const m = Math.min(n, i + w), e = Math.min(n, i + w * 2); let p = i, q = m; for (let k = i; k < e; k++) if (q >= e || (p < m && a[p] <= a[q])) { b[k] = a[p]; C[k] = A[p++]; } else { b[k] = a[q]; C[k] = A[q++]; } } const t = a, T = A; a = b; b = t; A = C; C = T; }
  if (A !== L) for (let i = 0; i < n; i++) L[i] = A[i]; pfL2.length = 0; }
// ----- the ground, painted ahead a piece at a time -----
// A chunk of the ground (places.js) takes a weak phone up to a quarter of a second to paint. In view it has to be there, but what is about to come into view, and on the airship the whole island,
// is painted in pieces of 64 x 64 texels (each texel comes from its place alone, so they are the same), a few ms a picture. PF_AHEAD: how many ms, in play, before it, and in play for the rest of the island, where a phone has room for that.
const PF_PC = 64, PF_AHEAD = [2.5, 6, 1]; let pfG = null, pfOwe = 0, pfBusy = 99, pfAX = 0, pfAY = 0; // pfG: the chunk being painted { M, key, c, g, i: pieces done }; pfOwe: ms spent too many, taken off the next pictures; pfBusy: how long the last picture took us
function pfPiece(M, key) { // one more piece of a chunk; the last also looks up what grows on it. True once it is done
  if (!pfG || pfG.M !== M || pfG.key !== key) { const c = document.createElement('canvas'); c.width = c.height = ISL_CB; pfG = { M: M, key: key, c: c, g: c.getContext('2d'), i: 0 }; }
  const P = pfG, n = ISL_CB / PF_PC, ci = key % ISL_NCH, cj = Math.floor(key / ISL_NCH), u = P.i % n, v = Math.floor(P.i / n); if (P.i++ < n * n) { P.g.putImageData(islPaint(M.low ? ieLook0(M) : M, ci * ISL_CH + u * PF_PC * 2, cj * ISL_CH + v * PF_PC * 2, PF_PC).im, u * PF_PC, v * PF_PC); return false; }
  M.chunks[key] = { c: P.c, art: true, gr: mdGrows(M, ci, cj) }; pfG = null; return true; }
function pfChunk(M, ci, cj) { const key = cj * ISL_NCH + ci; if (!pfG || pfG.M !== M || pfG.key !== key || pfG.i < 4) return islBakeChunk(M, ci, cj); while (!pfPiece(M, key)); return M.chunks[key]; } // (in view: the rest of it at once)
function pfNext(M, i0, i1, j0, j1, cx, cy) { // the unpainted chunk among those that lies nearest to cx, cy (the one that is begun first); -1: there is none
  i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(ISL_NCH - 1, i1); j1 = Math.min(ISL_NCH - 1, j1); if (pfG && pfG.M === M && pfG.i && !M.chunks[pfG.key]) { const u = pfG.key % ISL_NCH, v = Math.floor(pfG.key / ISL_NCH); if (u >= i0 && u <= i1 && v >= j0 && v <= j1) return pfG.key; }
  let best = -1, bd = 1e9; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (M.chunks[j * ISL_NCH + i]) continue; const d = (i - cx) * (i - cx) + (j - cy) * (j - cy); if (d < bd) { bd = d; best = j * ISL_NCH + i; } } return best; }
function pfAhead(M, i0, i1, j0, j1, w) { // paints on at the chunk that is wanted next, nearest first and rather the way you are going. w: how eagerly (PF_AHEAD): 0: just outside the view (chunks i0 to i1, j0 to j1), 1 and 2: anywhere on the island. False: there was nothing to do
  if (M.allBaked) return false; let cx = pfAX, cy = pfAY; if (!w) { const x = (i0 + i1) / 2, y = (j0 + j1) / 2; cx = x + clamp(x - pfAX, -1, 1); cy = y + clamp(y - pfAY, -1, 1); pfAX += (x - pfAX) * 0.02; pfAY += (y - pfAY) * 0.02; i0--; i1++; j0--; j1++; } else { i0 = j0 = 0; i1 = j1 = ISL_NCH - 1; }
  let k = pfNext(M, i0, i1, j0, j1, cx, cy); if (k < 0) return false; const ms = PF_AHEAD[w]; if (pfOwe > ms) { pfOwe -= ms; return true; }
  const t0 = performance.now(); let t = t0; do { pfPiece(M, k); t = performance.now(); } while (t - t0 + pfOwe < ms && (k = pfNext(M, i0, i1, j0, j1, cx, cy)) >= 0); pfOwe = Math.min(40, Math.max(0, t - t0 + pfOwe - ms)); return true; }
// ----- the levels of looks -----
// 0: everything. 1: the canvas a step softer, and a fast screen drawn 60 times a second, not 120. 2: also without the small looks (FEEL.lite: the flakes' shade, footprints' puffs, haze, fog).
// 3: also no cloud shadows, and trees that stand still; softer again where a screen has room for it. 4: also only 30 pictures a second (the match itself always runs 60 steps, and is the same at every level).
// LOOKS in Settings and on the pause card: AUTO goes down and up by how long the pictures take (pfJudge), FULL stays at 0, LIGHT never shows more than 2 does.
// A softer canvas still has whole dots: a texel of the ground covers n dots at full sharpness, and fewer at a softer step, never under three fifths of them. How far you see (brZoom, which bots go by) is always that of the full one.
svIn({ pf: 'auto', pfl: 0, pfr: false }, function (s) { if (s.pf === 'full' || s.pf === 'light') st.pf = s.pf; if (s.pfl > 0 && s.pfl < 5) st.pfl = Math.floor(s.pfl); svOn(s, ['pfr']); }); // (pfl: the level the last visit ended on, so a slow phone needn't find it again; pfr: the read-out)
const PF_TOP = 4, PF_WIN = 1500, PF_SLOW = 20, PF_OK = 18.5, PF_ROOM = 12, PF_WAIT = 12000, PF_MAXW = 300000; // a look at the times every PF_WIN ms; slower than PF_SLOW ms a picture is too slow, under PF_OK is fine; PF_ROOM: at most this much work of our own a picture before it dares more; PF_WAIT: how long it has to be fine first
const PF_NAME = ['all of it', 'a softer picture', 'fewer small looks', 'calmer', '30 pictures a second'], PF_MODE = ['auto', 'full', 'light'], PF_MODEN = { auto: 'LOOKS: AUTO', full: 'LOOKS: FULL', light: 'LOOKS: LIGHT' };
function pfNew(lv) { return { lv: lv, d: new Float64Array(400), n: 0, sum: 0, sw: 0, dw: 0, dn: 0, bad: 0, good: 0, wait: PF_WAIT, up: -1e9, clk: 0, rest: 2000, m0: 0, held: false, downs: 0, ups: 0 }; }
function pfFrom() { return st.pf === 'full' ? 0 : Math.max(pfLo(), st.pfl); } // the level to begin with
function pfLo() { return st.pf === 'light' ? 2 : 0; }
let PF = pfNew(pfFrom()), pfOn = false; // (pfOn: the read-out shows)
function pfHas(l) { return l !== 1 || pfDpr() > 1 || (snapM > 0 && snapM < 10); } // does level l save anything here? (the first does nothing for a screen of 60 pictures a second and one dot a point)
function pfJudge(P, d, s, w) { // one more turn of the frame loop: d ms since the last, s ms of it in the match's steps, w ms in the drawing (below 0: none was drawn). Returns the level it should be; only P is changed, so that a test can feed it any times it likes
  if (d > 250) return P.lv; P.clk += d; if (P.rest > 0) { P.rest -= d; return P.lv; } // (the page was away; or a change is still settling)
  P.d[P.n++] = d; P.sum += d; P.sw += s; if (w >= 0) { P.dw += w; P.dn++; } if (P.sum < PF_WIN && P.n < 400) return P.lv;
  const a = P.d.subarray(0, P.n).sort(), m9 = Math.max(1, Math.floor(P.n * 0.9)), load = P.sw / P.n + P.dw / Math.max(1, P.dn), T = P.sum, lo = pfLo(); let m = 0; for (let i = 0; i < m9; i++) m += a[i] / m9; // (the slowest tenth is left out: something arriving is not a slow phone)
  P.n = P.sum = P.sw = P.dw = P.dn = 0; if (P.held && m < 28) P.held = false; const k = P.held ? 2 : 1; // (held: a screen kept at 30 by its phone to save power)
  if (m > PF_SLOW * k) { P.good = 0; if (++P.bad < 2 && m < 36 * k) return P.lv; P.bad = 0; if (P.lv >= PF_TOP) return P.lv; if (!P.m0) P.m0 = m; if (P.clk - P.up < 20000) P.wait = Math.min(PF_MAXW, P.wait * 2.5); // (it had only just gone up: longer until the next try)
    if (P.lv === 3 && !P.held && m > 30 && m < 36 && m > P.m0 * 0.9 && load < 14) { P.held = true; P.m0 = 0; P.lv = lo; } else { P.lv++; if (!pfHas(P.lv)) P.lv++; if (m > 50 && P.lv < 3) P.lv++; } P.rest = 600; P.downs++; return P.lv; } // (three levels gained nothing, and it is steady at 30 with little to do: the screen, not us)
  P.bad = 0; if (P.lv > lo && m < PF_OK * k && load < PF_ROOM * k) { P.good += T; if (P.good >= P.wait) { P.good = 0; P.lv--; if (P.lv && !pfHas(P.lv)) P.lv--; if (P.lv <= lo) P.m0 = 0; P.up = P.clk; P.rest = 600; P.ups++; } } else P.good = 0; return P.lv; }
function pfDpr() { return Math.min(2, window.devicePixelRatio || 1); } // dots a point at full sharpness
function pfRes(l, zk) { // and at level l, zk being how close the camera is
  const b = pfDpr(); if (l < 1 || b <= 1) return 2; const n = Math.max(1, Math.round(brZoom(zk) * 2 * b)), sc = function (k) { return Math.max(1, Math.round(1.3 * k / 2)) / (k / 2); }; let m = n, e = 9; // (sc: how big a body comes out, whose dots are whole too: of the shares there are, the one that changes that least, or everybody would grow by a quarter)
  for (let k = Math.max(1, Math.ceil(n * 0.6)); k < n && !(l > 2 && m < n); k++) if (b * k / n >= 0.999 && Math.abs(sc(k) - sc(n)) < e - 1e-9) { m = k; e = Math.abs(sc(k) - sc(n)); } return b * m / n; }
let pfCl = 1, pfZk = 1, pfTap = -1e9, pfAt = -1e9, pfT0 = 0, pfT1 = 0, pfGone = false; // pfCl: how much of level 3's calm is still to come (1: clouds drift and trees sway, 0: neither; it takes a second or two); pfTap: when you last touched anything; pfAt: when the last picture was drawn; pfT0, pfT1: when this turn's steps and its drawing began; pfGone: this turn doesn't count
function pfFit() { const B = BR; if (!B) return; if (!B.ukGo && B.zk === pfZk) { const c = pfRes(PF.lv, B.zk >= 0.995 ? B.zk : 1); if (Math.abs(c - rsCap) > 1e-6) { rsCap = c; if (Math.abs(Math.min(c, window.devicePixelRatio || 1) - dpr) > 1e-6) rsDue = true; } } pfZk = B.zk; } // the canvas as sharp as the level says, once the camera stands (in a room it is another distance, and so another share)
function pfSet(l) { PF.lv = l; FEEL.lite = l > 1; pfFit(); }
function pfMode(v) { st.pf = PF_MODEN[v] ? v : 'auto'; PF = pfNew(pfFrom()); pfSet(PF.lv); save(); brHudPills(); }
function pfOpen(now) { // from the frame loop, first thing
  pfT0 = performance.now(); pfFit(); const c = PF.lv > 2 ? 0 : 1; if (pfCl !== c) pfCl = Math.abs(c - pfCl) < 0.02 ? c : pfCl + (c - pfCl) * 0.04; }
function pfDue(B, now, idle) { // is a picture due? The match goes on either way
  const i = Math.min(16.7, snapM > 2 ? snapM : 16.7), quiet = now - pfTap > 1200, mg = B.mgr && !brMapLive(B), gap = idle ? (paused && now - pfTap > 6000 ? 500 : 100) : PF.lv > 3 || (mg && quiet) ? 33.4 : PF.lv > 0 ? 16.7 : 0; // (paused, ten a second and, left alone, two; a screen you only read, 30)
  pfT1 = performance.now(); pfGone = idle || paused || !!B.mgr || B.ph === 'pick' || (!!B.self.sky && !(B.map.stkDone && B.map.allBaked)); return !gap || restRs !== rsGen || now - pfAt >= gap - (idle ? 0 : 0.6 * i); }
function pfShut(B, now, d, drawn) { // and last thing: d ms since the last turn, whether a picture was drawn
  const t = performance.now(), s = pfT1 - pfT0, w = drawn ? t - pfT1 : -1; if (drawn) { pfBusy = s + w; if (!paused && now - pfAt < 1000) pfNote(B, now - pfAt, s, w); pfAt = now; }
  if (pfGone) { PF.n = PF.sum = PF.sw = PF.dw = PF.dn = 0; PF.rest = Math.max(PF.rest, 400); } else if (st.pf !== 'full') { const l = PF.lv, q = pfJudge(PF, d, s, w); if (q !== l) { pfSet(q); st.pfl = q; save(); } } if (pfOn) pfShow(now); }
['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(function (k) { window.addEventListener(k, function () { pfTap = performance.now(); }, { passive: true, capture: true }); });
// ----- how it runs, for you and for us -----
// The times of every picture are kept by what was going on, in steps of half a ms (PF_H: [between pictures, steps, drawing]), for this visit only. ?fps=1 in the link, or SPEED READ-OUT in Settings, shows a small box in a match;
// COPY REPORT puts them into a short text for you to paste to us. Nothing in it says who you are, and nothing is sent.
const PF_H = {}, PF_BIN = 160, PF_SEC = [0, 0, 0, 0, 0]; let pfRing = [], pfBox = null, pfBoxT = 0;
function pfKind(B) { // what is going on, in a word
  const s = B.self, Z = B.zone, C = B.map; if (B.ph === 'pick') return 'start'; if (s.sky) return 'airship'; if (B.mgr) return 'menu'; if (s.room) return s.room.cave ? 'cave' : 'indoors'; if (B.raid && B.raid.alive && Math.abs(B.raid.poke.x - s.x) + Math.abs(B.raid.poke.y - s.y) < 420) return 'raid';
  if (B.t - (s.fightT || -1e9) < 180) return 'fight'; if (Z.phase > 0 && Math.hypot(B.camX - Z.cx, B.camY - Z.cy) > Z.r - 420) return 'storm'; const r = rgAt(C, B.camX, B.camY); return r > 0 && r < 5 ? ['', 'snow', 'desert', 'volcano', 'marsh'][r] : B.town >= 0 ? 'town' : WX.r > 0.3 ? 'rain' : 'meadow'; }
function pfNote(B, d, s, w) { // one picture: d ms after the last, s ms of steps before it, w ms to draw it
  const k = pfKind(B), H = PF_H[k] || (PF_H[k] = { n: 0, a: [0, 1, 2].map(function () { return new Uint32Array(PF_BIN + 1); }) }); H.n++; H.a[0][Math.min(PF_BIN, Math.round(d * 2))]++; H.a[1][Math.min(PF_BIN, Math.round(s * 2))]++; H.a[2][Math.min(PF_BIN, Math.round(w * 2))]++; PF_SEC[PF.lv] += d; pfRing.push(d); if (pfRing.length > 300) pfRing.shift(); }
function pfPart(A, n, q) { let c = 0; for (let i = 0; i <= PF_BIN; i++) { c += A[i]; if (c >= n * q) return i / 2; } return PF_BIN / 2; } // the time that a part q of them stayed under
function pfNow() { let sum = 0, n = 0, top = 0; for (let i = pfRing.length - 1; i >= 0 && sum < 4000; i--) { sum += pfRing[i]; n++; if (pfRing[i] > top) top = pfRing[i]; } return { fps: sum ? Math.round(n * 1000 / sum) : 0, top: Math.round(top) }; } // the last four seconds
function pfText() { // the report
  const q = pfNow(), num = function (v) { return v >= PF_BIN / 2 ? '80+' : String(v); }, L = [SITE.name + ' ' + VERSION + ', speed report', 'Screen ' + innerWidth + ' x ' + innerHeight + ', ' + (+(window.devicePixelRatio || 1).toFixed(2)) + ' dots a point, ' + (snapM > 2 ? Math.round(1000 / snapM) : '?') + ' turns a second, ' + (matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'),
    'Canvas ' + cv.width + ' x ' + cv.height + ', view ' + (st.stk ? 'stacked' : 'flat') + ', camera ' + st.cam + ', GPU effects ' + (st.efk ? 'on' : 'off'), 'Looks ' + st.pf + ', level ' + PF.lv + ' (' + PF_NAME[PF.lv] + '), down ' + PF.downs + ', up ' + PF.ups + (PF.held ? ', screen held at 30' : ''), 'Seconds at level 0 to 4: ' + PF_SEC.map(function (v) { return Math.round(v / 1000); }).join(', '), 'Just now ' + q.fps + ' pictures a second, slowest ' + q.top + ' ms', 'What: pictures | ms between them, steps, drawing (middle / 95 of 100)'];
  Object.keys(PF_H).sort(function (a, b) { return PF_H[b].n - PF_H[a].n; }).forEach(function (k) { const H = PF_H[k]; L.push(k + ': ' + H.n + ' | ' + H.a.map(function (A) { return num(pfPart(A, H.n, 0.5)) + ' / ' + num(pfPart(A, H.n, 0.95)); }).join(', ')); }); L.push('My device: '); return L.join('\n'); }
function pfCopy(b) { const t = pfText(), was = b.textContent; (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'COPIED'; setTimeout(function () { b.textContent = was; }, 1600); }, function () { prompt('Copy your report:', t); }); }
function pfPills() { document.querySelectorAll('.lookspill').forEach(function (q) { q.textContent = PF_MODEN[st.pf]; }); document.querySelectorAll('.pfpill').forEach(function (q) { q.textContent = st.pfr ? 'SPEED READ-OUT ON' : 'SPEED READ-OUT OFF'; q.classList.toggle('on', st.pfr); }); document.querySelectorAll('.pfcopy').forEach(function (q) { q.classList.toggle('hid', !pfOn); }); } // (from brHudPills)
function pfPill(k) { // k: 'lookspill', 'pfpill' or, on the pause card while the read-out shows, 'pfcopy'
  const b = el('button', 'pill on ' + k, k === 'pfcopy' ? 'COPY REPORT' : ''); b.type = 'button'; b.onclick = k === 'pfcopy' ? function () { pfCopy(b); } : k === 'pfpill' ? function () { st.pfr = !st.pfr; save(); pfTurn(); } : function () { pfMode(PF_MODE[(PF_MODE.indexOf(st.pf) + 1) % 3]); }; return b; }
function pfTurn() { pfOn = st.pfr || QS.get('fps') === '1'; if (pfOn && !pfBox) { pfBox = el('div'); pfBox.id = 'pfbox'; const t = el('span'), b = el('button', '', 'COPY REPORT'); b.type = 'button'; b.tabIndex = -1; b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.addEventListener('pointerup', function (e) { e.stopPropagation(); pfCopy(b); }); pfBox.appendChild(t); pfBox.appendChild(b); $('battle').appendChild(pfBox); } if (pfBox) pfBox.classList.toggle('hid', !pfOn); pfPills(); } // the box there or gone (the pause card has the button too, for keys and a controller; a tap on the box must not reach the game)
function pfShow(now) { if (now - pfBoxT < 500) return; pfBoxT = now; const q = pfNow(); pfBox.firstChild.textContent = q.fps + ' pictures/s\nslowest ' + q.top + ' ms\nlevel ' + PF.lv + ' of ' + PF_TOP; }

'use strict';
// Royale: photo mode (since 2.61.0). PHOTO MODE on the pause card: the card and the whole display step aside, the match stands still, and you move the camera about, choose the hour, the colours and the frame, and take a picture to keep or send.
// ===== THE CAMERA =====
// It only looks. What it moves for the picture (the camera, the hour, which way you and your Pokemon face) it puts back as you leave, and the match takes no step meanwhile. So it is not there in a room, where the match goes on.
let PH = null; // while you take pictures: { B, was: what to put back, ox, oy: where you are, x, y: what the camera looks at, r: how far it may go from you, z, zt: how close (now, and on its way to), gx, gy, gz: the controller's sticks, mv: when it last moved, pt: the fingers on the picture, o: what is chosen, team: the rest of your team, a, pa: how far the camera was turned as you all turned to it and lined up, snap, fl: when it last flashed, el: its buttons }
const PH_KEEP = { look: 0, focus: 0, frame: 0 }; // these three are as you left them, for the visit
const PH_SET = [ // [what, its name, its sign (the page's), the sign's colour, what it can be]
  ['light', 'Light', 'gpu', '#d8921c', ['As it is', 'Day', 'Late sun', 'Sunset', 'Dusk', 'Night']],
  ['look', 'Colours', 'looks', '#d9508f', ['Natural', 'Bright', 'Golden', 'Cool', 'Old film', 'Ink', '4 greens']],
  ['focus', 'Focus', 'eye', '#2f8f9d', ['All sharp', 'Miniature', 'Close-up']],
  ['frame', 'Frame', 'full', '#3f7fe8', ['None', 'Square', 'Wide', 'Card']],
  ['pose', 'Pose', 'hand', '#a0693c', ['As it is', 'Look here', 'Team']],
  ['names', 'Names', 'text', '#7450dd', ['Off', 'On']]];
const PH_SUN = [null, [0, 0, 12], [0.4, 0, 17.9], [0.76, 0, 19.15], [1, 0, 19.7], [1, 1, 23]]; // the hours: [how far the day is (LT.d), how much later than dusk (LT.n), the hour in your camp]
function phMay(B) { return !!B && !RN && (B.ph === 'play' || B.ph === 'ship') && !!B.self && B.self.alive && !B.won && !fmOn(B) && !B.mgr; }
function phCave(B) { return !!(B.self.room && B.self.room.cave); }
function phPosed(B) { const s = B.self; return s.alive && !s.ride && !s.sky && !s.fi && !B.camp; } // is there anybody to stand differently?
function phTeam(B) { const s = B.self; return s.party.filter(function (P) { return P !== s.poke && P.hp > 0; }).slice(0, 2); }
function phOn() {
  const B = BR; if (PH || !phMay(B)) return; const was = paused; if (!was) togglePause(); if (!paused) return; const s = B.self, P = s.poke, R = s.room;
  PH = { B: B, was: { p: was, cx: B.camX, cy: B.camY, zk: B.zk, ca: B.ca, caT: B.caT, d: LT.d, clk: cpClock, dir: s.dir, P: P, px: P && P.x, py: P && P.y, row: P && P.row, an: P && P.an }, ox: s.sky ? B.camX : s.x, oy: s.sky ? B.camY : s.y - 12, r: R ? 0 : B.camp ? 460 : 320, z: 1, zt: 1, gx: 0, gy: 0, gz: 0, mv: 0, pt: {}, o: Object.assign({ light: 0, pose: 0, names: 0 }, PH_KEEP), team: [], snap: 0, fl: -1e9, el: phEls() };
  if (B.camp || R) { PH.x = B.camX; PH.y = B.camY; if (B.camp) { PH.ox = B.camX; PH.oy = B.camY; } } else { PH.x = PH.ox; PH.y = PH.oy; } /* (indoors and in the camp the camera already knows best) */ $('battle').classList.add('brphoto'); PH.el.bar.classList.remove('hid'); phTiles(); phMoved(); $('phgo').focus({ preventScroll: true }); if (padOn) $('phgo').classList.add('padf'); $('phk').textContent = padOn ? 'Left stick moves · right stick zooms · LB and RB turn · A takes it · B is done' : B.touch ? 'Drag to move · two fingers zoom' : 'Drag or the arrows move · the wheel zooms · [ and ] turn · Enter takes it · Esc is done'; }
function phOff() { // and everything back as it was
  if (!PH) return; const B = PH.B, w = PH.was, s = B.self, P = w.P; PH.el.bar.classList.add('hid'); alAimOff(); PH.el.bar.querySelectorAll('.padf').forEach(function (b) { b.classList.remove('padf'); }); $('battle').classList.remove('brphoto'); held.up = held.dn = held.lf = held.rt = 0;
  B.camX = w.cx; B.camY = w.cy; B.zk = w.zk; B.ca = w.ca; B.caT = w.caT; LT.d = w.d; LT.n = 0; cpClock = w.clk; s.dir = w.dir; if (P) { P.x = w.px; P.y = w.py; P.row = w.row; P.an = w.an; } PH = null; if (BR !== B) return;
  pfTap = performance.now(); if (!w.p) togglePause(); else { const b = $('pzphoto'); b.focus({ preventScroll: true }); if (padOn) b.classList.add('padf'); } }
function phMoved() { if (PH) PH.mv = performance.now(); } // it is drawn at full pace while something moves, and rests in between (pfDue)
function phLive(now) { return !!PH && (now - PH.mv < 500 || now - PH.fl < 400); }
// ----- where it looks -----
function phTurned() { return st.stk && !PH.B.vr ? PH.B.ca || 0 : 0; }
function phPan(dx, dy) { // the view goes so many px along the screen, but never far from you: it is a camera, not a scout
  const B = PH.B, z = B.zoom || 1, a = phTurned(), c = Math.cos(a), s = Math.sin(a), R = B.self.room; let x = PH.x + (c * dx + s * dy) / z, y = PH.y + (c * dy - s * dx) / z;
  if (R) { x = clamp(x, R.x, R.x + R.w); y = clamp(y, R.y, R.y + R.h); } else { const X = x - PH.ox, Y = y - PH.oy, l = Math.hypot(X, Y); if (l > PH.r) { x = PH.ox + X * PH.r / l; y = PH.oy + Y * PH.r / l; } } PH.x = x; PH.y = y; phMoved(); }
function phZoom(k) { PH.zt = clamp(PH.zt * k, 0.72, 3); phMoved(); }
function phTurn(d) { brTurn(PH.B, d); if (!st.stk) toastTop('The camera turns in the stacked view (pause, then View)'); phMoved(); sfx('tick'); }
function phFrame(B, dt) { // from the frame loop, just before the picture is drawn
  if (PH.B !== B || !paused) { phOff(); return; } const k = dt / 16.7, mx = clamp((held.rt || 0) - (held.lf || 0) + PH.gx, -1, 1), my = clamp((held.dn || 0) - (held.up || 0) + PH.gy, -1, 1); if (mx || my) phPan(mx * 8 * k, my * 8 * k); if (PH.gz) phZoom(Math.pow(1.025, -PH.gz * k)); if (B.caT !== undefined && B.caT !== B.ca) phMoved();
  if (PH.z !== PH.zt) { PH.z += (PH.zt - PH.z) * (RMQ.matches ? 1 : 1 - Math.exp(-dt / 70)); if (Math.abs(PH.z - PH.zt) < 0.004) PH.z = PH.zt; phMoved(); } B.zk = PH.was.zk * PH.z;
  if (PH.o.pose === 2 && B.ca === B.caT && PH.pa !== phTurned()) phPose(); // (the camera has been turned: the team lines up for it again)
  const L = phLay(), z = brZoom(B.zk), a = phTurned(), c = Math.cos(a), s = Math.sin(a), ox = (vw / 2 - L.P[0] - L.P[2] / 2) / z, oy = (vh / 2 - L.P[1] - L.P[3] / 2) / z; B.camX = PH.x + c * ox + s * oy; B.camY = PH.y + c * oy - s * ox; } // (its middle is the picture's, not the screen's: the buttons take a part of that)
function phLay() { // what will be on the picture, in screen px: P the island, A with the card's paper round it; b: that paper's edge
  const bar = PH.el.bar.getBoundingClientRect(), side = bar.height > vh * 0.7, F = PH_SET[3][4][PH.o.frame], I = brInset(), full = F === 'None', m = full ? 0 : Math.max(12, Math.min(vw, vh) * 0.035); let x = side && bar.left < vw * 0.3 ? bar.right : 0, w = side ? (x ? vw - x : bar.left) : vw, h = side ? vh : bar.top, y = 0;
  if (!full) { x += m + (x ? 0 : I[0]); w -= m * 2 + I[0] * (x > m + I[0] ? 0 : 1) + (side ? 0 : I[1]); y = m + I[2]; h -= m * 2 + I[2]; } w = Math.max(80, w); h = Math.max(80, h); const n = Math.round;
  if (full) return { A: [n(x), 0, n(w), n(h)], P: [n(x), 0, n(w), n(h)], b: 0, full: true }; const mid = function (q, r) { return [n(x + (w - q) / 2), n(y + (h - r) / 2), n(q), n(r)]; };
  if (F === 'Card') { const u = Math.min(w / 1.09, h / 1.24), A = mid(u * 1.09, u * 1.24), b = n(u * 0.045); return { A: A, P: [A[0] + b, A[1] + b, A[2] - 2 * b, n(u)], b: b }; } const R = F === 'Wide' ? 2.4 : 1, q = Math.min(w, h * R), A = mid(q, q / R); return { A: A, P: A, b: 0 }; }
// ----- its buttons -----
function phEls() { const bar = $('phbar'); if (!bar._ph) { bar._ph = 1; const box = $('phs'); bar.addEventListener('touchend', function (e) { e.stopPropagation(); }); /* (a tap on the match's screen is kept from becoming a click, against zooming by a double tap: screen.js. These are buttons) */
    PH_SET.forEach(function (S) { const b = el('button', 'pht'), t = el('span'); b.type = 'button'; b.id = 'ph' + S[0]; b.appendChild(PAGE.sign(S[2], S[3])); t.appendChild(el('small', '', S[1])); t.appendChild(el('b')); b.appendChild(t); b.onclick = function () { phNext(S[0]); }; box.appendChild(b); });
    $('phx').onclick = phOff; $('phgo').onclick = phSnap; $('phl').onclick = function () { phTurn(-1); }; $('phr').onclick = function () { phTurn(1); }; } return { bar: bar }; }
function phCan(k) { const B = PH.B; return k === 'light' ? !phCave(B) : k === 'pose' ? phPosed(B) : true; } // (no sun in a cave; nobody to pose in the saddle or the sky)
function phTiles() { PH_SET.forEach(function (S) { const b = $('ph' + S[0]); b.classList.toggle('hid', !phCan(S[0])); const v = S[4][PH.o[S[0]]]; b.querySelector('b').textContent = v; b.setAttribute('aria-label', S[1] + ': ' + v); b.classList.toggle('on', PH.o[S[0]] > 0); }); }
function phNext(k) { // a press: the next one it can be
  const S = PH_SET.find(function (q) { return q[0] === k; }), n = k === 'pose' && !phTeam(PH.B).length ? 2 : S[4].length; PH.o[k] = (PH.o[k] + 1) % n; if (k in PH_KEEP) PH_KEEP[k] = PH.o[k]; if (k === 'light') phSun(); if (k === 'pose') phPose(); phTiles(); phMoved(); sfx('tick'); }
function phSun() { const S = PH_SUN[PH.o.light]; LT.d = S ? S[0] : PH.was.d; LT.n = S && !PH.B.camp ? S[1] : 0; cpClock = S && PH.B.camp ? S[2] : PH.was.clk; }
function phPose() { // you and your Pokemon turn to the camera; or the whole team lines up beside you
  const B = PH.B, s = B.self, w = PH.was, P = w.P, n = PH.o.pose; s.dir = w.dir; if (P) { P.x = w.px; P.y = w.py; P.row = w.row; P.an = w.an; } PH.team = []; PH.a = undefined; PH.pa = phTurned(); if (!n) return; if (Math.hypot(PH.x - PH.ox, PH.y - PH.oy) > 40) { PH.x = PH.ox; PH.y = PH.oy; } /* (whoever asks for a pose wants to see it) */ feelOf(s).sq = 0; if (P) { feelOf(P).sq = 0; P.an = 'Idle'; } phFace(); if (n < 2) return; let i = 0;
  const A = phTurned(), c = Math.cos(A), q = Math.sin(A), L = PH_LINE.map(function (o) { return { x: s.x + c * o[0] + q * o[1], y: s.y + c * o[1] - q * o[0] }; }).filter(function (p) { return phClear(B, p.x, p.y); }), at = function () { return L.shift(); };
  if (P && P.hp > 0) { const p = at(); if (p) { P.x = p.x; P.y = p.y; } i = 1; } phTeam(B).forEach(function (M) { const p = at(); if (!p) return; /* (a tunnel can be too narrow for all of you) */ scGet(M.dex, true); PH.team.push({ P: M, x: p.x, y: p.y, z: 0, an: 'Idle', row: 0, big: M.big || 1, fly: brHovers(M), i: i, sh: M.shiny, at: 0 }); i++; }); phFace(); }
const PH_LINE = [[-34, 5], [34, 5], [-64, -3], [64, -3], [0, 28], [-30, -26], [30, -26], [-90, 4], [90, 4], [-16, 26], [16, 26], [-14, -28], [14, -28], [0, 44], [0, -44]]; // where the team stands, along the screen whichever way the camera is turned: the first of these that are free and in full view
function phClear(B, x, y) { // can somebody stand there, with no tree or house before them?
  const M = B.map, s = B.self; if (!islFree(M, x, y) || (s.room || null) !== null && (x < s.room.x + 8 || x > s.room.x + s.room.w - 8)) return false; if (s.room) return true; const a = phTurned(), c = Math.cos(a), q = Math.sin(a);
  for (let j = Math.floor((y - 100) / ISL_CH); j <= Math.floor((y + 130) / ISL_CH); j++) for (let i = Math.floor((x - 100) / ISL_CH); i <= Math.floor((x + 100) / ISL_CH); i++) { const L = i >= 0 && j >= 0 && i < ISL_NCH && j < ISL_NCH ? M.bins[j * ISL_NCH + i] : null; if (L) for (let k = 0; k < L.length; k++) { const p = L[k]; if (p.gone || !(p.tall || p.k === 'bld')) continue; const dx = p.x - x, dy = p.y - y, u = c * dx - q * dy, v = q * dx + c * dy; if (v > 1 && v < islPropH(p) - 6 && Math.abs(u) < islPropW(p) * 0.5 + 8) return false; } } return true; }
function phFace() { const B = PH.B, a = phTurned(), P = PH.was.P; if (!PH.o.pose || a === PH.a) return; PH.a = a; let d = 0; if (a) for (let k = 0; k < 8; k++) if (STK.rowFor(k, a) === 0) d = k; B.self.dir = d; if (P && P.hp > 0) P.row = d; PH.team.forEach(function (q) { q.row = d; }); } // to the front, whichever way the camera is turned
function phEnts(ents) { PH.team.forEach(function (q) { ents.push({ e: 3, y: q.y, t: q, phm: 1 }); }); }
// ----- keys, the controller, the mouse and fingers -----
function phKey(e, k) { const a = document.activeElement, on = a && PH.el.bar.contains(a); if (k === 'escape' || k === 'p' || k === 'backspace') { if (!e.repeat) phOff(); return true; } if (moveKey(k, 1)) return true; if (k === '[' || k === ',' || k === ']' || k === '.') { if (!e.repeat) phTurn(k === '[' || k === ',' ? -1 : 1); return true; } if (k === '-' || k === '_' || k === '=' || k === '+') { phZoom(k === '=' || k === '+' ? 1.12 : 1 / 1.12); return true; }
  if (k === 'enter' || k === ' ') { if (on) return false; if (!e.repeat) phSnap(); return true; } return k !== 'tab'; } // (Enter on a button is the browser's own press, and Tab goes from one to the next)
function phPad(p) { const b = p.b, tap = p.tap, ls = p.ls, rs = p.rs; PH.gx = ls ? ls.x : 0; PH.gy = ls ? ls.y : 0; PH.gz = rs && Math.abs(rs.y) > 0.15 ? rs.y : 0; if (tap(4)) phTurn(-1); if (tap(5)) phTurn(1); if (tap(1) || tap(9)) { phOff(); return; } if (tap(2) || tap(7)) { phSnap(); return; }
  const L = Array.prototype.slice.call(PH.el.bar.querySelectorAll('button')).filter(function (x) { return x.offsetParent; }), i = L.indexOf(document.activeElement), d = p.rep('l', b[14]) || p.rep('u', b[12]) ? -1 : p.rep('r', b[15]) || p.rep('d', b[13]) ? 1 : 0; if (d) { const n = L[i < 0 ? 0 : (i + d + L.length) % L.length]; L.forEach(function (x) { x.classList.toggle('padf', x === n); }); n.focus({ preventScroll: true }); } else if (tap(0)) { if (i >= 0) L[i].click(); else phSnap(); } }
function phDown(e) { e.preventDefault(); PH.pt[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } }
function phMove(e) { const q = PH.pt[e.pointerId]; if (!q) return; const L = Object.keys(PH.pt), o = L.length > 1 ? PH.pt[L.find(function (i) { return +i !== e.pointerId; })] : null, dx = e.clientX - q[0], dy = e.clientY - q[1]; if (o) { const a = Math.hypot(q[0] - o[0], q[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10 && b > 10) phZoom(b / a); phPan(-dx / 2, -dy / 2); } else phPan(-dx, -dy); q[0] = e.clientX; q[1] = e.clientY; }
function phUp(e) { delete PH.pt[e.pointerId]; }
function phWheel(e) { e.preventDefault(); phZoom(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 40 : 1), -120, 120) * 0.0018)); }

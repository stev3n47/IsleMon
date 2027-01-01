'use strict';
// Royale: throwing with skill (since 2.97.0). Hold whatever throws a ball: a ring closes in on the wild Pokémon, and the smaller it is as you let go, the better the throw. A short press throws as ever.
// What a good throw is worth stands in catching.js (TH_M), as the chance is worked out there.
const TH = { on: null, go: null, let: null, hit: null }, TH_TAP = 190, TH_REST = 170, TH_Q = [0.38, 0.66, 0.87]; // (on: the ring that is closing; go: the throw just let go of, for the match's next step; let, hit: what is still to be seen of it)
function thTime(w) { return w.raid || w.roam ? 860 : Math.round(900 + 420 * Math.sqrt(clamp(brRate(w.poke.m) / 255, 0, 1))); } // how long the ring takes to close, in ms: one that is hard to catch gives you less time
function thFar(B, w) { const s = B.self, P = w.poke; return (P.x - s.x) * (P.x - s.x) + (P.y - s.y) * (P.y - s.y) > (BR_BALL_R + 30) * (BR_BALL_R + 30); }
function thMay(B, aim) { // the wild one a ball from you would go at this moment, if nothing is in its way
  const s = B.self; if (B.ph !== 'play' || paused || B.mgr || B.camp || !s.alive || s.sky || s.ride || B.won || esOn(B) || krOn(B)) return null;
  const q = brThrowAt(B, s, aim), w = q.w; return w && !w.gym && !(w.raid && !w.downed) && brBestBall(s, w) && !brBallNo(B, s, w) ? w : null; }
function thDown(B, src, id, f, x, y) { // the key, the button or the ball in your bag goes down. f: what a short press of it does
  const w = thMay(B, id ? 'lock' : true); TH.go = TH.on = null; if (!w) { f(); return; }
  TH.on = { B: B, src: src, id: id || null, f: f, w: w, T: thTime(w), ms: 0, at: performance.now(), q: 0, qt: -1e9, x: x || 0, y: y || 0 }; }
function thAt(H, ms) { const c = (ms - TH_TAP) % (H.T + TH_REST); return ms < TH_TAP || c > H.T ? -1 : c / H.T; } // how far it has closed (0 to 1), or -1 while there is none
function thGrade(H, ms) { const u = thAt(H, ms); return u < TH_Q[0] ? 0 : u < TH_Q[1] ? 1 : u < TH_Q[2] ? 2 : 3; } // 1 nice, 2 great, 3 excellent
function thUp(src, off) { // and comes up again (off: the finger slid away, so it was not meant)
  const H = TH.on; if (!H || H.src !== src) return; TH.on = null; if (!BR || H.B !== BR || paused) return; if (off) { if (H.ms > TH_TAP) sfx('recall'); return; }
  const ms = H.ms + (H.ms ? clamp(performance.now() - H.at, 0, 50) : 0); if (ms < TH_TAP) { H.f(); return; } // (to the millisecond, not to the last picture)
  const u = thAt(H, ms), q = thGrade(H, ms); TH.go = { w: H.w, id: H.id, q: q }; TH.let = { B: BR, w: H.w, r: thSize(H.w) * (u < 0 ? 1 : thK(u)), q: q, t: performance.now() }; held.brCmd = 'ball'; if (q) thSnd(1, q); }
function thGo(B, s) { // the match's next step: the ball leaves your hand (true: that was it, nothing else is to be thrown)
  const G = TH.go; TH.go = null; if (!G) return false; if (!G.w.alive || G.w.cap) return true; brThrowSmart(B, s, G.id, true, G); return true; }
function thPtr(e, up) { // a finger or a mouse button that holds one: lifted, or slid away
  const H = TH.on; if (!H) return; if (H.src === 'm1') { if (e.pointerType === 'mouse' && !(e.buttons & 4)) thUp('m1'); return; } if (H.src !== 'p' + e.pointerId) return;
  if (up) thUp(H.src, e.type === 'pointercancel'); else if (e.pointerType !== 'mouse' && Math.hypot(e.clientX - H.x, e.clientY - H.y) > 76) thUp(H.src, true); }
function thTick(B, dt) { // every picture: the ring closes, in your own time (also where the match runs slower for a moment)
  const H = TH.on; if (!H) return; const s = B.self; H.at = performance.now(); if (H.B !== B || paused || B.mgr || !s.alive || s.sky || B.won || esOn(B) || krOn(B) || PH) { TH.on = null; return; }
  if (!H.w.alive || H.w.cap || H.w.poke.hp <= 0 || s.ride || thFar(B, H.w)) { TH.on = null; if (H.ms > TH_TAP && H.w.alive && !H.w.cap && !s.ride) brTxt(B, s.x, s.y - 62, 'Too far to throw: get closer', '#c5cde4', false, s.y); return; }
  if (!H.ms && s.ballCd > 0) return; H.ms += dt; const q = thGrade(H, H.ms); if (q === H.q) return; H.q = q; H.qt = H.ms; if (q) { thSnd(0, q); buzz(6 + q * 3); padRumble(24, 0, 0.12 + q * 0.1); } } // (your last ball is still on its way out of your hand: it waits for that)
function thLand(B, w, q) { // your ball has reached it
  const P = w.poke, s = B.self; if (!q) return; TH.hit = { B: B, x: P.x, y: P.y, z: P.z || 0, r: thSize(w), ty: P.m.ty, q: q, t: B.t }; s.thr = s.thr || [0, 0, 0]; s.thr[q - 1]++; if (!B.prac) { st.br.th[q - 1]++; save(); } thSnd(2, q); buzz([14, 30, 10 + q * 8]); padRumble(60 + q * 40, 0.1 * q, 0.2 * q); }
function thTip(B) { // it broke free: the moment to say that there is more to a throw
  if (B.tipThr || B.prac || st.br.th[0] + st.br.th[1] + st.br.th[2] > 2) return; B.tipThr = true; brTip(B, brKey(B, 'Hold G and let go while the ring is small: a better throw catches more often', 'Hold up on the D-pad and let go while the ring is small: a better throw catches more often', 'Hold a ball in your bag bar and let go while the ring is small: a better throw catches more often'), true, '', 900); }
function thBusy(B) { return !!(TH.on && TH.on.ms > TH_TAP) || !!(TH.hit && TH.hit.B === B); } // (no other news just now, and no arrow over it)
function thNew() { return st.br.th[0] + st.br.th[1] + st.br.th[2] < 3; } // (the ring says what to do until you have done it three times)

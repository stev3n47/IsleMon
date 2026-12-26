// ===== THE SCREEN STAYS ON (since 2.46.8) =====
// A phone turns its screen off after half a minute without a touch, and the page falls asleep with it. Whoever opened a room, sent the code and put the phone down was gone when the friend came,
// and whoever watched the rest of a match had the screen go dark. So while you wait in a room, or a match is on, the browser is asked to leave the screen on (a wake lock).
// Not for ever: after a while without a touch it may go dark as usual, for the sake of the battery. And not while the match is paused.
'use strict';
const AW_ROOM = 900000, AW_PLAY = 300000; // ms since the last touch or key: in a room (as long as your place in it is kept: RM_BACK), and in a match of your own
let awL = null, awAsk = false, awT = 0, awNo = 0, awN = 0; // the lock; is one asked for?; the last touch; not before (it was refused); how many are in the room
function awWant() { const q = performance.now() - awT; return !document.hidden && (ROOM ? q < AW_ROOM : !!BR && !paused && q < AW_PLAY); }
function awStep() {
  const W = navigator.wakeLock; if (!W) return; const n = ROOM ? (ROOM.names || []).length + (ROOM.seats || []).length : 0; if (n !== awN) { awN = n; awT = performance.now(); } /* (somebody came or left: it goes on being worth it) */
  if (padOn && navigator.getGamepads) { const L = navigator.getGamepads(); for (let i = 0; i < L.length; i++) if (L[i] && (L[i].buttons.some(function (b) { return b.pressed; }) || L[i].axes.some(function (v) { return Math.abs(v) > 0.4; }))) awT = performance.now(); } /* (a controller touches no screen) */
  if (!awWant()) { const l = awL; awL = null; if (l) l.release().catch(function () { }); return; }
  if (awL || awAsk || performance.now() < awNo) return; awAsk = true;
  W.request('screen').then(function (l) { awAsk = false; awL = l; l.addEventListener('release', function () { if (awL === l) awL = null; }); awStep(); }, function () { awAsk = false; awNo = performance.now() + 30000; }); } // (refused with little battery left, or before the first touch: again after the next one)
function awBind() { const f = function () { awT = performance.now(); if (!awL) { awNo = 0; awStep(); } }; ['pointerdown', 'keydown'].forEach(function (k) { window.addEventListener(k, f, { capture: true, passive: true }); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) f(); }); setInterval(awStep, 4000); } // (the browser takes the lock back whenever the page is hidden)

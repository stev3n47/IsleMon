'use strict';
// Royale: the whole screen (since 2.46.14)
// A phone held sideways has little height, and the browser's own bars take a good part of it. FULL SCREEN in Settings and on the pause card gives it to the match. A browser lets a page do that only on a tap or a key:
// so while it is on, the first of them in a match does it, whichever button that is, and RESUME does it again. Leaving it by Esc or the phone's Back pauses the match: the switch to turn it off for good is on that card.
// An iPhone lets no page do it, and an iPad leaves full screen whenever a finger moves down: there is no switch on either (their Home Screen does the same).
svIn({ wide: false }, function (s) { svOn(s, ['wide']); });
let wdBusy = 0, wdLeft = -1e9; // until when nothing is asked for again (one that was turned down would be at every tap), and when full screen was left last
function wdOk() { return !!document.fullscreenEnabled && !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function wdFull() { return !!document.fullscreenElement; }
function wdGo() { // called from a tap or a key: anything else the browser turns down
  if (wdFull() || performance.now() < wdBusy) return; wdBusy = performance.now() + 1500; let p = null; try { p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { }
  if (p) p.catch(function () { wdBusy = performance.now() + 20000; }); }
function wdTap(e) { if (st.wide && e.isTrusted && e.key !== 'Escape' && game() && !paused) wdGo(); }
function wdPill() { const b = el('button', 'pill'); b.type = 'button'; b.classList.add('widepill'); b.onclick = function () { st.wide = !st.wide; save(); wdBusy = 0; brHudPills(); if (st.wide) wdGo(); else if (wdFull()) document.exitFullscreen().catch(function () { }); }; return b; } // the button for it in Settings and on the pause card
function wdPills() { document.querySelectorAll('.widepill').forEach(function (q) { q.textContent = st.wide ? 'FULL SCREEN ON' : 'FULL SCREEN OFF'; q.classList.toggle('on', !!st.wide); }); }
function wdBind() {
  if (!wdOk()) return; ['click', 'pointerup', 'keyup'].forEach(function (k) { addEventListener(k, wdTap); });
  document.addEventListener('fullscreenchange', function () { if (wdFull()) return; wdLeft = performance.now(); const g = game(); if (st.wide && g && !paused && !document.hidden && g.away()) togglePause(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && performance.now() - wdLeft < 300) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); } // (some browsers hand the page the very Esc that ended full screen: the match, just paused, would go on)

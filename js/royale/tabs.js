'use strict';
// ===== THE GAME IN TWO TABS (since 2.46.24) =====
// An invitation opens a tab of its own, and the old one stays. Each had your progress as it was when it opened, and every save wrote all of it back: one switch pressed in the old tab, and the wins, the Pokédex and the medals of the new one were gone.
// Now a tab takes over your progress (st.br) as soon as another one has saved it, in a match too. The switches stay each tab's own, and the last one pressed counts.
const TB_LOAD = SAVE + '-load'; // when a save code was last loaded: that is what you want then, even if it holds less
let tbRaw = null, tbNew = false; // the save as it was when this tab went out of sight; something was taken over and the start screen doesn't show it yet
function tbGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function tbFar(b) { const n = function (q) { return q ? cnt(q.n) : 0; }; return [n(b) + n(b.q) + n(b.t), Array.isArray(b.dx) ? b.dx.length : 0]; } // how far somebody has come: matches and kinds, which only ever grow
function tbTake(raw) { // another tab has saved this
  let s = null; try { s = JSON.parse(raw); } catch (e) { /* no save */ } if (scHold || !s || typeof s !== 'object' || !s.br || typeof s.br !== 'object') return; const a = tbFar(s.br), b = tbFar(st.br);
  if ((a[0] < b[0] || a[1] < b[1]) && !(Math.abs(Date.now() - (+tbGet(TB_LOAD) || 0)) < 1e4)) { save(); return; } // less than you have: from a page of an older version, which knows nothing of all this. Yours goes back in its place
  SV = s; brSvIn(s); tbNew = true; }
function tbShow() { if (tbNew && !document.hidden && !game()) { tbNew = false; if (PAGE.back) PAGE.back(); } } // (in a match: as you leave it)
function tbBind() {
  addEventListener('storage', function (e) { if (e.key === SAVE && e.newValue) tbTake(e.newValue); else if (e.key === KP_KEY) { kpH = undefined; tbNew = true; } tbShow(); }); // (KP_KEY: the match that waits for you)
  document.addEventListener('visibilitychange', function () { if (document.hidden) { tbRaw = tbGet(SAVE); return; } const r = tbGet(SAVE); if (tbRaw !== null && r !== null && r !== tbRaw) tbTake(r); tbRaw = null; tbShow(); }); // (a phone may have had this tab asleep, and nobody told it)
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#scload')) try { localStorage.setItem(TB_LOAD, String(Date.now())); } catch (x) { /* storage is off */ } }, true); }

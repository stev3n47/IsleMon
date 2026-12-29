'use strict';
// ===== THE GAME IN TWO TABS (since 2.46.24) =====
// An invitation opens a tab of its own, and the old one stays. Each had your progress as it was when it opened, and every save wrote all of it back: one switch pressed in the old tab, and the wins, the Pokédex and the medals of the new one were gone.
// Now a tab takes over your progress (st.br) as soon as another one has saved it, in a match too. What the two know is added together (since 2.46.25): what you have won and caught only ever grows, so they agree after one save each, and a page of an older version can't take anything away. The switches stay each tab's own, and the last one pressed counts.
const TB_LOAD = SAVE + '-load'; // when a save code was last loaded: that is what you want then, in every tab, even if it holds less
function tbGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
let tbLd = tbGet(TB_LOAD), tbHad = null, tbRaw = null, tbNew = false; // the code this tab knows of; the save it took over last; the save as it was when it went out of sight; something was taken over and the start screen doesn't show it yet
function tbN(R) { return cnt(R.n) + cnt(R.q.n) + cnt(R.t.n); }
function tbJoin(o) { // o: what this tab had (as st.br); st.br is what another one has saved. Whoever has played more counts, and nothing that either has is lost. Was there anything the other one didn't have?
  const R = st.br; let n = 0; if (tbN(o) > tbN(R)) { const s = JSON.parse(JSON.stringify(R)); Object.assign(R, o); o = s; n = 1; }
  const add = function (a, b) { b.forEach(function (v) { if (a.indexOf(v) < 0) { a.push(v); n++; } }); }, top = function (a, b, not) { for (const k in b) if (!(not && not.test(k)) && b[k] > (a[k] || 0)) { a[k] = b[k]; n++; } };
  add(R.dx, o.dx); add(R.sh, o.sh); add(R.lc, o.lc); top(R.bg, o.bg); for (const m in o.bm) top(R.bm[m] || (R.bm[m] = o.bm[m].map(function () { return 0; })), o.bm[m]);
  const A = R.ml, B = o.ml; for (const k in B.l) add(A.l[k], B.l[k]); top(A.c, B.c, /streak$/); /* (a run of wins may end) */ for (const k in B.e) if (!A.e[k] || A.e[k][0] < B.e[k][0]) { A.e[k] = B.e[k]; if (A.o.indexOf(k) < 0) A.o.push(k); n++; }
  if (alJoined(o.al)) n++; if (ydJoined(o.cp.y)) n++; if (o.bt.n > R.bt.n) { const b = R.bt.b; R.bt = o.bt; R.bt.b = Math.max(b, o.bt.b); n++; } else if (o.bt.b > R.bt.b) { R.bt.b = o.bt.b; n++; } // (since 2.76.0: the album and the tower grow without a match being counted)
  if (n) mlBack(); return n > 0; }
function tbRead(raw, code) { // one save. code: it comes from a save code, and takes the place of everything
  let s = null; try { s = JSON.parse(raw); } catch (e) { /* no save */ } if (!s || typeof s !== 'object' || !s.br || typeof s.br !== 'object') return false;
  const o = JSON.parse(JSON.stringify(st.br)); SV = s; if (code) st.br.day = null; brSvIn(s); tbNew = true; return !code && tbJoin(o); }
function tbTake(raw) { // another tab has saved this
  const cur = tbGet(SAVE), ld = tbGet(TB_LOAD); if (scHold || !cur || cur === tbHad) return; tbHad = cur; // (a tab that was asleep hears of all the saves it missed, one after the other: only what is there now counts)
  if (ld !== tbLd) { tbLd = ld; tbRead(cur, true); return; }
  if (raw !== cur) tbRead(raw); if (tbRead(cur)) save(); } // (raw !== cur: both have saved at the same moment, and what is there is this tab's own)
function tbShow() { if (tbNew && !document.hidden && !game()) { tbNew = false; if (PAGE.back) PAGE.back(); brgoSub(); } } // (in a match: as you leave it)
function tbBind() {
  addEventListener('storage', function (e) { if (e.key === SAVE && e.newValue) tbTake(e.newValue); else if (e.key === KP_KEY) { kpH = undefined; if (e.newValue) kpFresh = false; tbNew = true; } tbShow(); }); // (KP_KEY: the match that waits for you)
  document.addEventListener('visibilitychange', function () { if (document.hidden) { tbRaw = tbGet(SAVE); return; } const r = tbGet(SAVE); if (tbRaw !== null && r !== null && r !== tbRaw) tbTake(r); tbRaw = null; tbShow(); }); // (a phone may have had this tab asleep, and nobody told it)
  document.addEventListener('click', function (e) { if (scArm > performance.now() && e.target.closest && e.target.closest('#scload')) try { localStorage.setItem(TB_LOAD, String(Date.now())); } catch (x) { /* storage is off */ } }, true); } // (the second press: the one that loads it)

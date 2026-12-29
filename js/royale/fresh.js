'use strict';
// Royale: no match in an old version without knowing (since 2.55.1). A phone keeps a page for days, and PLAY AGAIN went on in whatever version it once loaded, with every fault that had been put right since.
// So the game looks for a newer one as a match ends, and as somebody comes back after a while (page.js, bkNew). The next match then loads it first and begins by itself: what was to be played is kept for the reload.
// Never in a room (everyone there has the same version), for a match that goes on later, or for the same match again: a number is only sure to give the same island in the same version.
const NV_KEY = 'islemon-next', NV_MS = 12e4; // what was to be played (in the tab, not in the save), and how long a reload may take before it is no longer meant
let nvV = '', nvT = -1e12; // the newer version that is there, and when it was last looked for
function nwNum(v) { return String(v).split('.').reduce(function (a, b) { return a * 1000 + (+b || 0); }, 0); }
function nvLook() { // -> the newer version there is, or ''. (The page itself is asked for past the browser's own copy)
  nvT = performance.now(); return fetch(location.pathname, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) { const m = /const VERSION = '([^']+)'/.exec(h); nvV = m && nwNum(m[1]) > nwNum(VERSION) ? m[1] : ''; return nvV; }).catch(function () { return ''; }); } // (no connection: another time)
function nvEnd() { if (!RN && performance.now() - nvT > 6e4) nvLook(); } // a match has been decided for you
function nvKept() { try { return JSON.parse(sessionStorage.getItem(NV_KEY) || 'null'); } catch (e) { return null; } }
function nvTake(seed, rule, any) { // a match is about to begin: true if a newer version is loaded for it first
  if (!nvV || RN || ROOM || brLoadEl) return false; const q = nvKept(); if (q && q.v === nvV) return false; /* (that was tried, and the old one came again: play) */
  try { sessionStorage.setItem(NV_KEY, JSON.stringify({ v: nvV, t: Date.now(), s: seed || 0, r: rule || {}, a: any ? 1 : 0, g: ghQ ? ghQ.c : '' })); } catch (e) { return false; }
  const L = brLoadEl = el('div'); L.old = BR; L.id = 'brload'; L.setAttribute('role', 'status'); L.innerHTML = '<b></b><i></i>'; mpWait(L, (rule || {}).map || ''); L.querySelector('b').textContent = 'Getting the new version…'; document.body.appendChild(L);
  setTimeout(function () { location.reload(); }, 450); return true; } // (a sheet that closed just now goes one step back in the browser's history, and a reload at that moment would be called off)
function nvBack() { // the page is up again: on with the match that was to be played
  const q = nvKept(); if (!q || !q.t || BR || brLoadEl) return; const late = !(Math.abs(Date.now() - q.t) < NV_MS); q.t = 0; try { sessionStorage.setItem(NV_KEY, JSON.stringify(q)); } catch (e) { return; }
  if (late || roomsDue()) return; brSeedQ = q.s > 0 ? q.s : 0; brRuleQ = q.r && typeof q.r === 'object' ? q.r : null; mpAny = !!q.a; ghQ = q.g ? ghKept().find(function (o) { return o.c === q.g; }) || null : null; brLaunch(); }

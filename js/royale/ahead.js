'use strict';
// Royale: the next island, made while you look at the start screen (since 2.62.0).
//
// An island takes a computer half a second to make and a weak phone three to four, and the first picture of it as long again: PLAY was a wait. Now the match that PLAY would begin is made
// ready before you press it, a few ms at a time, and PLAY takes it as far as it has come and does the rest. It is the same island either way, as it comes from its number alone (islMakeBy);
// all that is chosen ahead is what PLAY would have drawn itself: the number, and the region of a surprise.
// Behind the results it is the same for PLAY AGAIN, but only the island itself, unpainted (a few MB): the one you have just played is still there.
const NX_MS = 7, NX_IDLE = 24, NX_REST = 26, NX_CALM = 700, NX_LOOK = 900; // ms: how long it works at a time; how long at most, where the browser says there is nothing else to do; how long until the next time; for how long it keeps still once you have touched anything; how often it looks whether there is something to do
let NX = null, nxT = 0, nxTap = -1e9; // NX: the one being made { k: what for, fix: its number was given, seed, id: the map, any: a surprise drew it, G: the maker, M: the island once it is one, hab: who lives where, done, bad }; nxT: the timer; nxTap: when you last touched anything
function nxWant() { // the match that PLAY (or PLAY AGAIN) would begin: [its number, 0: any; the map chosen for it], or null
  if (RN || ROOM || brLoadEl) return null; const B = BR; if (B) return B.won && !B.lg && !cpIs(B.rule) && !prIs(B.rule) && brResUp(B) && !VC ? [0, (B.any ? 'any' : B.day ? st.mp : B.rule.map) || 'first'] : null; // (VC: the clip of the win is being made)
  if (brSeedQ > 0) return [brSeedQ % 2147483647 || 1, mpAim(brRuleQ || {}, brSeedQ).map || 'first']; if (brRuleQ) return [0, brRuleQ.map || 'first'];
  const h = kpFresh ? null : kpHead(); return h ? h.s > 0 ? [h.s, h.w || 'first'] : null : [0, st.mp]; }
function nxNew(W) { const any = W[1] === 'any', L = any ? mpFar1() : null, id = any ? L[Math.floor(Math.random() * L.length)].id : mpOf(W[1]).id, seed = W[0] || Math.floor(Math.random() * 2147483646) + 1; const X = { k: W.join(), fix: W[0] > 0, seed: seed, id: id, any: any, G: null, M: null, hab: null, done: false, bad: false, t: performance.now() }; X.G = nxBy(X); return X; }
function* nxBy(X) { // all there is to do for it, the most needed first
  const M = yield* islBuildBy(X.seed, X.id); X.M = M; yield; X.hab = brHabitats(M); yield; if (BR) return; // (behind the results: that is all)
  const S = brWith(brRng(X.seed, 2), function () { return brShipFrom(M); }); if (st.stk) { STK.ship(S.a); yield; }
  twPartners(X.seed, X.id, '').forEach(function (d) { const f = brWildForm(d, BR_LV0); scGet(f); brOw(f); }); yield; // (the six on the card)
  // the ground under the airship as the match opens: the chunks in view, the nearest first, and a chunk's pieces one by one
  const tc = !matchMedia('(pointer:fine)').matches, z = brZoom(0.62), cx = S.x, cy = S.y - BR_SHIP_Z * brShipCamK({ touch: tc }), hw = innerWidth / 2 / z + 40, hh = innerHeight / 2 / z + 40, Q = [];
  for (let j = Math.floor((cy - hh) / ISL_CH); j <= Math.floor((cy + hh) / ISL_CH); j++) for (let i = Math.floor((cx - hw) / ISL_CH); i <= Math.floor((cx + hw) / ISL_CH); i++) Q.push([i, j, Math.hypot((i + 0.5) * ISL_CH - cx, (j + 0.5) * ISL_CH - cy)]); Q.sort(function (a, b) { return a[2] - b[2]; });
  for (let q = 0; q < Q.length && q < 40; q++) { const i = Q[q][0], j = Q[q][1], key = j * ISL_NCH + i; if (i >= 0 && j >= 0 && i < ISL_NCH && j < ISL_NCH) { while (!M.chunks[key]) { pfPiece(M, key); yield; } } else if (i >= -ISL_OUT && j >= -ISL_OUT && i < ISL_NCH + ISL_OUT && j < ISL_NCH + ISL_OUT) { (M.out || (M.out = new Map())).set(j * 64 + i, islBakeChunk(M, i, j).c); yield; } } // (as islGround has them)
  if (!(navigator.connection && navigator.connection.saveData)) { efkLoad(); yield; } // (the effects' engine, unless you asked for less data: then it is fetched when it is needed)
  if (st.stk) while (!M.stkDone) { STK.prebake(M, 1); yield; } }
function nxStep(ms) { // works at it for so long. True: there was something to do
  const X = NX; if (!X || X.done || X.bad) return false; const t0 = performance.now(); try { do { if (X.G.next().done) { X.done = true; X.G = null; } } while (!X.done && performance.now() - t0 < ms); } catch (e) { X.bad = true; X.G = X.M = null; setTimeout(function () { throw e; }, 0); } return true; } // (a fault here costs this only: PLAY makes the island as it always did, and says what is wrong if it still is)
function nxTick(D) { // now and then: is there a match to make ready, and is this a good moment?
  nxT = 0; const W = document.hidden ? null : nxWant(), now = performance.now(); if (!W) { nxLater(NX_LOOK); return; } if (!NX || NX.k !== W.join() || (NX.any && st.mpl.indexOf(NX.id) >= 0)) NX = nxNew(W);
  if (NX.done || NX.bad || now - nxTap < NX_CALM || now - NX.t < 200) { nxLater(NX.done || NX.bad ? NX_LOOK : 200); return; } nxStep(D && D.timeRemaining ? clamp(D.timeRemaining() - 1, NX_MS, NX_IDLE) : NX_MS); if (window.requestIdleCallback) nxT = requestIdleCallback(nxTick, { timeout: NX_REST * 2 }); else nxLater(NX_REST); }
function nxLater(ms) { nxT = setTimeout(nxTick, ms); }
function nxOn() { ['pointerdown', 'pointermove', 'wheel', 'keydown', 'scroll'].forEach(function (k) { addEventListener(k, function () { nxTap = performance.now(); }, { passive: true, capture: true }); }); nxLater(300); } // (from the page's start)
// ----- and what the match takes of it (match.js, where.js) -----
function nxSeed(map) { const X = NX; return X && !X.fix && !X.bad && X.id === mpOf(map).id ? X.seed : 0; } // the number, for a match that may have any
function nxMap() { const X = NX; return X && !X.fix && !X.bad && X.any && st.mpl.indexOf(X.id) < 0 ? X.id : ''; } // where a surprise goes
function nxTake(seed, id) { const X = NX; NX = null; if (!X || X.bad || X.seed !== seed || X.id !== id) return null; try { while (!X.hab) X.G.next(); } catch (e) { return null; } X.M.hab0 = X.hab; return X.M; } // the island, made to the end if it isn't yet; null: it was to be another one
function nxHab(M) { const H = M.hab0 || brHabitats(M); M.hab0 = null; return H; }

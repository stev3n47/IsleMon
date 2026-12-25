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

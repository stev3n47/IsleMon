'use strict';
// Royale: who you are: the trainer you play as, and the ones your Pokédex brings (since 2.8.0).
// It is only a look: nobody fights better for it, and the rivals of a match stay who they are, with the Pokemon they had. st.br.me holds the number of the
// trainer you chose, 0 for a new one every match; st.br.ms how many kinds your Pokédex had when you last looked at them, to mark the new ones.
const BR_WHO_FREE = [30001, 30002, 30022, 30006, 30007, 30003, 30024, 30005]; // there from the start
const BR_WHO_AT = [[5, 30004], [10, 30017], [15, 30010], [20, 30009], [30, 30020], [40, 30019], [50, 30011], [65, 30025], [80, 30008], [100, 30026], [120, 30018], [145, 30012], [170, 30021], [200, 30023], [240, 30016], [290, 30013], [340, 30015], [0, 30014]]; // [how many kinds it takes, who comes then]; 0: all of them
function brWhoAt(d) { const e = BR_WHO_AT.find(function (q) { return q[1] === d; }); return e ? e[0] || brDexSet().size : 0; } // how many kinds that one takes
function brWhoHas(d) { return !!TRAINER[d] && st.br.dx.length >= brWhoAt(d); }
function brWhoMe() { return st.br.me && brWhoHas(st.br.me) ? st.br.me : 0; } // (0: whoever the match makes you)
function brWhoList() { return BR_WHO_FREE.concat(BR_WHO_AT.map(function (q) { return q[1]; })); }
function brWhoNext() { const n = st.br.dx.length; return BR_WHO_AT.find(function (q) { return brWhoAt(q[1]) > n; }) || null; } // the next one to come, null when you have them all
function brWhoNew() { return BR_WHO_AT.map(function (q) { return q[1]; }).filter(function (d) { const n = brWhoAt(d); return n > st.br.ms && n <= st.br.dx.length; }); } // who has come since you last looked
function brWhoGot(B) { // a new kind is in: does it bring someone?
  const n = st.br.dx.length, e = BR_WHO_AT.find(function (q) { return brWhoAt(q[1]) === n; }); if (!e) return; const nm = TRAINER[e[1]].name; (B.whoN = B.whoN || []).push(e[1]); scGet(e[1]);
  B.feed.push({ msg: 'New trainer: ' + nm + '! You can play as them from the next match', col: '#ffd23f', life: 420, dex: e[1] }); sfx('swap'); }
function brWhoSit(nt, L) { // L: who each person chose, seat by seat. It goes on last, so that a match number gives the same rivals, Pokemon and all, whoever you are: a rival who looked like that takes the face you leave
  for (let i = 0; i < L.length && i < nt.length; i++) { const w = L[i], j = w && TRAINER[w] ? nt.findIndex(function (t) { return t.dex === w; }) : i; if (j === i || !w || !TRAINER[w]) continue;
    if (j >= 0 && !(j < L.length && L[j] === w)) nt[j].dex = nt[i].dex; nt[i].dex = w; scGet(w); } } // (two friends may choose the same one)
function brWhoRead(v) { return TRAINER[v] ? +v : 0; } // out of a save, or from another machine
// -- on a page --
const whoCv = []; let whoRaf = 0; // the little canvases that move: { cv, dex, go (it walks), k }
function whoDraw(cv, dex, an, t, row, k, dy) { const set = scGet(dex), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (!set) return false; g.imageSmoothingEnabled = false; scDraw(g, set, set.an[an] ? an : 'Idle', t, row, cv.width / 2, cv.height - (dy || 8), k); return true; }
function whoLoop(now) { if (!$('whoset').classList.contains('open') || game()) { whoRaf = 0; return; } whoRaf = requestAnimationFrame(whoLoop); // (it stops with the sheet)
  whoCv.forEach(function (c) { const on = c.b.classList.contains('on') && !RMQ.matches, f = on ? Math.floor(now / 90) : 0; if (c.f === f && c.ok) return; c.f = f; c.ok = whoDraw(c.cv, c.dex, on ? 'Walk' : 'Idle', on ? now / 16.7 : 0, 0, 3); }); }
function whoOpen() { whoFill(); openSheet('whoset'); if (!whoRaf) whoRaf = requestAnimationFrame(whoLoop); }
function whoFill() { // the sheet: everyone there is, those who are still to come in the dark
  const g = $('whog'), n = st.br.dx.length, N = brWhoNew(), me = brWhoMe(), nx = brWhoNext(); g.textContent = ''; whoCv.length = 0;
  $('whop').textContent = nx ? 'Every new kind in your Pokédex brings the next trainer closer. You have ' + n + ': ' + TRAINER[nx[1]].name + ' comes at ' + brWhoAt(nx[1]) + '.' : 'You have met them all.';
  const add = function (d, has, t, s) { const b = el('button', (me === d ? 'on' : '') + (has ? '' : ' no') + (N.indexOf(d) >= 0 ? ' new' : '')); b.type = 'button'; b.dataset.who = d; b.setAttribute('aria-pressed', me === d ? 'true' : 'false'); if (!has) b.setAttribute('aria-disabled', 'true');
    if (d) { const cv = el('canvas'); cv.width = 96; cv.height = 96; b.appendChild(cv); b.style.setProperty('--c', TRAINER[d].tone); whoCv.push({ cv: cv, dex: d, b: b }); } else b.appendChild(el('i', '', '?')); b.appendChild(el('b', '', t)); if (s) b.appendChild(el('span', '', s)); b.onclick = function () { whoPick(d); }; g.appendChild(b); };
  add(0, true, 'Anyone', 'New each match'); brWhoList().forEach(function (d) { const has = brWhoHas(d); add(d, has, TRAINER[d].name, has ? (N.indexOf(d) >= 0 ? 'New!' : '') : brWhoAt(d) + ' kinds'); }); for (let i = whoCv.length - 1; i >= 0; i--) scGet(whoCv[i].dex, true); /* (the last asked for comes first: so the top row does) */ if (st.br.ms !== n) { st.br.ms = n; save(); } }
function whoPick(d) {
  if (d && !brWhoHas(d)) { const m = brWhoAt(d) - st.br.dx.length; $('whost').textContent = TRAINER[d].name + ' comes at ' + brWhoAt(d) + ' kinds: ' + m + ' to go.'; return; } $('whost').textContent = '';
  st.br.me = d; save(); sfx('swap'); [].forEach.call($('whog').children, function (b) { const on = +b.dataset.who === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); whoSay(); }
function whoSay() { // everywhere that says who you are; a room hears it too
  PAGE.shiny(); whoLbl(); if (ROOM && ROOM.in) rmMeSay(); }
function whoLbl() { const w = brWhoMe(); $('rmwho').textContent = w ? 'You play as ' + TRAINER[w].name : 'You play as anyone: a new trainer each match'; }

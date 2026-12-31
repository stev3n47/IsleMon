'use strict';
// Royale: keys of your own (since 2.92.0). The match knows its keys by the ones it was built with ("r" heals); this file stands between the keyboard and the match (keyOf) and says "r" when your key for healing is pressed.
// A key that takes another's place changes places with it, so nothing is ever left without one. Every hint that names a key goes through kbT, which says the one you have. What is kept: st.keys, { the match's key: yours }.
const KY_SET = [ // [heading, its colour, [the match's key, what it does]]
  ['Walking', '#2f9e5b', [['w', 'Up'], ['a', 'Left'], ['s', 'Down'], ['d', 'Right'], ['c', 'Sneak, while held'], [' ', 'Roll'], ['m', 'Ride and get down']]],
  ['Fighting', '#d8483e', [['1', 'Move 1'], ['2', 'Move 2'], ['3', 'Move 3'], ['4', 'Move 4'], ['5', 'Finisher'], ['shift', 'Lock on'], ['q', 'Pokémon before'], ['e', 'Next Pokémon']]],
  ['Balls and items', '#b87a10', [['g', 'Throw a ball'], ['r', 'Heal'], ['x', 'Use the best item'], ['f', 'Fish, shake a tree, shop']]],
  ['Screens and camera', '#3f6fe0', [['tab', 'Your Pokémon'], ['b', 'Your bag'], ['n', 'The map'], ['t', 'Answer about a new move'], ['v', 'Release, twice'], ['[', 'Turn left'], [']', 'Turn right'], ['=', 'Closer'], ['-', 'Further away']]]];
const KY_ALL = [].concat.apply([], KY_SET.map(function (G) { return G[2]; })), KY_NM = { ' ': 'Space', tab: 'Tab', shift: 'Shift', backspace: 'Backspace' };
const KY_AL = 'ijkl;hp,._+67890'; // second keys for something that has a key above: whoever takes one of these for something else leaves nothing behind on the old one
const KY_NO = { enter: 1, arrowup: 1, arrowdown: 1, arrowleft: 1, arrowright: 1, control: 1, meta: 1, alt: 1, altgraph: 1, capslock: 1, dead: 1, process: 1, unidentified: 1, contextmenu: 1 };
let kyAt = {}, kyTo = {}, kyOn = false, kyAsk = null; // the match's key -> yours, and back; kyAsk: what waits for a key on the page
const kySaid = new Map();
function kyFits(k) { return typeof k === 'string' && !KY_NO[k] && (KY_NM[k] || (k.length === 1 && k > ' ' && k === k.toLowerCase())) ? 1 : 0; }
function kyRead(o) { // what was kept, as far as it makes sense: every key once, and nothing without one
  const at = {}, to = {}; for (const s in o || {}) if (s !== o[s] && kyFits(s) && kyFits(o[s]) && !to[o[s]]) { at[s] = o[s]; to[o[s]] = s; } for (const s in at) if (!to[s]) return {}; for (const k in to) if (!at[k]) return {}; return at; }
function kyDraw(at) { kyAt = at; kyTo = {}; for (const s in at) kyTo[at[s]] = s; kyOn = Object.keys(at).length > 0; st.keys = at; kySaid.clear(); }
function kyKey(s) { return kyAt[s] || s; } // your key for what the match calls s
function kyPut(s, k) { // s is on k from now on, and what was on k goes where s was. Gives back what that was
  const x = kyTo[k] || k, was = kyKey(s), at = Object.assign({}, kyAt); at[s] = k; at[x] = was; [s, x].forEach(function (q) { if (at[q] === q) delete at[q]; }); kyDraw(at); save(); kySync(); return x === s ? null : x; }
function kyRaw(B) { return !!PH || (!B.mgr && (!B.self.alive || !!B.won)); } // the card after a match and photo mode have keys of their own
function kyDig(B) { const o = B.learn && B.learn[0]; return !!B.mgr || B.ph === 'pick' || (!!o && o.arm > B.t) || !!(B.bt && B.bt.st === 'pick'); } // where a number stands for one of several things on the screen
function kyIn(k, up) { const B = BR; if (!B || kyRaw(B) || (!up && /^[1-9]$/.test(k) && kyDig(B))) return k; /* (let go, a number is what it was as it went down) */ const s = kyTo[k]; if (s === undefined) return k; return KY_AL.indexOf(s) >= 0 && !(s === 'h' && B.mgr) ? 'none' : s; }
const kyWas = keyOf; window.keyOf = function (e) { const k = kyWas(e); return kyOn && e.isTrusted && !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) ? kyIn(k, e.type === 'keyup') : k; }; // (a controller's button comes as a key the page made itself: that one is the match's own)
// ----- the names of keys -----
function kyCap(k) { return KY_NM[k] || (kbAz ? { w: 'Z', a: 'Q', q: 'A', z: 'W' }[k] : 0) || k.toUpperCase(); } // as it is printed on this keyboard
function kyNm(s) { return kyCap(kyKey(s)); } // your key for s, by name
function kbT(t) { // a hint that names keys, as you have them
  if (!kyOn && !kbAz) return t; if (t === 'A') return kyNm('a'); let r = kySaid.get(t); if (r !== undefined) return r; if (kySaid.size > 400) kySaid.clear();
  r = t.replace(/\b1 to 4, use\b|\d(?: to |-|–)\d|\bW ?A ?S ?D\b|\b(?:TAB|Tab|SPACE|Space|SHIFT|Shift)\b|\b[B-HJ-Z1-5]\b|[[\]]/g, function (m, at) {
    const p = t.charAt(at - 1), n = t.charAt(at + m.length); if (/^1 to 4, use/.test(m)) { const L = ['1', '2', '3', '4'].map(kyNm); return L.join('') === '1234' ? m : L.slice(0, 3).join(', ') + ' and ' + L[3] + ', use'; } if (/^\d.*\d$/.test(m)) return m;
    if (/^W.*D$/.test(m)) { const L = ['w', 'a', 's', 'd'].map(kyNm), j = m.length > 4 || L.some(function (x) { return x.length > 1; }) ? ' ' : ''; return L.join(j); }
    if (m.length > 1) { const x = kyNm(KY_NM[m.toLowerCase()] ? m.toLowerCase() : ' '); return m === m.toUpperCase() ? x.toUpperCase() : x; }
    if (/[-’'\w]/.test(p) || /[-’'\w]/.test(n)) return m; if (/\d/.test(m)) return t === m || /(ress|old|,| and| or|\() ?$/.test(t.slice(0, at)) ? kyNm(m) : m; if (m === '[' || m === ']') return t === m || (/^$|\s/.test(p) && /^$|\s/.test(n)) ? kyNm(m) : m;
    return kyNm(m.toLowerCase()); });
  kySaid.set(t, r); return r; }
function kySync() { // the words that are in the page already, and the buttons that open this page
  kySaid.clear(); document.querySelectorAll('#how .ck').forEach(function (p) { if (!p.dataset.kb) p.dataset.kb = p.innerHTML; p.innerHTML = kbT(p.dataset.kb); }); document.querySelectorAll('.keypill').forEach(function (b) { b.textContent = kyOn ? 'KEYS: YOURS' : 'KEYS: AS USUAL'; }); }
// ----- the page with the keyboard on it -----
const KY_BOARD = ['1234567890-=', '\tqwertyuiop[]', '\u0001asdfghjkl;', '\u0002zxcvbnm,./', ' ']; // (Tab, and the room Caps Lock takes; Shift)
let kyKeen = false; // has a real key been pressed on this device? A tablet with a keyboard says it has none
function kyMay() { return kyKeen || matchMedia('(any-hover:hover) and (any-pointer:fine)').matches; }
function kyGroup(s) { return KY_SET.find(function (G) { return G[2].some(function (q) { return q[0] === s; }); }); }
function kyDid(s) { const q = KY_ALL.find(function (r) { return r[0] === s; }); return q ? q[1] : ''; }
function kyFill() { // drawn anew after every change
  const b = $('kyb'), l = $('kyl'), a = document.activeElement, keep = a && a.dataset ? a.dataset.s : null, y = $('keyset').firstElementChild.scrollTop; b.textContent = ''; l.textContent = '';
  KY_BOARD.forEach(function (R, i) { const r = el('div', 'kyr'); R.split('').forEach(function (c) { const k = c === '\t' ? 'tab' : c === '\u0002' ? 'shift' : c, w = k === '\u0001' ? 1.75 : k === 'tab' ? 1.45 : k === 'shift' ? 2.2 : k === ' ' ? 6 : 1; if (k === '\u0001') { const g = el('i', 'kyg'); g.style.flexGrow = w; r.appendChild(g); return; }
      const s = kyTo[k] || k, G = kyGroup(s), t = el(G ? 'button' : 'span', 'kyk' + (G ? ' on' : '') + (kyAsk === s && G ? ' ask' : ''), kyCap(k)); t.style.flexGrow = w; if (G) { t.type = 'button'; t.tabIndex = -1; t.style.setProperty('--c', G[1]); t.title = kyDid(s); t.setAttribute('aria-label', kyCap(k) + ': ' + kyDid(s)); t.onclick = function () { kyWait(s); }; } r.appendChild(t); }); if (i === 0) r.classList.add('top'); b.appendChild(r); });
  KY_SET.forEach(function (G) { const c = el('div', 'kyc'); c.style.setProperty('--c', G[1]); c.appendChild(el('h3', '', G[0])); G[2].forEach(function (q) { const r = el('button', 'kyq' + (kyAsk === q[0] ? ' ask' : '')); r.type = 'button'; r.dataset.s = q[0]; r.appendChild(el('span', '', q[1])); r.appendChild(el('b', kyAt[q[0]] ? 'mine' : '', kyAsk === q[0] ? 'Press a key' : kyNm(q[0]))); r.onclick = function () { kyWait(q[0]); }; c.appendChild(r); }); l.appendChild(c); });
  $('kyreset').disabled = !kyOn; const f = keep && [].find.call(l.querySelectorAll('.kyq'), function (r) { return r.dataset.s === keep; }); if (f) f.focus({ preventScroll: true }); $('keyset').firstElementChild.scrollTop = y; }
function kySay(t) { $('kysay').textContent = t; }
function kyWait(s) { kyAsk = kyAsk === s ? null : s; kySay(kyAsk ? 'Press the key you want for “' + kyDid(s) + '”. Esc leaves it as it is.' : KY_HELLO); kyFill(); const r = [].find.call($('kyl').querySelectorAll('.kyq'), function (q) { return q.dataset.s === s; }); if (r) { r.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); } }
const KY_HELLO = 'Choose what you want to move, then press the key you want for it.';
function kyTake(e) { // a key while one is waited for
  if (e.isTrusted) kyKeen = true; if (!kyAsk || !$('keyset').classList.contains('open')) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const k = kyWas(e), s = kyAsk;
  if (k === 'escape') { kyWait(s); return; } if (/^arrow/.test(k)) { kySay('The arrow keys always walk. Choose another one.'); return; } if (e.ctrlKey || e.metaKey || e.altKey || !kyFits(k)) { kySay('That key belongs to your browser. Choose another one.'); return; }
  const was = kyKey(s), x = kyPut(s, k); kyAsk = null; sfx('cursor'); kySay(x && kyDid(x) ? kyDid(s) + ' is on ' + kyCap(k) + ' now, and ' + kyDid(x) + ' on ' + kyCap(was) + '.' : kyDid(s) + ' is on ' + kyCap(k) + ' now.'); kyFill(); }
window.addEventListener('keydown', kyTake, true);
function kyPill() { const b = el('button', 'pill on keypill', 'KEYS: AS USUAL'); b.type = 'button'; b.onclick = function () { const s = $('settings').classList.contains('open'); if (s) closeSheet('settings'); openSheet('keyset'); if (s) sheetRet.keyset = 'settings'; }; return b; }
function kyPills() { const on = kyMay(); document.querySelectorAll('.keypill').forEach(function (b) { b.classList.toggle('hid', !on); }); }
function kyBind() { bindSheet('keyset'); SHEET.keyset = { open: function () { kyAsk = null; kySay(KY_HELLO); kyFill(); }, shut: function () { kyAsk = null; } }; $('kyx').onclick = function () { closeSheet('keyset'); }; $('kyreset').onclick = function () { kyAsk = null; kyDraw({}); save(); kySync(); kySay('Every key is back where it was.'); kyFill(); }; kySync(); kyPills(); }
svIn({ keys: {} }, function (s) { kyDraw(kyRead(s.keys)); });

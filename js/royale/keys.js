'use strict';
// Royale: every keyboard (since 2.46.13)
// The game asks for a key by the letter on it (keyOf in core/input.js). On a Russian, Greek, Arabic or Hebrew keyboard that letter is never W or R, and while an input method for Chinese or Japanese is on the browser
// names none at all: nothing but the arrows worked. There a key counts by where it lies: such keyboards have the Latin letters printed on them too, in just these places.
// On a French keyboard W A S D lie far apart, and Z Q S D is what everybody there walks with: those three keys, and A for the switch, count by where they lie, and the hints name them so (kbT).
let kbAz = false; // is it a French one? Asked for at the start where the browser tells (Chrome, Edge), else known from the first of those keys that is pressed
const KB_AT = { KeyW: 'w', KeyA: 'a', KeyQ: 'q' }, KB_PU = { Semicolon: ';', Comma: ',', Period: '.', BracketLeft: '[', BracketRight: ']' }, kbWas = keyOf;
window.keyOf = function (e) {
  const k = kbWas(e), c = e.code || '', p = /^Key([A-Z])$/.exec(c), none = k === 'process' || k === 'unidentified';
  if (p && (none || k > '\x7f')) return p[1].toLowerCase(); if (c in KB_PU && (none || k > '\u024f')) return KB_PU[c]; /* (not for ö, ü and é: those have their own use on their own keyboards) */ if (!(c in KB_AT)) return k;
  if (k === 'z' || (c === 'KeyA' && k === 'q') || (c === 'KeyQ' && k === 'a')) kbSet(true); else if (k === KB_AT[c]) kbSet(false); return kbAz ? KB_AT[c] : k; };
function kbSet(v) { // (the words in How to play are in the page already)
  if (v === kbAz) return; kbAz = v; document.querySelectorAll('#how .ck').forEach(function (p) { if (!p.dataset.kb) p.dataset.kb = p.innerHTML; p.innerHTML = kbT(p.dataset.kb); }); }
function kbT(s) { return kbAz ? s.replace(/\bW( ?)A ?S ?D\b/g, 'Z$1Q$1S$1D').replace(/\bQ(?=(\/| or | and )E\b)/g, 'A') : s; } // a hint that names keys, as this keyboard has them
{ const K = navigator.keyboard; if (K && K.getLayoutMap) try { K.getLayoutMap().then(function (m) { if (m.get('KeyQ') === 'a' && m.get('KeyW') === 'z') kbSet(true); }).catch(function () { }); } catch (e) { } }
// A Mac tells no page that a key was let go while Cmd was down (since 2.46.15): after Cmd+L the third move went on by itself, and a trainer walked on alone. Cmd lets go of everything, and what is pressed with it is the browser's
window.addEventListener('keydown', function (e) { const cmd = e.key === 'Meta', g = cmd || e.metaKey ? game() : null; if (!g) return; if (cmd) { held.up = held.dn = held.lf = held.rt = 0; held.basic = false; g.letGo(); } else e.stopImmediatePropagation(); }, true);

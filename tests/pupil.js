// A stand-in for somebody on the training island (js/royale/practice.js): it reads the card and does what it says, with nothing but the inputs a player
// has. pupil(read) is code that puts it into the game as globalThis.PUPIL(B); read: how many steps it looks at each new line before it does anything.
'use strict';
/* global PR_L, islPath */
function pupil(read) {
  let was = '', at = 0, P = null, pi = 0, pt = 0;
  return function (B) {
    const s = B.self, I = { mx: 0, my: 0, move: -1, roll: false, sneak: false, cmd: null, at: null }, R = B.pr, G = B.gl && B.gl.g;
    if (B.ph !== 'play' || !G || R.ph !== 'do') return I;
    if (was !== R.i + G.tx) { was = R.i + G.tx; at = B.t; P = null; }
    const o = G.o && G.o.wild ? G.o.poke : G.o || R.o;
    const go = function (q, stop) { // the way there, corner by corner
      if (Math.hypot(q.x - s.x, q.y - s.y) < stop) return; if (!P || pi >= P.length || B.t - pt > 90) { P = islPath(B.map, s.x, s.y, q.x, q.y, 9000) || [q]; pi = 0; pt = B.t; }
      while (pi < P.length && Math.hypot(P[pi].x - s.x, P[pi].y - s.y) < 8) pi++; const c = P[pi] || q, d = Math.hypot(c.x - s.x, c.y - s.y) || 1; I.mx = (c.x - s.x) / d; I.my = (c.y - s.y) / d; };
    if (R.i !== 4 && B.t - at < read) return I;
    if (G.how === 'walk') { if (R.i === 7 && s.ride) { I.mx = Math.floor(B.t / 60) % 2 ? 1 : -1; I.my = 0.2; } else go(o, 6); }
    else if (/^m\d/.test(G.how)) { go(o, 120); if (B.t % 6 === 0) I.move = +G.how[1]; }
    else if (G.how === 'roll') { if (R.d.st === 1 && R.d.w.poke.cast && R.d.w.poke.cast.t < 90) { I.mx = s.x > R.d.w.poke.x ? 1 : -1; I.roll = R.d.w.poke.cast.t < 60; } }
    else if (G.how === 'ball') { if (B.t % 30 === 0) I.cmd = 'ball'; } else if (G.how === 'swap') I.cmd = B.t % 60 === 0 ? 'next' : null; else if (G.how === 'heal') I.cmd = B.t % 60 === 0 ? 'heal' : null; else if (G.how === 'ride') I.cmd = B.t % 60 === 0 ? 'ride' : null;
    return I;
  };
}
module.exports = function (read) { return 'globalThis.PUPIL = (' + pupil.toString() + ')(' + (read || 0) + ');'; };

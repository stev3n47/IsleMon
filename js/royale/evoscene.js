'use strict';
// Royale: the close-ups (since 2.96.0): the camera goes near for the two moments you wait for, your Pokémon evolving and the last shake of a catch. What they look like is in evokit.js.
// On your own the match stands still while one of yours evolves, and runs slower while the ball shakes for the last time; online it goes on, and only the camera comes a little closer. Nothing in here takes a random
// number of the match. The evolution itself is growth.js' (brEvolve, brEvoDone): the scene only says when.
const ES_IN = 480, ES_TURN = 1900, ES_SHOW = 2700, ES_OUT = 380; // how long each part of it takes, in ms: the camera comes, it turns to light, what it has become, and back
const ES = { on: null, c: null, k: 0, x: 0, y: 0, P: null, t: -1e9, lp: null, at: 0, el: 16 }; // on: the scene that runs; c: the catch or the evolution the camera leans towards (k: how far); P, t: who has just evolved, and when; at: the time of the last picture, el: how long ago that was (not every step has one)
function esOn(B) { return !!ES.on && ES.on.B === B; }
function esMine(B) { const s = B.self, L = [s.poke, s.two ? s.two.poke : null]; for (let i = 0; i < 2; i++) if (L[i] && L[i].evo && !L[i].evo.mg && !L[i].evo.no && L[i].hp > 0) return L[i]; return null; } // one of yours that stands there evolving
function esMay(B) { const s = B.self; return st.cu && B.ph === 'play' && s.alive && !s.sky && !B.won && !PH && !krOn(B) && !fmOn(B) && !agWait(B) && !(B.mgr && B.mgr.tab); }
function esStat(P) { return [P.mhp, P.atk, P.def, P.spa, P.sdf, Math.round(P.spe)]; }
function esGo(B, P) { // it begins
  const E = ES.on = { B: B, P: P, ph: 'in', ms: 0, all: 0, k: 0, nm: P.m.name, od: P.dex, set: brPk(P, 2), ty: P.m.ty.slice(), a: esStat(P), b: null, mv: P.mv.slice(), got: null, ask: null, L: [], fl: 0, z: 0, up: 0, flip: 0 };
  brAimReset(); esCls(true); esSnd(0); return E; }
function esCls(on) { $('battle').classList.toggle('brscene', on); } // (a phone's buttons step aside; the finger on the stick stays on it)
function esEnd() { ES.on = null; esCls(false); pfTap = performance.now(); } // (one that had not turned yet goes on as anybody's would)
function esTurn(E) { // the light bursts: now it is the new one
  const B = E.B, P = E.P, n = B.learn ? B.learn.length : 0; if (!P.evo) { esEnd(); return; } E.ph = 'show'; E.ms = 0; E.fl = 1; const to = P.evo.to, lf = B.feed.length; if (B.self.poke === P) brEvoDone(B, B.self, P, to); else dbAs(B.self, function () { brEvoDone(B, B.self, P, to); }); /* (your second) */
  E.b = esStat(P); E.ty = P.m.ty.slice(); E.got = P.mv.filter(function (id) { return E.mv.indexOf(id) < 0; })[0] || null; E.ask = B.learn && B.learn.length > n ? B.learn[B.learn.length - 1].id : null; for (let i = lf; i < B.feed.length; i++) B.feed[i].life += 60; esBits(E); esSnd(2); brBuzz(380, 0.9, 0.8); }
function esFrame(B, dt) { // once a picture, in a match on your own; true: the match waits
  let E = ES.on; if (E && E.B !== B) { ES.on = E = null; esCls(false); }
  if (!E) { const P = esMay(B) && !paused ? esMine(B) : null; if (!P) return false; E = esGo(B, P); }
  if (paused) return true; dt = Math.min(dt, 60); E.ms += dt; E.all += dt; E.fl = Math.max(0, E.fl - dt / 420); const P = E.P; if (!esMay(B)) { esEnd(); return false; }
  if (E.ph === 'in' && E.ms >= ES_IN) { E.ph = 'turn'; E.ms = 0; esSnd(1); }
  else if (E.ph === 'turn') { if (!P.evo) { esEnd(); return false; } E.k = clamp(E.ms / ES_TURN, 0, 1); P.evo.t = Math.min(P.evo.T - 1, Math.floor(E.k * P.evo.T)); const f = esFlip(E.k); if (f !== E.flip) { E.flip = f; esSnd(3, E.k); } if (E.k >= 1 && (esSet2(P) || E.ms > ES_TURN + 2500)) esTurn(E); } // (its new sheet may still be on its way: it stays light until then)
  else if (E.ph === 'show' && E.ms >= ES_SHOW) { E.ph = 'out'; E.ms = 0; } else if (E.ph === 'out' && E.ms >= ES_OUT) { esEnd(); return false; }
  return true; }
function esSet2(P) { return P.evo ? brShi(P.evo.to, P.shiny, 2) : null; }
function esFlip(k) { return RMQ.matches ? k > 0.5 ? 1 : 0 : Math.floor(Math.max(0, k * k * 80 / Math.PI)); } // how often its shape has changed by now: even, the old one; odd, the new one
function esSkip() { const E = ES.on; if (!E || E.all < 600) return; if (E.ph === 'in' || E.ph === 'turn') { if (E.P.evo && esSet2(E.P)) esTurn(E); else { if (E.P.evo) E.P.evo.no = 1; esEnd(); } } else if (E.ph === 'show' && E.ms > 300) { E.ph = 'out'; E.ms = 0; } } // the first tap goes on to what it has become, the next one back to the match (not by a key you were still hammering)
function esKey(k, e) { // the keys that walk go through, so you run on as it ends, and so do those that pause
  if (!esOn(BR) || paused) return false; if ((k === 'enter' || k === ' ' || k === 'e') && !e.repeat) { esSkip(); return true; } return !/^(w|a|s|d|arrow\w+|escape|p)$/.test(k); }
function esPad(tap) { if (!esOn(BR)) return false; if (tap(0) || tap(1)) esSkip(); else if (tap(9)) togglePause(); return true; }
// ----- the camera -----
function esView(B) { const a = st.stk && !(B.self.room) ? B.ca || 0 : 0; return [Math.cos(a), Math.sin(a)]; }
function esBig(B, E, h) { // how near: it fills about a third of what the bars leave, and its pixels are whole ones of the screen
  const b1 = brZoom(1), u = 2 * pfDpr(), S = esBars(B, E), f = vh - S.t - S.b, z = clamp(Math.min(f * 0.36, vw * 0.42) / h, b1 * 1.5, b1 * 3.4); return Math.max(1, Math.round(z * u)) / u; }
function esCam(B, E) { // where it stands just now: [x, y, zoom]
  const P = E.P, q = E.ph === 'in' ? E.ms / ES_IN : E.ph === 'out' ? 1 - E.ms / ES_OUT : 1, e = RMQ.matches ? (q > 0.5 ? 1 : 0) : q * q * (3 - 2 * q), V = esView(B), S = esBars(B, E), set = brPk(P), h = Math.max(24, ((set && set.h) || 34) * 1.3 * (P.big || 1)), want = esBig(B, E, h); const eb = 1 - Math.exp(-ES.el / 95); E.z += (want - E.z) * (E.z ? eb : 1); if (Math.abs(E.z - want) < 0.02) E.z = want;
  const b0 = brZoom(B.zk || 1), z = b0 * Math.pow(E.z / b0, e), y = S.t + (vh - S.t - S.b) * 0.5 + h * E.z * 0.5, off = (y - vh / 2) / z; E.e = e; E.up += (off - E.up) * (E.up && E.ph !== 'in' ? eb : 1); // (its feet stand so that its middle is the middle of what the bars leave free)
  const x1 = P.x - V[1] * E.up, y1 = P.y - V[0] * E.up; return [B.camX + (x1 - B.camX) * e, B.camY + (y1 - B.camY) * e, z]; }
function esLean(B) { // the small version: how far the camera leans towards the ball, or online towards the one that evolves
  const s = B.self; let w = 0, at = null, far = 260; if (esMay(B)) { const C = esBall(B), P = C ? null : RN ? esMine(B) || (ES.lp === B && B.t - ES.t < 76 && B.t >= ES.t && dbOut(s, ES.P) ? ES.P : null) : null; at = C ? C.poke : P; if (at) { const d = Math.hypot(at.x - s.x, at.y - s.y); if (C) w = C.cap.t >= 142 + 22 ? 0 : clamp((C.cap.t - 92) / 10, 0, 1); else { far = 170; w = Math.abs(s.vx) + Math.abs(s.vy) > 0.4 ? 0.3 : 1; } if (d > far || (s.room || null) !== (B.vr || null) || syHot(B) || brFoeNear(B, s, 300, true)) w = 0; } }
  if (at) { ES.x = at.x; ES.y = at.y; ES.c = at; } ES.k += (w - ES.k) * (1 - Math.exp(-ES.el / (w > ES.k ? 150 : 220))); if (ES.k < 0.005 && !w) { ES.k = 0; ES.c = null; } return ES.k; }
function esBall(B) { for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], C = w.cap; if (w.alive && C && C.by === B.self && C.sh === 3 && C.t >= 92) return w; } return null; } // yours, and it holds as far as the last shake
function esPace(B) { // how fast a match on your own runs: slower for the last shake, and slowest for the breath before the click
  if (!(ES.k > 0.1) || RN) return 1; const w = esBall(B); if (!w) return 1; const t = w.cap.t, v = t < 106 ? 1 : t < 136 ? 0.5 : t < 144 ? 0.24 : t < 152 ? 0.6 : 1; return 1 + (v - 1) * Math.min(1, ES.k * 1.2); }
function esDraw(B) { // one picture of the match, from wherever the camera is
  ES.el = clamp(last - ES.at, 0, 100); ES.at = last; const E = esOn(B) ? ES.on : null, k = E ? 1 : esLean(B); if (!k) { brRender(B); return; } const was = [B.camX, B.camY, B.zk, B.zoom, B.ukGo, B.shake], b1 = brZoom(1); let C;
  if (E) C = esCam(B, E); else { const z0 = brZoom(B.zk || 1), q = k * k * (3 - 2 * k); C = [B.camX + (ES.x - B.camX) * q * 0.7, B.camY + (ES.y - 10 - B.camY) * q * 0.7, z0 * (1 + 0.5 * q)]; }
  B.camX = C[0]; B.camY = C[1]; B.zk = C[2] / b1; B.ukGo = true; if (E) B.shake = E.fl * 9; /* (the match's own stands still with it) */ try { brRender(B); } finally { B.camX = was[0]; B.camY = was[1]; B.zk = was[2]; B.zoom = was[3]; B.ukGo = was[4]; B.shake = was[5]; }
  if (E) { B.ui.length = 0; B.uiP = []; B.ui.push({ x: 0, y: 0, w: vw, h: vh, f: esSkip, ox: 0, oy: 0 }); } } // (a tap anywhere goes on)
// ----- from growth.js, as one of anybody's has evolved -----
function esDone(B, t, P, o) { // o: what it was. In the scene the scene shows it; elsewhere light and pieces fly where it stands, and the news says what it has gained
  if (esOn(B) && ES.on.P === P) return true; if (t.self) { ES.lp = B; ES.P = P; ES.t = B.t; B.esN = { od: o.dex, d: P.dex, s: P.shiny ? 1 : 0, a: o.a, b: esStat(P) }; B.esC = B.t; } return false; }
// ----- its switch -----
function esPill() { const b = el('button', 'pill'); b.type = 'button'; b.classList.add('cupill'); b.onclick = function () { st.cu = !st.cu; save(); brHudPills(); }; return b; }
function esPills() { document.querySelectorAll('.cupill').forEach(function (q) { q.textContent = st.cu ? 'CLOSE-UPS ON' : 'CLOSE-UPS OFF'; q.classList.toggle('on', !!st.cu); }); }
svIn({ cu: true }, function (s) { svOn(s, ['cu']); });
syNews({ k: 'evo', at: 'esC', len: ES_CARD, p: 54, wait: 900, draw: esCard, on: function (B) { return !!B.esN; } });

'use strict';
// Royale: the music follows the match, and under it the island's own sounds: wind, the sea, birds, crickets, frogs.
// ===== THE SCORE (since 2.18.0; for the ear only: it watches a match, like feel.js, and is stepped by feelTick) =====
// Until 2.17.0 one track of about a minute went round and round from the take-off to the end; only a Gym had another. Now it is calm while you
// look about, picks up as soon as you and another trainer (or the raid) hurt each other, and turns grand for the last circle. It only knows what you know:
// nobody near you, seen or not, changes it before the first blow, so it never gives a hidden rival away.
const BGM = { B: null, sc: '', at: 0, want: '', n: 0, q: 0, f: null, nz: null, ca: 0, wv: 0, sv: 0 }; // sc: the scene, at: since when; want: the track asked for; n: how many fights; q: until when the calm one rests; f: the filter everything goes through
const BGM_HOLD = 780, BGM_MIN = 240, BGM_RANK = { calm: 0, drop: 1, fight: 2, raid: 3, last: 4, gym: 5, champ: 6 }; // a fight's music goes on 13 s after its last blow, and no scene gives way to a quieter one within 4 s
const BGM_REST = 2100; // the calm track plays through once and then leaves 35 s to the island itself
function bgmScene(B) { // what is going on, for whoever you are looking at
  const s = !B.self.alive && B.spec && B.spec.alive ? B.spec : B.self, G = s.room && s.room.gy, R = B.raid; if (s.sky) return 'drop';
  if (s === B.self && cmHot(B)) return 'champ'; // (since 2.32.0) a Champion
  if (s === B.self && rkHot(B)) return 'gym'; // (since 2.29.0) Team Rocket
  if (G && s === B.self && s.alive && (G.st === 'talk' || G.st === 'send' || G.st === 'fight')) return 'gym';
  if (B.zone.state !== 'off' && B.zone.phase >= B.zone.maxPhase) return 'last'; let n = 0; for (let i = 0; i < B.tr.length; i++) if (B.tr[i].alive) n++; if (n <= (B.rule.team ? 4 : 3) && B.tr.length > 6) return 'last';
  if (R && R.alive && !s.room && R.foe && Math.hypot(R.x - s.x, R.y - s.y) < 620) return 'raid'; if (s === B.self && roHot(B)) return 'raid'; // (since 2.30.0) after the legendary that runs
  return s.pvpT !== undefined && B.t - s.pvpT < BGM_HOLD ? 'fight' : 'calm'; }
function bgmTrack(B, sc) { const hard = ldHard(brRuleV(B.rule, 'diff')), n = BGM.n % 2; // (a hard match has the graver ones)
  return sc === 'calm' ? 'town' : sc === 'last' || sc === 'champ' ? 'final' : sc === 'gym' ? (hard ? 'final' : 'decisive' + (1 + (B.self.room && B.self.room.gy ? B.self.room.gy.i : 1) % 2)) : sc === 'raid' ? 'decisive' + (2 - n) : (hard ? 'decisive' : 'battle') + (1 + n); }
function bgmLen(k) { const T = MUS[k]; return (T.ls + T.ll) / 44100 * 60; } // once through, in ticks
function bgmGo(B, k) { // over to track k ('': silence). It is fetched and unpacked first, while the old one still plays: so there is no hole between them
  if (BGM.want === k) return; BGM.want = k; if (!k || !AC || !st.mus) { music(k); return; }
  musLoad(k).then(function () { if (BR === B && !B.won && BGM.want === k) music(k); }, function () { }); }
function bgmStart(B) { BGM.B = B; BGM.n = ++musTurn; BGM.q = 0; BGM.at = B.t; BGM.want = ''; BGM.sc = bgmScene(B); BGM.ca = B.t + 300; bgmGo(B, bgmTrack(B, BGM.sc)); }
function bgmTick(B) { // after wxTick
  if (BGM.B !== B) bgmStart(B); if (B.t % 6 === 0) { bgmTone(B); bgmAir(B); } bgmCalls(B); if (B.won || B.t % 10) return;
  const sc = bgmScene(B), up = BGM_RANK[sc] > BGM_RANK[BGM.sc];
  if (sc !== BGM.sc && (up || B.t - BGM.at > BGM_MIN)) { if (sc === 'fight' && BGM.sc !== 'raid') BGM.n++; BGM.sc = sc; BGM.at = B.t; BGM.q = 0; bgmGo(B, bgmTrack(B, sc)); return; }
  if (BGM.sc !== 'calm') return; const L = Math.round(bgmLen('town')); if (!BGM.q && B.t - BGM.at > L) { BGM.q = B.t + BGM_REST; bgmGo(B, ''); } else if (BGM.q && B.t >= BGM.q) { BGM.q = 0; BGM.at = B.t; bgmGo(B, 'town'); } }
// ----- how it sounds from where you are: softer behind walls, dull in the storm, far away when you are nearly out -----
function bgmCut(B) { const s = B.self, Z = B.zone; if (B.won || !s.alive || BGM.sc === 'gym' || BGM.sc === 'champ') return 20000; if (s.hp <= 25) return 1300; if (Z.phase > 0 && !s.sky && (s.x - Z.cx) * (s.x - Z.cx) + (s.y - Z.cy) * (s.y - Z.cy) > Z.r * Z.r && !s.room) return 1700; return s.room ? (s.room.cave ? 1500 : 2600) : 20000; }
function bgmTone(B) { if (!AC || AC.state !== 'running' || !st.mus) return; try { const t = AC.currentTime, hz = bgmCut(B);
    if (!BGM.f) { const b = musBusOn(), f = BGM.f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.4; f.frequency.value = 20000; b.disconnect(); b.connect(f); f.connect(AC.destination); }
    const F = BGM.f.frequency; F.cancelScheduledValues(t); F.setTargetAtTime(hz, t, 0.22); F.setTargetAtTime(20000, t + 0.9, 0.3); } catch (e) { /* it plays on as it was */ } } // (told anew every tenth of a second, and open again by itself when nobody does: paused, over, back at the start screen)
// ----- the island's own sounds, quiet enough to lie under everything that means something -----
function bgmSea(M, x, y) { let n = 0; for (let i = 0; i < 12; i++) { const a = i * 0.5236, r = i % 3 === 0 ? 420 : i % 3 === 1 ? 260 : 120; if (islTerAt(M, x + Math.cos(a) * r, y + Math.sin(a) * r) <= TT.SHAL) n++; } return Math.min(1, n / 7); } // how much water is round you
function bgmAir(B) { // wind and waves: one long hiss through two filters, that swell and sink
  const M = B.map, out = B.ph === 'play' && !B.vr, on = st.snd && !B.won; if (!AC || AC.state !== 'running' || (!on && !BGM.nz)) return; const t = AC.currentTime, x = B.camX, y = B.camY; let S = BGM.nz;
  if (!S) { try { const n = Math.floor(AC.sampleRate * 4.1), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * 0.86 + (Math.random() * 2 - 1) * 0.3; d[i] = p; } for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[n - 4000 + i] * (1 - f); }
      const s = AC.createBufferSource(), way = function (ty, hz, q) { const f = AC.createBiquadFilter(), g = AC.createGain(); f.type = ty; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(sfxOut()); return { f: f, g: g }; }; s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / AC.sampleRate; const w = way('bandpass', 420, 0.9), e = way('lowpass', 900, 0.3); s.start(); S = BGM.nz = { s: s, w: w, e: e }; s.onended = function () { if (BGM.nz === S) BGM.nz = null; }; } catch (e) { return; } }
  if (B.t % 60 === 0 || !BGM.wv) { BGM.sv = out ? bgmSea(M, x, y) : 0; BGM.wv = 1; } const high = B.self.sky || (B.self.ride && B.self.ride.fly) ? 1 : 0, gu = wxNoise(B.t / 210, 7) * 0.7 + wxNoise(B.t / 67, 8) * 0.3, storm = bgmCut(B) === 1700 ? 1 : 0;
  const w = on ? (B.vr ? (B.vr.cave ? 0.016 + 0.014 * gu : 0.006) : 0.012 + 0.03 * gu * gu + 0.05 * high + 0.05 * storm + RGF.w[1] * (0.012 + 0.03 * gu) + RGF.w[2] * 0.02 * gu) : 0, lv = on && !B.vr ? RGF.w[3] * 0.05 : 0, sw = 0.5 + 0.5 * Math.sin(B.t / 74 + Math.sin(B.t / 190)), e = Math.max(lv, on ? BGM.sv * (0.008 + 0.034 * sw * sw) : 0); // (since 2.19.0 the wind whistles in the snow, and the volcano rumbles)
  const set = function (P, v, hz) { const G = P.g.gain; G.cancelScheduledValues(t); G.setTargetAtTime(v, t, 0.3); G.setTargetAtTime(0, t + 0.6, 0.15); P.f.frequency.setTargetAtTime(hz, t, 0.3); }; set(S.w, w, B.vr && B.vr.cave ? 150 + 130 * gu : 300 + 420 * gu + 260 * high + 340 * RGF.w[1]); set(S.e, e, lv > 0.01 && e === lv ? 110 + 50 * gu : 420 + 900 * sw); try { S.s.stop(t + 4); } catch (er) { /* it had just ended */ } }
function bgmNote(f0, f1, dur, vol, dl, pan, ty, vr, vd) { // one note of a call, somewhere to the left or right of you
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (dl || 0), p = AC.createStereoPanner ? AC.createStereoPanner() : null; o.type = ty || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); if (vr) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = vr; lg.gain.value = vd; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.03); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); o.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(sfxOut()); } else g.connect(sfxOut()); o.start(t); o.stop(t + dur + 0.03); }
const BGM_CALLS = { // who calls: each a few notes [from Hz, to Hz, how long, when, how fast it wavers, by how much]
  tit: [[4100, 3300, 0.12, 0], [3100, 3000, 0.16, 0.16], [4100, 3300, 0.12, 0.42], [3100, 3000, 0.16, 0.58]], warble: [[2700, 3900, 0.09, 0], [3900, 2900, 0.08, 0.1], [3000, 4300, 0.09, 0.2], [4300, 3400, 0.12, 0.31], [3500, 3700, 0.22, 0.46, 32, 260]], pipe: [[2300, 2250, 0.3, 0], [2900, 2700, 0.24, 0.38]],
  cuckoo: [[830, 810, 0.2, 0], [660, 645, 0.3, 0.32]], gull: [[1500, 1050, 0.26, 0, 24, 60], [1600, 1000, 0.3, 0.4, 24, 60]], owl: [[430, 400, 0.32, 0, 6, 8], [420, 390, 0.5, 0.55, 6, 8]], frog: [[260, 180, 0.12, 0, 46, 60], [270, 180, 0.14, 0.24, 46, 60]], cricket: [[4300, 4300, 0.05, 0], [4300, 4300, 0.05, 0.075], [4300, 4300, 0.05, 0.15]] };
function bgmWho(B, r) { // who is likely to call here just now ('' nobody)
  const t = islTerAt(B.map, B.camX, B.camY), dk = ltDusk(), wet = WX.r > 0.35, z = rgAt(B.map, B.camX, B.camY); if (z === 4) return r < 0.62 ? 'frog' : r < 0.8 ? 'cricket' : 'pipe'; if (z === 1 || z === 3) return z === 1 && r < 0.12 ? 'owl' : ''; if (z === 2) return r < 0.25 ? 'cricket' : ''; if (z === 8 && !wet) return r < 0.3 ? 'frog' : r < 0.55 ? 'cricket' : r < 0.85 ? 'warble' : 'pipe'; if (z === 10) return r < 0.4 ? 'cricket' : r < 0.55 ? 'owl' : r < 0.75 ? 'pipe' : ''; if (BGM.sv > 0.55 && dk < 0.7 && !wet) return 'gull'; if (wet || (dk > 0.5 && BGM.sv > 0.15 && r < 0.4)) return BGM.sv > 0.1 || wet ? 'frog' : ''; if (dk > 0.45) return r < 0.8 ? 'cricket' : 'owl';
  return t === TT.FOREST ? (r < 0.25 ? 'cuckoo' : r < 0.6 ? 'warble' : 'pipe') : t === TT.GRASS || t === TT.TALL ? (r < 0.55 ? 'tit' : 'warble') : t === TT.TOWN || t === TT.PATH ? 'tit' : ''; }
function bgmCalls(B) { if (B.t < BGM.ca) return; BGM.ca = B.t + 150 + Math.random() * 420; if (!AC || AC.state !== 'running' || !st.snd || B.ph !== 'play' || B.vr || B.won || B.self.sky || BGM.sc !== 'calm') return; // (they fall silent while there is a fight)
  const k = bgmWho(B, Math.random()); if (!k) return; const pan = (Math.random() * 2 - 1) * 0.8, up = 0.94 + Math.random() * 0.12, v = (0.012 + Math.random() * 0.016) * (k === 'cricket' ? 0.55 : k === 'owl' || k === 'cuckoo' || k === 'frog' ? 1.5 : 1), n = k === 'cricket' ? 3 : 1; if (k === 'cricket') BGM.ca = B.t + 60 + Math.random() * 90;
  try { for (let j = 0; j < n; j++) BGM_CALLS[k].forEach(function (c) { bgmNote(c[0] * up, c[1] * up, c[2], v, c[3] + j * 0.42, pan, k === 'frog' ? 'triangle' : 'sine', c[4], c[5]); }); } catch (e) { /* no matter */ } }

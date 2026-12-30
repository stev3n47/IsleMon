#!/usr/bin/env node
// Takes the start screen's pictures and its two clips (assets/lobby/) from the game itself.
//
//   node tools/lobby_pictures.js                   all of them
//   node tools/lobby_pictures.js isle step3        only these: isle, isle-tall (each a clip and its first frame, 2 minutes), step1, step2, step3, step4, share
//   node tools/lobby_pictures.js --keep folder     keeps the sprites it fetches there: the next run does without the internet
//
// Each is one match, by its number, stopped and set up as SCENES says, then drawn by the game without its words, bars and buttons; share is the start
// screen's own top, so it comes last. It needs Playwright with its browser (npm install --no-save playwright && npx playwright install chromium), curl,
// ffmpeg for the clips, and the internet for the Pokémon's sprites. After a change to the island the places in SCENES may have to be chosen anew: look at what comes out.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), listen = require('../tests/server.js').listen;
const OUT = path.join(__dirname, '..', 'assets', 'lobby'), SPRITES = /^https:\/\/raw\.githubusercontent\.com\/([\w./-]+)$/;

// name: [width, height, quality, the match's number, what is on it]
const SCENES = {
  isle: [1920, 1080, 0.82, 7, function (B, K) { K.look(K.town('Cerulean City'), 1.5, -45, 175, 75); }], // (these two move: FILMS says what happens in them)
  'isle-tall': [1000, 1250, 0.82, 7, function (B, K) { K.look(K.town('Cerulean City'), 1.5, -45, 285, 30); }],
  step1: [640, 360, 0.9, 7, function (B, K) { K.look(K.lawn('Pallet Town', 90, 40), 3, 0, 0, -6); K.stand(1, 30001, 0, 36, 0); [[1, -82, 30, 1], [4, -56, -2, 1], [7, -20, -20, 0], [25, 20, -20, 0], [63, 56, -2, 7], [147, 82, 30, 7]].forEach(function (q) { K.wild(q[0], q[1], q[2], q[3]); }); }],
  step2: [640, 360, 0.9, 7, function (B, K) { K.look({ x: 4900, y: 7150 }, 1.5, -45, 0, 0); K.ship(78, -56, 160); K.fall(1, 30001, -104, 30, 150); K.fall(2, 30002, -42, 82, 90); K.fall(3, 30016, -166, -34, 220); }],
  step3: [640, 360, 0.9, 7, function (B, K) { K.look(K.grass(), 3, 0, -14, -2); const t = K.stand(1, 30001, -58, 26, 2), w = K.wild(25, 34, 10, 7); K.ball(t, w, 0.55); }],
  step4: [640, 360, 0.9, 7, function (B, K) { K.look(K.lawn('Pallet Town', 90, 20), 3, 0, 0, -6); K.storm(-34); K.stand(1, 30001, 8, 22, 2); K.wild(25, 46, 24, 2); }]
};

// The start screen's two pictures move: each is the first frame of a clip of the same view, FILM.T steps long (60 a second), that ends as it begins.
// Places are world px from the middle of the town, as the picture is turned, so both films have the same story: the airship crosses, three trainers
// jump and glide down, two of them go indoors and one runs off along the beach, two Pokémon chase each other over the lawn, birds pass, and one swims.
const FILM = { T: 840, X: 24, cut: 780, fps: 30, enc: ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '30', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an'] }; // cut: the step where that begins; X: over how many frames its end melts into its beginning, while the airship is away (grass, sea and clouds never come back to the same place by themselves)
const FILMS = {
  isle: { at: [175, 75], ship: [235, -118, 2.24], u0: 262, sea: [560, 20] },
  'isle-tall': { at: [285, 30], ship: [65, -192, 1.45], u0: 300, sea: [505, 40] } }; // at: the middle of the picture; ship: where it is at step u0, the first frame, and its speed; sea: where the swimmer goes round

// In the page: the match stands still, and these put things on it. Places are world px from the middle of the picture, as it is turned; rows are the sheets'
// eight directions (0 down, 2 right, 4 up, 6 left).
function kit() {
  const CUT = {}, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }; let B, M;
  const at = function (dx, dy) { const c = Math.cos(B.ca), s = Math.sin(B.ca); return { x: B.camX + c * dx + s * dy, y: B.camY - s * dx + c * dy }; };
  const row = function (r) { return STK.rowFor(r, -B.ca); };
  const draw = function () { brMark(B); try { brRender(B); } catch (e) { if (e !== CUT) throw e; } };
  const K = {
    start: async function (n) {
      st.stk = true; st.shake = st.snd = st.mus = false; brSeedQ = n; brStart(); cancelAnimationFrame(raf); B = BR; M = B.map; while (!artImg(ATL_URL)) await wait(50);
      brPickStarter(B, 0); B.ph = 'play'; B.self.sky = 1; B.ship.x = B.ship.y = -9999; B.zone.phase = 0; B.t = 600; document.querySelectorAll('#battle > :not(#cv), #brload').forEach(function (e) { e.style.display = 'none'; });
      brLabK = function () { throw CUT; }; /* the names and everything drawn over the world come after this */ resize();
    },
    look: function (p, zoom, deg, dx, dy) { // the camera at (dx, dy) from the place p, with nobody around
      if (!p) throw new Error('that place is not on this island'); B.camX = p.x; B.camY = p.y; B.zoom = zoom; brZoom = function () { return zoom; }; B.ca = B.caT = B.sa = deg * Math.PI / 180; const q = at(dx, dy), far = Math.hypot(vw, vh) / zoom; B.camX = q.x; B.camY = q.y;
      B.wilds.forEach(function (w) { if (Math.hypot(w.poke.x - q.x, w.poke.y - q.y) < far) { w.alive = false; w.poke.hp = w.poke.faintT = 0; } }); brWildSweep(B); B.mnts.forEach(function (W) { if (Math.hypot(W.x - q.x, W.y - q.y) < far) W.away = true; }); B.birds.length = 0;
    },
    town: function (name) { return M.towns.find(function (t) { return t.name === name; }); },
    lawn: function (name, w, h) { const T = K.town(name); for (let k = 0; k < 6000; k++) { const a = k * 2.39996, d = 2600 * Math.sqrt(k / 6000), x = Math.round(T.x + Math.cos(a) * d), y = Math.round(T.y + Math.sin(a) * d); let ok = true; // the first open lawn round a town, w by h to each side
      for (let i = -w; i <= w && ok; i += 12) for (let j = -h; j <= h && ok; j += 12) ok = brOpen(M, x + i, y + j) && islTerAt(M, x + i, y + j) === TT.GRASS; if (ok) return { x: x, y: y }; } return null; },
    grass: function () { const H = B.hab.tall; for (let i = 0; i < H.length; i += 37) { const x = H[i] % ISL_N * 8, y = Math.floor(H[i] / ISL_N) * 8; if (brOpen(M, x, y) && brOpen(M, x - 60, y + 20)) return { x: x, y: y }; } return null; }, // long grass with room beside it
    ship: function (dx, dy, deg) { const S = B.ship, q = at(dx, dy + BR_SHIP_Z); S.x = q.x; S.y = q.y; S.a = deg * Math.PI / 180 - B.ca; S.t = 700; },
    stand: function (i, dex, dx, dy, r) { const t = B.tr[i], q = at(dx, dy); t.dex = dex; t.sky = t.vx = t.vy = 0; t.x = q.x; t.y = q.y; t.dir = row(r); t.poke = null; t.party = []; if (B.all.indexOf(t) < 0) B.all.push(t); return t; },
    fall: function (i, dex, dx, dy, z) { const t = K.stand(i, dex, dx, dy + z, 0); t.sky = 2; t.z = z; t.fT = 120; B.all.splice(B.all.indexOf(t), 1); return t; }, // under a parachute, z above the ground
    wild: function (dex, dx, dy, r) { const q = at(dx, dy), w = brWild(B, dex, 5, q.x, q.y, false, false), P = w.poke; P.nap = P.shiny = w.shiny = w.cocoon = 0; P.row = row(r); return w; },
    ball: function (t, w, k) { const P = w.poke, T = 20, x = t.x + (P.x - t.x) * k, y = t.y + (P.y - t.y) * k; B.balls.push({ id: 'poke', own: t, x0: t.x, y0: t.y, x1: P.x, y1: P.y, t: Math.round(T * k), T: T, x: x, y: y, z: 40, spin: 1, tw: w, un: 0 }); },
    storm: function (dx) { const Z = B.zone, r = 900, q = at(dx + r, 40); Z.phase = 3; Z.state = 'shrink'; Z.closing = true; Z.r = r; Z.cx = Z.tcx = q.x; Z.cy = Z.tcy = q.y; Z.targetR = 300; }, // its wall dx from the middle, blowing in from the left
    shoot: async function (quality) { // everything in: the ground, the art, the sprites; then the picture
      const r = Math.hypot(vw, vh) / 2 / B.zoom + 60, C = ISL_CH, in1 = function (v) { return Math.max(0, Math.min(ISL_NCH - 1, Math.floor(v / C))); };
      for (let j = in1(B.camY - r); j <= in1(B.camY + r); j++) for (let i = in1(B.camX - r); i <= in1(B.camX + r); i++) { const k = j * ISL_NCH + i; if (!M.chunks[k] || !M.chunks[k].art) M.chunks[k] = islBakeChunk(M, i, j); }
      const need = B.wilds.filter(function (w) { return Math.hypot(w.poke.x - B.camX, w.poke.y - B.camY) < r; }).map(function (w) { return w.dex; }).concat(B.tr.slice(1, 4).map(function (t) { return t.dex; }));
      for (let k = 0; k < 400 && !need.every(function (d) { return scGet(d, true); }); k++) await wait(50); const none = need.filter(function (d) { return !scGet(d); }); if (none.length) throw new Error('no sprites for ' + none.join());
      for (let k = 0; k < 8; k++) { draw(); await wait(60); } draw(); return document.getElementById('cv').toDataURL('image/webp', quality);
    }
  };
  // ----- the film: the match's own clock runs and its looks with it (grass, sea, wings), but everybody goes where this says -----
  let vt = 0, F, T; const cast = [], held = [], DT = 50 / 3, cv2 = document.createElement('canvas');
  const pt = function (x, y) { return at(x - F.at[0], y - F.at[1]); }, way = function (vx, vy) { return ((Math.round(Math.atan2(vx, vy) / 0.7853982) % 8) + 8) % 8; }; // (the sheets' row for a way to go on the island)
  const put = function (o, q, key) { const vx = q.x - o.x, vy = q.y - o.y, d = Math.hypot(vx, vy), on = d > 0.05 && d < 12; o.x = q.x; o.y = q.y; if (key === 'dir') { o.vx = on ? vx : 0; o.vy = on ? vy : 0; } else o.moving = on; if (on) { o[key] = way(vx, vy); o.fx = vx / d; o.fy = vy / d; } };
  const along = function (L, s) { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= d) return [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d]; s -= d; } return null; };
  const jump = function (i, dex, mon, u0, L, sp) { const t = K.stand(i, dex, 0, 0, 0), S = B.ship; t.sky = 1; B.all.splice(B.all.indexOf(t), 1); let from = null; // off the airship at step u0, down to the first place of L, then along it on foot, with its Pokemon; at the end of it it has gone in at a door or out of the picture
    cast.push(function (u) { const f = ((u - u0) % T + T) % T, k = f / BR_FALL_T;
      if (f === 0) { t.sky = 2; from = { x: S.x, y: S.y }; t.x = S.x; t.y = S.y; } if (!from) return;
      if (k < 1) { const to = pt(L[0][0], L[0][1]), e = 1 - (1 - k) * (1 - k), x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e; t.fT = f; t.z = BR_SHIP_Z * (1 - k) * (1 - k * 0.2); t.x = x; t.y = y; return; }
      if (t.sky === 2) { t.sky = 0; t.z = 0; B.all.push(t); feelLand(B, t); emit('dust', t.x, t.y, 2, 8, { spd: 1.2, life: 18, s: 4 }); t.poke = brMon(mon, 5, t.x + 16, t.y + 4); brBallPuff(t.poke); t.dir = row(0); t.poke.row = row(0); }
      if (t.sky) return; const s = (f - BR_FALL_T - 34) * sp, q = s < 0 ? L[0] : along(L, s), w = s < 26 ? null : along(L, s - 26); if (s < 0) { t.vx = t.vy = 0; return; }
      if (q) put(t, pt(q[0], q[1]), 'dir'); if (w) put(t.poke, pt(w[0], w[1]), 'row'); else if (s > 60) { t.sky = 1; t.poke = null; from = null; B.all.splice(B.all.indexOf(t), 1); return; } if (!q) { t.x = t.y = -9999; t.vx = t.vy = 0; } }); }; // (the trainer goes first and the Pokemon follows)
  const ring = function (dex, big, c, rx, ry, n, ph, aqua) { const w = K.wild(dex, 0, 0, 0), P = w.poke; w.aqua = aqua ? 1 : 0; P.big = P.big * big; // n times round c in one film
    cast.push(function (u) { const a = (u / T * n + ph) * 6.2831853, wob = 1 + 0.12 * Math.sin(a * 3); put(P, pt(c[0] + Math.cos(a) * rx * wob, c[1] + Math.sin(a) * ry * wob), 'row'); w.x = P.x; w.y = P.y; }); };
  const fly = function (dex, u0, u1, a, b, z, off) { let q = null; cast.push(function (u) { const f = ((u - u0) % T + T) % T, k = f / (u1 - u0); if (k >= 1) { if (q) { B.birds.splice(B.birds.indexOf(q), 1); q = null; } return; }
    const g = pt(a[0] + (b[0] - a[0]) * k + off[0], a[1] + (b[1] - a[1]) * k + off[1] + Math.sin(k * 9 + off[0]) * 5); if (!q) { q = { dex: dex, big: 0.9, x: g.x, y: g.y, z: z, t: 0, row: 0 }; B.birds.push(q); const h = pt(b[0], b[1]), o = pt(a[0], a[1]); q.row = way(h.x - o.x, h.y - o.y); } q.x = g.x; q.y = g.y; }); };
  const step = function (u) { brMark(B); B.t++; vt += DT; FEEL.lite = false; cast.forEach(function (f) { f(u); }); tickParts(); gsStep(brDusty); feelTick(B); };
  K.film = async function (f, X) { // sets the stage; then K.frame(r) draws them one after the other
    F = f; T = X.T; B.self.sky = 0; B.self.alive = true; B.self.poke = null; B.self.x = B.self.y = -9999; B.all.splice(0, B.all.length); performance.now = function () { return vt; }; const S = B.ship, h = 168 * Math.PI / 180, ux = Math.cos(h), uy = Math.sin(h);
    S.a = h - B.ca; S.t = 700; cast.push(function (u) { let d = ((u - F.u0) % T + T) % T; if (d > T - F.u0) d -= T; const q = at(F.ship[0] + ux * d * F.ship[2], F.ship[1] + uy * d * F.ship[2] + BR_SHIP_Z + Math.sin((u / T) * 6.2831853 * 3) * 2.5); S.x = q.x; S.y = q.y; });
    jump(1, 30001, 4, F.u0 - 190, [[95, -32], [82, -62], [68, -92]], 1.7); jump(2, 30002, 1, F.u0 - 150, [[116, 100], [80, 132], [49, 170], [10, 176], [0, 168]], 1.9);
    jump(4, 30006, 54, F.u0 - 105, [[225, 295], [195, 350], [180, 500]], 2); jump(3, 30016, 7, F.u0 + 30, [[412, -8], [428, -80], [470, -118], [520, -150], [620, -188], [650, -310], [660, -420]], 2.4);
    ring(25, 1, [108, 48], 34, 28, 5, 0.71); ring(133, 1, [108, 48], 34, 28, 5, 0.59); ring(131, 1, F.sea, 60, 26, 1, 0.3, true);
    [[17, 0, 0], [16, -46, 26], [16, -52, -24]].forEach(function (b) { fly(b[0], T - 290, T - 70, [-560, 60], [760, -330], 120, [b[1], b[2]]); });
    const need = [1, 4, 7, 54, 16, 17, 25, 133, 131, 30001, 30002, 30006, 30016]; for (let k = 0; k < 400 && !need.every(function (d) { return scGet(d, 2); }); k++) await wait(50);
  };
  let u = 0;
  K.roll = function (u0, warm) { u = u0 - warm; for (let i = 0; i < warm; i++) step(u++); };
  K.frame = function (r, N, X, type, q) { // frame r of the film as it is shot, N long: the last X are its first X again, coming in over what went on
    step(u++); step(u++); draw(); const c = document.getElementById('cv'); if (r < X) { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); held.push(k); return null; }
    if (r < N) return c.toDataURL(type, q); cv2.width = c.width; cv2.height = c.height; const g = cv2.getContext('2d'); g.drawImage(c, 0, 0); g.globalAlpha = (r - N + 1) / (X + 1); g.drawImage(held[r - N], 0, 0); g.globalAlpha = 1; return cv2.toDataURL(type, q); };
  K.still = function (q) { return document.getElementById('cv').toDataURL('image/webp', q); };
  window.KIT = K;
}

(async function () {
  const a = process.argv.slice(2), k = a.indexOf('--keep'), keep = k >= 0 ? path.resolve(a.splice(k, 2)[1]) : null, all = Object.keys(SCENES).concat('share'), odd = a.filter(function (n) { return all.indexOf(n) < 0; });
  if (odd.length) { console.error('Not a picture: ' + odd.join(' ') + '. There are ' + all.join(', ')); process.exit(1); }
  const chromium = require('playwright').chromium, server = await listen(0), browser = await chromium.launch({ args: process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : [] }), base = 'http://127.0.0.1:' + server.port + '/'; fs.mkdirSync(OUT, { recursive: true });
  const fetched = function (u) { // a sprite from the internet, or from the folder it was kept in
    const f = keep && path.join(keep, SPRITES.exec(u)[1]); if (f && fs.existsSync(f)) return fs.readFileSync(f);
    let d; try { d = cp.execFileSync('curl', ['-fsSL', '--max-time', '30', u], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } if (f) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); } return d;
  };
  const open = async function (w, h, move) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: move || 'reduce' }); p.on('pageerror', function (e) { console.log('     an error in the page: ' + e.message); });
    await p.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { const u = r.request().url(), d = SPRITES.test(u) && u.indexOf('..') < 0 ? fetched(u) : null; if (!d) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ body: d, contentType: /\.xml$/.test(u) ? 'text/xml' : 'image/png', headers: { 'access-control-allow-origin': '*' } }); });
    await p.goto(base + '?sw=0&cry=none/&mv=none/&sd=none/'); await p.waitForFunction(function () { return !document.body.classList.contains('boot'); }); return p;
  };
  const save = function (f, d) { fs.writeFileSync(path.join(OUT, f), d); console.log(f + '  ' + Math.round(d.length / 1024) + ' KB'); };
  // the same picture once more, less than half the size, for every browser that knows how to read it (since 2.81.0: index.html offers both). It is the first thing a new player waits for
  const small = function (n) { cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(OUT, n + '.webp'), '-frames:v', '1', '-vf', 'scale=out_color_matrix=bt709:out_range=pc,format=yuv420p', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '38', '-cpu-used', '2', '-tune', 'ssim', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-color_range', 'pc', path.join(OUT, n + '.avif')], { stdio: ['ignore', 'inherit', 'ignore'] }); console.log(n + '.avif  ' + Math.round(fs.statSync(path.join(OUT, n + '.avif')).size / 1024) + ' KB'); };
  const film = async function (n) { // the clip and, from its first frame, the picture that stands there until it plays
    const s = SCENES[n], f = FILMS[n], N = FILM.T * FILM.fps / 60, X = FILM.X, dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'film-')), p = await open(s[0], s[1], 'no-preference'), t0 = Date.now(); await p.evaluate('(' + kit + ')()');
    await p.evaluate('KIT.start(' + s[3] + ').then(function () { (' + s[4] + ')(BR, KIT); return KIT.shoot(0.5); }).then(function () { return KIT.film(' + JSON.stringify(f) + ',' + JSON.stringify(FILM) + '); })'); await p.evaluate('KIT.roll(' + FILM.cut + ', 240)');
    const at = function (r) { return (((FILM.cut + r * 2 - f.u0) / 2) % N + N) % N; }; // frame r as it is shot is this one in the film
    for (let r = 0; r < N + X; r++) { const d = await p.evaluate('KIT.frame(' + r + ',' + N + ',' + X + ',"image/png")'); if (!d) continue; fs.writeFileSync(path.join(dir, String(at(r)).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); if (at(r) === 0) { const w = await p.evaluate('KIT.still(' + s[2] + ')'); save(n + '.webp', Buffer.from(w.split(',')[1], 'base64')); small(n); } }
    await p.close();
    cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FILM.fps), '-i', path.join(dir, '%04d.png')].concat(FILM.enc, path.join(OUT, n + '.mp4')), { stdio: 'inherit' }); fs.rmSync(dir, { recursive: true }); console.log(n + '.mp4  ' + Math.round(fs.statSync(path.join(OUT, n + '.mp4')).size / 1024) + ' KB, ' + Math.round((Date.now() - t0) / 1000) + ' s'); };
  for (const n of Object.keys(SCENES)) { if (a.length && a.indexOf(n) < 0) continue; if (FILMS[n]) { await film(n); continue; } const s = SCENES[n], p = await open(s[0], s[1]);
    await p.evaluate('(' + kit + ')()'); const u = await p.evaluate('KIT.start(' + s[3] + ').then(function () { (' + s[4] + ')(BR, KIT); return KIT.shoot(' + s[2] + '); })'); save(n + '.webp', Buffer.from(u.split(',')[1], 'base64')); await p.close(); }
  if (!a.length || a.indexOf('share') >= 0) { const p = await open(1200, 1050); /* (the top is 60 % of the window's height) */ await p.addStyleTag({ content: '#bar,#hero button{display:none!important}#hero{height:630px!important}' }); await p.waitForFunction(function () { const i = document.querySelector('#art img'); return i.complete && i.naturalWidth; }); await p.waitForTimeout(300);
    save('share.jpg', await p.locator('#hero').screenshot({ type: 'jpeg', quality: 86 })); }
  await browser.close(); server.close();
})().catch(function (e) { console.error(e); process.exit(1); });

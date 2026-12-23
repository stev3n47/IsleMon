'use strict';
// Royale: whole pixels: sprites on the screen's own grid, ellipses and rings cut from pixels, the pixel letters, and layers of texels that stand straight on a turned view.
// ===== WHOLE PIXELS (since 2.2.0) =====
// The ground is made of texels of 2 world px, and the camera's zoom gives each a whole number of the screen's pixels. What stands on it keeps to the
// same rule here: a sprite's pixels are all one size, and no shadow, ring or letter has a soft edge. All of it is looks only: nothing here changes a match.
const PV = { cs: 1, sn: 0, X: 0, Y: 0, z: 1 }; // the view of the frame being drawn: how far it is turned, and the middle of the screen in the turned world
function pxView(cs, sn, cx, cy, z) { PV.cs = cs; PV.sn = sn; PV.X = cs * cx - sn * cy; PV.Y = sn * cx + cs * cy; PV.z = z; }
function pxSc(sc) { // the scale nearest sc at which one sprite pixel is a whole number of screen pixels (while the camera is between two zooms, or so far out that the step would be a big one, sc itself)
  const zd = PV.z * dpr, n = Math.round(sc * zd); return n < 2 || Math.abs(zd * 2 - Math.round(zd * 2)) > 0.01 || Math.abs(n / zd - sc) > sc * 0.21 ? sc : n / zd; }
function pxDraw(g, set, name, time, row, x, y, sc, wash) { // scDraw with its corner on a whole screen pixel, so its columns do not change width as it walks
  const C = scCell(set, name, time, row), a = C.a, zd = PV.z * dpr; if (set.ow) { scDraw(g, set, name, time, row, x, y, sc, wash); return; }
  const dx = x - a.fw * sc / 2, dy = y - set.foot * sc - a.fh * sc / 2; scDraw(g, set, name, time, row, x + Math.round(dx * zd) / zd - dx, y + Math.round(dy * zd) / zd - dy, sc, wash);
}
// ----- layers of texels: as big as the screen, written pixel by pixel, and laid straight on it however the ground is turned -----
function pxLayer() { return { c: null, g: null, im: null, d: null, W: 0, H: 0, l: 0, t: 0 }; }
function pxFit(L) { // sized to the view, its corner on a whole texel (so nothing in it crawls as the camera moves), and wiped
  const W = Math.ceil((vw / PV.z / 2 + 6) / 32) * 32, H = Math.ceil((vh / PV.z / 2 + 6) / 32) * 32;
  if (!L.c) { L.c = document.createElement('canvas'); L.g = L.c.getContext('2d'); }
  if (W > L.W || H > L.H || W < L.W - 96 || H < L.H - 96) { L.W = L.c.width = W; L.H = L.c.height = H; L.im = L.g.createImageData(W, H); L.d = new Uint32Array(L.im.data.buffer); } else L.d.fill(0);
  L.l = Math.floor((PV.X - vw / 2 / PV.z) / 2) - 2; L.t = Math.floor((PV.Y - vh / 2 / PV.z) / 2) - 2; return L; }
function pxAt(g) { // the transform such a layer goes on the screen with (in the turned view's ground buffer: that one's)
  if (g !== ctx) { const n = Math.max(1, Math.round(PV.z * dpr)), b = PV.z * dpr / n; g.setTransform(b, 0, 0, b, Math.round(g.canvas.width / 2 - b * PV.X), Math.round(g.canvas.height / 2 - b * PV.Y)); return; }
  const zd = PV.z * dpr; g.setTransform(zd, 0, 0, zd, Math.round((vw / 2 - PV.z * PV.X) * dpr), Math.round((vh / 2 - PV.z * PV.Y) * dpr)); }
function pxShow(L, g) { L.g.putImageData(L.im, 0, 0); g.save(); pxAt(g); g.imageSmoothingEnabled = false; g.drawImage(L.c, L.l * 2, L.t * 2, L.W * 2, L.H * 2); g.restore(); }
// ----- ellipses and rings -----
const PXC = new Map(); // (each one is cut once and kept, until 600 others have been used since)
function pxGot(key) { const c = PXC.get(key); if (c && PXC.size > 500) { PXC.delete(key); PXC.set(key, c); } return c; }
function pxKeep(key, w, h, paint) { let c = pxGot(key); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); paint(new Uint32Array(im.data.buffer), w, h); g.putImageData(im, 0, 0); if (PXC.size > 600) PXC.delete(PXC.keys().next().value); PXC.set(key, c); return c; }
const PXW = {}; function pxWord(c, a) { if (a !== undefined) a = Math.round(a * 50) / 50; const k = c + (a === undefined ? '' : a); if (PXW[k] !== undefined) return PXW[k]; const n = parseInt(c.slice(1), 16); return (PXW[k] = (((a === undefined ? 255 : Math.round(a * 255)) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); } // '#rrggbb' as a word of ImageData (how see-through goes in fiftieths, so that a fading colour does not fill the table)
function pxBlit(g, c, x, y, w, h) { const zd = PV.z * dpr; g.drawImage(c, Math.round((x - w / 2) * zd) / zd, Math.round((y - h / 2) * zd) / zd, w, h); }
function pxEll(g, x, y, rx, ry, col) { // a filled ellipse, 1 world px to its pixel (g's own alpha tells how dark)
  rx = Math.max(1, Math.round(rx)); ry = Math.max(1, Math.round(ry)); const w = rx * 2, h = ry * 2, c = pxKeep('e' + rx + ',' + ry + col, w, h, function (d) { const q = pxWord(col); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5 - rx) / rx, v = (j + 0.5 - ry) / ry; if (u * u + v * v <= 1) d[j * w + i] = q; } });
  pxBlit(g, c, x, y, w, h); }
function pxRing(g, x, y, rx, ry, col, f, dash) { // a ring lying on the ground: a dark line under a bright one, with a glint that runs round it (f: how far, in sixteenths; undefined for none); dash: cut into that many pieces
  rx = Math.max(3, Math.round(rx)); ry = Math.max(2, Math.round(ry)); f = f === undefined ? -1 : ((Math.floor(f) % 16) + 16) % 16; const w = rx * 2 + 6, h = ry * 2 + 6;
  const c = pxKeep('r' + rx + ',' + ry + col + f + ',' + (dash || 0), w, h, function (d) { const hi = pxWord('#ffffff'), q = pxWord(col), lo = pxWord(mixHex(col, -0.35)), dk = pxWord('#16203a', 0.6), on = new Uint8Array(w * h), cx = w / 2, cy = h / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i + 0.5 - cx, v = j + 0.5 - cy, a = u * u / (rx * rx) + v * v / (ry * ry), b = u * u / ((rx - 2) * (rx - 2)) + v * v / Math.max(0.25, (ry - 1.5) * (ry - 1.5)); if (a > 1 || b <= 1) continue; let an = Math.atan2(v / ry, u / rx) / 6.2832 * 16; if (an < 0) an += 16;
      if (dash && Math.floor(an / 16 * dash * 2 + (f < 0 ? 0 : f / 4)) % 2) continue; const e = f < 0 || dash ? 9 : (an - f + 16) % 16; on[j * w + i] = 1; d[j * w + i] = e < 1 ? hi : v > 0 ? q : e < 2.2 ? q : lo; }
    for (let j = h - 1; j > 0; j--) for (let i = 0; i < w; i++) if (!on[j * w + i] && on[(j - 1) * w + i]) d[j * w + i] = dk; });
  pxBlit(g, c, x, y, w, h); }
function mixHex(hex, k) { const n = parseInt(hex.slice(1), 16), m = function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }; return '#' + ((1 << 24) | (m(n >> 16) << 16) | (m((n >> 8) & 255) << 8) | m(n & 255)).toString(16).slice(1); }
// ----- the letters: the usual 5 x 7 of dot-matrix displays, a column a byte, thickened by a pixel -----
const PXF = (function () { const T = "!00005F0000#147F147F14%2313086462'0005030000(001C224100)0041221C00+08083E0808,0050300000-0808080808.0060600000/201008040203E5149453E100427F40002426151494632141454B3141814127F105274545453963C4A4949307017109050383649494936906494929" + '1E:0036360000?0201510906A7E1111117EB7F49494936C3E41414122D7F4141221CE7F49494941F7F09090901G3E4149497AH7F0808087FI00417F4100J2040413F01K7F08142241L7F40404040M7F020C027FN7F0408107FO3E4141413EP7F09090906Q3E4151215ER7F09192946S4649494931T01017F0101U3F4040403FV1F2040201FW3F4038403FX6314081463Y0708700807Z6151494543·0018180000▲60787E7860★0C3E1F3E0C»22142A1408×0014081400→08082A1C08&3649552250'; const o = {};
  for (let i = 0; i < T.length; i += 11) { const a = []; for (let k = 0; k < 5; k++) a.push(parseInt(T.substr(i + 1 + k * 2, 2), 16)); while (a.length && !a[0]) a.shift(); while (a.length && !a[a.length - 1]) a.pop(); const b = a.concat(0); for (let k = a.length; k > 0; k--) b[k] |= a[k - 1]; o[T.charAt(i)] = b; } o[' '] = [0, 0, 0]; return o; })();
function pxText(s, col) { // the words s as a picture: light at the top, col below, a dark rim all round and a shadow under it. null if a letter is missing
  s = s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const key = 't' + col + s, had = pxGot(key); if (had) return had; let n = 0; for (const ch of s) { if (!PXF[ch]) return null; n += PXF[ch].length + 1; }
  return pxKeep(key, n + 1, 10, function (d, w, h) { const on = new Uint8Array(w * h), lt = pxWord(mixHex(col, 0.55)), q = pxWord(col), lo = pxWord(mixHex(col, -0.22)), dk = pxWord('#16203a'); let x = 1;
    for (const ch of s) { const a = PXF[ch]; for (let i = 0; i < a.length; i++, x++) for (let j = 0; j < 7; j++) if (a[i] >> j & 1) { on[(j + 1) * w + x] = 1; d[(j + 1) * w + x] = j < 2 ? lt : j > 5 ? lo : q; } x++; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (on[j * w + i]) continue; let e = false; for (let v = -2; v <= 1 && !e; v++) for (let u = -1; u <= 1; u++) { const a = i + u, b = j + v; if (a >= 0 && b >= 0 && a < w && b < h && on[b * w + a]) { e = true; break; } } if (e) d[j * w + i] = dk; } }); }
function pxN(T, sz) { return Math.max(Math.ceil(dpr * 0.7), Math.round(T.a * sz * 0.103)); } // how many screen pixels a dot of the letters takes (on a phone's fine screen never so few that they can't be read)
function pxSay(g, s, col, x, y, al, sz, up) { // the words s in those letters, their foot at y, about as big as a sz px font would be but every dot a whole number of screen pixels; al: 0 from x, 1 centred on it, 2 up to it; up: so many screen pixels bigger to a dot. How wide it came out. (Letters it hasn't got: the page's own font)
  const T = g.getTransform(), c = pxText(s, col); if (!c) { g.font = '800 ' + sz + 'px "Trebuchet MS",system-ui,sans-serif'; g.textAlign = al === 1 ? 'center' : al ? 'right' : 'left'; g.lineWidth = sz * 0.3; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,14,30,.9)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); return g.measureText(s).width; }
  const n = pxN(T, sz) + (up || 0), w = c.width * n, h = c.height * n, X = T.a * x + T.e, sm = g.imageSmoothingEnabled; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(X - (al === 1 ? w / 2 : al ? w - n : n)), Math.round(T.d * y + T.f) - 8 * n, w, h); g.setTransform(T); g.imageSmoothingEnabled = sm; return (w - 2 * n) / T.a; }
function pxWide(g, s, sz) { const c = pxText(s, '#ffffff'), T = g.getTransform(); if (!c) { g.font = '800 ' + sz + 'px "Trebuchet MS",system-ui,sans-serif'; return g.measureText(s).width; } return (c.width - 2) * pxN(T, sz) / T.a; } // how wide pxSay would make it
// ----- small marks -----
function pxArrow(g, x, y, a, col) { // an arrowhead pointing along a (one of 32 ways), dark-rimmed
  const k = ((Math.round(a / 6.2832 * 32) % 32) + 32) % 32, N = 17, b = k / 32 * 6.2832, u = Math.cos(b), v = Math.sin(b); pxBlit(g, pxKeep('a' + k + col, N, N, function (d) { const q = pxWord(col), dk = pxWord('#16203a', 0.8), at = function (i, j) { const p = i + 0.5 - N / 2, r = j + 0.5 - N / 2, f = p * u + r * v, s = Math.abs(r * u - p * v); return f > -4 && s < (6 - f) * 0.62; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = at(i, j) ? q : at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1) ? dk : 0; }), x, y, N, N); }
function pxLock(g, x, y, r, col) { // four corners round what you are locked on to
  const zd = PV.z * dpr, sn = function (v) { return Math.round(v * zd) / zd; }; for (let p = 0; p < 2; p++) { g.fillStyle = p ? col : '#16203a'; const e = p ? 0 : 1; for (let k = 0; k < 4; k++) { const sx = k & 1 ? 1 : -1, sy = k & 2 ? 1 : -1, cx = sn(x + sx * r), cy = sn(y + sy * r); g.fillRect(cx - (sx > 0 ? 7 : 0) - e, cy - (sy > 0 ? 2 : 0) - e, 7 + e * 2, 2 + e * 2); g.fillRect(cx - (sx > 0 ? 2 : 0) - e, cy - (sy > 0 ? 7 : 0) - e, 2 + e * 2, 7 + e * 2); } } }
function pxDots(g, x, y, ux, uy, d0, d1, t) { // a line of dots walking out from (x, y)
  const zd = PV.z * dpr; for (let d = d0 + (t % 9); d < d1; d += 9) { const px = Math.round((x + ux * d) * zd) / zd, py = Math.round((y + uy * d) * zd) / zd; g.fillStyle = 'rgba(16,24,52,.7)'; g.fillRect(px - 2, py - 1, 4, 4); g.fillStyle = '#ffffff'; g.fillRect(px - 1, py - 1, 2, 2); } }
function hpBar(g, o, x, y, w, h, col) { // a health bar's filling: what is left, and in white what the last blow took, until it has drained away
  const f = clamp(o.hp / o.mhp, 0, 1), l = clamp(feelHp(o) / o.mhp, 0, 1); if (l > f) { g.fillStyle = '#fff6dc'; g.fillRect(x + w * f, y, w * (l - f), h); } g.fillStyle = col; g.fillRect(x, y, w * f, h); }
// ----- what an attack is about to cover, marked on the ground: laid on it in texels, a bright edge round a thin fill, brighter as far as the wind-up has come -----
const PXT = { L: pxLayer(), q: [] };
function pxTell(me, a, k, box, sd, al, hot) { PXT.q.push({ me: me, a: a, k: k, b: hot ? [box[0] - 3, box[1] - 3, box[2] + 3, box[3] + 3] : box, sd: sd, al: al, hot: hot }); } // a: how strong; k: how far on; box: the world px it lies in; sd(x, y): how far inside its edge that point is; al(x, y): how far along it (0 to 1); hot: a raid's: (since 2.12.0) its edge is light and dark by turns and runs, its fill is striped, so it stands out by brightness and movement and not by its red alone
function pxTells(g) { // all of this frame's, in one layer
  const Q = PXT.q; if (!Q.length) return; const L = pxFit(PXT.L), W = L.W, H = L.H, d = L.d, cs = PV.cs, sn = PV.sn;
  for (let n = 0; n < Q.length; n++) { const q = Q[n], b = q.b, X = [cs * b[0] - sn * b[1], cs * b[2] - sn * b[1], cs * b[0] - sn * b[3], cs * b[2] - sn * b[3]], Y = [sn * b[0] + cs * b[1], sn * b[2] + cs * b[1], sn * b[0] + cs * b[3], sn * b[2] + cs * b[3]];
    const i0 = Math.max(0, Math.floor(Math.min.apply(null, X) / 2) - L.l), i1 = Math.min(W - 1, Math.ceil(Math.max.apply(null, X) / 2) - L.l), j0 = Math.max(0, Math.floor(Math.min.apply(null, Y) / 2) - L.t), j1 = Math.min(H - 1, Math.ceil(Math.max.apply(null, Y) / 2) - L.t), ed = pxWord(q.me ? '#b4e6ff' : '#ffc2a6', q.a), f1 = pxWord(q.me ? '#5abeff' : '#ff4030', q.a * 0.66), f2 = pxWord(q.me ? '#5abeff' : '#ff4030', q.a * 0.32), hot = q.hot, T = hot && !RMQ.matches && BR ? 8000 - (BR.t >> 1) % 8 : 8000, w1 = hot ? pxWord('#fff3d6', Math.min(1, q.a + 0.25)) : 0, w0 = hot ? pxWord('#6e1016', Math.min(1, q.a + 0.15)) : 0, rim = hot ? pxWord('#1c0a14', Math.min(0.8, q.a)) : 0;
    for (let j = j0; j <= j1; j++) { const v = (j + L.t) * 2 + 1; for (let i = i0; i <= i1; i++) { const u = (i + L.l) * 2 + 1, x = cs * u + sn * v, y = cs * v - sn * u, s = q.sd(x, y); if (hot) { if (s > 0 || (s < 0 && s > -2)) d[j * W + i] = s < 0 ? rim : s < 4 ? ((i + L.l + j + L.t + T) % 8 < 5 ? w1 : w0) : q.al(x, y) < q.k && (i + L.l - j - L.t + 8000) % 6 < 3 ? f1 : f2; continue; } if (s <= 0) continue; d[j * W + i] = s < 2 ? ed : q.al(x, y) < q.k && (i + j) % 2 ? f1 : f2; } } }
  Q.length = 0; pxShow(L, g); }
function pxIcon(g, id, x, y, s) { const zd = PV.z * dpr; brIcon(g, id, Math.round(x * zd) / zd, Math.round(y * zd) / zd, pxSc(s)); } // an item, its pixels whole
function pxPop(g, f) { // a floating number or word: it jumps out big and settles; a number is thrown off to one side in an arc, a word rises and stands
  const t = f.max - f.life, u = t / f.max, num = /^\d+$/.test(f.s), still = RMQ.matches, side = Math.floor(f.x * 8) & 1 ? 1 : -1; g.globalAlpha = Math.min(1, (1 - u) * 4);
  pxSay(g, f.s, f.c, f.x + (num && !still ? side * u * 17 : 0), f.y - (num ? 34 * u * (1.9 - 1.5 * u) : 22 * (1 - Math.pow(1 - u, 3))), 1, num ? (f.big ? 23 : 17) : f.big ? 15 : 12.5, still || t > (f.big ? 5 : 3) ? 0 : t < 2 && f.big ? 2 : 1); }
function pxBang(g, x, y, r) { pxEll(g, x, y, r + 2, r + 2, '#16203a'); pxEll(g, x, y, r + 1, r + 1, '#ffffff'); pxEll(g, x, y, r - 1, r - 1, '#ff4d4d'); pxSay(g, '!', '#ffffff', x, y + 4.5, 1, 12); } // the red badge of something about to attack

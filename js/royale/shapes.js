'use strict';
// Royale: the setting for people who see colours differently (since 2.28.0): shapes, marks and stripes wherever otherwise only a colour tells you something.
// ===== COLOUR-BLIND HELP =====
// st.cb, off at first; a button in Settings and on the pause card. It changes looks only: nobody else in the match sees it, and no rule asks for it.
// What it marks: a health bar's level (dots below half, stripes when it is low), what is about to hurt you or lies there and does (stripes, light and dark by turns), how much a hit did (an arrow up
// or down), a rival's level against yours, whose name is whose, a wild Pokémon that runs off and a Leader's Gym on the maps, which of a party have fainted, and a move's type where it is not written.
const CB_LET = { '▼': [3, 15, 63, 127, 63, 15, 3], '♥': [14, 31, 62, 124, 62, 31, 14], '◆': [8, 28, 62, 127, 62, 28, 8] }; Object.keys(CB_LET).forEach(function (k) { PXF[k] = CB_LET[k]; }); // (three more of the game's own letters)
const CB_PAT = {};
function cbOn() { return !!st.cb; }
function cbPat(k, w, h, paint) { // a small picture laid over and over: fillStyle and strokeStyle take it like a colour
  if (CB_PAT[k]) return CB_PAT[k]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g); return CB_PAT[k] = ctx.createPattern(c, 'repeat'); }
function cbHp(f) { // a health bar's colour (f: how much is left, 0 to 1). With the help on: whole above a half, dotted below it, striped when it is low
  const c = hpCol(f); if (!cbOn() || f > 0.5) return c; const F = function (g, q, x, y, w, h) { g.fillStyle = q; g.fillRect(x, y, w, h); };
  return cbPat(f > 0.22 ? 'mid' : 'low', 8, 8, f > 0.22 ? function (g) { F(g, c, 0, 0, 8, 8); F(g, '#6a4c04', 0, 0, 2, 8); } : function (g) { F(g, c, 0, 0, 8, 8); g.fillStyle = '#fff3d6'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 8 < 3) g.fillRect(i, j, 1, 1); }) || c; }
function cbHurt(v, e) { return String(v) + (!cbOn() || e === 1 ? '' : e > 1 ? '▲' : '▼'); } // the number over a hit: yellow and grey say how well the move's type did, and so do these
function cbName(B, t) { // before a name over someone's head: your partner, another person, your rival (their names are green, orange or gold)
  return !cbOn() || t.self ? '' : brOwn(t, B.self) ? '♥ ' : t.rv ? '× ' : t.hum ? '◆ ' : ''; }
function cbZone(G, a) { // what lies on the ground and can hurt you: striped all over, with an edge that is light and dark by turns (yours keeps its plain blue ring)
  const p = cbPat('zone', 16, 16, function (g) { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const d = (i + j) % 16; if (d < 3) { g.fillStyle = 'rgba(255,243,214,.85)'; g.fillRect(i, j, 1, 1); } else if (d < 5) { g.fillStyle = 'rgba(28,10,20,.6)'; g.fillRect(i, j, 1, 1); } } });
  if (p) { ctx.globalAlpha = 0.42 * a; ctx.fillStyle = p; ctx.beginPath(); ctx.arc(G.x, G.y, G.r, 0, 6.2832); ctx.fill(); } sgRim(G.x, G.y, G.r, 0, 6.2832, 0.9 * a); }
function cbRun(ctx, x, y, r) { // on the maps, a wild one that runs from you: an open square, where one that only fights back is a dot
  ctx.fillStyle = 'rgba(8,12,24,.9)'; ctx.fillRect(x - r - 0.8, y - r - 0.8, r * 2 + 1.6, r * 2 + 1.6); ctx.fillStyle = '#bfe6ff'; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.fillStyle = '#16203a'; ctx.fillRect(x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9); }
function cbFoe(ctx, x, y, r) { // on the maps, a rival: a cross, where a Gym keeps its diamond
  ctx.lineCap = 'round'; for (let p = 0; p < 2; p++) { ctx.lineWidth = p ? r * 0.62 : r * 0.62 + 2.4; ctx.strokeStyle = p ? '#ff8a90' : 'rgba(8,12,24,.92)'; ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r * 0.8); ctx.lineTo(x + r * 0.8, y + r * 0.8); ctx.moveTo(x + r * 0.8, y - r * 0.8); ctx.lineTo(x - r * 0.8, y + r * 0.8); ctx.stroke(); } ctx.lineCap = 'butt'; }
function cbTy(t) { return cbOn() ? TY[t].slice(0, 3).toUpperCase() + ' ' : ''; } // a move's type in three letters, where there is only its colour
function cbPill() { const b = el('button', 'pill'); b.type = 'button'; b.classList.add('cbpill'); b.onclick = function () { st.cb = !st.cb; save(); hc.brMon = ''; brHudPills(); }; return b; } // (hc.brMon: a phone's move buttons are written anew)

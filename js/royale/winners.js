'use strict';
// Royale: old friends (since 2.49.0): a Pokémon you have won with can be your partner again, as the young one it once was.
// ===== OLD FRIENDS =====
// The Hall of Fame (st.br.hf, fame.js) knows every team that won with you. Beside the six partners a match has on offer stand the young forms of those Pokémon, the newest win first. One that was shiny is shiny again.
// It is worth no more than any other partner: it starts at the same level with one heart, and only kinds that grow up can come, whose young form is no stronger than a good partner (WN_MOST).
// Not in today's match, which is the same for everybody, nor on the training island. In a room it is a choice like the others: a pick from WN_ID on is a friend's number, and every page can tell from the number alone whether it may be.
const WN_MOST = 360, WN_ID = 100, WN_N = [4, 5, 3]; // the base stats a young form may have (tools/humanbots/partners.js: up to there they win about as often as those on offer); from here on a pick is one of these; how many are shown at a time: on an upright phone, on any other screen, on a low one (since 2.78.0)
let wnPre = null;
function wnBaby(d) { // the youngest of its line
  if (!wnPre) { wnPre = {}; for (const a in BR_EVO) BR_EVO[a].forEach(function (e) { if (!wnPre[e[0]]) wnPre[e[0]] = +a; }); } for (let k = 0; k < 4 && wnPre[d]; k++) d = wnPre[d]; return d; }
function wnOk(d) { return !!BYDEX[d] && d < 1026 && !!BR_EVO[d] && BYDEX[d].bst <= WN_MOST && wnBaby(d) === d; }
function wnList(H) { // whom the wins H bring back: { d: the young one, f: what it was last, lv: at which level, n: with how many wins, sh: was it shiny }
  const L = [], by = {}; for (let i = H.length - 1; i >= 0; i--) { const seen = {}; H[i].t.forEach(function (e) { const d = wnBaby(e[0]); if (!wnOk(d)) return; let o = by[d]; if (!o) L.push(o = by[d] = { d: d, f: e[0], lv: e[1], n: 0, sh: 0 }); if (!seen[d]) { seen[d] = 1; o.n++; } if (e[2]) o.sh = 1; }); } return L; }
function wnAll() { const L = wnList(st.br.hf); jnGifts().concat(btGifts()).forEach(function (o) { if (wnOk(o.d) && !L.some(function (q) { return q.d === o.d; })) L.push(o); }); return L; } // (since 2.60.0 also the young ones the regions' Champions gave you)
function wnInit(B) { B.old = B.day || B.prac || (RN && RN.wa) ? [] : wnAll(); B.oldP = 0; wnShown(B, WN_N[1]).forEach(function (o) { wnGet(B, o); }); } // as the partners are laid out
function wnGet(B, o) { const d = brWildForm(o.d, B.lv0); return scGet(o.sh ? d + SHI : d, true); }
function wnN(B) { return WN_N[B.pickCols < 3 ? 0 : pnKind(B) === 1 ? 2 : 1]; } // how many are shown at a time
function wnShown(B, n) { return (B.old || []).slice(B.oldP, B.oldP + n); }
function wnMore(B, n) { B.oldP += n; if (B.oldP >= B.old.length) B.oldP = 0; sfx('cursor'); }
function wnDex(B, i) { return i >= WN_ID ? wnOk(i - WN_ID) && !B.day && !B.prac ? brWildForm(i - WN_ID, B.lv0) : 0 : B.offer[i] || 0; } // the Pokémon a pick means (0: none)
function wnBack(B, P, i) { // it is chosen, and it knows you
  const o = i >= WN_ID && (B.old || []).find(function (q) { return q.d === i - WN_ID; }); B.old = []; if (!o) return; if (o.sh) { P.shiny = 1; scGet(P.dex + SHI, 2); }
  B.feed.push({ msg: P.m.name + ' knows you! ' + (o.n > 1 ? 'It has won with you ' + o.n + ' times' : o.n || !o.gift ? 'It has won with you before' : o.gift === 'tower' ? 'It came down from the Battle Tower with you' : 'It is the one ' + mpOf(o.gift).champ.n + ' gave you'), col: '#ffb8d0', life: 320, dex: B.self.dex }); }
function wnSay(o) { return BYDEX[o.d].name + ': ' + (!o.n && o.gift ? 'a present from ' + btGiftOf(o.gift) : (o.n > 1 ? o.n + ' wins with you, ' : 'a win with you, ') + (o.f === o.d ? 'last at Lv ' + o.lv : 'last as ' + BYDEX[o.f].name + ', Lv ' + o.lv)); }
function wnDraw(B, X, Y, W, tall, sc) { // the strip (tall: a row, else a column) with its top left corner at (X, Y). What the pointer is on, to say at the foot of the card
  const n = wnN(B), L = wnShown(B, n), touch = B.touch, gp = 6, w = tall ? (W - (n - 1) * gp) / n : W, h = tall ? 70 : 56, mx = useMouse && mouseAim ? mouseAim.x / sc : -1, my = useMouse && mouseAim ? mouseAim.y / sc : -1; let tell = null;
  ctx.font = '900 10px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.fillText('OLD FRIENDS', X + 2, Y + 11);
  if (B.old.length > n) { const bw = tall ? 74 : 54, bx = X + W - bw, by = Y - 6; hudRound(ctx, bx, by, bw, 22, 6); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.font = '900 9px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(padOn ? 'Y: MORE' : 'MORE ▶', bx + bw / 2, by + 14.5); ctx.textAlign = 'left'; brUi(B, (bx - 4) * sc, (by - 8) * sc, (bw + 8) * sc, 34 * sc, function () { if (BR && BR.ph === 'pick') wnMore(BR, n); }); }
  L.forEach(function (o, i) { const x = tall ? X + i * (w + gp) : X, y = Y + 20 + (tall ? 0 : i * (h + gp)), d = brWildForm(o.d, B.lv0), m = BYDEX[d], S = wnGet(B, o), sel = padOn && B.pickSel === B.offer.length + i, hov = sel || (mx >= x && mx <= x + w && my >= y && my <= y + h), mine = B.dbl ? dbPn(B, WN_ID + o.d) : !!RN && RN.pick === WN_ID + o.d; if (hov) tell = o;
    hudRound(ctx, x, y, w, h, 10); ctx.fillStyle = hov ? 'rgba(255,217,138,.2)' : 'rgba(255,217,138,.08)'; ctx.fill(); ctx.strokeStyle = mine ? '#6ae08a' : hov ? '#ffffff' : 'rgba(255,217,138,.55)'; ctx.lineWidth = mine || sel ? 3 : 1.5; ctx.stroke();
    const cx = tall ? x + w / 2 : x + 25, by = tall ? y + 40 : y + 43, k = S ? clamp((tall ? 30 : 32) / S.h, 0.8, 1.7) : 1; ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(cx, by, 14, 4, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    if (S) scDraw(ctx, S, hov ? 'Walk' : 'Idle', B.t + i * 13, 0, cx, by, k); else { ctx.globalAlpha = 0.55; ctx.fillStyle = TCOL[m.ty[0]]; ctx.beginPath(); ctx.ellipse(cx, by - 12, 10, 12, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; } if (o.sh) brStar(ctx, cx + 15, by - 26, 4), ctx.fillStyle = '#ffe14a', ctx.fill();
    const fit = function (s, f, mw, wt) { do { ctx.font = wt + ' ' + f + 'px system-ui,sans-serif'; } while (ctx.measureText(s).width > mw && --f > 7); }, nw = tall ? w - 8 : w - 52; ctx.textAlign = tall ? 'center' : 'left'; const tx = tall ? cx : x + 47; ctx.fillStyle = '#ffffff'; fit(m.name, 11, nw, '800'); ctx.fillText(m.name, tx, tall ? y + 53 : y + 25);
    ctx.fillStyle = '#ffd98a'; const s2 = o.n > 1 ? o.n + ' wins' : o.n || !o.gift ? '1 win' : 'from ' + (o.gift === 'tower' ? 'the Tower' : mpOf(o.gift).champ.n); fit(s2, 9, nw, '700'); ctx.fillText(s2, tx, tall ? y + 64 : y + 38); ctx.textAlign = 'left';
    if (!touch && !padOn && i < 3 && !tall) { ctx.font = '900 9px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#9aa6c8'; ctx.fillText(String(7 + i), x + w - 6, y + 12); ctx.textAlign = 'left'; }
    brUi(B, x * sc, y * sc, w * sc, h * sc, function () { if (BR && BR.t > 20) brPickStarter(BR, WN_ID + o.d); }); }); return tell; }
function wnKey(B, i) { const o = wnShown(B, 3)[i]; if (o && B.t > 20) brPickStarter(B, WN_ID + o.d); } // keys 7, 8 and 9: the first three
function wnSel(B, dx, dy) { // the controller's choice moves on, over the six and the old friends beside or below them
  const n = B.offer.length, c = B.pickCols || 3, m = wnShown(B, wnN(B)).length, i = B.pickSel; if (dx) { B.pickSel = (i + dx + n + m) % (n + m); return; } if (i >= n) { if (c < 3) B.pickSel = dy < 0 ? n - c : 0; else B.pickSel = n + (i - n + dy + m) % m; return; }
  const j = i + dy * c; B.pickSel = j >= n && c < 3 && m ? n : (j + n) % n; }
function wnTake(B) { const n = B.offer.length, o = B.pickSel >= n ? wnShown(B, 5)[B.pickSel - n] : null; brPickStarter(B, o ? WN_ID + o.d : Math.min(B.pickSel, n - 1)); }

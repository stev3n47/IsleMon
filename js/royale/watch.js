'use strict';
// Royale: watching a match you are not in (since 2.26.0). Whoever comes to a room while a match is on had an empty screen to look at for as long as it took. Now the room's sheet lets them in to watch.
// A watcher's machine is a guest's in all but one thing: it has no trainer. Its B.self is a stand-in that is out from the start and in nobody's roster (B.nt), so everything that is drawn for one who is
// out and looks on is there already. The host gives a watcher a number past every trainer's, tells it what it tells anyone who looks at that spot, and takes nothing from it but where it is looking.
const WA_NI = 64, WA_UP = new Set(['v', 'back', 'got', 'bye']); // the first of those numbers; what the host takes from a watcher
function waIs(ni) { return ni >= WA_NI; }
function waOf(B, p) { return p.wt || B.nt[p.ni]; } // whose eyes a place in the match has: its trainer's, or a watcher's stand-in
// -- the host --
function waFree() { let n = WA_NI; while (RN.peers[n] && !RN.peers[n].off) n++; return n; }
function waSeat(p) { p.wt = { ni: p.ni, alive: false, eye: null }; waHold(p); return p; } // a place for a watcher
function waHold(p) { p.away = 1; p.cut = true; p.ev = []; } // it hears nothing until it has asked for the match as it stands
function waWho(B) { const s = B.self, up = function (t) { return t && t.alive; }; return up(s) ? s : B.hum.find(up) || (up(B.spec) ? B.spec : null) || B.nt.find(up) || s; } // whom they see first: someone from the room, if any is still in it
function waGive(B, p) { // here is everything as it stands now
  const t = waWho(B); p.wt.eye = [Math.round(t.x), Math.round(t.y)]; p.cut = false; p.away = 0; p.hold = true; p.ev = []; p.T.clear(); p.W.clear(); rnTo(p.ni, ['bk', { g: B.t - RN.sk, W: rnSetup(B)[1], o: RN.went, u: rnPlays(B), dp: RN.dep, w: B.won ? (B.winner ? B.winner.ni : -1) : -2, s: t.ni, e: p.wt.eye, nr: nrOut(B) }]); }
// -- the one who watches --
function waSelf() { const t = brTrainer(st.br.me || TRAINER_IDS[0], ISL_W / 2, ISL_W / 2); t.ni = RN.me; t.tm = 0; t.self = true; t.alive = false; t.hp = 0; t.poke = null; t.party = []; t.bag = {}; t.outAt = -1; t.dropX = t.dropY = ISL_W / 2; return t; }
function waStart(B) { B.ph = 'play'; B.specOn = true; B.spec = null; B.zk = 1; $('battle').classList.remove('brsky'); } // nothing to choose, and no flight of your own: until the host's word is in, a line says so (rnDrawNote)
function waBack(B, D) { // and there it is
  if (!RN.went) rnGo(B, D.o); rnAnew(B, D); B.specOn = true; const t = B.nt[D.s]; if (!B.spec || !B.spec.alive) B.spec = t || null; if (Array.isArray(D.e)) { B.camX = rnN(D.e[0], 0, 1e5); B.camY = rnN(D.e[1], 0, 1e5); if (t) { t.x = B.camX; t.y = B.camY; } } if (B.du) duBack(B); if (B.nr) nrCome(B, D.nr); else if (D.w > -2 && !B.won) brWin(B, B.nt[D.w] || null); }
function waCard(B) { // it is decided, or over: whose it was, and the way back to the room
  ctx.fillStyle = 'rgba(8,12,24,.55)'; hudAll(); brUiAll(B, function () {}); const w = B.won ? B.winner : null, tr = w ? TRAINER[w.dex] || {} : {}, P = w && w.poke, set = P && brPk(P), W = Math.min(360, vw - 24), H = w ? 246 : 168, X = (vw - W) / 2, Y = Math.max(8, (vh - H) / 2), cx = X + W / 2;
  hudRound(ctx, X, Y, W, H, 18); ctx.fillStyle = 'rgba(14,20,40,.97)'; ctx.fill(); hudRound(ctx, X, Y, W, 8, 18); ctx.fillStyle = w ? '#ffd23f' : '#9fe0ff'; ctx.fill();
  if (w) { drawPortraitCircle(ctx, w.dex, cx - (set ? 34 : 0), Y + 52, 28); if (set) { const k = clamp(48 / set.h, 0.9, 2); scDraw(ctx, set, 'Idle', B.t, 0, cx + 34, Y + 80, k); brShMk(P, cx + 62, Y + 34, 5); } }
  const y = Y + (w ? 112 : 50), nm = w ? brTeamNm(B, w) : '', ttl = w ? 'ROYALE WINNER' : 'MATCH OVER', sub = w ? (w.kills || 0) + ((w.kills || 0) === 1 ? ' KO' : ' KOs') + (P ? ' · ' + brNm0(P) + ' Lv ' + P.lv : '') : B.won ? 'Nobody was left standing' : rnWhy(RN.over);
  ctx.textAlign = 'center'; if (w) { ctx.font = '900 11px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText(ttl, cx, y - 10); } ctx.font = '900 24px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = w ? tr.tone || '#ffffff' : '#ffffff'; ctx.fillText(w ? nm : ttl, cx, y + (w ? 16 : 0), W - 28); ctx.font = '700 13px system-ui,sans-serif'; ctx.fillStyle = '#c5cde4'; ctx.fillText(sub, cx, y + (w ? 38 : 28), W - 28);
  if (w && ROOM) { ctx.font = '700 11px system-ui,sans-serif'; ctx.fillStyle = '#8f99b8'; ctx.fillText('You play in the next one', cx, y + 56, W - 28); } ctx.textAlign = 'left'; brBtn(B, X + 20, Y + H - 60, W - 40, 46, ROOM ? 'BACK TO THE ROOM' : 'MENU', true, brQuit); }

'use strict';
// Royale: money and the Poké Marts (since 2.27.0): what a win pays, what each Mart sells, buying and selling, and the rivals who shop. How it looks: martkit.js.
// ===== MONEY =====
// Everyone starts with a little. Beat a trainer and they pay you, by the level of their best Pokémon, and hand over half of what they carry (a partner is paid as much); a Gym Leader pays for a badge.
// Money for someone another machine decides about goes over the wire as experience does (['cash', whose, how much, who paid, all they were ever sent]); what you buy, your own machine sees to: your bag and
// your money are yours, and travel together (rnPack). The last number is so that nothing is lost when a line drops: what was sent and never arrived (due is more than mtPd, what they say they have had)
// is put in their purse as the host takes over for them (mtOwed).
const MT_CASH = 500, MT_KO = 30, MT_GYM = 100, MT_AGAIN = 400, MT_LATE = 400, MT_MAX = 99999; // to start with; per level of a trainer's best, of a Leader; after a second chance (what you had is paid out by then); more for every circle a match that starts later has skipped; the most you can carry
// ===== THE MARTS =====
// Every Mart, and the Department Store, has a clerk behind the counter: stand on the blue mat. All of them sell the same everyday things, and more as the match goes on or you win badges
// (mtTier); each has a few things of its own as well (sp: from the match's number), one of each to a customer.
const MT_STOCK = [['poke', 'great', 'potion', 'super', 'fullheal', 'revive', 'fresh'], ['ultra', 'hyper', 'soda', 'xatk', 'xspd'], ['maxpot', 'maxrev', 'lemon'], ['full', 'candy']];
const MT_PRICE = { poke: 200, great: 600, ultra: 800, potion: 200, super: 700, hyper: 1500, maxpot: 2500, full: 3000, fullheal: 400, fresh: 200, soda: 300, lemon: 400, revive: 1500, maxrev: 3500, candy: 2500, xatk: 500, xspd: 500, key: 8000, master: 0 };
const MT_KIND = { evo: 2000, vit: 1500, held: 2000, ash: 4000, xl: 4000 }, MT_STONE = { Fire: 'fire', Water: 'water', Electric: 'thunder', Grass: 'leaf', Ghost: 'moon', Rock: 'moon', Psychic: 'sun', Ground: 'sun', Normal: 'shiny', Fighting: 'shiny', Poison: 'leaf' }; // (what a town's stone is follows from its Gym)
const MT_STAND = 14, MT_BUSY = 240, MT_NEAR = 74, MT_BOT = 400, MT_FAR = 760; // ticks you stand on the mat before the shop opens; how long after a rival's hit the clerk won't serve you; from how far the key works; what makes a rival go shopping, and how far it walks for that (twice as far with a full purse, only next door with a thin one)
function mtPrice(id) { const p = mtBase(id); return p && twIs(BR, 'sale') ? Math.max(10, Math.round(p / 20) * 10) : p; } // what it costs (half on a day of sale: twists.js)
function mtBase(id) { if (MT_PRICE[id] !== undefined) return MT_PRICE[id]; const I = BR_IT[id]; if (I[2] === 'tm') { const p = BRM[BR_TMS[I[3]][1]].p || 0; return p ? clamp(Math.round((600 + p * 18) / 100) * 100, 1000, 3000) : 1500; } return (MT_KIND[I[2]] || 1000) - (/^hb/.test(id) ? 500 : 0); }
function mtHalf(id) { return Math.round(mtBase(id) / 20) * 10; } // what the clerk gives you for one
function mtY(n) { return '₽' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
function mtInit(B) { // as a match is set up: everyone's purse, and which Mart has what
  B.tr.forEach(function (t) { t.cash = MT_CASH + MT_LATE * B.zone.phase; }); B.marts = []; const TM = BR_TMS.map(function (T, i) { return 'tm' + i; }), hit = TM.filter(function (id) { return BRM[BR_TMS[BR_IT[id][3]][1]].p > 0; }), held = Object.keys(BR_HELD).filter(function (id) { return !QL_COST[id]; });
  const some = function (L, n, has) { const Q = L.filter(function (id) { return has.indexOf(id) < 0; }); while (n-- > 0 && Q.length) has.push(Q.splice(Math.floor(Math.random() * Q.length), 1)[0]); };
  (B.map.rooms || []).forEach(function (R) { R.mt = null; const f = (R.furn || []).find(function (q) { return q.k === 'serve'; }); if (!f) return; const dept = R.b.sty === 'dept', G = B.gyms.find(function (g) { return g.R.b.town === R.b.town; }), ty = G ? G.L.ty : '', sp = [];
    if (dept) { some(TM, 6, sp); some(held, 6, sp); BR_VITS.concat(BR_EVOIT).forEach(function (id) { sp.push(id); }); }
    else { const own = hit.filter(function (id) { return G && BRM[BR_TMS[BR_IT[id][3]][1]].t === G.L.t && id !== gyTmId(G.L); }); some(own, 1, sp); some(hit, 3 - sp.length, sp); if (MT_STONE[ty]) sp.push(MT_STONE[ty]); some(BR_EVOIT, MT_STONE[ty] ? 1 : 2, sp); }
    const S = R.mt = { i: B.marts.length, R: R, room: R, dept: dept, x: f.x + f.w / 2, y: f.y + f.h + 21, cx: f.x + f.w / 2, cy: f.y + 15, sp: sp, say: '', sayT: -1e9, sayL: 0, nod: -1e9, hid: 0 }; B.marts.push(S); });
  if (B.marts.length) { const r = brRng(B.seed, 22), S = B.marts[Math.floor(r() * B.marts.length)]; S.key = 1; S.sp.push('key'); if (pwId(B)) S.sp.push(pwId(B)); } } // (since 2.48.0) one of them, by the match's number, has a Key Stone: dear, and something to save up for. (A draw of its own: what else a number brings stays as it was)
function mtKeyAt(B, S) { return !!S && !!S.key && mtOpen(B, S) && !mtGone(S, B.self, 'key'); } // is there one for you in this Mart? (for the clerk, and the marks on the maps)
function mtOpen(B, S) { const Z = B.zone, R = S.R; return !R.dead && Math.hypot(R.dx - Z.cx, R.dy - Z.cy) <= Z.r + 60; } // (the storm is at the door, or the house has come down: nobody is in)
function mtName(B, S) { const T = B.map.towns[S.R.b.town]; return S.dept ? 'Department Store' : T ? T.name.replace(/ (City|Town|Island)$/, '') + ' Poké Mart' : 'Poké Mart'; }
function mtTier(B, t) { const Z = B.zone, by = Z.state === 'off' ? Math.floor(brClock(B) / (B.clk.over * B.sk) * 5) : Z.phase - 1; return clamp(Math.max(by, t.badges || 0), 0, MT_STOCK.length - 1); }
function mtStock(B, S, t) { const T = mtTier(B, t), L = []; for (let i = 0; i <= T; i++) L.push.apply(L, MT_STOCK[i]); L.sort(function (a, b) { return BR_BAG.indexOf(a) - BR_BAG.indexOf(b); }); return L.concat(S.sp.filter(function (id) { return L.indexOf(id) < 0; })); } // what t can buy here now, its own things last
function mtSells(t) { return BR_BAG.filter(function (id) { return t.bag[id] > 0 && mtPrice(id) > 0; }); } // what it could sell
function mtGone(S, t, id) { return S.sp.indexOf(id) >= 0 && !!(t.mtGot && t.mtGot[S.i + id]); } // one of each to a customer
function mtMost(S, t, id) { const p = mtPrice(id); return Math.max(0, mtGone(S, t, id) ? 0 : Math.min((BR_CAP[id] || 5) - (t.bag[id] || 0), Math.floor((t.cash || 0) / p), S.sp.indexOf(id) >= 0 ? 1 : 99)); } // how many of it t could buy this moment
function mtWhy(S, t, id) { return mtGone(S, t, id) ? 'Sold out: there was one for you' : (t.bag[id] || 0) >= (BR_CAP[id] || 5) ? 'Your bag has no room for more' : (t.cash || 0) < mtPrice(id) ? 'You need ' + mtY(mtPrice(id) - (t.cash || 0)) + ' more' : ''; }
function mtBuy(B, S, t, id, n) { // how many it got
  n = Math.min(n, mtMost(S, t, id)); if (!(n > 0)) return 0; t.cash -= n * mtPrice(id); t.bag[id] = (t.bag[id] || 0) + n; t.mtN = (t.mtN || 0) + n; if (S.sp.indexOf(id) >= 0) (t.mtGot = t.mtGot || {})[S.i + id] = 1; return n; }
function mtSell(t, id, n) { n = Math.min(n, t.bag[id] || 0); if (!(n > 0) || !mtPrice(id)) return 0; t.bag[id] -= n; t.cash = Math.min(MT_MAX, (t.cash || 0) + n * mtHalf(id)); return n; }
// ----- being paid -----
function mtPay(B, t, n, by) { // by: who pays, by their place in the match, or -1 - which Leader, or -50 - which of Team Rocket, or -80 - which Champion
  n = Math.round(n * (twIs(B, 'rich') ? 2 : 1)); if (!t || !t.alive || !(n > 0)) return; if (t.net) { if (RN.host) rnTo(t.ni, ['cash', t.ni, n, by, t.due = (t.due || 0) + n]); else rnTo(t.ni, ['cash', t.ni, n, by]); return; } t.cash = Math.min(MT_MAX, (t.cash || 0) + n); if (!t.self) return;
  t.earn = (t.earn || 0) + n; const o = by >= 0 ? B.nt[by] : null, L = by <= -80 ? CM_WHO[-80 - by] : by <= -50 ? rkTeam(B.map).who[-50 - by] : by < 0 ? gyWho(B.map)[-1 - by] : null; B.feed.push({ msg: (o ? brName(o) : L ? L.n : 'They') + ' paid you ' + mtY(n), col: '#ffd84a', life: 260, dex: o ? o.dex : undefined }); mtPayFx(B, t, n, o || (L && (by <= -80 && B.chp ? [B.chp.p] : by <= -50 && B.rkt ? B.rkt.P : B.gyms).find(function (G) { return G.L === L && (by > -50 || G.st === 'out'); })));
  if (!B.tipCash) { B.tipCash = true; brTip(B, 'You have ' + mtY(t.cash) + '. Spend it at a Poké Mart: the blue marks on your map. Stand on the mat at the counter', false, '', 600); } }
function mtPaid(B, p, a) { const t = B.nt[a[1]]; if (!t || !t.alive) return; let n = rnN(a[2], 0, MT_MAX); if (t.net && !RN.host) return; if (!RN.host) { const all = rnN(a[4], 0, 1e9); n = Math.min(MT_MAX, all - (t.mtPd || 0)); t.mtPd = Math.max(t.mtPd || 0, all); } mtPay(B, t, n, clamp(Math.round(rnN(a[3], -79 - CM_WHO.length, 99)), -79 - CM_WHO.length, B.nt.length - 1)); } // (word of it from another machine)
function mtOwed(t) { const n = (t.due || 0) - (t.mtPd || 0); if (n > 0) { t.cash = Math.min(MT_MAX, (t.cash || 0) + n); t.mtPd = t.due; } } // (the host, as it takes over for someone whose line has dropped)
function mtKO(B, t, src) { // t is beaten: half of what it has, and what its level is worth, goes to whoever did it (and a partner gets as much)
  const n = Math.round(MT_KO * t.party.reduce(function (a, p) { return Math.max(a, p.lv); }, t.poke ? t.poke.lv : 5) / 10) * 10 + Math.round((t.cash || 0) / 20) * 10; t.cash = 0; if (!src || src.wild || src === t) return; mtPay(B, src, n, t.ni); const m = brMate(B, src); if (m && m !== t) mtPay(B, m, n, t.ni); }
// ----- the clerk -----
function mtSay(B, S, s, T) { S.say = s; S.sayT = B.t; S.sayL = T || 150; }
function mtHot(B, s) { return B.t - (s.pvpT || -1e9) < MT_BUSY; } // in a fight
function mtOnMat(S, t) { const dx = (t.x - S.x) / 22, dy = (t.y - S.y) / 12; return dx * dx + dy * dy <= 1; }
function mtAt(B, s) { const S = s.room && s.room.mt; return S && s.alive && mtOpen(B, S) && Math.hypot(s.x - S.x, s.y - S.y) < MT_NEAR ? S : null; } // the Mart whose counter you stand at
function mtNews(B) { // half a minute after you have landed: which Mart has the Key Stone
  const s = B.self, S = B.marts && B.marts.find(function (q) { return q.key; }); B.mtNw = 1; if (S && mtKeyAt(B, S) && !(B.rule.at && B.rule.at !== 'land')) B.feed.push({ msg: (S.dept ? 'The Department Store' : 'The ' + mtName(B, S)) + ' has a Key Stone for ' + mtY(mtPrice('key')) + (pwId(B) ? ', and a ' + BR_IT[pwId(B)][0] + ' for ' + mtY(mtPrice(pwId(B))) : '') + '. Look for its glowing mark on the map', col: '#ffb8f0', life: 420, dex: s.dex }); }
function mtStep(B) { // every tick: the clerk sees you come and go, and you on the mat
  if (!B.mtNw && B.ph === 'play' && B.self.alive && !B.self.sky && B.t - B.self.landT > 1800) mtNews(B); const s = B.self, S = s.alive && s.room && s.room.mt && mtOpen(B, s.room.mt) ? s.room.mt : null; if ((B.mtIn || null) !== S) { B.mtIn = S; B.mtK = 0; B.mtOff = false; if (S) mtSay(B, S, S.been ? 'Welcome back! What do you need?' : mtKeyAt(B, S) ? 'Welcome! I have something rare today: a Key Stone. A Pokémon can Mega Evolve with it!' : S.dept ? 'Welcome to the Department Store! We have a bit of everything.' : 'Welcome! Step onto the mat and have a look.', 190); if (S) S.been = true; } if (!S) return;
  if (!mtOnMat(S, s)) { B.mtK = 0; B.mtOff = false; return; } if (B.mtOff || B.mgr || B.won || (B.learn && B.learn.length && B.learn[0].arm > B.t)) return; if (Math.abs(s.vx || 0) + Math.abs(s.vy || 0) > 0.2 || s.rollT > 0 || mtHot(B, s)) { B.mtK = 0; return; } if (++B.mtK >= MT_STAND) mtGoIn(B, S); }
function mtGoIn(B, S) { B.mtOff = true; B.mtK = 0; if (mtHot(B, B.self)) { mtSay(B, S, 'Not while you are fighting in here!', 130); sfx('deny'); return; } brMgrOpen(B, 'shop'); }
function mtAct(B, s) { const S = mtAt(B, s); if (!S || B.mgr) return false; mtGoIn(B, S); return true; } // the key, or a tap on the words by the mat
// ----- buying and selling, on the card -----
function mtList(B) { const M = B.mgr; return M.sl ? mtSells(B.self) : mtStock(B, M.shop, B.self); }
function mtFix(B) { const M = B.mgr, L = mtList(B); if (!M.sid || L.indexOf(M.sid) < 0) M.sid = L[clamp(M.sj || 0, 0, Math.max(0, L.length - 1))] || null; M.sj = Math.max(0, L.indexOf(M.sid)); return L; } // keep the choice on something that is there
function mtFor(B, s, id) { return BR_IT[id][2] === 'drink' ? (brThirsty(s) ? [s] : []) : BR_IT[id][2] === 'ball' ? [] : brMgrList(s).filter(function (P) { return P && !brUseWhy(B, s, id, P); }); } // which of yours it would help this moment
function mtFirst(B) { // where the choice stands as the shop opens: what you most need of what you can pay for
  const s = B.self, S = B.mgr.shop, L = mtStock(B, S, s), w = mtWish(B, s, S); return w && L.indexOf(w.id) >= 0 ? w.id : L.find(function (id) { return mtMost(S, s, id) > 0; }) || L[0]; }
function mtTurn(B, sl) { const M = B.mgr; if (!!M.sl === sl) return; M.sl = sl; M.sid = null; M.sj = 0; M.msg = null; mtFix(B); sfx('cursor'); }
function mtPick(B, id) { const M = B.mgr; if (M.sid === id) return; M.sid = id; M.msg = null; mtFix(B); sfx('cursor'); }
function mtMove(B, d) { const M = B.mgr, L = mtFix(B); if (L.length) mtPick(B, L[clamp(M.sj + d, 0, L.length - 1)]); }
function mtDo(B, n) { // BUY or SELL, so many of the one chosen
  const s = B.self, M = B.mgr, S = M.shop, id = M.sid; if (!id) return; const nm = BR_IT[id][0], many = function (k) { return k > 1 ? k + ' × ' + nm : nm; };
  if (M.sl) { const k = mtSell(s, id, n); if (!k) { sfx('deny'); return; } mtTill(); S.nod = B.t; brMgrMsg(B, 'Sold ' + many(k) + ' for ' + mtY(k * mtHalf(id)), '#ffe08a'); mtFix(B); return; }
  const k = mtBuy(B, S, s, id, n); if (!k) { brMgrMsg(B, mtWhy(S, s, id), '#ffb0a0'); sfx('deny'); return; } mtTill(); S.nod = B.t; M.got = (M.got || 0) + k; const K = BR_IT[id][2], P = K === 'tm' ? brTmFor(s, id, s.poke) : K === 'evo' ? mtFor(B, s, id)[0] : null;
  brMgrMsg(B, 'Here you are: ' + many(k) + '!' + (K === 'evo' && P ? ' Open your bag to use it on ' + P.m.name : ''), '#b8f0c8'); if (K === 'tm' && P) brOffer(B, s, P, BR_TMS[BR_IT[id][3]][1], id, true); }
function mtBye(B, S, got) { if (S && mtOpen(B, S)) { mtSay(B, S, got ? 'Thank you! Good luck out there.' : 'Come again any time!', 150); S.nod = B.t; } } // the card is closed
function mtKey(B, k) { const M = B.mgr, c = M.scols || 6; // keys while the shop is open
  if (k === 'escape' || k === 'n') brMgrClose(B); else if (k === 'tab' || k === 'i') brMgrTab(B, 'mon'); else if (k === 'b') brMgrTab(B, 'bag'); else if (k === 'q' || k === 'e') mtTurn(B, !M.sl);
  else if (k === 'a' || k === 'arrowleft') mtMove(B, -1); else if (k === 'd' || k === 'arrowright') mtMove(B, 1); else if (k === 'w' || k === 'arrowup') mtMove(B, -c); else if (k === 's' || k === 'arrowdown') mtMove(B, c);
  else if (k === 'enter' || k === '1') mtDo(B, 1); else if (k === 'x' || k === '5') mtDo(B, 5); }
// ----- what would help most (the goal, and where the choice stands) -----
function mtWish(B, s, S) { // the best thing s could buy (at the Mart S, or at any): { id, tx: what the goal says, w: how much it would help }
  const can = function (id) { return mtPrice(id) <= (s.cash || 0) && (S ? mtMost(S, s, id) > 0 : (s.bag[id] || 0) < (BR_CAP[id] || 5)); }, T = mtTier(B, s), n = function (L) { return L.reduce(function (a, id) { return a + (s.bag[id] || 0); }, 0); }, all = s.party.concat(s.pen || []), balls = n(['poke', 'great', 'ultra']), meds = n(['potion', 'super', 'hyper', 'maxpot', 'full']), top = function (L) { return L.find(can); };
  if (balls < 1 && all.length < 3) { const id = top(['great', 'poke']); if (id) return { id: id, tx: 'Buy some Poké Balls', w: 12 }; } if (!n(['revive', 'maxrev']) && can('revive')) return { id: 'revive', tx: 'Buy a Revive', w: 9 };
  const sp = S ? S.sp : [].concat.apply([], (B.marts || []).filter(function (q) { return mtOpen(B, q); }).map(function (q) { return q.sp.filter(function (id) { return !mtGone(q, s, id); }); })); /* (what you had of theirs they have no more of) */ for (let i = 0; i < sp.length; i++) if (BR_IT[sp[i]][2] === 'evo' && !brHas(s, sp[i]) && can(sp[i])) { const P = all.find(function (p) { return p.hp > 0 && brEvoItem(p, sp[i]); }); if (P) return { id: sp[i], tx: 'Buy a ' + BR_IT[sp[i]][0] + ' for ' + P.m.name, w: 11, at: S ? null : sp[i] }; }
  if (sp.indexOf('key') >= 0 && !brHas(s, 'key') && can('key')) { const P = all.find(function (p) { return p.hp > 0 && MEGA[p.dex] && !p.m.base; }); if (P) return { id: 'key', tx: 'Buy a Key Stone for ' + P.m.name, w: 13, at: S ? null : 'key' }; }
  if (meds < 3) { const id = top((T > 0 ? ['hyper'] : []).concat(['super', 'potion'])); if (id) return { id: id, tx: 'Buy medicine', w: 7 }; } if (T > 2 && can('candy')) return { id: 'candy', tx: 'Buy a Rare Candy', w: 6 };
  if ((s.cash || 0) >= 2500) { const id = top(['candy', 'maxpot', 'hyper', 'ultra', 'great']) || 'super'; return { id: id, tx: 'Spend your ' + mtY(s.cash), w: 4 }; } return null; }
// ----- rivals -----
function mtWant(B, t, zx, zy, zr) { // a Mart this rival would go to: it has money, it isn't far, and nobody is in there
  if (!B.marts || (t.cash || 0) < MT_BOT || t.ride || !t.poke || t.poke.hp <= 0) return null; const far = t.cash >= 2500 ? MT_FAR * 2 : t.cash >= 900 ? MT_FAR : MT_FAR * 0.4; let b = null, bd = far * far; for (let i = 0; i < B.marts.length; i++) { const S = B.marts[i], R = S.R; if ((t.mtNo && t.mtNo[i] > B.t) || !mtOpen(B, S) || brRoomHum(B, R)) continue; const d2 = (R.dx - t.x) * (R.dx - t.x) + (R.dy - t.y) * (R.dy - t.y), in2 = Math.max(0, zr - 120); if (d2 < bd && (R.dx - zx) * (R.dx - zx) + (R.dy - zy) * (R.dy - zy) < in2 * in2) { bd = d2; b = S; } } return b; }
function mtBot(B, t) { // one that is in a Mart with money: to the mat, a moment at the counter, and out again. false: it is done here
  const R = t.room, S = R.mt; if (!S || (t.mtNo && t.mtNo[S.i] > B.t) || (t.cash || 0) < 200 || !mtOpen(B, S)) { t.mtG = null; return false; } if ((t.inT = (t.inT || 0) + 1) > 1200 || mtHot(B, t) || (t.chase && t.chase.room === R)) { mtLeave(B, t, S); return false; }
  t.goOut = false; t.why = 'mart'; t.holdT = 0; t.destX = S.x; t.destY = S.y; if (!mtOnMat(S, t)) { t.mtT = 0; return true; } t.destX = t.x; t.destY = t.y; if ((t.mtT = (t.mtT || 0) + 1) < 70) return true; mtBotBuy(B, t, S); S.nod = B.t; if (brNear(B, S.x, S.y)) mtSay(B, S, 'Thank you!', 110); mtLeave(B, t, S); return false; }
function mtLeave(B, t, S) { (t.mtNo = t.mtNo || {})[S.i] = B.t + 5400; t.mtG = null; t.mtT = 0; } // (a minute and a half before it thinks of this one again)
function mtBotBuy(B, t, S) { // what it needs, in that order, as far as its money goes
  const has = function (L) { return L.reduce(function (a, id) { return a + (t.bag[id] || 0); }, 0); }, st = mtStock(B, S, t), buy = function (id, n) { return st.indexOf(id) >= 0 ? mtBuy(B, S, t, id, n) : 0; }, all = t.party;
  if (S.key && !brHas(t, 'key') && all.some(function (p) { return p.hp > 0 && MEGA[p.dex] && !p.m.base; })) buy('key', 1); if (S.key && pwId(B) && !brHas(t, pwId(B))) buy(pwId(B), 1); S.sp.forEach(function (id) { if (BR_IT[id][2] === 'evo' && !brHas(t, id) && all.some(function (p) { return brEvoItem(p, id); })) buy(id, 1); }); if (!has(['revive', 'maxrev'])) buy('revive', 1); if (has(['poke', 'great', 'ultra']) < 3) { if (!buy('great', 3)) buy('poke', 5); }
  ['hyper', 'super', 'potion'].forEach(function (id) { const n = 4 - has(['potion', 'super', 'hyper', 'maxpot', 'full']); if (n > 0) buy(id, n); }); if (!has(['fresh', 'soda', 'lemon'])) { if (!buy('soda', 1)) buy('fresh', 1); } buy('candy', 2);
  S.sp.forEach(function (id) { if (BR_IT[id][2] === 'tm' && brTmFor(t, id, t.poke) && (BRM[BR_TMS[BR_IT[id][3]][1]].p || 0) >= 80) buy(id, 1); }); }

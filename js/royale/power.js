'use strict';
// Royale: each region's own power (since 2.67.0), beside the Key Stone, which is found on every map as before. How they look: powerfx.js.
// ===== REGIONAL POWERS =====
// Three of the maps have something no other has, and it works on any Pokémon, not only on those with a Mega form:
//   Alola, the Z-Pendant: the Pokémon that is out gets one huge move of its type at once, a Z-Move, without the level and the three hearts a finisher takes otherwise (finish.js). P.fnz: a pendant charged it.
//   Galar, the Giant’s Ring: it Dynamaxes. For PW_T ticks it stands twice as tall, with half as much HP again, hits harder, and nothing knocks it back; over sooner if it goes back in its ball. P.dmT: how long it has left.
//   Paldea, the Tera Geode: it Terastallizes. It takes on the type of one of its own attacks, for what it deals and for what it takes, until it faints. P.te: that type and one, and P.m is a record of its own (pwRec), as with a Mega.
// They come from five spots on the map, which everybody sees from the start (B.pow, and as things on the ground of the kind 'pow'), from the best item balls, and from the Mart that has the Key Stone.
// Online a Pokémon's row says which of them is on it (pwCode, in rnBits), and every machine shows the rest by itself.
const PW_OF = { alola: 'zpen', galar: 'gring', paldea: 'tgeo' }, PW_ALL = ['zpen', 'gring', 'tgeo'];
const PW_T = 2700, PW_BIG = 2, PW_HP = 1.5, PW_HIT = 1.2, PW_STAB = [1.5, 1.7]; // Dynamax: how long (45 s), how tall, how much more HP, how much harder it hits. Terastal: what moves of its new type gain, and when it had that type before as well (1.3 is what its own types give anyway)
const PW_SPOTS = 5, PW_RIV = 2, PW_WT = 6, PW_LV = 20; // how many spots; how many of them the rivals may empty, all together; how likely one is in the best item balls (a Key Stone: 4); the level from which a rival uses one before the third circle (they threw them away on the first small Pokémon they met)
BR_IT.zpen = ['Z-Pendant', -2, 'pow', 0]; BR_IT.gring = ['Giant’s Ring', -3, 'pow', 1]; BR_IT.tgeo = ['Tera Geode', -4, 'pow', 2]; BR_BAG.splice(BR_BAG.indexOf('key') + 1, 0, 'zpen', 'gring', 'tgeo'); PW_ALL.forEach(function (id) { BR_CAP[id] = 2; MT_PRICE[id] = 6000; });
const PW_SAY = { zpen: 'One huge move at once, a Z-Move, for the Pokémon that is out', gring: 'The Pokémon that is out Dynamaxes: a giant for ' + PW_T / 60 + ' seconds', tgeo: 'The Pokémon that is out Terastallizes: it takes the type of one of its attacks, until it faints' };
const PW_NEWS = { zpen: 'Z-Pendants hang in five places on this island: one huge move for any Pokémon', gring: 'Giant’s Rings lie in five places on this island: any Pokémon can Dynamax', tgeo: 'Tera Geodes lie in five places on this island: any Pokémon can change its type' };
function pwId(B) { const m = B && B.map && B.map.mp; return m ? PW_OF[m.id || m] || '' : ''; } // the item this map has ('' on the others)
function pwIs(L) { return typeof L.kind === 'string' && L.kind.slice(0, 3) === 'pow'; }
function pwMay(B, t) { return !!(t.self || t.hum) || (B.pwR || 0) < PW_RIV; } // may t take one from its spot? The rivals leave three of the five
function pwInit(B) { // (from brStart, with random numbers of its own) where the spots are: in the open country, away from the towns, the nests and one another
  const id = pwId(B), M = B.map; if (!id || prIs(B.rule)) return; const L = B.pow = []; for (let k = 0; k < 1500 && L.length < PW_SPOTS; k++) { const q = islLand(M, Math.random); if (!q || !islFree(M, q.x, q.y) || !islReach(M, q.x, q.y)) continue; const far = k < 700 ? 1300 : 800;
    if (L.some(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) < far; }) || M.towns.some(function (T) { return Math.hypot(T.x - q.x, T.y - q.y) < T.r + 140; }) || (B.nest || []).some(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) < 160; }) || (k < 1200 && [[-28, 0], [28, 0], [0, -24], [0, 26], [-24, 46], [24, 46], [0, 66]].some(function (o) { return !islFree(M, q.x + o[0], q.y + o[1]); }))) continue; /* (nothing that would hide it stands before it) */
    const I = {}, J = {}; I[id] = J[id] = 1; B.loot.push({ x: q.x, y: q.y, tier: 2, kind: 'pow' + L.length, items: I, roll: J, ph: Math.random() * 6.28, room: null }); L.push({ x: q.x, y: q.y }); } }
function pwLoot(T, tier) { const id = tier > 1 ? pwId(BR) : ''; return id ? T.concat([[id, PW_WT, 1, 1]]) : T; } // the best item balls of such a map may hold one (from brLootRoll)
function pwLeft(B) { return (B.pow || []).filter(function (o, i) { return B.loot.some(function (L) { return L.kind === 'pow' + i; }); }); } // the spots that still have theirs
function pwTook(B, t, L) { // t has just taken one from its spot
  if (!t.self) { if (!t.hum) B.pwR = (B.pwR || 0) + 1; return; } buzz([20, 40, 60]); }
function pwTip(B, got) { // your first one
  const g = got.find(function (q) { return BR_IT[q[0]] && BR_IT[q[0]][2] === 'pow'; }); if (!g || B.tipPw) return; const id = g[0]; B.tipPw = true; brTip(B, PW_SAY[id] + '. ' + brKey(B, 'Press X in a fight', 'D-pad down in a fight', 'Tap it in your item bar'), false, '', 0, function () { return brHas(B.self, id); }); }
function pwNews(B) { // half a minute after you have landed: what this map has, and where
  const s = B.self, id = pwId(B); if (B.pwNw || !id || B.ph !== 'play' || !s.alive || s.sky || !(B.t - s.landT > 1000) || !(B.pow || []).length) return; B.pwNw = 1; if (B.rule.at && B.rule.at !== 'land') return; B.feed.push({ msg: PW_NEWS[id] + '. They are on your map', col: PW_C[id], life: 460, dex: s.dex }); }
// ----- using one -----
function pwTy(B, P) { // the type a Tera Geode gives P: that of one of its attacks (a Champion's: its own first). The same all through the match for the same kind with the same moves
  if (P.pwN) return P.m.ty[0]; const L = []; P.mv.forEach(function (id) { const m = BRM[id]; if (m && brAtk(m) && L.indexOf(m.t) < 0) L.push(m.t); }); if (!L.length) return P.m.ty[0]; L.sort(function (a, b) { return a - b; }); const N = L.length > 1 ? L.filter(function (t) { return t !== P.m.ty[0]; }) : L; return N[Math.floor(islHash(P.dex, B.seed % 9973, 67) * N.length)]; }
function pwWhy(B, t, id, P) { // why it would do nothing for P ('' if it would work)
  if (daIs(t, 'plain')) return DA_ID.plain.w; if (!P) return 'Send out a Pokémon first'; const n = P.m.name; if (!dbOut(t, P) || (t.ride && t.ride.W)) return 'Only for the Pokémon that is out'; if (P.hp <= 0) return n + ' has fainted'; if (P.evo) return n + ' is evolving'; if (t.ride) return 'Not while it carries you';
  if (id === 'zpen') return daIs(t, 'trick') ? DA_ID.trick.w : fnUp(P) ? n + ' is charged already' : fnNow(P) ? n + ' is busy' : t.room ? 'There is no room for it in here' : '';
  if (id === 'gring') return P.dmT > 0 ? n + ' is a giant already' : P.m.base ? n + ' can’t Dynamax as it is now' : t.room ? 'There is no room for it in here' : '';
  return P.te ? n + ' has Terastallized already' : P.m.base ? n + ' has Mega Evolved already' : ''; }
function pwFor(B, s, id) { // the item's line in your bag: what it would do for yours
  const P = s.poke; if (!P) return ''; const n = brNm0(P); if (id === 'zpen') return ' Your ' + n + '’s is ' + fnMv(P).n + '.'; if (id === 'gring') return ' Yours goes from ' + P.mhp + ' to ' + Math.round(P.mhp * PW_HP) + ' HP.';
  const t = pwTy(B, P); return ' Your ' + n + ' would turn ' + pwTyN(t) + (P.m.ty.indexOf(t) >= 0 && P.m.ty.length === 1 ? ' as it is, and hit harder with it.' : '.'); }
function pwTyN(t) { return TY[t].charAt(0).toUpperCase() + TY[t].slice(1); }
function pwDo(B, t, id, P) { // it works: P is t's Pokémon that is out
  P.pwB = B.t; P.pwK = id;
  if (id === 'zpen') { P.fnz = 1; P.fn = 1; if (t.self) { B.feed.push({ msg: 'The Z-Pendant shines, and ' + P.m.name + ' is ready for its Z-Move: ' + fnMv(P).n + '!', col: PW_C.zpen, life: 280, dex: t.dex }); if (!B.tipFn) { B.tipFn = true; brTip(B, brKey(B, 'Press 5', 'Press L3 and R3 together', 'Tap the button over your moves') + ' for ' + fnMv(P).n + '. Everyone sees where it comes down a second before: use it on someone who is busy', 2, '', 900); } } return; }
  if (id === 'gring') { pwGrow(P, PW_T); pwTold(B, t, P, pwWho(t, P) + ' Dynamaxed!'); return; }
  pwTera(P, pwTy(B, P)); t.pref = brPref(P); pwTold(B, t, P, pwWho(t, P) + ' Terastallized: it is ' + pwTyN(P.te - 1) + ' type now!'); }
function pwTold(B, t, P, msg) { if (t.self || brNear(B, P.x, P.y)) B.feed.push({ msg: msg, col: PW_C[P.dmT > 0 ? 'gring' : 'tgeo'], life: 260, dex: t.dex }); }
function pwWho(t, P) { const b = P.te ? P.m.base : P.m; return t.self ? b.name : t.wild ? brName(t) : brName(t) + '’s ' + b.name; } // whose it is, and its name
function pwHp(P, T) { const k = P.hp / P.mhp; P.dmT = T; if (P.dmH) P.mhp = T ? Math.round(P.dmH * PW_CHX) : P.dmH; else brLevel(P, P.lv); P.hp = P.hp > 0 ? Math.max(1, Math.round(P.mhp * k)) : 0; } // (brLevel knows what a giant has: as full as before, of more or of less. dmH: a Champion's own, which is more than its level gives it)
function pwGrow(P, T) { if (!(P.dmT > 0)) pwHp(P, T); }
function pwSmall(B, t, P) { // it is over: its own size again
  if (!(P.dmT > 0)) return; pwHp(P, 0); P.pwB = B.t; P.pwK = ''; if (t.self) B.feed.push({ msg: P.m.name + ' is its own size again', col: '#c5cde4', life: 180, dex: t.dex }); }
const PW_REC = {}; function pwRec(dex, ty) { const k = dex * 18 + ty, o = BYDEX[dex]; return PW_REC[k] || (PW_REC[k] = Object.assign({}, o, { ty: [ty], base: o, te: ty })); } // the record of a Pokémon that has taken on another type
function pwTera(P, ty) { P.te = ty + 1; P.m = pwRec(P.dex, ty); }
function pwStab(A, t) { return A.m.base.ty.indexOf(t) >= 0 ? (t === A.te - 1 ? PW_STAB[1] : 1.3) : t === A.te - 1 ? PW_STAB[0] : 1; } // what a move's type gains it once it has Terastallized
function pwOff(P) { P.fnz = 0; if (P.dmT > 0) pwHp(P, 0); if (P.te) brForm(P, false); } // all of it gone (let go, or made anew for a second chance)
function mgIs(P) { return !!P.m.base && !P.te; } // is it a Mega?
function pwHas(P) { return !!P.m.base || P.dmT > 0; } // has it a sign to show: a Mega's, a giant's, a crystal's?
function pwTick(B) { // each step: how long the giants have left. One that goes back in its ball, carries you or comes indoors is one no more
  pwNews(B); for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i], L = t.party; if (!L || t.net) continue; for (let k = 0; k < L.length; k++) { const P = L[k]; if (P.dmT > PW_T) P.dmT = PW_T; /* (someone else’s until now, whose machine alone knew how long) */ if (P.dmT > 0 && (--P.dmT <= 0 || !dbOut(t, P) || t.ride || t.room || P.hp <= 0 || !t.alive)) { P.dmT = 1; pwSmall(B, t, P); } } } }
// ----- which one to use now: X, and the rivals -----
function pwPick(B, t) { for (let i = 0; i < PW_ALL.length; i++) if (brHas(t, PW_ALL[i]) && !pwWhy(B, t, PW_ALL[i], t.poke)) return PW_ALL[i]; return ''; }
function pwBot(B, t, P) { // a rival in a fight with a trainer or the raid: is this the moment?
  const id = pwPick(B, t); if (!id || P.hp < P.mhp * 0.5 || (P.lv < PW_LV && B.zone.phase < 3)) return false; if (id === 'tgeo') { const f = t.foe && t.foe.poke, ty = pwTy(B, P); if (f && f.hp > 0 && f.m.ty.some(function (q) { return typeMul(q, { ty: [ty] }) > Math.max(1, typeMul(q, P.m)); })) return false; } /* (not into a type that suits the other one) */ return brUse(B, t, id); }
// ----- the three regions' Champions (champ.js, as Diantha's Gardevoir Mega Evolves) -----
const PW_CHX = 1.2, PW_CHF = 300, PW_CHN = 2; // a Champion's giant has this much more HP (it has more than a trainer's to begin with); how near you must be for the Z-Move, and how often it comes: at once, and again below half its health
function pwChamp(B, p, w) { // (from cmTick, on the machine that plays them) their star uses what the region has
  const P = w.poke, id = pwId(B); if (!P.pwN && (P.te || P.dmT > 0)) { P.pwN = 1; if (P.dmT > 0) { P.dmT = Math.min(P.dmT, PW_T); P.dmH = Math.round(P.mhp / PW_CHX); } } /* (another machine's until now: the host has left) */ const n = P.pwN || 0, say = function (s) { rkSay(B, p, BYDEX[P.dex].name + ', ' + s, 110); }; if (P.dmT > 0 && --P.dmT <= 0) { P.dmT = 1; pwSmall(B, w, P); } if (!id || B.t - p.t <= CM_MG || P.hp <= 0) return;
  if (id !== 'zpen') { if (n) return; P.pwN = 1; if (id === 'gring') { P.dmH = P.mhp; pwDo(B, w, id, P); say('Dynamax!'); } else { pwDo(B, w, id, P); say('Terastallize!'); } return; }
  if (!P.fnz) { if (n >= PW_CHN || (n && P.hp > P.mhp * 0.5)) return; P.pwN = n + 1; pwDo(B, w, id, P); say('our Z-Move!'); P.pwZ = B.t + 50; return; }
  const F = w.foe, D = F && F.poke; if (!(B.t > P.pwZ) || !D || P.cast || P.act || P.gcd > 0 || (P.st && (P.st.k === 2 || P.st.k === 3)) || Math.hypot(D.x - P.x, D.y - P.y) > PW_CHF) return; fnCast(B, w, D.x, D.y); }
// ----- the goals (goals.js) -----
function pwGoal(B, s, V, G) { // you carry one, and now is the moment
  if (G.k && !brHas(s, G.w)) { G.p = 1; return 80; } const id = pwPick(B, s); if (!id || !V.P || !brFoeNear(B, s, 420, true)) return 0; G.w = G.ic = G.hi = id; G.tx = id === 'zpen' ? 'Charge ' + V.P.m.name + '’s Z-Move' : id === 'gring' ? 'Dynamax ' + V.P.m.name : 'Terastallize ' + V.P.m.name; G.sub = brKey(B, 'Press X', 'D-pad down', 'Tap the ' + BR_IT[id][0]) + ': now is the moment'; return 85; }
function pwFetch(B, s, V, G) { // one of the spots is not far, and you have none
  const id = pwId(B); if (G.k && brHas(s, id)) { G.p = 1; return 80; } if (!id || brHas(s, id) || s.room || !V.P || V.hot || B.zone.phase > 4) return 0; let b = null, bd = 1500; B.loot.forEach(function (L) { if (!pwIs(L) || L.glNo > B.t || !glSafe(V, L)) return; const d = glFar(V, L); if (d < bd) { bd = d; b = L; } }); if (!b) return 0;
  if (!G.k) G.d0 = Math.max(80, bd); G.o = b; G.ic = id; G.p = clamp(1 - bd / G.d0, 0, 0.9); G.tx = 'Fetch the ' + BR_IT[id][0]; G.sub = id === 'zpen' ? 'One huge move, whenever you want it' : id === 'gring' ? 'It makes a giant of any Pokémon' : 'It changes a Pokémon’s type'; return 69 - bd / 70; }
// ----- online, and for whoever takes over -----
function pwCode(P) { return P.dmT > 0 ? 19 : P.te || 0; } // 0: nothing; 1 to 18: the type it has taken on, and one; 19: a giant
function pwIn(B, t, P, c, say) { // what a row says of someone else's Pokémon
  if (c === pwCode(P)) return; const dm = c === 19, te = c > 0 && c < 19 ? c : 0; if (dm !== P.dmT > 0) { P.dmT = dm ? 1e9 : 0; if (say) { P.pwB = B.t; P.pwK = dm ? 'gring' : ''; if (dm) pwTold(B, t, P, pwWho(t, P) + ' Dynamaxed!'); } }
  if (te !== (P.te || 0)) { if (!te) brForm(P, false); else { pwTera(P, te - 1); if (say) { P.pwB = B.t; P.pwK = 'tgeo'; pwTold(B, t, P, pwWho(t, P) + ' Terastallized: it is ' + pwTyN(te - 1) + ' type now!'); } } } }
function pwOut(P) { return (P.te || 0) + (P.dmT > 0 ? Math.ceil(P.dmT / 60) * 100 : 0) + (P.fnz ? 1e5 : 0); } // (a whole Pokémon off the wire, rnMonOut)
function pwBack(P, n) { n = Math.round(rnN(n, 0, 2e5)); const s = Math.floor(n % 1e5 / 100), te = n % 100; if (n >= 1e5) { P.fnz = 1; P.fn = 1; } if (s) { P.dmT = Math.min(PW_T, s * 60); brLevel(P, P.lv); } if (te > 0 && te < 19) pwTera(P, te - 1); }

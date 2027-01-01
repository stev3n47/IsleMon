'use strict';
// Royale: a match from start to end: brStart, one tick of it (brStep), the storm, supply drops, winning, leaving; and the camera.
let lgPre = null; function brBase(dex) { if (!lgPre) { lgPre = {}; for (const f in BR_EVO) BR_EVO[f].forEach(function (e) { if (!lgPre[e[0]] && !LG_OLDER.has(e[0])) lgPre[e[0]] = +f; }); } for (let k = 0; k < 3; k++) { const pre = lgPre[dex]; if (!pre || !BYDEX[pre]) break; dex = pre; } return dex; } // the first stage of an evolution line (since 2.40.0 from a table made once: there are twice as many lines to go through)
function brTrainer(dex, x, y) { // a trainer on the island and the Pokemon fighting beside them
  const t = { dex: dex, x: x, y: y, vx: 0, vy: 0, dir: 0, step: 0, fx: 0, fy: 1, hp: BR_TRAINER_HP, mhp: BR_TRAINER_HP, alive: true, hit: 0, elimT: 0, stagT: 0, rollT: 0, rollCd: 0, rx: 0, ry: 0, pcT: 0, pcCd: 0, kills: 0,
    destX: x, destY: y, holdT: 60 + Math.floor(Math.random() * 180), blk: 0, detT: 0, detA: 0, think: 20, strT: 0, strD: 1, agg: 0.3 + Math.random() * 0.7 };
  t.poke = brMon(brBase(brPickPoke(dex)), BR_LV0, x + 18, y + 2); t.pref = brPref(t.poke); // everyone starts on a first stage, like your starter
  t.party = [t.poke]; t.pen = []; t.act = 0; t.bag = { poke: 5, potion: 1 }; t.swapCd = 0; t.sendT = 0; t.itemCd = 0; t.ballCd = 0; t.caught = 0; t.z = 0; t.sky = 0; // three Pokemon at most; everyone starts with five Poke Balls
  return t;
}
function brInput() { // keys, buttons and clicks; a press is remembered for a moment so it still counts during a wind-up
  const inp = { mx: held.rt - held.lf + held.sx + held.gx, my: held.dn - held.up + held.sy + held.gy, move: -1, roll: held.dodgeT > 0, sneak: !!held.sneak, cmd: held.brCmd || (held.basicT > 0 ? 'heal' : null), at: held.lockAt || null }; held.brCmd = null; held.basicT = 0; held.lockAt = null; // on touch the HEAL button stands in for R
  if (held.dodgeT > 0) held.dodgeT--; if (!held.moveT && mvHold.length && !held.aimDir) press(mvHold[mvHold.length - 1][1], 1); // a move key or button held down keeps using the move, as a held trigger does (since 1.60.0)
  if (held.moveT > 0) { inp.move = held.move; inp.aim = held.aimDir || null; inp.fresh = held.fresh; const Pb = BR && BR.self.alive ? BR.self.poke : null; if (!(Pb && Pb.hp > 0 && (Pb.gcd > 0 || Pb.cast) && Pb.gcd <= ((Pb.cast && Pb.cast.mv.chg) || Pb.restT > BR.t ? 40 : 90) && !(Pb.cds[held.move] > Pb.gcd))) held.moveT--; if (!held.moveT) held.aimDir = null; } // a press in the recovery after a move waits for it to end (since 1.66.0: one up to half a second early was lost)
  const a0 = BR ? BR.sa || 0 : 0, ca = BR ? BR.ca || 0 : 0, turning = held.ca0 !== undefined && Math.abs(ca - held.ca0) > 1e-4; held.ca0 = ca; if (!(inp.mx || inp.my) || held.ia === undefined || turning || Math.abs(Math.atan2(Math.sin(a0 - held.ia), Math.cos(a0 - held.ia))) < 0.6) held.ia = a0; /* (since 1.94.0 the camera turning follows at once, however slow the frame: a quarter turn in a frame of 72 ms or more had looked like the jump, and the key kept walking the old way) */ // the view jumped (in or out of a building with the camera turned): keep walking the same way until the key or stick lets go (since 1.62.0)
  const a = held.ia; if (a) { const c = Math.cos(a), s = Math.sin(a), mx = inp.mx, my = inp.my; inp.mx = c * mx + s * my; inp.my = c * my - s * mx; } // the stacked view's camera is turned: up the screen is not north
  if (a0 && inp.aim) { const c = Math.cos(a0), s = Math.sin(a0), A = inp.aim; inp.aim = { x: c * A.x + s * A.y, y: c * A.y - s * A.x, f: A.f }; }
  return inp;
}
// ---- results and spectating ----
function brForgot() { brEnts.length = 0; [FEEL, LT, WX, WL, RGF, CMF, CVF, FUX, MTX, ROF, BGM].forEach(function (o) { o.B = o.M = null; }); MD.M = WV.src = WV.mask = pfG = null; } // nothing left over points to a match that is over (since 2.46.15): it holds its whole island, 70 MB of it painted, and was kept until the next one had been built beside it
function brClear() { cancelAnimationFrame(raf); if (PH) phOff(); BR = null; KR = null; brAimReset(); brForgot(); paused = false; efkStop(); pfxStop(); $('paused').classList.add('hid'); } // the match on screen makes way for the next one
function brRestart(same) { if (!BR) return; if (RN) { rmNext(); return; } if (BR.lg) { jnAgain(); return; } if (BR.du) { duAgain(); return; } const q = BR, to = same !== true && (q.any || q.day) ? mpAim({ map: q.any ? 'any' : st.mp }, 0).map : q.rule.map, any = same !== true && mpAny; /* (where a surprise takes you, it takes you somewhere else again) */ if (same !== true) { const r = q.day ? {} : Object.assign({}, q.rule); r.map = to; if (q.fix) delete r.diff; if (nvTake(0, r, any)) return; } brLaunch(function () { if (!BR) return; brSeedQ = same === true ? q.seed : 0; brRuleQ = q.day && same !== true ? {} : Object.assign({}, q.rule); brRuleQ.map = to; mpAny = any; if (q.fix) delete brRuleQ.diff; if (same === true) ghAgain(q); else ghQ = null; /* (since 2.73.0: and the ghost runs along again) */ if (same === true && !brRuleQ.diff && q.dif !== ldDiff()) { brRuleQ.diff = q.dif; ldFix = true; } /* (since 2.14.0: the same rivals, though you have moved up the ladder) */ brClear(); brStart(); }, to); }
let brLoadEl = null;
function brLaunch(f, to) { // (since 1.75.0) building the island takes about a second on a phone, and several on a slow one, with the screen frozen: a loading screen shows at once, the work starts once it is up, and it goes with the first frame of the match. to: the map, where f knows it before it is run (else the rules say)
  if ((BR && !f) || brLoadEl || (!f && nvTake(brSeedQ, brRuleQ, mpAny))) return; const L = brLoadEl = el('div'); L.old = BR; L.id = 'brload'; L.setAttribute('role', 'status'); L.innerHTML = '<b>Building the island\u2026</b><i></i>'; if (!f) { brRuleQ = mpAim(brRuleQ || {}, brSeedQ); to = brRuleQ.map; } mpWait(L, to); document.body.appendChild(L); if (PAGE.off) PAGE.off();
  let gone = false; const go = function () { if (gone) return; gone = true; try { (f || brStart)(); } finally { if (brLoadEl === L && (!BR || BR === L.old)) { L.remove(); brLoadEl = null; histDone(); } } }; histOpen(); // (Back meanwhile does nothing)
  requestAnimationFrame(function () { setTimeout(go, 0); }); setTimeout(go, 400); // (rAF, then a task: after the screen has painted; the timer in case frames are held back, as in a tab out of sight)
}
function brStart() {
  if (BR) return; // guard against double-enter from a stuck click
  const seed = brSeedQ > 0 ? brSeedQ % 2147483647 || 1 : nxSeed((brRuleQ || {}).map) || Math.floor(Math.random() * 2147483646) + 1, rule = mpAim(brRuleQ || {}, seed), P = mpOf(rule.map), day = RN ? 0 : brDayOf(seed, rule), tw = day || ghDay(seed) ? twOf(day || ghDay(seed)) : ''; brSeedQ = 0; brRuleQ = null; // one number decides the match (see brRng); rule: what is not as usual
  const AT = BR_AT[rule.at || ''], late = AT[0], lv0 = brRuleV(rule, 'lv'), nf = brRuleV(rule, 'foes'), clk = brClk(rule), sk = rule.storm === 'fast' ? 0.5 : rule.at === 'quick' ? BR_QUICK : 1, camp = cpIs(rule), lg = jnIs(rule), du = duIs(rule), own = camp || lg || du, ws = wsFor(rule, day, own, P), offer = (own || prIs(rule) ? PR_OFFER : wsSix(ws, twPartners(seed, P.id, tw))).map(function (d) { return brWildForm(d, lv0); }); // (at a higher level the partners on offer are what they have become by then)
  brAimReset(); if (!RN && !prIs(rule) && !exIs(rule) && !own) kpNewGo(); /* (a match you left waits while you are on the training island, exploring, in your camp, at a final match or in a duel) */
  matchOn(brGame);
  if (!efkLibP) setTimeout(function () { if (BR) efkLoad(); }, 6000); /* (since 2.81.0: 1.4 MB, so where it isn't here yet the Pokémon's pictures come first) */ efkStop(); pfxLoad(); pfxStop(); artImg(BR_IT_URL); artImg(gyUrl({ mp: P.id })); if (!own) for (let i = 0; i < offer.length; i++) { scGet(offer[i], true); brOw(offer[i]); }
  brMix = twMix(brMixOf(seed, P), seed, tw); if (!own) offer.forEach(function (d) { cryLoad(d); }); // the first cries a match needs: the pick card, and below the raid's (since 1.74.0 asked after the cards' sprites, which come first)
  const mk = camp ? 'camp' : du ? btIs(rule) ? 'tower' : 'duel' : lg ? 'jn:' + P.id : P.id, M = nxTake(seed, mk) || islBuild(seed, mk), pool = TRAINER_IDS.slice(), others = [], nt = [], dif = brRuleV(rule, 'diff'), tMix = ldMix(dif); let self = null;
  brWith(brRng(seed, 1), function () { for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
  const H = RN ? RN.H : 1, me = RN ? RN.me : 0; // (online the first H seats are people's, and yours is number me)
  // everyone boards the airship; you choose your partner first (the bots bring their own), then jump when you like
  for (let i = 0, N = brSeats(rule, nf, H); i < N; i++) { const dex = pool[i % pool.length], o = brTrainer(dex, ISL_W / 2, ISL_W / 2); o.ni = i; o.tm = rule.team ? (i >> 1) + 1 : nrIs(rule) ? 1 : 0; nt.push(o); if (RN && (i < H ? i !== me : !RN.host)) o.net = true; if (i < H) { o.hum = true; o.poke = null; o.party = []; if (i === me) { self = o; o.self = true; } else { o.nick = RN.names[i] || ''; others.push(o); scGet(dex); } continue; }
    let tr = Math.random(); o.tier = 0; for (let k = 0; k < tMix.length; k++) { tr -= tMix[k]; if (tr <= 0) { o.tier = k; break; } } if (nrIs(rule)) o.tier = Math.max(1, o.tier); /* (whoever helps on a raid night can swim and ride) */ o.swims = o.tier >= 1; o.canRide = o.tier >= 1; others.push(o); scGet(dex); } }); if (RN && RN.wa) self = waSelf(); // a mixed lobby: Rookies never swim or mount up
  brWhoSit(nt, RN ? RN.who : [brWhoMe()]); scGet(self.dex, true); self.ws = ws; // (since 2.8.0) who you chose to be; (since 2.79.0) and the Pokémon you look for
  const rv = RN || day || brRuleAny(rule) ? null : rvSit(nt, self, seed, dif); // (since 2.14.0) your own rival
  let mates = []; if ((lv0 > BR_LV0 || late) && !own) { others.forEach(function (o) { if (o.hum) return; o.party = brWith(brRng(seed, 199 + o.ni), function () { return brTeamAt(o.poke.dex, lv0, AT[3]); }); o.poke = o.party[0]; o.pref = brPref(o.poke); }); mates = brWith(brRng(seed, self.ni ? 180 + self.ni : 199), function () { return brTeamAt(offer[0], lv0, AT[3], offer).slice(1); }); mates.concat(late ? others.map(function (o) { return o.poke; }).filter(Boolean) : []).forEach(function (P, i) { scGet(P.dex, i < mates.length); brOw(P.dex); }); } // (since 1.120.0) a match that starts later or higher: everyone's team is as far along, yours too (mates: who comes with the partner you choose)
  const pl = RN || day || ghQ || brRuleAny(rule) ? null : plSit(nt, self, seed, lv0, AT[3]); // (since 2.74.0) and people who have played with you, in the seats of others
  const bag0 = nrIs(rule) ? NR_BAG : BR_BAGS[rule.bag] || (tw === 'bag' ? BR_BAGS.full : late ? BR_BAGS.late : null); if (bag0) [self].concat(others).forEach(function (t) { t.bag = Object.assign({}, bag0); });
  // The storm: calm for 45 s, then six phases. Each picks a smaller circle inside the current one (centred on land), shows it while it
  // waits, then slides the storm in to it.
  const zc = islLand(M, brRng(seed, 4), ISL_W / 2, ISL_W / 2, 840) || { x: ISL_W / 2, y: ISL_W / 2 }, plan = own ? { z: [], raid: null } : brPlan(M, seed, zc, rule); wsPlan(ws, plan); if (plan.raid) cryLoad(plan.raid.d);
  const zone = { cx: zc.x, cy: zc.y, r: 6000, targetR: 6000, tcx: zc.x, tcy: zc.y, sr: 6000, scx: zc.x, scy: zc.y, phase: 0, maxPhase: clk.st.length, state: 'calm', left: clk.calm * 60 * sk, len: clk.calm * 60 * sk, closing: false, flow: null };
  let clock0 = 0; if (late) clock0 = Math.round(brClkAt(clk, late) * 60 * sk); plan.wx = wxPlan(seed, tw === 'rain' || tw === 'sun' ? Object.assign({}, rule, { sky: tw }) : rule, clock0); /* (the weather: since 2.10.0) */ // how long the match has been going
  if (rule.storm === 'off') { zone.state = 'off'; zone.left = zone.len = 1e9; } else if (late) { const C = plan.z[late - 1]; zone.cx = zone.tcx = zone.scx = C.x; zone.cy = zone.tcy = zone.scy = C.y; zone.r = zone.sr = zone.targetR = C.r; zone.phase = late; zone.state = 'shrink'; zone.closing = true; zone.left = zone.len = 1; zone.flow = islFlow(M, C.x, C.y); } // (a circle has just closed: the next one is marked on the first tick)
  // Pokemon Centers heal: stand on the mat at the door for two seconds
  const centers = []; for (let i = 0; i < M.props.length; i++) { const p = M.props[i]; if (p.k !== 'bld' || p.kind !== 'center') continue; let y = p.y + 14; while (y < p.y + 40 && !islFree(M, p.x, y)) y += 4; centers.push({ x: p.x, y: y, town: p.town }); }
  scGet(113, true); brOw(113); // Nurse Chansey, ready for the first Pokemon Center
  const ccIn = (M.rooms || []).filter(function (R) { return R.heal; }).map(function (R) { return { x: R.heal.x, y: R.heal.y, room: R }; }); // and the mat by the counter inside
  SE.n = M.se; BR = { day: day, tw: tw, any: mpAny, rank: ldFor(rule), dif: dif, fix: ldFix, rv: rv, pl: pl, rvMet: 0, rvTo: false, trIn: nt.length, t: 0, t0: -clock0, ph: 'pick', pickT: BR_PICK_T, seed: seed, rule: rule, dbl: dbIs(rule), plan: plan, lv0: lv0, sk: sk, clk: clk, wk: rule.wild === 'none' ? 0 : rule.wild === 'many' ? 1.5 : 1, clock0: clock0, mates: mates, offer: offer, map: M, self: self, others: others, tr: [self].concat(others), nt: nt, hum: nt.filter(function (t) { return t.hum; }), all: [], wilds: [], balls: [], loot: [], gyms: [], ui: [], hab: nxHab(M), camX: ISL_W / 2, camY: ISL_W / 2, zoom: 1, zk: 0.62, proj: [], feed: [], txt: [], fx: [], shake: 0, won: false, wonSelf: false, wonT: 0, winnerDex: null, intro: { until: 0 }, zone: zone, town: -1, banner: null, centers: centers, ccIn: ccIn,
    raid: null, gz: [], fns: [], place: 0, outT: 0, spec: null, specOn: false, specMx: 0, mnts: [], birds: [], mntN: null, ldX: 0, ldY: 0, touch: !matchMedia('(pointer:fine)').matches };
  ldFix = false; mpAny = false; if (camp) cpInit(BR); else if (lg) jnInit(BR); else if (du) duInit(BR); else { const B = BR; crInit(B); brWith(brRng(seed, 2), function () { brShipInit(B); }); brWith(brRng(seed, 3), function () { brLootInit(B); }); brWith(brRng(seed, 23), function () { egInit(B); }); brWith(brRng(seed, 28), function () { pwInit(B); }); brWith(brRng(seed, 13), function () { gyInit(B); }); brWith(brRng(seed, 16), function () { mtInit(B); }); brWith(brRng(seed, 9), function () { brMntInit(B); }); if (rule.at) { brWith(brRng(seed, 8), function () { (nrIs(rule) ? nrSpots : brSpots)(B); }); B.ship.t = B.ship.T + 400; } // (each from its own stream: see brRng)
    const n = RN && !RN.host ? 0 : Math.min(120, brWildWant(B)); for (let k = 0; k < n; k++) brWith(brRng(seed, 1000 + k), function () { brWildSpawn(B, false); }); if (n) brWith(brRng(seed, 1500), function () { cvWildInit(B); }); fiInit(B); beInit(B); elInit(B); brWith(brRng(seed, 18), function () { rkInit(B); }); brWith(brRng(seed, 19), function () { roInit(B); }); wsInit(B); if (prIs(rule)) brWith(brRng(seed, 21), function () { prInit(B); }); brWith(brRng(seed, 20), function () { cmInit(B); }); brWith(brRng(seed, 27), function () { qlInit(B); }); brWith(brRng(seed, 30), function () { obInit(B); }); brWith(brRng(seed, 33), function () { ieInit(B); }); brWith(brRng(seed, 2700), function () { foInit(B); }); brWith(brRng(seed, 2650), function () { ruInit(B); }); brWith(brRng(seed, 32), function () { alSnore(B); }); if (tw) brWith(brRng(seed, 24), function () { twFoes(B); }); if (nrIs(rule)) nrInit(B); if (exIs(rule)) exInit(B); brWith(brRng(seed, 36), function () { apInit(B); }); dvInit(B); // (and those in the caves, the shadows in the water, and the berry trees)
    if (rule.at) { B.camX = self.dropX; B.camY = self.dropY; B.zk = 1; } else { B.camX = B.ship.x; B.camY = B.ship.y - BR_SHIP_Z * brShipCamK(B); } }
  if (own) BR.old = []; else wnInit(BR); ghInit(BR); daInit(BR); brTry(plNote); vfx = []; parts = []; lights = []; if (RN && RN.wa) waStart(BR); lightsNext = []; delete hc.brMon; held.move = -1; held.moveT = 0; held.dodgeT = 0; mvHold.length = 0;
  matchShow(); $('battle').classList.remove('brout', 'brmgr', 'brsky', 'brcamp', 'brlg', 'brdu', 'brcov'); $('battle').classList.add('br', camp ? 'brcamp' : lg ? 'brlg' : 'brsky'); if (du) $('battle').classList.add('brdu');
  audio(); bgmStart(BR); paused = false; held.up = held.dn = held.lf = held.rt = 0; held.sx = held.sy = 0; held.sneak = 0; held.brCmd = null; held.basicT = 0;
  { const b = $('basic'); if (b.dataset.was === undefined) b.dataset.was = b.innerHTML; } $('basic').innerHTML = '<b>HEAL</b><span>best item</span><i class="key">R</i>'; // on touch: the Royale's R key
  resize(); BR.zoom = brZoom(BR.zk); last = performance.now(); acc = 0; GS.length = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(brFrame);
}
// The camera's distance (Settings CAMERA, the mouse wheel, - and =): FAR shows about 1150 x 680 world px, MID and CLOSE come in
// from there (CLOSE, the default since 1.38.0, about 600 x 340 on a computer). Touch screens come in a little less.
const BR_CAMS = ['close', 'mid', 'far'], BR_CAMN = { close: 'CAMERA: CLOSE', mid: 'CAMERA: MID', far: 'CAMERA: FAR' };
function brCamK(touch) { const c = st.cam; return c === 'far' ? 1 : c === 'mid' ? (touch ? 1.3 : 1.45) : (touch ? 1.6 : 1.9); }
function brLabK(B) { const u = B.uk || 1; return u > 1.01 ? Math.pow(u, -0.65) : 1; } // in close, names and bars grow less than the world does
function brZoom(zk) { // snapped so a baked ground pixel covers a whole number of device pixels (not while zoomed out over the airship, nor mid zoom)
  const uk = BR && BR.uk ? BR.uk : brCamK(BR && BR.touch);
  const base = clamp(Math.min(vw / 1150, vh / 680), BR && BR.touch ? 0.8 : 0.6, 1.5) * uk * (zk || 1), q = 2 * pfDpr(); /* (since 2.36.0 not the canvas' own sharpness: that goes down on a slow phone, and how far you see must not) */ // touch screens: no smaller than 0.8, or labels and item balls shrink to a few pixels
  if ((zk && zk < 0.995) || (BR && BR.ukGo)) return base; return Math.max(1, Math.round(base * q)) / q;
}
function brCamStep(B, d) { // the wheel, - or =: one step closer (d 1) or further out (-1)
  const i = BR_CAMS.indexOf(st.cam), j = clamp((i < 0 ? 0 : i) - d, 0, BR_CAMS.length - 1); if (BR_CAMS[j] === st.cam) return;
  st.cam = BR_CAMS[j]; save(); brTxt(B, B.self.x, B.self.y - 70, BR_CAMN[st.cam], '#c5cde4', false, B.self.y);
}
function brWarp(B, t, R, inside, W) { // through a door: into room R, or back out of it; W: which door of a cave (the nearest)
  if (R.ways && !W) W = inside ? cvDoor(R, t.x, t.y) : cvExit(R, t.x); if (!R.ways) W = R; const x = inside ? W.inX : W.outX, y = inside ? W.inY : W.outY; t.room = inside ? R : null; t.x = x; t.y = y; t.vx = t.vy = 0; t.warpT = 30; t.dir = inside ? 4 : 0; t.fx = 0; t.fy = inside ? -1 : 1; t.inT = 0; t.blk = 0; t.detT = 0; t.holdT = 0; t.destX = x; t.destY = y;
  const P = t.poke; if (P) { P.x = x + 18; P.y = y + 4; P.z = 0; P.cast = null; P.act = null; } // a move in progress (Dig too) ends at the door
  if (t.self || (B.spec === t && !B.self.alive && !brPull(B) && !agWait(B))) { B.fadeT = R.sea ? 0 : 16; if (R.sea) dvThrough(B, inside); B.zk = inside ? brRoomZk(B, R) : 1; B.zoom = brZoom(B.zk); const q = inside ? brRoomCam(B, R, x, y) : { x: x, y: y }; B.camX = q.x; B.camY = q.y; if (t.self) { if (!R.sea) sfx(inside ? 'door' : 'exit'); if (inside) { B.used = B.used || {}; B.used.room = B.t + 1; } } if (inside) B.banner = R.gy && R.gy.st !== 'shut' ? null : { name: R.b.name || ISL_RNAME[R.kind] || 'House', t: B.t, pl: 1 }; } // the new zoom is set under the fade (before 1.42.0 it eased in after it, a whole-pixel step at a time: on a monitor a jump of a quarter)
  if (!inside) t.noRoom = { R: R, until: B.t + 2400 }; // a bot does not walk straight back in
}
function brPull(B) { return !B.self.alive && !B.specOn && !B.won && B.outT > 0 && !B.du; } // just knocked out: the camera pulls back over the island, between you and whoever did it, and the result comes up over it. (Since 2.84.0 it stays there while they walk through a door: it had jumped into the house after them, and raced back across the whole map)
function brRoomZk(B, R) { // how much closer the camera is indoors: enough for the room to fill the screen, never further out than outside, and at most a fifth closer
  const zo = clamp(Math.min(vw / 1150, vh / 680), B.touch ? 0.8 : 0.6, 1.5) * (B.uk || brCamK(B.touch)), zf = Math.min(vw / (R.w + 48), vh / (R.h + 120));
  return clamp(zf / zo, 1, 1.2);
}
function brRoomCam(B, R, x, y) { // where the camera looks indoors: a room that fits the screen sits in the middle of it; a bigger one follows you, up to its walls
  const hw = vw / (2 * B.zoom), hh = vh / (2 * B.zoom) * (B.touch ? 0.5 : 0.85), m = R.sea ? 170 : 24; // (what the HUD and, on a phone, the controls leave of the screen's height; a valley under the sea has no walls to stop at, and its ways up lie at its edge, where the panels would stand over you)
  return { x: R.w + m * 2 <= hw * 2 ? R.x + R.w / 2 : clamp(x, R.x - m + hw, R.x + R.w + m - hw), y: R.h + m * 2 <= hh * 2 ? R.y + R.h / 2 : clamp(y, R.y - m + hh, R.y + R.h + m - hh) };
}
function brRoomHum(B, R) { for (let i = 0; i < B.hum.length; i++) if (B.hum[i].alive && B.hum[i].room === R) return true; return false; } // is a person in that room?
function brDoors(B, inp) { // walk up into a door to go in; walk down through the doorway to come out (bots: when they want to)
  const M = B.map; if (!M.rooms || B.ph === 'pick') return;
  for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (!t.alive || t.sky || t.net || t.rollT > 0 || t.ride || (t.room && t.room.sea)) continue; if (t.warpT > 0) { t.warpT--; continue; }
    if (t.room) { const R = t.room, W = cvExit(R, t.x); if (Math.abs(t.x - W.ex) < 22 && t.y > R.fy1 - 3 && (t.self ? (inp.my || 0) > 0.3 : t.goOut)) brWarp(B, t, R, false, W); continue; }
    if (!(t.self ? (inp.my || 0) < -0.3 : t.goIn)) continue;
    for (let k = 0; k < M.rooms.length; k++) { const R = M.rooms[k]; if (R.dead || R.sea || (!t.self && R !== t.goR)) continue; const W = cvDoor(R, t.x, t.y); if (Math.abs(t.x - W.dx) < (R.cave ? 15 : 12) && t.y > W.dy - 2 && t.y < W.dy + 12) { brWarp(B, t, R, true, W); break; } } }
}
function brStorm(B) { // calm -> (wait -> shrink) x 6 -> hold -> overtime at 14:30
  if (B.won || B.zone.state === 'off') return; // (since 1.111.0) the match is decided: no more circles, supply drops or overtime behind the result card. (off: a match without a storm, since 1.120.0)
  if (RN && !RN.host) { rnStorm(B); return; }
  const Z = B.zone, M = B.map;
  if (Z.state !== 'over' && Z.state !== 'done' && B.ph === 'play' && !B.won && !B.nr) { // sudden death: when nobody left has a Pokemon that can fight (or a Revive), nobody can knock anybody out, so after 15 s the storm settles it
    let armed = false, live = 0, prey = -1; for (let i = 0; i < B.tr.length && !armed; i++) { const t = B.tr[i]; if (!t.alive) continue; live++; armed = !!t.sky || t.bag.revive > 0 || t.bag.maxrev > 0 || t.party.some(function (p) { return p.hp > 0; }) || (t.pen || []).some(function (p) { return p.hp > 0; });
      if (!armed && (t.bag.poke > 0 || t.bag.great > 0 || t.bag.ultra > 0 || t.bag.master > 0)) { // a ball counts only while there is something left in the circle to catch (since 1.42.0: before, holding one kept the match going to overtime)
        if (prey < 0) { prey = 0; for (let k = 0; k < B.wilds.length; k++) { const w = B.wilds[k], P = w.poke; if (w.alive && !w.raid && !w.roam && !w.ap && !w.cap && (P.x - Z.cx) * (P.x - Z.cx) + (P.y - Z.cy) * (P.y - Z.cy) < Z.r * Z.r) { prey = 1; break; } } }
        armed = prey > 0; } }
    Z.sdT = armed || live < 2 ? 0 : (Z.sdT || 0) + 1; }
  const sd = Z.sdT >= BR_SUDDEN_T;
  if (Z.state !== 'over' && Z.state !== 'done' && !B.nr && (brClock(B) >= B.clk.over * 60 * B.sk || sd)) { Z.state = 'over'; Z.closing = true; Z.sr = Z.r; Z.scx = Z.cx; Z.scy = Z.cy; if (islFree(M, Z.cx, Z.cy) && islReach(M, Z.cx, Z.cy)) { Z.tcx = Z.cx; Z.tcy = Z.cy; } /* (since 1.112.0) else it closes on the next circle's middle, which you can always walk to: sudden death while a circle was on the move had ended in deep water, in a wall or on a cut-off islet 1 time in 11 */ Z.flow = islFlow(M, Z.tcx, Z.tcy); Z.targetR = 0; Z.sd = sd; Z.left = Z.len = (sd ? BR_SUDDEN_LEN : BR_OVERTIME_LEN) * 60; brStormSay(B, sd ? 'sudden' : 'over'); if (RN) rnZone(B); }
  if (Z.state === 'done') return;
  if (Z.state === 'shrink' || Z.state === 'over') brStormEase(Z);
  if (--Z.left > 0) return;
  if (Z.state === 'over') { Z.state = 'done'; Z.r = 0; if (RN) rnZone(B); return; }
  if ((Z.state === 'calm' || Z.state === 'shrink') && Z.phase < Z.maxPhase) { // announce the next circle
    const P = B.clk.st[Z.phase]; Z.phase++; Z.state = 'wait'; Z.closing = true; Z.left = Z.len = P[0] * 60 * B.sk; Z.targetR = P[2] * ISL_W;
    const c = brCircle(B, Z.targetR); Z.tcx = c.x; Z.tcy = c.y; Z.flow = islFlow(M, c.x, c.y);
    brStormSay(B, 'mark');
    brWith(brRng(B.seed, 60 + Z.phase), function () { brMntMove(B); });
    brWith(brRng(B.seed, 40 + Z.phase), function () { brSupply(B, B.clk.sup[Z.phase - 1] || 0); }); // (the same places and contents each time this match is played)
  } else if (Z.state === 'wait') { Z.state = 'shrink'; Z.sr = Z.r; Z.scx = Z.cx; Z.scy = Z.cy; Z.left = Z.len = B.clk.st[Z.phase - 1][1] * 60 * B.sk; brStormSay(B, 'close'); }
  else { Z.state = 'hold'; Z.closing = false; Z.left = Z.len = 999999; }
  if (RN) rnZone(B);
}
function brStormEase(Z) { const k = 1 - Z.left / Z.len, e = k * k * (3 - 2 * k); Z.r = Z.sr + (Z.targetR - Z.sr) * e; Z.cx = Z.scx + (Z.tcx - Z.scx) * e; Z.cy = Z.scy + (Z.tcy - Z.scy) * e; } // how far it has closed in by now
function brStormSay(B, k) { const n = B.zone.phase; if (B.nr) { if (k === 'close') nrStormSay(B); return; } B.feed.push({ msg: k === 'mark' ? (n === 1 ? 'The storm is coming. Head for the circle' : 'Storm ' + n + ' marked on the map') : k === 'close' ? 'The storm is closing in' : k === 'sudden' ? 'Sudden death! No Pokémon left to fight: the storm closes in' : 'Overtime! The storm closes in', col: '#ec96ff', life: k === 'mark' ? 200 : k === 'close' ? 180 : 240 }); }
function brSupply(B, n) { // since 1.42.0: supply balls drop inside the next circle (from storm 3 on), each with a Revive and Center medicine, so a late team that is down can get back up
  const Z = B.zone, M = B.map, put = []; if (!n || B.ph !== 'play') return; // (before, nothing refilled: by 8:30 the circle held no item balls, no wilds and no Pokemon Center)
  for (let k = 0; k < 80 && put.length < n; k++) { const q = islLand(M, Math.random, Z.tcx, Z.tcy, Math.max(40, Z.targetR * 0.75), 40); if (!q || !islReach(M, q.x, q.y)) continue;
    if ((q.x - Z.tcx) * (q.x - Z.tcx) + (q.y - Z.tcy) * (q.y - Z.tcy) > Z.targetR * Z.targetR * 0.7) continue;
    if (put.some(function (p) { return (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y) < 110 * 110; })) continue;
    let open = true; for (let dx = -36; dx <= 36 && open; dx += 12) for (let dy = -24; dy <= 120 && open; dy += 12) if (islSol(M, q.x + dx, q.y + dy)) open = false; // in the open: not just behind a house or a tree, whose roof or crown would hide it
    if (open || k >= 60) put.push(q); }
  for (let i = 0; i < put.length; i++) { const it = brLootRoll(1, 'center'); it.revive = (it.revive || 0) + 1; brDrop(B, { x: Math.round(put[i].x), y: Math.round(put[i].y), tier: 1, kind: 'center', items: it, ph: Math.random() * 6.28, sup: B.t, seen: 1 }); }
  if (put.length) rnSay(B, 'Supplies dropped inside the circle: Revives and medicine (see your map)', '#9fe0ff', 240); // (since 1.98.0 they show on the map and the minimap wherever they land)
}
function brZoneCenter(M, Z, nr) { // a land spot for the next circle, chosen so the new circle sits wholly inside the current one
  const room = Math.max(0, Z.r - nr);
  for (let k = 0; k < 60; k++) { const a = Math.random() * 6.2832, d = Math.sqrt(Math.random()) * room, x = Z.cx + Math.cos(a) * d, y = Z.cy + Math.sin(a) * d; if (islFree(M, x, y) && islReach(M, x, y)) return { x: x, y: y }; } // never a cut-off islet nobody can walk to
  return { x: Z.cx, y: Z.cy };
}
function brQuit() {
  if (!BR) return; if (RN) { if (!rmStay()) rmBack(); return; } const V = viOf(BR); brAimReset(); // (an online match: back to the room)
  mvHold.length = 0; brCurW = ''; cv.style.cursor = '';
  cancelAnimationFrame(raf); BR = null; brForgot(); paused = false; efkStop(); pfxStop(); matchHide(); // drop entity refs so eliminated trainers can be GC'd
  $('battle').classList.remove('br', 'brsky', 'brout', 'brnostk', 'brmgr', 'brcamp', 'brlg', 'brdu', 'brcov'); if ($('basic').dataset.was !== undefined) $('basic').innerHTML = $('basic').dataset.was; brgoSub(); if (V) viBack(V); /* (from a camp you were at with friends: back to the room) */
}
function brSpd(t) { const P = t.poke; if (t.ride) return (t.ride.W ? t.ride.sp * (BR && islTerAt(BR.map, t.x, t.y) === TT.SHAL ? 0.75 : 1) : BR_RIDE_SP[t.ride.k]) * (t.stagT > 0 ? 0.45 : 1); return (t.stagT > 0 ? 0.45 : 1) * (BR && islTerAt(BR.map, t.x, t.y) === TT.SHAL ? BR_WADE_SP : 1) * (t.room && t.room.sea ? DV_SP : 1) * (P && P.haste > 0 ? 1.3 : 1) * (BR ? abRun(t) : 1) * (P && P.hp > 0 && P.st && P.st.k === 1 ? 0.75 : 1) * (BR && t.gzT >= BR.t - 1 ? t.gzS : 1); } // stagger, Agility, paralysis, and since 1.122.0 sand or a whirlpool underfoot
function brCenterFor(B, t, zx, zy, zr) { // the nearest Pokemon Center inside the circle the bot keeps to, if one is close enough to walk to
  let best = null, bd = 1400 * 1400;
  for (let i = 0; i < B.centers.length; i++) { const C = B.centers[i], d2 = (C.x - t.x) * (C.x - t.x) + (C.y - t.y) * (C.y - t.y); if (d2 < bd && (C.x - zx) * (C.x - zx) + (C.y - zy) * (C.y - zy) < (zr - 20) * (zr - 20)) { bd = d2; best = C; } }
  if (!best && !t.party.some(function (p) { return p.hp > 0; })) { const Z = B.zone, r = Z.r - 40; bd = 1400 * 1400; // no Pokemon left and none in the next circle: one still inside the current circle will do
    for (let i = 0; i < B.centers.length; i++) { const C = B.centers[i], d2 = (C.x - t.x) * (C.x - t.x) + (C.y - t.y) * (C.y - t.y); if (d2 < bd && r > 0 && (C.x - Z.cx) * (C.x - Z.cx) + (C.y - Z.cy) * (C.y - Z.cy) < r * r) { bd = d2; best = C; } } }
  return best;
}
function brFits(t, L) { if (egIs(L)) return egFor(t, L); if (foIs(L)) return foFor(t); if (pwIs(L) && !pwMay(BR, t)) return false; if (!L.items) return true; for (const id in L.items) if ((t.bag[id] || 0) < (BR_CAP[id] || 5)) return true; return false; } // is there anything in this item ball t has room for?
function brWin(B, last) { // the match is decided: last is the one still standing
  if (RN && RN.host) { rnEmit(['won', last ? last.ni : -1]); if (ROOM) ROOM.lw = [ROOM.mid, last ? last.ni : -1]; brTry(cuCount, B, last); } B.won = true; if (RN && RN.host) rmTell(); B.wonSelf = !!last && brOwn(last, B.self); B.wonT = B.t; B.winner = last; B.winnerDex = last ? last.dex : null; if (B.wonSelf) { B.place = 1; if (B.self.alive) B.outT = B.t; brRecord(B); fmGo(B, B.self.alive ? B.self : last); } if (B.du) duEnd(B, last); music(B.wonSelf || (RN && RN.wa) || (B.du && duK(B, B.self) < 0) ? 'victory' : 'defeat'); if (B.wonSelf) { const T = B.self.alive ? B.self : last, sn = Math.sin(B.sa || 0), cs = Math.cos(B.sa || 0); pfxPlay('ui/confetti', T.x - 78 * cs - 20 * sn, T.y + 78 * sn - 20 * cs - (T.z || 0)); pfxPlay('ui/confetti', T.x + 78 * cs - 20 * sn, T.y - 78 * sn - 20 * cs - (T.z || 0), { opt: { seed: 23 } }); }
}
function brTrot(B, t, P) { // a trainer's Pokemon runs along beside it, unless a move carries it
  const M = B.map;
  if (t.ride) { P.x = t.x; P.y = t.y + 1; P.moving = Math.abs(t.vx) + Math.abs(t.vy) > 0.05; if (P.moving) { const l = Math.hypot(t.vx, t.vy); P.fx = t.vx / l; P.fy = t.vy / l; } }
  else if (P.hp > 0 && !P.act && !P.evo && !(P.cast && (P.cast.lx || P.cast.ly || (P.cast.mv.chg && !t.hum)))) {
    const q = t.dbl ? dbSpot(B, t, P) : null, side = (t.fi ? (t.fx < 0 ? 24 : -24) : t.dir === 2 ? 24 : t.dir === 6 ? -24 : -24) * (t.dbl ? -1 : 1), px = q ? q.x : t.x + side, py = q ? q.y : t.y + 5, ox = P.x, oy = P.y, gr = brGripped(P), k = gr ? 0.02 : t.rollT > 0 ? 0.4 : P.gzT >= B.t - 1 ? 0.07 : P.kT > 0 ? 0.05 : 0.22; // (held, it hardly stirs; dragged by sand or a whirlpool, it lags behind you)
    const m = t.dbl ? DB_FAST + Math.hypot(t.vx || 0, t.vy || 0) : 1e9, go = function (x, y) { const dx = (x - P.x) * k, dy = (y - P.y) * k, d = Math.hypot(dx, dy); return d > m ? [P.x + dx * m / d, P.y + dy * m / d] : [P.x + dx, P.y + dy]; }; // (since 2.84.0: the second runs out as far as 130 px, and has to run there)
    let [nx, ny] = go(px, py);
    if (gr && !islFree(M, nx, ny)) { nx = P.x; ny = P.y; }
    if (!islFree(M, nx, ny)) { [nx, ny] = go(t.x, t.y + 2); if (!islFree(M, nx, ny)) { if (!islFree(M, P.x, P.y) || Math.abs(P.x - t.x) + Math.abs(P.y - t.y) > 70) { nx = t.x; ny = t.y + 2; } else { nx = P.x; ny = P.y; } } }
    P.x = nx; P.y = ny;
    P.moving = Math.abs(P.x - ox) + Math.abs(P.y - oy) > 0.3;
    if (P.aimT <= 0 && !P.cast && P.moving) { const vx = P.x - ox, vy = P.y - oy, l = Math.hypot(vx, vy) || 1; P.fx = vx / l; P.fy = vy / l; } else if (t.fi && !P.moving && P.aimT <= 0 && !P.cast) { P.fx = t.fx; P.fy = t.fy; } // (since 2.23.0) while you fish it keeps out of the way of the rod, and watches the float
  } else P.moving = !!P.act;
  P.row = ((2 - Math.round(Math.atan2(P.fy, P.fx) / 0.7854)) % 8 + 8) % 8;
}
function brTry(f, a, b, c) { try { return f(a, b, c); } catch (x) { brOops(x); } } // (since 2.46.21) one part of a step, one trainer's, one Pokémon's: should it ever break, everyone else still gets their turn, and the storm still comes
function brStep(B, inp) {
  B.t++; B.navN = 0; if (B.camp) { cpTick(B, inp); return; }
  if (B.ph === 'pick') { if (B.du) brTry(duWait, B); else if (inp.move >= 0 && inp.move < B.offer.length && (!B.dbl || inp.fresh)) brPickStarter(B, inp.move); /* (of two, a key held down would take the same one in and out again, step by step) */ held.moveT = 0; held.dodgeT = 0; if (RN) rnPickStep(B); return; } // the world waits until you choose
  const s = B.self, all = B.all; if (B.nr) brTry(nrStep, B); else if (RN) agStep(B);
  if (s.sky === 3) brTry(brHopStep, B, inp); if (s.sky === 1 || s.sky === 2 || (B.ship && B.ship.t < B.ship.T + 300) || ((RN || B.nr) && B.tr.some(function (t) { return (t.sky === 2 || t.sky === 1) && !t.net; }))) brTry(brSkyStep, B, inp); /* (sky 3: on a taxi. A jump off one glides down as off the airship. Since 1.123.0 the airship, and whoever is still on it or on the way down, goes on while you are on one: they had hung there till you got off) */ brMntStep(B); if (RN) rnPups(B); if (s.fi) fiIn(B, s, inp);
  if (B.du && duHeld(B)) (B.bt ? btWalk : duHush)(B.bt ? B : inp, inp); brTry(pfCmd, B, inp); brTry(brLearnTick, B, s); brTry(pfSelf, B, inp);
  // Bots: fight at the range their moves like (strafing round you), walk into the circle, limp to a Pokemon Center when hurt
  let liveN = 0; for (let k = 0; k < B.tr.length; k++) if (B.tr[k].alive) liveN++;
  for (let k = 0; k < B.hum.length; k++) { const o = B.hum[k]; o.fresh = !o.sky && (B.t - (o.landT || 0) < BR_FRESH || glCalm(B, o)); o.cap1 = liveN > 4 && o.alive && o.hunt && o.hunt.alive && o.huntT > B.t - 60 ? o.hunt : null; } // fresh: you only just landed; cap1: (since 1.69.0) one rival hunts you at a time, until four are left: a second joins only if you hit it. In 56 of 125 trainer KOs two or more had
  pfWhere(B); for (let i = 0; i < B.others.length; i++) brTry(pfBot, B, i, all);
  brTry(brDoors, B, inp); brTry(cvTick, B); pfMons(B, all); for (let i = B.proj.length - 1; i >= 0; i--) brTry(pfShot, B, i, all); pfRest(B, all); if (B.lg) brTry(jnTick, B); if (B.du) brTry(duTick, B); if (B.gho) brTry(ghTick, B);
}
function pfCmd(B, inp) { // (from brStep) what you have asked for: a ball, a berry, another Pokémon, a move to learn
  const s = B.self; if (s.fnQ && s.alive && !s.sky && !B.won) fnOwn(B, s);
  if (inp.cmd && s.alive && !s.sky && !B.won) { const c = inp.cmd; if (c === 'fin') fnAsk(B, s); else if (c === 'prev' || c === 'next') brCycle(B, s, c === 'next' ? 1 : -1); else if (c === 'ball') { if (!thGo(B, s)) brThrowSmart(B, s, null, true); } else if (c === 'heal') brHealSmart(B, s); else if (c === 'use') brUseSmart(B, s); else if (c === 'rel') brRelease(B, s); else if (c === 'lock') { if (!inp.at || !fiTap(B, s, inp.at)) brLock(B, s, inp.at); } else if (c === 'fish') dvAct(B, s) || mtAct(B, s) || qlAct(B, s) || beAct(B, s) || fiGo(B, s, useMouse && mouseAim ? brMousePt(B) : held.padAim ? fiStick(B, s, held.padAim) : null); else if (c === 'ride') brRide(B, s);
    else if (c === 'teach') { const o = B.learn && B.learn[0]; if (o) o.arm = o.arm > B.t ? 0 : B.t + 300; else { const nx = brTmNext(B, s); if (nx) brUse(B, s, nx); } } /* (no card up: T teaches your next TM) */ else if (c === 'nolearn') brLearnPick(B, s, -1); else if (c.slice(0, 5) === 'learn') brLearnPick(B, s, +c.slice(5)); }
}
function pfSelf(B, inp) { // (from brStep) you: watching once you are out, walking, rolling, and the move you press
  const s = B.self, M = B.map; if (B.du && !s.alive) { if (inp.roll) duCheer(B); return; }
  if (!s.alive && !B.won) { // out: watch someone else (A / D or the arrows to change)
    if (inp.roll && B.t - B.outT > 50 && !B.specOn) { B.specOn = true; if (!B.spec || !B.spec.alive) brSpecNext(B, 1); }
    const mx = Math.sign(inp.mx || 0); if (B.specOn && mx && mx !== B.specMx) brSpecNext(B, mx); B.specMx = mx;
    if (B.specOn && (!B.spec || !B.spec.alive)) brSpecNext(B, 1); else if (B.spec && !B.spec.alive) B.spec = null; } // (watching someone the storm or a wild Pokemon took out: on to the next, since 1.57.0; before, the chip and camera stopped on nobody)
  if (s.alive && !s.sky && !B.won) { // (once you have won, the results are up and you stand still)
    if (inp.roll && s.rollT <= 0 && s.rollCd <= 0 && !s.ride) { const mx = inp.mx || 0, my = inp.my || 0; if (mx || my) brRoll(s, mx, my); else brRoll(s, s.fx, s.fy); held.dodgeT = 0; sfx('dash'); }
    if (s.rollT > 0) { s.rollT--; s.sneak = false; const ox = s.x, oy = s.y, rs = BR_ROLL_SP * (islTerAt(M, s.x, s.y) === TT.SHAL ? 0.8 : 1); islMove(M, s, s.rx * rs, s.ry * rs); s.vx = s.x - ox; s.vy = s.y - oy; s.step++; }
    else {
      const mx = inp.mx || 0, my = inp.my || 0, lt = Math.hypot(mx, my), mag = Math.max(1, lt), SP = 1.9 * brSpd(s) * (inp.sneak ? 0.5 : 1);
      s.sneak = !s.ride && (!!inp.sneak || ((B.touch || padOn) && lt > 0 && lt < 0.55)); // sneaking: C held, or the stick only lightly pushed (which is slow already)
      if (mx || my) {
        s.vx = mx / mag * SP; s.vy = my / mag * SP; const l = Math.hypot(s.vx, s.vy) || 1; s.fx = s.vx / l; s.fy = s.vy / l;
        brTrMove(M, s, s.vx, s.vy);
        if (Math.abs(s.vx) > Math.abs(s.vy)) s.dir = s.vx > 0 ? 2 : 6; else s.dir = s.vy > 0 ? 0 : 4;
        s.step++;
      } else { s.vx = s.vy = 0; }
    }
    if (inp.move > 0 && s.poke && s.poke.hp > 0 && daNo(B, s, 'trick')) { held.moveT = held.fresh = 0; } else if (inp.move >= 0 && s.poke && s.poke.hp > 0) { const C0 = s.poke.cast; if (C0 && C0.mv.boom && C0.mi === inp.move) { if (inp.fresh && brCanStop(s.poke, C0.mi)) brChgStop(B, s); held.moveT = held.fresh = 0; } /* (since 1.125.0) the same move again calls a blast off */ else { const a = inp.aim ? brAimDir(B, s, inp.move, inp.aim) : brAimPt(B, s, inp.move); if (brCast(B, s, inp.move, a.x, a.y)) { held.moveT = 0; held.aimDir = null; held.fresh = 0; const C = s.poke.cast; if (C && C.mv.chg) C.dir = inp.aim || null; } } }
  }
}
// (since 2.36.0) brStep is cut into parts: a function as long as it was is thrown out and compiled again whenever one of its thousands of guesses fails, about 170 times a match, and on a phone it ran the slow way most of the time
function pfNear(B, t, P, all, lowPoke, quiet, ma, nd2) { // whom may bot t go for? The nearest, weighed by what it is
  let near = null, lim = Math.sqrt(nd2 / 0.6) + PF_SLACK; const x = t.x, y = t.y; // (lim: a wild one further off than that is out of reach whatever it is: smooth.js)
    for (let j = 0; j < all.length; j++) { const o = all[j]; if (j < pfN && pfO[j] === o) { const dx = pfXY[j * 2] - x, dy = pfXY[j * 2 + 1] - y; if (dx * dx + dy * dy > lim * lim) continue; } if (o.of || brOwn(o, t) || !o.alive || o.cap || (o.room || null) !== (t.room || null) || brHid(B, o, t.x, t.y)) continue; const dxs = o.x - t.x, dys = o.y - t.y; let d2 = dxs * dxs + dys * dys; if (cmPass(B, t, o)) continue; // (since 2.32.0 whoever takes on a Champion is left to it)
      if (!o.wild && (o.shieldT > B.t || ((t.rv || o.rv) && rvPass(B, t, o)))) continue; if (t.ignT > B.t && t.ign === o && !(o.wild ? lowPoke && o.foe === t : t.hurtBy && t.hurtBy[o._i !== undefined ? o._i : (o._i = B.tr.indexOf(o))] > B.t - 60)) continue; // (one it could not get to: left alone for a while; since 1.92.0 not while it attacks: a rival that hit it this second is fought, and a wild one on it is run from when hurt)
      if (o.wild) { if ((o.roam && !roBot(B, t, o)) || (o.ap && o.foe !== t && !apDare(t, o))) continue; if (o.foe !== t && (lowPoke || o.poke.lv > P.lv + 8 || (o.raid && (o.poke.lv > P.lv + 5 || P.hp < P.mhp * 0.5)))) continue; d2 *= o.foe === t ? 0.6 : 1.7; } /* (one already on you: fight back, or run when hurt) */ else { if (o.sneak && t.crK !== 'sense') d2 *= 2.4; if (quiet && d2 > 110 * 110 && !(t.hurtBy && t.hurtBy[brIx(B, o)] > B.t - 300)) continue; if (o.hum && ((o.fresh && !(t.hurtBy && t.hurtBy[brIx(B, o)] > B.t - 900)) || brMercy(B, t, o) || (o.cap1 && o.cap1 !== t && !(t.hurtBy && t.hurtBy[brIx(B, o)] > B.t - 300)))) continue; } if (ma) { if (brTeamPass(B, t, ma, o)) continue; if (!o.wild && brTeamFoe(B, ma, o)) d2 *= 0.35; } if (d2 < nd2) { nd2 = d2; near = o; lim = Math.sqrt(d2 / 0.6) + PF_SLACK; } } // (a sneaking trainer is seen at about two thirds of the distance)
  pfD2 = nd2; return near;
}
function pfBot(B, i, all) { // (from brStep) a bot's step: what it wants, and where it goes
  const AI_SP = 1.45, M = B.map, Z = B.zone;
    const t = B.others[i]; if (!t.alive || t.sky || t.net) return; if (B.prac && prBot(B, t)) return; /* (the training island's Joey) */ if (B.du) { duBot(B, t); return; }
    const P = t.poke, hasPoke = P && P.hp > 0, weak = hasPoke && (t.two ? dbLow(t) : P.hp < P.mhp * 0.3), bm = weak ? brBoomPlan(B, t) : null, lowPoke = !hasPoke || t.crRun > B.t || (weak && !bm && t.crK !== 'brave'); /* (since 2.91.0 a Black Belt never backs off while their Pokémon stands: character.js) */
    const quiet = B.t - (t.landT || 0) < B.clk.quiet * (t.crK === 'eager' ? 30 : 60) || !brKeen(B, i), seek = quiet ? 160 + 80 * t.agg : (0.45 + 0.55 * t.agg) * BR_SEEK; const mt = t.tm ? brMate(B, t) : null, ma = mt && mt.alive && !mt.sky ? mt : null; let near = null, nd2 = seek * seek; // after landing a bot trains on wild Pokemon for a while (only a trainer right beside it starts a fight); after that some hunt and some keep to themselves
    { const f = nrOn(B) ? nrFoe(B, t) : pfNear(B, t, P, all, lowPoke, quiet, ma, nd2); if (f) { near = f; nd2 = pfD2; } } // (on a raid night all go for the legendary)
    if (near && !near.wild) { const SM = t.seenM || (t.seenM = new Map()), at = SM.get(near); if (at === undefined || B.t - at > 120) t.think = Math.max(t.think, Math.max(14, Math.round((18 + Math.random() * 6) * (0.55 + 0.45 * brTdf(t, 2))))); SM.set(near, B.t); } // a trainer just come into view (or back after 2 s away) is noticed after a person's reaction time: 0.25 s for a Leader to 0.5 s for a Rookie (since 1.63.0: before, the next think tick, often within 0.1 s)
    if (near && near.hum && (!near.cap1 || near.cap1 === t) && !(near.huntT > B.t)) { near.hunt = t; near.huntT = B.t; } // (a hunt held over a mercy runs on to its end)
    if (near && hasPoke && --t.think <= 0 && !(t.pcT > 0) && !(t.rvT > B.t) && !(t.crK && crHold(B, t, near))) { /* (since 1.109.0 not while its Center heal runs: each move it made cancelled the heal, so it stood on the mat shooting and never healed) */ t.think = Math.round((8 + Math.random() * 16) * brTdf(t, 2)); brBotFight(B, t, near); }
    if (near && !near.wild && !quiet) { t.chase = near; t.chaseT = B.t; } if (t.two) t.two.foe = hasPoke ? near : null;
    if ((B.t + i) % 20 === 0) brBotItems(B, t);
    if (near && near.wild && !near.gym && hasPoke && t.ballCd <= 0 && (B.t + i) % 12 === 0) { const W = near.poke; let worst = 0; if (t.party.length >= BR_PARTY) { worst = 99; for (let k = 0; k < t.party.length; k++) if (t.party[k] !== P) worst = Math.min(worst, bdWorth(t.party[k])); } // weakened or asleep: throw a ball (with a full party, only for something better than the weakest on the bench)
      if ((near.raid ? W.hp < W.mhp * 0.15 : W.hp < W.mhp * 0.45 || W.nap) && nd2 < 300 * 300 && W.lv > worst + 1) { const id = brBestBall(t, near); if (id) brThrow(B, t, id, W.x, W.y - 12); } }
    if (hasPoke || t.party.some(function (p) { return p.hp > 0; })) t.bait = null; else if (t.ballCd <= 0 && (B.t + i) % 10 === 0 && !(B.t - (t.pvpT || -1e9) >= BR_REST_T && bdSoon(t))) { let bd = 700 * 700, bt = null; for (let k = 0; k < B.wilds.length; k++) { const w = B.wilds[k], W = w.poke; if (!w.alive || w.cap || w.raid || w.roam || w.ap || (w.room || null) !== (t.room || null) || (t.ignT > B.t && t.ign === w)) continue; const d2 = ((W.x - t.x) * (W.x - t.x) + (W.y - t.y) * (W.y - t.y)) * (W.nap ? 0.5 : 1); if (d2 < bd) { bd = d2; bt = w; } } // no Pokemon left: catch one (a wild Pokemon never hurts a trainer); a sleeping one first
      t.bait = bt; if (bt && (bt.poke.x - t.x) * (bt.poke.x - t.x) + (bt.poke.y - t.y) * (bt.poke.y - t.y) < 230 * 230) { const id = brBestBall(t, bt); if (id) brThrow(B, t, id, bt.poke.x, bt.poke.y - 12); else t.bait = null; } }
    const nxt = Z.closing && !(Z.state === 'wait' && Z.left > B.clk.go * 60), zx = nxt ? Z.tcx : Z.cx, zy = nxt ? Z.tcy : Z.cy, zr = (nxt ? Z.targetR : Z.r) * 0.85, dzx = zx - t.x, dzy = zy - t.y, dz = Math.hypot(dzx, dzy) || 1; // the circle a bot keeps to: the next one, once it is marked and (since 2.24.0, in a long match) it is time to go
    if ((B.t + i) % 40 === 0) { t.loot = null; if (!near || nd2 > 260 * 260) { let bd = 340 * 340; for (let k = 0; k < B.loot.length; k++) { const L = B.loot[k]; if (L.room && L.room.sea) continue; /* (since 2.101.0: rivals don't dive) */ const LD = L.room ? cvDoor(L.room, t.x, t.y) : null, lx = LD ? LD.dx : L.x, ly = LD ? LD.dy : L.y, d2 = ((lx - t.x) * (lx - t.x) + (ly - t.y) * (ly - t.y)) * (L.room && L.room.cave ? 0.45 : 1); /* (they go half as far again for what lies in a cave) */ if (d2 < bd && !(L.room && L.room.dead) && !(t.lootNoT > B.t && t.lootNo === L) && brResOk(B, t, L) && !(L.den && apBar(B, t, L)) && !(L.room && t.noRoom && t.noRoom.R === L.room && t.noRoom.until > B.t) && !(L.room && !L.room.cave && brRoomHum(B, L.room)) /* (since 1.109.0 not the loot in the building you are in: a rival that had lost you at the door walked in for it and fought you there, though you had not hit it) */ && (lx - zx) * (lx - zx) + (ly - zy) * (ly - zy) < Math.max(0, zr - 100) * Math.max(0, zr - 100) && brFits(t, L)) { bd = d2; t.loot = L; } } } } // item balls close by, well inside the circle, with something it has room for (since 1.71.0 never in a fallen building, whose door nobody can use, nor one it gave up on)
    if ((B.t + i) % 40 === 20 && !t.room) { t.cmG = cmWant(B, t, zx, zy, zr); t.rkG = near && nd2 < 200 * 200 ? t.rkG || null : rkWant(B, t, zx, zy, zr); t.gyG = t.rkG || (near && nd2 < 260 * 260) ? null : gyWant(B, t, zx, zy, zr); t.qlG = near && nd2 < 130 * 130 ? null : qlWant(B, t, zx, zy, zr); t.obG = near && !near.wild && nd2 < 200 * 200 ? null : obWant(B, t, zx, zy, zr); t.ieG = near && !near.wild && nd2 < 200 * 200 ? null : ieWant(B, t, zx, zy, zr); if (t.crK) crWant(B, t, near, zx, zy, zr); t.foG = B.fo && !(near && !near.wild && nd2 < 200 * 200) ? foWant(B, t, zx, zy, zr) : 0; t.mtG = t.rkG || t.gyG || (near && nd2 < 260 * 260) ? null : mtWant(B, t, zx, zy, zr); if (near && nd2 < 200 * 200) t.beG = null; else beWant(B, t, zx, zy, zr); } // (since 2.12.0) a Gym it would take on
    if (B.nr && nrBusy(B)) { t.cmG = t.rkG = t.gyG = t.qlG = t.obG = t.ieG = t.mtG = t.beG = t.trip = null; if (t.loot && (t.loot.room || Math.hypot(t.loot.x - t.x, t.loot.y - t.y) > 200)) t.loot = null; } // (nor is there time for anything else then)
    if (t.rollT <= 0 && t.rollCd <= 0 && B.proj.length && !t.ride) brBotRoll(B, t);
    if (t.rollT > 0) { t.rollT--; const ox = t.x, oy = t.y, rs = BR_ROLL_SP * (islTerAt(M, t.x, t.y) === TT.SHAL ? 0.8 : 1); islMove(M, t, t.rx * rs, t.ry * rs); t.vx = t.x - ox; t.vy = t.y - oy; t.step++; return; }
    { const g = brGripped(t.poke); if (g && t.rollCd <= 0 && !t.ride && B.t >= g.rt) { brRoll(t, t.x - g.P.x || 1, t.y - g.P.y); return; } } // (since 1.122.0) its Pokemon is held: it rolls, once it has had time to see it
    if (B.gz.length && !t.ride && brGzOut(B, t)) return; // it stands in a patch: out of it first
    if (t.elN > 0 && elRun(B, t)) return; // (since 2.89.0) and out of burning grass
    if (B.fns.length && fnAway(B, t)) return; // (since 2.57.0) somebody's finisher is about to come down on it
    if (B.raid && B.raid.alive && sgAway(B, t)) return; // (since 2.9.0) a raid's own attack is coming its way
    if (t.crK && crBot(B, t, hasPoke)) return; /* (since 2.91.0) what only their kind does */ if ((t.rv || t.pl) && rvBot(B, t)) return; // (since 2.14.0) your rival has seen you, and says so first (since 2.74.0: so does a friend)
    if (B.boomT > B.t - 3 && !t.ride && brBoomOut(B, t)) return; // (since 1.125.0) something close by is about to blow up
    if (t.fi && fiBot(B, t, near, nd2, dz, zr)) return; // (since 2.23.0) it is fishing
    if (t.zinT > 0) t.zinT--;
    t.goIn = false; if (t.room) { t.why = 'room'; if (t.room.cave) cvBot(B, t, near, nd2, hasPoke, lowPoke, bm); else if (!gyBot(B, t) && !rkBot(B, t) && !mtBot(B, t)) brBotRoom(B, t); } else { // indoors: its own errand
    const pc = (lowPoke || (P && P.st) || t.hp < t.mhp * 0.5) && t.pcCd <= 0 && !(near && hasPoke && nd2 < 200 * 200 && brThreat(B, t, near)) ? brCenterFor(B, t, zx, zy, zr) : null; // (with no Pokemon left it always goes: a Pokemon-less trainer can do nothing else)
    if (zr < 12 && dz < 10) { t.vx = t.vy = 0; return; } // overtime: the last spot, stand on it
    const pcFirst = pc && !hasPoke && !t.party.some(function (p) { return p.hp > 0; }) && (t.x - Z.cx) * (t.x - Z.cx) + (t.y - Z.cy) * (t.y - Z.cy) < (Z.r - 20) * (Z.r - 20); // no Pokemon left: heal first, while still clear of the storm
    if (!pcFirst && (dz > zr || (t.zinT > 0 && dz > zr - 60)) && !(near && hasPoke && !lowPoke && nd2 < t.pref * t.pref * 2.2 && t.hp > t.mhp * 0.6 && dz < zr + 250)) { // outside the safe circle: walk in (well inside, not just over the line), unless healthy, near the edge and already trading blows
      t.why = 'z'; if (dz > zr) t.zinT = 90; if (t.loot && B.t - (t.lootGoT || -1e9) < 30) { t.lootNo = t.loot; t.lootNoT = B.t + 1200; t.loot = null; } const MW = brMntSeek(B, t, i, dz - zr, !(near && !near.wild && nd2 < 340 * 340)), f = !MW && Z.flow && islFlowDir(Z.flow, t.x, t.y); if (MW) { t.why = 'mnt'; t.destX = MW.x; t.destY = MW.y; } else if (f) { const ux = f.x - t.x, uy = f.y - t.y, ul = Math.hypot(ux, uy) || 1; t.destX = t.x + ux / ul * 40; t.destY = t.y + uy / ul * 40; t.detT = 0; } else { t.destX = t.x + dzx / dz * 120; t.destY = t.y + dzy / dz * 120; } t.holdT = 0;
    } else if (pc) {
      t.destX = pc.x; t.destY = pc.y; t.holdT = 0; t.why = 'pc';
      if ((t.x - pc.x) * (t.x - pc.x) + (t.y - pc.y) * (t.y - pc.y) < 16 * 16) { t.vx = t.vy = 0; return; } // on the mat: wait for the heal
    } else if (t.trip && !ma && brTrip(B, t, near, nd2, lowPoke)) { // (since 1.121.0) riding over to another town, or walking up to the ride
    } else if (t.qlG && !(near && nd2 < 130 * 130) && qlWay(B, t)) { // (since 2.58.0) the last trader: it has a pile to swap, and goes there though others are about (it still strikes at them on the way)
    } else if (near && hasPoke && !lowPoke) {
      const dxs = near.x - t.x, dys = near.y - t.y, d = Math.hypot(dxs, dys) || 1, pr = bm && !near.wild ? bm.q.r * 0.5 : near.hum ? Math.min(t.pref, Math.max(100, brViewW(B, near) * 0.45)) : t.pref; // (since 1.68.0) at you, it fights from where your screen shows it, as a wild one does
      t.why = 'fight'; if (d > pr * 1.15 && !(dz < zr && (near.x - zx) * (near.x - zx) + (near.y - zy) * (near.y - zy) > zr * zr)) { if (t.room || islClear(M, t.x, t.y, near.x, near.y)) { t.destX = t.x + dxs / d * 60; t.destY = t.y + dys / d * 60; } else { t.destX = near.x; t.destY = near.y; } } // (since 1.71.0 not after a foe out past the circle it keeps to, and round trees to the foe itself: a spot 60 px on was often inside a tree)
      else if (d < pr * 0.6 && pr > 120) { t.destX = t.x - dxs / d * 60; t.destY = t.y - dys / d * 60; }
      else { if (--t.strT <= 0) { t.strT = 40 + Math.floor(Math.random() * 70); t.strD = Math.random() < 0.5 ? -1 : 1; } t.destX = t.x - dys / d * 40 * t.strD; t.destY = t.y + dxs / d * 40 * t.strD; }
      if (near.hum && !brSeen(B, near, P.x, P.y - 12, 12)) { t.destX = t.x + dxs / d * 60; t.destY = t.y + dys / d * 60; } // (since 1.92.0) its Pokemon under your HUD, where it may not open fire on you: it comes out toward you, where you can see it (since 1.93.0 from off your screen too: on a wide screen its range reached past the top and bottom edges)
      { const ex = t.destX - zx, ey = t.destY - zy, ed = Math.hypot(ex, ey), lim = Math.max(dz, zr - 30); if (ed > lim && ed > 1) { t.destX = zx + ex / ed * lim; t.destY = zy + ey / ed * lim; } } // (since 1.71.0) backing off or circling a foe, never further out from the circle than it stands now or than just inside the line
      t.holdT = 0;
    } else if (t.bait && t.bait.alive && !t.bait.cap && !(near && !near.wild && nd2 < 200 * 200)) { // to the wild Pokemon it means to catch, and stop in throwing range
      const W = t.bait.poke; t.destX = W.x; t.destY = W.y; t.holdT = 0; t.why = 'bait'; if ((W.x - t.x) * (W.x - t.x) + (W.y - t.y) * (W.y - t.y) < 170 * 170) { t.vx = t.vy = 0; return; }
    } else if (near && lowPoke && brThreat(B, t, near)) { // hurt, with a threat close: run (since 1.71.0 from every threat at once and along the circle; a fight that is not with it, it keeps clear of and waits)
      if (!brAfter(B, t, near) && nd2 > 70 * 70) { t.vx = t.vy = 0; return; }
      const fv = brFleeDir(B, t, near, zx, zy, zr, dz); t.why = 'run';
      t.destX = clamp(t.x + fv.x * 160, 40, BR_MAP_W - 40); t.destY = clamp(t.y + fv.y * 160, 40, BR_MAP_H - 40);
      t.holdT = 0;
    } else if (t.rv && rvWay(B, t, zx, zy, zr)) { // (since 2.14.0) your rival comes looking for you (in teams their partner keeps up)
    } else if (ma && brTeamGo(B, t, ma, zx, zy, zr)) { // (since 2.7.0) not too far from its partner
    } else if (hasPoke && !lowPoke && t.chase && t.chase.alive && t.chase.room && !t.chase.room.sea && B.t - t.chaseT < 480 && (!t.chase.hum || (t.hurtBy && t.hurtBy[brIx(B, t.chase)] > B.t - 480)) && Math.hypot(cvDoor(t.chase.room, t.x, t.y).dx - t.x, cvDoor(t.chase.room, t.x, t.y).dy - t.y) < 520) { // they ducked into a building: after them (no hiding indoors)
      const R = t.chase.room, W = cvDoor(R, t.x, t.y); t.destX = W.dx; t.destY = W.dy + 6; t.goIn = true; t.goR = R; t.holdT = 0; t.why = 'chase';
    } else if (t.beG && beBot(B, t)) { // (since 2.28.0) hurt, and there is a berry tree about
    } else if (t.cmG && cmWay(B, t)) { // (since 2.32.0) a Champion: into the ring
    } else if (t.rkG && rkWay(B, t)) { // (since 2.29.0) Team Rocket: it wants the Pokémon they stole
    } else if (t.gyG && gyOpen(t.gyG)) { const R = t.gyG.R; t.destX = R.dx; t.destY = R.dy + 6; t.goIn = true; t.goR = R; t.holdT = 0; t.why = 'gym';
    } else if (t.mtG && mtOpen(B, t.mtG)) { const R = t.mtG.R; t.destX = R.dx; t.destY = R.dy + 6; t.goIn = true; t.goR = R; t.holdT = 0; t.why = 'mart'; // (since 2.27.0) with money to spend
    } else if (t.foG && foWay(B, t)) { if (foStop(t)) { t.vx = t.vy = 0; return; } // (since 2.83.0) a fossil in the ground, one to bring to a lab, or somebody else's in the tank
    } else if (t.ieG && ieWay(B, t)) { // (since 2.82.0) the island does something big: there is something to be had there
    } else if (t.obG && obWay(B, t)) { // (since 2.71.0) lots of one Pokémon in one place: it wants one too
    } else if ((t.crG || t.crF) && crWay(B, t, near, zr, dz)) { if (t.fi) return; // (since 2.91.0) a Hiker looks into a cave, a Fisherman goes down to the water
    } else if (t.loot && B.loot.indexOf(t.loot) >= 0) { const R = t.loot.room, W = R ? cvDoor(R, t.x, t.y) : null; t.destX = R ? W.dx : t.loot.x; t.destY = R ? W.dy + 6 : t.loot.y; t.goIn = !!R; t.goR = R; t.holdT = 0; t.why = 'loot'; t.lootGoT = B.t; // indoors: to the door first
    } else if (t.holdT > 0) { t.holdT--; t.vx = t.vy = 0; return; } if (t.cmG) cmKeep(B, t); }
    const dx = t.destX - t.x, dy = t.destY - t.y, d = Math.hypot(dx, dy);
    if (d < 4 || t.blk > 150 || brStuck(B, t, d, near)) { // arrived, boxed in, or no nearer in 4 s: wander to a fresh spot inside the safe circle
      const mq = ma && !ma.room ? ma : null, q = cvIn(t) ? cvSpot(t.room) : (!mq && t.crK !== undefined && crRoam(B, t, t.x + dzx / dz * Math.min(200, dz * 0.3), t.y + dzy / dz * Math.min(200, dz * 0.3))) || islLand(M, Math.random, mq ? mq.x : t.x + dzx / dz * Math.min(200, dz * 0.3), mq ? mq.y : t.y + dzy / dz * Math.min(200, dz * 0.3), mq ? 170 : 360, 16);
      t.destX = q ? q.x : t.x; t.destY = q ? q.y : t.y; t.blk = 0; t.detT = 0; t.holdT = 50 + Math.floor(Math.random() * 180); t.vx = t.vy = 0; if (t.why === 'trip') t.trip = null; else if (!ma) brTripNew(B, t, zx, zy, zr); t.why = 'w'; fiWant(B, t, near, zr, dz); return;
    }
    if ((!t.ride && dz > zr + 160 && !(t.rideCd > 0) && !(t.rideNo > B.t) && !t.room) || (t.ride && !(t.downT > B.t))) { let tn = 1e12; for (let j = 0; j < B.tr.length; j++) { const o = B.tr[j]; if (brOwn(o, t) || !o.alive || o.sky) continue; const d2 = (o.x - t.x) * (o.x - t.x) + (o.y - t.y) * (o.y - t.y); if (d2 < tn) tn = d2; } // (the nearest trainer, whatever it is doing: a steady reason to get on or off)
      if (!t.ride) { if (tn > 320 * 320 && t.canRide !== false) brRide(B, t); } // far out in the storm: fly (or swim) back in
      else if ((t.why !== 'trip' && (dz < zr - 80 || (hasPoke && tn < 260 * 260))) || (t.ride.k === 'surf' && t.blk > 90) || (t.ride.W && t.blk > 60)) { if (brDismount(B, t, 0)) t.rideNo = B.t + 240; else t.downT = B.t + 30; } } // safe again, a fight, or stuck surfing: get down (and stay down a while)
    const sp = (t.crRun > B.t ? AI_SP * 1.4 : lowPoke ? AI_SP * 1.2 : AI_SP) * brSpd(t);
    let ux = dx / d, uy = dy / d; if (!t.ride || (t.ride.k !== 'fly' && islFree(M, t.x, t.y))) { const wp = brNavStep(B, t, d); if (wp) { const ex = wp.x - t.x, ey = wp.y - t.y, el = Math.hypot(ex, ey) || 1; ux = ex / el; uy = ey / el; } } // round lakes, woods and buildings on a planned path
    if (t.detT > 0) { t.detT--; const ca = Math.cos(t.detA), sa = Math.sin(t.detA), rx = ux * ca - uy * sa; uy = ux * sa + uy * ca; ux = rx; } // sidestep round whatever is in the way
    if (B.gz.length && zr > 130) { const v = brGzSteer(B, t, ux, uy); if (v) { ux = v[0]; uy = v[1]; } } // round a patch in its way
    const ox = t.x, oy = t.y;
    if (brTrMove(M, t, ux * sp, uy * sp)) { t.blk++; if (t.detT <= 0 || (t.x === ox && t.y === oy)) { t.detA = (t.detA > 0 ? -1 : 1) * (1.1 + Math.random() * 0.7); t.detT = 20 + Math.floor(Math.random() * 30); } }
    else if (t.blk > 0) t.blk--;
    t.vx = t.x - ox; t.vy = t.y - oy; const vl = Math.hypot(t.vx, t.vy); if (vl > 0.1) { t.fx = t.vx / vl; t.fy = t.vy / vl; }
    if (Math.abs(t.vx) > Math.abs(t.vy)) t.dir = t.vx > 0 ? 2 : 6; else t.dir = t.vy > 0 ? 0 : 4;
    t.step++;
}
function pfMons(B, all) { for (let i = 0; i < all.length; i++) brTry(pfMon, B, all[i]); }
function pfMon(B, t) { // timers, then its move, or trotting along beside its trainer
  if (t.wild) { if (!t.alive) { if (t.poke.faintT > 0) t.poke.faintT--; } else if (t.net) rnWildTick(B, t); else brWildTick(B, t); return; }
  if (t.of) { dbTick(B, t); return; } if (t.elimT > 0) t.elimT--; if (t.hit > 0) t.hit--;
  if (!t.alive || t.net) return;
  if (t.stagT > 0) t.stagT--; if (t.rideCd > 0) t.rideCd--; if (t.rollCd > 0) t.rollCd--; if (t.pcCd > 0) t.pcCd--; if (t.swapCd > 0) t.swapCd--; if (t.itemCd > 0) t.itemCd--; if (t.ballCd > 0) t.ballCd--;
  if (t.ride && t.ride.W) { if (t.room) brDismount(B, t, 2); else { brMntTick(B, t); return; } } // (since 1.121.0) on one of the island's rides: your own Pokemon rests in its ball till you get down
  if (!(t.sendT > 0) && t.poke && t.poke.hp <= 0 && (t.party.some(function (p) { return p.hp > 0; }) || brPenBest(t))) t.sendT = BR_SEND_T; // (since 1.109.0) nothing out that can fight while one in the party or the pen can (a Revive on one in its ball, TO PEN or a release on the Pokemon screen): it comes out after the usual moment, as after a faint
  if (t.sendT > 0 && --t.sendT === 0) { const j = t.hum ? bdNext(t) : sqPick(t, (sqFoe(B, t) || t).poke); if (j >= 0) brSwap(B, t, j, true); else brPenIn(B, t); }
  const P = t.poke; if (!P) return;
  if (t.ride && (t.ride.P !== P || P.hp <= 0 || P.evo || t.room)) brDismount(B, t, P.hp <= 0 ? 1 : 2); // it fainted, or something took its place: off you come
  brMonTick(B, t); brTrot(B, t, P);
}
function pfShot(B, i, all) { // a shot flies on until it hits a rival Pokemon or trainer, a tree, rock or wall, or runs out of range
  const M = B.map;
    const p = B.proj[i];
    if (!p.own.alive) { B.proj.splice(i, 1); return; } // the thrower is out (or the wild fainted): its shots fizzle
    if (p.hm && ((p.hm.hum && p.hm.rollT > 0) || brHid(B, p.hm, p.x, p.y))) p.hm = null; /* (since 1.73.0 a roll shakes off a shot homing on you: it had turned back after the roll, so a wild one could be dodged 30% of the time on a phone, now 46%, against 81% for a plain shot) */ if (p.hm && p.hm.alive) { const tp = brTgtPt(p.hm), want = Math.atan2(tp.y - p.y, tp.x - p.x), sp = Math.hypot(p.vx, p.vy); let a = Math.atan2(p.vy, p.vx), da = want - a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; a += clamp(da, -0.07, 0.07); p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; }
    p.x += p.vx; p.y += p.vy; p.life--; if (B.gz.length) brGzDouse(B, p.own, p.mv.t, p.x, p.y + 12, p.r);
    let dead = p.life <= 0 || p.x < 0 || p.y < 0 || (p.x > BR_MAP_W && !p.own.room) || p.y > BR_MAP_H; // (shots indoors live east of the map)
    if (!dead && brCut(B, p)) { B.proj.splice(i, 1); return; } // a close blow met it
    if (!dead && islSol(M, p.x, p.y + 12) === 2) { dead = true; const q = brBldAt(M, p.x, p.y + 12, 6); if (q) brBldHit(B, q, Math.max(15, p.mv.p || 15)); else if (p.x > ISL_W) fuShot(B, p); else beShot(B, p); if (brNear(B, p.x, p.y)) brImp({ ty: p.mv.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, big: false, pw: p.mv.p, hit: true, d: p.d, mn: p.mv.n, br: 1, wall: 1 }); }
    for (let j = 0; j < all.length && !dead; j++) { const o = all[j]; if (brOwn(o, p.own) || !o.alive || o.cap || (o.wild && p.own.wild)) continue; const D = o.poke, ly = brLy(o), ax = p.x - p.vx * 8, ay = p.y + 12 - p.vy * 8; let mon = -1;
      if (D && D.hp > 0 && (D.x - p.x) * (D.x - p.x) + (D.y - 12 - ly - p.y) * (D.y - 12 - ly - p.y) < (BR_PR + p.r * 0.6) * (BR_PR + p.r * 0.6)) mon = 1;
      else if ((o.x - p.x) * (o.x - p.x) + (o.y - 14 - ly - p.y) * (o.y - 14 - ly - p.y) < (BR_TR + p.r * 0.5) * (BR_TR + p.r * 0.5)) mon = 0;
      if (mon < 0 || (mon === 0 && (o.wild || p.own.wild))) continue; // wild Pokemon's shots fly past trainers
      if (p.hex && !(o.ride && o.ride.W)) { if (o.rollT > 0 && (!mon || p.own.wild || o.hum)) { if (mon && B.t % 8 === 0) brTxt(B, D.x, D.y - 46, 'DODGE', '#8fd0ff', false, D.y); continue; } if (mon && (D.z > 6 || D.evo || (D.act && D.act.k === 'burrow'))) continue; // (since 1.102.0 a roll keeps a status shot off your Pokemon as it does a hit, by brHit's rule: Sleep Powder had put it to sleep through the roll)
        dead = true; if (brHex(B, p.own, p.mv, o, mon, p.P || p.own.poke) === 2) continue; }
      else dead = brHit(B, p.own, p.mv, p.frac, o, mon === 1, ax, ay, p.P);
      if (dead && brNear(B, p.x, p.y)) brImp({ ty: p.mv.t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, big: !p.small, pw: p.mv.p, d: p.d, mn: p.mv.n, br: 1 }); if (dead && !p.small && !p.hex && p.mv.p >= 50) brScar(B, scarKind(p.mv.t), p.x, p.y + 12 + ly, 12 + p.r);
    }
    if (dead) { if (!p.hex) elShot(B, p); if (p.life <= 0 && !p.small && !p.hex && p.mv.p && brNear(B, p.x, p.y)) brTxt(B, p.x, p.y - 10, 'MISS', '#8a93b0', true, p.y); B.proj.splice(i, 1); } // an aimed shot that ran out: it whiffed
}
function pfRest(B, all) { // the rest of a step
  const s = B.self, M = B.map, Z = B.zone;
  if (B.gz.length) brTry(brGzTick, B); brTry(brBallTick, B); brTry(brStorm, B); brTry(fwStep, B); brTry(ieStep, B); brTry(foStep, B); brTry(wxStep, B); brTry(abTick, B); brTry(fiStep, B); brTry(beStep, B); brTry(elStep, B); brTry(ruStep, B); brTry(dvStep, B); brTry(egStep, B); brTry(gyStep, B); brTry(rkStep, B); brTry(rkFx, B); brTry(roStep, B); brTry(obStep, B); brTry(apStep, B); brTry(wsStep, B); brTry(cmStep, B); brTry(qlStep, B); brTry(mtStep, B); brTry(glStep, B); brTry(hwStep, B); brTry(mlTick, B); if (B.t % 30 === 0) brTry(alNudge, B); brTry(ydLive, B); brTry(crTick, B); if (B.rv) brTry(rvTick, B); if (B.pl) brTry(plTick, B);
  if (!B.nr && !B.raid && !B.raidAnnT && B.plan.raid && (!RN || RN.host) && (Z.phase >= 2 || (Z.state === 'off' && brClock(B) > brClkAt(B.clk, 1) * 60)) && B.ph === 'play' && !B.won) { B.raidAnnT = B.t + 900; brRaidScr(B, B.plan.raid.d); if (RN) rnEmit(['rd', 0, B.plan.raid.d]); } // (without a storm it comes when the second circle would have been marked)
  if (B.raidAnnT && B.t >= B.raidAnnT && !B.won) { B.raidAnnT = 0; brRaidSpawn(B); }
  if (B.t % 120 === 31 && B.self.bag && B.self.bag.key > 0 && B.self.party) B.self.party.forEach(function (P) { if (MEGA[P.dex]) brMgFetch(P.dex); }); // (your Key Stone would work on it: its Mega form's sprites, cry and sounds, ahead of time)
  const dmgPerTick = Z.phase === 0 || B.won ? 0 : (Z.state === 'over' || Z.state === 'done' ? BR_OVERTIME_DPS : B.clk.st[Z.phase - 1][3]) / 60; // the storm stops once there is a winner
  for (let i = 0; i < all.length && dmgPerTick > 0; i++) {
    const t = all[i]; if (!t.alive || t.wild || t.net) continue;
    if (t.of) { dbStorm(B, t, dmgPerTick); continue; } const dxZ = islX(t) - Z.cx, dyZ = islY(t) - Z.cy; // (indoors counts as where the door is)
    if (dxZ * dxZ + dyZ * dyZ > Z.r * Z.r) {
      t.hp -= dmgPerTick; if (t.self && t.hp > 0 && (B.t - (t.stormT || 0)) >= 60) { t.stormT = B.t; brTxt(B, t.x, t.y - 46, '-' + Math.round(dmgPerTick * 60), '#e070ff', false, t.y); sfx('storm'); }
      const P = t.poke; if (P && P.hp > 0 && !t.ride) { P.sAcc = (P.sAcc || 0) + dmgPerTick; if (P.sAcc >= 1) { const d = Math.floor(P.sAcc); P.sAcc -= d; const h0 = P.hp; P.hp = Math.max(0, h0 - d); if (P.hp <= 0) bdHang(B, t, P, h0); if (P.hp <= 0) brFaint(B, t, null); } } // the storm hurts the Pokemon out of its ball too, whole HP at a time (it builds up): nobody just sits a tank in the rain
      if (t.hp <= 0) {
        brElim(B, t, null, true); // (since 1.99.0 as any knockout: your waypoint goes, the controller buzzes, and whoever hurt you in the last 15 s is named; it had done only part of that)
      }
    }
  }
  if (B.t % 30 === 15) for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (t.net || B.du || (B.lg && B.chp.p.st !== 'fight')) continue; const ball = t.sky === 3 || !!(t.ride && t.ride.W); if (!t.alive || (t.sky && !ball)) { t.restR = 0; continue; } // in their balls (party and pen), Pokemon heal: since 1.47.0 always, 1% a second
    const calm = !B.lg && !nrOn(B) && B.t - (t.pvpT || -1e9) >= BR_REST_T, /* (never in a region's final match: who faints there stays down) */ f = calm ? BR_REST_F[1] / 2 : BR_REST_F[0] / 2; t.restR = calm ? 2 : 1; // in a fight with a trainer, 4% once 5 s clear of one (before, any fight, wild ones too, stopped it)
    const rest = function (p) { if (p.hp <= 0 && !p.evo && !p.gone) { if (calm) { p.ko = (p.ko || 0) + 30; if (p.ko >= bdRound(p)) { p.ko = 0; p.hp = Math.max(1, Math.round(p.mhp * (0.15 + 0.1 * bdOf(p)))); p.st = null; if (p === t.poke) { p.faintT = 0; p.conf = 0; p.cast = p.act = null; p.z = 0; p.x = t.x + 18; p.y = t.y + 4; t.sendT = 0; } else if (dbOut(t, p)) p.faintT = 0; /* (since 1.93.0 the one that fainted while out comes round too, back at your side, as a Revive brings it: with no other Pokemon, a starter knocked out had never come round) */ else if ((!t.poke || t.poke.hp <= 0) && !(t.sendT > 0)) t.sendT = BR_SEND_T; if (t.self) { B.feed.push({ msg: p.m.name + (p === t.poke ? ' came round' : ' came round in its ball'), col: '#9fe0ff', life: 220, dex: t.dex }); hc.brMon = -1; } } } p.rh = 0; return; } p.ko = 0; /* fainted, it comes round after 45 s clear of trainer fights (since 1.68.0: late on, with one Pokemon Center in the circle, a player whose team was down had no way back) */ if (p.st && p.hp > 0 && abK(p) === 'cure') p.st = null; /* (Natural Cure: at full health too, since 2.46.3) */ if (p.hp <= 0 || p.hp >= p.mhp || p.evo) { p.rh = 0; return; } p.rh = (p.rh || 0) + p.mhp * f * abRest(t, p); const n = Math.floor(p.rh); if (n > 0) { p.hp = Math.min(p.mhp, p.hp + n); p.rh -= n; } };
    for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (!dbOut(t, p) || p.hp <= 0 || ball) rest(p); else p.ko = 0; } /* (since 1.93.0 the one out too once it has fainted: it is back in its ball. Since 1.105.0 the one out, while it stands, keeps no count from an earlier faint: after a Revive or a Center it had come round in a few seconds the next time) */ if (t.pen) for (let k = 0; k < t.pen.length; k++) rest(t.pen[k]);
    const dxZ = islX(t) - Z.cx, dyZ = islY(t) - Z.cy; if (calm && t.hp > 0 && t.hp < t.mhp && dxZ * dxZ + dyZ * dyZ < Z.r * Z.r) t.hp = Math.min(t.mhp, t.hp + 0.5); } // since 1.42.0 you get your own breath back too: 1 HP a second inside the circle (before, only a Pokemon Center healed a trainer)
  if (B.t % 6 === 0) for (let i = 0; i < all.length; i++) { // Pokemon Centers: two seconds on the mat heals your Pokemon (or gets it back up) and patches you up
    const t = all[i]; if (!t.alive || !t.poke || t.wild || t.net || t.of) continue; const P = t.poke; let at = false;
    for (let c = 0; c < B.centers.length && !at; c++) { const C = B.centers[c]; at = (t.x - C.x) * (t.x - C.x) + (t.y - C.y) * (t.y - C.y) < 30 * 30; }
    if (!at && t.room) for (let c = 0; c < B.ccIn.length && !at; c++) { const C = B.ccIn[c]; at = C.room === t.room && (t.x - C.x) * (t.x - C.x) + (t.y - C.y) * (t.y - C.y) < 30 * 30; }
    if (at && daIs(t, 'wild')) { at = false; if (t.hp < t.mhp || t.party.some(function (p) { return p.hp < p.mhp; })) daNo(B, t, 'wild'); } // (since 2.100.0: a dare)
    if (at && t.pcCd <= 0 && !(t.pcNo > B.t) && (t.party.some(function (p) { return p.hp < p.mhp || p.st; }) || (t.pen && t.pen.some(function (p) { return p.hp < p.mhp || p.st; })) || t.hp < t.mhp)) { t.pcT += 6; t.shieldT = Math.max(t.shieldT || 0, B.t + 7); // safe while the heal runs (only while you stay on the mat; since 1.98.0 it starts for a fainted or hurt Pokemon in the pen too, as it heals the pen)
      if (t.pcT >= BR_PC_T) { const rev = P.hp <= 0; for (let k = 0; k < t.party.length; k++) { const p = t.party[k]; if (p.gone) continue; p.hp = p.mhp; p.st = null; p.conf = 0; p.faintT = 0; p.cast = p.act = null; p.z = 0; p.seed = p.grip = null; } if (t.pen) for (let k = 0; k < t.pen.length; k++) { const p = t.pen[k]; p.hp = p.mhp; p.st = null; p.conf = 0; } /* (the pen too) */ P.x = t.x + 18; P.y = t.y + 2; t.sendT = 0; t.hp = Math.min(t.mhp, t.hp + 25); t.pcCd = BR_PC_CD; t.pcT = 0; t.shieldT = B.t + 150; // and for a moment after: time to get away
        brTxt(B, t.x, t.y - 62, rev ? 'REVIVED!' : 'HEALED!', '#ff8ab0', true, t.y); if (brNear(B, t.x, t.y)) { emit('magic', t.x, t.y, 4, 30, { spd: 0.9, up: 1.8, life: 32, s: 4, jx: 40, jy: 16, ty: 17 }); efkPlay('heal', t.x, t.y); const P = t.poke; if (P && P.hp > 0) pfxPlay('holy/heal', P.x, P.y, { opt: { actor: pfxBrActor(B, P) }, f: function () { return { x: P.x, y: P.y - P.z }; } }); }
        if (t.self) { mlDid(B, '_pc'); sfx('heal'); B.feed.push({ msg: t.party.length + (t.pen ? t.pen.length : 0) > 1 ? 'Your Pokémon are fully healed!' : P.m.name + (rev ? ' is back on its feet!' : ' is fully healed!'), col: '#ff8ab0', life: 220, dex: t.dex }); } } }
    else t.pcT = Math.max(0, t.pcT - 6); // stepped off: the heal fades, so hopping on and off still finishes it (and starts the cooldown)
  }
  if (B.t % 4 === 0) for (let i = 0; i < B.tr.length; i++) { const t = B.tr[i]; if (t.alive && !t.sky && !t.net) brPickup(B, t); }
  if (B.da) brTry(daTick, B); if (B.pow) brTry(pwTick, B); // (since 2.67.0) the region's own power
  if (B.fns.length) brTry(fnTick, B); // (since 2.57.0) the finishers under way
  if (B.t % 30 === 0) brWildUpkeep(B);
  for (let i = B.txt.length - 1; i >= 0; i--) if (--B.txt[i].life <= 0) B.txt.splice(i, 1);
  for (let i = B.fx.length - 1; i >= 0; i--) if (--B.fx[i].life <= 0) B.fx.splice(i, 1);
  if (B.shake > 0.1) B.shake *= 0.85; else B.shake = 0;
  for (let i = B.feed.length - 1; i >= 0; i--) { const f = B.feed[i]; if (f.b == null) f.b = B.t; if (--f.life <= 0) B.feed.splice(i, 1); } // (b: when it came in, for the narrow phone's one-line feed)
  if (B.won) fmTick(B);
  if (B.nr) brTry(nrTick, B); else if (B.ex) brTry(exStep, B); // (since 2.68.0) a raid night: nobody is ever out of it, and it ends its own way
  if (B.self.tm) { if (!B.won && B.t % 15 === 0) brTeamWp(B); if (!B.nr) gfTick(B); }
  if (B.nr) { /* (no places) */ } else if (!B.won && !B.self.alive && !B.self.tm && B.self.outAt === B.t && (!RN || RN.host)) { let ahead = 0; const k0 = B.self.kills || 0; for (let i = 0; i < B.others.length; i++) { const o = B.others[i]; if (o.alive || (o.outAt === B.t && (o.kills || 0) > k0)) ahead++; } if (ahead + 1 < B.place) { B.place = ahead + 1; brRecord(B); } } // (since 1.111.0) rivals out on the same tick as you rank as the crown does: one with more KOs is ahead of you, a tie is yours. They had all counted as ahead
  if (B.nr) { /* (nor a last one standing) */ } else if (B.bt) { if (!B.won && !B.self.alive) brWin(B, null); /* (since 2.75.0: nor up in the tower, where it goes on until you are out) */ } else if (!B.won && B.self.tm && (!RN || RN.host)) { // (since 2.7.0) in teams: the last with someone standing. Both of the last two gone on the same tick: the one with more KOs
    let n = brTeamsIn(B), last = null; for (let i = 0; i < B.nt.length && !last; i++) if (B.nt[i].alive) last = B.nt[i]; if (n === 0) { for (let i = 0; i < B.nt.length; i++) { const o = B.nt[i]; if (o.outAt === B.t && (!last || brTeamK(B, o) > brTeamK(B, last))) last = o; } n = 1; } if (n === 1) brWin(B, last); }
  else if (!B.won && !B.prac && !B.ex && (!RN || RN.host)) { let n = B.self.alive ? 1 : 0, last = B.self.alive ? B.self : null; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive) { n++; last = B.others[i]; }
    if (n === 0) { let w = null; for (let i = 0; i < B.tr.length; i++) { const o = B.tr[i]; if (o.outAt === B.t && (!w || (o.kills || 0) > (w.kills || 0))) w = o; } // the last ones went out on the same tick: the crown goes to the one with more KOs
      if (w) { n = 1; last = w; if (w.self) B.place = 1; } }
    if (n <= 1) brWin(B, last); }
  if (B.t % 20 === 9) bdTick(B); // (since 2.44.0)
  if (B.t % 20 === 0 && s.alive && !s.sky && !B.tipWild && !st.goal && Z.state !== 'over' && Z.state !== 'done') for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (w.alive && !w.raid && !w.roam && !w.ap && Math.abs(w.x - s.x) < 260 && Math.abs(w.y - s.y) < 200 && brOnScr(B, w.poke.x, w.poke.y - 12, 16)) { B.tipWild = true; brTip(B, brKey(B, 'Wild Pokémon! Weaken it, then press G to throw a ball', 'Wild Pokémon! Weaken it, then press up on the D-pad to throw a ball', 'Wild Pokémon! Weaken it, then tap a Poké Ball in your bag'), true, '', 420, function () { return brNearW(B, null, 320, 240); }, 'tipWild'); break; } }
  if (B.t % 20 === 5 && s.alive && !s.sky && !s.room && !B.tipDoor && M.rooms) for (let i = 0; i < M.rooms.length; i++) { const R = M.rooms[i]; if (Math.abs(R.dx - s.x) < 90 && Math.abs(R.dy - s.y) < 70) { B.tipDoor = true; brTip(B, (B.touch ? 'Push the stick into a door' : 'Walk into a door') + ' to go inside: every building has an item ball', true, 'room', 900); break; } }
  if (B.t % 30 === 20 && s.alive && !s.sky && !B.tipNone && !s.party.some(function (p) { return p.hp > 0; })) { B.tipNone = true; brTip(B, 'No Pokémon left? Throw a ball at a wild one (a sleeping one is easiest), or heal at a Pokémon Center', true); }
  if (B.t % 30 === 15 && s.alive && !s.sky && !B.tipRide) { const R = s.party.find(function (p) { return brRideKind(p) && p.hp > 0; }); if (R) { B.tipRide = true; const RK = brRideKind(R); brTip(B, R.m.name + ' can carry you: ' + brKey(B, 'press M', 'press left on the D-pad', 'tap RIDE') + (RK === 'fly' ? ' to fly over anything' : RK === 'surf' ? ' to surf across water' : ' to ride at speed') + '. A hit knocks you off', true, 'ride'); } }
  if (B.t % 30 === 25 && s.alive && !s.sky && !s.room && !s.ride && !(B.tipMnt && B.tipTaxi)) for (let i = 0; i < B.mnts.length; i++) { const W = B.mnts[i], f = W.taxi ? 'tipTaxi' : 'tipMnt'; if (B[f] || W.who || W.away || Math.abs(W.x - s.x) > 260 || Math.abs(W.y - s.y) > 200 || !brOnScr(B, W.x, W.y - 12, 16)) continue; // the first ride and the first sky taxi you come across
    B[f] = true; brTip(B, W.poke.m.name + (W.taxi ? ' is a sky taxi: ' : ' carries anyone: ') + brKey(B, 'press M', 'press left on the D-pad', 'tap RIDE') + ' beside it' + (W.taxi ? ' and choose where on the map to fly' : ' and off you go. Your own Pokémon rests in its ball meanwhile'), true, W.taxi ? 'taxi' : 'mount', 420, function () { return !s.ride && !s.sky && B.mnts.indexOf(W) >= 0 && !W.who && !W.away && Math.abs(W.x - s.x) < 330 && Math.abs(W.y - s.y) < 260; }, f); break; }
  if (B.t % 10 === 3) { brShinySeen(B); brDexSeen(B); }
  if (B.t % 20 === 10 && s.alive && !s.sky && !B.tipNap) for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (w.alive && w.poke.nap > 0 && Math.abs(w.x - s.x) < 220 && Math.abs(w.y - s.y) < 170 && brOnScr(B, w.poke.x, w.poke.y - 12, 16)) { B.tipNap = true; brTip(B, brKey(B, 'Asleep! Hold C to sneak up', 'Asleep! Push the stick lightly to sneak up', 'Asleep! Push the stick lightly to sneak up') + ': running past wakes it, and sleepers are easier to catch', true, '', 420, function () { return brNearW(B, function (w) { return w.poke.nap > 0; }, 280, 210); }, 'tipNap'); break; } }
  if (B.t % 15 === 3 && s.alive && !s.sky) { const P0 = brMePos(B); // (since 1.49.0) the big map keeps the item balls you have passed; your waypoint goes once you reach it
    for (let i = 0; i < B.loot.length; i++) { const L = B.loot[i]; if (L.seen) continue; const lx = islX(L), ly = islY(L); if ((lx - P0.x) * (lx - P0.x) + (ly - P0.y) * (ly - P0.y) < 800 * 800) L.seen = 1; }
    if (B.wp && Math.hypot(B.wp.x - P0.x, B.wp.y - P0.y) < 110) { B.wp = null; sfx('cursor'); B.feed.push({ msg: 'You reached your waypoint', col: '#ffe08a', life: 140 }); } }
  if (B.t % 20 === 5 && !B.tipWade && s.alive && !s.sky && !s.ride && islTerAt(B.map, s.x, s.y) === TT.SHAL) { B.tipWade = true; brTip(B, 'Shallow water: wade through it, slowly. Deep water: swim it, slower still, or ride a Pokémon that can carry you (' + brKey(B, 'M', 'D-pad left', 'RIDE') + ')', true, '', 420, function () { return !s.ride && islTerAt(B.map, s.x, s.y) === TT.SHAL; }, 'tipWade'); }
  if (B.t % 20 === 15 && s.alive && !s.sky && !s.room && !(B.tipAgg && B.tipShy)) for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i]; if (!w.alive || w.raid || w.ap || w.cap || Math.abs(w.x - s.x) > 240 || Math.abs(w.y - s.y) > 180 || !brOnScr(B, w.poke.x, w.poke.y - 12, 16)) continue; // what a red or a blue level means, the first time you meet one
    if (w.agg && !B.tipAgg) { B.tipAgg = true; brTip(B, 'Red level with ▲: attacks your Pokémon on sight. Back off when it shows a red ! and it lets you go. Green ones only fight back', true, '', 420, function () { return brNearW(B, function (w) { return w.agg; }, 300, 230); }, 'tipAgg'); break; }
    if (w.shy && !B.tipShy) { B.tipShy = true; brTip(B, 'Blue level with »: this one runs off. ' + brKey(B, 'Hold C to sneak up', 'Push the stick lightly to sneak up', 'Push the stick lightly to sneak up') + ', or throw from further away', true, '', 420, function () { return brNearW(B, function (w) { return w.shy; }, 300, 230); }, 'tipShy'); break; } }
  if (B.t % 15 === 0 && s.alive && !s.sky && !s.room) { // "Pewter City" pops up as you walk into a town (not again on the way out of a house)
    let ti = -1; for (let i = 0; i < M.towns.length; i++) { if (brInTown(M.towns[i], s.x, s.y)) { ti = i; break; } }
    if (ti !== B.town) { B.town = ti; if (ti >= 0 && !B.du) { B.banner = { name: M.towns[ti].name, t: B.t, ti: ti }; gyHint(B, ti); } }
    const rk = rgAt(M, s.x, s.y); if (rk && rk !== B.rgn && M.rgd[Math.floor(s.y / 8) * ISL_N + Math.floor(s.x / 8)] > 8 && ti < 0 && !(B.banner && B.t - B.banner.t < 200)) { B.rgn = rk; B.banner = { name: mpName(M, rk, s.x, s.y), t: B.t, col: RG_C[rk], pl: 1 }; } else if (!rk && B.rgn && B.t % 600 < 15) B.rgn = 0; // (since 2.19.0) and so does a region
  }
  pfCam(B); }
function pfCam(B) { // where the camera looks (a part of its own since 2.59.0: your camp uses it too)
  const s = B.self; let fx = s.x, fy = s.y, high = 0; const sa = B.sa || 0, sn = Math.sin(sa), cs = Math.cos(sa); // the camera: the airship, you on the way down, you, or whoever you are watching (high: how far up the screen from there it looks)
  const pull = brPull(B);
  if (B.du) { const q = duEye(B); fx = q[0]; fy = q[1]; } else if (B.camp && B.camp.yd) { const q = ydEye(B); fx = q.x; fy = q.y; } else if (B.nr && s.sky === 1) { const q = nrLook(B); fx = q.x; fy = q.y; } else if (agWait(B)) high = 0; /* (knocked out, and the airship on its way: where you fell, a little closer) */ else if (s.sky === 1) { fx = B.ship.x; fy = B.ship.y; high = BR_SHIP_Z * brShipCamK(B); } else if (s.sky) high = s.z * (B.touch ? 0.82 : 0.6); else if (pull) { const ow = function (t) { return t.room ? { x: t.room.outX, y: t.room.outY } : t; }, a = ow(s), b = B.spec ? ow(B.spec) : a; fx = (a.x + b.x) / 2; fy = (a.y + b.y) / 2; // out indoors: the pull-back starts at the door, on the island (since 1.55.0)
    if (!B.pullAt) { B.pullAt = 1; if (s.room || (B.spec && B.spec.room)) { B.camX = a.x; B.camY = a.y; } } } else if (!s.alive && B.spec) { fx = B.spec.x; fy = B.spec.y; }
  const vr = pull ? null : (!s.alive && B.spec ? B.spec : s).room, zk = pull ? 0.55 / (B.uk || 1) : agWait(B) ? 1.12 : nrWait(B) ? 0.86 : s.sky === 1 ? 0.62 : s.sky === 2 ? 0.62 + 0.38 * clamp(1 - s.z / BR_SHIP_Z, 0, 1) : s.sky === 3 ? 0.72 + 0.28 * (1 - s.z / BR_FLY_Z) : vr ? brRoomZk(B, vr) : fmOn(B) ? FM_ZK : B.du ? duZoom(B) : B.camp && B.camp.yd ? YD_ZK : 1; B.zk += (zk - B.zk) * (pull ? 0.035 : B.fm ? 0.03 : 0.08); if (Math.abs(B.zk - zk) < 0.004) B.zk = zk; // (indoors: the room fills the screen, set at the door: see brWarp)
  { const ut = brCamK(B.touch); B.uk = B.uk ? B.uk + (ut - B.uk) * 0.16 : ut; B.ukGo = Math.abs(B.uk - ut) > 0.006; if (!B.ukGo) B.uk = ut; } // the camera distance eases to a new setting
  if (vr) { const q = brRoomCam(B, vr, fx, fy); fx = q.x; fy = q.y; } // indoors: the room is framed, not you at its door
  else if (B.touch && vw < 640 && vh > vw && B.learn && B.learn.length && s.alive && !s.sky && !B.won) high = -clamp(370 - vh * 0.5, 0, 50) / B.zoom; // an upright phone with a move on offer: you ride a little higher on screen, so its card (low, over the bag) is clear of you and your Pokemon (since 1.60.0)
  if (B.fm && !vr) high = 24 * clamp((B.t - B.fm.t) / 40, 0, 1); // (the title stands over the team)
  fx -= sn * high; fy -= cs * high; // (up the screen: since 1.121.0 with the camera turned too, which had put the airship and the way down off to one side, or off the top)
  { let ax = 0, ay = 0; if (s.alive && !B.won && !vr && (s.ride || s.sky === 3)) { const tall = B.touch && vh > vw; ax = (s.vx * cs - s.vy * sn) * 22; ay = (s.vx * sn + s.vy * cs) * 22; if (tall && ay < 0) ay *= 0.4; // (since 1.121.0) riding or flying, the camera looks ahead of you, across and down the screen (up an upright phone's not so far: a town's name comes up below you there)
      ay = Math.min(ay, Math.max(-90, (vh * 0.5 - (tall ? (B.hudBt || vh * 0.35) + 8 : B.touch ? 16 : 126 * brDomK)) / B.zoom + high - (s.sky ? s.z + 60 : 52 + (s.rdH || 0)))); } // but down it only as far as your name stays clear of what is up there: the place's name on a computer, the buttons under your party on an upright phone (on a tall ride there you sit a little lower)
    B.ldX += (ax * cs + ay * sn - B.ldX) * 0.04; B.ldY += (ay * cs - ax * sn - B.ldY) * 0.04; if (!vr) { fx += B.ldX; fy += B.ldY; } }
  { const q = syCam(B); fx += q.x * cs + q.y * sn; fy += q.y * cs - q.x * sn; } // (since 2.31.0 on a touch screen: a little to one side, slowly, when whom you fight stands behind the buttons)
  { const q = B.fns.length && s.alive && !s.room ? fnCam(B) : null; if (q) { fx += q.x; fy += q.y; } } // (since 2.57.0)
  { const k = B.lg ? 0.14 * jnGlide(B) : B.du ? duGlide(B) : 0.14; B.camX += (fx - B.camX) * k; B.camY += (fy - B.camY) * k; }
  const hw = vw / (2 * B.zoom), hh = vh / (2 * B.zoom);
  B.camO = s.sky === 1 && !pull ? ISL_OUT * ISL_CH / 2 : (B.camO || 0) > 1 ? B.camO * 0.93 : 0; // (since 2.46.15) how far past the border it may look: out over the sea with the airship, and gently back once you jump. (It had stood still on the ship while you chose, and sprung over to the island with the first tick of the flight)
  if (!vr) { const lo = B.camO, hx = ISL_W / 2; B.camX = clamp(B.camX, Math.min(hw - lo, hx), Math.max(ISL_W - hw + lo, hx)); B.camY = clamp(B.camY, Math.min(hh - lo, hx), Math.max(ISL_W - hh + lo, hx)); }
}

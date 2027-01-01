'use strict';
// Royale: a frame of the match (brRender).
const OOPS = []; function brOops(x) { const m = String(x && x.message); if (OOPS.indexOf(m) >= 0) return; OOPS.push(m); setTimeout(function () { throw x; }, 0); } // (since 2.46.3) one thing on the island that can't be drawn is left out, and everything else stays: your health, your moves, the map. It is still reported, once, so that a test sees it
function brRender(B) {
  dT0 = dT1; dT1 = B.t; // (tkN: the step count at the last drawn frame and now)
  const outNow = !B.self.alive || !!B.won || !!(RN && RN.over) || prEndUp(B); if (outNow !== !!B.outCls) { B.outCls = outNow; $('battle').classList.toggle('brout', outNow); } // touch controls step aside for the results
  if (B.bt) { const cv = B.ph === 'play' && (B.bt.st === 'pick' || B.bt.st === 'vs'); if (cv !== $('battle').classList.contains('brcov')) $('battle').classList.toggle('brcov', cv); } // (since 2.75.0) nor while you choose a help up in the tower: only the pause button stays
  const noStk = B.ph === 'pick' || B.self.sky === 1 || !!(B.bt && B.bt.st === 'vs') || !!(B.camp && (B.camp.yd || B.camp.look)); if (noStk !== !!B.stkCls) { B.stkCls = noStk; $('battle').classList.toggle('brnostk', noStk); } // and for the starter card and the airship (a tap anywhere jumps), and while you build at your camp
  const M = B.map; B.zoom = brZoom(B.zk); fxAr = 1; pfxTick(B.t); B.uiP = B.ui.slice(); B.ui.length = 0; B.covP = B.cov || []; B.cov = []; // (uiP: last frame's tap targets, so the waypoint arrow can keep off buttons drawn after it) the shared effects take the forest's light and dust
  const zt = B.zoom, shk = st.shake && (!paused || RN) && !B.mgr ? B.shake : 0, KC = paused && !RN ? { x: 0, y: 0 } : feelCam(), shkX = shakeX(shk) + KC.x, shkY = shakeY(shk) + KC.y; // SHAKE OFF holds the camera still here too
  const VR = B.vr = !B.self.alive && !B.specOn && !B.won && B.outT > 0 ? null : (!B.self.alive && B.spec ? B.spec : B.self).room || null; // the room on screen, if any (none while the camera pulls back over the island when you are out)
  const z = zt;
  const SO = !!st.stk, SA = SO && !VR ? B.ca || 0 : 0, turned = SA !== 0; B.sa = SA; gsOff = turned; if (!SO) STK.frame(0, 0); if (SO) { STK.frame(B.ca || 0, B.caT || 0); STK.prebake(M, B.t < 3 ? 0 : B.ph !== 'play' || B.self.sky ? 8 : 2); /* (since 2.36.0 also in play, for a match taken up again: until then a model was built when it came into view; since 2.62.0 not in the first pictures, which you are waiting for) */ if (B.ship && (B.ph === 'pick' || agWait(B))) STK.ship(B.ship.a); } // the stacked view, and how far its camera is turned (indoors: never)
  const DG = Math.hypot(vw, vh) / 2, cx = B.camX + shkX, cy = B.camY + shkY, halfW = (turned ? DG : vw / 2) / z + 40, halfH = (turned ? DG : vh / 2) / z + 40, x0 = cx - halfW, x1 = cx + halfW, y0 = cy - halfH, y1 = cy + halfH; // (turned: the whole circle the screen sweeps)
  const ox = Math.round((vw / 2 - cx * z) * dpr), oy = Math.round((vh * 0.5 - cy * z) * dpr);
  const cs = Math.cos(SA), sn = Math.sin(SA), zd = z * dpr, gE = (vw / 2 - z * (cs * cx - sn * cy)) * dpr, gF = (vh * 0.5 - z * (sn * cx + cs * cy)) * dpr; // (unturned, all three below are the plain world transform)
  pxView(cs, sn, cx, cy, z);
  const ground = function () { ctx.setTransform(zd * cs, zd * sn, -zd * sn, zd * cs, Math.round(gE), Math.round(gF)); }; // the ground, turned about the camera
  const body = function () { ctx.setTransform(zd * cs, zd * sn, -zd * sn, zd * cs, Math.round(gE - 12 * zd * sn), Math.round(gF + 12 * zd * (cs - 1))); }; // the same, at a body's height (shots, beams and effects fly 12 px up the screen from the feet)
  const up = function (x, y, h) { h = h || 0; const dx = x - cx, dy = y + h - cy; ctx.setTransform(zd, 0, 0, zd, Math.round((vw / 2 + z * (cs * dx - sn * dy - x)) * dpr), Math.round((vh * 0.5 + z * (sn * dx + cs * dy - h - y)) * dpr)); }; // standing up at (x, y): it goes where the turned ground puts (x, y + h), h px up
  const monRow = function (P, f) { if (!turned || !P) return f(); const r0 = P.row; P.row = STK.rowFor(r0 || 0, SA); try { f(); } finally { P.row = r0; } }; // a Pokemon faces the same way on the turned ground
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#285ca8'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(z * dpr, 0, 0, z * dpr, ox, oy); ctx.imageSmoothingEnabled = false;
  const me = B.self, mp = me.poke, safe = function (f) { try { f(); } catch (x) { brOops(x); for (let k = 0; k < 6; k++) ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; if (turned) ground(); else ctx.setTransform(zd, 0, 0, zd, ox, oy); } }; // (since 2.46.20) the world is drawn in steps, and a fault in one costs that step only: in some houses the view from the window could not be drawn, and with it went everyone in the room, your health, your moves and the map
  safe(function () { // the land, or the floor of the room
  const G = turned ? STK.groundBegin(cs, sn, zd, cx, cy) : ctx; // (turned, the ground goes through a buffer, so its pixels stay square)
  const pad = turned ? Math.max(1, Math.round(zd)) / zd : 0; islGround(G, M, x0, y0, x1, y1, pad); islPrebake(M, B.ph !== 'play' || !!B.self.sky);
  if (!VR) { ieGround(G, B, x0, y0, x1, y1, pad); rgfHeat(G, B, M, x0, y0, x1, y1); brScarTick(B); brScars(G, B, x0, y0, x1, y1); rgfGround(G, B, M, x0, y0, x1, y1); ieRings(G, B, x0, y0, x1, y1); } // what the fights have done to it
  if (GS.length && !VR && !turned) gsFloor(ctx, function (g, a, b, c, d) { islGround(g, M, a, b, c, d); ieGround(g, B, a, b, c, d); brScars(g, B, a, b, c, d); }); // big hits heave the ground
  islCrests(G, M, B.t, x0, y0, x1, y1); islWaves(G, M, B.t, x0, y0, x1, y1); // the sea's crests and the surf
  const wq = turned ? Math.max(vw, vh) / (2 * z) + 40 : 0, wvOn = turned ? brWater(B, VR, cx - wq, cy - wq, cx + wq, cy + wq) : brWater(B, VR, x0, y0, x1, y1); if (!VR) fiUnder(G, B, null, turned ? cx - wq : x0, turned ? cy - wq : y0, turned ? cx + wq : x1, turned ? cy + wq : y1); if (wvOn) wvDraw(G); // the shadows of fish, ripples and wakes
  if (wvOn && !turned) brDrawFloats(B); // lily pads, leaves and driftwood
  if (!VR) { wxGround(G, B, M, x0, y0, x1, y1); feelPrints(G, B, x0, y0, x1, y1); roPrints(G, B, x0, y0, x1, y1); cmGround(G, B, x0, y0, x1, y1); if (B.nr) nrGround(G, B, x0, y0, x1, y1); qlGround(G, B, x0, y0, x1, y1); cpGround(G, B); duGround(G, B, x0, y0, x1, y1);  foGround(G, B, null, x0, y0, x1, y1); elGround(G, B, x0, y0, x1, y1); } // the wet ground and its puddles, and footprints
  if (!VR) mdDraw(G, B, M, x0, y0, x1, y1, performance.now() / 1000); // what grows, moving
  if (!VR) apGround(G, B, x0, y0, x1, y1); // (since 2.98.0) an Alpha's den: nothing grows there any more
  if (SO && !VR) STK.shadows(G, M, x0, y0, x1, y1); // the stacks' shadows
  if (!VR) wyDraw(G, B, null); // (since 2.87.0) the way to your waypoint or your goal
  if (!VR) { const f = wxCloud(); if (f > 0.02) clDraw(G, x0, y0, x1, y1, performance.now() / 1000, f); } // cloud shadows drifting over
  if (turned) { STK.groundEnd(); ground(); if (wvOn) brDrawFloats(B); }
  if (VR) { ctx.fillStyle = '#07090f'; ctx.fillRect(x0 - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; if (VR.cave) { cvFloor(ctx, B, VR, x0, y0, x1, y1); foGround(ctx, B, VR, x0, y0, x1, y1); } else fuFloor(ctx, B, VR); wyDraw(ctx, B, VR);
    if (VR.gy) gyRoom(B, VR.gy); rkRoom(B, VR);
    if (VR.kind === 'center') { const f = VR.furn[0], set = brSet(113); if (set) scDraw(ctx, set, 'Idle', B.t, 0, f.x + f.w / 2 + 8, f.y + 6, 1.5); } // Nurse Chansey, behind her counter (which is drawn over her: fuPiece)
    ctx.imageSmoothingEnabled = sm; }
  fxFrame(cx, cy, z, 0.5, SA); drawLights(); // (the particles step with the game, in brFrame, not once per drawn frame)
  dfxV = turned ? { up: up, a: SA, h: 0 } : null; dfxDraw(ctx, true); akDraw(true); if (dfxV) dfxV.h = 12; // Mystery Dungeon effects that play behind the Pokemon (turned: standing upright, as the bodies do)
  // Pokemon Center mats, and your aim along the ground
  const mats = VR ? B.ccIn.filter(function (c) { return c.room === VR; }) : B.centers;
  for (let i = 0; i < mats.length; i++) { const C = mats[i]; if (Math.abs(C.x - cx) > halfW || Math.abs(C.y - cy) > halfH) continue; const ready = B.self.pcCd <= 0;
    ctx.globalAlpha = ready ? 0.55 : 0.25; pxEll(ctx, C.x, C.y, 18, 8, '#ff8ab0'); if (ready) { ctx.globalAlpha = 0.9; pxRing(ctx, C.x, C.y, 21, 10, '#ff8ab0', RMQ.matches ? undefined : B.t / 6); } ctx.globalAlpha = ready ? 0.9 : 0.4; ctx.fillStyle = '#ffffff'; ctx.fillRect(C.x - 6, C.y - 1.5, 12, 3); ctx.fillRect(C.x - 1.5, C.y - 4, 3, 8); ctx.globalAlpha = 1; }
  if (VR && VR.mt) mtMat(B, VR.mt); // (since 2.27.0) the mat at a Mart's counter
  brDrawLoot(B, x0, y0, x1, y1, turned ? up : null);
  });
  if (turned) body();
  if (me.alive && !me.sky && !me.ride && mp && mp.hp > 0 && useMouse && mouseAim && !B.won && !PH) { const a = brAimPt(B, me), dx = a.x - mp.x, dy = a.y - (mp.y - 12), d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ex = mp.x + ux * 62, ey = mp.y + uy * 62;
    ctx.globalAlpha = 0.75; pxDots(ctx, mp.x, mp.y, ux, uy, 16, 60, RMQ.matches ? 0 : B.t * 0.25); pxArrow(ctx, ex + ux * 4, ey + uy * 4, Math.atan2(uy, ux) + (turned ? SA : 0), '#ffffff'); ctx.globalAlpha = 1; }
  // one y-sorted list of scenery, trainers and Pokemon, so you can walk behind a tree or a house. Eliminated trainers stay for elimT frames so the fade can play.
  const ents = brEnts; ents.length = 0; const gather = function () { // (since 2.36.0 this function is cut into parts, each a function in here: as a whole it was past the size a browser is willing to compile, so every picture was drawn the slow way)
  if (!VR) for (let cj = Math.max(0, Math.floor(y0 / ISL_CH)); cj <= Math.min(ISL_NCH - 1, Math.floor((y1 + 180) / ISL_CH)); cj++)
    for (let ci = Math.max(0, Math.floor((x0 - 140) / ISL_CH)); ci <= Math.min(ISL_NCH - 1, Math.floor((x1 + 140) / ISL_CH)); ci++) {
      const bin = M.bins[cj * ISL_NCH + ci]; for (let k = 0; k < bin.length; k++) { const p = bin[k]; if (p.x > x0 - 140 && p.x < x1 + 140 && p.y > y0 && p.y < y1 + 180) ents.push(p); }
    }
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if ((o.room || null) !== VR || brUnseen(B, o)) continue; // (since 1.122.0 nobody hidden from you in smoke: a cap had shown between two puffs)
    if (o.wild) { const P = o.poke; if ((o.room || null) === VR && (P.hp > 0 || P.faintT > 0 || o.cap) && Math.abs(P.x - cx) < halfW && Math.abs(P.y - cy) < halfH) ents.push({ e: 2, y: P.y, t: o }); continue; }
    if (o.of) { const P = o.poke; if (P && !o.of.ride && !o.of.sky && (P.hp > 0 || P.faintT > 0) && Math.abs(P.x - cx) < halfW && Math.abs(P.y - cy) < halfH) ents.push({ e: 2, y: P.y, t: o }); continue; } // (since 2.84.0: somebody's second)
    if ((!o.alive && o.elimT <= 0) || (o.room || null) !== VR) continue; // (indoors you see who is in the room; outdoors, nobody who is in one)
    if (Math.abs(o.x - cx) < halfW && Math.abs(o.y - cy) < halfH) ents.push({ e: 1, y: o.ride && o.alive && o.ride.k === 'fly' ? o.y + 1e5 : o.y, t: o, self: !!o.self }); // (a flier is drawn over everything)
    if (B.fm && o === B.fm.T) continue; // (its team stands round it: fmEnts)
    const P = o.poke; if (P && !(o.ride && o.alive) && (P.hp > 0 || P.faintT > 0) && Math.abs(P.x - cx) < halfW && Math.abs(P.y - cy) < halfH) ents.push({ e: 2, y: P.y, t: o }); }
  if (!VR) for (let i = 0; i < B.mnts.length; i++) { const W = B.mnts[i]; if (!W.who && !W.away && Math.abs(W.x - cx) < halfW && Math.abs(W.y - cy) < halfH) ents.push({ e: 2, y: W.y, t: W }); } // the rides nobody is on
  if (!VR) for (let i = 0; i < B.gyms.length; i++) { const F = B.gyms[i].fl; if (!F.G.R.dead && Math.abs(F.x - cx) < halfW && Math.abs(F.y - cy) < halfH) ents.push({ e: 3, y: F.y, t: F, gy: 2 }); } // the banner beside a Gym's door
  if (VR && VR.gy && VR.gy.st !== 'shut') ents.push({ e: 3, y: VR.gy.y, t: VR.gy, gy: 1 }); if (VR && VR.mt) ents.push({ e: 3, y: VR.mt.cy, t: { x: VR.mt.cx, y: VR.mt.cy, S: VR.mt }, mt: 1 }); // (since 2.12.0) the Gym's Leader
  if (!VR) rgfEnts(ents, x0, y0, x1, y1); else if (VR.cave) cvEnts(ents, B, VR, x0, y0, x1, y1); else fuEnts(ents, B, VR); if (!VR || VR.cave) fiEnts(ents, B, VR, x0, y0, x1, y1); egEnts(ents, B, VR, x0, y0, x1, y1); foEnts(ents, B, VR, x0, y0, x1, y1); pwEnts(ents, B, VR, x0, y0, x1, y1); elEnts(ents, B, VR, x0, y0, x1, y1); ruEnts(ents, B, VR, x0, y0, x1, y1); if (!VR) ieEnts(ents, B, x0, y0, x1, y1); if (!VR && B.nr) nrEnts(ents, B); if (!VR) beEnts(ents, B, x0, y0, x1, y1); rkEnts(ents, B, VR, x0, y0, x1, y1); if (!VR) { cmEnts(ents, B, x0, y0, x1, y1); qlEnts(ents, B, x0, y0, x1, y1); } if (B.pr) prEnts(ents, B, VR); if (B.camp) cpEnts(ents, B); if (PH) phEnts(ents); if (B.lg) jnEnts(ents, B, x0, y0, x1, y1); if (B.du) duEnts(ents, B, x0, y0, x1, y1); if (B.fm) fmEnts(B, ents, VR); else if (B.gho && !VR) ghEnts(ents, B, x0, y0, x1, y1); // (since 2.13.0) you have won: your team, round you
  if (B.gz.length) { if (turned) ground(); brDrawGz(B, VR, cx, cy, halfW, halfH, ents); } // the patches: their ground here, their flames and puffs in the list
  if (!VR && B.raid && B.raid.alive && (sgNow(B.raid) || B.raid.sgE) && Math.abs(B.raid.poke.x - cx) < halfW + 400 && Math.abs(B.raid.poke.y - cy) < halfH + 400) { if (turned) ground(); sgDraw(B, B.raid, ents); } // (since 2.9.0) a raid's own attack: its marks, and what comes of them
  if (!VR && B.fns.length) { if (turned) ground(); fnEnts(B, ents, cx, cy, halfW, halfH); } // (since 2.57.0) the finishers under way
  const K = pfKeys(ents.length); if (SO) { for (let i = 0; i < ents.length; i++) { const e = ents[i]; let x, y, k = 0; // stacked: sorted by how far down the turned screen each stands (a model from where it stands)
      if (!e.e) { if (STK.model(e)) { x = STK.footX(e); y = STK.footY(e); } else { x = e.x; y = e.y; } } else if (e.e === 2) { x = e.t.poke.x; y = e.t.poke.y; } else { x = e.t.x; y = e.t.y; if (e.y > y + 5e4) k = 1e9; else if (e.zb) k = e.zb; }
      K[i] = sn * (x - cx) + cs * (y - cy) + k; } }
  else for (let i = 0; i < ents.length; i++) K[i] = ents[i].y;
  pfSort(ents);
  }; safe(gather);
  if (VR ? !VR.cave : SO) feelShades(B, ents, cs, sn, up, VR); for (let i = 0; i < ents.length; i++) { const t = ents[i].t, P = ents[i].e === 2 ? t.poke : null; if (P && P.hp > 0 && (!brOwn(t, B.self) || brOwnTell(P)) && !t.cap && !t.mnt && (P.cast || (P.act && (P.act.k === 'rage' || P.act.k === 'roll')))) brTell(B, t); } pxTells(ctx); // every wind-up, marked on the ground under everybody (since 1.122.0 with the camera turned too: the marks had pointed the way they would with it straight)
  if (turned) body(); else ctx.setTransform(zd, 0, 0, zd, ox, oy);
  B.mntTag = null; let meHid = false, meDr = null; const swT = performance.now() / 1000, mdx = me.x - cx, mdy = me.y - cy, msx = cs * mdx - sn * mdy, msy = sn * mdx + cs * mdy;
  const hi = (me.ride && me.ride.k === 'fly') || (me.sky && me.z > 60); // up in the air nothing stands in front of you (since 1.121.0 on a sky taxi and on the way down too: houses had gone see-through under you)
  const peek = [], bodies = function () {
  peek.length = 0; // rivals and Pokemon near the middle of the screen: a tall tree or a house over one of them goes see-through too, so nothing fights you unseen (since 1.55.0; a sneaking trainer stays hidden)
  for (let i = 0; i < ents.length && peek.length < 12; i++) { const q = ents[i]; if (!q.e || (q.self && !B.fm)) continue; const t = q.t;
    const o = q.fm ? t : q.e === 1 ? (t.alive && !t.sneak && !(t.ride && t.ride.k === 'fly') ? t : null) : (t.poke && t.poke.hp > 0 ? t.poke : null); if (!o || Math.abs(o.x - cx) > 400 || Math.abs(o.y - cy) > 400) continue;
    const dx = o.x - cx, dy = o.y - cy; o._xw = 1; o._xd = null; peek.push({ o: o, n: 0, x: o.x, y: o.y, sx: cs * dx - sn * dy, sy: sn * dx + cs * dy }); }
  for (let i = 0; i < ents.length; i++) { try {
    const e = ents[i];
    if (!e.e && SO) { const S = STK.model(e); if (S) { // stacked scenery: its picture for this angle, leaning in the wind, see-through while you stand behind it
        const dx = STK.footX(e) - cx, dy = STK.footY(e) - cy, ex = cs * dx - sn * dy, ey = sn * dx + cs * dy, sx = vw / 2 + ex * z, sy = vh * 0.5 + ey * z, br = (Math.hypot(S.W, S.D) / 2 + 2) * STK.V * z;
        if (sx < -br || sx > vw + br || sy + br < 0 || sy - br - S.H * STK.V * z > vh) continue; // (off screen, by the model's own size: no picture needed)
        const pc = STK.pic(S, SA);
        const fade = me.alive && !hi && S.H > 12 && msy < ey - 2 && msy > ey - (S.H * STK.V + 8) && Math.abs(msx - ex) < pc.bw * 0.42; if (fade) meHid = true;
        let fade2 = fade; if (S.H > 12) for (let j = 0; j < peek.length; j++) { const q = peek[j]; if (q.sy < ey - 2 && q.sy > ey - (S.H * STK.V + 8) && Math.abs(q.sx - ex) < pc.bw * 0.42) { fade2 = true; q.n++; } }
        const amp = islSwayAmp(e), zy = e.y * 1.41421356, top = amp ? amp * pfCl * (Math.sin(swT * 1.25 + e.x * 0.031 + zy * 0.017) + 0.4 * Math.sin(swT * 2.7 + zy * 0.05)) : 0, tq = top + ltTop(e), hp = S.H * STK.V, hop = GS.length ? Math.round(gsLift(e.x, e.y)) : 0;
        ctx.globalAlpha = fade2 ? 0.42 : 1; ctx.setTransform(zd, 0, 0, zd, Math.round(sx * dpr), Math.round((sy - hop * z) * dpr)); if (e._fw) { const q = fwPose(e, cs, sn); ctx.globalAlpha = q[6]; ctx.transform(q[0], q[1], q[2], q[3], q[4], q[5]); } STK.draw(ctx, pc, tq, hp, cs, sn); if (e.sty && !fade2) hsMove(e, S, cs, sn); if (SE.n === 3 && e.se > 1 && !fade2 && !e.gone && (e.k === 'bld' || e.se === 3)) seGlow(e, S, cs, sn);
        if (e.stg > 0) { const hx = (Math.abs(cs) * e.w + Math.abs(sn) * e.d) / 2, fy = (Math.abs(sn) * e.w + Math.abs(cs) * e.d) / 2; ctx.strokeStyle = 'rgba(28,20,14,' + (0.3 + e.stg * 0.14).toFixed(2) + ')'; ctx.lineWidth = 1.6; // worn: cracks down its face, more with each stage
          for (let k = 0; k < e.stg + 1; k++) { const cx0 = -hx * 0.8 + Math.abs((e.y * 7 + k * 41) % 53) / 53 * hx * 1.6, cy0 = fy - 30 - k * (hp * 0.16); ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + 10 - k * 5, cy0 + 14); ctx.lineTo(cx0 - 4 + k * 3, cy0 + 27); ctx.stroke(); } }
        ctx.globalAlpha = 1;
        if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); continue; } }
    if (!e.e) { // scenery: tall pieces go see-through while you stand behind them
      if (turned) up(e.x, e.y);
      let fade = false; if (me.alive && !hi && (e.tall || e.k === 'bld') && me.y < e.y - 2) { const w = islPropW(e), h = islPropH(e); fade = me.y > e.y - h + 12 && Math.abs(me.x - e.x) < w * 0.5 + 12; }
      if (fade) meHid = true;
      else if (peek.length && (e.tall || e.k === 'bld' || B.fm)) { const w = islPropW(e), h = islPropH(e); for (let j = 0; j < peek.length; j++) { const q = peek[j]; if (q.y < e.y - 2 && q.y > e.y - h + 12 && Math.abs(q.x - e.x) < w * 0.5 + 12) { fade = true; q.n++; } } }
      islDrawProp(ctx, e, B.t, fade); continue;
    }
    if (e.e === 3) { if (turned) up(e.t.x, e.t.y); if (e.fm) fmMon(B, e.t); else if (e.eg) egPiece(e, B); else if (e.fo) foPiece(e, B); else if (e.nr) nrPiece(e, B); else if (e.ie) iePiece(e, B); else if (e.el) elPiece(e, B); else if (e.ru) ruPiece(B); else if (e.pw) pwPiece(e, B); else if (e.rk) rkPiece(e, B); else if (e.pr) prPiece(e, B); else if (e.cm) cmPiece(e, B); else if (e.ql) qlPiece(e, B); else if (e.cp) cpPiece(e, B); else if (e.phm) cpMon(B, e.t, 0); else if (e.jn) jnPiece(e, B); else if (e.du) duPiece(e, B); else if (e.gh) ghPiece(e, B); else if (e.gy) (e.gy === 2 ? gyFlag : gyLead)(B, e.t); else if (e.mt) mtClerk(B, e.t.S); else if (e.rg) rgfPiece(e); else if (e.cv) cvPiece(e, B); else if (e.fu) fuPiece(e, B); else if (e.fi) fiPiece(e, B); else if (e.be) bePiece(e, B); else if (e.sg) sgPiece(e); else if (e.fn) fnPiece(e); else gzPiece(e); continue; } // a flame or a puff of a patch, or a piece of a raid's own attack
    if (e.e === 2) { const P = e.t.poke; if (turned) up(P.x, P.y); if (B.dbl) dbRing(B, e.t); if (B.mntN && B.mntN === e.t) brMntRing(B, P);
      monRow(P, function () { if (e.t.cap) brDrawCap(B, e.t); else { const g = P && P.grip ? brGripped(P) : null; if (g) brGripFx(B, P, g, true); brDrawMon(B, e.t); if (g) brGripFx(B, P, g, false); if (P && P.hp > 0) { if (P.seed) brSeedFx(B, P); if (P.conf > 0) brConfFx(P, B.t); } } }); continue; }
    const t = e.t, set = scGet(t.dex); if (!set) continue; if (turned) up(t.x, t.y); const tdir = B.fm && t === B.fm.T ? 0 : turned ? STK.rowFor(t.dir || 0, SA) : t.dir;
    const elimF = !t.alive && t.elimT > 0 ? t.elimT / 45 : 1, lift = brRideLift(t);
    const sink = !t.alive || lift ? 0 : islSinkPx(M, t.x, t.y, 8), sy = sink; // wading: down to the waterline (a rider: see brDrawRide)
    if (!sink && !lift) { ctx.globalAlpha = 0.34 * elimF; pxEll(ctx, t.x, t.y, 10, 4, '#121a36'); ctx.globalAlpha = 1; }
    const fm = !!B.fm && t === B.fm.T; if (e.self && t.alive && !fm && !B.camp && !PH) pxRing(ctx, t.x, t.y + 1, lift ? 25 : 17, lift ? 9 : 6, '#ffd23f', RMQ.matches ? undefined : B.t / 5);
    const moving = !lift && Math.abs(t.vx) + Math.abs(t.vy) > 0.02 && !(e.self && PH && PH.o.pose), roll = t.rollT > 0;
    ctx.globalAlpha = elimF * (t.sneak && t.alive ? 0.6 : 1);
    const wash = !t.alive ? 'rgba(255,60,60,.8)' : t.hit > 6 ? 'rgba(255,255,255,1)' : t.hit > 0 ? 'rgba(255,90,90,.6)' : t.stagT > 0 && (B.t >> 1) % 2 ? 'rgba(255,240,180,.55)' : roll ? 'rgba(200,235,255,.35)' : null;
    const trAnim = set.an.Idle || set.an.Walk, trSc = pxSc(trAnim && trAnim.fw >= 32 ? 1.25 : 2), trPhase = t.dex * 0.6;
    const hopY = !t.alive ? 0 : fm ? sink ? 0 : -fmHop(B, 0) : roll ? -Math.sin((1 - t.rollT / BR_ROLL_T) * Math.PI) * 8 : moving ? -Math.abs(Math.sin(B.t * 0.35 + trPhase)) * 2.2 : B.camp && t.wv !== undefined ? -viHop(B, t) : Math.sin(B.t * 0.08 + trPhase) * 0.6;
    let tx = t.x, tyD = t.y + hopY + sy, tr0 = tdir; if (lift) { const D = brDrawRide(B, t, set, turned ? SA : 0, trSc, wash, elimF); tx = D.x; tyD = D.y; tr0 = D.row; const h = t.y - tyD; t.rdH = t.rdH === undefined || Math.abs(t.rdH - h) > 60 ? h : t.rdH + (h - t.rdH) * 0.2; } /* its ride, and it in the saddle */ else {
    const clip = !!sink; if (clip) { ctx.save(); ctx.beginPath(); ctx.rect(t.x - 120, t.y - 400, 240, 400); ctx.clip(); }
    if (t.fi) fiRod(B, t, tyD - t.y, turned, true); feelDraw(ctx, t, set, moving ? 'Walk' : 'Idle', roll ? B.t * 3 : B.t, tdir, t.x, tyD, trSc, wash); if (t.fi) fiRod(B, t, tyD - t.y, turned, false);
    if (clip) ctx.restore(); if (sink) { ctx.globalAlpha = elimF; islWaterline(ctx, t.x, t.y + sy - sink, 9); ctx.globalAlpha = elimF * (t.sneak && t.alive ? 0.6 : 1); }
    if (roll && !sink && tkN(2) && brNear(B, t.x, t.y)) emit('dust', t.x, t.y, 2, 1, { spd: 0.7, life: 16, s: 4 });
    if (islTerAt(M, t.x, t.y) === TT.TALL) mdFront(ctx, t.x, t.y, 30); }
    if (t.alive && t.shieldT > B.t && !(B.prac && t !== me)) { const a = t.pcT > 0 ? 1 : Math.min(1, (t.shieldT - B.t) / 30); ctx.globalAlpha = elimF * 0.5 * a; ctx.fillStyle = 'rgba(255,138,176,.35)'; ctx.strokeStyle = '#ff8ab0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, lift ? tyD - 16 : t.y - 16, 20, 24, 0, 0, 6.2832); ctx.fill(); ctx.stroke(); } // the Center's protection
    ctx.globalAlpha = 1;
    if (e.self) meDr = [set, moving ? 'Walk' : 'Idle', tr0, tyD, trSc, tx]; else if (t._xw) t._xd = [set, moving ? 'Walk' : 'Idle', B.t, tr0, tx, tyD, trSc];
  } catch (x) { brOops(x); for (let k = 0; k < 4; k++) ctx.restore(); /* (none is open here but what it left) */ ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); } }
  }; safe(bodies);
  if (turned) body();
  safe(function () { // your aim, whoever stands behind something, and the light
  { const LK = me.alive && !me.sky && !PH ? brLockOk(B, me) : null; if (LK) { const p = brTgtPt(LK); if (turned) up(p.x, p.y, 12); pxLock(ctx, p.x, p.y, 18 + Math.round(throb(B.t * 0.2) * 1.5), '#ffd23f'); if (turned) body(); } } // locked on: four corners round it, breathing
  { const D = held.drag, P = me.poke; if (D && D.on && me.alive && !me.ride && Math.hypot(D.dx, D.dy) >= 22 && P && P.hp > 0 && P.mv[D.i] !== undefined) { const mv = BRM[P.mv[D.i]], q = mv.q, l = Math.hypot(D.dx, D.dy) || 1, ux = (cs * D.dx + sn * D.dy) / l, uy = (cs * D.dy - sn * D.dx) / l, f = clamp((l - 22) / 60, 0.2, 1), k = mv.k; /* (back on the button: cancelled, no arrow) */
      const len = k === 'leap' || k === 'air' || k === 'burrow' || k === 'zone' ? brAimLen(mv, f) : k === 'rage' ? (mv.ring ? 0 : BR_RAGE_GO + 62) : k === 'shot' || k === 'hex' || k === 'multi' ? Math.min(360, q.spd * q.life) : k === 'beam' ? q.len : k === 'cone' ? q.range : k === 'dash' || k === 'roll' ? q.t * q.spd : k === 'melee' || k === 'flurry' || k === 'hold' ? q.range + 20 : 0;
      const x0 = P.x, y0 = P.y - 12, x1 = x0 + ux * len, y1 = y0 + uy * len, col = TCOL[mv.t]; ctx.globalAlpha = 0.55; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
      if (k === 'nova') { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x0, y0 + 12, q.r, 0, 6.2832); ctx.stroke(); }
      else if (len > 0) { ctx.beginPath(); ctx.moveTo(x0 + ux * 16, y0 + uy * 16); ctx.lineTo(x1 - ux * 10, y1 - uy * 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * 16 - uy * 9, y1 - uy * 16 + ux * 9); ctx.lineTo(x1 - ux * 16 + uy * 9, y1 - uy * 16 - ux * 9); ctx.fill();
        if (k === 'leap' || k === 'air' || k === 'burrow') { ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x1, y1 + 12, q.r, q.r * 0.5, ringA(), 0, 6.2832); ctx.stroke(); } }
      if (k === 'zone' || mv.ring) { const G = mv.ring ? { x: P.x, y: P.y } : brGzAt(B, me, mv, x1, y1); if (turned) ground(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(G.x, G.y, mv.ring || q.r, 0, 6.2832); ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 0.75; ctx.stroke(); if (turned) body(); } // where the patch would lie (a rampage of petals: its ring)
      ctx.lineCap = 'butt'; ctx.globalAlpha = 1; } }
  for (let i = 0; i < peek.length; i++) { const q = peek[i], X = q.o._xd, a = q.o._xa = (q.o._xa || 0) + ((q.n < 2 ? 0 : q.n < 3 ? 0.4 : 0.6) - (q.o._xa || 0)) * 0.2; q.o._xw = 0; q.o._xd = null; if (!X || a < 0.03) continue; if (turned) up(q.o.x, q.o.y); ctx.globalAlpha = a; scDraw(ctx, X[0], X[1], X[2], X[3], X[4], X[5], X[6]); ctx.globalAlpha = 1; } // (since 2.46.16) and of a Pokémon or a rival under two trees or more: each is see-through, but in a thick wood they had hidden it between them, your own too
  if (meHid && meDr && me.alive) { if (turned) up(me.x, me.y); ctx.globalAlpha = 0.8; scDraw(ctx, meDr[0], meDr[1], B.t, meDr[2], meDr[5], meDr[3], meDr[4], 'rgba(255,236,150,.35)'); ctx.globalAlpha = 1; } // x-ray of you through the canopy
  if (VR) { (VR.cave ? cvLight : fuLight)(B, VR); ctx.setTransform(zd, 0, 0, zd, ox, oy); } if (!VR) { ltDraw(B, ents, up, x0, y0, x1, y1); if (turned) body(); else ctx.setTransform(zd, 0, 0, zd, ox, oy); } // smoke, wings, the light of the hour
  });
  const over = function () {
  if (!VR && B.fns.length && !FEEL.lite) fnShade(B, x0, y0, x1, y1);
  // moves: shots, beams and the shared effect layers
  brDrawBalls(B, turned ? up : null); gfDraw(B, turned ? up : null); if (B.fish) fiLines(B, VR); if (turned) body();
  for (let i = 0; i < B.proj.length; i++) { const p = B.proj[i]; if (Math.abs(p.x - cx) < halfW && Math.abs(p.y - cy) < halfH && !akShot(p, B.t)) drawShot(p, B.t); }
  let fxN = B.proj.length + B.fx.length + vfx.length + parts.length + (PFX ? PFX.live.length + PFX.att.size : 0);
  for (let i = 0; i < B.all.length; i++) { const P = B.all[i].poke; if (P && P.act && P.act.k === 'beam' && brNear(B, P.x, P.y) && !akBeam(B, P)) { fxN++; dfxBM = BR_PR * 2 + P.act.w; drawBeam(P.x + P.act.ux * 12, P.y - 12 + P.act.uy * 12, P.act.ex, P.act.ey, P.act.w * 0.7, P.act.mv.t, B.t, P.dex, 'xb' + i, P.act.mv); dfxBM = 0; } }
  drawVfx(); brDrawFx(B); drawParts(); mtCoins(B, VR); abWhirl(B); if (B.dbl) { dbSpark(B, turned ? up : null); if (turned) body(); }
  pfxDrawA(); if (fxN) { if (turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); fxBlit(fxA); fxBlit(fxL, 'lighter', 0.7); if (turned) body(); } dfxDraw(ctx, false); akDraw(false); dfxV = null; efkDraw(B.t); pfxDraw(); // (two full-screen draws saved when the layers are empty; turned, the layers took the turn in already and go on straight)
  // Storm: tint everything outside the safe circle, with a ring at the edge and the next circle dotted in while it is announced
  if (turned) ground();
  if (B.zone.phase > 0) { const Z = B.zone, dangerA = 0.3 + (Z.closing ? Math.sin(B.t * 0.3) * 0.06 : 0); // (calm: no storm yet, so nothing to tint)
    ctx.save();
    ctx.fillStyle = 'rgba(150,52,170,' + dangerA.toFixed(3) + ')';
    if (VR && VR.cave) { cvStorm(ctx, B, VR, x0, y0, x1, y1); ctx.restore(); } else if (VR) { if ((VR.dx - Z.cx) * (VR.dx - Z.cx) + (VR.dy - Z.cy) * (VR.dy - Z.cy) > Z.r * Z.r) ctx.fillRect(x0 - 100, y0 - 100, x1 - x0 + 200, y1 - y0 + 200); ctx.restore(); } else { // (indoors: all of the room, when its door is outside the circle)
    ctx.beginPath(); ctx.rect(x0 - 100, y0 - 100, x1 - x0 + 200, y1 - y0 + 200); ctx.moveTo(Z.cx + Z.r, Z.cy); ctx.arc(Z.cx, Z.cy, Z.r, 0, 6.2832, true); ctx.fill('evenodd');
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,' + Math.min(0.85, dangerA * 1.9).toFixed(3) + ')'; ctx.beginPath(); ctx.rect(x0 - 100, y0 - 100, x1 - x0 + 200, y1 - y0 + 200); ctx.moveTo(Z.cx + Z.r, Z.cy); ctx.arc(Z.cx, Z.cy, Z.r, 0, 6.2832, true); ctx.fill('evenodd'); ctx.globalCompositeOperation = 'source-over'; // (the storm bleaches the colour out of whatever it takes)
    ctx.restore(); }
  }
  if (!VR) { ieAir(B); if (turned) body(); else ctx.setTransform(zd, 0, 0, zd, ox, oy); wxDraw(B); if (turned) ground(); else ctx.setTransform(zd, 0, 0, zd, ox, oy); } // rain and strong sun
  if (!VR) wyDraw(ctx, B, null, true); // (the way there, where trees hide it)
  { const Z = B.zone, vw = x1 - x0, vh = y1 - y0; if (Z.phase > 0 && !VR) { // the storm's weather lens: rain, lightning at the wall, a dark vignette the deeper you are (the storm is weather, not just a line)
    const dEdge = Math.hypot(B.camX - Z.cx, B.camY - Z.cy) - Z.r, dep = clamp(1 + dEdge / 900, 0, 1) * (Z.phase >= 3 ? 1 : 0.75);
    ltStorm(B, dEdge, dep); if (dEdge > -140) {
      if (!B.lgt) B.lgt = { next: B.t + 300, x: 0, y: 0, a: 0, s: -1 }; const L = B.lgt;
      if (B.t >= L.next) { L.next = B.t + Math.max(200, 520 - Z.phase * 60 + Math.random() * 300); L.a = 1; L.s = B.t; const ang = Math.random() * 6.2832, rr = Z.r + Math.random() * 500; L.x = Z.cx + Math.cos(ang) * rr; L.y = Z.cy + Math.sin(ang) * rr; }
      L.a = L.s >= 0 ? Math.pow(0.9, B.t - L.s) : 0; /* (since 1.99.0 by the clock: it had faded a tenth a frame drawn, faster on a 144 Hz screen) */ if (L.a > 0.02 && !RMQ.matches) { ctx.fillStyle = 'rgba(235,240,255,' + (L.a * 0.2 * dep).toFixed(3) + ')'; ctx.fillRect(x0 - 100, y0 - 100, vw + 200, vh + 200);
        if (L.a > 0.55) { if (L.jt !== B.t) { L.jt = B.t; L.j = [0, 1, 2, 3, 4, 5].map(function () { return (Math.random() - 0.5) * 38; }); } ltBolt(L); } } } // (since 1.107.0) the bolt's kinks change once a game tick, so it holds still while the match waits
    const gr = ctx.createRadialGradient(B.camX, B.camY, Math.min(vw, vh) * 0.3, B.camX, B.camY, Math.max(vw, vh) * 0.75);
    gr.addColorStop(0, 'rgba(10,6,24,0)'); gr.addColorStop(1, 'rgba(10,6,24,' + (0.45 * dep).toFixed(3) + ')'); ctx.fillStyle = gr; ctx.fillRect(x0 - 100, y0 - 100, vw + 200, vh + 200); } }
  brDrawSky(B, cx, cy, halfW, halfH, turned ? up : null, turned ? ground : null, 0); brDrawShip(B, SO ? { stk: true, ground: ground, a: SA, rest: B.ca === B.caT, plain: turned ? null : function () { ctx.setTransform(zd, 0, 0, zd, ox, oy); },
    at: function (x, y, h) { const dx = x - cx, dy = y - cy; ctx.setTransform(zd, 0, 0, zd, Math.round((vw / 2 + z * (cs * dx - sn * dy)) * dpr), Math.round((vh * 0.5 + z * (sn * dx + cs * dy - h)) * dpr)); } } : null); // high above everything: people on parachutes, and the airship
  if (B.self.sky === 2) { if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); brDrawSky(B, cx, cy, halfW, halfH, turned ? up : null, turned ? ground : null, 1); } // you, over the airship: it had hidden you for a second or two after the jump (since 1.65.0)
  if (B.birds.length || B.hum.some(function (t) { return t.sky === 3; })) { if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); brDrawAir(B, cx, cy, halfW, halfH, turned ? up : null, turned ? ground : null, turned ? SA : 0); } // sky taxis on the wing (since 1.121.0)
  if (qlUp(B)) { if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); qlAir(B, cx, cy, halfW, halfH, turned ? up : null); } // (since 2.58.0) the trader's balloon
  if (cmUp(B)) { if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy); cmAir(B, cx, cy, halfW, halfH, turned ? up : null, turned ? SA : 0); } // (since 2.32.0) a Champion on their way
  }; safe(over);
  // nameplates and health bars sit above the trees and the storm so they always read. With the camera in close they grow
  // less than the world does (lk): each one is drawn about its own anchor (ax, ay), so it stays where it belongs
  const lk = brLabK(B), lab = function (x, y, ax, ay) { if (turned) up(x, y); else ctx.setTransform(zd, 0, 0, zd, ox, oy); if (lk !== 1) { ctx.translate(ax, ay); ctx.scale(lk, lk); ctx.translate(-ax, -ay); } }, wHide = brWildHide(B, ents, lk, cs, sn); syBegin(B);
  const plates = function () {
  if (!VR && B.fns.length) fnNames(B, lab);
  for (let i = 0; i < ents.length; i++) {
    const e = ents[i]; if (!e.e || e.e === 3 || fmOn(B) || esOn(B)) continue; const t = e.t; if (!t.alive || t.cap || brUnseen(B, t)) continue; // (no labels on one hidden in smoke)
    if (e.e === 2) { // the Pokemon's level and health
      const P = t.poke; if (P.hp <= 0 || (P.act && P.act.k === 'burrow')) continue; if (mgIs(P)) brMgWords(B, t, P, lab);
      if (t.mnt) { brMntTag(B, t, lab); continue; } if (!brPk(P)) continue; if (t.wild) { brWildTag(B, t, function (ax, ay) { lab(P.x, P.y, ax, ay); }, wHide.has(t)); continue; } const by = P.y + 6, pkf = P.hp / P.mhp, BW = 26, bx = P.x - BW / 2 + 6; // under its feet, clear of the trainer's nameplate
      lab(P.x, P.y, P.x, by); if (!t.self) syKeep(B, bx - 32, by - 2, 62, 14, t, 2, syMust(B, t) ? 260 : 0);
      const mL = B.self && !brOwn(t, B.self) && B.self.poke ? B.self.poke.lv : 0, gap = mL ? P.lv - mL : 0, lv = (P.shiny ? '★ ' : '') + (t.self ? String(P.lv) : (gap >= 3 ? '▲' : gap <= -3 && cbOn() ? '▼' : '') + 'Lv ' + P.lv); // (since 1.69.0) a rival's level against yours: red 3 or more above, green 3 or more below. It was a plain white number, and 39 of 105 fights a stand-in walked into were against one 3+ levels up
      const lvW = pxSay(ctx, lv, t.self ? t.of ? DB_C : '#ffd23f' : gap >= 3 ? '#ff7f6e' : gap <= -3 ? '#a6f08a' : '#e4e8ff', bx - 3, by + 5, 2, t.self ? 8 : 9); if (pwHas(P)) pwSign(P, bx - 8 - lvW, by + 2, 0.34);
      ctx.fillStyle = 'rgba(16,22,48,.85)'; ctx.fillRect(bx - 1, by, BW + 2, 5); hpBar(ctx, P, bx, by + 1, BW, 3, cbHp(pkf));
      if (!t.self && t.party.length > 1) for (let k = 0; k < t.party.length; k++) { ctx.fillStyle = 'rgba(10,14,30,.85)'; ctx.fillRect(bx + k * 6 - 1, by + 6, 5, 5); ctx.fillStyle = t.party[k].hp > 0 ? '#ffffff' : '#5a6380'; ctx.fillRect(bx + k * 6, by + (t.party[k].hp > 0 || !cbOn() ? 7 : 8), 3, t.party[k].hp > 0 || !cbOn() ? 3 : 1); } // its party: one pip each, grey once fainted
      if (t.self && P.dmT > 0) pwBar(P, bx, by + 6, BW); if (!pwHas(P)) bdTag(P, bx + (t.self ? 4 : t.party.length > 1 ? t.party.length * 6 + 1 : 0), by + 6);
      if (!t.self && t.meW > B.t) { const k = 1 - (t.meW - B.t) / BR_TWARN, pu = 1 + 0.16 * throb(B.t * 0.55), r = 9 * pu, hy = P.y - 46 * (P.big || 1) - (P.z || 0) - 5 * Math.min(1, k * 5); lab(P.x, P.y, P.x, hy); pxBang(ctx, P.x, hy, r); lab(P.x, P.y, P.x, by); } // about to turn on you: the wild one's red '!'
      if (P.st) { const S0 = STAT[P.st.k]; ctx.fillStyle = S0.c; ctx.fillRect(bx + BW + 3, by - 2, 20, 9); ctx.fillStyle = '#16203a'; ctx.font = '800 7px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(S0.n, bx + BW + 13, by + 5); }
      if (P.conf > 0) { const cx = bx + BW + (P.st ? 25 : 3); ctx.fillStyle = STAT_CNF.c; ctx.fillRect(cx, by - 2, 20, 9); ctx.fillStyle = '#16203a'; ctx.font = '800 7px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(STAT_CNF.n, cx + 10, by + 5); }
      brTagsAt(P, bx + BW + 3 + (P.st ? 22 : 0) + (P.conf > 0 ? 22 : 0), by - 2);
      ctx.textAlign = 'left'; continue;
    }
    if (B.camp) continue; /* (nobody there to tell you from) */ const tr = TRAINER[t.dex] || {}, label = e.self ? (t.sneak && t.alive ? 'YOU · SNEAKING' : 'YOU') : cbName(B, t) + (t.nick || tr.name || 'Rival'), exposed = !(t.poke && t.poke.hp > 0);
    if (turned) up(t.x, t.y); else ctx.setTransform(zd, 0, 0, zd, ox, oy); if (lk !== 1) ctx.scale(lk, lk);
    const lw = pxWide(ctx, label, 9), npW = lw + 26, npH = 14, nx = t.x - npW / 2, rH = t.ride && t.rdH !== undefined ? t.rdH : 0, ny = t.y - 52 - rH; // (rH: as high as it sits on a ride just now)
    lab(t.x, t.y, t.x, ny + npH + 2); const off = e.self ? syMine(B, nx, ny, npW, 22) : syKeep(B, nx, ny, npW, 22, t, 1, syMust(B, t) ? 260 : 64); // (the plate shrinks toward the health bar under it)
    hudRound(ctx, nx, ny, npW, npH, 4); ctx.fillStyle = 'rgba(14,20,40,.85)'; ctx.fill();
    hudRound(ctx, nx, ny, npW, 2, 4); ctx.fillStyle = !e.self && brOwn(t, B.self) ? BR_MATE : tr.tone || '#ffd23f'; ctx.fill();
    drawPortraitCircle(ctx, t.dex, nx + 7, ny + 7, 5);
    pxSay(ctx, label, e.self ? '#ffd23f' : t.rv ? '#ffb45a' : t.pl ? PL_C : brOwn(t, B.self) ? '#8ff0b0' : t.hum ? (t.tm ? '#ffc58a' : '#8ff0b0') : '#f0f3ff', nx + 15, ny + 11, 0, 9); if (t.champ) cmCrown(B, t, t.x, ny); else if (B.cup && cuLed(B, t)) cuMark(ctx, t.x, ny - 1); else if (t.pl) plHeart(ctx, t.x, ny + 2, 1); // (a person's name in green; in teams your partner's, and other people's in orange)
    const hpf = t.hp / t.mhp, barY = t.y - 36 - rH, BW = 34;
    lab(t.x, t.y, t.x, barY); if (off) ctx.translate(off.x, off.y);
    ctx.fillStyle = 'rgba(16,22,48,.82)'; ctx.fillRect(t.x - BW / 2 - 1, barY - 1, BW + 2, 6);
    hpBar(ctx, t, t.x - BW / 2, barY, BW, 4, exposed ? (hpf > 0.35 ? '#ff7a5a' : '#f05040') : cbHp(hpf));
    if (e.self && t.pcT > 0) { lab(t.x, t.y, t.x, t.y); ctx.strokeStyle = '#ff8ab0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y - 16, 22, -1.5708, -1.5708 + 6.2832 * t.pcT / BR_PC_T); ctx.stroke(); }
  }
  }; if (!PH || PH.o.names) safe(plates);
  if (!PH) safe(function () { // words over the people in charge, doorways, tags, damage numbers
  if (VR && VR.gy && VR.gy.st !== 'shut') gyWords(B, VR.gy, lab); rkWords(B, VR, lab); foWords(B, VR, lab); cmWords(B, lab); if (B.pr) prWords(B, VR, lab); if (B.camp) cpWords(B, lab); if (B.lg) jnWords(B, lab); if (B.du) duWords(B, lab); if (B.gho && !VR) ghWords(B, lab); if (VR && VR.mt) mtWords(B, VR.mt, lab); else { B.mtTag = null; if (!VR && !syCalm(B)) qlWords(B, lab); } if (B.badge) { lab(me.x, me.y, me.x, me.y - 84); gyPop(B); } if (B.pl && !syCalm(B)) plWords(B, lab); if (B.rvW) rvWords(B, lab); if (B.others) crWords(B, lab); lvWords(B, lab);
  if (turned && B.self && B.self.alive && !B.self.room && !B.self.sky && B.map.rooms) { const s0 = B.self, RS = B.map.rooms; // the camera is turned, so a building can stand in front of its own door: mark each doorway near you, with an arrow the way in
    for (let i = 0; i < RS.length; i++) { const R = cvDoor(RS[i], s0.x, s0.y); if (R.dead || (R.dx - s0.x) * (R.dx - s0.x) + (R.dy - s0.y) * (R.dy - s0.y) > 150 * 150) continue;
      const qx = R.dx, qy = R.dy + 5, bob = RMQ.matches ? 0 : Math.sin(B.t / 9) * 1.5, ux = sn, uy = -cs, vx = -uy, vy = ux; up(qx, qy);
      ctx.beginPath(); ctx.arc(qx, qy, 8, 0, 6.2832); ctx.fillStyle = 'rgba(14,20,40,.8)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      const tx = qx + ux * (4 + bob), ty = qy + uy * (4 + bob), bx = qx - ux * (2 - bob), by = qy - uy * (2 - bob);
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx + vx * 4.5, by + vy * 4.5); ctx.lineTo(bx - vx * 4.5, by - vy * 4.5); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); } }
  if (B.bTr && !VR && !syCalm(B)) beTags(B, lab); else B.beTag = null; if (B.fish && B.ph === 'play' && !fmOn(B) && (B.self.fi || !syCalm(B)) && !(B.bN >= 0 && !B.self.fi)) fiTags(B, lab); // (since 2.23.0) your float, and a shadow you could cast to (since 2.28.0 a berry tree within reach comes first)
  // damage numbers and call-outs
  ctx.textAlign = 'center';
  for (let i = 0; i < B.txt.length; i++) { const f = B.txt[i], yy = f.y - 12; if (!syHear(B, f)) continue; if (turned) up(f.x, f.y, f.h); else ctx.setTransform(zd, 0, 0, zd, ox, oy); if (!/^\d+[▲▼]?$/.test(f.s)) { const o = brTxtOff(B, f, (pxWide(ctx, f.s, f.big ? 15 : 12.5) / 2 + 2) * lk * z); if (o.x || o.y) ctx.translate(o.x / z, o.y / z); } /* (a number stays on whoever was hit) */ if (lk !== 1) { ctx.translate(f.x, yy); ctx.scale(lk, lk); ctx.translate(-f.x, -yy); } (f.ab ? abPop : pxPop)(ctx, f); }
  ctx.globalAlpha = 1; ctx.textAlign = 'left'; if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy);
  }); safe(function () { if (!turned) ctx.setTransform(zd, 0, 0, zd, ox, oy);
  if (VR) { ctx.fillStyle = '#07090f'; ctx.beginPath(); ctx.rect(x0 - 100, y0 - 100, x1 - x0 + 200, y1 - y0 + 200); ctx.rect(VR.x - 28, VR.y - 40, VR.w + 56, VR.h + 56); ctx.fill('evenodd'); }
  });
  if (PH) { phFront(B); return; } // (since 2.61.0: a photo has the world, and what the photo adds to it)
  if (krOn(B)) { krFront(B); return; } // (since 2.93.0) how you were knocked out, once more
  if (esOn(B)) { esFront(B); return; } esVeil(B); thDraw(B); // (since 2.97.0: the ring of a throw) (since 2.96.0) one of yours evolves, seen from close up; the last shake of a ball
  if (!fmOn(B)) vcGrab(B); // (since 2.53.0: a clip of your win has the world, not the buttons)
  // ===== HUD, screen space =====
  { const K = brHudK(); if (K !== brDomK) { brDomK = K; $('battle').style.setProperty('--hk', String(K)); } ctRun(); const I = fmOn(B) ? [0, 0, 0, 0] : brInset(); if (K !== 1 || I[0] + I[1] + I[2] + I[3] > 0) { brKs = [vw, vh, dpr, mouseAim]; brK = K; brEx = Math.round(I[0] * dpr); brEy = Math.round(I[2] * dpr); brOx = brEx / dpr; brOy = brEy / dpr; vw = (vw - brOx - I[1]) / K; vh = (vh - brOy - I[3]) / K; dpr *= K; if (mouseAim) mouseAim = { x: (mouseAim.x - brOx) / K, y: (mouseAim.y - brOy) / K }; } } // (since 1.51.0) the HUD size: the rest is drawn on a screen K times smaller, K times bigger (since 2.46.10: and inside the part of it that no notch covers; the winner's scene fills it all)
  try {
  const hud = function () {
  hudT(); ctx.imageSmoothingEnabled = false; if (fmOn(B)) { fmFront(B); return; } if (B.camp) { cpHud(B); return; } if (B.nr ? nrWait(B) : agWait(B)) { (B.nr ? nrDownDraw : agDraw)(B); rnDrawNote(B); return; }
  if (me.alive && !me.sky && B.ph === 'play' && (!mp || mp.hp <= 0 || me.hp < me.mhp * 0.3)) { const a = (mp && mp.hp > 0 ? 0.34 : 0.5) + throb(B.t * 0.1) * 0.1, g = ctx.createRadialGradient(hudMidX(), hudMidY(), Math.min(vw, vh) * 0.3, hudMidX(), hudMidY(), Math.hypot(vw, vh) * 0.52); g.addColorStop(0, 'rgba(210,24,24,0)'); g.addColorStop(1, 'rgba(210,24,24,' + a.toFixed(3) + ')'); ctx.fillStyle = g; hudAll(); } // exposed or nearly out: the edges glow red
  let aliveN = 0; for (let i = 0; i < B.tr.length; i++) if (B.tr[i].alive) aliveN++;
  const mmW = B.touch ? (vw < 640 ? 104 : 132) : 180, mmX = vw - mmW - 16, mmY = B.touch ? 16 : vh - mmW - 16;
  const touch = B.touch, narrow = vw < 640, hs = narrow || vh < 500 ? 0.8 : 1, alW = narrow ? 118 : 150, stX = narrow ? 16 + alW + 8 : 174, stY = 18, stW = narrow ? Math.min(200, (mmX - 8) / hs - stX) : 200, cardY = 66; // phones: a smaller top-left block; on narrow screens the ALIVE chip is narrower so the storm chip fits beside it, under the minimap's left edge (since 1.59.0: it was stacked, and pushed your card down)
  const nrT = B.du ? duTop(B, touch, narrow) : !!B.nr && nrTop(B, hs, stX, stW, mmX, touch, narrow); hudT(hs); // (since 2.68.0: how the raid stands. Where there is little room it has the place of the two chips)
  const ek = hs * brK, fz = ek < 1 ? Math.min(3, Math.ceil(8 / ek - 0.01) - 8) : 0; // (since 1.63.0) the card's smallest words are bigger where the card is drawn small, so none is under 8 px on a phone (since 1.66.0 the HUD size counts too: a 360 px phone draws it at 0.95, which left them at 7.6 px)
  if (!nrT) { hudRound(ctx, 16, 18, alW, 38, 10); ctx.fillStyle = 'rgba(14,20,40,.78)'; ctx.fill(); }
  if (nrT) B.alN = aliveN; else if (B.nr) pxSay(ctx, 'RAID NIGHT', '#ffd23f', 16 + alW / 2, 43, 1, narrow ? 15 : 18); else { const al = me.tm ? brTeamsIn(B) + (brTeamsIn(B) === 1 ? ' TEAM' : ' TEAMS') : B.lg ? 'FINAL' : B.prac ? 'TRAINING' : B.ex ? 'EXPLORE' : aliveN + ' ALIVE', aW = pxWide(ctx, al, narrow ? 19 : 21); pxSay(ctx, al, '#ffd23f', 16 + (alW - aW) / 2, 44 + (B.t - (B.alT || -99) < 8 && !RMQ.matches ? -2 : 0), 0, narrow ? 19 : 21); if (B.alN !== aliveN) { if (B.alN !== undefined) B.alT = B.t; B.alN = aliveN; } } // (it hops as someone goes out)
  const nud = brHealNudge(B); if (!!(nud && touch) !== brNudgeCls) { brNudgeCls = !!(nud && touch); $('basic').classList.toggle('nudge', brNudgeCls); } // (since 1.49.0) low on HP with a heal in the bag
  // Player card: you, then your Pokemon with its level, health and experience, and your party under it
  const card = function () {
  if (me.alive && B.ph !== 'pick') {
    const tr = TRAINER[me.dex] || {}, hpf = me.hp / me.mhp, X = 16, Y = cardY, hc = brHudC(B), W = Math.round(300 - (narrow && touch ? clamp(388 - (mmX - 4) / hs, 64, 104) : 64) * hc), H = Math.round(120 - 70 * hc); // (hc, since 2.8.0: on a touch screen the card is small while you are under way: see brHudC. On a phone under 380 wide a little smaller still, or the button beside it lies under the small map)
    hudRound(ctx, X, Y, W, H, 12); ctx.fillStyle = 'rgba(14,20,40,.84)'; ctx.fill();
    hudRound(ctx, X, Y, W, 5, 12); ctx.fillStyle = tr.tone || '#ffd23f'; ctx.fill();
    if (hc > 0) { ctx.save(); hudRound(ctx, X, Y, W, H, 12); ctx.clip(); ctx.globalAlpha = Math.abs(hc * 2 - 1); }
    if (hc > 0.5) brCardSm(B, me, mp, X, Y, W, fz); else {
    drawPortraitCircle(ctx, me.dex, X + 24, Y + 26, 15);
    ctx.textAlign = 'left'; ctx.font = '800 13px "Trebuchet MS",system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
    const nm = 'YOU · ' + (tr.name || 'Trainer'); ctx.strokeText(nm, X + 46, Y + 22); ctx.fillStyle = '#ffd23f'; ctx.fillText(nm, X + 46, Y + 22);
    ctx.font = '800 11px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#e4e8ff'; const koS = B.ex ? 'NEW ' + B.ex.n.length : 'KO ' + (me.kills || 0); ctx.fillText(koS, X + W - 12, Y + 22); const koW = ctx.measureText(koS).width; ctx.textAlign = 'left'; mtHud(B, X + W - 20 - koW, Y + 22);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(X + 46, Y + 28, W - 58, 9); hpBar(ctx, me, X + 47, Y + 29, W - 60, 7, mp && mp.hp > 0 ? cbHp(hpf) : '#ff6a4a');
    ctx.font = '700 ' + (8 + fz) + 'px system-ui,sans-serif'; { const t = 'TRAINER ' + Math.ceil(me.hp) + '/' + me.mhp; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.strokeText(t, X + 50, Y + 35.5); ctx.fillStyle = '#ffffff'; ctx.fillText(t, X + 50, Y + 35.5); } // (an outline: white on the green bar was under 2:1, since 1.60.0)
    if (mp) {
      const py = Y + 46, pset = brPk(mp);
      hudRound(ctx, X + 10, py, 52, 64, 9); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
      if (pset) { const a = pset.an.Idle || pset.an.Walk, sc = a ? Math.min(1.6, 50 / Math.max(a.fw, a.fh) * 1.25) : 1.2; ctx.save(); hudRound(ctx, X + 10, py, 52, 64, 9); ctx.clip(); ctx.globalAlpha = mp.hp > 0 ? 1 : 0.4; scDraw(ctx, pset, mp.hp > 0 ? 'Idle' : 'Sleep', B.t, 0, X + 36, py + 34 + pset.foot * sc, sc); ctx.restore(); ctx.globalAlpha = 1; } brShMk(mp, X + 19, py + 9, 4.5); if (mp.m.base) brMgTag(X + 52, py + 9); bdRow(mp, X + 23, py + 53, 1);
      ctx.font = '800 14px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText(mp.m.name, X + 72, py + 14);
      const nw = ctx.measureText(mp.m.name).width; ctx.font = '800 11px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = '#ffd23f'; ctx.fillText('Lv ' + mp.lv, X + 78 + nw, py + 14);
      let tx = X + 72; for (let i = 0; i < mp.m.ty.length; i++) { const ty = mp.m.ty[i], lb = TY[ty].toUpperCase(); ctx.font = '800 ' + (8 + fz) + 'px system-ui,sans-serif'; const w = ctx.measureText(lb).width + 10; hudRound(ctx, tx, py + 19 - fz / 2, w, 11 + fz, 4); ctx.fillStyle = TCOL[ty]; ctx.fill(); ctx.fillStyle = TINK[ty]; ctx.fillText(lb, tx + 5, py + 27.5 + fz / 4); tx += w + 4; } // (since 1.94.0 the type and status tags grow as much as the card's other small words: half as much had left them at 7.2 px on an upright phone)
      if (mp.st) { const S0 = STAT[mp.st.k]; hudRound(ctx, tx, py + 19 - fz / 2, 30, 11 + fz, 4); ctx.fillStyle = S0.c; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.font = '800 ' + (8 + fz) + 'px system-ui,sans-serif'; ctx.fillText(S0.n, tx + 6, py + 27.5 + fz / 4); }
      if (mp.conf > 0) { const cx = tx + (mp.st ? 34 : 0); hudRound(ctx, cx, py + 19 - fz / 2, 30, 11 + fz, 4); ctx.fillStyle = STAT_CNF.c; ctx.fill(); ctx.fillStyle = '#16203a'; ctx.font = '800 ' + (8 + fz) + 'px system-ui,sans-serif'; ctx.fillText(STAT_CNF.n, cx + 6, py + 27.5 + fz / 4); } { const ax = tx + (mp.st ? 34 : 0) + (mp.conf > 0 ? 34 : 0); brTagsAt(mp, ax, py + 19 - fz / 2, 34, 11 + fz, 8 + fz); if (!mp.seed && !brGripped(mp)) abPill(mp, ax, py + 19 - fz / 2, 11 + fz, 8 + fz, X + W - 12 - ax); } /* (since 2.22.0 its ability, where there is room) */
      const pkf = mp.hp / mp.mhp, bw = W - 84;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(X + 72, py + 35, bw, 11); hpBar(ctx, mp, X + 73, py + 36, bw - 2, 9, cbHp(pkf));
      ctx.font = '800 ' + (9 + fz) + 'px system-ui,sans-serif'; const hpT = brHpTxt(B, me, mp);
      ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.strokeText(hpT, X + 77, py + 44, W - 87); ctx.fillStyle = '#ffffff'; ctx.fillText(hpT, X + 77, py + 44, W - 87); // (since 1.68.0 kept inside the card: on a phone the longest ran off it)
      const lo = mp.lv * mp.lv * mp.lv, hi = (mp.lv + 1) * (mp.lv + 1) * (mp.lv + 1), xf = mp.lv >= BR_LVMAX ? 1 : (mp.xp - lo) / (hi - lo);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(X + 72, py + 51, bw, 5); ctx.fillStyle = '#5ab8ff'; ctx.fillRect(X + 73, py + 52, (bw - 2) * clamp(xf, 0, 1), 3);
      ctx.font = '700 ' + (8 + fz) + 'px system-ui,sans-serif'; ctx.fillStyle = '#9fc8ff'; ctx.fillText('EXP', X + 72, py + 64); const fg = touch && fnMay(mp) && mp.hp > 0 ? 66 : 0; if (fg) fnLine(mp, X + W - 12 - 60, py + 58, 60, B.t); /* (since 2.57.0 on a phone: how charged its finisher is) */
      { const n = brNext(mp), e = n.evo && (!n.mv || n.evo[1] <= n.mv[1]) ? n.evo : null; // (since 1.116.0) what the next levels bring, whichever comes first
        if (e || n.mv) { const x = X + 78 + ctx.measureText('EXP').width, boost = (mp.power > 0 ? 1 : 0) + (mp.haste > 0 ? 1 : 0) + (mp.guard > 0 ? 2 : 0), t = e && !e[1] ? 'Evolving now' : (e ? BYDEX[e[0]].name : BRM[n.mv[0]].n) + ' at Lv ' + (e ? e[1] : n.mv[1]); if (boost < 2 && (!fg || (!boost && x + ctx.measureText(t).width < X + W - 14 - fg))) { ctx.fillStyle = e ? '#ffe08a' : '#d5def5'; ctx.fillText(t, x, py + 64); } } }
      if (mp.power > 0 || mp.haste > 0 || mp.guard > 0) { ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23f'; ctx.fillText((mp.power > 0 ? 'ATK↑ ' : '') + (mp.haste > 0 ? 'SPD↑ ' : '') + (mp.guard > 0 ? 'PROTECT' : ''), X + W - 12 - fg, py + 64); ctx.textAlign = 'left'; }
    } }
    if (hc > 0) ctx.restore();
    brUi(B, X * hs, Y * hs, W * hs, H * hs, function () {}); brUiBg(B);
    brPartyHud(B, X, Y + H + 6, W, hs);
    if (nud && !touch) { const lb = nud, a = 0.55 + (RMQ.matches ? 0.3 : Math.sin(B.t * 0.22) * 0.45); ctx.font = '900 11px system-ui,sans-serif'; const tw = ctx.measureText(lb).width, cw = tw + 44, cx = X + W + 8, cy = Y + (nud === 'HEAL YOURSELF' ? 14 : 54); // (on a computer a chip says press R; on a phone the HEAL button pulses)
      hudRound(ctx, cx, cy, cw, 26, 8); ctx.fillStyle = 'rgba(14,40,26,.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(106,224,138,' + a.toFixed(2) + ')'; ctx.lineWidth = 2; ctx.stroke();
      hudRound(ctx, cx + 6, cy + 5, 18, 16, 4); ctx.fillStyle = '#6ae08a'; ctx.fill(); ctx.fillStyle = '#0e1428'; ctx.textAlign = 'center'; ctx.fillText(padOn ? 'B' : kyNm('r'), cx + 15, cy + 17); ctx.textAlign = 'left'; ctx.fillStyle = '#d8ffe4'; ctx.fillText(lb, cx + 30, cy + 17);
      brUi(B, cx * hs, cy * hs, cw * hs, 26 * hs, function () { held.brCmd = 'heal'; }); }
  }
  }; card();
  brUi(B, 16 * hs, 18 * hs, alW * hs, 38 * hs, function () {}); brUiBg(B); brUi(B, stX * hs, stY * hs, stW * hs, 38 * hs, function () {}); brUiBg(B);
  const stZ = B.zone, stormMe = me.alive && !me.sky && B.ph === 'play' && !B.won && stZ.phase > 0 && Math.hypot(stZ.cx - (islX(me)), stZ.cy - (islY(me))) > stZ.r, stormTop = stormMe && touch && narrow && (cardY + 176 - 110 * (B.hc || 0) + brPtyH(B, hs)) * hs + 34 > vh * 0.5 - 78; // you are in the storm (since 1.69.0); stormTop: a short phone, where the storm warning would sit on your name, so the storm chip says it
  // Storm timer chip, beside the ALIVE chip (under it on narrow screens)
  if (!nrT) { const Z = B.zone, sec = Math.max(0, Math.ceil(Z.left / 60)), closing = Z.state === 'shrink' || Z.state === 'over';
    const label = stormTop && Math.floor(B.t / 80) % 2 === 0 ? (Z.state === 'done' || (Z.state === 'over' && Z.r < 30) ? 'NO SAFE ZONE!' : 'IN THE STORM!') : brStormLabel(B); // (a short phone: by turns with the time)
    hudRound(ctx, stX, stY, stW, 38, 10); ctx.fillStyle = stormTop ? 'rgba(140,28,104,.92)' : closing ? 'rgba(62,18,80,.88)' : 'rgba(14,20,40,.78)'; ctx.fill();
    hudRound(ctx, stX, stY, stW, 4, 10); ctx.fillStyle = closing ? '#ec96ff' : '#c98fff'; ctx.fill();
    const lbA = ctx.getTransform(), lbN = pxN(lbA, 15), lbW = pxWide(ctx, label.replace(/\d/g, '0'), 15), lbU = touch && Math.max(lbW, pxWide(ctx, 'STORM 0 IN 0:00', 15)) * (lbN + 1) / lbN <= stW - 12 ? lbN + 1 : lbN; // (since 2.46.9 in the middle, and on a phone a step bigger where there is room: the letters come out small there. By the width of zeros, or it would twitch every second, and by the usual line, so that it stays one size through the match)
    if (lbW <= stW - 18) pxSay(ctx, label, closing ? '#f3d0ff' : '#f0f3ff', stX + (stW - lbW * lbU / lbN) / 2, stY + 21 + 3.5 * lbU / lbA.a, 0, 15, lbU - lbN); else { ctx.font = '800 14px "Trebuchet MS",system-ui,sans-serif'; if (ctx.measureText(label).width > stW - 20) ctx.font = '800 12px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText(label, stX + 12, stY + 24); ctx.fillStyle = closing ? '#f3d0ff' : '#f0f3ff'; ctx.fillText(label, stX + 12, stY + 24); }
  }
  hudT();
  if (!(stormMe && touch) && B.ph === 'play') glHud(B, 16, (B.hudBt - brOy) / (hs * brK) + 7, 300, hs, fz); if (B.pr) prHud(B, touch, narrow); glMark(B, touch); // the goal, under your party; in the storm a phone's own warning says it
  // Kill feed with portraits: top right on desktop; on phones beside or under the minimap, or under the card when narrow
  ctx.textAlign = 'left'; syTurn(B);
  const turnRow = st.stk && !B.vr; // (the stacked view's compass and turn buttons go by the map)
  const land = touch && !narrow && vh < 500, fX = !touch ? vw - 316 : narrow ? 16 : land ? 316 * hs + 12 + 62 * hs * (1 - (B.hc || 0)) : vw - 316, fW = Math.min(300, vw - 32, land ? mmX - 12 - fX : 300), fN = syRows(B, land ? (stormMe ? 1 : 2) : touch ? 2 : 3), fY = !touch ? 24 : narrow ? (cardY + 136 - 70 * (B.hc || 0) + brPtyH(B, hs) + (me.alive && !me.sky && ((B.ph === 'play' && !B.won) || me.ride || me.party.some(function (p) { return brRideKind(p) && p.hp > 0; })) ? 40 * (1 - (B.hc || 0)) : 0)) * hs : land ? 62 : mmW + 32 + (turnRow && touch ? 48 : 0); /* (under the RIDE button when there is one; under the turn buttons) */
  const feedLn = function (f, w) { // a line that does not fit even in small print is broken in two (since 1.127.0: it had been cut short, so where a raid landed was there, but not its prize)
    if (f.lnW === w) return f.ln; const m = f.msg, room = w - 8 - (f.dex ? 32 : 10), wd = function (l) { return ctx.measureText(l).width; }, fit = function (s, L) { ctx.font = '700 ' + s + 'px "Trebuchet MS",system-ui,sans-serif'; return L.every(function (l) { return wd(l) <= room; }); };
    let L = [m], s = fit(12, L) ? 12 : fit(10, L) ? 10 : 0; if (!s) { let cut = 0, bc = 1e9; for (let i = 1; i < m.length; i++) if (m[i] === ' ') { const c = Math.abs(i - m.length / 2) - ('!.:,'.indexOf(m[i - 1]) >= 0 ? 12 : 0); if (c < bc) { bc = c; cut = i; } }
      if (cut) L = [m.slice(0, cut), m.slice(cut + 1)]; s = fit(12, L) ? 12 : fit(11, L) ? 11 : 10; if (!fit(s, L)) L = L.map(function (l) { if (wd(l) <= room) return l; while (l.length > 4 && wd(l + '…') > room) l = l.slice(0, -1); return l + '…'; }); }
    f.lnW = w; f.ln = { s: s, L: L, h: L.length > 1 ? 39 : 26 }; return f.ln; };
  const feedRows = function (rowX, y0, L, rowW) { let rowY = y0; for (let i = 0; i < L.length; i++) {
    const f = L[i], a = Math.min(1, f.life / 60), N = feedLn(f, rowW), h = N.h; if (i && land && rowY + h > syLow(B)) break; // (not across your name)
    ctx.globalAlpha = a;
    hudRound(ctx, rowX, rowY, rowW, h, 8); ctx.fillStyle = 'rgba(14,20,40,.78)'; ctx.fill(); brCover(B, rowX, rowY, rowW, h);
    if (f.dex) drawPortraitCircle(ctx, f.dex, rowX + 15, rowY + h / 2, 10);
    ctx.font = '700 ' + N.s + 'px "Trebuchet MS",system-ui,sans-serif'; ctx.fillStyle = f.col || '#f0f3ff'; for (let k = 0; k < N.L.length; k++) ctx.fillText(N.L[k], rowX + (f.dex ? 32 : 10), rowY + (k || h > 26 ? 16 : 17) + k * 15); rowY += h + 6; // (since 1.55.0 a tap on the feed goes through to the field: it only tells)
  } ctx.globalAlpha = 1; };
  const feedLow = touch && narrow && me.alive && !me.sky && B.ph === 'play' && !B.won; // a narrow phone on foot: the newest line goes low, over the bag, never across you (drawn after the tips, since 1.55.0)
  B._hy = touch && narrow && me.alive ? fY + 34 : 0; if (!feedLow && !(syTop(B) && syLane(B).hush) && !(rnNote(B) && (narrow || syLane(B).hush))) feedRows(fX, fY, syFeed(B, fN), fW); // (a phone held sideways: the news goes where these lines are, and they come after it)
  let fPick = null, fPri = -1; if (feedLow) { const FL = syFeed(B, 9); for (let i = 0; i < FL.length; i++) { const f = FL[i], p = BR_FPRI[f.col] || 0; if (B.t - f.b <= 150 && p > fPri) { fPri = p; fPick = f; } } if (!fPick) fPick = FL[0] || null; } // one line on a narrow phone: the most important of the last few seconds (a catch, a knockout, the storm), not just the newest
  if (me.alive && !me.sky && B.ph === 'play' && !B.won && !prEndUp(B)) {
    if (touch) brBtns(B); else { brMoveBar(B); fnBar(B); }
    let S = 40, bx, by, cols, rows = 1; const lefty = !!st.left; // the bag: bottom left beside the move bar; on touch between the stick and the buttons, or over the stick on a narrow phone
    if (!touch) { const G = brBarGeo(); rows = 2; bx = 16; if (G.up) { cols = 2; by = vh - 14 - 58 - 20 - 2 * S - 4; } else { cols = Math.max(2, Math.floor((G.x0 - 30 + 4) / (S + 4))); by = vh - 14 - 2 * S - 4; } } /* (since 1.93.0 from where the bar really is; above it on a narrow window) */
    else if (!narrow) { S = 38; const bw0 = vw >= 760 ? 282 : 232, sk = brStickBox(), bt = hudBox(brBtnR), l = lefty ? Math.max(bw0, bt ? bt.r + 12 : 0) : Math.max(160, sk ? sk.r + 24 : 0), r = lefty ? Math.min(vw - 160, sk ? sk.l - 24 : vw) : Math.min(vw - bw0, bt ? bt.l - 12 : vw); cols = Math.max(2, Math.floor((r - l + 4) / (S + 4))); bx = l; by = vh - 14 - S; } // clear of the move buttons, which are wider on big screens
    else { S = BR_NBS; cols = 4; rows = 2; bx = lefty ? vw - 14 - 4 * (S + 4) : 14; by = brBagTop(); } // narrow phones: two rows over the stick (by is the top row)
    { const q = touch ? ctBag() : null; if (q) { bx = q.x; by = q.y; cols = q.n; } } // (since 2.92.0 wherever your own buttons leave room)
    brBagHud(B, bx, by, cols, rows, S);
    if (!touch && !B.prac && !(B.learn && B.learn.length)) { ctx.font = '800 10px system-ui,sans-serif'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,12,24,.8)'; const hint = padOn ? 'B heal · ↑ ball · ↓ item · ← ride · → map · View+A fish · LB/RB switch · View Pokémon · R3 lock on · L3 sneak · Menu pause' + (st.stk && !B.vr ? ' · View+LB/RB turn' : '') : B.du ? kbT('R heal · X item · B bag · Q/E switch · Tab Pokémon · Shift lock on · Esc pause') : kbT('G / middle-click ball · R heal · X item · B bag · N map · Q/E switch · Tab Pokémon · Shift lock on · M ride · F fish · C sneak · Esc pause') + (st.stk && !B.vr ? ' · [ ] turn' : '') + ' · wheel zoom', hp = hint.split(' · '), room = Math.min(syCol(B), fnLeft(B)) - 10 - bx; while (hp.length > 3 && ctx.measureText(hp.join(' · ')).width > room) hp.pop(); const hs0 = hp.join(' · '); ctx.strokeText(hs0, bx, by - 8); ctx.fillStyle = 'rgba(228,232,255,.85)'; ctx.fillText(hs0, bx, by - 8); } // (since 1.50.0 the last keys drop off on a narrow window, clear of the minimap; since 1.61.0 the line steps aside while a move card is up, as it ran under the card's edge)
  }
  if (B.fiTag && B.touch) brUiTag(B, B.fiTag, 10, function () { held.brCmd = 'fish'; }); // (since 2.23.0) the word over a shadow you could cast to
  if (B.beTag && B.touch && !B.mgr) brUiTag(B, B.beTag, 10, function () { held.brCmd = 'fish'; }); // (since 2.28.0) and beside a berry tree
  if (B.mtTag && B.touch && !B.mgr) brUiTag(B, B.mtTag, 10, function () { held.brCmd = 'fish'; }); // (since 2.27.0) and the one by a Mart's mat
  if (B.mntTag && B.touch) brUiTag(B, B.mntTag, 8, function () { held.brCmd = 'ride'; }); // (tag: it moves with what it is about, so other words needn't keep clear of it) (since 1.121.0) the name over a ride's head, on a touch screen: tap it to get on
  if (me.sky && B.won) { /* won in the air: the result has the screen */ } else if (me.sky === 3) brHopHud(B, me, touch); else if (me.sky && B.ph !== 'pick' && !agWait(B)) { // on the airship, or on the way down
    if (me.sky === 1) brUi(B, 0, 0, vw, vh, function () { held.dodgeT = 12; });
    const left = brShipLeft(B), msg = me.sky === 1 ? (left <= 3 ? 'JUMPING IN ' + left + '…' : (touch ? 'TAP TO JUMP' : padOn ? 'A TO JUMP' : kbT('SPACE OR CLICK TO JUMP')) + ' · ' + left + 's') : B.wpGo && B.wp && !B.dropTgt ? 'GLIDING TO YOUR WAYPOINT · ' + (padOn ? 'STICK STEERS' : touch ? 'TAP OR STICK STEERS' : kbT('CLICK OR WASD STEERS')) : (padOn ? 'STEER WITH THE LEFT STICK' : touch ? 'TAP WHERE TO LAND · HOLD TO GLIDE ON' : kbT('CLICK WHERE TO LAND (HOLD TO GLIDE ON) OR STEER WITH WASD'));
    let fs = 16; ctx.font = '900 16px "Trebuchet MS",system-ui,sans-serif'; while (fs > 11 && ctx.measureText(msg).width + 40 > vw - 24) ctx.font = '900 ' + (--fs) + 'px "Trebuchet MS",system-ui,sans-serif'; // (fits a phone)
    const lo = me.sky === 1 ? brBelow(B) : null, F1 = ctx.font; let w = ctx.measureText(msg).width + 40, f2 = 12; if (lo) { ctx.font = '700 12px "Trebuchet MS",system-ui,sans-serif'; while (f2 > 9 && ctx.measureText(lo[0]).width + 52 > vw - 24) ctx.font = '700 ' + (--f2) + 'px "Trebuchet MS",system-ui,sans-serif'; w = Math.max(w, ctx.measureText(lo[0]).width + 52); }
    const h = lo ? 58 : 40, x = vw / 2 - w / 2, y = (touch && vw < 640 ? vh - 196 : vh - (touch ? 64 : 84)) + 40 - h; // narrow phones: over the stick, not on it
    if (lo) { hudRound(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(14,20,40,.88)'; ctx.fill(); const tw = ctx.measureText(lo[0]).width, ar = lo[1] ? 9 : 0, tx = vw / 2 - tw / 2 + ar, a = ar ? Math.atan2(lo[1][1], lo[1][0]) + (B.sa || 0) : 0; ctx.fillStyle = '#bfe6ff'; ctx.textAlign = 'left'; ctx.fillText(lo[0], tx, y + 47); if (ar) { ctx.save(); ctx.translate(tx - 12, y + 43); ctx.rotate(a); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 4.5); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.font = F1; } /* (since 2.46.6: what there is to jump down to, and which way) */ else hudRound(ctx, x, y, w, 40, 12); if (!lo) { ctx.fillStyle = 'rgba(14,20,40,.88)'; ctx.fill(); } hudRound(ctx, x, y, w, 4, 12); ctx.fillStyle = '#9fe0ff'; ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(msg, vw / 2, y + 26); ctx.textAlign = 'left'; if (B.rvB) rvCard(B, y - 12);
  }
  // Minimap: the island, the storm, towns (Pokemon Centers in pink), rivals and you
  const mini = function () {
  { const Z = B.zone, mz = B.mmz || (B.mmz = { w: BR_MAP_W, x: BR_MAP_W / 2, y: BR_MAP_H / 2 }); let Wt = BR_MAP_W; // (since 1.63.0) from the third storm on, the map zooms in on the circle, so the last ones aren't a dot
    if (B.ph === 'play' && Z.phase >= 3) { const P0 = brMePos(B), dm = me.alive && !me.sky ? Math.hypot(P0.x - Z.cx, P0.y - Z.cy) : 0; Wt = Math.max(Z.r * 2.6, dm * 2.3 + 300, BR_MAP_W / 5); if (Wt > BR_MAP_W * 0.62) Wt = BR_MAP_W; }
    const zk = RMQ.matches ? 1 : 0.06, tx = Wt >= BR_MAP_W ? BR_MAP_W / 2 : clamp(Z.cx, Wt / 2, BR_MAP_W - Wt / 2), ty = Wt >= BR_MAP_W ? BR_MAP_H / 2 : clamp(Z.cy, Wt / 2, BR_MAP_H - Wt / 2); mz.w += (Wt - mz.w) * zk; mz.x += (tx - mz.x) * zk; mz.y += (ty - mz.y) * zk; if (Math.abs(mz.w - Wt) < 2) mz.w = Wt;
    const X0 = clamp(mz.x - mz.w / 2, 0, BR_MAP_W - mz.w), Y0 = clamp(mz.y - mz.w / 2, 0, BR_MAP_H - mz.w), ks = mmW / mz.w, mX = mmX - X0 * ks, mY = mmY - Y0 * ks; // mX, mY: where the island's corner falls, off the map's edge when zoomed
    if (!B.lg && !B.du) { /* (a region's final match has nothing to look for on a map, nor has a duel) */ hudRound(ctx, mmX - 4, mmY - 4, mmW + 8, mmW + 8, 10); ctx.fillStyle = 'rgba(14,20,40,.85)'; ctx.fill();
    ctx.save();
    ctx.beginPath(); hudRound(ctx, mmX, mmY, mmW, mmW, 6); ctx.clip();
    const CR = !me.sky && cvIn(!me.alive && B.spec ? B.spec : me) ? (!me.alive && B.spec ? B.spec : me).room : null; if (CR) cvMap(B, CR, mmX, mmY, mmW, mmW, touch ? 0.85 : 1); else { /* (since 2.20.0, in a cave: the cave's own) */
    ctx.imageSmoothingEnabled = true; { const q = M.mini.width / BR_MAP_W; ctx.drawImage(M.mini, X0 * q, Y0 * q, mz.w * q, mz.w * q, mmX, mmY, mmW, mmW); } ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(150,52,170,0.45)'; ctx.beginPath(); ctx.rect(mmX, mmY, mmW, mmW); ctx.moveTo(mX + (Z.cx + Z.r) * ks, mY + Z.cy * ks); ctx.arc(mX + Z.cx * ks, mY + Z.cy * ks, Z.r * ks, 0, 6.2832, true); ctx.fill('evenodd');
    ctx.lineWidth = 1.5; ctx.strokeStyle = Z.closing ? '#ec96ff' : 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(mX + Z.cx * ks, mY + Z.cy * ks, Z.r > 0 ? Math.max(2.5, Z.r * ks) : 0, 0, 6.2832); ctx.stroke(); /* (never smaller than a dot you can see) */
    if (Z.closing) { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(mX + Z.tcx * ks, mY + Z.tcy * ks, Z.targetR * ks, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]); }
    const mm = syMap(B); /* (since 2.31.0 only what matters now, unless the setting says everything: null) */ if (!mm) { for (let i = 0; i < M.towns.length; i++) { const T = M.towns[i]; ctx.fillStyle = i === B.town ? '#ffd23f' : 'rgba(255,255,255,.85)'; ctx.fillRect(mX + T.x * ks - 2, mY + T.y * ks - 2, 4, 4); }
    cvMarks(M, mX, mY, ks, touch ? 0.62 : 0.75); }
    for (let i = 0; i < B.centers.length; i++) { const C = B.centers[i]; if (mm && C !== mm.C && C !== mm.g) continue; ctx.fillStyle = '#ff6a9a'; ctx.beginPath(); ctx.arc(mX + C.x * ks + 4, mY + C.y * ks - 4, 2.6, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(mX + C.x * ks + 3, mY + C.y * ks - 4.5, 2, 1); }
    for (let i = 0; i < B.gyms.length; i++) { const G = B.gyms[i]; if (!mm || G === mm.g) gyMark(ctx, G, mX + G.R.dx * ks - 4, mY + G.R.dy * ks - 4, touch ? 2.8 : 3.4); } // (since 2.12.0) the Gyms with a Leader
    for (let i = 0; i < B.marts.length; i++) { const S0 = B.marts[i]; if (!mm || S0 === mm.S || S0 === mm.g) mtMark(B, ctx, S0, mX + S0.R.dx * ks + 4, mY + S0.R.dy * ks - 4, touch ? 2.4 : 3); } // (since 2.27.0) the Marts
    cmMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.4 : 5.2); qlMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.4 : 5.2); // (since 2.32.0) a Champion, and the last trader
    pwMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 3.4 : 4); rkMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.2 : 5); // (since 2.29.0) Team Rocket
    if (B.camX < ISL_W && !mm) { const rw = brKs ? brKs[0] : vw, rh = brKs ? brKs[1] : vh; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; if (B.sa) { const ca = Math.cos(B.sa), sa = Math.sin(B.sa), hx = rw / (2 * z), hy = rh / (2 * z); ctx.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q, i) { const u = q[0] * hx, v = q[1] * hy, X = mX + (B.camX + ca * u + sa * v) * ks, Y = mY + (B.camY - sa * u + ca * v) * ks; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath(); ctx.stroke(); } else ctx.strokeRect(mX + (B.camX - rw / (2 * z)) * ks, mY + (B.camY - rh / (2 * z)) * ks, rw / z * ks, rh / z * ks); } // (turned with the stacked view's camera)
    if (me.alive && !me.sky) { const R2 = 1000 * 1000; if (!mm) { beMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, 1.9, { x: islX(me), y: islY(me) }, 1000); elMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, 2.6, -1); ruMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, 2.8, -1); } ctx.fillStyle = '#ffd23f'; for (let i = 0; i < B.loot.length; i++) { const L = B.loot[i], lx = islX(L), ly = islY(L), mx0 = islX(me), my0 = islY(me); if (!pwIs(L) && (L.sup !== undefined || (!mm && (lx - mx0) * (lx - mx0) + (ly - my0) * (ly - my0) < R2))) { const eg = egIs(L); if (foIs(L)) { foMark(ctx, mX + lx * ks, mY + ly * ks, 3, 0); ctx.fillStyle = '#ffd23f'; continue; } if (eg) ctx.fillStyle = egMark(L); ctx.fillRect(mX + lx * ks - 1, mY + ly * ks - (eg ? 2 : 1), 2, eg ? 3 : 2); if (eg) ctx.fillStyle = '#ffd23f'; } } // (an item ball indoors shows at its door; a supply drop anywhere, since 1.98.0)
      const wx0 = islX(me), wy0 = islY(me); if (!mm) for (let i = 0; i < B.wilds.length; i++) { const w = B.wilds[i], P = w.poke; if (w.alive && !w.raid && !w.roam && !w.ap && (P.x - wx0) * (P.x - wx0) + (P.y - wy0) * (P.y - wy0) < R2) brWildMark(ctx, w, mX + P.x * ks, mY + P.y * ks, 1.7); } if (!mm) for (let i = 0; i < B.mnts.length; i++) { const W = B.mnts[i]; if (!W.who && !W.away && (W.x - wx0) * (W.x - wx0) + (W.y - wy0) * (W.y - wy0) < R2) brMntMark(ctx, mX + W.x * ks, mY + W.y * ks, 2.8, W.taxi); } } // what is worth walking to, near you
    { let left = 0; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive) left++; const every = !me.alive || B.won || left <= 5, kr = abK(me.poke) === 'keen' && me.poke.hp > 0 ? 1600 : 900, mx0 = islX(me), my0 = islY(me); // rivals: the ones near you, a ping where a fight breaks out, and everyone once five or fewer are left
      for (let i = 0; i < B.others.length; i++) { const o = B.others[i]; if (!o.alive || o.sky === 1 || brUnseen(B, o)) continue; const ox = islX(o), oy = islY(o), sx = mX + ox * ks, sy = mY + oy * ks; if (o.rv && B.rvTo) { drawPortraitCircle(ctx, o.dex, sx, sy, touch ? 5.5 : 6.5); continue; } /* (since 2.14.0: your rival, once they are on their way to you) */ if (brOwn(o, me)) { brMateMark(ctx, sx, sy, touch ? 3.4 : 4); if (o.wp) brPin(ctx, mX + o.wp.x * ks, mY + o.wp.y * ks, touch ? 3 : 3.6, BR_MATE); continue; }
        if (!every && o !== B.spec && (ox - mx0) * (ox - mx0) + (oy - my0) * (oy - my0) > kr * kr) { const ft = B.t - (o.fightT || -1e9); if (ft < 180) { ctx.globalAlpha = 1 - ft / 180; ctx.strokeStyle = '#ff7878'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sx, sy, 2 + (ft % 60) / 10, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; } continue; }
        brFoeMark(ctx, sx, sy, o === B.spec ? 3.6 : 3, o === B.spec ? '#9fe0ff' : '#ff5a6a'); } }
    if (B.ship && B.ship.t < B.ship.T) { const S = B.ship; ctx.strokeStyle = 'rgba(159,224,255,.85)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(mX + S.x * ks, mY + S.y * ks); ctx.lineTo(mX + S.x1 * ks, mY + S.y1 * ks); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mX + S.x * ks, mY + S.y * ks, 3.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.arc(mX + S.x * ks, mY + S.y * ks, 3.5, 3.1416, 6.2832); ctx.fill(); }
    if (B.gho) ghMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.4 : 5); apMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.2 : 5); obMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.2 : 5); foMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 3.4 : 4); ieMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 4.4 : 5.2); roMarks(B, ctx, function (x, y) { return [mX + x * ks, mY + y * ks]; }, touch ? 3.8 : 4.6); // (since 2.30.0) the legendary that runs
    if (B.raid && B.raid.alive) { const R = B.raid.poke; brRaidMark(B, mX + R.x * ks, mY + R.y * ks, 6, B.t); } else if (B.nr && !B.won) brRaidMark(B, mX + B.nr.x * ks, mY + B.nr.y * ks, 6, B.t);
    wyMap(B, function (x, y) { return { x: mX + x * ks, y: mY + y * ks }; }, touch ? 1.2 : 1.5); glDot(B, mX, mY, ks); if (B.wp) brPin(ctx, mX + B.wp.x * ks, mY + B.wp.y * ks, touch ? 3.4 : 4); // your waypoint (since 1.49.0)
    if (me.alive && me.sky !== 1) { const sx = mX + (islX(me)) * ks, sy = mY + (islY(me)) * ks, k = (B.t % 50) / 50; ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 - k * 0.85).toFixed(2) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sx, sy, 5 + k * 7, 0, 6.2832); ctx.stroke(); brMeMark(ctx, sx, sy, mmW < 120 ? 4.2 : 5, me); } } // you: a white arrow the way you face, with a ring that grows from it (since 1.59.0 it is not the yellow of the item balls)
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; hudRound(ctx, mmX, mmY, mmW, mmW, 6); ctx.stroke(); wxHud(B, mmX + (touch ? 5 : 3), mmY + (touch ? mmW - 5 : 3), touch ? 27 : 34); brUi(B, mmX - 4, mmY - 4, mmW + 8, mmW + 8, function () { const S0 = BR; if (S0) brMgrOpen(S0, 'map'); }); } // a tap or click opens the big map (since 1.49.0)
    if (turnRow) { const ca = Math.cos(B.sa || 0), sa = Math.sin(B.sa || 0), r = touch ? 15 : 17, row = touch, cx0 = land ? vw - 226 - r * 3 : mmX + mmW / 2, mL = B.lg || B.du ? vw - 4 : mmX, gx = row ? cx0 : mL - r - 12, cY = !row ? mmY + r + 2 : land ? 36 : B.lg || B.du ? 66 + r : mmY + mmW + 16 + r; // the stacked view: which way is north, and the buttons that turn the camera (phones: a row under the map, or in landscape left of the pause button; computers: a column beside the map)
      const btn = function (y, d, lab) { const gx = row ? cx0 + d * (r * 2 + 8) : mL - r - 12; if (row) y = cY; ctx.beginPath(); ctx.arc(gx, y, r, 0, 6.2832); ctx.fillStyle = 'rgba(14,20,40,.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); ctx.translate(gx, y); ctx.strokeStyle = '#eaf2ff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, d > 0 ? -2.6 : -0.54, d > 0 ? 0.54 : 2.6, d < 0); ctx.stroke(); const ex = d > 0 ? r * 0.48 * Math.cos(0.54) : -r * 0.48 * Math.cos(0.54), ey = r * 0.48 * Math.sin(0.54); ctx.fillStyle = '#eaf2ff'; ctx.beginPath(); ctx.moveTo(ex - 4.5, ey - 1); ctx.lineTo(ex + 4.5, ey - 1); ctx.lineTo(ex, ey + 5); ctx.fill(); ctx.restore();
        if (!touch) { const k = padOn ? (d < 0 ? 'View+LB' : 'View+RB') : lab; ctx.font = '900 11px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.strokeText(k, gx - r - 5, y + 4); ctx.fillStyle = '#ffffff'; ctx.fillText(k, gx - r - 5, y + 4); ctx.textAlign = 'left'; } // the key that turns it (a controller's, once one is used): bigger and outlined since 1.62.0
        brUi(B, gx - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8, function () { brTurn(B, d); }); };
      ctx.beginPath(); ctx.arc(gx, cY, r, 0, 6.2832); ctx.fillStyle = 'rgba(14,20,40,.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); // the compass: its needle points north on the turned screen
      ctx.save(); ctx.translate(gx, cY); ctx.rotate(B.sa || 0); ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.moveTo(0, -r * 0.78); ctx.lineTo(4, 0); ctx.lineTo(-4, 0); ctx.fill(); ctx.fillStyle = '#dfe6f5'; ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.lineTo(4, 0); ctx.lineTo(-4, 0); ctx.fill(); ctx.restore();
      ctx.font = '900 9px system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText('N', gx + sa * (r + 7), cY - ca * (r + 7) + 3); ctx.textAlign = 'left';
      brUi(B, gx - r - 4, cY - r - 4, r * 2 + 8, r * 2 + 8, function () { B.caT = Math.round((B.caT || 0) / (Math.PI * 2)) * Math.PI * 2; }); // (tapping the compass turns back to north up)
      btn(cY + r * 2 + 10, -1, '['); btn(cY + r * 4 + 20, 1, ']'); }
  }
  }; mini();
  if (me.alive && !me.sky && B.ph === 'play' && !B.won) { const Z = B.zone, dx = Z.cx - (islX(me)), dy = Z.cy - (islY(me)), d = Math.hypot(dx, dy) || 1; // in the storm: say so, and point the way to the circle
    if (Z.phase > 0 && d > Z.r) { const a = 0.75 + throb(B.t * 0.2) * 0.25, ca = Math.cos(B.sa || 0), sa = Math.sin(B.sa || 0), ux = (ca * dx - sa * dy) / d, uy = (sa * dx + ca * dy) / d, ax = hudMidX() + ux * Math.min(vw, vh) * 0.3, ay = hudMidY() + uy * Math.min(vw, vh) * 0.3, gone = Z.state === 'done' || (Z.state === 'over' && Z.r < 30); // gone: no circle left to reach, so no arrow (since 1.63.0)
      ctx.globalAlpha = a; if (!gone) { ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(uy, ux)); ctx.fillStyle = '#ec96ff'; ctx.strokeStyle = '#16203a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
      const msg = gone ? 'NO SAFE ZONE: LAST ' + (me.tm ? 'TEAM' : 'ONE') + ' STANDING WINS' : "YOU'RE IN THE STORM! GET TO THE CIRCLE"; ctx.font = '900 14px "Trebuchet MS",system-ui,sans-serif'; if (ctx.measureText(msg).width + 28 > vw - 16) ctx.font = '900 12px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; const tw = ctx.measureText(msg).width + 28, ty = !touch ? 112 : narrow ? (cardY + 176 + brPtyH(B, hs)) * hs + 24 : vh * 0.3; // (a narrow phone: just under your card, party and RIDE row, not across them; since 1.59.0)
      if (!stormTop && !rnNote(B)) { hudRound(ctx, vw / 2 - tw / 2, ty - 20, tw, 30, 10); ctx.fillStyle = 'rgba(62,18,80,.9)'; ctx.fill(); ctx.fillStyle = '#f3d0ff'; ctx.fillText(msg, vw / 2, ty); } ctx.textAlign = 'left'; ctx.globalAlpha = 1; } } // (a computer: under the town's name while it shows; since 1.69.0)
  if (me.tm && (B.ph === 'play' || B.ph === 'ship')) brTeamHud(B, touch); if (B.nr) nrFind(B, touch); if (B.gho && B.ph === 'play') ghHud(B, touch);
  if (B.wp && me.alive && !B.won && (B.ph === 'play' || B.ph === 'ship')) { const P0 = brMePos(B), W0 = wyWay(B, 150, 1), dx = W0 ? W0.x - me.x : B.wp.x - P0.x, dy = W0 ? W0.y - me.y : B.wp.y - P0.y, d = Math.hypot(dx, dy) || 1; // your waypoint (since 1.49.0): a gold arrow round you, and how far (since 2.87.0 along the way there, and how long that is)
    const ca = Math.cos(B.sa || 0), sa = Math.sin(B.sa || 0), ux = (ca * dx - sa * dy) / d, uy = (sa * dx + ca * dy) / d, rr0 = Math.min(vw, vh) * (touch ? 0.25 : 0.22); let rr = rr0, ax = 0, ay = 0;
    const FS = [1, 0.8, 0.6, 1.25, 1.5]; let bf = 1, ba = 1e9; for (let fi = 0; fi < FS.length && ba > 0; fi++) { const a = brUiNear(B, hudMidX() + ux * rr0 * FS[fi], hudMidY() + uy * rr0 * FS[fi]); if (a < ba) { ba = a; bf = FS[fi]; } } // (since 1.50.0) closer in, or further out, where it covers the least of a button
    rr = rr0 * bf; ax = hudMidX() + ux * rr; ay = hudMidY() + uy * rr;
    ctx.globalAlpha = 0.92; ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(uy, ux)); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#16203a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
    const lab = Math.round((wyLen(B) || Math.hypot(B.wp.x - P0.x, B.wp.y - P0.y)) / BR_PX_M) + ' m', ls = ax - uy * 30 > 22 && ax - uy * 30 < vw - 22 ? 1 : -1, lx = ax - uy * 30 * ls, ly = ay + ux * 30 * ls + 4; /* (since 1.69.0 beside the arrow: between it and you it could land on your Pokemon) */ ctx.font = '900 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.lineWidth = 3; ctx.strokeText(lab, lx, ly); ctx.fillStyle = '#ffe08a'; ctx.fillText(lab, lx, ly); ctx.lineJoin = 'miter'; ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
  // The news: a card (Team Rocket, a legendary on the run, a Champion, a medal), or a banner with the name of a town, a win or a raid
  syShow(B, touch); // (since 2.31.0 one at a time, and at one place: see calm.js)
  if (B.fadeT > 0) { ctx.globalAlpha = Math.min(1, B.fadeT / 12); ctx.fillStyle = '#000'; hudAll(); ctx.globalAlpha = 1; B.fadeT -= fDt / TICK; } // through a door
  let tipTop = 0; const low = touch && narrow ? syLnY(B) : 0, lift = low && low < syBagTop() - 1, mid = lift ? 0 : vh * 0.5 + 24; // tipTop: the top of whatever holds the tip spot this frame (the low feed goes over it). low: where these lines end on a phone held upright
  const tdt = B.tipL != null ? Math.max(0, Math.min(6, B.t - B.tipL)) : 0; B.tipL = B.t; // (tips run on game time: they hold while paused or in a menu, and last as long at any frame rate)
  if (B.tips) while (B.tips.length && brTipGone(B, B.tips[0])) { B.tips.shift(); B.tipE = 0; }
  brLcY = -1; if (B.learn && B.learn.length && me.alive && !me.sky && !B.won) { if (!B.mgr) brLearnCard(B, touch, narrow, !!st.left); B.tipE = 0; tipTop = -1; } // a move on offer takes the tip spot (the tip waits)
  else if (B.tips && B.tips.length && me.alive && !me.sky && !B.won && B.uaT > B.t - 100) { } // UNDER ATTACK has the tip spot: the tip waits
  else if (B.tips && B.tips.length && syIs(B, 'tip')) { const k = Math.min(1, ((B.tipE || 0) + tdt) / 330); // tips: one at a time, about five seconds each
    if (k >= 1) { B.tips.shift(); B.tipE = 0; } else { const msg = B.tips[0].m, face = B.tips[0].who, a = Math.max(0, Math.min(1, k * 8, (1 - k) * 6)); ctx.textAlign = 'center';
      const side = touch && !narrow, lefty = !!st.left, bw0 = vw >= 760 ? 282 : 232, pzb = touch && narrow ? brPzBox() : null, rowB = low, pzIn = !!(pzb && pzb.t < rowB && pzb.b > rowB - 64); // pzIn: on a narrow phone the pause button is beside the tips' row (since 1.63.0)
      let lo = !side ? 12 : lefty ? bw0 : 160, hi = !side ? vw - 12 : lefty ? vw - 160 : vw - bw0; let spTop = 0; if (side) { const sp = brSideSpan(lefty); lo = sp.lo; hi = sp.hi; spTop = sp.top; } if (pzIn) { if (pzb.l > vw / 2) hi = Math.min(hi, pzb.l - 8); else lo = Math.max(lo, pzb.r + 8); } if (!touch && mmX - 8 < hi) { const h2 = Math.max(120, Math.min(vw / 2 - 12, syCol(B) - 8 - vw / 2)); lo = vw / 2 - h2; hi = vw / 2 + h2; } const tcx = (lo + hi) / 2, room = hi - lo - 34 - (face ? 26 : 0); /* (since 1.69.0 a computer's tip is centred clear of the minimap) */ // landscape touch: between the stick and the buttons
      let fs = 13, lines = [msg]; ctx.font = '800 13px "Trebuchet MS",system-ui,sans-serif'; while (fs > 10 && ctx.measureText(msg).width > room) { fs--; ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; } // too long for a phone: smaller, then two lines
      if (ctx.measureText(msg).width > room) { let cut = -1; for (let i = 0; i < msg.length; i++) if (msg[i] === ' ' && (cut < 0 || Math.abs(i - msg.length / 2) < Math.abs(cut - msg.length / 2))) cut = i; if (cut > 0) lines = [msg.slice(0, cut), msg.slice(cut + 1)]; }
      if (lines.length > 1) { const wd = function () { let w = 0; for (let i = 0; i < lines.length; i++) w = Math.max(w, ctx.measureText(lines[i]).width); return w; }; while (fs > 9 && wd() > room) { fs--; ctx.font = '800 ' + fs + 'px "Trebuchet MS",system-ui,sans-serif'; } for (let i = 0; i < lines.length; i++) { let l = lines[i]; if (ctx.measureText(l).width > room) { while (l.length > 4 && ctx.measureText(l + '…').width > room) l = l.slice(0, -1); lines[i] = l + '…'; } } } // (since 1.69.0 two lines that still run over: smaller, then cut, not out of the box)
      let mw = 0; for (let i = 0; i < lines.length; i++) mw = Math.max(mw, ctx.measureText(lines[i]).width); const lh = fs + 4, th = 12 + lines.length * lh, tw = Math.min(hi - lo, mw + 34 + (face ? 26 : 0));
      const ty = !touch ? vh - 146 - Math.max(0, th - 29) : narrow ? rowB - th : Math.min(spTop || 1e9, vh - 14 - 38 - 10) - th, tx = tcx - tw / 2; tipTop = ty; // (touch: just over the bag, clear of the card and the feed)
      if (feedLow && fPri >= 1 && B.t - fPick.b < 150 && (lift || ty - 32 < mid)) { ctx.textAlign = 'left'; const w = Math.min(fW, hi - lo); feedRows(Math.round(tcx - w / 2), ty + th - feedLn(fPick, w).h, [fPick], w); tipTop = -1; } else { const Q = B.tips[0], on = Q.stay && Q.on(); B.tipE = on ? Math.min(150, (B.tipE || 0) + tdt) : Math.max(Q.stay ? 280 : 0, B.tipE || 0) + tdt; /* (since 2.90.0 one that stays as long as what it is about is there: a riddle) */ ctx.globalAlpha = a; // (no room for the feed over the tip on this phone: news that matters takes the tip's spot for a moment, and the tip waits)
      brCover(B, tx, ty, tw, th); hudRound(ctx, tx, ty, tw, th, 10); ctx.fillStyle = 'rgba(14,20,40,.9)'; ctx.fill(); hudRound(ctx, tx, ty, 4, th, 2); ctx.fillStyle = '#9fe0ff'; ctx.fill(); ctx.fillStyle = '#e8f4ff';
      for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], tcx + (face ? 13 : 0), ty + 6 + fs + i * lh); if (face) drawPortraitCircle(ctx, face, tx + 21, ty + th / 2, 12); ctx.textAlign = 'left'; ctx.globalAlpha = 1; } } }
  const solo = lift && tipTop > 0; // (up there, there is room for one of them)
  if (B.uaT > B.t - 100 && me.alive && !me.sky && !B.won) { // UNDER ATTACK: a red banner just over the move bar, and a red chevron by you pointing where the hit came from
    const age = B.t - B.uaT, a = Math.min(1, (100 - age) / 25), pu = 0.75 + 0.25 * throb((B.t - (B.ua0 || 0)) * 0.35), exposed = !(mp && mp.hp > 0);
    const msg = !exposed ? 'UNDER ATTACK!' : me.sendT > 0 ? 'UNDER ATTACK! NEXT POKÉMON COMING' : me.party.some(function (p) { return p.hp > 0; }) || brPenBest(me) ? 'UNDER ATTACK! SEND A POKÉMON OUT' : brHas(me, 'revive') || brHas(me, 'maxrev') ? 'UNDER ATTACK! USE A REVIVE' : 'UNDER ATTACK! NO POKÉMON CAN FIGHT', by0 = !touch ? vh - 146 : narrow ? (lift ? low - 26 : vh - 274) : vh - 86, byL = brLcY >= 0 && by0 + 26 > brLcY ? brLcY - 27 : by0; // (in the tip's spot: clear of the move bar, the card and the buttons; since 1.69.0 over a move card, not on its buttons)
    const sd = touch && !narrow, bq = vw >= 760 ? 282 : 232, pzb = touch && narrow ? brPzBox() : null; let by = byL, lo = !sd ? 12 : st.left ? bq : 160, hi = !sd ? vw - 12 : st.left ? vw - 160 : vw - bq; if (sd) { const sp = brSideSpan(!!st.left); lo = sp.lo; hi = sp.hi; if (sp.top) by = Math.min(by, sp.top - 26); } if (pzb && pzb.t < by + 24 && pzb.b > by) { if (pzb.l > vw / 2) hi = Math.min(hi, pzb.l - 8); else lo = Math.max(lo, pzb.r + 8); } // (since 1.69.0) between the stick and the buttons, and clear of the pause button, as the tips are
    let bf = 13; ctx.font = '900 13px "Trebuchet MS",system-ui,sans-serif'; while (bf > 10 && ctx.measureText(msg).width + 30 > hi - lo) ctx.font = '900 ' + (--bf) + 'px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; const bw = Math.min(hi - lo, ctx.measureText(msg).width + 30); let bcx = (lo + hi) / 2; if (by < vh / 2 + 8 && by + 24 > vh / 2 - 66 && bcx - bw / 2 < vw / 2 + 36 && bcx + bw / 2 > vw / 2 - 36) { if (hi - vw / 2 - 36 >= bw) bcx = hi - bw / 2; } /* (since 1.69.0 off to your right, if it would cross you and there is room: not the left, where your card and party are) */
    ctx.globalAlpha = a; brCover(B, bcx - bw / 2, by, bw, 24); hudRound(ctx, bcx - bw / 2, by, bw, 24, 8); ctx.fillStyle = 'rgba(' + Math.round(150 + 70 * pu) + ',28,36,.92)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,220,' + (0.5 + 0.4 * pu).toFixed(2) + ')'; ctx.stroke();
    ctx.fillStyle = '#fff4f0'; ctx.fillText(msg, bcx, by + 17, bw - 12);
    const z = B.zoom / brK, cs = Math.cos(B.sa || 0), sn = Math.sin(B.sa || 0), dx = me.x - B.camX, dy = me.y - 14 - B.camY, px = hudMidX() + z * (cs * dx - sn * dy), py = hudMidY() + z * (sn * dx + cs * dy); // (z over brK: world to HUD pixels)
    const ex = B.uaX - me.x, ey = B.uaY - me.y; if (ex * ex + ey * ey > 400) { const an = Math.atan2(ey, ex) + (B.sa || 0), R = 34 + 14 * z, cx2 = px + Math.cos(an) * R, cy2 = py + Math.sin(an) * R;
      ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(an); ctx.globalAlpha = a * (0.6 + 0.4 * pu); ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = 'rgba(40,6,10,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -10); ctx.lineTo(-2, 0); ctx.lineTo(-6, 10); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = 1; ctx.textAlign = 'left'; if (tipTop >= 0) tipTop = tipTop ? Math.min(tipTop, by) : by; }
  if (feedLow && fPick && tipTop >= 0 && !solo) { const y = (tipTop || low) - 32; if (y >= mid) { tipTop = y; const pzb = touch && narrow ? brPzBox() : null; let l = 12, r = vw - 12; if (pzb && pzb.t < y + 26 && pzb.b > y - 15) { if (pzb.l > vw / 2) r = pzb.l - 8; else l = pzb.r + 8; } const w = Math.min(fW, r - l); feedRows(Math.round(Math.max(l, Math.min(r - w, (vw - w) / 2))), y + 26 - feedLn(fPick, w).h, [fPick], w); } } // (not with a learn card up, nor where it would reach you)
  if (low) syOf(B).lnH = tipTop > 0 ? low - tipTop : 0;
  if (B.du) { duThree(B); duFoot(B); if (B.bt) btOver(B, touch, narrow); } if (B.ph === 'pick') (B.du ? duVs : brDrawPick)(B); if (RN) rnDrawNote(B);
  // results: when you are out (unless you are spectating) and when the match is decided
  { const aW = B.won ? clamp((B.t - (B.fm ? B.fm.t + B.fm.end : B.wonT + 45)) / 15, 0, 1) : 0, aO = !me.alive && !B.specOn ? RN && RN.over ? 1 : clamp((B.t - B.outT - 75) / 18, 0, 1) : 0, aR = Math.max(aW, aO); // (out: after the camera has pulled back. Whichever fade is further on: before 1.63.0 a rival winning while your card was up faded it out and in again)
    if (aR > 0) { ctx.globalAlpha = aR; if (RN && cuShow(B)) cuDraw(B); else if (B.nr && B.won) nrRes(B); else if (B.du && B.won) duRes(B); else if (RN && RN.wa) waCard(B); else if (B.lg) jnRes(B); else brDrawRes(B); ctx.globalAlpha = 1; } else if (!me.alive && B.specOn && !B.du) brSpecChip(B); }
  if (RN && RN.over && me.alive && !B.won) rnDrawOver(B); if (B.pr) prCard(B);
  if (B.mgr) { brDrawMgr(B, touch, narrow); if (B.mgr && B.learn && B.learn.length) brLearnCard(B, touch, narrow, !!st.left); } // the Pokemon screen, with a move card (from a TM used there) over it
  }; hud();
  } finally { if (brKs) { vw = brKs[0]; vh = brKs[1]; dpr = brKs[2]; mouseAim = brKs[3]; brKs = null; } brK = 1; brOx = brOy = brEx = brEy = 0; } // the real screen again
}

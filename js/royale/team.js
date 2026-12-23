'use strict';
// Royale: teams of two: who is with whom, a team's place, what partners share, and a rival who plays beside someone.
// ===== TEAMS OF TWO (since 2.7.0) =====
// With the rule 'team' everyone in the match is in a pair: seats 0 and 1 are team 1, seats 2 and 3 team 2, and so on (t.tm; 0 in a
// match where everyone is alone). People have the first seats, so friends are paired in the order of the room's list, and whoever is
// left over gets a rival beside them. Nothing you do can hurt your partner: whatever looks for someone to hit asks brOwn first. The
// last team with someone standing wins, both of them, whoever was still in it.
function brOwn(a, b) { return a === b || (a.tm > 0 && a.tm === b.tm); } // itself, or its partner
function brMate(B, t) { return t.tm > 0 ? B.nt[t.ni ^ 1] || null : null; } // its partner
function brSeats(rule, foes, people) { const n = Math.max(foes + 1, people); return rule.team ? Math.max(4, n + n % 2) : n; } // how many are in the match (in teams: an even number, two teams at least)
function brTeamsIn(B) { let n = 0, at = 0; for (let i = 0; i < B.nt.length; i++) { const t = B.nt[i]; if (t.alive && t.tm !== at) { at = t.tm; n++; } } return n; } // how many teams still have someone standing (partners sit side by side)
function brTeamNm(B, t) { const m = brMate(B, t), s = B.self; return m ? (t === s ? 'You' : m === s ? 'You' : brName(t)) + ' and ' + (t === s ? brName(m) : m === s ? brName(t) : brName(m)) : brName(t); } // 'You and Ben', 'Hiker and Lass'
function brTeamK(B, t) { const m = brMate(B, t); return (t.kills || 0) + (m ? m.kills || 0 : 0); }
function brTeamPlc(B, t) { // the place of t's team, if it were out now: one after every other team still in it (of those that go out on the same tick, the one with more KOs is ahead)
  let n = 1; const k = brTeamK(B, t); for (let i = 0; i < B.nt.length; i += 2) { const a = B.nt[i], b = B.nt[i + 1]; if (a.tm !== t.tm && (a.alive || b.alive || ((a.outAt >= B.t || b.outAt >= B.t) && brTeamK(B, a) > k))) n++; } return n; }
function brPlcNow(B) { if (B.self.tm) return brTeamPlc(B, B.self); let n = 1; for (let i = 0; i < B.others.length; i++) if (B.others[i].alive) n++; return n; } // your place if you were out now
function brTeamOut(B, t) { // t is out (as the machine that decides about places has it). With its partner out too the team's place is settled, for both; until then either can still win it for the other
  const m = brMate(B, t); if (!m || m.alive || B.won) return; const n = brTeamPlc(B, t); [t, m].forEach(function (o) { if (o.self) { if (!B.place || n < B.place) B.place = n; brRecord(B); } else if (RN && RN.host && o.ni < RN.H) { o.plc = n; rnTo(o.ni, ['pl', n]); } }); }
function brTeamSay(B, t) { const s = B.self, m = brMate(B, s); if (t === m && s.alive) B.feed.push({ msg: brName(m) + ' is out. Win it for both of you!', col: '#ff9a5a', life: 300, dex: m.dex }); else if (t === s && m && m.alive) B.feed.push({ msg: brName(m) + ' plays on: you can still win', col: '#8ff0b0', life: 300, dex: m.dex }); }
function brTeamXp(B, t, n) { const m = brMate(B, t); if (m && m.alive && !m.sky && m.poke && (m.room || null) === (t.room || null) && Math.abs(m.x - t.x) < 700 && Math.abs(m.y - t.y) < 700) brXp(B, m, n * 0.5); } // what one of them wins in a fight, a partner close by gets half of as well
function brTeamRec() { const R = st.br.t; return R.n ? (R.w ? R.w + (R.w === 1 ? ' win' : ' wins') : 'best #' + R.best) + ' in ' + R.n + (R.n === 1 ? ' match' : ' matches') : ''; } // your record in teams
function brTeamSpots(B) { // partners begin side by side: the second of a pair lands, or stands, close to where the first does
  if (!B.rule.team) return; const M = B.map, R = Math.random; for (let i = 1; i < B.nt.length; i += 2) { const a = B.nt[i - 1], b = B.nt[i]; if (a.dropX === undefined) continue; const q = islLand(M, R, a.dropX, a.dropY, 110, 40); b.dropX = q ? q.x : a.dropX; b.dropY = q ? q.y : a.dropY; if (a.dropAt !== undefined) b.dropAt = a.dropAt + 14; } }
function brTeamFall(B, t) { const m = brMate(B, t); if (!m || !m.hum || !m.alive) { if (t.dropAt === 1e9) t.dropAt = B.ship.t + 12; return; } if (m.sky === 1) { t.dropAt = 1e9; return; } if (t.dropAt === 1e9) t.dropAt = B.ship.t + 12; if (t.sky === 2) { t.dropX = clamp(m.x + 46, 40, ISL_W - 40); t.dropY = m.y + 10; } } // a rival beside a person jumps when they do, and glides after them
// -- a rival with a partner --
function brMateAt(m) { return m.room ? { x: m.room.dx, y: m.room.dy + 8 } : m; } // where to look for it (indoors: at the door)
function brTeamPass(B, t, m, o) { // is o none of its business? A fight far from its partner, and a wild Pokemon that a person beside it is at (they may want to catch it)
  if (o.wild ? o.foe === t : t.hurtBy && t.hurtBy[brIx(B, o)] > B.t - 300) return false; if (o.wild && !o.raid && m.hum && (o.foe === m || (o.dmg && o.dmg[brIx(B, m)]))) return true;
  const a = brMateAt(m), R = o.wild ? 380 : 620; return (o.x - a.x) * (o.x - a.x) + (o.y - a.y) * (o.y - a.y) > R * R; }
function brTeamFoe(B, m, o) { return !!m.hurtBy && m.hurtBy[brIx(B, o)] > B.t - 240; } // is o fighting its partner?
function brTeamGo(B, t, m, zx, zy, zr) { // back to its partner once it is too far off, and until it is close again (not out of the circle it keeps to)
  const a = brMateAt(m), d2 = (a.x - t.x) * (a.x - t.x) + (a.y - t.y) * (a.y - t.y), far = m.hum ? 190 : 300; if (d2 > far * far) t.mateGo = true; else if (d2 < 95 * 95) t.mateGo = false;
  if (!t.mateGo || (a.x - zx) * (a.x - zx) + (a.y - zy) * (a.y - zy) > zr * zr) return false; t.destX = a.x; t.destY = a.y; t.holdT = 0; t.why = 'mate'; return true; }
// -- what partners show each other --
const BR_MATE = '#6ae08a'; // the colour of your partner, on screen and on the maps
function brMateMark(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.lineWidth = 2.5; c.strokeStyle = 'rgba(8,12,24,.92)'; c.stroke(); c.fillStyle = BR_MATE; c.fill(); c.beginPath(); c.arc(x, y, r * 0.4, 0, 6.2832); c.fillStyle = '#ffffff'; c.fill(); } // on the maps: a green dot with a white middle
function brTeamWp(B) { // your waypoint shows on your partner's maps: it is told of whenever it changes, and every ten seconds, for one whose page was loaded again
  const w = B.wp || null; if (!RN || (w === (B.wpSent || null) && !(w && B.t % 600 === 0))) return; B.wpSent = w; const m = brMate(B, B.self); if (m && m.hum) rnTo(m.ni, w ? ['wp', B.self.ni, Math.round(w.x), Math.round(w.y)] : ['wp', B.self.ni]); }
function rnWp(B, p, a) { // someone's waypoint: for their partner only (a guest's comes by way of the host)
  const t = B.nt[a[1]], m = t && brMate(B, t); if (!m || (RN.host && t.ni !== p.ni)) return; const w = a.length > 3 ? { x: rnN(a[2], 0, ISL_W), y: rnN(a[3], 0, ISL_W) } : null; if (!m.self) { if (RN.host && m.net) rnTo(m.ni, a); return; }
  const o = t.wp, was = !!o && !!w && o.x === w.x && o.y === w.y; t.wp = w; if (w && !was) { B.feed.push({ msg: brName(t) + ' marked a place: see your map', col: '#8ff0b0', life: 220, dex: t.dex }); sfx('lock'); } }
function brTeamHud(B, touch) { // where your partner is while they are off your screen: their face in a ring of their HP, an arrow, the name and how far
  const m = brMate(B, B.self), s = B.self; if (!m || !m.alive || !s.alive || m.sky === 1 || s.sky === 1 || B.won) return; const P0 = brMePos(B), a = brMateAt(m), dx = a.x - P0.x, dy = a.y - P0.y, d = Math.hypot(dx, dy) || 1; if ((m.room || null) === (s.room || null) && brOnScr(B, m.x, m.y - 20, 6)) return;
  const ca = Math.cos(B.sa || 0), sa = Math.sin(B.sa || 0), ux = (ca * dx - sa * dy) / d, uy = (sa * dx + ca * dy) / d, r0 = Math.min(vw, vh) * (touch ? 0.36 : 0.34), FS = [1, 0.86, 0.7, 1.16, 0.56]; let bf = 1, ba = 1e9; for (let i = 0; i < FS.length && ba > 0; i++) { const n = brUiNear(B, vw / 2 + ux * r0 * FS[i], vh / 2 + uy * r0 * FS[i]); if (n < ba) { ba = n; bf = FS[i]; } }
  const x = vw / 2 + ux * r0 * bf, y = vh / 2 + uy * r0 * bf, hp = clamp(m.hp / (m.mhp || 100), 0, 1), P = m.poke, low = !(P && P.hp > 0), pu = low && !RMQ.matches ? 0.6 + 0.4 * throb(B.t * 0.25) : 1; ctx.save(); ctx.translate(x + ux * 24, y + uy * 24); ctx.rotate(Math.atan2(uy, ux)); ctx.fillStyle = BR_MATE; ctx.strokeStyle = '#16203a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-4, -7); ctx.lineTo(-4, 7); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.2832); ctx.fillStyle = 'rgba(14,20,40,.9)'; ctx.fill(); drawPortraitCircle(ctx, m.dex, x, y, 14); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(x, y, 17, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = pu; ctx.strokeStyle = low ? '#ff7a5a' : hpCol(hp); ctx.beginPath(); ctx.arc(x, y, 17, -1.5708, -1.5708 + 6.2832 * Math.max(0.03, hp)); ctx.stroke(); ctx.globalAlpha = 1;
  const nm = brName(m), t = nm + ' · ' + Math.round(d / BR_PX_M) + ' m'; ctx.font = '900 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.lineWidth = 3; const w = ctx.measureText(t).width / 2 + 6, tx = clamp(x, w, vw - w), ty = uy > 0.5 ? y - 24 : y + 32; ctx.strokeText(t, tx, ty); ctx.fillStyle = '#b8ffd0'; ctx.fillText(t, tx, ty); ctx.lineJoin = 'miter'; ctx.textAlign = 'left'; } // (red, and it throbs, when they have no Pokemon standing)

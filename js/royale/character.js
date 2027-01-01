'use strict';
// Royale: rivals with character: what each kind of trainer is like, where they go, what they do, what they say, and what a beaten one leaves behind.
// ===== CHARACTER (since 2.91.0) =====
// Until now a Fisherman and a Hiker differed in their picture and their first Pokémon only. Now there is a line for each of the 26 kinds below: which spots they like (h), what they do that
// nobody else does (k), what a beaten one always has on them (g), and their words. Who they are is settled as the match is set up (t.crK), the same on every machine; what they do is decided
// where the rivals are thought for; their words are only looks: every page picks its own, from what is on its own screen, and nothing here draws one of the match's random numbers for them.
// Nobody who is a person, plays on for one, or is your own rival or a friend has a character: those have their own ways and words.
const CR = { // h: the spots they like; k: their way; g: what a beaten one leaves; s: [as they see you, again, beaten by you, they have beaten you, their Pokémon is worn], x: for their way
  30001: { k: 'eager', g: { potion: 2 }, s: ['Hey! You looked at me, so now we battle!', 'You again! I’ve practised since then!', 'Aw! I’m telling my big brother!', 'I won? I WON! Did anybody see that?', 'Don’t faint now, we’re nearly winning!'] },
  30002: { h: 'meadow', g: { hb17: 1 }, s: ['Your Pokémon is cute. Mine is cuter, and stronger.', 'Careful. I’m nicer than I fight.', 'Fine. Mine is still cuter.', 'Told you. Cute AND strong.', 'Hey! Mind the fur!'] },
  30003: { h: 'woods', g: { hb6: 1 }, s: ['Shh! You’ll scare the Caterpie!', 'Six legs beat two. I’ll show you!', 'Squashed again…', 'Never swat a bug!', 'Its shell is cracking!'] },
  30004: { h: 'caves', k: 'deep', g: { hb5: 1 }, s: ['Ho there! Mind the loose stones!', 'I’ve climbed worse than you!', 'Down I go. Oof, right on my backpack.', 'Ha ha! Solid as a mountain!', 'We’ve hung from thinner ropes than this!'] },
  30005: { h: 'shore', k: 'fish', g: { hb10: 1 }, s: ['The one that got away was THIS big. You’re smaller.', 'You’ve scared off the big one!', 'You caught me. Throw me back?', 'Hook, line and sinker!', 'It’s slipping off the hook!'], x: ['Quiet! They’re about to bite!', 'Not one bite all morning…'] },
  30006: { h: 'woods', g: { super: 1 }, s: ['Hey, this is my camping spot!', 'Nothing like fresh air and a fight!', 'I’ll pack up my tent…', 'A night outdoors makes you tough!', 'It’s raining on my campfire…'] },
  30007: { h: 'meadow', g: { lemon: 1 }, s: ['You’re standing on my blanket!', 'Sandwich? No? Then we battle!', 'There goes my lunch…', 'A fine day for a picnic after all!', 'Somebody pass a Potion!'] },
  30008: { k: 'brave', g: { hb1: 1 }, s: ['Hah! First we bow. Then we fight!', 'I never step back. Not one step!', 'A good fight. I bow to you.', 'A thousand kicks before breakfast. That’s how!', 'We do NOT step back!'] },
  30009: { h: 'shore', g: { fresh: 2 }, s: ['Come on in, the water’s fine!', 'I swam here. What’s your excuse?', 'I’m out of breath… and out of the match.', 'You’re out of your depth!', 'It’s only a cramp!'] },
  30010: { h: 'shore', g: { soda: 2 }, s: ['No running by the water!', 'I’ve raced a Sharpedo. You’re next.', 'Washed up…', 'And that’s how waves are made.', 'We’re taking on water!'] },
  30011: { h: 'town', g: { hb11: 1 }, s: ['Do I look like I lose?', 'Careful with the hair, please.', 'Hmph. At least I lose with style.', 'Beautiful, wasn’t it?', 'Not the face!'] },
  30012: { h: 'town', k: 'gent', g: { ultra: 2 }, s: ['Good day to you. Shall we?', 'We meet again. How delightful.', 'Well fought. My compliments.', 'A pleasure. Truly.', 'How very bracing.'], x: ['Do take your time. I’ll wait.', 'Your next one, please. No hurry.'] },
  30013: { h: 'swamp', g: { hb7: 1 }, s: ['Something is standing right behind you…', 'I knew you’d be back. The candle told me.', 'We’ll meet again… when it’s dark.', 'He he he… It worked!', 'The spirits don’t like that…'] },
  30014: { k: 'old', g: { candy: 1 }, s: ['I’ve forgotten more battles than you’ve fought.', 'Back already? Good. Good.', 'I have nothing left to teach you.', 'Patience, child. Patience.', 'Ho! That one I felt.'] },
  30015: { k: 'old', g: { candy: 1 }, s: ['Let’s see if you’ve done your homework.', 'Stand up straight. Now fight.', 'Splendid! I was just like you once.', 'Old, yes. Slow, no.', 'Well, well. You do have a punch.'] },
  30016: { k: 'sense', g: { hb13: 1 }, s: ['I saw you coming. Yesterday.', 'Sneak all you like. I can hear you think.', 'I did NOT see that coming…', 'Just as I foresaw.', 'This wasn’t in my vision!'] },
  30017: { h: 'shore', k: 'fish', g: { water: 1 }, s: ['Ahoy! All hands on deck!', 'I’ve seen storms bigger than you!', 'Man overboard!', 'Smooth sailing!', 'We’re leaking! Bail, bail!'], x: ['Something for the ship’s cook…', 'The sea takes, the sea gives.'] },
  30018: { h: 'town', k: 'rich', g: { ultra: 1, full: 1 }, s: ['Do you know who my father is?', 'I could buy this whole island, you know.', 'You’ll hear from my butler!', 'Money well spent.', 'Careful! That one was expensive!'], x: ['Wait, wait! # if you let me go!', 'A deal’s a deal. Keep the change!', 'Hey! We had a DEAL!'] },
  30019: { h: 'town', k: 'fan', g: { sitrus: 1 }, s: ['Want to see pictures of my Pokémon? I have 400!', 'Nobody loves their Pokémon like I do!', 'You did your best, sweetie. Come here.', 'Who’s a clever one? You are!', 'Hang on, my darling!'] },
  30020: { h: 'town', k: 'fan', g: { thunder: 1 }, s: ['I knitted it a scarf. Look, look!', 'We do everything together. Battles too!', 'There, there. Let’s go home.', 'That’s my baby!', 'Oh no, don’t hurt it!'] },
  30021: { h: 'caves', k: 'dig', g: { hb4: 1 }, s: ['Don’t step there! That’s 3,000 years old!', 'You’re in the way of science!', 'I’ll be a ruin myself one day…', 'One for the history books!', 'It’s crumbling!'] },
  30022: { h: 'town', k: 'swot', s: ['Quick: what beats Water? Too slow!', 'I’ve read the book on this. Twice.', 'That wasn’t in the book…', 'Full marks for me!', 'I need to look this one up!'] },
  30023: { h: 'woods', k: 'smoke', g: { hb3: 1 }, s: ['You can SEE me? Impossible!', 'Silent as a shadow! …Oops.', 'A ninja knows when to go.', 'You never saw me coming.', 'My next trick is my best one…'], x: ['Now you see me…'] },
  30024: { h: 'shore', g: { fresh: 1, soda: 1 }, s: ['Splash fight! No, wait. REAL fight!', 'Have you seen my bucket?', 'I want an ice cream now…', 'Nobody beats my sandcastle!', 'Hey! No fair!'] },
  30025: { k: 'see', g: { hb0: 1 }, s: ['Hold still, I’m painting you!', 'This picture needs more red.', 'My masterpiece…', 'And now I sign it.', 'You’re smudging it!'] },
  30026: { k: 'see', g: { hb12: 1 }, s: ['Smile! You’re on camera!', 'A little to the left. Perfect.', 'And… cut.', 'We’ll keep that shot!', 'Keep rolling, keep rolling!'], x: ['Hold that pose!', 'What a shot!'] } };
const CR_OFFER = 270, CR_LATE = 75, CR_PAY = 2000, CR_PURSE = 3500, CR_RUN = 200, CR_SMOKE = 3600, CR_GAP = 330, CR_NEAR = 330; // how long a Rich Boy's offer stands, and how late a shot already in the air may still land; what they offer at least; what they have more than others; how long someone runs; between two clouds of smoke; between two bubbles, and from how far they talk to you
function crOf(t) { return t.crK === undefined ? null : CR[t.dex] || null; } // what t is like (null: a person, your rival, a friend)
function crInit(B) { // (brStart, before anyone has a place) who has a character, and what comes of it at once
  if (B.nr || nrIs(B.rule) || B.prac || prIs(B.rule)) return; B.nt.forEach(function (t) { const C = CR[t.dex]; if (!C || t.hum || t.rv || t.pl) return; t.crK = C.k || '';
    if (t.crK === 'old') t.tier = Math.max(2, t.tier); else if (t.crK === 'eager') { t.tier = Math.min(1, t.tier); t.agg = 1; } if (C.h === 'shore') t.swims = true; if (t.tier > 0) t.swims = t.canRide = true; }); }
function crBond(t, h) { return Math.min(3, h + (t.crK === 'fan' ? 1 : 0)); } // (bdStart) a Pokéfan's first partner loves them more than others do
// ----- where they go -----
function crFits(B, h, x, y) { // is (x, y) a spot for someone who likes h?
  const M = B.map, r = rgAt(M, x, y), ter = islTerAt(M, x, y); if (h === 'town') return M.towns.some(function (T) { return Math.hypot(T.x - x, T.y - y) < T.r; });
  if (h === 'shore') { for (let k = 0; k < 8; k++) { const c = Math.cos(k * 0.7854), s = Math.sin(k * 0.7854); if (islTerAt(M, x + c * 90, y + s * 90) <= TT.SHAL || islTerAt(M, x + c * 150, y + s * 150) <= TT.SHAL) return true; } return false; }
  if (h === 'caves') return r === 1 || r === 2 || r === 3 || (M.rooms || []).some(function (R) { return R.cave && !R.sea && R.ways.some(function (w) { return Math.hypot(w.dx - x, w.dy - y) < 420; }); });
  if (h === 'swamp') return r === 4 || r === 10; if (h === 'woods') { if (r === 7 || r === 8 || r === 10) return true; let n = 0; for (let k = 0; k < 8; k++) { const q = islTerAt(M, x + Math.cos(k * 0.7854) * 70, y + Math.sin(k * 0.7854) * 70); if (q === TT.TALL || q === TT.FOREST) n++; } return n >= 2; }
  return h === 'meadow' ? r === 9 || ((ter === TT.GRASS || ter === TT.TALL) && !crFits(B, 'town', x, y)) : true; }
function crSpot(B, t, off2) { // (brShipInit) where they jump: three in four go straight to the kind of place they like, if the airship passes one
  const C = crOf(t); if (!C || !C.h || Math.random() > 0.75) return null; for (let k = 0; k < 60; k++) { const p = islLand(B.map, Math.random, undefined, undefined, undefined, 40); if (p && off2(p) < 900 && crFits(B, C.h, p.x, p.y)) return p; } return null; }
function crRoam(B, t, x, y) { // nowhere to be: a few steps on, for choice to where they like it. null: anywhere will do
  const C = crOf(t); if (!C || !C.h || B.zone.phase > 3 || Math.random() < 0.25) return null; const zr = B.zone.r - 60; for (let k = 0; k < 11; k++) { const p = islLand(B.map, Math.random, x, y, 260 + k * 90, 10); if (p && Math.hypot(p.x - B.zone.cx, p.y - B.zone.cy) < zr && crFits(B, C.h, p.x, p.y)) return p; } return null; }
function crCave(B, t, zx, zy, zr) { // a Hiker or a Ruin Maniac with nothing better to do: which cave do they look into next?
  if ((t.crK !== 'deep' && t.crK !== 'dig') || t.ride || t.crCv > B.t || B.zone.phase > 2 || !(t.poke && t.poke.hp > t.poke.mhp * 0.5) || B.t - (t.pvpT || -1e9) < 300 || B.t - (t.landT || 0) < 600) return null;
  let b = null, bd = 1700; (B.map.rooms || []).forEach(function (R) { if (!R.cave || R.sea || R.dead) return; const W = cvDoor(R, t.x, t.y), d = Math.hypot(W.dx - t.x, W.dy - t.y); if (d < bd && Math.hypot(W.dx - zx, W.dy - zy) < zr - 160) { bd = d; b = R; } }); return b; }
function crShore(B, t, zx, zy, zr) { // a Fisherman or a Sailor: the nearest shadow in the water, and where to stand for it
  if (t.crK !== 'fish' || t.fi || t.ride || t.fiCd > B.t || B.zone.phase > 3 || !B.fish || !(t.poke && t.poke.hp > 0) || B.t - (t.pvpT || -1e9) < 240) return null; if (t.crF && t.crF.T > B.t) return t.crF;
  const f = fiNear(B, t.x, t.y, 1300), q = f && fiShoreBy(B, f, Math.atan2(t.y - f.y, t.x - f.x)); if (!q || Math.hypot(q.x - zx, q.y - zy) > zr - 80) { t.fiCd = B.t + 600; return null; } return { x: q.x, y: q.y, T: B.t + 1800 }; }
function crWant(B, t, near, zx, zy, zr) { t.crG = near ? null : crCave(B, t, zx, zy, zr); t.crF = near && !near.wild ? null : crShore(B, t, zx, zy, zr); } // (now and then) what would they like to do next?
function crWay(B, t, near, zr, dz) { // on the way there. false: it came to nothing
  const F = t.crF; if (F) { t.destX = F.x; t.destY = F.y; t.holdT = 0; t.why = 'fish'; if (Math.hypot(F.x - t.x, F.y - t.y) > 14) return true; t.crF = null; t.fiGo = B.t + 60; t.vx = t.vy = 0; fiWant(B, t, near && near.wild && near.foe !== t ? null : near, zr, dz); return !!t.fi; }
  const R = t.crG; if (!R || R.dead) { t.crG = null; return false; } const W = cvDoor(R, t.x, t.y); t.destX = W.dx; t.destY = W.dy + 6; t.goIn = true; t.goR = R; t.holdT = 0; t.why = 'cave'; return true; }
// ----- what only they do -----
function crTell(B, t, k, a, b) { crSeen(B, t, k, a, b); if (RN && RN.host) rnEmit(['cr', t.ni, k, a, b], t.x, t.y); } // it happens: here, and for everyone who can see it. k: 1 an offer to seat a of b, 2 taken, 3 broken, 4 smoke, 5 waits for seat a
function crNews(B, p, a) { const t = B.nt[a[1]]; if (!t || RN.host) return null; crSeen(B, t, a[2] | 0, a[3] | 0, rnN(a[4], 0, MT_MAX)); return null; }
function crHit(B, t, T) { const H = t.hurtBy; if (H) for (const k in H) if (H[k] > T) return true; return false; } // has anyone hit them since T?
function crHold(B, t, near) { // they do not strike now: in the middle of an offer, on the run, or too polite to go for someone whose Pokémon has just fainted
  if (t.crO || t.crRun > B.t) return true; if (t.crK !== 'gent' || near.wild) return false; const P = near.poke; if (!(P && P.hp > 0) && (near.party || []).some(function (p) { return p.hp > 0; })) { if (near.hum && !(t.crNo > B.t)) { t.crNo = B.t + 1500; crTell(B, t, 5, near.ni, 0); } t.crGT = B.t; } return t.crGT > B.t - 80; }
function crBot(B, t, hasPoke) { // (a rival's step) true: they stand there and wait for your answer
  if (t.room && t.crG) { t.crG = null; t.crCv = B.t + 5400; } const O = t.crO, P = t.poke;
  if (t.crK === 'rich') {
    if (O) { const h = B.nt[O.i]; if (!h || !h.alive || crHit(B, t, O.t + CR_LATE)) { t.crO = null; if (h && h.alive) crTell(B, t, 3, O.i, 0); return false; }
      if (B.t < O.T) { t.vx = t.vy = 0; const dx = h.x - t.x, dy = h.y - t.y; t.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 2 : 6 : dy > 0 ? 0 : 4; return true; }
      t.crO = null; t.crP = B.t; mtPay(B, h, O.n, t.ni); t.cash = Math.max(0, (t.cash || 0) - O.n); (t.mc = t.mc || {})[brIx(B, h)] = [B.t + 1800, B.t + CR_LATE]; t.crRun = B.t + CR_RUN; const a = Math.atan2(t.y - h.y, t.x - h.x), q = t.room ? null : islLand(B.map, Math.random, t.x + Math.cos(a) * 320, t.y + Math.sin(a) * 320, 160, 30); if (q) { t.destX = q.x; t.destY = q.y; t.holdT = 0; } crTell(B, t, 2, O.i, 0); return false; }
    if (t.crP && B.t - t.crP < 1800 && crHit(B, t, t.crP + CR_LATE)) { t.crP = 0; crTell(B, t, 3, 0, 0); } if (t.crU || B.zone.phase > 4 || B.t % 6) return false;
    let n = 0; for (let i = 0; i < t.party.length; i++) if (t.party[i].hp > t.party[i].mhp * 0.35) n++; if (n && t.hp > t.mhp * 0.45) return false; const H = t.hurtBy; if (!H) return false; for (let i = 0; i < B.hum.length; i++) { const h = B.hum[i]; if (!h.alive || brOwn(h, t) || !(H[brIx(B, h)] > B.t - 120) || (h.room || null) !== (t.room || null) || Math.hypot(h.x - t.x, h.y - t.y) > 400) continue;
      t.crU = 1; t.crO = { i: h.ni, t: B.t, T: B.t + CR_OFFER, n: clamp(Math.round((t.cash || 0) / 10) * 10, CR_PAY, 5000) }; if (P) P.cast = null; t.ride = null; crTell(B, t, 1, h.ni, t.crO.n); return true; } return false; }
  if (t.crK === 'smoke' && !(t.crNo > B.t) && !t.room && !t.ride && (!hasPoke || P.hp < P.mhp * 0.45) && B.t - (t.pvpT || -1e9) < 90 && crHit(B, t, B.t - 90)) { t.crNo = B.t + CR_SMOKE; t.crRun = B.t + CR_RUN; if (P) P.cast = null; crTell(B, t, 4, 0, 0); } return false; }
function crLeave(B, t) { // (brElim) beaten: what someone like this always has on them falls with the rest
  const C = crOf(t); if (!C) return; const g = C.g || (C.k === 'swot' ? { ['tm' + (t.ni * 7 + B.seed) % BR_TMS.length]: 1 } : {}); for (const id in g) t.bag[id] = (t.bag[id] || 0) + g[id]; }
// ----- what you see and hear of it -----
function crSt(B) { return B._cr || (B._cr = { w: null, at: -999, met: {}, low: {}, fl: null, flT: 0 }); } // (looks only: made anew when a kept match is opened)
function crSay(B, t, s, T) { const S = crSt(B); S.w = { t: t, s: s, at: B.t, T: T || 70 + Math.round(s.length * 2.4) }; S.at = B.t + S.w.T; } // over their head, for as long as it takes to read
function crTalks(B, t) { return !B.hush && !B.won && B.ph === 'play' && !B.self.sky && !t.sky && (t.room || null) === (B.self.room || null) && brOnScr(B, t.x, t.y, 24); }
function crSeen(B, t, k, a, b) { // one of the things only they do
  const C = CR[t.dex], x = C && C.x, me = B.self; if (!x) return; if (k === 4) { t.smk = B.t + CR_RUN - 40; t.showT = 0; if (t.poke) brGzNew(B, t, BRM[MOVES.indexOf(MBYN.Smokescreen)], t.x, t.y); if (brNear(B, t.x, t.y)) sfx('smoke'); if (crTalks(B, t)) crSay(B, t, x[0]); return; }
  if (k === 1) { t._crS = { at: B.t, T: CR_OFFER }; if (crTalks(B, t)) { crSay(B, t, x[0].replace('#', mtY(b)), CR_OFFER); sfx('alert'); } if (a === me.ni && me.alive) brTip(B, 'Hold your fire for a moment and ' + mtY(b) + ' is yours. Hit them and there is no deal', 2, 'cr' + t.ni, CR_OFFER - 20, function () { return !!t._crS && t.alive; }); return; }
  if (k === 2 || k === 3) { t._crS = null; if (crTalks(B, t)) crSay(B, t, x[k - 1]); return; } if (k === 5 && crTalks(B, t)) crSay(B, t, x[(B.t >> 6) & 1]); }
function crOut(B, t, src) { // (brOutSay) someone is out
  const s = B.self, C = crOf(t), S = crSt(B); t._crS = null; if (src && !t.hum && t !== s && (src === s || brOwn(src, s))) { mlKind(B, 'who', t.dex); if (C && !t.sky) crSay(B, t, C.s[2]); return; }
  if (t === s && src && !src.wild) { const o = src.of || src, D = crOf(o); if (D && o.alive) crSay(B, o, D.s[3], 260); } else if (S.w && S.w.t === t) S.w = null; }
function crTick(B) { // (once a tick) who of those on your screen has something to say?
  if (B.t % 10) return; const s = B.self, S = crSt(B); if (S.at > B.t + 900) S.at = B.t; if (!s.alive || s.sky || B.ph !== 'play' || B.won || B.hush) return; const foe = syFoe(B), calm = syCalm(B); let b = null, bp = 0, bd = CR_NEAR; if (B.t < S.at + CR_GAP) return;
  for (let i = 0; i < B.others.length; i++) { const t = B.others[i], C = crOf(t); if (!C || !t.alive || t.sky || t.ride || (t.tm && t.tm === s.tm) || (t.room || null) !== (s.room || null)) continue; const d = Math.hypot(t.x - s.x, t.y - s.y); if (d > CR_NEAR || !brOnScr(B, t.x, t.y, 30) || brUnseen(B, t)) continue;
    const met = S.met[t.ni], P = t.poke, last = !(P && P.hp > 0) || (P.hp < P.mhp * 0.35 && !t.party.some(function (p) { return p !== P && p.hp > p.mhp * 0.35; })); let p = 0;
    if (foe === t && last && !S.low[t.ni] && t.crK !== 'rich') p = 4; else if (t.crK === 'see' && C.x && foe && foe !== t && S.flT < B.t) p = 3; else if (!met && (!calm || foe === t)) p = t.fi ? 1.5 : 2; else if (met && B.t - met > 5400 && !calm) p = 1; if (p > bp || (p === bp && p && d < bd)) { bp = p; bd = d; b = t; } }
  if (!b) return; const C = crOf(b), n = (b.ni + B.seed) & 1; if (bp === 4) { S.low[b.ni] = 1; crSay(B, b, C.s[4]); return; } if (bp === 3) { S.flT = B.t + 1500; S.fl = { t: b, at: B.t }; crSay(B, b, C.x[n]); sfx('tick'); return; }
  const again = S.met[b.ni]; S.met[b.ni] = B.t; crSay(B, b, b.fi && C.x ? C.x[again ? 1 : 0] : C.s[again ? 1 : 0]); }
function crWords(B, lab) { // over their heads: what they say, the seconds an offer stands, a camera's flash
  const S = B._cr; for (let i = 0; i < B.others.length; i++) { const t = B.others[i], O = t._crS; if (!O || !t.alive) continue; const k = 1 - (B.t - O.at) / O.T; if (k <= 0 || (t.room || null) !== (B.vr || null)) { t._crS = k <= 0 ? null : O; continue; } lab(t.x, t.y, t.x, t.y - 16); crCoin(ctx, t.x + 28, t.y - 20, k, B.t); }
  if (!S) return; if (S.fl) { const f = S.fl, T = B.t - f.at; if (T > 16) S.fl = null; else if (!RMQ.matches && (f.t.room || null) === (B.vr || null)) { lab(f.t.x, f.t.y, f.t.x, f.t.y); crFlash(ctx, f.t.x, f.t.y - 22, T); } }
  const W = S.w; if (!W || W.t.sky) return; const T = B.t - W.at, t = W.t; if (T > W.T || T < 0) { S.w = null; return; } if ((t.room || null) !== (B.vr || null) || (B.rvW && B.t - B.rvW.at < B.rvW.T)) return;
  lab(t.x, t.y, t.x, t.y - 58); gyBub(t.x, t.y - 58, W.s, RMQ.matches ? W.s : W.s.slice(0, Math.ceil(T * 0.9)), clamp(T / 8, 0, 1) * clamp((W.T - T) / 10, 0, 1), undefined, false, t); }
function crCoin(g, x, y, k, T) { // a coin that turns, in a ring that runs out
  g.fillStyle = 'rgba(14,18,36,.85)'; g.beginPath(); g.arc(x, y, 11, 0, 6.2832); g.fill(); g.lineWidth = 2.5; g.strokeStyle = k < 0.3 ? '#ff9a5a' : '#ffe08a'; g.beginPath(); g.arc(x, y, 11, -1.5708, -1.5708 + 6.2832 * k); g.stroke(); mtCoin(g, x, y, pxSc(1.5), RMQ.matches ? 0 : (T >> 3) & 3); }
function crFlash(g, x, y, T) { // a star of light where the camera is
  const r = T < 3 ? 8 + T * 7 : Math.max(2, 28 - (T - 3) * 2); g.globalAlpha = T < 4 ? 1 : Math.max(0, 1 - (T - 4) / 12); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const q = i * 1.5708, c = Math.cos(q), s = Math.sin(q); for (let d = 0; d < r; d += 2) { const h = Math.max(1, Math.round((1 - d / r) * 4)); g.fillRect(Math.round(x + c * d - (s ? h / 2 : 1)), Math.round(y + s * d - (c ? h / 2 : 1)), s ? h : 2, c ? h : 2); } } g.globalAlpha = 1; }
mlAdd([{ id: 'whos', g: 3, a: 'faces', c2: '#ffd05c', n: 'Who’s who', v: [5, 13, 26], t: ['Knock out # different kinds of trainer', 'Knock out # different kinds of trainer'], l: 'who', ok: function (v) { return !!CR[v]; } }]);

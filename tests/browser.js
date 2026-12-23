// The game in a real browser, as people use it: with a mouse and keys, with a finger, with a friend, and without a connection.
//
//   node tests/browser.js                      all five, two at a time
//   node tests/browser.js phone                only this one: desk, phone, room, offline, day
//   node tests/browser.js phone --shots out    and a picture of every step in the folder out
//
// It needs Playwright, and says SKIP without it:  npm install --no-save playwright && npx playwright install chromium
// Nothing comes from the internet: server.js gives the game, drawn stand-ins for the Pokémon, and brings rooms together. What fails here fails for players.
'use strict';
const fs = require('fs'), path = require('path'), listen = require('./server.js').listen;
let PW = null; try { PW = require('playwright'); } catch { /* skipped below */ }
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const FLAGS = ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server', '--disable-features=WebRtcHideLocalIpsWithMdns'].concat(process.getuid && process.getuid() === 0 ? ['--no-sandbox'] : []);
const SIZES = { desk: { viewport: { width: 1280, height: 720 } }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, land: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };

async function test(name, shots) {
  const T0 = Date.now(), server = await listen(0), browser = await PW.chromium.launch({ args: FLAGS }), wrong = [], base = 'http://127.0.0.1:' + server.port + '/';
  const T = { server: server, n: 0, ok: function (yes, what) { T.n++; if (!yes) wrong.push(what); return yes; } };
  // a page of its own, with its own storage, as if on another machine
  T.open = async function (size, query, save) {
    const c = await browser.newContext(SIZES[size]), p = await c.newPage(); p.setDefaultTimeout(12000); await c.addInitScript(function (s) { try { if (!localStorage.getItem('islemon-v1')) localStorage.setItem('islemon-v1', JSON.stringify(s)); } catch { /* storage is off */ } }, Object.assign({ snd: false, mus: false }, save));
    p.on('pageerror', function (e) { wrong.push('an error: ' + String(e.stack || e).split('\n').slice(0, 3).join(' | ')); });
    p.on('console', function (m) { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) wrong.push('on the console: ' + m.text().slice(0, 300)); });
    await p.goto(base + '?sc=stand-in/&cry=none/&mv=none/&mfx=none/&sd=none/&peer=127.0.0.1:' + server.port + '/peer' + (query || '')); await T.ready(p); return p;
  };
  T.until = async function (p, what, f, a, secs) { try { await p.waitForFunction(f, a === undefined ? null : a, { timeout: (secs || 40) * 1000, polling: 50 }); T.n++; return true; } catch { throw new Error('waited in vain for: ' + what); } };
  T.ready = function (p) { return T.until(p, 'the start screen', function () { return !document.body.classList.contains('boot'); }); };
  T.shot = async function (p, what) { if (shots) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, name + '_' + what + '.png') }); } };
  // presses something the game draws on its canvas, by a word in what it does
  T.press = async function (p, word, touch) {
    const q = await p.evaluate(function (w) { const u = BR && BR.ui.find(function (e) { return String(e.f).indexOf(w) >= 0; }); return u ? [u.x + u.w / 2, u.y + u.h / 2] : null; }, word); if (!q) throw new Error('nothing on the screen does ' + word);
    if (touch) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1]);
  };
  T.fits = async function (p, what) { // nothing sticks out of the page, and nothing in it is pushed sideways except what scrolls by itself
    const d = await p.evaluate(function () { return [document.documentElement.scrollWidth - innerWidth].concat([].filter.call(document.querySelectorAll('#menu, #menu *'), function (e) { return e.scrollLeft && getComputedStyle(e).overflowX === 'hidden'; }).map(function (e) { return e.id || e.className || e.tagName; })); });
    T.ok(d[0] <= 0, what + ': the page is ' + d[0] + ' px too wide'); T.ok(d.length === 1, what + ': pushed sideways: ' + d.slice(1).join());
  };
  T.film = function (p, name) { return T.until(p, 'the moving picture ' + name, function (n) { const v = document.querySelector('#art video'); return v && v.classList.contains('on') && !v.paused && v.currentTime > 0.2 && FILM.src.split('/').pop() === n; }, name + '.mp4'); }; // the island behind the title moves
  T.match = function (p, n) { return p.evaluate(function (k) { brSeedQ = k; }, n); }; // the next match is this one, so that every run is the same
  // from the choice of a partner to the ground
  T.land = async function (p, touch, map) { // map: jump from the big map, which shows the flight as it goes on
    await T.until(p, 'the choice of a partner', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); await T.shot(p, 'pick'); if (touch) await T.press(p, 'brPickStarter', true); else await p.keyboard.press('1');
    await T.until(p, 'the airship', function () { return BR.ph !== 'pick' && BR.self.party.length === 1 && BR.ship && BR.ship.t > 200 && brOpen(BR.map, BR.self.x, BR.self.y); }); await T.shot(p, 'airship');
    if (map) { const at = function () { return p.evaluate(function () { return [BR.ship.t, BR.ship.x, BR.ship.y, BR.self.sky === 1 && !!BR.mgr && BR.mgr.tab === 'map']; }); }; await T.press(p, "brMgrOpen(S0, 'map')", touch); await T.until(p, 'the map over the airship', function () { return BR.mgr && BR.mgr.tab === 'map'; });
      const a = await at(); await sleep(700); const b = await at(); T.ok(b[3] && b[0] - a[0] > 15 && Math.hypot(b[1] - a[1], b[2] - a[2]) > 40, 'the airship stands still while the map is open: ' + a + ' to ' + b); await T.shot(p, 'airship_map'); if (touch) await T.press(p, 'brMapLive(S0)', true); else await p.keyboard.press('Space'); await T.until(p, 'the map closes with the jump', function () { return !BR.mgr && BR.self.sky !== 1; }); }
    else if (touch) { const v = p.viewportSize(); await p.touchscreen.tap(v.width / 2, v.height * 0.4); } else await p.keyboard.press('Space');
    await T.until(p, 'the jump', function () { return BR.self.sky === 2 || !BR.self.sky; }); await T.until(p, 'the landing', function () { return !BR.self.sky && BR.self.poke; }); await sleep(400);
  };
  const where = function (p) { return p.evaluate(function () { return [BR.self.x, BR.self.y]; }); };
  T.moves = async function (p, how, go) { // the trainer walks, one way or another (a tree or a wall can be in the way)
    let most = 0; for (let k = 0; k < 4 && most < 60; k++) { const a = await where(p); await go(k); const b = await where(p); most = Math.max(most, Math.hypot(a[0] - b[0], a[1] - b[1])); } T.ok(most >= 60, how + ' moves the trainer by only ' + Math.round(most));
  };
  T.pictures = async function (p) { const bad = await p.evaluate(function () { return [].filter.call(document.images, function (i) { return i.src.indexOf(location.origin) === 0 && i.src.indexOf('/none/') < 0 && i.complete && !i.naturalWidth; }).map(function (i) { return i.src; }); }); T.ok(!bad.length, 'pictures that do not show: ' + bad.slice(0, 4).join(' ')); };

  try { await PARTS[name](T); } catch (e) { wrong.push(String(e.message || e).split('\n')[0]); }
  if (server.missing.length) wrong.push('files that are not there: ' + Array.from(new Set(server.missing)).slice(0, 8).join(' '));
  await browser.close().catch(function () { }); server.close();
  console.log((wrong.length ? 'FAIL ' : 'PASS ') + 'browser ' + name + ': ' + T.n + ' checks (' + ((Date.now() - T0) / 1000).toFixed(0) + ' s)'); wrong.slice(0, 8).forEach(function (w) { console.log('     ' + w); }); return !wrong.length;
}

const PARTS = {
  // a computer: the start screen, then a match with keys and mouse
  desk: async function (T) {
    const p = await T.open('desk'), cards = function () { return p.locator('#grid > :not(.hid)').count(); }; await T.film(p, 'isle'); await T.fits(p, 'at 1280'); await T.shot(p, 'start');
    T.ok(await p.evaluate(function () { return document.title === SITE.name; }), 'the title is not the name'); T.ok(await cards() === 410 + 9, 'the field guide shows ' + await cards() + ' Pokémon and regions'); // (409 on the island, and Mew)
    await p.fill('#q', 'charma'); T.ok(await cards() === 2, 'searching for charma finds ' + await cards()); await p.locator('#grid > .card:not(.hid)').first().click(); await T.until(p, "a Pokémon's page", function () { return document.querySelector('#detail.open') && /Charmander/.test(document.getElementById('dbox').textContent); }); await sleep(300); await T.shot(p, 'guide');
    await p.keyboard.press('Escape'); await T.until(p, 'its page closes', function () { return !document.querySelector('.sheet.open'); }); await p.fill('#q', '');
    await p.click('#guide .chip:has-text("Paldea")'); T.ok(await p.locator('#grid > .card:not(.hid)').count() === 25 && await p.locator('#grid > .reg:not(.hid)').count() === 1, 'the region Paldea shows ' + await cards()); await p.click('#guide .chip:has-text("All")');
    for (const b of [['gear', 'settings'], ['helpq', 'how']]) { await p.click('#' + b[0]); await T.until(p, 'the sheet ' + b[1], function (id) { return document.getElementById(id).classList.contains('open'); }, b[1]); await sleep(300); await T.fits(p, b[1]); await T.shot(p, b[1]); await p.keyboard.press('Escape'); await T.until(p, 'it closes', function () { return !document.querySelector('.sheet.open'); }); }
    await T.pictures(p); await T.match(p, 151); await p.click('#brgo'); await T.land(p, false, true); await T.shot(p, 'landed'); T.ok(await p.evaluate(function () { return FILM.v.paused; }), 'the picture on the start screen plays on behind the match');
    await T.moves(p, 'a key', async function (k) { const key = 'dsaw'.charAt(k); await p.keyboard.down(key); await sleep(900); await p.keyboard.up(key); });
    await p.mouse.move(900, 300); await p.mouse.down(); const hit = await p.waitForFunction(function () { return BR.self.poke && BR.self.poke.cds.some(function (c) { return c > 0; }); }, null, { timeout: 10000, polling: 20 }).catch(function () { return null; }); await p.mouse.up(); T.ok(hit, 'a click does not attack'); await T.shot(p, 'attack');
    for (const s of [['b', 'bag'], ['n', 'map'], ['Tab', 'mon']]) { await p.keyboard.press(s[0]); await T.until(p, 'the screen that ' + s[0] + ' opens', function (t) { return BR.mgr && BR.mgr.tab === t; }, s[1]); await sleep(250); await T.shot(p, s[1]); await p.keyboard.press('Escape'); await T.until(p, 'it closes', function () { return !BR.mgr; }); }
    await p.keyboard.press('Escape'); await T.until(p, 'the pause card', function () { return paused; }); const t = await p.evaluate(function () { return BR.t; }); await sleep(400); T.ok(await p.evaluate(function () { return BR.t; }) === t, 'the match goes on while it is paused'); await T.shot(p, 'pause');
    await p.click('#quit'); await p.click('#quit'); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); });
    T.ok(await p.evaluate(function () { return st.br.n === 1 && !document.getElementById('rec').classList.contains('hid'); }), 'the match is not in the record'); await T.film(p, 'isle'); await T.shot(p, 'after');
    await p.emulateMedia({ reducedMotion: 'reduce' }); await T.until(p, 'the picture stands still for who asks for less motion', function () { return FILM.v.paused && getComputedStyle(FILM.v).opacity === '0'; });
  },

  // a phone: every width without a sideways scroll, then a match with a finger, held upright and then sideways
  phone: async function (T) {
    const p = await T.open('phone'); await T.film(p, 'isle-tall'); await T.shot(p, 'start'); for (const w of [320, 360, 390, 430]) { await p.setViewportSize({ width: w, height: 700 }); await sleep(120); await T.fits(p, 'at ' + w); } await p.setViewportSize({ width: 390, height: 844 });
    T.ok(await p.evaluate(function () { const r = document.getElementById('brgo').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; }), 'PLAY is not on the first screen'); await T.pictures(p);
    await p.locator('#grid > :not(.hid)').nth(24).tap(); await T.until(p, "a Pokémon's page", function () { return document.querySelector('#detail.open'); }); await sleep(300); await T.fits(p, "a Pokémon's page"); await T.shot(p, 'guide'); await p.goBack(); await T.until(p, 'Back closes it', function () { return !document.querySelector('.sheet.open'); });
    await T.match(p, 152); await p.tap('#brgo'); await T.land(p, true, true); await T.shot(p, 'landed'); const cdp = await p.context().newCDPSession(p);
    const stick = async function (k) { // a thumb on the stick, pushed one way and held
      const b = await p.locator('#stick').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, d = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], at = function (type, r) { return cdp.send('Input.dispatchTouchEvent', { type: type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + d[0] * r, y: y + d[1] * r, id: 1 }] }); };
      await at('touchStart', 2); await at('touchMove', 20); await at('touchMove', 46); await sleep(900); await at('touchEnd', 0);
    };
    await T.moves(p, 'the stick', stick); await p.tap('#dodge'); T.ok(await p.waitForFunction(function () { return BR.self.rollT > 0; }, null, { timeout: 5000, polling: 10 }).catch(function () { return null; }), 'DODGE does not roll');
    await sleep(600); await p.tap('#m0'); T.ok(await p.waitForFunction(function () { return BR.self.poke && BR.self.poke.cds[0] > 0; }, null, { timeout: 8000, polling: 20 }).catch(function () { return null; }), 'the first move does nothing'); await T.shot(p, 'attack');
    const hid = await p.evaluate(function () { // words where a thumb is: they move to where they can be read
      const B = BR, D = brHudDom(B), z = B.zoom, a = B.sa || 0, bad = []; if (D.length < 3) return 'only ' + D.length + ' controls'; D.forEach(function (q) { const sx = (q.left + q.right) / 2 - vw / 2, sy = q.bottom - vh / 2, c = Math.cos(a), s = Math.sin(a), f = { x: B.camX + (c * sx + s * sy) / z, y: B.camY + (c * sy - s * sx) / z - 64, h: 64, s: '+2 Ultra Ball' };
        const o = brTxtOff(B, f, 50), S = brW2S(B, f.x, f.y + f.h), x = S.x + o.x, y = S.y - 64 * z + o.y; if (x < 50 || x > vw - 50) bad.push('off the edge at ' + Math.round(x)); D.forEach(function (r) { if (x + 50 > r.left && x - 50 < r.right && y > r.top && y - 12 * z < r.bottom) bad.push('behind ' + Math.round(r.left) + ', ' + Math.round(r.top)); }); }); return bad.join(); });
    T.ok(!hid, 'a word is hidden: ' + hid);
    await T.press(p, "'bag'", true); await T.until(p, 'the bag', function () { return BR.mgr && BR.mgr.tab === 'bag'; }); await sleep(250); await T.shot(p, 'bag'); await p.evaluate(function () { brMgrClose(BR); });
    await p.setViewportSize({ width: 844, height: 390 }); await sleep(500); await T.moves(p, 'the stick, held sideways,', stick); await T.shot(p, 'sideways'); await p.setViewportSize({ width: 390, height: 844 }); await sleep(300);
    await p.tap('#pz'); await T.until(p, 'the pause card', function () { return paused; }); await T.shot(p, 'pause'); await p.tap('#quit'); await p.tap('#quit'); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); }); await T.fits(p, 'after a match');
  },

  // today's match and the Pokédex: the day's number, the first try that is kept, what is caught, and that all of it is still there after a reload
  day: async function (T) {
    const p = await T.open('phone', '&sw=0'), at = function (s) { return p.clock.setFixedTime(new Date(s)); }, card = function () { return p.evaluate(function () { return document.getElementById('today').innerText.replace(/\s+/g, ' '); }); }, show = function () { return p.evaluate(function () { document.dispatchEvent(new Event('visibilitychange')); }); };
    await at('2026-12-23T12:00:00'); await show(); T.ok(await p.evaluate(function () { return brDaySeed(brDayNow()); }) === 1108050062, 'the 23rd of December 2026 has another match than it had'); T.ok(/December 23/.test(await card()) && !/of 24/.test(await card()), "today's card says " + await card());
    T.ok(await p.evaluate(function () { return document.querySelectorAll('#todayp img').length === 6 && brDexSet().size === 409 && !document.querySelector('#grid.dex'); }), 'not six partners, 409 kinds and a guide in full colour');
    // plays it, lands, and is out in the place that is asked for, with one wild Pokémon caught
    const play = async function (place, dex) { await p.tap('#todaygo'); await T.until(p, 'the choice of a partner', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); T.ok(await p.evaluate(function () { return BR.day === brDayNow() && BR.seed === brDaySeed(BR.day) && BR.offer.join() === brStartOffer(BR.seed).join(); }), "it is not the day's match"); await T.press(p, 'brPickStarter', true);
      await T.until(p, 'the airship', function () { return BR.ph !== 'pick' && BR.self.party.length === 1; }); T.ok(await p.evaluate(function () { return st.br.dx.indexOf(BR.self.party[0].dex) < 0 || st.br.n > 0; }), 'a partner counts before it has landed');
      await p.evaluate(function () { const s = BR.self, T = BR.map.towns[0]; s.sky = 0; s.z = 0; s.x = T.x; s.y = T.y; s.poke.x = T.x + 18; s.poke.y = T.y; }); await T.until(p, 'the partner in the Pokédex', function () { return st.br.dx.indexOf(BR.self.party[0].dex) >= 0; });
      await p.evaluate(function (d) { const s = BR.self, w = brWild(BR, d, 5, s.x + 30, s.y, false, false); brCaught(BR, w, s); }, dex); await p.evaluate(function (n) { BR.others.slice(0, 24 - n).forEach(function (t) { t.alive = false; t.hp = 0; }); brGone(BR, BR.self, null); BR.self.alive = false; BR.self.hp = 0; }, place);
      await sleep(1500); await T.shot(p, 'result' + place); await p.evaluate(function () { brQuit(); }); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); }); };
    await play(3, 16); T.ok(/#3 of 24/.test(await card()) && /1 caught/.test(await card()), 'after a third place the card says ' + await card()); T.ok(await p.evaluate(function () { return st.br.dx.length === 2 && st.br.dx.indexOf(16) >= 0 && document.querySelectorAll('#grid.dex .card.has').length === 2 && /^2 of 409/.test(document.getElementById('dext').textContent); }), 'the Pokédex has not got both'); await T.fits(p, 'after the match of the day'); await T.shot(p, 'played');
    await play(9, 16); T.ok(/#3 of 24/.test(await card()) && await p.evaluate(function () { return st.br.day.n === 2 && st.br.n === 2 && st.br.dx.length === 2; }), 'a second try has changed the first: ' + await card());
    // sharing it: the words and the link, which opens the same match
    const txt = await p.evaluate(function () { let got = null; navigator.share = function (o) { got = o; return Promise.resolve(); }; document.getElementById('todaysh').click(); return got && got.text + ' ' + got.url; }); T.ok(/#3 of 24 · 0 KOs · 1 caught/.test(txt) && /seed=1108050062&diff=normal/.test(txt), 'what is shared: ' + txt); T.ok(await p.evaluate(function () { return !BR; }), 'SHARE has started the match');
    await p.tap('#guide .chip:has-text("Caught")'); T.ok(await p.locator('#grid > .card:not(.hid)').count() === 2, 'the filter Caught shows other than two'); await T.shot(p, 'caught');
    await p.goto(p.url().split('?')[0] + '?sw=0&sc=stand-in/&cry=none/&mv=none/&mfx=none/&sd=none/&seed=1108050062&diff=normal'); await T.ready(p); await T.until(p, 'the sheet of a shared match', function () { return document.querySelector('#brset.open') && /today’s match/.test(document.getElementById('brsp').textContent); }); T.ok(await p.evaluate(function () { return st.br.dx.length === 2 && st.br.day.p === 3; }) && /#3 of 24/.test(await card()), 'it is gone after a reload'); await p.evaluate(function () { closeSheet('brset'); });
    // a quick match: 12 trainers on the ground, in a record of its own, and its catches count in the Pokédex
    await p.tap('#brqk'); await T.until(p, 'the choice of a partner', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); T.ok(await p.evaluate(function () { return BR.rule.at === 'quick' && BR.tr.length === 12 && BR.zone.phase === 1 && BR.others.every(function (t) { return t.party.length === 2; }) && !BR.day; }), 'it is not a quick match'); await T.fits(p, 'the partners of a quick match'); await T.press(p, 'brPickStarter', true);
    await T.until(p, 'the partner in the Pokédex', function () { return BR.ph === 'play' && st.br.dx.indexOf(BR.self.party[0].dex) >= 0; }); await T.shot(p, 'quick'); await p.evaluate(function () { BR.others.slice(0, 7).forEach(function (t) { t.alive = false; t.hp = 0; }); brGone(BR, BR.self, null); BR.self.alive = false; BR.self.hp = 0; }); await sleep(1500); await T.shot(p, 'quickres'); await p.evaluate(function () { brQuit(); }); await T.until(p, 'the start screen again', function () { return !BR && !document.getElementById('menu').classList.contains('hid'); });
    T.ok(await p.evaluate(function () { return st.br.q.n === 1 && st.br.q.best === 5 && st.br.n === 2 && st.br.dx.length >= 3 && /Best #5 in 1 match\./.test(document.getElementById('brqks').textContent); }), 'the quick match is not in its own record'); await T.fits(p, 'after a quick match');
    await at('2026-12-24T00:01:00'); await show(); T.ok(/December 24/.test(await card()) && !/of 24/.test(await card()), 'after midnight the card says ' + await card()); await T.fits(p, 'the next day');
  },

  // who you are: the sheet, one still to come, the choice in a match whose rivals stay who they were, a new kind that brings the next one; and on a phone the cards that draw in as you walk, and the buzz
  who: async function (T) {
    const p = await T.open('phone', '&sw=0', { br: { n: 1, w: 0, best: 9, k: 0, c: 3, sh: [], dx: [4, 16, 19, 10] } }), card = function () { return p.evaluate(function () { return document.getElementById('who').innerText.replace(/\s+/g, ' '); }); };
    T.ok(/Anyone/.test(await card()) && /Hiker comes at 5 kinds/.test(await card()), 'the card says ' + await card()); await p.tap('#whogo'); await T.until(p, 'the sheet with its pictures', function () { return document.querySelector('#whoset.open') && whoCv.length === 26 && whoCv.every(function (c) { return c.ok; }); }); await T.shot(p, 'sheet');
    T.ok(await p.evaluate(function () { return document.querySelectorAll('#whog button').length === 27 && document.querySelectorAll('#whog .no').length === 18; }), 'not 26 trainers, 18 of them to come'); await p.tap('#whog [data-who="30004"]', { force: true }); T.ok(await p.evaluate(function () { return st.br.me === 0 && /1 to go/.test(document.getElementById('whost').textContent); }), 'one still to come can be chosen');
    await p.tap('#whog [data-who="30002"]'); await p.tap('#whox'); T.ok(/Lass/.test(await card()), 'after choosing the Lass the card says ' + await card()); await T.fits(p, 'the trainer card'); await p.reload(); await T.ready(p); T.ok(/Lass/.test(await card()), 'after a reload the card says ' + await card()); await sleep(300); // (the step back of the sheet)
    const who = function () { return p.evaluate(function () { return BR.nt.map(function (t) { return [t.dex, t.party.map(function (q) { return q.dex; }).join('+')]; }); }); }, go = async function () { await p.evaluate(function () { brSeedQ = 77; }); await p.tap('#brqk'); await T.until(p, 'the choice of a partner', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); return who(); };
    const a = await go(); await p.evaluate(function () { brQuit(); st.br.me = 0; }); await sleep(500); const b = await go(); await p.evaluate(function () { brQuit(); st.br.me = 30002; }); await sleep(500); await go(); const df = a.filter(function (q, i) { return i && q[0] !== b[i][0]; });
    T.ok(a[0][0] === 30002, 'you are ' + a[0][0]); T.ok(df.length <= 1 && a.every(function (q, i) { return q[1] === b[i][1]; }) && new Set(a.map(function (q) { return q[0]; })).size === 12, 'the rivals are others: ' + JSON.stringify([a, b]));
    await p.evaluate(function () { window.buzzed = []; navigator.vibrate = function (n) { window.buzzed.push(n); return true; }; }); await T.press(p, 'brPickStarter', true); await T.until(p, 'the start', function () { return BR.ph === 'play' && BR.self.poke; }); await T.until(p, 'the cards at rest', function () { return BR.hc === 0; }); await T.until(p, 'the fifth kind', function () { return st.br.dx.length >= 5 && BR.whoN && BR.whoN[0] === 30004; }); await sleep(300); await T.shot(p, 'still');
    const box = await p.evaluate(function () { const r = document.getElementById('stick').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), full = await p.evaluate(function () { return BR.hudBt; }), touch = await p.context().newCDPSession(p), pt = function (t, x, y) { return touch.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x: x, y: y }] }); };
    await pt('touchStart', box[0], box[1]); await pt('touchMove', box[0] + 40, box[1] - 20); await T.until(p, 'the cards drawn in on the way', function () { return BR.hc === 1; }); await sleep(200); await T.shot(p, 'walking'); const small = await p.evaluate(function () { return BR.hudBt; }); await pt('touchEnd'); T.ok(small < full * 0.65, 'on the way the cards still reach down to ' + Math.round(small) + ' of ' + Math.round(full));
    T.ok(await p.evaluate(function () { return BR.ui.some(function (e) { return String(e.f).indexOf('brMgrOpen') >= 0; }) && BR.ui.some(function (e) { return String(e.hold).indexOf("brCmd = 'rel'") >= 0; }); }), 'on the way there is no POKÉMON button or no party'); await p.evaluate(function () { window.buzzed.length = 0; brBuzz(130, 0.55, 0.5); }); T.ok(await p.evaluate(function () { return window.buzzed.join() === '37'; }), 'a blow does not buzz: ' + await p.evaluate(function () { return window.buzzed.join(); }));
    await p.evaluate(function () { BR.others.slice(0, 7).forEach(function (t) { t.alive = false; t.hp = 0; }); brGone(BR, BR.self, null); BR.self.alive = false; BR.self.hp = 0; }); await sleep(1500); await T.shot(p, 'res'); await p.evaluate(function () { brQuit(); }); await T.until(p, 'the start screen again', function () { return !BR; }); T.ok(/New: Hiker!/.test(await card()), 'with five kinds the card says ' + await card());
  },

  // two people in one room: the code, the start, one island, one of them leaves
  room: async function (T) {
    const A = await T.open('desk', '', { nick: 'Ann' }), B = await T.open('phone', '', { nick: 'Ben', br: { dx: [], sh: [], me: 30002 } }), IN = function () { return ROOM && ROOM.in; };
    await A.click('#rmb'); await A.click('#rmhostb'); await T.until(A, 'a room', IN); const code = await A.evaluate(function () { return ROOM.code; }); T.ok(/^[A-Z2-9]{5}$/.test(code), 'the code is ' + code);
    await B.tap('#rmb'); await B.fill('#rmcode', code.toLowerCase()); await B.tap('#rmjoinb'); await T.until(B, 'the guest is in', IN); await T.until(A, 'the host sees the guest', function () { return document.querySelectorAll('#rmlist li').length === 2; }); await sleep(300); await A.click('#rmwhob'); await A.click('#whog [data-who="30006"]'); await A.click('#whox'); for (const p of [A, B]) await T.until(p, 'who the two of them are', function () { return ROOM.names[0][2] === 30006 && ROOM.names[1][2] === 30002 && document.querySelectorAll('#rmlist canvas').length === 2; }); await sleep(300); await T.shot(A, 'host'); await T.shot(B, 'guest');
    await A.click('#rmt2'); for (const p of [A, B]) await T.until(p, 'the two of them as a team', function () { return document.querySelector('#rmlist.tm') && document.getElementById('rmt2').classList.contains('on') && /[Tt]eams of two/.test(document.getElementById('rmrule').textContent); }); T.ok(await B.evaluate(function () { return document.getElementById('rmt0').disabled; }), 'a guest can change the teams'); await T.fits(B, 'the room, in teams'); await T.shot(A, 'host_teams'); await T.shot(B, 'guest_teams');
    await A.click('#rmgo'); for (const p of [A, B]) await T.until(p, 'the match', function () { return BR && BR.ph === 'pick' && BR.t > 30; }); await A.keyboard.press('2'); await T.press(B, 'brPickStarter', true); for (const p of [A, B]) await T.until(p, 'both on the airship', function () { return BR.ph !== 'pick'; });
    const S = [await A.evaluate(function () { return [BR.seed, BR.nt.length, BR.map.towns.map(function (t) { return Math.round(t.x); }).join()].join(' '); }), await B.evaluate(function () { return [BR.seed, BR.nt.length, BR.map.towns.map(function (t) { return Math.round(t.x); }).join()].join(' '); })]; T.ok(S[0] === S[1], 'they are not on the same island'); { const W = []; for (const p of [A, B]) W.push(await p.evaluate(function () { return BR.nt.map(function (t) { return t.dex; }).join(); })); T.ok(W[0] === W[1] && /^30006,30002,/.test(W[0]), 'the trainers are ' + W.join(' and ')); } for (const p of [A, B]) T.ok(await p.evaluate(function () { return BR.nt[0].tm === 1 && BR.nt[1].tm === 1 && BR.nt[2].tm === 2 && brMate(BR, BR.self).hum; }), 'they are not partners');
    await T.until(A, 'land below', function () { return BR.ship && BR.ship.t > 200 && brOpen(BR.map, BR.self.x, BR.self.y); }); await A.keyboard.press('Space'); await T.until(A, 'the host lands', function () { return !BR.self.sky; }); await A.keyboard.down('d'); await sleep(700); await A.keyboard.up('d'); await sleep(1200);
    const h = await A.evaluate(function () { return [BR.self.x, BR.self.y]; }), g = await B.evaluate(function () { const t = BR.nt[0]; return [t.x, t.y, t.sky || 0]; }); T.ok(!g[2] && Math.hypot(h[0] - g[0], h[1] - g[1]) < 80, 'the guest sees the host ' + Math.round(Math.hypot(h[0] - g[0], h[1] - g[1])) + ' px from where they stand'); await T.shot(A, 'host_on_land'); await T.shot(B, 'guest_in_the_air');
    await T.press(B, "brMgrOpen(S0, 'map')", true); await T.until(B, 'the map over the airship', function () { return BR.mgr && BR.self.sky === 1; }); await sleep(200); await T.press(B, 'brMapLive(S0)', true); await T.until(B, 'the guest jumps from the map', function () { return BR.self.sky !== 1 && !BR.mgr; }); await T.until(A, 'the host sees them jump', function () { return BR.nt[1].sky !== 1; }); await B.evaluate(function () { BR.wp = { x: 3000, y: 3500 }; }); await T.until(A, "the guest's waypoint on the host's map", function () { const w = BR.nt[1].wp; return w && w.x === 3000 && w.y === 3500; });
    T.ok(await A.evaluate(function () { return !RN.lost && RN.errs === undefined || !RN.errs; }), 'the host skipped messages'); const t = await A.evaluate(function () { return BR.t; });
    await B.tap('#pz'); await T.until(B, "the guest's pause card", function () { return paused || !document.getElementById('paused').classList.contains('hid'); }); await B.tap('#quit'); await B.tap('#quit').catch(function () { }); await T.until(B, 'the guest is out of the match', function () { return !BR; }); await sleep(800);
    T.ok(await A.evaluate(function () { return !!BR && !BR.won && BR.t; }) > t, 'the match does not go on without the guest'); await A.close(); await sleep(300);
  },

  // once opened, it starts and plays without a connection
  offline: async function (T) {
    const p = await T.open('phone', '&sw=1&seed=153'), all = function () { return p.evaluate(async function () { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; }); };
    await T.until(p, 'the service worker', function () { return navigator.serviceWorker.controller; });
    await T.until(p, 'the match that the link names', function () { return document.querySelector('#brset.open') && document.getElementById('brsn').value === '153'; }); await sleep(300); await T.shot(p, 'link'); await p.tap('#brsgo'); await T.land(p, true); await p.evaluate(function () { brQuit(); }); let n = 0; for (let k = 0; k < 20; k++) { const m = await all(); if (m && m === n) break; n = m; await sleep(700); } T.ok(n > 50, 'only ' + n + ' files are kept');
    T.server.drop(true); await p.reload(); await T.ready(p); T.ok(await p.evaluate(function () { return !window.partMissing; }), 'a part of the game is missing without a connection'); await sleep(500); await T.shot(p, 'start'); await T.pictures(p);
    await p.tap('#brsgo'); await T.land(p, true); await T.shot(p, 'landed'); T.ok(await p.evaluate(function () { return !!(BR.self.poke && SC[BR.self.poke.dex] && BR.map); }), 'the partner has no picture'); await p.evaluate(function () { brQuit(); }); await sleep(600); // (leaving a match goes one step back in the browser's history: a reload at the same moment would be called off)
    T.server.drop(false); await p.reload(); await T.ready(p);
  }
};

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at >= 0 ? path.resolve(args.splice(at, 2)[1] || 'shots') : '', one = args.filter(function (a) { return PARTS[a]; })[0];
if (!PW) { console.log('SKIP browser: Playwright is not installed (npm install --no-save playwright && npx playwright install chromium)'); process.exit(0); }
else if (one) test(one, shots).then(function (ok) { process.exit(ok ? 0 : 1); }, function (e) { console.log('FAIL browser ' + one + ': ' + (e.stack || e)); process.exit(1); });
else require('./many.js')(__filename, Object.keys(PARTS), shots ? ['--shots', shots] : [], 2);

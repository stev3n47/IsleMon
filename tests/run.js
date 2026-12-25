// Every check there is. It ends with 1 if anything is wrong.
//
//   node tests/run.js                all of them (about five minutes on four cores)
//   node tests/run.js files code     only these: files, code, match, net, browser
//
//   files     the version number is the same everywhere, every file and every link in the documents is there, the shared code is as it came
//   code      every script can be read, the big effects that play are fetched, and the layer check (docs/CODE.md); that one needs ESLint 9:  npm install --no-save eslint@9
//   match     whole matches in node                      match.js
//   net       online matches in node                     net.js
//   browser   the page as people use it                  browser.js, needs Playwright
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), ROOT = path.dirname(__dirname);
const want = process.argv.slice(2), bad = [], skipped = [];
const say = function (ok, what, more) { console.log((ok ? 'PASS ' : 'FAIL ') + what + (more ? '\n     ' + more.trim().split('\n').join('\n     ') : '')); if (!ok) bad.push(what); };
const skip = function (what, why) { console.log('SKIP ' + what + ': ' + why); skipped.push(what); };
const walk = function (d) { return fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(function (e) { return e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]; }); };
const node = function (what, args) { const r = cp.spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' }); say(r.status === 0, what, r.status === 0 ? '' : r.stdout + r.stderr); };
const long = function (what, file) { const r = cp.spawnSync(process.execPath, [file], { cwd: ROOT, stdio: 'inherit' }); if (r.status !== 0) bad.push(what); }; // (these say PASS or FAIL themselves, as they go)

const PARTS = {
  files: function () {
    node('one version', ['tools/release.js', '--check']);
    if (fs.existsSync(path.join(ROOT, 'core.json'))) node('the shared code is as it came', ['tools/sync_core.js', '--check']);
    const gone = [], docs = ['README.md', 'trainers/README.md'].concat(walk('docs'), walk('assets')).filter(function (f) { return /\.md$/.test(f); });
    docs.forEach(function (f) { // links and pictures that point into this repository
      for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) if (!fs.existsSync(path.join(ROOT, path.dirname(f), m[1]))) gone.push(f + ' points to ' + m[1]);
    });
    ['index.html', 'manifest.webmanifest'].forEach(function (f) { // the pictures the page and the app's description name
      for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/assets\/[\w./-]+\.\w+/g)) if (!fs.existsSync(path.join(ROOT, m[0]))) gone.push(f + ' names ' + m[0]);
    });
    say(!gone.length, 'links and pictures', Array.from(new Set(gone)).join('\n'));
  },
  code: function () {
    const wrong = []; ['sw.js'].concat(walk('js'), walk('tests'), walk('tools')).filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
      try { new vm.Script('(function () {' + fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^#!.*/, '') + '\n})', { filename: f }); } catch (e) { wrong.push(f + ': ' + e.message); } });
    say(!wrong.length, 'every script can be read', wrong.join('\n'));
    const has = require('./load.js').load().run('brGame.efx'), used = {}; walk('js/royale').forEach(function (f) { for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/efkPlay\('(\w+)'/g)) used[m[1]] = f; }); // (one that is not on the list is not fetched, and never shows)
    const un = Object.keys(used).filter(function (k) { return has.indexOf(k) < 0; }).map(function (k) { return k + ', played in ' + used[k] + ', is not in efx (js/royale/game.js)'; }), idle = has.filter(function (k) { return !used[k]; }).map(function (k) { return k + ' is in efx (js/royale/game.js), but nothing plays it'; });
    say(!un.length && !idle.length, 'the big effects it plays are the ones it fetches', un.concat(idle).join('\n'));
    const lost = require('./load.js').load().run('(' + function () { /* global brDexSet, BYDEX, BR_HAB, BRM, BR_LEARN, BR_EVO, BR_TMS, BR_MEGA, BR_LEG_MV, brMovesAt, BR_LEGEND, MGA, SG, SG_DO, SG_SAY, SG_EL, BR_LGD, BR_MGD, MFX_F, MP, MP_HAB, BR_RHP, BR_KG, BR_KG_N, AB_OF, RO_LOOK, RO_MV, RO_DEX, RO_PRINTS, LG_ART, LG_PAL, LG_CUT, SG_ART, brStartPoolGet, MONS, RK_T0, brDexS:writable, BR:writable, AB_LATE, LG_AS, LG_OLDER, lgForm, GY_LEAD, RK_MON, RK_LOOT, CM_WHO */ const o = [], ck = function (d, L) { L.forEach(function (id) { if (!BRM[id]) o.push(BYDEX[d].name + ' has the move ' + id); }); };
      brDexSet().forEach(function (d) { ck(d, (BR_LEARN[d] || []).filter(function (x, i) { return i % 2; })); [5, 20, 60].forEach(function (L) { const M = brMovesAt(BYDEX[d], L); ck(d, M); if (!M.length) o.push(BYDEX[d].name + ' has no move at Lv ' + L); }); (BR_EVO[d] || []).forEach(function (e) { if (!BYDEX[e[0]]) o.push(BYDEX[d].name + ' becomes ' + e[0]); }); if (!AB_OF[d]) o.push(BYDEX[d].name + ' has no ability'); if (!(BR_KG[d - 1] || BR_KG_N[d]) && [249, 250, 382, 383, 384, 487].indexOf(d) < 0) o.push(BYDEX[d].name + ' weighs nothing'); });
      const RAIDS = []; MP.forEach(function (P) { const W = P.wild || {}, there = function (d, w) { if (!BYDEX[d % MGA]) o.push(P.n + ' has ' + d + ' (' + w + '), of which there is no picture'); }; for (const h in W.add || {}) { if (!MP_HAB[h] && !BR_HAB[h]) o.push(P.n + ' has a place ' + h); W.add[h].forEach(function (e) { there(e[0], h); if (!(e[1] > 0) || !BR_LEARN[e[0]]) o.push(P.n + ': ' + e[0] + ' in ' + h + ' never comes, or knows nothing'); }); }
        (P.start || []).forEach(function (r) { r.forEach(function (d) { there(d, 'start'); }); }); (P.raids || []).forEach(function (d) { there(d, 'raids'); if (BR_LEGEND.indexOf(d) < 0 && !(d > MGA && BR_MEGA[d - MGA]) && RAIDS.indexOf(d) < 0) RAIDS.push(d); });
        (P.roam || []).forEach(function (d) { there(d, 'roam'); const C = RO_LOOK[d]; if (!C || !C.c || !C.l || !C.d || !C.g || !C.bg || C.ty === undefined || !C.s || (C.p && !RO_PRINTS[C.p])) o.push(BYDEX[d].name + ' roams, and has no look of its own'); if (RO_DEX.indexOf(d) < 0 && !RO_MV[d]) o.push(BYDEX[d].name + ' roams, and has no moves for it'); if (C && C.r && C.r.length !== 6) o.push(BYDEX[d].name + ' has ribbons of ' + C.r.length + ' colours'); ck(d, RO_MV[d] || []); }); if (P.id && !(P.start && P.raids && P.raids.length > 1 && P.roam && P.roam.length && P.wild)) o.push(P.n + ' lacks something of its own'); });
      RAIDS.forEach(function (d) { const n = BYDEX[d].name; if (!(BR_RHP[d] > 1) || !(BR_LEG_MV[d] && BR_LEG_MV[d].length === 4)) o.push(n + ' is a raid without its HP or its moves'); const S = SG[d], E = S && SG_EL[S.el], a = S && (S.o.art || (E && E.art)); if (a && !SG_ART[a] && !LG_ART[a] && a !== 'gale') o.push(n + ' is made of ' + a + ', which nobody can draw'); if (a && LG_ART[a] && !LG_PAL[LG_CUT[S.el]]) o.push(n + ' has no colours'); });
      /* nothing the First Island's trainers bring comes from the tables that are new since 2.40.0: neither another form nor an ability, and a kind whose first stage is new knows what it always knew */
      { const was = BR, late = new Set(Object.values(AB_LATE).join(' ').split(' ').map(Number)), T = []; BR = { map: { mp: '' } }; GY_LEAD.forEach(function (L) { L.team.forEach(function (d) { T.push([L.n, d, 1]); }); }); RK_T0.who.forEach(function (w) { (w.team || []).forEach(function (d) { T.push([w.n, d, 1]); }); }); RK_MON.concat(RK_LOOT).forEach(function (d) { T.push(['Team Rocket', d, 1]); }); JSON.stringify(CM_WHO, function (k, v) { if (Array.isArray(v) && /^(team|with|star|own|rest|mon|dex)$/.test(k)) v.forEach(function (d) { if (BYDEX[d]) T.push(['the Champion', d, 0]); }); return v; });
        const bad = {}; T.forEach(function (t) { for (let L = 5; L <= 70; L += 5) { const f = t[2] ? lgForm(t[1], L) : t[1]; if (late.has(f) && !LG_AS.has(f)) bad[t[0] + ' has ' + BYDEX[f].name + ' on the First Island, which has an ability since 2.40.0 (LG_AS)'] = 1; } for (const d in BR_EVO) if (!t[2] && +d !== t[1] && late.has(+d) && !LG_OLDER.has(t[1]) && BR_EVO[d].some(function (e) { return e[0] === t[1]; })) bad[t[0] + ' has ' + BYDEX[t[1]].name + ', whose first stage is new: LG_OLDER'] = 1; }); Object.keys(bad).forEach(function (w) { o.push(w); }); if (T.filter(function (t) { return !t[2]; }).length < 9) o.push('the Champions bring ' + T.filter(function (t) { return !t[2]; }).length + ' kinds, as far as this test can see'); BR = was; }
      /* what a team can have in its cage is in the Pokédex, by the slot itself: a kind that lives nowhere counts once it is put in a cage, of one team, of the second of two, or of Team Rocket's own (since 2.40.0) */
      const cages = function (f) { MP.forEach(function (P) { [].concat(P.team || RK_T0).forEach(function (T) { f(P, T); }); }); }, S0 = brDexSet(), odd = MONS.map(function (m) { return m.dex; }).filter(function (d) { return !S0.has(d); })[0], T1 = { n: 'one', loot: [odd] }, T2 = { n: 'two', loot: [25] };
      cages(function (P, T) { (T.loot || RK_T0.loot).forEach(function (d) { if (!S0.has(d)) o.push((P.n || 'the First Island') + ': ' + T.n + ' has ' + (BYDEX[d] ? BYDEX[d].name : d) + ' in the cage, which the Pokédex does not count'); }); });
      if (!odd) o.push('every picture counts: no kind is left to try the cages with'); else { const P = MP[MP.length - 1], was = P.team, L0 = RK_T0.loot, n0 = S0.size; [['one team', T1], ['the second of two teams', [T2, T1]], ['Team Rocket', null]].forEach(function (q) { P.team = q[1] || undefined; if (!q[1]) RK_T0.loot = L0.concat(odd); brDexS = null; if (!brDexSet().has(odd)) o.push('the Pokédex does not count what ' + q[0] + ' has in the cage'); }); RK_T0.loot = L0; P.team = was; brDexS = null; if (brDexSet().size !== n0) o.push('the Pokédex counts ' + brDexSet().size + ' after the cages, not ' + n0); }
      [BR_MEGA, BR_LEG_MV].forEach(function (T) { for (const d in T) ck(d, T[d]); }); BR_TMS.forEach(function (T) { if (!BRM[T[1]]) o.push(T[0] + ' teaches ' + T[1]); });
      BR_LEGEND.concat(Object.keys(BR_MEGA).map(function (d) { return MGA + +d; }), RAIDS).forEach(function (d) { const S = SG[d], n = BYDEX[d % MGA].name; if (!S || !BRM[S.mv] || !SG_DO[S.k] || !SG_SAY[S.k] || !SG_EL[S.el]) o.push(n + ' has no big attack'); else if (SG_EL[S.el].im && !MFX_F.some(function (f) { return f.n === SG_EL[S.el].im[0]; })) o.push(n + "'s big attack has no picture"); if (!((d > MGA ? BR_MGD : BR_LGD)[d % MGA] > 0)) o.push('how hard ' + n + ' hits'); }); return o; }.toString() + ')()');
    say(!lost.length, 'every Pokémon of every region, cages too, has moves, a weight, an ability and evolutions that are there, every raid its big attack, and whatever roams its look', lost.slice(0, 20).join('\n'));
    const es = [process.env.ESLINT, path.join(ROOT, 'node_modules', '.bin', 'eslint')].find(function (f) { return f && fs.existsSync(f); });
    if (!es) return skip('layer check', 'it needs ESLint 9 (npm install --no-save eslint@9)');
    const r = cp.spawnSync(es, ['-c', 'tools/eslint.config.mjs', 'js', 'sw.js'], { cwd: ROOT, encoding: 'utf8' }); say(r.status === 0 && !r.stdout.trim(), 'layer check', r.stdout + r.stderr);
  },
  match: function () { long('match', 'tests/match.js'); },
  net: function () { long('net', 'tests/net.js'); },
  browser: function () { long('browser', 'tests/browser.js'); }
};
const odd = want.filter(function (w) { return !PARTS[w]; }); if (odd.length) { console.error('there is no ' + odd.join(', ') + ': ' + Object.keys(PARTS).join(', ')); process.exit(1); }
const T0 = Date.now(); Object.keys(PARTS).forEach(function (k) { if (!want.length || want.indexOf(k) >= 0) PARTS[k](); });
console.log('\n' + (bad.length ? 'Not right: ' + bad.join(', ') : 'All fine') + (skipped.length ? ' (skipped: ' + skipped.join(', ') + ')' : '') + ', ' + Math.round((Date.now() - T0) / 1000) + ' s'); process.exit(bad.length ? 1 : 0);

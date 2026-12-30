'use strict';
// Royale: the match's own numbers: the island's size, how many play, the storm's phases, supply drops.
// ===== THE ROYALE: 24 trainers on one island, last one standing wins =====
// BR is the match being played (null on the menu): you are one of its trainers, seen from above on an island made from one number.
let BR = null, brEnts = [];
const BR_MAP_W = 8192, BR_MAP_H = 8192, BR_ROSTER = 24, BR_LV0 = 5, BR_LVMAX = 50; // the island is 8192 px square (see ISL_W); the levels a Pokémon begins at and ends at
// The storm and everything that goes by its clock. Per phase: [seconds the next circle is shown before it moves, seconds it takes to close, radius as a
// share of the map, damage per second outside it]. calm: before the first circle is marked; over: when overtime begins, which closes the last circle to
// nothing in BR_OVERTIME_LEN; sup: supply balls dropped inside each new circle as it is marked; ex: how much EXP is worth; quiet: how long rivals leave each
// other alone after landing; keen: after that, by phase, the share of the time each is up for a fight with a trainer (always, where it says nothing); go: how long before the storm moves they set out for the next circle; come: when your own rival comes looking for you; tr: when Team Rocket comes (since 2.29.0); rm: when the legendary that runs does (since 2.30.0); ch: when a Champion does (since 2.32.0): the third circle has closed for the most part, or waits, and the fourth is still to come; ie: when the island does something big (since 2.82.0: wonder.js), in which share of the matches, and for how long the sea stays out if it is that.
// (Since 2.24.0 a whole match takes about 25 minutes, not 15: with caves, Gyms, fishing and raids there was too little time for it all. The time is at the
// front, where the whole island is open and the circles are wide; the last three circles take as long as before. Matches that start later, and those
// with the shorter storm, keep the clock of 1.44.0.)
const BR_CLK = {
  long: { calm: 90, st: [[390, 90, 0.45, 1], [210, 75, 0.28, 2], [150, 60, 0.16, 3], [90, 50, 0.08, 5], [60, 45, 0.0375, 8], [45, 55, 0.025, 12]], over: 1420, sup: [0, 8, 6, 4, 3, 2], ex: 0.8, quiet: 180, keen: [0.35, 0.35, 0.65], go: 150, come: 330, tr: 375, rm: 240, ch: 960, ob: [165, 640], obn: 26, obt: 165, ie: [450, 0.67, 130], fo: 4 },
  mid: { calm: 65, st: [[195, 75, 0.45, 1], [80, 55, 0.28, 2], [70, 50, 0.16, 3], [50, 45, 0.08, 5], [45, 40, 0.0375, 8], [40, 55, 0.025, 12]], over: 870, sup: [0, 0, 4, 4, 3, 2], ex: 1, quiet: 75, keen: [], go: 1e6, come: 200, tr: 215, rm: 130, ch: 519, ob: [80], obn: 18, obt: 110, ie: [292, 0.5, 80], fo: 3 },
  raid: { calm: 1, st: [[1, 1, 0.2136, 2], [150, 35, 0.0684, 6]], over: 720, sup: [0, 3], ex: 0.35, quiet: 60, keen: [0, 0, 0], go: 5, come: 1e6 } }; // (raid, since 2.68.0: the one circle of a raid night, which it begins inside the edge of: nraid.js has its times and sizes. Nobody hunts anybody there) // (the last circle was 0.0156, 128 px wide from its centre, 256 across: too small to dodge a move in)
function brClk(rule) { return rule.at === 'raid' ? BR_CLK.raid : BR_AT[rule.at || ''][0] || rule.storm === 'fast' || rule.storm === 'mid' ? BR_CLK.mid : BR_CLK.long; } // the clock a match with these rules goes by
function brClkAt(c, n) { let s = c.calm; for (let i = 0; i < n; i++) s += c.st[i][0] + c.st[i][1]; return s; } // when its circle number n has closed, in seconds
function brKeen(B, i) { const k = B.clk.keen[B.zone.phase]; return k === undefined || (Math.floor(B.t / 2400 + i * 0.37) * 7 + i * 13) % 20 < k * 20; } // (since 2.24.0) is rival number i up for a fight just now? In turns of 40 s; else it trains and looks about, unless a trainer is right beside it or has hit it. Before, half to four fifths of them were after each other from the moment they were allowed to
function brClkK(B) { return B.clk.over / 720 * B.sk; } // how much longer a match is than the 12-minute one the wild levels were tuned on
const BR_OVERTIME_LEN = 90, BR_OVERTIME_DPS = 20;
const BR_SUDDEN_T = 900, BR_SUDDEN_LEN = 30; // sudden death: after 15 s with nobody able to fight, the storm closes in 30 s (it was 30 s and 90 s)
const BR_TRAINER_HP = 100, BR_TR_ONE = 45; // a trainer's own health, and the most one hit can take (since 1.44.0: with 100-power moves now learned within a match, a 120-power beam in the back took 82); the fighting rules are with BR COMBAT below

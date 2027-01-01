'use strict';
// ===== ABILITIES (since 2.22.0) =====
// Every kind of Pokémon has one: one it has in the main games, made to fit a fight that never stops for turns. It hangs on the kind (AB_OF), so every machine
// of an online match knows it without being told. What it changes in a blow is worked out with the blow (brDmg, abMul). What it does once a blow has landed is
// decided by the machine that decides about the one hit (brHit, abStruck), and what comes back at whoever struck goes to the machine that decides about them (abTo).
// A raid has none: it has attacks of its own instead (P.noAb), and gets its ability once it is caught.
const AB_T = 90, AB_PEACE = 600, AB_FEAR_T = 600, AB_FLASH_T = 600, AB_TOUCH = { melee: 1, dash: 1, hold: 0.8, roll: 0.5, flurry: 0.35, rage: 0.5 }; // how long between two words over one; how long without a fight before the next one counts as new; how much each close move counts as a touch (one that strikes several times counts less each time)
const AB = { // [name, what it does, its colour, what flies when it shows]
  static: ['Static', 'Whoever strikes it up close may be paralysed.', '#ffe04a', 'elec'], flame: ['Flame Body', 'Whoever strikes it up close may be burned.', '#ff9a4a', 'fire'],
  poison: ['Poison Point', 'Whoever strikes it up close may be poisoned.', '#d08ae8', 'magic'], spore: ['Effect Spore', 'Whoever strikes it up close may be poisoned, paralysed or put to sleep.', '#a8d870', 'leaf'],
  charm: ['Cute Charm', 'Whoever strikes it up close may be confused.', '#ff9ad0', 'magic'], rough: ['Rough Skin', 'Whoever strikes it up close is hurt too.', '#d8b48a', 'debris'],
  ptouch: ['Poison Touch', 'Its own close attacks may poison.', '#d08ae8', 'magic'], cursed: ['Cursed Body', 'A move that hits it may be locked for a few seconds.', '#b08af0', 'shade'],
  press: ['Pressure', 'Moves that hit it take longer to recharge.', '#c8b8e8', 'shade'], after: ['Aftermath', 'When it faints it bursts, and hurts whoever beat it if they are close.', '#ffb060', 'fire'],
  lev: ['Levitate', 'It floats: Ground moves can’t touch it.', '#bfe0ff', 'wind'], ffire: ['Flash Fire', 'Fire moves can’t hurt it. They make its own Fire moves stronger for a while.', '#ff8a3a', 'fire'],
  vabs: ['Volt Absorb', 'Electric moves heal it.', '#ffe04a', 'elec'], wabs: ['Water Absorb', 'Water moves heal it.', '#7ac8ff', 'water'], sap: ['Sap Sipper', 'Grass moves heal it.', '#8fe07a', 'leaf'], wind: ['Wind Rider', 'Flying moves heal it.', '#d8ecff', 'wind'],
  sound: ['Soundproof', 'Moves made of sound can’t hurt it.', '#d0d8f0', 'wind'], thick: ['Thick Fat', 'Fire and Ice moves do half the damage to it.', '#ffc8b0', 'mist'],
  filter: ['Filter', 'Super effective moves do a quarter less damage to it.', '#cfd8ea', 'magic'], multi: ['Multiscale', 'With all its HP it takes half the damage.', '#9fe0d8', 'magic'],
  armor: ['Shell Armor', 'Hits from behind do no extra damage to it.', '#cfd8ea', 'debris'], intim: ['Intimidate', 'When a fight starts, its foe’s close and physical attacks are a quarter weaker for 10 seconds.', '#ff7a6a', 'shade'],
  sturdy: ['Sturdy', 'With 1 HP left it stays up once, until it has all its HP again.', '#d8c8a8', 'debris'], veil: ['Disguise', 'The first hit after it comes out does nothing.', '#e8d8a0', 'mist'],
  marvel: ['Marvel Scale', 'Burned, poisoned or paralysed, it takes a third less damage from physical attacks.', '#f0b8e0', 'magic'], stance: ['Stance Change', 'It takes a third less damage while it isn’t attacking.', '#d8d0b0', 'spark'],
  grow: ['Overgrow', 'Below a third of its HP, its Grass moves hit harder.', '#8fe07a', 'leaf'], blaze: ['Blaze', 'Below a third of its HP, its Fire moves hit harder.', '#ff8a3a', 'fire'], torr: ['Torrent', 'Below a third of its HP, its Water moves hit harder.', '#6ab8ff', 'water'], swarm: ['Swarm', 'Below a third of its HP, its Bug moves hit harder.', '#c0d850', 'leaf'],
  guts: ['Guts', 'Burned, poisoned or paralysed, it hits harder.', '#ff9a5a', 'fire'], huge: ['Huge Power', 'Its physical attacks are much stronger than they look.', '#ff9a5a', 'dust'], tech: ['Technician', 'Its moves of 60 power or less hit harder.', '#d8e0f0', 'spark'],
  adapt: ['Adaptability', 'Moves of its own type hit even harder.', '#ffe0a0', 'magic'], protean: ['Protean', 'Every move hits as hard as one of its own type.', '#a8e8c8', 'magic'], sniper: ['Sniper', 'Its hits from behind do double damage.', '#ff8a8a', 'spark'],
  claws: ['Tough Claws', 'Its close attacks hit harder.', '#ffc08a', 'spark'], pulse: ['Mega Launcher', 'Its aura and pulse moves hit harder.', '#8fd8ff', 'water'], hero: ['Zero to Hero', 'Once it has been back in its ball, it comes out a hero: it hits much harder.', '#9fd8ff', 'magic'], fist: ['Iron Fist', 'Its punches hit harder.', '#ffc08a', 'spark'], moxie: ['Moxie', 'Knocking out a foe makes it stronger for a while.', '#ff9a5a', 'fire'], lord: ['Supreme Overlord', 'It hits harder for every one of your Pokémon that has fainted.', '#e0a0a0', 'shade'],
  grace: ['Serene Grace', 'What its moves may do besides damage happens twice as often.', '#fff0b0', 'magic'], reach: ['Compound Eyes', 'Its shots fly faster and farther.', '#c0e8a0', 'spark'], load: ['Download', 'Its moves go for the foe’s weaker defence.', '#a0d8ff', 'elec'], mold: ['Mold Breaker', 'A foe’s ability can’t protect it from this one’s moves.', '#ffb08a', 'spark'],
  rain: ['Drizzle', 'It brings the rain with it: its Water moves hit harder.', '#8fc4ff', 'water'], drought: ['Drought', 'It brings the sun with it: its Fire moves hit harder.', '#ffc46a', 'fire'], snow: ['Snow Warning', 'It brings the snow with it: its Ice moves hit harder.', '#d8f0ff', 'ice'], air: ['Air Lock', 'The weather changes nothing about a fight with it.', '#a0e8c0', 'wind'],
  sand: ['Sand Stream', 'Sand whirls round it and wears down foes close by.', '#e8cc90', 'dust'], swim: ['Swift Swim', 'In rain and in water it is faster and its moves recharge sooner.', '#6ab8ff', 'water'], chloro: ['Chlorophyll', 'In strong sun it is faster and its moves recharge sooner.', '#a8e060', 'leaf'],
  rush: ['Sand Rush', 'In the desert and on sand it is faster and its moves recharge sooner.', '#e8cc90', 'dust'], slush: ['Slush Rush', 'On snow it is faster and its moves recharge sooner.', '#d8f0ff', 'ice'], boost: ['Speed Boost', 'The longer a fight lasts, the sooner its moves recharge.', '#9fe0ff', 'wind'],
  run: ['Run Away', 'When it is hit, the two of you run faster for a moment.', '#d8e8ff', 'wind'], shed: ['Shed Skin', 'Burns, poison, paralysis, sleep and ice wear off three times as fast.', '#e0e8a0', 'mist'], sync: ['Synchronize', 'Whoever burns, poisons or paralyses it gets the same.', '#ff9ad0', 'magic'],
  cure: ['Natural Cure', 'In its ball it heals twice as fast, and nothing ails it any more.', '#8fe0b0', 'magic'], focus: ['Inner Focus', 'It can’t be confused or put to sleep, and hits don’t push it back.', '#c8d8ff', 'magic'], guard: ['Magic Guard', 'Only moves that hit it can hurt it: no burn, poison, seed or burning ground.', '#e0c8ff', 'magic'],
  bounce: ['Magic Bounce', 'Moves that would only burn, poison, seed or confuse it go back to whoever used them.', '#ffb0e0', 'magic'], dust: ['Shield Dust', 'Moves that hurt it do nothing besides.', '#f0e8b0', 'mist'], corr: ['Corrosion', 'It can poison anyone, even Poison and Steel types.', '#d08ae8', 'magic'],
  regen: ['Regenerator', 'In its ball it heals three times as fast.', '#8fe0b0', 'magic'], healer: ['Healer', 'While it is out, your others heal twice as fast in their balls.', '#ffb8d0', 'magic'], dish: ['Rain Dish', 'Rain and water heal it, little by little.', '#7ac8ff', 'water'], ice: ['Ice Body', 'Snow heals it, little by little.', '#d8f0ff', 'ice'],
  pick: ['Pickup', 'Now and then it finds you something useful as you walk.', '#ffe08a', 'spark'], fetch: ['Ball Fetch', 'It brings back a Poké Ball that didn’t catch.', '#ffb0a0', 'spark'], glut: ['Gluttony', 'Potions do it half as much good again.', '#ffc8a0', 'magic'], keen: ['Keen Eye', 'The map shows you trainers from much farther away.', '#fff0b0', 'spark'], lamp: ['Illuminate', 'It lights the way in caves.', '#fff0a0', 'spark']
};
const AB_WHO = { 'boost|Slow Start': '486', 'adapt|Transistor': '894', 'adapt|Dragon’s Maw': '895', // (since 2.90.0: who sleeps in the ruins)
  // who has it (after a bar: what it is called on them, when it is one that does the same)
  grow: '1 2 3 152 153 154 252 253 254 387 388 389 495 496 497 650 651 652 722 723 810 811 812 906 907', blaze: '4 5 6 155 156 157 390 391 392 498 499 500 653 654 655 725 726 909 910 911', torr: '7 8 9 158 159 160 258 259 260 393 394 395 501 502 503 728 729 730 816 817 912 913',
  'dust': '10 13 49 872 873', run: '19 84 85 133', 'run|Wimp Out': '767', 'run|Emergency Exit': '768', shed: '11 14 147 148 247 843 844', reach: '12 48 595 596', 'reach|Long Reach': '724', swarm: '15 167 168 736 737',
  keen: '16 17 18 21 83 278 396 661 744 821 822', 'keen|Frisk': '714 715', guts: '20 66 67 68 214 246', sniper: '22 117 223 224 230 452 818', 'sniper|Super Luck': '198 359 430',
  intim: '23 24 58 59 128 130 373 397 398 403 404 405 727', static: '25 26 125 179 180 181 309 848 849 921 922 923', 'vabs|Lightning Rod': '310', 'vabs|Motor Drive': '466', vabs: '135 170 171',
  'rush|Sand Veil': '27 50 51 207 331 332 472 694 695', rush: '28 529 530 972', poison: '29 30 31 32 33 34 211 315 690 691', guard: '35 36 65 561', charm: '39 40 700', 'ffire': '37 136 228 229 607 608 609 935 936 937', drought: '38 324 383', flame: '77 78 126 218 219 240 467 636 637 662 663 850 851',
  focus: '41 42 169 96 97 115 215 361 447 448 624 625', 'focus|Vital Spirit': '56 57 225 979', 'focus|Own Tempo': '108 463', 'focus|Oblivious': '124 238 320 321 322 339 340 977', 'focus|Clear Body': '374 375 376 377 378 379', chloro: '43 44 45 69 70 71 102 103 182 470 556',
  spore: '46 47 285 286', pick: '52 231 971', tech: '53 123 212', swim: '54 55 116 118 119 129 138 140 141 226 349 367 368 370 418 419 456 457 458 535 536 537 846 847', wabs: '60 61 62 131 134 194 195 751 752', 'wabs|Storm Drain': '422 423 978', sync: '63 64 197 280 281 282', dish: '72 73 270 271 272',
  sturdy: '74 75 76 81 82 95 208 227 232 304 305 306 369 462 713', regen: '79 80 199 114 222 465 250 594 747 748', thick: '86 87 143 220 363 364 365 473 974', ptouch: '88 89 453 454', armor: '90 91 98 99 139 366 776', 'armor|Battle Armor': '104 105 451', 'armor|Overcoat': '372',
  lev: '92 93 109 110 200 329 330 343 344 355 429 455 602 603 604 635 738', cursed: '94 478 885 886 887', after: '100 101 425 426 434 435', lamp: '120', cure: '121 333 334 708 709', 'filter': '122', 'filter|Solid Rock': '323 464',
  'claws|Reckless': '106 111 112', 'claws|Sheer Force': '328 371 554 555 633 634', 'claws|Sharpness': '475', 'claws|Strong Jaw': '779 833 834 836', claws: '688 689 745', pulse: '692 693', hero: '963 964', fist: '107 622 623', healer: '113 242', moxie: '127 551 552 553 914',
  adapt: '341 342 474 550 902', load: '137 233', press: '142 144 145 146 150 243 244 245 356 461 477 487 823', multi: '149 249', rain: '186 279 382', air: '384', sand: '248 449 450', grace: '175 176 468', huge: '183 184', boost: '193 255 256 257 469', bounce: '196 856 857 858', 'slush|Snow Cloak': '221', slush: '613 614 975',
  glut: '316 317 631', rough: '318 319 443 444 445', 'rough|Iron Barbs': '597 598', marvel: '350', snow: '459 460 698 699', ice: '362 471 582 583 584 712 996 997 998', veil: '778', 'veil|Illusion': '570 571', mold: '610 611 612 701 957 958 959 976', protean: '656 657 658 908', 'protean|Libero': '813 814 815',
  stance: '679 680 681', sap: '704 705 706', corr: '757 758', sound: '782 783 784', fetch: '835', wind: '946', lord: '983'
};
const AB_LATE = { /* LATE */
  sync: '151 177 178 517 518 605 606', run: '161 162 190 261 417 427 504 827 828 924', keen: '163 164 302 441 580 581 627 628 677 678 731 962', swarm: '165 166 267 402 414 540 542 588 589 632 824 825 826 900 919 920', static: '172 239 587 939', charm: '173 174 300 301 428 572 573',
  sturdy: '185 204 205 213 299 410 411 438 476 524 525 526 539 557 874 932 933 934 1018', chloro: '187 188 189 191 192 273 274 275 357 420 548 549 585 586 951 952', lev: '201 337 338 358 433 436 437 479 615 380 381 481 488', focus: '203 619 620 876', grace: '206 982', intim: '209 210 234 237 262 284 303 507 508 899',
  pick: '216 263 264 446 659 660 702 710 711', guts: '217 236 276 277 532 533 534 901', thick: '241 296 297 298 325 326 432', dust: '265 269 664 666', shed: '266 268 336 401 412 559 560 665 967', swim: '283', 'regen|Truant': '287 289', 'focus|Vital Spirit': '288 506', reach: '290 953', boost: '291', 'veil|Wonder Guard': '292',
  sound: '293 294 295 439', 'huge|Pure Power': '307 308', 'vabs|Lightning Rod': '311 871', vabs: '312 880 881 940 941', lamp: '313 505 755', 'focus|Oblivious': '314', 'focus|Own Tempo': '327 431 749 750 926 938', 'guts|Toxic Boost': '335', 'wabs|Storm Drain': '345 346', 'armor|Battle Armor': '347 348 863',
  'protean|Forecast': '351', protean: '352', 'keen|Frisk': '353 354 574 575 576 955', 'focus|Unaware': '399 400 527 528', cure: '406 407 440 764', mold: '408 409', 'armor|Overcoat': '413 577 578 579 629 630 965 966', 'pick|Honey Gather': '415 742 743', press: '416 442 903 483 484 646 890', 'chloro|Flower Gift': '421',
  tech: '424 852 853 925', 'run|Unburden': '509 510 617', glut: '511 512 513 515 819 820 840 841 842 915 916 1011', 'sniper|Super Luck': '519 521', healer: '531 682', 'chloro|Leaf Guard': '541 753 754 761 762 763', poison: '543 544 545 904 980', 'run|Prankster': '546 547 707 859 860 861 641 642', 'cursed|Mummy': '562 563',
  claws: '566 567', after: '568 569', spore: '590', 'focus|Clear Body': '599 600 601 703', rough: '621', moxie: '667', 'healer|Symbiosis': '669 670 671', sap: '672 673 780 981', fist: '674 675 739 740', 'filter|Fur Coat': '676', 'focus|Sweet Veil': '684 685 868 869', 'bounce|Contrary': '686 687', 'claws|Strong Jaw': '696 697',
  'sniper|Stakeout': '734 917 918', 'boost|Dancer': '741', 'multi|Schooling': '746', 'filter|Fluffy': '759 760 831 832', 'lord|Receiver': '766', 'rush|Sand Veil': '769 770 960 961 968', 'multi|Shields Down': '774', 'focus|Comatose': '775', 'rough|Iron Barbs': '777', 'adapt|Steelworker': '781', regen: '829 830 1019', ffire: '837',
  'rough|Gulp Missile': '845', cursed: '854 855', 'claws|Reckless': '862', 'cursed|Perish Body': '864', 'cursed|Wandering Spirit': '867', 'veil|Ice Face': '875', 'protean|Hunger Switch': '877', 'claws|Sheer Force': '878 645', wabs: '882 883', 'mold|Stalwart': '884', 'ffire|Well-Baked Body': '927', 'glut|Harvest': '928 930',
  corr: '969 970', 'dish|Hydration': '489 490', 'chloro|Protosynthesis': '984 985 987 988 989 1005 1009', 'boost|Quark Drive': '991 992 994 995 1006', 'bounce|Good as Gold': '1000', 'healer|Hospitality': '1012 1013', 'mold|Turboblaze': '643', 'mold|Teravolt': '644', 'adapt|Fairy Aura': '716', 'adapt|Dark Aura': '717', 'mold|Aura Break': '718',
  'adapt|Electric Surge': '785', 'adapt|Psychic Surge': '786', 'adapt|Grassy Surge': '787', 'adapt|Misty Surge': '788', 'focus|Full Metal Body': '791', 'multi|Shadow Shield': '792', 'filter|Prism Armor': '800', 'claws|Intrepid Sword': '888', 'stance|Dauntless Shield': '889', 'moxie|Chilling Neigh': '896',
  'moxie|Grim Neigh': '897', 'adapt|Beads of Ruin': '1004', 'drought|Orichalcum Pulse': '1007', 'guts|Defiant': '1017', 'multi|Tera Shift': '1024'
/* /LATE */ }; // (since 2.40.0, by tools/add_lines.js) the kinds that live in some of the regions only, and their legendaries
const AB_OF = (function () { const o = {}; [AB_WHO, AB_LATE].forEach(function (T) { for (const w in T) { const q = w.split('|'), A = AB[q[0]]; T[w].split(' ').forEach(function (d) { if (+d) o[+d] = { k: q[0], n: q[1] || A[0], s: A[1], c: A[2], e: A[3] }; }); } }); return o; })();
const AB_LOCK = { lev: T_GROUND, ffire: T_FIRE, vabs: T_ELEC, wabs: T_WATER, sap: T_GRASS, wind: 2 }, AB_PINCH = { grow: T_GRASS, blaze: T_FIRE, torr: T_WATER, swarm: 6 }, AB_SKY = { rain: T_WATER, drought: T_FIRE, snow: T_ICE };
const AB_SOUND = new Set(['Bug Buzz', 'Uproar', 'Sing', 'Hyper Voice', 'Echoed Voice', 'Disarming Voice', 'Boomburst', 'Snarl', 'Alluring Voice', 'Round', 'Psychic Noise', 'Supersonic']), AB_PUNCH = /Punch|Hammer|Mash|Fists/, AB_PULSE = /Pulse|Aura/;
function abOf(P) { return P && !P.noAb && AB_OF[P.dex] || null; }
function abK(P) { const A = abOf(P); return A ? A.k : ''; }
function abD(D, A) { return D && abK(A) !== 'mold' ? abK(D) : ''; } // what guards D from a blow of A's

// ----- in a blow -----
function abE(mv, D, A) { const k = abD(D, A); return k && (AB_LOCK[k] === mv.t || (k === 'sound' && AB_SOUND.has(mv.n))) ? 0 : 1; } // 0: it can't be hurt by it
function abMul(A, mv, D, sp, stab, e) { return abMulA(A, mv, sp, stab) * (D ? abMulD(D, A, mv, sp, e, D.hp) : 1) * (!sp && A.abW > BR.t ? 0.75 : 1) / (abK(A) === 'air' || abK(D) === 'air' ? wxMul(mv, A) : 1); } // how much harder or softer the two abilities make it
function abMulA(A, mv, sp, stab) { // the attacker's
  const a = abK(A); if (!a) return 1; if (AB_PINCH[a] !== undefined) return AB_PINCH[a] === mv.t && A.hp < A.mhp / 3 ? 1.3 : 1; if (AB_SKY[a] !== undefined) return AB_SKY[a] === mv.t ? 1.15 : 1;
  switch (a) {
    case 'guts': return A.st ? (!sp && A.st.k === 4 ? 1.6 : 1.25) : 1; // (a burn had made it a quarter weaker)
    case 'huge': return sp ? 1 : 1.35; case 'tech': return mv.p <= 60 && mv.p > 0 ? 1.2 : 1; case 'adapt': return stab > 1 ? 1.15 : 1; case 'protean': return stab === 1 ? 1.25 : 1; case 'claws': return AB_TOUCH[mv.k] ? 1.15 : 1; case 'fist': return AB_PUNCH.test(mv.n) ? 1.15 : 1; case 'pulse': return AB_PULSE.test(mv.n) ? 1.2 : 1; case 'hero': return A.abJ ? 1.25 : 1;
    case 'lord': return 1 + 0.1 * Math.min(5, A.abN || 0); case 'ffire': return mv.t === T_FIRE && A.ffT > BR.t ? 1.25 : 1; }
  return 1; }
function abMulD(D, A, mv, sp, e, hp) { // the defender's (hp: what it had before the blow)
  switch (abD(D, A)) {
    case 'thick': return mv.t === T_FIRE || mv.t === T_ICE ? 0.5 : 1; case 'filter': return e > 1 ? 0.75 : 1; case 'multi': return hp >= D.mhp ? 0.5 : 1; case 'marvel': return D.st && !sp ? 0.67 : 1;
    case 'stance': return !D.cast && !D.act && !(D.aimT > 0) && !(D.gcd > 0) ? 0.67 : 1; }
  return 1; }
function abBack(A, D) { return abD(D, A) === 'armor' ? 1 : abK(A) === 'sniper' ? 2 : 1.5; } // what a hit from behind counts for
function abVeil(D, A) { return abD(D, A) === 'veil' && !(D.abD && BR.t - D.abD > 20); } // the first blow lands on nothing (and what comes with it: a beam strikes several times a second)
function abVeilHit(B, o, D) { if (!D.abD) { D.abD = B.t; abSay(B, o, D); brHitSnd(B, D, null, 'block', 20); } D.hit = 6; }
function abSlot(A, mv) { for (let i = 0; i < 4; i++) if (A.mv[i] !== undefined && BRM[A.mv[i]] === mv) return i; return -1; }
const AB_HAIL = new Set(['press', 'mold', 'air', 'load', 'rain', 'drought', 'snow']); // those that show as a fight starts, as in the main games
function abMet(B, X, o, Y, y) { // X (o's) and Y (y's) are at each other: the first time after a while of peace, X may scare Y. (Every machine that sees the blow works this out for itself)
  if (!X || !Y) return; const fresh = !(X.abF > B.t - AB_PEACE), x = abK(X); X.abF = B.t; if (!fresh || Y.hp <= 0) return; if (AB_HAIL.has(x)) abSay(B, o, X, 1); if (x !== 'intim') return; const k = abK(Y); abSay(B, o, X, 1); if (k === 'intim' || k === 'focus' || Y.noAb) return;
  Y.abW = B.t + AB_FEAR_T; if (brNear(B, Y.x, Y.y)) { brTxt(B, Y.x, Y.y - 54, 'WEAKER', '#ff9a8a', !!y.self, Y.y); feelOf(Y).jt = 16; cry(brVo(X), 0.8, 0.3); } }
function abSoak(B, o, D, mv, fr, A) { // a move it takes in: true if that was why it did nothing
  const k = abD(D, A); if (!k || abE(mv, D, A)) return false; if (k === 'ffire') { D.ffT = B.t + AB_FLASH_T; abSay(B, o, D); } else if (AB_LOCK[k] !== undefined && k !== 'lev') { const h = Math.min(D.mhp - D.hp, Math.max(1, Math.round(D.mhp * 0.09 * Math.min(1, fr)))); if (h > 0) { D.hp += h; if (B.t % 5 === 0 || fr >= 0.9) brTxt(B, D.x, D.y - 40, '+' + h, '#6ae08a', false, D.y); } abSay(B, o, D); } else abSay(B, o, D);
  return true; }
function abStruck(B, src, A, mv, frac, o, D, e, back, hp0) { // A's blow has landed on D and hurt it: worked out where that is decided
  abMet(B, D, o, A, src); abMet(B, A, src, D, o); const a = abK(A), d = abD(D, A), P = src.poke, sp = mv.sp === undefined ? (A.spa > A.atk ? 1 : 0) : mv.sp, t = (AB_TOUCH[mv.k] || 0) * (mv.k === 'flurry' || mv.k === 'rage' ? 1 : Math.min(1, frac));
  if (P === A && (a === 'sniper' ? back : abMulA(A, mv, sp, A.m.ty.indexOf(mv.t) >= 0 ? 1.3 : 1) !== 1)) abNow(B, src, A, 900); if (D.hp > 0 && (d === 'armor' ? back : abMulD(D, A, mv, sp, e, hp0) !== 1)) abNow(B, o, D, 240); // (what made it stronger or weaker shows)
  if (d === 'run' && !(D.abH > B.t)) { D.abH = B.t + 150; if (D.hp > 0) abNow(B, o, D, 600); }
  if (a === 'ptouch' && t && D.hp > 0 && !D.st && Math.random() < 0.3 * t) { brStatus(B, D, 5, src); if (D.st) abSay(B, src, A); }
  if (P !== A || A.hp <= 0) return; // (whoever threw it is back in its ball)
  if (t && d) { let k = 0; const r = d === 'static' || d === 'flame' || d === 'poison' || d === 'spore' || d === 'charm' ? Math.random() : 1;
    if (r < 0.3 * t) k = d === 'static' ? 1 : d === 'flame' ? 4 : d === 'poison' ? 5 : d === 'charm' ? 7 : [5, 1, 2][Math.floor(r / (0.3 * t) * 3)];
    if (k && (k === 7 ? !(A.conf > 0) : !A.st)) { abSay(B, o, D); abTo(B, src, o, k, 0); }
    if (d === 'rough') { abNow(B, o, D, 240); abTo(B, src, o, 8, Math.max(1, Math.round(A.mhp / (A.hpx || 1) * 0.11 * t))); } }
  if (d === 'cursed' && Math.random() < 0.2 * Math.min(1, frac)) { const i = abSlot(A, mv); if (i >= 0) { abSay(B, o, D); abTo(B, src, o, 9, i); } }
  if (d === 'press' && !(A.abQ > B.t)) { const i = abSlot(A, mv); if (i >= 0) { A.abQ = B.t + 40; abTo(B, src, o, 10, i); } } }
function abHold(B, o, D, A, hp0) { if (D.hp > 0 || hp0 <= 1 || D.abS || abD(D, A) !== 'sturdy') return; D.hp = 1; D.abS = 1; abSay(B, o, D, 1); } // Sturdy
function abOut(B, o, D, src, A) { // D is down, by src
  const d = abK(D), P = src && src !== o ? src.poke : null; if (!P || P.hp <= 0) return;
  if (d === 'after' && (src.room || null) === (o.room || null) && Math.hypot(P.x - D.x, P.y - D.y) < 120 && P.z < 6) { abSay(B, o, D, 1); if (brNear(B, D.x, D.y)) { if (!akBits('blast', D.x, D.y, 5, 0, 40)) emit('fire', D.x, D.y, 8, 20, { spd: 3, up: 1.6, life: 24, s: 5, ty: T_FIRE }); emit('smoke', D.x, D.y, 10, 8, { spd: 1.4, up: 0.8, life: 34, s: 5 }); sfx('boom'); } abTo(B, src, o, 8, Math.round(P.mhp / (P.hpx || 1) * 0.35)); }
  if (abK(P) === 'moxie' && P === (A || P)) abTo(B, src, o, 11, 0); }

// ----- what comes back at whoever struck -----
function abTo(B, src, o, c, n) { if (src.net) { rnTo(src.ni, ['at', rnId(src), rnId(o), c, n]); return; } abDo(B, src, o, c, n); } // c: 1 to 6 a condition, 7 confused, 8 hurt by n, 9 move n locked, 10 move n slower to recharge, 11 stronger, 12 seeded
function abDo(B, o, by, c, n) {
  const P = o.poke; if (!P || P.hp <= 0 || !o.alive) return; const fx = brNear(B, P.x, P.y);
  if (c <= 6) { brStatus(B, P, c, by, true); if (P.st && P.st.k === c && fx) { if (c === 1) pfxPlay('lightning/zap-hit', P.x, P.y - 12); feelOf(P).jt = 12; const A = abOf(by && by.poke); if (A) abPuff(P, A, 10); } } else if (c === 7) brConfuse(B, P, by);
  else if (c === 8) { if (by && abBite(P)) brNip(B, by, by.poke, o, true, n, '#ffb08a', false); } else if (c === 12) { if (by) brSeed(B, P, by); } else if (c === 9) { P.cds[n] = Math.max(P.cds[n] || 0, 240); brTxt(B, P.x, P.y - 54, 'MOVE LOCKED', '#c8a8ff', !!o.self, P.y); }
  else if (c === 10) { const mv = BRM[P.mv[n]]; if (mv) P.cds[n] = (P.cds[n] || 0) + mv.q.cd * 0.25; } else if (c === 11) { P.power = Math.max(P.power || 0, 480); abSay(B, o, P, 1); } }
function abAt(B, p, a) { const o = rnObj(B, a[1]), by = rnObj(B, a[2]), c = Math.round(rnN(a[3], 1, 12)), n = Math.round(rnN(a[4], 0, c === 8 ? 200 : 3)); if (!o || !o.alive || o === by) return; if (o.net) { if (RN.host) rnTo(o.ni, a); return; } abDo(B, o, by, c, n); } // (it is for whoever decides about them: the host passes it on)
function abSay(B, o, P, big) { // its name over it, a little of what it is made of, and the first time it matters to you a word on what it does
  const A = abOf(P); if (!A || (P.abT > B.t - AB_T && !big)) return; P.abT = B.t; abShow(B, o, P, A); if (RN && !o.net) rnEmit(['ab', rnId(o)], P.x, P.y); }
function abNow(B, o, P, gap) { if (P.abU > B.t - gap) return; P.abU = B.t; abSay(B, o, P); } // one that works all the time: said now and then
function abShow(B, o, P, A) {
  if (!brNear(B, P.x, P.y)) return; const n0 = B.txt.length; brTxt(B, P.x, P.y - 70 * (P.big > 1 ? 1.4 : 1), A.n.toUpperCase(), A.c, true, P.y); if (B.txt.length > n0) { const e = B.txt[n0]; e.ab = 1; e.P = P; e.x = P.x; e.py = P.y; e.life = e.max = 70; } abPuff(P, A, 9);
  if (A.k === 'intim' || A.k === 'press') { for (let i = 0; i < 12; i++) { const a = i * 0.5236; emit('shade', P.x + Math.cos(a) * 14, P.y + Math.sin(a) * 9, 5, 1, { spd: 0.2, vx: Math.cos(a) * 3.4, vy: Math.sin(a) * 2.2, life: 22, s: 4 }); mdPush(P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 28, 34, Math.cos(a) * 5, Math.sin(a) * 4, 0.3); } feelOf(P).sv += 0.12; } else if (A.k === 'veil' || A.k === 'shed') pfxPlay('spawn/poof', P.x, P.y + 2); // (the grass gives way before it; the disguise goes up in smoke)
  const s = B.self; if (!B.abL) B.abL = {}; if (B.abL[A.k] || !s.alive || (!o.self && !(s.fightT > B.t - 120 && Math.hypot(P.x - s.x, P.y - s.y) < 300))) return; B.abL[A.k] = 1; brTip(B, (o.self ? 'Your ' : '') + P.m.name + '’s ability, ' + A.n + ': ' + A.s, true, '', 420); }
function abPuff(P, A, n) { if (akBits(A.e, P.x, P.y, Math.min(n, 7), A.k === 'poison' || A.k === 'ptouch' || A.k === 'corr' ? T_POISON : A.k === 'charm' || A.k === 'sync' || A.k === 'bounce' ? T_PSY : 0, 24)) return; emit(A.e, P.x, P.y, 14, n, { spd: 1.7, up: 1.3, life: 24, s: 3.4, ty: A.e === 'fire' ? T_FIRE : A.k === 'poison' || A.k === 'ptouch' || A.k === 'corr' ? T_POISON : A.k === 'charm' || A.k === 'sync' || A.k === 'bounce' ? T_PSY : 0 }); }
function abSeen(B, p, a) { const o = rnOwn(B, p, a[1]), P = o && o.poke, A = abOf(P); if (!A) return null; P.abT = B.t; if (A.k === 'ffire') P.ffT = B.t + AB_FLASH_T; else if (A.k === 'veil') P.abD = P.abD || B.t; else if (A.k === 'run') P.abH = B.t + 150; else if (A.k === 'moxie') P.power = Math.max(P.power || 0, 480); abShow(B, o, P, A); return o; } // another machine says that it has worked

// ----- conditions -----
function abNo(B, D, k, src) { if (k === 2 && abK(D) === 'focus') { if (B.t - (D.abT || -1e9) > AB_T) { D.abT = B.t; abShow(B, { poke: D }, D, abOf(D)); } return true; } return false; } // (it can't be put to sleep)
function abBite(P) { return abK(P) !== 'guard'; } // do burns, poison, seeds and what lies on the ground hurt it?
function abGive(B, o, D, k, src) { if (src && src !== o && src.poke && src.poke.hp > 0 && !src.poke.st && (k === 1 || k > 3) && abK(D) === 'sync') { abSay(B, o, D); abTo(B, src, o, k, 0); } } // Synchronize
function abRest(t, p) { const k = abK(p), P = t.poke; let r = k === 'regen' ? 3 : k === 'cure' ? 2 : 1; if (k === 'cure') p.st = null; if (P !== p && P && P.hp > 0 && abK(P) === 'healer') { r *= 2; if (p.hp < p.mhp) abNow(BR, t, P, 1500); } return r; } // how much faster it heals in its ball
function abIn(P) { P.abD = P.abF = P.abW = P.ffT = P.abH = P.abB = P.abP = P.abU = 0; P.abR = 1; P.abZ = P.hp + (P.st ? 0.5 : 0); if (abK(P) === 'hero') P.abJ = 1; } // back in its ball
function abCome(B, t, P) { const k = abK(P); if (k === 'intim') P.abF = 0; if (k === 'hero' && P.abJ) abSay(B, t, P, 1); if ((k === 'regen' || k === 'cure') && P.abZ > 0 && P.hp + (P.st ? 0.5 : 0) !== P.abZ) abSay(B, t, P, 1); P.abZ = 0; } // and out again: it has done it good

// ----- as time goes by -----
function abRate(B, o, P, k) { // how much sooner its moves recharge where it stands
  if (k === 'boost') return 1 + 0.05 * (P.abB || 0); if (k === 'swim') return wxHere(P) === 1 || (P.x < BR_MAP_W && abWet(B, P)) ? 1.25 : 1; if (k === 'chloro') return wxHere(P) === 2 ? 1.25 : 1;
  if (k === 'rush') return P.x < BR_MAP_W && (rgAt(B.map, P.x, P.y) === RG.SAND || islTerAt(B.map, P.x, P.y) === TT.SAND) ? 1.2 : 1; if (k === 'slush') return P.x < BR_MAP_W && rgAt(B.map, P.x, P.y) === RG.SNOW ? 1.2 : 1; return 1; }
function abWet(B, P) { const q = islTerAt(B.map, P.x, P.y); return q === TT.SHAL || q === TT.DEEP; }
function abRun(t) { const P = t.poke; return P && P.hp > 0 ? (P.abR > 1 ? 1 + (P.abR - 1) * 0.35 : 1) * (P.abH > BR.t ? 1.18 : 1) : 1; } // and how much faster the two of them run
function abTick(B) { // six times a second would do for all of it: every sixth tick
  if (B.t % 6) return; let S = null; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (!o.alive || o.sky || (o.wild && !o.awake)) continue; const P = o.poke, k = abK(P); if (!k || P.hp <= 0) continue; const war = (o.wild ? P.abF : o.fightT) > B.t - 300;
    if (AB_PINCH[k] !== undefined) { const low = P.hp < P.mhp / 3; if (low && !P.abP && war) { P.abP = 1; abSay(B, o, P, 1); } else if (!low && P.hp > P.mhp * 0.45) P.abP = 0; }
    else if (k === 'swim' || k === 'chloro' || k === 'rush' || k === 'slush' || k === 'boost') { if (k === 'boost') { if (!war) P.abB = 0; else if (B.t % 120 === 0 && (P.abB || 0) < 6) P.abB = (P.abB || 0) + 1; } P.abR = abRate(B, o, P, k); if (!war) P.abP = 0; else if (P.abR > 1 && !P.abP) { P.abP = 1; abSay(B, o, P); } }
    else if (k === 'sturdy') { if (P.abS && P.hp >= P.mhp) P.abS = 0; }
    else if (k === 'sand') { if (war && B.t % 60 === 0) (S || (S = [])).push(o); }
    else if (k === 'lamp') { if (!cvIn(o)) P.abP = 0; else if (!P.abP) { P.abP = 1; abSay(B, o, P, 1); } }
    else if (o.net) continue;
    else if (k === 'dish' || k === 'ice') { if (B.t % 120 === 0 && P.hp < P.mhp && P.x < BR_MAP_W && (k === 'dish' ? wxHere(P) === 1 || abWet(B, P) : rgAt(B.map, P.x, P.y) === RG.SNOW)) { P.hp = Math.min(P.mhp, P.hp + Math.max(1, Math.round(P.mhp * 0.03))); if (war) abSay(B, o, P); else if (brNear(B, P.x, P.y)) abPuff(P, abOf(P), 3); } }
    else if (k === 'lord') { let n = 0; (o.of || o).party.forEach(function (p) { if (p.hp <= 0) n++; }); P.abN = n; }
    else if (k === 'pick') { if (!o.wild && !war && !o.ride) abPick(B, o.of || o, P); } }
  if (S) S.forEach(function (s) { const D = s.poke; abNow(B, s, D, 600); for (let i = 0; i < B.all.length; i++) { const o = B.all[i], Q = o.poke; if (o.net || !o.alive || o.sky || brOwn(o, s) || (o.wild && (s.wild || !(Q.abF > B.t - 300))) || (s.wild && !o.wild && !(o.fightT > B.t - 300)) || !Q || Q.hp <= 0 || Q.z > 6 || Q.evo || o.ride || (!o.wild && o.shieldT > B.t) || (o.room || null) !== (s.room || null) || Math.hypot(Q.x - D.x, Q.y - D.y) > 100 || brTruce(B, s, o)) continue;
    const k = abK(Q); if (k === 'sand' || k === 'rush' || k === 'guard' || [T_GROUND, T_ROCK, T_STEEL].some(function (y) { return Q.m.ty.indexOf(y) >= 0; })) continue; brNip(B, s, D, o, true, Math.max(1, Math.round(Q.mhp / (Q.hpx || 1) / 20)), '#e8cc90', false); } }); }
const AB_FIND = [['poke', 34], ['potion', 26], ['great', 14], ['fresh', 12], ['super', 8], ['fullheal', 6]];
function abPick(B, t, P) { // Pickup: something every 50 seconds or so of peace, while there is room for it in the bag
  if (Math.hypot(t.x - (P.abX || 0), t.y - (P.abY || 0)) < 40) return; P.abX = t.x; P.abY = t.y; P.abG = (P.abG || 0) + 1; if (P.abG < 24) return; P.abG = 0; // (every step of 40 px counts, so it finds nothing for someone who stands still)
  let r = Math.random() * 100, id = 'poke'; for (let i = 0; i < AB_FIND.length; i++) { r -= AB_FIND[i][1]; if (r < 0) { id = AB_FIND[i][0]; break; } } if (!BR_IT[id]) id = 'potion'; const g = {}; g[id] = 1; if (brGive(t, g)) return; abSay(B, t, P, 1); if (t.self) { sfx('item'); B.feed.push({ msg: P.m.name + ' found something: ' + BR_IT[id][0], col: '#ffe08a', life: 220, dex: t.dex }); } }
function abFetch(B, t, id) { const P = t && t.alive && !t.wild ? t.poke : null; if (!P || P.hp <= 0 || t.net || abK(P) !== 'fetch' || P.abG > B.t) return; P.abG = B.t + 600; const g = {}; g[id] = 1; if (brGive(t, g)) return; abSay(B, t, P, 1); if (t.self) B.feed.push({ msg: P.m.name + ' brought the ball back', col: '#ffe08a', life: 200, dex: t.dex }); }

// ----- looks (its own dice: under feelTick) -----
const AB_SAND = ['#fff0c4', '#ecd194', '#c79a5c', '#9c7240'];
function abWhirl(B) { // the sand of a Sand Stream: grains on rings of their own, the inner ones quicker, thinning out as the fight ends
  for (let i = 0; i < B.all.length; i++) { const o = B.all[i], P = o.poke; if (!o.alive || o.sky || !P || P.hp <= 0 || P.z > 6 || abK(P) !== 'sand' || !brNear(B, P.x, P.y)) continue; const left = (o.wild ? P.abF : o.fightT) + 300 - B.t; if (!(left > 0)) continue;
    const n = Math.round((RMQ.matches ? 26 : 96) * Math.min(1, left / 60)), T = RMQ.matches ? 0 : B.t; for (let k = 0; k < n; k++) { const q = k * 0.618034 % 1, r = 34 + 62 * q, a = k * 2.39996 + T * 0.055 * (1.7 - q), c = Math.cos(a), s = Math.sin(a), z = 1 + (k * 13 % 17) * (0.6 + 1.9 * q) + Math.sin(T * 0.1 + k) * 2, w = 2 + Math.round(Math.abs(s) * (2 + k % 3)) * 2, h = Math.abs(c) > 0.8 ? 4 : 2;
      gA.globalAlpha = s < 0 ? 0.62 : 0.95; gA.fillStyle = AB_SAND[(k + (s < 0 ? 1 : 0)) % 4]; gA.fillRect(Math.round((P.x + c * r - w / 2) / 2) * 2, Math.round((P.y + s * r * 0.6 - z) / 2) * 2, w, h); } gA.globalAlpha = 1; } }
function abFx(B) { // the flames, drops and leaves of one with its back to the wall; the sand that whirls round one that carries it; what clings to one that the weather favours; and the plates stay over whoever they are about
  for (let i = 0; i < B.txt.length; i++) { const f = B.txt[i]; if (!f.ab || f.P.hp <= 0) continue; f.x = f.P.x; f.y += f.P.y - f.py; f.py = f.P.y; }
  if (B.t % 4 || FEEL.lite) return; const still = RMQ.matches; for (let i = 0; i < B.all.length; i++) { const o = B.all[i]; if (!o.alive || o.sky || (o.wild && !o.awake)) continue; const P = o.poke, k = abK(P); if (!k || P.hp <= 0 || P.z > 6 || !brNear(B, P.x, P.y)) continue; const war = (o.wild ? P.abF : o.fightT) > B.t - 300;
    if (AB_PINCH[k] !== undefined) { if (P.abP && P.hp < P.mhp / 3) emit(AB[k][3], P.x, P.y, 4, 1, { spd: 0.5, up: 1.5, life: 26, s: 3, jx: 26, jy: 8, ty: AB_PINCH[k], c: k === 'torr' ? '#8fd0ff' : k === 'grow' ? '#8fe07a' : '#d0e060' }); }
    else if (k === 'sand') { if (!war || still) continue; const b = B.t * 0.085; mdPush(P.x + Math.cos(b) * 70, P.y + Math.sin(b) * 44, 34, -Math.sin(b) * 3, Math.cos(b) * 2, 0.1); if (B.t % 12 === 0) emit('dust', P.x + Math.cos(b) * 80, P.y + Math.sin(b) * 50, 3, 1, { spd: 0.2, vx: -Math.sin(b) * 3, vy: Math.cos(b) * 1.9, life: 20, s: 5 }); }
    else if (k === 'ffire') { if (P.ffT > B.t && B.t % 8 === 0) emit('fire', P.x, P.y, 6, 1, { spd: 0.5, up: 1.4, life: 22, s: 3, jx: 22, ty: T_FIRE }); }
    else if (k !== 'boost' && P.abR > 1 && B.t % 12 === 0) emit(k === 'rush' ? 'amb' : AB[k][3], P.x, P.y, 8, 1, { spd: 0.6, up: 0.9, life: 22, s: 3, jx: 24, jy: 8, c: k === 'swim' ? '#8fd0ff' : k === 'chloro' ? '#a8e060' : '#e8cc90' }); } }
function abSign(B, P) { // on the card: is it at work right now?
  const k = abK(P); if (!k || !BR) return false; return AB_PINCH[k] !== undefined ? P.hp < P.mhp / 3 : k === 'ffire' ? P.ffT > B.t : k === 'guts' || k === 'marvel' ? !!P.st : k === 'multi' ? P.hp >= P.mhp : k === 'veil' ? !P.abD : k === 'sturdy' ? !P.abS : k === 'lord' ? P.abN > 0 : k === 'hero' ? !!P.abJ : P.abR > 1; }
function abPill(P, x, y, h, f, max) { // its name in a tag of its own (its colour's outline; filled while it is at work): how wide it came out, 0 if there is no room
  const A = abOf(P); if (!A || max < 34) return 0; ctx.font = '800 ' + f + 'px system-ui,sans-serif'; const w = Math.min(max, ctx.measureText(A.n).width + 11), on = BR && abSign(BR, P), al = ctx.textAlign;
  hudRound(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4); ctx.fillStyle = on ? A.c : 'rgba(10,16,34,.55)'; ctx.fill(); ctx.strokeStyle = A.c; ctx.lineWidth = 1; ctx.stroke(); ctx.textAlign = 'center'; ctx.fillStyle = on ? '#16203a' : A.c; ctx.fillText(A.n, x + w / 2, y + h / 2 + f * 0.36, w - 7); ctx.textAlign = al; return w; }
function abSayOf(P) { const A = abOf(P); return A ? A.n + ': ' + A.s : ''; }
function abPop(g, f) { // an ability's name (from brTxt, f.ab): a small plate that springs open over its Pokémon, with a gleam that runs across it once
  const t = f.max - f.life, still = RMQ.matches, T = g.getTransform(), n = pxN(T, 12.5), w = Math.round(pxWide(g, f.s, 12.5) * T.a / n) + 12, k = still ? 1 : Math.min(1, t / 7), sp = still ? 1 : 1 - Math.pow(1 - k, 3) + Math.sin(k * 3.1416) * 0.16, W = Math.max(3, Math.min(w + 4, Math.round(w * sp))), H = 13;
  const x = Math.round(T.a * f.x + T.e) - Math.floor(W / 2) * n, y = Math.round(T.d * f.y + T.f) - 10 * n - (still ? 0 : Math.round(3 * (1 - Math.pow(1 - Math.min(1, t / 14), 3))) * n), al = Math.min(1, f.life / 10), box = function (c, i, j, a, b) { g.fillStyle = c; g.fillRect(x + i * n, y + j * n, a * n, b * n); };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; box('#0b1024', 1, 0, W - 2, H); box('#0b1024', 0, 1, W, H - 2); box('#1d2748', 1, 1, W - 2, H - 2); box('#26325c', 1, 1, W - 2, 1); box(f.c, 1, H - 2, W - 2, 1); box(f.c, 1, 1, 2, H - 2); // (every edge a whole dot of the grid)
  if (!still && t > 6 && t < 26) { const q = Math.round((t - 6) / 20 * (W + 14)) - 8; g.beginPath(); g.rect(x + 3 * n, y + n, (W - 4) * n, (H - 3) * n); g.clip(); g.globalAlpha = al * 0.35; for (let j = 0; j < H; j++) box('#ffffff', q + 6 - Math.floor(j / 2), j, 4, 1); }
  g.restore(); if (k >= 0.7 || still) { const A = g.globalAlpha; g.globalAlpha = al; pxSay(g, f.s, f.c, f.x + n / T.a, (y + 9.5 * n - T.f) / T.d, 1, 12.5); g.globalAlpha = A; } }

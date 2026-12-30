# Where everything in the game comes from

Every picture, sound and table the game uses, with its source, its licence and what rebuilds it. [HOSTING.md](HOSTING.md) has the bandwidth side.

The game is an unofficial, non-commercial fan project. Sprites, cries and move sounds load live from other people's public archives and stay in the browser for 30 days, so this repository itself holds only about 16 MB.

```
index.html ──loads live──► PMD SpriteCollab (sprites, portraits)      raw.githubusercontent.com
           │              PokéAPI cries (Pokémon cries)
           │              PMD Origins DumpAsset (move sounds, move effects)
           │              Pokémon Showdown client (shots, with MOVE ART: CLASSIC)
           ├─loads from this repository──► assets/  trainers/
           └─runs on the page────────────► code-drawn ground, buildings, HUD, sound effects, pixel effects
```

Every download goes through `getAsset()` in `js/core/assets.js`. The base addresses can be changed from the address bar (`?sc=`, `?cry=`, `?mv=`, `?mfx=`, `?sd=`, `?art=`) for hosting them yourself.

## Loaded live (nothing stored here)

| What | Used for | Source | Licence or status |
|---|---|---|---|
| Pokémon sprite sheets, portraits and credit lines | Every Pokémon, on the island and on the cards. Shiny colours and Mega forms come from the same place (`sprite/NNNN/0000/0001/`, `sprite/NNNN/FFFF/`) | [PMD Sprite Collab](https://github.com/PMDCollab/SpriteCollab) | CC BY-NC 4.0 for the fan art; entries credited CHUNSOFT are official Mystery Dungeon sprites |
| Pokémon cries | When one comes out, is caught, evolves or faints, and when the raid lands | [PokéAPI cries](https://github.com/PokeAPI/cries) | Official game audio, Nintendo / Creatures / GAME FREAK |
| Move sounds | The cast and hit sounds of the moves that have one; the rest are synthesized. Which sound each move plays is PMD Origins' own data, built into `js/core/sound.js` as `MSND` | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Sound/Battle/`) | Official game audio |
| Move effects | The cast, flight, stream, beam, strike, blast and hit effects of the moves, as PMD Origins plays them, built into `js/core/movefx.js` as `MFX`; which parts each move plays on the island, and the files only it uses, are in `js/royale/attackart.js` (since 2.80.0) | [PMD Origins asset archive](https://github.com/audinowho/DumpAsset) (`Content/Particle/*.dir`, `Content/Beam/*.beam`) | Official game graphics (Pokémon Mystery Dungeon) |
| Shot sprites (rocks, leaves, icicles, feathers, petals) | Only with MOVE ART: CLASSIC | [Pokémon Showdown client](https://github.com/smogon/pokemon-showdown-client) (`play.pokemonshowdown.com/fx/`) | Mostly taken from the official games |

## Stored in this repository

| Where | What | Source | Licence or status |
|---|---|---|---|
| `trainers/` | The 26 trainers' overworld sprites. The faces in the rings on the cards, name plates and news are cut from them by the game (`trFace` in `js/royale/trainers.js`) | Gen 4 sheets from The Spriters Resource: 7 classes from Pokémon HeartGold/SoulSilver (ripped by Dragoon), 19 from Pokémon Platinum (ripped by spaceemotion). [trainers/README.md](../trainers/README.md) | Official game sprites, no licence |
| `assets/arena.png` | The island's trees and boulders (the `hg_` keys of `ATL` in `js/core/assets.js`), the towns' street furniture (`tw_`), our own grass tuft, and the barrels and crates in the towns. The rest of the sheet is Pokémon Arena's scenery, which this game does not draw | Trees and boulders: Pokémon HeartGold/SoulSilver's Route 29, New Bark Town and Olivine City textures, ripped by Kuramapika1 for [The Models Resource](https://www.models-resource.com). Street furniture: drawn for this game with [sprite-gen](https://github.com/aldegad/sprite-gen)'s pixel-draw, and fences and a hedge drawn by hand. Barrels, crates and the other scenery: [Serene Village](https://limezu.itch.io/serenevillagerevamped) by LimeZu and [Pixel Art Top Down Basic](https://cainos.itch.io/pixel-art-top-down-basic) by Cainos | Official game textures (HGSS); CC BY 4.0 (LimeZu); free use, no redistribution of the pack (Cainos) |
| `assets/br_items.png` | The item icons: Poké Balls, potions, drinks, vitamins, stones, Rare Candy, Link Cable, Key Stone, TMs, held items | Official item sprites from [PokeAPI/sprites](https://github.com/PokeAPI/sprites); the last five (Sacred Ash, Life Orb, Focus Sash, Assault Vest, Exp. Candy XL) drawn by us in `tools/trader/trader.py` | Official art, Nintendo / Creatures / GAME FREAK |
| `assets/br_clerks.png` | The two clerks at the Poké Marts and the Department Store, and the coin | Drawn by us, texel by texel, in `tools/mart/clerks.py` | Our drawings after Nintendo / Creatures / GAME FREAK characters |
| `assets/br_fossil.png` | The pits in sand, earth and rock, the fossils, and the field lab: floor, plate, tent, tank, console, crate, lights, sign, spade | Drawn by us, texel by texel, in `tools/fossil/fossil.py` | Ours |
| `assets/br_trader.png` | Quill the trader, the balloon, the rug, crates, lamps and sign | Drawn by us, texel by texel, in `tools/trader/trader.py` | Ours |
| `assets/br_camp.png` | Your camp: the tent, the fire, the hammock, the blanket, lanterns, the boat, the ball, the hand, hearts | Drawn by us, texel by texel, in `tools/camp/camp.py` | Ours |
| `assets/br_yard.png` | What you put up at your camp: the trampoline, the pool, lamps, the swing, the drum, flower tubs, the planter, fences, the windmill, the fountain, the arch, the telescope, pots of paint | Drawn by us, texel by texel, in `tools/camp/yard.py` | Ours |
| `assets/br_rocket.png` | Team Rocket: two grunts, Jessie, James, Archer and Ariana, and their R | Drawn by us, texel by texel, in `tools/rocket/rocket.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_champ.png` | The three Champions, Vela, Orrin and Selka, from the front, the left and behind | Drawn by us, texel by texel, in `tools/champ/champ.py` | Our own: they are characters of this game and of no other |
| `assets/br_champs.png` | The regions' nine Champions, Blue, Lance, Steven, Cynthia, Alder, Diantha, Kukui, Leon and Geeta, from the front, the left and behind | Drawn by us, texel by texel, in `tools/champ/regions.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_leaders.png` | The eleven Gym Leaders and their badges | Drawn by us, texel by texel, in `tools/gym/leaders.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_johto.png`, `assets/br_hoenn.png` | The eight Gym Leaders of Johto and of Hoenn, and their badges | Drawn by us, texel by texel, in `tools/gym/johto.py` and `tools/gym/hoenn.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_rocket_johto.png`, `assets/br_magma.png`, `assets/br_aqua.png` | Johto's Team Rocket: two grunts, Petrel, Proton, Archer and Ariana; Team Magma: two grunts, Maxie, Tabitha and Courtney; Team Aqua: two grunts, Archie, Shelly and Matt | Drawn by us, texel by texel, in `tools/rocket/johto.py`, `magma.py` and `aqua.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_galar.png`, `assets/br_paldea.png` | The eight Gym Leaders of Galar and of Paldea, and their badges | Drawn by us, texel by texel, in `tools/gym/galar.py` and `tools/gym/paldea.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_yell.png`, `assets/br_star.png` | Team Yell: two grunts and Piers; Team Star: two grunts, Mela, Giacomo, Atticus and Ortega | Drawn by us, texel by texel, in `tools/rocket/yell.py` and `tools/rocket/star.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_unova.png`, `assets/br_plasma.png` | The eight Gym Leaders of Unova and their badges; Team Plasma: two grunts, N, Ghetsis and Colress | Drawn by us, texel by texel, in `tools/gym/unova.py` and `tools/rocket/plasma.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_sinnoh.png` | The eight Gym Leaders of Sinnoh and their badges | Drawn by us, texel by texel, in `tools/gym/sinnoh.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_galactic.png` | Team Galactic: two grunts, Cyrus, Mars, Jupiter and Saturn | Drawn by us, texel by texel, in `tools/rocket/galactic.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_kalos.png`, `assets/br_alola.png` | The Leaders of Kalos and the Captains and Kahunas of Alola, eight each, with their badges and Z-Crystals | Drawn by us, texel by texel, in `tools/gym/kalos.py` and `alola.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/br_flare.png`, `assets/br_skull.png` | Team Flare: two grunts, Lysandre, Celosia, Bryony and Xerosic. Team Skull: two grunts, Guzma, Plumeria and Gladion | Drawn by us, texel by texel, in `tools/rocket/flare.py` and `skull.py` | Our drawings of Nintendo / Creatures / GAME FREAK characters |
| `assets/music/` | Eight tracks (8 MB): `town` on the start screen and while a match is calm; `battle1` and `battle2` in turn for a fight, on Hard `decisive1` and `decisive2`, which also go with the raid and the Gyms; `final` for the last circle; `victory` and `defeat` at its end | [16-Bit Fantasy & Adventure](https://xdeviruchi.itch.io/16-bit-fantasy-adventure-music-pack) by Marllon Silva (xDeviruchi), cut at his loop points and re-encoded | Free to use with credit; no redistribution of the pack as it is |
| `assets/sfx/` | 38 short sound effects (1.1 MB): balls, hits by effectiveness, conditions, doors, level-ups, items, menus and the rest. `sfx.json` says which file plays for which sound | [Pokémon Emerald sound effects](https://sounds.spriters-resource.com/game_boy_advance/pokemonemerald/asset/397734/), ripped by iteachvader, and two [HeartGold/SoulSilver jingles](https://sounds.spriters-resource.com/ds_dsi/pokemonheartgoldsoulsilver/asset/393812/), ripped by spaceemotion. Which sound goes with what is Emerald's own choice, from pret/pokeemerald's code (`tools/sfx/map.json`) | Official game audio, no licence |
| `assets/efk/` | GPU effects. This game plays three: the heal mat's (`heal`), a knock-out's and an evolution's (`burst`), and a level-up's (`power`, where the pixel effect for it can't play). The rest are Pokémon Arena's, for its ultimates and Protect, and are not fetched here: `efx` in `js/royale/game.js` names those that are | Sample effects from the [Effekseer](https://effekseer.github.io) editor by NextSoft, tktk, AndrewFM, Pierre and the Effekseer project. [assets/efk/README.md](../assets/efk/README.md) | CC0, credit asked |
| `assets/vendor/effekseer/` | The runtime that plays them (EffekseerForWebGL 1.80.8) | Effekseer | MIT |
| `assets/vendor/pixelfx/` | Code-drawn pixel effects: conditions, speed, pick-ups, level-ups, heals, faints, confetti | [pixelfx](https://github.com/patch-gg/pixelfx) by Patch, parts adapted from Hugo Duprez's Sprite Fusion VFX | MIT. NOTICE.md sits beside it |
| `assets/vendor/peerjs.min.js` | Rooms and connections between browsers | [PeerJS](https://peerjs.com) 1.5.5 | MIT |
| `assets/lobby/` | The pictures and the two clips on the start screen, and the picture shown with a shared link. The two big ones are there twice (since 2.81.0): `.avif`, less than half the size, and `.webp` for browsers that can't read it | Screenshots and recordings of the game (`tools/lobby_pictures.js`). They show the sprites, trainers and trees credited above | As those |
| `assets/icons/` | The app icon | Drawn by `tools/make_icons.py` for this game | Ours |

## Data in the code

| What | Source |
|---|---|
| Types, the type chart, base stats and moves (`DATA` in `js/core/data.js`) | [PokéAPI](https://pokeapi.co) |
| Evolutions, level-up moves, TMs and weights of the 43 kinds that came with fishing and of the 382 that came with the regions, and the abilities and rides of those (in `js/royale/items.js`, `growth.js` and `ability.js`, put there by `tools/add_kinds.js` and `tools/add_lines.js`) | [@pkmn/dex](https://github.com/pkmn/ps) (MIT), the main games' data as Pokémon Showdown keeps it |
| Level-up learnsets, and the 40 TMs and HMs with who can learn them (`BR_LEARN`, `BR_TMS` in `js/royale/items.js`) | PokéAPI's FireRed/LeafGreen data for the first 151, with 174 level-up moves from its data on later games; for each of the 254 newer ones, the later game whose moves IsleMon has most of |
| Mega forms (`MEGA_T` in `js/core/mega.js`) | PokéAPI, and Sprite Collab's list of forms |
| Rules borrowed from the games | The Gen 3/4 catch formula with its wobbles, Gen 5's scaled experience formula |
| The rest of the design | Ours: [GAME.md](GAME.md) |

## Made by code on the page (no files)

- **The island:** ground, paths, shore, towns, landmarks and the minimap are generated at the start of each match and baked into chunks. Every house, Center, Mart, Gym and hall is drawn by code (`islBld`), and so is each room. The ground is painted texel by texel by `GRD` (`js/royale/ground.js`) from our own colour ramps and hand-drawn stamps. The grass and flowers on it (`meadow.js`), the storm's wall, the sparrows and butterflies (`light.js`) and the pixel letters (`pixel.js`) are code too.
- **The towns:** each town's layout, colours, paving and landmark come from a theme per Kanto namesake (`ISL_THEME`). The layouts are generated, not copied from any game's map. The regions' houses, lamps, landmarks, great halls and bridges are models and paint made by code (`townkit.js`, `landmarks.js`, `bridges.js`).
- **The stacked view:** every model is built and lit by code (`js/royale/stacked.js`). The airship's comes from a drawing made with sprite-gen's pixel-draw, kept in `tools/airship/`; the sea's crests and the surf from two more, in `tools/sea/` and `tools/surf/`. The tool was run; none of its code is in the game.
- **The landmarks from Kanto to Sinnoh** (`js/royale/fame_a.js`), the Pokémon Tower and the Bell Tower among them, are our own models, built voxel by voxel by code after what a fan remembers of the places. The few Pokémon that show up at them, some ten dots wide each, are spelled out by hand in the same file: our drawings after Nintendo / Creatures / GAME FREAK characters. No picture, model or tile of the games was used.
- **The storm, item balls, HUD, screens and the result card** are drawn on the canvas.
- **The landmarks from Unova to Paldea** (`js/royale/fame_b.js`), Prism Tower and the academy of Mesagoza among them, are our own models, built voxel by voxel by code. They are drawn after what a fan remembers of the places; no picture, model or tile of the games was used.
- **Sound effects** for the dashes, swings, shots, beams and blasts of moves without a sound of their own are synthesized with the Web Audio API.
- **Fonts:** none are downloaded; the page uses the system's.

## What rebuilds what

| Script | Produces |
|---|---|
| `tools/import_gen4_trainers.py` (+ `gen4_manifest.json`) | `trainers/`, from two sheets that have to be downloaded by hand |
| `tools/build_br_moves.py` | The learnsets and TM tables in `js/royale/items.js` |
| `tools/build_br_items.py` | `assets/br_items.png` |
| `tools/gym/leaders.py` | `assets/br_leaders.png` |
| `tools/gym/sinnoh.py`, `tools/rocket/galactic.py` | `assets/br_sinnoh.png`, `assets/br_galactic.png` |
| `tools/gym/kalos.py`, `alola.py` | `assets/br_kalos.png`, `assets/br_alola.png` |
| `tools/gym/oak.py` | `trainers/sprite/30027/`, from Oak in `leaders.py` and the Rich Boy in `trainers/` |
| `tools/mart/clerks.py` | `assets/br_clerks.png` |
| `tools/trader/trader.py` | `assets/br_trader.png`, and the last five cells of `assets/br_items.png` |
| `tools/fossil/fossil.py` | `assets/br_fossil.png` |
| `tools/camp/camp.py` | `assets/br_camp.png` |
| `tools/camp/yard.py` | `assets/br_yard.png` |
| `tools/rocket/rocket.py` | `assets/br_rocket.png` |
| `tools/champ/champ.py` | `assets/br_champ.png` |
| `tools/champ/regions.py` | `assets/br_champs.png` |
| `tools/gym/johto.py`, `tools/gym/hoenn.py` (with `sheet.py`, which also shows any of these pictures large beside Brock and Misty) | `assets/br_johto.png`, `assets/br_hoenn.png` |
| `tools/rocket/johto.py`, `magma.py`, `aqua.py` (with `tools/gym/sheet.py`) | `assets/br_rocket_johto.png`, `assets/br_magma.png`, `assets/br_aqua.png` |
| `tools/gym/galar.py`, `tools/gym/paldea.py` (with `sheet.py`) | `assets/br_galar.png`, `assets/br_paldea.png` |
| `tools/rocket/yell.py`, `tools/rocket/star.py` (with `tools/gym/sheet.py`) | `assets/br_yell.png`, `assets/br_star.png` |
| `tools/gym/unova.py`, `tools/rocket/plasma.py` (with `tools/gym/sheet.py`) | `assets/br_unova.png`, `assets/br_plasma.png` |
| `tools/rocket/flare.py`, `skull.py` | `assets/br_flare.png`, `assets/br_skull.png` |
| `tools/pmdfx/build_mfx.py` | The move effect tables in `js/core/movefx.js`, from a checkout of audinowho/DumpAsset |
| `tools/sfx/import_sfx.py` (+ `map.json`) | `assets/sfx/`, from ripped sound files |
| `tools/hgss/build_hgss_strip.py`, `tools/ground/grid_sprites.py`, `tools/town/town_sprites.py` | The strips of `assets/arena.png` and their names in `ATL`, in this order |
| `tools/efk_export.py` | `assets/efk/` |
| `tools/pixelfx_bundle.mjs` | `assets/vendor/pixelfx/pixelfx.min.js` |
| `tools/lobby_pictures.js` | `assets/lobby/` |
| `tools/make_icons.py` | `assets/icons/` |
| `tools/import_gen5_trainers.py`, `tools/import_trainers.py`, `tools/polish_trainers.py` | Superseded: they built earlier sets of trainers. Kept for reference |

A script that writes into `js/core/` changes shared code: make that change in Pokémon Arena and bring it over ([CODE.md](CODE.md)).

**Adding ripped sounds.** Put the files in a folder outside the repository, `python3 -I tools/sfx/import_sfx.py --list <folder>` lists them with their lengths, and `tools/sfx/map.json` gives the files for each of the game's sound names; the script's header says when each plays. Rips are data from unknown hands: the script only parses them, and is run with `python3 -I`.

## Where credits are shown

Settings → Credits in the game names every source above. Each Pokémon's page in the Pokédex names the artists of its sprites.

## Known gaps

- The two trainer sheets can't be downloaded by script, so rebuilding `trainers/` needs them fetched by hand.
- Gen 4 draws swimmers only in the water, so the two Swimmers are stand-ins, and it has no Hex Maniac: she is a hooded HGSS character with long dark hair.
- Some moves have no effect of their own in Mystery Dungeon, or only for some of their parts. Since 2.80.0 the missing parts are other effects of the same games, chosen by move or, where nothing fits better, by type (`AK_TYPES`). Dust, cracks, burns and the ground of a patch are drawn by the game itself.
- `js/core/` can draw the HeartGold/SoulSilver walking Pokémon in place of Sprite Collab's (`BR_OW` in `js/royale/trainers.js`), but their sheets are not in this repository. Pokémon Arena has them in `assets/ow/`.
- The Cainos and xDeviruchi files are cropped or re-encoded for the game, but anyone can still copy them from a public repository; [HOSTING.md](HOSTING.md) lists the choices.

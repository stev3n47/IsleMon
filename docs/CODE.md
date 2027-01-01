# The code

How it is laid out, how a match runs, and how to test and release a change.

## The page

There is no build step. `index.html` loads plain scripts, one after another, and they share one set of top-level names: what one file declares, all later ones can use. So the order of the script tags matters:

1. a short script in the page: `VERSION`, `VDATE` and `SITE` (this game's own names: its save, its caches, its rooms);
2. `js/core/`: what this game shares with [Pokémon Arena](https://github.com/stev3n47/pokemon-arena), such as pictures, sound, effects, the save, input and online play;
3. `js/royale/`: the game. First what an island is made of (`rules.js` to `ahead.js`), then all the rest (since 2.81.0). The next island is begun as soon as the first part is here, so a file in it may only use what comes before `ahead.js`, both as it is read and while an island is made. `node tests/browser.js soon` checks this for every region;
4. `js/home.js` (since 2.63.0): the four tabs of the start screen, the bar's pictures and red numbers, and the scenes at their top. A tab you don't see is `hid`, so nothing in it is laid out or drawn;
5. `js/page.js`: the start screen's cards, with its moving picture, today's match, the Pokédex and the release notes (it reads `docs/CHANGELOG.md` itself, so what is written there is what players see: plain words, `## 1.2.3: title` and bullets). It starts the page (`pageStart`).

`css/` has the same three parts. `sw.js` is the service worker, for playing offline; its logic is in `js/core/worker.js`.

**Who may name whom.** The shared code never names the game. What it needs to know (is a match on, how to pause it, what a key does) it asks the game's entry in `GAMES`: `addGame({...})` at the end of `js/royale/game.js`; every question is listed in `js/core/base.js`. The game never names the page: the few things it has to say to it go through `PAGE`. Only `js/page.js` may name everything. The layer check looks after this:

```
npx eslint@9 -c tools/eslint.config.mjs js sw.js
```

A name used where it may not be shows as "not defined".

## A match

- **Starting.** `brLaunch()` puts up the loading card, then `brStart()` builds everything from one number: the island (`islBuild(seed, map)`), who is in, the partners on offer, items, rides, wild Pokémon, the storm and the raid. It all ends up in one object, `BR`. Outside a match `BR` is null.
- **Running.** `brFrame()` runs for every picture the screen shows. It takes as many steps of 1/60 second as have passed (`brStep(BR, brInput())`), then draws (`brRender(BR)`). What moves is drawn between its last two steps, so it is smooth at 90 or 120 Hz too, and the game runs at one speed everywhere.
- **Phases.** `BR.ph` goes from `'pick'` (choosing a partner; the world waits) to `'ship'` (the airship) to `'play'`. `BR.won` is set when one trainer is left.
- **Who is who.** `BR.self` is you and `BR.others` the rivals: trainers `t` with a party `t.party`, a pen, a bag, and the Pokémon that is out, `t.poke`. `BR.wilds` are the wild ones. `BR.all` is everything that can be hit.
- **Chance.** Each part of the setup draws from its own row of random numbers: `brWith(brRng(seed, k), f)`. That is why one number gives the same match everywhere. If you add something to the setup, give it a `k` nobody uses; a draw from another part's row changes every match after it.
- **Moves.** `BRM` is the shared list `MOVES` as this game plays it: other ranges and speeds, and special kinds (charging, holding, building up, blowing up). Moves travel between browsers as their place in the list, so new ones go at the end.
- **A match can be kept at any moment** (`keep.js`, since 2.25.0). So everything it consists of is plain data in `BR`: objects, lists, Maps, Sets, numbers, words. Pictures and functions may be in it only as something that is made again when it is missing. What stands in a table (`BRM`, `MONS`, `SG` …) is kept by name: add a new table to `kpAt`. The island is not kept but built again: what a match changes on it goes into `kpMap`. `node tests/match.js keep` finds what was forgotten.
- **A map is a table** (`maps.js`, since 2.37.0). What a region can have, and what happens where it says nothing, is written at the top of that file: Leaders, partners, who lives there, raids, the team that takes over a hall. Whatever reads one of these asks the map: `gyWho(M)` for the Leaders, `rkTeam(M)` for the team, `mpName(M, k)` for what a country is called there. Which map it is stands in `BR.map.mp` and in the rules, never anywhere else. `node tests/match.js maps3` looks at the third region.
- **A trainer has one Pokémon out, `t.poke`, in double battles too** (`double.js`, since 2.84.0). The other one stands in an entry of its own in `B.all`, `t.two`: `of` says whose it is, `poke` which it is. It can be aimed at, hit and drawn like anybody else. When it is hit or does something, the two change places for that moment (`dbFlip`, `dbAs`; `t.dbl` is 1 meanwhile), so code that says `t.poke` means the right one. Where you go through a trainer's party or `B.all` and mean "the one that is out" or "every trainer", ask `dbOut(t, P)`, `dbUp(t)` and `o.of`.
- **Looks only watch.** `meadow.js`, `feel.js` and `light.js` are stepped by `feelTick()`, once a step but outside `brStep()`. Where something inside a step calls them (`feelHit`, `mdMark`, `ltShake` …), they only take a note: no random numbers, no change to the match. That is what keeps one number the same match everywhere, and `node tests/match.js 8 --hash` shows it.
- **Online.** `RN` holds an online match and is null in any other. Every browser runs the whole match, and for each thing one of them decides ([ONLINE.md](ONLINE.md)).

In the browser's console all of this is at hand: `BR.self.bag`, `BR.zone`, `brSeedQ = 8; brLaunch()`.

## File by file

The second line of every file says what it is for. The game:

| `js/royale/` | |
|---|---|
| `rules.js` | The match's own numbers: the island's size, how many play, the storm's phases, supply drops |
| `trainers.js` | The trainers, their faces, and the walking sprites of their Pokémon |
| `island.js` | A new island for every match: coast, towns, routes, woods and landmarks from one number |
| `bridges.js` | The bridges (`hs`): the line each one follows across the water, and how its deck, rails and shadow are painted along it |
| `maps.js` | The maps: what one consists of, how a region's coast, wild country and roads are made from it, and who lives there |
| `map_kanto.js` … `map_paldea.js` | One region each: its coast, towns, landmarks, caves, wild country and roads, its Leaders, villains and Champion (`champ`) |
| `where.js` | Which map a match is played on: the rule, surprises, today's, the small pictures and the cards to choose from |
| `regions.js` | The eight kinds of wild country (four on the First Island): where they lie, their ground, colours, scenery and landmarks |
| `ground.js` | The ground, painted texel by texel from our own colour ramps, and the marks fights leave on it |
| `pixel.js` | Drawing on the island's own pixel grid (2 px of the world to a pixel): layers, ellipses, rings, the pixel letters, health bars, attack warnings |
| `meadow.js` | Long grass and flowers, drawn blade by blade: wind, whoever walks through, burnt, cut and frozen patches |
| `feel.js` | Weight: squash and stretch, held frames, the camera's kick, footprints, dust, cast shadows |
| `smooth.js` | Running smoothly: the levels of looks, how sharp the canvas is, which pictures are drawn, ground painted ahead, the speed read-out, and what the hottest loops share |
| `finish.js` | Finishers: who has one, what charges it, the wind-up, whom it hits, what rivals do with one and against one, and what travels online |
| `finishfx.js` | How the eighteen finishers look: their grounds, what stands or falls there, the dimmed light, the name, the gauge and the button |
| `attackart.js` | Which effect of Mystery Dungeon each part of a move plays: by move (`AK_MOVES`), by type for the rest (`AK_TYPES`), for the eighteen finishers (`AK_FIN`), and the files `js/core/movefx.js` doesn't know (`AK_MORE`) |
| `attacks.js` | Playing them (`ak…`): what gathers, flies, trails, hits and lingers, beams, guards, boosts and conditions, all in the Pokémon's own whole pixels. Looks only, with random numbers of its own |
| `felled.js` | The storm tears down the woods round the last circle: which trees and when (from the match's number and clock alone), how they fall or fly, and what is left of them |
| `light.js` | The storm's wall and rain, the time of day, lamps, trees that shake, smoke, sparrows, butterflies and fireflies |
| `places.js` | Building interiors, walls and doors, walking, finding a way for the rivals, and ground kept ready in chunks |
| `caves.js` | The caves: where their mouths are, their shape, light and dark, lamps, who lives there, and how rivals go about in one |
| `furnish.js` | What stands in every room, and how it wears down, breaks and leaves the way open |
| `sea.js` | The surf, the sea's crests, and water that ripples round whatever moves in it |
| `props.js` | What floats on the water, buildings and other props, trees that sway |
| `combat.js` | Fights: levels, strength, aiming, hits, status and knockback |
| `moves.js` | Patches, holds, rampages, seeds, and moves that charge, build up or blow up |
| `items.js` | Tables: items, held items, TMs, learnsets, evolutions, habitats, wild tempers and rides |
| `rides.js` | Riding: the saddle, rides around the island, sky taxis, and drawing them |
| `growth.js` | The pace of a match: experience, levels, evolution and learning moves |
| `ladder.js` | The ladder: its steps, who is in your way on each, what counts, and its pictures |
| `plan.js` | A match from its number: the six partners on offer, the rules, who starts where, the storm |
| `mega.js` | Mega Evolution on the island: the Key Stone, and the raid that changes in front of you |
| `raid.js` | Each raid's big attack: the marks, what they do, how rivals get out of them, and how it looks |
| `legends.js` | The raids that only come to a region of their own: what each one's big attack does and what it is made of, their moves and HP. `raid.js` runs them |
| `weather.js` | Rain and strong sun: when they come, what they change, and how they look and sound |
| `ability.js` | Abilities: who has which, what they do in a blow, after it, with time and in the ball, and how they show |
| `fish.js` | Fishing: where the shadows are, the cast, the bite and the pull, what comes ashore, and how rivals do it |
| `fishkit.js` | How fishing looks and sounds: shadows, leaps, the rod, the line, the float and its ring |
| `berry.js` | Berry trees: where they stand, what falls, who eats it, who was sitting up there, and how rivals use them |
| `berrykit.js` | How berry trees look and sound: the trees in three stages, the berries, the word beside a tree, the marks on the maps |
| `elements.js` | Moves that change the island: grass that burns, water that freezes, electricity in water, cracked boulders and the chambers behind them, and how rivals get out of a fire |
| `elementskit.js` | How that looks and sounds: flames, ash, ice, lightning over the water, the boulders in four stages, the marks on the maps |
| `ruins.js` | The old chamber in one of the caves: where it is cut into the rock, the riddles, the letter stones, the golem that wakes, its goal, and all of it online |
| `dive.js` | The valleys under the sea: where the dark water lies, their shape and what stands in them, going down and up, who and what is there, the clams and their pearls, its goal, and all of it online |
| `ruinskit.js` | How that looks and sounds: letters with an eye, the carved wall and the paved floor, their light, the golem in its stone, the marks on the maps |
| `rocket.js` | Team Rocket, or the villains of the region: when they come and what they seize, the grunts and their boss, the stolen Pokémon, and the rivals who want it too |
| `rocketkit.js` | How Team Rocket looks and sounds: the people, the cage, the flags, the hall's red light, the news and the marks on the maps |
| `roam.js` | The legendary that runs: who comes, where it goes, what it notices, how it flees and when it stands, and its tracks |
| `roamkit.js` | How it looks and sounds: sparks, burning prints, ribbons, the news, the words over it, the paws on the maps |
| `outbreak.js` | Outbreaks: who, where and when, how they keep coming, the odds of a shiny one, the big one, and the rivals who go there too |
| `outbreakkit.js` | How they look and sound: the news with the crowd running in, rustling grass and lights, the hops, the marks on the maps |
| `alpha.js` | Alpha Pokémon: who and where, how they keep their ground, what they guard, what beating or catching one brings, yours from then on, and the same online |
| `alphakit.js` | How they look and sound: the red eyes (found in the sprite itself), the light they leave behind, the roar, the den, the name over their head, the news, the marks on the maps |
| `streak.js` | Catch streaks: how many of one kind in a row, what that brings, who comes out near you, whom an extra one teaches, the goal, and what is kept |
| `streakkit.js` | How they look and sound: the chain over your head, the small one beside the chance, the ring on the maps |
| `dare.js` | Dares: fifteen ways to make a match of your own harder, what each forbids and counts, when it is done, the goals, and what is kept |
| `darekit.js` | How they look: the emblems and stars, the notice board and its page, the sign in the match, the star on the result and on the trainer card |
| `duel.js` | A battle between two friends in a room: whom each brings, the ring, the start, sudden death, the score that is kept, and those who watch |
| `duelkit.js` | How it looks: the ring and its light, the card before it, the bars, the cheers, and the sheet where you choose your three |
| `ghost.js` | Beat my match: a whole match as the letters of a link, reading one, the ones that wait for you, and where the ghost is at any moment |
| `ghostkit.js` | How it looks and sounds: the see-through trainer and Pokémon, the pennant, the marks, who did better, the sheet and the card on the start screen |
| `palkit.js` | Friends as rivals, how it looks: the news as you land, the heart and the wave, the row on the result, the beach and the sheet on the Friends page |
| `champ.js` | A Champion: when and where they land, the ring, the challenge, the crown and what comes with it, and the rivals who want it too |
| `champkit.js` | How a Champion looks and sounds: the flight in and out, the ring and its banners, the crown, the news, the marks on the maps |
| `shapes.js` | Colour-blind help: the shapes, stripes and signs that stand beside a colour |
| `rain.js` | The falling rain and its splashes, and the rainbow after it |
| `regionfx.js` | The regions in motion: snow, heat, tumbleweeds, embers, lava, fog, tracks |
| `landfx.js` | The newer countries in motion: leaves that lie, fly up and fall, petals, bees and dragonflies, sunbeams, spores and what glows, the windmill's sails |
| `cavefx.js` | The caves' light, eyes in the dark, bats, drips and dust, the storm in there, and their small map |
| `roomfx.js` | The light in a room, its windows, and furniture that shakes, spills and falls apart |
| `score.js` | Which music plays when, and the island's own sounds: wind, waves, birds |
| `party.js` | Your party and pen: swapping, riding, releasing; and using what is in the bag |
| `squad.js` | A rival's whole team: which one it trains and when, which one it sends out against yours, and what a benched one learns |
| `bond.js` | The bond: the hearts a Pokémon has at its trainer's side, what they do, what a rival keeps and sends out because of them, and how they look |
| `catching.js` | Throwing a ball, and what happens next |
| `wilds.js` | Wild Pokémon: who lives where, how they behave, and the raid |
| `life.js` | What wild Pokémon do while nobody bothers them: eating, drinking, playing, hunting, rain and sun, herds and their young |
| `loot.js` | What lies on the ground, going out, and the drop from the airship |
| `goals.js` | Goals: what would help you most right now, its card, arrow and prize, and the steps of a first match |
| `practice.js` | The training island: the ten lessons, what each needs and when it is done, Professor Oak and Youngster Joey, and what does not happen there |
| `practicekit.js` | How it looks: the lesson's card with its keys, the pointing hand, the speech bubbles, and the last card |
| `marts.js` | Money, what the Poké Marts sell, buying and selling, and rivals who shop |
| `power.js` | The regions' own powers: Z-Moves, Dynamax and Terastal, where they are, what they do, what rivals and Champions do with them, the goals and what travels online |
| `nraid.js` | Raid night: where it is held, getting ready, the legendary's thirds and barrier, going down and coming back, the end, what is kept, and what travels online |
| `nraidkit.js` | How it looks: the sign on the ground, the bar at the top, the barrier, being down, the result and the cards to choose from |
| `martkit.js` | How money and the Marts look: the clerks, the mat, the coins, the marks on the maps and the shop's page |
| `trader.js` | The last trader: when and where they land, what goes on the scales, what the six things do, and rivals who trade |
| `traderkit.js` | How it looks: the balloon, the stall, Quill, the news and the marks on the maps |
| `powerfx.js` | How the powers look: the items and the places they come from, a giant that grows, the facets, the signs and the marks on the maps |
| `traderui.js` | The card with the four things, your bag and the scales |
| `camp.js` | Your camp: who lives there, the island, what they do all day, petting, berries and the ball |
| `campkit.js` | How it looks: tent, fire and lanterns, hearts and sleep, the buttons, and the picture on the start screen |
| `yard.js` | A camp of your own: what there is to put up, where it can stand, who plays with it, building, and the three tasks a week |
| `yardkit.js` | How it looks: each thing and how it gives, the box and its buttons, the telescope, the sheet where you choose |
| `visit.js` | At a camp together: who is where, whose page runs it, what the others are told, waves and presents |
| `visitkit.js` | How that looks: names, waves and hands, the presents on the blanket, and the Camp button in the room's list |
| `journey.js` | Your journey: badges over many matches, and each region's final match: its island, your three, the Champion, winning and losing |
| `journeykit.js` | How it looks: Leaders and banners, the light, words and result card, and the way through the regions on the start screen |
| `photo.js` | Photo mode: the camera, the light, the poses, its buttons and keys, and everything back as it was |
| `photokit.js` | The picture: its colours, focus and frame, the card, the file, and saving or sharing it |
| `album.js` | The photo album: the list of things to find, how the game knows what is on a picture, its stars, the store the pictures are kept in, the Snorlax on the road |
| `albumkit.js` | How it looks: the finder’s word, the album’s pages, a scene drawn from what is known, the line of pictures at the camp |
| `report.js` | Report a problem: the faults the page notices, what was going on, and the picture of it |
| `gyms.js` | The Gym Leaders: who is where, the challenge, the prize and the badges, and how their Gyms look |
| `fame.js` | The scene after a win, the Hall of Fame, and the picture of a match to share |
| `eggs.js` | Eggs: where the nests are, the egg you carry and how it warms, what hatches, and how nests, eggs and young ones look |
| `cup.js` | A cup with friends: three matches of a room, the points, the table after each and the podium at the end |
| `clip.js` | A clip of the winning moment: the last seconds before the win, the scene and a card, through the browser's video encoder into an MP4 made here |
| `clipsnd.js` | The clip's sound: what the game plays, kept beside the pictures, evened out and packed as the MP4's second track, and the button to hear it |
| `gift.js` | Giving your partner a Pokémon or an item: what can be given, how it gets there and back online, the rival who gives you things, the two GIVE buttons |
| `twists.js` | The day's twist of today's match: which day has which, its words and picture, who lives on the island and who you can start with on such a day |
| `winners.js` | Old friends: the Pokémon you have won with, on offer as a partner again |
| `partner.js` | The cards of the six partners on offer: stars from measured fights, how each fights, what it beats |
| `wish.js` | The Pokémon you look for: the ways to it on each map, how the six, the raid, the grass, the rods and the eggs keep it, the goal and the words on the start screen |
| `story.js` | How your match went: what is noted on the way, the map of it, the moments and the tip. And what makes a win count only once (`brOnce`) |
| `character.js` | What each kind of trainer is like: where they go, what only they do, what they leave and what they say (one table, `CR`), and the medal for knowing them all |
| `rival.js` | Your own rival: who they are, their partner, when they come, what they say and what is kept |
| `tower.js` | The Battle Tower: who waits on which floor, the helps, how the climb goes from floor to floor, leaving and coming back, what is kept |
| `towerkit.js` | How it looks: the tower and its sky, the balloon, the helps to choose from, the result, and the tower on the start screen |
| `pals.js` | Friends as rivals: who has played with you, who of them comes into a match and where they sit, what they catch, what they say, and who held out longer |
| `medals.js` | Medals: every one there is (`ML`), what counts for it, and what is kept. A new medal is one row, here or added by another file with `mlAdd`, and an emblem in `medalart.js` |
| `medalart.js` | The medals as pictures: emblems, metals, ribbons, and how the light falls on them |
| `medalkit.js` | A medal in a match, and the medals on the result |
| `medalcard.js` | The case and the sheet of all medals on the start screen, and the trainer card with its picture |
| `bots.js` | How the rivals think: threats, fleeing, finding a way, using items |
| `team.js` | Teams of two: who is with whom, places, what partners share, and a rival who plays beside someone |
| `match.js` | A match from start to end: `brStart`, one step of it (`brStep`), the storm, winning, leaving; and the camera |
| `online.js` | The online match: everyone runs the same island, and tells the others what they do |
| `hand.js` | When the host leaves an online match: who carries on, what they are told beforehand, how the match and the room change hands, and that there are never two hosts |
| `again.js` | A second chance in a room: the airship comes back once for whoever is out early |
| `watch.js` | Watching a match you are not in: the host's place for a watcher, and what stands in for a trainer on their machine |
| `calm.js` | A calm screen: whose turn it is among news cards, banners and tips, the feed's lines, room for every word over the island, what keeps quiet in a fight with a trainer, the camera making room on a phone, and what the small map leaves out |
| `trail.js` | The way there: the trail over the ground to your waypoint or your goal, along the grid the rivals walk by, for the arrow and the maps as well |
| `explore.js` | Explore: a region without storm or rivals; how strong a wild one is goes by the place, the hours, what happens and when, the team that travels with you, waking up at a Pokémon Center, the goals |
| `explorekit.js` | How its card on the start screen looks: you and your team on the road, by day and by night |
| `wonder.js` | The big things the island does: which, where and when, what comes down and what it leaves, the sea going out and coming back, the goal, and the rivals who go there too |
| `wonderkit.js` | How they look and sound: the news, smoke, fire, rocks and stars, the rings, the floor of the sea, the marks on the maps |
| `fossil.js` | Fossils: where they lie and which, digging, carrying, the labs and their tanks, who comes back to life, the goal, and the rivals who want them too |
| `fossilkit.js` | How that looks and sounds: the pits, the lab, the tank at work, the leap, the marks on the maps |
| `double.js` | Double battles: the second Pokémon at everyone's side, whom it goes for and where it runs, changing over, falling, choosing two |
| `dblkit.js` | How that looks: the rings at their feet, the spark between them, the scene on the start screen's card |
| `dblnet.js` | Double battles online: the second's row, events about it, its puppet, and whoever takes over |
| `hud.js` | Tips, buttons, the item bar, the party, choosing a partner, results and spectating; the part of the screen no notch covers (`brInset`: while the display is drawn, `vw` and `vh` are its size and `hudT()` sets its units; `hudAll` and `brUiAll` reach over the whole screen all the same) |
| `fresh.js` | A newer version is looked for as a match ends, and the next one loads it first and begins by itself |
| `keep.js` | A match on your own is kept as you play and goes on later: everything in `BR` as JSON (`kpOut`), and put in the place of a fresh one of the same number (`kpIn`). Also what PLAY starts: how long, or CONTINUE |
| `ahead.js` | The next island, made a few ms at a time while you look at the start screen, or behind the results: which match PLAY would begin (`nxWant`), the making (`nxBy`), and how a match takes it (`nxTake`) |
| `awake.js` | Keeps the screen on while you wait in a room or a match is on (a wake lock), for as long as somebody still touches it now and then |
| `keys.js` | Every keyboard: a key counts by where it lies when its letter is not a Latin one, and on a French keyboard for walking and switching |
| `keyset.js` | Keys of your own: what stands between the keyboard and the match (`kyIn`), the page with the keyboard, and the names of keys in the hints (`kbT`) |
| `controls.js` | A phone's buttons where you want them: where each stands and how big it is (`ctRun`), the page that moves them, and where the bag finds room (`ctBag`) |
| `replay.js` | How you were knocked out, once more: what is written down while you play (`krShot`), its clock and camera, and one picture of it drawn by the match's own `brRender` (`krDraw`) |
| `replaykit.js` | What the replay looks and sounds like: the two bars, your HP in steps, the card with who and what, its keys and its switch |
| `evoscene.js` | The close-ups: when one of yours evolves (`esFrame` its clock, `esCam` its camera) and for the last shake of a ball (`esLean`, `esPace`), its keys and its switch. `esDraw` is how every picture of a match is drawn |
| `evokit.js` | What they look and sound like: light in whole pixels (`esGlow`), the shape that grows (`esShape`), the pieces for each type, the card with the new stats |
| `throw.js` | Throwing with skill: who the ball would go at (`thMay`), pressing and letting go (`thDown`, `thUp`, `thPtr`), the ring (`thAt`, `thGrade`), and the throw in the match's next step (`thGo`) |
| `throwkit.js` | What it looks and sounds like: the ring, the stars and the way the ball will fly (`thRound`), the light behind a good ball (`thTrail`), the word as it hits (`thPop`) |
| `wide.js` | Full screen during a match, a switch in Settings and on the pause card (where the browser lets a page do it) |
| `who.js` | Who you are: the trainers to choose from, what brings each one, their sheet, and how a choice goes into a match |
| `draw.js` | Drawing Pokémon and trainers, items, balls, tags, the airship, water effects |
| `pokemon.js`, `bag.js`, `map.js` | The three tabs of the screen behind Tab: your Pokémon, the bag, the map with its waypoints |
| `mapzoom.js` | Zooming into that map: fingers, wheel, keys and controller, where it looks, and the real ground it shows close up (made piece by piece, a few milliseconds a picture) |
| `stacked.js` | Sprite stacking: trees, houses and the airship built from layers, so the view can turn |
| `fame_a.js` | The landmarks a fan knows, from Kanto to Sinnoh: the Pokémon Tower, the Bell Tower, the Space Center, the Valley Windworks and more. Each is built from voxels once, and `move` paints what lives on it; what stands in their rooms is at the end, their footprints are `MP_LMA` in `maps.js`. Its names begin with `fa` |
| `regionkit.js` | The regions' own models: pines, palms, cactus, crystals, mushrooms, and the four landmarks |
| `season.js` | The seasons: which one it is, and what the green country wears in it: its ground, trees, air and lights, and the setting |
| `landkit.js` | The models of autumn woods, jungle, flower fields and glowing wood, and their great things: the old maple, the temple, the windmill, the ring of mushrooms |
| `landmarks.js` | Landmarks and the great halls of the regions (`HS_LM`): one model each and what moves on it, by the look (`sty`) a town or a hall names in its map file |
| `townkit.js` | How a region's towns are built: ten ways to build a house, with the lamps and small things that go with each (`HS_KIT`, named by `th.k`) |
| `divekit.js` | How the valleys under the sea look: sand, reef and kelp, the light from above, the clams, the wreck and the temple, the bubbles you go through, the dark water and the marks on the maps |
| `cavekit.js` | The caves' rock, floors and pools, painted piece by piece, what stands in them, and their mouths outside |
| `roomkit.js` | Floors, walls and windows of every kind of room, and the furniture's models: whole, battered and in pieces |
| `fame_b.js` | The landmarks a fan knows, from Unova to Paldea: Prism Tower, the Ferris wheel of Nimbasa, Aether Paradise, Hammerlocke Castle, the academy of Mesagoza and more. Each is built from voxels once, and `move` paints what lives on it; their footprints are `MP_LMB` in `maps.js` |
| `render.js` | One picture of the match (`brRender`) |
| `qr.js` | The room’s link as a QR code: made here (`qrMake`), without any library or service, and its sheet |
| `room.js` | What the game keeps in the save, and the room: who plays online, and when |
| `tabs.js` | One progress for all open tabs: what another tab saves is taken over at once and added to what this one has, so nothing either of them has is lost; only a save code takes the place of everything |
| `lobby.js` | Royale your way: where a match starts, by what rules, or one from a number |
| `game.js` | What the shared code asks of the game (`GAMES`), its keys and buttons, and its frame loop |

What it shares with Pokémon Arena:

| `js/core/` | |
|---|---|
| `base.js` | Small helpers, `GAMES` and `PAGE`, and the start of the page |
| `data.js` | Every Pokémon with its stats, types and moves; the type chart; how each move plays; status |
| `mega.js` | Mega forms: the table, their numbers, and the light of a Mega Evolution |
| `assets.js` | Every download (`getAsset`, kept 30 days), the service worker's page side, the art atlas |
| `sprites.js` | Sprites by number: Sprite Collab's sheets, people, shiny colours, and who drew them |
| `save.js` | Settings and the save, kept in the browser; the save code |
| `ui.js` | Sheets, the Back button, toasts, text size, and the check for a newer version |
| `sound.js` | Synthesized effects, cries, music, Mystery Dungeon's move sounds, the game sounds in `assets/sfx/` |
| `screen.js` | The canvas, its size and sharpness, and smooth motion between steps |
| `fx.js` | Effects over the ground: lights, particles, hits, beams, bursts, clouds, ground shocks |
| `movefx.js` | Mystery Dungeon's move effects: which move plays which, loading and drawing them |
| `pixelfx.js`, `efk.js` | Pixel effects drawn by code; Effekseer for the big moments |
| `net.js` | Room codes, invitations, PeerJS, and what its errors mean |
| `input.js` | Controller, keys, mouse and touch, the pause card, the switches in Settings |
| `worker.js` | The service worker: what it saves, and when a saved copy answers |

How a name begins says where it belongs: `br` the match, `isl` the island, `rn` an online match, `rm` the room, `pt` the tabs of the start screen, `gd` the Pokédex on the start screen (what it holds is the game's: `brDex`), `px` the pixel grid, `wy` the way there, `md` the meadow, `pn` the partners’ cards, `ws` the Pokémon you look for, `ks` catch streaks, `da` dares, `fo` fossils (`FOL` how they look), `ru` the ruins (`RUK`), `dv` diving (`DVK` its pieces, `DVF` how things stand with the picture), `cr` what the rivals are like (`CR` the table), `ky` your own keys, `ct` your own buttons, `kr` the replay of a knock-out, `es` the close-ups, `th` throwing a ball, `ap` the Alphas (`AP_` their numbers, `APE` and `APF` the eyes and the trail), `db` double battles, `el` moves that change the island (`ELX` which plots burn and which water is frozen, `ELK` how it looks), `ex` exploring (`xp` followed by a capital its card and sheets on the start screen), `ie` the big things the island does (`IEM` the way through the sea, `IEL` how it looks), `dp` the pages of the tab Pokémon, `feel` weight, `pf` running smoothly (`PF_` its numbers), `lt` light and small life, `sg` a raid's big attack (`lg` followed by a capital or `LG_`: those of the regions' raids), `wx` the weather, `gl` goals, `pr` followed by a capital or `PR_` the training island, `gy` the Gyms, `fm` winning and the Hall of Fame, `ld` the ladder, `rv` your own rival, `ml` followed by a capital or `ML` medals and the trainer card, `lf` the wild Pokémon's lives, `hw` how your match went, `bgm` the music and the island's sounds, `mp` the maps (`MP` all of them), `mz` zooming into the big map, `rg` the wild country in them (`RG` the kinds, `rgf` what moves in them, `wl` what moves in the four newer ones, `RGL` their models), `cv` followed by a capital or `CV` the caves (`cv` alone is the canvas), `fu` rooms and furniture (`FUK` their models, `FUX` what moves), `fb` the landmarks from Unova to Paldea, `ab` abilities (`AB` what each does, `AB_OF` who has it), `fi` followed by a capital or `FI_` fishing, `be` followed by a capital or `BE_` berry trees, `rk` Team Rocket, `ro` followed by a capital or `RO` the legendary that runs, `ob` followed by a capital or `OB_` outbreaks, `cm` followed by a capital or `CM` the Champion, `cb` colour-blind help, `sy` a calm screen, `se` followed by a capital or `SE` the seasons, `sq` a rival's whole team, `pw` the regions' own powers, `nr` raid night (`NR_` its numbers, `nrPg` its sheet on the start screen), `vi` followed by a capital or `VI_` a visit to a friend's camp, `qr` the room's QR code, `du` or `DU_` a battle between two, `gh` or `GH_` a match sent to a friend, with you in it as a ghost, `pl` followed by a capital or `PL_` friends as rivals, `al` or `AL` the photo album (its card and sheet: `alb`), `yd` or `YD` what you put up at your camp, and the week's tasks, `bt` or `BT_` the Battle Tower (its card on the start screen: `tow`), `va` the clip's sound, `kp` a match that is kept, `ag` a second chance, `wa` watching, `ho` followed by a capital or `HO_` an online match that changes hands, `mt` money and the Marts; in the shared code `sc` sprites, `mfx` and `dfx` move effects, `pfx` pixel effects, `efk` Effekseer, `mus` music, `pad` the controller. Positions are in pixels of the island (8192 across), times in steps (60 a second).

## Trying a change

Serve the folder and open it: `node tests/server.js`, then http://127.0.0.1:8099/. Some things to put after the address:

| | |
|---|---|
| `?seed=8` | that match, on a card with START |
| `?royale=CODE` | join a room |
| `?fps=1` | the speed read-out in a match: pictures a second, the slowest, the level of looks, and COPY REPORT |
| `?sc=stand-in/` | drawn stand-ins for the Pokémon, for work without the internet (with `tests/server.js`) |
| `?peer=127.0.0.1:8099/peer` | rooms brought together by `tests/server.js` instead of the public server |
| `?sw=1`, `?sw=0` | with the service worker on a local server, or without it on the real one |
| `?sc=`, `?cry=`, `?mv=`, `?mfx=`, `?sd=`, `?art=` | another address for a kind of file ([HOSTING.md](HOSTING.md)) |

## Testing

```
node tests/run.js
```

| | What it does | Needs |
|---|---|---|
| `tests/match.js` | Eleven whole matches in node, played by a stand-in player, with the rules checked every second; partners in a team, the weather, the goals, that what the goal card asks for can be done (`asks`) and what should come comes (`comes`), that a Mega stays Mega until it faints (`mega`), raid nights won and lost (`nights`), the photo album (`album`), a camp built to your own taste and the tasks that bring you something for it (`yard`), the old friends you can start with (`friends`), eggs from the nest to the young one (`eggs`), what partners give each other (`gifts`), the day's twists (`twists`), poison and burns and who they count for (`bites`), the training island (`learn`), the Gyms, the regions, the caves, the rooms, the abilities, fishing, berry trees, the Marts, Team Rocket, the legendary that runs, the big attacks of the regions' raids (`legends`, in `tests/legends.js`), the medals and the Champion, and each region's own (`champs0` to `champs2`, three regions each); every region by three numbers, its Leaders and villains checked and beaten, and a whole match in each (`maps1` to `maps9`, written in `maps.js`; `who1` to `who9` only the Leaders and villains), and the rule that names one (`maps0`); and matches that are kept, brought back and compared value by value (`keep`), the ring where two friends battle, with twelve whole battles (`duel`), the letters of a match that is sent, with a match beside its own ghost (`ghost`), the Battle Tower (`tower`): who waits up there, the helps, leaving and coming back, whole climbs, and friends as rivals: who comes, with whom, what they catch, and that a match without them is the one it was (`pals`); and two at your side (`double`, in `tests/double.js`): choosing them, blows, falling, changing over, riding, the storm, the record; and moves that change the island (`elements`, in `tests/elements.js`): fire, ash, ice, shocks, boulders, chambers, a match brought back in the middle of it, and seven minutes of play with all of it (`scorch`); and the valleys under the sea (`dive`, in `tests/dive.js`): every step of them can be reached, who takes you down, the clams, the kelp, the way up, a match brought back from down there | node 18 or newer |
| `tests/net.js` | Online matches between several copies of the game, over a pretend line with cuts, reloads and frozen pages, knock-outs, money paid while a line is down, people who watch, hosts who leave, crash or come back late, moves that change the island (`element`, `elementmove`), a riddle solved together (`ruin`, `ruinmove`), friends under the sea (`dive`, `divemove`), and double battles through all of it (`double`, `doubleblows`, `doublemove`, `doubleend`) | node |
| `tests/room.js` | The room of an online match over a pretend matchmaking server, on pretend time: who holds the code when a host leaves, crashes, hangs or is cut off, that there are never two, that everyone gets back in, and that what was won meanwhile, the points of a cup and a badge or a medal's step, is theirs, once, that nobody is thrown anywhere as the host changes (`stands`), and that a guest's page knows of the others what it has to (`knows`), and battles between two whose line drops, whose host's page dies or where one of them walks out (`duel`, `duelline`, `duelhost`, `duelearly`) | node |
| `tests/browser.js` | The page on a computer, on a phone, with a friend and without a connection, the training island from the start screen to the last card (`learn`), a camp built by mouse, finger and keys (`yard`), a region's landmarks, halls and town kits (`town`), every kind of house wrecked and looked at (`wreck`), the release notes after an update (`news`), the steps for a Home Screen (`home`), every row in Settings (`sets`), the close-ups of an evolution and a catch (`evolve`), a ball thrown with the ring by key, mouse, finger and controller (`throws`), a dive into both valleys at three sizes of screen (`dive`), that no two things to tap lie over each other at thirteen sizes, for either hand (`taps`), a room whose host comes back after the phone threw the page away (`back`), the same in the middle of a match (`lost`), the screen that stays on (`awake`), the display and the start page beside a notch, set as the browser knows it (`notch`), a save code carried from one phone to another (`code`), a whole match with nothing but a controller (`pad`), keyboards of other languages (`keys`), full screen on and off (`wide`), the sky taxi and a full bag by touch (`fly`), every raid with its own attack and the sea past the border of the map (`raids`), every Gym from the inside with a whole challenge on each map (`gyms`), all nine Mega Evolutions (`mega`), the Pokémon screen pressed at random with nothing lost or doubled (`mons`), every word of the start page and the sheets in full at three sizes of text (`words`), every room and every stretch of all ten maps drawn, and each step of the picture broken on purpose (`lands`), every move used once, drawn to its end and seen to do harm (`moves`), parts of the match broken on purpose while it runs (`nets`), every word of the start page inside its card and every message inside the screen (`cards`), a page that stays open past midnight or into a newer version (`days`), the game in two tabs and what each keeps (`tabs`, and `tabs2`: a match that waits, both saving at once, a save code while the other one is asleep), and that the line an online match shows while it waits lies on nothing at twelve sizes of screen (`note`), a cup of three friends to its podium (`cup`), and the clip of a win from the fight to the file, smaller where it takes too long (`clip`), the two GIVE buttons and what flies over (`gifts`), and two friends who battle while a third looks on (`duel`), and once more from a camp (`duels`), and the link of a match from the sheet it opens to yours sent back (`ghost`, on a phone `ghosts`), the Battle Tower from its card to the end of a climb, on three screens (`tower`), and two who play in a room and then meet as rivals in a match of one's own (`pals`), and the replay of a knock-out from the last blow back to the result card, on three screens (`replay`). `--shots <folder>` keeps pictures. `gone` stops, cuts off and kills the pages that run a match; six minutes, so it only runs when named (Linux) | Playwright |
| `run.js files` | One version number everywhere, every file and link is there, and the shared code is as it came | node |
| `run.js code` | Every script can be read, the big effects that play are fetched, names used where they may not be, and the usual slips (the layer check) | ESLint 9 for the last two |

The rest of `tests/` is what these share: `load.js` puts the game into node, `player.js` is the stand-in player, `pupil.js` the one on the training island, who does what the card says, `duel.js` lets two rivals fight it out in an open field, `server.js` serves the page and brings rooms together, and `many.js` runs several cases side by side.

What needs something that is not installed is skipped, and `run.js` says so. `node tests/run.js match` runs one part alone. For all of it: `npm install --no-save eslint@9 playwright && npx playwright install chromium`.

**Did I change more than I meant to?** `node tests/match.js 8 --hash` prints one number for everything in the match, every five seconds. With `PAGE=<another copy's index.html>` it does so for another version: where the numbers are the same, the match is the same. The numbers part at the first second something is different.

**What does the game really do?** `tests/load.js` puts it into any script of your own, so that a number can be asked for instead of looked up: `require('./tests/load.js').load().run('BR_CLK')`. The numbers in [GAME.md](GAME.md) were checked that way and against the code.

**What is an ability worth?** `node tests/duel.js` plays every one against fifty others, with it and without, and prints how many more duels it wins. Use it when you change one or add one.

**Fair to people.** `tools/humanbots/` plays with human reaction times and aim. Use it when you change how hard something hits, how fast it comes or how rivals think: being beaten by a machine that never blinks is no fun.

## Running smoothly

Since 2.36.0 (`js/royale/smooth.js`). The match runs 60 steps a second on every machine; what gives way on a slow one is the picture, in levels:

| Level | | What goes |
|---|---|---|
| 0 | full | nothing |
| 1 | a softer picture | the canvas has fewer dots (1.2 a point in place of 2 on most phones, a third of the area), and a screen of 120 Hz is drawn 60 times a second |
| 2 | fewer small looks | `FEEL.lite`: shadows of bodies, haze, fog, small flakes, wings |
| 3 | calmer | cloud shadows and swaying trees (they fade out in a second or two) |
| 4 | 30 pictures a second | every second picture |

LOOKS in Settings and on the pause card: AUTO goes down and up by itself, FULL stays at 0, LIGHT begins at 2 and never shows more. `pfJudge` decides, once every 1.5 seconds, from the mean of the best nine tenths of the times: two looks over 20 ms (one, if it is over 36) and it goes a level down; 12 seconds under 18.5 ms with at most 12 ms of our own work and it dares one up. If that was too much, the next try waits two and a half times as long, up to five minutes, so it doesn't flicker. A phone that keeps its screen at 30 to save power is noticed (three levels gain nothing) and gets its looks back. The level lasts from match to match and visit to visit.

- **The wait before a match** (since 2.62.0, `ahead.js`). An island takes a computer half a second to make and a weak phone over three, and its first picture as long again. So everything that makes one is written in steps (`function*`, a `yield` every few ms: `islBuildBy`, `islMakeBy` and what they call), and `nxTick` works at the next one while the start screen is idle: the island, who lives where, the airship, the six partners' pictures, the ground under the airship, the effects' engine, the models. `islRun` does all the steps at once, for everyone who can't wait. It is the same island either way, as every step draws from the island's own number, never from `Math.random`: whoever adds a step must keep it so. Nothing happens for 0.7 s after you touch anything. PLAY takes it as far as it has come. On a first visit it begins while the game is still coming in (since 2.81.0, `nxSoon`, which looks into your save by itself, as it hasn't been read yet), stops once the island stands and goes on when everything is there (`nxAll`).
- **The start screen at rest** does next to nothing: its little scenes ask for a picture 12 times a second (`pgNext`), and the Pokédex' pictures are looked for when something moved (`gdLook`), as 900 observed cards took half of a slow phone's time.
- **A level changes no match.** Bots go by how far you see (`brViewW`), so `brZoom` goes by the full sharpness, whatever the canvas has. A softer canvas still covers each texel of the ground with whole dots (`pfRes`).
- **A new look that costs something** asks `FEEL.lite` (level 2), or multiplies by `pfCl` (1, and 0 from level 3 on, with a fade).
- **Fewer pictures** (`pfDue`): paused 10 a second and 2 once you leave it alone, a screen you only read 30, with the match behind it as before.
- **Nothing big in one picture.** The ground is painted in pieces of 64 x 64 texels before it comes into view (`pfAhead`; the whole island while you fly, then what is round you, and the rest only where the last picture left room), what is in view and unpainted after a jump at once, the models of the scenery are built while the starter card is up, the big ones first (`STK.prebake`).
- **Long functions are cut up on purpose.** V8 never speeds up a function of more than 60 kB of its byte code, and starts over with one of its parts guessed wrong. That is why `brStep` hands over to `pfBot`, `pfMons`, `pfShot` and `pfRest`, and `brRender` to the functions inside it. Keep it so.
- **A fault costs one thing, not the match.** Each part of a step runs through `brTry` (each trainer, each Pokémon, each shot, the storm, the weather …) and each step of the picture through `safe`. What breaks is left out, `brOops` reports it once, a moment later, and the rest goes on. In the tests without a browser `brOops` throws at once (`load.js`), and the browser tests fail on what it reports, so nothing is hidden. A new part of the match or of the picture gets the same.

**Measuring.** `node tools/smooth/measure.js town rain --old ../before` puts scenes of two copies on a pretend phone (`--view land`, `--slow 4`: a quarter of this machine's speed) and times them in turns, so that a busy machine is unfair to neither. `--garbage` and `--prof` say what is thrown away and where the time goes, `--count` what the graphics are asked for, `--same` whether both draw the same points, `--levels 0,2,3` what the levels save, `--long` lists the freezes of a whole match and its memory, `--start` times PLAY. The top of the file lists them all. From a real phone, ask for a report: `?fps=1` or SPEED READ-OUT in Settings, then COPY REPORT. It has the screen's size, the level, and the times by what was going on; it says nothing about who plays, and the game sends it nowhere.

## The tools

| `tools/` | |
|---|---|
| `release.js` | A release: the version number everywhere it stands |
| `sync_core.js` | Brings the shared code over from Pokémon Arena |
| `eslint.config.mjs` | The layer check |
| `humanbots/` | Plays at a person's pace: catching, a duel with one wild Pokémon, the partners against each other (`partners.js` ranks every candidate, in node, in a minute; with `first` at the end, a region's against those of the First Island), who lives where in each region and how much of it is its own (`homes.js`), how hard each raid, each Gym Leader, Team Rocket and each Champion should hit and how hard the legendary that runs is to catch (`raids.js`, `gyms.js`, `rocket.js`, `champ.js` and `roam.js`, the same; `MAP=johto` for a region's own), whether doing what the goals say helps you win (`goals.js`, ten minutes), how hard each region's final match is (`journey.js`, a minute), how far up the Battle Tower somebody gets (`tower.js`, a minute), a walk past wild Pokémon. Each script says how to start it |
| `smooth/` | What a picture costs, scene by scene, on a pretend phone, and one version against another (see Running smoothly) |
| `lobby_pictures.js`, `make_icons.py` | The start screen's pictures and clips, taken from the game itself, and the app icon |
| `build_br_moves.py`, `build_br_items.py` | The learnsets and TMs, and the item icons |
| `add_kinds.js`, `add_lines.js` | What kinds that are new to the game need: moves, TMs and weight; evolutions, abilities and rides. Both read them from @pkmn/dex (`PKDEX=`) and change nothing for the older ones |
| `import_gen4_trainers.py` (with `gen4_manifest.json`), `hgss/`, `ground/`, `town/`, `sfx/`, `pmdfx/`, `efk_export.py`, `pixelfx_bundle.mjs` | Trainers, scenery, sounds and effects from their sources. [ASSETS.md](ASSETS.md) says which makes what |
| `airship/`, `sea/`, `surf/` | The drawings that the airship, the sea's crests and the surf are built from |
| `spritestack/` | The first try of the stacked view. The game does not use it |
| `import_gen5_trainers.py` (with `gen5_manifest.json`), `import_trainers.py`, `polish_trainers.py` | They made earlier sets of trainers. Kept for reference |

## Releasing a version

1. Write what changed at the top of [CHANGELOG.md](CHANGELOG.md), for the people who play. If the game works differently now, change [GAME.md](GAME.md) and the game's own How to play (in `index.html`) with it; [ONLINE.md](ONLINE.md) for what travels between browsers, and [ASSETS.md](ASSETS.md) for a new picture or sound.
2. `node tools/release.js 2.22.0` sets the number, the date and the `?v=` of every file. Never change a file the game loads on `main` without this: browsers would play a mix of old and new. (`docs/`, `tests/` and `tools/` are free: the page loads none of them.) And a room lets in only people with the same version.
3. `node tests/run.js`.
4. Commit and push to `main`. GitHub Pages has it online a minute or two later, and an open page offers to update.

## Changing the shared code

`js/core/`, `css/core.css`, `assets/arena.png`, `assets/efk/`, `assets/music/`, `assets/sfx/` and `assets/vendor/` belong to both games and are kept up in Pokémon Arena. `core.json` says which version of it they came from. To bring in a newer one:

```
git clone https://github.com/stev3n47/pokemon-arena ../pokemon-arena
node tools/sync_core.js ../pokemon-arena --check     # what is different there
node tools/sync_core.js ../pokemon-arena             # take it over
node tests/run.js
```

If you change a shared file here, the next sync stops and names it. Make the same change there first, or it is lost. When the two games no longer want the same thing, stop syncing: delete `core.json` and `tools/sync_core.js`, and the code is this game's own.

## How it is written

- `'use strict'` at the top of every file, `function () {}`, no modules, no libraries but those in `assets/vendor/`.
- Lines are long and packed. A comment says why, not what, and stands at the end of a line or in `/* */`: a `//` in the middle would swallow the code behind it.
- "since 1.x.0" in a comment is a version of Pokémon Arena ([HISTORY.md](HISTORY.md)), "since 2.x.0" one of this game.
- Before you add a top-level name, search for it: two files can't declare the same one.
- Words for players are plain and short, say what to do, and write Pokémon with its accent.

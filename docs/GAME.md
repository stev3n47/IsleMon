# How the game works

Everything the game does, as it is now, with the numbers. How it got there is in [HISTORY.md](HISTORY.md) and [CHANGELOG.md](CHANGELOG.md).

"In tests" means scripted runs of whole matches. Where a person's play is measured, the stand-in player has human reaction times and human aim (`tools/humanbots/`).

- [A match](#a-match): number, partners, the drop
- [The maps](#the-maps): the nine regions, and which one you play on
- [The island](#the-island): towns, landmarks, buildings, water
- [Wild Pokémon](#wild-pokémon): where they live, tempers, catching, shinies
- [Your Pokémon](#your-pokémon): party and pen, levels, moves, TMs, held items, healing
- [Items](#items)
- [Fighting](#fighting): aim, damage, moves worth knowing
- [Getting around](#getting-around): riding, rides for anyone, sky taxis
- [The storm, supply drops and the raid](#the-storm-supply-drops-and-the-raid)
- [Rivals](#rivals)
- [The end, and your record](#the-end-and-your-record)
- [Medals and your trainer card](#medals-and-your-trainer-card)
- [Your camp](#your-camp)
- [Battle a friend](#battle-a-friend): three winners each, in a ring
- [Your journey](#your-journey): badges over many matches, and the final match of each region
- [Moves that change the island](#moves-that-change-the-island): fire, ice, electricity, boulders
- [Ruins with riddles](#ruins-with-riddles): the old chamber, and who sleeps there
- [Explore](#explore): a region to yourself, without storm or rivals
- [Raid night](#raid-night): all of you against one legendary
- [Royale your way, and links](#royale-your-way-and-links)
- [Controls and screens](#controls-and-screens)
- [How it looks and sounds](#how-it-looks-and-sounds)
- [Photo mode, and reporting a problem](#photo-mode-and-reporting-a-problem)

Playing with friends has a page of its own: [ONLINE.md](ONLINE.md).

## A match

24 trainers, about 25 minutes (15 until 2.24.0). You have 100 HP, and so has everyone. Your Pokémon fight for you; at 0 HP you are out, whatever Pokémon you have left.

**The match's number.** One number decides everything that is settled before the first step: the island, the six partners, the 23 rivals with their skill, Pokémon and landing spots, the airship's path, every item ball and what is in it, the 130 or so wild Pokémon that are there from the start, the six storm circles, the supply drops, and the raid with its landing spot. Each of these is drawn from its own stream of random numbers (`brRng`), so changing one, such as fewer rivals, leaves the others as they were. What happens during the match is not repeated. The number is in the corner of the partner card and of the result. SAME MATCH on the result plays it again, and PLAY AGAIN draws a new one.

**Today's match.** Every day has a number of its own (`brDaySeed`), since 2.37.0 a map of its own (`mpDayMap`) and since 2.51.0 [a twist](#a-twist-every-day) (`twOf`), worked out from the date where the player is, so everyone gets the same match on the same date. Its rivals are always of normal difficulty, it does not move you on the ladder, and your own rival is not in it. It counts in the record like any other match. How the first try went (place, KOs, catches, time, and since 2.13.0 the team) is kept until the next day's, to share. A match that is still being played at midnight belongs to the day it was started.

### A twist every day

Since 2.51.0 today's match has one rule of its own, the same for everyone (`twists.js`). Twenty-one of them take turns, a day each; with ten maps, the same twist comes to the same map again after 210 days. The card on the start screen, the partners' card and the first hint in the match say what it is. The match counts for your record as it always did, and a link to it opened after its day is a match like any other, without the twist.

| Day | What is different |
|---|---|
| **Mega day** | Everyone starts with a Key Stone, rivals too, and all six partners can Mega Evolve once they are fully grown. |
| **Egg day** | 27 nests instead of nine, six of them golden, and eggs hatch twice as fast. |
| **Glitter day** | One wild Pokémon in 20 is shiny, not one in 300. |
| **Growth day** | Twice the EXP for everyone. |
| **Eevee day** | Everyone starts with one of Eevee's eight evolutions. |
| **Payday** | Everyone starts with ₽5000, and whoever you beat pays you double. |
| **Little giants** | Everyone starts with one of the eleven that also come out of golden eggs, like Dratini, Larvitar or Beldum. |
| **Friendship day** | Whoever you catch has two hearts at once. |
| **Rainy day, Sunny day** | The same weather from start to end. |
| **Full bags** | Everyone sets out with the full bag of *Royale your way*. |
| **Sale** | Everything at the Poké Marts costs half. What you sell brings as much as ever. |
| **Water, Fire, Grass, Electric, Ghost, Ice, Dragon, Fairy and Fighting day** | Every wild Pokémon on land is of that type, in caves and berry trees too, and on Water day those in the water as well. Where too few of them live on an island, some from elsewhere are there for the day. Partners, rivals, the raid, whatever roams and those that keep a cave's treasure stay as they are. |

**How long.** Over PLAY you pick 25 minutes, 15 minutes (the shorter clock, below) or a quick match, and the page remembers it (`st.brn`, since 2.25.0). A match from a link is played as the link says, unless you pick a length after all.

**Quick match.** 12 trainers on the ground inside the first circle, at Lv 12 with two Pokémon each and the bag of a late start, and a storm that takes 0.6 of its usual time. In tests between rivals it took 5 to 6½ minutes, with half of the knockouts by about 4½. The raid is announced as it begins. It has a record of its own (`st.br.q`), and what you catch counts in your Pokédex.

**Double battles** (since 2.84.0, `double.js`). With this rule everyone starts with two partners, and both of them are out. Its card stands on the start screen once you have played a match, and takes the map and the length chosen over PLAY; in the rules it is the row *Battles*.
- **You steer one, the other fights by itself.** It goes for whoever you have locked onto, else for whom you hit in the last five seconds, for who hits you, or for a wild one that is after you, up to 420 px (26 m) from you, and it runs no further than 130 px. It leaves a wild one under 35% HP for your ball, and your partner in a team alone. With nobody to fight it runs along on your other side.
- **Changing over:** a tap on its picture, Q and E, or LB and RB. Nothing goes back into its ball for that, so it takes no time; half a second must lie between two. Picking a third one puts it in the place of the one you steer.
- **Falling.** While one stands, nobody can hurt you. If the one you steer faints, the other takes the lead at once and there is no truce, since you are not in danger. The next in your party takes the free place after the usual moment.
- **In the saddle, on a taxi and in the air** both of them rest: the second waits in its ball until you get down.
- **Medicine** goes to whichever needs it more. The storm takes from both. The second earns three quarters of the experience the first one does, where one in its ball earns half or more.
- **Balance.** Twice as many blows fly about, so between trainers a hit does 0.65 of its damage to a Pokémon and 0.4 to a trainer, and a win is worth 0.65 of the experience. In tests the last few fall a little earlier than in single battles, and levels come out about the same, in a quick match a few lower.
- **Rivals** steer two as well: they change over when one is worn, heal or call back the second, go for the one of yours their moves do more to, and leave a fight when both are worn.
- **What counts:** double battles have a record of their own (`st.br.d`) and count for the ladder, medals and the Hall of Fame. Not on the training island, a raid night, at the League or in a battle between two.

**Teams of two.** With this rule everyone in the match is in a pair (`team.js`), and the last team with someone standing wins, both of them. The number of trainers is made even, four at least.
- **Who is with whom.** People come first, in the order of the room's list, two by two. Whoever is left over gets a rival, and so do you when you play alone.
- **No friendly fire.** Moves, patches, blasts, holds and seeds pass a partner by, and shots fly through them.
- **Shared experience.** What one gets for beating a Pokémon or a trainer, the other gets half of as well, within 700 px (44 m) and in the same building or both outdoors.
- **A rival as partner** jumps just after you, comes back when it is more than about 190 px away, takes on those who have just hit you first, and leaves a wild Pokémon that you are fighting to you. It keeps inside the circle, and waits for you there.
- **Giving** (`gift.js`, since 2.54.0). GIVE stands in the bag (one item with each press) and on the Pokémon screen (twice, as it is not a small thing), on G, on L3 and X with a controller. Partners have to be within 700 px and in the same building or both outdoors, on the ground, and the other needs room for it. What cannot go: a Mega, the last one that can fight, one that is just evolving or held.
  - What it holds, its vitamins, moves, HP and colours go along. Its bond starts anew; given back, it has its hearts again, and the levels grown in between count.
  - One that evolves with a Link Cable evolves as it changes hands. No cable is used up.
  - It goes into the party, or into the pen when that is full. A rival with three only takes one that is stronger than its weakest, as when it catches one. It counts in the Pokédex of whoever gets it.
  - A rival as partner gives too, at most one thing every 45 s, near you and never with a foe about: a stone one of yours evolves with, a Revive, a potion, a drink, or three balls when you have none.
- **Places** count teams: #2 of 12. When you go out first, yours is settled once your partner is out too. The record is separate (`st.br.t`), and what you catch counts in your Pokédex.

**A second chance and watching** are for rooms (since 2.26.0): whoever is knocked out before the third circle is marked comes back once by airship, with their strongest Pokémon and a small bag, and whoever comes to the room during a match can watch it. [ONLINE.md](ONLINE.md) has both. Alone there is none: the next match is one press away.

**Partners.** Each match offers six partners drawn from its number: three true starters, one Grass, one Fire and one Water, of any region, and three more from a list of 22. No two of the six share a type, so each is another choice. That is the First Island; [a region](#the-maps) offers its own.

| | |
|---|---|
| Grass | Bulbasaur, Chikorita, Turtwig, Chespin, Rowlet, Grookey, Sprigatito |
| Fire | Charmander, Torchic, Chimchar, Tepig, Fennekin, Litten, Scorbunny, Fuecoco |
| Water | Squirtle, Totodile, Mudkip, Piplup, Oshawott, Froakie, Popplio, Sobble, Quaxly |
| The others | Machop, Riolu, Magnemite, Mareep, Shinx, Beldum, Aron, Pawniard, Honedge, Bagon, Gible, Axew, Jangmo-o, Frigibax, Phanpy, Drilbur, Geodude, Ralts, Togepi, Grubbin, Starly, Rookidee |

All of them were measured by letting them fight: every first stage with a good line, one against one, both sides played alike, at six levels from 5 to 35, with the best moves each can know by then (`tools/humanbots/partners.js`). Those that kept losing (Pikachu won 29 of 100 fights) are not on offer: Pikachu, Abra, Gastly, Dratini, Nidoran, Zorua, Treecko, Cyndaquil, Snivy and others. They live on the island all the same. Those on the list win 38 to 72 of 100 against each other; what some regions offer of their own is spread wider. In 5,000 numbers each Fire, Grass or Water starter is offered in 10% to 15% of matches, and each of the others in 11% to 16%. A line on each card says what it becomes and when, and when it carries you: "→ Charizard at 25 · flies", "→ Machamp at 27 · rides at 20".

**What a card tells you** (since 2.78.0, `partner.js`). One to three stars say how easy a partner is to win with. They are measured: every partner that any region offers fought all the others, some 275 fights each (`PN_W`): three stars from 58 wins in 100, two from 42. Under them stands what is best about it and where it fights ("Tough, up close", "Fast, from afar"), set against all the other partners, and which types it beats. In your first three matches the one that wins most is marked GOOD START. The ability has its line at the foot of the card when you point at one. On a phone held sideways the six cards lie down, picture left and words right, so they are read at full size. The training island shows none of it, as nobody can go wrong there.

**Old friends** (since 2.49.0, `winners.js`). Whoever has a win in the Hall of Fame sees more on that card than the six: the Pokémon they have won with, as the young ones they once were, the newest win first. A Charizard from a won match comes as Charmander. It is worth no more than another partner: the same level, the same one heart. One that was shiny is shiny again.

- **Who can come:** every kind that grows up, if its youngest form has base stats of 360 or less. Above that they beat the partners on offer too often: Munchlax won 89 of 100 fights. So Snorlax, Lapras and the legendaries stay in the Hall. Weak ones may come: a Magikarp, if you like.
- **How they show:** five at a time beside the six, four in a row below them on an upright phone; *More* goes on to the next. Keys 7, 8 and 9 take the first three. The line at the foot says how often each has won with you, and as what.
- **Where not:** in today's match, which is the same for everybody, and on the training island. With friends each sees their own, and the others see what was chosen.

**The drop.** The airship crosses the island in about 35 seconds. Its way is drawn from the match's number; if that has more than 3½ seconds of open sea below at a stretch, it comes from another side (since 2.46.6, `brShipWay`). Under the word to jump a line says what is below just now, or which town is in reach, with an arrow to it (`brBelow`). Its line is on the minimap, and on the big map you can watch it fly, set a waypoint for your drop to glide to, and jump from there. Leave when you like, and steer up to about 960 pixels from where you jumped. Click or tap the spot to land on: a dashed line and a target ring show where you are heading, and a dashed ring how far you can still reach. WASD or the stick steer by hand instead.

For your first half minute on the ground no rival starts a fight with you, unless you hit it first.

## Goals

A card under your party shows one goal: the thing that would help you most just then (`goals.js`). The game looks at how things stand three times a second. Every kind of goal says how much it would help, from 0 to 100, and the best one goes on the card. It stays until it is done or pointless, or until something matters clearly more; in a fight only something urgent replaces it.

| Goal | When |
|---|---|
| **Get into the next circle** | you are outside it, more urgent the further you have to go in the time that is left |
| **Catch a Pokémon**, a second, a third | you have none that can fight, or fewer than three. It picks one that is near, not too strong and not one you have |
| **Find some Poké Balls**, **pick up 3 item balls** | you have nothing to catch with, an almost empty bag early on, or hardly any medicine later |
| **Heal**, **revive**, **send out another**, **rest at the Pokémon Center** | what is out is badly hurt, by what you carry and what is near |
| **Catch up: reach Lv 14** | the middle level of the others is above yours, more urgent the further you are behind. Otherwise it says *Stay ahead*, which is the goal when nothing else is |
| **Grow closer to Charizard** (since 2.44.0) | one of yours is within two levels of its [next heart](#your-pokémon), and the others aren't ahead of you |
| **Evolve**, **use your Rare Candy**, **Mega Evolve**, **bring one from the pen** | it is possible now, or within two levels |
| **Take on the raid**, **take its prize**, **get the supply drop** | you are not behind the others, within four levels of the raid and healthy; the drop is within reach |
| **Fish up a Pokémon** (since 2.23.0) | early on, with room in your team and a ball to throw, when a shadow swims off a shore near you |
| **Stock up at a Poké Mart** (since 2.27.0) | you have money, a Mart that is open is near and safe to walk to, and it has what you lack: balls, a Revive, a stone that evolves one of yours, medicine, a Rare Candy |
| **Shake a berry tree** (since 2.28.0) | what is out is hurt, you carry nothing for it, and a ripe tree of the right kind is near |
| **Throw Team Rocket out** (since 2.29.0) | they are here, the way is safe, you have two healthy Pokémon, and their boss is no more than three levels above you |
| **Catch Raikou, Entei or Suicune** (since 2.30.0) | the one that runs is about, you carry three balls or more and two healthy Pokémon, and it is no more than four levels above you. It says where it was last seen and, close by, what to do |
| **Go to the Sandshrew outbreak** (since 2.71.0) | one is on, the way is safe, you can be there in time and what you have out is healthy. There it says how many are left, and when one of them is shiny |
| **Go to the volcano**, **to the beach** or **to the meteor shower** (since 2.82.0) | the island is about to do something big, the way is safe and you are fit. There it names what lies nearest (**Get the Fire Stone**), and on the way through the sea it sends you **Back to the beach** 15 seconds before the tide turns |
| **Beat the Champion** (since 2.32.0) | they are in their ring or about to land, nobody else is at it, the way is safe, you have two healthy Pokémon, and theirs are no more than five levels above yours. In the ring it says how many are left |
| **Swap what you don't need** (since 2.58.0) | Quill is there or about to land, you have not swapped yet, the way is safe and what you carry is worth one of the four things |
| **Fetch the region's own power** (since 2.67.0) | Alola, Galar and Paldea: one of the five spots is near and you carry none |
| **Use it** (since 2.67.0) | you carry one, and a trainer or the raid is close |
| **Beat a rival** | one close by that you are clearly stronger than: by level, number of Pokémon and how hurt it is. The later in the match, the bolder. With three left, whoever is there |
| **Keep away** from a rival or the raid | a rival near you is four levels or more above you; the raid is right beside you and you can't win it yet |
| **Be first in the middle** | late in the match |

- **The arrow** hangs over the target when you can see it and circles you, pointing the way, when you can't. A ring marks it on the minimap. In a storm its own violet arrow shows the way.
- **The trail** (since 2.87.0) lies on the ground from you towards the goal, or towards your waypoint, which comes first: small arrowheads, up to 330 px (20 m) ahead, with a light that runs along them. It is the way a rival would walk, from the side of the hedge you stand on (round rock, deep water and walls, through the shallows only where that is much shorter), looked for again when you leave it or the target moves. The arrow points along it, the distance is the length of the walk, and both maps show it as a dotted line. Indoors it leads to the door, in a cave to the mouth on the waypoint's side. None in a fight, on a ride, in the air, and where there is no way on foot (then the arrow points straight). TRAIL in Settings turns it off.
- **The prize** is what you are shortest of when the goal comes up: a Revive, balls, a Rare Candy if the others are two levels ahead, two if it is four, a drink for yourself, medicine. If you lack nothing it varies. Goals that pay for themselves (healing, the raid) bring none.
- **Nothing that gets away.** If you come no nearer to a target and it gets no weaker for eight seconds, it is left alone for 25, and the card shows something else. While you chase one that runs, everyone else gains levels.
- **Not that one?** Tap the card, and another takes its place for a minute and a half.
- **Only people have goals,** and they are the same online: each machine sees to its own player's. GOALS in Settings and on the pause card turns them off.
- **Do they help?** A stand-in player with a person's aim and pace played 16 quick matches twice, matches the goals had not been tuned on: doing what the card says it came 1.6th of 12 on average and won 10, going its own way 5.3rd and won 3 (`tools/humanbots/goals.js`). Where it went wrong before shaped the rules: it chased rivals who ran, went to raids while the others gained levels, and still looked for wild Pokémon with two rivals left.

**Your first match** shows you how, in five steps on the same card: walk to a calm wild Pokémon, attack it, throw a ball, pick up an item ball, stay in the white ring. The button a step speaks of is ringed. What can't wait comes first (since 2.46.3): healing, sending out someone fresh, a Pokémon Center when nobody can fight, or keeping away from somebody too strong. Until the first four are done, two and a half minutes at most, no rival starts a fight with you, and the ordinary tips wait. A tap on the card skips a step. How far you got is kept (`st.gd`). Someone with a record is not shown round; *How to play* has a button that shows the steps again. Steps you did on the training island are left out.

## The training island

Since 2.33.0 (`practice.js`): the game, learnt by doing it, in ten lessons and about five minutes. The start screen offers it to anyone who has never played, right under the title. For everyone else it stands beside *Royale your way*, and in *How to play*. It is for one player, never in a room.

| | Lesson | Done when |
|---|---|---|
| 1 | Walk to Professor Oak | you are there |
| 2 | Attack a Pidgey | it is beaten, or caught |
| 3 | Weaken a Pikachu and throw a ball | it is caught. Every ball holds here |
| 4 | Send out the other one | it stands beside you |
| 5 | Roll out of a Voltorb's ring | you rolled and were not hit. From the second try on, a roll is enough |
| 6 | Pick up an item ball and heal | a Potion is used |
| 7 | The Pokémon Center | the mat has healed your team |
| 8 | Ride a Rapidash | you have ridden 210 pixels |
| 9 | Get inside the white ring | you are in it as the storm closes |
| 10 | Beat Youngster Joey | his Rattata is down, and then he is |

- **A match of its own.** Always the same island (number 2), in and around Pallet Town, with three partners on offer: Bulbasaur, Charmander and Squirtle. No rival but Joey, no Gym, no raid, and nothing wild but what a lesson brings. The storm waits for its lesson.
- **Professor Oak** walks ahead and waits when you fall behind. The card names the lesson and shows the keys, buttons or taps for what you are playing with. On a touch screen a hand points at the button. Nothing done for 11 seconds, and he says it more plainly; after 25 he offers to go on without it.
- **You can't lose.** Hits on you and yours do 40% of their damage. Whoever would be out gets up again, and so does a team that is down.
- **SKIP** is on the card and on the pause card. Leave when you like: the start screen takes you back to the lesson you were at (`st.br.pr`).
- **It counts nowhere.** Not in the record, the Pokédex, the ladder or your rival's score, and a match you left to go on with stays as it is. The steps of a first match that you did there are not shown again.

## The maps

Since 2.37.0 (`maps.js`, a file for each region: `map_kanto.js` to `map_paldea.js`) a match is played on one of ten maps, all of them 8192 pixels square.

| Map | Its shape | Its wild country |
|---|---|---|
| **Kanto** | two long shores with a bay between them, Cinnabar out in the south sea | Cinnabar Volcano, the Seafoam Islands' ice, the Safari Zone's marsh, the Celadon Gardens in flower |
| **Johto** | the Lake of Rage in the north, Cianwood off the west coast | Mt. Silver, the Ruins of Alph's sand, the marsh round the Lake of Rage, the autumn woods of Ecruteak, the glowing Ilex Forest |
| **Hoenn** | land in the west, sea in the east, with Sootopolis and Mossdeep out in it | Mt. Chimney, the Route 111 Desert, the Route 119 Jungle, the flowers of Route 104 |
| **Sinnoh** | cut in two by Mt. Coronet, deep snow in the north, the Battle Zone across the water | Snowpoint, the Battle Zone's volcano, the Great Marsh, Floaroma Meadow |
| **Unova** | rivers all round, and a city on its bridges | the Desert Resort, Twist Mountain, Reversal Mountain, the Moor of Icirrus, the autumn woods of the Abundant Shrine |
| **Kalos** | three parts round Lumiose City | Frost Cavern and the Snowbelle Woods, the Lumiose Badlands, Laverre Swamp, the flowers of the Rivière Walk, the autumn Brun Way |
| **Alola** | four islands and Aether Paradise, joined by long sandbanks | Wela Volcano Park, the Haina Desert, Mount Lanakila, the Lush Jungle, Melemele Meadow |
| **Galar** | long and tall, with the Wild Area in the middle | the Crown Tundra and the snows of Route 8, the Dusty Bowl, the glowing Glimwood Tangle, Turffield's flower meadows, the jungle of the Forest of Focus |
| **Paldea** | round, with the great crater in its middle | Area Zero, which glows, Glaseado Mountain, the Asado Desert, the autumn Tagtree Thicket, the flowers of the South Province |
| **First Island** | another one every time | Mt. Silver, the Desert Resort, Mt. Ember, the Great Marsh |

**What stays and what changes.** A region's coast, towns, landmarks, caves and wild country lie in the same places every time. The match's number decides the rest: woods, rocks, yards, item balls, who has which Gym, who is where, and small bends of the shore. The First Island is made from the number alone, exactly as every island was before 2.37.0, so an old number still gives the same island and the same match.

**Which one.** *Where to* on the start screen has a card for each, with a small picture of its real coast. *Surprise me*, which is chosen at first, takes you to a region you have not been to lately: the last five you played on are left out. The First Island is only played when you choose it, or on its day: [today's match](#a-match) goes round all ten, one a day, the same for everybody. A match on any map counts for your record and the ladder. The name stands in the result, in the Hall of Fame and in what you share.

**Who lives there** (since 2.40.0). Seven to eight of every ten wild Pokémon you meet in a region are from there, whatever the mix, and they live where they belong: its birds, bugs and rodents in the long grass where a journey begins, its fish off its shores, its miners in its caves. In every kind of place they are at least about half. The rare ones stay rare. The rest are visitors, so a match on the same map is not the same twice. A region's partners, raids and the legend on the run are its own as well.

| Region | Its own kinds | Partners | Raids | On the run |
|---|---|---|---|---|
| **Kanto** | 80% | Bulbasaur, Charmander, Squirtle; Machop, Geodude, Magnemite, Jigglypuff, Clefairy, Pinsir, Drowzee, Tauros | Articuno, Zapdos, Moltres, Mega Mewtwo | Raikou, Entei, Suicune |
| **Johto** | 76% | Chikorita, Cyndaquil, Totodile; Mareep, Phanpy, Heracross, Natu, Togepi, Sneasel, Teddiursa, Snubbull | Lugia, Ho-Oh | Raikou, Entei, Suicune |
| **Hoenn** | 76% | Treecko, Torchic, Mudkip; Aron, Ralts, Bagon, Beldum, Makuhita, Swablu | Kyogre, Groudon, Mega Rayquaza | Latias, Latios |
| **Sinnoh** | 73% | Turtwig, Chimchar, Piplup; Shinx, Starly, Riolu, Gible, Drifloon, Bronzor, Hippopotas | Dialga, Palkia, Giratina | Mesprit, Cresselia |
| **Unova** | 75% | Snivy, Tepig, Oshawott; Lillipup, Drilbur, Scraggy, Axew, Pawniard, Timburr, Solosis, Zorua | Reshiram, Zekrom, Kyurem | Tornadus, Thundurus, Landorus |
| **Kalos** | 73% | Chespin, Fennekin, Froakie; Honedge, Goomy, Pancham, Dedenne, Klefki, Swirlix, Espurr | Xerneas, Yveltal, Zygarde | Articuno, Zapdos, Moltres |
| **Alola** | 71% | Rowlet, Litten, Popplio; Grubbin, Jangmo-o, Mudbray, Cutiefly, Stufful, Togedemaru, Mimikyu | Solgaleo, Lunala, Necrozma | Tapu Koko, Tapu Lele, Tapu Bulu, Tapu Fini |
| **Galar** | 79% | Grookey, Scorbunny, Sobble; Rookidee, Cufant, Morpeko, Pincurchin, Clobbopus, Silicobra | Zacian, Zamazenta, Eternatus | Glastrier, Spectrier |
| **Paldea** | 79% | Sprigatito, Fuecoco, Quaxly; Tadbulb, Nacli, Cyclizar, Lechonk, Wattrel, Tinkatink | Koraidon, Roaring Moon, Terapagos | Ogerpon, Walking Wake |

- **Where it is written.** Each region's file says it in its slots `wild` (which kinds, where and how often), `start`, `raids` and `roam`. The First Island has none of them and is as it always was.
- **How it was measured.** `node tools/humanbots/homes.js` counts every wild Pokémon of six islands of each region as a match begins, and again once they have grown. A kind counts as the region's own if it or what it grew from is of its generation.
- **The 27 first partners** (Bulbasaur to Quaxly) live in the wild in their own region only.
- **The three others** on offer are drawn from the list, and no two of the six share a type. They were measured against the First Island's partners, some 50 to 280 fights each. Those chosen win 36 to 75 of 100. Of the first partners themselves three are weaker: Cyndaquil (30), Snivy (33) and Treecko (35). They are on offer all the same, because Johto, Unova and Hoenn would not be the same without them.

**Places you know.** From Unova to Paldea the towns have the landmark they are known for, and each of them does something. They come alive when you walk up, and answer a blow that lands beside them:

| | |
|---|---|
| **Unova** | Nimbasa's Ferris wheel turns, Driftveil's red drawbridge goes up for the ships, and two lights circle Dragonspiral Tower at Icirrus |
| **Kalos** | Prism Tower opens its crown at dusk and light runs up it, the sea lies round the Tower of Mastery, Anistar's crystal sundial shows the hour, and the great ball on the Poké Ball Factory rocks |
| **Alola** | A hole opens in the sky over Aether Paradise at dusk, it always rains on the Shady House of Po Town, a houseboat like a Wailmer spouts at Seafolk Village, and the Hokulani Observatory looks for its stars |
| **Galar** | A red storm turns over Hammerlocke Castle at dusk, Motostoke's wheels turn and its lift goes up on steam, petals fall from the Rose Tower of Wyndon, and the crowd in Turffield's stadium makes a wave |
| **Paldea** | The great Poké Ball on the academy of Mesagoza shines at dusk, water falls down the steps of Cascarrafa, and Artazon's giant Sunflora beams at you |

Inside it fits as well: a classroom in the academy, a quiet hall with candles in the two old towers, a galley in the houseboat, a laboratory at the Aether Foundation. They change nothing in a fight: each is a house like any other, with a door in the south, a room and an item ball.

**Everything a match has is on every map:** ten or eleven towns with a Pokémon Center and a Poké Mart each, Gyms, four caves, halls, rides, fishing, berry trees, the raid and the legend on the run. Every place can be reached on foot. Where the sea is in the way there is a bridge or a sandbank, and rivals use them too. The regions have [Leaders and villains of their own](#johto-and-hoenn-who-is-there). On a map without, those of Kanto are on tour: the ones whose town is on the map are at home, and the others take the Gyms that are left.

**Towns and landmarks of the regions** (since 2.39.0). A region's towns are built in the way that fits the place: tiled roofs with paper lamps, log cabins under snow, brick rows, houses on posts under palm leaves, towers of glass. There are ten such ways, and the town's own colours go into them. Several towns have a landmark nobody else has. Something turns, swings, steams or lights up on each, more so when you come near, and a heavy blow beside it shakes it and sends the birds up. Every region has a great hall for its Pokémon League, which can be entered like any Gym. None of this changes where one can walk or what a wall stops, and the First Island looks as it did.

**Bridges** (since 2.39.0) follow their own line across the water, slanting ones too, with rails, posts and a shadow on the water. What they are made of depends on the region: wood, stone, brick, sandstone or steel. One walks on them as before.

**Places you know, from Kanto to Sinnoh.** The towns have the landmark they are known for, and each does something, by itself, when you walk up, and when a blow lands beside it (`fame_a.js`, since 2.39.0):

| | |
|---|---|
| **Kanto** | A ghost looks out of the Pokémon Tower in Lavender Town, the lift runs up and down Silph Co. in Saffron City, and the S.S. Anne lies at her quay in Vermilion City with steam up |
| **Johto** | Maple leaves fall round the Bell Tower of Ecruteak City, and now and then a great bird passes over it. Violet City's Sprout Tower sways with its pillar. The Radio Tower stands in Goldenrod City, and out in the country between there and Union Cave is the Pokéathlon Dome, a hall |
| **Hoenn** | Once a minute the rocket of Mossdeep's Space Center goes up, and comes down again. A rope bridge swings between Fortree's houses in the trees. The one who lives at the Weather Institute changes with the weather and brings its own |
| **Sinnoh** | Three white mills turn at the Valley Windworks, faster when it blows, and a balloon hangs about that is none. Eterna City has Team Galactic's building, Jubilife City a television station with a programme on its screen, Sunyshore City the Vista Lighthouse among its solar panels |

Inside, the Pokémon Tower is full of graves, the pagodas have a quiet hall, and the stations a studio. Johto has no Department Store on this map: the Radio Tower took its place. Nothing here changes a fight.

## The island

What follows is the First Island; the buildings, caves, light and water are the same on every map. 8192 pixels square, made new for each match, with up to ten towns and fourteen landmarks between them.

**Towns.** Each takes the character of its Kanto namesake: the colours, the feel and a landmark, not the map. Every layout is generated. A town is a main street and a square, with a row of buildings either side and a lane behind the south row. Pallet and Lavender are villages; Cerulean, Vermilion, Celadon and Saffron are cities, wider and with more two-storey houses. Each has its own roofs, walls, paving, fences, flowers and square, and a landmark you can walk into:

- Pallet Town: a flat-roofed Research Lab with a dish, white pickets and a garden square, on dirt paths.
- Viridian City: a two-storey Trainer School with a clock tower, hedges and a big tree on the square.
- Pewter City: a Museum with columns, slate paving, stone walls, boulders and a statue.
- Cerulean City: a Bike Shop with a striped awning, blue cobbles, a canal with a bridge and a fountain.
- Vermilion City: a Harbor Office of planks with a lifebuoy by the harbour, brick paving, rail fences, street lamps and a fountain.
- Lavender Town: the four-storey Pokémon Tower with a spire, purple roofs, stone walls and a memorial tablet with lanterns.
- Celadon City: a four-storey Department Store with a roof garden, pale tiles, hedges, lamps and a fountain.
- Saffron City: the Magnet Train Station with a clock and a glass roof, lamps and a statue.
- Fuchsia City: the Safari Zone Gate, a pond, pink roofs, rail fences and a tree.
- Cinnabar Island: the Old Mansion, with cracked walls and boarded windows, dark volcanic paving and boulders.

**Wild country** (since 2.19.0, `regions.js`). Four kinds, in a new place on every First Island, each about an eighth of the land; the rest is home ground, green as ever.

| | Ground and scenery | At its heart | Town |
|---|---|---|---|
| **Mt. Silver** | snow, frozen lakes, snowy pines, ice crystals | a peak of rock and ice | Pewter City |
| **Desert Resort** | dunes, red rock, cactus, palms at the few pools | a stepped ruin | |
| **Mt. Ember** | ash, basalt with glowing cracks, lava, burnt trees, vents | a volcano | Cinnabar Island |
| **Great Marsh** | shallow pools, reeds, trees on tall roots, giant mushrooms | a very old tree | Fuchsia City |

The town goes there when the land allows it. Three item balls lie round each landmark, one of them of the best kind. Lava cannot be walked on, though shots and fliers cross it. Snow and ice are only ground: nobody slides, and nobody freezes. Every footprint in the snow stays for 45 seconds, in ash and mud for 25, whoever made it. The name is on the big map and comes up as you walk in. On the other maps each has the name it has there, and some have only two or three of the four.

**Four more on the maps of the regions** (since 2.38.0; `landkit.js`, `landfx.js`). The First Island has none of them.

| | Ground and scenery | At its heart | What is different there |
|---|---|---|---|
| **Autumn woods** | red, orange and gold maples, ginkgos, birches, bracken, leaves everywhere | an old maple with a shrine at its foot | Who runs through the leaves sends them flying. The bare trail stays for 35 seconds. |
| **Jungle** | trees like roofs, tall palms, banana plants, creepers, turquoise pools | a temple with a tree on its roof | Berry trees stand close together: up to 10 more than elsewhere. |
| **Flower fields** | tulips and lavender in rows, cherry trees, hedges, bee boxes | a windmill | The rows hide you as tall grass does. Butterflies circle over any item ball that lies there. |
| **Glowing wood** | tall pale trees, mushrooms and pools that shine, blue mist | a ring of giant mushrooms | Every step glows for 12 seconds, and mushrooms flare as somebody passes. |

All of this is the same for you and for the others. Nobody who hides leaves a trail or a light. Leaves and lights are looks: no match is decided by them.

**Landmarks** are named after Kanto places by what is round them: ruins in the rocks (Mt. Moon, Rock Tunnel, Victory Road, Cerulean Cave), docks on the shore (S.S. Anne Dock, Bill's Cottage), camps in the woods (Viridian Forest, Safari Zone) and halls in the open (Fighting Dojo, Silph Co.). Each has better item balls, and most have a building to enter.

**Caves** (since 2.20.0, `caves.js`). Mt. Moon, Rock Tunnel, Victory Road and Cerulean Cave are places to walk into. A cave has two mouths 50 to 125 cells apart, a great hall in the middle, four smaller halls and four side chambers, joined by winding passages; its shape comes from the match number. It lies past the island's east edge, where the rooms are, so nothing outside reaches in.

| | Looks | Who lives there | The treasure |
|---|---|---|---|
| **Mt. Moon** | blue rock, moonstones, moonlight on the treasure | Zubat, Geodude, Clefairy, Paras, fossils | a Moon Stone, 2 Rare Candies, 2 Ultra Balls |
| **Rock Tunnel** | a mine: rails, carts, ore | Machop, Onix, Cubone, Aron, Tinkatink | a Thunder Stone, a Max Revive, 4 Great Balls |
| **Victory Road** | old paving and pillars | Larvitar, Gible, Axew, Deino, Bagon, Beldum | 3 Rare Candies, a Max Revive, a Key Stone |
| **Cerulean Cave** | pools and crystals | Dratini, Slowpoke, Gastly, Goomy, Lapras, Porygon | 4 Ultra Balls, a Full Restore, 2 Rare Candies |

- *Light.* In the dark you see somebody within 150 px, as in long grass, and whoever has just struck. In the light you see them as far as the screen shows. Light comes from a Fire or Electric Pokémon, or one with Illuminate (216 px round it; a wild one's reaches 96). It need not be out: since 2.55.0 one in its ball in your party lights the way as well, just as far, round you instead of round itself. One that has fainted or waits in the pen gives none. It also comes from lamps (150 px) and from daylight at the mouths. The same rule holds for you, the rivals and wild Pokémon that would attack, and it is the same on every machine: how bright the picture is has no part in it.
- *Lamps* come on when such a light passes within 74 px, and stay on for the rest of the match.
- *Wild Pokémon.* Up to nine and the one that keeps the treasure. On Victory Road and in Cerulean Cave they are two levels higher than outside. New ones come in where nobody is looking.
- *The storm.* Every spot in a cave stands for a spot on the line between its two mouths. The storm hurts where that spot lies outside the circle, so it moves through the cave from one end to the other.
- *Rivals* turn half as far again out of their way for an item ball in a cave as for one outside. Inside they fight what they can see, take what lies there, stay about a minute, and leave by the mouth that suits the next circle, or away from whoever is after them.

**Buildings.** Up to 89 on an island, and every one can be entered: walk up into the door, and down through the doorway to leave. Each holds an item ball. A Pokémon Center has a heal mat. Fights stay inside a room, the storm reaches you indoors by where the door is, and wild Pokémon give up a chase when you go in. The camera frames the room.

**Furniture** (`furnish.js`, since 2.21.0). Each kind of building has its own, and a house is a bedroom, a kitchen, a living room or a den (in the snow always one with a fire). A piece stops shots and feet. Each has HP of its own, from 18 (a plant, a lamp, candles) over 50 (a table, a display case) and 80 to 100 (books, a sofa, a fridge, a statue) to 120 (a desk): a shot takes its power off, a beam a share of it at a time, a blast or a swing 60% of it, a charge 80%, and half of the HP somebody loses close beside it. Under 55% it looks battered; at 0 it is in pieces, and you can walk and shoot where it stood. A fireplace and the counter of a Pokémon Center never break. The way from the door to the item ball is always clear.

**Light in a room** (`roomfx.js`): the sun comes in at the back windows, or through panes in the roof, at the slant and in the colour of the hour, and fades in rain and in the storm; lamps, candles and fires matter more as it gets dark. A window breaks when a shot hits the wall there, or a big blast goes off under it. None of this changes a fight.

**Wrecking them.** Shots that hit a wall and hits that land beside one wear it down: it cracks in four stages, then comes down. Its item ball, and any bag dropped inside, land in the rubble, and anyone inside is thrown out of the door.

**Water.** The lighter blue between the beach and the drop-off is shallow. Trainers wade at 72% speed, deeper the further out; Pokémon at 75%, except Water types (full speed) and those that fly or float. In deep water you swim at 55% speed and can't sneak. Rivals cut through the shallows when that saves a good deal of walking.

**Surprises.** Some four item balls on an island are a Voltorb or Electrode in disguise, which wakes up angry when you touch it. Nearly all of them lie in the open in towns and at landmarks, where about one ball in 17 is one. Indoors there are none.

## Wild Pokémon

About 190 roam the island once it has filled up, in the long grass, woods, rocks, shore, open water, the four regions and the caves, some in packs, none right beside a trainer.

**The mix.** On the First Island 526 kinds from nine generations live: the first 151 (but Ditto and Mew) and 377 newer ones, chosen line by line because they grow into something worth having. Each match there has its own mix, drawn from its number (`brMixOf`): about half the lines, and at least a third of what usually lives in each habitat. The nine regions draw on the same mix and have [Pokémon of their own](#the-maps) on top, 382 kinds more, so there are 914 in all. So the grass of one match is full of Shinx and Mareep, and of the next one of Fletchling and Rockruff. Where a line parts, as Poliwhirl's or Kirlia's does, a wild one may have gone any of the ways. A wild Eevee from about Lv 24 has evolved into one of its eight.

**Levels** keep pace with the trainers. About half of the new ones come out within 900 pixels of you, from 3 levels below your best Pokémon to as high as it is, so the strongest one around is usually your own. While fewer than four fair fights are that close, all of them do, so there is always something to train on. The others are at most 3 levels above the median level of the trainers still standing, and after about four minutes 1. Those left far below are cleared away out of sight, a fresh one coming in their place.

**Tempers.** The colour of the level says how one behaves.

- **Green** (about half): fights back once you attack it or throw a ball at it.
- **Red, with ▲** (Spearow, Ekans, Mankey, Growlithe, Tentacool, Gastly, Onix, Rhyhorn, Scyther, Tauros and the like): goes for any Pokémon that comes near, but gives you time to react. It shows a red ! and hops for about three quarters of a second first, and lets you go if you back off. Once it starts, it gives up after about five seconds or when you are a few steps away, unless you hit it back. Red ones are at least a level below the average trainer and leave you alone for 30 seconds after you land.
- **Blue, with »** (Pikachu, Clefairy, Vulpix, Diglett, Ponyta, Chansey, Eevee, Dratini and the like): runs from a trainer who comes close. When hit, about a third stand and fight.

Abra and Kadabra teleport away, and Abra is usually asleep. Metapod and Kakuna sit in their cocoons until struck. Wild Pokémon fight Pokémon only, never trainers, and hit at three quarters strength. From the fourth circle they no longer attack on sight, and half the new ones are asleep.

**Sneaking.** Hold C, or push the stick only part way, to walk at half speed. Sleeping Pokémon stay asleep, red and blue ones notice you from under half as far (about a third in tall grass), and rivals from about two thirds.

**Lives of their own** (since 2.15.0, `life.js`). While nobody bothers a wild Pokémon it does something about half the time. A trainer's attack, a red one's own attack on you or a shy one's flight ends it at once.
- **Eating** on grass and woodland floor, all but Ghost, Steel, Poison, Electric, Ice, Dark and Dragon types. **Drinking** at the nearest water within 190 pixels, all but Fire, Ghost, Steel, Rock and Ground types.
- **Herds** (the kinds in `BR_PACK`) move on by 100 to 230 pixels now and then and go to the water together. When one is attacked, the others within 200 pixels run for up to a second.
- **Tag:** two of the same line within 150 pixels, for up to five catches.
- **Going after another** (`LF_PREY`, a dozen hunters such as Meowth, Ekans and Pidgey): it creeps up to 90 pixels, then chases for three seconds. It is always a little slower than its prey, which settles where it got to.
- **Rain:** most look for a tree within 170 pixels, stay until it stops, and shake themselves. Those the rain brings out hop and splash. **Sun:** those it brings out bask, and a third of the others look for shade.
- **Looking up:** a calm one that is not sneaked up on turns to a trainer who comes within 96 pixels from in front, once in 18 seconds. Tag and hunts stop when someone who isn't sneaking is within 110 pixels.
- **The storm:** as a circle closes, those within 150 pixels of its edge run 220 pixels inwards.
- **Young ones:** about one in four that have evolved, live on land and have no herd come with one or two of the first of their line, 2 to 8 levels below.
- What it is doing never changes its HP, its temper or the chance to catch it.

**Catching.** Weaken one and throw a ball. The roll is the games' Gen 3/4 formula made 1.5 times easier, with up to three wobbles. Within throwing range a little ball and a percentage under the Pokémon's level show your chance with the ball G would throw: green from 60%, yellow from 30%, red below. One that has not noticed you is twice as easy, more so from behind, and more again while you sneak through tall grass.

**A good throw** (since 2.97.0: `throw.js`, its looks in `throwkit.js`, what it is worth `TH_M` in `catching.js`). Hold what throws a ball (G, the middle mouse button, the D-pad up, or a ball in your bag bar) and a ring closes in on the wild Pokémon. Let go and the ball flies.

| The ring | | The catch value |
|---|---|---|
| less than 38% closed | a plain throw | as ever |
| from 38% | **Nice** | × 1.2 |
| from 66% | **Great** | × 1.5 |
| from 87% | **Excellent** | × 2 |

- **A short press** (under 190 ms) throws straight away, just as before.
- **The ring** takes 0.9 seconds to close on a Pokémon that is hard to catch, and up to 1.3 on an easy one. For the raid and the roaming legendary it takes 0.86. Then it starts again, as often as you like.
- **The number over it** is your chance if you let go now. The three stars, its colour, a note and a light buzz say how good the throw is.
- **The ball** goes at the one the ring is on, whatever else runs by. Walk on, dodge and aim your moves meanwhile. If it gets out of reach, the ring is gone and the ball stays in your bag. On a phone, slide your finger off the ball to change your mind.
- **A raid you have beaten:** your share of the damage is still the least chance you have, and a good throw adds half of what it is worth to it.
- **Until you have done it three times,** words under the ring say when to let go, and a tip tells you about it when one breaks free.
- **Online** the one who throws times it, and the host works the catch out with it. Rivals throw plainly.
- The ring runs in your own time and takes no random number of the match.

- It never faints from the hit that would knock it out from above 1 HP. It holds on at 1 HP, and for three quarters of a second nothing takes it lower. Poison, burns and a confused one's own hits stop at 1 HP too.
- A thrown ball curves toward the Pokémon it was thrown at. One that breaks free is dazed for 0.9 seconds, time for another throw.

**Shiny Pokémon.** About one in 300. It wears its real shiny colours and keeps them when it is caught, sent out, ridden and evolved. Stars circle it and a sound plays when you first see it. It is as strong as any other. Each kind you have had shiny joins your collection in the Pokédex.

**Fishing** (since 2.23.0, `fish.js`, drawn by `fishkit.js`). About 170 shadows swim off the shores of an island: up to 95 in the sea, 48 in lakes and ponds, 14 in the Great Marsh, 9 under holes in the ice of Mt. Silver and 3 in the pools of each cave, all within a cast of dry ground. Where they are and what they are comes from the match's number. Each kind of water has its own list (`rodsea`, `rodlake`, `rodswamp`, `rodice`, `rodcave` in `BR_HAB`), and each island its own mix of it. Three sizes of shadow stand for the sum of a kind's base stats: under 330, under 465, and more.

| | |
|---|---|
| The cast | From dry ground or the shallows, 34 to 200 px (less on a narrow screen), to where you point, else at the nearest shadow. A shadow within 120 px comes to look. With none near, something common or an item bites after 3 to 8 seconds |
| The bite | After up to two nibbles, 0.7 to 4.5 seconds after it has come; a third sooner in the rain. You have 0.83, 0.77 or 0.7 seconds to pull, by its size |
| The run | A middling one runs once, a big one twice, 1 to 1.7 seconds each, then it tires for 0.9 seconds: pull then. One pull while it runs is forgiven, the second breaks the line |
| What you land | Within a level of your best Pokémon, a big one two higher. It lies dazed for 4.5 seconds beside you and can't act. One that nobody fights goes back into the water after 25 seconds, one that runs from you at once |
| The shadow after that | Landed: another one comes after a minute. Lost: the same one is back after 8 seconds |

Walking off or throwing a ball reels the line in; a hit, a fall or a ride ends it. Your partner steps to the dry side of you and watches the float. Rivals with nobody near and no storm to flee walk to a shadow and fish, about ten casts between them in the first minutes, and pull in time about 7 times in 8.

**Eggs** (since 2.50.0, `eggs.js`). Nine nests lie in the long grass away from the towns, at least 760 px apart, each with an egg; two of the eggs are golden, with a light over them. Walk over one and you take it along, one at a time. It is not in your bag: a ring on the POKÉMON button shows how far it is.
- **It hatches as you walk or ride**, after about 75 seconds on the move, a golden one after half as long again; in a Quick match sooner. With a Pokémon in your party that has Flame Body or Magma Armor it takes half the time. It waits while you fight, and while your party and your pen are both full.
- **What comes out** is a baby like Pichu, Togepi or Riolu, or Eevee; out of a golden egg one of the rare families: Dratini, Larvitar, Bagon, Beldum, Gible, Deino, Larvesta, Goomy, Jangmo-o, Dreepy or Frigibax. On a region's map it is someone of that region, its first partners among them. It is two levels below your best, but no stronger than the wild ones of the moment, and has two hearts from the start. One in 12 is shiny, out of a golden egg one in four.
- **Rivals** take three plain eggs at most between them and leave the golden ones alone. Whoever is knocked out drops their egg, and it has to be warmed from the start.

**Berry trees** (since 2.28.0, `berry.js`, drawn by `berrykit.js`). Up to 42 stand on open ground in the green country and the Great Marsh, at least 420 px apart; a jungle has up to 10 more, 210 px apart (since 2.38.0). Where, and what grows on each, comes from the match's number. One on an islet that nobody can walk to stays bare and does not count.

| Berry | What it does | How many fall | How often |
|---|---|---|---|
| Oran | gives a Pokémon 22% of its HP | 3 | 14 in 44 |
| Sitrus | 38% | 2 | 9 in 44 |
| Lum | cures any condition, and 12% | 2 | 6 in 44 |
| Leppa | makes all its moves ready, and 12% | 2 | 7 in 44 |
| Pecha | gives you, the trainer, 25 HP | 3 | 8 in 44 |

F or a tap shakes the tree you stand beside; so does a roll into it, and any shot that hits it. The berries come down on your side and lie there for a minute and a half. Whoever walks over one eats it if it helps: the Pokémon that is out first, else the one of the party that is worst off; a Pokémon that walks over one itself takes it too. Whoever is well leaves it. The tree is ripe again after three minutes and shows green berries after half of that. In one tree in five sat a wild Pokémon (`BR_HAB.tree`), a level or two below your best at most; it jumps down beside you and needs a second and a half to find its feet. A rival whose Pokémon is below 62% walks to a berry within 260 px or a tree within 520, when nobody is near.

**The Pokédex** (on the start screen, under *Pokémon*) keeps every kind you have had: caught, chosen as a partner once you have landed with it, or evolved into. It counts to 916 (526 before 2.40.0, 908 before 2.90.0, 914 before 2.101.0), in nine regions, each with its own count and filter: 149 of the first 151 (the shared list has no Ditto, and Mew never appears) and 767 newer ones. A card says where its kind lives, and in which region if it is only one: "Only in Johto: long grass". Raids and the legends on the run are among them, with the regions they come to. NEW beside your chance to catch a wild one says that its kind is missing. Matches with changed rules add nothing. Since 2.79.0 the nine regions are folded, each with its first three partners, its count and a bar; one is open at a time, and what a search or a filter finds is shown without unfolding when it is no more than 80.

**Look for this one** (since 2.79.0, `wish.js`; kept as `st.br.ws`). A button on every Pokémon's page but Mew's. One at a time, until you have it or call it off; it stands over the Pokédex and under *Where to*. What it does in your next match:

- **Where to:** *Surprise me* goes to a region where it is at home. If you had chosen a region where it can't be met, the choice moves to one where it can.
- **Which way** depends on the kind (`wsWays`), and its whole line counts, from the baby on. A first partner's line: the first of it is one of the six on offer. A raid's legendary is the raid, one that runs is the one on the run. What bites: a third of the shadows in its waters are of the line. A baby out of an egg: your first egg holds it. And everything that lives on the island: one of the line comes out near you, out of sight, where it would live and at a level like your party's. Up to six do in a match, 90 seconds apart at least, and it does not run away.
- **How you find it:** a line and a sound once one is near ("Your Pokédex beeps"), and the goal *Find the …* with its arrow, before "Catch a second Pokémon". With the first of its line you are told what to raise it into.
- **Where not:** in today's match, a friend's, on the training island, in raid nights and with changed rules. Without a search a match is the same as ever, to the last random number.

**Your trainer.** Eight of the 26 are there from the start; each of the others comes at a number of kinds in your Pokédex: 5, 10, 15, 20, 30, 40, 50, 65, 80, 100, 120, 145, 170, 200, 240, 290, 340 and all of them. Which comes when is `BR_WHO_AT` in `who.js`. It is only a look. A match number gives the same rivals with the same Pokémon whoever you are: if one of them looked like you, they take the face you would have had. *Anyone* is the trainer the match gives you, and that can be one you have not unlocked.

## Your Pokémon

**Party and pen.** Three stay with you, one of them out. With the party full, up to three more catches wait in your pen; with the pen full too, G says so instead of throwing. If the last party Pokémon that could fight faints, the pen's best takes its place by itself. You always keep one Pokémon, and can't let go of the last one that can fight.

**Levels.** Experience follows Gen 5's scaled formula, plus 35%, with half to the bench. One that has fallen further behind your best gets more (since 2.64.0, `sqShare`): 6% for each level past the third, up to all of it from about 12 levels. Pokémon evolve at 70% of the games' levels: Charmeleon at 11 and Charizard at 25, Dragonair at 21 and Dragonite at 35. A few that the games make you wait past Lv 50 for, such as Hydreigon and Dragapult, come sooner, by about Lv 38. One that needs a stone or a Link Cable in the games also evolves by level (24 for a stone, 27 for a cable), and the item still evolves it at once. Where a stone and another way lead to different Pokémon, the level takes the first and the stone the other: a Gloom becomes Vileplume by itself and Bellossom with a Sun Stone. Eevee needs a stone, to choose which of eight. In tests the middle trainer is at about Lv 11 after four minutes, Lv 17 to 21 after eight, Lv 20 to 25 after ten and in the low 30s after twelve.

**The bond.** The longer a Pokémon grows at your side, the more it does for you. Each level it gains with you counts: the first heart comes after 3, the second after 8 and the third after 14 (`BD_AT` in `js/royale/bond.js`). It doesn't matter how it gained them, so a Rare Candy counts too.

- **Each heart** makes it hit 5% harder and take 5% less. It learns 7% faster, and comes round 8 seconds sooner after a faint, with a little more HP.
- **With all three** it hangs on with 1 HP where it would have fainted, once a minute, and for a moment nothing can knock it out. That holds against burns, poison, seeds, the storm and its own confusion too (since 2.46.3).
- **A new catch has none**, whatever its level. So one you have raised to Lv 30 beats a wild one of Lv 30, and is a match for one a few levels above it.
- **Your first partner** sets out with one heart. In a match that starts late it has two or three, and the others in your party one fewer.
- **You see them** on every card, under a Pokémon on the island (rivals' too), and on the Pokémon screen, where a tap on the big picture says when the next one comes. A heart that isn't full yet fills from the bottom.
- **At Lv 40 all three open its [finisher](#fighting).**
- **Whoever waits for you has raised theirs too.** The Pokémon of a Gym Leader and of a villain team have one heart, and so has a raid. A Champion's have all three.

In tests before this, two trainers in five still had their first partner after ten minutes, and in the last three nobody fought with it. Now nine in ten have it with them after twenty minutes.

**Catching up.** While your best Pokémon is below the middle trainer still standing, you get 15% more experience for each level between, up to two and a half times as much. A Lucky Egg adds half again.

**Nobody runs away (since 2.85.0).** A rival's Pokémon more than 2 levels above the best one of the middle trainer (a Leader's more than 5) learns more slowly, a fifth less for each level beyond, down to a hardly noticeable trickle. Before, whoever was ahead by minute 10 beat the others for more and more experience, and the last few met you at Lv 48 to 50. Players are never slowed, and your own rival has a rule of their own (they keep pace with you).

**Moves.** Every Pokémon starts with the latest four moves of its FireRed/LeafGreen learnset at its level. The learnsets are spaced for a match: each move comes at 70% of its level in the games, and an evolved Pokémon learns each at the earliest level any stage of its line does. 75 Pokémon that went a long time without anything new, or had no strong attack of their own type, also learn moves from later games. So Charizard gets Flamethrower at 22, Venusaur Solar Beam at 32, Golem Earthquake at 25 and Alakazam Psychic at 25. One with fewer than three attacks is topped up to three: a basic move of its own type, then Tackle or Quick Attack.

**Learning.** A Pokémon with a free slot learns a level-up move at once. Otherwise a card offers it: choose the move to forget, or skip. It lapses after 15 seconds. Evolving keeps every move, and the new form offers what it knows by that level that the old one could not learn. The card in the corner always says what comes next ("Metal Claw at Lv 9", in gold when it is a new form).

**TMs and HMs.** There are 40 kinds. About 14 lie in an island's item balls, most often in Marts. Picking one up offers it to whoever in your party can learn it, by the FireRed/LeafGreen lists. It is used up only when a move is learned.

**Held items.** Leftovers, Shell Bell, Quick Claw, Focus Band, Lucky Egg, Sitrus and Lum Berries, and the 18 type boosters. Life Orb, Focus Sash and Assault Vest (since 2.58.0) only come from [the last trader](#the-last-trader). A Pokémon holds one at a time, and releasing it gives the item back.

**Resting.** A Pokémon in its ball, in the party or the pen, heals all the time: 1% of its HP a second while you fight another trainer, 4% once no trainer has fought you for five seconds. A fainted one comes round at 15% after 45 seconds with no trainer fighting you (sooner and with more for each heart of its bond), or with a Revive or at a Center. Wild fights don't count.

**Pokémon Centers.** Two seconds on the heal mat heal your party and your pen completely, fainted ones and conditions too, and give you 25 HP. You can't be hurt while it runs, nor for two and a half seconds after. Attacking ends that. After it, no heal mat works for you for 40 seconds.

**You** get back 1 HP a second once you have been out of a fight with trainers for five seconds and are inside the circle. Drinks heal you faster.

## Items

About 220 item balls lie on an island: one in every building, some 45 in the streets and at landmarks, and the rest in the wild, most of them in long grass. Marts lean to balls, Centers to medicine. There are three tiers. Every hall and every landmark has at least one ball of the best; in a Gym with a Leader it is part of the prize.

| Kind | What there is |
|---|---|
| Balls | Poké, Great, Ultra, Master |
| Medicine | Potion, Super, Hyper and Max Potion, Full Restore, Full Heal, Revive, Max Revive |
| Drinks, for you | Fresh Water (30 HP), Soda Pop (50), Lemonade (80) |
| Boosts | X Attack, X Speed, Rare Candy, the six vitamins (10% on one stat, up to three of each; Carbos makes moves recharge faster) |
| Evolution | Fire, Water, Thunder, Leaf, Moon, Sun, Ice and Shiny Stone, Link Cable, Key Stone |
| Of one region | Z-Pendant (Alola), Giant’s Ring (Galar), Tera Geode (Paldea): see [the regions' own powers](#the-regions-own-powers). In the bag they are among the boosts |
| The rest | TMs, held items |

- **R heals** what needs it most: a drink first only when you are at 40% HP or less and in the storm; then a Revive for the Pokémon that is out, a status cure, a potion, a Full Heal for confusion or Leech Seed, a Revive for the bench, and a drink when your Pokémon need nothing you can give.
- **X** uses what helps most just then: a Key Stone or a region's own power with a trainer or the raid close by, an X item in a fight, otherwise a Rare Candy, a vitamin, an X item, or a TM someone can learn. Stones and the Link Cable wait in the bag until you choose who gets them. A tap on any item in the bar uses that one.
- **Bag full.** When a ball holds something the bag has no room for, a medicine or drink at its limit is used where it really helps, so the new one fits. If nothing can be used, it says what is full and leaves that item for later.
- **A beaten trainer** drops its whole bag, with a Potion added and, three times in ten, a Revive. And it pays you.

## Money and Poké Marts

Since 2.27.0 (`marts.js`, drawn by `martkit.js`). Everyone starts with ₽500, and with ₽400 more for each circle a match that begins later has skipped.

- **What pays.** A trainer you beat pays ₽30 for every level of their best Pokémon, and hands over half of what they carry; a partner in a team is paid as much. A Gym Leader pays ₽100 for every level to all who earn the badge. The storm and wild Pokémon pay nobody. After a second chance you have ₽400.
- **Every Mart and the Department Store has a clerk.** The maps mark them with a blue square, grey once the storm is at the door and the clerk has gone. Stand on the mat at the counter for a quarter of a second and the shop opens; F, or a tap on the words, opens it from anywhere near. Nobody is served within four seconds of being hit, and the clerk ducks while there is a fight in the shop.
- **What all of them sell:** at first Poké and Great Balls, Potions, Super Potions, Full Heals, Revives and Fresh Water. With the second circle or your first badge come Ultra Balls, Hyper Potions, Soda Pop and the X items, with the next Max Potions, Max Revives and Lemonade, and then Full Restores and Rare Candies (`mtTier`).
- **What each has of its own,** from the match's number: three TMs, one of them of the town's Gym's type, and two evolution stones. The Department Store has every stone and the Link Cable, six TMs, six held items and the vitamins. One of each to a customer.
- **A Key Stone** (since 2.48.0) is for sale in one of them, for ₽8,000: which one comes from the match's number. Half a minute after you have landed a line says where, and its mark on the maps has a frame like a slow rainbow until you have bought it. A rival with the money and a Pokémon for it buys one as well. In Alola, Galar and Paldea the same Mart sells the region's own power, for ₽6,000 (since 2.67.0).
- **Prices** are close to the games' (`MT_PRICE`): a Poké Ball ₽200, a Revive ₽1,500, a stone ₽2,000, a TM ₽1,000 to ₽3,000 by its power. SELL gives half. Nobody buys a Master Ball.
- **Rivals shop too.** One with money walks to a Mart that is near enough: next door with ₽400, twice as far as others with ₽2,500. It buys a stone one of its Pokémon needs, a Revive, balls, medicine and Rare Candies.

## Fighting

**Your Pokémon shields you.** While it stands, or the next one is on its way out, a hit on you only staggers you. With none left you can still run, and catch another.

**Finishers** (`finish.js`, `finishfx.js`, since 2.57.0). A Pokémon of Lv 40 or more with all three hearts of the [bond](#your-pokémon) has one huge move, by its type: *Rising Sun* for Fire, *High Tide* for Water, *Mountainfall* for Rock, eighteen in all (`FN_T`).

- **Charging.** It fills by fighting: a whole health bar dealt or taken fills 32% of it (`FN_GAIN`), half as much against wild ones. So it takes about one hard fight with another trainer. The charge stays while it rests in its ball. A finisher doesn't charge the next one.
- **Letting go.** 5 on the keyboard, both sticks together on a controller, a golden button on a phone. Fourteen come down in a circle 224 px across, up to 320 px off; four run down a lane 430 px long. The mark is on the ground 1.1 seconds before (`FN_W`). In that time its maker stands still and takes half damage. If it faints in that time, or is called back, nothing comes down. Called back, it keeps half the charge.
- **What it does.** Power 330, and against another trainer's Pokémon at least 45% of its health (22% if it resists). As with every move, nothing goes down in one hit from nearly full health. It breaks houses too.
- **Getting out of it.** Walk out of the mark, or roll as it lands. A roll saves your Pokémon as well as you.
- **Rivals** charge theirs too, and wait for a moment when you are busy. When one is coming at them, the better ones walk out or roll: about half get away.

**Aiming.** The mouse, the right stick, or a drag from the move's button. A tap on the button aims by itself. Shift (or a tap on a trainer or wild Pokémon) locks moves and balls onto that target until it falls, goes off screen or you press again.

**What one hit can do.** At most three quarters of the HP of a trainer's Pokémon that is at 90% or more, so none goes down to a single hit from full. At most 45 of a trainer's 100 HP. A whole beam counts as one hit (since 2.45.0).

**Rolls and cuts.** A roll carries you through attacks. Strike at a shot with a close blow (a STRIKE or a combo) and your Pokémon knocks it out of the air. Beams and blasts go through. Hits knock Pokémon back a step.

**Under attack.** When a rival hits you, a banner flashes over the move bar and a red arrow beside you points to where it came from.

**Conditions.** Burn and poison drain, paralysis slows, sleep and freeze stop a Pokémon for a moment. Toxic grows every two seconds and doesn't wear off by itself. On a raid it stops growing at the second bite. What a condition takes off a raid counts like any hit: it brings the raid down to where you can catch it, and it is part of your share (since 2.46.3). Confusion lasts four seconds: the aim wanders and a third of the moves hurt the user. After it, four seconds of immunity.

**Abilities** (since 2.22.0, `ability.js`). Every kind has one of 98, and some of those do the same under another name (Vital Spirit does what Inner Focus does). It hangs on the kind, so it changes when a Pokémon evolves, and a Mega form keeps the one it had. A raid has none until it is caught.

| What it is about | Which |
|---|---|
| Struck up close: 3 in 10 for a condition | Static, Flame Body, Poison Point, Effect Spore, Cute Charm. Rough Skin and Iron Barbs always take 11% of the HP of whoever strikes. Moves that strike several times count for less each time |
| Struck at all | Cursed Body locks the move for 4 seconds, 1 time in 5. Pressure lets it recharge a quarter longer. Aftermath takes 35% off whoever knocks it out within 120 px. Run Away: both of you run 18% faster for 2.5 seconds |
| Moves that do nothing | Levitate (Ground), Soundproof (sound), Flash Fire (Fire; its own Fire moves ×1.25 for 10 seconds), and those that heal it 9%: Volt Absorb, Lightning Rod, Motor Drive, Water Absorb, Storm Drain, Sap Sipper, Wind Rider |
| Takes less | Thick Fat ×0.5 from Fire and Ice, Filter and Solid Rock ×0.75 when super effective, Multiscale ×0.5 at full HP, Stance Change ×0.67 while it isn't attacking, Marvel Scale ×0.67 from physical moves with a condition, Shell Armor and Battle Armor nothing extra from behind. Disguise and Illusion: the first hit after it comes out does nothing. Sturdy: once, until it is healed, it stays up with 1 HP |
| Hits harder | Overgrow, Blaze, Torrent and Swarm ×1.3 for that type below a third of its HP; Guts ×1.25 with a condition; Huge Power ×1.35 physical; Mega Launcher ×1.2 for pulses and Aura Sphere; Zero to Hero ×1.25 once it has been called back; Technician ×1.2 up to 60 power; Protean ×1.25 for moves not of its type; Adaptability, Tough Claws (also Reckless, Sheer Force, Sharpness, Strong Jaw), Iron Fist, Drizzle, Drought and Snow Warning ×1.15; Supreme Overlord 10% for each of yours that has fainted; Sniper and Super Luck double from behind (others half again); Moxie after a knock-out |
| When a fight starts | Intimidate: the foe's physical moves ×0.75 for 10 seconds, once until there have been 10 seconds of peace. Download picks the weaker defence |
| Where and when | Swift Swim, Chlorophyll, Sand Rush, Slush Rush: moves recharge 20 to 25% sooner, and the two of you are a little faster. Speed Boost: 5% sooner every two seconds, up to 30%. Rain Dish and Ice Body heal little by little. Sand Stream wears down foes close by. Air Lock: no weather in its fights |
| Conditions | Inner Focus (Vital Spirit, Own Tempo, Oblivious, Clear Body): no sleep, no confusion, no push. Magic Guard: only moves hurt it. Magic Bounce sends status moves back, Leech Seed too. Synchronize shares. Shed Skin: over three times as fast. Shield Dust, Serene Grace, Corrosion as in the games |
| In its ball, and besides | Regenerator heals ×3, Natural Cure ×2 and cures, Healer ×2 for the others. Gluttony: potions do half as much again. Pickup finds something now and then, Ball Fetch brings back a ball that missed. Keen Eye: the map shows trainers from 1,600 px instead of 900. Illuminate lights caves |

Mold Breaker gets past whatever would shield the foe. `node tests/duel.js` plays each one against fifty others, with and without: together they are worth about 3 points in a hundred duels, none more than about ten. When one works, a plate with its name slides in over the Pokémon (`abShow`).

**Moves that last.**

- Fire Spin (burns), Sand Tomb (slows to half speed and drags you in), Whirlpool (drags) and Poison Gas (poisons whoever stays in it) lie on the ground for 5 to 6 seconds. A broken red edge can hurt you, a whole blue one is yours. A Water move puts fire out, a Flying one clears gas and smoke.
- Smokescreen: for 7 seconds nobody more than a few steps away can see or aim at you. Attacking shows you for a second.
- Wrap, Bind and Clamp hold a Pokémon for 2.5 seconds and squeeze it. It can attack but not be switched out. A roll frees it, and so does a hard hit on the holder. A held wild Pokémon can't run and is 1.5 times as easy to catch.
- Thrash, Outrage and Petal Dance: four blows half a second apart, steered with your aim, then the user is confused.
- Leech Seed: every 2 seconds for 12 seconds it takes a sixteenth of the target's HP and feeds yours.
- Low Kick's power (40 to 120) goes by the target's weight, Heavy Slam's by how much the user outweighs it, and hits knock light Pokémon back further.

**Moves that charge, build up and blow up.**

- Solar Beam (220 power), Skull Bash (160) and Sky Attack (140) charge for up to a second while you turn them, then hit much harder. A rival's is marked in red on the ground.
- Hyper Beam (240), Giga Impact (230) and Rock Wrecker (230) strike at once, and then your Pokémon has to rest for almost two seconds.
- A Solar Beam or a Hyper Beam does 60% of its damage the moment it touches someone, and the rest while it stays on them (since 2.45.0). Other beams do theirs evenly, in five hits over 0.4 seconds. Either way it is one number that counts up.
- Rollout: up to five rolls, each harder than the last (30 to 99 power), and you turn it between rolls. The first that hits nobody ends it.
- Future Sight marks a spot and strikes it 2 seconds later, while you fight on.
- Magnitude: a quake of size 4 to 10, with the games' odds (10 to 150 power).
- Fury Cutter: 40, then 60, then 80 power for hits in a row, each within 4 seconds of the last.
- Self-Destruct and Explosion: after a second, everything in a wide ring is hit very hard and the user faints. Pressing the move again calls it off. A wild Koffing, Voltorb or Geodude, or what they evolve into, may do it when it is nearly beaten: a red ring comes 1.25 seconds before, and a ball thrown at it stops it.

### The regions' own powers

(`power.js`, `powerfx.js`, since 2.67.0.) Three of the maps have something no other has. It works on any Pokémon, for the one that is out. Mega Evolution is on every map as before.

| Map | Item | What it does |
|---|---|---|
| Alola | Z-Pendant | A **Z-Move**: the Pokémon is charged at once for its [finisher](#fighting), at any level and with any number of hearts. Called off in the wind-up, the charge stays whole. It is lost only if the Pokémon is knocked out in the wind-up |
| Galar | Giant’s Ring | **Dynamax**: for 45 seconds (`PW_T`) twice as tall, 1.5 times the HP, 1.2 times the damage, and nothing knocks it back. It is as full of health after as before. Back in its ball, carrying you or indoors it is over |
| Paldea | Tera Geode | **Terastal**: it becomes the type of one of its own attacks, until it faints. Moves of that type gain 1.5 times, 1.7 if it had the type before (instead of 1.3); its old types' moves keep their 1.3. It takes hits as the new type does. The same kind with the same moves turns the same type all through a match, and the bag says which. It stays through evolving |

- **Where they come from.** Five spots in the open country, at least 800 px apart, seen by everyone from the start, on the maps as well: an arch of driftwood, a ring of standing stones, an open geode. They come from the match's number. Then the best item balls (`PW_WT`), and the Mart that has the Key Stone. The bag has room for two.
- **With Mega Evolution.** A Mega can't Dynamax or Terastallize, nor the other way round. A Z-Move works for a Mega too.
- **Rivals** may empty two of the five spots, all together. They use theirs in a fight with a trainer or the raid, with at least half their health, from Lv 20 or once the third circle is there. None turns into a type that suits you.
- **Champions.** Leon's Charizard Dynamaxes (1.2 times the HP, as it has more to begin with), Geeta's Glimmora Terastallizes into Rock, and Kukui's Incineroar uses its Z-Move at once and again below half its health.
- **Goals** say when one of the spots is near, and when now is the moment.

## Getting around

**Riding your own.** M climbs onto one of 54 fliers (such as Charizard, Pidgeot, Dragonite, Salamence, Togekiss, Talonflame or Corviknight) to cross anything on the island, onto a Water type or the Dratini line to surf, or onto one of 75 land mounts (such as Arcanine, Rapidash, Luxray, Garchomp, Mamoswine or Lycanroc) to run faster. The filter Rides in the Pokédex shows them all. From the saddle you can't attack, throw balls or go indoors, and any hit knocks you off for five seconds.

**Rides for anyone.** 16 Pokémon stand about the island, one by the end of each town's main street and the rest in the open. Your own Pokémon rests in its ball meanwhile. A trainer's hit lands on the ride and costs nobody HP: a sturdy one shrugs off the first or the first two, and the next knocks you off. Speeds, with you on foot as 1:

| Rapidash | Dodrio | Arcanine | Tauros | Onix | Rhydon |
|---|---|---|---|---|---|
| 2.1 | 2 | 1.95 | 1.85, one hit | 1.7, one hit | 1.65, two hits |

**Sky taxis.** Six fliers perch at landmarks well apart. Get on one and the map opens, the match waiting while you choose a town, a landmark or any spot. A short hop takes about 3 seconds, the whole island 24. Nothing can hit you up there. Space lets go early, and you glide down. The perch stays empty for 75 seconds, and no taxi takes you in the three seconds after a fight with a trainer.

There are fewer as the circles close: 16 rides and 6 taxis at first, then 12 and 5, 8 and 3, 5 and 2, and 3 rides once the fourth circle is marked. The last two circles are fought on foot.

## The weather

Rain and strong sun come and go. The match number decides when: the first 100 to 170 seconds after take-off, then for 75 to 120 seconds each with 55 to 120 between them, mostly in turns. In a quick match all of it is a third shorter. It is announced 15 seconds ahead. A badge at the corner of the small map shows it, with a ring for the time left. Indoors there is no weather.

| | Rain | Strong sun |
|---|---|---|
| **Water moves** | 1.3 times | 0.7 times |
| **Fire moves** | 0.7 times | 1.3 times |
| **Solar Beam** | 0.7 times | charges in a third of the time |
| **Synthesis, Moonlight, Morning Sun** | heal a third | heal two thirds (else half) |
| **Fires on the ground** | over three times as fast | last half as long again |
| **Conditions** | burns end twice as fast | freezing ends twice as fast |
| **Brings out** | Water, Electric and Bug types | Fire, Grass and Ground types |

- **On the keys** ▲ marks a move that does better now, ▼ one that does worse. Rivals weigh it when they choose a move.
- **Who comes out.** While it lasts, up to five wild Pokémon that like it are kept near everyone who plays.
- **Three raids bring their own** for as long as they stand: Kyogre rain, Groudon strong sun, and Rayquaza a clear sky.

### The seasons

Since 2.66.0 the green country looks as the calendar says: spring from March, summer from June, autumn from September, winter from December, and south of the equator the other way round (it goes by your device's time zone). SEASON in Settings holds on to one. An island has the season it was made in, to the end of the match.

| | What you see |
|---|---|
| **Spring** | flowers in drifts, pink and white blossom trees among fresh green ones, petals on the wind |
| **Summer** | the island as it always was |
| **Autumn** | red, orange and golden trees, straw-coloured grass, fallen leaves, pumpkins beside the houses |
| **Winter** | snow with patches of grass, snow on trees and roofs, snowmen, coloured lights along the eaves and in one tree of each town, rain that falls as snow |

- **Looks only.** The same grass hides you, the same trees stand in the way, and Rain is Rain for every move, even when it falls as snow. Two friends in one match can each see their own season.
- **The other country keeps its climate:** snow, desert, volcano, swamp, and the woods and meadows of the newer regions.

## The storm, supply drops and the raid

**The storm** closes in six circles. The white ring on the map is where the next one will be. Outside the circle the storm takes HP from you, in the saddle and indoors too, and from the Pokémon you have out, except while you ride. Times are from take-off:

| Circle | Marked | Closes | Across | HP a second outside it |
|---|---|---|---|---|
| 1 | 1:30 | 8:00 to 9:30 | 7,370 pixels | 1 |
| 2 | 9:30 | 13:00 to 14:15 | 4,590 | 2 |
| 3 | 14:15 | 16:45 to 17:45 | 2,620 | 3 |
| 4 | 17:45 | 19:15 to 20:05 | 1,310 | 5 |
| 5 | 20:05 | 21:05 to 21:50 | 610 | 8 |
| 6 | 21:50 | 22:35 to 23:30 | 410 | 12 |

**Overtime** begins at 23:40: the last circle closes to nothing by 25:10, and the storm takes 20 HP a second.

**The last clearing** (`felled.js`, since 2.56.0). As circle 6 is marked, six gusts go through its woods within 40 seconds, from the edge to the middle. Every tree within 1.2 times its radius goes, further out fewer and fewer, beyond 1.6 times none. A third of them fall and lie there, the others are torn out and leave a stump or a hole; nobody has to go round either. Rocks, houses, berry trees and a region's one great tree stay. Which trees, when and which way comes from the match's number and clock, so everyone online sees the same.

**Two clocks** (`BR_CLK` in `rules.js`, since 2.24.0). Until then every match ran on the shorter one, 15 minutes long: circles marked at 1:05, 5:35, 7:50, 9:50, 11:25 and 12:50, overtime at 14:30. Nearly everyone was still in when the first circle had closed, and there was no time for caves, Gyms, fishing and the raid in one match. The time added is at the front, where the whole island is open and the circles are wide; the end is as quick as it was. The shorter clock is that of a 15 minute match (over PLAY, and as the **15 min** storm in Royale your way and rooms), and of everything that starts late: the quick match, halfway and the final circle. What goes with the clock: EXP is worth 0.8 of the shorter one's in a long match, wild Pokémon grow along with it, rivals leave trainers alone for the first three minutes after landing, and after that each is only up for a fight in turns of 40 seconds, about a third of the time until the second circle is marked and two thirds until the third is (`brKeen`); hit one, or come right up to it, and it fights at any time. They set out for the next circle two and a half minutes before the storm moves.

**Supply drops.** Each time circles 2 to 6 are marked, 8, 6, 4, 3 and then 2 supply balls (0, 4, 4, 3 and 2 on the shorter clock) fall inside the next circle, each with a Revive on top of what a Center's ball holds. They show on the map.

**The raid** is announced when the second circle is marked and lands inside it 15 seconds later, at about 9:45. It is on the map from then on.

- **A great Pokémon as it is** in about half the matches: Articuno, Zapdos, Moltres, Raikou, Entei, Suicune, Lugia, Ho-Oh, Kyogre, Groudon, Garchomp or Giratina, five levels above the trainers' middle level (15 to 28), with 3.5 times a wild Pokémon's health (the five toughest 2.3 to 3.2 times). Balls bounce off it until it is down to 30%, and your chance of catching it is at least your share of the damage done to it, times the ball's bonus. It leaves trainers five or more levels below it alone, and flies away once the last circles start. These twelve come to the First Island; [each region has its own](#the-maps).
- **A Pokémon that Mega Evolves** in the others: Charizard, Alakazam, Slowbro, Gengar, Kangaskhan, Aerodactyl, Mewtwo, Rayquaza or Lucario. It does nothing until someone comes close or hits it, then changes in front of them. Nothing can hurt it while it does. Kangaskhan comes 3 levels lower than the others would, Mewtwo 4, Rayquaza 5. Caught, it turns back into itself and leaves a Key Stone.
- **The eight newer ones** (Lugia, Ho-Oh, Kyogre, Groudon, Garchomp, Giratina, Rayquaza and Lucario) come twice as often as the first thirteen.
- **How hard each hits** was set so that a stand-in player alone, with three Pokémon at the middle level, who gets out of two marks in three, beats any that Mega Evolves in about six fights of ten and any other in about three of four (`tools/humanbots/raids.js`). The regions' seventeen were set to the same (since 2.40.0, some 200 fights each): a fight lasts 40 to 75 seconds, where Articuno, Lugia and Groudon take 40 to 55.
- **Its marks** have an edge of light and dark dashes that runs round them, and stripes inside, so that they stand out by brightness and movement and not by their red alone (`pxTell`, since 2.12.0). With *reduce motion* set the edge stands still.
- **The prize** for beating it: a Master Ball, 3 Ultra Balls, 2 Rare Candies and a Max Revive, and a Key Stone from one that Mega Evolved. It is kept 15 seconds for whoever did the most damage, who also gets double experience.
- **A Key Stone** Mega Evolves your own Pokémon, every kind that has a Mega form (`MEGA`): 38 since 2.48.0, before that those nine. 32 of them live or evolve on the maps, most on every one; Kyogre, Groudon, Latias, Latios, Mewtwo and Rayquaza come as raids or run about. (Darkrai, Diancie and Zeraora have one too, but are on no map.) It means 100 more stat points, and sometimes a new type. The rainbow sign on a Pokémon’s picture on the Pokémon screen says that it can. It stays so until it faints (since 2.47.0; before, for 90 seconds). In duels at the same level that is worth some 20 wins more in a hundred: Charizard wins 72 instead of 48, Steelix 75 instead of 42, Gardevoir 71 instead of 63. Three or so also lie in the island's best item balls, one is for sale ([Money](#money-and-poké-marts)), and rivals use them too.

**Each raid's big attack.** About every ten seconds a raid that is fighting does the one thing that is its own. Its name comes up in red over its health, and everything it is about to hit is marked first. A mark can be walked out of, and a roll carries you through whatever lands. One that hits takes about a fifth of a full health bar, and never more than three quarters of one. Below 60% health the raid does more of it: another ring, two more lines, a second dive.

| What happens | What to do | Who does it |
|---|---|---|
| **Rings** run out from it, each with a gap | Walk to the gap, or roll through | Lugia (Aeroblast), Moltres, Suicune, Kangaskhan |
| **Walls** cross the ground, each with a gap somewhere else | Get to the gap, or roll through | Kyogre (Origin Pulse), Articuno, Slowbro. Lunala's (Moongeist Beam) are bent like the moon |
| **Strikes from above**, where you stand and where you are going | Keep walking, never stop on a mark | Ho-Oh (Sacred Fire), Zapdos, Alakazam, Zygarde (Thousand Arrows) |
| **Lines** fan out and burst from near to far, twice | Stand between them, then move again | Groudon (Precipice Blades), Entei, Aerodactyl, Kyurem (Glaciate, three times). Necrozma's (Photon Geyser) run out on all sides |
| **Rushes** along a marked line, three or four times. Garchomp does it underground, with only its fin showing, and bursts out at the end | Step off the line each time | Garchomp (Dig), Raikou, Zacian (Behemoth Blade: the cut opens once more behind it), Koraidon (Collision Course: it leaps at the end) |
| **A dive.** It rises out of sight, its shadow follows you, then a ring shows where it will land | Get out of the ring | Rayquaza (Dragon Ascent), Charizard, Zekrom (Bolt Strike: then lightning runs out on six sides), Solgaleo (Sunsteel Strike: then a ring of fire with a gap) |
| **A hole** opens under you, drags everyone to its middle and bursts | Run outward and roll | Giratina (Shadow Force), Gengar, Mewtwo |
| **A stance.** It waits, with three Aura Spheres circling it. Whoever hits it is struck from behind | Don't hit it. Wait until it has nothing left | Lucario |
| **A shield** comes at you, slowly, and bashes at the end (since 2.40.0, like all that follow) | Don't hit it from the front. Run round it and strike from behind | Zamazenta (Behemoth Bash) |
| **Arms** turn about it, or two hands of a clock | Walk ahead of them close to it, or roll through | Dialga (Roar of Time), Yveltal (Oblivion Wing, there and back), Eternatus (Eternabeam, two at once) |
| **Tears** across you, two or three at a time, open all along at once | Stand between the lines | Palkia (Spacial Rend: every tear opens again at the end), Roaring Moon (Night Slash) |
| **Light everywhere** but in three small places | Run to one of them | Xerneas (Geomancy: where the flowers open), Terapagos (Tera Starstorm: in the shade of the crystals) |
| **A ball of fire** comes after you, stops and bursts | Lead it away, get out of its ring, then through the gap | Reshiram (Blue Flare) |

**Wide open.** When it is over, the raid stands still for nearly two seconds (Lucario for almost three if nobody fell for its stance), with stars over its head, and every hit does 35% more. Putting it to sleep or freezing it cuts the attack short and leaves it open too, unless it is out of reach just then. Rivals get out of the way as well as their rank lets them, and the better ones see through Lucario's stance. A Pokémon's page in the Pokédex says what its big attack is.

## Winning

Since 2.13.0 a win has a scene of its own (`fame.js`), for 6½ seconds or until you tap. It starts in `brWin` and changes nothing that counts.
- **The storm's circle runs outwards** as soon as the match is decided, whoever won.
- **Your team** (party and pen, six at most) stands around you: who fought last at your side, the biggest behind you. In a team of two it is around the one of you still standing. The camera comes a little closer. The result card waits until it is over.
- **The Hall of Fame** (`st.br.hf`, on the start screen under *You*) keeps the last 60 wins: the day, your trainer, the team with levels and shinies, KOs, catches, time and the kind of match. Practice matches don't count.
- **The picture to share** is drawn by the same painter as the podium (`fmPaint`), 1200 by 630. A win is a podium at sunrise, any other place a meadow by day. Phones get it through their own share sheet. Where that takes no pictures, only the words and the link are sent.
- **The clip of your winning moment** (since 2.53.0, `clip.js`) is an MP4 of about 15 seconds: the last five before the win, the scene after it, and a card with your team. It has the shape of your screen, the world without the buttons, and since 2.65.0 sound.
  - **Its sound** (`clipsnd.js`) is what the game itself plays: the music, the hits, the cries. How loud your own game is set doesn't matter to it, and what you press on the result card isn't in it. On the sheet the clip plays silently until you press **Hear it**. With SOUND and MUSIC both off it is silent, and also in a browser that cannot pack sound (Safari before version 26).
  - The game films from the moment three trainers (or teams) are left, and keeps only the last five seconds until somebody wins. Whoever is out has none.
  - It is made in the page by the browser's own encoder. Nothing is sent anywhere until you share it, and it is gone when the page is closed.
  - The match comes first: where filming takes too long, the clip gets smaller, and after the smallest there is none. A browser without an encoder has the picture, as before.

## Gym Leaders

Since 2.12.0 most towns' Gyms have their Leader in (`gyms.js`, `GY_LEAD`): eleven in all, about six on each island. Who that is follows from the town. These are the island's and Kanto's; the other regions have their own.

| Leader | Where | Type | Badge |
|---|---|---|---|
| Professor Oak | Pallet Town | Normal | Field |
| Brock | Pewter City | Rock | Boulder |
| Misty | Cerulean City | Water | Cascade |
| Lt. Surge | Vermilion City | Electric | Thunder |
| Agatha | Lavender Town | Ghost | Spirit |
| Erika | Celadon City | Grass | Rainbow |
| Koga | Fuchsia City | Poison | Soul |
| Sabrina | Saffron City | Psychic | Marsh |
| Blaine | Cinnabar Island | Fire | Volcano |
| Giovanni | Viridian City | Ground | Earth |
| Karate King | the Fighting Dojo | Fighting | Black Belt |

- **The challenge** begins when someone with a Pokémon that can fight steps onto the arena. Three Pokémon come, one after another, the Leader's best one last. They are two levels above the middle trainer's best Pokémon, and at least level 9; the last one two more. At a third of its health the last one gets a Super Potion, once.
- **They fight like a good trainer's:** they keep their distance, circle and pick their moves. They cannot be caught, and none of them leaves the room.
- **If you leave** or have nobody left, the Leader calls it off after three seconds, rests for five, and starts afresh with the next one who comes. When the storm reaches the town, the Leader goes home.
- **How hard each hits** was set so that a stand-in player with three Pokémon at the middle level and no items wins about six times in ten (`tools/humanbots/gyms.js`). A fight takes about a minute.
- **They evolve** with their level, as the villains' do (since 2.40.0), but never into one that stands in the same team already: Milo's Gossifleur stays a Gossifleur beside his Eldegoss.
- **The prize:** the Gym's item ball, the Leader's TM, two Rare Candies, a Revive, two Hyper Potions and two Ultra Balls. It is kept 15 seconds for whoever did the most damage. Each Pokémon beaten is worth half as much experience again as a wild one.
- **The badge** goes to everyone who did at least a tenth of the damage, and to a partner. Whoever had no connection at that moment gets it when they are back, once (since 2.46.2). It stays in your browser, with how often you have beaten each Leader. The start screen shows them region by region, beginning with a Champion who waits for you, or else with the map you are about to play on. Eight of one region open its final match: see [Your journey](#your-journey). A match with changed rules gives none.
- **Rivals** of the better kinds take one on when they pass near with two healthy Pokémon at about its level. In four matches they won four Gyms in the first three minutes.

### Johto and Hoenn: who is there

Since 2.41.0 both have eight Leaders of their own, one in every Gym, and since 2.42.0 villains of their own.

| Johto | Where | Type | Badge | TM |
|---|---|---|---|---|
| Falkner | Violet City | Flying | Zephyr | Fly |
| Bugsy | Azalea Town | Bug | Hive | Giga Drain |
| Whitney | Goldenrod City | Normal | Plain | Strength |
| Morty | Ecruteak City | Ghost | Fog | Shadow Ball |
| Chuck | Cianwood City | Fighting | Storm | Brick Break |
| Jasmine | Olivine City | Steel | Mineral | Iron Tail |
| Pryce | Mahogany Town | Ice | Glacier | Ice Beam |
| Clair | Blackthorn City | Dragon | Rising | Dragon Claw |

| Hoenn | Where | Type | Badge | TM |
|---|---|---|---|---|
| Roxanne | Rustboro City | Rock | Stone | Rock Tomb |
| Brawly | Dewford Town | Fighting | Knuckle | Bulk Up |
| Wattson | Mauville City | Electric | Dynamo | Thunder |
| Flannery | Lavaridge Town | Fire | Heat | Overheat |
| Norman | Petalburg City | Normal | Balance | Facade |
| Winona | Fortree City | Flying | Feather | Aerial Ace |
| Tate and Liza | Mossdeep City | Psychic | Mind | Calm Mind |
| Wallace | Sootopolis City | Water | Rain | Water Pulse |

- **Tate and Liza** lead together: one picture, one badge, and both speak (`two` in `gyms`).
- **Every type has a floor of its own** in the Gym: clouds for Flying, a honeycomb for Bug, riveted plates for Steel, cracked ice, a dragon's scales, a moon for Dark, rings and hearts for Fairy, and the older ones of Kanto's eleven.
- **Johto's Team Rocket** wears the R too, but other people lead it: Petrel, Proton, Archer or Ariana. They steal Slowpoke, Dratini, Larvitar, Togepi, Lapras, Heracross, Miltank, Skarmory, Shuckle or Stantler.
- **Hoenn has two teams,** and the match's number says which one is about. **Team Magma** (Maxie, Tabitha or Courtney) wants more land and comes with fire and ground; **Team Aqua** (Archie, Shelly or Matt) wants more sea and comes with water. Magma steals Beldum, Bagon, Trapinch, Absol, Torkoal, Mawile, Anorith, Ralts, Zangoose or Larvitar, Aqua Feebas, Castform, Lapras, Relicanth, Clamperl, Wailmer, Spheal, Dratini, Corsola or Sableye.

### Galar and Paldea: who is there

Both have eight Leaders since 2.41.0 and a villain team of their own since 2.42.0. Their badges are called what their type is: Galar's are pieces of one ring with the Dragon Badge in the middle, Paldea's are crystals set in gold.

| Galar | Where | Type and badge | TM |
|---|---|---|---|
| Milo | Turffield | Grass | Bullet Seed |
| Nessa | Hulbury | Water | Dive |
| Kabu | Motostoke | Fire | Fire Blast |
| Bea | Stow-on-Side | Fighting | Bulk Up |
| Opal | Ballonlea | Fairy | Calm Mind |
| Gordie | Circhester | Rock | Rock Tomb |
| Marnie | Spikemuth | Dark | Thief |
| Raihan | Hammerlocke | Dragon | Dragon Claw |

| Paldea | Where | Type and badge | TM |
|---|---|---|---|
| Katy | Cortondo | Bug | Aerial Ace |
| Brassius | Artazon | Grass | Solar Beam |
| Iono | Levincia | Electric | Thunder |
| Kofu | Cascarrafa | Water | Surf |
| Larry | Medali | Normal | Facade |
| Ryme | Montenevera | Ghost | Shadow Ball |
| Tulip | Alfornada | Psychic | Psychic |
| Grusha | Glaseado Gym | Ice | Blizzard |

- **Wyndon has no Gym,** as it has the league. **The Glaseado Gym** is no town's: it stands alone in the snow, west of Montenevera (a hall whose sign is `at`).
- **Team Yell** (Galar) are Marnie's fans: painted faces, horns and towels. They have not stolen the Pokémon in the cage, only borrowed it for her show, and the news says so (`got` in `team`). Their one boss is her brother Piers. They borrow Dreepy, Duraludon, Toxel, Indeedee, Eiscue, Cufant, Wooloo, Axew, Snorlax or Lapras.
- **Team Star** (Paldea) are pupils who skip school, with a star on the helmet and glasses like stars. The boss is that of one of four squads: Mela, Giacomo, Atticus or Ortega, each with a Varoom at the end. They steal Frigibax, Charcadet, Pawmi, Tatsugiri, Cyclizar, Glimmet, Fidough, Deino, Dratini, Rotom or Dreepy.

### Unova: who is there

| Unova | Where | Type | Badge | TM |
|---|---|---|---|---|
| Cilan | Striaton City | Grass | Trio Badge | Giga Drain |
| Lenora | Nacrene City | Normal | Basic Badge | Secret Power |
| Burgh | Castelia City | Bug | Insect Badge | Aerial Ace |
| Elesa | Nimbasa City | Electric | Bolt Badge | Thunderbolt |
| Clay | Driftveil City | Ground | Quake Badge | Earthquake |
| Skyla | Mistralton City | Flying | Jet Badge | Fly |
| Brycen | Icirrus City | Ice | Freeze Badge | Ice Beam |
| Iris | Opelucid City | Dragon | Legend Badge | Dragon Claw |

- **Team Plasma** are knights in hoods of mail, with a P and a Z on their shield. They say that they set Pokémon free, and lock one up for it. The boss is N, who hears what Pokémon say and is the only one to mean it, Ghetsis, who wants them all for himself, or Colress, who measures how strong they can get. They steal Zorua, Axew, Deino, Larvesta, Litwick, Minccino, Deerling, Audino, Eevee, Riolu or Archen.

### Sinnoh: who is there

Since 2.41.0 Sinnoh has eight Leaders of its own too (`gyms` in `map_sinnoh.js`), one in every Gym.

| Sinnoh | Where | Type | Badge | TM |
|---|---|---|---|---|
| Roark | Oreburgh City | Rock | Coal | Rock Tomb |
| Gardenia | Eterna City | Grass | Forest | Bullet Seed |
| Maylene | Veilstone City | Fighting | Cobble | Brick Break |
| Crasher Wake | Pastoria City | Water | Fen | Waterfall |
| Fantina | Hearthome City | Ghost | Relic | Shadow Ball |
| Byron | Canalave City | Steel | Mine | Iron Tail |
| Candice | Snowpoint City | Ice | Icicle | Ice Beam |
| Volkner | Sunyshore City | Electric | Beacon | Thunderbolt |

### Kalos and Alola: who is there

Since 2.41.0 both have eight of their own too (`gyms` in `map_kalos.js` and `map_alola.js`), one in every Gym.

| Kalos | Where | Type | Badge | TM |
|---|---|---|---|---|
| Viola | Santalune City | Bug | Bug | Aerial Ace |
| Grant | Cyllage City | Rock | Cliff | Rock Tomb |
| Korrina | Shalour City | Fighting | Rumble | Brick Break |
| Ramos | Coumarine City | Grass | Plant | Giga Drain |
| Clemont | Lumiose City | Electric | Voltage | Thunderbolt |
| Valerie | Laverre City | Fairy | Fairy | Calm Mind |
| Olympia | Anistar City | Psychic | Psychic | Psychic |
| Wulfric | Snowbelle City | Ice | Iceberg | Ice Beam |

Alola has no Gym Leaders in the games. Its eight are Captains and Kahunas, near where they live, and what they give are Z-Crystals. That is said in their names (`n: 'Captain Lana'`), in `badge` and, on the start screen, in the map's `bdg`. Everything else is as in any Gym.

| Alola | Where | Type | Gives | TM |
|---|---|---|---|---|
| Kahuna Hala | Iki Town | Fighting | Fightinium Z | Brick Break |
| Captain Ilima | Hau’oli City | Normal | Normalium Z | Facade |
| Captain Kiawe | Paniola Town | Fire | Firium Z | Flamethrower |
| Captain Lana | Heahea City | Water | Waterium Z | Surf |
| Kahuna Olivia | Konikoni City | Rock | Rockium Z | Rock Tomb |
| Captain Sophocles | Malie City | Electric | Electrium Z | Thunderbolt |
| Captain Acerola | Tapu Village | Ghost | Ghostium Z | Shadow Ball |
| Captain Mina | Seafolk Village | Fairy | Fairium Z | Calm Mind |

## Team Rocket

They are the villains of the island and of Kanto. A region can have a team of its own, or several, of which the match's number draws one (`team` in `maps.js`). All that follows holds for them too; only who comes, what they bring and steal, what they say, their colours and their sign are their own.

Once a match, in the full and the fifteen-minute one, Team Rocket takes a place over (since 2.29.0, `rocket.js`, drawn by `rocketkit.js`): 6¼ minutes in, 3½ in the shorter match, while there is still time to get there. It is a hall that has no Leader (Silph Co., the Power Plant, the Pokémon Lab) or a cave, inside the circles that are yet to come. Everybody hears of it, and a black R marks it on both maps.

- **Who is there.** Two lookouts outside, with one Pokémon each, two grunts inside with two, and the boss at the back with three: Jessie and James, Archer or Ariana. Beside the boss stands a cage with a rare Pokémon they have stolen: Lapras, Snorlax, Aerodactyl, Dratini, Larvitar, Porygon, Axew, Deino, Goomy, Dreepy, Gible or Bagon, four levels above the middle trainer and evolved as far as that goes.
- **They fight when they see you:** within 146 px outside and 112 inside, half of that when you sneak. Run, and after four seconds they call theirs back; whoever they have lost stays lost. The boss only fights once the grunts in the hall are beaten: walk past them, and the boss calls them all at once.
- **Their Pokémon** are at the level of the middle trainer, the lookouts' one below, the boss's two above and the last one four. They keep near their post, cannot be caught, and never hurt a trainer. At a third of its health the boss's last one gets a Super Potion, once.
- **How hard they hit** was set with a stand-in player who has three Pokémon at the middle level (`tools/humanbots/rocket.js`): one grunt is beaten every time, a boss between six and eight times in ten, all of them in one go nearly six in ten. You can leave in between and heal.
- **What it brings.** ₽45 a level for each grunt and ₽130 for the boss, for everyone who did at least a tenth of the damage. The boss drops two Rare Candies, a Max Revive, two Hyper Potions, three Ultra Balls and a TM, kept 15 seconds for whoever did the most. And the Pokémon from the cage goes with them. With party and pen full, the lowest one of the pen goes free to make room.
- **Rivals** want it too: three at a time at most, good ones with two healthy Pokémon who are near enough. They set out 50 seconds after the news, so you can be there first.
- **When the storm reaches the place** they are gone, and the stolen Pokémon with them.

**In Sinnoh it is Team Galactic** (since 2.42.0): cold, sure of themselves, and every grunt with the same haircut. The boss is Cyrus, Mars, Jupiter or Saturn. They steal Riolu, Gible, Pachirisu, Spiritomb, Munchlax, Eevee, Togepi, Happiny, Lapras, Piplup, Chimchar or Turtwig.

**In Kalos it is Team Flare** (since 2.42.0): vain, rich and very well dressed. The boss is Lysandre, Celosia and Bryony together, or Xerosic. They steal what is rare or loved there: Goomy, Honedge, Noibat, Hawlucha, Dedenne, Eevee, Riolu, Lapras, Bagon, Tyrunt, Amaura or Froakie.

**In Alola it is Team Skull:** loud, and not good at it. The boss is Guzma, Plumeria or Gladion. They steal Rockruff, Mimikyu, Popplio, Litten, Rowlet, Jangmo-o, Lapras, Snorlax, Eevee, Dratini, Togedemaru or Drampa.

## The legendary that runs

Once a match, in the full and the fifteen-minute one, Raikou, Entei or Suicune, or on a region's map a legend of its own, runs across the island (since 2.30.0, `roam.js`, drawn by `roamkit.js`): from 4 minutes in, 2¼ in the shorter match, until the last circles. Which one follows from the match's number, and it is never the one that comes as the raid. One in sixty is shiny.

- **Where it is.** Nobody knows. It goes from one end of the circle to the other and only stops for a few seconds at a time. Every 20 seconds its tracks turn up: on both maps a paw marks where it was, with an arrow for the way it went, and the last six are joined by a dotted line. The same prints lie on the ground there. Within 1,000 px you see it itself on the small map.
- **When it notices you:** within 165 px, 75 when you sneak and 55 in tall grass. Then it looks up for a third of a second and is gone, at 2.9 px a step. You walk at 1.9 and ride at up to 4.
- **Its breath** is the bar over it. It lasts five and a half seconds flat out, and three and a half when it is paralysed, which slows it as well. Then it stands for four seconds, whether you have caught up or not. If it has nowhere to go while you are close, it is cornered and stands at once. After that it breaks out, with two thirds of its breath back.
- **While it stands** it fights whoever is nearest, and a ball holds it half as easily again. Balls, holds, sleep and traps work on it as on any wild Pokémon, except that you never take it by surprise.
- **It keeps pace:** three levels above the middle trainer until someone hurts it, with 2.8 times the HP of its kind. Its wounds stay from one meeting to the next. It is never knocked out: the last HP stays.
- **Its moves:** four that hurt (`RO_MV` for the regions' own), and whoever catches it gets it with the same four (`roMv`; until 2.46.2 the regions' own had others then).
- **How hard it is** was set with a stand-in player on foot with three Pokémon at the middle level and ten Great Balls (`tools/humanbots/roam.js`): alone on the island it takes them two minutes, with nine to fourteen stands and four or five balls, and they get it about nine times in ten. The regions' own are as hard (since 2.40.0): caught 85 to 96 times in a hundred, after one and a half to four minutes.
- **Rivals** keep off for a minute and a half. After that a good one goes for it if it comes within 300 px, two at a time at most. In four whole matches none of them caught it.

## Outbreaks

Lots of one Pokémon gather in one place (since 2.71.0, `outbreak.js`, drawn by `outbreakkit.js`): twice in the full match, about 2¾ and 10⅔ minutes in, and once in the fifteen-minute one, after 1⅓. Not in quick matches, late starts, practice, a raid night or the final at the League. Who, where and when follow from the match's number.

- **Where:** open ground well inside the circle, 420 px or more from any town, where that kind lives. A mark on both maps shows it.
- **Who:** one of those who live there, the rare ones with a better chance than in the wild, as far evolved as the wild ones are by then. Never a cocoon, Abra or Magikarp.
- **How many:** 26 in the full match, 18 in the shorter one, fewer or more with the setting for wild Pokémon. Nine are about at once, and another comes out for each that is caught or beaten. They are one to four levels below the middle trainer, aren't shy and don't start a fight.
- **Shiny:** one in 20, and one in 10 once half of them have come out. Twice that on Glitter day.
- **The big one** comes out half way: a third larger, 1.7 times the HP, two levels above the middle trainer, and evolved if that is no more than eight levels off. Beaten, it leaves a Rare Candy, two Ultra Balls and a Hyper Potion.
- **Rivals** hear of it too. Up to four at a time go there, twelve seconds after the news, if they are healthy and within 1,700 px.
- **It ends** when there are none left, after 2¾ minutes (1 min 50 s in the shorter match), or when the storm reaches the place. Those that are left then are ordinary wild Pokémon.

## Alpha Pokémon

Since 2.98.0 a few of the island's Pokémon are Alphas (`alpha.js`; how they look and sound: `alphakit.js`). The idea is from Pokémon Legends: Arceus; the eyes, the card, the den and the mark are our own.

- **How many, and where.** Four on a whole match, three on the 15 minute storm, two or fewer when you join late, six in Explore; none in the quick final, without wild Pokémon, on the training island, in raid night, a battle or your camp. Each has open ground to itself: 560 from any town, 900 from the next one (less on small islands), and well away from outbreaks, fossils, caves, the Champion's ring and the trader. The first ones lie where the storm closes in last, so that one is still there late. It is the same for everybody with the same match number (`brRng(seed, 36)`).
- **Who.** A kind that lives there, full-grown, with base stats of 440 to 600 in all. Nothing that only heals, teleports or takes hits.
- **How strong.** Five levels above the middle trainer, at least 12, and it grows with the match while nobody is at it. Three times the HP of its kind, 1.7 times as big, and it hits at full strength (other wild ones are toned down). Its moves are those it would learn 14 levels later, never one that makes it faint. Three Pokémon of the trainers' level, played sensibly, beat one about six times in ten; three that are six levels higher nine times in ten; a single one twice in ten.
- **Its ground.** It minds you from 170 away, but only once it stands well on your screen; sneaking makes that less than half, and tall grass a third. First it roars for 1.3 seconds, with a red "!" over its head. It leaves you alone again once you are 380 away, goes home, and after eight seconds in peace it gets better, 3% a second. Rivals far below its level it doesn't bother with.
- **The den.** Bare, torn ground with at least two item balls of the best kind. If one is taken while it isn't fighting, it turns on whoever is nearest. Rivals leave those balls alone, and the Alpha too, unless they have three healthy Pokémon of about its level.
- **Beaten,** it leaves two Rare Candies, a Max Revive, two Ultra Balls and a Hyper Potion, kept for 15 seconds for whoever did the most, and twice the experience.
- **Caught** (the chance is six tenths of the usual), it keeps its moves and stays an Alpha: a quarter bigger, a tenth more HP, red eyes as it fights, and two red eyes on its picture. It stays one as it evolves, as you give it away, and if you let it go.
- **What you hear of it.** The first time one comes on your screen a card shows its eyes in the dark and then the whole of it. From then on it is on both maps, with the ground it rules round it on the big one. The goal *Take on the Alpha …* comes up once your best is at most four levels below it and it isn't far. Medals: *King of the hill* (1, 5 and 20 beaten or caught) and *Those red eyes* (1, 3 and 10 caught). In the photo album: *Red eyes*.
- **The eyes** are on no sheet: `apFind` looks for them in each frame, small dark spots on the upper half with something bright beside them, two at one height from the front and one from the side, and none from behind.
- **Online** the host has them. Guests know who and where from the match number, see them as anybody's wild Pokémon, and hear `ap` when one is beaten, caught or gone; whoever takes over from the host goes on with their wounds and who did how much.

## Catch streaks

Since 2.99.0 it pays to catch the same kind time after time (`streak.js`; how it looks and sounds: `streakkit.js`). A streak is how many of one line you have caught in a row, whatever their stage. Only people have them, not rivals.

- **What counts.** Any wild one, from the grass, a cave, the water or an outbreak. A raid, an Alpha, a legendary, a gift, an egg and a fossil neither count nor end it. Catching one of another line ends it; a ball that misses, a lost fight or time don't.
- **More of them.** When a wild Pokémon is to come out near you (`brWildSpawn`), it is one of that line in 15% of cases after one catch, then 30%, 40% and 50%, where the line can live and while fewer than three are near you. If none of its places is near, somebody else comes.
- **Shiny.** One in 300 as usual, then one in 150, 90, 60, 40, 30, and one in 20 from seven on; double on a day with that twist. In an outbreak of the same line the better of the two chances counts.
- **Stronger.** Usually those near you are up to three levels below your best. From three in a row it is at most one below, from five as high or one higher, from seven one or two higher, and they no longer run off.
- **Hearts.** From four in a row one joins you with a heart, from seven with two.
- **A Rare Candy** for every third one. The experience for a catch grows by a quarter each time, up to three times. With no room for the candy, what it is worth goes to the Pokémon that is out.
- **Extra ones.** With a full party, one that isn't shiny and is no higher than the best of its line you have takes no place: it teaches that one half a level and goes. So with party and pen full you can still throw at one of your streak. A better or a shiny one then takes the place of the lowest of its line in your pen.
- **What you see.** After each catch from the second on, a link flies from there to the chain over your head, each time a note higher. Beside the chance to catch stands a small chain with how many you have, or from three on a broken one over those that would end it. A ring marks those that count on both maps (on the small one from two on). The goal *Catch another …* comes from two on. The story notes a streak of three or more. Medal: *One more of those* (3, 5 and 8).
- **Online** every page counts everybody's catches, so the host knows whom to send to whom, and so does whoever takes over. Yours is in `rnPack`, for a page loaded again; Explore keeps it with your team.

## The island does something big

Once in a match, about 7½ minutes in, one of three things may happen (since 2.82.0, `wonder.js`, drawn by `wonderkit.js`): in two of three full matches, and in half of the fifteen-minute ones after about 5. Not in quick matches, late starts, practice, a raid night or the final at the League. Which, where and when follow from the match's number. The news comes 25 seconds ahead. If the storm has reached the place by then, it does not happen.

- **An eruption**, on islands whose volcano lies well inside the first circle. Nine rocks come down around it, three to four seconds apart, and the last is a big one (seven in the fifteen-minute match).
- **A low tide.** A way about 60 px wide winds 440 to 600 px out from a beach to a sandbank in the open sea. The sea takes a few seconds to go, stays out for a bit over two minutes (80 seconds in the fifteen-minute match) and comes back faster than it went. 15 seconds before that you are warned. Whoever is still out there is carried back to the beach, which costs nothing. Things nobody took go under, but a bag somebody dropped is washed ashore. You can walk, fight and catch out there like anywhere else; whoever is surfing or flying does not care.
- **A meteor shower**, on open ground away from the towns. Nine come down, as at the volcano.

**What there is.** Each leaves something: evolution stones above all, Rare Candy, medicine, vitamins and good balls; the big one, and the bank at the end of the way, several at once. Three to six wild Pokémon come to see, at the level of the others about, of kinds that fit: Slugma, Numel, Magby, Torkoal, Salandit, Rolycoly, Turtonator, Charcadet and Larvesta at the volcano; Krabby, Shellder, Staryu, Corphish, Clamperl, Wiglett, Crabrawler, Corsola and Wimpod on the sand; Clefairy, Cleffa, Minior, Lunatone, Solrock and Elgyem where the stars fall.

**The rings.** A red ring shows where the next one lands, almost two seconds ahead. Inside it a trainer loses an eighth of their HP and a Pokémon a sixth, half as much again under the big one, but never the last of it. A roll dodges it. Rivals roll too, the better ones more often.

**Rivals** hear of it as well: up to four within 1800 px set out, seven seconds after it began at the earliest, if they are fit and nobody is after them.

## Moves that change the island

Since 2.89.0 (`elements.js`, its looks in `elementskit.js`). It is where a move comes down that counts (a shot's end, a beam, a dash, an area, a raid's big attack, a finisher), whoever used it.

- **Fire on tall grass.** It catches where the move lands and spreads from plot to plot (16 px each), up to 170 of them, for about 3½ seconds, faster in strong sun. A plot burns for 3⅓ seconds, then it is ash for 70: no cover, no wild Pokémon hidden in it, and over the last 20 seconds it grows back. Whoever stands in a fire loses 2 HP every half second, a Pokémon about a 26th of its HP times how well Fire works on it, never the last bit; a wild one keeps a third. Your own fire does nothing to you, your Pokémon or your partner, and a roll takes you through anyone's. Fire Pokémon do not mind. Wild ones near it run. It does not catch in the rain, and rain, Water and Ice put it out. At most 24 fires at once: the oldest gives way.
- **Ice on water.** The water freezes where the move lands, and for a shot along its last 170 px as well, so that a few of them make a bridge. The ice carries everyone for 25 seconds. Over the last five it cracks, and where somebody stands it holds up to five more. Then whoever is still on it is brought to the nearest shore, and so is what lay there. Fire melts it in a second. It does not freeze where somebody swims. At most 14 patches.
- **Electricity in water.** An Electric move that comes down in shallow water, or hits somebody standing in it, reaches everyone else in that water within 130 px with about a third of its force. Not you, your Pokémon or your partner.
- **Boulders.** Eleven cracked ones stand on every island, where somebody gets to them, and one in most caves. They hold 110 points: a move takes away its power, 1.4 times as much if it is a Fighting, Ground or Steel one, three times as much if it is Rock Smash. Outside there is an item in it, a better one, or a wild Rock Pokémon that is dazed for a moment. In a cave it shuts a **hidden chamber**, solid rock on the map until then, with three things in it.
- **For your map:** a boulder is marked once you have come within about 330 px. The goal card sends you to one nearby when nothing matters more. Near one for the first time, and the first time a move of yours does one of these things, a line tells you.
- **Rivals** set grass on fire and freeze water as they fight, and walk out of a fire once they notice it: after a fifth of a second if they are good, half a second if not.

## Ruins with riddles

Since 2.90.0 (`ruins.js`, its looks in `ruinskit.js`). One cave of every island holds an old chamber, 176 by 184 px, cut into its solid rock with a short way to its door. Which cave, which riddle, which letters and who sleeps there follow from the match's number. There is one in every kind of match and in Explore, but not in practice, on a raid night, in the Battle Tower or in the final at the League.

- **The riddle** (`RU_Q`, thirty of them) is about Pokémon or what they do. Its answer has three to five letters, none twice, and it stands on the screen for as long as you are in the chamber.
- **The stones.** Nine lie on the floor, three by three, 46 px apart across and 40 down: the letters of the answer and others that are not in it. You tread on one when you stand within 11 px of its middle, on foot and not in a roll, so there is a way between them. The right one shines, on the floor and on the wall. A wrong one puts them all out, and for nine tenths of a second nothing counts. One that shines already does nothing. After two mistakes the plain letters stand over the stones, and near a stone its letter always does.
- **It wakes.** The chamber trembles for almost three seconds, seven points light up one after another, and the stone falls off the golem. It is four levels above the middle trainer (in Explore above the strongest wild ones of that place), has 2.2 times the HP and is a third bigger than others, Regigigas by two thirds. It goes for whoever trod on the last letter.
- **Catching it.** A normal catch, with a legendary's odds. It never faints: the last blow leaves it with 1 HP. Caught, it is of the usual size and keeps the four moves it fought with (`RU_MV`).
- **Who sleeps there** (`RU_DEX`): Regirock, Regice or Registeel; on Sinnoh's maps Regigigas as well, on Galar's Regieleki and Regidrago. If you look for one of them (“Look for this one”), it is that one, in your own matches.
- **Rivals** leave it alone. Team Rocket takes the lamps of a cave, not the golem.
- **The goal card** speaks of it within 1500 px, in the first three circles, once you have two Pokémon that can fight; in the chamber the riddle comes before everything but danger. Both maps mark it once you have been there, small, with an eye.
- **It counts** for the medal *The writing on the wall* (1, 5 and 15 solved, for everybody who stands in the chamber), and is in the story of your match.

## Diving

Since 2.101.0 (`dive.js`, its looks in `divekit.js`). Every island has two valleys under the sea, rooms as the caves are, made from the match's number: two of the three kinds, never the same twice. They are in every kind of match on the island, in Explore and online, but not in practice, on a raid night, at the camp or in a battle of two.

- **The dark water.** Each valley has two patches of it, 62 px round, in deep water well off the land and apart from each other. You have to be on them, with a Water Pokémon that can carry you: the one you ride, the one that is out, or the first in your party that is well. F, View + A or a tap on DIVE, and after four tenths of a second you go under; a blow in that time and nothing comes of it. While the sea is out or the water there is frozen, there is no way down. Both maps mark the patches.
- **Down there** you walk a little slower (0.92), Fire moves do half, and your Pokémon fight as they do on land. Kelp hides whoever stands in it from everybody who is more than 118 px away, until they attack. The storm does not stop at the surface: a valley counts as lying where its patches do.
- **The way up** is a shaft of light, one under each patch. F, View + A or a tap within 78 px of it, and you come up on the back of your Pokémon.
- **Who lives there** (`hab` in `DV`) is drawn from a list for each kind. Nobody is down there until somebody comes for the first time, so a match in which nobody dives is the one it always was. *Kelp Forest:* Skrelp, Horsea, Clauncher, Finneon and others that hide. *Coral Garden:* Corsola, Luvdisc, Clamperl, Wishiwashi and others of the reef. *Sunken Temple:* Chinchou, Relicanth, Wimpod, Huntail and others from the deep. One of the two valleys is home to Phione. They are of the levels of the caves.
- **The treasure** lies by a wreck, by a giant clam or before the temple, with a strong one beside it that is not asleep. In one temple out of six it is Manaphy.
- **The clams,** four to eight in a valley. One that is open has a pearl, ₽500, and one in each valley a big one, ₽1,800. Come faster than a sneak within 92 px and it shuts for two and a half seconds. Within 34 px of an open one the pearl is yours. Online everyone finds their own.
- **Six item balls** and the treasure lie there, for whoever comes first.
- **Rivals** don't dive. Only one who plays on for a friend whose line dropped down there finds its way up.
- **The goal card** points to a patch within 1300 px, in the first three circles, once two of yours can fight and one of them can take you down. Down there it leads to the treasure, and then up. If you look for a Pokémon that lives only here (“Look for this one”), the first valley you dive to has it.
- **It counts** for the medals *Out of your depth* (1, 5 and 20 dives) and *Pearl diver* (1, 10 and 40 pearls), is in the story of your match, and is one of the things to find for the album.

## Fossils

Four places on the island hold a fossil, three in the fifteen-minute match (since 2.83.0, `fossil.js`, drawn by `fossilkit.js`). Up to two of them are in caves, the others lie in the desert, or in open ground where there is none. Not in quick matches, late starts, practice, a raid night or the final at the League. Where they are, which ones, and where the labs stand follow from the match's number. Both maps mark all of it.

- **Digging.** Stand still in the pit: it takes 2½ seconds, half that when a Ground type of yours is out. Moving stops it, and what is dug stays dug. You carry one fossil at a time.
- **The labs.** Two of them, inside the third and the second circle, away from towns, caves and the places where others land. With a fossil, step on the plate before the tank and it goes in.
- **The wait.** 29 seconds in the tank, 19 in the shorter match, counted only while you (or your partner, in teams) are within 150 px. If you are out, or away for 35 seconds in a row, whoever stands nearest takes it over with all it has gained. Afterwards the tank needs ten seconds.
- **Who comes out** joins the party, or the pen if the party is full. With both full it waits until there is room. It is at the level of the best you have, but no more than two above the wild ones about, evolved if that level allows it, with Ancient Power and three hearts of bond. One in eight is shiny.
- **Which ones** (`FO_K`, `FO_MAP`): each region has its own first, then those of the regions before it. In Galar two halves are put together, as there. If you look for one that comes from a fossil (“Look for this one”), then that is what you dig up.
- **Knocked out,** whoever carries one leaves it beside their bag, and anyone can pick it up.
- **Rivals** dig up two at most, and none in the first 2½ minutes. They bring them in and wait by the tank, and a few come to take over yours.
- **The goal** says it all in turn: dig it up, bring it to a lab, stay there. It counts for the medal *Long, long ago* (1, 5 and 15 brought back), is in the story of your match, and a tank at work is one of the things to find for the album.

## A Champion

Once a match, in the full and the fifteen-minute one, a Champion lands on the island (since 2.32.0, `champ.js`, drawn by `champkit.js`): 16 minutes in, 8¾ in the shorter match, when Team Rocket and the raid are over and only the storm was still to come. Not in quick matches, late starts or practice. Everybody hears of it, they fly right over your head on the way, and a crown marks the place on both maps.

- **Who comes** follows from the match's number, and so do the place and three of the four Pokémon. On the First Island one of three comes, and they are this game's own: **Vela** of the Open Sky (dragons and fliers, last Salamence), **Orrin** of the Iron Peaks (steel and rock, last Tyranitar) and **Selka** of the Moon Tide (night and water, last Milotic).
- **Each region has its own** (since 2.43.0), and there it is always that one; the number still decides the place and three of the four Pokémon. They are the Champions you know from the other games; Alola's is Professor Kukui, who set up its League. Drawings and words are ours.

| Region | Champion | Comes on | Three of | The star | Held item |
|---|---|---|---|---|---|
| Kanto | **Blue** of Pallet Town | Pidgeot | Alakazam, Exeggutor, Arcanine, Rhydon | Blastoise | Leftovers |
| Johto | **Lance** of Blackthorn City | Dragonite | Gyarados, Aerodactyl, Kingdra, Charizard | Dragonite | Shell Bell |
| Hoenn | **Steven** of Mossdeep City | Skarmory | Claydol, Aggron, Cradily, Armaldo | Metagross | Focus Band |
| Sinnoh | **Cynthia** of Celestic Town | Togekiss | Spiritomb, Roserade, Milotic, Lucario | Garchomp | Sitrus Berry |
| Unova | **Alder** of the Long Road | Braviary | Accelgor, Escavalier, Vanilluxe, Conkeldurr | Volcarona | Quick Claw |
| Kalos | **Diantha** of the Silver Screen | Talonflame | Hawlucha, Tyrantrum, Aurorus, Goodra | Gardevoir, which Mega Evolves (since 2.48.0) | Lum Berry |
| Alola | **Kukui** of the Beach Lab | Braviary | Lycanroc, Snorlax, Magnezone, Braviary | Incineroar, with a Z-Move (since 2.67.0) | Sitrus Berry |
| Galar | **Leon** of Postwick | Charizard | Aegislash, Dragapult, Haxorus, Rhyperior | Charizard, which Dynamaxes (since 2.67.0) | Focus Band |
| Paldea | **Geeta** of the League | Bombirdier | Veluza, Gogoat, Avalugg, Kingambit | Glimmora, which Terastallizes (since 2.67.0) | Lucky Egg |

- **The ring** is 392 px wide and lies in the open inside the fourth circle. Step into it on foot with a Pokémon that can fight, and it begins: four Pokémon, one after another. Theirs stay in the ring, can't be caught and never hurt a trainer. Out of the ring for three seconds and it is off: they heal and wait again. With nobody left to fight, one of yours gets back on its feet with a third of its health.
- **Nobody comes between you.** While you are in the ring no rival goes for you or for the Champion's Pokémon, unless you hit them from there.
- **Their Pokémon** are three levels above the middle trainer, the last one, the star of the team, five. The three have a fifth more health than a trainer's own and the star half as much again, and it has one Full Restore. None of the four heals itself with a move.
- **How hard they hit** was set with a stand-in player who has three Pokémon at the middle level and one Hyper Potion (`tools/humanbots/champ.js`): with the hearts a team has by then (three, two and two), they win 52 of 100 challenges against Vela and Orrin and 67 against Selka (311 played, at levels 22 to 37), in 83 to 110 seconds each. When they lose, two or three of the four are down. It is harder at the low levels, where the four's fully grown kinds count for more. The regions' own are as hard: Leon lost 54 times in 100 and Blue 62. (Since 2.44.0 their Pokémon have all three hearts too, more health and a tenth more power; a team of fresh catches has a harder time of it.)
- **What it brings.** A crown over your head until the match ends, for all to see. Your whole team, those in the pen too, is healed and goes a level up, and so is your partner's. ₽160 a level, and a prize kept 20 seconds for you: a Max Revive, two Full Restores and a held item (Quick Claw from Vela, Focus Band from Orrin, Leftovers from Selka).
- **Rivals** want it too, one at a time: a good one with two healthy Pokémon who is near enough. It sets out 50 seconds after the landing, and not while somebody stands at the ring. One that only walks across does not begin a challenge, and neither does your partner.
- **They leave** when the fourth circle has closed or when the storm reaches the ring. A challenge that is on may be finished first, as long as the ring is dry. In a match without a storm they stay until somebody has beaten them.

## The last trader

Quill comes down in a balloon once a match, in the full and the fifteen-minute one and in those that start with the landing or half way (since 2.58.0, `trader.js`, drawn by `traderkit.js`, the card in `traderui.js`): 25 seconds after the third circle has closed, so 18:10 in, 10:15 in the shorter match. Not in quick matches, late starts or practice. The last trainers standing used to carry 26 to 45 things they never got to use, when hardly a Poké Mart was clear of the storm any more.

- **Where:** on open ground inside the fifth circle, rather not in the middle of the sixth and not by the Champion's ring. Trees that stood there are not there from the start on, so the stall has a small clearing. It follows from the match's number, and so do the four things Quill has with them.
- **What it costs** is counted in what the Marts pay for a thing (half its price). In the shorter match it is 60% of this:

| Thing | Takes | What it does |
|---|---|---|
| Sacred Ash | ₽5,500 | your whole team, party and pen, has all its HP again, whoever had fainted too, and is cured |
| Life Orb | ₽5,000 | held: moves hit 25% harder, and each one that does damage costs its user 2% of its HP |
| Assault Vest | ₽4,500 | held: 20% less damage from moves |
| Exp. Candy XL | ₽4,500 | five levels at once |
| Key Stone | ₽4,000 | [Mega Evolves](#fighting) one that can |
| Focus Sash | ₽3,500 | held: once, instead of fainting it stays up with a third of its HP, and nothing hurts it for ¾ of a second |

- **The scales.** Stand on the rug for a quarter of a second, or press F (tap SWAP) beside it. What would help you most is chosen, and the pile is laid out: things nobody on your team can use first (stones, TMs, spare held items), then what you have plenty of, Revives last (`qlNeed`). A tap puts one more of a thing on the pan, or takes them all off again. Nothing comes back for what weighs too much. Quill takes none of their own things and no Master Ball.
- **One swap for each trainer.** Not within 1.7 seconds of a blow from another trainer.
- **Rivals** walk over when they have enough for something and nobody is right beside them. In six whole matches two to six of them traded, at 10 to 11 minutes or 18 to 20.
- **They leave** as the storm comes near, about four minutes later: they pack up and lift off.

## Rivals

**They live up to their name** (since 2.91.0, `character.js`). Each of the 26 kinds of trainer has a line in one table (`CR`): where they like to be, what only they do, what a beaten one always leaves, and their words. Your own rival, friends in rivals' seats and people have none of it.

| Who | Where | What only they do | A beaten one leaves |
|---|---|---|---|
| Fisherman, Sailor | shore | go from one shadow in the water to the next and fish | Mystic Water; Water Stone |
| Hiker, Ruin Maniac | snow, desert, volcano, near caves | look into a cave every minute and a half; a Ruin Maniac always digs when a fossil is near | Hard Stone; Soft Sand |
| Rich Boy | town | has ₽3,500 more than others and shops with it; worn down, offers to pay you off | Ultra Ball and Full Restore |
| Gentleman | town | does not strike while your Pokémon has fainted and the next is on its way | two Ultra Balls |
| Black Belt | anywhere | never backs off while a Pokémon of theirs stands | Black Belt |
| Ninja Boy | woods | below 45% HP a cloud of smoke, once a minute, and out of sight for about three seconds | Poison Barb |
| Psychic | anywhere | sees you as far when you sneak | Twisted Spoon |
| Expert ♂ ♀ | anywhere | a Veteran at least | Rare Candy |
| Youngster | anywhere | an Ace at most, but goes for everyone, and sooner after landing | two Potions |
| Pokéfan ♂ ♀ | town | their first partner has a heart more | Sitrus Berry; Thunder Stone |
| Artist, Cameraman | anywhere | always go to see what the island does; the Cameraman takes pictures of your fights | Silk Scarf; Magnet |
| Bug Catcher, Camper | woods | | Silver Powder; Super Potion |
| Lass, Picnicker | meadows | | Pixie Plate; Lemonade |
| Beauty, School Kid | town | | Miracle Seed; a TM |
| Hex Maniac | swamp, glowing wood | | Spell Tag |
| Swimmer ♂ ♀, Tuber | shore | | Fresh Water, Soda Pop |

- **Where they go.** Three in four jump straight to a spot they like if the airship passes one, and with nothing else to do they wander there, up to the third circle.
- **The Rich Boy's offer** comes once, to a person who has hurt him in the last two seconds, when the last of his Pokémon is below 35% or he himself is below 45%. He stands still for four and a half seconds and does not strike. Nobody hits him in that time (shots already in the air for the first 1.25 s do not count): he pays what he has, ₽2,000 to ₽5,000, runs, and leaves you be for 30 seconds. Beating him brings half of his money and his bag instead.
- **What they say** is looks only: every page picks its own from who is on its screen within 330 px. One bubble at a time, five seconds apart, a greeting once and again after a minute and a half at the least. While you fight a trainer only that one talks.

**They stand by their own** (since 2.44.0). A rival keeps the ones it has raised: it lets one go only for a catch that is worth more, and each heart of the [bond](#your-pokémon) counts as two levels, and so does being its first partner. It sends out the one worth most, and calls that one back once it has rested. If its whole team is down it waits when one comes round within 15 seconds, and any catch it makes then stays.

**They raise their whole team** (since 2.64.0, `squad.js`). Out of a fight a rival sends out one that has fallen three levels or more behind and looks for wild Pokémon that suit it. A Rookie raises only its best, an Ace two, Veterans and Leaders all three. As soon as a trainer comes within 460 px its best takes over. Which one that is goes by level and bond, and from Ace up by types as well: what it hits hard with, and what it is weak to. In a fight a good one changes when another would do at least 18 to 40% better, at most every eight seconds, and says so when it is up against you: *Go, Vaporeon!* From the fourth circle on nobody trains any more. In tests the third Pokémon of a rival is within about six levels of its best at the end; before, it was ten behind.

23 computer trainers, in four ranks: Rookie, Ace, Veteran and Leader. Each rank has its own aim, dodging and reaction time. Your step on the ladder, or the difficulty you chose, sets the mix:

| | Rookie | Ace | Veteran | Leader |
|---|---|---|---|---|
| Easy | 55% | 35% | 10% | – |
| Normal | 35% | 40% | 20% | 5% |
| Hard | 15% | 35% | 35% | 15% |
| Champion | 3% | 17% | 45% | 35% |

**The ladder** (since 2.14.0, `ladder.js`) has 13 steps: Poké Ball, Great Ball, Ultra Ball and Master Ball with three each, then Champion. The mix goes in even parts from Easy on the first step to Normal on the 5th, Hard on the 9th and Champion on the 13th.
- **A win takes you one step up;** nothing takes you down but you. After three matches in a row without a win the start screen says that you can. You can go back up as far as you have ever been. A win as Champion adds to a count.
- **What counts:** a match on your own with nothing changed, as a quick match, in teams of two and with double battles as well. Not today's match, not rooms, not practice, and not a match on Easy, Normal or Hard.
- **SAME MATCH** is played at the difficulty it had.
- **A save from before 2.14.0** starts on the step of its wins, the 5th at most. Whoever had chosen Easy or Hard stays there until they tap Ladder.
- It is kept in `st.br.ld`.

**Your own rival** (since 2.14.0, `rival.js`) is one of the 23 in every match on your own that is not practice or today's. Which seat they take follows from the match's number.
- **Who they are** is settled in your first match: a name and one of the 26 looks. Both can be changed on the start screen. Nobody else in the match looks like them.
- **Their partner beats yours:** strong against it, and yours not strong against theirs. In five matches out of six it is one of the five you left; otherwise it is another that could have been on offer.
- **They are good for the step you are on:** Ace on the first steps, then Veteran, and Leader near the top.
- **They keep pace with you.** More than a few levels ahead of your best Pokémon they learn much more slowly, and behind it they catch up.
- **Until the two of you have met,** they and the other rivals leave each other alone, unless hit. That ends 25 seconds after you meet, when the third circle is marked (the fourth in a quick match), or when five are left.
- **They come for you** after 5 and a half minutes (3:20 on the shorter clock; in a quick match once the third circle is marked), if both of you are fit. A line on the screen says so and their face shows on both maps. They stand still and talk for two seconds before they fight, unless you hit them first.
- **What is kept** (`st.br.rv`): name, look, who has lasted longer how often, and how the last match ended. You win the match-up by lasting longer, whoever beat them.
- **Beat them yourself** and two Rare Candies and a Hyper Potion lie in their bag on top of the rest.
- In tests, a stand-in for a player came out ahead in four quick matches of nine on the 5th step.

**Friends as rivals** (since 2.74.0, `pals.js`, drawn by `palkit.js`). Whoever has played with you takes the seat of a rival in the matches you play on your own.
- **Who that is.** As a match, a battle or a visit begins in a room, everybody's name, trainer, rank and winners are noted (`plNote`): the room tells them anyway, so nothing more is sent. Playing the match somebody sent you (*Beat my match*) notes them as well. Twelve people at most, whoever you played with last first, known by their name.
- **How many come.** One to three; if you know only one person, they come in seven matches of ten. Who it is and where they sit follows from the match's number and the people you know. Nobody else looks like them, but for you and your own rival.
- **None** in a room, today's match, on the training island, in a match with a ghost, in one that is not in your record, or when *They stay home* is chosen. The match is then the same, step by step, as without any friends (test `pals`).
- **As hard as before.** They keep the rank the seat had, one Pokémon of the usual level, the same bag.
- **Their team.** Up to six that have won with them. They start with the youngest form of one that may be a first partner, as with [old friends](#your-pokémon). What they catch where you can't see it becomes the next of their team at the level the wild one had (`plAs`); one that never was young only from level 20, and none with more than 540 base stats. Raids and the legendary that runs stay what they are.
- **When you meet** they wave for half a second, say something and stand still for two seconds in all, unless you hit them first. What they say depends on the last time (`plHi`). At the start, while nobody goes for anybody yet, they wish you luck.
- **What is kept** (`st.br.pl`, also in the save code): name, trainer, rank, team, the day you last played together, who held out longer how often, who knocked out whom, and how the last match ended.
- **Beat one yourself** and a Rare Candy and a Hyper Potion lie in their bag on top of the rest.

- For the first 75 seconds after landing they train on wild Pokémon and loot, and only fight a trainer right beside them.
- They catch, learn, evolve, heal, drink, use TMs and stones, ride, and take on the raid when they are strong enough. They have no pen.
- They keep to the next circle and find their way with A* on a 16-pixel grid of the island, round rocks, water and buildings, and follow a trainer they were fighting indoors.
- **They give you a chance.** Until four trainers are left only one hunts you at a time, unless you hit another. One flashes a red ! before it first fires at you. When one beats your Pokémon it holds fire for a few seconds.

## The end, and your record

If nobody left has a Pokémon that can fight or a way to get one, sudden death starts after 15 seconds and the storm closes over 30. In tests matches end between 23 and 25 minutes, those on the shorter clock between 13 and a half and 16.

When you are out, the camera pulls back over the island and a card shows your place, who knocked you out, KOs, catches, best level and time. Watch the rest, play again, or play the same match again. A knockout names everyone who hurt the trainer in the 15 seconds before.

Your best place, wins, matches, KOs, catches, shinies and Pokédex are kept in the browser. QUIT during a match asks first and counts as out; before you land it counts nothing. LEAVE FOR NOW keeps the match instead (below). A save code (Settings → Save code) carries all of it to another device.

**Your progress stays** (since 2.46.4). Once you have played, the page asks the browser not to throw your save away when it runs short of room. Chrome and Safari decide that by themselves; Firefox would ask you each time, so there it is left alone.

**Settings** (since 2.46.5) stands in groups: Sound, In a match, On the screen and Effects, and below them what opens a sheet of its own. Each row has a sign, a name, a word about it, and a switch or what it is set to; a tap anywhere on it changes it. The rows are the page's (`SR_ROWS` in `js/page.js`): they dress the buttons that the shared code and the game put there, and a button nobody has given a row stands below them as it is. The pause card shows the same signs and names (`pzBuild`), two beside each other, or four on a phone held sideways; what does not fit scrolls, and RESUME stays in sight.

**On your Home Screen** (since 2.46.4). Settings has a button for it on a phone, until the game is there: Chrome and its like then ask by themselves, and for an iPhone it lists the steps. There the game starts from nothing on an iPhone, so its steps begin with copying your save code. Whoever has played three matches in a phone's browser is told of it once.

**What's new** (since 2.46.4, in Settings) shows the last fourteen versions of the [release notes](CHANGELOG.md). After an update, whoever has played before gets one line at the foot of the start screen, once: what the biggest of the new versions brought, with a button to the notes. There the versions that are new to you are marked, and the first three of them open.

## Medals and your trainer card

Since 2.34.0 there are medals, now 55 in five groups (`ML` in `medals.js`): the way up, battle, catching, the island and heart. Most have two to four steps, up to platinum, 162 in all. They are honour only: nothing in a match is easier for having one. Five stay hidden until you have them, a dark shape with a hint.

- **What counts** is what counts for your record: the whole match on either clock, quick matches, teams of two, double battles, today's match, and rooms with the usual rules. A match with changed rules, practice and watching add nothing.
- **In a room** each player's own page counts for them. What everyone does together, like beating Team Rocket's boss, counts for all who helped, and for those too whose line was down just then (since 2.46.3).
- **An old save has its medals at once,** for all that its record, badges, Hall of Fame, ladder and Pokédex prove. Those carry no date.
- **Nothing counts twice.** A match gone on with from an earlier moment does some of it again, and only what goes beyond the last time is added.
- **A few need explaining.** Badges count from every region (since 2.46.9): three, seven and eleven different ones. The back of the card shows the badges of the region where you have the most. To dodge a raid's attack you must be within 260 px of it for at least 60% of the attack, with no hit on your Pokémon. A win "without a Pokémon Center" or "without once being hurt" must be seen from its first minute on, so one from a room whose page was loaded again gives neither. Three in a row better than your rival means lasting longer than they did, as in their own count.
- **In a match** a medal drops in on its ribbon, turns, catches the light and leaves after about 4 seconds. It waits until you have not fought for 4 seconds (6 after a trainer's hit) and no other news is on the screen, and goes when a fight begins. Three at most in a match, 15 seconds apart.
- **On the result** they come one after another into a row above the buttons, the three finest held up large first. A tap skips that. Tap one in the row to read what it was for.
- **On the start screen**, under *You*, the case shows the newest, and what you are closest to. All medals has every one, by group or newest first, with how far you are. The light on the metal follows the pointer, or a phone as you tilt it, where its browser tells the page.

**The trainer card** has two sides. In front are your name, trainer, best rank, favourite Pokémon and three medals: the ones you chose, or else your finest. On the back are matches, wins, wins in a row, KOs, catches, Pokédex, shinies, the stars of your dares (since 2.100.0) and badges. Your favourite is the one you have had with you most often at the end of a match, or one you pick, from the list under the card or from its page in a match. From Ultra Ball 1 up the card is foil, and it grows richer with the rank. It can be shared or saved as a picture, 1200 by 630. In a room everyone can look at everyone's card.

All of it is kept in `st.br.ml` and goes along in the save code.

## Dares

Since 2.100.0 a match of your own can be made harder for a star (`dare.js`; how it looks: `darekit.js`). There are fifteen dares in three grades, and the star is of bronze, silver or gold. They bind you and nobody else. Online there are none.

| | Dare | What it asks |
|---|---|---|
| Bronze | On foot | Win without riding, and without a sky taxi |
| | Under the open sky | Win without Pokémon Centers and Poké Marts |
| | No tricks | Win without finishers, Mega Evolution, Z-Moves, Dynamax and Tera types |
| | Mixed bag | Catch eight different kinds in the match, and win |
| | Two badges | Win two Gym battles, and then the match |
| Silver | True to type | Catch only Pokémon that share a type with your first partner |
| | Tough it out | Win without potions, Revives, drinks and berries. A Pokémon Center is fine |
| | On the hunt | Knock out six trainers yourself, and win |
| | Leader of the pack | Win with an Alpha on your team |
| | King of the pond | Set out with a Magikarp, and win with it still on your team |
| Gold | Just the two of us | Win with your first partner alone |
| | Forever young | None of yours evolves, and only those that still could may join |
| | Gone for good | One of yours that faints is gone |
| | One-trick pony | Each of yours uses only its first move. Its best one is put first, and as it learns another you choose which to replace |
| | Made of glass | You yourself have 25 HP |

- **Where.** The notice board on the start screen, once you have played a match. It names the next one you might try. Tap one to read what it asks, whether you have it and how often you tried.
- **The match** is one of your own with everything else as usual: the map you chose, 25 or 15 minutes. Quick becomes 15 minutes. It counts for your record, rank, medals and everything else. A dare that is lost doesn't count as one of the lost matches in a row after which rivals go easier on you.
- **What is forbidden can't be done.** The word over your head says why, and the sign shakes. An egg or a fossil that may not stay goes its own way and leaves what it held. A Mart's goal never tells you to buy what you may not use.
- **The sign** stands beside the storm's clock, on an upright phone under your goal, with what it asks or how far you are. It turns green once that is done.
- **The star.** As you win it flies into its place on the result card, before your medals. Fifteen small ones stand on the back of the trainer card. Done again, the count goes up and the day stays that of the first time.
- **Kept** in `st.br.da`, and it goes along in the save code. A match put aside keeps its dare and says so where you go on with it.

## Your camp

A small island where the Pokémon live that you have won with (since 2.59.0, `camp.js`, drawn by `campkit.js`). It is the scene at the top of the tab *Pokémon* on the start screen, once you have played. *Visit* takes you there. It is the real engine on an island of its own (`cpMake`: 110 by 76 cells in the middle of the sea, with its number `CP_SEED`), by a rule that is on no sheet and in no link (`at: 'camp'`): no storm, no weather, no rivals, nothing wild and nothing to win. Nothing there counts in a match, and the match you left waits meanwhile.

- **Who lives there** (`cpWho`). Every Pokémon from the Hall of Fame, one for each line, as it was in your last win with it, and shiny if it ever was. Twelve at most: the last six to win, and of the others the six with the most hearts and wins. With fewer than three winners, those you play with most (`mlFavs`) come along.
- **You** are the trainer you chose, or else the one you last won as.
- **What they do** (`cpPlan`). They stroll, play tag, sit by the fire (Fire types gladly, everybody in the evening), splash about in the pond or the sea (Water types), nap on the grass, by the tent or, if they are small, in the hammock. When you arrive they run to the jetty; at night only three get up, and most of the others sleep on.
- **Petting:** tap or click one and you walk up to it, or press PET (F, Space; A on a controller) for the nearest within 150 px. It lasts 1.4 seconds, and longer while you hold.
- **Berries:** BERRY (R; B on a controller) throws one to the nearest. Each Pokémon loves one of the five kinds (`cpBerry`, from its number). Once you have found out which, it is the one you throw. After three it is full for a minute.
- **The ball:** BALL (G; X on a controller; right click) throws it, on a computer to where the mouse points. The two nearest race for it, and whoever gets it brings it back.
- **Hearts,** at 3, 8, 15, 25 and 40 points. Petting is worth 1 point three times a day, a berry 1 or its favourite 3 twice a day, and the ball 1 three times a day. From two hearts on it may follow you after being petted, from three it comes by itself.
- **What wins bring:** a hammock with 3, lanterns with 5, a sandcastle with 8, a golden cup with 12 (`CP_GET`). The card says what comes next.
- **The hour** is your own clock's (`cpHour`): dusk from half past four till eight, night from half past seven to half past six in the morning.
- **The save** (`st.br.cp`): points and known berries by the youngest of each line, what counted today, how often you have been there, and the presents that wait for you (`g`).

### Your own way

Since 2.77.0 (`yard.js`, drawn by `yardkit.js`). BUILD (T; Y on a controller) is there as long as you are alone at your own camp. When a friend arrives, building ends.

- **What can be moved:** everything but the fire, the jetty and the boat. What the camp came with (`YD_OLD`) stays out, and what you have earned (`YD`) can go back into the box.
- **How:** drag it, or tap it for its paint and PUT AWAY. New things are dragged out of the box, and dropping one on the box puts it away. On a computer also with the arrows, Enter to pick up and put down, Tab for the next one from the box, C for paint, X to put away and Esc to let go; on a controller with the stick, A, a bumper, X, Y and B. A finger on the ground moves the view, and at the edge of the screen it moves by itself. RESET asks once, then everything is as on the first day.
- **Where it can stand** (`ydCan`). On a grid of 8 px, on dry land, not over another thing, not on the fire or the way to the jetty; the sandcastle wants sand. Red shows that there is no room, and the game says why. Nothing can be put where it would cut off more than 30 cells of the camp from the jetty (`ydWay`).
- **The ground** (`ydLayOn`). The camp is built once, with every tree. What stands in the way of a thing, or hides it from in front, is taken out while the thing is there, and comes back.
- **What they do with it** (`ydPlan`). On the trampoline and in the pool there is room for one at a time, on the swing for a small one, and whoever beats the drum has the others hop along. A tap on a thing calls the nearest that suits it. The planter has three berries a day. The telescope shows another of your Pokémon among the stars each night, and the sea by day.
- **Three tasks a week** (`YD_W`), from Monday to Sunday: an easy one, one that takes a few matches and a hard one. What they ask for is what your record and your medals count anyway, from the moment you first came by that week. All that can be done come round before one comes again. They stand on the card of the camp, a word in the match says when one is done, and so does a sign over the result.
- **Something new** (`ydOffer`). For each one done you choose one of three, and the first one is a present. There are 21: twelve kinds, of lamps and tubs two lots and of fences three, and five pots of paint, which come from the third time on. What you haven't chosen yet waits, also past Monday.
- **The save** (`st.br.cp.y`): what you have (`o`, `p`), how many you have earned (`e`), the week with its three tasks, where they began and which are done (`w`, `k`, `b`, `d`), where everything stands and in which paint (`at`), when you last moved something (`t`) and the day you last picked berries (`r`). Two open tabs are joined: the most of what each has, and the camp as it was last arranged.

### With friends

Since 2.69.0 (`visit.js`, drawn by `visitkit.js`). In a room every row of the list has a button *Camp*, with how many are there. It takes you to theirs or to your own, also while the host is in a match without you. Whoever goes to the same one is there together. ROOM (where LEAVE is otherwise) takes you back; the start of a match fetches everybody.

- **Whose it is:** the friend's winners, what their wins have brought, and the hour of their clock. They needn't be there.
- **Whom you bring** (`viPal`): the one of yours that is fondest of you. It plays with the others, and what you do for it counts as at home.
- **What you do there** makes them happy and counts for nobody, as hearts are between a Pokémon and its own trainer. Which berry they love is yours to remember.
- **Waving:** WAVE (T; Y on a controller). You hop, a hand shows over your head, and up to four Pokémon within 130 px hop too.
- **A present** (`viLay`): near the blanket PET turns into GIVE and lays a berry on it, with a bow. One for each friend and room, one from each friend at a time, eight at most. BERRY gives the presents first; each is worth 5 points, whatever has counted that day. The start screen says when one is waiting.
- **Your pause card** does not stop the camp while you have company. (AWAY) stands by the name of a friend whose page is out of sight.
- **If the room closes** you can stay, on your own.

## Battle a friend

Three against three in a roped ring, for two in the same room (since 2.72.0, `duel.js`, drawn by `duelkit.js`).

- **How it comes about.** *Battle* in a friend's row of the room, or at a camp the button that comes up beside them (B; the right stick pressed on a controller). A sheet has you choose three (`duWho`: everybody who has won with you or was given to you; with fewer than six, those you play with most and the island's first partners as well) and remembers them. Number 1 goes first. Your friend sees that you want to, and when they choose theirs it starts at once. You can take it back until then.
- **The same for both:** Lv 40 (`DU_LV`), as grown as that level makes them, three hearts, full HP, a Hyper Potion and a Full Heal. Blows have 55 % of their usual force (`DU_HIT`), so most battles take one to two minutes. There is no experience, nothing to pick up and nobody to ride, and the pen stays shut.
- **In the ring.** A card shows the two of you and all six, then 3, 2, 1. Nobody gets over the ropes. Trainers can't be hit. Bars at the top show who is out, how they are and how many each has left.
- **The end.** Whoever has nobody left has lost. After four minutes (`DU_LONG`) sudden death: whoever is out loses a fortieth of its health a second, and more and more.
- **Everybody else in the room** sits at the foot of the ring. CHEER (F; A on a controller) puts a shout over their head that everybody sees. Up to six of the winners each of the two has left at home sit round it too, on their own trainer's side, and hop when it goes well for them.
- **What is kept** is how it stands between you and each friend, by name, for the forty you met last (`st.br.du`). Whoever walks out has lost. Nothing else counts it: no record, no ladder, no medals, no goals, no Hall of Fame.
- **Again:** the button on the result asks for another one with the same three. When both have pressed it, it begins.

## The Battle Tower

Fight after fight with three of your winners, to see how far up you get (since 2.75.0, `tower.js`, drawn by `towerkit.js`). It is open to whoever has won a match. It is built on the ring of *Battle a friend*: where the two differ, `B.bt` is set beside `B.du`.

- **Where it is.** A card on *You* shows the tower as high as you got, and who may still move into your camp. *Play* has a line of its own while a climb waits, and until you have been up for the first time.
- **Your three** you choose on a sheet, from the same ones as for a battle with a friend. They come grown up, at Lv 40 (`BT_LV`), with a Hyper Potion and a Full Heal (`BT_BAG`).
- **A floor.** Three, two, one, and then it goes on until one of you has nobody left. After four minutes comes sudden death. The one you beat leaves by balloon. Everybody of yours who can still stand gets 15 % of their HP back (`BT_REST`), and after every fifth floor everybody is well again (`BT_FULL`), those who had fainted too.
- **One of three helps** (`BT_HELPS`, drawn from the climb's own number, so leaving doesn't change them): a picnic (half the HP), a Revive, somebody else of yours in place of one who has fainted, two Hyper Potions, a Full Restore, Rare Candies (two levels each, up to 50), a held item, a Key Stone (from floor 5 on), and three that last for the rest of the climb, at most five times each (`BT_MOST`): hits 10 % harder, 10 % less from theirs, moves back 10 % sooner. At least one of the three gives HP back whenever somebody needs it. Those that make no sense just now don't come up.
- **Who waits** (`btFoe`) comes from the climb's number and the floor, so a floor is always the same however often you leave. Trainers have two or three of the types that suit them, every fifth floor has a Gym Leader with three or four and every tenth a Champion with three to five, of any region and out of their real teams. On floors that end in 7 a friend who has played with you may stand there, with their winners. Their level goes from 34 to 50, and with the floors they hit harder, last longer and think faster (`btHard`). Somebody who plays well gets to about floor 12, in some eleven minutes of fighting; few get past 20. `node tools/humanbots/tower.js` measures it.
- **Leaving** (Esc, or the pause button) asks nothing: the climb is kept (`btKeep`) every two seconds, whenever somebody faints and as you go, with everybody's HP on both sides, the bag and the helps to choose from. A fight that was under way starts with the count again.
- **What is kept** (`st.br.bt`): the most floors you beat, with whom and how fast, how many climbs, and the one under way. A climb is no match: no record, no ladder, no goals, no experience. The medal *Head in the clouds* counts its floors.
- **Presents** (`BT_GIFT`): Riolu, Zorua, Larvitar, Dreepy and Frigibax move into your camp the first time you beat floors 5, 10, 15, 20 and 30. They can come along to a match as an old friend does.

## Your journey

The long way through the nine regions (since 2.60.0, `journey.js`, drawn by `journeykit.js`). Badges are kept for good, so a region fills up over many matches. With eight different ones of a region (`JN_NEED`; Kanto has eleven to choose from) its Champion waits for you, and *Challenge* on the start screen takes you to a final match.

- **The card** is the one with the badges. Its picture shows nine islands and a boat between them (`jnScene`): a bar on each fills up with its badges, a crown floats over one whose Champion waits, a flag stands on one that is yours, and you stand where your way has got to (`jnNow`). Click an island or its name to look at it.
- **Your three.** You choose them on a sheet from everybody who has won with you, and from those a Champion gave you (`jnWho`). With fewer than three, those you play with most come along. They come grown up as far as Lv 40 takes them (`JN_LV`), with all three hearts and full HP. The sheet remembers whom you brought last.
- **The Champion** is the region's own (`CM_WHO`), with all five Pokémon at Lv 44 (`JN_FOE`) and the star at Lv 46, last. The other four come in another order each time. How much health they have is set for each region (`JN_HARD`), so that all nine are about as hard: a stand-in player wins about every second try (`tools/humanbots/journey.js`).
- **The island** (`jnMake`) is an engine island like the camp's: the region's League in the middle of its own kind of country (`JN_LAND`), a paved square with the ring, and a jetty. The rule is on no sheet and in no link (`at: 'league'`): no storm, no weather, no rivals, nothing wild, no maps.
- **What is different from a Champion's ring in a match.** Whoever faints stays down, on both sides, until you use a Revive. Yours don't recover in the open, and in their balls only as usual. Nobody can knock you out yourself. Step out of the ring and the fight pauses: it goes on with the same number of theirs down.
- **In your bag:** two Hyper Potions, a Full Restore, a Full Heal and a Revive (`JN_BAG`). For every lost try since your last win the Leaders add a Hyper Potion, up to three (`JN_MORE`).
- **Who watches.** The first eight Leaders whose badges you have, each with a banner, and up to six of your other winners. They hop when one of the Champion's goes down, and one of them says something. The light goes from noon to dusk with each one (`jnHour`).
- **Won:** the region is yours, with the day and your best time. The first time, the Champion gives you a young Pokémon (`JN_GIFT`: Eevee, Dratini, Beldum, Gible, Larvesta, Ralts, Litten, Charmander, Glimmet). It lives in your camp and is among the first partners you can bring back. *Once more* is always there, for a better time.
- **Nothing in it counts elsewhere:** not for your record, rank, rival, Hall of Fame, Pokédex or the medals, but for the one it has itself. A match you left waits meanwhile.
- **The save** (`st.br.jn`): for each region how often tried and won, the day of the first win, the best time and the tries lost since; and the three you brought last.

## Explore

A region to yourself (since 2.88.0, `explore.js`, its card drawn by `explorekit.js`): no storm, no rivals, no end. It is a match with nobody else in it (`B.ex`), so everything an island has is there: wild Pokémon, items, caves, fishing, eggs, berries, Marts, Gyms, fossils and photo mode. It is only for one, and no link or room can ask for it.

- **Where it is.** A card on *Play*, once you have played a match. Its sheet has the ten islands, says how many of a region's kinds you have (`exCount`), and asks whether your team comes along or you choose a new partner. *Surprise me* takes you to a region you were not in last.
- **Where it begins:** at the Pokémon Center of the town where a journey through that region begins (`exHome`): Littleroot Town, New Bark Town, Postwick. In the region you were in last, you stand where you stopped.
- **How strong they are goes by the place, not by the clock** (`exMid`): Lv 5 to 8 round the first town, up to 48 at the far end, and one to four levels more in the snow, the desert, the swamp, the jungle and by the volcano. The top of the screen says it where a match has its storm. One that is more than five levels above you leaves you alone (`EX_CALM`). Your team learns at 60 % of a match's pace (`EX_XP`): a match has 25 minutes for it, this has all the time there is.
- **Your team** is kept with your bag and your money (`st.br.ex`): every minute, as the page goes out of sight, and as you go home. It is a team for travelling, and doesn't come along to a match. With party and pen full, the one that has waited longest goes home to make room, a shiny one last; its page in the Pokédex stays.
- **Nobody is ever out** (`exSave`). At 0 HP you are before the nearest Pokémon Center, and everybody is well again.
- **A day** takes 16 minutes (`EX_DAY`), a bit more than a quarter of it night, which is darker than the last light of a match. By night those of the Ghost and Dark types and 49 other kinds come out (`EX_NIGHT`), by day the rest. A kind you don't have yet comes a little more often than one you do. Whoever has been out of your sight for three minutes makes room for somebody else.
- **Something happens** every few minutes, near where you are (`exNext`): an outbreak, a falling tide or shooting stars, a legendary on the run, and a great one that lands once somebody of yours is Lv 14. The first comes after 75 seconds, each next one two and a half minutes after the last is over. The weather changes as well.
- **What you took grows back:** an item ball lies there again after four minutes at the earliest, and a nest has another egg.
- **Money:** nobody is there to win any from, so the Professor pays ₽100 for a catch and ₽500 for a kind that is new.
- **Goals** (`EX_GL`) lead to a wild one near you that is new, or else to the land where most of the missing ones live. Of a match's goals, those stay that are of use here (`EX_OK`).
- **What counts:** your Pokédex, your shiny ones and your album. No record, no rank, no medals, no experience for your trainer.
- **Going home** (GO HOME on the pause card) asks nothing, and a sheet says what the trip has brought.

## Raid night

All of you on one side against one legendary (since 2.68.0, `nraid.js`, drawn by `nraidkit.js`). It is a match with a clock of its own (`BR_CLK.raid`) and rules of its own (`at: 'raid'`), on the island of the region the legendary lives in. It is on the Friends page, under *Royale your way* and among a room's rules. Whoever is missing to four is a trainer who helps; a room of more than four plays with as many as it has.

- **Whom you meet:** any of the 38 there are (`nrAll`): the raids of the nine regions, then the First Island's, Megas among them. Tonight's goes by the day and is the same for everyone (`nrNight`).
- **Getting ready** (`NR_PREP`, 150 s). You stand before a Pokémon Center with a partner of Lv 30 and two more of about that level, a full bag and 1500 in cash. Wild Pokémon are Lv 26 to 34, half of the experience one of you wins goes to those close by as well, and the Marts sell what they do in the second half of a match. No Gyms, no Team Rocket, no other events.
- **The ring** (`nrPlan`): the most open ground not far from that town, 560 px round. A sign shines there from the start. The storm closes round it in 35 s (`NR_SHUT`), and the wild ones run.
- **The legendary** comes down at Lv 42, 2.4 times as large as usual (`NR_BIG`). Its health goes by how many you are: 2.6, and 3.3 for each person and 2.2 for each helper, times what it has as a raid (`NR_HP`). It fights as it does as a raid, but its attacks hit 2.1, 2.5 and 2.9 times as hard as there, in its first, second and last third (`NR_HIT`), and its big attack comes sooner each time (`NR_PACE`). Every few seconds it turns to somebody else.
- **The barrier.** As its health falls to two thirds, and again at one third, it puts one up. A fifth of every hit gets through (`NR_BAR`). What cracks it is how often you hit, not how hard: 26 hits for four of you (`NR_BAR_N`), and the same trainer counts again after two thirds of a second. Broken, it lies open for a good four seconds and takes more. After 25 s the barrier falls by itself, and nothing is won.
- **Down, not out.** With nothing left that can fight, or knocked out yourself, you are off the island for 8 s (`NR_DOWN`) and watch the fight. Then you drop in beside it, with everybody at 70% of their HP or more. Each time costs all of you 15 s of the five minutes (`NR_COST`); before it has come, nothing.
- **The end.** Won: you all come together where it fell, and the card shows how much of the damage each of you did and who was down how often. Lost: when the time is up it leaves, and the card says how much health it had left.
- **How hard it is.** With one stand-in player and three helpers about 85 of 100 raids are won, in 5 to 8 minutes. The helpers do about 70% of the damage then, so a person who plays well makes a difference.
- **What is kept** (`st.br.nr`): how many you have tried, and for each one you have beaten how often, your best time and the day of the first. The legendary goes into your Pokédex. Nothing else counts: no record, rank, rival, medals, Hall of Fame, clip or story of the match. It isn't kept to go on with later either.

## Going on later

A match on your own is kept in the browser as you play (`keep.js`, since 2.25.0): about once a minute when nobody is fighting you, and whenever the page goes out of sight or is closed. The start screen then has a card with your trainer and team walking, how long the match has gone on and who is left, and PLAY turns into CONTINUE. It comes back paused, exactly as it was: the same dice would roll the same match on. New next to CONTINUE, today's match or Royale your way start another one; the last two ask first. A room neither uses nor replaces the kept match.

- It is there from your landing until you are out or have won, and QUIT ends it. One is kept at a time.
- A new version of the game can't go on with a match from an older one. The start screen says so once, and the match is gone; nothing of it had counted yet.
- **The first visit** (since 2.81.0). PLAY can be pressed while the game still loads: it lights up and says "Starts by itself…", and the match begins as soon as everything is there. Pressed again, it waits for you as before. Meanwhile the island of that match is already being made (`ahead.js`), so on a slow line it stands before the game has loaded. The clip behind the title is fetched only after that, and not at all while a match runs.
- **The newest version** (`fresh.js`, since 2.55.1). As a match ends, the game asks whether there is a newer one, and so it does when you come back after half an hour. PLAY and PLAY AGAIN then load it first and go on to the match by themselves. Not in a room, not for a match that waits for you, and not for SAME MATCH, because a number is only sure to give the same island in the same version.
- It takes 100 to 400 KB of the browser's storage. If there is no room, nothing is kept. The save code doesn't hold it.
- Not kept: hints still waiting to be shown, and scorch marks on the ground.

## How your match went

Since 2.16.0 (`story.js`). While you play, the game notes your trail (a step every 40 ticks, with the circle as it was) and up to 60 moments: where you landed, catches, evolutions, fights, knock-outs, Gym badges, the raid if you did most of it, and the end. It is kept until you leave the match, not in the save.

- **A fight** is three hits or more between you and another trainer. The same trainer again within 20 seconds is the same fight. If you knock them out it becomes a knock-out, and the one that ends your match is only listed as the end.
- **The map** shows the part of the island you were on. It sits beside the result, or in it on a phone held upright. Click it, tap it, press H or push the D-pad up, and it plays for 4 to 10 seconds. Pick a moment in the list to see where it was.
- **The tip** goes by what was so as you went out. The most telling one wins: the storm got you (100), 2 or more Potions (84) or a Revive (82) left in your bag, 2 others landed close by and you were out within 2½ minutes (80), their Pokémon was 5 levels above your best (78), one Pokémon only (77), two trainers at once (74), 9 seconds or more in the storm just before (72), one type did most of the damage and your Pokémon was weak to it (70), your team was below 55% HP as the fight began (68), you never rolled (66), those left are 3 levels above you and you have no KO (64), room for a third Pokémon (62), only one or two left to beat (60). Then general ones.
- The tip you had after your last match counts 25 less.
- After a win: a Gym if you have no badge from this match, a fight if you knocked nobody out, the raid, or a new partner.
- Noting it draws none of the match's random numbers, and changes nothing in a match.

### Close-ups

Since 2.96.0 (`evoscene.js`, its looks in `evokit.js`; the switch *Close-ups* in Settings, on at first). The camera goes near for two moments.

- **One of yours evolves,** and nobody is near who wants to fight (`brEvolve`): 0.5 seconds for the camera, 1.9 in which a shape of light grows from the old one into the new, 2.7 to read what it has become, and 0.4 back. The card has its types, all six stats before and now, and the move it has learned or can learn. On your own the match stands still meanwhile. Two stages at once are two scenes.
- **Going on:** a tap, Enter, Space, E or A goes straight to what it has become, the next one back to the match, but not in the first 0.6 seconds. The keys that walk go through, so you run on as it ends. Esc still pauses.
- **Online** the match goes on: the camera comes half as close again while you stand still near it, and hardly at all while you walk.
- **In a fight, in its ball, or with the switch off** there is no scene. The news has a card then, with the three stats that gained most (`esCard`), as soon as nobody fights you.
- **The last shake of a ball:** when yours holds as far as the third shake, within 260 pixels of you, and nobody fights you, the camera leans towards it and it gets dark around. On your own the match runs at half its pace for that shake and a quarter for the breath before the click. Whether it holds was decided when the ball closed.
- **With less motion asked for,** the shape changes once, halfway, nothing spins or flies about, and the flash is soft.
- None of it takes a random number of the match or changes what happens in it. Only the time an evolution takes is different: with the scene, on your own, none of the match's.

### How you were knocked out, once more

Since 2.93.0 (`replay.js`, its looks in `replaykit.js`). While you play, the game keeps the last five and a half seconds round you: every second step, who stood where within 640 pixels, what flew, burned and sparked, and every blow on you (every sixth step while nobody is about and nothing is the matter).

- **When it plays:** by itself, 46 steps after you are out (the switch *Replay* in Settings, on at first), and again from *REPLAY* on the result card, V, or the D-pad left. Not in a battle, a raid night, the camp, the tower, a League match, the training island or while you explore, and not while the airship comes back for you.
- **What you see:** it winds back in 0.6 seconds, then runs from a second before the first of the blows that did it, two to five seconds, at a third of the speed for the last one, and the last picture stands for 1.5 seconds. The camera has you and whoever did it in the picture. With less motion asked for, it doesn't wind back.
- **What it says:** the trainer, the Pokémon, the move and its damage, how many hits in how many seconds, and whether you had a Pokémon out. For the storm: how far outside the circle you were. Below, your HP over that time, with a mark for each blow in its type's colour.
- **Skipping:** a tap, Enter, Esc, Space or A, but not in the first 0.7 seconds, so that a key you were still hammering doesn't do it.
- **The match** stands still meanwhile when you play on your own, and goes on behind it online. The replay is drawn by the match's own painter with everybody put back to where they were, and everything is as before when the picture is done (`krDraw`).

## Beat my match

A link that holds how a whole match of yours went (since 2.73.0, `ghost.js`, drawn by `ghostkit.js`). Whoever opens it plays the same match, and you run along as a ghost.

- **Sending it.** *CHALLENGE* on the result card (C, or the D-pad down) is there once a match on your own is decided for you (`ghMay`: not online, not a team, not the training island, a raid night, a battle, the League or the camp). A sheet shows your way over the map and hands the link to the phone's share sheet or the clipboard.
- **What is in it** (`ghWrite`): your name and trainer, place, KOs, catches, time and team, where you were from step to step, and what happened: who was out, what you rode, catches, knock-outs, evolutions, badges, the raid. A quick match takes about 700 letters, a full one 1,400, never more than 1,600 (`GH_MAX`), so that the message fits in any chat. The longer the way, the more it is smoothed: after 23 minutes the ghost is at most 40 px from where you were noted. It stands behind the `#` of the link, which no browser sends to a server.
- **Reading it** (`ghRead`): anybody can write a link, so only numbers that can be, a name as a room takes one, and Pokémon and trainers there are get through. Two letters at the end tell whether it is whole. If not, the page says so and the match itself still opens.
- **It waits for you** on the start screen (`ghKept`, four at most, the newest first, not in the save code) with how often you have tried and your best. The card goes once you have done better. PLAY starts a match of your own as always.
- **In the match** the ghost lands where they landed and is always where they were by the same clock (`ghClk`), so it also waits while you pause. Their name and Pokémon float over it, lines in the news say what they did, a small sign at the edge of the screen points to it and says how far, and both maps have it, the big one with the way it came. Inside a house or a cave it isn't drawn, only pointed to. When its match ends, a pennant with its place stays there, a golden one if they won.
- **Who did better** (`ghCmp`): the place, then the KOs, then who held out longer (of two who won, who was quicker). As soon as you can no longer come out behind them, a banner says so while you play on.
- **It changes nothing.** A ghost meets nobody and draws none of the match's random numbers. The test `ghost` plays a match with one and without, and every step is the same.
- **SAME MATCH** brings it along again; so does a match you left and take up later, or a newer version that is loaded first. A match of a day keeps that day's twist and map, but counts as an ordinary one once the day is over (`ghDay`).
- If the island has been laid out anew since (`ghLand`), a line says so as it lands.

## Royale your way, and links

Change the rules for everyone in the match: teams (everyone alone, or teams of two), the battles (single or double), the start (airship; quick match; on foot; halfway, with two circles closed, 19 rivals, Lv 20 and three Pokémon each; or the final circle, with 5 rivals and Lv 40), the number of rivals, the level, the storm (normal, 15 min, fast, off), the bag (normal, full, empty), the wild Pokémon (normal, many, none), the weather (changing, always rain, always sun, always fair) and the difficulty. The 15 min storm is the shorter clock, and a fast one halves every time of it and doubles experience. After a later start everyone is safe for 3 seconds, you for 5 or until you attack. A match with changed rules is practice and stays out of your record; the difficulty and the 15 min storm alone don't count as a change, and teams and double battles have a record of their own each.

A link to a match has its number in `seed=`. The rest are optional: `map=` and a region in small letters, as in `map=hoenn` (without it: the First Island), `start=land`, `half`, `final`, `quick` or `raid` (with `boss=` and the legendary's number in the Pokédex, and 40000 more for a Mega), `team=2`, `battles=2`, `foes=` 1 to 23, `lv=` 5 to 50, `storm=fast` or `off`, `bag=full` or `none`, `wilds=many` or `none`, `sky=rain`, `sun` or `off`, `diff=easy`, `normal` or `hard`. For example `?seed=7919&start=final&diff=hard`.

## Controls and screens

**The start screen** (since 2.63.0, `js/home.js`) has four tabs, and a bar at its foot goes from one to the other:

- **Play:** a match you can go on with, the lessons for whoever is new, where to, today's match, your rank and rivals, *Royale your way* and the training island. A Champion who waits for you is here too, in one line.
- **Friends:** a room with one tap, a friend's code, and what you can play together. The scene is a fire on the beach, with you and three other trainers.
- **Pokémon:** three pages (since 2.79.0), a button for each: the Pokédex, your camp (from your first win on) and the photo album (from your first match on). What has come since you last looked stands on top of the Pokédex, and a red number on the button of a page you have not seen it on.
- **You:** your trainer, your record, the journey with its badges, medals and the Hall of Fame.

Each tab keeps how far down you were; a tap on the one you are on goes to its top. The phone's Back button leads to Play first. A small red number says how much is new under *Pokémon* or *You*, until you have looked. On a phone held upright the button PLAY is on the first tab only; where there is room it is always there. A controller goes from tab to tab with LB and RB.

**Phone.** The stick moves, a light push sneaks. Tap a move to use it on the nearest target, or drag from it to aim, and back onto it to cancel; two fingers can drag two moves. DODGE, HEAL and RIDE do what they say. Tap the party to switch, hold the one that is out to release it.

**Computer.** WASD, mouse, left and right click or 1 to 4 for moves (hold to repeat), Space rolls, C sneaks, Q and E switch, G throws, R heals, X uses the best item, M rides, Shift locks on, 5 lets go of a finisher, V twice releases, T teaches or takes a move on offer. Tab or I, B and N open the three tabs, Esc pauses, [ and ] turn the camera, the wheel or − and = move it closer and further out. Where a key's letter is not a Latin one (Russian, Greek, Arabic, Korean), or an input method names none (Japanese, Chinese), it counts by where it lies; on a French keyboard Z Q S D walk and A and E switch, and the hints say so (since 2.46.13, `keys.js`).

**Your own buttons** (since 2.92.0, `controls.js`). BUTTONS, in Settings and on the pause card of a touch screen, opens a page over the paused match (from Settings, over a drawn meadow with the display on it). Five things can be dragged and made 0.7 to 1.6 times as big: the stick, the four moves together with the finisher, HEAL, DODGE and PAUSE. The corner of a frame or − and + change the size; a keyboard's arrow keys, + and − do the same. SEE-THROUGH makes them all fainter in three steps.

- **What the page sees to:** all of it stays on the screen, clear of the notch, the team at the top, the map and the camera buttons; the stick and the moves stay on their own half; what is let go on top of something else glides to the nearest free place; near its old place it falls into it.
- **What is kept** (`st.ctl`) are four sets, upright and sideways, for right and left hands, each as px from the usual place, so they fit another screen as well.
- **The display goes round them:** the bag looks for the lowest free place, on the stick's side for choice (`ctBag`), and the tips, the camera and the words over the island know where the buttons really are.

**Your own keys** (since 2.92.0, `keyset.js`). KEYS, in Settings and on the pause card where there is a keyboard, shows it with its 28 keys in four colours. Choose one, press another: the two change places. The arrow keys, Enter and Esc stay what they are, and so do the numbers where they stand for things on the screen (three partners, the pages of a screen) and the keys of photo mode and the result card. The match goes on knowing its keys by their first names: `kyIn` stands between the keyboard and it, and `kbT` turns every hint into the keys you have.

**Controller.** Any button switches the hints to its own. Left stick moves, right stick aims, RT, LT, X and Y are the moves, A rolls and jumps, B heals, LB and RB switch. D-pad: up throws, down uses an item, left rides, right opens the map. View opens your Pokémon, the right stick locks on, the left stick held sneaks, both together let go of a finisher, Menu pauses. In the menus the D-pad moves a gold ring from button to button. On the start page it goes down row by row, and B takes it back to PLAY (since 2.46.11). It rumbles when you land, are hit, lose a Pokémon or go out.

**Your Pokémon (Tab).** Party and pen, each with its HP, condition, held item, moves and what it learns next. Use any item on any of them, send one out, swap between party and pen, or release one: it goes back to the wild and others can catch it. The match waits while a screen is open (not online).

**The bag (B).** Six pockets. Choose an item to read what it does and see on whom it would work; the best one is chosen for you. A ball shows the wild Pokémon in reach with the chance to catch each. New finds carry a red NEW tag.

**The map (N).** The whole island on an A to H, 1 to 8 grid: the storm, the circle and the next one, the airship's line, towns, landmarks, Centers, Poké Marts, item balls you have seen, rides, taxis, the raid, wild Pokémon close by, and the rivals the minimap would show. Click a spot or a name for a waypoint. Z puts it in the safe zone, H at the nearest Center, C clears it. It zooms (since 2.94.0), from the whole island to 6 to 13 times closer, depending on the screen: two fingers, the mouse wheel, + and −, LT and RT, or the buttons in its corner. What lies under the fingers or the mouse stays there. A drag, the arrow keys or the right stick look round, and the gold ring leads back to you. A tap counts when the finger lifts, so a drag sets nothing. From about 2.5 times closer it shows the island's real ground, trees and roofs. While you look round by keys or controller, a cross marks the middle, and Enter or A puts the waypoint there. It opens on the whole island each time. The minimap shows rivals within about 900 pixels, and everyone once six trainers are left. A fight further off shows for three seconds as a red ring. When you play alone, the match waits while the map, your bag or your Pokémon are open; only the airship flies on under the map, and JUMP (Space, Enter, or A on a controller) takes you off it from there.

**The HUD** draws at 100% on a phone at least 375 pixels wide, smaller on a smaller one down to 80%, and bigger on a large screen up to 150%. HUD SIZE in Settings makes it smaller or larger. The cards in the middle (your Pokémon, the bag, the map, a shop, the choice of a partner, the result) come on top of that, up to 1.6 times as big where there is room (since 2.95.0, `brCardK`), and a tablet held upright has the tall card of a phone. Below them there is always room for the card of a new move. The pause card grows too. A green chip by your card says when R would help, and whom.

**Beside the notch** (since 2.46.10). The island fills the screen, under a notch and round corners too, but the whole display, the pause card and the start page keep inside the part that is free, on every side.

**The small cards.** On a touch screen the cards at the top left draw in once you have walked for 0.4 seconds or a fight has begun, and open again after 3 seconds at rest with no fight. On an upright phone they then reach down to 15% of the screen, not 27%. The two buttons move beside them; on a phone held sideways they always stand there, so that your goal stays clear of the stick.

**One thing at a time.** News cards, banners and tips take turns in the middle of the screen. The order when several come at once: a tip that cannot wait, a news card (the legendary, then Team Rocket), a banner (a win, a prize), a tip about what is on screen, the name of a place, any other tip. The rest wait and start afresh when it is their turn; what is no longer true is dropped, and so is what has waited too long (a news card a minute, a win 20 seconds, a region's name three seconds). While you are locked on to somebody or somebody fights you, no news comes, and in the thick of it only a tip that helps in it. The storm on you, UNDER ATTACK and a move on offer never wait: whatever is up makes room within a third of a second.

**The feed** shows three lines on a computer, two on a phone held sideways, one on an upright phone, and one less in a fight, when only what bears on the fight comes up. Alike lines become one ("New in your Pokédex: 3 kinds"). A line stays about four and a half seconds, two and a half in a fight.

**Words over the island** (names, levels, catch chances, OUT OF BREATH, what people say, damage) slide to the nearest free spot when the edge of the screen, a button or a panel would cover them. If that is far off, a small yellow arrow points back. On a touch screen the camera also moves over a little, slowly, when whom you fight stands behind the buttons or right at the edge, as far as you yourself stay in clear view. Less motion turns that off.

**A calm fight** (since 2.86.0). While you fight a trainer, and for a second after it, a wild Pokémon that leaves you alone has no words under it (level, catch chance, NEW), numbers and words from somebody else's fight are not drawn (`syHear`: whatever is further than 80 px from you, whom you fight and whoever goes for you), and a trader, a berry tree and the water say nothing. The one you lock onto, a wild one that goes for you, a raid, a Gym and the legendary keep their words, and the warning before a blow always shows.

**The small map** keeps to what matters now: you, your partner, the circle and the next one, your goal and your waypoint, the raid, Team Rocket, the legendary's tracks, supply drops, the airship, the rivals near you, the nearest Pokémon Center when one of you is below half health, and the nearest open Poké Mart when you have the money for something you need. The big map has everything. SMALL MAP: EVERYTHING in Settings and on the pause card brings it all back, and it is all there anyway once the map has zoomed in on the last circles.

**The camera** has three distances, also as CAMERA in Settings. On a computer CLOSE shows about 600 by 340 pixels of the island, FAR about 1150 by 680, and MID lies between them. Each is a whole-pixel scale, so the pixels stay even.

**Full screen** (since 2.46.14, a switch in Settings and on the pause card, off to begin with). While it is on, the first tap or key in a match takes the whole screen: a browser allows it on nothing else. Leaving it with Esc or the phone's Back pauses a match of your own, and RESUME takes the screen again. An iPhone or iPad has no such switch: the one lets no page do it, and the other leaves full screen as soon as a finger moves down.

## How it looks and sounds

**The stacked view** (VIEW: STACKED, the default). The island's trees, rocks, buildings, lanterns and crates are little voxel models drawn by sprite stacking: each is cut into one-voxel slices, drawn one above the other, each a pixel higher up the screen. Light comes from a fixed sun and is baked into each voxel, every model casts a shadow, trees sway, and tall scenery goes see-through while you stand behind it. The camera turns in 45-degree steps. Trainers and Pokémon stay upright pixel sprites that face the right way for the turn. VIEW: FLAT is the plain view from above.

**The airship** is a voxel model too, built from a drawing of the ship from above and from the side: a fat Poké Ball envelope, a red nose, a cross of four swept fins, two engine pods and a cabin with a drop hatch. Its propellers turn and its lights blink.

**The ground** is painted by the game, texel by texel, from its own colour ramps and small hand-drawn stamps: lit blades of grass, tall-grass clumps, rippled sand, cracked rock, town paving with moss in the joints. Big hits leave craters, scorch marks, puddles, frost and torn turf that fade after a minute and a half.

**The meadow** grows on top of it, blade by blade, and is drawn anew for every picture. Long grass and flowers lean with the wind, part around anyone who walks through and spring back. A roll, a landing or a blast sends a ring through them. Fire burns grass down to black stubble that glows at first, cutting moves mow it, ice freezes it, and all of it grows back within about half a minute. None of this changes who can be seen: tall grass hides you as before, cut or not.

**Weight.** Trainers and Pokémon squash and stretch as they start, stop, land and are hit, cast their own shadow in the stacked view, leave prints on sand, snow, ash and mud and kick up what they walk on. A strong hit holds the picture for a few hundredths of a second and kicks the camera along the blow; in an online match only the camera moves, because the match cannot wait.

**The regions** each have a light and an air of their own (`regionfx.js`). What falls or rises belongs to a spot on the island, so the snow stops where the snow on the ground does, and rain turns to thick snow there. Over the sand, rows of the ground are laid down again a pixel to one side, in waves that climb: that is the heat. A pine that is hit sheds its snow and stands bare for about a minute. Lava breathes, swells and pops, lights what is round it at dusk, and the volcano's smoke leans with the wind. All of it is for the eye: nothing here slows, hurts or hides anyone. With less motion there is no shimmer and no tumbleweed, and the rest goes slowly; on a device that can't keep up most of it goes.

**The seasons** (`season.js`) change the green country and nothing else: the colours its ground is painted in, the models of its trees, bushes and rocks, what is in the air, what a foot leaves behind and the small map. The lights in winter blink one by one, and shine once the hour's colour is on; with less motion they keep still. On the start screen a few petals, leaves or flakes drift past the island.

**Berry trees** (`berrykit.js`) are built like the other trees, a voxel at a time, with every fruit rounded by itself, in three stages: bare, green, ripe. One that is shaken leans over and swings back, drops leaves, and its berries bounce where they land. Whoever shakes it throws themselves against the trunk.

**Team Rocket** and the others (`rocketkit.js`). Each team has its own sign and colours, on the flags, the floor, the crates and the maps. Their flags are hoisted on both sides of the door and wave there, a red light goes round in the hall with their R on its floor, and crates stand about. The cage is drawn bar by bar, with the Pokémon moving behind them; now and then it rattles at the bars. A beaten boss braces for it and flies off out of the picture, down to a twinkle, the cage bursts, and the Pokémon hops over to whoever freed it. With less motion asked for in the system, they fade out instead.

**The legendary that runs** (`roamkit.js`). The news is a band across the screen that it runs right through: the words come up in its wake, it stops at the far end, looks round and is off. In flight three shadows of itself follow it, the grass parts and trees shake as it passes. Sparks leap from Raikou's coat to the ground. Entei's prints burn and cool from yellow to dark. Suicune's ribbons are drawn along the way it came, and its steps push the water itself (`wvPush`). With less motion asked for, the band only fades in and out, and there are no shadows, ribbons or sparks.

**An outbreak** (`outbreakkit.js`). The news is a strip of grass that the crowd runs into, one after the other, and one of them is shiny. On the ground the grass rustles all round, small lights rise out of it, and the Pokémon hop about, each in its own time. A new one steps out with a little dust, the big one out of a cloud, with a low cry.

**The big things** (`wonderkit.js`). All that is in the air is painted in whole pixels, anew in every frame, from the match's step alone: the pillar of smoke, lit from below by the fire, the fountain and its sparks, burning rocks with their trails, the ash, the shooting stars. Before the volcano breaks out the ground trembles, longer each time. A rock leaves a hole, bends the grass away and lies there with cracks that glow until it has cooled. Under the meteors the colours turn to night. The floor of the sea is painted by the painter that paints all the ground, ahead of time and in pieces, and each pixel knows when the water leaves it: the edge runs out in foam, the sand behind it is dark and wet and dries, and shells, starfish, weed and puddles lie about. The ripples end at the new shore, and fish, lily pads and surf stay out of the dry part.

**Double battles** (`dblkit.js`). Two rings on the ground tell your two apart: a whole gold one under the Pokémon you steer, a blue one in turning pieces under the other, and the same blue frames its picture and its level. As you change over, a spark jumps from one to the other in an arc, with a tail of light behind it, and the gold ring opens where it lands. The card on the start screen shows two of your last winners (or a pair of the day) against another pair on a meadow, who let fly at each other every few seconds. Where the device asks for less motion, nothing jumps or turns.

**Fossils** (`fossilkit.js`, pictures from `tools/fossil/fossil.py`). The pit is painted into the ground, in sand, earth or the rock of a cave, and deepens in five stages while earth flies from the spade; a sign, a lantern and strings stand round it. What you find rises out of it in a warm light. The lab is a floor of planks with a striped tent, crates, a console with a moving line on its screen, two floodlights and the tank. While it works the water lights up, bubbles rise, the hum climbs and the fossil turns into the one it was. Then the glass opens, water spills over the plate and it leaps out to you. The whole of it turns see-through while you are behind it.

**A Champion** (`champkit.js`). The news is a band that the Pokémon they ride flies across, wiping in the words. Then they really come: low over your head, with the shadow of the wings on the ground, grass and trees bending and the water chopped up beneath, once round the ring and down. The ground shakes, the ring spreads out from its middle, and four banners drop onto its rim with a thud each. The banners wave in the wind, and each turns to gold as one of the four is beaten; a light runs round the ring while somebody is in it. Afterwards the Champion walks over to you and bows, and the crown comes down on your head with rays of light. With less motion asked for, the ring and the banners are simply there, and nothing waves or drops.

**The last trader** (`traderkit.js`, pictures from `tools/trader/trader.py`). The news is a band with the balloon drifting across. Then it comes down over the trees: its shadow grows, the burner roars and lights the cloth from below, and the grass is pressed flat before it touches down. The cloth is drawn in 13 slices that lean the more the higher up they are, so it sways in whole pixels, and it turns see-through while you are behind it. The rug rolls out from its middle, crates, lamps, a sign and a line of flags drop in one by one. Quill breathes, waves when they speak to you, bends over a crate when nobody is about, and ducks into the basket while somebody fights beside them. The scales are drawn dot by dot and shown twice as big; the beam is a spring that every thing landing on the pan sets swinging. What you got flies from Quill to you.

**Your camp** (`campkit.js`, pictures from `tools/camp/camp.py`). The fire throws sparks and smoke and lights the evening in rings of warm light, and lanterns sway on their string between two posts. What you put up yourself (`yardkit.js`, pictures from `tools/camp/yard.py`) gives when it is touched or landed on: the trampoline sags, the pool splashes, the arch lets petals fall, the windmill turns faster and slows down again, and lamps glow in the evening. Whoever is petted is squashed a little by each stroke, hearts rise, and a new heart sends out a ring and makes the others hop. No grass comes up through the blanket. The picture on the start screen (`cpScene`) is drawn in its own pixels, twelve times a second, with the same friends and the same hour.

**The ring** (`duelkit.js`). Chalk lines on clay that is raked in rings, two ropes on 38 posts that give way to whoever leans on them, and one side of it all in blue, the other in orange, down to the pennants on the two tents. It is noon, afternoon, evening or dusk (`duHour`), with eight lanterns round it. The card before it slides the two in from their sides, each with their three. The camera looks at you and some of the way to whoever you face, and goes further off so that both stay in the picture (`duEye`, `duZoom`). When one goes down the other side's onlookers hop and the friends shout. In sudden death the chalk line glows red.

**The Battle Tower** (`towerkit.js`). A round tower of masonry stands in the sky, with lit windows, a paved ring on its roof and red velvet between brass posts. Its walls are bent to the edge of the roof as the camera turns (`btWall`, `btRimY`), and stone and light change every ten floors (`BT_PAL`). When you win, the next storey pushes the roof up: the ground shakes, dust comes from the joints, the clouds sink past in three layers, and the light goes with the height from noon through evening to a sky full of stars (`btSky`). The next one floats down in a balloon of their own colour, steps out and waves. Others who have won with you watch from the edge. Champions and Leaders walk about up there in their own pictures (`btSheet`).

**A final match** (`journeykit.js`). The camera starts at the League's door and glides down to you on the jetty. The Leaders' banners carry their badges and stir in the wind, and lamps along the square light up as it gets dark. The ring has the Champion's own colours, as in a match. When the last one falls the crown is set on your head, and the words say whose region it is now. The picture on the start screen is drawn in its own pixels, twelve times a second; each island has the ground and the woods of its region.

**Fishing** (`fishkit.js`). A shadow is drawn texel by texel in 16 headings with four beats of the tail, under the waves (`fiUnder`), so the swell goes over it. Small and middling ones leap once every 43 seconds and show their real picture. The rod bends with the pull (`fiLean`), the line hangs slack or stands taut, and the float dips, bobs and is dragged about; every pull and every leap pushes the water itself (`wvPush`). The ring closes round the float exactly in the time you have.

**The caves** are drawn dark (`cavefx.js`). Everything that shines throws its light on a layer of its own, a quarter of the screen's pixels in size; light stops at the rock, which is found with 144 rays, and climbs the faces behind. That layer is multiplied over the finished picture, so rock keeps its own colours. Fire is warm and flickers, electricity is cold, one that shines from its ball glows at its trainer's belt, and each shot lights the walls in the colour of its type. Two points of light in the dark are the eyes of a wild Pokémon that you can't make out yet. With less motion nothing flickers, and there is no dust in the light and no dripping water.

**The time of day** follows the storm: morning before the first circle, dusk by the last. At dusk street lamps and doorways glow and fireflies come out. Sparrows and butterflies keep out of everyone's way, chimneys smoke, and trees shake and lose leaves when something hits beside them. None of these can be hit or give anyone away.

**The weather** eases in and out. In rain the sky closes over, shadows fade and lamps come on; it falls in sheets that sweep across with the wind (`rain.js`, since 2.17.0), each drop on a spot of its own where it splashes, rings on water, bounces off whoever stands in it, fills puddles that splash and dry up slowly, steams off Fire types and drums on the roof while you are indoors. In strong sun shadows deepen, light falls in shafts and the sea glitters. After rain a rainbow runs from one foot to the other in a second and a half and stands for about 25 seconds: light travels along its bands, its feet glow, the puddles show its colours, and it dissolves from the feet up. On a device set to less motion the rain falls at half speed without gusts, and the rainbow fades in.

**The water** is a ripple simulation, a heightfield on a 4-pixel grid over the view, stepped once a game tick, only where the waves have reached. Anyone wading, swimming or surfing pushes a wake, shots leave a trail, hits make a ring that bounces off the banks. Waves that reach a bank break into foam. Lily pads, leaves, driftwood and seaweed rock on it. Out at sea short crests roll, and six-frame waves break along the beaches.

**Big hits shake the ground:** a ridge runs out through the floor and lifts what stands on it. Cloud shadows drift with the wind. The storm's edge is a wall of violet flame, and the next circle a ring of white dashes. In and near the storm the picture greys over, rain falls and lightning strikes along the wall.

**Motion.** The rules run 60 times a second and the picture is drawn part way between the last two steps, so it glides on any screen rate. SHAKE OFF turns off the camera shake and kick, the held frames, the ridges and the rumble. With reduced motion in the system's settings the grass, trees and bodies keep still too.

**On a slow phone** (since 2.36.0) the game takes the looks back a level at a time until it runs smoothly, and brings them back when there is room: first the canvas gets softer, then the small extras go (smoke, wings, the shadows of bodies), then cloud shadows and swaying trees, and last it draws 30 pictures a second in place of 60. The match itself is the same at every level. LOOKS in Settings and on the pause card: AUTO, FULL (everything, always) or LIGHT (easy on the battery). Paused, or on a screen you only read, it draws less often. SPEED READ-OUT in Settings shows how fast it runs, with a report to copy and send us; nothing is sent by itself. [CODE.md](CODE.md#running-smoothly) has the levels.

**Colour-blind help** (since 2.28.0, `shapes.js`; off at first, in Settings and on the pause card) puts a shape beside every colour that tells you something:

| | By colour | With the help on |
|---|---|---|
| A health bar | green, yellow, red | whole above half, notched below it, striped at 22% or less |
| What an attack is about to cover | blue yours, red theirs | theirs is striped, with an edge that runs light and dark |
| Fire, gas and the like on the ground | a blue ring, a broken red one | the same stripes on what can hurt you |
| The number over a hit | yellow, white, grey | ▲ very effective, ▼ not very effective |
| A rival's level | red three or more above yours, green three or more below | ▲ and ▼ |
| A name | green, orange | ♥ your partner, ◆ another person, × your rival |
| On the maps | a red diamond, a blue dot | a cross for a rival, a square for a wild Pokémon that runs from you; Gyms keep the diamond |
| A rival's party | white and grey pips | the fainted ones are a dash |
| A move | its colour alone on a phone and on some cards | the first three letters of its type |

It changes only what you see; nobody else in the match notices.

**The buzz.** On Android the phone buzzes where a controller rumbles. A phone knows only how long, not how strong: about 12 ms for a light hit on you, 37 for a hard one, 100 when your Pokémon faints and 190 when you are out. A hard blow of yours is 15 to 20 ms, a catch is two short ones. Light ones never run together. BUZZ in Settings shows only where the phone can do it.

**Pokémon and moves.** Sprite Collab's sprites, with their own walk, attack, shoot, hurt and sleep animations. Moves look and sound as they do in Pokémon Mystery Dungeon (MOVE ART: MYSTERY DUNGEON); CLASSIC draws them another way. Since 2.80.0 every part of a move is a picture from those games: what gathers as it is readied, what flies and what that leaves behind, a beam, a guard, a boost, a condition, the blow, and the eighteen finishers. Only what happens to the ground is drawn by the game: dust, cracks, burns, the ground of a patch. While a picture is still on its way, the drawn effect plays instead. None of it changes a match.

**Sound.** Every sound plays what Pokémon Emerald plays for the same thing: the ball's throw, bounces, shakes and click, hits by how effective they were, each condition, fainting, doors, level-ups and the rest. Pokémon cry when they come out, are caught, evolve or faint.

**Music** (`score.js`, since 2.18.0) follows what happens to you, or to the one you watch: calm (`town`), in the air and in a fight with a trainer (`battle1` and `battle2` in turn, on Hard `decisive1` and `decisive2`), near the raid while it fights (`decisive`), in a Gym, and for the last circle or the last three (`final`). A fight's music goes on for 13 seconds after the last blow. Nothing changes before a blow has landed, so the music never tells of a rival you have not seen. The next track is fetched while the old one still plays. The calm one plays through once (97 seconds) and rests for 35. A filter makes it softer indoors, duller in the storm and at 25 HP or less.

**The island's own sounds** lie under it, at a sixth of its loudness or less: wind and waves from one long hiss through two filters, and calls made of a few notes each: small birds by day (others in the woods), gulls by the sea, crickets and an owl at dusk, frogs in the rain. They stop during a fight and mean nothing.

## Photo mode, and reporting a problem

Both are buttons on the pause card (since 2.61.0).

**Photo mode** (`photo.js`, the picture itself `photokit.js`). The buttons go, the match stands still, and only the wind, the water and the lights go on. A drag, the arrow keys or the left stick move the camera, up to 320 px from you (460 in your camp, and to the walls indoors): it is a camera, not a scout. Two fingers, the wheel, + and - or the right stick zoom, from a little further out to three times as close. [ and ], LB and RB or the two round buttons turn it. The big button, Enter or A takes the picture; DONE, Esc or B goes back to the pause card, and everything is as it was before.

| | It can be |
|---|---|
| **Light** | As it is, Day, Late sun, Sunset, Dusk, Night. Not in a cave, which has no sun. Matches themselves are never at night: this is only for the picture |
| **Colours** | Natural, Bright, Golden, Cool, Old film, Ink, 4 greens |
| **Focus** | All sharp, Miniature (only a band across the middle is sharp, as on a photo of a model), Close-up (only what is round the middle) |
| **Frame** | None, Square, Wide, Card: on paper, with the place, your trainer and the date |
| **Pose** | As it is, Look here (you and the Pokémon beside you turn to the camera), Team (all of them line up where there is room and no tree or house hides them) |
| **Names** | Off, On: the names over trainers and Pokémon |

- **Colours, Focus and Frame** stay for the next picture until the page is loaded again. The light, the pose and the names start afresh each time.
- **The picture** is a PNG, enlarged by a whole number so that every pixel stays square. On a phone Share hands it to the phone's own share sheet; Save works everywhere.
- **Where:** in any match on your own once you have a partner, also on the airship and in the saddle (without the poses), in houses and caves, in a region's final match, in the camp and on Professor Oak's island. Not in a room with friends, where the match goes on while your pause card is open.

**The photo album** (since 2.76.0; `album.js`, its looks `albumkit.js`). Every picture goes into the album, and the game looks at who and what stood inside the frame as the shutter fell (`alSee`, from the match itself, never from the picture).

- **What there is to find** (`AL_K`): thirty-three things in four groups, and a postcard from each of the ten islands, which is any of its landmarks. *Wild lives* are what wild Pokémon do by themselves (asleep, leaping, drinking, playing, creeping up, in the sun, a young one with its parent, a herd, one that looks at you, a shiny one). *Big moments* are an outbreak, the raid boss, a roaming legend, a Champion waiting, a villain team, the storm wall behind you, a fossil in the tank. *Light and places* are the island from the airship, a cave by your Pokémon’s light, a valley under the sea, floor 10 of the Battle Tower, a rainbow, rain, the late sun by the sea, snow. *You and yours* are three of the team in the Team pose, riding, a Mega or its like, an egg hatching, your line in the water, three by the fire at your camp.
- **Stars** (`alRate`): one for having it on the picture, one for being near enough (it fills 15 percent of it one way, a group 28), one for all of it near the middle. While you aim, a word at the top says what is on it and what one more star wants, and the corners turn gold when it would be new or better.
- **A Snorlax on the road** (`alSnore`). In about every second match one lies asleep across a road, away from the towns. Steps don’t wake it, only a hit or a ball. Not on a day of one type, like Fire day (since 2.77.1): then every wild Pokémon is of that type. It is placed with random numbers of its own, so nothing else in the match changes.
- **A word now and then** (`alNudge`): when something from the list that you have yet to find is right before you, there is no fight and you have time. Twice in a match at most, and never in your first.
- **The line at your camp.** Five pictures hang between two posts south-west of the fire. The first five new finds go up by themselves; after that you choose. LOOK opens the album there. A friend who visits sees yours as scenes drawn from what is known of them: the pictures themselves are never sent to anyone.
- **What is kept.** What you have found, with its stars, day, island and who it was, is in the save (`st.br.al`) and goes along in the save code. The pictures are in the browser’s own store on this device (IndexedDB, `islemon-album`), at most 960 px and 60 of them: the best of every find and what hangs at your camp always stay, of the others the oldest go. Where a picture is missing, on another device or after you deleted it, the album draws the scene (`alScene`). In a private window that keeps nothing, finds still count and the photo sheet says so.

**Report a problem** (`report.js`) makes one picture out of the screen as it was when the pause card opened and what we would ask you first: the version, the device, the match's number and time, where you were and how the camera stood, your team, the last messages, the settings that matter for the picture, how smoothly it ran, and the faults the page noticed (the last eight, each with its file and line). You can add a few words of your own.

- **Nothing is sent by itself.** Save the picture, share it, or copy the words. Your nickname is not in it. In a room it leaves out the messages, which have names in them; the names over your friends' heads are on the picture as they were on your screen, and the sheet says so.

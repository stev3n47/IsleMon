# Playing with friends

Up to eight people play one match together, and rivals fill the other seats. Everyone is on their own, or you play in teams of two: one of you wins, or a rival does.

## How to play

1. Start screen → **Friends** → **Create a room**, and type a name. **Everyone alone**, **Teams of two** and **A cup of three** there open a room for just that (since 2.63.0). A 5-character code appears (no look-alikes such as O/0 or I/1).
2. Send the code, or tap **Copy link** / **Share** (`?royale=CODE`). Friends type the code under **Friends** and tap **Join**, or just open the link. Whoever sits beside you scans the **QR code** with their phone's camera (since 2.70.0; `qr.js` makes it in the page, so nothing is asked of anybody else).
3. The host chooses **Everyone alone** or **Teams of two**. In teams the list shows the pairs, **Mix the teams** makes others, and a rival plays beside whoever is left over.
4. The host picks where to and the other rules (**Rules**, the same choices as Royale your way) and taps **Start**. Everyone lands in the same match and chooses a partner; it begins once all have chosen, or after 20 seconds.
5. **A second chance** (since 2.26.0): whoever is knocked out before the third circle is marked comes back once. The host can turn it off under Rules.
6. Whoever comes while a match is on can **watch** it (since 2.26.0), and plays in the next one.
7. Three matches can be **a cup** (since 2.52.0): points for each, one winner at the end. See [A cup](#a-cup).
8. After the match the host starts the next one from the result card or from the room. The room stays open until the host closes it.
9. **If the host leaves** the match, closes the page or loses their connection for good, another player's page carries on (since 2.46.0). The code and the link stay the same, and that player is the host of the room from then on.

## The connection

| Piece | What is used |
|---|---|
| Finding each other | [PeerJS](https://peerjs.com) 1.5.5 (MIT, in `assets/vendor/`) with the free public broker `0.peerjs.com`. The host's peer ID is `islemon-v1-<CODE>` (`SITE.room` in `index.html`). `?peer=host:port[/path]`, or `https://host/path`, points at your own PeerServer instead. |
| Getting through | STUN at `stun.cloudflare.com:3478` and `stun.l.google.com:19302`, plus PeerJS's free TURN relay for networks that block a direct line. |
| Transport | One reliable, ordered data channel to each guest, JSON text. |

The broker only introduces the browsers. The match runs between them.

## Who decides what

The match runs whole on one machine when you play alone: camera, sounds, tips, the bag and 24 trainers. Online, **every browser runs the full match for itself**, with its own player as `B.self`, and each thing has one machine that decides about it. On the others it is a puppet (`o.net`), moved by what that machine says.

| What | Who decides |
|---|---|
| Rivals, wild Pokémon, the raid, supply drops, items on the ground, rides, buildings, the storm, places, the winner | the host |
| Your trainer, Pokémon, bag and pen, and every hit on them | your own machine: what you dodged on your screen, you dodged |
| What your moves do to rivals and wild Pokémon | your machine works out the numbers and shows them at once, then tells the host (a *claim*); the host takes them off the real HP |
| A fight between two people | the one being hit |
| Whether someone knocked out gets a second chance | the machine that decides about them. It says so (`ag`) in the place of `e`, and where the airship flies; the host lets the bag fall |
| The weather | nobody: every machine works it out from the match number, the clock and the raid |
| Goals | your own machine: what would help you, whether you did it, and the prize in your bag. The others never hear of them |
| A raid's big attack | the host says that it begins, at whom, with which dice, and where each rush, dive or hole is; every machine then plays it out and decides about its own trainer's Pokémon |
| Whether a ball catches | the host. The ball closes on your screen at once, comes down where the host has the Pokémon, and the host says how often it shakes. If someone else was first you get the ball back |

So you move, attack and dodge without any delay, however far away the host is. What you see of the others is late by the time the line takes.

In the code, `rnGate(src, tgt)` answers "does this hit count here?" for every hit, status move and grip. `t.hum` is a trainer a person plays, `t.ni` its number in the roster (people first, the one who started the match 0; `RN.hn` is whose page is the host now), and `w.wid` a wild Pokémon's number. Alone, `RN` is null and none of this runs.

## What travels

Guests talk only to the host, which passes on what the others should see. A message is a list, sent 30 times a second at most:

`[tick, last claim dealt with, events, trainers, wild Pokémon]`

- **Trainers and wild Pokémon** travel as rows of numbers, and only the fields that changed (`rnDiff`, `rnPatch`; since 2.23.0 a trainer's row always carries the HP when another Pokémon is out, `rnTrDiff`). Whoever is on a player's screen or just off it is sent 15 times a second (wild ones 10), within about 1,500 px 5 times (wild ones 4), your partner in a team 7 times wherever they are, and the other trainers once a second. One that has just been hurt is sent at once, in the same message as the hit, so its health bar drops as the number comes up. Wild Pokémon further away than that are not sent at all. What one is doing (since 2.15.0: eating, drinking, playing) is a single number in its row (`lfCode`), and each machine draws the bending, hopping and splashing from it.
- **Events** are what can't be a number in a row: a move starts, where a charging one is aimed and when it is called off, a roll, a hit, a grip, a faint, someone is out, items appear and go, a ball is thrown, a building falls, a Gym Leader's challenge moves on, the storm moves on, experience, money, a partner's waypoint. `RN_EV` lists them all, and `RN_UP` those a host accepts from a guest. A guest may only speak for its own trainer (`rnOwn`), numbers are held to sane limits (`rnN`), and one bad message is skipped, not fatal.
- **Gym Leaders** are the host's (`gyStep`): it says how each challenge stands (`gy`), and who gets the badge. That list (`G.to`) stays with the Gym and is part of what everyone hears who comes back, or whose host has changed (`gyRow`), because a page without a line at that moment used to miss its badge (`gyOwed`, since 2.46.2). A Leader's Pokémon travels as a wild one with a mark of its own (16384), and a guest puts it into the Gym it stands in (`gyNet`).
- **Money** (since 2.27.0, `js/royale/marts.js`) is each player's own, as their bag is: their machine takes what they spend and puts it in their row's pack (`rnPack`). Whoever decides that a trainer is beaten sends the pay (`cash`), with the sum of all that player was ever sent. So when a line drops, the host sees what never arrived and puts it in their purse as it takes over for them (`mtOwed`); nothing is lost and nothing is paid twice. What a Mart has comes from the match's number.
- **As the host changes, you stay where you are** (since 2.46.3, `hoHere`). `rnWorld` puts everybody where the airship came in, as at the start of a match; your own place, the camera and the flight of a second chance are put back right after it.
- **Who won the last match is told with the room** (since 2.46.3, `lw` in `room`: the number of the match and the winner's seat). Somebody whose line was down, and for whom a rival won, finds the next match already on: then it is counted from this.
- **What you have won counts once, whenever you hear of it** (since 2.46.3, `brOnce` in `story.js`): a badge, a villain team, a raid, the Champion, the legend that runs. Who had a part in it stays with each of them (`G.to`, `K.win`, `B.rdW`, `K.L`, `K.by`) and is told again to whoever comes back or gets a new host. Your page notes what it has counted, and so does its pass in the tab (`ROOM.had`), for when it is loaded again. A win that is only said in passing, in one message, is lost for everyone whose line is down just then.
- **Team Rocket** (since 2.29.0) is the host's (`rkStep`). Where they would go, who comes and what is in the cage follow from the match's number, so the host only says that they have come and where (`tk` 0), how each of them stands (1), who freed the stolen Pokémon (2), that they are gone (3), and what the boss calls out (4, 5). What they send out travels as a wild one with a Leader's mark, and a guest gives it to the nearest of them that has just thrown a ball (`rkNet`). The freed Pokémon joins its new trainer on that player's own machine. If their line drops at that very moment, the host puts it into the party it looks after for them (`rkOwed`).
- **The Champion** (since 2.32.0) is the host's (`cmStep`). Who comes, with which Pokémon and where follow from the match's number, so the host only says that they are on their way and at what level (`cm` 0), how the challenge stands and whose it is (1), who has won it (2), that they leave (3) and that the star had its Full Restore (5). What they send out travels as a wild one with a Leader's mark, as Team Rocket's does (`cmNet`). The crown heals your team and brings a level on your own machine. If your line is down at that moment, the host does it for you (`cmOwed`), and `cr` in a trainer's pack says that it is done, so nobody gets it twice.
- **The Pokémon you look for** (since 2.79.0, `wsStep`). A guest names it along with their partner (`pk`: the partner, the number of the kind), and the host brings one of its line out near them, as it does near itself, when it lives on the island. Six partners, raid, shadows and eggs stay as they are for everyone. Whether it has been found is up to each one's own page.
- **An outbreak** (since 2.71.0) is the host's (`obStep`). Who, where and when follow from the match's number, so a guest only hears that it has begun (`ob` 0), how many are left and which is the big one (1), and that it is over (2). Its Pokémon travel like any other wild one. For whoever takes over, the host's notes say which of them belong to it and how many are still to come.
- **The big things the island does** (since 2.82.0) need no word at all: which, where, when and what lies there follow from the match's number and its clock (`ieStep` runs on every page), and so does every cell the sea leaves bare. The host lays out the items and the Pokémon, which travel like any others. Each page sees to the hits, and to the wave that carries people back, for those it decides about. Whoever comes back, or takes over, works out from the clock how things stand.
- **The legendary that runs** (since 2.30.0) is the host's (`roStep`). Which one it is follows from the match's number. The host says that it has come (`lr` 0), where its tracks turned up (1), that it has left (2) and who caught it (3). It travels as a wild one with a mark of its own (32768); what it is up to and how much breath it has go where others say what they are doing (`roCode`). Someone who comes in later gets the last six tracks (`R` in the setup).
- **Finishers** (since 2.57.0): whoever makes one says so at once (`fn`: who, its type, from where and to where), and every machine plays it out from there. Who is hurt is decided as with any move. That one is charged is a bit of its row (8192).
- **The regions' own powers** (since 2.67.0): what is on a Pokémon is a number in the same field of its row (`pwCode`, from bit 14: 0 nothing, 1 to 18 the type it has taken on, 19 a giant). Its owner's machine counts how long a giant has left, and says so when a page comes back (`pwOut`). A Z-Move travels as the finisher it is. The five spots are things on the ground like any other.
- **Raid night** (since 2.68.0) is the host's (`nrTick`). Where it is held follows from the match's number and the rules. The host says once a second, and whenever something changes, how things stand (`nr` 0: which part of it, the time left, the third, the barrier, how often somebody went down), and at the end how it went (2). Each page says when a trainer of its own goes down (1), and brings them back itself. The legendary travels as a raid does. Everything about it in one row (`nrOut`) goes to a page that comes back, to one that comes to watch, and to the one that would carry on. A room remembers the result of the last raid night, so somebody whose line was down as it ended still gets it.
- **The last trader** (since 2.58.0) needs no message: when and where Quill lands, and with what, follows from the match's number and its clock, so every machine plays it out for itself. Your swap is your own page's to make, as with a shop. That you have had yours is part of what a page gets back after a reload or a change of host (`ql` in `rnPack`). Which of the three things a Pokémon holds goes with its row (19 to 21 where the type boosters are).
- **Eggs** (since 2.50.0) lie in the same nests everywhere, and what is in each follows from the match's number. An egg on the ground is an item like the others (kind `nest` and its number). Whoever takes one along walks it warm on their own machine, the host does it for the rivals, and it is part of what a page gets back after a reload or a change of host (`e` in `rnPack`). `eg` tells the others that it cracks (0) and what came out (1).
- **Double battles** (since 2.84.0, `js/royale/dblnet.js`). The second Pokémon has a row of its own among the trainers' rows, under 500 and its trainer's number: where it is, its number, kind, level and HP, what ails it, what it evolves into and holds; all 0 while none is out. It is sent as often as its trainer's, and at once when it goes through a door. Whatever it does or is done to it travels in the usual events with that number in place of its trainer's. Before such an event is read, `dbOpen` lets the two change places, so the usual code goes for the second; right after, `dbShut` puts them back. When they change over for good, the trainer's row names the other one (`dbCross`). A claim says whether the second struck (the last field of `hc` and `xc`). The pack of a page that comes back says which of the party is out beside the first (`tw`).
- **Fossils** (since 2.83.0) and the labs are the same everywhere, by the match's number. Digging is done on your own machine and counts for all once the host has said so, and the host also says what goes into which tank and when it is alive (`fo`, numbers 0 to 7, listed at `foNews`). Every machine lets the tanks run by itself; the host corrects them once a second. Who comes out is made on its owner's machine, or the host's for a rival. A carried fossil goes along after a reload or a change of host (`fo` in `rnPack`); someone who comes in later gets the state of all of it (`FO` in the setup).
- **Light in caves** (since 2.55.0): a guest doesn't know what the others have in their parties, so whether a ball shines, and warm or cold, is two bits of a trainer's row. The lamps are the host's, as before.
- **Gifts between partners** (since 2.54.0) are a question and an answer, as each page looks after its own bag and party. The giver's page takes the thing out, and sends it with a number (`gi`) to the partner's by way of the host; from there comes back whether there was room (`gk`), and if there was none the giver has it again. Everyone near sees it fly (`gs`). If a partner's line drops while something is on its way, the host hands it to the rival who plays on for them. When the match changes hands nobody can know how far a gift had got, so its giver asks once more, and whoever gets one remembers the last six by their numbers: nothing is lost, and nothing is there twice.
- **Who is like what** (since 2.91.0) follows from the seats, so every page knows it. The host plays the rivals; what only they do it tells those who can see them (`cr`): an offer, whether it was taken or broken, a cloud of smoke, a polite wait. A Rich Boy pays by way of `cash` like everyone. If the host leaves in the middle of an offer, the offer lapses, and the new host may let him make another. What they say is not sent: each page picks its own
- **The old chamber** (since 2.90.0) is the same for all from the match's number. Whoever steps on a letter tells the host (`ru` 0), the host decides whether it was the right one and tells everyone how far the word is (`ru` 1), and what has become of the golem (`ru` 2: it wakes, is awake, is gone). The golem itself is a wild Pokémon like any other. If the host leaves, the new one goes on from there.
- **Fire, ice and boulders** (since 2.89.0) are the same for all. Whoever uses the move decides on their own machine that it does something (the host for rivals and wild Pokémon) and tells the others where, in whole pixels, by whom and when (`el` with `f` fire, `w` water on it, `i` ice, with who was swimming there, `m` melting); every machine then works out the same plots and cells for itself, and lets them burn and melt by the shared clock. How much is left of a boulder only the host says (`r`), and what was in it. A shock through water is worked out where the move was used, like any hit; `z` is only the lightning to look at. Someone who comes in later, or comes back, gets it all (`EL` in the setup), and so does a new host.
- **Berry trees** (since 2.28.0) stand the same everywhere. Only the host shakes one: a guest asks (`be` 0), and the host says what fell and where it comes to lie (1). Who eats a berry is up to their own machine, which tells the others (2), and 3 says that a wild Pokémon jumped down from the tree. Someone who comes in later gets the shaken trees and the berries on the ground (`T` in the setup).
- **The caves** are part of the island, so every machine has the same ones. The host alone decides when a lamp comes on (since 2.23.0) and says so (`cl`), and tells someone who comes back which are lit. A wild Pokémon in a cave is known by where it stands: past the island's east edge, inside that cave's piece of rooms (`cvAt`).
- **Furniture** (since 2.21.0) stands the same on every machine, as the island does. The host alone counts what each piece takes and says when one is battered or in pieces (`fu`: room, piece, how it is, which way it went); someone who comes in later gets the whole list (`F` in the setup). How a piece shakes, what falls out of it, the marks on the floor and broken windows are looks, and every machine makes its own.
- **Abilities** (since 2.22.0) hang on the kind, so nobody has to say who has which. What one changes in a blow is worked out with the blow, by whoever decides about the one that is hit. What comes back at the one who struck is sent to the machine that decides about them (`at`: who, by whom, what, how much), through the host. `ab` says that one has worked, for the plate over it.
- **Fishing** (since 2.23.0). The shadows come from the match number and swim by the clock, so nobody has to say where they are. Each machine decides about its own player's line: `fi` says it is out, that something nibbles, bites, runs or tires, and how it ended (`fiSet` lists the words). The host puts what somebody landed on the shore and says how it flies there (`fa`). If two cast at the same shadow at the same moment, it goes to the one the host heard first, and the host tells everybody. Someone who comes in later gets the list of shadows that are gone (`I` in the setup).
- **The copy** (since 2.46.0) is for one guest only, the one who would carry on if the host were gone: see [When the host leaves](#when-the-host-leaves).
- **The start.** All build the island from the match number. The host then sends its list of items, rides, landing spots and the airship's path (13 to 14 KB, `rnSetup`), so a last digit that differs between two browsers' maths can't matter. The island's own sums use `islHyp`, `islSin` and `islCos`, which give the same digits everywhere.
- **The clock.** The host's tick comes with every message; a guest runs up to 10% faster or slower until it agrees, and jumps ahead when it is far behind. One that is far ahead (the host's machine is slow) is never set back, since things that began a moment ago would then lie in the future: it notes how far ahead it is (`RN.sk`, `rnClock`). Times are sent as what is left.

Between messages a puppet walks on the way it was going, and glides to where it was last said to be; it jumps only when that is over 120 px off.

## A second chance

Since 2.26.0 (`js/royale/again.js`). Someone who goes down before the third circle is marked is not out: `t.alive` stays, and they are aboard an airship again (`t.sky` 1, with `t.agN` set), so places, the number still in it and the end of the match need to know nothing of it. For 2.5 seconds they see who did it; then the airship is there, coming in from the nearest coast over the middle of the next circle (in a team, over their partner), and they jump as at the start.

- **Whoever did it** gets all that a knock-out brings: the count, the experience, the bag on the ground.
- **What is left to you:** your strongest Pokémon, rested, 5 Poké Balls, 2 Potions and a Revive. For three seconds after the landing nothing hurts you.
- **On the wire:** `ag` with who, by whom, the storm or not, who helped, and the flight; from a guest to the host also what falls out of the bag. The row's flag 128 says that this trainer is on a second flight, whose place travels (the first flight's does not: every machine knows where that airship is).
- **If the line drops at that moment** the host has not heard of it, and it has not happened. A rival that plays on for someone gets their second chance as they would, and hands it back used.

## Watching

Since 2.26.0 (`js/royale/watch.js`). Someone in the room who is not in the match asks for it (`watch`). The host gives them a number past every trainer's (`WA_NI`, 64 and up) and a place among its lines (`p.wt`), and then treats them as it treats a player who is out: it tells them what happens where they look. It takes nothing from them but where that is (`v`).

On their own machine the match runs as a guest's does, with one difference: `B.self` is a stand-in who is out from the start and is not in the roster (`B.nt`). They come into the match the way someone does whose page was loaded again (`back`, `bk`), and nothing of it goes into their record.

## Dropping out and coming back

- **Nothing heard from a guest for 3 seconds**, or its line drops: a rival plays on for them, with their own team and bag. When they are back they get the trainer back as it stands then (`rnTakeOver`, `rnReturn`, `rnBack`).
- **So that nothing is lost** the host always has a copy of each guest's party, pen, bag and moves on offer (`rnPack`). A change in any of them goes out in the same message as what caused it (`rnKey`); HP and experience follow every 2 seconds. A catch the guest has not heard of yet is in the copy too (`rnKeep`).
- **What the rival leaves alone:** it does not make your Pokémon forget a move (what they could learn is offered when you are back, `rnLater`), and what it catches with a full party waits in your pen.
- **In a team** that rival stays with their partner. When someone is out and their partner plays on, the host tells both their place once it is settled (`brTeamOut`).
- **Knocked out just as the line went:** nobody else has heard, so your machine says it again when it is back, and your place and the other's KO count.
- **A dropped line or a reloaded page** comes back by itself. Each seat has a secret pass, kept in the tab (`sessionStorage`; in the game on a Home Screen `localStorage`, `rmBox`) and good for 15 minutes (`RM_BACK`, since 2.46.6; it was 90 seconds). The same pass opened in a second tab moves the match there.
- **The host's page stops** (a locked phone, another app): everyone waits, with a countdown after 8 seconds, for up to a minute. The line that says so stands where news cards do, which wait until it is gone (`rnDrawNote`). A host who is back by then keeps the match. After that another page carries on. A host who only switches to another tab keeps the match going; their own trainer stands still.
- **The host leaves or closes the page:** another page carries on at once. If there is nobody who could, the match is over for everyone, and the game asks before it lets them.
- **The host's page is thrown away and comes back** (since 2.46.6; a phone does that while you send the code in another app). It keeps a pass for its own room too (`h` in `rmKeep`: 1 with no match on, 2 in a match). With no match on it opens the room again with the same code (`rmHost(old)`), and if somebody else has the code by then it comes in as a guest. After a match it does the same, at once (since 2.46.12; it had waited for 75 seconds, and so had everybody else). It has lost that match and says so (`R.bk`, `bk` in the word `room`). Whoever would have carried on still has it, and shows half of the host's pass at the door, out of the papers (`hoHas`). Then the room is theirs: the host says goodbye again and comes back as a guest, into the same match (`hoBow`). In a real browser that takes about ten seconds. Guests who are there before that one wait up to 45 seconds and read what for (`hoWait`); everyone keeps the pass they show, so they get their own trainer back. If that one's page was thrown away as well, the match is gone: a guest's page remembers which match it could have carried on with (`d` in `rmKeep`) and says at the door that it no longer can (`hl` in the word `hi`), and the host's page remembers whose pass that has to be (`R.bd`), because somebody else may have been named since. Then nobody waits, and whoever still has the match in front of them reads why it is over (`bk` −1; all since 2.46.13). If nobody comes with the match within a minute, it is over too, and the room is open for the next. A friend who is trying to get in meanwhile keeps at it for 4 minutes (`RM_WAIT`), and someone who comes back for 2. If that page closed before anybody had been named to carry on (`nd` in `RN`; kept as `d: '-'`), nobody can have the match, and it tells everyone so at once (since 2.46.26). As such a page closes, its goodbye says that it may be back (`bk` in the word `bye`, since 2.84.0), so whoever is in the room looks for it, as after a lost line, instead of being told that the room is closed.
- **A Pokémon is known by its number** (`P.no`), which its trainer's page gives it the first time it is told of. A copy from before that has none: then the one that is out is known by its kind (since 2.46.12; a host who left within two seconds of landing came back to their partner twice).
- **The screen stays on** in a room and in a match (since 2.46.8, `awake.js`), so that the host's phone does not fall asleep while it lies there waiting. For 15 minutes after the last touch, or after somebody last came or left.
- **A guest who dials twice** (since 2.46.6): the word `moved` on the old line can come from a new line of the guest's own that it has given up since (`R.hiT`). Then it was no other tab, and it dials again.
- **A guest leaves:** their trainer is out, in the place they had reached.
- A match never waits for one person's pause card, bag or map.

## When the host leaves

Since 2.46.0 (`js/royale/hand.js`). Every guest's page runs the whole match already. What it lacks is what only the host knows, so the host tells one of them, the *deputy*, and that page can become the host in its own running match.

- **Who it is.** The first in the room's order who is here and still in the match; if all of them are out, the first who looks on. It stays the same one for as long as it can (`hoPick`). Everyone is told (`hod`). Someone who came only to watch can't be the one.
- **What it is told**, a little at a time with what it gets anyway: each trainer's party, pen, bag and money (`hot`), wild Pokémon out of its sight, with where they live and whom they follow (`how`), and the rest (`hos`): who has hurt a raid, a Leader or the Champion how much, a Leader's Super Potion, when the legend's next tracks turn up, when the Champion takes the next challenge, how a raid night stands. Only what has changed is sent, and all that is still open goes out with the goodbye. Something new that only the host knows needs a line in `HO_TAB`; if it can be over, `hoWord` and `hoNews` have to know it too. Where the match is played, whose Gyms these are, who has taken over the hall and which Champion comes follow from the map's id in the rules and the number: every page has them, and nothing needs telling. This is no copy to go back to: what a page sees for itself (who is out, HP, the storm, what lies on the ground) is newer, so it stays as it is.
- **The lock.** The room's code is the host's name at the matchmaking server, and the server gives it to one page only. The new host has to get it first; so there are never two, and nobody needs another code. A host who says goodbye (`ho`) lets go of it at once. One who went silent is waited for a minute, as ever; then the deputy asks for the code until the server lets go of it, for up to 45 seconds more.
- **The change** (`hoTake`). The match stands still for up to 8 seconds, until everyone who was there is on the new line. Each brings word of their own trainer (`hoh`), of what they know to be over (who is out, what has been taken or caught, a Gym, Team Rocket or the Champion beaten, a lamp lit, a house or a piece of furniture broken, a shadow landed, a tree shaken) and gets everything the host decides about as at a start (`hok`). Whoever is known to be out stays out, whatever is known to be taken is gone. Who comes later finds that a rival has played on for them, as after any dropped line. One guest's word goes only so far, as far as a few seconds can have changed: one stage of the storm, when it was due anyway (`hoZIn`; its numbers are this page's own), eight rivals out, forty items taken, two catches and two Gyms, and the Champion only with their last two Pokémon left.
- **What the old host left behind.** Their trainer is out if they left the match. If their page closed or fell silent, a rival plays on for them, and they get the trainer back when they return: they gave themselves a pass beforehand.
- **Rivals think anew.** Where they were going is not passed on. A second is all it takes them.
- **An old host who was only away for long** finds the code in other hands and asks there (`hoq`). It counts only guests who answer it then and there (`hol`, `hom`): what lies on its lines when it wakes up can be a minute old. The one with fewer guests gives way, then the one who came earlier (`tn` counts a room's hosts). **Both have to belong to the room:** the one who asks shows the first half of its own pass, the one who has the code answers with the other half. Whoever can't is not listened to, so nobody ends a match with the code alone. A host stands still for 4 seconds the first time it asks, not at every try: whoever has the code may never answer. It lets go of the match and comes back as a guest (`hoYield`). A page without a connection had played on alone until then; that part is gone, as the match everybody else was in went on without it.
- **In the room**, before or after a match, the same happens: the first guest looks after it, with its rules, list and number; it also remembers which region you all were in last, so that a surprise takes you somewhere else. Plain data that another file keeps on a seat goes along by itself (`hoExtra`; call `rmTell` after changing it, as for a name), and so does a trainer card in the list.
- **The host and the deputy go in the same moment:** nobody else has the copy. The others wait for up to 80 seconds (up to 105 if neither page said goodbye), read that the connection to the host was lost, and the match is over. If the deputy's goodbye reached the host first, the host names somebody else as it goes (`hoNow`), who gets the whole copy with the goodbye.
- **Nobody left to take over** (two players, and one leaves): the other's page carries on alone, against the rivals. The room stays open.

## A cup

Since 2.52.0 (`js/royale/cup.js`). In the room the host chooses **A cup of three** in place of single matches. Three matches are then one contest, for everybody in the room.

| Place | 1 | 2 | 3 | 4 | 5 | 6 to 8 | 9 to 12 | 13 to 18 | 19 and on |
|---|---|---|---|---|---|---|---|---|---|
| Points | 10 | 8 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |

Every knockout is worth one point more. In teams of two both get the points of their team's place, and each their own knockouts. With the same number of points whoever has won more matches is ahead, then who has more knockouts, then who was further in the last match. Partners can still be level: then they share the cup.

- **After each match** the table comes up in place of the result card: first as it was, then the new points count up and everybody moves to their new place. *Your match* shows the usual card, and back. After the third match there is a podium.
- **During a match** a small gold cup stands over the name of whoever leads, and the partners' card says which match it is.
- **Only the host's page counts** (`cuCount`, as the match is decided). A match that is cut short, because nobody could carry it on, does not count: it is played again. The table travels with the room's news (`cu` in `room`), and which match it is and who leads with the start (`cu` in `go`).
- **Your points are yours by the pass of your seat.** They survive a dropped line, a page that is loaded again and a change of host: whoever would carry on has the table among the room's papers (`hd`), and a host's page keeps it with its pass. Who leaves stays in the table. Who comes back in a new tab under the same name goes on where they were, and who joins later has no points for the matches before.
- **In the room** everybody's points stand beside their name. The host can end a cup that is under way with a second press on *Single matches*.
- Whoever wins one gets the medal *Cup winner*, unless the room plays with changed rules.

## A camp together

Since 2.69.0 (`js/royale/visit.js`). It belongs to the room, not to a match, and needs no `RN`.

- **Who is where.** Every page has a mark of its own (`ROOM.vi`) and says with its name and card at whose camp it is, whether it is out of sight, and what there is to know of its own camp (`viOut`: who lives there with their points, how many wins, by what clock it goes, the presents, and since 2.77.0 where everything stands and in which paint: `ydOut`). The host tells everybody (`room`), so nobody has to ask when they set off, and a friend's camp can be visited while they are elsewhere.
- **One page runs what the Pokémon do** (`viBoss`): the owner's if they are there and their page is in sight, otherwise that of the first in the list. Ten times a second it says how things stand (`viHow`: everyone's place and what they are at, the ball, the berries) and what has happened since (a hop, a cry, hearts, a berry eaten). The other pages glide them to where they are.
- **Every page moves its own trainer** and says what its player does: where they stand and whom they pet, a berry or the ball thrown, a wave. The page that runs the camp decides what comes of it.
- **It all goes by the host** (`vi`, `viPass`), who hands it on to whoever is at the same camp, even from the middle of a match.
- **When the page that runs it goes,** it sends a last word on how things stand, and the next takes over from there. If it falls silent, each page goes on by itself after two and a half seconds (`VI_LONE`) until it is heard again.
- **Presents** (`vig`) go by the host to the one they are for, and into that save.

## A battle between two

Since 2.72.0 (`js/royale/duel.js`). A match of the room like any other, so a line that drops, a host who leaves, people who come later to watch and a page that is loaded again all work as they do in one.

- **Asking.** Whom you want to battle, and with which three, goes out with what your page says of its camp (`b` in `viOut`: the mark of the other page, and three Pokémon). Every page checks what it hears (`duWish`). As soon as two want each other and no match is on, the host starts it (`duTry`).
- **The `go` message** has `du`: the two seats, whom each brings, and the marks of their pages. The rule `at: 'duel'` is on no sheet and in no link, and doesn't change what the room plays next.
- **Everybody is in it.** Those who don't fight are out from the start and watch. Each page builds the same six from that message, so only what happens to them has to travel.
- **Ready.** Your page says so by itself once it has shown the card and has the pictures (`duWait`). Then the count begins for all at once.
- **Who has lost** is for each page to say of its own trainer, as in any match, and the host's rule of the last one standing ends it.
- **Whoever is cut off** is played by the computer (`duBot`) until they are back. Whoever leaves has lost, in both saves (`duLeft`, `duNote`).

## The room

A room is separate from its matches (`ROOM`, functions `rm…` in `js/royale/room.js`). Its messages are objects, a match's are lists, on the same line.

| From | Message | Meaning |
|---|---|---|
| guest | `hi` | version, name, trainer, trainer card (`c`, since 2.34.0), and the pass of a seat if it has one |
| guest | `on` / `out` | in the match that began / back in the room |
| guest | `watch` | let me see the match that is on (since 2.26.0) |
| guest | `name`, `gone`, `bye`, `ping` | a new name, trainer, card or camp; the page is closing or reloading; leaving for good; still here |
| host | `no` | `full`, `version` (both must run the same), or `moved` (another tab has the seat) |
| host | `room` | who is there, their cards and what they are doing, the rules (with them where to, since 2.37.0), whether a match is on and can be watched |
| host | `go` | a match begins (or you are let back in, or in to watch: `wa`): its number, rules, names, trainers. A surprise has been decided by then: `map` in the rules names the region, and every page builds it from that and the number |
| host | `bye`, `ping` | the room is closed; still here |
| host | `hd` | to the deputy only: all it takes to keep this room, the passes of every seat and of whoever was the host before (`ex`) too (since 2.46.0) |
| host | `ho` | goodbye, and which seat carries on |
| host, guest | `hol` / `hom` | are you still with me? / yes (before a host asks who has the code) |
| anyone | `hoq` / `hoa` | I took myself for the host, with so many guests; half of my pass (`tk`) / you still are, or you are not; the other half |

**A trainer card** is a few numbers and ids (`mlCard`): rank, favourite, medals, badges and record. The host and every guest read it with `mlCardRead`, which leaves out whatever can't be, and draw it themselves. It is honour only, and nobody checks whether it is true.

A guest who hears nothing for 5 seconds in a match (12 in the room) tries a new line and keeps the old one until the new one answers. It gives up after a minute, or 45 seconds later if someone could carry on (20 if the host has said goodbye: whoever carries on may not have heard it and waits out the minute). The host drops a guest who has been silent for 15 seconds.

## Trying it on one machine

```
node tests/server.js          # the game, and a small PeerServer beside it
# open two windows at http://127.0.0.1:8099/?peer=127.0.0.1:8099/peer
```

`node tests/net.js` plays online matches between several copies of the game in node, over a pretend line, with cuts, reloads, frozen pages, someone leaving, hosts who leave or fall silent, knock-outs at the worst moments and people who come to watch. Once a second it compares what every copy says about all trainers, Pokémon, items, rides, the storm and the clock. `node tests/room.js` plays the room itself, over a pretend matchmaking server: who holds the code after a host has left, crashed, hung or been cut off, that there are never two, and that everyone has each badge once. `node tests/browser.js hand` and `gone` do it with three real browser pages: the host leaves, closes the page, sleeps, loses the connection, crashes.

## Measured

In node, with 60 to 90 ms each way, and a simple stand-in player each:

| Match | Result |
|---|---|
| 8 people, one 15 s cut, one reload, one page frozen for 12 s, one leaves; played to the end (7 and a half minutes) | the same winner on all seven pages left, no errors |
| Traffic with 8 people | about 50 KB/s in all: 4 to 7 KB/s to each guest, 0.2 to 1.2 KB/s from each |
| Biggest message | 18 KB (coming back into a match; the start is 13 to 14 KB) |
| Work for one tick (1/60 s) | host 1.3 ms, guest 0.4 ms |
| What the one who would carry on is told (since 2.46.0) | 1.5 to 2.2 KB/s, to that one guest only, half a KB a message at most (about 4 KB as the host says goodbye); 0.03 ms a tick on the host, 10 ms at most once |
| The host leaves | the others stand still for a good second in node, about 3 seconds from the click on Leave between three real browser pages |
| The host's page crashes, or hangs or loses its line for good | 64 seconds until the match goes on; up to about 80, as the matchmaking server keeps the code for a while |
| A host whose machine manages 60% speed | all agree; the guests play on at 90% speed |

## Limits

1. **A crash costs the others a minute.** Nobody can tell a host whose page is gone from one who will be back in a moment, so the match waits that long before another page carries on. If the host and the deputy both go in the same moment, it is over for everyone.
2. **A guest is trusted about itself.** It decides what hits it, and tells the host what its moves did (within limits). That is right for friends, not for strangers: a changed page could cheat.
3. **Someone who joins during a match can watch it, not play in it.** They play in the next one.
4. **Teams are pairs.** There are no teams of three or four, and a partner can't bring you back: the airship does, once.
5. **Two players who step on the same item ball in the same instant both get it.** Taking it back from the slower one would feel worse than the odd extra item.
6. **The public broker is best-effort.** If `0.peerjs.com` is down, rooms can't be made (a match already running is unaffected). The fix is a PeerServer of your own and a default `?peer=` built in.

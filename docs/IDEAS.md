# Ideas on hold

What was thought about and put off, so that it isn't lost. What is in the game stands in [GAME.md](GAME.md).

## The game in Spanish

Put on hold on 29 December 2026: a big job, for later.

- **How much:** about 18,000 words in the scripts (some 3,200 texts) and 7,000 on the page, the credits among them. The release notes come on top, if they are to be translated as well.
- **Where they are:** in the code itself, in `js/royale/`, `js/page.js`, `js/home.js` and `index.html`. Many are put together from pieces (`P.m.name + ' joined your party!'`), and those have to become whole sentences with gaps first, as Spanish puts words in another order.
- **What is shared:** the names of moves and types come from `js/core/`, which belongs to both games. A second language for those has to be made in Pokémon Arena.
- **What it needs besides words:** a choice under Settings, room for longer words on the phone's buttons (the browser test `words` finds what is cut off), and a test that no text is left out.
- **A smaller first step:** the start screen, the training island and the hints, so that a new player finds their way, with the rest in English.

## Signals between partners

In teams of two: point at a place or a Pokémon for your partner. It waits until teams of two have been tried by people.

## The way out of a nook

Small, seen on 31 December 2026. Whoever stands in a nook that is too narrow for the way-finder's grid (between two bushes of a hedge, say) gets a way that begins on the other side of it, until they take a step. `islNavSnap` in `js/royale/places.js` should rather take a spot they can walk to. It changes how every rival walks, so all the matches have to be tested again with it: something for the start of a new version.

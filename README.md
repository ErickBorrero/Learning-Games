# Learning Games

Fun practice games for school topics, made to play right on a laptop or tablet. No phones, no accounts, no build step: every game is a plain web page.

## Games

| Game | Subject | Folder |
|---|---|---|
| Tick Tock Time | Math: telling time on an analog clock (Riley) | `games/tick-tock-time/` |
| Word Wizards | English: nouns, verbs, adjectives, pronouns, adverbs (Riley) | `games/word-wizards/` |
| Coin Count | Math: counting money, making amounts, making change (Riley) | `games/coin-count/` |
| Plant Lab | Biology: plants unit (quiz, label diagrams, flashcards, sorting) (Ailani) | `games/plant-lab/` |
| Radical Rush | Algebra: square roots, simplifying, multiplying, adding, rationalizing, cube roots, variables (Ailani) | `games/radical-rush/` |
| Add It Up | Math: adding (and optional taking away) with pictures up to 5 or 10, read aloud, for phones (Ezra) | `games/add-it-up/` |
| Letter Trails | Tracing capital and small letters with a finger, made for phones (Ezra) | `games/letter-trails/` |
| Shape Builder | Shapes: find them, build pictures, count sides, spot shapes in everyday things, read aloud, for phones (Ezra) | `games/shape-builder/` |

The home page (`index.html`) links to every game. A "Who's playing?" menu at the top filters the games by kid: each game card has `data-kids="..."` listing who it's for (`ezra`, `riley`, `ailani`, space separated).

## How it fits together

```
index.html                 home page with a card for each game
games/<game>/index.html    one game, everything in one file
shared/music.js            background music picker used by every game
shared/music.json          list of the mp3 songs in the Music menu
shared/sounds.js           sound effects used by every game: named slots you can fill with your own mp3s
games/<game>/sounds.js     that game's list of sound slots and when each one plays
games/<game>/sounds/       put that game's own mp3 sounds here
sounds/effects/            put mp3 sounds here that several games share
shared/stars.js            shared star counter + prize shop (used by newer games)
sounds/music/              the mp3 songs, plus CREDITS.md (where each came from)
netlify.toml               tells Netlify there is nothing to build
```

**Each kid has their own stars.** Riley's games share Riley's star bank and prize list, Ailani's share hers (saved in the browser on that device, keys `lg-<kid>-stars`, `-total`, `-prizes`, `-history`, `-lenient`). Ezra's games keep a simple star jar with no shop, since he can't read yet. Grown-ups edit each kid's prizes behind the "For grown-ups" tab. The home page shows the stars of whoever is picked in "Who's playing?".

## Music

Every game has a **Music** menu with built-in songs (Marimba Bounce, Music Box, Steel Drum Island, Pixel Arcade, Cozy Study), four lo-fi songs, four happy ones, a volume slider and "No music". Each game remembers its own choice.

To add your own song:

1. Put the mp3 in `sounds/music/` with an easy name, e.g. `sounds/music/calm-piano.mp3`.
2. Add it to `shared/music.json`:

```json
{ "name": "Calm Piano", "file": "sounds/music/calm-piano.mp3", "group": "Lo-fi", "volume": 0.6 }
```

It then shows up in the Music menu of every game. `group` is the heading it goes under, and `volume` is 0 to 1; both are optional. End the file name with `#t=10,70` to loop just seconds 10 to 70.

## Your own sounds

Every sound in every game is a named slot. Open `games/<game>/sounds.js` to see the list and when each one plays. To change one:

1. Put the mp3 in `games/<game>/sounds/`, e.g. `games/coin-count/sounds/correct-answer.mp3`.
2. Write its name in the slot:

```js
correct: 'correct-answer.mp3',                          // the whole file
correct: 'correct-answer.mp3#t=2,5.5',                  // only from 2 to 5.5 seconds
correct: {file:'correct-answer.mp3', volume:0.6},       // with its own volume
correct: '/sounds/effects/cheer.mp3',                   // a file several games share
```

An empty slot (`''`) keeps the built-in sound. `music` is the game's own background song and `intro` plays at the first tap. Read-aloud voices use the browser's voice, not slots.

## Run it locally

Any static server works, from the repo folder:

```
npx serve .
```

or `python -m http.server`, then open the address it prints. (Opening the file directly works too, except custom mp3 songs, which need a server.)

## Deploy

Connect the repo to Netlify. There is no build command; the publish folder is the repo root (already set in `netlify.toml`).

## Adding a new game

1. Make `games/<new-game>/index.html` (copy an existing game as a starting point).
2. Add `<script src="../../shared/music.js"></script>` and call `LGMusic.init({game:'<new-game>', container: someElement})`.
3. Add a `sounds.js` that lists its sound slots, and use `LGSounds` for every sound (how-to at the top of `shared/sounds.js`).
4. For stars, add `<script src="../../shared/stars.js"></script>` and call `LGStars.mount(slot, {kid:'riley'})` with the kid the game is for.
5. Add a card for it on the home page, with `data-kids` set to the kids it's for.

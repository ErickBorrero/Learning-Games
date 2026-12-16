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

The home page (`index.html`) links to every game. A "Who's playing?" menu at the top filters the games by kid: each game card has `data-kids="..."` listing who it's for (`ezra`, `riley`, `ailani`, space separated).

## How it fits together

```
index.html                 home page with a card for each game
games/<game>/index.html    one game, everything in one file
shared/music.js            background music picker used by every game
shared/music.json          list of your own mp3 songs (starts empty)
shared/stars.js            shared star counter + prize shop (used by newer games)
sounds/music/              put your own mp3 songs here
netlify.toml               tells Netlify there is nothing to build
```

**Stars are shared.** All games use the same star bank and prize list (saved in the browser on that computer), so stars from any game can be spent in any game's Prize shop. Grown-ups edit the prizes behind the "For grown-ups" tab.

## Music

Every game has a **Music** menu with built-in songs (Marimba Bounce, Music Box, Steel Drum Island, Pixel Arcade, Cozy Study), a volume slider and "No music". Each game remembers its own choice.

To add your own song:

1. Put the mp3 in `sounds/music/` with an easy name, e.g. `sounds/music/calm-piano.mp3`.
2. Add it to `shared/music.json`:

```json
[
  { "name": "Calm Piano", "file": "sounds/music/calm-piano.mp3", "volume": 0.6 }
]
```

It then shows up in the Music menu of every game. `volume` (0 to 1) is optional.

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
3. Use the `ttt-stars`, `ttt-total`, `ttt-prizes`, `ttt-history` and `ttt-lenient` keys in localStorage to share the star bank.
4. Add a card for it on the home page, with `data-kids` set to the kids it's for.

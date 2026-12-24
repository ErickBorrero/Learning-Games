/* Letter Trails: every sound in the game.
   To use your own: put the mp3 in games/letter-trails/sounds/ and write its name between the quotes, like
     letterDone: 'yay.mp3',
   Only part of a file:   letterDone: 'yay.mp3#t=2,5.5',          (from 2 to 5.5 seconds)
   With its own volume:   letterDone: {file:'yay.mp3', volume:0.6},
   Leave it as '' to keep the built-in sound. */
window.GAME_SOUNDS = {
  music:      '',  // the game's own background song (loops). '' = the songs in the Music menu
  intro:      '',  // once, at the first tap after opening the game. '' = silent
  trace:      '',  // again and again while a finger follows the line (keep it very short)
  strokeDone: '',  // finishing one line of a letter that has more to go
  letterDone: '',  // finishing a whole letter
  sticker:    '',  // a new letter goes on the sticker board, with the first trace of it. '' = silent
  tap:        '',  // the big buttons (next, again, hear it, ABC, sticker board). '' = silent
};

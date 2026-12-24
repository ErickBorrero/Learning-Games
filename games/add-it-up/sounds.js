/* Add It Up: every sound in the game.
   To use your own: put the mp3 in games/add-it-up/sounds/ and write its name between the quotes, like
     correct: 'yay.mp3',
   Only part of a file:   correct: 'yay.mp3#t=2,5.5',          (from 2 to 5.5 seconds)
   With its own volume:   correct: {file:'yay.mp3', volume:0.6},
   Leave it as '' to keep the built-in sound. */
window.GAME_SOUNDS = {
  music:    '',  // the game's own background song (loops). '' = the songs in the Music menu
  intro:    '',  // once, at the first tap after opening the game. '' = silent
  count:    '',  // counting a picture, one at a time (goes up in pitch, your own sound too)
  takeAway: '',  // tapping a picture that goes away. '' = same as count
  correct:  '',  // a right answer
  wrong:    '',  // a wrong answer
  star:     '',  // the star goes in the jar, with a right answer. '' = silent
  tap:      '',  // the big buttons (count, hear it again, next, plus or minus). '' = silent
};

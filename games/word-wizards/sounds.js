/* Word Wizards: every sound in the game.
   To use your own: put the mp3 in games/word-wizards/sounds/ and write its name between the quotes, like
     correct: 'correct-answer.mp3',
   Only part of a file:   correct: 'correct-answer.mp3#t=2,5.5',          (from 2 to 5.5 seconds)
   With its own volume:   correct: {file:'correct-answer.mp3', volume:0.6},
   Leave it as '' to keep the built-in sound. */
window.GAME_SOUNDS = {
  music:     '',  // the game's own background song (loops). '' = the songs in the Music menu
  intro:     '',  // once, at the first tap after opening the game. '' = silent
  tap:       '',  // pressing a button
  crayon:    '',  // picking a crayon in Color the sentence
  wordFound: '',  // finding or coloring one right word, before the sentence is done
  correct:   '',  // a finished question
  streak:    '',  // a finished question when it's 3 or more in a row. '' = same as correct, with extra notes
  wrong:     '',  // a wrong answer
  star:      '',  // a star lands on the star counter. '' = silent
  prize:     '',  // getting a prize in the prize shop. '' = same as streak
  newLook:   '',  // buying a background in the shop. '' = same as correct
};

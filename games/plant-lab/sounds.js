/* Plant Lab: every sound in the game.
   To use your own: put the mp3 in games/plant-lab/sounds/ and write its name between the quotes, like
     correct: 'correct-answer.mp3',
   Only part of a file:   correct: 'correct-answer.mp3#t=2,5.5',          (from 2 to 5.5 seconds)
   With its own volume:   correct: {file:'correct-answer.mp3', volume:0.6},
   Leave it as '' to keep the built-in sound. */
window.GAME_SOUNDS = {
  music:     '',  // the game's own background song (loops). '' = the songs in the Music menu
  intro:     '',  // once, at the first tap after opening the game. '' = silent
  tap:       '',  // pressing a button
  flip:      '',  // flipping a flashcard. '' = same as tap
  correct:   '',  // a right answer in the quiz, a diagram or a sort
  cardKnown: '',  // pressing "I knew it" on a flashcard. '' = same as correct
  streak:    '',  // every 10 quiz questions right in a row. '' = same as correct
  wrong:     '',  // a wrong answer
  setDone:   '',  // finishing a whole diagram or sorting set. '' = same as correct
  star:      '',  // a star lands on the star counter. '' = silent
  prize:     '',  // getting a prize in the prize shop. '' = silent
};

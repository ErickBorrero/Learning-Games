/* Shape Builder: every sound in the game.
   To use your own: put the mp3 in games/shape-builder/sounds/ and write its name between the quotes, like
     correct: 'correct-answer.mp3',
   Only part of a file:   correct: 'correct-answer.mp3#t=2,5.5',          (from 2 to 5.5 seconds)
   With its own volume:   correct: {file:'correct-answer.mp3', volume:0.6},
   Leave it as '' to keep the built-in sound. */
window.GAME_SOUNDS = {
  music:       '',  // the game's own background song (loops). '' = the songs in the Music menu
  intro:       '',  // once, at the first tap after opening the game. '' = silent
  tap:         '',  // pressing a button, or tapping a shape on the first screen to hear its name
  pickUp:      '',  // Build it: picking up a shape
  snap:        '',  // Build it: a shape lands in its spot
  pictureDone: '',  // Build it: the whole picture is finished
  count:       '',  // counting a side, or finding one of several shapes. Goes up in pitch with each one
  correct:     '',  // a right answer
  wrong:       '',  // a wrong answer, or a shape dropped on the wrong spot
  star:        '',  // a star goes in the jar, just after correct or pictureDone
  celebration: '',  // every 10th star, instead of correct or pictureDone
};

/* Shared sound effects for every learning game.
   Every sound moment is a named slot. Each game lists its slots in games/<game>/sounds.js, where any slot can
   point to your own mp3. An empty slot plays the built-in sound, so games work with no mp3s at all.

   Use in a game (load the game's sounds.js first, then the shared scripts):
     <script src="sounds.js"></script>
     <script src="../../shared/music.js"></script>
     <script src="../../shared/sounds.js"></script>
     const music = LGMusic.init({game:'my-game', container: el});
     const sfx = LGSounds.init({game:'my-game', music, enabled: () => checkbox.checked});
     sfx.play('correct');
     sfx.play('count', {step: 3});     // step raises the pitch, in half steps

   Options for LGSounds.init:
     game      the game's folder name in games/
     music     what LGMusic.init returned, so the music dips under the bigger sounds
     enabled   function that says if sound effects are on (leave out for always on)
     builtIn   {slot: (s, o) => {...}} the game's own built-in sounds, added to the ones in BUILT_IN below.
               null makes a built-in sound silent. s.note(midiNote, startSeconds, lengthSeconds, volume, instrument); o is what was passed to play()
     like      {slot: otherSlot} an empty slot plays the other slot's mp3, or its built-in sound if it has none itself
     quiet     [slots] that should not dip the music (small sounds: see QUIET below)
     level     overall volume of the built-in sounds, 0 to 1
     reverb    true gives the built-in sounds a little room echo

   What a slot in sounds.js can be:
     ''                                             built-in sound (or silence, if there isn't one)
     'correct-answer.mp3'                           a file in this game's sounds/ folder
     'correct-answer.mp3#t=2,5.5'                   only the part from 2 to 5.5 seconds
     '/sounds/effects/cheer.mp3'                    starts with / : a file any game can share, from the repo's root
     {file:'correct-answer.mp3', volume:0.6}        with its own volume, 0 to 1 (up to 2 to boost a quiet file)
   The intro slot plays once, at the first tap (browsers don't allow sound before that). The music slot is the
   game's own background song and is handled by music.js: it loops. */
(function(){
const ROOT = (document.currentScript && document.currentScript.src) ? new URL('..', document.currentScript.src).href : new URL('../../', location.href).href;

/* ---------- built-in sounds any game can use ---------- */
const BUILT_IN = {
  tap:         s => s.note(84, 0, .15, .14, 'marimba'),
  tick:        s => s.note(91, 0, .07, .15, 'wood'),
  count:       (s, o) => s.note(72 + (o.step || 0), 0, .2, .18, 'marimba'),
  pickUp:      s => s.note(79, 0, .15, .14, 'marimba'),
  snap:        s => { s.note(76, 0, .1, .2, 'wood'); s.note(88, .04, .2, .16, 'marimba'); },
  correct:     s => { [72,76,79,84].forEach((n, i) => s.note(n, i*.09, .6, .32, 'marimba')); s.note(96, .4, 1.4, .12, 'bell'); s.note(91, .48, 1.4, .1, 'bell'); },
  wrong:       s => { s.note(67, 0, .4, .22, 'marimba'); s.note(64, .16, .6, .22, 'marimba'); },
  star:        s => { s.note(88, 0, .5, .1, 'bell'); s.note(95, .08, .8, .1, 'bell'); },
  pictureDone: s => { [72,76,79,84,88].forEach((n, i) => s.note(n, i*.1, .6, .26, 'marimba')); s.note(96, .55, 1.2, .12, 'bell'); },
  celebration: s => { [72,76,79,84].forEach((n, i) => s.note(n, i*.09, .6, .32, 'marimba')); s.note(96, .4, 1.4, .12, 'bell'); [79,84,88,91].forEach((n, i) => s.note(n, .7 + i*.08, .8, .26, 'marimba')); }
};
const QUIET = ['tap', 'tick', 'count', 'pickUp', 'snap', 'star'];

/* ---------- tiny synth ---------- */
// instruments: list of [frequency multiple, loudness, decay share], plus wave type
const INST = {
  sine:     {parts:[[1,1,1]]},
  triangle: {parts:[[1,1,1]], type:'triangle'},
  square:   {parts:[[1,1,1]], type:'square'},
  marimba:  {parts:[[1,1,1],[4,.35,.25],[10,.08,.08]]},
  chime:    {parts:[[1,1,1],[4,.3,.25]]},
  bell:     {parts:[[1,1,1],[2.76,.5,.6],[5.4,.25,.35],[8.9,.12,.2]]},
  wood:     {parts:[[1,1,1],[2.3,.4,.6]]}
};
let ac = null, bus = null;
function audio(opts){
  if (ac) return ac;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    bus = ac.createGain(); bus.gain.value = opts.level == null ? 1 : opts.level; bus.connect(ac.destination);
    if (opts.reverb) {
      const rev = ac.createConvolver(), len = Math.round(ac.sampleRate * 1.8), b = ac.createBuffer(2, len, ac.sampleRate), wet = ac.createGain();
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 3); }
      rev.buffer = b; wet.gain.value = .22; bus.connect(rev); rev.connect(wet).connect(ac.destination);
    }
  } catch (e) { ac = null; }
  return ac;
}
const synth = {
  note(midi, at, dur, vol, inst){
    const I = INST[inst] || INST.sine, f = 440 * Math.pow(2, (midi - 69) / 12), t = ac.currentTime + (at || 0);
    for (const [mul, amp, dec] of I.parts) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = I.type || 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * amp, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.02, dur * dec));
      o.connect(g).connect(bus); o.start(t); o.stop(t + dur * dec + .05);
    }
  }
};

/* ---------- slots ---------- */
// '#t=2,5.5' on a file name: play from 2 to 5.5 seconds ('#t=2' from 2 to the end, '#t=,5' the first 5)
function parse(v, game){
  const o = typeof v === 'string' ? {file: v} : (v || {});
  if (!o.file || typeof o.file !== 'string') return null;
  const [path, frag = ''] = o.file.split('#'), m = /t=([\d.]*)(?:,([\d.]+))?/.exec(frag);
  return {
    name: o.file,
    url: path[0] === '/' ? new URL(path.slice(1), ROOT).href : new URL('games/' + game + '/sounds/' + path, ROOT).href,
    volume: o.volume == null ? 1 : Math.max(0, Math.min(2, +o.volume || 0)),
    from: m && +m[1] || 0, to: m && +m[2] || 0
  };
}

function init(opts){
  const cfg = window.GAME_SOUNDS || {}, slots = {}, playing = {};
  const builtIn = Object.assign({}, BUILT_IN, opts.builtIn), like = opts.like || {};
  const quiet = new Set(QUIET.concat(opts.quiet || []));
  for (const k of Object.keys(cfg)) {
    if (k === 'music') continue;
    const s = slots[k] = parse(cfg[k], opts.game);
    if (!s) continue;
    // fetch now so the sound is ready the moment it's needed; opened straight from disk there's no fetch, so use <audio>
    s.bytes = location.protocol === 'file:' ? null : fetch(s.url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .catch(e => { s.broken = true; console.warn(`Sound "${k}": can't load ${s.name}, using the built-in sound.`); });
  }
  function decode(s){
    if (!s || !s.bytes || s.decoding || !audio(opts)) return s && s.decoding;
    return s.decoding = s.bytes.then(b => b && ac.decodeAudioData(b)).then(b => { s.buffer = b; })
      .catch(() => { s.broken = true; console.warn(`Can't play ${s.name}, using the built-in sound.`); });
  }
  // the slot itself, then the ones it's like: first look for an mp3, then for a built-in sound
  const chain = slot => { const c = []; for (let k = slot; k && !c.includes(k); k = like[k]) c.push(k); return c; };
  const pick = slot => { const k = chain(slot).find(k => slots[k] && !slots[k].broken); return k ? slots[k] : null; };
  const stop = slot => { const p = playing[slot]; if (p) { delete playing[slot]; try { p(); } catch (e) {} } };
  const duck = (slot, secs) => { if (!quiet.has(slot) && opts.music) opts.music.duck(secs); };

  function playFile(slot, s, o){
    stop(slot);
    if (s.buffer) {
      const n = ac.createBufferSource(), g = ac.createGain(), rate = Math.pow(2, (o.step || 0) / 12);
      const from = Math.min(s.from, s.buffer.duration), len = Math.max(.01, (s.to > from ? Math.min(s.to, s.buffer.duration) : s.buffer.duration) - from);
      n.buffer = s.buffer; n.playbackRate.value = rate; g.gain.value = s.volume; n.connect(g).connect(ac.destination);
      const halt = () => n.stop(); playing[slot] = halt; n.onended = () => { if (playing[slot] === halt) delete playing[slot]; };
      n.start(0, from, len);
      duck(slot, len / rate); return true;
    }
    if (location.protocol !== 'file:') return false;      // still loading: use the built-in sound this time
    const a = new Audio(s.url); a.volume = Math.min(1, s.volume); a.currentTime = s.from;
    if (s.to) a.addEventListener('timeupdate', () => { if (a.currentTime >= s.to) a.pause(); });
    a.play().catch(() => {}); playing[slot] = () => a.pause(); duck(slot, s.to ? s.to - s.from : 1.1); return true;
  }
  function play(slot, o = {}){
    if (opts.enabled && !opts.enabled()) return;
    if (!audio(opts)) return;
    if (ac.state !== 'running') ac.resume();
    const s = pick(slot);
    if (s && playFile(slot, s, o)) return;
    const k = chain(slot).find(k => builtIn[k]);
    if (k) { duck(slot); builtIn[k](synth, o); }
  }

  // the first tap wakes the audio up, gets the mp3s ready and plays the intro
  let introDone = false;
  const wake = () => {
    if (!audio(opts)) return;
    if (ac.state !== 'running') ac.resume();
    Object.values(slots).forEach(decode);
    if (introDone || !(navigator.userActivation ? navigator.userActivation.hasBeenActive : true)) return;
    introDone = true;
    const s = slots.intro; if (s) Promise.resolve(s.decoding).then(() => play('intro')); else if (builtIn.intro) play('intro');
  };
  for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) document.addEventListener(ev, wake, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(playing).forEach(stop); });
  return {play, stop};
}
window.LGSounds = {init, BUILT_IN};
})();

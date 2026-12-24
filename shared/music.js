/* Shared background music for every learning game.
   - Built-in songs are made live in the browser (no files needed).
   - Add your own: drop an mp3 in /sounds/music/ and list it in /shared/music.json:
       {"name":"Calm Piano", "file":"sounds/music/calm-piano.mp3", "group":"Lo-fi", "volume":0.6}
     group (a heading in the menu) and volume are optional. End the file with #t=START,END to loop just that part.
   - One game's own song: fill the music slot in that game's sounds.js. It becomes that game's starting song.
   - Each game remembers its own song and volume on this computer.

   Use in a game:
     <script src="../../shared/music.js"></script>
     const music = LGMusic.init({game:'word-wizards', container: el, song:'musicbox'});
     music.duck();   // dip the music while a sound effect plays; music.duck(4) dips it for 4 seconds
*/
(function(){
const SONGS = {};
const ROOT = (document.currentScript && document.currentScript.src) ? new URL('..', document.currentScript.src).href : '../../';

/* ---------- tiny synth ---------- */
let ac = null, out, rev;
function audio(){
  if (ac) return ac;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    rev = ac.createConvolver();
    const len = ac.sampleRate * 1.8, b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 3); }
    rev.buffer = b; const wet = ac.createGain(); wet.gain.value = .25; rev.connect(wet).connect(ac.destination);
    out.connect(rev);
  } catch (e) { ac = null; }
  return ac;
}
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
// instruments: list of [frequency multiple, loudness, decay share], plus wave type
const INST = {
  marimba: {parts:[[1,1,1],[4,.35,.25],[10,.08,.08]], dur:.55},
  bell:    {parts:[[1,1,1],[2.76,.5,.6],[5.4,.25,.35],[8.9,.12,.2]], dur:1.6},
  steel:   {parts:[[1,1,1],[2,.55,.7],[3,.25,.4],[4.2,.12,.25]], dur:.7},
  piano:   {parts:[[1,1,1],[2,.4,.6],[3,.15,.4]], dur:1.4},
  square:  {parts:[[1,1,1]], dur:.18, type:'square'},
  pad:     {parts:[[1,1,1],[2,.15,.8]], dur:2},
  bass:    {parts:[[1,1,1],[2,.3,.6]], dur:.7},
  sqbass:  {parts:[[1,1,1]], dur:.16, type:'triangle'}
};
function tone(f, t, inst, vol, dur){
  const I = INST[inst]; dur = dur || I.dur;
  for (const [mul, amp, dec] of I.parts) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = I.type || 'sine'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * amp, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur * dec);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur * dec + .05);
  }
}
let noiseBuf = null;
function noise(t, vol, dur, hp){
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp || 6000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + .02);
}
function kick(t, vol){
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .15);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
  o.connect(g).connect(out); o.start(t); o.stop(t + .25);
}
const wood = (t, f, vol) => { tone(f, t, 'marimba', vol, .07); };

/* ---------- built-in songs ----------
   Each: name, bpm (eighth notes at bpm*2), bar (eighths per bar), mel (one note per eighth, 0 = rest),
   inst, chords (one per bar), roots (one per bar), and an optional beat(step, t) for drums/bass. */
SONGS.bounce = {
  name:'Marimba Bounce', bpm:108, bar:8, inst:'marimba', melVol:.22, gain:1,
  mel:[64,67,69,67,64,0,62,60, 69,0,72,69,67,64,67,0, 65,69,72,69,65,0,67,69, 67,71,74,71,67,0,0,0,
       67,64,67,72,0,71,69,67, 69,72,76,72,69,0,67,64, 65,0,69,72,74,72,69,65, 67,74,71,67,72,0,0,0],
  chords:[[60,64,67],[57,60,64],[57,60,65],[59,62,67]], roots:[48,45,41,43],
  beat(s, t, bar){ if (s%4===0) tone(hz(this.roots[bar%4]), t, 'bass', .34); if (s%2===0) wood(t, s%4===0?1250:880, .06); }
};
SONGS.musicbox = {
  name:'Music Box', bpm:96, bar:6, inst:'bell', melVol:.16, gain:1,
  mel:[72,0,76,0,79,0, 77,0,76,0,74,0, 72,0,74,76,74,72, 71,0,67,0,0,0,
       69,0,72,0,77,0, 76,0,74,0,72,0, 74,0,71,0,67,71, 72,0,0,0,0,0],
  chords:[[60,64,67],[60,65,69],[60,64,67],[59,62,67],[60,65,69],[60,64,67],[59,62,67],[60,64,67]],
  roots:[48,53,48,43,53,48,43,48],
  beat(s, t, bar){ if (s%6===0) tone(hz(this.roots[bar]), t, 'bass', .22); if (s%6===2||s%6===4) tone(hz(this.chords[bar][1]+12), t, 'bell', .03); }
};
SONGS.island = {
  name:'Steel Drum Island', bpm:112, bar:8, inst:'steel', melVol:.2, gain:1,
  mel:[65,0,69,72,0,69,72,0, 70,0,69,67,0,65,67,0, 69,0,72,77,0,76,74,72, 72,0,0,0,0,0,0,0,
       70,0,74,77,0,74,70,0, 69,0,72,76,0,72,69,0, 67,0,70,72,0,70,67,64, 65,0,0,0,0,0,0,0],
  chords:[[60,65,69],[60,64,67],[60,65,69],[60,65,69],[62,65,70],[60,65,69],[60,64,70],[60,65,69]],
  roots:[41,48,41,41,46,41,48,41],
  beat(s, t, bar){
    const p = s%8, r = this.roots[bar];
    if (p===0||p===3) tone(hz(r), t, 'bass', .32); if (p===4||p===6) tone(hz(r+7), t, 'bass', .26);
    noise(t, p%2?.025:.04, .05, 7000); if (p===3||p===6) wood(t, 420, .08);
  }
};
SONGS.arcade = {
  name:'Pixel Arcade', bpm:132, bar:8, inst:'square', melVol:.06, gain:.9,
  mel:[69,72,76,72,69,72,76,79, 77,76,74,72,74,0,72,0, 67,71,74,71,67,71,74,77, 76,74,72,71,72,0,0,0,
       69,72,76,81,79,76,72,76, 77,81,84,81,77,74,77,0, 76,72,79,76,74,71,74,77, 76,0,72,0,69,0,0,0],
  chords:[[57,60,64],[57,60,65],[59,62,67],[60,64,67],[57,60,64],[57,60,65],[59,62,67],[57,60,64]],
  roots:[45,41,43,48,45,41,43,45], noPad:true,
  beat(s, t, bar){ const p = s%8, r = this.roots[bar]; tone(hz(r + (p%2?12:0)), t, 'sqbass', .2); if (p===0||p===4) kick(t, .5); if (p%2) noise(t, .03, .04, 8000); if (p===2||p===6) noise(t, .07, .12, 2000); }
};
SONGS.cozy = {
  name:'Cozy Study', bpm:76, bar:8, inst:'piano', melVol:.13, gain:1,
  mel:[76,0,0,79,0,77,0,76, 74,0,0,0,72,0,74,0, 72,0,0,76,0,74,0,72, 71,0,0,0,0,0,67,0,
       76,0,0,79,0,81,0,79, 77,0,0,0,76,0,74,0, 72,0,74,0,76,0,71,0, 72,0,0,0,0,0,0,0],
  chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]], roots:[41,40,38,36],
  beat(s, t, bar){ const p = s%8; if (p===0) { kick(t, .28); tone(hz(this.roots[bar%4]), t, 'bass', .28, 1.4); } if (p===4) noise(t, .05, .1, 1800); if (p%2===0) noise(t, .012, .03, 9000); }
};

/* ---------- sequencer ---------- */
let song = null, step = 0, nextT = 0, timer = 0;
function schedule(){
  const eighth = 60 / song.bpm / 2;
  while (nextT < ac.currentTime + .25) {
    const len = song.mel.length, s = step % len, bar = Math.floor(s / song.bar);
    if (song.mel[s]) tone(hz(song.mel[s]), nextT, song.inst, song.melVol);
    if (s % song.bar === 0 && !song.noPad) song.chords[bar % song.chords.length].forEach(n => tone(hz(n), nextT, 'pad', .04, eighth * song.bar));
    song.beat && song.beat(s, nextT, bar);
    nextT += eighth; step++;
  }
}

/* ---------- the player ---------- */
let tracks = [];              // mp3 songs from music.json
let ownSong = null;           // the music slot in the game's sounds.js
let audioEl = null, fileGain = null, range = [0, 0], duckT = 0;
let state = null, unlocked = false, playing = false;
const allTracks = () => ownSong ? [ownSong].concat(tracks) : tracks;
const track = () => allTracks().find(t => 'file:' + t.file === state.song);
const fileLevel = () => { const t = track(); return Math.min(1, state.vol * (t && t.volume != null ? t.volume : .6)); };
function fileVolume(v, secs){   // through Web Audio when we can: iPhones ignore the volume of an <audio> tag
  if (fileGain) { fileGain.gain.cancelScheduledValues(ac.currentTime); fileGain.gain.setTargetAtTime(v, ac.currentTime, secs || .05); }
  else if (audioEl) audioEl.volume = v;
}
function makeAudioEl(){
  audioEl = new Audio(); audioEl.preload = 'auto';
  if (location.protocol !== 'file:' && audio()) { try { fileGain = ac.createGain(); fileGain.gain.value = 0; ac.createMediaElementSource(audioEl).connect(fileGain).connect(ac.destination); } catch (e) { fileGain = null; } }
  // loop, or loop just the #t=START,END part
  const again = () => { audioEl.currentTime = range[0]; audioEl.play().catch(() => {}); };
  audioEl.addEventListener('ended', again);
  audioEl.addEventListener('timeupdate', () => { if (range[1] > range[0] && audioEl.currentTime >= range[1]) again(); });
}
const KEY = g => 'lg-music-' + g;
const load = (g, d) => { try { return JSON.parse(localStorage.getItem(KEY(g))) || d; } catch (e) { return d; } };
const save = (g, v) => { try { localStorage.setItem(KEY(g), JSON.stringify(v)); } catch (e) {} };

function level(){ return state.vol * (song ? (song.gain || 1) : 1); }
function stopAll(){
  playing = false;
  if (timer) { clearInterval(timer); timer = 0; }
  if (ac) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .1); }
  if (audioEl) audioEl.pause();
}
function play(){
  if (!state || state.song === 'off' || !unlocked) { stopAll(); return; }
  const id = state.song;
  if (id.startsWith('file:')) {
    if (timer) { clearInterval(timer); timer = 0; if (ac) out.gain.setTargetAtTime(0, ac.currentTime, .1); }
    song = null;
    const tr = track(); if (!tr) return;          // music.json is still loading: init plays it once it's here
    if (!audioEl) makeAudioEl();
    if (ac && ac.state !== 'running') ac.resume();
    const [path, frag = ''] = tr.file.split('#'), m = /t=([\d.]*)(?:,([\d.]+))?/.exec(frag), src = new URL(path, ROOT).href;
    range = [m && +m[1] || 0, m && +m[2] || 0];
    audioEl.loop = !m;
    if (audioEl.src !== src) { audioEl.src = src; audioEl.currentTime = range[0]; }
    fileVolume(fileLevel(), .3);
    audioEl.play().catch(() => {}); playing = true; return;
  }
  if (audioEl) audioEl.pause();
  const s = SONGS[id] || SONGS.bounce;
  if (!audio()) return; ac.resume && ac.resume();
  if (song !== s || !timer) { song = s; step = 0; nextT = ac.currentTime + .1; if (timer) clearInterval(timer); timer = setInterval(schedule, 50); }
  out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(level() * .9, ac.currentTime, .3);
  playing = true;
}
function setVolume(){
  if (state.song.startsWith('file:')) fileVolume(fileLevel());
  else if (ac && timer) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(level() * .9, ac.currentTime, .05); }
}
function duck(secs = 1.1){
  if (!playing) return;
  if (ac && timer) { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(level() * .3, t, .03); out.gain.setTargetAtTime(level() * .9, t + secs, .4); }
  if (audioEl && !audioEl.paused) { fileVolume(fileLevel() * .35, .03); clearTimeout(duckT); duckT = setTimeout(() => fileVolume(fileLevel(), .4), secs * 1000); }
}

const CSS = `.lgm{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap}
.lgm select{font:inherit;font-size:15px;color:inherit;background:transparent;border:2px solid currentColor;border-radius:10px;padding:2px 6px;min-height:34px;max-width:min(240px,60vw);opacity:.9}
.lgm select option,.lgm select optgroup{color:#2b2140;background:#fff}
.lgm input[type=range]{width:90px;accent-color:#2f6fe4}`;

function render(container, game){
  if (!document.getElementById('lgm-css')) { const st = document.createElement('style'); st.id = 'lgm-css'; st.textContent = CSS; document.head.appendChild(st); }
  const esc = v => String(v).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const opt = (v, n) => `<option value="${esc(v)}"${v === state.song ? ' selected' : ''}>${esc(n)}</option>`;
  const groups = {};
  allTracks().forEach(t => { const g = t.group || 'More songs'; (groups[g] = groups[g] || []).push(opt('file:' + t.file, t.name)); });
  const list = opt('off', 'No music') + `<optgroup label="Built-in">${Object.keys(SONGS).map(k => opt(k, SONGS[k].name)).join('')}</optgroup>`
    + Object.keys(groups).map(g => `<optgroup label="${esc(g)}">${groups[g].join('')}</optgroup>`).join('');
  container.innerHTML = `<span class="lgm"><label>Music <select aria-label="Choose music">${list}</select></label>
    <input type="range" min="0" max="1" step="0.05" value="${state.vol}" aria-label="Music volume"${state.song === 'off' ? ' hidden' : ''}></span>`;
  const sel = container.querySelector('select'), vol = container.querySelector('input');
  sel.addEventListener('change', () => { state.song = sel.value; save(game, state); vol.hidden = state.song === 'off'; unlocked = true; stopAll(); play(); });
  vol.addEventListener('input', () => { state.vol = +vol.value; save(game, state); setVolume(); });
}

window.LGMusic = {
  songs: SONGS,
  init({game, container, song = 'bounce', volume = .7}){
    const slot = (window.GAME_SOUNDS || {}).music, own = typeof slot === 'string' ? {file: slot} : slot;
    if (own && own.file) ownSong = {name: own.name || "This game's song", group: 'This game', volume: own.volume, file: own.file[0] === '/' ? own.file.slice(1) : 'games/' + game + '/sounds/' + own.file};
    const first = ownSong ? 'file:' + ownSong.file : song;
    state = load(game, {song: first, vol: volume});
    if (state.song !== 'off' && !state.song.startsWith('file:') && !SONGS[state.song]) state.song = first;
    if (container) render(container, game);
    fetch(new URL('shared/music.json', ROOT).href).then(r => r.ok ? r.json() : []).then(list => {
      tracks = Array.isArray(list) ? list.filter(t => t && t.file && t.name) : [];
      if (state.song.startsWith('file:') && !track()) state.song = first;     // a song that was taken off the list
      if (container && tracks.length) render(container, game);
      if (unlocked && !document.hidden) play();
    }).catch(() => {});
    // Phones only allow sound once a tap has finished, so keep trying on each tap until it's really playing
    const start = () => {
      const stuck = state.song !== 'off' && (state.song.startsWith('file:') ? !audioEl || audioEl.paused || (fileGain && ac.state !== 'running') : !ac || ac.state !== 'running');
      if (!unlocked || stuck) { unlocked = true; play(); }
    };
    for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) document.addEventListener(ev, start);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); else if (unlocked) play(); });
    return {duck, play, stop: stopAll, get song(){ return state.song; }};
  }
};
})();

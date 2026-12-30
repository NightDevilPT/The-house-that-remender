// Sounds made in code, no files. They start with the first touch or key. A sound with a place comes from there in 3D: from its side, quieter
// far away, dull behind a wall or a shut door, with the echo of an old house. haunt() is the ghost herself: breath, cloth and a low moan that move with her.
import { tune } from './config.js';
import { portal } from './portal.js';

let audio = null;
export function startAudio() {
  if (!audio) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)(), master = ac.createGain(), press = ac.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 6; master.connect(press).connect(ac.destination);
      const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0);
      let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
      // the echo of empty rooms: noise that dies away, and loses its high part first
      const len = Math.floor(ac.sampleRate * 1.7), room = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const b = room.getChannelData(c); let low = 0; for (let i = 0; i < len; i++) { const k = i / len; s = (s * 16807) % 2147483647; low += (s / 1073741823.5 - 1 - low) * (0.55 - 0.45 * k); b[i] = low * (1 - k) ** 3.2 * (i < 900 ? i / 900 : 1); } }
      const echo = ac.createConvolver(), wet = ac.createGain(); echo.buffer = room; wet.gain.value = 0.5; echo.connect(wet).connect(master);
      const bend = ac.createWaveShaper(), curve = new Float32Array(257); for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 3.2); bend.curve = curve; // makes a voice rough
      const voice = ac.createGain(); voice.connect(press); audio = { ac, master, voice, out: master, noise: n, echo, wet, curve };
    } catch { return; }
  }
  if (audio.ac.state !== 'running') audio.ac.resume();
}
function burst(freq, dur, vol, type = 'lowpass', delay = 0) {
  const { ac, out, noise } = audio, t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = 1.2;
  g.gain.setValueAtTime(vol * 1.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, (t * 7.3) % 0.4, dur);
}
// something heavy on wood: a deep tone that falls
function hit(f, dur, vol, delay = 0) { const { ac, out } = audio, t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + dur * 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur); }
function tone(f, dur, vol, delay = 0) { const { ac, out } = audio, t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur); }
function creak(from, to, dur, vol) {
  const { ac, out } = audio, t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(from, t); o.frequency.linearRampToValueAtTime(to, t + dur);
  f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3;
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur);
}
// an old hinge: the wood sticks and slips, slowly at first
function hinge(from, to, dur, vol, delay = 0) {
  const { ac, out } = audio, t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(), shake = ac.createOscillator(), depth = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(from, t); for (let i = 1; i <= 6; i++) o.frequency.linearRampToValueAtTime(from + (to - from) * (i / 6) * (0.75 + 0.5 * Math.random()), t + dur * i / 6); shake.frequency.value = 7 + 5 * Math.random(); depth.gain.value = from * 0.35; shake.connect(depth); depth.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.12); g.gain.linearRampToValueAtTime(vol * 0.45, t + dur * 0.5); g.gain.linearRampToValueAtTime(vol * 0.9, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); g.connect(out);
  for (const [f0, q, a] of [[430, 9, 1], [980, 12, 0.8], [1750, 14, 0.5], [2900, 12, 0.2]]) { const f = ac.createBiquadFilter(), k = ac.createGain(); f.type = 'bandpass'; f.frequency.value = f0 * (0.92 + 0.16 * Math.random()); f.Q.value = q; k.gain.value = a; o.connect(f).connect(k).connect(g); } o.start(t); o.stop(t + dur); shake.start(t); shake.stop(t + dur);
}
// a throat that is not human: steps = [[time, pitch], ...] of the voice, mouth = two tones of the open mouth, dirt: how torn it is, air: breath in it
function throat(steps, mouth, dur, vol, { dirt = 0, air = 0.2, shiver = 5, wide = 0.02, delay = 0 } = {}) {
  const { ac, out, noise, curve } = audio, t = ac.currentTime + delay, g = ac.createGain(), sum = ac.createGain(), lfo = ac.createOscillator(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.16); g.gain.setValueAtTime(vol, t + dur * 0.62); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); g.connect(out); lfo.frequency.value = shiver; lfo.start(t); lfo.stop(t + dur);
  let into = sum; if (dirt) { const w = ac.createWaveShaper(); w.curve = curve; into.gain.value = dirt * 3; into.connect(w); into = w; }
  for (const [f0, q, a] of mouth) { const f = ac.createBiquadFilter(), k = ac.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(f0 * 0.7, t); f.frequency.linearRampToValueAtTime(f0, t + dur * 0.3); f.frequency.linearRampToValueAtTime(f0 * 0.62, t + dur); f.Q.value = q; k.gain.value = a; into.connect(f).connect(k).connect(g); }
  for (const [k, a] of [[1, 0.5], [1.012, 0.4], [0.5, 0.5 * (dirt ? 1 : 0.3)], [1.498, dirt ? 0.25 : 0]]) { if (!a) continue; const o = ac.createOscillator(), m = ac.createGain(), depth = ac.createGain(); o.type = 'sawtooth'; m.gain.value = a; steps.forEach(([at, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f * k, t + at * dur) : o.frequency.setValueAtTime(f * k, t)); depth.gain.value = steps[0][1] * wide * k; lfo.connect(depth); depth.connect(o.frequency); o.connect(m).connect(sum); o.start(t); o.stop(t + dur); }
  if (air) { const n = ac.createBufferSource(), m = ac.createGain(); n.buffer = noise; n.loop = true; m.gain.value = air; n.connect(m).connect(sum); n.start(t, 0.2); n.stop(t + dur); }
}
function voice(from, top, to, dur, vol, rough) { // a throat: two detuned saws, shaken fast, through two mouth tones, with breath
  const { ac, out } = audio, t = ac.currentTime, g = ac.createGain(), shake = ac.createOscillator(), depth = ac.createGain();
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.12); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + dur); g.connect(out);
  shake.frequency.value = rough; depth.gain.value = top * 0.16; shake.connect(depth); shake.start(t); shake.stop(t + dur);
  for (const [f0, q] of [[top * 1.9, 5], [top * 3.3, 7]]) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f0; f.Q.value = q; f.connect(g);
    for (const k of [1, 1.06]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(from * k, t); o.frequency.exponentialRampToValueAtTime(top * k, t + dur * 0.25); o.frequency.exponentialRampToValueAtTime(to * k, t + dur); depth.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + dur); } }
}
const SOUNDS = {
  ball: () => { for (const [d, k] of [[0, 1], [0.26, 0.6], [0.44, 0.35], [0.56, 0.2]]) { burst(360, 0.07, 1.5 * k, 'bandpass', d); burst(130, 0.09, 1.2 * k, 'lowpass', d); } },
  step: v => { hit(80 + 12 * Math.random(), 0.12, 0.10 * v); burst(300 + 90 * Math.random(), 0.11, 0.5 * v); }, run: v => { hit(88 + 14 * Math.random(), 0.12, 0.2 * v); burst(330 + 90 * Math.random(), 0.11, 0.9 * v); if (Math.random() < 0.2) creak(90, 120, 0.18, 0.05); }, grass: v => { burst(2100 + 700 * Math.random(), 0.14, 0.16 * v, 'bandpass'); burst(260, 0.07, 0.2 * v); }, board: v => creak(95 + 40 * Math.random(), 130, 0.4, 0.07 * v),
  cough: () => { for (const d of [0, 0.32, 0.7]) { burst(640, 0.16, 1.1, 'bandpass', d); burst(230, 0.13, 1.3, 'lowpass', d); burst(1500, 0.09, 0.5, 'bandpass', d); } }, crack: () => { burst(1900, 0.05, 1.6, 'bandpass'); burst(420, 0.16, 2.2, 'bandpass', 0.02); creak(140, 60, 0.35, 0.3); burst(120, 0.4, 2, 'lowpass', 0.04); burst(1500, 0.05, 0.9, 'bandpass', 0.17); }, scratch: () => { for (let i = 0; i < 4; i++) burst(2300 + 500 * Math.random(), 0.22, 0.6, 'bandpass', i * 0.09); creak(310, 260, 0.4, 0.05); }, tape: () => { burst(5200, 5.2, 0.16, 'highpass'); burst(1100, 4.6, 0.07, 'bandpass'); for (let i = 0; i < 9; i++) burst(260, 0.05, 0.22, 'lowpass', i * 0.5); },
  door: () => { burst(820, 0.05, 0.6, 'bandpass'); hinge(26, 74, 1.5, 0.55, 0.05); burst(150, 0.9, 0.25, 'lowpass', 0.1); }, door_close: () => { hinge(62, 30, 0.75, 0.45); hit(84, 0.3, 0.4, 0.75); burst(125, 0.4, 2.4, 'lowpass', 0.75); burst(420, 0.09, 1.1, 'bandpass', 0.75); burst(1250, 0.04, 0.6, 'bandpass', 0.86); }, locked: () => { burst(900, 0.05, 0.7, 'bandpass'); burst(800, 0.05, 0.7, 'bandpass', 0.12); burst(160, 0.12, 0.8, 'lowpass', 0.2); }, gate: () => { creak(320, 470, 1.6, 0.10); creak(150, 210, 1.5, 0.10); burst(1200, 0.5, 0.9, 'bandpass', 1.5); tone(310, 0.9, 0.1, 1.5); },
  slam: () => { hit(62, 0.6, 0.6); burst(110, 0.7, 4); burst(700, 0.12, 1.8, 'bandpass'); burst(260, 0.5, 1.2, 'lowpass', 0.1); burst(60, 1.4, 2.2, 'lowpass', 0.05); }, thunder: v => { burst(1500, 0.18, 0.7 * v, 'bandpass'); [[90, 1.4, 3, 0.05], [60, 2.6, 2.6, 0.5], [120, 0.9, 1.6, 0.9], [48, 3.4, 2, 1.5]].forEach(([f, d, a, t]) => burst(f, d, a * v, 'lowpass', t)); },
  knock: v => { hit(98, 0.26, 0.42 * v); burst(105, 0.30, 5 * v); burst(260, 0.12, 2.2 * v, 'bandpass'); burst(720, 0.05, 0.9 * v, 'bandpass'); burst(70, 0.9, 1.4 * v, 'lowpass', 0.05); },
  sting: () => { [[62, 1.6], [65.5, 1.6], [466, 1.1], [494, 1.1], [523, 1.0], [831, 0.8]].forEach(([f, d]) => { tone(f, d, 0.11); tone(f * 1.013, d, 0.08); }); burst(90, 0.9, 2.6); }, dread: () => { voice(48, 62, 40, 2.6, 0.5, 11); tone(110, 2.4, 0.05); tone(116.5, 2.4, 0.05); },
  // the nun: roar, scream, moan, bare feet on wood, her wet cloth on the floor
  roar: () => { throat([[0, 70], [0.2, 178], [0.55, 150], [1, 46]], [[560, 3, 1], [1080, 4, 0.8], [2500, 5, 0.45]], 2.3, 0.62, { dirt: 1, air: 0.9, shiver: 29, wide: 0.45 }); throat([[0, 330], [0.25, 830], [0.6, 760], [1, 210]], [[1250, 4, 0.7], [2900, 5, 0.6]], 1.9, 0.26, { dirt: 0.8, air: 0.7, shiver: 37, wide: 0.3, delay: 0.12 }); burst(62, 2.0, 2.6); },
  shriek: () => { throat([[0, 420], [0.12, 1080], [0.6, 1240], [1, 380]], [[1500, 4, 1], [3100, 5, 0.8]], 1.7, 0.42, { dirt: 1, air: 0.8, shiver: 41, wide: 0.28 }); throat([[0, 90], [0.2, 240], [1, 60]], [[640, 3, 1], [1300, 4, 0.6]], 1.9, 0.4, { dirt: 1, air: 0.6, shiver: 31, wide: 0.4 }); burst(75, 1.4, 2.4); },
  moan: v => { const f = 175 + 40 * Math.random(); throat([[0, f * 0.86], [0.35, f * 1.19], [0.7, f * 1.12], [1, f * 0.66]], [[760, 6, 1], [1180, 8, 0.6], [2700, 9, 0.15]], 3.6, 0.42 * v, { air: 0.12, shiver: 4.6, wide: 0.02 }); },
  tread: v => { hit(64 + 10 * Math.random(), 0.26, 0.5 * v); burst(95 + 30 * Math.random(), 0.22, 2.3 * v); burst(340, 0.06, 0.7 * v, 'bandpass'); if (Math.random() < 0.45) hinge(30 + 20 * Math.random(), 58, 0.5, 0.2 * v, 0.06); }, drag: v => { burst(1500 + 500 * Math.random(), 0.7, 0.30 * v, 'bandpass'); burst(480, 0.8, 0.34 * v, 'bandpass', 0.12); },
  thud: v => { hit(50, 0.5, 0.45 * v); burst(80, 0.5, 2.6 * v); burst(240, 0.1, 0.7 * v, 'bandpass'); burst(56, 1.2, 1.2 * v, 'lowpass', 0.06); }, groan: v => hinge(17, 34, 2.4, 0.5 * v),
  scream: () => { throat([[0, 420], [0.12, 1080], [0.6, 1180], [1, 300]], [[1500, 4, 1], [3100, 5, 0.7]], 1.8, 0.34, { dirt: 1, air: 0.7, shiver: 39, wide: 0.28 }); voice(170, 520, 120, 1.7, 0.42, 31); voice(120, 390, 90, 2.0, 0.36, 23); burst(1500, 1.2, 0.7, 'bandpass'); burst(80, 1.4, 2.2); }, fire: () => { burst(420, 1.8, 0.55); burst(190, 1.7, 0.6); for (let i = 0; i < 5; i++) burst(1400 + 1500 * Math.random(), 0.04, 0.6, 'bandpass', 0.1 + Math.random() * 1.5); },
  breath: () => { throat([[0, 70], [1, 96]], [[1500, 2, 0.6], [2700, 3, 0.35]], 1.0, 0.5, { air: 1.3, shiver: 19, wide: 0.2 }); throat([[0, 92], [1, 48]], [[620, 2, 1], [1150, 3, 0.4]], 1.5, 0.6, { air: 1.1, shiver: 23, wide: 0.3, delay: 1.05 }); }, whisper: () => { for (const d of [0, 0.13, 0.31, 0.44, 0.6]) burst(2200 + 1800 * Math.random(), 0.12, 0.42, 'bandpass', d); burst(420, 0.8, 0.2, 'bandpass'); }, giggle: v => { [[1250, 0], [1500, 0.13], [1320, 0.27], [1580, 0.42], [1380, 0.58], [1200, 0.75]].forEach(([f, t]) => { tone(f, 0.2, 0.09 * v, t); tone(f * 1.5, 0.14, 0.03 * v, t); }); },
  heart: v => { hit(52, 0.16, 0.42 * v); hit(46, 0.2, 0.3 * v, 0.17); burst(70, 0.13, 1.8 * v); burst(60, 0.16, 1.3 * v, 'lowpass', 0.17); }, sheet: () => { burst(1700, 0.55, 0.7, 'bandpass'); burst(600, 0.7, 0.6, 'bandpass', 0.12); burst(220, 0.25, 0.7, 'lowpass', 0.65); }, drawer: () => { burst(480, 0.4, 0.7, 'bandpass'); creak(130, 170, 0.35, 0.07); burst(210, 0.09, 0.9, 'lowpass', 0.38); }, take: () => { burst(900, 0.08, 0.4, 'bandpass'); tone(1900, 0.12, 0.03); }, paper: () => { burst(4200, 0.2, 0.35, 'highpass'); burst(3000, 0.15, 0.3, 'highpass', 0.18); }, click: () => burst(2600, 0.03, 0.5, 'highpass'),
  fuse: () => { burst(1500, 0.05, 1, 'bandpass'); burst(300, 0.1, 1); tone(980, 0.2, 0.05); }, lever: () => { burst(420, 0.12, 1.8); burst(1800, 0.06, 1.2, 'bandpass', 0.05); burst(90, 0.8, 2, 'lowpass', 0.05); [100, 200, 300].forEach(f => tone(f, 2.4, 0.09, 0.1)); burst(3600, 0.3, 0.4, 'bandpass', 0.15); }, lamp: () => { burst(3200, 0.05, 0.3, 'bandpass'); tone(200, 0.5, 0.03); }, dead: () => { tone(220, 0.7, 0.08); tone(150, 1, 0.09, 0.12); burst(900, 0.1, 0.6, 'bandpass'); },
  smash: () => { burst(150, 0.25, 2.6); [1500, 2130, 2860, 1840, 3480, 2500].forEach((f, i) => { tone(f, 0.3, 0.07, i * 0.035); burst(3000 + f, 0.09, 0.35, 'highpass', i * 0.05); }); }, chime: () => { for (let i = 0; i < 3; i++) { tone(262, 2.4, 0.16, i * 1.3); tone(655, 1.3, 0.06, i * 1.3); tone(278, 2.2, 0.06, i * 1.3); } }, squeak: v => { creak(700, 940, 0.25, 0.05 * v); creak(900, 660, 0.25, 0.04 * v); }, bell: () => { tone(1480, 1.1, 0.13); tone(2220, 0.8, 0.06); }, swing: v => { creak(410, 560, 0.55, 0.07 * v); }, drip: v => { tone(1500 + 400 * Math.random(), 0.07, 0.05 * v); tone(900, 0.1, 0.03 * v, 0.03); }, done: () => { [196, 233, 294, 392].forEach((f, i) => tone(f, 2.6, 0.08, i * 0.25)); },
};
// one note of the music box
export function note(f) { if (!audioNow() || !setVolume()) return; audio.out = audio.master; tone(f, 1.3, 0.12); tone(f * 2, 0.7, 0.04); tone(f * 4.02, 0.2, 0.015); }
export const NAMES = Object.keys(SOUNDS);
// The voice of the house: low hum and wind that never stop. fear makes the hum louder
let bed = null;
export function ambience(on, fear = 0, outside = false) {
  if (!audioNow()) return; const { ac, master, noise } = audio;
  if (!bed) { const g = ac.createGain(), wind = ac.createGain(), hum = ac.createGain(), f = ac.createBiquadFilter(), n = ac.createBufferSource(), slow = ac.createOscillator(), depth = ac.createGain(); g.gain.value = 0; g.connect(master); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 330; f.Q.value = 2.4; slow.frequency.value = 0.09; depth.gain.value = 150; slow.connect(depth); depth.connect(f.frequency); n.connect(f).connect(wind).connect(g); n.start(); slow.start(); for (const [q, a] of [[41, 0.5], [43.4, 0.4], [61.7, 0.16]]) { const o = ac.createOscillator(), k = ac.createGain(); o.type = 'sine'; o.frequency.value = q; k.gain.value = a; o.connect(k).connect(hum); o.start(); } hum.connect(g); bed = { g, wind, hum }; }
  const t = ac.currentTime; bed.g.gain.setTargetAtTime(on ? 1 : 0, t, 0.6); bed.wind.gain.setTargetAtTime(outside ? 0.42 : 0.16, t, 0.8); bed.hum.gain.setTargetAtTime(outside ? 0.10 : 0.20 + fear * 0.45, t, 0.8);
}
let talks = false; // while somebody speaks, everything else is quieter
export const setVolume = () => { const on = tune.sound && !portal.muted; if (audio) { audio.master.gain.value = on ? tune.volume * (talks ? 0.5 : 1) : 0; audio.voice.gain.value = on ? tune.volume * 1.5 : 0; } return on; };
export const ears = () => audio; // for voice.js
export function duck(on) { if (talks === on) return; talks = on; if (!audio || !tune.sound || portal.muted) return; const g = audio.master.gain, t = audio.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(tune.volume * (on ? 0.5 : 1), t, on ? 0.08 : 0.35); }
export const audioNow = () => audio && audio.ac.state === 'running' ? audio : null;
// The ear of the player: the camera. Browsers know one of two ways to set it
export function listen(c) {
  if (!audioNow()) return; const { ac, wet } = audio, L = ac.listener, a = -Math.sin(c.yaw) * Math.cos(c.pitch), b = Math.sin(c.pitch), d = -Math.cos(c.yaw) * Math.cos(c.pitch); wet.gain.value = c.outside ? 0.06 : 0.5;
  if (L.positionX) { L.positionX.value = c.x; L.positionY.value = c.y; L.positionZ.value = c.z; L.forwardX.value = a; L.forwardY.value = b; L.forwardZ.value = d; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; } else { L.setPosition(c.x, c.y, c.z); L.setOrientation(a, b, d, 0, 1, 0); }
}
const put = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); };
// a way from a place in the house to the ear: { into, move(x, y, z, dull) }
function way(at) {
  const { ac, master, echo } = audio, f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), p = ac.createPanner(), e = ac.createGain(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2.2; p.rolloffFactor = 0.75; p.maxDistance = 60; f.type = 'lowpass'; f2.type = 'lowpass'; f.Q.value = f2.Q.value = 0.3; f.connect(f2).connect(p).connect(master); p.connect(e).connect(echo);
  const move = (x, y, z, dull, soft) => { const t = ac.currentTime, hz = dull ? 560 : 15000, w = dull ? 0.45 : 0.55; put(p, x, y, z); if (soft) { f.frequency.setTargetAtTime(hz, t, 0.12); f2.frequency.setTargetAtTime(hz, t, 0.12); e.gain.setTargetAtTime(w, t, 0.2); } else { f.frequency.value = f2.frequency.value = hz; e.gain.value = w; } }; move(at.x, at.y, at.z, at.dull); return { into: f, move, end: () => { f.disconnect(); f2.disconnect(); p.disconnect(); e.disconnect(); } };
}
// The ghost is never silent: a rattling breath, wet cloth on the floor, a moan deep in the throat. q: { x, y, z, dull, speed, rage: 0 to 1 }, nothing: she is not here
let her = null;
export function haunt(q) {
  if (!audioNow()) return; const { ac, noise } = audio, t = ac.currentTime;
  if (!q) { if (her && her.on) { her.on = 0; her.g.gain.setTargetAtTime(0, t, 0.35); } return; }
  if (!her) {
    const w = way(q), g = ac.createGain(), n = ac.createBufferSource(); n.buffer = noise; n.loop = true; n.start(); g.gain.value = 0; g.connect(w.into);
    const band = (f, k) => { const b = ac.createBiquadFilter(), a = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = k; a.gain.value = 0; n.connect(b).connect(a).connect(g); return { b, a }; }, cloth = band(1700, 0.8), chest = band(640, 2.2), teeth = band(2100, 3), low = ac.createGain(), rattle = ac.createOscillator(), depth = ac.createGain();
    low.gain.value = 0; for (const f of [54, 57.3, 81]) { const o = ac.createOscillator(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; b.type = 'lowpass'; b.frequency.value = 330; o.connect(b).connect(low); o.start(); } low.connect(g); rattle.frequency.value = 21; depth.gain.value = 0; rattle.connect(depth); depth.connect(chest.a.gain); rattle.start(); her = { w, g, cloth, chest, teeth, low, depth, on: 0, t: 0 };
  }
  const h = her, k = (t % (3.4 - 1.7 * q.rage)) / (3.4 - 1.7 * q.rage), inn = k < 0.4 ? Math.sin(k / 0.4 * Math.PI) : 0, ex = k > 0.45 && k < 0.95 ? Math.sin((k - 0.45) / 0.5 * Math.PI) : 0, set = (p, v, s = 0.06) => p.setTargetAtTime(v, t, s); h.on = 1; h.w.move(q.x, q.y, q.z, q.dull, true);
  set(h.g.gain, 1.1, 0.3); set(h.cloth.a.gain, Math.min(1, q.speed / 1.5) * (0.22 + 0.10 * Math.sin(t * 5.1)), 0.1); set(h.chest.a.gain, 0.05 + ex * (0.8 + 0.6 * q.rage)); set(h.depth.gain, ex * (0.3 + 0.4 * q.rage)); set(h.teeth.a.gain, inn * (0.42 + 0.3 * q.rage)); set(h.low.gain, 0.022 + 0.07 * q.rage, 0.3);
}
// at: { x, y, z, dull } the place of the sound. Without it the sound is at the player's own place
const DRY = { click: 1, paper: 1, take: 1, heart: 1, grass: 1, thunder: 1 };
export function sound(name, vol = 1, at = null) {
  if (!audioNow() || !setVolume()) return; const { ac, master } = audio, g = ac.createGain(); g.gain.value = Math.min(1.5, vol) * (at && at.dull ? 0.75 : 1);
  let w = null; if (at) { w = way(at); g.connect(w.into); } else { g.connect(master); if (!DRY[name]) { const e = ac.createGain(); e.gain.value = 0.3; g.connect(e).connect(audio.echo); } }
  audio.out = g; SOUNDS[name](1); setTimeout(() => { g.disconnect(); if (w) w.end(); }, 9000);
}
export const stopAudio = () => { if (audio && audio.ac.state === 'running') audio.ac.suspend(); };

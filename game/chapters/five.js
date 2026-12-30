// Chapter 5: The Locked Room. The boy asks: Dad called me that night, why did he not save me? His clock shows when the voice called. The
// father's suitcase has a lock with three numbers, and three small pictures on it say where to look: a cake, a ruler and a train. Inside is
// the ticket: the father came home half an hour later. So it was not Dad. Then the boy's footprints shine in the dark and end in the wardrobe.
import * as THREE from 'three';
import { Shape } from '../kit.js';
import { DRAWINGS, sheetOf } from '../drawings.js';
import { PLACES, WARDROBE } from '../childroom.js';
import { BATTERIES } from './one.js';
import { HIDE } from './three.js';

const UP = 3.5, LIGHT = [0.40, 0.30, 0.36, 0.5, 0.42, 0.34, 0.5, 0.75, 1.0], turnTo = (x, z, a, b) => Math.atan2(a - x, b - z);
const DOOR = [0, UP + 1.15, 0], NOTE = [2.40, UP + 0.575, -1.36], BEDSIDE = [2.44, UP + 0.60, -1.7], CLOCK = [0.22, UP + 0.56, -5.16], CASE = [-5.3, UP + 0.55, 4.72], BOX = [-4.2, UP + 0.46, 3.95], TICKET = [-5.3, UP + 0.45, 4.74];
const CAKE = [9.80, 1.30, 4.55], LINES = [-1.45, 1.45, -3.42], TRAIN = [-0.2, UP + 0.02, -2.45], WAGON = [5.05, 0.40, -8.12];
export const CODE = [3, 8, 5]; // the wagon that is missing, how old he was that night, how often he was measured
const NUMBERS = ['train', 'cake', 'lines', 'order']; // what has to be found. The arrow helps in this order, the player may take any
const WALK = [[1.4, -2.3, -2.6], [4.2, -2.75, -4.2], [6.6, -4.7, -4.25], [9.0, -6.75, -3.0], [11.0, -5.6, -1.35], [13.0, -3.16, -1.75]]; // round the dining table: time, x, z
const OPENING = ['This key was on his toy car.', 'It opens the scratched door.'], PUSH = ['Open the door. It is Dad.', 'It is only me. Open the door.', 'You are alone. Let me in.'];
const DEEP = -5.0; // from here on the player is in the wardrobe
// The way the boy ran that night: from his bed to his parents' bed, and back into his wardrobe. A foot about every half metre
const RUN = [[1.75, -1.75], [0.9, -1.75], [0.05, -1.1], [0.0, 0.55], [-0.5, 0.95], [-2.9, 0.85], [-4.5, 0.82], [-5.3, 1.4], [-5.55, 2.3], [-5.1, 1.2], [-4.5, 0.66], [-2.9, 0.68], [-0.5, 0.75], [0.12, 0.4], [0.15, -1.0], [0.75, -2.5], [1.3, -3.6], [1.3, -4.75]];
export const FEET = (() => { const l = []; let left = 0; for (let i = 0; i < RUN.length - 1; i++) { const [a, b] = RUN[i], [c, d] = RUN[i + 1], n = Math.hypot(c - a, d - b), t = turnTo(a, b, c, d); for (; left < n; left += 0.5) { const k = left / n, e = l.length % 2 ? 1 : -1; l.push([a + (c - a) * k + Math.cos(t) * 0.08 * e, b + (d - b) * k - Math.sin(t) * 0.08 * e, t]); } left -= n; } return l; })();
const TURNED = FEET.findIndex(f => f[0] < -5.2 && f[1] > 1.95), AHEAD = 5; // so many footprints shine at one time

// thin strokes that make a number, for the wagons: each stroke of a digit as on a pocket calculator
const DIGIT = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc' }, STROKE = { a: [0, 1, 1, 0], b: [0.5, 0.5, 0, 1], c: [0.5, -0.5, 0, 1], d: [0, -1, 1, 0], e: [-0.5, -0.5, 0, 1], f: [-0.5, 0.5, 0, 1], g: [0, 0, 1, 0] };
function wagon(q, z, n, color) { // n: 0 is the engine. It stands along z, its number looks along +x
  const w = 0.13, l = 0.22, P = (y, u) => { for (const e of [-1, 1]) q.add(new THREE.CylinderGeometry(0.035, 0.035, 0.016, 14).rotateZ(Math.PI / 2).translate(e * (w / 2 + 0.006), y, z + u), 'wood', '#2a211a'); }; for (const u of [-0.07, 0.07]) P(0.035, u); q.block(0, 0.045, z, w, 0.022, l, 'wood', '#3a2c20', 0.004); q.bar([0, 0.055, z + l / 2], [0, 0.055, z + l / 2 + 0.05], 0.006, 0.006, 'metal', '#8b7a52', 6);
  if (!n) { q.add(new THREE.CylinderGeometry(0.048, 0.048, 0.14, 16).rotateX(Math.PI / 2).translate(0, 0.118, z - 0.035), 'wood', color); q.lathe(0, 0.155, z - 0.075, [[0.016, 0], [0.016, 0.04], [0.026, 0.06], [0, 0.06]], 'wood', '#2a211a', 10).block(0, 0.067, z + 0.065, w, 0.12, 0.08, 'wood', color, 0.005).block(0, 0.187, z + 0.065, w + 0.03, 0.012, 0.1, 'wood', '#2a211a', 0.003); return; }
  q.block(0, 0.067, z, w, 0.085, l - 0.02, 'wood', color, 0.005); q.block(w / 2 + 0.001, 0.071, z, 0.003, 0.076, 0.085, 'plaster', '#d9cda8', 0); for (const k of DIGIT[n]) { const [u, v, a, b] = STROKE[k]; q.block(w / 2 + 0.004, 0.109 + v * 0.027 - (b ? 0.014 : 0.004), z - u * 0.036, 0.003, b ? 0.028 : 0.008, a ? 0.036 : 0.008, 'cloth', '#1d1712', 0); }
}
const has = (s, k) => s.clues.includes(k), quiet = s => s.round !== 'warn' && !s.hide;

export const FIVE = {
  n: 5, name: 'The Locked Room', path: FEET, target: 780, extra: { drawings: 'scratched', window: 'scratched' }, hunted: true, people: ['boy'], torch: 0.45,
  goals: { open: 'Open the child’s room with the key', note: 'Read the note on the bed', clock: 'Look at the boy’s clock', case: 'Find the father’s suitcase', music: 'Take the music box', numbers: 'Find the 3 numbers of the suitcase', code: 'Open the lock of the suitcase', ticket: 'Look into the suitcase', bring: 'Bring the ticket to the boy’s bed', feet: 'Follow the boy’s footprints', wardrobe: 'Open the wardrobe', door: 'Hold the door shut!', escape: 'Into the wardrobe!', hide: 'Hide! It is coming', still: 'Do not move', listen: 'Listen' },
  goalNow: s => s.hide ? FIVE.goals.still : s.round === 'warn' ? FIVE.goals.hide : '',
  tally: s => s.hide ? '' : s.round === 'warn' ? 'The arrow shows a place to hide' : s.step === 'numbers' ? !has(s, 'train') ? 'Train: his toys are in his room' : !has(s, 'cake') ? 'Cake: a photo of his birthday' : !has(s, 'lines') ? 'Ruler: where was he measured?' : 'Wagon 3 is missing. It carried coal' : ({ open: 'It is the scratched door upstairs', clock: 'It stands on his small desk', case: 'It is in the parents’ bedroom', music: 'It stands on the other suitcases', code: 'His paper shows the order', ticket: 'It is open', bring: 'He has to know the truth', feet: s.torch ? 'Switch the torch off. They shine in the dark' : 'They shine in the dark', wardrobe: 'The footprints end here', escape: 'The back is open' })[s.step] || '',
  guide(g) {
    const { s } = g, at = ([x, y, z], up, room, floor = UP, wait = 0) => ({ x, y: y + up, z, floor, room, wait }); if (s.round === 'warn') return at(HIDE.dining.at, 0.5, 'dining', 0);
    if (s.step === 'numbers') { if (s.idle < 12) return null; const k = NUMBERS.find(k => !has(s, k)); return k === 'train' ? at(TRAIN, 0.7, 'scratched') : k === 'cake' ? at(CAKE, 0.5, 'living', 0) : k === 'lines' ? at([-1.95, 1.45, -3.42], 0.75, 'dining', 0) : at(WAGON, 0.5, 'kitchen', 0); }
    if (s.step === 'feet') { if (s.idle < 14) return null; const f = FEET[Math.min(FEET.length - 1, s.feet + 1)]; return at([f[0], UP, f[1]], 0.5, f[1] < 0 ? 'scratched' : f[0] < -3.3 ? 'parents' : 'hall'); }
    return ({ open: () => at([0, UP + 1.25, 0.1], 1.2, 'hall'), note: () => at(NOTE, 0.4, 'scratched'), clock: () => at(CLOCK, 0.5, 'scratched'), case: () => at(CASE, 0.5, 'parents'), music: () => at(BOX, 0.5, 'parents'), code: () => at(CASE, 0.5, 'parents'), ticket: () => at(TICKET, 0.5, 'parents'), bring: () => at(BEDSIDE, 0.4, 'scratched'), wardrobe: () => at([WARDROBE[0], UP + 1.4, WARDROBE[1] + 0.3], 0.5, 'scratched'), escape: () => at([WARDROBE[0], UP + 1.4, WARDROBE[1] + 0.3], 0.5, 'scratched') })[s.step]?.() || null;
  },
  clues: {
    note: ['The child’s note', 'Dad called me that night, when my clock stopped. I opened the door. Why did he not save me?'],
    clock: ['The boy’s clock', 'It stopped at 11:10 at night. That is when the voice called him.'],
    tag: ['A luggage tag', 'It belongs to the father’s suitcase in the parents’ bedroom.'],
    case: ['The father’s suitcase', 'A lock with 3 numbers, and 3 pictures: a cake, a ruler and a train.'],
    music: ['The music box', 'While it plays, she stands still and listens. It plays for 10 seconds.'],
    train: ['The toy train', 'An engine and wagons with numbers. One wagon is not here.'],
    cake: ['The birthday photo', 'The boy sits in front of his cake. The candles burn.'],
    cakeback: ['The back of the birthday photo', 'One year before the fire.'],
    lines: ['Where he was measured', 'Each time he grew, his father drew a line. The highest line is at 2.30 metres.'],
    order: ['A paper in the wagon', 'First I play. Then I eat cake. Then Dad measures me.'],
    ticket: ['The father’s train ticket', 'He came home at 11:40 at night. Half an hour after the voice.'],
    drawings: ['His drawings', 'In every drawing the nun stands nearer to the boy. But in the oldest one she is kind and gives medicine to a child.'],
    window: ['The boarded window', 'The nails are on the inside. Somebody was afraid of what stood outside.'],
  },
  papers: {
    drawings: { kind: 'pic', lines: ['The oldest drawing. Here she has a kind face.'] },
    note: { kind: 'child', lines: ['Dad called me that night, when my clock stopped.', 'I opened the door.', 'Why did he not save me?'] },
    clock: { kind: 'pic', lines: ['It stopped when the voice called him.'] },
    tag: { kind: 'pic', head: 'Father’s suitcase', lines: ['Parents’ bedroom'] },
    case: { kind: 'pic', lines: ['Only someone who knows my son can open this.'] },
    music: { kind: 'child', seed: 7, lines: ['When it plays, she stands still and listens.', 'Count to 10. Then run!'] },
    train: { kind: 'pic', lines: ['Wagon 3 brings the coal from the kitchen.'] },
    cake: { kind: 'pic', lines: [] },
    cakeback: { kind: 'back', seed: 4, lines: ['His birthday.', 'One year before the fire.'] },
    lines: { kind: 'pic', lines: [] },
    order: { kind: 'child', seed: 12, lines: ['First I play.', 'Then I eat cake.', 'Then Dad measures me.'] },
    ticket: { kind: 'pic', head: 'Night train', date: '28 October', lines: ['Arrival: 11:40 at night'] },
  },
  start: { x: 1.5, y: UP, z: 0.95, yaw: 1.0 },

  cuts: {
    open: { secs: 9.5, frame(t, g) { const k = Math.min(1, t / 8.5), e = k * k * (3 - 2 * k); g.s.black = Math.max(0, 1 - t / 1.4); g.s.torch = true; g.s.beam = 0.6; g.camera(2.2 - 1.6 * e, UP + 1.5 + 0.015 * Math.sin(t * 5), 1.1 - 0.05 * e, Math.PI / 2 - 1.05 - 0.35 * e, -0.02, -10 * e); OPENING.forEach((x, i) => { if (g.passed(t, 1 + i * 4)) g.say(x, 'you', 3.7); }); if (g.passed(t, 3.4)) { g.sound('scratch', 0.9); g.sign('Something scratches behind the door.'); } if (g.passed(t, 7.2)) g.sound('scratch', 0.6); } },
    // the boy learns the truth, and that night is seen once more
    truth: { secs: 25, frame(t, g) {
      const s = g.s, d = g.doors.scratched, k = Math.min(1, t / 5), e = k * k * (3 - 2 * k), q = Math.max(0, Math.min(1, (t - 12.2) / 1.5)), w = q * q * (3 - 2 * q); s.torch = true; s.beam = 0.4 * (1 - w); if (g.passed(t, 0)) { s.power = LIGHT.map((v, i) => i === 8 ? 0.55 : v); s.child = null; g.hunter.sleep(); Object.assign(d, { k: 0, goal: 0 }); }
      g.camera(0.4 + 0.15 * e + 1.0 * w, UP + 1.42, -3.35 + 0.15 * e - 0.5 * w, -Math.PI / 2 - 0.42 + 0.19 * (1 - e) + (-Math.PI / 2 + 0.03) * w, -0.10 + 0.06 * w, -12 * e);
      if (g.passed(t, 1.0)) { g.flicker(); g.sound('whisper', 1); } if (g.passed(t, 1.9)) { s.child = { x: 1.88, y: UP, z: -2.72, turn: turnTo(1.88, -2.72, 0.5, -3.2), mode: 'stand' }; g.sound('dread', 0.4); } if (g.passed(t, 2.6)) g.say('Dad came at 11:40?', 'child', 2.8); if (g.passed(t, 5.8)) g.say('Yes. The voice called at 11:10. It was not Dad.', 'you', 3.6); if (g.passed(t, 9.8)) g.say('Then who called me?', 'child', 2.6);
      if (g.passed(t, 12.2)) { s.power = LIGHT.map((v, i) => i === 8 ? 0.55 : 0.3); g.sound('dead', 0.8); g.tween(s.child, { x: 0.75, z: -1.75, turn: turnTo(0.75, -1.75, 0, 0) }, 0.1); } if (g.passed(t, 13.9)) { g.say('Come here, my boy. It is Dad.', 'figure', 3.4); g.sound('whisper', 1); }
      if (g.passed(t, 15.8)) { d.goal = 1; d.rate = 0.42; g.sound('door', 1.3); s.figure = { x: 0.0, y: UP, z: 0.62, turn: Math.PI, mode: 'stand', lit: 1 }; s.power[0] = 0.5; } if (g.passed(t, 17.6)) { s.flash = 0.7; g.sound('thunder', 0.7); } if (g.passed(t, 18.2)) { g.sound(g.big ? 'sting' : 'dread', 1); g.shake(0.02, 0.6); } if (g.passed(t, 19.2)) { g.sound('dead', 1.2); g.sign('The night lamp goes out.'); s.power = LIGHT.map(() => 0); } if (t > 19.8) { s.figure = s.child = null; s.black = 1; }
      if (g.passed(t, 20.4)) g.say('It was not his face.', 'child', 2.2); if (g.passed(t, 22.7)) { g.sound('run', 0.7); g.say('I ran. Follow my feet.', 'child', 2.3); } } },
    // it is on the other side of the door
    knock: { secs: 8, frame(t, g) {
      const s = g.s, d = g.doors.scratched, q = Math.min(1, t / 0.7), e = q * q * (3 - 2 * q); s.torch = true; s.beam = 0.7; g.camera(0.9 - 0.78 * Math.min(1, t / 3), UP + 1.5, -3.6 + 2.35 * Math.min(1, t / 5), 0.3 + (Math.PI - 0.3) * e, -0.02); if (g.passed(t, 0)) { s.child = null; g.sound('knock', 1.4); d.lock = ''; if (d.k > 0.3) { d.goal = 0; d.rate = 5; } } if (g.passed(t, 0.35)) { g.sound('slam', 1.4); g.shake(0.02, 0.5); }
      if (g.passed(t, 1.6)) { s.power = LIGHT.map((v, i) => i === 0 || i === 3 ? 0.12 : i === 8 ? 0.55 : v); g.sound('board', 1.4); } if (g.passed(t, 2.4)) { g.sound('board', 1.5); g.sound('dread', 0.9); } if (g.passed(t, 3.2)) g.say('Open the door. It is Dad.', 'figure', 3.0); if (g.passed(t, 6.3)) { g.sound('board', 1.5); g.shake(0.012, 0.4); g.say('I will not open this door! You are not his father!', 'you', 1.7); } } },
    end: { secs: 15, frame(t, g) { // through the back of the wardrobe into the passage
      const s = g.s, p = g.props, k = Math.min(1, t / 6), e = k * k * (3 - 2 * k), q = Math.max(0, Math.min(1, (t - 6.4) / 0.6)), w = q * q * (3 - 2 * q); s.torch = true; s.figure = t < 3.2 ? null : s.figure; if (g.passed(t, 0)) { s.power = LIGHT.map((v, i) => i === 8 ? 0.5 : 0); Object.assign(p.wback, { x: WARDROBE[0], y: UP + 0.1, z: -7.3, tilt: -1.5 }); p.wback.show = false; p.wdoor1.turn = -1.7; p.wdoor2.turn = 1.7; g.sound('board', 1); }
      g.camera(WARDROBE[0] + 0.03 * Math.sin(t * 4) * (1 - q), UP + 1.36, -4.9 - 2.7 * e, Math.PI * w, -0.03, -6); s.beam = t < 12.4 ? 0.8 : 0; s.black = t > 12.9 ? 1 : 0; for (let i = 0; i < 4; i++) if (g.passed(t, 1 + i * 1.2)) g.sound('step', 0.9);
      if (g.big && g.passed(t, 6.2)) { s.figure = { x: 0.95, y: UP, z: -3.2, turn: turnTo(0.95, -3.2, WARDROBE[0], -7), mode: 'stand', lit: 1 }; } if (g.passed(t, 6.9)) { g.sound(g.big ? 'sting' : 'dread', 0.9); g.shake(0.012, 0.6); } if (g.passed(t, 7.7)) { g.tween(p.wdoor1, { turn: 0 }, 0.35, 'in'); g.tween(p.wdoor2, { turn: 0 }, 0.35, 'in'); g.sound('slam', 1.5); } if (t > 8.1) s.figure = null;
      if (g.passed(t, 8.6)) g.say('The doors are shut behind me! I am trapped between the walls!', 'you', 3); if (g.passed(t, 11.7)) { g.sound('whisper', 1); g.say('I am still here. Find me.', 'child', 3.1); } if (g.passed(t, 12.4)) g.sound('dead'); } },
  },

  setup(g) {
    const { s, props, doors } = g; s.power = [...LIGHT]; s.torch = true; s.room = 'hall'; Object.assign(s, { step: 'open', count: 0, round: '', roundT: 0, passed: false, feet: 0, lost: 0, rush: 0, tries: 0, risk: 0, been: {}, soon: 0.35, tune10: 0 });
    { const q = new Shape(); q.block(0, 0, 0, 0.17, 0.003, 0.22, 'plaster', '#d8cca8', 0); for (let i = 0; i < 6; i++) q.block(-0.01, 0.003, -0.075 + i * 0.028, 0.12 - (i % 3) * 0.02, 0.0012, 0.005, 'cloth', '#23355a', 0); g.item('note', q, 'scratched', { x: NOTE[0], y: NOTE[1], z: NOTE[2], turn: -1.35, show: true }); }
    DRAWINGS.forEach((d, i) => { const [x, y, z] = PLACES[i]; g.item('d' + i, sheetOf(new Shape(), d.id, 0.36, THREE.Vector3), 'scratched', { x: x + 0.012, y, z, turn: Math.PI / 2, show: true, dull: 1 }); });
    // his alarm clock. It shows ten past eleven
    { const q = new Shape(), y = 0.095, a = m => [Math.sin(m), Math.cos(m)]; q.add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 28).rotateX(Math.PI / 2).translate(0, y, 0), 'metal', '#7a3a2c'); q.add(new THREE.CircleGeometry(0.066, 28).translate(0, y, 0.0262), 'plaster', '#d9cfb2'); for (let i = 0; i < 12; i++) { const [u, v] = a(i * Math.PI / 6); q.block(u * 0.056, y + v * 0.056 - 0.004, 0.027, 0.004, 0.008, 0.001, 'cloth', '#1d1712', 0); } for (const [m, l, r] of [[(11 + 1 / 6) * Math.PI / 6, 0.032, 0.003], [Math.PI / 3, 0.048, 0.002]]) { const [u, v] = a(m); q.bar([0, y, 0.029], [u * l, y + v * l, 0.029], r, r, 'metal', '#14100d', 5); } for (const e of [-1, 1]) { q.add(new THREE.SphereGeometry(0.03, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-e * 0.6).translate(e * 0.045, y + 0.075, 0), 'metal', '#9a7f45'); q.bar([e * 0.03, 0.03, 0], [e * 0.05, 0, 0], 0.007, 0.005, 'metal', '#9a7f45', 6); } g.item('clock', q, 'scratched', { x: CLOCK[0], y: CLOCK[1], z: CLOCK[2], turn: 0.25, show: true }); }
    // the music box, the photo, the train and its third wagon in the coal bucket, the ticket
    { const q = new Shape(); q.block(0, 0, 0, 0.19, 0.09, 0.14, 'wood', '#5a2f22', 0.006).block(0, 0.09, 0, 0.2, 0.014, 0.15, 'wood', '#6d3b29', 0.004).block(0, 0.03, 0.071, 0.13, 0.034, 0.003, 'metal', '#a88a4a', 0); q.bar([0.095, 0.05, 0], [0.13, 0.05, 0], 0.005, 0.005, 'metal', '#a88a4a', 6).bar([0.13, 0.05, 0], [0.13, 0.09, 0], 0.005, 0.005, 'metal', '#a88a4a', 6).ball(0.138, 0.092, 0, 0.011, 'wood', '#2a211a'); q.lathe(0, 0.104, 0, [[0.03, 0], [0.012, 0.03], [0.02, 0.05], [0.008, 0.068], [0.012, 0.08], [0, 0.092]], 'marble', '#cfc2a4', 12); g.item('box', q, 'parents', { x: BOX[0], y: BOX[1], z: BOX[2], turn: 1.7 }); }
    { const q = new Shape(); q.at(0, 0, 0, 0, -0.16).block(0, 0, 0, 0.30, 0.23, 0.014, 'wood', '#3b2618', 0.004).block(0, 0.018, 0.008, 0.262, 0.194, 0.003, 'plaster', '#b9a982', 0).block(0, 0.03, 0.0105, 0.2, 0.045, 0.002, 'cloth', '#6b5940', 0).block(0, 0.075, 0.0115, 0.1, 0.035, 0.002, 'plaster', '#e2d8bc', 0).ball(-0.0, 0.165, 0.0105, 0.021, 'plaster', '#8b7858', 1, 10); for (let i = 0; i < 7; i++) q.block(-0.036 + i * 0.012, 0.11, 0.0125, 0.003, 0.017, 0.002, 'plaster', '#f1e9d0', 0); g.item('cake', q.home(), 'living', { x: CAKE[0], y: CAKE[1], z: CAKE[2], turn: -Math.PI / 2, show: true }); }
    { const q = new Shape(); wagon(q, -0.60, 0, '#7a3a2c'); wagon(q, -0.30, 1, '#3c5a7a'); wagon(q, -0.02, 2, '#4a6644'); wagon(q, 0.56, 4, '#8c7434'); for (const e of [-1, 1]) q.block(e * 0.052, 0, 0, 0.008, 0.008, 1.7, 'metal', '#6d6355', 0.001); for (let i = 0; i < 15; i++) q.block(0, -0.004, -0.8 + i * 0.114, 0.17, 0.006, 0.026, 'wood', '#3a2c20', 0.001); g.item('train', q, 'scratched', { x: TRAIN[0], y: TRAIN[1], z: TRAIN[2], show: true }); }
    { const q = new Shape(); q.lathe(0, 0, 0, [[0, 0], [0.13, 0], [0.18, 0.3], [0.19, 0.3], [0.17, 0.26], [0, 0.26]], 'metal', '#34312c', 20); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + 0.12 * Math.sqrt(i / 26); q.ball(Math.cos(a) * r, 0.275 + 0.012 * (i % 3), Math.sin(a) * r, 0.03, 'char', '#14110f', 0.8, 6); } q.tube([[-0.185, 0.28, 0], [-0.15, 0.42, 0], [0, 0.48, 0], [0.15, 0.42, 0], [0.185, 0.28, 0]], 0.006, 'metal', '#5a544a', 6, 14); g.item('coal', q, 'kitchen', { x: WAGON[0], y: 0, z: WAGON[2], turn: 0.4, show: true, dull: 1 }); }
    { const q = new Shape(); wagon(q, 0, 3, '#7a3a2c'); g.item('wagon', q, 'kitchen', { x: WAGON[0], y: 0.28, z: WAGON[2], turn: -1.2, tilt: 0.15, show: true }); }
    { const q = new Shape(); q.block(0, 0, 0, 0.17, 0.004, 0.09, 'plaster', '#d6c596', 0).block(-0.05, 0.004, 0, 0.002, 0.001, 0.09, 'cloth', '#6b4a2a', 0).block(0.02, 0.004, -0.02, 0.09, 0.001, 0.01, 'cloth', '#7b2414', 0).block(0.02, 0.004, 0.012, 0.1, 0.001, 0.006, 'cloth', '#2a2119', 0); g.item('ticket', q, 'parents', { x: TICKET[0], y: TICKET[1], z: TICKET[2], turn: 2.9 }); }
    // the boy's bare feet. They shine, but only without the torch
    for (let i = 0; i < AHEAD; i++) for (const e of [0, 1]) { const q = new Shape(), w = e ? 1 : -1, c = '#bfe6ff'; for (const [u, v, r, l] of [[0, 0.045, 0.030, 0.038], [0.004 * w, -0.045, 0.024, 0.030], [0.01 * w, 0, 0.017, 0.045]]) q.add(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2).scale(r, 1, l).translate(u, 0.004, v), 'marble', c); for (let k = 0; k < 5; k++) q.add(new THREE.CircleGeometry(0.0085 - k * 0.0008, 10).rotateX(-Math.PI / 2).translate((-0.024 + k * 0.012) * -w, 0.004, 0.092 - k * k * 0.0016), 'marble', c); for (const room of ['scratched', 'hall', 'parents']) g.item(`foot${i}${e}${room}`, q, room, { dull: 1, red: 'glow' }); }
    BATTERIES.concat([['parents', -8.0, UP + 0.66, 1.92], ['study', -4.35, UP + 0.848, -3.52]]).forEach(([room, x, y, z], i) => { const q = new Shape(); q.lathe(0, -0.05, 0, [[0, 0], [0.026, 0], [0.026, 0.075], [0.025, 0.08]], 'metal', '#2d3a30', 12).lathe(0, 0.03, 0, [[0.026, 0], [0.026, 0.012], [0.010, 0.014], [0.009, 0.022], [0, 0.022]], 'metal', '#b08a45', 12); g.item('battery' + i, q, room, { x, y, z, show: true }); });
    Object.assign(props.trunk, { show: true }); Object.assign(props.trunklid, { show: true, tilt: 0 });
    for (const k of ['main1', 'main-1']) doors[k].lock = 'shut'; Object.assign(doors.burnt, { goal: 0, k: 0, lock: 'It is stuck. Behind it the floor is gone.' }); doors.mirror.lock = 'Locked.'; doors.end.lock = 'Locked. Cold air comes through the gap.'; doors.scratched.lock = 'Locked. The key fits.';
    for (const k of ['study', 'parents', 'dining', 'living', 'kitchen']) { doors[k].lock = ''; doors[k].goal = doors[k].k = k === 'dining' || k === 'kitchen' ? 1 : 0; }
    props.letter.show = false; props.lever.tilt = 2.3; props.note.show = false; props.windkey.show = props.clockdoor.show = true; props.clockdoor.turn = -2; props.safedoor.turn = -1.95; Object.assign(props.chair, { x: 6.0, z: 6.35, turn: 2.2, solid: null }); g.hunter.start();
  },


  things(g) {
    const { s } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o }), any = (...l) => l.includes(s.step) && quiet(s);
    T('unlock', 'hall', () => DOOR, 'Open the child’s room', () => this.unlock(g), { when: () => s.step === 'open', first: 1, far: 2.3 });
    T('note', 'scratched', () => NOTE, 'Read the note', () => { g.clue('note', () => g.goal('clock')); }, { when: () => s.step === 'note', first: 1, far: 2.3 });
    T('clock', 'scratched', () => [CLOCK[0], CLOCK[1] + 0.1, CLOCK[2]], 'Look at the clock', () => this.clock(g), { when: () => any('clock'), first: 1, far: 2.3 });
    T('case', 'parents', () => CASE, 'Look at the suitcase', () => g.clue('case', () => { s.items.box.show = true; g.goal('music'); }), { when: () => any('case'), again: ['case', 'tag'], first: 1, far: 2.3 });
    T('music', 'parents', () => [BOX[0], BOX[1] + 0.08, BOX[2]], 'Take the music box', () => this.box(g), { when: () => any('music'), again: [], first: 1, far: 2.3 });
    T('lock', 'parents', () => CASE, 'Open the lock', () => g.panel('case'), { when: () => any('numbers', 'code'), first: 1, far: 2.3 });
    T('train', 'scratched', () => [TRAIN[0], UP + 0.12, TRAIN[2]], 'Look at the train', () => g.clue('train', () => this.found(g)), { when: () => any('numbers') && !has(s, 'train'), again: ['train', 'order'], first: 1, far: 2.4 });
    T('cake', 'living', () => [CAKE[0], CAKE[1] + 0.12, CAKE[2]], 'Look at the photo', () => g.clue('cake', () => g.after(0.3, () => g.clue('cakeback', () => this.found(g)))), { when: () => any('numbers') && !has(s, 'cake'), again: ['cake', 'cakeback'], first: 1, far: 2.4 });
    T('lines', 'dining', () => LINES, 'Look at the lines', () => g.clue('lines', () => this.found(g)), { when: () => any('numbers') && !has(s, 'lines') && s.passed, first: 1, far: 2.2 });
    T('wagon', 'kitchen', () => WAGON, 'Take the wagon', () => { s.items.wagon.show = false; g.sound('take'); g.clue('order', () => this.found(g)); }, { when: () => any('numbers') && !has(s, 'order'), first: 1, far: 2.4 });
    T('ticket', 'parents', () => TICKET, 'Take the train ticket', () => this.ticket(g), { when: () => any('ticket') && s.items.ticket.show, first: 1, far: 2.3 });
    T('bring', 'scratched', () => BEDSIDE, 'Put the ticket on the bed', () => this.bring(g), { when: () => any('bring'), first: 1, far: 2.4 });
    T('hide', 'dining', () => HIDE.dining.at, HIDE.dining.label, () => this.goIn(g), { when: () => s.round === 'warn', first: 1, far: 2.4 });
    T('wardrobe', 'scratched', () => [WARDROBE[0], UP + 1.1, WARDROBE[1] + 0.3], 'Open the wardrobe', () => this.wardrobe(g), { when: () => s.step === 'wardrobe' && !s.wide, first: 1, far: 2.3 });
    T('drawings', 'scratched', () => PLACES[2], 'Look at the drawings', () => g.clue('drawings'), { when: () => !has(s, 'drawings') && quiet(s) && !['note', 'wardrobe', 'escape', 'listen'].includes(s.step), far: 2.4 });
    T('window', 'scratched', () => [2.5, UP + 1.45, -5.5], 'Look at the window', () => g.clue('window'), { when: () => !has(s, 'window') && quiet(s) && !['wardrobe', 'escape', 'listen'].includes(s.step), far: 3.0 });
    for (let i = 0; i < 6; i++) T('battery' + i, i < 4 ? BATTERIES[i][0] : i === 4 ? 'parents' : 'study', () => { const b = s.items['battery' + i]; return [b.x, b.y, b.z]; }, 'Take the battery', () => { s.items['battery' + i].show = false; g.sound('take'); g.battery(); }, { when: () => s.items['battery' + i].show, first: 1 });
    return L;
  },

  unlock(g) { const { doors } = g, d = doors.scratched; d.lock = ''; d.goal = 1; d.rate = 0.5; g.hunter.map(); g.sound('fuse'); g.sound('door', 1.2); g.goal('note'); g.say('His room. The night lamp still burns.', 'you', 3.6); },
  clock(g) { const { doors } = g; g.clue('clock', () => g.after(0.4, () => g.clue('tag', () => { g.goal('case'); doors.parents.goal = 1; g.after(0.6, () => g.say('A tag lay behind the clock. His father’s suitcase!', 'you', 3.6)); }))); },
  box(g) { const { s } = g; s.items.box.show = false; g.sound('take'); g.clue('music', () => { s.music = 0; s.musicWait = 0; s.hasMusic = 1; g.goal('numbers'); g.after(0.5, () => g.say('A cake, a ruler and a train. Three pictures, three numbers.', 'you', 4)); }); },
  // one of the four finds. With all of them the lock can be opened
  found(g) { const { s } = g; s.count = NUMBERS.filter(k => has(s, k)).length; if (s.count < NUMBERS.length) { g.progress(); return; } g.goal('code'); g.after(0.6, () => g.say('Now I know the numbers, and their order.', 'you', 3.4)); },
  tryCode(g, l) { // called by the page with the three wheels
    const { s } = g; if (l.join() === CODE.join()) { this.opened(g); return true; } s.tries++; s.last = [...l]; g.sound('locked', 1.4); g.sound('knock', 1.2); if (!s.risk && !s.hunt) { s.risk = 26; s.came = 1; g.hunter.wake(2.4); } return false;
  },
  // what the notebook and the lock say after three wrong tries: a question, never the answer
  hintOf(s) { if (s.tries < 3) return ''; const l = s.last, k = [...l].sort().join(), right = [...CODE].sort().join(); return k === right ? 'These are the right numbers. Which comes first?' : !has(s, 'cakeback') || l.includes(7) ? 'Seven candles. But how old was he one year later?' : !has(s, 'lines') || l.includes(6) ? 'Is every line on the wall from the boy?' : 'Which wagon of the train is missing?'; },
  opened(g) { const { s, props } = g; g.hunter.sleep(); s.risk = 0; g.goal('ticket'); g.sound('fuse'); g.tween(props.trunklid, { tilt: -1.75 }, 1.3); g.after(0.3, () => g.sound('door', 0.8)); s.items.ticket.show = true; g.after(0.7, () => g.say('It is open! A train ticket.', 'you', 3)); },
  ticket(g) { const { s } = g; s.items.ticket.show = false; g.clue('ticket', () => { g.goal('bring'); g.after(0.5, () => g.say('The voice called him at 11:10, but his father came home at 11:40!', 'you', 4)); g.after(5, () => g.say('It was not Dad. The boy has to know.', 'you', 3.6)); }); },
  bring(g) { const { s } = g; s.quiet = 1; Object.assign(s.items.ticket, { show: true, dull: 1 }); g.put('ticket', 'scratched', { x: BEDSIDE[0], y: UP + 0.59, z: BEDSIDE[2], turn: 0.4 }); g.sound('paper', 0.7); g.goal('listen'); g.after(1.2, () => g.show('truth', () => { s.figure = s.child = null; s.power = LIGHT.map(() => 0); s.black = 0; Object.assign(s, { x: 1.55, z: -2.95, yaw: 2.35, pitch: -0.5, torch: false, quiet: 0, dead: 0, fear: Math.min(s.fear, 0.25) }); g.doors.scratched.goal = g.doors.scratched.k = g.doors.parents.goal = g.doors.parents.k = 1; g.goal('feet'); g.after(0.8, () => g.say('These are his footprints, and they shine in the dark!', 'you', 3.6)); })); },
  wardrobe(g) { const { s, props } = g; s.wide = 1; s.quiet = 1; g.goal('listen'); g.hunter.sleep(); s.risk = 0; g.sound('door', 1.1); g.tween(props.wdoor1, { turn: -1.9 }, 1.2); g.tween(props.wdoor2, { turn: 1.9 }, 1.2); g.after(1, () => g.say('He ran in here. And then? There is only the back wall.', 'you', 3.4)); g.after(4.6, () => g.show('knock', () => this.hold(g))); },

  met(g, h, d) { const { s } = g; if (g.gap(9)) { s.lastScare = s.t; g.sound(d < 3.5 && g.big ? 'sting' : 'dread', 0.9); if (d < 3.5) g.shake(0.012, 0.5); } g.teach('still', 'She does not move while I look at her. I must not look away!', 'you', 3); },
  // ---- He walks through the rooms where the numbers are, and comes when the lock clicks ----
  struck(g) { g.s.risk = Math.max(g.s.risk || 0, 30); },
  danger(g, dt) {
    const { s } = g; if (s.step === 'numbers' && ['living', 'kitchen'].includes(s.room) && !s.been[s.room] && !s.risk) { s.been[s.room] = 1; s.risk = 55; g.hunter.wake(2.2); g.sound('board', 1.4, s.x + 3, s.z); g.after(0.7, () => { if (!s.line) g.say(s.done.told ? 'She is here again.' : 'She is here. The music box!', 'you', 3); s.done.told = true; }); }
    if (s.risk > 0 && (s.risk -= dt) <= 0) { const h = s.hunt; if (h && !(h.gone > 0) && (h.look || h.near < 3)) s.risk = 0.5; else { s.risk = 0; g.hunter.sleep(); } }
    g.hunter.roam(dt, s.step === 'numbers' && !s.risk && !s.round); // between her visits she shows herself for a moment
  },

  // ---- The dining room: steps come nearer, and the figure walks round the table ----
  dining(g, dt) {
    const { s } = g; if (s.step !== 'numbers' || s.passed || s.hide) return; if (!s.round) { if (s.room === 'dining') { s.round = 'warn'; s.roundT = 12; s.stepT = 0; s.risk = 0; g.hunter.sleep(); g.sound('dread', 0.9); g.teach('rounds', 'Those are heavy steps. She is walking through the house, I must hide!', 'you', 3.4); g.sign('Heavy steps come nearer.', -1.0, -2.5); g.progress(); } return; }
    if (s.round === 'warn') { s.roundT -= dt; if ((s.stepT -= dt) <= 0) { s.stepT = 1; g.sound('board', 1.5, 0, -2.5 - s.roundT * 0.5); } if (s.roundT <= 0) { s.round = 'here'; s.roundT = 40; g.hunter.wake(9); Object.assign(s.hunt, { x: 0, y: 0, z: -2.5, gone: 0, hold: 0, met: 1 }); g.progress(); } return; }
    const h = s.hunt; if (s.round === 'here' && (!h || h.gone > 0 || (s.roundT -= dt) <= 0)) this.over(g);
  },
  over(g) { const { s } = g; g.hunter.sleep(); s.round = ''; s.passed = true; g.say('She is gone. Now I can look at the wall.', 'you', 3.4); g.progress(); },
  goIn(g) { const { s, doors } = g, q = HIDE.dining; g.hunter.sleep(); s.round = 'hidden'; [s.x, s.z] = q.out; s.torch = false; const [x, y, z, yaw, pitch] = q.cam; s.yaw = yaw; s.pitch = pitch; s.hide = { t: 0, x, y, z, yaw, q }; doors.dining.goal = 1; g.sound('door_close', 1); s.black = 1; g.tween(s, { black: 0 }, 0.8); g.teach('cupboard'); g.progress(); },
  hiding(g, t) {
    const { s } = g, h = s.hide, at = a => t >= a && (h.last ?? -1) < a; s.torch = false; s.power[4] = 0.75 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3);
    if (at(0.8)) { s.seeker = { x: -0.6, y: 0, z: -2.5, turn: -Math.PI / 2, mode: 'walk', speed: 0.85, lit: 1 }; g.sound('dread', 1); g.sign('Slow steps come nearer.', -1, -2.5); } const f = s.seeker;
    WALK.forEach(([a, x, z], i) => { if (at(a)) { const l = (WALK[i + 1] ? WALK[i + 1][0] : 15) - a; f.mode = 'walk'; f.speed = 0.85; f.turn = turnTo(f.x, f.z, x, z); g.tween(f, { x, z }, l); } }); if (at(15)) { f.mode = 'stand'; f.speed = 0; g.tween(f, { turn: turnTo(f.x, f.z, h.x, h.z) }, 0.7); g.sound('breath', 1.5); g.sound('heart', 1.4); } if (at(16)) g.sound('heart', 1.4); if (at(16.8)) g.sound('heart', 1.4); if (at(17.6)) { f.mode = 'walk'; f.speed = 0.85; f.turn = turnTo(f.x, f.z, -1.6, -2.5); g.tween(f, { x: -1.6, z: -2.5 }, 1.6); } if (at(19.2)) { f.turn = Math.PI / 2; g.tween(f, { x: 0.4 }, 1.6); } if (at(20.8)) { s.seeker = null; g.sound('board', 0.7, 0, -2.5); }
    for (let a = 1.6; a < 20; a += 0.9) if (at(a) && !(a > 14.8 && a < 17.6) && s.seeker) g.sound('board', 1.1, s.seeker.x, s.seeker.z); s.figure = s.seeker ? { ...s.seeker } : null; h.last = t;
    if (t > 21.6) { s.figure = s.seeker = null; s.hide = null; s.power = [...LIGHT]; s.torch = true; s.fear = Math.min(s.fear, 0.3); s.pitch = 0; g.sound('door', 0.7); this.over(g); }
  },

  // ---- The footprints: they shine only while the torch is off, and go on as the player follows ----
  follow(g) {
    const { s } = g; if (s.step !== 'feet' && !s.shone) return; const on = s.step === 'feet' && !s.torch; s.askTorch = 0; if (s.step === 'feet') { s.shone = 1; s.fear = Math.min(s.fear, 0.62); while (s.feet < FEET.length && Math.hypot(s.x - FEET[s.feet][0], s.z - FEET[s.feet][1]) < (s.torch ? 0 : 1.25)) { s.feet++; g.progress(); if (s.feet % 3 === 0) g.sound('drip', 0.5, s.x, s.z); } }
    for (let i = 0; i < AHEAD; i++) for (const e of [0, 1]) for (const room of ['scratched', 'hall', 'parents']) s.items[`foot${i}${e}${room}`].show = false;
    if (on) for (let k = Math.max(0, s.feet - 2); k < Math.min(FEET.length, s.feet + 4); k++) { const [x, z, t] = FEET[k], i = (k >> 1) % AHEAD, room = z < 0 ? 'scratched' : x < -3.3 ? 'parents' : 'hall'; Object.assign(s.items[`foot${i}${k % 2}${room}`], { x, y: UP + 0.014, z, turn: t, show: true }); }
    if (s.step !== 'feet') return; if (s.feet > TURNED && g.once('turned')) { g.say('He ran to his parents’ bed. Nobody was there.', 'you', 3.4); s.soon = 1; g.hunter.wake(6); s.risk = 999; } if (s.feet >= FEET.length) { s.risk = 0; g.hunter.sleep(); s.power = LIGHT.map((v, i) => i === 8 ? 0.45 : v * 0.3); g.sound('lamp'); g.goal('wardrobe'); s.torch = true; }
  },

  // ---- Hold the door. Three pushes, each one stronger ----
  hold(g) { const { s, props, doors } = g, soft = (g.tune.easy ? 0.72 : 1) * 0.86 ** Math.min(4, s.lost); g.hunter.sleep(); s.figure = s.child = null; props.wback.show = true; props.wclothes.show = true; Object.assign(props.wback, { x: WARDROBE[0], y: UP + 0.1, z: WARDROBE[1] - 0.265, tilt: 0 }); Object.assign(doors.scratched, { k: 0, goal: 0, lock: '' }); s.power = LIGHT.map((v, i) => i === 0 || i === 3 ? 0.14 : i === 8 ? 0.55 : v); Object.assign(s, { x: 0.6, y: UP, z: -1.15, yaw: 2.9, pitch: 0.04, vx: 0, vz: 0, stuck: 0, quiet: 1, torch: true, rush: 0, fear: Math.min(s.fear, 0.4), brace: { n: 0, k: 0.12, t: 0, on: 0, wait: 0.9, secs: 4.6, force: 0.25 * soft, soft } }); g.goal('door'); g.progress(); },
  bracing(g, dt) {
    const { s, doors } = g, b = s.brace, d = doors.scratched, k = b.k * 0.4 + (b.wait > 0 ? 0 : 0.006 * Math.sin(b.t * 37)); d.goal = d.k = Math.max(0, k); s.idle = 0; if (b.hit > 0) b.hit -= dt; s.reach = { at: [0.16, UP + 1.2, -0.2], t: 0.27 + (b.hit > 0 ? 0.03 : 0), time: 0.6, push: 1, held: 1, act: () => {} }; if ((b.creak = (b.creak || 0) - dt) <= 0 && !(b.wait > 0)) { b.creak = 0.7; g.sound('board', 1.2 + b.k * 0.5); g.shake(0.004 + b.k * 0.01, 0.2); }
    if (b.wait <= 0 && !b.begun) { b.begun = 1; g.sound('slam', 1.1); g.shake(0.018, 0.4); b.k = Math.max(b.k, 0.26); } s.figure = b.k > 0.03 ? { x: 0.24, y: UP, z: 0.42, turn: Math.PI - 0.22, mode: 'stand', lit: 1 } : null;
  },
  kept(g) {
    const { s } = g, b = s.brace; b.n++; g.sound('slam', 0.8); if (b.n < 3) { Object.assign(b, { on: 0, begun: 0, wait: 2.5, secs: 4.6 + b.n * 0.5, force: (0.25 + b.n * 0.05) * b.soft }); g.say(PUSH[b.n], 'figure', 2.4); g.sound('whisper', 0.8); return; }
    s.brace = null; s.reach = null; s.figure = null; g.doors.scratched.k = g.doors.scratched.goal = 0; g.goal('listen'); g.say('It stopped...', 'you', 1.8); g.after(2.0, () => { const p = g.props; g.sound('crack', 1.5); g.shake(0.02, 0.5); g.sign('Wood breaks in the wardrobe.', WARDROBE[0], WARDROBE[1]); p.wclothes.show = false; p.wdoor1.turn = -1.9; p.wdoor2.turn = 1.9; g.tween(p.wback, { tilt: -1.5, z: WARDROBE[1] - 0.3 }, 0.8, 'in'); g.after(0.75, () => g.sound('slam', 0.9, ...WARDROBE)); s.quiet = 0; g.goal('escape'); s.rush = 4.5; });
  },
  broken(g) { this.retry(g, 'open'); },
  // it got in, or it touched the player on the way to the wardrobe: again from the first push
  retry(g, why) {
    const { s } = g; if (s.stuck) return true; if (why !== 'open' && s.step !== 'escape') return false; s.stuck = 1; s.lost++; s.grabs++; s.near = null; s.reach = null; s.brace = null; const h = s.hunt; if (h) { s.yaw = Math.atan2(-(h.x - s.x), -(h.z - s.z)); s.pitch = 0.3; if (s.figure) s.figure.lit = 1; } else { g.doors.scratched.goal = g.doors.scratched.k = 1; s.figure = { x: 0.1, y: UP, z: -0.12, turn: Math.PI, mode: 'stand', lit: 1 }; s.pitch = 0.3; } g.sound(g.big ? 'sting' : 'dread', 1.2); g.shake(0.03, 0.5); g.tween(s, { black: 1 }, 1.0);
    g.after(1.9, () => { this.hold(g); g.tween(s, { black: 0 }, 0.5); g.say('Again! I must press faster.', 'you', 2.4); }); return true;
  },
  escape(g, dt) {
    const { s, doors } = g; if (s.step !== 'escape' || s.stuck) return; if (s.z < DEEP + 0.95 && Math.abs(s.x - WARDROBE[0]) < 0.62) { g.hunter.sleep(); s.rush = 0; g.goal('listen'); s.quiet = 1; g.finish(); return; }
    if (s.rush > 0 && (s.rush -= dt) <= 0) { doors.scratched.goal = 1; doors.scratched.rate = 4; g.sound('slam', 1.5); g.shake(0.03, 0.6); g.sign('The door breaks open.', 0, -0.2); g.hunter.wake(9); Object.assign(s.hunt, { x: 0.05, y: UP, z: 0.3, gone: 0, hold: 0.5, met: 1 }); s.rage = 1.15; }
  },

  events(g, dt) {
    const { s, props } = g; this.danger(g, dt); this.dining(g, dt); this.follow(g); this.escape(g, dt); { const h = props.dollhead; if (s.room !== 'living' || !g.sees(h.x, h.y, h.z, 0.5)) h.turn = Math.atan2(s.x - h.x, s.z - h.z); }
    { const h = props.horse; if (s.room === 'scratched' && s.step === 'bring' && g.once('horse')) { s.rock = 6; g.sound('squeak', 0.6, h.x, h.z); g.sign('The rocking horse moves.', h.x, h.z); g.flicker(); } if (s.rock > 0) { s.rock -= dt; h.roll = 0.13 * Math.min(1, s.rock / 4) * Math.sin(s.t * 4.2); if (s.rock <= 0) h.roll = 0; } }
    if (s.step === 'numbers' && s.room === 'hallway' && !s.passed && g.once('chairs')) { g.sound('drawer', 1, -4.5, -2.7); g.sign('A chair moves in the dining room.', -4.5, -2.7); }
  },

  notes: s => [['The clock: when did the voice call?', s.clues.includes('clock')], ['The suitcase: what is inside?', s.clues.includes('ticket')], ['Picture 1, cake: how old was he that night?', s.clues.includes('cakeback')], ['Picture 2, ruler: how often was he measured?', s.clues.includes('lines')], ['Picture 3, train: which wagon is missing?', s.clues.includes('train')], ['The order of the numbers', s.clues.includes('order')]],
  help(g) { const { s } = g, i = s.step === 'numbers' ? NUMBERS.find(k => !has(s, k)) : ''; return i === 'train' ? [TRAIN[0], TRAIN[2], 'scratched', 'The toy train stands on the floor of his room.'] : i === 'cake' ? [CAKE[0], CAKE[2], 'living', 'The birthday photo stands over the fireplace.'] : i === 'lines' ? [LINES[0], LINES[2], 'dining', 'He was measured beside the door of the dining room.'] : i === 'order' ? [WAGON[0], WAGON[2], 'kitchen', 'The coal bucket stands beside the kitchen stove.'] : null; },
};

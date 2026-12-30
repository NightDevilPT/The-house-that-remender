// Chapter 4: The Night of the Fire. The recorder switches on by itself, says one sentence and stops: the batteries are dead. With two
// new batteries tape 1 plays, and ends in the middle: it is only the first half. Its label says where tape 2 is: in the store room,
// behind a passage full of smoke. Tape 2 has the ending. The child's toy car brings the key. Then the floor breaks: run!
import { Shape } from '../kit.js';
import { mayGrab } from '../powers.js';
import { weak, PLANKS, RUN, CELLS, DUMMIES, CLOSER, FOURTH, AIR, TAPE2, NEST } from '../burnt.js';

const UP = 3.5, REC = [3.77, UP + 0.99, 2.85], BOX = [7.35, UP + 0.2, 3.25], COAT = [3.55, UP + 1.3, -3.4], SMOKEDOOR = [7.1, -5.5];
const DRIVE = [[4.6, 3.1], [4.55, 4.28], [3.92, 4.4], [3.9, 6.45], [5.4, 6.75], [7.4, 7.2], [8.95, 7.35]]; // the way of the toy car over the light boards
const OPENING = ['The key from the safe is black from smoke.', 'It belongs to this door.'];
const LIGHT = [0.34, 0.2, 0, 0.75, 0, 0, 0.25, 0];
const TAPE = ['Dad? She’s standing outside again.', 'She speaks like you, Dad. But she is not...', '... not you! Her face is burnt.', 'Nobody hears her own voice. So she learns to speak like you.', 'Please do not open my door. That is not Dad!']; // tape 1: the first two, tape 2: the rest
const CELL = i => `cell${i}`, inBurnt = s => s.room === 'burnt' || s.room === 'sewing', away = s => ['smoke', 'store'].includes(s.room);

export const FOUR = {
  n: 4, name: 'The Night of the Fire', target: 660, extra: { photos: 'burnt', coat: 'sewing', corner: 'store' }, hunted: true, people: ['boy'], torch: 0.24, // torch: the light lasts four times as long, there are no torch batteries here
  goals: { open: 'Open the burnt door with the key', go: 'Follow the voice', cells: 'Find 2 batteries for the recorder: {n} of 2', put: 'Put the batteries into the recorder', tape2: 'Find tape 2 in the store room', play: 'Put tape 2 into the recorder', key: 'Take the key from the toy car', run: 'Run to the door!', listen: 'Listen' },
  goalNow: s => s.step === 'go' && s.voice === 2 ? 'Read the note beside the recorder' : '',
  tally: s => ({ open: 'It is at the end of the landing', go: s.voice === 2 ? '' : 'It came from the chest of drawers', cells: 'Walk on the light boards', tape2: s.room === 'smoke' ? 'Breathe at the broken windows' : 'The first half is over. The ending is on tape 2', play: s.room === 'smoke' ? 'Breathe at the broken windows' : 'Now I can hear the ending', key: s.carT === 2 ? 'It opens his room' : 'Follow the toy car', run: 'The boards fall behind you' })[s.step] || '',
  guide(g) {
    const { s } = g, at = (p, up, room, wait) => ({ x: p[0], y: p[1] + up, z: p[2], floor: UP, room, wait });
    if (s.step === 'open') return { x: 3.2, y: UP + 2.4, z: 0.8, floor: UP, room: 'hall' }; if (['go', 'put', 'play'].includes(s.step)) return at(REC, 0.35, 'burnt'); if (s.step === 'tape2') return at(TAPE2, 0.35, 'store');
    if (s.step === 'key') return at([g.props.car.x, UP, g.props.car.z], 0.5, 'burnt'); if (s.step === 'run') return { x: 1.7, y: UP + 1.3, z: 0.8, floor: UP, room: 'hall' };
    if (s.step === 'cells') return s.items.cell0.show ? at(CELLS[0], 0.35, 'burnt', 14) : at(CELLS[1], 0.35, 'sewing', 14); return null;
  },
  clues: {
    note: ['The child’s note', 'We found a box under the tree, and I opened it. It is all my fault. Please listen to the end.'],
    news: ['The burnt newspaper', 'The fire began upstairs. Neighbours heard a man call the boy. But his father was not at home.'],
    photos: ['The burnt photos', 'In every photo one place is burnt out. It is always the place behind the child.'],
    coat: ['A small coat', 'His mother never finished it. One sleeve is missing.'],
    label: ['The label of tape 1', 'Tape 1 of 2. I hid tape 2 in the store room, so she can’t find it.'],
    corner: ['The corner in the store room', 'A blanket, a cup and a candle. He hid here, night after night.'],
    tape: ['Both tapes', 'She stood outside the door and learned to speak like the father. The child knew it.'],
  },
  papers: {
    label: { kind: 'tape', head: 'Tape 1 of 2', lines: ['I hid tape 2 in the store room, so she can’t find it.'] },
    note: { kind: 'child', seed: 9, lines: ['We found a box under the tree. I opened it.', 'It is all my fault.', 'Please listen to the end. Then I will give you my key.'] },
    news: { kind: 'news', seed: 5, date: '29 October', name: 'The Evening Post', price: 'Price 2 pence', head: 'Boy dies in a fire at the old villa', under: 'The villa on the night of the fire', lines: ['A boy of eight died in the fire. The police say that it began in the kitchen.', 'But the firemen say: it began upstairs, at the door of the boy’s room.', 'Neighbours heard a man call his name. The father was not at home.', 'The parents left the country the same week.'] },
  },
  start: { x: 0.9, y: UP, z: 0.85, yaw: -Math.PI / 2 },

  cuts: {
    open: { secs: 9, frame(t, g) { const s = g.s, k = Math.min(1, t / 8), e = k * k * (3 - 2 * k); s.black = Math.max(0, 1 - t / 1.6); g.camera(-1.6 + 2.5 * e, UP + 1.5 + 0.018 * Math.sin(t * 5), 0.85, -Math.PI / 2 + 0.25 * (1 - e), -0.03, -10 * e); OPENING.forEach((x, i) => { if (g.passed(t, 1 + i * 3.8)) g.say(x, 'you', 3.5); }); for (let i = 0; i < 6; i++) if (g.passed(t, 1.2 + i * 1.1)) g.sound(i % 3 ? 'step' : 'board', 0.8); if (g.passed(t, 6.2)) { g.sound('board', 1.3, 6, 2); g.sign('Something moves behind the burnt door.'); } } },
    // tape 1 plays, and ends in the middle of a sentence. The red light stays on: the batteries are good. The tape comes out
    tape1: { secs: 21, quiet: t => t < 15.5 ? 1.7 : 1, frame(t, g) {
      const s = g.s, k = Math.min(1, t / 16), e = k * k * (3 - 2 * k), it = s.items.tape1; s.torch = true; s.beam = 0.34; g.camera(4.5 - 0.28 * e, UP + 1.36 - 0.1 * e, 2.95 - 0.06 * e, Math.PI / 2, -0.42 - 0.06 * e, -10 - 12 * e); if (g.passed(t, 0)) { g.sound('click'); s.items.led.show = true; s.items.led.dull = 0; } if (g.passed(t, 0.3)) g.sound('tape', 1);
      if (g.passed(t, 0.4)) g.voice('c4-02', 'tape'); [[3.0, 5.4], [10.6, 4.6]].forEach(([a, b], i) => { if (g.passed(t, a)) { g.say(TAPE[i], 'child', b); g.sound('whisper', 0.55); } }); if (g.passed(t, 15.6)) { g.sound('click', 1.5); g.sound('drawer', 0.7); g.sign('Click. The tape is finished.'); it.show = true; } if (t > 15.6) { const q = Math.min(1, (t - 15.6) / 1.6), f = q * q * (3 - 2 * q); Object.assign(it, { x: REC[0] + 0.02 + 0.16 * f, y: UP + 0.99 + 0.20 * f, z: REC[2], turn: Math.PI / 2, tilt: 1.05 * f }); } if (g.passed(t, 16.8)) g.say('The light is still on. But this tape is over.', 'you', 3.6); } },
    // tape 2: the ending. Outside the picture somebody listens too
    tape2: { secs: 28.2, quiet: t => t < 20 ? 1.7 : 1, frame(t, g) {
      const s = g.s, k = Math.min(1, t / 20), e = k * k * (3 - 2 * k); s.torch = true; s.beam = 0.34; if (t < 24.4) g.camera(4.5 - 0.28 * e, UP + 1.36 - 0.1 * e, 2.95 - 0.06 * e, Math.PI / 2, -0.42 - 0.06 * e, -10 - 12 * e); if (g.passed(t, 0)) g.sound('click'); if (g.passed(t, 0.3)) g.sound('tape', 1);
      if (g.passed(t, 0.4)) g.voice('c4-03', 'tape'); [[1.9, 5.2], [7.5, 6.6], [14.8, 5]].forEach(([a, b], n) => { if (g.passed(t, a)) { g.say(TAPE[2 + n], 'child', b); g.sound('whisper', 0.55); } }); if (g.passed(t, 6.2)) g.sound('dread', 0.6); if (g.passed(t, 13.2)) g.sound('knock', 0.8); if (g.passed(t, 13.9)) g.sound('knock', 1.1); if (g.passed(t, 14.5)) g.sound('knock', 1.4);
      if (g.passed(t, 20.4)) { g.say('Open the door. It is me, Dad.', 'figure', 3.6); g.sound('dread', 1.2); g.flicker(); } if (g.passed(t, 24.2)) { g.sound('slam', 1.5); g.sound('smash', 1); g.shake(0.03, 0.8); s.items.led.show = false; }
      if (t >= 24.4) { const q = Math.min(1, (t - 24.4) / 0.9); g.camera(4.35, UP + 1.5, 2.6, Math.PI / 2 - (Math.PI / 2 + 0.45) * q * q * (3 - 2 * q), -0.02); s.beam = t < 27.1 ? 0.75 : 0; } if (g.big && g.passed(t, 24.4)) s.figure = { x: 5.25, y: UP, z: 0.75, turn: Math.atan2(4.35 - 5.25, 2.6 - 0.75), mode: 'stand', lit: 1 }; if (g.passed(t, 25.3)) { g.sound(g.big ? 'sting' : 'dread', 1); g.shake(0.013, 0.7); } if (g.passed(t, 27.1)) { s.figure = null; g.sound('dead'); } s.black = t > 27.4 ? 1 : 0; } },
    // the floor breaks, and it climbs out of the hole
    crack: { secs: 6, frame(t, g) {
      const s = g.s; s.torch = true; s.beam = 0.8; const q = Math.max(0, Math.min(1, (t - 4.1) / 0.8)), a = q * q * (3 - 2 * q); g.camera(7.75 + 0.3 * a, UP + 1.5 + 0.02 * Math.sin(t * 21), 7.3, -0.75 + (Math.PI / 2 + 0.75) * a, -0.36 + 0.26 * a); if (g.passed(t, 0)) { g.sound('crack', 1.5); g.shake(0.02, 0.5); } if (g.passed(t, 0.9)) { g.sound('crack', 1.5); g.shake(0.03, 1); g.say('The floor is breaking! I have to run to the door!', 'you', 3.3); }
      if (g.passed(t, 1.5)) { s.figure = { x: 8.85, y: UP - 1.9, z: 6.2, turn: -0.75, mode: 'stand', lit: 1 }; g.tween(s.figure, { y: UP - 0.35 }, 2.2); g.sound('dread', 1.3); } if (g.passed(t, 2.6)) g.sound(g.big ? 'sting' : 'dread', 1); if (g.passed(t, 3.4)) { g.sound('crack', 1.5); g.shake(0.02, 0.8); } if (g.passed(t, 4.3)) { s.figure = null; } } },
    end: { secs: 13, frame(t, g) { // the door of the child's room. Something scratches from the inside
      const s = g.s; if (g.passed(t, 0)) { s.power = [0.25, 0.2, 0, 0.8, 0, 0, 0, 0]; s.figure = null; s.torch = true; for (const k of ['burnt', 'study', 'parents']) g.doors[k].goal = g.doors[k].k = 0; }
      const k = Math.min(1, t / 9), e = k * k * (3 - 2 * k); g.camera(0.75 - 0.72 * e, UP + 1.52 - 0.12 * e, 1.66 - 0.35 * e, 0.42 * (1 - e), -0.05, -14 * k); s.beam = t < 9.6 ? 0.55 : 0; s.black = t < 1 ? 1 - t : t > 11.7 ? 1 : 0;
      if (g.passed(t, 1.1)) g.say('The boy kept his promise. This is the key to his room.', 'you', 3.4); for (const a of [4.8, 5.3, 6.1, 7.4]) if (g.passed(t, a)) g.sound('scratch', 1.2); if (g.passed(t, 5.0)) g.sign('Something scratches behind the door.'); if (g.passed(t, 6.4)) { g.say('I am still here.', 'child', 2.8); g.sound('whisper', 1); } if (g.passed(t, 9.6)) { g.flicker(); g.sound('dead', 0.8); } if (g.passed(t, 10.2)) { g.sound('knock', 1.6); g.shake(0.012, 0.5); } if (g.passed(t, 11.7)) g.sound('dead'); } },
  },

  setup(g) {
    const { s, props, doors } = g; s.power = [...LIGHT]; s.torch = true; s.room = 'hall'; Object.assign(s, { step: 'open', count: 0, cracks: 0, soft: 0, run: null, choked: 0, falls: 0, carT: 0, round: '', roundT: 0, came: 0, told: 0 });
    // the batteries for the recorder: big, with a copper top
    CELLS.forEach(([x, y, z], i) => { const q = new Shape(); q.lathe(0, 0, 0, [[0, 0], [0.034, 0], [0.034, 0.012]], 'metal', '#c9a24e', 16).lathe(0, 0.012, 0, [[0.034, 0], [0.034, 0.068]], 'metal', '#8f2f22', 16).lathe(0, 0.08, 0, [[0.034, 0], [0.034, 0.03], [0.014, 0.034], [0.013, 0.046], [0, 0.046]], 'metal', '#c9a24e', 16); g.item(CELL(i), q, i ? 'sewing' : 'burnt', { x, y, z, show: true }); });
    { const q = new Shape(); q.ball(0, 0, 0, 0.007, 'metal', '#ff3a1c', 1, 8); g.item('led', q, 'burnt', { x: 3.845, y: UP + 0.995, z: 2.75, red: 1 }); }
    { const q = new Shape(), B = '#c09a4a'; q.bar([-0.03, 0, 0], [0.045, 0, 0], 0.004, 0.0035, 'metal', B, 8); for (const [u, l] of [[0.03, 0.018], [0.04, 0.014]]) q.block(u, -0.002, l / 2, 0.006, 0.004, l, 'metal', B, 0); for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; q.bar([-0.044 + Math.cos(a) * 0.014, 0, Math.sin(a) * 0.014], [-0.044 + Math.cos(b) * 0.014, 0, Math.sin(b) * 0.014], 0.003, 0.003, 'metal', B, 5); } g.item('roomkey', q, 'burnt', { x: DRIVE[0][0], y: UP + 0.12, z: DRIVE[0][1], tilt: 0.12 }); }
    for (const i of [1, 2]) { const q = new Shape(); q.block(0, 0, 0, 0.13, 0.016, 0.082, 'cloth', '#2f2923', 0.003).block(0, 0.016, 0.006, 0.112, 0.0015, 0.05, 'plaster', '#d9caa1', 0).block(0, 0.017, 0.006, 0.05, 0.0015, 0.016, 'char', '#17130f', 0).block(0, 0.017, -0.016, 0.112, 0.0015, 0.006, 'cloth', '#8e3b2b', 0); for (const e of [-1, 1]) q.lathe(e * 0.018, 0.0185, 0.006, [[0.007, 0], [0.007, 0.001], [0, 0.001]], 'plaster', '#d8cfba', 10); g.item('tape' + i, q, i === 1 ? 'burnt' : 'store', i === 1 ? { x: REC[0], y: UP + 0.99, z: REC[2] } : { x: TAPE2[0], y: TAPE2[1], z: TAPE2[2], turn: Math.PI / 2 + 0.2, show: true }); }
    for (const k of ['main1', 'main-1']) doors[k].lock = 'shut'; doors.burnt.goal = doors.burnt.k = 0; doors.burnt.lock = 'I need the burnt key.'; doors.sewing.lock = 'Something heavy stands behind it.'; doors.smoke.lock = 'Smoke comes from under the door. It does not open.'; doors.store.lock = 'Locked.'; doors.mirror.lock = 'Locked.'; doors.end.lock = 'Locked. Cold air comes through the gap.'; doors.scratched.lock = 'Locked. The marks come from the inside.';
    for (const k of ['dining', 'living', 'kitchen', 'study', 'parents']) { doors[k].lock = ''; doors[k].goal = doors[k].k = 0; }
    props.letter.show = false; props.lever.tilt = 2.3; props.note.show = false; props.windkey.show = props.clockdoor.show = true; props.clockdoor.turn = -2; props.safedoor.turn = -1.95; props.childnote.show = true; Object.assign(props.chair, { x: 6.0, z: 6.35, turn: 2.2, solid: null }); g.hunter.start();
  },

  things(g) {
    const { s, props } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o }), free = () => !['go', 'open'].includes(s.step);
    T('unlock', 'hall', () => [3.3, UP + 1.15, 0.8], 'Open the burnt door', () => this.unlock(g), { when: () => s.step === 'open', first: 1, far: 2.3 });
    T('note', 'burnt', () => [3.9, UP + 0.95, 3.1], 'Read the child’s note', () => this.note(g), { when: () => s.voice === 2 && s.step === 'go', first: 1, far: 2.2 });
    CELLS.forEach((c, i) => T(CELL(i), i ? 'sewing' : 'burnt', () => c, 'Take the battery for the recorder', () => this.take(g, i), { when: () => free() && s.items[CELL(i)].show, first: 1, far: 2.2 }));
    T('put', 'burnt', () => REC, 'Put in the batteries and listen', () => this.listen(g, 'tape1', () => this.half(g)), { when: () => s.step === 'put', first: 1, far: 2.2 });
    T('tape2', 'store', () => TAPE2, 'Take tape 2', () => this.second(g), { when: () => s.step === 'tape2', first: 1, far: 2.2 });
    T('play', 'burnt', () => REC, 'Put in tape 2 and listen', () => this.listen(g, 'tape2', () => this.heard(g)), { again: ['label', 'tape'], when: () => s.step === 'play', first: 1, far: 2.2 });
    T('roomkey', 'burnt', () => [props.car.x, UP + 0.1, props.car.z], 'Take the key', () => { s.items.roomkey.show = false; g.sound('take'); s.quiet = 1; g.hunter.sleep(); s.round = ''; g.goal('listen'); g.say('The key to his room.', 'you', 2); g.after(1.6, () => g.show('crack', () => this.collapse(g))); }, { when: () => s.step === 'key' && s.carT === 2, first: 1, far: 2.5 });
    T('corner', 'store', () => NEST, 'Look at the corner', () => g.clue('corner'), { when: () => !s.clues.includes('corner'), far: 2.4 });
    T('news', 'burnt', () => [9.6, UP + 0.6, 7.5], 'Read the newspaper', () => g.clue('news'), { when: () => free() && !s.items.cell0.show, far: 2.2 });
    T('photos', 'burnt', () => BOX, 'Look at the burnt photos', () => g.clue('photos'), { when: () => free() && !s.clues.includes('photos'), far: 2.3 });
    T('coat', 'sewing', () => COAT, 'Look at the small coat', () => g.clue('coat'), { when: () => !s.clues.includes('coat'), far: 2.2 });
    return L;
  },

  unlock(g) { const { s, doors } = g, d = doors.burnt; d.lock = ''; d.goal = 1; d.rate = 0.45; g.hunter.map(); g.sound('fuse'); g.sound('door', 1.3); g.goal('go'); s.voice = 0; },
  // the recorder switches on by itself: one sentence, then it is dead. Its red light blinks a little longer
  voice(g) { const { s } = g; s.voice = 1; s.items.led.show = true; g.sound('click', 1.4); g.sound('tape', 1); g.after(0.8, () => { g.say('Dad? She’s standing outside...', 'child', 3.4); g.sound('whisper', 0.8, REC[0], REC[2]); }); g.after(4.4, () => { g.sound('dead', 0.7); g.sound('click', 1.2); g.flicker(); s.voice = 2; }); },
  note(g) {
    const { s } = g; g.clue('note', () => { s.items.led.show = false; g.sound('dead', 0.5); g.goal('cells'); g.say('The recorder stopped in the middle. Its 2 batteries are dead.', 'you', 4.2); });
  },
  take(g, i) {
    const { s, props, doors } = g; s.items[CELL(i)].show = false; s.count++; g.sound('take'); g.progress(); s.soft = 0;
    if (!i) { // the newspaper lies below it. After reading a door opens by itself, and for a moment the child stands in it
      g.after(0.7, () => g.clue('news', () => { const d = doors.sewing; d.lock = ''; d.goal = 1; d.rate = 0.35; g.hunter.map(); g.sound('door', 1.3, 5.3, 0); g.sign('A door opens by itself.', 5.3, 0); s.child = { x: 5.3, y: UP, z: -1.1, turn: 0, mode: 'stand' }; s.childT = 40; this.enough(g); })); return; }
    // the fourth dummy
    if (!this.enough(g)) g.say('One more battery.', 'you', 2.5); g.after(0.5, () => { g.flicker(); g.sound('dead', 0.7); }); g.after(1.7, () => { if (s.step === 'listen' || away(s) || s.grab) return; g.sound('board', 1.5, ...FOURTH); g.sign('Something moves behind you.', ...FOURTH); g.hunter.wake(9); Object.assign(s.hunt, { x: FOURTH[0], y: UP, z: FOURTH[1], turn: Math.atan2(props.car.x - FOURTH[0], 1), gone: 0, hold: 3.5, met: 1, far: 1 }); s.hunt.turn = Math.atan2(s.x - FOURTH[0], s.z - FOURTH[1]); s.round = 'here'; s.roundT = 60; s.came = 1; s.fourth = 1; });
  },
  enough(g) { const { s } = g; if (s.count < 2) return false; g.goal('put'); g.say('Both batteries. Now the recorder will work.', 'you', 3.4); return true; },
  listen(g, name, then) { const { s } = g; g.goal('listen'); s.quiet = 1; g.hunter.sleep(); s.round = ''; g.sound('fuse'); g.after(0.4, () => g.show(name, then)); },
  // tape 1 is over in the middle. Its label opens large and says where the other half is
  half(g) {
    const { s, doors } = g; Object.assign(s, { x: 4.55, z: 2.72, yaw: Math.PI / 2, pitch: -0.5, step: 'listen', torch: true, quiet: 0, power: [...LIGHT] }); s.fourth ??= 2; s.items.tape1.show = false;
    g.after(0.2, () => g.clue('label', () => { g.goal('tape2'); g.say('This is only the first half. I need the second tape to hear the ending.', 'you', 4.5); g.after(2.5, () => { for (const k of ['smoke', 'store']) doors[k].lock = ''; doors.smoke.goal = 1; doors.smoke.rate = 0.35; g.hunter.map(); g.sound('door', 1.3, ...SMOKEDOOR); g.sign('A door opens by itself.', ...SMOKEDOOR); }); }));
  },
  second(g) { // the dummies come nearer while nobody is there
    const { s, props } = g; s.items.tape2.show = false; g.sound('take'); g.goal('play'); g.say('Tape 2 of 2. The ending.', 'you', 3.4); CLOSER.forEach(([x, z], i) => Object.assign(props['dummy' + (i + 1)], { x, z })); g.hunter.map(); g.after(2.2, () => { g.sound('knock', 1.2, ...SMOKEDOOR); g.sound('dread', 0.6); });
  },
  // the ending is heard. The toy car drives over the light boards into the far corner, with the key on it
  heard(g) {
    const { s, props } = g; g.clue('tape'); s.power = [...LIGHT]; Object.assign(s, { x: 4.55, z: 2.45, yaw: Math.PI + 0.1, pitch: -0.75, step: 'key', torch: true, quiet: 0, carT: 1, child: null, line: null }); g.hunter.sleep(); s.round = ''; const c = props.car; Object.assign(c, { x: DRIVE[0][0], y: UP + 0.034, z: DRIVE[0][1], turn: -Math.PI / 2, show: true }); s.items.roomkey.show = true; g.goal('key'); g.flicker(); g.say('You listened to the end. My key is on my car.', 'child', 4);
    const drive = i => { if (i === DRIVE.length) { s.carT = 2; return; } const [x, z] = DRIVE[i], l = Math.hypot(x - c.x, z - c.z); c.turn = Math.atan2(-(z - c.z), x - c.x); g.sound('squeak', 0.7, c.x, c.z); g.tween(c, { x, z }, l / 1.5); g.after(l / 1.5, () => drive(i + 1)); }; g.after(2.6, () => drive(1));
  },

  // ---- The floor breaks: the light boards fall one after the other, from the far corner to the door ----
  collapse(g) {
    const { s, props, doors } = g; RUN.forEach(i => { const [a, , c] = PLANKS[i]; Object.assign(props['board' + i], { x: (a + c) / 2, y: UP, tilt: 0, roll: 0, show: true }); props['gap' + i].show = false; }); doors.burnt.lock = ''; doors.burnt.goal = doors.burnt.k = 1; g.hunter.sleep(); g.hunter.map();
    Object.assign(s, { run: { t: 0, down: [], shook: [], soft: 0, slow: (g.tune.easy ? 1.35 : 1) * (1 + 0.15 * Math.min(4, s.falls)), came: 0 }, x: 8.75, z: 7.34, y: UP, yaw: Math.PI / 2, pitch: -0.12, vx: 0, vz: 0, stuck: 0, low: 0, duck: false, quiet: 0, figure: null, torch: true, power: [0.8, 0.2, 0, 0.75, 0, 0, 0.25, 0], breath: 1, tired: false, fear: Math.min(s.fear, 0.4), guard: 0 }); g.goal('run'); s.black = 1; g.tween(s, { black: 0 }, 0.35); s.rage = 1.15; g.progress();
  },
  running(g, dt) {
    const { s, props, doors } = g, r = s.run; if (!r || s.stuck) return; r.t += dt; g.progress();
    if (s.x < 3.12) { s.run = null; s.quiet = 1; s.rage = 1; g.hunter.sleep(); doors.burnt.goal = 0; doors.burnt.rate = 4; g.goal('listen'); g.after(0.25, () => { g.sound('slam', 1.5); g.shake(0.03, 0.7); }); g.say('Out! The whole floor is gone.', 'you', 2.6); g.after(2.8, () => g.finish()); return; }
    RUN.forEach((i, n) => { const at = (2.6 + n * 1.0) * r.slow, b = props['board' + i]; if (r.t > at - 0.9 && !r.down.includes(i)) { b.roll = 0.012 * Math.sin(r.t * 43); if (!r.shook.includes(i)) { r.shook.push(i); g.sound('crack', 1.1, b.x, b.z); g.shake(0.008, 0.3); } } if (r.t > at && !r.down.includes(i)) { r.down.push(i); g.sound('smash', 0.6, b.x, b.z); g.sound('slam', 0.6, b.x, b.z); g.shake(0.014, 0.4); props['gap' + i].show = true; g.tween(b, { y: UP - 1.6, roll: n % 2 ? 0.7 : -0.7, tilt: 0.4 }, 0.8, 'in'); g.after(0.8, () => { if (s.run === r) b.show = false; }); } });
    if (!r.came && s.x < 7.3) { r.came = 1; g.hunter.wake(9); Object.assign(s.hunt, { x: 9.1, y: UP, z: 7.35, gone: 0, hold: 0.3, met: 1 }); g.sound('board', 1.5, 9.1, 7.35); g.sign('She is behind you.', 9.1, 7.35); }
    if (s.room !== 'burnt') return; const on = (i, k) => { const [a, b, c, d] = PLANKS[i]; return s.x > a - k && s.x < c + k && s.z > b - k && s.z < d + k; }; if (PLANKS.some((_, i) => !r.down.includes(i) && on(i, 0.13)) || s.x < 3.62) { r.soft = 0; return; } if (r.down.some(i => on(i, -0.1))) return this.retry(g, 'fall'); r.soft += dt; if (r.soft > 0.55) this.retry(g, 'fall');
  },
  // Falling, or the touch of the figure while the floor breaks: again from the crack. Too much smoke: again from the door
  retry(g, why) {
    const { s } = g; if (s.stuck) return true;
    if (why === 'faint' && s.room === 'smoke') { s.stuck = 1; s.choked++; s.near = null; g.sound('cough', 1.3); g.say('Too much smoke. Down there I can breathe.', 'you', 3.4); g.tween(s, { black: 1 }, 0.7); g.after(1.7, () => { const back = s.z < -12; Object.assign(s, back ? { x: 5.2, z: -16.1, yaw: -Math.PI / 2 } : { x: 7.1, z: -4.6, yaw: 0 }, { fear: 0.2, stuck: 0, duck: false, low: 0, pitch: 0, vx: 0, vz: 0 }); s.figure = null; g.tween(s, { black: 0 }, 0.8); g.progress(); }); return true; }
    if (!s.run) return false; s.stuck = 1; s.near = null; s.falls++; if (why === 'caught') { s.grabs++; const h = s.hunt; if (h) { s.yaw = Math.atan2(-(h.x - s.x), -(h.z - s.z)); s.pitch = 0.35; if (s.figure) s.figure.lit = 1; } g.sound(g.big ? 'sting' : 'dread', 1.2); g.shake(0.03, 0.5); } else { g.sound('crack', 1.5); g.sound('slam', 1); g.tween(s, { low: 2.4 }, 0.55, 'in'); }
    g.tween(s, { black: 1 }, why === 'caught' ? 0.9 : 0.5); g.after(1.7, () => { this.collapse(g); g.say(why === 'caught' ? 'Faster! She must not reach me.' : 'I must stay on the light boards!', 'you', 3); }); return true;
  },

  // ---- Smoke: it hangs from the knees up. Bent down the air lasts longer, at a broken window it is fresh ----
  low: s => s.room === 'smoke',
  air(g) { const { s } = g; if (s.room === 'store') return -1 / 5; if (s.room !== 'smoke') return undefined; if (AIR.some(z => Math.abs(s.z - z) < 1.0) || s.z > -6.2) return -1 / 1.8; return (s.low > 0.6 ? 1 / 10 : 1 / 3.2) * 0.85 ** Math.min(4, s.choked); },
  smoke(g, dt) {
    const { s } = g; if (away(s) && s.hunt) { g.hunter.sleep(); s.round = ''; } if (s.room !== 'smoke') return; if (s.fear > 0.6 && (s.cough = (s.cough || 0) - dt) <= 0) { s.cough = 2.6; g.sound('cough', 0.7); } g.teach('smoke', 'Smoke! I must stay low and breathe at the windows.', 'you', 4);
    if (s.step === 'play' && s.z > -10.4 && !s.done.shape) { s.done.shape = true; s.figure = { x: 7.4, y: UP, z: -6.1, turn: Math.PI, mode: 'stand', lit: 1 }; s.shapeT = 3.2; g.sound('dread', 1); g.sign('Somebody stands in the smoke.', 7.4, -6.1); } if (s.shapeT > 0 && ((s.shapeT -= g.sees(7.4, UP + 1, -6.1, 0.8) ? dt : dt * 0.15) <= 0 || Math.hypot(s.x - 7.4, s.z + 6.1) < 2.2)) { s.shapeT = 0; s.figure = null; g.sound('dead', 0.7); }
  },

  met(g, h, d) { const { s } = g; if (g.gap(9)) { s.lastScare = s.t; g.sound(d < 4 ? 'sting' : 'dread', 0.9); if (d < 4) g.shake(0.01, 0.4); } if (s.fourth === 1) { s.fourth = 2; g.say('There were only three figures here before! Where does this one come from?', 'you', 3); } else g.teach('still', 'She does not move while I look at her. I must not look away!', 'you', 3); },

  // ---- The weak floor: a dark board cracks under every second step. The first crack warns, the next one calls the figure ----
  floor(g, dt) {
    const { s } = g; if (!inBurnt(s) || s.quiet || s.run) return; const v = Math.hypot(s.vx, s.vz); if (!weak(s.x, s.y, s.z)) { s.soft = Math.max(0, s.soft - dt * 0.7); return; }
    s.soft += dt * (v > 0.4 ? s.running ? 2 : 1 : 0); if (s.soft < (g.tune.easy ? 0.95 : 0.6)) return; s.soft = 0; s.cracks++; g.sound('crack', 1.3); g.shake(0.012, 0.25); g.progress();
    if (g.teach('boards', 'The dark boards crack! I must walk on the light ones.', 'you', 4) || s.cracks === 1) { if (s.cracks === 1) g.sign('The floor cracks.'); return; }
    if (s.round !== 'here') { s.round = 'here'; s.roundT = 40; s.came = 0; g.hunter.wake(0.6); s.hunt.met = 1; s.hunt.far = 0; g.sound('dread', 1); g.sign('She heard the floor.'); if (g.once('heard')) g.say('Oh no, I think she heard me.', 'you', 2.6); }
  },
  // she haunts the rooms also while no board has cracked: on the ceiling and on the walls
  haunt(g, dt) { const { s } = g; if (s.hunt || !mayGrab(s)) return; g.hunter.roam(dt, ['cells', 'put', 'tape2', 'play', 'key'].includes(s.step) && !s.quiet && !s.run && !(s.shapeT > 0) && !s.child && !s.round && !['smoke', 'store'].includes(s.room) && s.clock > 40); },
  struck(g) { const { s } = g; s.round = 'here'; s.roundT = 40; s.came = 1; },
  events(g, dt) {
    this.haunt(g, dt);
    const { s, props } = g; if (s.step === 'go' && !s.voice && s.room === 'burnt') this.voice(g); this.floor(g, dt); this.smoke(g, dt); this.running(g, dt); if (s.step === 'key') Object.assign(s.items.roomkey, { x: props.car.x, y: UP + 0.115, z: props.car.z, turn: props.car.turn }); if (s.step === 'play' && s.room === 'sewing' && g.once('closer')) g.after(0.8, () => { g.sound('board', 1.2, ...CLOSER[1]); g.say('The dummies stood somewhere else before.', 'you', 3.4); });
    // the dummies turn to the player, but only while nobody looks. And somebody walks over the roof
    if (s.room === 'sewing') DUMMIES.forEach((_, i) => { const d = props['dummy' + (i + 1)], { x, z } = d; if (!g.sees(x, UP + 1.2, z, 0.5)) d.turn = Math.atan2(s.x - x, s.z - z); }); if (s.room === 'burnt' && s.z > 6.5 && s.x > 5.6 && g.once('roof')) { for (let i = 0; i < 5; i++) g.after(0.4 + i * 0.75, () => g.sound('board', 1.5, 6 + i * 0.5, 6 - i * 0.9)); g.sign('Heavy steps on the roof.', 6, 4); }
    if (s.round === 'here' && !s.run) { s.roundT -= dt; const h = s.hunt; if (!h) s.round = ''; else if (!(h.gone > 0)) s.came = 1; else if (s.came) { g.hunter.sleep(); s.round = ''; } if (s.round && s.roundT <= 0 && !h.look && h.near > 4) { g.hunter.sleep(); s.round = ''; } }
    if (s.child && s.childT) { const near = Math.hypot(s.x - s.child.x, s.z - s.child.z); s.child.turn = Math.atan2(s.x - s.child.x, s.z - s.child.z); if ((s.childT -= dt) <= 0 || near < 3.1 || (near < 6 && g.sees(s.child.x, UP + 0.9, s.child.z, 0.9) && g.hunter.clear(s.x, s.y + 1.5, s.z, s.child.x, UP + 1, s.child.z) && (s.childSeen = (s.childSeen || 0) + dt) > 1.6)) { s.child = null; s.childT = 0; g.sound('dead', 0.6); g.flicker(); } }
  },

  notes: s => [['The voice from the recorder', !!s.voice], ['The first battery', s.items.cell0 && !s.items.cell0.show], ['The second battery', s.items.cell1 && !s.items.cell1.show], ['Tape 1: the first half', s.clues.includes('label')], ['Tape 2: the ending', s.clues.includes('tape')], ['The key to his room', !!s.run]],
  help(g) { const { s } = g; if (s.step === 'cells') return s.items.cell0.show ? [CELLS[0][0], CELLS[0][2], 'burnt', 'One battery is in the far corner of the burnt bedroom.'] : [CELLS[1][0], CELLS[1][2], 'sewing', 'One battery is on the table in the sewing room.']; if (s.step === 'tape2') return [TAPE2[0], TAPE2[2], 'store', 'Tape 2 is on the shelf in the store room, behind the smoke.']; if (s.step === 'key') return [g.props.car.x, g.props.car.z, 'burnt', '']; if (['go', 'put', 'play'].includes(s.step)) return [REC[0], REC[2], 'burnt', '']; return null; },
};

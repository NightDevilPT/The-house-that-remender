// Chapter 2: The Stopped Clock. Somebody knocks behind the study door. The father hid the key in the tall clock, and the clock
// only opens when it rings. So: find its three parts, repair it, wind it, hide, take the key. The figure comes after the first part.
import { Shape } from '../kit.js';
import { BATTERIES } from './one.js';

const CLOCK = [5.75, 0.23], WINDOW = [8.35, 6.85], CHAIR = [6.0, 6.35, 2.2], CUPBOARD = [-2.62, -0.86]; // CHAIR: where it stands later: x, z, turn
// The three parts, always found in this order. tip: said when the player is stuck
export const PARTS = [
  { id: 'key', name: 'Take the winding key', room: 'living', at: [6.78, 0.045, 0.72], tip: 'The winding key lies on the floor near the tall clock.', got: 'The winding key. Two clock hands are still missing.' },
  { id: 'hour', name: 'Take the clock hand', room: 'living', at: [8.35, 0.03, 6.72], tip: 'Look on the floor at the window, where the chair stood.', got: 'The small clock hand. It was under the chair.' },
  { id: 'minute', name: 'Take the clock hand', room: 'dining', at: [-3.62, 0.80, -2.35], tip: 'Look on the dining table.', got: 'The big clock hand. Now I have all three parts.' },
];
const SMALL = ['The winding key lies near the clock', 'A chair has moved. Look where it stood before', 'The dining room door is open now. Look inside'];
const PUT = [['Put in the small hand', 'hourhand'], ['Put in the big hand', 'minutehand'], ['Put in the winding key', 'windkey']];
const OPENING = ['Somebody is upstairs! Who is knocking there?', 'Nobody has lived here for years.', 'Maybe somebody knows another way out.'];

export const TWO = {
  n: 2, name: 'The Stopped Clock', target: 420, extra: { scratches: 'hall', back: 'living' }, hunted: true, people: ['boy'],
  goals: { study: 'Go upstairs. Who is knocking there?', clock: 'Look at the tall clock in the living room', parts: 'Find 3 parts for the clock: {n} of 3', repair: 'Put the 3 parts in the tall clock', wind: 'Wind the clock until it rings', ring: 'Listen', hide: 'Hide in the dining room cupboard!', still: 'Do not move', key: 'The clock is open. Take the study key', up: 'Go up to the study', car: 'Look at the small thing on the stairs', listen: 'Listen' },
  // the small line below the goal: why, or where
  tally: s => ({ study: '', clock: 'The study key is hidden in it', parts: SMALL[s.count], repair: 'When it rings, it opens and gives you the study key', wind: s.hunt && !(s.hunt.gone > 0) ? 'She comes when you do not look. Stop and look at her' : 'Hold the button', hide: 'It heard the clock and comes fast', key: 'It opens the door upstairs' })[s.step] || '',
  guide(g) {
    const { s, props } = g, clock = o => ({ x: CLOCK[0], y: 2.45, z: 0.45, room: 'living', ...o });
    if (s.step === 'study') return { x: -1.9, y: 5.9, z: 0.1, floor: 3.5, room: s.y > 2.6 ? 'hall' : 'study' }; if (['clock', 'repair', 'wind', 'key'].includes(s.step)) return clock();
    if (s.step === 'parts') { const q = PARTS[s.count]; if (!s.items[q.id].show) return null; return { x: q.at[0], y: q.at[1] + 0.35, z: q.at[2], room: q.room, wait: s.count ? 10 : 5 }; }
    if (s.step === 'hide') return { x: CUPBOARD[0], y: 1.9, z: CUPBOARD[1], room: 'dining' }; if (s.step === 'up' || s.step === 'car') return props.toycar.show ? { x: props.toycar.x, y: props.toycar.y + 0.35, z: props.toycar.z, room: 'hall' } : { x: -1.9, y: 5.9, z: 0.1, floor: 3.5, room: 'hall' }; return null;
  },
  clues: {
    note: ['The note on the study door', 'I hid the study key in the tall clock. It opens only when the clock rings. Father'],
    back: ['The back of the family photo', 'There are three of us. Why do I always count four?'],
    scratches: ['The locked bedroom door', 'The marks are low, at the height of a child. Somebody wanted to get out.'],
    car: ['A small toy car', 'A voice said it belongs to him. But the only child of this house is dead.'],
  },
  papers: {
    note: { kind: 'note', seed: 8, lines: ['I hid the study key in the tall clock.', 'It opens only when the clock rings.'], sign: 'Father' },
    back: { kind: 'back', seed: 2, lines: ['There are three of us.', 'Why do I always count four?'] },
  },
  start: { x: 0.5, z: 5.2, yaw: 0.25 },

  cuts: {
    open: { secs: 18,  frame(t, g) { const s = g.s, k = Math.min(1, t / 16), e = k * k * (3 - 2 * k); g.s.black = Math.max(0, 1 - t / 2); g.camera(0.9 - 0.4 * e, 1.5, 6.6 - 1.4 * e, 0.44 - 0.19 * e, 0.62 - 0.52 * Math.max(0, e - 0.6) / 0.4, -16 * (1 - e)); OPENING.forEach((x, i) => { if (g.passed(t, 5.7 + i * 4.1)) g.say(x, 'you', 3.9); }); /* knocks and furniture through the ceiling, only to hear */ if (g.passed(t, 0.4)) s.knocks = g.voice('c2-01', 'sound'); if (!s.knocks) for (const a of [0.9, 2.0, 4.4]) if (g.passed(t, a)) g.sound('knock', 0.9); if (g.passed(t, 2.4)) { g.flicker(); g.s.sway = 1; } } },
    end: { secs: 12.5, frame(t, g) { // the child at the end of the hallway
      const s = g.s; if (g.passed(t, 0)) { s.power = [0.35, 1.0, 0, 0.3, 0, 0]; s.torch = true; s.child = { x: 0, y: 0, z: -6.4, turn: 0, mode: 'stand' }; g.props.watcher.show = g.props.toycar.show = false; g.props.heap.show = false; for (const k of ['kitchen', 'dining', 'living']) { g.doors[k].goal = 0; g.doors[k].k = 0; } }
      const k = Math.min(1, t / 7); g.camera(0.1, 1.45, 1.6 - 3.2 * k * k * (3 - 2 * k), 0.01, -0.05, -22 - 12 * k); s.beam = t < 7.6 ? 0.55 : 0; s.black = t < 1 ? 1 - t : t > 11 ? 1 : 0; if (g.passed(t, 1.2)) g.say('At the end of the hallway stands a little child.', 'story', 3.8); if (g.passed(t, 4.9)) g.sound('giggle', 0.6);
      if (g.passed(t, 5.2)) { g.sound('whisper', 1.1); s.child.mode = 'point'; } if (g.passed(t, 7.4)) g.flicker(); if (g.passed(t, 7.9)) { s.child = null; g.sound('dead', 0.8); } if (g.passed(t, 8.5)) g.say('He is gone. But I still have the study key.', 'you', 2.6);
      if (g.big) { if (g.passed(t, 10.1)) { s.power = [0.2, 1.5, 0, 0, 0, 0]; s.figure = { x: 0.05, y: 0, z: -4.3, turn: 0, mode: 'stand' }; g.sound('sting', 0.9); g.shake(0.012, 0.8); } if (g.passed(t, 10.9)) { s.figure = null; s.power = [0, 0, 0, 0, 0, 0]; s.black = 1; g.sound('dead'); } } } },
  },

  setup(g) {
    const { s, props, doors } = g; s.power = [0.42, 0.34, 0.4, 0.42, 0, 0.36]; s.torch = true; s.room = 'hall'; s.clockOn = 1;
    Object.assign(s, { got: {}, placed: 0, wound: 0, tick: 0, knock: 3, chairIn: 0, count: 0, step: 'study' });
    BATTERIES.forEach(([room, x, y, z], i) => { const q = new Shape(); q.lathe(0, -0.05, 0, [[0, 0], [0.026, 0], [0.026, 0.075], [0.025, 0.08]], 'metal', '#2d3a30', 12).lathe(0, 0.03, 0, [[0.026, 0], [0.026, 0.012], [0.010, 0.014], [0.009, 0.022], [0, 0.022]], 'metal', '#b08a45', 12); g.item('battery' + i, q, room, { x, y, z, show: true }); });
    const B = '#b08a45', key = (q, r = 1) => { q.bar([0, 0, 0], [0, 0, 0.10 * r], 0.013, 0.013, 'metal', B, 8); for (const e of [-1, 1]) q.tube([[0, 0, 0], [e * 0.050, 0, -0.026], [e * 0.054, 0, -0.074], [e * 0.012, 0, -0.078], [0, 0, -0.015]], 0.009, 'metal', B, 6, 14); return q; };
    g.item('key', key(new Shape()), 'living'); for (const [id, l] of [['hour', 0.17], ['minute', 0.24]]) { const q = new Shape(); q.bar([0, 0, -l / 2], [0, 0, l / 2], 0.012, 0.004, 'metal', B, 6).ball(0, 0, -l / 2, 0.02, 'metal', B, 0.4).ball(0, 0, l * 0.22, 0.017, 'metal', B, 0.4); g.item(id, q, id === 'hour' ? 'living' : 'dining'); }
    { const q = new Shape(); q.lathe(0, 0.03, 0, [[0.016, -0.004], [0.026, -0.004], [0.026, 0.004], [0.016, 0.004]], 'metal', '#c9b27a', 14).bar([0, 0.02, 0], [0, -0.09, 0], 0.007, 0.006, 'metal', '#c9b27a', 8); for (const y of [-0.085, -0.06]) q.block(0.014, y, 0, 0.022, 0.012, 0.006, 'metal', '#c9b27a', 0); g.item('studykey', q, 'living', { x: CLOCK[0] + 0.02, y: 1.02, z: 0.38 }); } { const q = new Shape(); q.ball(0, 0, 0, 0.004, 'metal', B); g.item('gleam', q, 'hall'); }
    for (const k of ['main1', 'main-1']) doors[k].lock = 'shut'; doors.burnt.goal = doors.burnt.k = 0; doors.burnt.lock = 'Locked. The handle is black from smoke.'; doors.mirror.lock = 'Locked.'; doors.end.lock = 'Locked. Cold air comes through the gap.'; doors.scratched.lock = 'Locked. The marks come from the inside.'; doors.study.lock = 'The study is locked. I need the key.'; doors.dining.goal = doors.dining.k = 0; doors.dining.lock = 'It does not open. Something holds it from the other side.';
    props.letter.show = false; props.lever.tilt = 2.3; props.note.show = true; props.hourhand.show = props.minutehand.show = false; props.clockdoor.show = true; g.hunter.start();
  },

  things(g) {
    const { s, props } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o }), clock = (y = 1.6) => () => [CLOCK[0], y, 0.42];
    T('note', 'hall', () => [-1.9, 5.0, 0.03], 'Read the note', () => { s.step === 'study' ? this.read(g) : g.clue('note'); }, { when: () => s.y > 2.8 && props.note.show, first: 1, far: 2.2 });
    T('clock', 'living', clock(), 'Look at the clock', () => { g.sound('locked', 0.6); g.say('It stopped on the night of the fire. Both hands and the winding key are gone.', 'you', 4.5); g.goal('parts'); this.show(g, 0); g.after(4.7, () => { if (!s.count) g.say('If I repair it, it can ring. Then it opens.', 'you', 4); }); }, { when: () => s.step === 'clock', first: 1, far: 2.5 });
    PARTS.forEach((q, i) => T('part' + i, q.room, () => q.at, q.name, () => this.take(g, i), { when: () => s.items[q.id].show && !s.items[q.id].dull, first: 1, floor: 1, far: 2.3 }));
    T('put', 'living', clock(), () => PUT[Math.min(2, s.placed)][0], () => { props[PUT[s.placed][1]].show = true; s.placed++; g.sound('fuse'); g.progress(); if (s.placed === 3) { g.goal('wind'); g.say('Now I must wind it. Hold the button until it rings.', 'you', 4.5); } }, { when: () => s.step === 'repair', first: 1, far: 2.5 });
    T('wind', 'living', clock(), 'Hold to wind the clock', () => {}, { when: () => s.step === 'wind', first: 1, far: 2.5, hold: dt => this.wind(g, dt), done: () => s.wound });
    T('cupboard', 'dining', () => [CUPBOARD[0], 1.3, CUPBOARD[1]], () => s.step === 'hide' ? 'Hide in the cupboard' : 'Look at the cupboard', () => s.step === 'hide' ? this.goIn(g) : (s.cup = 1, g.say('An empty cupboard. Big enough to hide in.', 'you', 3.5)), { when: () => !s.wound || s.step === 'hide', old: () => s.cup && s.step !== 'hide', first: 1, far: 2.4 });
    T('studykey', 'living', clock(1.05), 'Take the study key', () => { s.items.studykey.show = false; g.sound('take'); g.say('The study key. The father hid it here.', 'you', 3.5); g.goal('up'); s.car = 1; }, { when: () => s.step === 'key', first: 1, far: 2.5 });
    BATTERIES.forEach((b, i) => T('battery' + i, b[0], () => [b[1], b[2], b[3]], 'Take the battery', () => { s.items['battery' + i].show = false; g.sound('take'); g.battery(); }, { when: () => s.items['battery' + i].show, first: 1 }));
    T('scratches', 'hall', () => [0, 4.5, 0], 'Look at the marks', () => g.clue('scratches'), { when: () => !s.clues.includes('scratches') && s.y > 3, first: 1 });
    T('photo', 'living', () => [9.86, 2.05, 4.2], 'Look at the photo', () => { if (s.photoTurned) g.clue('back'); else { s.photo = 1; g.say('A family photo. Every face is scratched out.', 'you', 3.5); } }, { when: () => !s.photoTurned || !s.clues.includes('back'), old: () => s.photo && !s.photoTurned, far: 2.5, clue: 'back' });
    T('toycar', 'hall', () => [props.toycar.x, props.toycar.y + 0.06, props.toycar.z], 'Take the toy car', () => this.takeCar(g), { when: () => props.toycar.show && !s.quiet, first: 1, far: 2.4 });
    return L;
  },

  read(g) { const { s } = g; g.clue('note', () => { g.goal('clock'); g.say('The tall clock stands in the living room.', 'you', 4); }); },
  show(g, i) { const q = PARTS[i], [x, y, z] = q.at; g.put(q.id, q.room, { x, y, z, turn: i === 1 ? 0.9 : 2.2, show: true }); },
  take(g, i) {
    const { s, props, doors } = g, q = PARTS[i]; s.items[q.id].show = false; s.got[q.id] = 1; s.count++; g.sound('take'); g.progress(); g.say(q.got, 'you', 3.4);
    if (i === 0) { s.moveChair = 1.6; g.after(9, () => { if (!s.hunt && !s.quiet) { g.hunter.wake(0.1); g.flicker(); } }); } // from now on it is in the house
    if (i === 1) { this.show(g, 2); s.turnPhoto = 1; g.after(2.2, () => { const d = doors.dining; d.lock = ''; d.goal = 1; d.rate = 0.5; g.hunter.map(); g.sound('door', 1.1, -1.25, -2.5); g.sign('A door opens in the hallway.', -1.25, -2.5); }); }
    if (i === 2) { g.goal('repair'); if (!s.cup) g.after(3.6, () => { s.cup = 1; g.teach('cupboard', 'The cupboard in the dining room is big enough to hide in.', 'you', 3.5); }); }
  },
  wind(g, dt) {
    const { s } = g; s.wound = Math.min(1, s.wound + dt / g.tune.wind_time); s.idle = 0; if ((s.tick -= dt) <= 0) { s.tick = 0.42; g.sound('squeak', 0.5); g.sound('click', 0.8); }
    if (s.wound > 0.2 && g.once('hears')) { if (!s.hunt) g.hunter.wake(0.05); else if (s.hunt.gone > 0) s.hunt.gone = 0.05; } if (s.wound >= 1) this.ring(g);
  },
  // It rings through the whole house: darkness, and the figure comes faster than before
  ring(g) {
    const { s } = g; g.hunter.sleep(); g.goal('ring'); s.reach = null; g.sound('chime', 1.5); g.shake(0.012, 1.2); g.sign('The clock rings through the whole house.', CLOCK[0], 0.3); g.say('It rings! It needs a moment to open.', 'you', 2.4); s.sway = 2; g.tween(s, { sway: 0 }, 12);
    g.after(2.5, () => { g.sound('chime', 1.2, CLOCK[0], 0.3); s.power = [0.12, 0.06, 0, 0.1, 0, 0]; g.sound('dead'); g.sound('dread', 1); g.lightning(1.6); s.rage = g.tune.figure_rage; g.goal('hide'); g.say('It heard the clock! I need to hide somewhere!', 'you', 3); g.hunter.wake(0.4); s.hunt.far = 1; });
  },
  goIn(g) { const { s } = g; g.hunter.sleep(); g.goal('still'); s.x = CUPBOARD[0]; s.z = -1.45; s.yaw = 0.3; s.pitch = 0.14; s.torch = false; s.hide = { t: 0, x: CUPBOARD[0], y: 1.55, z: -0.42, yaw: 0.3 }; g.sound('door_close', 1); s.black = 1; g.tween(s, { black: 0 }, 0.8); },
  // Seen from inside: it comes in, stands in front of the bars, listens, and goes away
  hiding(g, t) {
    const { s, doors } = g; s.torch = false; const at = a => t >= a && (s.hide.last ?? -1) < a, f = s.seeker; s.power[4] = t > 1.2 && t < 12 ? 0.5 + 0.25 * Math.sin(t * 17) * Math.sin(t * 5.3) : 0.1;
    if (at(0.8)) { g.teach('cupboard'); g.teach('hide', 'I must be very quiet now, or she will hear me.', 'you', 2.2); } if (at(2)) { g.sound('board', 1.4, -1.3, -2.5); g.sign('Slow steps come nearer.', -1.3, -2.5); doors.dining.goal = 1; } if (at(3)) { s.seeker = { x: -1.15, y: 0, z: -2.5, turn: -Math.PI / 2, mode: 'walk', speed: 0.75 }; g.tween(s.seeker, { x: -2.45, z: -2.25 }, 1.9); g.sound('dread', 1); }
    if (at(4.9)) g.tween(f, { x: -3.16, z: -1.95, turn: 0.35 }, 1.5); if (at(5.4)) g.sound('board', 1.4, -2.6, -2); if (at(6.4)) { f.mode = 'stand'; f.speed = 0; f.lit = 0; g.tween(f, { lit: 1 }, 1.6); g.sound('breath', 1.4); g.say('She stands in front of you.', 'story', 2.8); } if (at(7.6)) g.sound('heart', 1.4); if (at(8.4)) { g.sound('heart', 1.4); if (g.big) { g.shake(0.012, 0.4); g.sound('knock', 0.7); } }
    if (at(9.6)) { f.mode = 'walk'; f.speed = 0.8; g.tween(f, { lit: 0, x: -2.3, z: -2.45, turn: Math.PI / 2 }, 1.2); } if (at(10.8)) { g.tween(f, { x: 0.2, z: -2.5 }, 2.2); g.sound('board', 1.3, -1.3, -2.5); } if (at(12.6)) { s.seeker = null; g.sound('board', 0.7, 0, -4); }
    if ([3.6, 4.4, 5.2, 11.4, 12].some(at)) g.sound('board', 0.9, -1.8, -2.4); s.figure = s.seeker ? { ...s.seeker } : null; s.hide.last = t;
    if (t > 13.6) { s.figure = null; s.hide = null; s.rage = 1; s.yaw = 0.3; g.sound('door', 0.8); s.power = [0.42, 0.34, 0.4, 0.42, 0.3, 0.36]; s.fear = Math.min(s.fear, 0.35); s.torch = true; const c = g.props.clockdoor; c.turn = -2.0; s.items.studykey.show = true; g.goal('key'); g.say('She is gone. And the clock must be open now.', 'you', 4); g.after(10, () => { if (!s.hunt && !s.quiet) g.hunter.wake(0.1); }); }
  },
  // the first meeting tells how to stay safe
  met(g, h, d) {
    const { s } = g; if (!s.known) { s.known = 1; g.sound('sting', 1.1); g.scare(0.08, 0.014); g.say('Something tall stands there.', 'story', 3); g.after(3.2, () => s.hunt && g.teach('still', 'She does not move while I look at her. I must not look away!', 'you', 3.4)); g.after(7, () => s.hunt && s.step !== 'hide' && !g.knows('stare') && g.say('If I look at her long enough, she goes away.', 'you', 4)); }
    else if (g.gap(9)) { s.lastScare = s.t; g.sound(d < 3.5 ? 'sting' : 'dread', 0.9); if (d < 3.5) g.shake(0.01, 0.4); }
  },
  takeCar(g) {
    const { s, props } = g, p = props.toycar; g.hunter.sleep(); s.quiet = 1; s.inHand = 1; s.carry = 1; s.items.gleam.show = false; g.sound('take'); g.goal('listen'); g.say('A small toy car. Is there a child in this house?', 'you', 2.2);
    g.after(2.4, () => { g.sound('whisper', 1.3); g.say('That\'s mine.', 'child', 3); g.sign('Somebody whispers beside you.'); g.flicker(); g.scare(0.05, 0.012); });
    g.after(3.5, () => { s.inHand = 0; s.carry = 0; g.tween(p, { y: 0.0 + g.floor(p.x, p.z, s.y), roll: 1.4 }, 0.45, 'in'); g.after(0.45, () => g.sound('drawer', 1)); }); g.after(6.2, () => { g.clue('car'); }); g.after(10.6, () => g.finish());
  },

  events(g, dt) {
    const { s, props } = g, p = props.toycar, c = props.chair;
    // somebody knocks behind the study door, and stops when the player stands before it
    if (s.step === 'study') { const d = Math.hypot(s.x + 1.9, s.z) + Math.abs(s.y - 3.5); if ((s.knock -= dt) <= 0 && d > 2.2) { s.knock = 6; for (const a of [0, 0.45, 0.9]) g.after(a, () => g.sound('knock', 0.8 + 1.2 / (1 + d * 0.3), -1.9, 0)); g.sign('Knocking from the study upstairs.', -1.9, 0); } if (d < 2.1 && g.once('quiet')) { s.knock = 99; g.say('The knocking stops. There is a note on the door.', 'you', 4); } }
    // the chair leaves the window while nobody looks, and shows what was under it
    if (s.moveChair > 0 && (s.moveChair -= dt) < 0.1) { s.moveChair = 0.1; s.wait = (s.wait || 0) + dt; const see = (x, z) => g.hunter.sees(x, 0.7, z, 1.15), go = () => { if (!s.moveChair) return; s.moveChair = 0; c.x = CHAIR[0]; c.z = CHAIR[1]; c.turn = CHAIR[2]; c.solid = null; this.show(g, 1); g.sound('drawer', 1.4, c.x, c.z); g.sign('A chair is dragged over the floor.', c.x, c.z); }; if (!see(...WINDOW) && !see(CHAIR[0], CHAIR[1]) && Math.hypot(CHAIR[0] - s.x, CHAIR[1] - s.z) > 1) go(); else if (s.wait > 5 && g.once('blink')) { g.flicker(); s.dead = 0.5; g.after(0.1, go); } }
    if (s.turnPhoto && !g.hunter.sees(9.86, 2.05, 4.2, 1.2)) { s.turnPhoto = 0; s.photoTurned = 1; const o = props.photo; o.turn += Math.PI; o.x -= 0.05; o.roll = 0.05; if (s.room === 'living') { g.sound('squeak', 0.8, 9.9, 4.2); g.sign('Something scrapes over a wall.', 9.9, 4.2); } }
    // the toy car on the stairs, on the way up to the study
    if (s.car && !p.show && !g.hunter.sees(p.x, p.y + 0.1, p.z, 1.2)) { p.show = true; Object.assign(s.items.gleam, { x: p.x, y: p.y + 0.12, z: p.z, show: true }); g.sound('squeak', 1.1, p.x, p.z); g.after(0.5, () => g.sound('bell', 0.8, p.x, p.z)); g.sign('Something small rolls on the stairs.', p.x, p.z); }
    if (s.step === 'up' && p.show && s.room === 'hall') g.goal('car');
    if (s.inHand) { const a = Math.cos(s.yaw), t = Math.sin(s.yaw), f = 0.40 * Math.cos(s.pitch); p.room = s.room === 'outside' ? 'hall' : s.room; p.x = s.x - t * f - a * 0.10; p.z = s.z - a * f + t * 0.10; p.y = s.y + 1.56 - 0.17 + 0.4 * Math.sin(s.pitch); p.turn = s.yaw + 0.9; p.roll = 0; }
    { const h = props.dollhead; if (s.room !== 'living' || !g.sees(h.x, h.y, h.z, 0.5)) h.turn = Math.atan2(s.x - h.x, s.z - h.z); }
    if (s.room === 'kitchen' && Math.random() < dt * 0.35) g.sound('drip', 0.7, 6.6, -5.1);
  },

  notes: s => [['The father hid the study key in the clock', s.clues.includes('note')], ['The winding key', s.got.key], ['The small clock hand', s.got.hour], ['The big clock hand', s.got.minute], ['The clock must ring to open', s.wound >= 1]],
  help(g) {
    const { s, props } = g; if (s.step === 'parts') { const q = PARTS[s.count]; return s.items[q.id].show ? [q.at[0], q.at[2], q.room, q.tip] : null; } if (['clock', 'repair', 'wind', 'key'].includes(s.step)) return [CLOCK[0], 0.4, 'living', 'The tall clock stands in the living room.']; if (s.step === 'car') return [props.toycar.x, props.toycar.z, 'hall', 'The toy car is on the first steps of the stairs.']; return null;
  },
};

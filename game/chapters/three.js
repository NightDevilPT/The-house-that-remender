// Chapter 3: The Family's Secret. The key from the clock opens the study. Four pages are torn out of the father's diary; each has a
// date and a number. In the order of the dates the numbers open the safe. Meanwhile the figure walks through the house, again and again:
// the player hears it first and can hide. In the safe: a photo with the figure in the window, and the key to the burnt part.
import { Shape } from '../kit.js';
import { BATTERIES } from './one.js';

const UP = 3.5, DESK = [-4.15, -2.78], SAFE = [-1.9, -4.94], face = (x, z, a, b) => Math.atan2(a - x, b - z);
export const PAGES = [ // in the order of the dates
  { id: 'may', date: '3 May' }, { id: 'june', date: '19 June' }, { id: 'august', date: '8 August' }, { id: 'october', date: '27 October' },
];
// Where they lie: one in each room, on one of these places. The arrow goes through the rooms in this order, but every order is possible
export const ROOMS = [
  { room: 'parents', hint: 'Look in the bedroom next to the study', tip: 'One page is in the parents’ bedroom upstairs.', at: [[-6.75, UP + 0.785, 2.5], [-6.05, UP + 0.89, 0.42], [-8.02, UP + 0.62, 4.1]] },
  { room: 'dining', hint: 'Look in the dining room', tip: 'One page is in the dining room.', at: [[-4.05, 0.785, -2.38], [-7.18, 0.728, -0.55]] },
  { room: 'kitchen', hint: 'Look in the kitchen', tip: 'One page is in the kitchen.', at: [[3.92, 0.795, -5.0], [6.52, 0.895, -7.7]] },
  { room: 'living', hint: 'Look in the living room', tip: 'One page is in the living room.', at: [[7.5, 0.447, 4.5], [9.3, 0.978, 0.36]] },
];
// Places to hide. cam: the eyes inside; from, via, stand, leave: the way of the figure; out: where the player comes out again
export const HIDE = {
  study: { room: 'study', label: 'Hide in the cupboard', at: [-5.15, UP + 1.3, -0.86], y: UP, cam: [-5.15, UP + 1.55, -0.42, 0.05, 0.14], from: [-1.9, 0.7], via: [-2.3, -1.6], stand: [-5.6, -1.95], leave: [-1.9, 0.7], out: [-5.15, -1.42], door: 'study' },
  parents: { room: 'parents', label: 'Hide under the bed', at: [-6.3, UP + 0.45, 2.3], y: UP, cam: [-7.0, UP + 0.24, 2.9, -1.12, 0.10], from: [-2.7, 0.8], via: [-4.3, 1.2], stand: [-5.45, 2.35], leave: [-2.6, 0.8], out: [-5.65, 2.3], door: 'parents' },
  hall: { room: 'hall', label: 'Hide under the stairs', at: [-1.5, 1.0, 2.9], y: 0, cam: [-1.40, 0.95, 2.9, -1.5, 0.10], slit: 1, from: [0.1, -2.2], via: [0.1, 1.0], stand: [0.25, 2.55], leave: [0.8, 7.0], out: [-1.05, 2.9] },
  dining: { room: 'dining', label: 'Hide in the cupboard', at: [-2.62, 1.3, -0.86], y: 0, cam: [-2.62, 1.55, -0.42, 0.3, 0.14], from: [-0.4, -2.5], via: [-1.7, -2.45], stand: [-3.16, -1.95], leave: [0.2, -2.5], out: [-2.62, -1.45], door: 'dining' },
};
const NEAR = { study: 'study', parents: 'parents', living: 'hall', hallway: 'dining', dining: 'dining', kitchen: 'dining', burnt: 'study' };
const OPENING = ['The knocking came from the study.', 'Now I have the key.'];
const LIGHT = [0.42, 0.34, 0.4, 0.46, 0.34, 0.38, 0.95, 0.7];

export const THREE = {
  n: 3, name: 'The Family’s Secret', target: 540, extra: { calendar: 'study', suitcases: 'parents' }, hunted: true, people: ['boy'],
  goals: { open: 'Open the study with the key', diary: 'Read the father’s diary on the desk', pages: 'Find the 4 torn pages: {n} of 4', safe: 'Open the safe in the study', photo: 'Look closely at the photo in the safe', key: 'Take the burnt key', hide: 'Hide! It is coming', still: 'Do not move', listen: 'Listen' },
  goalNow: s => s.hide ? THREE.goals.still : s.round === 'warn' || s.round === 'here' ? THREE.goals.hide : '',
  tally: s => s.hide ? '' : s.round === 'warn' || s.round === 'here' ? s.rounds > 1 ? '' : 'The arrow shows a place to hide' : ({ open: 'It is the first door at the stairs', pages: next(s) ? next(s).hint : '', safe: 'Put in the 4 numbers, the oldest date first', key: 'It opens the burnt part of the house' })[s.step] || '',
  spot: s => s.room === 'hall' ? (s.y > 2.4 ? 'study' : 'hall') : NEAR[s.room] || 'hall',
  guide(g) {
    const { s } = g, safe = { x: SAFE[0], y: UP + 1.55, z: SAFE[1] + 0.2, floor: UP, room: 'study' };
    if (s.round === 'warn' || s.round === 'here') { const q = HIDE[this.spot(s)]; return { x: q.at[0], y: q.at[1] + 0.5, z: q.at[2], floor: q.y, room: q.room }; }
    if (s.step === 'open') return { x: -1.9, y: UP + 2.4, z: 0.1, floor: UP, room: 'hall' }; if (s.step === 'diary') return { x: DESK[0], y: UP + 1.25, z: DESK[1], floor: UP, room: 'study' };
    if (s.step === 'pages') { const q = next(s); return q && { x: q.spot[0], y: q.spot[1] + 0.35, z: q.spot[2], floor: q.room === 'parents' ? UP : 0, room: q.room, wait: 9 }; }
    if (['safe', 'photo', 'key'].includes(s.step)) return safe; return null;
  },
  clues: {
    diary: ['The father’s diary', 'Four pages are torn out. Their numbers, in the order of the days, open my safe.'],
    may: ['Diary page, 3 May', 'My son says someone sits beside his bed when we are asleep.'],
    june: ['Diary page, 19 June', 'He drew the woman again, all in black. People say that a witch was burned in our garden.'],
    august: ['Diary page, 8 August', 'He asks why we cannot see the person standing behind us.'],
    october: ['Diary page, 27 October', 'He said we must leave before... The rest is torn away.'],
    photo: ['The photo in the safe', 'The family stands in front of the house. The tall figure stands in the window behind them.'],
    calendar: ['The calendar in the study', 'Every day is crossed out until 27 October. After that, nobody crossed out a day again.'],
    suitcases: ['Three packed suitcases', 'Two big ones and a very small one. They wanted to leave, all three of them.'],
  },
  papers: {
    diary: { kind: 'book', head: '2 May', first: ['A quiet day. We had dinner in the garden.', 'My son laughed the whole evening.'], lines: ['I tore out four pages, so that nobody finds them together.', 'Their numbers, in the order of the days, open my safe.'] },
    may: { kind: 'page', seed: 3, head: '3 May', lines: ['My son says someone sits beside his bed when we are asleep.'] },
    june: { kind: 'page', seed: 11, head: '19 June', lines: ['He drew the woman again. All in black, with a burnt face.', 'People say that a witch was burned in our garden.'] },
    august: { kind: 'page', seed: 6, head: '8 August', lines: ['He asks why we cannot see the person standing behind us.'] },
    october: { kind: 'page', seed: 14, head: '27 October', lines: ['We pack tonight.', 'He said we must leave before'] },
  },
  numberOf: (s, id) => { const i = PAGES.findIndex(q => q.id === id); return i < 0 ? 0 : s.code[i]; }, // written large on the page
  start: { x: -1.5, y: UP, z: 1.15, yaw: 0.25 },

  cuts: {
    open: { secs: 10, frame(t, g) { const k = Math.min(1, t / 9), e = k * k * (3 - 2 * k), z = 4.5 - 3.25 * e; g.s.black = Math.max(0, 1 - t / 1.6); g.camera(-2.4 + 0.5 * e, Math.min(UP, (6.6 - z) / 5 * UP) + 1.5 + 0.018 * Math.sin(t * 5), z, 0, 0.10 - 0.12 * e, -8 * e); OPENING.forEach((x, i) => { if (g.passed(t, 1 + i * 4.2)) g.say(x, 'you', 3.8); }); for (let i = 0; i < 7; i++) if (g.passed(t, 1.2 + i * 1.1)) g.sound(i % 3 ? 'step' : 'board', 0.8); if (g.passed(t, 5.0)) { g.sound('knock', 0.7); g.sign('One last knock behind the study door.'); } } },
    // the photo comes nearer until only the window is left. Then something stands in the door
    photo: { secs: 12, frame(t, g) {
      const s = g.s, k = Math.min(1, t / 8), e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e; s.torch = true; s.beam = 0.16 * (1 - e) ** 2 + 0.012; if (t < 9.6) g.camera(mix(-1.9, -1.872), mix(UP + 1.18, UP + 1.123), mix(-4.15, -4.86), 0, mix(-0.12, -0.03), -14 * e); if (g.passed(t, 0)) { s.power = LIGHT.map(v => v * 0.8); g.sound('paper', 0.8); }
      if (g.passed(t, 0.6)) g.say('The family stands in front of this house.', 'you', 3.2); if (g.passed(t, 4.2)) { g.sound('dread', 0.9); g.say('Somebody is standing in the window behind them!', 'you', 3); } if (g.passed(t, 7.6)) { g.sound('heart', 1.2); g.say('It is the tall figure.', 'you', 2.4); }
      if (t >= 9.6) { const q = Math.min(1, (t - 9.6) / 0.5); s.beam = 0.8; g.camera(-2.0, UP + 1.55, -4.15, Math.PI * q, 0.02); } if (!g.big) return; if (g.passed(t, 9.3)) { s.figure = { x: -1.95, y: UP, z: -0.75, turn: Math.PI, mode: 'stand', lit: 1 }; g.doors.study.goal = g.doors.study.k = 1; } if (g.passed(t, 9.95)) { g.sound('sting', 1); g.shake(0.014, 0.8); } if (g.passed(t, 11.1)) { s.figure = null; g.sound('dead'); g.flicker(); } } },
    end: { secs: 13, frame(t, g) { // the child shows where the key belongs
      const s = g.s; if (g.passed(t, 0)) { s.power = [0.3, 0.2, 0, 1.0, 0, 0, 0.2, 0]; s.figure = null; s.torch = true; s.child = { x: 2.55, y: UP, z: 0.95, turn: -Math.PI / 2, mode: 'stand' }; for (const k of ['study', 'parents']) { g.doors[k].goal = g.doors[k].k = 0; } }
      const k = Math.min(1, t / 8), e = k * k * (3 - 2 * k); g.camera(-1.5 + 1.7 * e, UP + 1.45, 0.85, -Math.PI / 2, -0.06, -16 - 14 * k); s.beam = t < 8.6 ? 0.5 : 0; s.black = t < 1 ? 1 - t : t > 11.6 ? 1 : 0;
      if (g.passed(t, 1.2)) g.say('The child is here again.', 'story', 3); if (g.passed(t, 4.4)) { s.child.mode = 'point'; s.child.turn = -Math.PI / 2 + 0.5; g.sound('whisper', 1); g.say('Behind this door.', 'child', 3); } if (g.passed(t, 8.0)) g.flicker(); if (g.passed(t, 8.6)) { s.child = null; g.sound('dead', 0.8); } if (g.passed(t, 9.0)) g.say('The burnt door. That is where the fire was.', 'you', 2.5);
      if (t > 9.2 && t < 11.6) s.power[3] = 0.5 + 0.5 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.1)); if (g.passed(t, 10.4)) { g.sound('locked', 1.4); g.shake(0.012, 0.5); } if (g.passed(t, 11)) g.sound('knock', 1.4); if (g.passed(t, 11.6)) g.sound('dead'); } },
  },

  setup(g) {
    const { s, props, doors } = g; s.power = [...LIGHT]; s.torch = true; s.room = 'hall'; s.known = 1;
    const pick = l => l[Math.floor(g.random() * l.length)], shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(g.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
    // new numbers and new places in every game, so a code from a video does not help. All four numbers differ
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), order = shuffle([0, 1, 2, 3]);
    Object.assign(s, { code: digits, places: ROOMS.map((r, i) => ({ ...r, spot: pick(r.at), page: order[i], done: false })), pages: [], count: 0, step: 'open', round: '', roundT: 0, rounds: 0, side: 1, came: 0, tries: 0, stepT: 0 });
    BATTERIES.concat([['parents', -8.0, UP + 0.66, 1.92], ['study', -4.35, UP + 0.848, -3.52]]).forEach(([room, x, y, z], i) => { const q = new Shape(); q.lathe(0, -0.05, 0, [[0, 0], [0.026, 0], [0.026, 0.075], [0.025, 0.08]], 'metal', '#2d3a30', 12).lathe(0, 0.03, 0, [[0.026, 0], [0.026, 0.012], [0.010, 0.014], [0.009, 0.022], [0, 0.022]], 'metal', '#b08a45', 12); g.item('battery' + i, q, room, { x, y, z, show: true }); });
    s.places.forEach((r, i) => { const q = new Shape(); q.at(0, 0, 0, 0, -Math.PI / 2).picture(0, -0.135, 0.20, 0.27, 0.006, [128, 200, 256, 360], '#f1e7c9').home(); q.block(0, 0, 0, 0.20, 0.004, 0.27, 'plaster', '#cdbf98', 0); const [x, y, z] = r.spot; g.item('page' + i, q, r.room, { x, y, z, turn: g.random() * 1.2 - 0.6 }); });
    { const q = new Shape(), B = '#2b2622'; q.bar([-0.07, 0, 0], [0.07, 0, 0], 0.008, 0.007, 'char', B, 8); for (const [u, l] of [[0.045, 0.04], [0.062, 0.032]]) q.block(u, -0.003, l / 2, 0.011, 0.007, l, 'char', B, 0); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6; q.bar([-0.095 + Math.cos(a) * 0.027, 0, Math.sin(a) * 0.027], [-0.095 + Math.cos(b) * 0.027, 0, Math.sin(b) * 0.027], 0.006, 0.006, 'char', B, 6); } g.item('burntkey', q, 'study', { x: SAFE[0] - 0.02, y: UP + 0.66, z: SAFE[1] + 0.10, turn: 0.3 }); }
    for (const k of ['main1', 'main-1']) doors[k].lock = 'shut'; doors.burnt.goal = doors.burnt.k = 0; doors.burnt.lock = 'Locked. The handle is black from smoke.'; doors.mirror.lock = 'Locked.'; doors.end.lock = 'Locked. Cold air comes through the gap.'; doors.scratched.lock = 'Locked. The marks come from the inside.'; doors.study.lock = 'The study is locked. I need the key.'; doors.parents.lock = 'Locked.';
    for (const k of ['dining', 'living', 'kitchen']) { doors[k].lock = ''; doors[k].goal = doors[k].k = k === 'living' ? 0 : 1; }
    props.letter.show = false; props.lever.tilt = 2.3; props.note.show = false; props.windkey.show = props.clockdoor.show = true; props.clockdoor.turn = -2; Object.assign(props.chair, { x: 6.0, z: 6.35, turn: 2.2, solid: null }); g.hunter.start();
  },

  things(g) {
    const { s } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o }), pages = () => ['pages', 'safe'].includes(s.step), alarm = () => s.round === 'warn' || s.round === 'here';
    T('unlock', 'hall', () => [-1.9, UP + 1.15, 0], 'Open the study', () => this.unlock(g), { when: () => s.step === 'open', first: 1, far: 2.3 });
    T('diary', 'study', () => [DESK[0], UP + 0.85, DESK[1]], 'Read the diary', () => { s.step === 'diary' ? this.read(g) : g.clue('diary'); }, { when: () => !alarm() && s.step !== 'photo', first: 1, far: 2.3 });
    s.places.forEach((r, i) => T('page' + i, r.room, () => r.spot, 'Take the page', () => this.take(g, i), { her: () => PAGES[r.page].id === 'june', when: () => s.items['page' + i].show, first: 1, far: 2.4 }));
    for (const k in HIDE) T('hide_' + k, HIDE[k].room, () => HIDE[k].at, () => this.sees(g) ? 'It sees you here' : HIDE[k].label, () => this.sees(g) ? g.say('It sees me. I must get out of its sight first.', 'you', 3) : this.goIn(g, k), { when: () => alarm() && Math.abs(s.y - HIDE[k].y) < 1, first: 1, far: 2.4 });
    T('safe', 'study', () => [SAFE[0], UP + 1.0, SAFE[1] + 0.3], () => s.step === 'safe' ? 'Open the safe' : 'Look at the safe', () => s.step === 'safe' ? g.panel('safe') : g.say('It needs 4 numbers. They are on the torn pages.', 'you', 3.5), { when: () => !alarm() && (pages() || s.step === 'diary'), first: 1, far: 2.2 });
    T('photo', 'study', () => [SAFE[0], UP + 1.1, SAFE[1]], 'Look closely at the photo', () => this.photo(g), { when: () => s.step === 'photo', first: 1, far: 2.2 });
    T('burntkey', 'study', () => [SAFE[0], UP + 0.7, SAFE[1] + 0.1], 'Take the burnt key', () => { s.items.burntkey.show = false; g.sound('take'); g.goal('listen'); s.quiet = 1; g.say('The burnt key. It opens the burnt part of the house.', 'you', 3.4); g.after(3.6, () => g.finish()); }, { when: () => s.step === 'key' && s.items.burntkey.show, first: 1, far: 2.3 });
    T('calendar', 'study', () => [-0.9, UP + 1.55, -3.6], 'Look at the calendar', () => g.clue('calendar'), { when: () => !alarm() && !s.clues.includes('calendar') && s.step !== 'open', far: 2.2 });
    T('suitcases', 'parents', () => [-4.3, UP + 0.4, 3.4], 'Look at the suitcases', () => g.clue('suitcases'), { when: () => !alarm() && !s.clues.includes('suitcases'), far: 2.2 });
    for (let i = 0; i < 6; i++) T('battery' + i, i < 4 ? BATTERIES[i][0] : i === 4 ? 'parents' : 'study', () => { const b = s.items['battery' + i]; return [b.x, b.y, b.z]; }, 'Take the battery', () => { s.items['battery' + i].show = false; g.sound('take'); g.battery(); }, { when: () => s.items['battery' + i].show, first: 1 });
    return L;
  },

  unlock(g) { const { s, doors } = g, d = doors.study; d.lock = ''; d.goal = 1; d.rate = 0.55; g.hunter.map(); g.sound('fuse'); g.sound('door', 1.2); g.goal('diary'); g.say('This room is empty. But I heard somebody knocking in here!', 'you', 3.6); g.after(4, () => { if (s.step === 'diary') g.say('The father’s desk. A book lies on it.', 'you', 3.4); }); },
  read(g) {
    const { s, doors } = g; s.places.forEach((r, i) => { s.items['page' + i].show = true; });
    g.clue('diary', () => { g.goal('pages'); g.after(1.2, () => { const d = doors.parents; d.lock = ''; d.goal = 1; d.rate = 0.4; g.hunter.map(); g.sound('door', 1.2, -3.3, 0.8); g.sign('A door opens next to the study.', -3.3, 0.8); if (s.room === 'study' && !s.hide) g.teach('cupboard', 'That cupboard is big. I can hide in it.', 'you', 3.4); }); });
  },
  take(g, i) {
    const { s } = g, r = s.places[i], q = PAGES[r.page]; s.items['page' + i].show = false; r.done = true; s.pages.push(r.page); s.count++; g.progress(); s.reading = 2;
    g.clue(q.id, () => { if (s.count === 1) { s.round = 'rest'; s.roundT = 3; } if (s.count === 4) { g.goal('safe'); g.say('All 4 pages. Now I can open the safe.', 'you', 3.6); } });
  },
  // the numbers on the safe: called by the page that shows the four wheels
  tryCode(g, l) { const { s } = g; s.tries++; if (l.join() !== s.code.join()) { g.sound('locked'); return false; } g.sound('lever'); this.opened(g); return true; },
  opened(g) { const { s, props } = g; s.round = 'over'; g.hunter.sleep(); g.goal('photo'); g.tween(props.safedoor, { turn: -1.95 }, 1.4); g.after(0.3, () => g.sound('door', 0.9)); props.housephoto.show = true; s.items.burntkey.show = true; s.items.burntkey.dull = 1; g.say('It is open. A photo, and a burnt key.', 'you', 3.5); },
  photo(g) { const { s } = g; g.show('photo', () => { s.items.burntkey.dull = 0; s.power = [...LIGHT]; s.yaw = 0; s.pitch = -0.35; s.x = SAFE[0]; s.z = SAFE[1] + 1.05; g.clue('photo'); s.line.t = 5; g.goal('key'); }); },

  // ---- The rounds of the figure: steps far away, then it comes, and after a while it is gone again ----
  sees(g) { const h = g.s.hunt, s = g.s; return !!h && !(h.gone > 0) && h.near < 12 && g.hunter.clear(s.x, s.y + 1.5, s.z, h.x, h.y + 1.6, h.z); },
  rest(g, secs) { const { s } = g; g.hunter.sleep(); s.round = 'rest'; s.roundT = secs * (0.85 + g.random() * 0.3); s.came = 0; g.progress(); },
  rounds(g, dt) {
    const { s } = g; if (s.reading > 0) s.reading -= dt; if (!s.round || s.round === 'over' || s.hide) return; s.roundT -= dt;
    if (s.round === 'rest') { if (s.roundT > 0 || s.reading > 0 || s.grab) return; s.round = 'warn'; s.roundT = 9; s.stepT = 0; s.rounds++; s.side = g.random() < 0.5 ? -1 : 1; g.sound('dread', 0.8); g.teach('rounds', 'Those are heavy steps. She is walking through the house, I must hide!', 'you', 3.4); g.progress(); return; }
    if (s.round === 'warn') { if ((s.stepT -= dt) <= 0) { s.stepT = 1.05; const d = 4 + s.roundT * 1.3; g.sound('board', 1.5, s.x + s.side * d, s.z + d * 0.4); if (s.roundT > 6 && g.once('steps' + s.rounds)) g.sign('Heavy steps in the house.', s.x + s.side * d, s.z); } if (s.roundT <= 0) { s.round = 'here'; s.roundT = 45; s.came = 0; g.hunter.wake(0.05); s.hunt.met = 1; } return; }
    const h = s.hunt; if (!h) return this.rest(g, 40); if (!(h.gone > 0)) s.came = 1; else if (s.came) { g.teach('again', 'She is gone for now, but I know that she will come back.', 'you', 3); return this.rest(g, 38); } // looked at for long enough
    if (s.roundT <= 0 && !(h.look) && h.near > 4) this.rest(g, 38);
  },
  met(g, h, d) { const { s } = g; if (g.gap(9)) { s.lastScare = s.t; g.sound(d < 3.5 ? 'sting' : 'dread', 0.9); if (d < 3.5) g.shake(0.01, 0.4); } g.teach('still', 'She does not move while I look at her. I must not look away!', 'you', 3); },
  goIn(g, k) { const { s, doors } = g, q = HIDE[k]; g.hunter.sleep(); s.round = 'hidden'; s.hides = (s.hides || 0) + 1; [s.x, s.z] = q.out; s.torch = false; const [x, y, z, yaw, pitch] = q.cam; s.yaw = yaw; s.pitch = pitch; s.hide = { t: 0, x, y, z, yaw, slit: q.slit, q, k: s.hides === 1 ? 1 : 1.3 }; if (q.door) { doors[q.door].goal = 1; } g.sound(k === 'parents' ? 'sheet' : 'door_close', 1); s.black = 1; g.tween(s, { black: 0 }, 0.8); g.teach('cupboard'); g.progress(); },
  hiding(g, real) {
    const { s } = g, h = s.hide, q = h.q, t = real * h.k, at = a => t >= a && (h.last ?? -1) < a, f = s.seeker, go = (x, z, secs) => { f.mode = 'walk'; f.speed = 0.85; g.tween(f, { x, z, turn: face(f.x, f.z, x, z) }, secs / h.k); }; s.torch = false; const lamp = { study: 6, parents: 7, hall: 0, dining: 4 }[q.room]; s.power[lamp] = t < 11 ? (q.room === 'parents' ? 1.5 : 0.55) + 0.2 * Math.sin(real * 17) * Math.sin(real * 5.3) : LIGHT[lamp];
    if (at(1.4)) { g.sound('board', 1.4, ...q.from); g.sign('Slow steps come nearer.', ...q.from); } if (at(2.4)) { s.seeker = { x: q.from[0], y: q.y, z: q.from[1], turn: face(...q.from, ...q.via), mode: 'walk', speed: 0.85, lit: q.room === 'parents' ? 1 : 0 }; g.tween(s.seeker, { x: q.via[0], z: q.via[1] }, 1.6 / h.k); g.sound('dread', 1); }
    if (at(4.0)) go(...q.stand, 2.2); if (at(6.2)) { f.mode = 'stand'; f.speed = 0; g.tween(f, { turn: face(f.x, f.z, h.x, h.z), lit: 1 }, 1.0 / h.k); g.sound('breath', 1.4); } if (at(7.2)) g.sound('heart', 1.4); if (at(8.0)) g.sound('heart', 1.4);
    if (at(8.8)) { if (q.room !== 'parents') g.tween(f, { lit: 0 }, 0.8); go(...q.via, 1.8); } if (at(10.6)) go(...q.leave, 1.8); if (at(12.3)) { s.seeker = null; g.sound('board', 0.7, ...q.leave); } if ([3, 3.8, 4.6, 5.4, 9.4, 10.2, 11.2].some(at)) g.sound('board', 1.0, ...q.via);
    if (s.seeker) s.seeker.y = q.y; s.figure = s.seeker ? { ...s.seeker } : null; h.last = t;
    if (t > 13) { s.figure = s.seeker = null; s.hide = null; s.power = [...LIGHT]; s.torch = true; s.fear = Math.min(s.fear, 0.3); s.pitch = 0; g.sound(q.room === 'parents' ? 'sheet' : 'door', 0.7); g.teach('time', 'It is gone. Now I have some time.', 'you', 3); this.rest(g, 62); }
  },

  events(g, dt) { const { s, props } = g; this.rounds(g, dt); { const h = props.dollhead; if (s.room !== 'living' || !g.sees(h.x, h.y, h.z, 0.5)) h.turn = Math.atan2(s.x - h.x, s.z - h.z); } if (s.room === 'kitchen' && Math.random() < dt * 0.35) g.sound('drip', 0.7, 6.6, -5.1); },

  notes: s => [['The father’s diary', s.clues.includes('diary')], ['4 torn pages', s.count >= 4], ['The safe in the study', ['photo', 'key', 'listen'].includes(s.step)], ['The key to the burnt part', s.step === 'listen']],
  help(g) { const { s } = g; if (s.step === 'pages') { const q = next(s); return q ? [q.spot[0], q.spot[2], q.room, q.tip] : null; } if (s.step === 'diary') return [DESK[0], DESK[1], 'study', 'The diary lies on the desk in the study.']; if (s.step === 'safe') return [SAFE[0], SAFE[1], 'study', 'The safe stands in the study, across from the door.']; return null; },
};
function next(s) { return s.places && s.places.find(r => !r.done); } // the next page of the arrow

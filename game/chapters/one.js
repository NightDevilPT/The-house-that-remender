// Chapter 1: The Villa. You come in, the door shuts, and you have to bring the power back.
// Places and texts stand at the top. What happens and when is in "events" and in the things the player can use.
import { Shape } from '../kit.js';

// Where the three fuses can be. In every game: one in a drawer, one below a sheet, one in the open
const DRAWERS = ['drawer1', 'drawer2', 'drawer3', 'drawer4'], SHEETS = ['sheet1', 'sheet2', 'sheet3'];
export const OPEN = [
  ['living', 9.78, 1.335, 4.72, 'Look above the fireplace.'], ['living', 7.52, 0.46, 4.5, 'Look on the low table in the living room.'], ['dining', -4.35, 0.80, -2.62, 'Look on the dining table.'],
  ['kitchen', 3.74, 1.41, -2.95, 'Look on the kitchen shelf with the jars.'], ['kitchen', 3.86, 0.81, -5.0, 'Look on the kitchen table.'], ['hallway', -0.92, 0.52, -9.68, 'Look on the chair at the end of the hallway.'],
];
const DRAWER_TIP = { hall: 'Look in the drawers of the hall table.', kitchen: 'Look in the drawers of the long kitchen cupboard.' }, SHEET_TIP = { sheet1: 'Look under the sheets on the armchairs.', sheet2: 'Look under the sheets on the armchairs.', sheet3: 'Look under the sheet of the tall figure.' };
export const BATTERIES = [['hall', 2.94, 0.87, 2.42], ['living', 9.0, 1.0, 0.42], ['dining', -4.55, 1.47, -5.0], ['kitchen', 6.55, 0.915, -6.95]];
const WATCHER = [[0.62, -10.25, 0.12], [-0.62, -7.0, -0.05], [0.55, -4.0, 0.1], [-0.5, -1.35, 0]]; // the white sheet in the hallway comes nearer

const HOLE = [3.75, 13.7]; // x, z
const OPENING = ['Everyone in the neighbourhood knows the old villa.', 'A happy family lived here, until a fire took their only son.', 'His parents left the country and never came back.', 'The gate was locked for years. Tonight it is open.'];

export const ONE = {
  n: 1, name: 'The Villa', target: 300, extra: { marks: 'dining', stove: 'kitchen' },
  goals: { path: 'Go through the garden to the old door', enter: 'Go inside', locked: 'Try the door', fuses: 'Find 3 fuses: {n} of 3', box: 'Put the fuses in the kitchen fuse box, below the red light', lever: 'Pull the lever', listen: 'Listen' },
  clues: {
    letter: ['A letter from a neighbour', 'Your son waves to me every evening. Who is the woman behind him?'],
    marks: ['Lines on the dining room wall', 'Somebody measured a growing child here. One line is much higher: 2 metres 30.'],
    stove: ['The kitchen stove', 'They say the fire began here. But the wall behind the stove is hardly black.'],
  },
  papers: { letter: { kind: 'letter', seed: 5, head: 'Dear neighbours,', lines: ['Your son waves to me from his window every evening. He is a sweet boy.', 'But I must ask you something.', 'Who is the woman behind him, all in black?'], sign: 'Your neighbour' } },
  start: { x: 0.15, z: 27.4, yaw: 0 }, again: { x: 0.15, z: 27.4, yaw: 0 },

  // ---- Short scenes: at the start and at the end. Both can be skipped ----
  cuts: {
    open: { secs: 19, frame(t, g) { const k = Math.min(1, t / 19), e = k * k * (3 - 2 * k); g.camera(0.9 - 0.75 * e, 0.75 + 0.45 * e, 32.6 - 5.2 * e, -0.05 + 0.05 * e, 0.17 - 0.12 * e, -8 * (1 - e)); g.s.black = Math.max(0, 1 - t / 2.5); OPENING.forEach((x, i) => { if (g.passed(t, 1 + i * 4.5)) g.say(x, 'story', 4); }); if (g.passed(t, 9.6)) g.lightning(1); } },
    end: { secs: 13.5, frame(t, g) { // from the floor of the hall, up to the empty landing
      const s = g.s; if (g.passed(t, 0)) { s.power = [1, 1, 1, 1, 1, 1]; s.sway = 0; } const k = Math.min(1, t / 10), hit = [3.0, 4.6, 6.2]; g.camera(0.75, 1.5, 6.9 - 1.3 * k, 0.05, 0.12 + 0.30 * Math.min(1, t / 4), -6 * k); s.black = t < 0.8 ? 1 - t / 0.8 : t > 9.5 ? 1 : 0;
      hit.forEach((a, i) => { if (g.passed(t, a)) { g.sound('knock', 1.3 + i * 0.1); g.shake(0.012 + i * 0.006, 0.5); s.sway = 1 + i; s.power = s.power.map((v, n) => n === 0 ? [0.7, 0.45, 0.2][i] : [0.8, 0.5, 0.25][i]); if (!g.tune.sound) /* a sound, not a line: the text is only for those who play without sound */ g.say(['Knock...', 'Knock... Knock...', 'Knock... Knock... Knock...'][i], 'house', i < 2 ? 1.5 : 3); } });
      if (g.passed(t, 8.0)) { s.power = [0, 0, 0, 0, 0, 0]; g.sound('dead'); } if (!g.big) return;
      // for one second every lamp burns again, and somebody stands up there
      if (t > 8.5 && t < 9.5) { g.camera(0.75, 1.5, 5.4, 0.13, 0.60, -30 - 6 * (t - 8.5)); s.black = 0; } if (g.passed(t, 8.5)) { s.figure = { x: 0.15, y: 3.55, z: 0.9, turn: 0.1, mode: 'stand' }; s.power = [1.6, 1, 1, 1.6, 1, 1]; s.sway = 0.5; g.sound('sting', 0.9); g.shake(0.012, 0.8); } if (g.passed(t, 9.5)) { s.figure = null; s.power = [0, 0, 0, 0, 0, 0]; s.black = 1; g.sound('dead'); } } },
  },

  // ---- Before the start: where everything is ----
  setup(g) {
    Object.assign(g.props.pit, { x: HOLE[0], z: HOLE[1], turn: 0.4, show: true });
    const { s, props, doors } = g, pick = l => l[Math.floor(g.random() * l.length)];
    Object.assign(s, { fuses: 0, placed: 0, got: {}, drawers: {}, sheets: {}, seenRooms: {}, watcher: 0, watcherT: 0 }); s.power = [0.42, 0, 0, 1, 0, 0]; s.torch = false;
    s.hidden = { drawer: pick(DRAWERS), sheet: pick(SHEETS), open: pick(OPEN) };
    for (let i = 0; i < 3; i++) { const q = new Shape(); q.lathe(0, -0.055, 0, [[0, 0], [0.022, 0], [0.022, 0.025], [0.019, 0.026], [0.019, 0.084], [0.022, 0.085], [0.022, 0.11], [0, 0.11]], 'metal', '#b08a45', 12).lathe(0, -0.03, 0, [[0.0205, 0], [0.0205, 0.06]], 'marble', '#d9d2bf', 12); g.item('fuse' + i, q, 'hall'); }
    BATTERIES.forEach(([room, x, y, z], i) => { const q = new Shape(); q.lathe(0, -0.05, 0, [[0, 0], [0.026, 0], [0.026, 0.075], [0.025, 0.08]], 'metal', '#2d3a30', 12).lathe(0, 0.03, 0, [[0.026, 0], [0.026, 0.012], [0.010, 0.014], [0.009, 0.022], [0, 0.022]], 'metal', '#b08a45', 12); g.item('battery' + i, q, room, { x, y, z, show: true }); });
    { const q = new Shape(); q.ball(0, 0, 0, 0.022, 'metal', '#c8260f'); g.item('signal', q, 'kitchen', { x: 2.23, y: 2.06, z: -8.42, show: true, red: true }); } // the red lamp on the fuse box, so that it can be found in the dark
    { const [room, x, y, z] = s.hidden.open; g.put('fuse2', room, { x, y, z, roll: Math.PI / 2, turn: 0.6, show: true }); }
    doors.burnt.goal = doors.burnt.k = 0; doors.burnt.lock = 'Locked. The handle is black from smoke.'; doors.mirror.lock = 'Locked.'; doors.study.lock = 'Locked.'; doors.end.lock = 'Locked. Cold air comes through the gap.'; doors.main1.lock = doors['main-1'].lock = ''; doors.scratched.lock = 'Locked. The marks come from the inside.';
    g.goal('path');
  },

  // ---- What the player can use. at: place, label: the word on the button, room: must be in the same room ----
  things(g) {
    const { s, props, doors } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o });
    T('main', 'outside', () => [0, 1.2, 8.1], 'Push the door', () => { if (s.step !== 'path') return; for (const e of ['main1', 'main-1']) { doors[e].goal = 1; doors[e].rate = 0.42; } g.sound('door'); g.after(0.9, () => g.sound('door', 0.7)); g.goal('enter'); }, { when: () => s.step === 'path', push: 1, far: 2.3 });
    T('letter', 'outside', () => [props.letter.x, props.letter.y, props.letter.z], 'Take the letter', () => { props.letter.show = false; g.sound('paper'); g.clue('letter'); }, { when: () => props.letter.show, again: [] });
    T('trydoor', 'hall', () => [0, 1.2, 8], 'Try the door', () => { g.sound('locked'); if (s.step === 'locked') { g.say('It does not move. Not even a little.', 'you'); g.after(3.4, () => { g.say('And there is no light. Old houses have a fuse box, mostly in the kitchen.', 'you', 5); g.goal('fuses'); g.after(6, () => { if (!s.fuses) g.teach('fuses', 'Fuses can be in a drawer, under a sheet or on a table.', 'you', 5); }); }); } else g.say('It does not move.', 'you', 2.5); }, { when: () => s.step !== 'enter' && s.step !== 'path', push: 1 });
    for (const d of DRAWERS) { const p = props[d], room = p.room, dir = [Math.sin(p.turn), Math.cos(p.turn)], home = [p.x, p.z], at = () => [p.x, p.y + 0.12, p.z]; T(d, room, at, 'Open the drawer', () => { s.drawers[d] = 1; g.sound('drawer'); g.tween(p, { x: home[0] + dir[0] * 0.26, z: home[1] + dir[1] * 0.26 }, 0.5); if (d === s.hidden.drawer) g.after(0.25, () => g.put('fuse0', room, { x: home[0] + dir[0] * 0.13, y: p.y + 0.075, z: home[1] + dir[1] * 0.13, roll: Math.PI / 2, turn: p.turn + 0.5, show: true })); else g.after(0.6, () => g.say({ drawer1: 'Old gloves. They are much too small for me.', drawer2: 'Only dust.', drawer3: 'Spoons and burnt matches.', drawer4: 'Old keys. None of them is for the main door.' }[d], 'you', 3)); }, { when: () => !s.drawers[d] }); }
    for (const d of SHEETS) { const p = props[d]; T(d, 'living', () => [p.x, d === 'sheet3' ? 1.2 : 0.75, p.z], 'Pull off the sheet', () => { s.sheets[d] = 1; p.solid = null; g.sound('sheet'); g.tween(p, { fall: 1 }, 0.85); const fuse = d === s.hidden.sheet; if (fuse) g.after(0.5, () => g.put('fuse1', 'living', { x: p.x + (d === 'sheet3' ? -0.1 : 0.04), y: d === 'sheet3' ? 0.035 : 0.49, z: p.z + (d === 'sheet3' ? -0.1 : 0), roll: Math.PI / 2, turn: 1, show: true }));
      if (d === 'sheet3') g.after(0.9, () => { g.say('There is nobody under this sheet! Then what was holding it up?', 'you', 4); g.fright(0.12); g.sound('dread'); }); else if (!fuse) g.after(0.9, () => g.say('Only an old armchair.', 'you', 2.5)); if (g.once('clock')) g.after(3.2, () => { g.sound('chime', 0.9, props.sheet3.x, 0.23); g.sign('The clock strikes. It has not worked for years.', 5.75, 0.23); }); }, { when: () => !s.sheets[d], far: 2.2 }); }
    for (let i = 0; i < 3; i++) T('fuse' + i, null, () => [s.items['fuse' + i].x, s.items['fuse' + i].y, s.items['fuse' + i].z], 'Take the fuse', () => { s.items['fuse' + i].show = false; s.got['fuse' + i] = 1; s.count = ++s.fuses; g.sound('take'); g.progress(); if (s.fuses === 3) this.lastFuse(g); else g.say(s.fuses === 1 ? 'A fuse. The box needs three of them.' : 'One is still missing.', 'you', 3); }, { when: () => s.items['fuse' + i].show && !s.items['fuse' + i].dull, room: () => s.items['fuse' + i].room, first: 1, floor: 1 });
    BATTERIES.forEach((b, i) => T('battery' + i, b[0], () => [b[1], b[2], b[3]], 'Take the battery', () => { s.items['battery' + i].show = false; g.sound('take'); g.battery(); }, { when: () => s.items['battery' + i].show, first: 1 }));
    T('hole', 'outside', () => [HOLE[0], 0.12, HOLE[1]], 'Look at the hole', () => { s.done.hole = true; g.say('Somebody has dug here, under the dead tree. The hole is empty.', 'you', 4); }, { old: () => s.done.hole, far: 3.2 });
    T('marks', 'dining', () => [-1.45, 1.45, -3.42], 'Look at the lines', () => g.clue('marks'), { when: () => !s.clues.includes('marks') });
    T('stove', 'kitchen', () => [3.9, 1.15, -8.3], 'Look at the stove', () => g.clue('stove'), { when: () => !s.clues.includes('stove'), far: 2.3 });
    T('photo', 'living', () => [9.95, 2.0, 4.2], 'Look at the photo', () => { s.photo = 1; g.say('A family photo. Somebody has scratched out every face!', 'you', 4); }, { old: () => s.photo, far: 2.4 });
    T('doll', 'living', () => [5.62, 0.75, 3.55], 'Look at the doll', () => { s.doll = 1; g.say('A doll. There is no dust on it.', 'you', 3.5); }, { old: () => s.doll });
    T('box', 'kitchen', () => [2.25, 1.6, -8.5], () => s.step === 'box' ? 'Put in a fuse' : 'Look at the fuse box', () => { if (!s.boxOpen) { s.boxOpen = 1; g.sound('drawer'); g.tween(props.boxdoor, { turn: -2.0 }, 0.6); } if (s.step === 'fuses') return g.say(s.fuses ? 'It needs three fuses. I have {n}.' : 'Three fuses are missing.', 'you', 3, { n: s.fuses });
      const i = s.placed++; g.put('fuse' + i, 'kitchen', { x: 2.09 + i * 0.16, y: 1.74, z: -8.50, roll: 0, turn: 0, show: true, dull: 1 }); g.sound('fuse'); if (s.placed === 3) g.goal('lever'); }, { when: () => ['fuses', 'box'].includes(s.step), far: 2.1 });
    T('lever', 'kitchen', () => [2.23, 1.5, -8.45], 'Pull the lever', () => this.powerOn(g), { when: () => s.step === 'lever', first: 1, far: 2.1 });
    return L;
  },

  // The last fuse: thunder, darkness, and a chair behind you
  lastFuse(g) {
    const { s, props } = g; g.goal('box'); g.lightning(2); g.sound('thunder', 1.3); g.shake(0.02, 0.9); g.fright(0.10); s.dead = 2.6; g.after(0.25, () => g.sound('dead'));
    g.after(1.3, () => { if (!g.big) return; g.sound('breath', 1.1); g.sign('Somebody breathes behind you.', s.x + Math.sin(s.yaw), s.z + Math.cos(s.yaw)); });
    g.after(1.5, () => { const c = props.chair, spot = g.behind(1.15, 0.24); if (!spot) return; c.x = spot[0]; c.z = spot[1]; c.y = 0; c.room = s.room; c.turn = Math.atan2(s.x - c.x, s.z - c.z); c.solid = null; s.chair = 1; /* not solid: it must never close a narrow way */ });
    g.after(2.7, () => g.say('Hello? Is anybody in this house?', 'you', 3));
  },
  powerOn(g) {
    const { s, props } = g; g.goal('listen'); s.items.signal.dull = 1; g.sound('lever'); g.tween(props.lever, { tilt: 2.3 }, 0.35); g.shake(0.006, 0.4); s.quiet = 1;
    const order = [5, 1, 4, 2, 0, 3]; order.forEach((n, i) => g.after(0.5 + i * 0.28, () => { s.power[n] = 0.5; g.sound('lamp', 0.7); })); for (let k = 0; k < 8; k++) g.after(2.3 + k * 0.09, () => { for (let n = 0; n < 6; n++) s.power[n] = k % 2 ? 1 : 0.35; });
    g.after(3.4, () => g.say('The lights come on. You can breathe again.', 'story', 4)); g.after(8.2, () => g.finish());
  },

  // ---- Every frame: what the house does. g.once(name) is true only the first time ----
  events(g, dt) {
    const { s, props, doors, tune } = g, playing = ['fuses', 'box', 'lever'].includes(s.step), found = s.fuses;
    // garden: the swing, somebody at the window, the gate
    props.swing.tilt = 0.20 * Math.sin(s.t * 1.9); if (s.room === 'outside' && s.z < 22 && Math.floor(s.t * 0.605) !== Math.floor((s.t - dt) * 0.605)) g.sound('swing', 0.8, 3.7, 15.5);
    if (s.room === 'outside' && s.z < 20.5 && g.once('gate')) { for (const [k, a] of [['gate1', 0.02], ['gate2', Math.PI - 0.02]]) g.tween(props[k], { turn: a }, 1.5, 'in'); g.sound('gate', 1, 0, 24); g.after(1.5, () => { s.gateShut = 1; g.sign('The gate falls shut behind you.', 0, 24); g.fright(0.05); }); }
    if (s.room === 'outside' && s.z < 17.5 && s.z > 11.5 && g.big && g.sees(0, 5.2, 8, 0.86) && g.once('window')) { s.figure = { x: 0, y: 4.0, z: 7.8, turn: 0, mode: 'stand' }; s.power[0] = 1; g.lightning(1.6); g.sound('dread', 0.8); g.after(1.5, () => { s.figure = null; s.power[0] = 0.42; }); g.after(1.8, () => g.say('Was somebody standing at that window?', 'you', 4)); }
    // earth that somebody has dug up under the dead tree: the first trace of the grave, see chapter 7
    if (s.room === 'outside' && s.z < 17 && s.z > 11 && !s.line && g.sees(HOLE[0], -0.2, HOLE[1], 0.9) && Math.hypot(s.x - HOLE[0], s.z - HOLE[1]) < 6 && g.once('hole')) g.say('Somebody has dug here, under the dead tree. The hole is empty.', 'you', 4);
    // the door falls shut
    if (s.step === 'enter' && s.room === 'hall' && s.z < 6.1) { for (const e of ['main1', 'main-1']) { doors[e].goal = 0; doors[e].rate = 9; doors[e].lock = 'shut'; } g.goal('locked'); g.sound('slam', 1.5); g.shake(0.03, 0.6); g.fright(0.16); s.sway = 2; g.tween(s, { sway: 0 }, 9); s.clockOn = 1;
      g.after(0.5, () => { g.lightning(2.2); g.sound('thunder', 1.3); }); g.after(0.9, () => { s.power = [0, 0, 0, 0, 0, 0]; g.sound('dead'); }); g.after(1.6, () => g.say('Seriously? What is wrong with this door?', 'you', 4)); s.askTorch = 1; }
    if (!playing) return;
    s.seenRooms[s.room] = (s.seenRooms[s.room] || 0) + dt; const been = s.seenRooms;

    // the white sheet in the hallway comes nearer whenever nobody looks at it
    { const w = props.watcher, seen = s.room === 'hallway' || s.room === 'hall' ? g.sees(w.x, 1.2, w.z, 0.55) : false; s.watcherT += seen ? 0 : dt; if (w.show && been.hallway > 1.5 && !seen && s.watcherT > 14 && Math.hypot(w.x - s.x, w.z - s.z) > 3.2) { s.watcherT = 0; const n = ++s.watcher; if (n < WATCHER.length && Math.hypot(WATCHER[n][0] - s.x, WATCHER[n][1] - s.z) > 2.6) { [w.x, w.z, w.turn] = WATCHER[n]; s.watcherNew = n; } else if (n >= WATCHER.length) { w.show = false; Object.assign(props.heap, { show: true, x: w.x, z: w.z }); s.watcherNew = 9; } else { s.watcher--; s.watcherT = 8; } g.hunter.map(); }
      if (s.watcherNew && (w.show ? g.sees(w.x, 1.2, w.z, 0.8) : g.sees(props.heap.x, 0.3, props.heap.z, 0.8)) && (s.room === 'hallway' || (s.room === 'hall' && Math.abs(s.x) < 1.3))) { const n = s.watcherNew; s.watcherNew = 0; g.sound('dread', 0.9); g.fright(0.08); g.say(n === 1 ? 'Did that sheet move?' : n === 2 ? 'It is closer. I am sure of it.' : n === 3 ? 'It stands right at the hall now.' : 'Now the sheet is empty.', 'you', 3.5); } }
    // the doll always looks at you, but its head only turns when you look away
    { const h = props.dollhead; if (!g.sees(h.x, h.y, h.z, 0.5) || s.room !== 'living') h.turn = Math.atan2(s.x - h.x, s.z - h.z); }
    // steps that stop when you stop
    if (s.room === 'hallway' && been.hallway > 7 && found > 0 && g.gap(12) && g.once('steps')) { s.follow = 7; g.sign('Steps behind you.', s.x + Math.sin(s.yaw), s.z + Math.cos(s.yaw)); }
    // a picture falls from the wall
    if (s.room === 'hallway' && been.hallway > 12 && s.z < -1.8 && s.z > -5.2 && g.gap() && g.once('faller')) { const f = props.faller; g.tween(f, { y: 0.66 }, 0.34, 'in'); g.after(0.34, () => { g.sound('smash', 1.2, f.x, f.z); g.tween(f, { roll: 0.35, tilt: 0.14, x: 1.1 }, 0.2); g.scare(0.14, 0.012); }); }
    // the chairs in the dining room
    if (s.room === 'dining' ? been.dining > 7 && !['seat0', 'seat1', 'seat3', 'seat4', 'sitter1', 'sitter2'].some(k => g.sees(props[k].x, 0.8, props[k].z, 0.62)) : been.dining > 3) if (g.once('seats')) { for (const k of ['seat0', 'seat1', 'seat3', 'seat4', 'sitter1', 'sitter2']) { const p = props[k]; p.turn = Math.atan2(-1.45 - p.x, -2.5 - p.z); if (p.id.startsWith('seat')) { p.z += Math.sign(p.z + 2.75) * (Math.abs(p.z + 2.75) > 0.1 ? 0.10 : 0); } } s.seatsNew = 1; }
    if (s.seatsNew && s.room === 'dining' && g.sees(-4.7, 0.9, -2.75, 0.8)) { s.seatsNew = 0; g.sound('dread'); g.fright(0.10); g.say('All of them look at the door now.', 'you', 3.5); }
    // a child laughs, water drips
    if (s.room === 'kitchen') { if (Math.random() < dt * 0.35) g.sound('drip', 0.7, 6.6, -5.1); if (been.kitchen > 6 && g.gap(10) && g.once('laugh')) { g.sound('giggle', 0.8, 5, -6); g.sign('A child laughs above you.', 5, -6); g.fright(0.07); } }
    // the small bicycle rolls out from below the landing
    if (s.room === 'hall' && found > 0 && s.y < 1 && g.sees(1.6, 0.4, 1.6, 0.7) && s.z > 2.6 && Math.hypot(s.x - 1.1, s.z - 2.9) > 1.7 && g.gap(12) && g.once('trike')) { const p = props.trike; g.tween(p, { x: 1.05, z: 2.75, turn: 2.5 - 3.62 }, 2.8); for (let i = 0; i < 5; i++) g.after(i * 0.5, () => g.sound('squeak', 0.9, p.x, p.z)); g.after(2.9, () => g.sound('bell', 0.9, p.x, p.z)); g.sign('Something rolls.', 1.6, 1.6); g.scare(0.10, 0); }
    // a door closes by itself
    if (s.room === 'living' && been.living > 14 && doors.living.k > 0.9 && !g.sees(3.3, 1.2, 4.6, 0.4) && Math.hypot(s.x - 3.3, s.z - 4.6) > 2.2 && g.gap() && g.once('shut')) { doors.living.goal = 0; doors.living.rate = 0.35; g.sound('door_close', 1.1, 3.3, 4.6); g.sign('A door closes slowly.', 3.3, 4.6); g.fright(0.10); }
    // the chair behind you
    if (s.chair && !s.dead && g.sees(props.chair.x, 0.9, props.chair.z, 0.72)) { s.chair = 0; g.sound('sting', 1.1); g.scare(0.18, 0.02); g.say('That chair was at the window before. Who moved it?', 'you', 4); }
  },
  // The list in the notebook
  notes: s => s.step === 'fuses' ? [['One fuse is in a drawer', s.got.fuse0], ['One fuse is under a white sheet', s.got.fuse1], ['One fuse lies in the open', s.got.fuse2]] : [],
  // Where the arrow points. wait: seconds of searching in the right room before it shows the exact place
  guide(g) {
    const { s, props } = g, door = { x: 0, y: 1.6, z: 8, room: 'hall' }; if (s.step === 'path') return { ...door, room: 'outside' }; if (s.step === 'enter') return { x: 0, y: 1.4, z: 4.5, room: 'hall' }; if (s.step === 'locked') return door; if (s.step === 'box' || s.step === 'lever') return { x: 2.25, y: 2.0, z: -8.45, room: 'kitchen' }; if (s.step !== 'fuses') return null;
    const l = [], d = props[s.hidden.drawer], q = props[s.hidden.sheet], o = s.hidden.open, wait = 25; if (!s.got.fuse0) l.push({ x: d.x, y: d.y + 0.35, z: d.z, room: d.room, wait }); if (!s.got.fuse1) l.push({ x: q.x, y: 1.3, z: q.z, room: 'living', wait }); if (!s.got.fuse2) l.push({ x: o[1], y: o[2] + 0.3, z: o[3], room: o[0], wait }); return l.find(h => h.room === s.room) || l[0];
  },
  // Help after some time without progress: a small sound from a room where something is still hidden
  help(g) {
    const { s, props } = g; if (s.step === 'fuses') { const l = [], d = props[s.hidden.drawer], q = props[s.hidden.sheet], o = s.hidden.open; if (!s.got.fuse0) l.push([d.x, d.z, d.room, DRAWER_TIP[d.room]]); if (!s.got.fuse1) l.push([q.x, q.z, 'living', SHEET_TIP[s.hidden.sheet]]); if (!s.got.fuse2) l.push([o[1], o[3], o[0], o[4]]); return l.find(h => h[2] === s.room) || l[0]; }
    if (s.step === 'box' || s.step === 'lever') return [2.25, -8.5, 'kitchen']; if (s.step === 'locked') return [0, 8, 'hall']; return null;
  },
};

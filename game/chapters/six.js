// Chapter 6: Behind the Walls. A voice calls: I am here, come to me. It is the tall man. The real boy never speaks, he is afraid. He rolls
// his small red ball to show the way. One rule: do not follow the voice, follow the ball. Three pieces of a photo lie in the maze: he walks
// round the first, waits beside the second, and guards the third with a false, black ball. The whole photo shows where the boy hides.
import * as THREE from 'three';
import { Shape } from '../kit.js';
import { mid, cellAt, way, nextTo, COLS, ROWS, STEP, HATCH, LAST, NEST, PIPES, GAPS, CRATES, CRATE, DIARY, BEAR } from '../walls.js';

const START = [0, 7], CALLER = [4, 7], EAST = -Math.PI / 2, WEST = Math.PI / 2, NONE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const POST = [null, [2, 1], [8, 1], [7, 5], [5, 3]], ROUNDS = { 1: [[0, 1], [0, 4], [2, 2], [3, 3], [2, 1]], 3: [[7, 5], [8, 5], [8, 6], [7, 6]], 4: [[7, 3], [5, 3], [4, 5], [6, 4], [3, 3]] }; // where he is while the player looks for piece 1, 2, 3 and for the door
const BACK = [[3, 7], [1, 1], [7, 2], [7, 5]]; // after he caught the player: the place of the last piece
const DARKBALL = [7, 3], FORK = [4, 3]; // the black ball leads from the fork into his arms
const CALLS = ['I am here. Come to me.', 'This way. I am so alone.', 'Help me. I am here.', 'I found the way out. Come!'];
const MUSIC = [10, 6, 3], SEARCH = ['piece1', 'piece2', 'piece3', 'star'], RUNS = ['run'];
const turnTo = (x, z, a, b) => Math.atan2(a - x, b - z), same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1], steps = (a, b) => { const w = way(a, b); return w ? w.length - 1 : 99; }, looking = s => SEARCH.includes(s.step), has = (s, k) => s.clues.includes(k);
const gapSpot = i => { const [x, z, k, e] = GAPS[i]; return k === 2 ? [x, z - e * 0.45] : [x - e * 0.45, z]; }, gapYaw = i => { const [, , k, e] = GAPS[i]; return k === 2 ? (e > 0 ? 0 : Math.PI) : (e > 0 ? Math.PI / 2 : -Math.PI / 2); };

export const SIX = {
  n: 6, name: 'Behind the Walls', deep: true, target: 720, extra: { strings: 'walls', tally: 'walls', bear: 'hideout' }, hunted: true, people: ['boy'], torch: 0.2, musicSecs: s => MUSIC[Math.min(2, s.played++)],
  goals: { voice: 'Follow the voice', trap: 'Break free!', ball: 'Follow the red ball', piece1: 'Find 3 pieces of the photo', piece2: 'Find 3 pieces of the photo', piece3: 'Find 3 pieces of the photo', star: 'Find the small door from the photo', diary: 'Read the mother’s diary', listen: 'Listen', run: 'Run to the last door!', still: 'Do not move' },
  goalNow: s => s.hide ? SIX.goals.still : '',
  tally: s => s.hide ? 'She must not find me' : s.bang > 0 ? 'The pipe will bang in a moment. Go and hide!' : ({ voice: 'I hear the boy', ball: 'Do not follow the voice', piece1: 'Pieces: {n} of 3. If I run, she hears me', piece2: s.lured ? 'Pieces: {n} of 3. She went away. Quick!' : 'Pieces: {n} of 3. A loud noise calls her away', piece3: 'Pieces: {n} of 3. A black ball is not the boy’s', star: 'What is cut in the wood over the door?', diary: 'It lies beside the lamp', run: 'Follow the red ball' })[s.step] || '',
  guide: () => null, // the arrow does not know the way between the walls. The ball does
  clues: {
    piece1: ['The first piece of the photo', 'The boy with his red ball. His father’s hand lies on his shoulder.'],
    piece2: ['The second piece of the photo', 'His mother smiles. Behind her is a small door.'],
    piece3: ['The third piece of the photo', 'Over the small door a star is cut in the wood.'],
    whole: ['The whole photo', 'The boy stands in front of his secret place. It has a star over the door.'],
    diary1: ['The mother’s diary', 'At 11:10 a voice called our son. It was the burnt nun.'],
    diary2: ['The mother’s diary, next page', 'Dad came home at 11:40. They burned the photos in which the nun lives. The fire spread.'],
    diary3: ['The mother’s diary, last page', 'They called for their son. He was afraid that it was the voice again, and gave no answer.'],
    alone: ['New words in the diary', 'Now you are alone.'],
    strings: ['Photos on strings', 'She stands in every one of them. In the oldest one she smiles: Sister M., who helped us all.'],
    tally: ['Lines on the wall', 'The boy counted the nights in here. There are too many.'],
    bear: ['His old bear', 'A paper round its neck: Do not be afraid. Mum.'],
  },
  papers: {
    strings: { kind: 'pic', lines: ['Sister M., who helped us all.'] },
    piece1: { kind: 'pic', lines: [] }, piece2: { kind: 'pic', lines: [] }, piece3: { kind: 'pic', lines: [] },
    whole: { kind: 'pic', lines: ['My secret place. Only Mum and Dad know it.'] },
    diary1: { kind: 'page', seed: 5, head: 'After the fire', lines: ['At 11:10 a voice called our son.', 'He thought that it was his father.', 'It was the burnt nun.'] },
    diary2: { kind: 'page', seed: 8, lines: ['Dad came home at 11:40.', 'She lives in our photos. So we burned them all.', 'But the fire jumped to the curtains.'] },
    diary3: { kind: 'page', seed: 11, lines: ['We called for our son, again and again.', 'He gave no answer.', 'He thought that it was the voice again.'] },
    alone: { kind: 'page scrawl', seed: 14, lines: ['Now you are alone.'] },
  },
  start: { x: mid(...START)[0], y: 0, z: mid(...START)[1], yaw: EAST },

  cuts: {
    open: { secs: 11, frame(t, g) {
      const s = g.s, k = Math.min(1, t / 7), e = k * k * (3 - 2 * k), [x, z] = mid(...START); s.torch = true; s.beam = 0.75; s.black = Math.max(0, 1 - t / 1.6); g.camera(x - 0.35 + 0.35 * e, 1.5 + 0.012 * Math.sin(t * 5), z, EAST + 1.35 * (1 - e) + 0.12 * Math.sin(t * 0.8), 0.12 * (1 - e), -8 * e);
      if (g.passed(t, 1)) { g.say('Narrow passages. They go round and round behind the walls.', 'you', 4); g.sound('drip', 0.6); } if (g.passed(t, 4.2)) { g.sound('board', 0.8); g.sound('scratch', 0.5); } if (g.passed(t, 5.8)) { g.sound('whisper', 1.1); g.say('I am here. Come to me.', 'child', 2.8); } if (g.passed(t, 8.7)) g.say('The boy! He calls me.', 'you', 2.3); } },
    // the voice was his
    trap: { secs: 7.4, frame(t, g) {
      const s = g.s, [a, z] = mid(3, 7), [b] = mid(5, 7), k = Math.min(1, t / 4), e = k * k * (3 - 2 * k); if (g.passed(t, 0)) { s.trapX = s.x; s.trapY = s.yaw; s.figure = { x: b, y: 0, z, turn: Math.PI / 2, mode: 'stand', lit: 0.5 }; s.fear = Math.min(s.fear, 0.4); } s.torch = true; s.beam = t > 3.3 && t < 4.4 ? 0.1 + 0.6 * (Math.sin(t * 41) > 0.2 ? 1 : 0) : 0.8;
      const q = Math.min(1, t / 0.8), d = Math.atan2(Math.sin(EAST - s.trapY), Math.cos(EAST - s.trapY)); g.camera(a + 0.5 * e, 1.52, z, s.trapY + d * q * (2 - q), 0.02, -10 * e);
      if (g.passed(t, 0.6)) { g.say('There you are. Come to me.', 'child', 2.6); g.sound('whisper', 1); } if (g.passed(t, 3.3)) { g.sound('board', 1.3); g.tween(s.figure, { turn: -Math.PI / 2 }, 0.9); } if (g.passed(t, 4.3)) { s.figure.lit = 1; g.sound(g.big ? 'sting' : 'dread', 1.1); g.shake(0.02, 0.6); g.say('Come, my boy.', 'figure', 2); } if (g.passed(t, 5.6)) { s.figure.mode = 'walk'; s.figure.speed = 1.6; g.tween(s.figure, { x: a + 1.5 }, 1.7); g.sound('heart', 1.4); } if (g.passed(t, 6.5)) g.sound('heart', 1.5); } },
    // the boy opens. He does not speak yet
    found: { secs: 9.5, frame(t, g) {
      const s = g.s, d = g.doors.hideout, k = Math.min(1, t / 6), e = k * k * (3 - 2 * k), z = (NEST[1] + NEST[3]) / 2; if (g.passed(t, 0)) { d.lock = ''; d.goal = 0.05; d.rate = 0.2; s.power = NONE.map((v, i) => i === 9 ? 0.9 : 0); s.child = null; g.sound('knock', 0.7); } s.torch = true; s.beam = 0.5 * (1 - e);
      g.camera(NEST[0] - 1.1 + 1.5 * e, 1.5 - 0.12 * e, z, EAST + 0.05 * Math.sin(t), -0.03 - 0.1 * e, -6 * e); if (g.passed(t, 1.6)) { g.sound('door', 1); d.goal = 1; d.rate = 0.55; } if (g.passed(t, 2.6)) { s.child = { x: NEST[2] - 0.75, y: 0, z: z + 0.1, turn: -Math.PI / 2, mode: 'stand' }; } if (g.passed(t, 4.2)) g.say('Here you are. I finally found you.', 'you', 2.9); if (g.passed(t, 7.2)) g.say('He says nothing. He looks at the diary.', 'you', 2.3); } },
    // the boy speaks, and somebody has heard it
    truth: { secs: 15, frame(t, g) {
      const s = g.s, z = (NEST[1] + NEST[3]) / 2, k = Math.min(1, t / 7), e = k * k * (3 - 2 * k); if (g.passed(t, 0)) { s.child = { x: NEST[2] - 0.75, y: 0, z: z + 0.1, turn: -Math.PI / 2, mode: 'stand' }; g.doors.hideout.goal = 0; g.doors.hideout.rate = 1; } s.torch = true; s.beam = 0.25; g.camera(NEST[0] + 0.35 + 0.55 * e, 1.42, z - 0.05, EAST, -0.08, -12 * e);
      if (g.passed(t, 0.8)) g.say('So Dad did look for me.', 'child', 3.4); if (g.passed(t, 4.6)) g.say('Yes. They called for you, both of them.', 'you', 3.4); if (g.passed(t, 8.4)) g.say('I thought it was her again. So I was quiet.', 'child', 3.4); if (g.passed(t, 12)) { g.sound('scratch', 1.1); s.power[9] = 0.45; g.sign('A pen scratches over paper.'); } if (g.passed(t, 13.2)) { g.sound('dread', 0.8); g.say('The diary! Somebody writes in it.', 'you', 1.8); } } },
    dark: { secs: 8.6, frame(t, g) {
      const s = g.s, z = (NEST[1] + NEST[3]) / 2, d = g.doors.hideout, q = Math.max(0, Math.min(1, (t - 3.0) / 0.8)), w = q * q * (3 - 2 * q); if (g.passed(t, 0)) { s.torch = true; } s.beam = t < 0.5 ? 0.5 : t < 1.7 ? 0.5 * (Math.sin(t * 37) > 0 ? 1 : 0.1) : 0; if (g.passed(t, 0.5)) g.sound('fuse', 0.8); if (g.passed(t, 1.7)) { s.power[9] = 0.12; s.torch = false; g.sound('dead', 1.1); }
      g.camera(NEST[0] + 0.9 - 0.2 * w, 1.42, z - 0.05, EAST + Math.PI * w, -0.04, -4); if (g.passed(t, 1.9)) g.say('My torch is dead! I cannot see anything in here!', 'you', 1.8); if (g.passed(t, 3.1)) { d.goal = 1; d.rate = 2.6; g.sound('slam', 1.3); g.shake(0.02, 0.5); } if (g.passed(t, 4.0)) g.say('She is coming. To the last door!', 'child', 2.6); if (g.passed(t, 6.7)) { g.sound('ball', 1); g.say('Follow my ball. Run!', 'child', 1.9); } } },
    end: { secs: 9.5, frame(t, g) { // behind the last door: no room, only white light and a bell. The house shows an old memory, see seven.js
      const s = g.s; if (g.passed(t, 0)) { g.sound('slam', 1.4); s.child = null; s.torch = false; s.figure = null; } s.beam = 0; s.black = t < 1.4 ? 1 : 0; s.white = t < 1.4 ? 0 : Math.min(1, (t - 1.4) / 2.4); g.camera(s.x, s.y + 1.55, s.z, s.yaw, 0.02, -6 * Math.min(1, t / 4));
      if (g.passed(t, 0.3)) g.sound('breath', 0.8); if (g.passed(t, 2.2)) g.say('Light! I cannot see anything.', 'you', 2.6); if (g.passed(t, 3.6)) g.sound('bell', 1); if (g.passed(t, 5.4)) { g.sound('bell', 1); g.say('A bell. And I can smell grass.', 'you', 3); } } },
  },

  setup(g) {
    const { s, doors } = g; s.power = [...NONE]; s.torch = true; s.room = 'walls'; Object.assign(s, { step: 'voice', count: 0, tall: null, bang: 0, bangAt: null, lured: false, used: {}, played: 0, hasMusic: 1, soon: 1, callT: 2.5, lostT: 0, ball: null, foe: null, posts: 0, front: 0, noTorch: false, lost: 0, night: 0, pale: 0.2 }); doors.hideout.lock = 'Something small is locked from inside.'; doors.hideout.k = doors.hideout.goal = 0;
    // the boy's red ball with its white line, and the burnt one
    for (const [id, c, line, red] of [['ball', '#c81f14', '#eadfc6', 'ball'], ['foe', '#1b1614', '#9a9086', 0]]) { const q = new Shape(); q.add(new THREE.SphereGeometry(0.085, 24, 16), 'marble', c); q.add(new THREE.TorusGeometry(0.0835, 0.007, 8, 32), 'marble', line); if (id === 'foe') for (let i = 0; i < 3; i++) q.add(new THREE.TorusGeometry(0.083, 0.003, 5, 18, 1.5).rotateX(i * 1.3).rotateY(i * 2.1), 'marble', '#a39a8f'); g.item(id, q, 'walls', { y: 0.085, red }); }
    CRATES.forEach(([x, z], i) => { const q = new Shape(); q.block(0, 0, 0, 0.17, 0.004, 0.14, 'plaster', '#d8cdb0', 0).block(0.004, 0.004, 0.002, 0.145, 0.001, 0.115, 'cloth', ['#6b5a40', '#75614a', '#5c5040'][i], 0).ball(0.02, 0.004, 0, 0.022, 'plaster', '#b59f78', 0.1, 10); g.item('piece' + (i + 1), q, 'walls', { x, y: CRATE, z, turn: 0.5 + i, show: i === 0 }); });
    { const q = new Shape(); q.block(0, 0, 0, 0.17, 0.018, 0.23, 'cloth', '#4a2a28', 0.004).block(0.003, 0.018, 0, 0.155, 0.008, 0.215, 'plaster', '#d5c8a6', 0); for (let i = 0; i < 6; i++) q.block(0, 0.026, -0.08 + i * 0.03, 0.11, 0.001, 0.004, 'cloth', '#23355a', 0); g.item('diary', q, 'hideout', { x: DIARY[0] - 0.08, y: 0.34, z: DIARY[2] + 0.03, turn: -1.2, show: true }); }
    g.hunter.start();
  },
  go(g) { g.goal('voice'); g.sound('whisper', 1); },

  things(g) {
    const { s } = g, L = [], T = (id, room, at, label, act, o = {}) => L.push({ id, room, at, label, act, ...o }), quiet = () => looking(s) && !(s.hunt && s.hunt.near < 2.5);
    CRATES.forEach(([x, z], i) => T('piece' + (i + 1), 'walls', () => [x, CRATE, z], 'Take the piece of the photo', () => this.piece(g, i + 1), { when: () => s.step === 'piece' + (i + 1), first: 1, far: 1.9 }));
    PIPES.forEach(([x, z, k, e], i) => T('pipe' + i, 'walls', () => [k === 2 ? x : x - e * 0.2, 1.05, k === 2 ? z - e * 0.2 : z], 'Turn the wheel of the pipe', () => this.pipe(g, i), { when: () => looking(s) && !(s.bang > 0), first: 1, far: 1.7 }));
    GAPS.forEach((q, i) => T('gap' + i, 'walls', () => [gapSpot(i)[0], 1.2, gapSpot(i)[1]], 'Hide in the gap', () => this.goIn(g, i), { when: () => looking(s), far: 1.5 }));
    for (const k in HATCH) { const [c, r, a] = HATCH[k], [x, z] = mid(c, r), at = a === 2 ? [x, 1.2, z - STEP / 2 + 0.2] : k === 'star' ? [x + STEP / 2 - 0.2, 1.2, z] : [x - STEP / 2 + 0.2, 1.2, z]; T('hatch_' + k, 'walls', () => at, 'Knock on the small door', () => this.knock(g, k, [c, r]), { when: () => looking(s) && (k === 'star' ? s.step === 'star' : !s.done['shut ' + k]), first: k === 'star' ? 1 : 0, far: 1.7 }); }
    T('diary', 'hideout', () => [DIARY[0], 0.42, DIARY[2]], 'Read the diary', () => this.read(g), { when: () => s.step === 'diary', first: 1, far: 2.3 });
    T('bear', 'hideout', () => BEAR, 'Look at the bear', () => g.clue('bear'), { when: () => !has(s, 'bear') && s.step === 'diary', far: 2.0 });
    T('strings', 'walls', () => { const [x, z] = mid(4, 4); return [x, 1.95, z]; }, 'Look at the photos', () => g.clue('strings'), { when: () => !has(s, 'strings') && quiet(), far: 2.0 });
    T('tally', 'walls', () => { const [x, z] = mid(3, 5); return [x + STEP / 2 - 0.14, 1.3, z]; }, 'Look at the lines', () => g.clue('tally'), { when: () => !has(s, 'tally') && quiet(), far: 1.8 });
    T('last', 'walls', () => { const [x, z] = mid(...LAST); return [x - STEP / 2 + 0.2, 1.1, z]; }, 'Open the last door', () => this.out(g), { when: () => s.step === 'run', first: 1, far: 2.0 });
    return L;
  },

  // ---- The pieces ----
  piece(g, n) {
    const { s } = g; s.items['piece' + n].show = false; s.count = n; g.sound('take'); s.items.foe.show = false; s.foe = null; s.lured = false; s.bang = 0; g.clue('piece' + n, () => {
      s.cp = { step: SEARCH[n], clues: 0 }; if (n < 3) { s.items['piece' + (n + 1)].show = true; g.goal(SEARCH[n]); this.angry(g, n); g.after(0.8, () => g.say(n === 1 ? 'One piece. She becomes faster!' : 'Two pieces. She becomes faster again!', 'you', 3.2)); g.after(5, () => { if (!s.hunt) g.say(n === 1 ? 'She waits beside the next one. A loud noise can call her away.' : 'She guards the last one. And there are two balls now.', 'you', 4.2); }); }
      else g.after(0.3, () => g.clue('whole', () => { s.cp = { step: 'star' }; g.goal('star'); this.angry(g, 3); g.after(0.6, () => g.say('The boy hides behind a small door with a star!', 'you', 3.6)); })); });
  },
  // a piece is gone. He comes to look where it was, and then goes to his next place
  angry(g, n) { const { s } = g, t = s.tall; s.ball = null; s.items.ball.show = false; if (s.hunt) return; if (t && !(t.gone > 0)) { t.mode = 'noise'; t.to = BACK[n]; t.then = 2.5; t.list = null; g.sound('dread', 0.7, t.x, t.z); } else this.appear(g); },
  pipe(g, i) { const { s } = g; s.bang = 8; s.bangAt = i; s.tick = 0; g.sound('lever', 1.2); g.progress(); g.teach('pipe', 'The pipe fills with steam. It will bang! I must not stand here.', 'you', 3.6); },
  bangs(g, dt) {
    const { s } = g; if (!(s.bang > 0)) return; const [x, z] = PIPES[s.bangAt]; if ((s.tick -= dt) <= 0) { s.tick = Math.max(0.35, s.bang * 0.16); g.sound('click', 0.8, x, z); } if ((s.bang -= dt) > 0) return; s.bang = 0; for (const d of [0, 0.5, 1.0, 1.6]) g.after(d, () => g.sound(d ? 'knock' : 'slam', 1.6, x, z)); g.sign('The pipe bangs loudly.', x, z); g.shake(0.01, 0.4); const t = s.tall; if (!t || s.hunt) return; if (t.gone > 0) this.appear(g); t.mode = 'noise'; t.to = cellAt(x, z); t.then = 10; t.face = [x, z]; /* he looks at the pipe, not round */ t.list = null; s.lured = true; g.progress();
  },
  knock(g, k, cell) {
    const { s } = g; g.sound('knock', 0.8); if (k === 'star') { g.hunter.sleep(); s.tall = null; s.quiet = 1; s.items.ball.show = false; s.ball = null; g.goal('listen'); g.after(0.9, () => g.show('found', () => { Object.assign(s, { x: NEST[0] + 0.5, y: 0, z: (NEST[1] + NEST[3]) / 2, yaw: EAST - 0.25, pitch: -0.1, quiet: 0, fear: Math.min(s.fear, 0.2), torch: true }); s.child = { x: NEST[2] - 0.75, y: 0, z: NEST[1] + 0.55, turn: -Math.PI / 2, mode: 'stand' }; g.doors.hideout.goal = 0; g.goal('diary'); })); return; }
    s.done['shut ' + k] = true; g.after(0.8, () => { g.sound('scratch', 1.2); g.say(s.step === 'star' ? 'No answer. This is not the sign on the photo.' : 'Locked. And she heard me knock!', 'you', 3); if (s.tall && !s.hunt) { if (s.tall.gone > 0) this.appear(g); s.tall.mode = 'noise'; s.tall.to = cell; s.tall.then = 4; s.tall.list = null; } });
  },
  read(g) { const { s } = g; g.clue('diary1', () => g.after(0.3, () => g.clue('diary2', () => g.after(0.3, () => g.clue('diary3', () => { s.quiet = 1; g.goal('listen'); g.after(0.7, () => g.show('truth', () => { this.stay(g); g.after(0.2, () => g.clue('alone', () => g.show('dark', () => this.flee(g)))); })); }))))); },
  stay(g) { const { s } = g; Object.assign(s, { x: NEST[0] + 0.9, y: 0, z: (NEST[1] + NEST[3]) / 2, yaw: EAST, pitch: -0.1, vx: 0, vz: 0 }); },
  // ---- The last run: no torch, he comes from behind, and then he stands in front ----
  flee(g) {
    const { s, doors, props } = g; s.child = null; s.figure = null; s.hide = null; s.tall = null; s.noTorch = true; s.torch = false; s.quiet = 1; s.front = 0; s.night = 1.3; /* eyes get used to the dark */ s.pale = 1; s.breath = 1; s.tired = false; s.power = NONE.map((v, i) => i === 9 ? 0.12 : 0); doors.hideout.lock = ''; doors.hideout.k = doors.hideout.goal = 1; props.lastlight.show = true; const [x, z] = mid(9, 3); Object.assign(s, { x, y: 0, z, yaw: WEST, pitch: 0, vx: 0, vz: 0, safe: null, fear: Math.min(s.fear, 0.35), musicWait: 0 }); s.cp = { step: 'run' }; g.goal('run'); s.ball = null; this.ball(g, 0, true); s.rage = 1.25; g.hunter.map(); g.hunter.wake(9); Object.assign(s.hunt, { x: NEST[0] + 1.6, y: 0, z, gone: 0, hold: 1.6, met: 1 }); s.route = way([9, 3], LAST); },
  running(g) {
    const { s } = g; if (s.step !== 'run' || s.stuck) return; s.fear = Math.min(s.fear, 0.86); s.torch = false; const c = cellAt(s.x, s.z), h = s.hunt; if (h && h.gone > 0) h.gone = Math.min(h.gone, 1.5);
    if (!s.front && same(c, [4, 4])) { s.front = 1; const [x, z] = mid(3, 4); g.hunter.wake(9); Object.assign(s.hunt, { x: x - 0.2, y: 0, z, gone: 0, hold: 1.4, met: 1, turn: Math.PI / 2 }); s.shut = [[3, 4]]; s.ball = null; this.ball(g, 0, true); g.sound(g.big ? 'sting' : 'dread', 1.1); g.shake(0.02, 0.5); g.say('She is right in front of me! I have to go back!', 'you', 2.4); s.breath = 1; s.tired = false; }
    if (s.front === 1 && same(c, [3, 6])) { s.front = 2; g.sound('whisper', 1.2); g.say('Stay with me, my boy.', 'figure', 2.6); s.breath = Math.max(s.breath, 0.6); } if (s.front === 2 && c[0] === 0) { s.front = 3; g.say('Light under the door. There!', 'you', 2.4); }
  },
  out(g) { const { s } = g; g.hunter.sleep(); s.quiet = 1; s.ball = null; s.items.ball.show = false; g.goal('listen'); g.sound('door', 1.4); g.finish(); },

  // ---- He caught the player: again from the last piece ----
  retry(g, why) {
    const { s } = g; if (s.stuck) return true; if (s.step === 'trap' && why === 'caught') return false; const trap = s.step === 'trap'; s.stuck = 1; s.lost++; if (!trap) s.grabs++; s.near = null; s.reach = null; s.hide = null; s.hands = true; s.grab = null; const h = s.hunt || s.tall; if (h && why === 'caught') { s.yaw = Math.atan2(-(h.x - s.x), -(h.z - s.z)); s.pitch = 0.3; if (s.figure) s.figure.lit = 1; } g.sound(g.big ? 'sting' : 'dread', 1.2); g.shake(0.03, 0.5); g.tween(s, { black: 1 }, 1.0);
    g.after(1.9, () => { s.stuck = 0; g.hunter.sleep(); s.figure = null; s.tall = null; s.night = 0; s.bang = 0; s.lured = false; s.used = {}; s.played = 0; s.music = s.musicWait = 0; s.foe = null; s.ball = null; s.items.foe.show = s.items.ball.show = false; s.fear = 0.25; s.battery = Math.max(s.battery, 0.4); g.tween(s, { black: 0 }, 0.6);
      if (trap) { s.grabs = 0; this.attack(g); return; } if (s.step === 'run') { this.flee(g); g.say('Again! I must run.', 'you', 2.4); return; } if (s.step === 'voice') { const [x, z] = mid(...START); Object.assign(s, { x, y: 0, z, yaw: EAST, pitch: 0, vx: 0, vz: 0, safe: null, callT: 2.5 }); return; } /* he has not been met yet: the voice calls again */ const n = s.count, [x, z] = mid(...BACK[n]); Object.assign(s, { x, y: 0, z, pitch: 0, vx: 0, vz: 0, safe: null }); g.goal(SEARCH[n]); this.appear(g, 7); g.say(n ? 'Again, from the last piece.' : 'Again. She must not see me.', 'you', 3); }); return true;
  },
  attack(g) { const { s } = g, [a, z] = mid(3, 7); g.goal('trap'); Object.assign(s, { x: a + 0.5, y: 0, z, yaw: EAST, pitch: 0.05, vx: 0, vz: 0, torch: true, black: 0, quiet: 1, chances: Math.max(1, s.chances) + 1 }); g.hunter.wake(9); Object.assign(s.hunt, { x: a + 1.2, y: 0, z, gone: 0, hold: 0, met: 1 }); g.touch(s.hunt); },

  // ---- His own mind: he walks, waits and listens. When he has found the player, stalker.js moves him ----
  appear(g, far = 5) {
    const { s } = g, n = s.count + 1; let c = POST[n]; if (steps(cellAt(s.x, s.z), c) < far && n !== 2) { const l = []; for (let x = 0; x < COLS; x++) for (let z = 0; z < ROWS; z++) { const d = steps([x, z], cellAt(s.x, s.z)); if (d >= far && d <= far + 5) l.push([x, z]); } c = l[Math.floor(g.random() * l.length)] || c; } const [x, z] = mid(...c); s.tall = { x, z, turn: 0, mode: n === 2 ? 'stand' : 'walk', cell: c, path: [], i: 0, eye: 0, stepT: 0 };
  },
  hears(g) { const { s } = g, t = s.tall; if (!s.running || !t || t.gone > 0) return; const c = cellAt(s.x, s.z); if (steps(cellAt(t.x, t.z), c) > 6) return; if (t.heard > 0) return; t.heard = 2; t.face = null; t.mode = 'noise'; t.to = c; t.then = 3; t.list = null; g.sound('breath', 1, t.x, t.z); g.sign('She heard me run!', t.x, t.z); g.teach('hears', 'She heard me run! I must walk.', 'you', 3); },
  mind(g, dt) {
    const { s } = g; if (!looking(s) || s.stuck || s.grab) return; const me = cellAt(s.x, s.z), n = s.count; let t = s.tall; if (!t) { this.appear(g); t = s.tall; } t.heard = Math.max(0, (t.heard || 0) - dt); s.rage = 1 + 0.16 * n;
    if (s.hunt) { const h = s.hunt; if (h.gone > 0) { g.hunter.sleep(); t.gone = Math.max(5, 11 - n * 2); return; } const c = cellAt(h.x, h.z); s.lostT = steps(c, me) > 5 ? s.lostT + dt : 0; if (s.lostT > 3) { s.lostT = 0; g.hunter.sleep(); Object.assign(t, { x: h.x, z: h.z, mode: 'noise', to: me, then: 3, list: null, eye: 0, gone: 0 }); if (!s.line) g.say('She lost me.', 'you', 2.2); } return; }
    if (t.gone > 0) { s.figure = null; if ((t.gone -= dt) <= 0) this.appear(g, 5); return; }
    if (!s.hide) this.hears(g); const d = Math.hypot(t.x - s.x, t.z - s.z), front = Math.cos(Math.atan2(s.x - t.x, s.z - t.z) - t.turn), clear = d < 8 && g.hunter.clear(t.x, 1.8, t.z, s.x, 1.45, s.z), sees = clear && !s.hide && !(s.music > 0) && (d < 1.25 || (front > 0.3 && d < (s.torch ? 6.5 : 3.0)));
    t.eye = sees ? t.eye + dt * (d < 2.2 ? 3 : 1) : Math.max(0, t.eye - dt); if (t.eye > 0.55) { t.eye = 0; g.hunter.wake(9); Object.assign(s.hunt, { x: t.x, y: 0, z: t.z, turn: t.turn, gone: 0, hold: 0.5, met: 1 }); g.sound(d < 4 && g.big ? 'sting' : 'dread', 0.9); g.shake(0.012, 0.5); g.say(s.done.spotted ? 'She has seen me!' : 'She has seen me! Look at her, hide, or play the music box.', 'you', s.done.spotted ? 2.2 : 4); s.done.spotted = true; s.lostT = 0; return; }
    if (clear && g.gap(12) && g.sees(t.x, 1.6, t.z, 0.8)) { s.lastScare = s.t; g.sound('dread', 0.8); if (!s.done.there) { s.done.there = true; g.say('There she is. She has not seen me.', 'you', 2.8); } }
    // moving from cell to cell
    if (!(s.music > 0)) { const c = cellAt(t.x, t.z); let goal = null, speed = 0.95 + 0.13 * n;
      if (t.mode === 'noise') { goal = t.to; speed += 0.35; if (same(c, goal) && Math.hypot(t.x - mid(...c)[0], t.z - mid(...c)[1]) < 0.1) { goal = null; if (t.face) { const w = turnTo(t.x, t.z, ...t.face); t.turn += Math.atan2(Math.sin(w - t.turn), Math.cos(w - t.turn)) * Math.min(1, dt * 4); } else t.turn += dt * 0.9 * Math.sin(s.t * 1.1); if ((t.then -= dt) <= 0) { t.face = null; t.mode = n === 1 ? 'post' : 'walk'; s.lured = false; } } }
      else if (t.mode === 'post' || t.mode === 'stand') { goal = POST[n + 1]; if (same(c, goal) && Math.hypot(t.x - mid(...c)[0], t.z - mid(...c)[1]) < 0.1) { goal = null; t.mode = 'stand'; const [x, z] = CRATES[1], w = turnTo(t.x, t.z, x, z) + 0.5 * Math.sin(s.t * 0.5); t.turn += Math.atan2(Math.sin(w - t.turn), Math.cos(w - t.turn)) * Math.min(1, dt * 2); } }
      else { const l = ROUNDS[n + 1] || ROUNDS[4]; if (same(c, l[t.i % l.length])) t.i++; goal = l[t.i % l.length]; }
      let v = 0; if (goal) { const w = way(c, goal), to = mid(...(w && w.length > 1 && !(t.half && !same(c, t.half)) ? w[1] : w && w.length > 1 ? w[1] : c)); /* always to the middle of the next cell, never over a corner */ const [mx, mz] = mid(...c), ax = Math.abs(to[0] - mx) > 0.1, off = ax ? t.z - mz : t.x - mx, aim = Math.abs(off) > 0.06 && w && w.length > 1 ? [mx, mz] : to, l = Math.hypot(aim[0] - t.x, aim[1] - t.z); v = speed; if (l > 0.001) { const k = Math.min(1, speed * dt / l); const want = turnTo(t.x, t.z, ...aim); t.turn += Math.atan2(Math.sin(want - t.turn), Math.cos(want - t.turn)) * Math.min(1, dt * 6); t.x += (aim[0] - t.x) * k; t.z += (aim[1] - t.z) * k; } if ((t.stepT -= dt) <= 0) { t.stepT = 0.85; g.sound('board', 1.1, t.x, t.z); if (d < 5) g.sign('Slow steps are near.', t.x, t.z); } } t.v = v; } else t.v = 0;
    s.figure = { x: t.x, y: 0, z: t.z, turn: t.turn, mode: t.v ? (t.mode === 'noise' && !s.hide ? 'crawl' : 'walk') : 'stand', speed: t.v || 0, lit: s.hide ? 0.9 : 0.35 };
  },

  // ---- The voice. It is always him, so it also tells where he is ----
  calls(g, dt) {
    const { s } = g; if ((s.callT -= dt) > 0 || s.hide || s.stuck) return; const voice = s.step === 'voice', t = s.tall; if (!voice && !(looking(s) && t && !(t.gone > 0) && !s.hunt)) { s.callT = 3; return; } s.callT = voice ? 6.5 : 15 + g.random() * 7; const [x, z] = voice ? mid(...CALLER) : [t.x, t.z], k = (s.calls = (s.calls || 0) + 1) % CALLS.length; g.sound('whisper', 1.5, x, z); if (!s.line) g.say(CALLS[voice ? 0 : k], 'child', 2.6, undefined, [x, z]); const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz) || 1; s.sign = { text: 'The voice comes from there.', t: 2.8, side: Math.sign(Math.round((dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)) / l * 2)) };
  },
  voice(g) { const { s } = g; if (s.step !== 'voice') return; const [x, z] = mid(...CALLER); if (Math.abs(s.z - z) < 0.75 && s.x > x - STEP * 1.35 && s.x < x + STEP) { g.goal('listen'); s.quiet = 1; g.show('trap', () => this.attack(g)); } },
  freed(g) { // the player broke free: the torch flickers, he is gone, and a red ball comes out of the dark
    const { s } = g; if (s.step !== 'trap' || s.grab || s.stuck || !s.hunt) return; s.grabs = 0; s.chances = -1; s.quiet = 0; g.goal('ball'); g.after(1.3, () => { s.dead = 0.8; g.sound('dead', 0.9); g.hunter.sleep(); s.tall = null; }); g.after(2.6, () => g.say('That was not the boy! It is always her voice that calls me!', 'you', 3.8)); g.after(6.6, () => { this.ball(g, 1, true); }); g.after(8.2, () => g.say('A red ball! It is the boy. He is too afraid to speak.', 'you', 4)); g.after(12.5, () => { g.say('I follow the ball, never the voice.', 'you', 3.2); g.goal('piece1'); s.cp = { step: 'piece1' }; });
  },

  // ---- The balls. The red one waits at the next corner until the player comes, and rolls on ----
  aimOf(s) { return s.step === 'run' ? LAST : s.step === 'ball' ? [1, 7] : s.step === 'piece1' ? [1, 1] : s.step === 'piece2' ? !s.lured && !(s.bang > 0) ? [5, 0] : s.bang > 0 || (s.tall && steps(cellAt(s.tall.x, s.tall.z), [7, 1]) < 5) ? [7, 0] : [7, 1] : s.step === 'piece3' ? s.lured ? [7, 5] : [5, 5] : s.step === 'star' && s.idle > 45 ? [9, 3] : null; },
  ball(g, near, now) { const { s } = g, me = cellAt(s.x, s.z), to = this.aimOf(s); if (!to) return; const w = way(me, to, s.step === 'run' ? s.shut || [] : []) || way(me, to); s.ball = { cell: w[Math.min(w.length - 1, near ? 2 : 1)], w: [], wait: 0, far: 0 }; const [x, z] = mid(...s.ball.cell); Object.assign(s.items.ball, { x, z, y: 0.085, show: true }); g.sound('ball', 1.2, x, z); if (now) g.sign('A ball rolls over the boards.', x, z); },
  roll(g, dt) {
    const { s } = g, to = this.aimOf(s), run = s.step === 'run', me = cellAt(s.x, s.z), t = s.tall, i = s.items.ball; if (s.stuck) return; if (!to || s.quiet && !run) { i.show = false; s.ball = null; return; } if (s.step === 'ball' && !s.ball) return; if (!s.ball) { this.ball(g, 0); return; } const b = s.ball;
    if (b.w.length) { const [x, z] = mid(...b.w[0]), l = Math.hypot(x - i.x, z - i.z), v = (run ? 5.4 : 3.2) * dt; i.turn = turnTo(i.x, i.z, x, z); i.tilt = (i.tilt || 0) + v / 0.085; if (l <= v) { i.x = x; i.z = z; b.cell = b.w.shift(); } else { i.x += (x - i.x) / l * v; i.z += (z - i.z) / l * v; } return; }
    if (t && !run && !(t.gone > 0) && !s.hunt && steps(cellAt(t.x, t.z), b.cell) <= 1) { if (i.show) { i.show = false; g.teach('ballgone', 'The ball is gone. She is near!', 'you', 2.8); } return; } if (!i.show) { i.show = true; g.sound('ball', 0.9, i.x, i.z); }
    const far = steps(me, b.cell); if (far > 4) { if ((b.far += dt) > (run ? 1 : 7)) this.ball(g, 0); return; } b.far = 0; if (same(b.cell, to)) return; if (far > (run ? 2 : 1)) return; const w = way(b.cell, to, run ? s.shut || [] : []) || way(b.cell, to); if (!w || w.length < 2) return; b.w = w.slice(1, run ? 3 : 4); g.sound('ball', 1, i.x, i.z); g.progress();
  },
  // the burnt ball rolls where the ways part, and he waits at its end
  foe(g, dt) {
    const { s } = g, i = s.items.foe; if (s.step !== 'piece3' || s.stuck) { i.show = false; return; } const me = cellAt(s.x, s.z); let b = s.foe; if (!b) { if (steps(me, FORK) > 1 || s.done.foe === s.lost + 1) return; s.done.foe = s.lost + 1; b = s.foe = { w: way(FORK, DARKBALL).slice(1) }; [i.x, i.z] = mid(...FORK); i.x += 0.35; i.y = 0.085; i.show = true; g.sound('ball', 1.3, i.x, i.z); g.after(0.6, () => { if (!s.line) g.say('This way! Come to me.', 'child', 2.6, undefined, [i.x, i.z]); }); }
    if (b.w.length) { const [x, z] = mid(...b.w[0]), l = Math.hypot(x - i.x, z - i.z), v = 2.7 * dt; i.turn = turnTo(i.x, i.z, x, z); i.tilt = (i.tilt || 0) + v / 0.085; if (l <= v) { i.x = x; i.z = z; b.w.shift(); } else { i.x += (x - i.x) / l * v; i.z += (z - i.z) / l * v; } return; }
    if (!b.done && steps(me, DARKBALL) <= 1) { b.done = 1; i.show = false; const [x, z] = mid(7, 4), [a, c] = mid(9, 3), away = Math.hypot(a - s.x, c - s.z) > Math.hypot(x - s.x, z - s.z); g.hunter.wake(9); Object.assign(s.hunt, { x: away ? a : x, y: 0, z: away ? c : z, gone: 0, hold: 0.7, met: 1 }); if (!s.tall) this.appear(g); s.lostT = 0; g.sound(g.big ? 'sting' : 'dread', 1); g.shake(0.015, 0.5); g.say('A black ball. It was hers!', 'you', 3); }
  },

  // ---- Hiding in a gap. The first time it is safe; he remembers the place ----
  goIn(g, i) {
    const { s } = g, h = s.hunt, t = s.tall, [x, z] = gapSpot(i), yaw = gapYaw(i), seen = h && !(h.gone > 0) && h.near < 6 && g.hunter.clear(h.x, 1.8, h.z, x, 1.4, z); if (h && !(h.gone > 0)) { g.hunter.sleep(); if (t) Object.assign(t, { x: h.x, z: h.z, turn: h.turn, gone: 0, eye: 0, mode: 'noise', to: cellAt(x, z), then: 2.5, list: null }); }
    s.torch = false; s.hide = { t: 0, x: GAPS[i][0] - (GAPS[i][2] === 0 ? GAPS[i][3] * 0.1 : 0), y: 1.45, z: GAPS[i][1] - (GAPS[i][2] === 2 ? GAPS[i][3] * 0.1 : 0), yaw, slit: 0, i, old: !!s.used[i], seen: !!seen, find: 0 }; [s.x, s.z] = [x, z]; s.yaw = yaw; s.pitch = 0; g.sound('sheet', 0.8); g.progress(); if (s.hide.old) g.say('She knows this place already!', 'you', 2.6); s.used[i] = 1; g.teach('gap', 'She remembers every hiding place. The second time she looks in.', 'you', 4);
  },
  comeOut(g) { const { s } = g; s.night = 0; s.hide = null; s.hands = true; s.torch = true; s.near = null; g.sound('sheet', 0.6); },
  hiding(g, time, dt) {
    const { s } = g, h = s.hide, t = s.tall; s.torch = false; s.night = 1.1; s.fear = Math.min(s.fear, 0.7); this.bangs(g, dt); this.mind(g, dt); if (!s.hide || s.stuck) return; if (time > 0.6) s.near = { id: 'out', label: 'Come out', at: () => [s.x, 1.2, s.z], act: () => this.comeOut(g) };
    if (!t || t.gone > 0) return; const d = Math.hypot(t.x - s.x, t.z - s.z); if (d < 2.2 && (s.beatT = (s.beatT || 0) - dt) <= 0) { s.beatT = 0.8; g.sound('heart', 1.4); } if ((h.old || h.seen) && steps(cellAt(t.x, t.z), cellAt(s.x, s.z)) <= 2 && !h.find) { h.find = 1; t.mode = 'noise'; t.to = cellAt(s.x, s.z); t.then = 3; } if (h.find && d < 1.5) { s.hide = null; s.hands = true; this.retry(g, 'caught'); }
  },
  met() {},

  events(g, dt) { const { s } = g; this.voice(g); if (s.step === 'voice' || g.s.step === 'listen') { this.calls(g, dt); if (s.step === 'voice') return; } this.freed(g); this.running(g); this.bangs(g, dt); this.mind(g, dt); this.calls(g, dt); this.roll(g, dt); this.foe(g, dt); },

  notes: s => [['The first piece of the photo', s.count > 0], ['The second piece of the photo', s.count > 1], ['The third piece of the photo', s.count > 2], ['The small door with the star', s.clues.includes('diary1')], ['What happened in the night of the fire?', s.clues.includes('diary3')]],
  help: () => null,
};

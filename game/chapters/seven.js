// Chapter 7: The Grave in the Garden. A memory of the house: the garden a hundred years ago. Who is the woman in the photos?
// Part 1: the village has written three charges against Sister Marta. Three things in the garden prove that they are wrong.
// Part 2: years later. One of five hills is her grave, three clues say which one. Part 3: the box is open. Water, light and cross make her still.
import { Shape } from '../kit.js';
import { HILLS, TREES, TORCHES } from '../grave.js';

const G = -0.35, WEST = Math.PI / 2, EAST = -Math.PI / 2, turnTo = (x, z, a, b) => Math.atan2(a - x, b - z), has = (s, k) => s.clues.includes(k), DARK = Array(15).fill(0);
// what lies in the garden. right: which charge it proves wrong (-1: it proves nothing)
export const THINGS = {
  herbal: { at: [8.95, G + 0.80, 11.42], turn: 0.3, right: 0, name: 'Her medicine book' },
  prayers: { at: [-8.72, G + 1.04, 20.68], turn: 1.0, right: 1, name: 'Her prayer book' },
  thanks: { at: [-9.18, G + 0.48, 17.62], turn: 1.8, right: 2, name: 'A mother’s letter' },
  bottle: { at: [6.32, G + 0.87, 17.42], turn: 0, right: -1, name: 'A bottle with a skull' },
  wick: { at: [-2.62, G + 0.52, 16.35], turn: 0, right: -1, name: 'A black candle' },
  shoe: { at: [4.72, G + 0.02, 14.55], turn: 0.7, right: -1, name: 'A child’s shoe' },
};
export const CHARGES = ['She gives poison to the sick.', 'She talks to the devil at night.', 'She stole a child.'];
const SAYS = { bottle: 'Rat poison from the village shop. There is a price on it. It is not hers.', wick: 'Only an old candle, black with smoke. It proves nothing.', shoe: 'One small shoe. But whose is it? It proves nothing.' };
const BOARD = [-0.8, 1.2, 23.85], WORDS = [8.0, G + 1.5, 10.95], CRUTCH = [9.55, G + 0.95, 13.0], ORDER = ['water', 'candle', 'cross'];
// places to hide. cam: the eyes, from and to: how she walks past, out: where the player comes out again
const HIDE = {
  shed: { label: 'Hide in the shed', at: [9.45, G + 1.1, 12.55], cam: [9.55, G + 1.30, 12.62, WEST, 0.0], from: [5.4, 10.9], to: [5.6, 15.4], out: [8.5, 12.2] },
  well: { label: 'Hide behind the well', at: [7.05, G + 0.9, 18.75], cam: [6.75, G + 1.02, 19.15, 0.05, 0.03], from: [3.4, 16.5], to: [10.2, 16.3], out: [6.6, 19.35] },
  reeds: { label: 'Hide in the high grass', at: [-3.0, G + 0.8, 13.2], cam: [-3.05, G + 0.95, 13.2, EAST, 0.03], from: [0.3, 10.9], to: [-0.1, 16.4], out: [-2.2, 13.2] },
};
const HIGH = i => 1.55 + 0.16 * ((i * 7) % 4) / 3, SMOKE = [[-2.05, 1.1, 8.1, 1.5, 0], [2.05, 1.1, 8.1, 1.7, 0], [5.15, 0.9, 8.1, 1.9, 0], [8.25, 0.9, 8.1, 2.0, 0], [5.15, 4.3, 8.2, 1.8, 0], [8.25, 4.3, 8.2, 1.9, 0]];
const spots = s => Object.keys(THINGS).filter(k => !s.got.includes(k)), enough = s => ['herbal', 'prayers', 'thanks'].every(k => s.got.includes(k));

export const SEVEN = {
  n: 7, name: 'The Grave in the Garden', deep: false, target: 720, extra: { words: 'outside', crutches: 'outside' }, hunted: true, people: ['boy', 'girl', 'friend'], torch: 0, outside: true,
  goals: { paper: 'Read the paper on the gate', proof: 'Show that the village is wrong', listen: 'Listen', grave: 'Find her grave and dig', rite: 'Use the three holy things', photo: 'Take the photo from the box', run: 'Run into the house!' },
  goalNow: () => '',
  tally: s => ({ paper: 'People with torches stand behind it', proof: enough(s) ? 'Proofs on the paper: {n} of 3. To the gate!' : 'Proofs on the paper: {n} of 3. Search the garden', grave: 'No leaves, no grass, three white stones', rite: ['First: holy water. Look at her!', 'Now light: the candle', 'Last: the cross. Look at her!'][s.rite], photo: 'She stands still. She does not hunt me', run: 'The house burns. The boy is inside' })[s.step] || '',
  guide(g) {
    const { s } = g, to = (x, y, z, wait = 0) => ({ x, y, z, room: 'outside', floor: G, wait }); if (s.step === 'paper') return to(...BOARD); if (s.step === 'photo') return to(s.boxAt[0], 0.2, s.boxAt[1]); if (s.step === 'run') return to(0, 1.4, 8.9);
    if (s.step === 'proof') { if (enough(s)) return to(...BOARD); let best = null, d = 99; for (const k of spots(s)) { const [x, y, z] = THINGS[k].at, l = Math.hypot(x - s.x, z - s.z); if (l < d) { d = l; best = to(x, y + 0.25, z, 0); } } return best; }
    if (s.step === 'grave' && s.idle > 70) { const [x, z] = HILLS[s.right]; return to(x, 0.5, z); } return null;
  },
  clues: {
    charges: ['The paper on the gate', 'The village says that she is a witch: poison, the devil, a stolen child.'],
    herbal: ['Her medicine book', 'The “poison” is a herb. A little of it helps against fever.'],
    prayers: ['Her prayer book', 'At night she did not talk to the devil. She prayed for the sick.'],
    thanks: ['A mother’s letter', 'She did not steal the child. She took care of her until she was well.'],
    grave: ['The last page', 'A tree without leaves, no grass on the hill, three white stones.'],
    marta: ['Her photo', 'Sister Marta. She was never a witch. She helped everybody.'],
    words: ['Words in the wood', '“I am not a witch. Please listen!” Nobody listened to her voice.'],
    crutches: ['Two old crutches', 'Somebody could walk again and left them here for her.'],
  },
  papers: {
    charges: { kind: 'page', seed: 12, head: 'This woman is a witch!', lines: CHARGES, sign: 'The village' },
    herbal: { kind: 'book', head: 'Against fever', first: ['The red flower.', 'Many leaves are a poison.'], lines: ['Three leaves in hot water are a medicine.', 'Given to Anna, Tom and the old miller. All are well again.'] },
    prayers: { kind: 'book', head: 'Every night', first: ['I pray for Anna.', 'I pray for little Tom.', 'I pray for the old miller.'], lines: ['God, let them sleep without pain.', 'And let the village not be afraid of me.'] },
    thanks: { kind: 'letter', seed: 6, head: 'Dear Sister', lines: ['Thank you for keeping my daughter until she is well.', 'I will bring her home on Sunday.'], sign: 'Her mother' },
    grave: { kind: 'page', seed: 21, head: 'Forgive us', lines: ['We buried her beside a tree without leaves.', 'No grass grows on her.', 'Three white stones stand beside her.'] },
    lid: { kind: 'note', seed: 17, lines: ['First water, then light, last the cross.', 'Then she will sleep.'] },
    marta: { kind: 'pic', lines: ['Sister Marta', 'She helped us all.'] },
  },
  start: { x: 0, y: G, z: 12.2, yaw: Math.PI },

  cuts: {
    open: { secs: 15, frame(t, g) { // white, then the garden, and the people behind the gate
      const s = g.s, k = Math.min(1, t / 12), e = k * k * (3 - 2 * k); if (g.passed(t, 0)) { g.sound('bell', 1); s.torch = false; } s.beam = 0; s.white = Math.max(0, 1 - Math.max(0, t - 1) / 3.2); SEVEN.crowd(g, 0); g.camera(0.1 * Math.sin(t * 0.4), 1.2, 11.4 + 2.6 * e, Math.PI + 0.55 * Math.sin(Math.min(1, t / 10) * Math.PI) * (t < 10 ? 1 : 0), 0.02, -3);
      if (g.passed(t, 1.6)) g.say('This is our garden, but it looks so new.', 'you', 3.2); if (g.passed(t, 5.4)) g.say('The house is showing me something.', 'you', 3); if (g.passed(t, 9.2)) { g.sound('moan', 0.7); g.say('Witch! Witch!', 'crowd', 2.6); } if (g.passed(t, 12)) g.say('People with torches. They look for somebody.', 'you', 2.8); } },
    // all charges are gone, but that night nobody listened. The village at the tree: only torches, fire behind the people, the bell and her words. She is never seen
    years: { secs: 41.8, quiet: t => t > 7.8 && t < 26 ? 2.2 : 1, frame(t, g) {
      const s = g.s, S = 7.8, D = 16.8, u = t - S, go = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }; if (g.passed(t, 0)) { s.figure = null; g.sound('fuse', 0.8); } s.beam = 0; s.torch = false;
      if (t < 4) { g.camera(-0.62, 1.22, 22.75, Math.PI + 0.12, 0, -10); s.black = 0; }
      else if (t < 12 + D) { // the garden at night, the faces with the torches, then the great fire behind them
        const e = go(4, S + 5), a = go(S + 5, S + 9), b = go(S + 8.7, S + 17); if (u < 5) { g.camera(0.9 - 0.5 * e, 0.75, 19.2 + 1.2 * e, Math.PI + 0.12 - 0.1 * e, 0.10, -6); SEVEN.crowd(g, 0.2 - 1.1 * e); } else if (u < 8.7) { g.camera(-1.5 + 0.5 * a, 1.3, 21.6, Math.PI - 0.30 + 0.12 * a, 0.10, -18); SEVEN.crowd(g, 0.4 * a); } else { g.camera(0.35 - 0.2 * b, 0.55 + 0.25 * b, 20.6 - 1.6 * b, Math.PI + 0.03, 0.14, -4 - 8 * b); SEVEN.crowd(g, 0.1); const f = go(S + 8.7, S + 11.5); s.fires = [...s.fires, [0.2, G, 27.6, 3.4 * f, 0], [-0.9, G, 27.9, 2.4 * f, 0], [1.2, G, 27.8, 2.6 * f, 0]]; }
        s.power[13] = 1 + (u < 5 ? 0.7 * e : u < 8.7 ? 0.9 : 1.6 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3)); s.black = u > 15.6 ? Math.min(1, (u - 15.6) / 1.8) : 0; }
      else if (t < 17.2 + D) s.black = 1;
      if (g.passed(t, 0.3)) g.say('This paper is empty. She did nothing wrong, and they burned her!', 'you', 3.4); if (g.passed(t, 4.2)) g.say('But that night nobody read these things.', 'story', 3.2); if (g.passed(t, S)) g.voice('c7-15', 'crowd');
      for (const [a, text, who, secs] of [[1.4, 'She stole a child!', 'crowd', 2.6], [5.1, 'I am not a witch!', 'sister', 1.9], [7.1, 'Witch! Witch!', 'crowd', 1.5], [8.7, 'Burn her!', 'crowd', 2.2], [11.0, 'Please... listen to me!', 'sister', 2.7]]) if (g.passed(t, S + a)) s.line = { text, who, t: secs };
      for (const q of [S + 0.4, S + 3.2, S + 9.6, S + 12.6]) if (g.passed(t, q)) g.sound(q > S + 8 ? 'fire' : 'moan', 0.9);
      if (g.passed(t, 12.2 + D)) { g.sound('fire', 0.8); SEVEN.wild(g); } if (g.passed(t, 12.8 + D)) g.say('Nobody listened. They burned her, and buried a box with a holy seal.', 'story', 4.2); if (g.passed(t, 14.5 + D)) g.sound('bell', 0.5);
      if (t >= 17.2 + D) { s.black = Math.max(0, 1 - (t - 17.2 - D) / 2.2); const q = Math.min(1, (t - 17.2 - D) / 7.5); g.camera(-0.4, 1.7 - 0.3 * q, 22.4 - 3.6 * q, 0.55 - 0.9 * q, -0.02, -2); } if (g.passed(t, 18 + D)) g.say('Many years pass. Nobody comes here any more.', 'story', 3.4); if (g.passed(t, 21.6 + D)) g.say('Five hills of earth. One of them is her grave.', 'you', 3.2); } },
    // the box was opened before. She climbs out
    box: { secs: 12.6, frame(t, g) {
      const s = g.s, [x, z] = s.boxAt, a = s.boxYaw, k = Math.min(1, t / 5), L = g.props.lid; if (g.passed(t, 0)) { s.figure = null; s.torch = true; } s.beam = 0.9; const from = t < 6.4 ? 1.55 - 0.25 * k : 2.5; g.camera(x + Math.sin(a) * from, G + (t < 6.4 ? 1.35 : 1.35), z + Math.cos(a) * from, a, t < 6.4 ? -0.62 : 0.10, -4);
      if (g.passed(t, 0.5)) g.say('A box. The holy seal is broken.', 'you', 3); if (g.passed(t, 3.2)) { g.sound('door', 1.1); g.tween(L, { tilt: -1.95 }, 1.4); } if (g.passed(t, 4.0)) g.say('Somebody has opened this box before me!', 'you', 2.4);
      if (g.passed(t, 6.4)) { s.figure = { x: x - Math.sin(a) * 0.6, y: G - 1.75, z: z - Math.cos(a) * 0.6, turn: a, mode: 'reach', lit: 1 }; g.tween(s.figure, { y: G }, 2.6); g.sound('drag', 1.3); g.sound('dread', 1); g.shake(0.012, 2); } if (g.passed(t, 9)) { s.figure.mode = 'rage'; g.sound('scream', 0.8); g.shake(0.03, 1); } if (g.passed(t, 9.9)) g.say('NOBODY LISTENED!', 'figure', 2.4); } },
    // the boy and his friends: how it began
    dug: { secs: 24, frame(t, g) { g.s.candle = null;
      const s = g.s, [x, z] = s.boxAt, a = s.boxYaw, c = Math.sin(a), d = Math.cos(a), at = (r, f) => [x + d * r - c * f, z - c * r - d * f]; if (g.passed(t, 0)) { s.figure = null; s.torch = false; s.black = 1; g.props.lid.tilt = 0; s.day = 1; const P = [at(0.0, 0.85), at(-0.85, 0.35), at(0.95, 0.3)]; s.child = { x: P[0][0], y: G, z: P[0][1], turn: turnTo(...P[0], x, z), mode: 'kneel', face: 'happy' }; s.cast = { girl: { x: P[1][0], y: G, z: P[1][1], turn: turnTo(...P[1], x, z), mode: 'stand', face: 'happy' }, friend: { x: P[2][0], y: G, z: P[2][1], turn: turnTo(...P[2], x, z), mode: 'point', face: 'happy' } }; } s.beam = 0;
      s.black = t < 1.4 ? 1 - t / 1.4 : t > 22.6 ? Math.min(1, (t - 22.6) / 1.2) : 0; const [cx, cz] = at(0.4, -2.3); if (t < 13.5) g.camera(cx, G + 1.25 - 0.012 * t, cz, a + 0.16, -0.22, -8);
      if (g.passed(t, 1.6)) g.say('Look! We found a box under the tree!', 'child', 3.2); if (g.passed(t, 5.2)) g.say('Do not open it! There is a seal on it.', 'story', 2.8); if (g.passed(t, 8.4)) { g.sound('crack', 1); g.tween(g.props.lid, { tilt: -1.95 }, 0.9); } if (g.passed(t, 9.2)) { g.sound('breath', 1.3); g.sound('dread', 0.9); s.day = 0.25; s.child.face = 'sad'; s.child.mode = 'stand'; for (const k of ['girl', 'friend']) s.cast[k].face = 'sad'; } if (g.passed(t, 9.8)) g.say('Only a photo of a nun. I take it home.', 'child', 3.2);
      if (g.passed(t, 13.5)) { s.cast = null; Object.assign(s.child, { x: 0.05, y: G, z: 16.6, turn: Math.PI, mode: 'walk', speed: 0.95 }); g.tween(s.child, { z: 11 }, 7); s.figure = { x: 0.35, y: G, z: 20.4, turn: Math.PI, mode: 'walk', speed: 0.9, lit: 0.5 }; g.tween(s.figure, { z: 14.6 }, 7.5); } if (t >= 13.5) { g.camera(-3.4, 1.0, 19.6, -0.62, 0.0, -8); if (Math.floor(t * 2) !== Math.floor((t - 0.034) * 2)) g.sound('grass', 0.5); } if (g.passed(t, 14.4)) g.say('And her anger followed him into the house.', 'story', 3.6); if (g.passed(t, 18.6)) g.say('She takes the voices of other people, because nobody listened to hers.', 'you', 3.8); } },
    end: { secs: 5.2, frame(t, g) { const s = g.s, k = Math.min(1, t / 2.6); if (g.passed(t, 0)) { s.torch = false; g.sound('door', 1.3); g.sound('slam', 0.8); } s.beam = 0; g.camera(0, 1.5, 9.4 - 1.9 * k, 0, 0.02, -6 * k); s.black = Math.min(1, Math.max(0, (t - 1.8) / 1.4)); if (g.passed(t, 2.2)) g.say('This time somebody will listen to her. I will make sure of it.', 'you', 2.8); } },
  },

  // ---- Start ----
  setup(g) {
    const { s, doors, props } = g; Object.assign(s, { step: 'paper', yard: true, room: 'outside', torch: true, got: [], placed: [null, null, null], count: 0, wrong: 0, dig: HILLS.map(() => 0), dug: HILLS.map(() => 0), rite: 0, memory: 1, white: 0, day: 0, night: 0.42, pale: 0.45, crowdZ: 0, cryT: 14, gateShut: 1, hasMusic: 1, soon: 1, fury: 0, furyT: 0, lost: 0, hides: 0, boxAt: [0, 18], boxYaw: 0, power: [...DARK], child: null, cast: null });
    props.gate1.turn = 0.02; props.gate2.turn = Math.PI - 0.02; props.letter.show = false; props.hanger.show = false; for (const k of ['main1', 'main-1']) Object.assign(doors[k], { lock: 'The door is shut. The house wants me out here.', k: 0, goal: 0 });
    for (const k of ['shed1', 'shed2', 'shed3', 'shed4', 'shed5', 'shedroof', 'shedtable', 'crutches', 'well', 'bench', 'shrine', 'herbs', 'crowd', 'reeds', 'sheet_0', 'leaves0', 'leaves1', 'leaves2', 'leaves3']) props[k].show = true; this.crowd(g, 0);
    const book = (id, c) => { const q = new Shape(); q.block(0, 0, 0, 0.17, 0.032, 0.23, 'cloth', c, 0.004).block(0.004, 0.004, 0, 0.165, 0.024, 0.215, 'plaster', '#d9cca8', 0).block(0, 0.0325, 0, 0.022, 0.001, 0.11, 'metal', '#a98a48', 0).block(0, 0.0325, 0.02, 0.07, 0.001, 0.02, 'metal', id === 'prayers' ? '#a98a48' : c, 0); return q; };
    const shapes = { herbal: book('herbal', '#4b5a36'), prayers: book('prayers', '#2c2430') };
    { const q = new Shape(); q.block(0, 0, 0, 0.18, 0.004, 0.24, 'plaster', '#dccfa8', 0); for (let i = 0; i < 6; i++) q.block(-0.01, 0.004, -0.08 + i * 0.03, 0.13, 0.001, 0.005, 'cloth', '#23355a', 0); shapes.thanks = q; }
    shapes.bottle = new Shape().lathe(0, 0, 0, [[0, 0], [0.042, 0], [0.045, 0.02], [0.045, 0.11], [0.016, 0.145], [0.016, 0.18], [0.021, 0.182], [0.021, 0.195], [0, 0.195]], 'marble', '#3e5a48', 16).block(0, 0.03, 0.044, 0.05, 0.06, 0.003, 'plaster', '#e2d9bd', 0).ball(0, 0.067, 0.047, 0.013, 'cloth', '#14110e', 1, 8).block(0, 0.040, 0.047, 0.035, 0.005, 0.002, 'cloth', '#14110e', 0);
    shapes.wick = new Shape().lathe(0, 0, 0, [[0, 0], [0.034, 0], [0.032, 0.10], [0.024, 0.13], [0, 0.125]], 'plaster', '#1b1715', 14).bar([0, 0.12, 0], [0.004, 0.15, 0], 0.002, 0.0015, 'char', '#0a0807', 5);
    shapes.shoe = new Shape().block(0, 0, 0.01, 0.065, 0.014, 0.17, 'wood', '#2b1d14', 0.006).ball(0, 0.030, 0.055, 0.034, 'wood', '#6a4630', 0.75, 12).block(0, 0.012, -0.04, 0.062, 0.055, 0.075, 'wood', '#6a4630', 0.016).block(0, 0.045, 0.015, 0.05, 0.008, 0.045, 'cloth', '#14100c', 0.002);
    for (const k in THINGS) { const [x, y, z] = THINGS[k].at; g.item(k, shapes[k], 'outside', { x, y, z, turn: THINGS[k].turn, show: true }); }
    { const q = new Shape(); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if ((i * 5 + j * 3) % 8) q.at(-0.34 + j * 0.11, 0.18 - i * 0.12, 0, 0, 0, ((i + j) % 3 - 1) * 0.35).block(0, -0.035, 0, 0.012, 0.075, 0.003, 'plaster', '#c9b48c', 0).block(0.025, ((i + j) % 2) * 0.03 - 0.02, 0, 0.05, 0.011, 0.003, 'plaster', '#c9b48c', 0).home(); g.item('words', q, 'outside', { x: WORDS[0], y: WORDS[1], z: WORDS[2], show: true, dull: 1 }); }
    g.hunter.start();
  },
  go(g) { const { s } = g; s.torch = true; s.white = 0; g.goal('paper'); s.child = null; g.hunter.map(); },
  // d: how much nearer than at the start the people stand
  crowd(g, d) { const { s, props } = g; if (!props.crowd.show) { s.fires = null; s.power[13] = 0; return; } props.crowd.z = 25 - d; s.fires = TORCHES.map(([x, z], i) => [x + 0.37, G + HIGH(i) * 1.16, z - 0.39 - d, 0.42, 0]); s.power[13] = 0.75 + 0.35 * d; },

  // ---- What the player can use ----
  things(g) {
    const { s, props } = g, L = [], T = (id, at, label, act, o = {}) => L.push({ id, room: 'outside', at, label, act, first: 1, far: 2.2, ...o });
    T('charges', () => BOARD, () => s.step === 'paper' ? 'Read the paper' : 'Put a proof on the paper', () => { if (s.step === 'paper') return g.clue('charges', () => { g.goal('proof'); this.hunt(g, 12); g.say('Three charges. I must find out if they are true.', 'you', 3.6); g.after(4.2, () => { if (s.step === 'proof' && !s.line) g.say('Her things must still be here: shed, well, bench, shrine.', 'you', 3.8); }); }); if (!s.got.some(k => !s.placed.includes(k))) return g.say('I have nothing to show yet.', 'you', 2.4); g.panel('proof'); }, { when: () => s.step === 'paper' || s.step === 'proof' });
    for (const k in THINGS) T(k, () => THINGS[k].at, { herbal: 'Read the book', prayers: 'Read the book', thanks: 'Read the letter', bottle: 'Take the bottle', wick: 'Take the candle', shoe: 'Take the shoe' }[k], () => { const take = () => { s.items[k].show = false; s.got.push(k); g.progress(); if (enough(s) && g.once('enough')) g.after(0.4, () => g.say('Now I can show the truth. To the gate!', 'you', 3)); }; if (SAYS[k]) { g.sound('take'); take(); g.say(SAYS[k], 'you', 4.4); } else g.clue(k, take); }, { when: () => s.step === 'proof' && s.items[k].show });
    T('words', () => WORDS, 'Look at the scratches', () => { g.clue('words'); g.voice('c7-05', 'sister', [0, 25]); }, { when: () => ['paper', 'proof'].includes(s.step) && !has(s, 'words') }); T('crutches', () => CRUTCH, 'Look at the crutches', () => g.clue('crutches'), { when: () => ['paper', 'proof'].includes(s.step) && !has(s, 'crutches') });
    for (const k in HIDE) T('hide_' + k, () => HIDE[k].at, () => this.sees(g) ? 'She sees you here' : HIDE[k].label, () => this.sees(g) ? g.say('She sees me. I must get out of her sight first.', 'you', 3) : this.goIn(g, k), { first: 0, far: 2.0, when: () => props[k === 'shed' ? 'shed1' : k].show && s.hunt && !(s.hunt.gone > 0) && ['proof', 'grave'].includes(s.step) });
    HILLS.forEach(([x, z], i) => T('dig' + i, () => [x, G + 0.25, z], 'Dig here', () => {}, { far: 2.0, when: () => s.step === 'grave' && !s.dug[i], hold: dt => this.dig(g, i, dt), done: () => s.dig[i] }));
    T('photo', () => [s.boxAt[0], G + 0.12, s.boxAt[1]], 'Take the photo', () => { props.herphoto.show = false; g.clue('marta', () => { g.goal('listen'); s.quiet = 1; g.show('dug', () => this.fire(g)); }); }, { when: () => s.step === 'photo', far: 2.4 });
    return L;
  },
  sees: g => g.hunter.visible() && g.s.hunt.near < 9,

  // ---- She walks in the garden ----
  hunt(g, wait) { const { s } = g; g.hunter.wake(wait); s.hunt.met = s.lost ? 1 : 0; },
  rush(g, secs, speed) { const { s } = g; g.hunter.wake(9); const n = g.hunter.spot(6, 14) || g.hunter.spot(4, 30); if (n) Object.assign(s.hunt, { x: n.x, y: n.y, z: n.z, gone: 0, hold: 0.9, met: 1 }); s.fury = speed; s.furyT = secs; g.sound('scream', 1.2); g.teach('yard fury', 'She runs! Look at her, then she is slower. Or use the cross.', 'you', 4); },
  goIn(g, k) { const { s } = g, q = HIDE[k], [x, y, z, yaw, pitch] = q.cam; g.hunter.sleep(); s.fury = 0; s.hides++; s.torch = false; [s.x, s.z] = q.out; s.y = G; s.yaw = yaw; s.pitch = pitch; s.hide = { t: 0, x, y, z, yaw, q }; g.sound(k === 'shed' ? 'door_close' : 'sheet', 0.8); s.black = 1; g.tween(s, { black: 0 }, 0.7); g.progress(); s.figure = null; },
  hiding(g, t) {
    const { s } = g, h = s.hide, q = h.q, at = a => t >= a && (h.last ?? -1) < a; if (at(1.4)) { s.figure = { x: q.from[0], y: G, z: q.from[1], turn: turnTo(...q.from, ...q.to), mode: 'walk', speed: 0.85, lit: 0.35 }; g.tween(s.figure, { x: q.to[0], z: q.to[1] }, 6.4); g.sound('dread', 0.6); } if (s.figure && Math.floor(t / 0.9) !== Math.floor((h.last ?? 0) / 0.9)) { g.sound('tread', 1.2, s.figure.x, s.figure.z); g.sound('heart', 1); }
    if (at(4.4) && s.figure) { s.figure.mode = 'tilt'; g.sound('breath', 1.2, s.figure.x, s.figure.z); } if (at(5.6) && s.figure) s.figure.mode = 'walk'; h.last = t; if (t < 8.4) return; s.figure = null; s.hide = null; s.torch = true; s.pitch = 0; s.fear = Math.min(s.fear, 0.3); g.sound('sheet', 0.6); this.hunt(g, 13); g.say('She has gone past.', 'you', 2.2);
  },

  // ---- Part 1: the right proof burns a line away. Returns true when it was right (components/Game.jsx) ----
  place(g, charge, k) {
    const { s, props } = g; if (THINGS[k].right !== charge) { s.wrong++; g.progress(); g.after(0.3, () => { g.say('Witch! Witch! Burn her!', 'crowd', 2.6); g.sound('moan', 1.2); g.shake(0.012, 0.8); s.crowdZ = Math.min(0.9, s.crowdZ + 0.3); this.rush(g, 9 + 2 * Math.min(3, s.wrong), 2.2 + 0.25 * Math.min(3, s.wrong)); }); return false; }
    s.placed[charge] = k; props['sheet_' + s.count].show = false; s.count++; props['sheet_' + s.count].show = true; g.progress(); g.sound('fuse', 0.9); s.crowdZ = Math.max(0, s.crowdZ - 0.3); if (s.count < 3) { g.after(0.4, () => g.say(['', 'The line burns away. One charge is false!', 'The second one, too. They become quiet.'][s.count], 'you', 3.2)); return true; }
    g.after(0.4, () => { g.hunter.sleep(); s.fury = s.furyT = 0; s.quiet = 1; g.goal('listen'); g.show('years', () => { if (!s.look5) this.wild(g); Object.assign(s, { x: 0, y: G, z: 19.0, yaw: 0.35, pitch: 0, vx: 0, vz: 0, safe: null, quiet: 0, torch: true, black: 0, crowdZ: 0 }); g.hunter.map(); g.goal('grave'); g.open('grave', () => { if (!has(s, 'grave')) s.clues.push('grave'); g.say('No leaves, no grass, three white stones.', 'you', 3.4); this.hunt(g, 16); }); }); }); return true;
  },

  // ---- Part 2: the garden is wild. Which hill? ----
  wild(g) {
    const { s, props } = g; for (const k of ['crowd', 'sheet_0', 'sheet_1', 'sheet_2', 'sheet_3', 'herbs', 'shedroof', 'shedtable', 'crutches', 'shed4', 'shed3']) props[k].show = false; props.shed5.roll = 0.16; props.shed2.tilt = 0.10; props.hanger.show = true; for (const k in THINGS) s.items[k].show = false; s.items.words.show = false; s.fires = null; s.power = [...DARK]; s.memory = 0.6;
    s.right = Math.floor(g.random() * 4); const others = [0, 1, 2, 3].filter(i => i !== s.right), [a, b, c] = others.sort(() => g.random() - 0.5); // bare: tree without leaves, sod: grass on it, all: three stones, not two
    const look = { [s.right]: [1, 0, 1], [a]: [1, 0, 0], [b]: [0, 0, 1], [c]: [0, 1, 1], 4: [0, 0, 1] }; s.look5 = look; HILLS.forEach((h, i) => { const [bare, sod, all] = look[i]; if (i < 4) props['leaves' + i].show = !bare; props['hill' + i].show = true; props['sod' + i].show = !!sod; props['stones' + i].show = true; props['stone' + i].show = !!all; });
  },
  dig(g, i, dt) {
    const { s, props } = g; s.idle = 0; s.dig[i] = Math.min(1, s.dig[i] + dt / (g.tune.easy ? 6 : 8)); s.pitch += (-0.62 - s.pitch) * Math.min(1, dt * 2); if ((s.digT = (s.digT || 0) - dt) <= 0) { s.digT = 0.75; g.sound('drag', 0.9); g.sound('grass', 1.4); g.shake(0.004, 0.12); g.teach('dig', 'Digging is loud. She can hear it! I must look round now and then.', 'you', 4); } s.rage = 1.35; if (s.hunt && s.hunt.gone > 5) s.hunt.gone -= dt * 0.8;
    if (i !== s.right && s.dig[i] >= 0.5) { s.dug[i] = 1; s.wrong++; const [bare, sod, all] = s.look5[i]; props['hill' + i].y = G - 0.10; g.say(!bare ? i === 4 ? 'Only roots. No tree stands beside it. The wrong grave!' : 'Only roots. This tree has leaves. The wrong grave!' : sod ? 'Only roots. Grass grows here. The wrong grave!' : 'Only roots. There are only two stones. The wrong grave!', 'you', 4); g.after(0.6, () => this.rush(g, 12, 2.45)); return; }
    if (i === s.right && s.dig[i] >= 1) { const [x, z, turn] = HILLS[i]; s.dug[i] = 1; g.hunter.sleep(); s.fury = s.furyT = 0; props['hill' + i].show = false; s.boxAt = [x, z]; s.boxYaw = turnTo(x, z, s.x, s.z); Object.assign(props.pit, { x, z, turn, show: true }); for (const k of ['box', 'lid']) Object.assign(props[k], { x, z, turn: s.boxYaw, show: true, tilt: 0 }); const a = s.boxYaw; props.lid.x = x - Math.sin(a) * 0.20; props.lid.z = z - Math.cos(a) * 0.20; Object.assign(props.herphoto, { x, y: G + 0.055, z, turn: a, show: true }); s.quiet = 1; g.goal('listen'); g.show('box', () => this.start3(g)); }
  },

  // ---- Part 3: water, light, cross ----
  start3(g) {
    const { s, props } = g, [x, z] = s.boxAt, a = s.boxYaw; props.lid.tilt = -1.95; Object.assign(s, { quiet: 0, rite: 0, torch: true, crossWait: 0, fury: 0, furyT: 0, candle: null, near: null, reach: null, vx: 0, vz: 0, safe: null, pitch: 0, breath: 1 }); s.tools.water = Math.max(2, s.tools.water); s.tools.candle = Math.max(1, s.tools.candle); s.tools.cross = 1; let r = 2.2; while (r > 1.3 && g.blocked(x + Math.sin(a) * r, z + Math.cos(a) * r)) r -= 0.2; s.x = x + Math.sin(a) * r; s.z = z + Math.cos(a) * r; s.y = G; s.yaw = Math.atan2(s.x - x, s.z - z);
    g.hunter.map(); g.hunter.wake(9); const n = this.away(g, 4.6); Object.assign(s.hunt, { x: n[0], y: G, z: n[1], turn: turnTo(...n, s.x, s.z), gone: 0, hold: 3.5, met: 1 }); s.yaw = Math.atan2(s.x - n[0], s.z - n[1]); s.fury = 1.75; s.pale = 0.9; g.goal('rite'); g.open('lid', () => g.say('Water, light, cross. In this order!', 'you', 3.4));
  },
  // a free place about so far from the player, in front of him if there is one
  away(g, r) { const { s } = g, l = g.hunter.nodes.filter(n => Math.abs(Math.hypot(n.x - s.x, n.z - s.z) - r) < 0.8 && n.to.length > 7 && g.hunter.clear(s.x, s.y + 1.5, s.z, n.x, s.y + 1.5, n.z)); let best = null, k = -9; for (const n of l) { const q = -(n.x - s.x) * Math.sin(s.yaw) - (n.z - s.z) * Math.cos(s.yaw); if (q > k) { k = q; best = n; } } return best ? [best.x, best.z] : [s.x, s.z - 3]; },
  rites(g, kind) { // false: not now
    const { s } = g; if (s.step !== 'rite' || kind === ORDER[s.rite]) return true; if (s.rite && ORDER.indexOf(kind) < s.rite) { return true; } /* what was used once may be used again */ g.sound('scream', 1); g.shake(0.015, 0.5); s.fury = Math.min(2.8, s.fury + 0.3); g.say('Not yet! First water, then light, last the cross.', 'you', 3); return false;
  },
  did(g, kind) {
    const { s } = g; if (s.step !== 'rite' || kind !== ORDER[s.rite]) return; s.rite++; g.progress(); g.sound('chime', 0.7); if (kind === 'water') { s.fury = 1.5; s.tools.candle = Math.max(1, s.tools.candle); g.say('The water stops her. Now the candle!', 'you', 2.8); } if (kind === 'candle') { s.crossWait = 0; s.tools.cross = 1; g.say('Light. Now the cross. It was hers!', 'you', 2.8); }
    if (kind === 'cross') { g.goal('listen'); s.quiet = 1; const h = s.hunt, f = { x: h.x, y: G, z: h.z, turn: h.turn, mode: 'stand', lit: 1, burn: 0 }; g.after(1.1, () => { g.hunter.sleep(); s.fury = 0; s.figure = f; s.fear = Math.min(s.fear, 0.2); g.sound('bell', 0.8); g.say('She stands still. She looks at the cross.', 'you', 3); }); g.after(4.6, () => { s.quiet = 0; g.goal('photo'); g.say('There is a photo in the box.', 'you', 2.6); }); }
  },
  // ---- The end: smoke comes from the house ----
  fire(g) { const { s, doors, props } = g; Object.assign(s, { child: null, cast: null, figure: null, day: 0, memory: 0.35, x: 0.2, y: G, z: 17.2, yaw: 0, pitch: 0.12, vx: 0, vz: 0, quiet: 0, torch: true, safe: null, black: 1, fires: SMOKE }); s.power[14] = 1; for (const k of ['box', 'lid', 'pit']) props[k].show = false; g.tween(s, { black: 0 }, 1.2); for (const k of ['main1', 'main-1']) Object.assign(doors[k], { lock: '', goal: 1, k: 1 }); g.goal('run'); g.sound('bell', 1); g.sound('fire', 1.2); g.say('A clock rings. Ten minutes past eleven. The house burns!', 'you', 3.4); g.after(4, () => { if (s.step === 'run') { g.sound('whisper', 1.2, 0, 8); g.say('Open the door. It is Dad.', 'figure', 3); } }); },

  // ---- She won: only this part begins again. Proofs on the paper stay there ----
  retry(g, why) { const { s } = g; if (s.stuck) return true; if (why === 'caught' && s.chances > 0) return false; this.lose(g); return true; },
  lose(g) {
    const { s } = g; s.stuck = 2; s.lost++; if (!s.grab) s.grabs++; s.grab = null; s.near = s.reach = null; const h = s.hunt; if (h && !(h.gone > 0)) { s.yaw = turnTo(h.x, h.z, s.x, s.z); s.pitch = 0.3; if (s.figure) s.figure.lit = 1; } g.sound(g.big ? 'sting' : 'dread', 1.2); g.shake(0.03, 0.5); g.tween(s, { black: 1 }, 1.0);
    g.after(1.8, () => { g.hunter.sleep(); Object.assign(s, { figure: null, stuck: 0, fury: 0, furyT: 0, rage: 1, chances: g.tune.chances + (g.tune.easy ? 1 : 0), fear: 0.2, vx: 0, vz: 0, safe: null, pitch: 0, candle: null, crowdZ: 0 }); g.tween(s, { black: 0 }, 0.7); if (s.step === 'rite') return this.start3(g); Object.assign(s, { x: 0, y: G, z: s.step === 'grave' ? 19 : 12.2, yaw: s.step === 'grave' ? 0.35 : Math.PI }); g.after(0.8, () => g.say(s.step === 'grave' ? 'Again! What I have dug stays open.' : 'Again! What I have found stays with me.', 'you', 3.4)); this.hunt(g, 13); });
  },
  met(g, h, d) { if (g.s.step === 'proof') g.teach('yard met', 'The nun! Look at her, hide, or use the cross.', 'you', 3.6); },
  events(g, dt) {
    const { s, props } = g; if (props.crowd.show) { const w = 25 - s.crowdZ; props.crowd.z += (w - props.crowd.z) * Math.min(1, dt * 1.5); this.crowd(g, 25 - props.crowd.z); if ((s.cryT -= dt) <= 0) { s.cryT = 19 + g.random() * 12; if (!s.line && !(s.hunt && s.hunt.near < 6)) { g.sound('moan', 0.6, 0, 25); g.say(['Witch! Witch!', 'Come out, witch!', 'She stole a child!'][Math.floor(g.random() * 3)], 'crowd', 2.4); } } }
    if (s.furyT > 0 && (s.furyT -= dt) <= 0) { s.fury = 0; this.hunt(g, 12); s.hunt.met = 1; g.say('She lost me. For now.', 'you', 2.4); } if (s.step === 'grave' && !(s.near && s.near.hold && s.holding)) s.rage = 1; if (s.step === 'rite' && (s.tools.water < 1 && s.rite === 0)) s.tools.water = 1; if (s.step === 'rite' && s.rite === 1 && s.tools.candle < 1) s.tools.candle = 1;
    if (s.step === 'run') { if ((s.fireT = (s.fireT || 0) - dt) <= 0) { s.fireT = 1.8; g.sound('fire', 1); } if (s.z < 8.95 && Math.abs(s.x) < 1.2) { g.goal('listen'); g.finish(); } }
  },
  notes: s => [['She gave no poison', s.placed[0]], ['She did not talk to the devil', s.placed[1]], ['She did not steal a child', s.placed[2]], ['Her grave', has(s, 'marta') || ['rite', 'photo', 'run'].includes(s.step)], ['Her name: Sister Marta', has(s, 'marta')]],
  help: () => null,
};

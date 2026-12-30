// The villa: entrance hall with stairs and landing, long hallway, living room, burnt bedroom. Dining room and kitchen are in
// rooms.js, everything that makes it rotten and frightening is in decay.js, the garden and the front are in garden.js.
// Sizes are metres. x: left and right, y: up, z: towards the garden. Everything is made here, nothing is loaded.
import * as THREE from 'three';
import { Shape, hang, rnd, reseed } from './kit.js';
import { cloth } from './cloths.js';
import { moreRooms } from './rooms.js';
import { decay } from './decay.js';
import { upstairs } from './upstairs.js';
import { garden } from './garden.js';
import { burntRooms } from './burnt.js';
import { childRoom } from './childroom.js';
import { passages } from './walls.js';
import { graveyard } from './grave.js';
import { lastNight } from './lastnight.js';

const UP = 3.5; // height of the upper floor
export const ROOMS = [
  { id: 'hall', name: 'Entrance hall', a: [-3.2, 0, 0], b: [3.2, 6.8, 8], fill: [0, 0.1, 5.4, 0.13] },
  { id: 'hallway', name: 'Long hallway', a: [-1.25, 0, -11], b: [1.25, 3.2, 0], fill: [0, 0, 0, 0] },
  { id: 'living', name: 'Living room', a: [3.4, 0, 0], b: [10, 3.25, 8], fill: [6.7, 0.1, 5.4, 0.13] },
  { id: 'burnt', name: 'Burnt bedroom', a: [3.4, UP, 0], b: [10, 6.8, 8], fill: [5.2, 3.6, 2.8, 0.42] },
  { id: 'dining', name: 'Dining room', a: [-7.6, 0, -5.3], b: [-1.45, 3.2, -0.2], fill: [0, 0, 0, 0] },
  { id: 'kitchen', name: 'Kitchen', a: [1.45, 0, -8.6], b: [7, 3.2, -2.8], fill: [5.2, 0.1, -6.4, 0.12] },
  { id: 'study', name: 'Study', a: [-6.4, 3.4, -5.3], b: [-0.85, 6.6, -0.2], fill: [0, 0, 0, 0] },
  { id: 'parents', name: 'Parents’ bedroom', a: [-8.4, 3.2, 0], b: [-3.4, 6.6, 5.2], fill: [-6.2, 3.6, 3.4, 0.16] },
  { id: 'sewing', name: 'Burnt sewing room', a: [3.4, 3.4, -5.4], b: [8.4, 6.6, -0.2], fill: [6.6, 3.6, -3.4, 0.22] },
  { id: 'smoke', name: 'Smoky passage', a: [6.2, 3.4, -17.2], b: [8.4, 6.4, -5.6], fill: [7.4, 3.6, -11, 0.10] },
  { id: 'store', name: 'Store room', a: [2.0, 3.4, -17.2], b: [6.0, 6.2, -12.6], fill: [0, 0, 0, 0] },
  { id: 'scratched', name: 'Child’s bedroom', a: [-0.6, 3.4, -9.2], b: [3.15, 6.5, -0.2], fill: [0, 0, 0, 0] },
  { id: 'walls', name: 'Behind the walls', a: [14, 0, -18], b: [31.5, 2.65, -4], fill: [0, 0, 0, 0] },
  { id: 'hideout', name: 'The boy’s hiding place', a: [31.63, 0, -13.2], b: [34.5, 2.4, -10.55], fill: [0, 0, 0, 0] },
]; // fill: where the moonlight lies on the floor, and how much it brightens the room
// Direction to the moon, and the windows its light comes through: middle, half width, half height, k = axis it looks along
export const MOON = new THREE.Vector3(0.30, 0.62, 0.72).normalize();
export const HOLE = [6.55, 6.8, 5.35, 1.25]; // the hole in the ceiling: x, y, z, radius
export const WINDOWS = [
  { room: 0, k: 2, at: [-2.05, 1.75, 8], w: 0.5, h: 1.1 }, { room: 0, k: 2, at: [2.05, 1.75, 8], w: 0.5, h: 1.1 }, { room: 0, k: 2, at: [0, 5.15, 8], w: 0.95, h: 1.05 },
  { room: 2, k: 2, at: [5.15, 1.75, 8], w: 0.6, h: 1.15 }, { room: 2, k: 2, at: [8.25, 1.75, 8], w: 0.6, h: 1.15 },
  { room: 3, k: 0, at: [10, 5.15, 2.3], w: 0.6, h: 1.0, broken: 1 },
  { room: 5, k: 0, at: [7, 1.85, -5.1], w: 0.55, h: 0.75 },
  { room: 7, k: 2, at: [-5.75, 5.2, 5.2], w: 0.6, h: 0.95 },
  { room: 8, k: 0, at: [8.4, 5.2, -2.2], w: 0.6, h: 0.95, broken: 1 },
  { room: 9, k: 0, at: [8.4, 5.0, -9.2], w: 0.62, h: 0.9, broken: 1 }, { room: 9, k: 0, at: [8.4, 5.0, -13.0], w: 0.62, h: 0.9, broken: 1 },
];
export const BURNS = [[3.3, 4.7, 0.9, 2.9], [8.6, 3.4, 6.2, 2.1], [-0.6, 3.4, -11, 3.2], [3.9, 1.9, -8.6, 0.85], [-3.2, 6.9, 1.0, 1.9], [10, 3.3, 4.2, 1.6]]; // where the smoke went: x, y, z, radius
export const LAMPS = [ // room, place, colour, strength
  { room: 0, at: [0.7, 4.0, 4.4], c: [1, 0.66, 0.34], k: 3.4, flick: 0.10 }, { room: 1, at: [-1.0, 1.95, -4.4], c: [1, 0.60, 0.28], k: 0.85, flick: 0.35 },
  { room: 2, at: [9.35, 1.42, 7.1], c: [1, 0.62, 0.30], k: 0.95, flick: 0.06 }, { room: 0, at: [2.95, 5.45, 0.75], c: [1, 0.58, 0.26], k: 0.55, flick: 0.5 },
  { room: 4, at: [-4.6, 2.2, -2.75], c: [1, 0.60, 0.28], k: 1.3, flick: 0.12 }, { room: 5, at: [4.2, 2.45, -5.7], c: [1, 0.68, 0.38], k: 1.6, flick: 0.2 },
  { room: 6, at: [-4.2, 4.6, -2.35], c: [0.86, 0.80, 0.42], k: 1.5, flick: 0.12 }, { room: 7, at: [-8.05, 4.5, 1.72], c: [1, 0.58, 0.30], k: 0.95, flick: 0.15 },
  { room: 11, at: [2.8, 4.3, -2.92], c: [1, 0.66, 0.36], k: 1.35, flick: 0.10 },
  { room: 13, at: [34.15, 0.95, -11.05], c: [1, 0.64, 0.32], k: 0.9, flick: 0.08 },
  { room: 2, at: [9.5, 0.75, 4.2], c: [1, 0.42, 0.12], k: 2.4, flick: 0.35 }, { room: 0, at: [0.1, 1.3, 5.6], c: [1, 0.42, 0.12], k: 2.6, flick: 0.35 }, { room: 0, at: [1.9, 4.5, 0.9], c: [1, 0.42, 0.12], k: 1.8, flick: 0.35 }, // 10 to 12: fire, only in chapter 8
  { room: -1, at: [0.2, 1.9, 24.6], c: [1, 0.46, 0.16], k: 5.5, flick: 0.35 }, { room: -1, at: [5.5, 3.4, 9.6], c: [1, 0.42, 0.12], k: 7, flick: 0.4 }, // 13: the torches at the gate, 14: the burning house seen from the garden. Only in chapter 7
];

const WOOD = '#3f2c1f', DARK = '#291d15', BRASS = '#a07c37', GOLD = '#8a6a34', PAPER = { hall: '#5a5d4c', living: '#645c49', hallway: '#575040', landing: '#4e4839', dining: '#4f4c3a', kitchen: '#77766a', study: '#46503f', parents: '#6a5754' }, PLASTER = '#a99d84', SHEET = '#b9b3a3', BLACK = '#3a3532';

export function buildVilla() {
  reseed(20261228);
  const parts = {}, marksOf = {}, solids = [], doors = [], glass = [], shades = [], webs = [], movers = [], props = [];
  const part = id => parts[id] || (parts[id] = new Shape());
  const stop = (x0, z0, x1, z1, y0 = 0, y1 = 3) => solids.push([x0, z0, x1, z1, y0, y1]);
  // A thing a chapter can move or hide. solid: half width, half depth and height, when the player cannot walk through it
  const prop = (id, room, shape, x, y, z, turn = 0, o = {}) => { props.push({ id, room, shape, x, y, z, turn, tilt: 0, roll: 0, show: true, solid: null, ...o }); return shape; };
  // A mark on a wall (k, sign, at as for a wall) or on the floor (k = 1). u, y: its middle
  const up = new THREE.Vector3(), tint = new THREE.Color();
  function mark(id, k, sign, at, u, y, w, h, cell, color = '#060605', alpha = 0.85, roll = 0) {
    const s = marksOf[id] || (marksOf[id] = new Shape()), c = Math.cos(roll), t = Math.sin(roll), m = k === 1 ? 1 : k === 2 ? sign : -sign, cu = cell % 4 / 4, cv = 1 - (cell >> 2) / 4, lift = at + sign * (k === 1 ? 0.012 : 0.006); tint.set(color); up.set(k === 0 ? sign : 0, k === 1 ? sign : 0, k === 2 ? sign : 0);
    const id4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = a * w / 2 * c - b * h / 2 * t, q = a * w / 2 * t + b * h / 2 * c, U = u + p * m, W = k === 1 ? y - q : y + q; return s.put(k === 0 ? new THREE.Vector3(lift, W, U) : k === 1 ? new THREE.Vector3(U, lift, W) : new THREE.Vector3(U, W, lift), up, cu + (a + 1) / 8, cv - (1 - b) / 8, alpha, tint); }); s.idx.push(id4[0], id4[1], id4[2], id4[0], id4[2], id4[3]);
  }
  const shade = (id, x, z, w, d, y = 0, k = 0.75, turn = 0) => shades.push({ id, x, y: y + 0.006, z, w, d, k, turn });

  // ---- Walls. Every wall is a flat face with holes for doors and windows, wood below, paper above -------------------------------
  const SKIRT = [[0.028, 0], [0.028, 0.13], [0.018, 0.15], [0.012, 0.17], [0, 0.17]], CAP = [[0, 0], [0.018, 0.012], [0.03, 0.03], [0.045, 0.036], [0.045, 0.055], [0, 0.06]];
  const CORNICE = [[0, 0], [0.02, 0.02], [0.03, 0.06], [0.07, 0.10], [0.13, 0.13], [0.14, 0.17], [0.17, 0.18], [0.17, 0.2]];
  function wall(id, k, sign, at, u0, u1, y0, y1, o = {}) {
    const s = part(id), { paper = '#777', holes = [], panel = 0, cornice = 1, skirt = 1, torn = 0.42, burnt = 0, under = 'plaster', base = 'wallpaper', wood = WOOD } = o;
    const flip = k === 0; // on a wall that looks along x the sheet's axes are z and y
    s.worn(under, torn, burnt); s.sheet(k, sign, at, u0, u1, y0 + (panel ? panel - 0.02 : 0), y1, base, paper, holes.map(h => [h[0], h[1], h[2], h[3]]), 1.6);
    s.worn('plaster', 0, burnt);
    const free = (a, b, y) => { let l = [[a, b]]; for (const h of holes) if (h[2] <= y + 0.02 && h[3] > y) l = l.flatMap(([p, q]) => h[1] <= p || h[0] >= q ? [[p, q]] : [[p, h[0]], [h[1], q]].filter(([m, n]) => n - m > 0.02)); return l; };
    if (skirt) for (const [a, b] of free(u0, u1, y0)) s.mould(SKIRT, k, sign, at, a, b, y0, 'wood', wood);
    if (cornice) s.mould(CORNICE, k, sign, at, u0, u1, y1 - 0.2, 'plaster', burnt > 0.5 ? BLACK : PLASTER);
    if (panel) for (const [a, b] of free(u0, u1, y0 + 0.5)) { // carved wood
      s.sheet(k, sign, at + sign * 0.004, a, b, y0, y0 + panel, 'wood', wood); s.mould(CAP, k, sign, at, a, b, y0 + panel - 0.02, 'wood', wood);
      const n = Math.max(1, Math.round((b - a) / 0.68)), w = (b - a) / n;
      for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * w, bw = w - 0.17, bh = panel - 0.42, y = y0 + 0.27, P = (du, dy, pw, ph, t) => { const c = at + sign * t / 2; s.block(flip ? c : u + du, y + dy, flip ? u + du : c, flip ? t : pw, ph, flip ? pw : t, 'wood', wood, t * 0.7); };
        P(0, 0.07, bw - 0.14, bh - 0.14, 0.026); P(0, 0, bw, 0.03, 0.03); P(0, bh - 0.03, bw, 0.03, 0.03); P(-bw / 2 + 0.015, 0.03, 0.03, bh - 0.06, 0.03); P(bw / 2 - 0.015, 0.03, 0.03, bh - 0.06, 0.03); }
    }
    s.worn();
  }
  // The wood round a door or a window, and the depth of the wall inside it
  function frame(id, k, sign, at, u, w, y0, y1, o = {}) {
    const s = part(id), { color = WOOD, deep = 0.2, sill = 0, burnt = 0, inner = '' } = o; s.worn('plaster', 0, burnt);
    const put = (du, y, pw, ph, t, off = 0) => { const c = at + sign * (t / 2 + off); s.block(k === 0 ? c : u + du, y, k === 0 ? u + du : c, k === 0 ? t : pw, ph, k === 0 ? pw : t, 'wood', color, 0.008); };
    for (const e of [-1, 1]) { put(e * (w / 2 + 0.065), y0, 0.13, y1 - y0 + 0.13, 0.03); put(e * (w / 2 + 0.11), y0, 0.035, y1 - y0 + 0.15, 0.05); put(e * (w / 2 + 0.015), y0, 0.02, y1 - y0, 0.04); }
    put(0, y1, w + 0.02, 0.13, 0.03); put(0, y1 + 0.12, w + 0.34, 0.05, 0.075); put(0, y1 + 0.17, w + 0.28, 0.025, 0.05);
    if (sill) { put(0, y0 - 0.05, w + 0.32, 0.05, 0.12); put(0, y0 - 0.15, w + 0.2, 0.1, 0.03); }
    // inside of the wall: two sides, top and, for a window, the bottom
    const j = k === 0 ? 2 : 0, c = at - sign * deep / 2, B = (du, y, pw, ph) => s.block(k === 0 ? c : u + du, y, k === 0 ? u + du : c, k === 0 ? deep : pw, ph, k === 0 ? pw : deep, 'wood', inner || color, 0);
    if (deep) { B(-w / 2 - 0.02, y0, 0.04, y1 - y0); B(w / 2 + 0.02, y0, 0.04, y1 - y0); B(0, y1, w + 0.08, 0.04); if (sill) B(0, y0 - 0.04, w + 0.08, 0.04); }
    s.worn(); return j;
  }
  function leaf(s, w, h, o = {}) { // a heavy door with carved panels. Its hinge is at x = 0
    const { color = WOOD, burnt = [0, 0], t = 0.05, knob = 1, scratch = 0 } = o;
    const P = (x, y, pw, ph, d) => { for (const e of [-1, 1]) { s.worn('char', 0, burnt[e > 0 ? 1 : 0]); s.block(x, y, e * (t / 2 + d / 2 - 0.004), pw, ph, d, 'wood', color, d * 0.45); } };
    s.worn('char', 0, Math.max(...burnt)); s.block(w / 2, 0, 0, w, h, t, 'wood', color, 0.004);
    for (const [y0, y1] of [[0.12, 0.40], [0.47, 0.80], [0.87, 0.95]].map(([a, b]) => [a * h, b * h])) for (const c of [0.27, 0.73]) { const pw = w * 0.36, ph = y1 - y0; P(w * c, y0, pw, 0.025, 0.018); P(w * c, y1 - 0.025, pw, 0.025, 0.018); P(w * c - pw / 2 + 0.0125, y0, 0.025, ph, 0.018); P(w * c + pw / 2 - 0.0125, y0, 0.025, ph, 0.018); if (ph > 0.12) P(w * c, y0 + 0.055, pw - 0.11, ph - 0.11, 0.022); }
    if (knob) for (const e of [-1, 1]) { s.worn('plaster', 0, burnt[e > 0 ? 1 : 0] * 0.6); s.block(w - 0.075, 0.9, e * (t / 2 + 0.003), 0.055, 0.24, 0.008, 'metal', BRASS, 0.003); s.bar([w - 0.075, 1.04, e * t / 2], [w - 0.075, 1.04, e * (t / 2 + 0.055)], 0.011, 0.011, 'metal', BRASS); s.ball(w - 0.075, 1.04, e * (t / 2 + 0.07), 0.03, 'metal', BRASS); s.block(w - 0.075, 0.935, e * (t / 2 + 0.008), 0.012, 0.03, 0.002, 'metal', '#120d08', 0); }
    s.worn(); if (scratch) for (let i = 0; i < 26; i++) { const x = 0.16 + rnd() * (w - 0.4), y = 0.55 + rnd() * 1.0, l = 0.10 + rnd() * 0.28, a = 1.25 + rnd() * 0.5; for (let q = 0; q < 1 + (i % 4); q++) s.bar([x + q * 0.022, y, t / 2 + 0.019], [x + q * 0.022 + Math.cos(a) * l, y + Math.sin(a) * l, t / 2 + 0.019], 0.0026, 0.0009, 'plaster', '#b09a78', 4); }
    return s;
  }
  // A door you can open. k, at: the wall it is in; u: middle; hinge: -1 or 1; swing: which way it turns
  function door(id, o) {
    const { k, at, u, y = 0, w = 1, h = 2.25, hinge = -1, swing = 1, open = 0, lock = '', tilt = 0, deep = 0.2, look = {} } = o, s = leaf(new Shape(), w - 0.02, h - 0.015, look);
    const along = u + hinge * (w / 2 - 0.01), base = k === 0 ? (hinge < 0 ? -Math.PI / 2 : Math.PI / 2) : (hinge < 0 ? 0 : Math.PI);
    doors.push({ id, shape: s, x: k === 0 ? at : along, y: y + 0.008, z: k === 0 ? along : at, base, swing, tilt, k: open, goal: open, lock, room: o.room, near: k === 0 ? [at, u] : [u, at], box: k === 0 ? [at - deep / 2, u - w / 2, at + deep / 2, u + w / 2, y, y + h] : [u - w / 2, at - deep / 2, u + w / 2, at + deep / 2, y, y + h] });
  }
  function windowAt(q, id, o = {}) { // sash, bars, glass and torn curtains
    const [x, y, z] = q.at, sg = -1, s = part(id), w = q.w, h = q.h, t = 0.1, burnt = o.burnt || 0; s.worn('plaster', 0, burnt);
    const B = (du, dy, pw, ph, d) => s.block(q.k === 0 ? x + t : x + du, y + dy, q.k === 0 ? z + du : z + t, q.k === 0 ? d : pw, ph, q.k === 0 ? pw : d, 'wood', o.color || '#6b6252', 0.006);
    for (const e of [-1, 1]) B(e * (w - 0.03), -h, 0.06, h * 2, 0.06); B(0, -h, w * 2, 0.07, 0.06); B(0, h - 0.06, w * 2, 0.06, 0.06); if (!q.broken) { B(0, -h, 0.035, h * 2, 0.04); for (const e of [-0.5, 0, 0.5]) B(0, e * h - 0.0175, w * 2, 0.035, 0.04); } else { B(0, -h, 0.035, h * 0.8, 0.04); B(0, 0.42 * h, w * 2, 0.035, 0.04); }
    glass.push({ id, at: q.k === 0 ? [x + t, y, z] : [x, y, z + t], w: w * 2, h: h * 2, k: q.k, broken: q.broken });
    if (o.curtain) for (const e of [-1, 1]) {
      const cw = w * 0.95, ch = h * 2 + 0.75 - (e > 0 ? 0 : 0.1), g = hang(cw, ch, 5, 0.045); s.worn('plaster', 0, burnt, o.torn || 0.45); const top = y + h + 0.26;
      if (q.k === 2) g.rotateY(Math.PI).translate(x + e * (w + 0.05), top, z + sg * 0.16); else g.rotateY(-Math.PI / 2).translate(x + sg * 0.16, top, z + e * (w + 0.05)); s.add(g, 'cloth', o.curtain, [cw * 1.6, ch]);
    }
    s.worn('plaster', 0, burnt); if (o.curtain) { const r = w + 0.5, top = y + h + 0.27, a = q.k === 2 ? [x - r, top, z - 0.16] : [x - 0.16, top, z - r], b = q.k === 2 ? [x + r, top, z - 0.16] : [x - 0.16, top, z + r]; s.bar(a, b, 0.017, 0.017, 'metal', BRASS); s.ball(...a, 0.036, 'metal', BRASS); s.ball(...b, 0.036, 'metal', BRASS); }
    s.worn();
  }
  const hole = q => q.k === 2 ? [q.at[0] - q.w, q.at[0] + q.w, q.at[1] - q.h, q.at[1] + q.h] : [q.at[2] - q.w, q.at[2] + q.w, q.at[1] - q.h, q.at[1] + q.h];
  const web = (id, x, y, z, w, turn, kind = 0) => webs.push({ id, x, y, z, w, turn, kind });

  const toycar = s => { s.block(0, 0.022, 0, 0.13, 0.03, 0.062, 'metal', '#7c2a20', 0.01); s.block(-0.012, 0.05, 0, 0.065, 0.028, 0.052, 'metal', '#7c2a20', 0.012); for (const a of [-1, 1]) for (const b of [-1, 1]) s.bar([a * 0.042, 0.018, b * 0.026], [a * 0.042, 0.018, b * 0.036], 0.018, 0.018, 'metal', '#1b1917', 12); };

  // ==== Entrance hall =======================================================================================================
  { const s = part('hall'), P = { paper: PAPER.hall, panel: 1.12 };
    s.worn('plaster', 0, 0).sheet(1, 1, 0, -3.2, 3.2, 0, 8, 'boards', '#5b4330', [], 2); s.worn('laths', 0.36).sheet(1, -1, 6.8, -3.2, 3.2, 0, 8, 'plaster', '#a39a86', [], 2).worn();
    // north wall: archway to the hallway below, the scratched door above
    wall('hall', 2, 1, 0, -3.2, 3.2, 0, UP - 0.22, { ...P, holes: [[-1.25, 1.25, 0, 2.62]], cornice: 1 }); wall('hall', 2, 1, 0, -3.2, 3.2, UP, 6.8, { ...P, paper: PAPER.landing, holes: [[-0.5, 0.5, UP, UP + 2.25], [-2.4, -1.4, UP, UP + 2.25]], torn: 0.5, burnt: 0.12 });
    wall('hall', 2, -1, 8, -3.2, 3.2, 0, 6.8, { ...P, holes: [[-0.95, 0.95, 0, 2.75], hole(WINDOWS[0]), hole(WINDOWS[1]), hole(WINDOWS[2])] });
    wall('hall', 0, 1, -3.2, 0, 8, 0, 6.8, { ...P, holes: [[0.3, 1.3, UP, UP + 2.25]] });
    wall('hall', 0, -1, 3.2, 0, 8, 0, 3.28, { ...P, holes: [[4.05, 5.15, 0, 2.3]], cornice: 0 }); wall('hall', 0, -1, 3.2, 0, 8, 3.28, 6.8, { ...P, panel: 0, skirt: 0, holes: [[0.3, 1.3, UP, UP + 2.25]], torn: 0.5 });
    s.mould([[0, 0], [0.03, 0.02], [0.05, 0.08], [0.05, 0.2], [0.08, 0.22], [0.08, 0.26], [0, 0.28]], 0, -1, 3.2, 1.6, 8, 3.28, 'wood', WOOD).mould([[0, 0], [0.03, 0.02], [0.05, 0.08], [0.05, 0.2], [0.08, 0.22], [0.08, 0.26], [0, 0.28]], 2, -1, 8, -3.2, 3.2, 3.28, 'wood', WOOD);
    // archway
    frame('hall', 2, 1, 0, 0, 2.5, 0, 2.62, { deep: 0.2 }); for (const e of [-1, 1]) { s.block(e * 1.42, 0, 0.1, 0.26, 2.55, 0.12, 'wood', WOOD, 0.015); s.block(e * 1.42, 0, 0.11, 0.31, 0.34, 0.16, 'wood', WOOD, 0.012); s.block(e * 1.42, 2.42, 0.11, 0.33, 0.12, 0.18, 'wood', WOOD, 0.02); }
    // main door: two leaves, light above it
    frame('hall', 2, -1, 8, 0, 1.9, 0, 2.75, { color: DARK });
    for (const e of [-1, 1]) door('main' + e, { room: 'hall', k: 2, at: 8.06, u: e * 0.475, w: 0.95, h: 2.74, hinge: e, swing: -e, lock: 'The main door does not move.', look: { color: DARK, t: 0.07 } });
    s.bar([-0.3, 1.32, 7.98], [0.3, 1.32, 7.98], 0.02, 0.02, 'metal', '#3b3833');
    windowAt(WINDOWS[0], 'hall', { curtain: '#4a322c', torn: 0.4 }); windowAt(WINDOWS[1], 'hall', { curtain: '#4a322c', torn: 0.55 }); windowAt(WINDOWS[2], 'hall');
    for (const q of [0, 1, 2]) frame('hall', 2, -1, 8, WINDOWS[q].at[0], WINDOWS[q].w * 2, WINDOWS[q].at[1] - WINDOWS[q].h, WINDOWS[q].at[1] + WINDOWS[q].h, { sill: 1, deep: 0.22 });
    // landing
    s.worn('laths', 0.3, 0.05).sheet(1, -1, UP - 0.22, -3.2, 3.2, 0, 1.6, 'plaster', '#8f8672').worn('plaster', 0, 0.1).sheet(1, 1, UP, -3.2, 3.2, 0, 1.6, 'boards', '#4e3826').worn();
    s.block(0, UP - 0.24, 1.6, 6.4, 0.24, 0.07, 'wood', WOOD, 0.01); s.mould(CAP.map(([a, b]) => [a, -b]), 2, 1, 1.635, -3.2, 3.2, UP - 0.005, 'wood', WOOD);
    s.block(-0.9, UP - 0.42, 1.55, 0.14, 0.2, 0.14, 'wood', WOOD);
    // stairs along the left wall
    const N = 20, x0 = -3.2, x1 = -1.55, z0 = 6.6, z1 = 1.6, rise = UP / N, run = (z0 - z1) / N, turned = [[0.02, 0], [0.024, 0.05], [0.017, 0.07], [0.024, 0.2], [0.028, 0.3], [0.02, 0.46], [0.013, 0.6], [0.022, 0.63], [0.013, 0.66], [0.018, 0.84]];
    for (let i = 0; i < N; i++) { const z = z0 - i * run, y = i * rise; s.block((x0 + x1) / 2, y, z - run / 2 - 0.004, x1 - x0, rise - 0.03, run, 'wood', '#3f2818', 0); s.block((x0 + x1) / 2 + 0.02, y + rise - 0.035, z - run / 2 + 0.012, x1 - x0 + 0.05, 0.035, run + 0.034, 'wood', '#4a3422', 0.01);
      const c = '#4c2c28'; s.block(-2.42, y + rise, z - run / 2 + 0.012, 0.95, 0.008, run + 0.036, 'cloth', c, 0.003); s.block(-2.42, y + 0.004, z + 0.034, 0.95, rise, 0.007, 'cloth', c, 0); s.bar([-2.93, y + rise + 0.014, z - run + 0.012], [-1.91, y + rise + 0.014, z - run + 0.012], 0.007, 0.007, 'metal', BRASS, 6);
      for (const f of [0.25, 0.75]) s.lathe(x1 - 0.03, y + rise, z - run * f, turned.map(([r, h]) => [r, h * (0.84 + (f - 0.25) * rise) / 0.84]), 'wood', WOOD, 8); }
    const rail = (a, b) => { s.bar(a, b, 0.036, 0.036, 'wood', '#4f351f', 10); s.bar([a[0], a[1] - 0.045, a[2]], [b[0], b[1] - 0.045, b[2]], 0.02, 0.02, 'wood', '#4f351f', 6); }, post = (x, y, z, h = 1.18) => { s.block(x, y, z, 0.13, h - 0.12, 0.13, 'wood', WOOD, 0.012); s.block(x, y, z, 0.17, 0.2, 0.17, 'wood', WOOD, 0.012); s.block(x, y + h - 0.14, z, 0.18, 0.04, 0.18, 'wood', WOOD, 0.012); s.lathe(x, y + h - 0.1, z, [[0.03, 0], [0.05, 0.02], [0.035, 0.04], [0.075, 0.1], [0.07, 0.15], [0.03, 0.19], [0, 0.2]], 'wood', WOOD, 14); };
    rail([x1 - 0.03, 1.06, z0 + 0.02], [x1 - 0.03, UP + 1.03, z1 - 0.02]); post(x1 - 0.03, 0, z0 + 0.08); post(x1 - 0.03, UP - 0.24, z1 - 0.02, 1.42);
    rail([x1 - 0.03, UP + 0.98, 1.56], [3.2, UP + 0.98, 1.56]); for (let x = x1 + 0.12; x < 3.15; x += 0.125) if (!(x > 1.3 && x < 1.5)) s.lathe(x, UP, 1.56, turned.map(([r, h]) => [r, h * 1.13]), 'wood', WOOD, 8);
    s.at(1.42, UP, 1.75, 0, 0.35, 0.2); s.lathe(0, 0, 0, turned.map(([r, h]) => [r, h * 0.7]), 'wood', WOOD, 8); s.home(); // one is broken
    // side of the stairs: wood panels and a small door to the room behind
    { const n = V => new THREE.Vector3(...V); s.quad([n([x1, 0, z0]), n([x1, 0, z1]), n([x1, UP - 0.1, z1]), n([x1, 0.02, z0])], new THREE.Vector3(1, 0, 0), [[z0, 0], [z1, 0], [z1, UP], [z0, 0]], 'wood', WOOD); s.quad([n([x0, 0, z1]), n([x1, 0, z1]), n([x1, UP, z1]), n([x0, UP, z1])], new THREE.Vector3(0, 0, -1), [[0, 0], [1.65, 0], [1.65, UP], [0, UP]], 'wood', WOOD);
      for (let i = 0; i < 6; i++) { const z = z0 - 0.9 - i * 0.7, h = (z0 - z - 0.35) / (z0 - z1) * UP - 0.32; if (h < 0.35 || (z < 3 && z > 2)) continue; for (const [y, hh] of h > 1.3 ? [[0.22, 0.75], [1.08, h - 0.95]] : [[0.22, h - 0.1]]) { if (hh < 0.2) continue; s.block(x1 + 0.012, y, z, 0.03, hh, 0.52, 'wood', WOOD, 0.012); s.block(x1 + 0.02, y + 0.07, z, 0.04, hh - 0.14, 0.38, 'wood', WOOD, 0.02); } }
      s.bar([x1 + 0.02, 0.02, z0 + 0.02], [x1 + 0.02, UP - 0.12, z1], 0.05, 0.05, 'wood', WOOD, 6); s.mould(SKIRT, 0, 1, x1, z1, z0, 0, 'wood', WOOD);
      s.at(x1 + 0.035, 0.02, 2.9, Math.PI / 2); leaf(s, 0.78, 1.72, { t: 0.04 }); s.home(); }
    stop(x0, z1 - 0.05, x1 + 0.05, z1 + 0.05, 0, 2.2); stop(x1 - 0.08, z1, x1 + 0.04, z0 + 0.16, 0, 4.6);
    stop(x1 + 0.1, 1.5, 3.2, 1.62, UP - 0.5, 8);
    // hanging lamp: chain, ring, six arms, three bulbs still work
    { const [lx, ly, lz] = [0.7, 4.0, 4.4], m = new Shape(); // it can swing: its own mesh, hung from 0, 0, 0
      m.lathe(0, -0.02, 0, [[0.10, 0.02], [0.09, 0], [0.03, -0.03]], 'metal', BRASS); for (let i = 0; i < 26; i++) m.add(new THREE.TorusGeometry(0.018, 0.0045, 5, 9).scale(1, 1.6, 1).rotateY(i % 2 * Math.PI / 2).translate(0, -0.06 - i * 0.084, 0), 'metal', '#6d5a33');
      const y = ly - 6.8; m.lathe(0, y - 0.12, 0, [[0, 0], [0.05, 0.02], [0.025, 0.07], [0.075, 0.13], [0.085, 0.2], [0.03, 0.29], [0.04, 0.36], [0.02, 0.42], [0.03, 0.62], [0, 0.65]], 'metal', BRASS, 14); m.ring = 0;
      m.add(new THREE.TorusGeometry(0.42, 0.012, 7, 36).rotateX(Math.PI / 2).translate(0, y + 0.1, 0), 'metal', BRASS, [2.6, 0.08]);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2, c = Math.cos(a), t = Math.sin(a), at = (r, h) => [c * r, y + h, t * r], drop = i === 4 ? -0.14 : 0; m.tube([at(0.05, 0.05), at(0.2, -0.08), at(0.42, -0.04 + drop), at(0.55, 0.08 + drop), at(0.52, 0.17 + drop)], 0.011, 'metal', BRASS, 6, 14); m.lathe(c * 0.52, y + 0.16 + drop, t * 0.52, [[0.012, 0], [0.055, 0.02], [0.05, 0.035], [0.018, 0.04], [0.018, 0.12], [0, 0.122]], 'plaster', '#c9bd9c', 10);
        for (let q = 0; q < 3; q++) m.add(new THREE.OctahedronGeometry(0.018, 0).scale(1, 1.9, 1).translate(c * (0.42 + q * 0.05), y - 0.1 - (q === 1 ? 0.03 : 0) + drop, t * (0.42 + q * 0.05)), 'marble', '#9fa6a4'); }
      movers.push({ id: 'lamp', shape: m, x: lx, y: 6.8, z: lz, bulbs: [0, 2, 5].map(i => { const a = i * Math.PI / 3 + 0.2; return [Math.cos(a) * 0.52, y + 0.31, Math.sin(a) * 0.52]; }), room: 'hall' }); }
    // old carpet, coat stand, small table with drawers
    s.worn('boards', 0.12, 0, 0.12); { const g = new THREE.PlaneGeometry(2.3, 3.6, 24, 36).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.008 + 0.03 * Math.exp(-(((z - 1.2 + x * 0.35) / 0.06) ** 2)) * (x > -0.6 ? 1 : 0) + 0.05 * Math.max(0, (x + z - 2.6)) ** 1.0); } g.computeVertexNormals(); s.add(g.translate(0.75, 0, 4.5), 'carpet', '#5d3a32'); } s.worn();
    { const x = 2.72, z = 7.35; s.lathe(x, 0, z, [[0.2, 0], [0.2, 0.03], [0.05, 0.06], [0.03, 0.12], [0.045, 0.3], [0.025, 0.5], [0.03, 1.1], [0.022, 1.7], [0.04, 1.76], [0.05, 1.82], [0, 1.88]], 'wood', DARK, 14); for (let i = 0; i < 5; i++) { const a = i * 1.257; s.tube([[x, 1.6, z], [x + Math.cos(a) * 0.12, 1.62, z + Math.sin(a) * 0.12], [x + Math.cos(a) * 0.2, 1.74, z + Math.sin(a) * 0.2]], 0.011, 'wood', DARK, 6, 8); }
      s.worn('plaster', 0, 0, 0.25); const g = hang(1.3, 1.22, 5, 0.05, 40, 12, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / 1.3 * 5.6, v = -p.getY(i) / 1.22, r = 0.05 + 0.17 * Math.min(1, v * 5) + 0.05 * v + p.getZ(i) * 0.7; p.setXYZ(i, Math.sin(a + 2.3) * r, p.getY(i), Math.cos(a + 2.3) * r * 0.75); } g.computeVertexNormals(); s.add(g.translate(x - 0.03, 1.68, z - 0.05), 'cloth', '#2a2622', [1.3, 1.2]); s.worn(); s.lathe(x, 1.8, z, [[0.17, 0], [0.165, 0.012], [0.09, 0.015], [0.085, 0.11], [0.07, 0.13], [0, 0.135]], 'cloth', '#1c1917', 18); shade('hall', x, z, 0.75, 0.75); stop(x - 0.22, z - 0.22, x + 0.22, z + 0.22); }
    { const x = 2.92, z = 2.7, w = 1.05, d = 0.42, c = '#3d2415'; s.at(x, 0, z, -Math.PI / 2); s.block(0, 0.80, 0, w + 0.06, 0.035, d + 0.05, 'wood', c, 0.012); s.block(0, 0.52, 0, w, 0.28, d, 'wood', c, 0.006); for (const e of [-1, 1]) { { const a = -Math.PI / 2, q = drawer(new Shape(), w / 2 - 0.05, 0.21, d - 0.06, c); prop(e < 0 ? 'drawer1' : 'drawer2', 'hall', q, x + Math.sin(a) * d / 2, 0.555, z + e * w / 4 * -Math.sin(a), a); } for (const f of [-1, 1]) s.lathe(e * (w / 2 - 0.045), 0, f * (d / 2 - 0.045), [[0.016, 0], [0.022, 0.04], [0.014, 0.08], [0.026, 0.3], [0.032, 0.42], [0.026, 0.52]], 'wood', c, 8); }
      s.lathe(-0.3, 0.835, 0, [[0.04, 0], [0.05, 0.01], [0.06, 0.08], [0.045, 0.16], [0.022, 0.21], [0.034, 0.24]], 'marble', '#59645a', 14); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.05 + 0.10 * rnd(); s.tube([[-0.3, 1.0, 0], [-0.3 + Math.cos(a) * r * 0.4, 1.2, Math.sin(a) * r * 0.4], [-0.3 + Math.cos(a) * r * 1.7, 1.25 + rnd() * 0.12, Math.sin(a) * r * 1.7]], 0.0035, 'wood', '#4b4028', 4, 6); s.ball(-0.3 + Math.cos(a) * r * 1.7, 1.24 + rnd() * 0.1, Math.sin(a) * r * 1.7, 0.02, 'cloth', '#4a3226', 0.8, 6); }
      s.at(x - 0.02, 0.84, z + 0.22, -Math.PI / 2 + 0.3).worn(); { const p = new THREE.PlaneGeometry(0.2, 0.25).rotateX(-Math.PI / 2); const U = p.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (128 + U.getX(i) * 128) / 512, (360 - U.getY(i) * 160) / 512); s.add(p, 'atlas', '#d8d0c0'); } s.home(); shade('hall', x, z, 0.6, 1.25); stop(x - 0.24, z - 0.55, 3.2, z + 0.55); }
    // things on the walls
    pictureOn('hall', 0, -1, 3.2, 6.35, 1.75, 0.75, 0.95, [384, 0, 512, 128], 0.05); pictureOn('hall', 0, 1, -3.2, 3.3, 4.35, 0.95, 0.72, [256, 128, 512, 256], -0.09); pictureOn('hall', 0, 1, -3.2, 5.6, 2.7, 0.6, 0.75, [384, 0, 512, 128], 0.04); pictureOn('hall', 2, 1, 0, 1.75, UP + 1.65, 0.8, 0.55, [256, 256, 512, 384], 0.13);
    web('hall', -3.18, 6.55, 7.98, 1.3, 2.35); web('hall', 3.18, 3.25, 0.02, 0.8, -0.78, 1); web('hall', 3.15, 6.55, 7.98, 1.0, -2.35); web('hall', 0.7, 4.3, 4.4, 0.75, 0.4, 2);
    // toy car on the stairs (chapter 2)
    toycar(prop('toycar', 'hall', new Shape(), -1.76, rise * 4, z0 - run * 3.45, 0.5, { show: false }));
    // wall lamp on the landing
    sconce('hall', 0, -1, 3.2, 1.75, UP + 1.75, false); sconce('hall', 2, 1, 0, 2.95, UP + 1.75, true);
    door('scratched', { room: 'hall', k: 2, at: -0.05, u: 0, y: UP, w: 1, hinge: -1, swing: 1, lock: 'Locked. The marks come from the inside.', look: { scratch: 1 } }); frame('hall', 2, 1, 0, 0, 1, UP, UP + 2.25, { deep: 0.2 });
    door('study', { room: 'hall', k: 2, at: -0.05, u: -1.9, y: UP, w: 1, hinge: -1, swing: 1, lock: 'The study is locked. I need the key.' }); frame('hall', 2, 1, 0, -1.9, 1, UP, UP + 2.25, { deep: 0.2 });
    { const q = new Shape(); q.block(0, -0.11, 0, 0.17, 0.22, 0.003, 'plaster', '#cbbf9d', 0); for (let i = 0; i < 6; i++) q.block(-0.005 + (i % 2) * 0.008, 0.07 - i * 0.028, 0.0025, 0.12 - (i % 3) * 0.02, 0.004, 0.001, 'char', '#1d1712', 0); q.ball(0, 0.095, 0.004, 0.007, 'metal', BRASS); prop('note', 'hall', q, -1.9, UP + 1.52, 0.022, 0, { roll: 0.05, show: false }); } // the father's note (chapter 2)
    s.block(3.3, -0.02, 4.6, 0.24, 0.028, 1.12, 'wood', DARK, 0.004); s.block(3.3, UP - 0.02, 0.8, 0.24, 0.028, 1.02, 'wood', DARK, 0.004); // the wood below the doors
    door('living', { room: 'hall', k: 0, at: 3.3, u: 4.6, w: 1.1, h: 2.3, hinge: 1, swing: -1, open: 0 }); frame('hall', 0, -1, 3.2, 4.6, 1.1, 0, 2.3, { deep: 0.2 });
    door('burnt', { room: 'hall', k: 0, at: 3.3, u: 0.8, y: UP, w: 1, hinge: -1, swing: 1, open: 0.32, tilt: 0.045, look: { burnt: [1, 0.25] } }); frame('hall', 0, -1, 3.2, 0.8, 1, UP, UP + 2.25, { deep: 0.2, burnt: 0.45 });
  }
  function pictureOn(id, k, sign, at, u, y, w, h, uv, tilt = 0, gold = 0, into = null) { // frame with a carved edge, hangs a little crooked
    const s = into || part(id), turn = k === 2 ? (sign > 0 ? 0 : Math.PI) : sign * Math.PI / 2, c = gold ? GOLD : '#4b3520', b = gold ? 0.09 : 0.06; s.at(k === 0 ? at + sign * 0.012 : u, y, k === 0 ? u : at + sign * 0.012, turn, 0, tilt);
    for (const e of [-1, 1]) { s.block(e * (w / 2 + b / 2), -h / 2 - b, 0.012, b, h + b * 2, 0.035, 'wood', c, 0.012); s.block(e * (w / 2 + b * 0.25), -h / 2, 0.03, b * 0.4, h, 0.02, 'wood', c, 0.006); s.block(0, e * (h / 2 + b / 2) - b / 2, 0.013, w + 0.01, b, 0.035, 'wood', c, 0.012); s.block(0, e * (h / 2 + b * 0.25) - b * 0.2, 0.03, w, b * 0.4, 0.02, 'wood', c, 0.006); }
    s.picture(0, -h / 2, w, h, 0.012, uv, '#cfc6b4'); s.home();
  }
  function sconce(id, k, sign, at, u, y, on) {
    const s = part(id), turn = k === 2 ? (sign > 0 ? 0 : Math.PI) : sign * Math.PI / 2; s.at(k === 0 ? at : u, y, k === 0 ? u : at, turn); s.lathe(0, 0, 0.01, [[0, -0.14], [0.03, -0.11], [0.045, 0], [0.03, 0.09], [0, 0.13]], 'metal', BRASS, 10); s.tube([[0, -0.04, 0.02], [0, -0.09, 0.09], [0, -0.04, 0.15], [0, 0.03, 0.15]], 0.009, 'metal', BRASS, 6, 10); s.lathe(0, 0.03, 0.15, [[0.014, 0], [0.04, 0.012], [0.035, 0.02]], 'metal', BRASS, 10);
    s.worn('plaster', 0, 0, on ? 0 : 0.35).lathe(0, 0.05, 0.15, [[0.075, 0], [0.066, 0.05], [0.045, 0.11]], 'cloth', on ? '#ffdfa0' : '#8d8163', 14).worn(); s.home();
    if (on) { const c = Math.cos(turn), t = Math.sin(turn); movers.push({ id: 'glow', x: (k === 0 ? at : u) + t * 0.15, y: y + 0.09, z: (k === 0 ? u : at) + c * 0.15, room: id, bulbs: [[0, 0, 0]] }); }
  }

  // ==== Long hallway ========================================================================================================
  { const s = part('hallway'), P = { paper: PAPER.hallway, panel: 1.0, torn: 0.5 };
    s.sheet(1, 1, 0, -1.25, 1.25, -11, 0, 'boards', '#4e3828', [], 2).worn('laths', 0.42, 0.02).sheet(1, -1, 3.2, -1.25, 1.25, -11, 0, 'plaster', '#94897a', [], 2).worn();
    wall('hallway', 0, 1, -1.25, -11, 0, 0, 3.2, { ...P, holes: [[-3.0, -2.0, 0, 2.2], [-8.5, -7.5, 0, 2.2]] }); wall('hallway', 0, -1, 1.25, -11, 0, 0, 3.2, { ...P, holes: [[-6.2, -5.2, 0, 2.2]] }); wall('hallway', 2, 1, -11, -1.25, 1.25, 0, 3.2, { ...P, holes: [[-0.5, 0.5, 0, 2.2]], torn: 0.55 });
    s.sheet(2, -1, -0.2, -1.25, 1.25, 2.62, 3.2, 'plaster', '#8a806e');
    for (const [k, sg, at, u, id, hinge, text] of [[0, 1, -1.25, -2.5, 'dining', -1, ''], [0, 1, -1.25, -8, 'mirror', 1, 'Locked.'], [0, -1, 1.25, -5.7, 'kitchen', 1, ''], [2, 1, -11, 0, 'end', -1, 'Locked.']]) { door(id, { room: 'hallway', k, at: at - sg * 0.07, u, w: 1, h: 2.2, hinge, swing: k === 2 ? 1 : -1, lock: text }); frame('hallway', k, sg, at, u, 1, 0, 2.2, { deep: id === 'dining' || id === 'kitchen' ? 0.2 : 0.12 }); }
    s.worn('boards', 0.10, 0, 0.16); for (let i = 0; i < 3; i++) { const g = new THREE.PlaneGeometry(1.15, 3.5, 6, 40).rotateX(-Math.PI / 2), p = g.attributes.position; for (let q = 0; q < p.count; q++) p.setY(q, 0.008 + 0.022 * Math.exp(-(((p.getZ(q) - 0.7 + i * 0.9 + p.getX(q) * 0.3) / 0.07) ** 2))); g.computeVertexNormals(); s.add(g.translate(0, 0, -1.95 - i * 3.5), 'carpet', ['#50342d', '#4c312b', '#432c27'][i]); } s.worn();
    sconce('hallway', 0, 1, -1.25, -4.4, 1.86, true); sconce('hallway', 0, -1, 1.25, -2.4, 1.86, false); sconce('hallway', 0, -1, 1.25, -8.6, 1.86, false); LAMPS[1].at = [-1.08, 1.98, -4.4];
    pictureOn('hallway', 0, -1, 1.25, -3.8, 1.72, 0.6, 0.74, [384, 0, 512, 128], 0.10); pictureOn('hallway', 0, 1, -1.25, -5.9, 1.75, 0.95, 0.62, [256, 256, 512, 384], -0.07); pictureOn('hallway', 0, -1, 1.25, -7.4, 1.75, 0.9, 0.62, [256, 128, 512, 256], 0.04); pictureOn('hallway', 0, 1, -1.25, -1.0, 1.7, 0.5, 0.6, [384, 0, 512, 128], -0.03);
    { s.at(0.55, 0.02, -9.6, 0.5, -Math.PI / 2 + 0.06, 0); const w = 0.55, h = 0.7; for (const e of [-1, 1]) { s.block(e * (w / 2 + 0.03), -h / 2 - 0.06, 0, 0.06, h + 0.12, 0.035, 'wood', '#4b3520', 0.01); s.block(0, e * (h / 2 + 0.03) - 0.03, 0, w, 0.06, 0.035, 'wood', '#4b3520', 0.01); } s.picture(0, -h / 2, w, h, 0.004, [384, 0, 512, 128]); s.home(); } // one has fallen
    chair('hallway', -0.92, -9.7, Math.PI / 2 + 0.25, '#38241a'); web('hallway', -1.23, 3.0, -10.98, 0.9, 0.78, 0); web('hallway', 1.23, 3.0, -0.25, 0.6, -2.35, 1); shade('hallway', -0.92, -9.7, 0.65, 0.65);
  }
  function chair(id, x, z, turn, color, y = 0, burnt = 0) { const s = part(id); s.worn('char', 0, burnt).at(x, y, z, turn); chairOn(s, color); }
  function windingKey(s) { s.bar([0, 0, -0.03], [0, 0, 0.03], 0.008, 0.008, 'metal', BRASS, 8); for (const e of [-1, 1]) s.add(new THREE.TorusGeometry(0.017, 0.006, 6, 14).translate(e * 0.02, 0, 0.042), 'metal', BRASS); return s; }
  function drawer(s, w, h, d, c) { // front at z = 0, looks along +z
    s.block(0, 0, 0, w, h, 0.02, 'wood', c, 0.008).ball(0, h / 2, 0.028, 0.018, 'metal', BRASS).block(0, 0.02, -d / 2, w - 0.05, 0.012, d, 'wood', '#5a4632', 0); for (const e of [-1, 1]) s.block(e * (w / 2 - 0.03), 0.02, -d / 2, 0.012, h - 0.06, d, 'wood', '#5a4632', 0); return s.block(0, 0.02, -d, w - 0.05, h - 0.06, 0.012, 'wood', '#5a4632', 0);
  }
  function chairOn(s, color) {
    s.block(0, 0.42, 0, 0.44, 0.04, 0.42, 'wood', color, 0.014); s.block(0, 0.455, 0.005, 0.38, 0.035, 0.36, 'cloth', '#4d3a33', 0.016);
    for (const e of [-1, 1]) { s.lathe(e * 0.18, 0, 0.17, [[0.016, 0], [0.024, 0.04], [0.015, 0.08], [0.024, 0.28], [0.03, 0.42]], 'wood', color, 8); s.tube([[e * 0.18, 0, -0.21], [e * 0.18, 0.42, -0.18], [e * 0.185, 0.8, -0.21], [e * 0.175, 1.12, -0.29]], 0.019, 'wood', color, 7, 12); s.bar([e * 0.18, 0.2, 0.17], [e * 0.18, 0.2, -0.195], 0.01, 0.01, 'wood', color, 6); }
    s.bar([-0.18, 0.2, 0], [0.18, 0.2, 0], 0.01, 0.01, 'wood', color, 6); s.block(0, 1.0, -0.265, 0.37, 0.13, 0.024, 'wood', color, 0.01); s.block(0, 0.6, -0.2, 0.35, 0.04, 0.02, 'wood', color, 0.008); for (const q of [-0.09, 0, 0.09]) s.bar([q, 0.62, -0.198], [q, 1.02, -0.262], 0.011, 0.011, 'wood', color, 6); s.home().worn();
  }

  // A tall empty cupboard at a wall that looks along -z. Somebody can hide in it: its doors have bars to look through
  function barred(id, x, wallZ, Y, left, right) { const s = part(id), w = 1.16, d = 0.66, z = wallZ - d / 2, h = 2.16, C = '#3a2417'; s.at(x, Y, z, 0); s.block(0, 0, 0, w, 0.09, d, 'wood', C, 0.01).block(0, h, 0, w + 0.08, 0.07, d + 0.05, 'wood', C, 0.016).block(0, 0.09, d / 2 - 0.02, w, h - 0.09, 0.03, 'wood', '#1a100a', 0); for (const e of [-1, 1]) s.block(e * (w / 2 - 0.02), 0.09, 0, 0.04, h - 0.09, d, 'wood', C, 0.008); s.home(); shade(id, x, z, 1.5, 1.0, Y); stop(x - w / 2, z - d / 2, x + w / 2, wallZ, Y, Y + 3);
    for (const e of [-1, 1]) { const q = new Shape(), L = w / 2 - 0.025, u = -e * L / 2; q.block(u, 0.03, 0, L, 1.22, 0.03, 'wood', C, 0.006).block(u, 0.2, -0.014, L - 0.18, 0.85, 0.02, 'wood', C, 0.012).block(u, 1.80, 0, L, 0.24, 0.03, 'wood', C, 0.006); for (const v of [0.035, L - 0.035]) q.block(-e * v, 1.25, 0, 0.07, 0.55, 0.03, 'wood', C, 0.004); for (let i = 1; i < 4; i++) q.block(-e * (0.07 + (L - 0.14) * i / 4), 1.25, 0, 0.018, 0.55, 0.018, 'wood', C, 0.002); q.ball(-e * (L - 0.04), 1.1, -0.03, 0.014, 'metal', BRASS); prop(e < 0 ? left : right, id, q, x + e * (w / 2 - 0.005), Y + 0.09, z - d / 2 - 0.016, 0);  } }

  // ==== Living room =========================================================================================================
  { const s = part('living'), P = { paper: PAPER.living, panel: 0.95, torn: 0.44 }, W0 = WINDOWS[3], W1 = WINDOWS[4];
    s.sheet(1, 1, 0, 3.4, 10, 0, 8, 'boards', '#5a4230', [], 2).worn('laths', 0.36).sheet(1, -1, 3.25, 3.4, 10, 0, 8, 'plaster', '#a19782', [], 2).worn();
    wall('living', 0, 1, 3.4, 0, 8, 0, 3.25, { ...P, holes: [[4.05, 5.15, 0, 2.3]] }); wall('living', 0, -1, 10, 0, 8, 0, 3.25, { ...P, holes: [[3.45, 4.95, 0, 1.05]] }); wall('living', 2, 1, 0, 3.4, 10, 0, 3.25, { ...P, torn: 0.55 }); wall('living', 2, -1, 8, 3.4, 10, 0, 3.25, { ...P, holes: [hole(W0), hole(W1)] });
    frame('living', 0, 1, 3.4, 4.6, 1.1, 0, 2.3, { deep: 0 }); for (const q of [W0, W1]) { windowAt(q, 'living', { curtain: '#6a5f4a', torn: q === W0 ? 0.42 : 0.6 }); frame('living', 2, -1, 8, q.at[0], q.w * 2, q.at[1] - q.h, q.at[1] + q.h, { sill: 1, deep: 0.22 }); }
    s.worn('plaster', 0).lathe(6.7, 3.2, 4, [[0.02, -0.06], [0.1, -0.05], [0.16, 0], [0.3, 0.015], [0.36, 0.03], [0.46, 0.05]], 'plaster', PLASTER, 28); s.bar([6.7, 3.15, 4], [6.7, 2.75, 4], 0.008, 0.008, 'metal', '#3a332a', 6);
    // fireplace of dark marble, with cold ash
    { const x = 10, z = 4.2, c = '#4c4a47'; s.worn('plaster', 0, 0.2); for (const e of [-1, 1]) { s.block(x - 0.14, 0, z + e * 0.86, 0.28, 1.12, 0.24, 'marble', c, 0.01); s.block(x - 0.17, 0, z + e * 0.86, 0.34, 0.16, 0.3, 'marble', c, 0.012); s.block(x - 0.29, 0.24, z + e * 0.86, 0.03, 0.72, 0.13, 'marble', c, 0.014); s.block(x - 0.17, 1.02, z + e * 0.86, 0.34, 0.06, 0.29, 'marble', c, 0.015); }
      s.block(x - 0.14, 1.02, z, 0.27, 0.2, 1.5, 'marble', c, 0.01); s.block(x - 0.285, 1.06, z, 0.03, 0.12, 0.5, 'marble', c, 0.012); s.block(x - 0.2, 1.22, z, 0.40, 0.03, 2.12, 'marble', c, 0.01); s.block(x - 0.22, 1.25, z, 0.46, 0.045, 2.22, 'marble', c, 0.014); s.block(x - 0.45, 0, z, 0.9, 0.05, 2.3, 'marble', c, 0.012);
      s.worn('char', 0, 0.8); const X = x + 0.42; s.sheet(0, -1, X, z - 0.75, z + 0.75, 0, 1.1, 'brick', '#5d4b42').sheet(2, 1, z - 0.75, x - 0.02, X, 0, 1.1, 'brick', '#5d4b42').sheet(2, -1, z + 0.75, x - 0.02, X, 0, 1.1, 'brick', '#5d4b42').sheet(1, -1, 1.1, x - 0.1, X, z - 0.75, z + 0.75, 'char', '#222').sheet(1, 1, 0.05, x - 0.1, X, z - 0.75, z + 0.75, 'ash', '#55504a');
      s.worn('char', 0, 0.35); for (const e of [-1, 1]) { s.bar([x + 0.02, 0.05, z + e * 0.38], [x + 0.02, 0.42, z + e * 0.38], 0.014, 0.01, 'metal', '#2b2825'); s.ball(x + 0.02, 0.44, z + e * 0.38, 0.028, 'metal', BRASS); s.bar([x, 0.16, z + e * 0.38], [x + 0.34, 0.16, z + e * 0.38], 0.012, 0.012, 'metal', '#2b2825'); }
      s.bar([x + 0.12, 0.23, z - 0.46], [x + 0.18, 0.21, z + 0.42], 0.06, 0.05, 'char', '#4a433e', 10); s.bar([x + 0.26, 0.22, z - 0.4], [x + 0.2, 0.24, z + 0.46], 0.05, 0.06, 'char', '#4a433e', 10); s.bar([x + 0.16, 0.33, z - 0.3], [x + 0.22, 0.32, z + 0.34], 0.045, 0.05, 'char', '#5a524b', 10);
      s.worn('char', 0, 0.1); { const g = new THREE.SphereGeometry(0.42, 20, 8).scale(0.6, 0.2, 1.3).translate(x + 0.16, 0.05, z); s.add(g, 'ash', '#6d6760', [2, 1]); } s.worn();
      for (const [q, h] of [[-0.82, 0.24], [-0.68, 0.15], [0.8, 0.19]]) { s.lathe(x - 0.2, 1.295, z + q, [[0.05, 0], [0.048, 0.01], [0.015, 0.02], [0.013, 0.09], [0.028, 0.1], [0.028, 0.11]], 'metal', BRASS, 12); s.lathe(x - 0.2, 1.4, z + q, [[0.0135, 0], [0.0135, h * 0.7], [0.006, h * 0.72], [0, h * 0.72]], 'plaster', '#b8ac8a', 9); }
      { const q = new Shape(); pictureOn('living', 2, 1, 0, 0, 0, 1.38, 1.02, [0, 0, 256, 200], 0.035, 1, q); q.at(0, 0, 0, 0, 0, 0.035).block(0, -0.56, -0.006, 1.5, 1.12, 0.012, 'boards', '#5a4632', 0); for (const e of [-1, 1]) q.block(e * 0.45, -0.56, -0.02, 0.07, 1.12, 0.02, 'wood', '#3b2a1c', 0.004); q.bar([-0.5, 0.28, -0.03], [0.5, 0.28, -0.03], 0.004, 0.004, 'metal', '#8f8a7a', 4); prop('photo', 'living', q.home(), x - 0.012, 2.1, z, -Math.PI / 2); } /* it can turn round: chapter 2 */ shade('living', x - 0.6, z, 1.0, 2.6); stop(x - 0.5, z - 1.15, 10, z + 1.15); }
    // the family carpet
    s.worn('boards', 0.06, 0, 0.08); { const g = new THREE.PlaneGeometry(3.4, 4.2, 20, 26).rotateX(-Math.PI / 2); s.add(g.translate(7.3, 0.009, 4.2), 'carpet', '#5b3b3a'); } s.worn();
    // sofa and armchairs below white sheets: only the cloth is seen
    const cover = (name, x, z, turn, color = SHEET) => s.at(x, 0, z, turn).worn('plaster', 0, 0, 0).add(cloth(name), 'cloth', color, [1, 1]).home();
    cover('sofa', 5.55, 4.2, Math.PI / 2); const sheet = (id, name, x, z, turn, color, solid) => prop(id, 'living', new Shape().add(cloth(name), 'cloth', color, [1, 1]), x, 0, z, turn, { solid, cloth: 1 });
    for (const [x, z, a] of [[7.55, 1.95, 0.35], [7.4, 6.3, Math.PI - 0.5]]) { s.at(x, 0, z, a); const c = '#3b2f2a'; s.block(0, 0.12, 0.06, 0.8, 0.2, 0.68, 'cloth', c, 0.04).block(0, 0.32, 0.09, 0.54, 0.13, 0.6, 'cloth', '#4a3a33', 0.05).block(0, 0.3, -0.31, 0.84, 0.6, 0.18, 'cloth', c, 0.07); for (const e of [-1, 1]) { s.block(e * 0.37, 0.2, 0.05, 0.17, 0.42, 0.7, 'cloth', c, 0.06); for (const f of [-0.3, 0.34]) s.lathe(e * 0.36, 0, f, [[0.02, 0], [0.032, 0.12]], 'wood', DARK, 8); } s.home(); } shade('living', 5.55, 4.2, 1.35, 2.7, 0, 0.8); stop(5.05, 3.1, 6.05, 5.3, 0, 1);
    sheet('sheet1', 'chair1', 7.55, 1.95, 0.35, SHEET); shade('living', 7.55, 1.95, 1.6, 1.6); stop(7.1, 1.5, 8.0, 2.4, 0, 1); sheet('sheet2', 'chair2', 7.4, 6.3, Math.PI - 0.5, SHEET); shade('living', 7.4, 6.3, 1.6, 1.6); stop(6.95, 5.85, 7.85, 6.75, 0, 1);
    // something tall below a sheet. It looks like a person
    sheet('sheet3', 'person', 4.25, 0.95, 0.5, '#aaa493', [0.3, 0.3, 1.8]); shade('living', 4.25, 0.95, 1.1, 1.1);
    // standing clock. It stopped at ten to two
    { const s = new Shape(), x = 5.75, c = '#371f12'; s.at(0, 0, 0, 0); s.block(0, 0, 0, 0.56, 0.42, 0.34, 'wood', c, 0.012); s.block(0, 0, 0.01, 0.62, 0.1, 0.38, 'wood', c, 0.014); s.block(0, 0.42, 0, 0.6, 0.04, 0.37, 'wood', c, 0.014); for (const e of [-1, 1]) { s.block(e * 0.18, 0.46, 0, 0.09, 1.02, 0.28, 'wood', c, 0.01); s.bar([e * 0.25, 1.56, 0.14], [e * 0.25, 1.98, 0.14], 0.018, 0.018, 'wood', c, 10); } s.block(0, 0.46, -0.09, 0.4, 1.02, 0.1, 'wood', '#1c100a', 0); s.block(0, 0.46, 0.115, 0.3, 0.07, 0.05, 'wood', c, 0.006); s.block(0, 1.41, 0.115, 0.3, 0.07, 0.05, 'wood', c, 0.006);
      s.block(0, 1.48, 0, 0.6, 0.05, 0.37, 'wood', c, 0.014); s.block(0, 1.53, -0.02, 0.5, 0.48, 0.3, 'wood', c, 0.01); s.block(0, 2.0, 0, 0.62, 0.045, 0.38, 'wood', c, 0.014); s.add(new THREE.CylinderGeometry(0.29, 0.29, 0.26, 24, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2 * 0).scale(1, 0.55, 1).translate(0, 2.045, 0), 'wood', c, [0.9, 0.26]); s.ball(0, 2.25, 0.05, 0.035, 'metal', BRASS);
      s.picture(0, 1.56, 0.42, 0.42, 0.137, [256, 0, 384, 128]); s.add(new THREE.TorusGeometry(0.205, 0.012, 6, 28).translate(0, 1.77, 0.14), 'metal', BRASS); const hand = (id, a, l, w) => { const q = new Shape(); q.bar([0, 0, 0], [0, l, 0], w, w * 0.4, 'metal', '#120e0a', 5); prop(id, 'living', q, x, 1.77, 0.23 + 0.147, 0, { roll: -a }); }; hand('minutehand', -1.05, 0.14, 0.006); hand('hourhand', 0.96, 0.10, 0.008); /* chapter 2 takes them away */ { const q = new Shape(); q.block(0.145, 0, 0, 0.29, 0.86, 0.018, 'wood', c, 0.005).block(0.145, 0.10, 0.008, 0.19, 0.28, 0.012, 'wood', c, 0.008).block(0.145, 0.46, 0.008, 0.19, 0.30, 0.012, 'wood', c, 0.008).ball(0.265, 0.43, 0.02, 0.012, 'metal', BRASS); prop('clockdoor', 'living', q, x - 0.145, 0.54, 0.23 + 0.148, 0, { show: false }); } prop('windkey', 'living', windingKey(new Shape()), x + 0.10, 1.655, 0.23 + 0.16, 0, { show: false }); s.ball(0, 1.77, 0.147, 0.012, 'metal', BRASS);
      s.bar([0.02, 1.4, 0.0], [0.05, 0.72, 0.0], 0.006, 0.006, 'metal', BRASS, 6); s.lathe(0.051, 0.64, 0, [[0, 0], [0.065, 0.0], [0.065, 0.01], [0, 0.012]], 'metal', BRASS, 18); for (const e of [-1, 1]) s.bar([e * 0.08, 1.4, 0.02], [e * 0.08, 0.98 - e * 0.1, 0.02], 0.003, 0.003, 'metal', BRASS, 4), s.lathe(e * 0.08, 0.78 - e * 0.1, 0.02, [[0, 0], [0.024, 0], [0.024, 0.2], [0, 0.2]], 'metal', BRASS, 10); s.home(); prop('clock', 'living', s, x, 0, 0.23, 0); shade('living', x, 0.25, 0.95, 0.8); stop(x - 0.3, 0, x + 0.3, 0.45); }
    { const q = new Shape(); chairOn(q, '#42291a'); prop('chair', 'living', q, 8.35, 0, 6.85, 0.12, { solid: [0.24, 0.24, 1.1] }); } // it looks out of the window
    // small table with a lamp that still burns
    { const x = 9.35, z = 7.1, c = '#3d2415'; s.lathe(x, 0, z, [[0.2, 0], [0.19, 0.03], [0.05, 0.06], [0.03, 0.12], [0.05, 0.25], [0.028, 0.42], [0.04, 0.62], [0.12, 0.66], [0.27, 0.665], [0.275, 0.69], [0, 0.692]], 'wood', c, 20); s.lathe(x, 0.69, z, [[0.075, 0], [0.08, 0.015], [0.03, 0.04], [0.05, 0.12], [0.06, 0.2], [0.02, 0.3], [0.012, 0.42], [0.012, 0.52]], 'marble', '#52604f', 16); s.lathe(x, 1.1, z, [[0.2, 0], [0.185, 0.05], [0.11, 0.25]], 'cloth', '#ffcf8c', 22); movers.push({ id: 'glow', x, y: 1.22, z, room: 'living', bulbs: [[0, 0, 0]], shadeOf: 1 }); LAMPS[2].at = [x, 1.3, z]; shade('living', x, z, 0.7, 0.7); stop(x - 0.25, z - 0.25, x + 0.25, z + 0.25); }
    // low table with a book, a cup and dust, and an old cupboard at the north wall
    { const x = 7.45, z = 4.2, c = '#40261a'; s.block(x, 0.40, z, 0.7, 0.035, 1.15, 'wood', c, 0.012); s.block(x, 0.33, z, 0.6, 0.07, 1.05, 'wood', c, 0.006); for (const a of [-1, 1]) for (const b of [-1, 1]) s.lathe(x + a * 0.27, 0, z + b * 0.48, [[0.018, 0], [0.026, 0.05], [0.016, 0.1], [0.03, 0.33]], 'wood', c, 8); s.at(x + 0.05, 0.435, z - 0.2, 0.4).block(0, 0, 0, 0.17, 0.035, 0.24, 'cloth', '#3c2a24', 0.004).block(0.004, 0.005, 0, 0.17, 0.025, 0.23, 'plaster', '#b0a27f', 0).home(); s.lathe(x - 0.1, 0.435, z + 0.25, [[0.075, 0.012], [0.07, 0.006], [0.03, 0], [0.028, 0.012], [0.04, 0.05], [0.044, 0.07], [0.041, 0.07], [0.034, 0.02], [0, 0.015]], 'marble', '#b9b3a2', 16); shade('living', x, z, 1.0, 1.5); stop(x - 0.35, z - 0.58, x + 0.35, z + 0.58, 0, 0.5); }
    { const x = 8.9, c = '#3a2215'; s.at(x, 0, 0.27, 0); s.block(0, 0.08, 0, 1.3, 0.85, 0.46, 'wood', c, 0.008); s.block(0, 0.93, 0, 1.4, 0.04, 0.52, 'wood', c, 0.014); s.block(0, 0, 0, 1.34, 0.1, 0.48, 'wood', c, 0.012); for (const e of [-1, 1]) { s.block(e * 0.32, 0.18, 0.235, 0.58, 0.66, 0.02, 'wood', c, 0.008); s.block(e * 0.32, 0.27, 0.245, 0.4, 0.48, 0.022, 'wood', c, 0.012); s.ball(e * 0.07, 0.52, 0.262, 0.015, 'metal', BRASS); } s.home();
      s.at(x - 0.35, 0.97, 0.3, 0.25).block(0, 0, 0, 0.42, 0.26, 0.2, 'wood', '#4c2f1c', 0.05); s.block(-0.09, 0.05, 0.1, 0.17, 0.16, 0.01, 'cloth', '#7a6a48', 0.004); for (const e of [0.05, 0.13]) s.bar([e, 0.08, 0.09], [e, 0.08, 0.118], 0.018, 0.016, 'metal', BRASS, 12); s.home(); s.at(x + 0.35, 0.97, 0.2, -0.2, -0.22); for (const e of [-1, 1]) s.block(e * 0.1, 0, 0, 0.02, 0.28, 0.015, 'metal', GOLD, 0.004); s.block(0, 0, 0, 0.2, 0.02, 0.015, 'metal', GOLD, 0.004); s.block(0, 0.26, 0, 0.2, 0.02, 0.015, 'metal', GOLD, 0.004); s.picture(0, 0.01, 0.19, 0.25, 0.006, [384, 0, 512, 128]); s.home(); shade('living', x, 0.4, 1.7, 0.95); stop(x - 0.7, 0, x + 0.7, 0.55, 0, 1); }
    web('living', 9.98, 3.0, 0.02, 1.2, -0.78, 0); web('living', 3.42, 3.0, 7.98, 0.9, 2.35, 1); web('living', 5.45, 2.3, 0.3, 0.5, 0.2, 2);
    s.at(6.35, 0.011, 1.0, 0.7).worn(); { const p = new THREE.PlaneGeometry(0.42, 0.56).rotateX(-Math.PI / 2), U = p.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * 0.25, (360 - U.getY(i) * 160) / 512); s.add(p, 'atlas', '#c8bfa9'); } s.home();
  }

  // ==== Burnt bedroom =======================================================================================================
  { const s = part('burnt'), Y = UP, T = 6.8, C = '#6d645a', P = { paper: '#5c5545', panel: 0, burnt: 0.84, torn: 0.60, under: 'brick', base: 'plaster', wood: '#3a322c', cornice: 0 }, pit = [8.2, 9.5, 5.7, 6.75];
    wall('burnt', 0, 1, 3.4, 0, 8, Y, T, { ...P, holes: [[0.3, 1.3, Y, Y + 2.25]] }); wall('burnt', 0, -1, 10, 0, 8, Y, T, { ...P, holes: [hole(WINDOWS[5])] }); wall('burnt', 2, 1, 0, 3.4, 10, Y, T, { ...P, holes: [[4.8, 5.8, Y, Y + 2.25]], under: 'laths', torn: 0.58, burnt: 0.9 }); wall('burnt', 2, -1, 8, 3.4, 10, Y, T, { ...P, torn: 0.6, burnt: 0.62, base: 'wallpaper', under: 'laths' });
    s.worn('ash', 0.52, 0.72).sheet(1, 1, Y, 3.4, 10, 0, 8, 'boards', '#5a4a3c', [pit], 1.6);
    s.worn('laths', 0.52, 0.70, 2).sheet(1, -1, T, 3.4, 10, 0, 8, 'plaster', '#7d7468', [], 2).worn('char', 0, 0.7); // 2: here the round hole is cut out
    frame('burnt', 0, 1, 3.4, 0.8, 1, Y, Y + 2.25, { deep: 0, burnt: 0.95 }); frame('burnt', 0, -1, 10, WINDOWS[5].at[2], WINDOWS[5].w * 2, WINDOWS[5].at[1] - WINDOWS[5].h, WINDOWS[5].at[1] + WINDOWS[5].h, { sill: 1, deep: 0.22, burnt: 0.9 }); windowAt(WINDOWS[5], 'burnt', { burnt: 0.9, curtain: '#3a342e', torn: 0.78 });
    s.worn('char', 0, 0.35); for (const [z, y, r] of [[2.0, 4.5, 0.12], [2.45, 5.05, -0.16], [2.2, 5.7, 0.07]]) s.at(9.93, y, z, -Math.PI / 2, 0, r).block(0, 0, 0, 1.55, 0.17, 0.03, 'boards', '#5d4a38', 0.004).home(); // boards nailed over the window
    // roof beams: seen in the hole, two have come down
    s.worn('char', 0, 0.55); const beam = (a, b, r = 0.085) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(), g = new THREE.BoxGeometry(r * 1.5, l, r * 2, 2, Math.ceil(l / 0.22), 2), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const e = Math.abs(v.y) / l * 2, k = 1 + 0.16 * Math.sin(v.y * 9 + A.x * 5) * Math.sin(v.y * 23) - 0.45 * Math.max(0, e - 0.86) / 0.14 * (0.5 + 0.5 * Math.sin(v.x * 60 + v.z * 41)); p.setXYZ(i, v.x * k, v.y, v.z * k); } g.computeVertexNormals(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getY(i), U.getX(i)); s.add(g, 'char', C, [l, r * 4]); };
    for (let i = 0; i < 6; i++) { const x = 3.9 + i * 1.12; if (Math.abs(x - HOLE[0]) < 0.9) { beam([x, T + 0.14, 0], [x, T + 0.12, HOLE[2] - 0.75 - 0.2 * (i % 2)], 0.075); beam([x, T + 0.14, 8], [x, T + 0.10, HOLE[2] + 0.9], 0.075); } else beam([x, T + 0.14, 0], [x, T + 0.14, 8], 0.075); }
    beam([7.35, T + 0.1, 5.1], [5.35, Y + 0.1, 3.6], 0.1); beam([5.7, T + 0.08, 6.1], [4.5, Y + 0.08, 5.0], 0.085); beam([6.2, Y + 0.09, 6.55], [8.05, Y + 0.13, 5.0], 0.09); beam([5.2, Y + 0.1, 6.2], [6.4, Y + 0.42, 5.1], 0.07); beam([4.4, Y + 0.05, 6.9], [5.6, Y + 0.07, 6.3], 0.05);
    stop(5.2, 3.5, 6.0, 4.2, Y, 9); stop(4.4, 4.9, 5.0, 5.5, Y, 9); stop(6.1, 5.3, 7.7, 6.4, Y, 9);
    // the weak floor: broken boards, joists and darkness below
    { const [a, b, c, d] = pit; s.worn('char', 0, 0.9); s.sheet(1, 1, Y - 0.75, a - 0.4, b + 0.4, c - 0.4, d + 0.4, 'char', '#0b0a09'); for (const x of [a + 0.3, b - 0.25]) s.block(x, Y - 0.26, (c + d) / 2, 0.09, 0.2, d - c + 0.6, 'char', C, 0.008); s.worn('char', 0, 0.6); for (let i = 0; i < 9; i++) { const z = c + 0.06 + i * 0.12, l = 0.1 + rnd() * 0.42, e = i % 2 ? 1 : -1; s.at(e > 0 ? a : b, Y - 0.013, z, 0, 0, e * (rnd() * -0.35)).block(e * l / 2, -0.012, 0, l, 0.024, 0.11, 'boards', '#4a3d32', 0.003).home(); } for (let x = a + 0.1; x < b; x += 0.13) for (const [z, e] of [[c, 1], [d, -1]]) { const l = 0.03 + rnd() * 0.13; s.block(x, Y - 0.026, z + e * l / 2, 0.11, 0.024, l, 'boards', '#4a3d32', 0.003); }
      stop(a, c, b, d, Y - 1, 9); }
    // what is left of the bed: an iron frame that bent in the heat
    { const x = 8.55, z = 1.3, m = '#5b5350'; s.worn('char', 0, 0.5).at(x, Y, z, 0); const I = (...a) => s.tube(a, 0.017, 'metal', m, 7, 14); for (const [q, h] of [[-0.98, 1.25], [0.98, 0.85]]) { s.at(x + (q > 0 ? -0.05 : 0), Y, z + (q > 0 ? 0.05 : 0), q > 0 ? 0.08 : 0, 0, q > 0 ? 0.10 : 0); const X = q; I([X, 0, -0.68], [X, h * 0.6, -0.69], [X + 0.04, h, -0.55], [X + 0.05, h + 0.12, 0], [X + 0.02, h, 0.55], [X, h * 0.6, 0.69], [X, 0, 0.68]); I([X, 0.42, -0.68], [X + 0.02, 0.40, 0], [X, 0.42, 0.68]); I([X, h * 0.8, -0.65], [X + 0.05, h * 0.78, 0], [X, h * 0.8, 0.65]); for (const t of [-0.45, -0.22, 0, 0.22, 0.45]) s.tube([[X, 0.42, t], [X + 0.04 * Math.sin(t * 9), h * 0.6, t + 0.03], [X + 0.04, h * 0.98, t]], 0.009, 'metal', m, 5, 8); for (const t of [-0.68, 0.68]) s.ball(X, h * 0.6, t, 0.03, 'metal', m); }
      s.at(x, Y, z, 0); for (const t of [-0.68, 0.68]) I([-0.98, 0.36, t], [-0.3, 0.34, t], [0.25, 0.20, t * 0.97], [0.98, 0.34, t]); for (let i = 0; i < 9; i++) { const q = -0.85 + i * 0.2; s.tube([[q, 0.34 - 0.10 * Math.max(0, 1 - Math.abs(q - 0.25) * 1.6), -0.68], [q + 0.03 * Math.sin(i * 3), 0.22 - 0.16 * Math.max(0, 1 - Math.abs(q - 0.2)), 0], [q, 0.34 - 0.10 * Math.max(0, 1 - Math.abs(q - 0.25) * 1.6), 0.68]], 0.007, 'metal', m, 5, 8); }
      s.worn('ash', 0.4, 0.75, 0.5); s.add(cloth('bed'), 'cloth', '#5a5046', [1, 1]); s.home().worn('char', 0, 0.5); shade('burnt', x, z, 2.7, 2.0, Y); stop(x - 1.05, z - 0.75, x + 1.05, z + 0.8, Y, 9); }
    // burnt wardrobe: one door hangs, the other lies on the floor
    { const x = 4.35, z = 7.62, c = '#6a5f55'; s.worn('char', 0, 0.35).at(x, Y, z, Math.PI, 0, 0.03); const w = 1.35, h = 2.15, d = 0.58, B = (...a) => s.block(...a, 'char', c, 0.012); B(-w / 2, 0, 0, 0.05, h, d); B(w / 2, 0, 0, 0.05, h * 0.93, d); B(0, 0.1, 0, w, 0.04, d); B(0, h - 0.05, -0.02, w + 0.1, 0.05, d + 0.08); B(0, 0, d / 2 - 0.03, w, 0.1, 0.04); B(0, 0.1, -d / 2 + 0.015, w, h - 0.3, 0.02); B(0, 1.75, 0, w, 0.03, d); s.bar([-w / 2, 1.62, 0], [w / 2, 1.58, 0], 0.013, 0.013, 'metal', '#5a524c');
      s.worn('plaster', 0, 0.75, 0.8); for (const q of [-0.35, -0.05, 0.3]) { s.tube([[q, 1.62, 0], [q, 1.55, 0], [q - 0.01, 1.52, 0.16], [q, 1.55, 0]], 0.004, 'metal', '#777', 4, 8); s.add(hang(0.42, 0.75 + rnd() * 0.3, 2, 0.03, 14, 8, 1.4).rotateY(1.3).translate(q, 1.52, 0), 'cloth', '#4c453e', [0.4, 0.9]); } s.worn('char', 0, 0.35);
      const D = (x0, y0) => { s.block(0.32, 0, 0, 0.64, 1.9, 0.035, 'char', c, 0.008); s.block(0.32, 0.15, 0.02, 0.44, 0.7, 0.02, 'char', c, 0.012); s.block(0.32, 1.0, 0.02, 0.44, 0.75, 0.02, 'char', c, 0.012); s.ball(0.58, 0.95, 0.045, 0.02, 'metal', '#7a6a4a'); };
      s.at(x + w / 2 - 0.02, Y + 0.10, z - d / 2 - 0.02, -Math.PI / 2 - 0.75, 0, 0.11); D(); s.at(x + 0.75, Y + 0.06, z - 1.15, 0.7, -Math.PI / 2 + 0.05, 0); D(); s.home(); shade('burnt', x, z, 1.9, 1.2, Y); stop(x - 0.75, z - 0.35, x + 0.75, 8, Y, 9); }
    // melted lamp, chest of drawers with the recorder, the metal box with burnt photos
    { const x = 3.75, z = 3.1, c = '#3d352f'; s.worn('char', 0, 0.4).at(x, Y, z, Math.PI / 2); s.block(0, 0.06, 0, 1.1, 0.82, 0.46, 'char', '#2a2522', 0); s.block(0, 0.88, 0, 1.18, 0.045, 0.52, 'char', c, 0.012); for (const e of [-1, 1]) s.block(e * 0.56, 0, 0, 0.05, 0.9, 0.5, 'char', c, 0.01); for (let i = 0; i < 3; i++) { const out = i === 1 ? 0.24 : 0; s.block(0, 0.1 + i * 0.26, 0.225 + out, 1.03, 0.23, 0.025, 'char', c, 0.008); for (const e of [-1, 1]) s.ball(e * 0.28, 0.215 + i * 0.26, 0.25 + out, 0.017, 'metal', '#8a7748'); if (out) { for (const e of [-1, 1]) s.block(e * 0.49, 0.38, 0.1 + 0.1, 0.018, 0.16, 0.3, 'char', c, 0); s.block(0, 0.375, 0.2, 1.0, 0.012, 0.3, 'char', c, 0); } }
      s.lathe(-0.32, 0.925, 0, [[0.085, 0], [0.08, 0.02], [0.03, 0.04], [0.035, 0.1]], 'metal', '#6b6156', 12); s.tube([[-0.32, 1.0, 0], [-0.31, 1.13, 0], [-0.24, 1.22, 0.04], [-0.13, 1.2, 0.08], [-0.08, 1.08, 0.1]], 0.014, 'metal', '#6b6156', 7, 14); { const g = new THREE.SphereGeometry(0.1, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 + 0.25 * Math.sin(y * 40)), y < 0 ? y * (1.7 + 0.8 * Math.sin(p.getX(i) * 60 + p.getZ(i) * 45)) : y * 0.6, p.getZ(i) * 0.9); } g.computeVertexNormals(); s.add(g.translate(-0.07, 1.06, 0.1), 'marble', '#8d8168', [0.5, 0.3]); }
      s.worn('char', 0, 0.12).at(x + 0.02, Y + 0.925, z - 0.25, Math.PI / 2 - 0.2); s.block(0, 0, 0, 0.32, 0.065, 0.2, 'metal', '#46423e', 0.01); s.block(0, 0.065, -0.03, 0.17, 0.006, 0.09, 'marble', '#7b8280', 0.002); for (const e of [-1, 1]) s.lathe(e * 0.045, 0.071, -0.03, [[0.022, 0], [0.022, 0.004], [0.006, 0.005]], 'metal', '#c2b89c', 14); for (let i = 0; i < 5; i++) s.block(-0.1 + i * 0.05, 0.065, 0.065, 0.036, 0.014, 0.028, 'metal', i === 4 ? '#7c2a20' : '#a79f8c', 0.004); s.home(); shade('burnt', x, z, 0.85, 1.4, Y); stop(3.4, z - 0.6, x + 0.3, z + 0.6, Y, 9); }
    { const x = 7.35, z = 3.25; s.worn('char', 0, 0.2).at(x, Y + 0.02, z, 0.5); const m = '#6f6a62'; s.block(0, 0, 0, 0.4, 0.012, 0.28, 'metal', m, 0); for (const e of [-1, 1]) { s.block(e * 0.195, 0, 0, 0.012, 0.15, 0.28, 'metal', m, 0.003); s.block(0, 0, e * 0.135, 0.4, 0.15, 0.012, 'metal', m, 0.003); } s.at(x - 0.07, Y + 0.165, z - 0.125, 0.5, -1.95).block(0, 0, 0.0, 0.41, 0.012, 0.29, 'metal', m, 0.003);
      s.worn('char', 0, 0.02); for (let i = 0; i < 7; i++) { const inside = i < 3, a = i * 2.1; s.at(x + (inside ? (i - 1) * 0.07 : Math.cos(a) * (0.36 + 0.1 * (i % 3))), Y + (inside ? 0.07 + i * 0.012 : 0.028 + i * 0.001), z + (inside ? 0.02 : Math.sin(a) * 0.36), a); const p = new THREE.PlaneGeometry(0.17, 0.105).rotateX(-Math.PI / 2), U = p.attributes.uv, u = (i % 3) * 128, v = 360 + (i % 2) * 76; for (let k = 0; k < 4; k++) U.setXY(k, (u + 2 + U.getX(k) * 124) / 512, (v + 74 - U.getY(k) * 72) / 512); s.add(p, 'atlas', '#e0d6c0'); } s.home(); shade('burnt', x, z, 0.7, 0.6, Y); stop(x - 0.2, z - 0.15, x + 0.2, z + 0.15, Y, Y + 0.3); }
    // ash, fallen plaster and bits of wood
    s.worn('char', 0, 0.12); const heap = (x, z, r, h, c = '#2f2c29') => { const g = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), P = [], N = 8, M = 30, I = [], uv = []; g.dispose(); for (let a = 0; a <= N; a++) for (let b = 0; b < M; b++) { const q = a / N, t = b / M * Math.PI * 2, k = 1 + 0.17 * Math.sin(t * 3 + x) + 0.10 * Math.sin(t * 5 + z), X = Math.cos(t) * q * r * k, Z = Math.sin(t) * q * r * k; P.push(X, (1 - q * q) ** 2 * h * (1 + 0.35 * Math.sin(X * 11 + z) * Math.sin(Z * 13 + x)) + 0.010 * (1 - q), Z); uv.push(X, Z); if (a < N) { const c0 = a * M + b, c1 = a * M + (b + 1) % M; I.push(c0, c1, c0 + M, c1, c1 + M, c0 + M); } } const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(I); m.computeVertexNormals(); const n = m.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); s.add(m.translate(x, Y + 0.002, z), 'ash', c); shade('burnt', x, z, r * 2.9, r * 2.9, Y, 0.55); };
    heap(6.0, 5.5, 0.75, 0.24); heap(6.9, 4.3, 0.5, 0.13, '#38342f'); heap(9.4, 3.6, 0.55, 0.17); heap(4.0, 1.9, 0.45, 0.10); heap(5.6, 0.45, 0.6, 0.16, '#292623'); heap(7.2, 7.5, 0.6, 0.18);
    for (let i = 0; i < 64; i++) { const a = rnd() * 6.28, r = 0.2 + rnd() * 2.1, x = HOLE[0] - 0.4 + Math.cos(a) * r, z = HOLE[2] - 0.4 + Math.sin(a) * r * 0.9, q = rnd(); if (x < 3.7 || x > 9.7 || z > 7.8 || (x > pit[0] - 0.1 && z > pit[2] - 0.1)) continue; s.at(x, Y + 0.01, z, rnd() * 6, rnd() * 0.5, rnd() * 0.4); if (q < 0.55) s.block(0, 0, 0, 0.05 + rnd() * 0.17, 0.018 + rnd() * 0.02, 0.05 + rnd() * 0.12, 'plaster', '#7a7266', 0.004); else if (q < 0.8) s.block(0, 0, 0, 0.2 + rnd() * 0.5, 0.014, 0.035, 'char', C, 0.002); else s.block(0, 0, 0, 0.2, 0.06, 0.1, 'brick', '#5a4a42', 0.006); } s.home();
    chair('burnt', 6.6, 1.15, 2.4, '#4a3a30', Y, 0.8); shade('burnt', 6.6, 1.15, 0.7, 0.7, Y); stop(6.35, 0.9, 6.85, 1.4, Y, Y + 1); web('burnt', 3.42, 6.5, 0.02, 1.1, 0.78, 0); s.worn();
  }

  const kit = { part, stop, shade, prop, mark, wall, frame, leaf, door, drawer, windowAt, hole, pictureOn, sconce, chairOn, web, toycar, movers, cloth, hang, rnd, WOOD, DARK, BRASS, GOLD, PLASTER, SHEET, PAPER, BLACK, barred, UP };
  moreRooms(kit); decay(kit); garden(kit); upstairs(kit); burntRooms(kit); childRoom(kit); passages(kit); lastNight(kit); graveyard(kit); // new rooms come last: everything before keeps its place

  // Walls you cannot walk through
  stop(-3.4, -0.2, -1.25, 0, 0, 3.2); stop(1.25, -0.2, 3.4, 0, 0, 9); stop(-3.4, 0, -3.2, 8.2, 0, 3.2); stop(-3.4, 0, -3.2, 0.3, 3.2, 9); stop(-3.4, 1.3, -3.2, 8.2, 3.2, 9); stop(-3.6, 8, -0.95, 8.3, 0, 9); stop(0.95, 8, 10.4, 8.3, 0, 9); stop(3.2, 0, 3.4, 4.05, 0, 3.2); stop(3.2, 5.15, 3.4, 8, 0, 3.2); stop(3.2, 1.3, 3.4, 8, 3.2, 9); stop(3.2, 0, 3.4, 0.3, 3.2, 9); stop(-3.4, -0.2, -2.4, 0, 3.2, 9); stop(-1.4, -0.2, -0.5, 0, 3.2, 9); stop(0.5, -0.2, 3.4, 0, 3.2, 9);
  stop(-1.45, -11.2, -1.25, -3.0, 0, 3.2); stop(-1.45, -2.0, -1.25, 0, 0, 3.2); stop(1.25, -11.2, 1.45, -6.2, 0, 3.2); stop(1.25, -5.2, 1.45, 0, 0, 3.2); stop(-1.45, -11.3, 1.45, -11, 0, 3.2); stop(3.4, -0.2, 10, 0, 0, 3.2); stop(3.4, -0.2, 4.8, 0, 3.2, 9); stop(5.8, -0.2, 10, 0, 3.2, 9); stop(10, 0, 10.3, 8, 0, 9);
  return { parts, marks: marksOf, solids, doors, glass, shades, webs, movers, props };
}
// How high the floor is. y: where the feet are now, so the landing and the hall below it are not mixed up
export function floorAt(x, z, y) {
  if (z > 8.1) return z < 9.9 ? 0 : z < 10.2 ? -0.12 : z < 10.5 ? -0.24 : -0.35; // porch, steps, garden
  if (x < -1.5 && x > -3.25 && z > 1.6 && z < 6.65) { const h = Math.min(UP, (6.6 - z) / 5 * UP + 0.09); if (y > h - 0.75) return Math.max(0, h); }
  if (y > UP - 0.9 && (x < -3.25 || z < 0 || (x > 3.15 && z >= 0) || (z < 1.75 && z > -0.1 && x > -3.3 && x < 3.4))) return UP;
  return 0;
}
export const roomAt = (x, y, z) => { if (z > 8.1) return -1; for (let i = 0; i < ROOMS.length; i++) { const { a, b } = ROOMS[i]; if (x > a[0] - 0.1 && x < b[0] + 0.1 && y > a[1] - 0.2 && y < b[1] + 0.2 && z > a[2] - 0.1 && z < b[2] + 0.1) return i; } return 0; }; // -1: outside

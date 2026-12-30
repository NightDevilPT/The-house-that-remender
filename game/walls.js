// Chapter 6: the passages between the walls. A maze in the dark, with the boy's hiding place behind one of its walls.
// It stands far beside the villa, so that it needs no place inside it. The picture, the rules, the ball and the tests all read this one map.
import * as THREE from 'three';
import { MARK } from './marks.js';

export const MAP = [
  '+--+--+--+--+--+--+--+--+--+--+',
  '|                 |           |',
  '+  +--+--+  +  +  +  +--+  +  +',
  '|           |        |     |  |',
  '+  +  +  +--+--+--+--+  +  +  +',
  '|  |        |              |  |',
  '+  +--+  +  +  +--+--+--+--+  +',
  '|     |  |  |                 |',
  '+  +  +  +  +  +--+--+  +--+--+',
  '|  |     |              |     |',
  '+  +--+--+--+  +  +--+--+  +  +',
  '|           |              |  |',
  '+  +--+--+  +--+--+--+  +  +  +',
  '|  |     |           |     |  |',
  '+  +  +  +--+--+--+  +  +  +  +',
  '|     |                 |     |',
  '+--+--+--+--+--+--+--+--+--+--+',
];
export const COLS = 10, ROWS = 8, STEP = 1.75, X0 = 14, Z0 = -18, TOP = 2.65, HALF = 0.13; // cell, corner of the maze, height, half a wall
export const mid = (c, r) => [X0 + (c + 0.5) * STEP, Z0 + (r + 0.5) * STEP], cellAt = (x, z) => [Math.min(COLS - 1, Math.max(0, Math.floor((x - X0) / STEP))), Math.min(ROWS - 1, Math.max(0, Math.floor((z - Z0) / STEP)))];
const wallH = (c, r) => MAP[r * 2][c * 3 + 1] === '-', wallV = (c, r) => MAP[r * 2 + 1][c * 3] === '|'; // above a cell, left of a cell
export const nextTo = ([c, r]) => [!wallH(c, r) && [c, r - 1], !wallH(c, r + 1) && [c, r + 1], !wallV(c, r) && [c - 1, r], !wallV(c + 1, r) && [c + 1, r]].filter(Boolean);
// the shortest way from cell to cell; shut: cells nobody can go through. null: there is none
export function way(from, to, shut = []) {
  const k = ([c, r]) => c + r * COLS, been = new Map([[k(from), null]]), q = [from], no = new Set(shut.map(k));
  for (let i = 0; i < q.length; i++) { const n = q[i]; if (n[0] === to[0] && n[1] === to[1]) { const l = []; for (let c = n; c; c = been.get(k(c))) l.unshift(c); return l; } for (const m of nextTo(n)) if (!been.has(k(m)) && !no.has(k(m))) { been.set(k(m), n); q.push(m); } } return null;
}
export const HATCH = { sun: [3, 0, 2], moon: [0, 4, 0], star: [9, 3, 0] }, LAST = [0, 3]; // cell and the wall it is in (k = 2: the wall above, 0: at the side)
export const NEST = [31.63, -13.2, 34.5, -10.55]; // the hiding place: x0, z0, x1, z1
const EAST = X0 + COLS * STEP;

export function passages({ part, stop, shade, prop, mark, wall, frame, door, web, movers, rnd, DARK, BRASS }) {
  const id = 'walls', s = part(id), T = TOP, R = (a, b) => a + (b - a) * rnd(), W = COLS * STEP, D = ROWS * STEP, X1 = X0 + W, Z1 = Z0 + D, tones = ['#41362f', '#3a332d', '#4a3d33'];
  s.worn('char', 0.05, 0.25).sheet(1, 1, 0, X0 - 0.2, X1 + 0.2, Z0 - 0.2, Z1 + 0.2, 'boards', '#3a2c21', [], 2.5).worn('char', 0, 0.4).sheet(1, -1, T, X0 - 0.2, X1 + 0.2, Z0 - 0.2, Z1 + 0.2, 'laths', '#40342a', [], 2.5).worn();
  // ---- The walls: long pieces, brick on one side and bare laths on the other, with a post at every corner ----
  const pieces = []; for (let r = 0; r <= ROWS; r++) for (let c = 0, a = -1; c <= COLS; c++) { const on = c < COLS && wallH(c, r); if (on && a < 0) a = c; if (!on && a >= 0) { pieces.push([2, Z0 + r * STEP, X0 + a * STEP, X0 + c * STEP, r]); a = -1; } }
  for (let c = 0; c <= COLS; c++) for (let r = 0, a = -1; r <= ROWS; r++) { const on = r < ROWS && wallV(c, r); if (on && a < 0) a = r; if (!on && a >= 0) { pieces.push([0, X0 + c * STEP, Z0 + a * STEP, Z0 + r * STEP, c]); a = -1; } }
  const HZ = mid(...HATCH.star.slice(0, 2))[1];
  for (const [k, at, a, b, n] of pieces) {
    const gap = k === 0 && n === COLS ? [HZ - 0.4, HZ + 0.4, 0, 1.95] : null;
    for (const e of [-1, 1]) { const brick = (n + (e > 0 ? 1 : 0) + k) % 3 !== 0; s.worn('char', brick ? 0.3 : 0.05, R(0.15, 0.5)); if (k === 2) s.sheet(2, e, at + e * HALF, a, b, 0, T, brick ? 'brick' : 'laths', tones[Math.floor(R(0, 3))], [], 1.75); else s.sheet(0, e, at + e * HALF, a, b, 0, T, brick ? 'brick' : 'laths', tones[Math.floor(R(0, 3))], gap ? [gap] : [], 1.75); s.worn();
      if (!brick) for (let u = a + STEP / 2; u < b; u += STEP / 2) { if (gap && Math.abs(u - HZ) < 0.6) continue; const w = at + e * (HALF + 0.02); s.block(k === 2 ? u : w, 0, k === 2 ? w : u, k === 2 ? 0.08 : 0.06, T, k === 2 ? 0.06 : 0.08, 'wood', '#33241a', 0.006); }
      if (b - a > 3 && n > 0 && n < (k === 2 ? ROWS : COLS) && rnd() < 0.5) { const y = R(1.9, 2.3), w = at + e * (HALF + 0.06); s.bar(k === 2 ? [a + 0.2, y, w] : [w, y, a + 0.2], k === 2 ? [b - 0.2, y, w] : [w, y, b - 0.2], 0.032, 0.032, 'metal', '#5c4a38', 9); for (let u = a + 0.7; u < b - 0.3; u += 1.5) s.lathe(k === 2 ? u : w, y - 0.045, k === 2 ? w : u, [[0, 0], [0.045, 0], [0.045, 0.09], [0, 0.09]], 'metal', '#3f342a', 9); } }
    if (gap) { stop(at - HALF, a, at + HALF, gap[0], 0, 9); stop(at - HALF, gap[1], at + HALF, b, 0, 9); } else if (k === 2) stop(a - HALF, at - HALF, b + HALF, at + HALF, 0, 9); else stop(at - HALF, a - HALF, at + HALF, b + HALF, 0, 9);
  }
  for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) if ((c < COLS && wallH(c, r)) || (c && wallH(c - 1, r)) || (r < ROWS && wallV(c, r)) || (r && wallV(c, r - 1))) s.block(X0 + c * STEP, 0, Z0 + r * STEP, 0.33, T, 0.33, 'wood', '#2f2118', 0.014);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const [x, z] = mid(c, r); if (rnd() < 0.4) s.block(x, T - 0.12, z, rnd() < 0.5 ? STEP : 0.12, 0.12, 0.12, 'wood', '#33241a', 0.008); if (rnd() < 0.3) web(id, x - STEP / 2 + 0.16, T - 0.05, z - STEP / 2 + 0.16, 0.7, 0.78, Math.floor(R(0, 2))); if (rnd() < 0.18) web(id, x, T, z, 0.6, R(0, 3), 2);
    for (let i = 0; i < 3; i++) if (rnd() < 0.5) s.at(x + R(-0.6, 0.6), 0, z + R(-0.6, 0.6), R(0, 6), R(-0.05, 0.05)).block(0, 0, 0, R(0.06, 0.2), R(0.01, 0.05), R(0.05, 0.12), rnd() < 0.5 ? 'plaster' : 'brick', '#6d5c4a', 0.004).home(); }
  // ---- Old photos on strings. Somebody tall stands in every one of them ----
  for (const [c, r, across] of [[1, 1, 0], [2, 2, 1], [5, 0, 0], [7, 1, 1], [8, 2, 0], [4, 4, 1], [5, 5, 0], [7, 6, 1], [2, 0, 0], [0, 6, 1]]) { const [x, z] = mid(c, r), l = 0.72, P = u => across ? [x, T - 0.42 - 0.14 * (1 - (u / l) ** 2), z + u] : [x + u, T - 0.42 - 0.14 * (1 - (u / l) ** 2), z]; s.tube([-1, -0.5, 0, 0.5, 1].map(u => P(u * l)), 0.004, 'cloth', '#8b7f68', 5, 10);
    for (const u of [-0.46, -0.02, 0.42]) { const [a, b, d] = P(u), w = 0.17, h = 0.22; for (const f of [0, Math.PI]) { s.at(a, b - 0.02, d, (across ? Math.PI / 2 : 0) + f + R(-0.25, 0.25), 0, R(-0.08, 0.08)); s.block(0, -h - 0.015, 0, w + 0.03, h + 0.03, 0.002, 'plaster', '#b8ab8a', 0); s.picture(0, -h, w, h, 0.0025, [384, 0, 512, 128], '#b7a88c'); } s.home(); s.block(a, b - 0.03, d, 0.012, 0.04, 0.012, 'wood', '#a08a62', 0); } }
  // ---- Marks: small hands low on the wall, long scratches high above them ----
  const face = (c, r, k, e) => { const [x, z] = mid(c, r); return k === 2 ? [z + e * (STEP / 2 - HALF), x, -e] : [x + e * (STEP / 2 - HALF), z, -e]; };
  for (const [c, r, k, e, u, y, w, h, cell, turn] of [[0, 7, 0, -1, 0, 1.0, 0.4, 0.5, MARK.small, 0], [0, 5, 0, -1, 0.2, 0.9, 0.35, 0.45, MARK.small, 0.2], [3, 7, 2, 1, 0, 1.9, 0.5, 0.7, MARK.claw, 0.2], [2, 0, 2, -1, 0.2, 2.0, 0.5, 0.7, MARK.claw, -0.3], [6, 7, 2, 1, 0, 1.45, 1.2, 1.9, MARK.tall, 0], [9, 5, 0, 1, 0, 1.4, 1.1, 1.8, MARK.tall, 0], [3, 5, 0, 1, 0, 1.3, 0.8, 0.6, MARK.tally, 0], [9, 1, 0, 1, 0, 1.6, 0.8, 0.5, MARK.eyes, 0], [6, 3, 2, -1, 0, 1.0, 0.4, 0.5, MARK.small, 0], [8, 3, 2, -1, 0, 1.0, 0.4, 0.5, MARK.small, -0.2]]) { const [at, m, sign] = face(c, r, k, e); mark(id, k, sign, at, m + u, y, w, h, cell, '#070605', 0.9, turn); }
  for (const [c, r] of [[1, 2], [4, 5], [8, 6], [6, 0], [3, 3]]) { const [x, z] = mid(c, r); mark(id, 1, 1, 0.002, x, z, 1.6, 1.6, MARK.mould, '#060504', 0.8, x); }
  // ---- Two pipes that ring through all the walls, and two gaps where a person fits in ----
  for (const [x, z, k, e] of PIPES) { const a = k === 2 ? 0 : -e * 0.1, b = k === 2 ? -e * 0.1 : 0; s.bar([x + a, 0, z + b], [x + a, T, z + b], 0.055, 0.055, 'metal', '#8a5a34', 14); for (const y of [0.35, 1.25, 2.2]) s.lathe(x + a, y, z + b, [[0, 0], [0.078, 0], [0.078, 0.10], [0, 0.10]], 'metal', '#5c4a38', 14); s.at(x + a * 2.1, 1.05, z + b * 2.1).add(new THREE.TorusGeometry(0.1, 0.014, 8, 20), 'metal', '#8e2f22').home(); s.bar([x + a, 1.05, z + b], [x + a * 2.1, 1.05, z + b * 2.1], 0.014, 0.014, 'metal', '#5c4a38', 7); }
  for (const [x, z, k, e] of GAPS) { const deep = 0.02; if (k === 2) s.block(x, 0, z - e * deep, 0.62, 2.1, 0.05, 'char', '#020202', 0); else s.block(x - e * deep, 0, z, 0.05, 2.1, 0.62, 'char', '#020202', 0); for (const q of [-1, 1]) s.block(k === 2 ? x + q * 0.36 : x - e * 0.06, 0, k === 2 ? z - e * 0.06 : z + q * 0.36, k === 2 ? 0.1 : 0.14, 2.2, k === 2 ? 0.14 : 0.1, 'wood', '#4b3625', 0.01); s.block(k === 2 ? x : x - e * 0.06, 2.1, k === 2 ? z - e * 0.06 : z, k === 2 ? 0.82 : 0.14, 0.1, k === 2 ? 0.14 : 0.82, 'wood', '#4b3625', 0.01); }

  for (const [x, z] of CRATES) { s.at(x, 0, z, 0.3); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { s.block(0, 0.02 + i * 0.11, e * 0.2, 0.44, 0.09, 0.02, 'wood', i % 2 ? '#5a4028' : '#4d3622', 0.004); s.block(e * 0.21, 0.02 + i * 0.11, 0, 0.02, 0.09, 0.38, 'wood', '#533b25', 0.004); } for (let i = 0; i < 4; i++) s.block(-0.165 + i * 0.11, CRATE - 0.02, 0, 0.1, 0.02, 0.44, 'wood', '#5f452c', 0.003); s.home(); shade(id, x, z, 0.8, 0.8); stop(x - 0.24, z - 0.24, x + 0.24, z + 0.24, 0, 0.5); }

  // ---- Three small doors. Over each one a sign is cut in the wood: sun, moon, star ----
  const sign = (kind, x, y, z, turn) => { const c = '#e0cf9c', p = 'plaster'; s.at(x, y, z, turn); s.block(0, -0.14, 0, 0.3, 0.28, 0.03, 'wood', '#5a3f28', 0.012); if (kind === 'sun') { s.add(new THREE.CircleGeometry(0.05, 20).translate(0, 0, 0.0165), p, c); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s.bar([Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0.016], [Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.016], 0.006, 0.004, p, c, 5); } } if (kind === 'moon') { const q = new THREE.Shape(); q.absarc(0, 0, 0.09, 0.9, 5.4, false); q.absarc(0.055, 0.0, 0.075, 5.0, 1.3, true); s.add(new THREE.ShapeGeometry(q, 18).translate(0, 0, 0.0165), p, c); } if (kind === 'star') { const q = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.042 : 0.105; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.add(new THREE.ShapeGeometry(q).translate(0, 0, 0.0165), p, c); } s.home(); };
  const plate = (x, z, turn, big = 0) => { const w = big ? 1.0 : 0.8, h = big ? 2.2 : 1.95, C = big ? '#4a3120' : '#5d4630'; s.at(x, 0, z, turn); s.block(0, 0, 0, w, h, 0.05, 'wood', C, 0.004); for (const [y, l] of [[0.1, 0.7], [0.92, h - 1.05]]) s.block(0, y, 0.03, w - 0.22, l, 0.02, 'wood', C, 0.014); s.ball(w / 2 - 0.08, 1.0, 0.07, 0.03, 'metal', BRASS); for (const e of [-1, 1]) s.block(e * (w / 2 + 0.05), 0, 0, 0.1, h + 0.1, 0.1, 'wood', DARK, 0.008); s.block(0, h, 0, w + 0.2, 0.1, 0.11, 'wood', DARK, 0.008); s.home(); };
  for (const [kind, [c, r, k]] of Object.entries(HATCH)) { const [x, z] = mid(c, r); if (kind === 'sun') { plate(x, Z0 + HALF + 0.03, 0); sign(kind, x, 2.25, Z0 + HALF + 0.03, 0); } if (kind === 'moon') { plate(X0 + HALF + 0.03, z, Math.PI / 2); sign(kind, X0 + HALF + 0.03, 2.25, z, Math.PI / 2); } if (kind === 'star') sign(kind, EAST - HALF - 0.03, 2.25, z, -Math.PI / 2); }
  door('hideout', { room: id, k: 0, at: EAST, u: HZ, w: 0.8, h: 1.95, hinge: -1, swing: 1, lock: 'Something small is locked from inside.', look: { color: '#5d4630', knob: 1 } }); frame(id, 0, -1, EAST - HALF, HZ, 0.8, 0, 1.95, { deep: 0.26 });
  // the last door, with warm light below it
  { const z = mid(...LAST)[1]; prop('lastlight', id, (q => q)(new s.constructor()).block(0, 0, 0, 0.012, 0.03, 0.96, 'plaster', '#ffd59a', 0), X0 + HALF + 0.07, 0.005, z, 0, { show: false }); plate(X0 + HALF + 0.03, z, Math.PI / 2, 1); }

  // ---- The hiding place: a blanket, his small lamp, drawings, the diary ----
  { const h = 'hideout', q = part(h), [a, b, c, d] = NEST, O = { panel: 0, cornice: 0, skirt: 0, paper: '#6d6757', torn: 0.6 }, X = (a + c) / 2; q.sheet(1, 1, 0, a - 0.14, c, b, d, 'boards', '#5a4532', [], 2).worn('laths', 0.4).sheet(1, -1, 2.4, a, c, b, d, 'plaster', '#8f8876', [], 2).worn();
    wall(h, 2, 1, b, a, c, 0, 2.4, O); wall(h, 2, -1, d, a, c, 0, 2.4, O); wall(h, 0, 1, a, b, d, 0, 2.4, { ...O, holes: [[HZ - 0.4, HZ + 0.4, 0, 1.95]] }); wall(h, 0, -1, c, b, d, 0, 2.4, O); stop(a - 0.1, b - 0.3, c + 0.3, b, 0, 9); stop(a - 0.1, d, c + 0.3, d + 0.3, 0, 9); stop(c, b, c + 0.3, d, 0, 9);
    { const g = new THREE.PlaneGeometry(1.5, 0.95, 40, 26).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i); p.setY(i, 0.05 + 0.035 * Math.sin(u * 7 + v * 5) * Math.sin(v * 8 - u * 2) + 0.03 * Math.sin(u * 13 - v * 6)); } g.computeVertexNormals(); q.worn('plaster', 0, 0, 0.1).add(g.translate(c - 0.85, 0, b + 0.62), 'cloth', '#5b6e84', [1.5, 1]).worn(); } q.at(c - 0.35, 0.05, b + 0.55, 0.2).add(new THREE.SphereGeometry(0.5, 18, 10).scale(0.36, 0.17, 0.6).translate(0, 0.07, 0), 'cloth', '#aaa18a', [0.6, 1]).home(); shade(h, c - 0.85, b + 0.62, 1.8, 1.2);
    { const x = c - 0.35, z = d - 0.4; q.block(x, 0, z, 0.5, 0.34, 0.42, 'wood', '#6a5138', 0.01); q.lathe(x + 0.08, 0.34, z + 0.05, [[0.06, 0], [0.065, 0.015], [0.02, 0.04], [0.035, 0.1], [0.012, 0.17]], 'marble', '#8a7760', 14).lathe(x + 0.08, 0.49, z + 0.05, [[0.13, 0], [0.115, 0.05], [0.07, 0.15]], 'cloth', '#ffcf8c', 20); movers.push({ id: 'nestlamp', x: x + 0.08, y: 0.56, z: z + 0.05, room: h, bulbs: [[0, 0, 0]], shadeOf: 1 }); stop(x - 0.27, z - 0.23, c, d, 0, 0.9); shade(h, x, z, 0.8, 0.7); }
    { q.at(c - 1.2, 0.09, b + 0.3, 0.5, -0.2); q.ball(0, 0.10, 0, 0.09, 'cloth', '#7d6244', 1.15, 12).ball(0, 0.26, 0.01, 0.07, 'cloth', '#7d6244', 1, 12).ball(0, 0.245, 0.07, 0.028, 'cloth', '#a08a68'); for (const e of [-1, 1]) q.ball(e * 0.05, 0.32, 0, 0.026, 'cloth', '#7d6244', 1, 8).ball(e * 0.1, 0.15, 0.03, 0.034, 'cloth', '#7d6244', 1.7, 8).ball(e * 0.055, 0.0, 0.05, 0.04, 'cloth', '#7d6244', 1.5, 8).ball(e * 0.026, 0.27, 0.072, 0.008, 'marble', '#0a0908', 1, 6); q.home(); }
    mark(h, 2, 1, b, X - 0.4, 1.0, 0.5, 0.6, MARK.small, '#0a0908', 0.85); mark(h, 2, -1, d, X, 1.2, 1.0, 0.6, MARK.tally, '#0a0908', 0.85); web(h, a + 0.02, 2.35, b + 0.02, 0.8, 0.78, 0); }
}
const side = (c, r, k, e, u = 0) => { const [x, z] = mid(c, r), w = STEP / 2 - HALF; return k === 2 ? [x + u, z + e * w, k, e] : [x + e * w, z + u, k, e]; };
export const PIPES = [side(5, 0, 2, -1), side(5, 4, 2, -1), side(9, 7, 0, 1)], GAPS = [side(0, 2, 0, -1), side(4, 3, 0, -1), side(7, 0, 2, -1), side(6, 5, 2, -1)]; // place on the wall, the axis it looks along, side of the cell
export const CRATES = [[2, 2], [8, 2], [8, 6]].map(([c, r]) => [X0 + c * STEP, Z0 + r * STEP]), CRATE = 0.46; // in the middle of the three small open places: here lie the pieces of the photo
export const DIARY = [NEST[2] - 0.42, 0.355, NEST[3] - 0.5], BEAR = [NEST[2] - 1.2, 0.3, NEST[1] + 0.3];

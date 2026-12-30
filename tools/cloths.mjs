// Lets cloths fall over sofa, armchairs, a coat stand that looks like a person, and the burnt bed. Writes ../game/cloths.js
// The falling takes a few seconds, so it is done here once and only the result goes into the game.
import { writeFileSync, readFileSync } from 'node:fs';
// Lays a cloth over things and lets it fall, so every fold is a real one.
// solids: { box: [x0, y0, z0, x1, y1, z1] } or { ball: [x, y, z, r, stretch up] }, in the place of the cloth
function drape(solids, { x = 0, z = 0, w = 2, d = 2, y = 1.2, n = 40, steps = 150, floor = 0.006, seed: s = 5, pin = 0 }) {
  const m = Math.max(4, Math.round(n * d / w)), N = (n + 1) * (m + 1), P = new Float32Array(N * 3), O = new Float32Array(N * 3), id = (i, j) => j * (n + 1) + i, R = (() => { let q = s; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const k = id(i, j) * 3; P[k] = x + (i / n - 0.5) * w + R() * 0.004; P[k + 1] = y + R() * 0.012; P[k + 2] = z + (j / m - 0.5) * d + R() * 0.004; }
  O.set(P); const L = [], a = w / n, b = d / m, link = (p, q, l, k) => L.push([p * 3, q * 3, l, k]);
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    if (i < n) link(id(i, j), id(i + 1, j), a, 0.5); if (j < m) link(id(i, j), id(i, j + 1), b, 0.5);
    if (i < n && j < m) { const c = Math.hypot(a, b); link(id(i, j), id(i + 1, j + 1), c, 0.22); link(id(i + 1, j), id(i, j + 1), c, 0.22); }
    if (i < n - 1) link(id(i, j), id(i + 2, j), a * 2, 0.10); if (j < m - 1) link(id(i, j), id(i, j + 2), b * 2, 0.10);
  }
  const e = 0.016;
  for (let t = 0; t < steps; t++) {
    for (let k = 0; k < N * 3; k++) { const v = (P[k] - O[k]) * 0.965; O[k] = P[k]; P[k] += v; if (k % 3 === 1) P[k] -= 0.0021; }
    for (let r = 0; r < 28; r++) {
    for (const [p, q, l, k] of L) { const dx = P[q] - P[p], dy = P[q + 1] - P[p + 1], dz = P[q + 2] - P[p + 2], c = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (c - l) / c * k; P[p] += dx * f; P[p + 1] += dy * f; P[p + 2] += dz * f; P[q] -= dx * f; P[q + 1] -= dy * f; P[q + 2] -= dz * f; }
    for (let k = 0; k < N * 3; k += 3) {
      if (pin && k / 3 === id(n >> 1, m >> 1)) { P[k] = O[k] = x; P[k + 1] = O[k + 1] = pin; P[k + 2] = O[k + 2] = z; continue; }
      let hit = false;
      if (P[k + 1] < floor) { P[k + 1] = floor; hit = true; }
      for (const o of solids) {
        if (o.ball) { const [bx, by, bz, r, up = 1] = o.ball, dx = P[k] - bx, dy = (P[k + 1] - by) / up, dz = P[k + 2] - bz, c = Math.hypot(dx, dy, dz); if (c < r + e) { const f = (r + e) / (c || 1e-6); P[k] = bx + dx * f; P[k + 1] = by + dy * f * up; P[k + 2] = bz + dz * f; hit = true; } continue; }
        const B = o.box; if (P[k] > B[0] - e && P[k] < B[3] + e && P[k + 1] > B[1] - e && P[k + 1] < B[4] + e && P[k + 2] > B[2] - e && P[k + 2] < B[5] + e) {
          let best = 9, ax = 0, to = 0; for (let q = 0; q < 3; q++) { const lo = P[k + q] - B[q] + e, hi = B[q + 3] + e - P[k + q]; if (lo < best && q !== 1) { best = lo; ax = q; to = B[q] - e; } if (hi < best) { best = hi; ax = q; to = B[q + 3] + e; } } P[k + ax] = to; hit = true;
        }
      }
      if (hit) for (let q = 0; q < 3; q++) O[k + q] += (P[k + q] - O[k + q]) * (r ? 0.05 : 0.45);
    }
      }
  }
  for (let q = 0; q < 2; q++) { const C = P.slice(); for (let j = 1; j < m; j++) for (let i = 1; i < n; i++) for (let c = 0; c < 3; c++) { const k = id(i, j) * 3 + c; P[k] = C[k] * 0.6 + 0.1 * (C[k - 3] + C[k + 3] + C[k - (n + 1) * 3] + C[k + (n + 1) * 3]); } }
  return { n, m, w, d, P };
}

const seat = (w, arms) => [{ box: [-w / 2, 0, -0.42, w / 2, 0.92, -0.2] }, { box: [-w / 2, 0, -0.25, w / 2, 0.45, 0.4] }, ...(arms ? [-1, 1].map(e => ({ box: [e > 0 ? w / 2 - 0.2 : -w / 2, 0, -0.42, e > 0 ? w / 2 : -w / 2 + 0.2, 0.66, 0.42] })) : [])];
const all = {},  only = process.argv[2], make = {
  sofa: () => drape(seat(2.05, 1), { w: 3.5, d: 2.5, y: 1.0, z: 0.05, n: 72, seed: 3, steps: 220 }), chair1: () => drape(seat(0.95, 1), { w: 2.3, d: 2.35, y: 1.0, n: 48, seed: 11, steps: 220 }), chair2: () => drape(seat(0.95, 1), { w: 2.2, d: 2.3, x: 0.08, y: 1.0, n: 48, seed: 29, steps: 220 }),
  person: () => drape([{ ball: [0, 1.63, 0.02, 0.105, 1.25] }, { ball: [0, 1.32, 0, 0.13, 0.8] }, { ball: [-0.13, 1.33, 0, 0.085, 0.8] }, { ball: [0.13, 1.33, 0, 0.085, 0.8] }, { ball: [0, 1.0, 0, 0.17, 2.0] }, { ball: [0.02, 0.5, 0.02, 0.2, 2.2] }], { w: 2.5, d: 2.5, y: 1.80, n: 60, seed: 17, steps: 260, pin: 1.785 }),
  // somebody who sits at the table: chair, legs, chest, shoulders and a head that hangs forward
  sitter: () => drape([{ box: [-0.2, 0, -0.24, 0.2, 0.46, 0.2] }, { ball: [0, 1.29, 0.09, 0.105, 1.2] }, { ball: [0, 1.0, -0.06, 0.15, 0.9] }, { ball: [-0.15, 1.02, -0.05, 0.085, 0.8] }, { ball: [0.15, 1.02, -0.05, 0.085, 0.8] }, { ball: [0, 0.72, -0.08, 0.17, 1.6] }, { ball: [-0.1, 0.5, 0.2, 0.1, 0.8] }, { ball: [0.1, 0.5, 0.2, 0.1, 0.8] }], { w: 2.1, d: 2.1, y: 1.46, z: 0.09, n: 46, seed: 23, steps: 260, pin: 1.435 }),
  // a sheet that lies on the floor after somebody pulled it off
  heap: () => drape([{ ball: [0.1, 0.02, 0, 0.16, 0.7] }, { ball: [-0.25, 0, 0.2, 0.12, 0.6] }], { w: 1.5, d: 1.5, y: 0.35, n: 30, seed: 31, steps: 130 }),
  bed: () => drape([{ box: [-0.95, 0, -0.66, 0.05, 0.31, 0.66] }], { w: 1.75, d: 1.5, y: 0.42, x: -0.25, n: 30, steps: 150, seed: 41 }),
};
// node cloths.mjs <name> makes one, so all can be made at the same time. node cloths.mjs joins them
const at = k => new URL(`../out-models/cloth-${k}.json`, import.meta.url);
if (only) { const c = make[only](); writeFileSync(at(only), JSON.stringify({ ...c, P: Array.from(c.P) })); process.exit(); }
for (const k in make) all[k] = JSON.parse(readFileSync(at(k), 'utf8'));
const out = Object.entries(all).map(([k, c]) => `  ${k}: [${c.n}, ${c.m}, ${c.w}, ${c.d}, '${Buffer.from(Int16Array.from(c.P, v => Math.round(v * 12000)).buffer).toString('base64')}'],`).join('\n');
writeFileSync(new URL('../game/cloths.js', import.meta.url), `// Made by tools/cloths.mjs: how each cloth lies after it fell.
import * as THREE from 'three';
const CLOTHS = {
${out}
};
export function cloth(name) {
  const [n, m, w, d, text] = CLOTHS[name], b = atob(text), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const P = Float32Array.from(new Int16Array(u.buffer), v => v / 12000), U = [], I = [], id = (i, j) => j * (n + 1) + i, g = new THREE.BufferGeometry();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { U.push(i / n * w, j / m * d); if (i < n && j < m) I.push(id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i + 1, j)); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
`);
for (const k in all) { let hi = 0; for (let i = 1; i < all[k].P.length; i += 3) hi = Math.max(hi, all[k].P[i]); console.log(k, 'top', hi.toFixed(2), 'points', all[k].P.length / 3); }

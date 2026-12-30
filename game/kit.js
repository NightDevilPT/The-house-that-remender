// Building kit of the villa. It collects boxes, planks, turned wood, mouldings and cloth into one mesh.
// Every point knows its surface (a layer of surfaces-*.webp), its colour, its place in metres and its wear.
import * as THREE from 'three';

export const LAYER = { wallpaper: 0, boards: 1, wood: 2, plaster: 3, brick: 4, stone: 5, char: 6, cloth: 7, carpet: 8, metal: 9, ash: 10, laths: 11, atlas: 12, marble: 13 };
// metres that one picture covers, and how rough the surface is (0 shines, 1 is dull)
export const METRES = [0.68, 1.25, 0.9, 2.4, 1.7, 1.6, 0.75, 0.5, 1, 1.1, 1.6, 0.62, 1, 2];
export const ROUGH = [0.9, 0.56, 0.60, 0.94, 0.95, 0.9, 0.55, 1, 1, 0.42, 1, 0.9, 0.6, 0.3];

let seed = 1;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = n => { seed = n; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AXES = [[2, 1], [0, 2], [0, 1]]; // for a face that looks along x, y or z: the two axes on it

export class Shape {
  constructor() { this.pos = []; this.nor = []; this.surf = []; this.col = []; this.wear = []; this.idx = []; this.m = null; this.c = new THREE.Color(); this.w = [0, 0, 0, 0]; }
  // wear of everything added after this: layer below, how much is torn away, how much is burnt, holes in cloth
  worn(under = 'plaster', torn = 0, burnt = 0, holes = 0) { this.w = [LAYER[under], torn, burnt, holes]; return this; }
  at(x = 0, y = 0, z = 0, turn = 0, tiltX = 0, tiltZ = 0) { this.m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tiltX, turn, tiltZ, 'YXZ')).setPosition(x, y, z); return this; }
  home() { this.m = null; return this; }
  put(p, n, u, v, layer, c) {
    if (this.m) { p = p.clone().applyMatrix4(this.m); n = n.clone().transformDirection(this.m); }
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.surf.push(u, v, layer); this.col.push(c.r, c.g, c.b); this.wear.push(...this.w);
    return this.pos.length / 3 - 1;
  }
  quad(P, n, UV, surface, color) { // four corners, in order around the face
    const c = this.c.set(color), id = P.map((p, i) => this.put(p, n, UV[i][0], UV[i][1], LAYER[surface], c));
    const turn = V().subVectors(P[1], P[0]).cross(V().subVectors(P[2], P[0])).dot(n) < 0;
    this.idx.push(...(turn ? [id[0], id[2], id[1], id[0], id[3], id[2]] : [id[0], id[1], id[2], id[0], id[2], id[3]])); return this;
  }
  // A flat wall, floor or ceiling with holes [u0, u1, v0, v1]. k: the axis it looks along, sign: which way
  sheet(k, sign, at, u0, u1, v0, v1, surface, color, holes = [], cell = 0) {
    const [i, j] = AXES[k], cut = (a, b, list) => { const l = [a, b, ...list.filter(q => q > a && q < b)]; if (cell) for (let q = a + cell; q < b - 0.01; q += cell) l.push(q); return [...new Set(l)].sort((p, q) => p - q); };
    const us = cut(u0, u1, holes.flatMap(h => [h[0], h[1]])), vs = cut(v0, v1, holes.flatMap(h => [h[2], h[3]])), n = V(); n.setComponent(k, sign);
    for (let a = 0; a < us.length - 1; a++) for (let b = 0; b < vs.length - 1; b++) {
      const mu = (us[a] + us[a + 1]) / 2, mv = (vs[b] + vs[b + 1]) / 2; if (holes.some(h => mu > h[0] && mu < h[1] && mv > h[2] && mv < h[3])) continue;
      const P = [[us[a], vs[b]], [us[a + 1], vs[b]], [us[a + 1], vs[b + 1]], [us[a], vs[b + 1]]];
      this.quad(P.map(([u, v]) => { const p = V(); p.setComponent(k, at); p.setComponent(i, u); p.setComponent(j, v); return p; }), n, P, surface, color);
    }
    return this;
  }
  // A box with small sloped edges, so its edges catch the light. x, y, z: bottom middle
  block(x, y, z, w, h, d, surface, color, e = 0.006) {
    const a = [x - w / 2, y, z - d / 2], b = [x + w / 2, y + h, z + d / 2], ox = rnd() * 3, oy = rnd() * 3; e = Math.min(e, w / 3, h / 3, d / 3);
    const C = (sx, sy, sz, k) => V(...[sx, sy, sz].map((s, i) => (s > 0 ? b[i] : a[i]) - (i === k ? 0 : s * e)));
    for (let k = 0; k < 3; k++) {
      const [i, j] = AXES[k], along = b[j] - a[j] > b[i] - a[i];
      for (const s of [-1, 1]) {
        const n = V(); n.setComponent(k, s); const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const t = [0, 0, 0]; t[k] = s; t[i] = p; t[j] = q; return C(...t, k); });
        this.quad(P, n, P.map(p => { const u = p.getComponent(i), v = p.getComponent(j); return along ? [v + ox, u + oy] : [u + ox, v + oy]; }), surface, color);
      }
      if (e > 0) for (const p of [-1, 1]) for (const q of [-1, 1]) { // the sloped edge that runs along axis k
        const t = s => { const r = [0, 0, 0]; r[k] = s; r[i] = p; r[j] = q; return r; }, n = V(); n.setComponent(i, p); n.setComponent(j, q); n.normalize();
        const P = [C(...t(-1), i), C(...t(1), i), C(...t(1), j), C(...t(-1), j)]; for (const [z0, m] of [[0, -1], [1, 1], [2, 1], [3, -1]]) P[z0].setComponent(k, (m > 0 ? b[k] : a[k]) - m * e);
        this.quad(P, n, P.map((v, r) => [v.getComponent(k) + ox, (r > 1 ? e * 1.4 : 0) + oy]), surface, color);
      }
    }
    return this;
  }
  add(g, surface, color, keep = [1, 1]) { // any three.js geometry; keep: metres along u and v
    const c = this.c.set(color), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, first = this.pos.length / 3, whole = surface === 'atlas' || surface === 'carpet', ox = whole ? 0 : rnd(), oy = whole ? 0 : rnd(), p = V(), n = V();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); this.put(p, n, (U ? U.getX(i) : p.x) * keep[0] + ox, (U ? U.getY(i) : p.y) * keep[1] + oy, LAYER[surface], c); }
    if (g.index) for (const i of g.index.array) this.idx.push(first + i); else for (let i = 0; i < P.count; i++) this.idx.push(first + i);
    g.dispose(); return this;
  }
  lathe(x, y, z, profile, surface, color, seg = 14) {
    const pts = profile.map(([r, h]) => new THREE.Vector2(r, h)), len = pts.reduce((s, p, i) => s + (i ? p.distanceTo(pts[i - 1]) : 0), 0), r = Math.max(...pts.map(p => p.x)), g = new THREE.LatheGeometry(pts, seg).translate(x, y, z), U = g.attributes.uv;
    for (let i = 0; i < U.count; i++) U.setXY(i, U.getY(i), U.getX(i)); return this.add(g, surface, color, [len, Math.max(0.05, r * 6.28)]);
  }
  bar(a, b, r0, r1, surface, color, seg = 8) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, seg), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getY(i), U.getX(i));
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return this.add(g, surface, color, [l, Math.max(0.05, r0 * 6.28)]);
  }
  tube(points, r, surface, color, seg = 7, steps = 18) { const c = new THREE.CatmullRomCurve3(points.map(p => V(...p))); return this.add(new THREE.TubeGeometry(c, steps, r, seg), surface, color, [c.getLength(), r * 6.28]); }
  ball(x, y, z, r, surface, color, sy = 1, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0)).scale(1, sy, 1).translate(x, y, z), surface, color, [r * 6, r * 3]); }
  // A moulding: profile [[out, up], ...] that runs along a wall. k: 0 = the wall looks along x, 2 = along z
  mould(profile, k, sign, at, u0, u1, y, surface, color) {
    const run = 2 - k; let len = 0;
    for (let i = 0; i < profile.length - 1; i++) {
      const [o0, h0] = profile[i], [o1, h1] = profile[i + 1], l = Math.hypot(o1 - o0, h1 - h0), n = V(); n.setComponent(k, sign * (h1 - h0) / l); n.y = -(o1 - o0) / l; if (h1 < h0) n.negate();
      const P = [[u0, o0, h0], [u1, o0, h0], [u1, o1, h1], [u0, o1, h1]].map(([u, o, h]) => { const p = V(); p.setComponent(run, u); p.y = y + h; p.setComponent(k, at + sign * o); return p; });
      this.quad(P, n, [[u0, len], [u1, len], [u1, len + l], [u0, len + l]], surface, color); len += l;
    }
    return this;
  }
  picture(x, y, w, h, z, [u0, v0, u1, v1], color = '#fff') { // a piece of the picture sheet, looks along +z
    return this.quad([V(x - w / 2, y, z), V(x + w / 2, y, z), V(x + w / 2, y + h, z), V(x - w / 2, y + h, z)], V(0, 0, 1), [[u0 / 512, v1 / 512], [u1 / 512, v1 / 512], [u1 / 512, v0 / 512], [u0 / 512, v0 / 512]], 'atlas', color);
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3)); g.setAttribute('surf', f(this.surf, 3)); g.setAttribute('color', f(this.col, 3)); g.setAttribute('wear', f(this.wear, 4)); g.setIndex(this.idx);
    return g;
  }
}

// A hanging cloth with folds: a curtain or a coat. It hangs from its top edge, middle of the top = 0, 0, 0
export function hang(w, h, folds = 7, deep = 0.05, n = 44, m = 14, wild = 0.4) {
  const g = new THREE.PlaneGeometry(w, h, n, m), P = g.attributes.position, U = g.attributes.uv, a = rnd() * 9;
  for (let i = 0; i < P.count; i++) { const u = U.getX(i), v = 1 - U.getY(i), f = u * folds * Math.PI * 2; P.setXYZ(i, P.getX(i) * (1 - 0.12 * v * (1 - v) * 4) + 0.012 * Math.sin(v * 7 + a + u * 5) * wild, -v * h, deep * (0.55 + 0.6 * v) * (Math.sin(f + wild * Math.sin(v * 4 + a)) + 0.35 * Math.sin(f * 2.3 + a + v * 2))); }
  g.computeVertexNormals(); return g;
}

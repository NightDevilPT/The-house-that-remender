// The living people of the story: the boy, his two friends, Mum, Dad and kind Sister Marta. Loads a body, moves its bones and its face.
// Made with tools/people.py. A person in a scene is { x, y, z, turn, mode, speed, face, gold }.
import * as THREE from 'three';
import { body, raw } from './beings.js';
import { dust } from './gold.js';
const mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const TALL = { boy: 1.27, girl: 1.25, friend: 1.25, dad: 1.82, mum: 1.70, marta: 1.74 };
// ---- Poses: how far every joint is turned. l and r: left and right; [bend, twist, away from the body] ----
const REST = { hips: 0.01, spine: 0.02, chest: 0.03, neck: 0.04, head: 0.02, turn: 0, l: [0, 0, 0.03], r: [0, 0, 0.03], lf: [-0.14, 0, 0], rf: [-0.14, 0, 0], lh: 0, rh: 0, lu: 0, ru: 0, lk: 0.03, rk: 0.03, la: 0, ra: 0 };
const POSES = {
  stand: {}, walk: { lf: [-0.26, 0, 0], rf: [-0.26, 0, 0] }, run: { spine: 0.12, chest: 0.10, neck: -0.10, lf: [-1.35, 0, 0], rf: [-1.35, 0, 0], l: [0, 0, 0.10], r: [0, 0, 0.10] },
  point: { r: [-1.42, 0, 0.10], rf: [-0.05, 0, 0], rh: 0.05, chest: 0.04, neck: 0.08, head: 0.02, turn: 0.25 },
  shy: { neck: 0.16, head: 0.22, chest: 0.10, l: [-0.10, 0, -0.02], r: [-0.10, 0, -0.02] }, // looks at the floor
  kneel: { spine: 0.18, chest: 0.12, neck: 0.18, head: 0.20, l: [-0.62, 0, 0.02], r: [-0.62, 0, 0.02], lf: [-0.72, 0, -0.22], rf: [-0.72, 0, -0.22], lu: -0.62, ru: -0.62, lk: 2.02, rk: 2.02, la: 0.55, ra: 0.55 },
  knee: { spine: 0.10, chest: 0.08, neck: 0.16, head: 0.14, l: [-0.55, 0, 0.10], r: [-0.30, 0, 0.06], lf: [-0.75, 0, -0.35], rf: [-0.55, 0, -0.2], lu: -1.50, ru: 0.02, lk: 1.52, rk: 1.58, la: 0, ra: 0.75 }, // on one knee
  open: { spine: 0.06, chest: 0.0, neck: 0.06, head: 0.04, l: [-1.05, 0, 0.62], r: [-1.05, 0, 0.62], lf: [-0.42, 0, 0], rf: [-0.42, 0, 0], lh: 0.2, rh: 0.2, lu: -1.50, ru: 0.02, lk: 1.52, rk: 1.58, ra: 0.75 }, // on one knee, arms open
  hug: { spine: 0.12, chest: 0.10, neck: 0.10, head: 0.06, turn: 0.32, l: [-1.10, 0, 0.12], r: [-1.22, 0, 0.12], lf: [-0.35, 0, -1.05], rf: [-0.25, 0, -1.10], lh: 0, rh: 0, lu: -1.50, ru: 0.02, lk: 1.52, rk: 1.58, ra: 0.75 },
  held: { spine: 0.05, chest: 0.06, neck: 0.04, head: 0.10, turn: -0.42, l: [-1.62, 0, 0.16], r: [-1.50, 0, 0.16], lf: [-0.25, 0, -0.95], rf: [-0.25, 0, -0.95] }, // the child in the arms of Dad
  comfort: { spine: 0.16, chest: 0.10, neck: 0.18, head: 0.18, turn: 0.15, r: [-0.62, 0, 0.05], rf: [-0.55, 0, -0.15], l: [-0.30, 0, 0.04], lf: [-0.75, 0, -0.55] }, // a hand on a shoulder
  give: { spine: 0.05, chest: 0.05, neck: -0.05, head: -0.08, l: [-0.82, 0, -0.02], r: [-0.82, 0, -0.02], lf: [-0.78, 0, -0.30], rf: [-0.78, 0, -0.30], lh: -0.1, rh: -0.1 }, // both hands to the front
  pray: { neck: 0.10, head: 0.06, l: [-0.62, 0, 0.02], r: [-0.62, 0, 0.02], lf: [-1.25, 0, -0.62], rf: [-1.25, 0, -0.62] },
};
const KEYS = Object.keys(REST), flat = p => KEYS.flatMap(k => p[k] === undefined ? REST[k] : p[k]), VEC = Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, flat(p)]));
// smile, sad and shut eyes, from 0 to 1
const FACES = { calm: [0.12, 0], happy: [1, 0], sad: [0, 1], kind: [0.62, 0], afraid: [0, 0.75], cry: [0, 1, 0.62], peace: [0.7, 0, 1] };

export async function loadPerson(files, look, name) {
  const J = JSON.parse(await (await files(`p-${name}.json`)).text()), g = new THREE.BufferGeometry(), P = Float32Array.from(raw(J.p, Int16Array), v => v / J.k), N = P.length / 3, uv = raw(J.uv, Int16Array), l = raw(J.l, Uint8Array), S = new Float32Array(N * 3); for (let i = 0; i < N; i++) { S[i * 3] = uv[i * 2] / 10000; S[i * 3 + 1] = uv[i * 2 + 1] / 10000; S[i * 3 + 2] = l[i]; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(raw(J.n, Int8Array), v => v / 127), 3)); g.setAttribute('surf', new THREE.BufferAttribute(S, 3)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(raw(J.c, Uint8Array), v => (v / 255) ** 2), 3)); g.setAttribute('wear', new THREE.BufferAttribute(new Float32Array(N * 4), 4));
  g.morphTargetsRelative = true; g.morphAttributes.position = J.m.d.map(d => { const a = new Float32Array(N * 3), v = raw(d, Int8Array); for (let i = 0; i < v.length; i++) a[J.m.at * 3 + i] = v[i] / J.m.k; return new THREE.BufferAttribute(a, 3); });
  const own = dust(TALL[name]), B = body(J, g, look.lit({}, 'child', own)), { mesh, bone, rest, sole } = B, root = new THREE.Group(); root.add(mesh); const now = VEC.stand.slice(), W = { walk: 0, run: 0 }, F = [0, 0], knee = 0.05 * TALL[name] / 1.3, at = new THREE.Vector3(), seed = name.length * 1.7 + name.charCodeAt(0); let stride = 0, first = true;
  function draw(t, dt, f) {
    const mode = VEC[f.mode] ? f.mode : 'stand', speed = f.speed || 0, a = first ? 1 : 1 - Math.exp(-dt * (f.quick || 5)), to = VEC[mode]; for (let i = 0; i < now.length; i++) now[i] += (to[i] - now[i]) * a; W.walk = mix(W.walk, mode === 'walk' ? 1 : 0, a); W.run = mix(W.run, mode === 'run' ? 1 : 0, a); stride += speed * dt * (mode === 'run' ? 3.9 : 5.6) * 1.27 / TALL[name];
    let i = 0; const n1 = () => now[i++], n3 = () => [now[i++], now[i++], now[i++]], [hips, spine, chest, neck, head, turn] = [n1(), n1(), n1(), n1(), n1(), n1()], L = n3(), R = n3(), LF = n3(), RF = n3(), [lh, rh, lu, ru, lk, rk, la, ra] = [n1(), n1(), n1(), n1(), n1(), n1(), n1(), n1()];
    const G = W.walk + W.run, big = 0.44 * W.walk + 0.85 * W.run, st = Math.sin(stride), br = Math.sin(t * 1.7 + seed), idle = 1 - 0.6 * G, set = (n, x, y, z) => bone[n].rotation.set(x, y, z);
    for (const n in rest) bone[n].position.copy(rest[n]);
    set('hips', hips, 0.10 * st * G, 0.02 * st * G); set('spine', spine, -0.06 * st * G, 0); set('chest', chest + 0.012 * br, -0.07 * st * G, 0); set('neck', neck, turn * 0.4 + 0.04 * idle * Math.sin(t * 0.31 + seed), 0); set('head', head + 0.015 * Math.sin(t * 0.7 + seed), turn * 0.6 + 0.07 * idle * Math.sin(t * 0.43 + seed), 0.03 * idle * Math.sin(t * 0.27 + seed));
    for (const [s, k, A, Fo, h, u, kn, an] of [['left', 1, L, LF, lh, lu, lk, la], ['right', -1, R, RF, rh, ru, rk, ra]]) { const lift = Math.max(0, k * Math.cos(stride)); set(s + 'arm', A[0] - big * 0.78 * k * st * -1 + 0.02 * br, A[1] * k, A[2] * k); set(s + 'forearm', Fo[0], Fo[1] * k, Fo[2] * k); set(s + 'hand', h, 0, 0); set(s + 'upleg', u - big * k * st - 0.05 * W.walk - 0.20 * W.run, 0, 0.012 * k); set(s + 'leg', kn + lift * (0.75 * W.walk + 1.45 * W.run) + 0.18 * W.run, 0, 0); set(s + 'foot', an - 0.18 * lift * W.walk + 0.10 * k * st * G + 0.2 * lift * W.run, 0, 0); }
    // the lowest foot or knee is always on the floor
    root.updateMatrixWorld(true); const y = root.getWorldPosition(at).y; let low = 9; for (const s of ['left', 'right']) low = Math.min(low, bone[s + 'foot'].getWorldPosition(at).y - y - sole, bone[s + 'leg'].getWorldPosition(at).y - y - knee); bone.hips.position.y -= low - 0.05 * W.run * Math.abs(Math.cos(stride));
    const q = FACES[f.face] || FACES.calm, b = first ? 1 : 1 - Math.exp(-dt * 4), I = mesh.morphTargetInfluences, wink = (t * 0.27 + seed) % 1; F[0] += (q[0] - F[0]) * b; F[1] += (q[1] - F[1]) * b; I[0] = F[0]; I[1] = F[1]; I[2] = Math.max(q[2] || 0, 0.10 * F[0], 0.12 * F[1], wink < 0.045 ? ease(1 - Math.abs(wink / 0.0225 - 1)) : 0); first = false;
  }
  return { name, root, mesh, bone, draw, own, reset: () => { first = true; }, triangles: g.index.count / 3 };
}

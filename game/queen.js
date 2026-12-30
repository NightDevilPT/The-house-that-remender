// The ghost: a burnt nun. Her face and hands were made separately (the mirror queen, tools/queen makes the light model), her clothes are those of a nun:
// black dress and panel, white cloth round the face, black veil. In every chapter the fire has eaten more of her: soot, holes with glowing edges, coal, fire in the cracks.
import * as THREE from 'three';
import { LOOKS } from './horror.js';
import { tune } from './config.js';
export const raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };

// char: how much of her is burnt, torn: how many holes her clothes have, hands: size of hands and claws, jaw: how far her mouth falls open,
// neck: how much longer her neck is (metres), sparks: glowing ash around her, crack: fire in the cracks of her skin
export const BODY = {
  2: { char: 0.30, torn: 0.30, hands: 1.02, jaw: 0.5, neck: 0.000, sparks: 6, crack: 0.0 },
  3: { char: 0.40, torn: 0.38, hands: 1.06, jaw: 0.65, neck: 0.015, sparks: 12, crack: 0.1 },
  4: { char: 0.50, torn: 0.46, hands: 1.10, jaw: 0.8, neck: 0.030, sparks: 18, crack: 0.25 },
  5: { char: 0.60, torn: 0.54, hands: 1.14, jaw: 0.95, neck: 0.050, sparks: 26, crack: 0.4 },
  6: { char: 0.70, torn: 0.62, hands: 1.20, jaw: 1.1, neck: 0.070, sparks: 36, crack: 0.6 },
  7: { char: 0.80, torn: 0.68, hands: 1.24, jaw: 1.2, neck: 0.085, sparks: 48, crack: 0.8 },
  8: { char: 0.92, torn: 0.75, hands: 1.28, jaw: 1.35, neck: 0.100, sparks: 60, crack: 1.0 },
};
// so far must she come down until her face is before the player's eyes
export const lowers = s => { const k = LOOKS[s.look] ? s.look : 2; return tune.grab_down - 0.05 + 3 * (LOOKS[k].tall - 1) + 1.1 * (BODY[k] || BODY[2]).neck; };
export const eyesAt = s => { const k = LOOKS[s.look] ? s.look : 2; return 2.13 * LOOKS[k].tall + (BODY[k] || BODY[2]).neck; }; // how high her eyes are
export const PICTURES = ['head', 'hands', 'eye'];
// what the material does in the shader (look.js, kind 'queen'), and the colour that is multiplied
const KIND = { head: [0, 0.52, 0.51, 0.50], hands: [0, 0.50, 0.49, 0.48], dress: [1, 0.0095, 0.0092, 0.0108], panel: [1, 0.013, 0.0126, 0.0142], veil: [1, 0.0075, 0.0074, 0.0090], coif: [2, 0.215, 0.20, 0.175], eye: [5, 1, 1, 1] };

export function form(q) { // the numbers of one part become a mesh; points at the same place share one direction
  const g = new THREE.BufferGeometry(), I = raw(q.p, Int16Array), n = I.length / 3, P = Float32Array.from(I, v => v / 8000), uv = raw(q.uv, Int16Array), S = new Float32Array(n * 3), idx = raw(q.i, Uint16Array), D = new Float32Array(n * 3), same = new Map(), of = new Uint32Array(n);
  for (let i = 0; i < n; i++) { S[i * 3] = uv[i * 2] / q.uk; S[i * 3 + 1] = uv[i * 2 + 1] / q.uk; const k = (I[i * 3] + 32768) * 4294967296 + (I[i * 3 + 1] + 32768) * 65536 + I[i * 3 + 2] + 32768; if (!same.has(k)) same.set(k, i); of[i] = same.get(k); }
  for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], u = P[c] - P[a], v = P[c + 1] - P[a + 1], w = P[c + 2] - P[a + 2], N = [y * w - z * v, z * u - x * w, x * v - y * u]; for (let k = 0; k < 3; k++) { const o = of[idx[t + k]] * 3; for (let j = 0; j < 3; j++) D[o + j] += N[j]; } }
  for (let i = 0; i < n; i++) if (of[i] === i) { const l = Math.hypot(D[i * 3], D[i * 3 + 1], D[i * 3 + 2]) || 1; for (let j = 0; j < 3; j++) D[i * 3 + j] /= l; } else for (let j = 0; j < 3; j++) D[i * 3 + j] = D[of[i] * 3 + j];
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(D, 3)); g.setAttribute('surf', new THREE.BufferAttribute(S, 3)); g.setAttribute('soft', new THREE.BufferAttribute(raw(q.so, Uint8Array), 2, true)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(raw(q.si, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(raw(q.sw, Uint8Array), 4, true)); return g;
}
const dot = (...v) => { const t = new THREE.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return t; };

// pics: { head: [colour, relief], … }, own: what all her materials share
export function createQueen(J, pics, look, own) {
  const blank = [dot(255, 255, 255, 255), dot(128, 128, 20, 255)], group = new THREE.Group(), part = {};
  Object.assign(own, { char: { value: 0 }, crack: { value: 0 }, open: { value: 0 } });
  const material = n => { const [mode, r, g, b] = KIND[n], [c, d] = pics[n] || blank; return look.lit({ vertexColors: false }, 'queen', { ...own, figC: { value: c }, figN: { value: d }, mode: { value: mode }, skin: { value: new THREE.Color(r, g, b) } }); };
  for (const q of J.parts) { const g = form(q), M = material(q.name); part[q.name] = [g, M]; }
  // glowing ash that rises from her clothes
  const ash = (() => { const N = 60, p = new Float32Array(N * 3).map((_, i) => ((Math.sin(i * 127.1) * 43758.5) % 1 + 1) % 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: { value: 0 }, seen: own.seen }, vertexShader: 'uniform float time; varying float a; void main() { float k = fract(position.y + time * (0.10 + 0.12 * position.x)), w = position.z * 6.283 + time * 0.5; vec4 v = modelViewMatrix * vec4(cos(w) * (0.30 + 0.28 * position.x + 0.15 * k) + 0.05 * sin(time * 3.0 + w * 7.0), 0.15 + 2.6 * k, sin(w) * (0.28 + 0.25 * position.x), 1.0); a = smoothstep(0.0, 0.1, k) * smoothstep(1.0, 0.5, k) * (0.6 + 0.4 * sin(time * 9.0 + w * 20.0)); gl_Position = projectionMatrix * v; gl_PointSize = clamp(9.0 / max(-v.z, 0.4), 1.5, 9.0); }',
      fragmentShader: 'uniform float seen; varying float a; void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.33, 0.06) * a * seen * smoothstep(0.5, 0.1, r), 1.0); }' }); const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; group.add(o); return o; })();
  let now = 0, bone = null; const slivers = [];
  return {
    group, part,
    dress(main, bones) { // the other parts share the bones of the red dress
      bone = bones; for (const n in part) if (n !== 'dress') { const m = new THREE.SkinnedMesh(...part[n]); m.bind(main.skeleton, main.bindMatrix); m.frustumCulled = false; m.castShadow = n !== 'eye'; m.receiveShadow = true; group.add(m); }
      // small burning scraps of cloth that circle round her head: one for each way of the player that she has learned
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.055, 0, -0.016, -0.01, 0.002, 0.018, 0.004, -0.002, 0.004, -0.04, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals();
      const M = new THREE.MeshBasicMaterial({ color: 0xff6a1c, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(g, M); m.visible = false; bone.head.add(m); slivers.push(m); }
    },
    set(n) { n = BODY[n] ? n : 2; if (n === now) return; now = n; const A = BODY[n]; own.char.value = A.char; own.torn.value = A.torn; own.crack.value = A.crack; ash.geometry.setDrawRange(0, A.sparks); for (const s of ['left', 'right']) bone[s + 'hand'].scale.setScalar(A.hands); },
    // o: how far the mouth is open
    draw(t, o, know) { own.open.value = BODY[now].jaw * o; ash.material.uniforms.time.value = t; ash.visible = own.seen.value > 0.02; slivers.forEach((m, i) => { m.visible = i < know && own.seen.value > 0.5; const a = t * 0.5 + i * 1.047; m.position.set(Math.cos(a) * 0.30, 0.30 + 0.05 * Math.sin(t * 0.9 + i * 2), Math.sin(a) * 0.30); m.rotation.set(t * 0.7 + i, a, t * 0.4 + i * 2); }); },
  };
}

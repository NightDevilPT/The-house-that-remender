// The player's own two hands: jacket sleeves, moving fingers and the torch. Made from the MakeHuman body
// (tools/hand1.py, tools/hand2.py). One right arm is stored; the left one is its mirror.
// Every pose is written for the right hand as the player sees it: +x is out to the side, +y up, -z away.
import * as THREE from 'three';

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
const V = (x, y, z) => new THREE.Vector3(x, y, z), FAR = V(0, 0, -1);
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));

// A fist round a bar that runs away from the player. The bar lies slantwise in the palm; roll turns the arm round it.
export const GRIP = { slant: 0.6, at: V(0.004, -0.032, -0.074) };
const bar = V(-Math.cos(GRIP.slant), 0, -Math.sin(GRIP.slant));
const fist = roll => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), roll).multiply(new THREE.Quaternion().setFromUnitVectors(bar, FAR));
const round = (q, x, y, z) => V(x, y, z).sub(GRIP.at.clone().applyQuaternion(q)); // where the wrist is when the bar is at x, y, z

// p: wrist, q: turn of the hand, e: elbow, c: how far each finger closes (thumb, index, middle, ring, little finger)
const CLOSED = [0.75, 0.86, 0.92, 0.96, 1.0];
const pose = (p, q, e, c) => ({ p, q, e, c });
const roll = -2.05, G = fist(roll);
export const POSES = {
  torch: pose(round(G, 0.205, -0.185, -0.44), G, V(0.36, -0.40, -0.12), CLOSED),
  rest: pose(V(0.22, -0.235, -0.36), euler(0.30, 0.25, 0.65), V(0.33, -0.42, -0.08), [0.15, 0.22, 0.30, 0.36, 0.42]),
  reach: pose(V(0.10, -0.10, -0.50), euler(0.15, 0.12, 0.35), V(0.26, -0.36, -0.12), [0.05, 0.08, 0.10, 0.14, 0.18]),
  close: pose(V(0.10, -0.10, -0.52), euler(0.05, 0.12, 0.35), V(0.26, -0.36, -0.12), [0.60, 0.62, 0.68, 0.72, 0.76]),
  hold: pose(V(0.115, -0.185, -0.33), euler(0.35, 0.45, 2.35), V(0.28, -0.40, -0.10), [0.35, 0.34, 0.36, 0.40, 0.46]),
  raise: pose(V(0.115, -0.115, -0.40), euler(0.35, 0.15, 1.35), V(0.28, -0.42, -0.12), [0.62, 0.80, 0.86, 0.90, 0.92]),
  guard: pose(V(0.13, -0.075, -0.33), euler(1.15, 0.35, 0.25), V(0.27, -0.36, -0.14), [0.10, 0.10, 0.08, 0.12, 0.18]),
};

export function createHands(world, lit, load, U) {
  const rig = new THREE.Group(), sides = []; rig.visible = false; world.add(rig);
  let torch = null; const tip = V(0, 0, 0);
  const picture = async (name, color) => {
    const t = new THREE.Texture(await createImageBitmap(await load(name))); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if (color) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const ready = Promise.all([load('hands.json').then(b => b.text()), picture('hands-c.webp', true), picture('hands-n.webp')]).then(([text, c, n]) => {
    const J = JSON.parse(text), raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
    U.handC.value = c; U.handN.value = n;
    const shape = J => {
      const g = new THREE.BufferGeometry(), P = Float32Array.from(raw(J.p, Int16Array), v => v / 30000), N = P.length / 3, uv = raw(J.uv, Int16Array), S = new Float32Array(N * 3), v = V(0, 0, 0), w = V(0, 0, 0), seen = new Map();
      for (let i = 0; i < N; i++) { S[i * 3] = uv[i * 2] / 32000; S[i * 3 + 1] = uv[i * 2 + 1] / 32000; const k = [0, 1, 2].map(a => Math.round(P[i * 3 + a] * 8000)).join(); if (!seen.has(k)) seen.set(k, []); seen.get(k).push(i); }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('surf', new THREE.BufferAttribute(S, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3).fill(1), 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(raw(J.si, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(raw(J.sw, Uint8Array), 4, true));
      g.setIndex(new THREE.BufferAttribute(raw(J.i, Uint16Array), 1)); g.computeVertexNormals(); const O = g.attributes.normal;
      for (const l of seen.values()) if (l.length > 1) { v.set(0, 0, 0); for (const i of l) v.add(w.fromBufferAttribute(O, i)); v.normalize(); for (const i of l) O.setXYZ(i, v.x, v.y, v.z); } // no seam shows
      return g;
    };
    const g = shape(J.hand), m = lit({}, 'hand'), elbow = V(...J.elbow);
    for (const s of [1, -1]) {
      const root = new THREE.Group(); root.scale.x = s; rig.add(root);
      const mesh = new THREE.SkinnedMesh(g, m), bone = {}, axis = {};
      const list = J.bones.map(([name, up, at, ax]) => { const b = new THREE.Bone(); bone[name] = b; axis[name] = V(...ax); b.position.set(...at); if (up >= 0) b.position.sub(V(...J.bones[up][2])); return b; });
      J.bones.forEach(([, up], i) => (up >= 0 ? list[up] : mesh).add(list[i])); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.frustumCulled = false; root.add(mesh);
      sides.push({ s, root, bone, axis, elbow, now: null });
    }
    torch = new THREE.Mesh(shape(J.torch), m); torch.frustumCulled = false; sides[0].bone.hand.add(torch);
    torch.quaternion.setFromUnitVectors(FAR, bar); torch.position.copy(GRIP.at);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.0195, 20), new THREE.MeshBasicMaterial({ color: 0xfff3d0 })); lens.name = 'lens'; lens.position.z = -0.1285; lens.rotation.y = Math.PI; torch.add(lens);
    lens.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z = gl_Position.w * (-0.975 + 0.02 * gl_Position.z / gl_Position.w);'); };
    rig.visible = true;
  }).catch(e => console.warn('The hands did not load:', e.message));

  // ---- Bones -------------------------------------------------------------------------------
  const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'], BEND = [0, 1.25, 1.60, 0.95], THUMB = [0, 0.45, 0.75, 0.85];
  const a = V(0, 0, 0), b = V(0, 0, 0), x = V(0, 0, 0), y = V(0, 0, 0), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q = new THREE.Quaternion();
  function set(H, P) {
    H.bone.hand.position.copy(P.p); H.bone.hand.quaternion.copy(P.q); H.bone.arm.position.copy(P.p);
    // the forearm points at the elbow and turns half as far as the hand does
    const frame = (m, back, up) => { a.copy(back).normalize(); x.crossVectors(up, a).normalize(); y.crossVectors(a, x); return m.makeBasis(x, y, a); };
    b.set(0, 1, 0); frame(M, H.elbow, b); M.transpose();
    b.set(0, 1, 0).applyQuaternion(P.q); b.y += 0.5; const back = V(0, 0, 0).subVectors(P.e, P.p); frame(M2, back, b); H.bone.arm.quaternion.setFromRotationMatrix(M2.multiply(M));
    FINGERS.forEach((f, i) => { for (const k of [1, 2, 3]) H.bone[f + k].quaternion.setFromAxisAngle(H.axis[f + k], P.c[i] * (i ? BEND : THUMB)[k]); });
  }
  const copy = P => ({ p: P.p.clone(), q: P.q.clone(), e: P.e.clone(), c: [...P.c] });
  const to = (P, Q, t) => { if (t <= 0) return P; P.p.lerp(Q.p, t); P.q.slerp(Q.q, t); P.e.lerp(Q.e, t); P.c = P.c.map((v, i) => mix(v, Q.c[i], t)); return P; };
  const shift = (P, dx, dy, dz, k = 0.55) => { P.p.x += dx; P.p.y += dy; P.p.z += dz; P.e.x += dx * k; P.e.y += dy * k; P.e.z += dz * k; return P; };
  const local = V(0, 0, 0), see = (cam, at, s) => { local.set(...at).applyMatrix4(cam.matrixWorldInverse); local.x *= s; return local; };

  let run = 0, guard = 0, lag = [0, 0], last = null, click = 0, lit0 = true, carry = 0;
  // Returns where the torch shines from, or null while the hands are not there yet.
  function draw(p, cam, dt) {
    if (!sides.length) return null;
    rig.position.copy(cam.position); rig.quaternion.copy(cam.quaternion);
    const go = (v, w, r) => v + (w - v) * (1 - Math.exp(-dt * r)), t = p.t, R = p.reach, yaw = p.camera.yaw, pitch = p.camera.pitch;
    run = go(run, p.running ? 1 : 0, 7); guard = go(guard, p.guard ? 1 : 0, p.guard ? 13 : 4); carry = go(carry, p.carry ? 1 : 0, 6);
    if (p.torch !== lit0) { lit0 = p.torch; click = 1; } click = Math.max(0, click - dt * 5);
    // the hands come a little later than the eyes
    if (last) { const wrap = v => Math.atan2(Math.sin(v), Math.cos(v)); lag[0] = clamp(go(lag[0] + wrap(yaw - last[0]) * 0.35, 0, 9), -0.09, 0.09); lag[1] = clamp(go(lag[1] + (pitch - last[1]) * 0.3, 0, 9), -0.07, 0.07); } last = [yaw, pitch];
    const step = p.bob * 3.6, speed = Math.min(1, Math.hypot(p.vx, p.vz) / 2), fear = clamp((p.fear - 0.45) * 1.8, 0, 1);
    for (const H of sides) {
      const right = H.s > 0, P = copy(right ? POSES.torch : POSES.rest);
      const sw = Math.sin(step + (right ? 0 : Math.PI)), breath = Math.sin(t * (1.5 + fear) + (right ? 0.6 : 0)) * (0.004 + 0.004 * fear);
      shift(P, -lag[0] * H.s * 0.8 + Math.cos(step) * 0.006 * speed * H.s, breath + lag[1] * 0.7 - Math.abs(sw) * 0.010 * speed, 0);
      if (run > 0.01) { shift(P, -0.02 * run, (right ? 0.012 : 0.045) * run * sw + 0.02 * run, (right ? -0.03 : -0.075) * run * sw); if (!right) P.c = P.c.map(v => mix(v, 0.85, run)); }
      if (fear > 0) shift(P, Math.sin(t * 23) * 0.0022 * fear, Math.sin(t * 19 + 1) * 0.0026 * fear, 0); // the hands tremble
      if (right && click) P.c = P.c.map((v, i) => i ? v : v + 0.35 * Math.sin(click * Math.PI));
      if (!right) {
        if (carry > 0.01) to(P, POSES.hold, ease(clamp(carry, 0, 1)));
        if (p.raise) { const r = p.raise; to(P, POSES.raise, ease(clamp(Math.min(r.t / 0.16, (r.time - r.t) / 0.22), 0, 1))); }
        if (R) { // out to the thing, close the fingers, and back
          const at = see(cam, R.at, H.s), k = R.t / R.time, out = ease(clamp(k / 0.32, 0, 1)) * (1 - ease(clamp((k - 0.58) / 0.42, 0, 1))), Q = copy(POSES.reach); to(Q, POSES.close, R.push ? 0 : ease(clamp((k - 0.24) / 0.2, 0, 1)));
          const want = V(at.x, at.y, at.z); want.z += R.push ? 0.17 : 0.10; want.y += 0.02; const from = V(0.16, -0.16, 0.05), d = want.clone().sub(from), n = d.length(); if (n > 0.64) want.copy(from).addScaledVector(d, 0.64 / n);
          Q.e.addScaledVector(d.copy(want).sub(Q.p), 0.45); Q.p.copy(want); if (R.push) Q.c = [0.12, 0.08, 0.06, 0.08, 0.14]; to(P, Q, out);
        }
      }
      if (guard > 0.01) { const Q = copy(POSES.guard); shift(Q, Math.sin(t * 21 + H.s) * 0.004, Math.sin(t * 17) * 0.004 + (right ? -0.05 : 0), right ? 0.03 : 0); if (right) { Q.q.copy(POSES.torch.q); Q.c = CLOSED; } to(P, Q, guard); }
      set(H, P);
    }
    torch.children[0].material.color.set(p.torch && p.beam > 0.1 ? 0xfff3d0 : 0x20242a);
    rig.updateMatrixWorld(true); return torch.localToWorld(tip.set(0, 0, -0.13));
  }
  return { ready, draw, rig, sides };
}

// The happy end: light from the sky, and somebody becomes golden dust that rises into it.
// f.gold of a person: 0 nobody touches him, 1 his body is gone, 2 the last dust has gone up. s.heaven: { x, z, k } the light
import * as THREE from 'three';
const MANY = 2200, GOLD = 'vec3(1.0, 0.74, 0.26)';

// goes into the material of the child and his parents: the body goes away from the feet up, with a glowing edge
export const dust = high => ({ gone: { value: 0 }, foot: { value: 0 }, high: { value: high }, warm: { value: 0 } });
export const DUST = `if (gone > 0.0) { float e = clamp((vAt.y - foot) / high, 0.0, 1.0) * 0.72 + texture2D(noiseT, vSurf.xy * 3.7 + vAt.y * 0.4).g * 0.28 + 0.02 - gone * 1.03; if (e < 0.0) discard; goldEdge = smoothstep(0.10, 0.0, e) + 0.035 * smoothstep(0.0, 0.15, gone); }`;

export function createGold(world, U) {
  const clouds = new Map(), v = new THREE.Vector3(); let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const material = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, time: U.time, px: { value: 500 } },
    vertexShader: `attribute vec4 q; uniform float k; uniform float time; uniform float px; varying float a; varying float hot; void main() { float t = clamp((k - q.x) / 0.95, 0.0, 1.0), w = t * t; vec3 p = position; float r = 0.10 + 0.55 * t; p.y += w * (2.2 + 2.6 * q.y) + 0.10 * t; p.x += sin(time * 0.9 + q.z * 6.28 + p.y * 1.6) * r * t + 0.35 * t * (q.y - 0.5); p.z += cos(time * 0.8 + q.z * 6.28 + p.y * 1.4) * r * t;
      vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = max(1.5, px * q.w * (1.0 - 0.55 * t) / -m.z); a = step(q.x, k) * smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.62, 1.0, t)); hot = 0.55 + 0.45 * sin(time * 7.0 + q.z * 40.0); }`,
    fragmentShader: `varying float a; varying float hot; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, c = smoothstep(1.0, 0.0, d); if (a * c < 0.01) discard; gl_FragColor = vec4(mix(${GOLD}, vec3(1.0, 0.95, 0.72), pow(c, 3.0) * hot) * 1.25, a * min(1.0, c * 1.5)); }` });
  // the dust begins exactly on the body as it stands now
  function begin(who, high, foot) {
    const { mesh, root } = who, n = mesh.geometry.attributes.position.count, g = new THREE.BufferGeometry(), P = new Float32Array(MANY * 3), Q = new Float32Array(MANY * 4); root.updateMatrixWorld(true);
    for (let i = 0; i < MANY; i++) { mesh.getVertexPosition(Math.floor(R() * n), v).applyMatrix4(mesh.matrixWorld); v.x += (R() - 0.5) * 0.03; v.z += (R() - 0.5) * 0.03; v.toArray(P, i * 3); Q.set([Math.min(1, Math.max(0, (v.y - foot) / high) * 0.72 + R() * 0.26), R(), R(), 0.014 + 0.036 * R() * R()], i * 4); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 4)); const m = new THREE.Points(g, material()); m.frustumCulled = false; m.renderOrder = 8; world.add(m); clouds.set(who, m); return m;
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 30, 40, 1, true).translate(0, 15, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, time: U.time, noiseT: U.noiseT },
    vertexShader: 'varying vec3 n; varying vec3 e; varying vec2 q; void main() { q = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; e = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec3 n; varying vec3 e; varying vec2 q; uniform float k; uniform float time; uniform sampler2D noiseT; void main() { float side = pow(abs(dot(normalize(n.xz + 1e-4), normalize(e.xz + 1e-4))), 1.6), rays = 0.55 + 0.45 * texture2D(noiseT, vec2(q.x * 2.0, time * 0.012)).r + 0.35 * (texture2D(noiseT, vec2(q.x * 5.0 + 0.3, 0.4 - time * 0.02)).g - 0.4); gl_FragColor = vec4(vec3(1.0, 0.86, 0.56) * side * rays * k * smoothstep(0.0, 0.02, q.y) * 0.26, 1.0); }` })); beam.visible = false; beam.frustumCulled = false; beam.renderOrder = 7; world.add(beam);
  return {
    // who: a loaded person, f: his place in the scene, H: height of the picture in points
    draw(who, f, H) { const k = f && f.gold || 0; who.own.gone.value = Math.min(1, k); who.own.foot.value = f ? f.y : 0; let c = clouds.get(who); if (!k) { if (c) { world.remove(c); c.geometry.dispose(); c.material.dispose(); clouds.delete(who); } return; } if (!c) c = begin(who, who.own.high.value, f.y); c.material.uniforms.k.value = k; c.material.uniforms.px.value = H * 1.1; if (k >= 1) who.root.visible = false; },
    light(h) { beam.visible = !!h && h.k > 0; if (h) { beam.position.set(h.x, h.y || 0, h.z); beam.material.uniforms.k.value = h.k; } },
  };
}

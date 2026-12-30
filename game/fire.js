// Flames for the night of the fire: flat pictures that always turn to the player, drawn in one call.
// s.fires: [x, y, z, height, solid]. solid: how far away from its middle nobody can walk (0: nobody is stopped).
import * as THREE from 'three';
const MAX = 40, BODY = [[0, 0.1, 0.05, 0.9], [0.16, 0.5, 0, 1.0], [-0.16, 0.7, 0.04, 1.0], [0.05, 1.1, -0.08, 1.05], [-0.1, 1.45, 0.02, 0.8], [0.12, 1.6, 0, 0.75]]; // the burning man

export function createFire(world, U) {
  const g = new THREE.InstancedBufferGeometry(), at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); at.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', at);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: U.time, noiseT: U.noiseT },
    vertexShader: 'attribute vec4 at; varying vec2 q; varying float seed; void main() { q = position.xy + vec2(0.5, 0.0); seed = fract(at.x * 3.17 + at.z * 1.31 + at.y * 0.7); vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + r * position.x * at.w * 0.95 + vec3(0.0, position.y * at.w, 0.0), 1.0); }',
    fragmentShader: `varying vec2 q; varying float seed; uniform float time; uniform sampler2D noiseT; void main() {
      float t = time * 0.55 + seed * 7.0, a = texture2D(noiseT, vec2(q.x * 0.35 + seed, q.y * 0.32 - t)).g, b = texture2D(noiseT, vec2(q.x * 0.8 - seed, q.y * 0.7 - t * 1.7)).b, n = a * 0.65 + b * 0.35;
      float x = abs(q.x - 0.5 + (n - 0.5) * 0.55 * q.y) * 2.0, w = pow(1.0 - q.y, 0.75) * smoothstep(-0.12, 0.16, q.y), k = smoothstep(w, w * 0.25, x + (n - 0.42) * 0.7) * smoothstep(0.0, 0.05, q.y) * smoothstep(1.0, 0.7, q.y);
      vec3 c = mix(vec3(0.75, 0.10, 0.01), vec3(1.0, 0.48, 0.08), smoothstep(0.1, 0.6, k)); c = mix(c, vec3(1.0, 0.86, 0.50), smoothstep(0.62, 1.0, k) * (1.0 - q.y * 0.7)); gl_FragColor = vec4(c * k * 1.15, 1.0); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7; mesh.visible = false; world.add(mesh);
  // the far ones first is not needed: light is only added
  function draw(list, man, cam, t) {
    let n = 0; const put = (x, y, z, h) => { if (n < MAX) at.setXYZW(n++, x, y, z, h); }; if (man) for (const [a, b, c, h] of BODY) { const s = Math.sin(man.turn), k = Math.cos(man.turn); put(man.x + a * k + c * s, man.y + b, man.z - a * s + c * k, h * (0.9 + 0.15 * Math.sin(t * 7 + b * 9)) * man.burn); }
    for (const [x, y, z, h] of list || []) { put(x, y, z, h * (0.94 + 0.08 * Math.sin(t * 5 + x * 7))); if (h > 0.8) { put(x + 0.21 * h, y, z + 0.12, h * 0.66); put(x - 0.22 * h, y, z - 0.10, h * 0.58); } }
    mesh.visible = n > 0; g.instanceCount = n; at.needsUpdate = true; return n > 0;
  }
  return { draw };
}

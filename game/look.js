// How everything looks: one material for the villa, the child and the figure. It adds torn paper, water marks,
// smoke, ash and dust, the light of each room, and the moonlight that falls through the windows.
import { DUST } from './gold.js';
import * as THREE from 'three';
import { METRES, ROUGH } from './kit.js';
import { ROOMS, MOON, HOLE, WINDOWS, BURNS, LAMPS } from './villa.js';
import { marks } from './marks.js';

const v3 = a => new THREE.Vector3(...a), list = (a, f = 1) => a.map(v => (v * f).toFixed(4)).join(', ');
const NR = ROOMS.length, NW = WINDOWS.length, NL = LAMPS.length;

function noisePicture() { // three kinds of soft noise that repeat, in one small picture
  const S = 256, o = new Uint8Array(S * S * 4); let q = 7; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
  [[3, 5], [4, 5], [16, 4], [32, 3]].forEach(([f0, oct], ch) => {
    const h = new Float32Array(S * S); let sum = 0;
    for (let k = 0, f = f0, a = 1; k < oct; k++, f *= 2, a *= 0.52) { const g = Array.from({ length: f * f }, R); sum += a; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x * f / S, Y = y * f / S, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const G = (a, b) => g[(b % f) * f + a % f]; h[y * S + x] += a * ((G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v); } }
    for (let i = 0; i < S * S; i++) o[i * 4 + ch] = Math.max(0, Math.min(255, ((h[i] / sum - 0.5) * 1.9 + 0.5) * 255));
  });
  const t = new THREE.DataTexture(o, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export function createLook(files) {
  const blank = v => { const t = new THREE.DataArrayTexture(new Uint8Array(4 * 14).map((_, i) => v[i % 4]), 1, 1, 14); t.needsUpdate = true; return t; };
  const U = {
    surfC: { value: blank([173, 173, 173, 255]) }, surfN: { value: blank([128, 128, 255, 255]) }, noiseT: { value: noisePicture() }, time: { value: 0 }, bright: { value: 1 },
    lampAt: { value: LAMPS.map(l => v3(l.at)) }, lampC: { value: LAMPS.map(() => new THREE.Vector3()) }, moon: { value: v3([0.52, 0.66, 0.95]) }, flash: { value: 0 }, stage: { value: 0 }, decalT: { value: marks() }, handC: { value: null }, handN: { value: null }, beamOn: { value: 0 }, eye: { value: v3([0, 0, 0]) },
  };
  const strip = async name => { const im = await createImageBitmap(await files(name)), S = im.width, n = im.height / S, c = document.createElement('canvas'); c.width = S; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); im.close(); return { data: new Uint8Array(x.getImageData(0, 0, S, S * n).data.buffer), S, n }; };
  const ready = Promise.all([['surfC', 'surfaces-c.webp'], ['surfN', 'surfaces-n.webp']].map(async ([k, f]) => {
    const s = await strip(f), t = new THREE.DataArrayTexture(s.data, s.S, s.S, s.n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 6; if (k === 'surfC') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; U[k].value.dispose(); U[k].value = t;
  }));

  const ROOMBOX = `const vec3 RA[${NR}] = vec3[${NR}](${ROOMS.map(r => `vec3(${list(r.a)})`)}); const vec3 RB[${NR}] = vec3[${NR}](${ROOMS.map(r => `vec3(${list(r.b)})`)}); const vec4 RF[${NR}] = vec4[${NR}](${ROOMS.map(r => `vec4(${list(r.fill)})`)});`;
  const COMMON = `
    varying vec3 vSurf; varying vec3 vAt; varying vec4 vWear; uniform mediump sampler2DArray surfC; uniform mediump sampler2DArray surfN; uniform sampler2D noiseT;
    uniform vec3 lampAt[${NL}]; uniform vec3 lampC[${NL}]; uniform vec3 moon; uniform float flash; uniform float bright; uniform float time; uniform float stage; uniform sampler2D decalT; uniform sampler2D handC; uniform sampler2D handN; uniform float beamOn; uniform vec3 eye; int here;
    ${ROOMBOX}
    const float METRES[14] = float[14](${list(METRES)}); const float ROUGH[14] = float[14](${list(ROUGH)});
    const vec3 BELOW[14] = vec3[14](${Array.from({ length: 14 }, (_, i) => `vec3(${{ 3: '0.42, 0.37, 0.29', 4: '0.27, 0.20, 0.17', 11: '0.27, 0.19, 0.11', 1: '0.13, 0.085, 0.05', 10: '0.13, 0.12, 0.11', 6: '0.11, 0.10, 0.09' }[i] || '0.3, 0.3, 0.3'})`)});
    const vec3 MOON = vec3(${list(MOON.toArray())}); const vec4 HOLE = vec4(${list(HOLE)}); const vec4 BURN[${BURNS.length}] = vec4[${BURNS.length}](${BURNS.map(b => `vec4(${list(b)})`)});
    const vec4 WIN[${NW}] = vec4[${NW}](${WINDOWS.map(w => `vec4(${list(w.at)}, ${w.room.toFixed(1)})`)}); const vec4 WSIZE[${NW}] = vec4[${NW}](${WINDOWS.map(w => `vec4(${w.w.toFixed(3)}, ${w.h.toFixed(3)}, ${w.k.toFixed(1)}, ${(w.broken || 0).toFixed(1)})`)});
    const int LROOM[${NL}] = int[${NL}](${LAMPS.map(l => l.room)});
    float soot, dull, wetUp; vec3 surfUv; float belowMix; vec3 belowUv; vec3 faceN; float hidden;
    bool inBox(vec3 p, vec3 a, vec3 b) { return all(greaterThan(p, a)) && all(lessThan(p, b)); }
    int roomOf(vec3 p) { for (int i = 0; i < ${NR}; i++) if (inBox(p, RA[i] - 0.12, RB[i] + 0.12)) return i; return -1; }
    float corner(vec3 p, vec3 a, vec3 b) { vec3 d = max(min(p - a, b - p), 0.0); vec3 k = 1.0 - exp(-d * 3.2); float lo = min(k.x, min(k.y, k.z)); return 0.34 + 0.66 * (k.x * k.y * k.z) / max(lo, 0.02); }
    float band(float x, float w, float s) { return smoothstep(-s, s, w - abs(x)); }
    // light of the moon at a place: through which window, and past which bar?
    float moonlight(vec3 p, int room) {
      if (stage > 0.5) return 0.0; if (room < 0) { vec2 g = p.xz - MOON.xz / MOON.y * p.y; float a = abs(texture2D(noiseT, g * 0.045).r - 0.5), b = abs(texture2D(noiseT, g * 0.13 + 0.4).r - 0.5); return 0.30 + 0.70 * smoothstep(0.0, 0.05, a) * smoothstep(0.0, 0.07, b); } float sum = 0.0;
      for (int i = 0; i < ${NW}; i++) if (int(WIN[i].w) == room) { bool side = WSIZE[i].z < 1.0; float s = side ? (WIN[i].x - p.x) / MOON.x : (WIN[i].z - p.z) / MOON.z; if (s < 0.0) continue; vec3 q = p + MOON * s - WIN[i].xyz; float u = side ? q.z : q.x, v = q.y, e = 0.012 + s * 0.010;
        float m = band(u, WSIZE[i].x - 0.05, e) * band(v, WSIZE[i].y - 0.05, e); if (WSIZE[i].w < 0.5) m *= (1.0 - band(u, 0.022, e)) * (1.0 - band(abs(v) - 0.25 * WSIZE[i].y, 0.018 + 0.25 * WSIZE[i].y, e) * 0.0) * (1.0 - band(v, 0.022, e)) * (1.0 - band(abs(v) - 0.5 * WSIZE[i].y, 0.022, e)); else m *= (1.0 - band(v + 0.55 + u * 0.12, 0.10, e)) * (1.0 - band(v + 0.02 - u * 0.17, 0.10, e)) * (1.0 - band(v - 0.62 + u * 0.07, 0.10, e)); sum += m * 0.85; }
      if (room == 3) { float s = (HOLE.y - p.y) / MOON.y; vec2 q = p.xz + MOON.xz * s - HOLE.xz; float n = texture2D(noiseT, (p.xz + MOON.xz * s) * 0.21).g; float beams = 1.0 - band(q.x + 0.27, 0.07, 0.03) * step(q.y, -0.3); sum += smoothstep(0.06, -0.06, length(q) / HOLE.w - (1.0 + (n - 0.5) * 0.7)) * beams; }
      return sum;
    }`;

  // kind: '' for the villa and the child, 'flesh' for the skin and white cloth of the nun, which have their own two pictures, 'robe' for her black cloth
  function lit(options = {}, kind = '', own = {}) {
    const JAW = 'vec3(0.0, 2.075, 0.075)'; const flesh = kind === 'flesh', robe = kind === 'robe', queen = kind === 'queen', figure = flesh || robe || queen, front = { value: kind === 'hand' ? 1 : 0 }, m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0, ...options });
    m.userData.front = front; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, own, { front }); if (own.char) s.uniforms.burntK = own.char;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 surf; ${figure ? '' : 'attribute vec4 wear;'} uniform float front; varying vec3 vSurf; varying vec3 vAt; varying vec4 vWear; uniform float time; ${queen ? 'attribute vec2 soft; varying vec2 vSoft; varying vec3 vRest; uniform vec3 wind; uniform float ground; uniform float mode; uniform float open;' : robe ? 'uniform vec3 wind; uniform float ground;' : flesh ? 'varying vec3 vHead;' : ''}`)
        .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n${flesh ? 'vHead = position;' : ''}${robe || queen ? 'if (ground > -50.0) transformed.y = max(transformed.y, ground + 0.015 + 0.02 * sin(position.x * 23.0) * sin(position.z * 17.0));' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSurf = surf; vWear = ${figure ? 'vec4(0.0)' : 'wear'};
          ${queen ? `vSoft = soft; vRest = position; float low = soft.x * soft.x; if (mode > 0.5 && mode < 4.5) { transformed += wind * low * 0.8; transformed.x += low * 0.030 * sin(time * 1.3 + position.y * 5.0 + position.x * 4.0); transformed.z += low * 0.034 * sin(time * 1.05 + position.x * 7.0 + 1.0); }
            if (mode < 0.5 && open > 0.0) { vec3 h = position - ${JAW}; float k = smoothstep(0.0, -0.012, h.y + 0.10 * h.z) * smoothstep(0.075, 0.045, abs(h.x)) * smoothstep(-0.03, 0.03, h.z) * smoothstep(-0.13, -0.08, h.y), a = open * 0.30 * k; transformed.yz = ${JAW}.yz + vec2(0.0, -0.02) + mat2(cos(a), sin(a), -sin(a), cos(a)) * (h.yz + vec2(0.0, 0.02)); }` : robe ? 'float low = (1.0 - surf.x) * (1.0 - surf.x); transformed += wind * low; transformed.x += low * 0.045 * sin(time * 1.3 + position.y * 5.0 + position.x * 4.0); transformed.z += low * 0.055 * sin(time * 1.05 + position.x * 7.0 + 1.0);' : ''}`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz; if (front > 0.5) gl_Position.z = gl_Position.w * (-0.975 + 0.02 * gl_Position.z / gl_Position.w);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}\n${figure ? `${robe ? '' : 'uniform sampler2D figC; uniform sampler2D figN;'} ${queen ? 'uniform vec3 skin; uniform float mode; uniform float burntK; uniform float torn; uniform float crack; uniform float open; uniform float seen; varying vec2 vSoft; varying vec3 vRest; float hot = 0.0; float self = 0.0; float cut = 1.0;' : ''} uniform float reveal; uniform float ember; ${queen ? '' : robe ? 'uniform float torn; float cut;' : 'uniform vec3 skin; uniform float rot; uniform float veil; uniform float vein; uniform float burnt; uniform float maw; float hot = 0.0; float coal = 0.0; varying vec3 vHead; float cut = 1.0;'}` : ''}${kind === 'child' ? 'uniform float gone; uniform float foot; uniform float high; uniform float warm; float goldEdge = 0.0;' : ''}`)
        .replace('#include <color_fragment>', `
          faceN = normalize(cross(dFdx(vAt), dFdy(vAt))); vec3 sN = inverseTransformDirection(normalize(vNormal), viewMatrix), aN = abs(sN); vec2 q2 = aN.y > 0.7 ? vAt.xz : aN.x > aN.z ? vAt.zy : vAt.xy; soot = 0.0; belowMix = 0.0; hidden = 1.0; ${kind === 'child' ? DUST : ''}
          vec4 nA = texture2D(noiseT, q2 * 0.115 + 0.13), nB = texture2D(noiseT, q2 * 0.47 + 0.37);
          here = stage > 0.5 ? -1 : roomOf(vAt); ${kind === 'decal' ? 'diffuseColor = vec4(vColor.rgb, texture2D(decalT, vSurf.xy).a * vSurf.z); dull = 0.96;' : kind === 'hand' ? 'diffuseColor.rgb *= texture2D(handC, vSurf.xy).rgb; dull = 0.85;' : flesh ? `diffuseColor.rgb = pow(texture2D(figC, vSurf.xy).rgb, vec3(1.22)) * skin * vec3(0.40, 0.415, 0.44); vec3 relief = texture2D(figN, vSurf.xy).xyz; dull = mix(0.78, 0.30, relief.z); hidden = 1.0;
          if (vein + burnt > 0.0) { // black veins under the skin, then coal that eats the skin away, with fire in its cracks
            vec2 P = vHead.xy + vHead.z * vec2(0.7, 0.4); float big = texture2D(noiseT, P * 1.7 + 0.1).r, a = min(abs(texture2D(noiseT, P * 3.6).g - 0.5), 1.4 * abs(texture2D(noiseT, P * 7.9 + 0.3).r - 0.5));
            float line = smoothstep(0.075, 0.020, a) * smoothstep(0.42 - 0.35 * vein, 0.60 - 0.35 * vein, big + 0.25 * texture2D(noiseT, P * 5.0).b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.010, 0.004, 0.009), line * vein * 0.9);
            float c = texture2D(noiseT, P * 2.1 + 0.4).g * 0.6 + texture2D(noiseT, P * 8.3).b * 0.4, T = mix(0.30, 0.66, burnt), k = burnt > 0.0 ? smoothstep(T + 0.02, T - 0.03, c) : 0.0, edge = burnt > 0.0 ? smoothstep(0.07, 0.01, abs(c - T - 0.02)) : 0.0;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0105, 0.0065, 0.0045), edge * 0.85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0050, 0.0042, 0.0040) * (0.6 + 1.2 * texture2D(noiseT, P * 19.0).a), k); dull = mix(dull, 0.95, k); coal = max(k, edge * 0.6);
            hot = k * smoothstep(0.030, 0.002, abs(texture2D(noiseT, P * 5.3 + 0.2).r - 0.5)) * burnt * (0.65 + 0.35 * sin(time * 2.1 + P.y * 40.0));
            vec3 m = (vHead - vec3(0.0, 2.205, 0.034)) / 1.10; float fl = texture2D(noiseT, vec2(m.x * 9.0, m.y * 4.0 - time * 0.30)).g * 0.6 + texture2D(noiseT, vec2(m.x * 23.0, m.y * 11.0 - time * 0.55)).r * 0.4; hot += maw * smoothstep(0.062, 0.030, m.z) * smoothstep(0.024, 0.002, abs(m.x)) * smoothstep(0.075, 0.03, abs(m.y + 0.09)) * 0.50 * pow(smoothstep(0.46, 0.80, fl), 2.0);
          }
          if (rot > 0.0) { // black water that soaks through the cloth from the eyes and the mouth, more in every chapter
            vec3 h = (vHead - vec3(0.0, 2.205, 0.034)) / 1.10; float nA = texture2D(noiseT, h.xy * 3.0).g, nB = texture2D(noiseT, h.xy * 11.0).b, side = sign(h.x), ex = abs(h.x) - 0.030, dm = length(vec2(h.x, (h.y + 0.090) * 0.62)), de = length(vec2(ex, h.y)), run = ex + (texture2D(noiseT, vec2(h.y * 0.9, 0.31 + side * 0.17)).r - 0.5) * 0.05, w = 0.004 + 0.005 * rot;
            float tear = max(max(smoothstep(w, w * 0.3, abs(run)), smoothstep(w, w * 0.3, abs(run - 0.013 - 0.01 * nA))), smoothstep(w, w * 0.3, abs(run + 0.012))) * smoothstep(0.004, -0.004, h.y) * smoothstep(-0.05 - 0.36 * rot, -0.02 - 0.24 * rot, h.y) * smoothstep(-0.02, 0.02, h.z);
            float soak = max(smoothstep(0.030 + 0.020 * rot, 0.012, de + (nA - 0.5) * 0.03), smoothstep(0.036 + 0.034 * rot, 0.016, dm + (nA - 0.5) * 0.05)) * smoothstep(0.0, 0.03, h.z), wet = max(tear, soak) * min(1.0, 0.35 + rot);
            diffuseColor.rgb *= 1.0 - 0.52 * rot * smoothstep(0.38, 0.62, nA * 0.6 + nB * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0035, 0.0028, 0.0032), wet * 0.96); dull = mix(dull, 0.70, wet);
            cut = 1.0; if (veil > 0.0) { cut = nA * 0.6 + nB * 0.4 + 6.0 * min(dm * 0.9, de + 0.015) - veil; if (cut < 0.0) discard; diffuseColor.rgb *= smoothstep(-0.02, 0.07, cut); }
          }` : queen ? `
          vec4 tc = texture2D(figC, vSurf.xy); bool cloth = mode > 0.5 && mode < 4.5; if (cloth) tc = vec4(1.0); vec3 relief = texture2D(figN, vSurf.xy).xyz; diffuseColor.rgb = tc.rgb * skin * (0.25 + 0.75 * vSoft.y) * 0.62; dull = 1.0 - 0.80 * relief.z; hidden = 1.0;
          vec2 P = vRest.xy * vec2(1.0, 0.8) + vRest.z * vec2(0.8, 0.35); float n0 = texture2D(noiseT, P * 0.9 + 0.1).g, n1 = texture2D(noiseT, P * 3.1).b, n2 = texture2D(noiseT, P * 9.0 + 0.3).r, n = n0 * 0.45 + n1 * 0.33 + n2 * 0.22;
          if (seen < 0.99) { float d = n1 * 0.5 + n2 * 0.5 - mix(0.80, 0.18, seen); if (d > 0.0) discard; hot += smoothstep(-0.05, 0.0, d) * 1.4; } // she burns away into nothing, or out of it
          if (mode < 0.5) { // skin: soot, then coal with fire in its cracks
            float T = 0.30 + 0.30 * burntK, k = smoothstep(T + 0.05, T - 0.05, n); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.16, 0.13, 0.12) + 0.002, k * 0.88); dull = mix(dull, 0.9, k * 0.7); diffuseColor.rgb *= 1.0 - 0.45 * burntK * smoothstep(0.40, 0.62, n1);
            hot += crack * k * smoothstep(0.028, 0.003, abs(texture2D(noiseT, P * 4.7 + 0.2).r - 0.5)) * (0.65 + 0.35 * sin(time * 2.1 + P.y * 40.0));
          } else if (mode < 2.5) { // cloth: burnt from below and from the ends of the sleeves, with holes
            float low = max(vSoft.x, smoothstep(1.9, 0.0, vRest.y) * 0.75), c = burntK * 0.62 + 0.52 * low - n, k = smoothstep(0.0, 0.16, c); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0060, 0.0052, 0.0050) * (0.5 + 1.3 * n2) + diffuseColor.rgb * 0.06, k); dull = mix(dull, 0.95, k); if (mode > 1.5) { diffuseColor.rgb *= mix(vec3(0.40, 0.37, 0.35), vec3(1.0), smoothstep(0.28, 0.72, n0 * 0.3 + n1 * 0.3 + n2 * 0.4)); diffuseColor.rgb *= 0.75 + 0.5 * texture2D(noiseT, P * 31.0).a; } else diffuseColor.rgb *= 0.7 + 0.6 * texture2D(noiseT, P * 27.0).a; float ashy = k * smoothstep(0.52, 0.80, n1 * 0.45 + n2 * 0.3 + texture2D(noiseT, P * 23.0).a * 0.25); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.030, 0.028, 0.027), ashy * 0.5);
            cut = 1.02 - torn * (0.22 + 0.85 * low) - (n * 0.75 + texture2D(noiseT, P * 2.0 + 0.6).r * 0.25); if (cut < 0.0) discard;
            hot += (ember - 0.4) * (0.9 * smoothstep(0.022, 0.0, cut) + 0.55 * smoothstep(0.022, 0.004, abs(c - 0.015)) * smoothstep(0.50, 0.66, texture2D(noiseT, P * 1.7 + time * 0.012).g)) * (0.7 + 0.3 * sin(time * 2.6 + vRest.y * 14.0 + n1 * 9.0));
          } else if (mode < 3.5) { // hair: the ends are burnt
            float c = burntK * 0.35 + 0.85 * vSoft.x - n * 0.9 + 0.10, k = smoothstep(0.0, 0.30, c); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0075, 0.006, 0.0055), k); cut = 0.92 - 0.55 * vSoft.x * (0.5 + torn) - n * 0.6; if (cut < 0.0) discard; hot += (ember - 0.4) * 0.5 * smoothstep(0.03, 0.0, cut); dull = 0.62;
          } else if (mode < 4.5) { // crown, beads: burnt iron. Dark red stones, slivers of mirror
            diffuseColor.rgb = vSurf.x < 1.0 ? vec3(0.014, 0.0125, 0.0125) * (0.5 + n2) : vSurf.x < 2.0 ? vec3(0.030, 0.001, 0.002) : vec3(0.016, 0.020, 0.023); dull = vSurf.x < 1.0 ? 0.42 + 0.3 * n1 : 0.12; if (vSurf.x > 1.0) self = vSurf.x < 2.0 ? 0.5 : 0.3 + 5.0 * smoothstep(0.52, 0.60, texture2D(noiseT, vAt.xy * 0.7 + cameraPosition.xz * 0.3).g);
          } else { diffuseColor.rgb = tc.rgb * 0.4; self = 0.0; dull = 0.15; }
          float maw = mode < 0.5 ? smoothstep(0.25, 0.8, open) : 0.0;` : robe ? `vec2 at2 = vSurf.yz; cut = vSurf.x / torn + texture2D(noiseT, at2 * vec2(1.3, 0.50)).g * 0.6 + texture2D(noiseT, at2 * vec2(4.1, 1.6)).b * 0.4 - 0.62; if (cut < 0.0) discard; diffuseColor.rgb = mix(vec3(0.0055, 0.0055, 0.0068), vec3(0.016, 0.0145, 0.013), smoothstep(0.42, 0.80, texture2D(noiseT, at2 * 0.9).r + 0.30 * (1.0 - vSurf.x) * (1.0 - vSurf.x))) * (0.7 + 0.6 * texture2D(noiseT, at2 * 14.0).a); dull = 0.93;` : `
          int L = int(vSurf.z + 0.5); surfUv = vec3(vSurf.xy / METRES[L], float(L)); vec3 tex = texture(surfC, surfUv).rgb; if (L != 12) tex *= 2.38; diffuseColor.rgb = vColor.rgb * tex; dull = ROUGH[L];
          float n = nA.r * 0.55 + nB.g * 0.33 + texture2D(noiseT, q2 * 1.9).b * 0.12, burn = vWear.z; vec3 dd = vAt; for (int i = 0; i < ${BURNS.length}; i++) burn = max(burn, 0.95 * (1.0 - length(vAt - BURN[i].xyz) / BURN[i].w) * step(stage, 0.5));
          if (vWear.w > 1.5) { float r = length(vAt.xz - HOLE.xz) / HOLE.w - (1.0 + (texture2D(noiseT, vAt.xz * 0.21).g - 0.5) * 0.7); if (r < 0.0) discard; n += 0.5 * smoothstep(0.35, 0.0, r); } else if (vWear.w > 0.0) { float h = nB.r * 0.55 + texture2D(noiseT, q2 * 1.1 + 0.2).g * 0.45; if (h > 1.12 - vWear.w * 0.72) discard; }
          if (vWear.y > 0.0) { float t = n - (1.0 - vWear.y) * 1.25; belowMix = smoothstep(0.0, 0.012, t); int B = int(vWear.x + 0.5); belowUv = vec3(vSurf.xy / METRES[B], vWear.x); vec3 low = texture(surfC, belowUv).rgb * 2.38 * BELOW[B] * mix(0.42, 1.0, smoothstep(0.0, 0.07, t));
            diffuseColor.rgb *= 1.0 + 0.45 * smoothstep(-0.035, 0.0, t) * (1.0 - burn); diffuseColor.rgb = mix(diffuseColor.rgb, low, belowMix); dull = mix(dull, ROUGH[B], belowMix); }
          diffuseColor.rgb *= mix(vec3(0.62, 0.58, 0.52), vec3(1.08), smoothstep(0.15, 0.75, nA.g));
          if (${kind === 'child' ? 'false && ' : ''}here >= 0 && (L == 0 || L == 3 || L == 4)) { // water that ran down the walls, black mould in the corners, cracks
            float u = aN.x > aN.z ? vAt.z : vAt.x, top = RB[here].y - vAt.y, edge = 1.0 - corner(vAt, RA[here], RB[here]); bool wall = aN.y < 0.35;
            float run = wall ? texture2D(noiseT, vec2(u * 0.31, 0.2 + vAt.y * 0.016)).b * 0.6 + texture2D(noiseT, vec2(u * 1.25, vAt.y * 0.026)).g * 0.4 + 0.20 * exp(-top * 0.7) : nA.g * 0.62 + nB.r * 0.38;
            float damp = smoothstep(0.50, 0.70, run); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.30, 0.29, 0.21), damp * 0.85);
            float mould = smoothstep(0.52, 0.74, nB.g * 0.55 + nA.b * 0.25 + edge * 0.55); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.015, 0.010), mould * 0.88); dull = mix(dull, 0.8, damp * 0.5);
            float line = abs(texture2D(noiseT, q2 * 0.21 + 0.6).r - 0.5), crack = (1.0 - smoothstep(0.0015, 0.0055, line)) * smoothstep(0.42, 0.6, nA.g); diffuseColor.rgb *= 1.0 - 0.88 * crack * (1.0 - belowMix); }
          if (burn > 0.0) { soot = smoothstep(0.22, 0.70, burn + (nB.r * 0.6 + nA.b * 0.4 - 0.5) * 0.75); vec3 black = diffuseColor.rgb * 0.13 + 0.005; diffuseColor.rgb = mix(diffuseColor.rgb, black, soot * 0.97); dull = mix(dull, 0.93, soot * (L == 6 ? 0.4 : 0.95)); }
          { float up = smoothstep(0.75, 0.97, sN.y) * step(0.02, vAt.y); float dust = ${kind === 'child' ? '0.15 * ' : ''}up * (0.10 + 0.30 * nB.r) * (L == 9 || L == 12 ? 0.35 : 0.8); vec3 grey = mix(vec3(0.26, 0.235, 0.20), vec3(0.13, 0.125, 0.12), soot); diffuseColor.rgb = mix(diffuseColor.rgb, grey, dust * mix(1.0, 1.5, soot)); dull = mix(dull, 1.0, dust); }`}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(dull, 0.05, 1.0);').replace('#include <metalnessmap_fragment>', `float metalnessFactor = ${figure || kind === 'decal' || kind === 'hand' ? '0.0' : '(L == 9 ? 0.35 : 0.0)'};`)
        .replace('#include <normal_fragment_maps>', `
          vec3 wN = inverseTransformDirection(normal, viewMatrix);
          { vec3 b = ${kind === 'decal' ? 'vec3(0.5, 0.5, 1.0)' : kind === 'hand' ? 'texture2D(handN, vSurf.xy).xyz' : flesh || queen ? 'texture2D(figN, vSurf.xy).xyz' : robe ? 'vec3(0.5, 0.5, 1.0)' : 'texture(surfN, surfUv).xyz; if (belowMix > 0.0) b = mix(b, texture(surfN, belowUv).xyz, belowMix)'}; b = b * 2.0 - 1.0; ${kind === 'decal' || kind === 'hand' ? '' : flesh || queen ? 'b.z = sqrt(max(0.02, 1.0 - dot(b.xy, b.xy)));' : robe ? '' : 'b.xy *= L == 0 ? 0.35 : L == 2 ? 0.5 : L == 8 ? 0.6 : 1.0;'} vec3 q0 = dFdx(vAt), q1 = dFdy(vAt); vec2 s0 = dFdx(vSurf.xy), s1 = dFdy(vSurf.xy);
            vec3 q1p = cross(q1, wN), q0p = cross(wN, q0), T = q1p * s0.x + q0p * s1.x, B2 = q1p * s0.y + q0p * s1.y; float d = max(dot(T, T), dot(B2, B2)), k = d == 0.0 ? 0.0 : inversesqrt(d);
            wN = normalize(T * (b.x * k) - B2 * (b.y * k) + wN * b.z); normal = normalize((viewMatrix * vec4(wN, 0.0)).xyz); }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 at = vAt + faceN * 0.05 * (dot(faceN, cameraPosition - vAt) > 0.0 ? 1.0 : -1.0); ${kind === 'hand' ? 'at = eye;' : ''} int room = stage > 0.5 ? -1 : roomOf(at); float ao = room < 0 ? 1.0 : corner(at, RA[room], RB[room]); vec3 eye = normalize(cameraPosition - vAt), add = vec3(0.0), shine = vec3(0.0); float gloss = 1.0 - dull, sharp = mix(6.0, 90.0, gloss * gloss);
            reflectedLight.indirectDiffuse *= ao * (room == 3 ? 1.9 : 1.0);
            for (int i = 0; i < ${NL}; i++) if (LROOM[i] == room) { vec3 l = lampAt[i] - vAt; float d = length(l); l /= d; float f = 1.0 / (0.5 + 0.30 * d * d); add += lampC[i] * f * (0.16 * ao + 0.95 * max(dot(wN, l), 0.0)); shine += lampC[i] * f * pow(max(dot(wN, normalize(l + eye)), 0.0), sharp); }
            float m = moonlight(at, room), lit = max(dot(wN, MOON), 0.0), glow = 1.0 + flash * 5.0; add += moon * glow * m * (room < 0 ? 0.62 : 1.55) * (lit + 0.03); shine += moon * glow * m * (room < 0 ? 0.3 : 1.8) * pow(max(dot(wN, normalize(MOON + eye)), 0.0), sharp);
            if (stage < 0.5 && room >= 0) { add += moon * ao * (0.035 + flash * 0.35) * (RF[room].w <= 0.0 ? 0.35 : room == 3 ? 2.0 : 0.8); if (RF[room].w > 0.0) { vec3 l = RF[room].xyz - vAt; float d2 = dot(l, l); add += moon * RF[room].w * (1.0 + flash * 4.0) * (0.35 + 0.65 * max(dot(wN, l / sqrt(d2 + 0.01)), 0.0)) / (0.9 + d2 * 0.32) * (0.6 + 0.4 * ao); } }
            if (stage < 0.5 && room < 0) add += moon * (0.045 + flash * 0.9 * (0.3 + 0.7 * max(wN.y * 0.4 + wN.z * 0.8, 0.0)));
            ${kind === 'hand' ? `{ vec3 look = normalize(vViewPosition), key = normalize(vec3(-0.25, 0.75, 0.55)); float side = dot(normal, key); add = add * 0.5 + vec3(0.035, 0.04, 0.05) + beamOn * vec3(1.0, 0.90, 0.74) * 0.8 * (0.10 + 0.55 * max(dot(normal, normalize(vec3(0.0, 0.35, -0.75))), 0.0) + 0.38 * smoothstep(-0.25, 1.0, side)); shine = vec3(0.0); reflectedLight.directDiffuse = reflectedLight.directSpecular = vec3(0.0); }` : `{ vec3 l = cameraPosition - vAt; float d2 = dot(l, l); add += vec3(1.0, 0.84, 0.62) * beamOn * 0.30 * (0.35 + 0.65 * max(dot(wN, l / sqrt(d2 + 0.01)), 0.0)) * (0.5 + 0.5 * ao) / (1.0 + d2 * 0.22); } // what the torch light throws back into the room`}
            ${figure || kind === 'child' ? 'float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0); add += moon * rim * ' + (flesh || queen ? '0.75' : '0.30') + ';' : ''}
            ${kind === 'child' ? 'totalEmissiveRadiance += vec3(1.0, 0.66, 0.18) * goldEdge * 1.6 + diffuseColor.rgb * vec3(1.0, 0.82, 0.6) * warm * (0.35 + 0.65 * max(dot(normalize(vViewPosition), normal), 0.0));' : ''}
            reflectedLight.directDiffuse += diffuseColor.rgb * add * ${figure ? 'hidden' : '1.0'}; reflectedLight.directSpecular += shine * gloss * gloss * 0.55 * ${figure ? 'hidden' : 'ao'}; ${queen ? 'reflectedLight.directSpecular *= mode > 3.5 ? 1.2 : 0.55; totalEmissiveRadiance += 2.6 * reveal * diffuseColor.rgb * pow(max(0.0, dot(normalize(vViewPosition), normal)), 1.5) + diffuseColor.rgb * self; totalEmissiveRadiance += vec3(1.0, 0.20, 0.025) * max(hot, 0.0) * 1.15; if (mode > 4.5) totalEmissiveRadiance += pow(texture2D(figN, vSurf.xy).rgb, vec3(1.6)) * (0.55 + 0.7 * burntK) * (0.85 + 0.15 * sin(time * 7.0));' : flesh ? 'reflectedLight.directSpecular *= 0.45 * (1.0 - 0.92 * coal); reflectedLight.directDiffuse *= 1.0 - 0.45 * coal; reflectedLight.directDiffuse *= hidden; reflectedLight.indirectDiffuse *= hidden; totalEmissiveRadiance += 3.4 * reveal * diffuseColor.rgb * pow(max(0.0, dot(normalize(vViewPosition), normal)), 1.5); totalEmissiveRadiance += vec3(1.0, 0.17, 0.02) * hot * 1.25; if (ember > 0.5 && veil > 0.0) totalEmissiveRadiance += vec3(1.0, 0.24, 0.035) * smoothstep(0.045, 0.0, cut) * (ember - 0.5) * 1.3 * (0.7 + 0.3 * sin(time * 2.9 + vHead.y * 60.0)); if (ember > 0.5) { float n0 = texture2D(noiseT, vSurf.xy * 3.1).g, n1 = texture2D(noiseT, vSurf.xy * 7.3 + 0.37).b, line = smoothstep(0.016, 0.0, abs(n0 * 0.6 + n1 * 0.4 - 0.5)) * smoothstep(0.50, 0.66, texture2D(noiseT, vSurf.xy * 1.3 + 0.2).r) * relief.z, beat = 0.6 + 0.4 * sin(time * 2.3 + n1 * 9.0); totalEmissiveRadiance += vec3(0.85, 0.13, 0.02) * line * beat * (ember - 0.5) * 0.8; }' : robe ? 'float sheen = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5); reflectedLight.directDiffuse *= 1.0 + 2.2 * sheen; reflectedLight.directSpecular *= 0.3; totalEmissiveRadiance += 0.8 * reveal * diffuseColor.rgb; if (ember > 0.5) totalEmissiveRadiance += vec3(1.0, 0.26, 0.04) * smoothstep(0.05, 0.0, cut) * (ember - 0.5) * 1.1 * (0.7 + 0.3 * sin(time * 2.6 + vSurf.y * 14.0));' : ''} }`)
        .replace('#include <opaque_fragment>', 'outgoingLight *= bright;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'villa' + kind + (kind === 'child' ? 'skin' : ''); return m;
  }
  return { U, ready, lit };
}

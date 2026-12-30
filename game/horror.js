// How the ghost looks in each chapter, and the weak light in her eye holes that can be seen from far away.
import * as THREE from 'three';

// ember: burning edges of her clothes, mouth: how far it hangs open, tall: her size, eyes: the light in her eye holes
export const LOOKS = { 1: { ember: 0, mouth: 0, tall: 0.94, eyes: 0 }, 2: { ember: 1, mouth: 0.4, tall: 1, eyes: 1 }, 3: { ember: 1.1, mouth: 0.42, tall: 1.02, eyes: 1.1 }, 4: { ember: 1.2, mouth: 0.45, tall: 1.03, eyes: 1.2 }, 5: { ember: 1.35, mouth: 0.48, tall: 1.05, eyes: 1.35 }, 6: { ember: 1.5, mouth: 0.52, tall: 1.07, eyes: 1.6 }, 7: { ember: 1.6, mouth: 0.55, tall: 1.08, eyes: 1.8 }, 8: { ember: 1.7, mouth: 0.58, tall: 1.09, eyes: 2 } };

export function createHorror(bone) {
  const picture = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.22, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const glow = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: picture }), eyes = [-1, 1].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.034), glow); m.position.set(k * 0.033, 0.095, 0.074); m.renderOrder = 6; bone.head.add(m); return m; }); let now = -1;
  return {
    set(n) { if (n === now) return; now = n; eyes[0].visible = LOOKS[n].eyes > 0; eyes[1].visible = eyes[0].visible; glow.color.set(n > 5 ? '#ff4a12' : n > 3 ? '#e0380c' : '#c2340c'); for (const e of eyes) e.scale.setScalar(n > 5 ? 0.55 : 1); /* at the end only two burning points */ },
    draw(t) { glow.opacity = Math.min(1, LOOKS[now].eyes * 0.5) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.1)); },
  };
}

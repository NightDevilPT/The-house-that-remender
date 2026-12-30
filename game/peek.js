// While he is away he sometimes looks round the edge of an open door, from chapter 3 on: only his face and one hand on the frame.
// He does nothing. As soon as the player sees him, or comes near, he slides back behind the wall.
import { tune } from './config.js';

export function createPeek({ g, doors, sees, clear }) {
  let p = null, wait = 6;
  const point = (q, across, along, y) => q.flat ? { x: q.at + across, y, z: q.u + along } : { x: q.u + along, y, z: q.at + across };
  function find() { // an open door, some steps away, that the player does not look at just now
    const s = g.s, l = [];
    for (const d of doors) {
      if (d.lock || d.k < 0.8 || d.goal < 0.8 || d.id.startsWith('main') || Math.abs(d.box[4] - s.y) > 1) continue; const flat = d.box[2] - d.box[0] < d.box[3] - d.box[1], q = { flat, at: flat ? (d.box[0] + d.box[2]) / 2 : (d.box[1] + d.box[3]) / 2, u: flat ? (d.box[1] + d.box[3]) / 2 : (d.box[0] + d.box[2]) / 2, half: (flat ? d.box[3] - d.box[1] : d.box[2] - d.box[0]) / 2, y: d.box[4], d };
      const far = Math.hypot(d.near[0] - s.x, d.near[1] - s.z), over = (flat ? s.x : s.z) - q.at; if (far < 2.8 || far > 8 || Math.abs(over) < 1.2) continue; q.to = Math.sign(over); q.e = Math.sign(q.u - (flat ? d.z : d.x)) || 1; /* the side without the hinge */
      const e = point(q, 0.15 * q.to, q.e * (q.half - 0.12), q.y + 1.9); if (!sees(e.x, e.y, e.z, 1.2) && clear(s.x, s.y + 1.6, s.z, e.x, e.y, e.z)) l.push(q);
    }
    return l.length ? l[Math.floor(g.random() * l.length)] : null;
  }
  function figure() {
    const q = p.q, b = point(q, -0.40 * q.to, q.e * (q.half + 0.10 + 0.55 * p.back), q.y), grip = point(q, 0.09 * q.to, q.e * (q.half - 0.03), q.y + 1.42), turn = q.flat ? q.to * Math.PI / 2 : q.to > 0 ? 0 : Math.PI, side = Math.sign((q.flat ? -Math.sin(turn) : Math.cos(turn)) * -q.e) || 1;
    return { ...b, turn, mode: 'peek', snap: 1, side, grip: p.back > 0.15 ? null : [grip.x, grip.y, grip.z], lit: 0.45 };
  }
  return {
    stop() { p = null; }, get busy() { return !!p; },
    update(dt, left) { // left: seconds until he really comes back. Gives what view.js draws
      const s = g.s; if (!(s.look >= 3) || !g.big) return null;
      if (!p) { if ((wait -= dt) > 0) return null; wait = 1; if (left < 3.5 || tune.easy || s.hide || s.quiet || s.stuck || s.line || s.grab || !g.gap(14)) return null; const q = find(); if (!q) return null; p = { q, t: 0, seen: 0, back: 0 }; }
      p.t += dt; const f = point(p.q, 0.1 * p.q.to, p.q.e * (p.q.half - 0.12), p.q.y + 1.95), d = Math.hypot(f.x - s.x, f.z - s.z);
      if (!p.seen && sees(f.x, f.y, f.z, 0.8)) { p.seen = 0.01; s.lastScare = s.t; g.sound('dread', 0.8); g.sound('breath', 0.8, f.x, f.z); } else if (p.seen) p.seen += dt;
      if (p.seen > 1.3 || d < 2.2 || (!p.seen && p.t > 12) || p.q.d.goal < 0.5) p.back += dt * 2.2; if (p.back >= 1) { p = null; wait = 22 + g.random() * 14; return null; } return figure();
    },
  };
}

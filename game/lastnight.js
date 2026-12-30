// Chapter 8: what is only in the house on the night of the fire. Three narrow cupboards that can be pushed over, and three holes in the floor.
import { Shape } from './kit.js';
const UP = 3.5;
export function lastNight({ prop, rnd, BRASS }) {
  const R = (a, b) => a + (b - a) * rnd(), C = '#3c2516';
  // a cupboard: its foot is at 0, it falls forward (towards its own front) or to the side
  const cupboard = () => { const q = new Shape(), w = 0.62, h = 1.92, d = 0.36; q.block(0, 0, 0, w, 0.09, d, 'wood', C, 0.012).block(0, 0.09, 0, w - 0.03, h - 0.15, d - 0.03, 'wood', C, 0.008).block(0, h - 0.06, 0, w + 0.06, 0.07, d + 0.05, 'wood', C, 0.016); for (const e of [-1, 1]) q.block(e * 0.145, 0.16, d / 2 - 0.005, 0.27, 0.72, 0.02, 'wood', C, 0.008).block(e * 0.145, 0.24, d / 2 + 0.007, 0.16, 0.56, 0.018, 'wood', C, 0.012).block(e * 0.145, 0.96, d / 2 - 0.005, 0.27, 0.82, 0.02, 'wood', C, 0.008).block(e * 0.145, 1.04, d / 2 + 0.007, 0.16, 0.66, 0.018, 'wood', C, 0.012).ball(e * 0.035, 0.9, d / 2 + 0.02, 0.013, 'metal', BRASS); return q; };
  const o = { show: false }; prop('case1', 'hallway', cupboard(), -1.0, 0, -1.15, Math.PI / 2, o); prop('case2', 'hall', cupboard(), 0.95, UP, 0.24, 0, o); prop('case3', 'hall', cupboard(), 2.93, 0, 5.62, -Math.PI / 2, o);
  // a hole: black, with broken boards round it. along: the way in which somebody crosses it
  const pit = (w, d, along) => { const q = new Shape(); q.worn('char', 0, 1).block(0, 0.004, 0, w, 0.008, d, 'cloth', '#000000', 0).worn('char', 0, 0.55); const n = Math.ceil((along ? w : d) / 0.13), L = along ? d : w; for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const u = -(along ? w : d) / 2 + 0.065 + i * 0.13, l = R(0.05, 0.26), v = e * (L / 2 - l / 2 + 0.03); q.at(along ? u : v, 0.012, along ? v : u, 0, along ? e * R(0.02, 0.16) : 0, along ? 0 : -e * R(0.02, 0.16)).block(0, 0, 0, along ? 0.115 : l, 0.02, along ? l : 0.115, 'boards', '#5a4330', 0.003).home(); } return q.worn(); };
  prop('pit1', 'hallway', pit(2.48, 1.0, 1), 0, 0.012, -3.6, 0, o); prop('pit2', 'hall', pit(0.66, 1.46, 0), -0.95, UP + 0.012, 0.75, 0, o); prop('pit3', 'hall', pit(1.6, 1.0, 1), -2.38, 2.02, 3.9, 0, { show: false, tilt: Math.atan2(3.5, 5) });
}

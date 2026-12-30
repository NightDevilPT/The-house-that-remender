// What the ghost can do besides walking: she becomes invisible and only her steps and burning footprints tell where she is, she clings to
// walls, crawls upside down over the ceiling to the player and drops down in front of him, leaps from a wall, and shows her face suddenly. From chapter 3 on
// all of this can end in a grab.
import { roomAt, ROOMS } from './villa.js';
import { eyesAt } from './queen.js';
import { tune } from './config.js';

// veil: how often she comes invisible (0 to 1), face: how often her face appears when she reaches the player unseen, show: where she can be seen while she is away
// bold: how often a look does not stop her and she runs at the player, snatch: how often her face or a leap from the wall ends in a grab
const POWERS = { 2: { veil: 0, face: 0, bold: 0, snatch: 0, show: ['still'] }, 3: { veil: 0.35, face: 0.6, bold: 0.35, snatch: 0.4, show: ['still', 'wall'] }, 4: { veil: 0.45, face: 0.7, bold: 0.5, snatch: 0.6, show: ['ceiling', 'wall'] }, 5: { veil: 0.5, face: 0.8, bold: 0.55, snatch: 0.65, show: ['ceiling', 'wall', 'still'] }, 6: { veil: 0.4, face: 0.8, bold: 0, snatch: 0.5, show: [] }, 7: { veil: 0.45, face: 0.8, bold: 0.55, snatch: 0.65, show: [] }, 8: { veil: 0.5, face: 0.9, bold: 0.6, snatch: 0.7, show: ['ceiling', 'wall'] } };
export const abilities = s => POWERS[s.look] || { veil: 0, face: 0, bold: 0, snatch: 0, show: [] };
const FACE = 1.05, VEIL = 9; // seconds
// may she take hold of the player now?
export const mayGrab = s => tune.sudden > 0 && !tune.easy && tune.scares > 0 && !s.hide && !s.stuck && !s.quiet && !s.run && !s.fury && !s.faint && !s.brace && s.step !== 'rite' && s.step !== 'trap' && !(s.music > 0);

export function createPowers({ g, sees, clear, nodes, strike }) {
  let e = null, wait = 9, turn = 0; const R = () => g.random();

  // ---- Burning footprints: view.js draws them ----
  const step = h => { const s = g.s, l = s.prints || (s.prints = []), k = (h.foot = -(h.foot || 1)); l.push({ x: h.x + Math.cos(h.turn) * 0.13 * k, y: h.y + 0.02, z: h.z - Math.sin(h.turn) * 0.13 * k, turn: h.turn, t: 0 }); if (l.length > 12) l.shift(); };
  function fade(dt) { const l = g.s.prints; if (!l) return; for (const q of l) q.t += dt; while (l.length && l[0].t > 5) l.shift(); }

  // ---- Invisible ----
  function begins(h) { const s = g.s, a = abilities(s); h.veil = 0; if (s.fury || s.quiet || tune.easy || !h.met || R() >= a.veil) return; h.veil = VEIL; h.found = 0; }
  // true: she stays invisible in this moment
  function veiled(h, dt, d) {
    const s = g.s; if (!(h.veil > 0)) return false; h.veil -= dt;
    if (d < 9 && !s.line) g.teach('veil', 'Steps, but I see nobody. Her footprints burn!', 'you', 3.6);
    if (s.torch && !(s.dead > 0) && d < 8 && sees(h.x, h.y + 0.9, h.z, 0.55)) h.found += dt; else h.found = Math.max(0, h.found - dt * 0.4);
    if (h.found > 0.9) { h.veil = 0; h.seen = 0; g.sound('shriek', 0.9, h.x, h.z); g.teach('unveil', 'My light on her steps makes her visible!', 'you', 3.4); return false; }
    if (h.veil <= 0) { h.veil = 0; return false; }
    if (d < 1.9) { h.veil = 0; if (tune.scares && !s.hide && !s.stuck && !s.quiet && g.gap(18) && R() < abilities(s).face && !g.tools.near(s.x, s.y, s.z)) face(h); return false; }
    return true;
  }

  // ---- Her face, suddenly. The holy water can fall, and often she takes hold of the player. The cross or water in this second stops her ----
  function face(h, hang = false) {
    const s = g.s, c = Math.sin(s.yaw), b = Math.cos(s.yaw); let d = 0.92; while (d > 0.5 && !clear(s.x, s.y + 1.5, s.z, s.x - c * (d + 0.25), s.y + 1.5, s.z - b * (d + 0.25))) d -= 0.1; if (d <= 0.5) return false;
    const room = ROOMS[roomAt(s.x, s.y + 1, s.z)], over = hang || (s.look >= 4 && room && room.b[1] - s.y > 2.9 && room.b[1] - s.y < 3.6 && (turn++ % 2 === 0)); /* from chapter 4 on she sometimes hangs from the ceiling */ h.snatch = mayGrab(s) && !g.tools.near(s.x, s.y, s.z) && R() < (hang ? 0.9 : abilities(s).snatch) ? 1 : 0;
    h.face = FACE; h.over = over; Object.assign(h, { x: s.x - c * d, y: s.y, z: s.z - b * d, turn: Math.atan2(c, b) }); s.pitch *= 0.3; g.scare(0.16, 0.022); g.sound('sting', 1); g.sound('shriek', 1, h.x, h.z, s.y + 1.6); g.flicker(); if (over) g.teach('over', 'She hangs from the ceiling!', 'you', 2.6); g.after(0.35, () => drop(h)); return true;
  }
  function drop(h) { // calm hands hold the bottle. Who runs or is afraid lets it fall
    const s = g.s, t = s.tools; if (!(h.face > 0) || !t || !(t.water > 0) || tune.easy || s.step === 'rite' || !(s.running || s.fear > 0.45 || R() < 0.3)) return; const n = t.water % tune.water_uses || tune.water_uses; t.water -= Math.min(t.water, n);
    const x = s.x - Math.sin(s.yaw) * 0.6, z = s.z - Math.cos(s.yaw) * 0.6; g.sound('smash', 1, x, z); s.splash = { t: 0, x, y: s.y + 0.1, z }; h.wet = 1; g.after(1.0, () => { if (s.quiet || s.grab) return; if (!g.teach('broke', 'The holy water broke! When I am calm, I do not drop it.', 'you', 4)) g.say('The holy water broke!', 'you', 2.6); });
  }
  const figure = h => { const s = g.s, out = Math.min(1, h.face / 0.3), y = s.y + 1.56 + (h.over ? 1 : -1) * eyesAt(s); return { x: h.x, y, z: h.z, turn: h.turn, roll: h.over ? Math.PI : 0, mode: h.over ? 'stand' : 'rage', lit: 0.9, seen: out, snap: 1 }; };
  // gives true while her face is there; afterwards she is gone
  function facing(h, dt) { if (!(h.face > 0)) return false; h.face -= dt; g.s.figure = figure(h); if (h.face > 0) return true; h.face = 0; return h.snatch && mayGrab(g.s) && !g.tools.near(g.s.x, g.s.y, g.s.z) ? 'grab' : 'over'; }

  // ---- While she is away: in a corner, on the wall, on the ceiling ----
  function find(kind) {
    const s = g.s, i = roomAt(s.x, s.y + 1, s.z), r = ROOMS[i]; if (!r) return null; const top = r.b[1], high = top - s.y, w = r.b[0] - r.a[0], l = r.b[2] - r.a[2];
    if (kind === 'ceiling') { if (high > 3.7 || Math.max(w, l) < 4.5) return null; const box = [r.a[0] + 0.7, r.b[0] - 0.7, r.a[2] + 0.7, r.b[2] - 0.7], c = [[box[0], box[2]], [box[1], box[2]], [box[0], box[3]], [box[1], box[3]]].map(([x, z]) => [x, z, Math.hypot(x - s.x, z - s.z)]).filter(q => q[2] > 3).sort((a, b) => a[2] - b[2]); if (!c.length) return null; const q = c[Math.min(1, c.length - 1)]; return { kind, box, room: i, y: top - 0.04, x: q[0], z: q[1], turn: Math.atan2(s.x - q[0], s.z - q[1]) }; }
    if (kind === 'wall') { const c = []; for (const [x, z, t] of [[r.a[0], 0, Math.PI / 2], [r.b[0], 0, -Math.PI / 2], [0, r.a[2], 0], [0, r.b[2], Math.PI]]) for (const q of [0.25, 0.5, 0.75]) c.push(t === 0 || t === Math.PI ? [r.a[0] + w * q, z, t] : [x, r.a[2] + l * q, t]);
      const ok = c.filter(([x, z]) => { const d = Math.hypot(x - s.x, z - s.z); return d > 2.6 && d < 8; }).map(([x, z, t]) => [x + Math.sin(t) * 0.12, z + Math.cos(t) * 0.12, t]).filter(([x, z, t]) => !sees(x + Math.sin(t) * 0.2, s.y + 2.0, z + Math.cos(t) * 0.2, 1.2) && clear(s.x, s.y + 1.6, s.z, x + Math.sin(t) * 0.45, s.y + 2.1, z + Math.cos(t) * 0.45)); if (!ok.length) return null; const [x, z, t] = ok[Math.floor(R() * ok.length)]; return { kind, x, z, y: s.y + 0.35, turn: t }; }
    const n = nodes().filter(n => { const d = Math.hypot(n.x - s.x, n.z - s.z); return d > 5 && d < 10 && Math.abs(n.y - s.y) < 0.3 && n.to.length < 8 && !sees(n.x, n.y + 1.9, n.z, 1.2) && clear(s.x, s.y + 1.6, s.z, n.x, n.y + 1.7, n.z); }); return n.length ? (q => ({ kind: 'still', x: q.x, y: q.y, z: q.z }))(n[Math.floor(R() * n.length)]) : null;
  }
  const over = () => { e = null; wait = 24 + R() * 14; return null; };
  function away(dt, left) { // left: seconds until she really comes. Gives what view.js draws
    const s = g.s, l = abilities(s).show; if (!l.length || !g.big) return null;
    if (!e) { if ((wait -= dt) > 0) return null; wait = 1; if (left < 5 || tune.easy || s.hide || s.quiet || s.stuck || s.line || s.grab || s.fury || !g.gap(14)) return null; const q = find(l[turn++ % l.length]); if (!q) return null; e = { ...q, t: 0, seen: 0, out: 0 }; if (q.kind !== 'still') { g.sound('scratch', 0.9, q.x, q.z); g.sign(q.kind === 'ceiling' ? 'Something crawls over the ceiling.' : 'Nails scratch on the wall.', q.x, q.z); } }
    e.t += dt; const d = Math.hypot(e.x - s.x, e.z - s.z), y = e.kind === 'ceiling' ? e.y - 0.5 : e.y + 1.7; const look = sees(e.x, y, e.z, 0.85) && d < 11; if (look) { if (!e.seen) { s.lastScare = s.t; g.sound('dread', 0.9); g.sound('breath', 0.9, e.x, e.z); g.fright(0.06); if (e.kind === 'ceiling') g.teach('ceiling', 'She crawls on the ceiling!', 'you', 2.8); } e.seen += dt; }
    // over the ceiling she comes to the player and drops down in front of him. Who leaves the room, or holds up the cross, is safe
    if (e.kind === 'ceiling' && !e.out) { const tx = Math.min(e.box[1], Math.max(e.box[0], s.x)), tz = Math.min(e.box[3], Math.max(e.box[2], s.z)), l = Math.hypot(tx - e.x, tz - e.z), v = Math.min(l, (1.7 + 0.08 * s.look) * dt), w = Math.atan2(tx - e.x, tz - e.z); if (l > 0.02) { e.x += (tx - e.x) / l * v; e.z += (tz - e.z) / l * v; e.turn += Math.atan2(Math.sin(w - e.turn), Math.cos(w - e.turn)) * Math.min(1, dt * 6); } if ((e.tick = (e.tick || 0) - dt) <= 0) { e.tick = 0.42; g.sound('scratch', 0.6, e.x, e.z); }
      if (roomAt(s.x, s.y + 1, s.z) !== e.room || g.tools.near(s.x, s.y, s.z)) e.out = 0.01; else if (d < 1.1) { if (mayGrab(s) && !s.grab) { over(); return strike('ceiling'); } e.out = 0.01; } }
    // on the wall she crawls sideways, looks, and leaps
    if (e.kind === 'wall' && !e.out) { if (e.bold === undefined) e.bold = R() < abilities(s).snatch + 0.15; if (e.seen > 1.1 && e.bold && d > 1.6 && mayGrab(s) && !g.tools.near(s.x, s.y, s.z)) { const q = { x: e.x + Math.sin(e.turn) * 0.5, z: e.z + Math.cos(e.turn) * 0.5 }; over(); return strike('wall', q); } }
    if ((e.kind !== 'ceiling' && e.seen > 1.5) || (e.kind !== 'ceiling' && d < 2.4) || e.t > 14) e.out += 0.01; if (e.out) e.out += dt * 1.8; if (e.out >= 1) return over(); const seen = 1 - e.out;
    if (e.kind === 'ceiling') return { x: e.x, y: e.y, z: e.z, turn: e.turn, roll: Math.PI, mode: 'crawl', speed: e.out ? 0 : 1.9, snap: 1, lit: 0.35, seen };
    if (e.kind === 'wall') return { x: e.x, y: e.y, z: e.z, turn: e.turn, mode: 'cling', snap: 1, lit: 0.35, seen, look: [s.x, s.z] };
    return { x: e.x, y: e.y, z: e.z, turn: Math.atan2(s.x - e.x, s.z - e.z), mode: 'tilt', snap: 1, lit: 0.3, seen };
  }
  return { begins, veiled, facing, face, step, fade, away, stop() { e = null; },
    // the cross or holy water while she only shows herself: she burns away at once
    drive(kind) { const s = g.s; if (!e || e.out || !sees(e.x, e.kind === 'ceiling' ? e.y - 0.5 : e.y + 1.7, e.z, 1)) return false; const c = e; g.sound('scream', 0.7, e.x, e.z); if (kind === 'water') { over(); s.pyre = { t: 0, x: c.x, y: c.y, z: c.z, turn: c.turn ?? Math.atan2(s.x - c.x, s.z - c.z), roll: c.kind === 'ceiling' ? Math.PI : 0, mode: { ceiling: 'crawl', wall: 'cling', still: 'rage' }[c.kind] }; s.figure = null; } else e.out = 0.01; return true; },
    reset() { e = null; wait = 9; turn = 0; }, get busy() { return !!e; }, test: kind => { const q = find(kind); if (q) e = { ...q, t: 0, seen: 0, out: 0 }; return !!q; } };
}

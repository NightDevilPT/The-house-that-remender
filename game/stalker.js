// The tall figure: it finds its way through the house and only moves while the player does not look at it.
import { power, stareTime, awayTime, warnTime, holdTime, lookSlows, used, told, often, knowsWay } from './mind.js';
import { tune } from './config.js';
import { floorAt, roomAt, ROOMS } from './villa.js';
import { weak } from './burnt.js';
import { createPeek } from './peek.js';
import { createPowers, abilities, mayGrab } from './powers.js';
const TALL = [[2.5, 7.13], [3.6, 7.27], [-5.95, -5.3], [-6.4, -5.1], [-5.8, -5.3], [-5.73, -0.86], [-8.3, 4.5], [2, -16.75], [2.7, -17.2], [0.73, -5.6]]; // x and z of the corner of these cupboards
// how he stands still while the player looks: another way each time. A crawling body needs room, see pose()
const POSES = { 3: ['stand', 'tilt'], 4: ['stand', 'tilt', 'reach'], 5: ['tilt', 'crawl', 'reach'], 6: ['crawl', 'tilt', 'reach'], 7: ['reach', 'tilt', 'rage'], 8: ['rage', 'crawl', 'reach'] };
const S = 0.25, R = 0.27, SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function createStalker({ view, g }) {
  const { solids } = view.house, { doors, props } = view, open = d => !d.lock;
  let tall = []; let goalKey = '', goalField = null, boxes = [], nodes = [], byKey = new Map(), field = null, fresh = 0, h = null;
  const key = (i, j, y) => (i + 200) * 100000 + (j + 200) * 10 + (y > 2.6 ? 1 : 0), hit = ([a, b, c, d, y0, y1], x, y, z, r) => y + 1.6 > y0 && y + 0.35 < y1 && x > a - r && x < c + r && z > b - r && z < d + r;

  // ---- The map: every place inside the house where somebody can stand, and the way from one to the next ----
  function map() { goalKey = ''; for (const k in ways) delete ways[k];
    boxes = [...solids, ...doors.filter(d => !open(d)).map(d => d.box), ...Object.values(props).filter(p => p.solid && p.show && p.id !== 'chair').map(p => [p.x - p.solid[0], p.z - p.solid[1], p.x + p.solid[0], p.z + p.solid[1], p.y, p.y + p.solid[2]]), ...(g.s.fires || []).filter(f => f[4]).map(([x, y, z, , r]) => [x - r, z - r, x + r, z + r, y, y + 1.5])]; const yard = g.s.yard; tall = Object.values(props).filter(p => p.show && p.hides).map(p => [p.x - p.solid[0], p.z - p.solid[1], p.x + p.solid[0], p.z + p.solid[1], p.y, p.y + p.solid[2]]); const free = (x, y, z) => (yard ? z > 8.75 && z < 23.35 : z < 7.75) && !boxes.some(b => hit(b, x, y, z, R));
    const add = (i, j, y) => { const n = { i, j, x: i * S, y, z: j * S, to: [], n: nodes.length }; nodes.push(n); byKey.set(key(i, j, y), n); return n; }; nodes = []; byKey = new Map(); if (yard) add(...([[Math.round(g.s.x / S), Math.round(g.s.z / S)], [0, 50], [0, 60]].find(([i, j]) => free(i * S, -0.35, j * S)) || [0, 50]), -0.35); else if (g.s.x > 13) add(Math.round(g.s.x / S), Math.round(g.s.z / S), 0); /* the passages behind the walls: nothing joins them to the house */ else add(...([[1, 19], [7, 18], [-2, 10], [0, -5]].find(([i, j]) => free(i * S, 0, j * S)) || [1, 19]), 0);
    for (let q = 0; q < nodes.length; q++) { const n = nodes[q]; for (const [a, b] of SIDES) { const i = n.i + a, j = n.j + b, y = floorAt(i * S, j * S, n.y); if (Math.abs(y - n.y) > 0.6 || (a && b && (!free(n.x + a * S, n.y, n.z) || !free(n.x, n.y, n.z + b * S)))) continue; let m = byKey.get(key(i, j, y)); if (!m) { if (!free(i * S, y, j * S)) continue; m = add(i, j, y); } n.to.push([m, (a && b ? 1.41 : 1) * (weak(i * S, y, j * S) ? 7 : 1)]); } } // boards that crack are the long way: the arrow and the figure keep to the light ones
    field = new Float32Array(nodes.length);
  }
  function nearest(x, y, z) { const i = Math.round(x / S), j = Math.round(z / S); let best = null, d = 9; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const n = byKey.get(key(i + a, j + b, y)); if (n) { const l = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y); if (l < d) { d = l; best = n; } } } return best; }
  function spread(from) { field.fill(1e9); if (!from) return; field[from.n] = 0; const q = [from]; for (let k = 0; k < q.length; k++) { const n = q[k], d = field[n.n]; for (const [m, l] of n.to) if (d + l * S < field[m.n] - 1e-4) { field[m.n] = d + l * S; q.push(m); } } } // how far each place is from the player

  // the way for the arrow: a point a few steps ahead on the shortest way to a place. null: no way inside the house
  const straight = (ax, y, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1); const soft = weak(ax, y, az); for (let k = 2; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if ((!soft && weak(x, y, z)) || boxes.some(b => hit(b, x, y, z, 0.3))) return false; } return true; }; // can somebody walk straight there?
  function route(x, y, z) {
    if (!nodes.length) return null; const near = (x, y, z, r) => { let best = null, d = r; for (const n of nodes) { const l = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y) * 2; if (l < d) { d = l; best = n; } } return best; };
    const k = [x, y, z, nodes.length].map(v => v.toFixed(1)).join(); if (k !== goalKey) { const to = near(x, y, z, 2.2); if (!to) return null; const keep = field; field = new Float32Array(nodes.length); spread(to); goalField = field; field = keep; goalKey = k; }
    const s = g.s; let n = near(s.x, s.y, s.z, 1.2), at = null; if (!n || goalField[n.n] > 1e8) return null; const walked = goalField[n.n];
    for (let i = 0; i < 26; i++) { let to = n; for (const [m] of n.to) if (goalField[m.n] < goalField[to.n]) to = m; if (to === n) break; n = to; if (i > 1 && !straight(s.x, s.y, s.z, n.x, n.z)) break; at = n; } return at && { x: at.x, y: at.y + 1.25, z: at.z, far: walked };
  }

  // ---- What the player sees: is this point on the screen, with no wall or closed door between? ----
  // doors: a door is where its wood is now, also half open. tall: cupboards and shelves that hide a grown man
  const sight = solids.filter(b => (b[5] >= 3 && Math.min(b[2] - b[0], b[3] - b[1]) < 0.35 && (b[2] - b[0] > 0.13 || b[3] - b[1] < 0.5) && !(b[4] === 3 && b[5] === 8)) || TALL.some(q => q[0] === b[0] && q[1] === b[1]));
  for (const b of sight) if (TALL.some(q => q[0] === b[0] && q[1] === b[1])) b.tall = 2.1;
  const leaf = (d, ax, ay, az, bx, by, bz) => { const t = Math.max(0, Math.min(1, d.k)), w = d.base + d.swing * t * t * (3 - 2 * t) * (d.wide || 1.75), l = Math.max(d.box[2] - d.box[0], d.box[3] - d.box[1]), ux = Math.cos(w) * l, uz = -Math.sin(w) * l, vx = bx - ax, vz = bz - az, q = vx * uz - vz * ux; if (Math.abs(q) < 1e-6) return false; const px = d.x - ax, pz = d.z - az, along = (px * uz - pz * ux) / q, on = (px * vz - pz * vx) / q, y = ay + (by - ay) * along; return along > 0 && along < 1 && on > 0 && on < 1 && y > d.box[4] && y < d.box[5]; };
  function clear(ax, ay, az, bx, by, bz, doorsOpen = false) {
    if (!doorsOpen) for (const d of doors) if (leaf(d, ax, ay, az, bx, by, bz)) return false; const n = Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) / 0.1);
    if (ax < 13 && (ay > 3.35) !== (by > 3.35)) { const t = (3.35 - ay) / (by - ay), x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (z < 1.6 || Math.abs(x) > 3.2) return false; } // the floor between the storeys: open only in the entrance hall
    for (let k = 1; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t; for (const b of tall) if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && y > b[4] && y < b[5]) return false; for (const b of sight) if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && y > b[4] && y < Math.min(b[5], (b[4] || 0) + (b.tall || 9))) return false; } return true;
  }
  function sees(x, y, z, room = 1.04) { // room: 1 is the edge of the screen
    const c = g.s.camera, dx = x - c.x, dy = y - c.y, dz = z - c.z, a = Math.sin(c.yaw), b = Math.cos(c.yaw), p = Math.sin(c.pitch), q = Math.cos(c.pitch), side = dx * b - dz * a, ahead = -(dx * a + dz * b), front = ahead * q + dy * p, up = dy * q - ahead * p, t = Math.tan(view.cam.fov * Math.PI / 360);
    return front > 0.05 && Math.abs(up) < front * t * room && Math.abs(side) < front * t * view.cam.aspect * room && clear(c.x, c.y, c.z, x, y, z);
  }
  // in the dark, far from every light, nobody can see him
  const light = () => { const s = g.s; return s.torch || s.pale > 0 || s.dawn > 0 || s.flash > 0.12 || h.near < 4 || s.power[ROOMS[roomAt(h.x, h.y + 1, h.z)]?.id === 'scratched' ? 8 : { hall: 0, hallway: 1, living: 2, burnt: 3, dining: 4, kitchen: 5, study: 6, parents: 7, hideout: 9 }[ROOMS[roomAt(h.x, h.y + 1, h.z)]?.id]] > 0.2; };
  const visible = () => { if (!light()) return false; const c = g.s.camera, l = Math.hypot(h.x - c.x, h.z - c.z) || 1, a = (h.z - c.z) / l * 0.24, b = -(h.x - c.x) / l * 0.24; return sees(h.x, h.y + 1.9, h.z) || sees(h.x, h.y + 1.2, h.z) || sees(h.x + a, h.y + 1.5, h.z + b) || sees(h.x - a, h.y + 1.5, h.z - b) || sees(h.x, h.y + 0.6, h.z); };
  const seenAt = (x, y, z) => sees(x, y + 1.9, z, 1.15) || sees(x, y + 1.1, z, 1.15);

  // ---- Where it comes from: far away, and never where the player looks ----
  const inHall = n => !g.s.yard && ROOMS[Math.max(0, roomAt(n.x, n.y + 1, n.z))].id === 'hall';
  function place(min, max) { const s = g.s; spread(nearest(s.x, s.y, s.z)); const l = nodes.filter(n => field[n.n] > min && field[n.n] < max && n.y !== undefined && (n.y < 0.05 || n.y > 3.4) && n.to.length > 7 && (h.met || !inHall(n))); // the first time never in the hall, where the chapter starts
    // from chapter 4 on he knows where the player often walks, and waits there: the best of five free places
    const tries = g.s.look >= 4 ? 5 : 1; let best = null, got = 0; for (let k = 0; k < 60 && got < tries; k++) { const n = l[Math.floor(g.random() * l.length)]; if (!n || seenAt(n.x, n.y, n.z)) continue; got++; if (!best || often(g.s, n) > often(g.s, best)) best = n; } if (best && often(g.s, best) > 2) h.waits = 1; return best; }
  function appear(min = h.far ? 11 : 7, max = h.far ? 22 : 15) { const n = place(min, max); if (!n) { h.gone = 1; return; } Object.assign(h, { x: n.x, y: n.y, z: n.z, blown: 0, turn: Math.atan2(g.s.x - n.x, g.s.z - n.z), gone: 0, seen: 0, warn: 0, look: false, steps: 0, face: 0, rush: 0, bold: undefined }); powers.begins(h); }
  function vanish(secs) { h.gone = secs; h.seen = 0; g.s.figure = null; }

  function start() { map(); h = null; peek.stop(); powers.reset(); return api; }
  function wake(secs = 0) { h = g.s.hunt = { x: 0, y: 0, z: 0, turn: 0, gone: secs || 0.01, seen: 0, warn: 0, hold: 0, met: 0, caught: 0, near: 99, steps: 0, sign: 0 }; }
  // while she sleeps, a chapter can let her show herself on a wall or the ceiling
  function roam(dt, on) { const s = g.s; if (h || s.pyre) return; if (on) s.figure = powers.away(dt, 99); else if (powers.busy) { powers.stop(); s.figure = null; } }
  function sleep() { powers.stop(); h = g.s.hunt = null; g.s.figure = null; }
  // holy water: she burns, falls to ash and is gone. Drawn over everything else
  const PYRE = 2.8; function pyre(dt) { const s = g.s, q = s.pyre; if (!q) return; q.t += dt; const k = q.t / PYRE; if (k >= 1) { s.pyre = null; s.figure = null; g.sound('breath', 0.5, q.x, q.z); return; } const e = Math.max(0, Math.min(1, (k - 0.22) / 0.72)); s.figure = { x: q.x, y: q.y - (q.roll ? 0 : 0.35 * e * e), z: q.z, turn: q.turn, roll: q.roll, mode: q.mode, snap: 1, lit: 1, burn: Math.min(1, 0.45 + k * 1.6) * Math.min(1, (1 - k) * 4), seen: 1 - e, speed: 0 }; }

  function update(dt) {
    const s = g.s; if (!h || s.grab) return; if (h.gone > 0) { h.near = 99; if (s.pyre) { h.gone -= dt; return; } s.figure = (powers.busy ? null : peek.update(dt, h.gone)) || (peek.busy ? null : powers.away(dt, h.gone)); if (!(h.gone > 0)) return; if ((h.gone -= dt) <= 0) { peek.stop(); powers.stop(); appear(); } return; } peek.stop(); powers.stop();
    const f = powers.facing(h, dt); if (f === 'over') return vanish(awayTime(s) * (h.wet ? 1.5 : 1)); if (f === 'grab') { h.snatch = 0; return g.touch(h, 1, h.over); } if (f) { h.near = 1; return; }
    if (s.mindTell && !s.line && !s.quiet) { const t = told(s); if (t) g.say(t, 'you', 3.6); } if (h.hot > 0) h.hot -= dt; if (h.banish > 0) return burns(dt); if (s.fury) return chase(dt); if (h.rush > 0) return rush(dt);
    const dark = s.dead > 0, d = Math.hypot(h.x - s.x, h.z - s.z) + Math.abs(h.y - s.y) * 2, veil = powers.veiled(h, dt, d); if (h.face > 0) return; const seen = !dark && !veil && visible(); h.near = d; h.sign = Math.max(0, h.sign - dt);
    if ((fresh -= dt) <= 0) { fresh = 0.3; spread(nearest(s.x, s.y, s.z)); }
    if (seen) {
      if (!h.look) { h.look = true; h.met++; h.pose = pose(d); g.met(h, d); if (h.waits && !s.line && !s.quiet && g.once('waits')) g.say('She waits where I often walk.', 'you', 3.2); } h.seen += dt; h.warn = 0; h.unseen = 0;
      // from chapter 3 on a look does not always stop her: she screams and runs at the player
      if (h.bold === undefined) { const p = abilities(s).bold; h.bold = p > 0 && mayGrab(s) && (g.random() < p || (s.tame || 0) >= 1); s.tame = h.bold ? 0 : (s.tame || 0) + 1; } if (h.bold && h.seen > stareTime(s) * 0.4 && d < 9 && d > 1.2 && mayGrab(s) && !h.hot && !g.tools.near(s.x, s.y, s.z)) return leaps();
      if (power(s).blow && !tune.easy && !h.blown && !h.bold && h.seen > stareTime(s) * 0.5 && d < 10) { h.blown = 1; s.dead = power(s).blow; g.sound('dead', 0.9); g.sound('breath', 0.9, h.x, h.z); if (!g.teach('blow', 'She put out my light! I must look at her again.', 'you', 3.2)) g.sign('She put out my light.', h.x, h.z); return; } // from chapter 3 on: a moment in the dark, and he is nearer
      if (h.seen > stareTime(s)) { g.teach('stare'); g.sound('dead', 0.8); s.dead = 0.8; g.flicker(); used(s, 'look'); vanish(awayTime(s) * (s.soon || 1) * (0.7 + g.random() * 0.6)); return; }
    } else {
      if (h.look && d > 1) h.look = false; h.seen = Math.max(0, h.seen - dt * 0.5); if (s.music > 0) h.warn = 0; /* it listens to the music box */ else if (h.hold > 0) h.hold -= dt;
      else {
        if (d < 2.3 && !dark) { if (!h.warn) { g.sound('breath', 1.3, h.x, h.z); g.sign('Somebody breathes behind you.', h.x, h.z); } h.warn += dt; }
        h.unseen = (h.unseen || 0) + dt; if (h.rest > 0) h.rest -= dt; if (h.dash > 0) h.dash -= dt; else if (power(s).dash && !tune.easy && !dark && !(h.rest > 0) && h.unseen > 2.5 && d > 5 && d < 14) { h.dash = 1.2; h.rest = 11 - 2 * knowsWay(s, 'run'); g.sound('shriek', 0.8, h.x, h.z); g.sound('run', 1.4, h.x, h.z); g.after(0.4, () => h && g.sound('run', 1.4, h.x, h.z)); g.sign('She runs!', h.x, h.z); } // from chapter 4 on
        const stop = dark ? 3 : h.warn < warnTime(s) ? 1.25 : 0; if (d < 0.85 && h.warn >= warnTime(s) && !g.tools.near(s.x, s.y, s.z)) return g.touch(h);
        if (d > stop) { let left = tune.figure_speed * s.rage * (s.running ? 1.3 : 1) * power(s).speed * (dark && h.blown ? 2.4 : 1) * dt; if (h.dash > 0) left = Math.max(left, Math.min(3.3, left / dt * 2) * dt); h.steps += left; h.turn = Math.atan2(s.x - h.x, s.z - h.z); let n = nearest(h.x, h.y, h.z), to = n; if (n) for (const [m] of n.to) if (field[m.n] < field[to.n]) to = m; const direct = d < 0.9 || !to || to === n, tx = direct ? s.x : to.x, tz = direct ? s.z : to.z, l = Math.hypot(tx - h.x, tz - h.z) || 1; left = Math.min(left, l); if (stopped(tx, tz)) left = 0; h.x += (tx - h.x) / l * left; h.z += (tz - h.z) / l * left; h.y = direct ? h.y : floorAt(h.x, h.z, h.y);
          for (const q of doors) if (open(q) && q.goal < 0.5 && Math.abs(q.y - h.y) < 1 && Math.hypot(q.near[0] - h.x, q.near[1] - h.z) < 0.9) { q.goal = 1; q.rate = 0.6; g.sound('door', 0.9, q.near[0], q.near[1]); g.sign('A door opens slowly.', q.near[0], q.near[1]); }
          if (h.steps > (veil ? 0.75 : 1.1)) { h.steps = 0; if (veil) powers.step(h); if (d < (veil ? 12 : 8)) { g.sound('tread', 1.2, h.x, h.z); if (!h.sign && d < 6) { h.sign = 14; g.sign(veil ? 'Steps. Nobody is there.' : 'Slow steps behind you.', h.x, h.z); } } } }
      }
    }
    h.show = Math.max(0, Math.min(1, (h.show ?? 1) + (veil ? -dt : dt) * 2.2)); if (veil && h.show <= 0) { s.figure = null; return; }
    s.figure = { seen: h.show, x: h.x, y: h.y, z: h.z, turn: h.turn, mode: h.hot > 0 ? 'stand' : h.dash > 0 && s.look >= 5 && d > 2.2 ? 'crawl' : h.look && h.pose || 'stand', snap: 1, lit: Math.max(s.pale || 0, h.hot > 0 ? 1 : 0), burn: h.hot > 0 ? 0.4 : 0 };
  }
  function pose(d) { const l = POSES[g.s.look]; if (!l) return 'stand'; const p = l[h.met % l.length]; return (p === 'crawl' && (d < 2.4 || d > 9 || !sees(h.x, h.y + 0.7, h.z))) || (p === 'reach' && d < 1.5) ? 'tilt' : p; }
  // ---- She runs at the player, also while he looks. The cross, holy water, a candle, the music box or some fast steps away save him ----
  const RUSH = 4.2; // seconds
  function leaps(low = g.random() < 0.5) { const s = g.s; Object.assign(h, { rush: RUSH, low, bold: false, veil: 0, show: 1, seen: 0, warn: 0, hold: 0 }); s.figure = null; g.scare(0.08, 0.014); g.sound(g.big ? 'sting' : 'dread', 0.9); g.sound('shriek', 1.1, h.x, h.z); g.flicker(); g.teach('rush', 'Looking does not stop her now! Run, or hold up the cross!', 'you', 3.2); rush(0.001); }
  function rush(dt) {
    const s = g.s, d = Math.hypot(h.x - s.x, h.z - s.z) + Math.abs(h.y - s.y) * 2; h.near = d; h.look = false; if (s.music > 0 || !mayGrab(s)) { h.rush = 0; h.hold = 1; return; }
    if ((fresh -= dt) <= 0) { fresh = 0.15; spread(nearest(s.x, s.y, s.z)); } for (const q of doors) if (open(q) && q.goal < 0.5 && Math.abs(q.y - h.y) < 1 && Math.hypot(q.near[0] - h.x, q.near[1] - h.z) < 1) { q.goal = 1; q.rate = 3; g.sound('slam', 0.9, q.near[0], q.near[1]); }
    if (d < 0.95 && !g.tools.near(s.x, s.y, s.z) && clear(h.x, h.y + 1.5, h.z, s.x, s.y + 1.4, s.z)) { h.rush = 0; return g.touch(h, 1); } const v = Math.min(3.6, 1.2 + (RUSH - h.rush) * 5); advance(v * dt, d, s.x, s.z, field); h.steps += v * dt; if (h.steps > 1) { h.steps = 0; g.sound('run', 1.3, h.x, h.z); }
    if ((h.rush -= dt) <= 0) { h.rush = 0; g.sound('dead', 0.8); s.dead = 0.6; g.flicker(); return vanish(awayTime(s) * (s.soon || 1)); } s.figure = { x: h.x, y: h.y, z: h.z, turn: h.turn, mode: h.low && d > 1.9 ? 'crawl' : 'reach', speed: v, lit: Math.max(s.pale || 0, 0.35) };
  }
  // while she only showed herself she becomes real: from the ceiling right before his face, from the wall with a leap
  function strike(kind, q) {
    const s = g.s; if (!h) wake(0.01); g.struck(); Object.assign(h, { gone: 0, y: s.y, face: 0, veil: 0, met: h.met || 1, waits: 0 }); peek.stop(); if (kind === 'ceiling') { if (!powers.face(h, true)) vanish(awayTime(s)); return null; }
    const n = nearest(q.x, s.y, q.z); if (!n) { vanish(awayTime(s)); return null; } Object.assign(h, { x: n.x, y: n.y, z: n.z, turn: Math.atan2(s.x - n.x, s.z - n.z) }); leaps(true); return s.figure;
  }
  // Chapter 8: she does not stop any more. A look only makes him slower; a shut door or a cupboard on the floor holds him for some seconds
  function chase(dt) {
    const s = g.s; h.veil = h.face = 0; /* who hunts openly is not invisible */ const seen = !(s.dead > 0) && visible(), d = Math.hypot(h.x - s.x, h.z - s.z) + Math.abs(h.y - s.y) * 2; h.near = d; h.look = seen; h.seen = h.warn = 0; if (seen && !h.met) { h.met = 1; g.met(h, d); }
    if ((fresh -= dt) <= 0) { fresh = 0.2; spread(nearest(s.x, s.y, s.z)); } const show = (mode, speed) => { s.figure = { x: h.x, y: h.y, z: h.z, turn: h.turn, mode, speed, lit: Math.max(s.pale || 0, h.hot > 0 ? 1 : 0), burn: Math.max(s.burning || 0, h.hot > 0 ? 0.4 : 0) }; };
    if (h.hold > 0) { if ((h.beat = (h.beat || 0) - dt) <= 0 && h.at) { h.beat = 0.62; g.sound('slam', 0.9, h.x, h.z); g.shake(0.006, 0.2); } if ((h.hold -= dt) > 0) return show(seen && d > 1.8 ? 'rage' : 'stand', 0); if (h.at && h.at.near) { const q = h.at; q.goal = 1; q.rate = 5; q.broken = 1; g.sound('crack', 1.4, h.x, h.z); g.sound('slam', 1.3, h.x, h.z); g.shake(0.015, 0.4); g.sign('She breaks the door open!', h.x, h.z); } else if (h.at) g.sound('crack', 1.4, h.x, h.z); h.at = null; }
    for (const q of doors) if (open(q) && q.k < 0.5 && q.goal < 0.5 && Math.abs(q.y - h.y) < 1 && Math.hypot(q.near[0] - h.x, q.near[1] - h.z) < 0.75) { used(s, 'door'); h.at = q; h.hold = tune.door_holds * holdTime(s); h.beat = 0; g.sign('She beats against the door.', h.x, h.z); return; }
    for (const q of s.blocks || []) if (q.down && !q.done && Math.abs(q.y - h.y) < 1 && Math.hypot(q.x - h.x, q.z - h.z) < q.r) { q.done = 1; used(s, 'door'); h.at = q; h.hold = tune.cupboard_holds * holdTime(s); h.beat = 0; g.sign('The cupboard holds her for a moment.', h.x, h.z); return; }
    if (d < 0.9 && !g.tools.near(s.x, s.y, s.z) && clear(h.x, h.y + 1.5, h.z, s.x, s.y + 1.4, s.z)) return g.touch(h);
    const n = nearest(h.x, h.y, h.z), far = n ? field[n.n] : d, v = s.fury * (seen ? lookSlows(s) : 1) * (far > 11 ? 1.5 : far < 2.5 ? 0.9 : 1) * (s.fallen > 0 ? 0.5 : 1); advance(v * dt, d, s.x, s.z, field); h.steps += v * dt;
    if (h.steps > 1.15) { h.steps = 0; g.sound('tread', 1.5, h.x, h.z); if ((h.cry = (h.cry || 0) - 1) < 0) { h.cry = 9 + Math.floor(g.random() * 7); g.sound(g.random() < 0.6 ? 'roar' : 'shriek', 0.9, h.x, h.z); } if (!seen && d < 7 && !h.sign) { h.sign = 9; g.sign('She runs behind you!', h.x, h.z); } } h.low = h.low ? d > 3.4 : d > 6 && s.look >= 6; show(h.low ? 'crawl' : d < 3 ? 'reach' : 'walk', v);
  }
  // one step along the shortest way of a field
  // what keeps him where he is: a door that is not open far enough yet, and the light of a blessed candle
  const ahead = (x, z, tx, tz) => Math.hypot(tx - x, tz - z) < Math.hypot(h.x - x, h.z - z);
  const stopped = (tx, tz) => { const c = g.s.candle; if (c && g.tools.near(h.x, h.y, h.z, 0.25) && ahead(c.x, c.z, tx, tz)) return true; return doors.some(q => open(q) && q.k < 0.7 && Math.abs(q.y - h.y) < 1 && Math.hypot(q.near[0] - h.x, q.near[1] - h.z) < 0.75 && ahead(q.near[0], q.near[1], tx, tz)); };
  // the cross or holy water has hit him
  function hurt(kind) { const s = g.s; h.hot = 1.3; h.veil = h.face = 0; h.show = 1; h.warn = h.seen = h.dash = 0; h.at = null; h.rush = h.snatch = 0; h.bold = false; if (kind === 'water') { if (s.step === 'rite') { h.hold = tune.water_holds; return; } /* she burns until nothing is left, and stays away for a long time */ s.pyre = { t: 0, x: h.x, y: h.y, z: h.z, turn: Math.atan2(s.x - h.x, s.z - h.z), roll: 0, mode: 'rage' }; h.hot = 0; vanish(s.fury ? tune.water_holds : tune.water_gone); } else if (kind === 'name') h.hold = tune.name_holds; else { h.banish = 1.3; s.dead = 0; } }
  function burns(dt) { const s = g.s; h.look = true; h.near = Math.hypot(h.x - s.x, h.z - s.z); h.turn = Math.atan2(s.x - h.x, s.z - h.z); s.figure = { x: h.x, y: h.y, z: h.z, turn: h.turn, mode: 'stand', lit: 1, burn: 0.5 }; if ((h.banish -= dt) > 0) return; h.banish = 0; if (s.fury) { push(); h.hold = 5; h.at = null; return; } g.sound('sheet', 0.8, h.x, h.z); vanish(awayTime(s) * (s.soon || 1) * 1.6); }
  function advance(left, d, x, z, f) { let n = nearest(h.x, h.y, h.z), to = n; if (n) for (const [m] of n.to) if (f[m.n] < f[to.n]) to = m; const direct = d < 0.9 || !to || to === n, tx = direct ? x : to.x, tz = direct ? z : to.z, l = Math.hypot(tx - h.x, tz - h.z) || 1; left = Math.min(left, l); if (h === g.s.hunt && stopped(tx, tz)) left = 0; if (l > 0.02) { const w = Math.atan2(tx - h.x, tz - h.z); h.turn += Math.atan2(Math.sin(w - h.turn), Math.cos(w - h.turn)) * 0.25; } h.x += (tx - h.x) / l * left; h.z += (tz - h.z) / l * left; if (!direct) h.y = floorAt(h.x, h.z, h.y); }
  // moves somebody else (o: x, y, z, turn) towards a place, along the free ways of the house
  const ways = {}; function walkTo(o, x, y, z, left) { const k = [x, y, z, nodes.length].join(); if (!ways[k]) { const keep = field; field = new Float32Array(nodes.length); spread(nearest(x, y, z)); ways[k] = field; field = keep; } const old = h; h = o; advance(left, Math.hypot(o.x - x, o.z - z), x, z, ways[k]); h = old; }
  // a place from which he comes: so far away on foot, and never where the player looks. null: there is none
  const spot = (min, max) => { h.met = h.met || 1; return place(min, max); };
  // after the player broke free: back by about four metres, and still for four seconds
  function push() { const s = g.s, a = h.x - s.x, b = h.z - s.z, l = Math.hypot(a, b) || 1; spread(nearest(s.x, s.y, s.z)); let best = null, k = -9; for (const n of nodes) { const f = field[n.n]; if (f < 3.2 || f > 5 || Math.abs(n.y - s.y) > 1) continue; const q = ((n.x - s.x) * a + (n.z - s.z) * b) / l; if (q > k) { k = q; best = n; } } if (best) Object.assign(h, { x: best.x, y: best.y, z: best.z }); h.turn = Math.atan2(s.x - h.x, s.z - h.z); Object.assign(h, { hold: 4, warn: 0, seen: 0, look: true }); s.figure = { x: h.x, y: h.y, z: h.z, turn: h.turn, mode: 'stand' }; }
  const peek = createPeek({ g, doors, sees, clear }), powers = createPowers({ g, sees, clear, nodes: () => nodes, strike });
  const api = { pyre, hurt, roam, fade: powers.fade, powers, walkTo, spot, visible: () => !!h && !(h.gone > 0) && visible(), start, map, route, wake, sleep, update, push, sees, clear, get nodes() { return nodes; }, room: () => h && ROOMS[roomAt(h.x, h.y + 1, h.z)].id };
  return api;
}

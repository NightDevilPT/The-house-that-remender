// What stops the tall man for a while: the cross, holy water and a blessed candle. The player finds the cross in chapter 2 and keeps it.
import { Shape } from './kit.js';
import { tune } from './config.js';

const UP = 3.5, BRASS = '#b08a4a';
// kind, room, x, y, z. Water and candles lie in other places in every chapter
const SPOTS = {
  2: [['cross', 'hall', 2.95, 0.84, 2.95], ['water', 'living', 5.55, 0.80, 4.95], ['candle', 'dining', -5.8, 0.78, -3.0]],
  3: [['water', 'kitchen', 3.5, 0.80, -5.8], ['candle', 'living', 5.55, 0.80, 4.95], ['water', 'parents', -8.1, UP + 0.62, 4.1]],
  4: [['candle', 'hall', 2.95, 0.84, 2.95], ['water', 'sewing', 8.1, UP + 0.79, -2.6], ['water', 'smoke', 7.8, UP + 0.86, -7.2]],
  5: [['candle', 'parents', -8.1, UP + 0.62, 4.1], ['water', 'kitchen', 3.5, 0.80, -5.8], ['water', 'living', 5.55, 0.80, 4.95]],
  6: [['water', 'walls', 21.8, 0.01, -8.4], ['candle', 'walls', 23.5, 0.01, -13.6], ['water', 'walls', 28.8, 0.01, -5.0]],
  7: [['water', 'outside', 8.2, 0.44, 11.38], ['candle', 'outside', -9.18, 0.13, 16.75]],
  8: [['water', 'living', 5.55, 0.80, 4.95], ['candle', 'dining', -5.8, 0.78, -3.0], ['water', 'study', -4.2, UP + 0.81, -2.3], ['candle', 'kitchen', 3.5, 0.80, -5.8], ['water', 'hall', 2.95, 0.84, 2.95]],
};
const NAMES = { cross: 'Take the cross', water: 'Take the holy water', candle: 'Take the candle' };
const FOUND = { cross: 'A cross! When she comes, I hold it up. On its back are two letters: S. M.', water: 'Holy water for 3 throws. It burns her to ash, also when she is invisible.', candle: 'A blessed candle. She cannot step into its light.' };
export const TOOLS = ['cross', 'water', 'candle', 'name']; // name: in chapter 8 the player knows who she is and can call her once

// how each thing looks. Its foot is at 0
export const LOOK = {
  cross: q => { const W = '#7a5230'; q.block(0, 0, 0, 0.034, 0.27, 0.02, 'wood', W, 0.004).block(0, 0.165, 0, 0.17, 0.034, 0.021, 'wood', W, 0.004); for (const [x, y] of [[0, 0.262], [-0.081, 0.182], [0.081, 0.182]]) q.ball(x, y, 0, 0.017, 'metal', BRASS, 1, 10); return q.ball(0, 0.182, 0.008, 0.015, 'metal', BRASS, 1, 10); },
  water: q => q.lathe(0, 0, 0, [[0, 0], [0.034, 0], [0.038, 0.012], [0.038, 0.075], [0.014, 0.105], [0.014, 0.13], [0.019, 0.132], [0.019, 0.14], [0, 0.14]], 'marble', '#9fd0e6', 16).block(0, 0.028, 0.0385, 0.007, 0.042, 0.002, 'metal', BRASS, 0).block(0, 0.05, 0.0385, 0.026, 0.007, 0.002, 'metal', BRASS, 0).lathe(0, 0.13, 0, [[0.015, 0], [0.015, 0.028], [0, 0.03]], 'wood', '#8a6440', 10),
  candle: q => q.lathe(0, 0, 0, [[0, 0], [0.055, 0], [0.058, 0.01], [0.03, 0.018], [0.03, 0.02]], 'metal', BRASS, 16).lathe(0, 0.016, 0, [[0.027, 0], [0.026, 0.15], [0.02, 0.158], [0, 0.155]], 'plaster', '#f1e6c8', 14).bar([0, 0.168, 0], [0.002, 0.186, 0], 0.0018, 0.0014, 'char', '#15110d', 5),
};

export function createTools({ g, view }) {
  // a new chapter: what the player has, and what lies in the house. Returns the things that can be taken
  function start(n) {
    const s = g.s; s.tools = { cross: n > 2 ? 1 : 0, water: 0, candle: 0, name: n === 8 ? 1 : 0 }; s.crossWait = s.waterWait = 0; s.raise = null; s.candle = null; s.splash = null; s.holy = 0;
    return (SPOTS[n] || []).map(([kind, room, x, y, z], i) => { const id = 'tool' + i; g.item(id, LOOK[kind](new Shape()), room, { x, y, z, turn: i * 1.3 + 0.4, tilt: kind === 'cross' ? -1.5 : 0, show: true });
      return { id, room, her: () => kind === 'cross' && n === 2, first: 1, far: 2.1, label: NAMES[kind], at: () => [x, y + 0.08, z], when: () => s.items[id].show && !s.quiet, act: () => { s.items[id].show = false; s.tools[kind] += kind === 'water' ? tune.water_uses : 1; g.sound('take'); if (!g.teach('tool ' + kind, FOUND[kind], 'you', 4.5)) g.say({ cross: 'The cross.', water: 'Holy water.', candle: 'A blessed candle.' }[kind], 'you', 2); } }; });
  }
  // the tall man, when the player really sees him and he is near enough. Three chapters move him in their own way
  function target(far) {
    const s = g.s, h = s.hunt, o = s.post, t = s.tall; if (h && h.veil > 0 && !(h.gone > 0)) return far < 9 && h.near < 5 ? { h } : null; /* invisible: only water that is thrown at her steps finds her */ if (h && !(h.gone > 0) && !(h.banish > 0)) return h.near < far && g.hunter.visible() ? { h } : null;
    const q = o && !(o.gone > 0) ? o : t && !h && !(t.gone > 0) ? t : null; if (!q || Math.hypot(q.x - s.x, q.z - s.z) > far || !(g.hunter.sees(q.x, 1.9, q.z) || g.hunter.sees(q.x, 1.2, q.z))) return null; return q === o ? { o } : { t };
  }
  const free = () => { const s = g.s; return !s.stuck && !s.grab && !s.brace && !s.hide && !s.faint && !s.raise && !(s.quiet && !s.post); };
  const none = () => { g.sound('click'); if (!g.s.line) g.say('I must look at her first.', 'you', 2); };
  function use(kind) {
    const s = g.s; if (!s.tools || !s.tools[kind] || !free()) return false; if (kind === 'cross' && s.crossWait > 0) { g.sound('click'); return false; } if (kind === 'water' && s.waterWait > 0) { g.sound('click'); return false; }
    if (kind === 'name') return call();
    if (kind === 'candle') { if (![0, UP, -0.35].some(y => Math.abs(s.y - y) < 0.06) || !g.rite(kind)) return false; /* not on the stairs */ s.tools.candle--; s.raise = { kind, t: 0, time: 0.7 }; s.candle = { x: s.x, y: g.floor(s.x, s.z), z: s.z, t: tune.candle_secs, of: tune.candle_secs, wide: tune.candle_wide }; g.sound('fuse', 0.5); g.sound('bell', 0.6); g.teach('candle', 'In this circle she cannot touch me.', 'you', 3.2); g.did(kind); return true; }
    const q = target(kind === 'cross' ? 9 : 7); if (!q) { if (g.hunter.powers.drive(kind)) { if (kind === 'water') { const f = s.pyre; s.raise = { kind, t: 0, time: 0.8 }; s.tools.water--; s.waterWait = tune.water_wait; s.splash = { t: 0, x: f.x, y: f.y + (f.roll ? -0.5 : 1.35), z: f.z }; g.sound('smash', 0.8, f.x, f.z); g.did(kind); } if (kind === 'cross') { s.raise = { kind, t: 0, time: 1.5 }; s.holy = 1; g.sound('bell', 1.2); } return true; } none(); return false; } if (!g.rite(kind)) return false; const at = q.h || q.o || q.t, y = at.y || 0; s.raise = { kind, t: 0, time: kind === 'cross' ? 1.5 : 0.8 };
    if (kind === 'cross') { s.crossWait = s.crossOf = tune.cross_wait * (1 + 0.08 * Math.max(0, s.look - 2)); s.holy = 1; g.sound('bell', 1.2); g.sound('scream', 0.9, at.x, at.z); } else { s.tools.water--; s.waterWait = tune.water_wait; s.splash = { t: 0, x: at.x, y: y + 1.35, z: at.z }; g.after(0.3, () => { g.sound('smash', 0.8, at.x, at.z); g.sound('scream', 0.6, at.x, at.z); }); }
    if (q.h) g.hunter.hurt(kind); else if (q.o) at.eye = 9; else { if (kind === 'water') s.pyre = { t: 0, x: at.x, y, z: at.z, turn: Math.atan2(s.x - at.x, s.z - at.z), roll: 0, mode: 'rage' }; at.gone = kind === 'cross' ? 14 : 18; at.eye = 0; s.figure = null; }
    if (kind === 'water' && s.pyre) g.teach('burns', 'The holy water burns her to ash! For a while I am safe.', 'you', 3.6);
    g.progress(); g.did(kind); return true;
  }
  // "Marta!" She hears her own name, and for some seconds she stands still. She does not have to be seen
  function call() {
    const s = g.s, h = s.hunt, o = s.post, near = q => q && !(q.gone > 0) && !(q.banish > 0) && Math.abs((q.y || 0) - s.y) < 2.2 && Math.hypot(q.x - s.x, q.z - s.z) < 11; if (!near(h) && !near(o)) { g.sound('click'); if (!s.line) g.say('She is too far away to hear me.', 'you', 2); return false; }
    s.tools.name--; g.say('Marta!', 'you', 1.8); g.sound('chime', 0.8); if (near(h)) g.hunter.hurt('name'); else o.wait = tune.name_holds; g.after(1.9, () => g.say('My name ... Who said my name?', 'sister', 2.8)); g.progress(); return true;
  }
  // when he takes hold of the player, a cool cross makes it easier to break free
  function held(q) { const s = g.s; if (!s.tools || !s.tools.cross || s.crossWait > 0 || !q.can) return; q.need = Math.ceil(q.need / 2); s.crossWait = s.crossOf = tune.cross_wait; g.say('The cross helps me!', 'you', 1.8); }
  const near = (x, y, z, more = 0) => { const c = g.s.candle; return !!c && Math.abs(c.y - y) < 1 && Math.hypot(c.x - x, c.z - z) < c.wide + more; };
  function update(dt) {
    const s = g.s; if (s.waterWait > 0) s.waterWait -= dt; if (s.crossWait > 0 && (s.crossWait -= dt) <= 0) { s.crossWait = 0; g.sound('bell', 0.35); } if (s.raise && (s.raise.t += dt) >= s.raise.time) s.raise = null; s.holy = Math.max(0, (s.holy || 0) - dt / 1.5); if (s.splash && (s.splash.t += dt) > 1.2) s.splash = null;
    const c = s.candle; if (c) { if (near(s.x, s.y, s.z)) s.fear = Math.max(0, s.fear - dt / 9); if ((c.t -= dt) <= 0) { s.candle = null; g.sound('breath', 0.5, c.x, c.z); g.sign('The candle has burnt down.', c.x, c.z); } }
  }
  const show = () => { const s = g.s; return s && s.tools ? [s.tools.cross ? s.crossWait > 0 ? Math.round((1 - s.crossWait / s.crossOf) * 20) / 20 : 1 : -1, s.tools.water, s.tools.candle, s.tools.name, s.waterWait > 0 ? Math.round((1 - s.waterWait / tune.water_wait) * 20) / 20 : 1].join() : ''; };
  return { start, use, held, near, update, show };
}

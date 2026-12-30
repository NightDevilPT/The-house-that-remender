// The rules: walking, looking, using things, fear, torch, text, scenes and saving. What happens in a chapter is in chapters/.
import { createView } from './view.js';
import { CONFIG, tune } from './config.js';
import { CHAPTERS, built } from './chapters/index.js';
import { floorAt, roomAt, ROOMS } from './villa.js';
import { fetchVoices, readyVoices, waiting, voiceOf, speak, steer, hush, duck, state } from './voice.js';
import { startAudio, stopAudio, sound, note, ambience, setVolume, listen, haunt } from './sound.js';
import { createTools, TOOLS } from './tools.js';
import { portal, startPortal } from './portal.js';
import { loadSettings, setSetting } from './settings.js';
import { finished, progress } from './progress.js';
import { createStalker } from './stalker.js';
import { knows, learn } from './known.js';
import { isHers, whoNow } from './who.js';
import { LOOKS } from './horror.js';
import { lowers, eyesAt } from './queen.js';
import { startMind, stareTime, presses, used, walked, lose, won, knowsWay } from './mind.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, SMOOTH = { both: t => t * t * (3 - 2 * t), in: t => t * t };

export function createGame(canvas, stage) {
  startPortal(); loadSettings(); portal.load(true);
  const view = createView(canvas), props = view.props, doors = Object.fromEntries(view.doors.map(d => [d.id, d])), params = new URLSearchParams(location.search);
  const gone = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: gone.signal, ...o });
  const home = JSON.stringify([props, view.doors.map(d => ({ k: 0, goal: 0, lock: d.lock, rate: 0.75, broken: 0 }))]); // everything as it was built
  let scene = 'title', chapter = CHAPTERS[0], s = null, things = [], timers = [], tweens = [], cut = null, loaded = false, failed = '', result = null, lost = '', caught = false, paper = null;
  let touch = matchMedia('(pointer: coarse)').matches || params.get('touch') === '1', sideways = false, turned = false, stickBox = null, frozen = false;
  const down = new Set(), fingers = new Map(), stick = { x: 0, y: 0, run: false }, listeners = new Set(); let shown = {}, shownText = '', dragging = false;
  portal.onReady(() => { loadSettings(); publish(); }); // settings saved with the CrazyGames account

  const doors_at = (x, z) => Object.values(doors).find(d => d.near && Math.hypot(d.near[0] - x, d.near[1] - z) < 0.35 && Math.abs(d.y - s.y) < 1.5), hearing = (x, y, z) => { const c = s.camera; return Math.hypot(x - c.x, y - c.y, z - c.z) < 1 || hunter.clear(c.x, c.y, c.z, x, y, z); };
  // Every moment: where the ear is, what the ghost does, and now and then a sound somewhere in the old house
  let muffled = 0, muffleT = 0; function hear(dt) {
    if (murmurs.length) { const l = murmurs; murmurs = []; if (!s.spoken) for (const q of l) play1(...q); }
    const c = s.camera, f = s.figure, h = s.hunt; listen({ x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch, outside: s.room === 'outside' });
    if (!f || s.dawn > 0 || (scene === 'cut' && !g.big)) haunt(null); else { if ((muffleT -= dt) <= 0) { muffleT = 0.2; muffled = !hearing(f.x, f.y + 1.6, f.z); } haunt({ x: f.x, y: f.y + 1.7, z: f.z, dull: muffled, speed: f.speed || 0, rage: s.grab || f.mode === 'rage' ? 1 : clamp((s.look || 2) / 14 + (h && h.near < 4 ? 0.35 : 0)) }); }
    if (scene !== 'play' || s.quiet || s.room === 'outside' || f || s.dawn > 0) return; if (s.eerie === undefined) s.eerie = 14; if ((s.eerie -= dt) > 0 || s.spoken) return; s.eerie = 18 + Math.random() * 26; const a = Math.random() * 6.28, r = 5 + Math.random() * 7, what = ['thud', 'groan', 'moan', 'drag', 'groan'][Math.floor(Math.random() * 5)]; sound(what, what === 'moan' ? 0.5 : 0.6, { x: s.x + Math.cos(a) * r, y: s.y + (Math.random() < 0.4 ? 3.6 : 1), z: s.z + Math.sin(a) * r, dull: true });
  }
  // ==== What a chapter can call ===============================================================================================
  // ---- Voices: one at a time. While somebody speaks, the clock of a scene and the planned events go slower, so that the next one waits for the last word
  const mayTalk = () => tune.voices && tune.sound && !portal.muted;
  function talk([id, hold], secs, who, at) { s.spoken = { id, hold, t: 0, pace: Math.min(1, secs / hold), who, at }; speak(id); murmurs = []; }
  function quiet() { if (s && s.spoken) { if (s.spoken.t < s.spoken.hold - 0.1) s.cutOff = (s.cutOff || 0) + 1; s.spoken = null; } hush(); }
  function mouth(v) { if (v.at) return v.at; const f = s.figure || (s.hunt && !(s.hunt.gone > 0) ? s.hunt : null), k = s.kin || [], p = v.who === 'child' ? s.child : v.who === 'figure' ? f : v.who === 'dad' ? k[0] : v.who === 'mum' ? k[1] : v.who === 'sister' ? s.cast && s.cast.marta : null; return p ? [p.x, p.z] : null; }
  function talking(dt) {
    const v = s.spoken; if (v) { if (!mayTalk()) quiet(); else { const m = mouth(v), c = s.camera; if (m) { const x = m[0] - c.x, z = m[1] - c.z, l = Math.hypot(x, z) || 1; steer((x * Math.cos(c.yaw) - z * Math.sin(c.yaw)) / l * Math.min(1, l / 2) * 0.55); } if ((v.t += dt) >= v.hold) { s.spoken = null; duck(false); } } }
    if (!s.spoken && s.next.length && scene === 'play' && !s.grab && (s.wait2 = (s.wait2 || 0) - dt) <= 0) { const [text, who, secs, ...rest] = s.next.shift(), l = s.next; g.say(text, who, secs, ...rest); s.next = l; s.wait2 = s.spoken ? 0 : Math.min(secs, 2.4); }
  }
  function play1(name, vol, x, z, y) { if (x === undefined) return sound(name, vol); const f = s.figure, d = doors_at(x, z); if (y === undefined) y = f && Math.hypot(f.x - x, f.z - z) < 0.6 ? f.y + (name === 'run' || name === 'tread' ? 0.1 : 1.7) : d ? d.y + 1.1 : s.y + 1.2; sound(name, vol, { x, y, z, dull: !d && !hearing(x, y, z) }); }
  let murmurs = []; const MURMUR = { whisper: 1, moan: 1, tape: 1 }; // sounds that stand for a voice: only when nobody really speaks
  const g = {
    get s() { return s; }, props, doors, tune, big: true, random: Math.random,
    goal(k) { s.step = k; s.idle = 0; s.guideT = 0; publish(); }, progress() { s.idle = 0; },
    // A line on the screen, and its voice if there is a recording. at: [x, z] where it comes from, if not from the one who speaks.
    // In the middle of play a new line waits until the voice has finished, but never when she attacks
    say(text, who = 'you', secs = 3.5, vars, at) {
      const v = mayTalk() && voiceOf(chapter.n, text); if (scene === 'play' && s.spoken && !s.spoken.at && s.spoken.who !== 'crowd' && !s.grab && !s.brace && !['figure', 'crowd'].includes(who) && s.next.length < 3) { s.next.push([text, who, secs, vars, at]); return; }
      if (scene === 'play') s.next = []; if (v || (scene === 'play' && s.spoken)) quiet(); s.line = { text, who, t: v ? Math.max(secs, v[1] + 0.35) : secs, vars }; if (v) talk(v, secs, who, at); else { const need = Math.min(4.2, 0.9 + 0.05 * text.length); s.readT = need > secs ? { t: need, pace: secs / need } : null; s.line.t = Math.max(secs, need); } publish();
    },
    voice(id, who = 'story', at) { const v = mayTalk() && voiceOf(chapter.n, id); if (!v) return false; quiet(); talk(v, v[1], who, at); return true; }, // a whole recorded scene, or a sound. The chapter shows the texts itself
    sign(text, x, z, vars) { const k = 'sign ' + text + (vars ? vars.a : ''); if (s.done[k] && tune.sound && !/breath/.test(text)) return; s.done[k] = true; s.sign = { text, t: 3.2, vars, side: x === undefined ? 0 : Math.sign(Math.round(side(x, z) * 2)) }; publish(); }, // what a player without sound has to know. With sound every one comes only once in a chapter
    // a hint that teaches something new: only the first time in the whole game, also not again in a later chapter
    teach(key, text, who, secs, vars) { if (knows(key)) return false; learn(key); if (text) g.say(text, who, secs, vars); return true; }, knows, note(f) { note(f); },
    // x, z, y: where it comes from. Without y: from her, from the door that stands there, or from the player's own height
    sound(name, vol = 1, x, z, y) { if (MURMUR[name]) { murmurs.push([name, vol, x, z, y]); return; } play1(name, vol, x, z, y); },
    clue(id, then) { const fresh = !s.clues.includes(id), p = chapter.papers && chapter.papers[id]; if (fresh) { s.clues.push(id); s.idle = 0; } sound('paper', 0.6); if (p) { paper = { id, then }; s.line = null; quiet(); s.next = []; leave('paper'); } else g.say(chapter.clues[id][1], 'clue', 7); }, // what can be read opens large on the screen, and the game waits
    open(id, then) { paper = { id, then }; sound('paper', 0.6); s.line = null; quiet(); s.next = []; leave('paper'); }, // a paper that is not a clue: the photos of chapter 7
    battery() { s.battery = Math.min(1, s.battery + tune.battery_more); g.teach('battery', 'A battery. The torch lasts longer now.', 'you', 2.5); },
    once(k) { if (s.done[k]) return false; return s.done[k] = true; },
    gap(secs = tune.scare_gap) { return s.t - s.lastScare > secs * (tune.scares === 1 ? 2 : 1); },
    fright(k) { s.fear = Math.min(0.92, s.fear + k * (tune.easy ? tune.fear_easy : 1)); },
    scare(k, shake) { s.lastScare = s.t; g.fright(k); if (shake) g.shake(shake, 0.6); s.guard = 0.9; if (tune.scares) sound('heart', 1); },
    shake(k, secs) { s.shake = Math.max(s.shake, k); s.shakeT = secs; }, lightning(k = 1) { s.flash = k * 0.62; s.again = 0.17; s.flashK = k * 0.5; },
    after(secs, f) { timers.push({ t: secs, f }); }, tween(o, to, secs, way = 'both') { for (const w of tweens) if (w.o === o) for (const k in to) delete w.to[k]; tweens.push({ o, to: { ...to }, from: Object.fromEntries(Object.keys(to).map(k => [k, o[k] ?? 0])), t: 0, secs, way }); },
    // does the player look at this place? k: 1 = exactly, 0.5 = anywhere on the screen
    sees(x, y, z, k = 0.6) { const dx = x - s.x, dy = y - s.y - eyes(), dz = z - s.z, l = Math.hypot(dx, dy, dz) || 1, c = Math.cos(s.pitch); return (-dx * Math.sin(s.yaw) * c + dy * Math.sin(s.pitch) - dz * Math.cos(s.yaw) * c) / l > k; },
    behind(d, r) { for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) for (const l of [d, d * 0.85, d * 1.2, d * 1.5]) { const x = s.x + Math.sin(s.yaw + a) * l, z = s.z + Math.cos(s.yaw + a) * l; if (!blocked(x, z, r + 0.05) && !blocked((x + s.x) / 2, (z + s.z) / 2, 0.05) && Math.abs(floorAt(x, z, s.y) - s.y) < 0.05) return [x, z]; } return null; },
    floor: (x, z) => floorAt(x, z, s.y),
    item(id, shape, room, o = {}) { view.item(id, shape, room, o.red); s.items[id] = { x: 0, y: 0, z: 0, room, show: false, ...o }; }, put(id, room, o) { view.itemRoom(id, room); Object.assign(s.items[id], { room }, o); },
    flicker() { if (s.blinking) return; s.blinking = 1; const keep = [...s.power]; let mine = s.power; [[0, 0.1], [0.14, 0.7], [0.26, 0.05], [0.5, 0.8], [0.6, 0.05], [0.85, 1]].forEach(([d, k]) => g.after(d, () => { if (s.power === mine) mine = s.power = keep.map(v => v * k); /* else a chapter has set other lamps meanwhile: they stay */ if (k === 1) s.blinking = 0; })); }, // all lamps blink
    // the tall figure: it is seen for the first time, or it touches the player
    met(h, d) { if (chapter.met) chapter.met(g, h, d); if (s.tools.cross && !(s.crossWait > 0) && !s.line) g.teach('use cross', 'The cross! I must hold it up.', 'you', 3); }, touch(h, sudden, over) { grab(h, sudden, over); }, struck() { if (chapter.struck) chapter.struck(g); },
    camera(x, y, z, yaw, pitch, zoom = 0) { Object.assign(s.camera, { x, y, z, yaw, pitch, zoom, roll: 0 }); }, passed: (t, a) => t >= a && cut.before < a,
    show(name, then) { play(name, () => { scene = 'play'; then(); publish(); }); }, // a short scene in the middle of a chapter
    panel(k) { quiet(); leave(k); }, // a page over the game, such as the wheels of the safe. The game waits
    blocked: (x, z, r) => blocked(x, z, r), rite: kind => !chapter.rites || chapter.rites(g, kind), did: kind => { if (chapter.did) chapter.did(g, kind); }, // holy things that must be used in one order
    finish() { play('end', () => { won(s); result = score(); if (tune.voices) fetchVoices(chapter.n + 1); leave('won'); sound('done'); }); },
  };
  const hunter = g.hunter = createStalker({ view, g });
  const tools = g.tools = createTools({ view, g });
  const side = (x, z) => { const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz) || 1; return (dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)) / l; };
  function score() { const secs = Math.round(s.clock), all = s.clues.length === Object.keys(chapter.clues).length, fast = secs <= chapter.target, calm = chapter.hunted ? !s.grabs : s.top < 0.75, stars = [all, fast, calm].filter(Boolean).length; return { secs, all, fast, calm, stars, missed: Object.keys(chapter.clues).filter(k => !s.clues.includes(k)), clues: s.clues.length, of: Object.keys(chapter.clues).length, ...finished(chapter.n, secs, stars) }; }

  // ==== Start, scenes, end =====================================================================================================
  function reset() {
    quiet(); murmurs = [];
    const [P, D] = JSON.parse(home); for (const k in P) Object.assign(props[k], { fall: 0 }, P[k]); view.doors.forEach((d, i) => Object.assign(d, D[i])); view.clearItems(); timers = []; tweens = []; cut = null; g.big = tune.scares > 0;
    const a = chapter.start; s = { t: s ? s.t : 0, clock: 0, look: chapter.n, x: a.x, y: floorAt(a.x, a.z, a.y || 0), z: a.z, yaw: a.yaw, pitch: 0.05, vx: 0, vz: 0, bob: 0, steps: 0, room: 'outside', step: '', idle: 0, helped: 0, clues: [], done: {}, items: {}, prints: [], line: null, spoken: null, readT: null, next: [], sign: null, near: null, reach: null,
      camera: { x: a.x, y: 1, z: a.z, yaw: a.yaw, pitch: 0, roll: 0, zoom: 0 }, fear: 0, low: 0, duck: false, stuck: 0, brace: null, music: 0, musicWait: 0, hasMusic: 0, soon: 1, top: 0, battery: 1, torch: true, beam: 1, dead: 0, running: false, breath: 1, tired: false, back: 0, guard: 0, shake: 0, shakeT: 0, flash: 0, again: 0, nextFlash: 12, lastScare: -20, follow: 0, power: [0, 0, 0, 0, 0, 0, 0, 0], sway: 0, figure: null, black: 0, hands: true, asked: { move: !knows('move'), look: !knows('look'), torch: !knows('torch') }, moved: 0, looked: 0, faint: 0, beat: 0, count: 0, child: null, hunt: null, grab: null, hide: null, holding: false, rage: 1, grabs: 0, chances: tune.chances + (tune.easy ? 1 : 0) }; startMind(s); hunter.sleep(); caught = false;
    chapter.setup(g); things = [...chapter.things(g), ...tools.start(chapter.n)]; hunter.map(); s.guide = null; s.guideT = 0; paper = null;
  }
  function play(name, then) { quiet(); s.readT = null; s.next = []; s.grab = s.brace = null; cut = { name, t: 0, before: -1, then, ...chapter.cuts[name] }; s.hands = false; s.near = null; s.line = s.sign = null; s.glow = s.splash = s.pyre = null; s.prints = []; release(); scene = 'cut'; publish(); }
  function endCut() { const c = cut; cut = null; s.readT = null; quiet(); s.line = null; s.black = s.white = s.photo = 0; s.hands = true; s.shake = 0; s.flash = 0; s.figure = null; c.then(); publish(); }
  function skip() { if (scene !== 'cut' || !cut) return; if (cut.before < 0) cut.frame(0, g); /* the first moment sets the scene: never leave it out */ endCut(); }
  function begin(n = 1, story = true) { if (sideways || !loaded || !built(n)) return; chapter = CHAPTERS[n - 1]; if (chapter.people) view.peopleReady(chapter.people).catch(e => console.warn('The people did not load:', e.message)); startAudio(); setVolume(); if (tune.voices) readyVoices(n); reset(); const go = () => { scene = 'play'; s.black = 0; if (chapter.go) chapter.go(g); publish(); }; lockMouse(); if (story) play('open', go); else go(); }
  // ==== The figure has the player: press fast to break free ====
  function grab(h, sudden = 0, over = false) { // sudden: she leapt at him. He can always break free, and it does not cost a chance
    if (scene !== 'play' || s.grab || s.faint || s.stuck) return; if (!sudden && chapter.retry && chapter.retry(g, 'caught')) return lose(s); s.pyre = null; s.grab = { t: 0, n: 0, dx: 0, dz: 0, can: !!sudden || s.chances > 0, need: s.need || presses(s), arm: s.arm || 0, sudden, over }; s.arm = 0; if (!over) s.grabs++; /* who hangs from the ceiling cannot be avoided: no star is lost */ s.near = null; s.reach = null; s.line = s.sign = null; s.back = 0; release(); s.guard = 0; s.vx = s.vz = 0; quiet(); s.next = [];
    const l = Math.hypot(h.x - s.x, h.z - s.z), a = l > 0.05 ? (h.x - s.x) / l : Math.sin(s.yaw), b = l > 0.05 ? (h.z - s.z) / l : Math.cos(s.yaw); Object.assign(s.grab, { dx: a, dz: b }); h.x = s.x + a * (s.grab.arm || tune.grab_near); h.z = s.z + b * (s.grab.arm || tune.grab_near); /* arm: it stands inside the wall, only its arms come out */ h.y = s.y; h.turn = Math.atan2(-a, -b);
    sound(g.big ? 'sting' : 'dread', 1.1); g.sound(s.look > 3 ? 'roar' : 'shriek', 1, h.x, h.z, s.y + 1.7); g.shake(0.03, 0.5); g.flicker(); if (s.grab.can && !sudden) s.chances--; s.lastScare = s.t; tools.held(s.grab); publish();
  }
  // ==== Holding a door shut: k is how far it is open (1: lost). A chapter starts it with s.brace and hears of the end of each push ====
  function braced(dt) { const b = s.brace; s.vx = s.vz = 0; s.near = null; b.t += dt; if (b.wait > 0) { b.wait -= dt; b.k = Math.max(0, b.k - dt * 0.25); return chapter.bracing(g, dt); } b.on += dt; b.k += b.force * (0.9 + 0.3 * Math.sin(b.t * 5)) * dt; chapter.bracing(g, dt); if (b.k >= 1) chapter.broken(g); else if (b.on >= b.secs) chapter.kept(g); }
  function press() { if (scene === 'play' && s.brace) { const b = s.brace; if (b.wait > 0) return; b.k = Math.max(0, b.k - tune.brace_press); b.hit = 0.12; sound('sheet', 0.4); s.shake = Math.max(s.shake, 0.007); s.shakeT = 0.08; return publish(); } const q = s && s.grab; if (scene !== 'play' || !q || !q.can || q.t < 0.35 || s.faint) return; q.n++; sound('sheet', 0.5); s.shake = Math.max(s.shake, 0.012); s.shakeT = 0.1; if (q.n >= q.need) { s.grab = null; s.guard = 0.9; if (chapter.loose && !q.sudden) { g.tween(s, { pitch: 0.05 }, 0.45); sound('slam', 0.7); chapter.loose(g, q); return publish(); } g.tween(s, { pitch: 0.05 }, 0.45); sound('slam', 0.7); hunter.push(); s.fear = Math.min(s.fear, 0.6); g.teach('push', 'Go! She stands still for a moment.', 'you', 3); } publish(); }
  function held(dt) {
    const q = s.grab, h = s.hunt; if (!h) { s.grab = null; return; } q.t += dt; const yaw = Math.atan2(-q.dx, -q.dz), d = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)), a = 1 - Math.exp(-dt * 11); s.yaw += d * a; s.pitch = mix(s.pitch, q.over ? 0.06 : tune.grab_look, a); s.vx = s.vz = 0; s.near = null;
    s.figure = { x: h.x, y: h.y - lowers(s) * Math.min(1, q.t * 3), z: h.z, turn: h.turn, mode: 'grab', prey: { x: s.x, y: s.y + tune.eye - 0.24, z: s.z } }; if (q.sudden && !q.over && !q.arm) { const far = tune.grab_near + 0.14 + 0.6 * Math.exp(-q.t * 7); s.figure.x = s.x + q.dx * far; s.figure.z = s.z + q.dz * far; } /* her face comes in from a little further away */ if (q.over) Object.assign(s.figure, { x: s.x + q.dx * 0.95, z: s.z + q.dz * 0.95, y: s.y + tune.eye + eyesAt(s) + 0.02 * Math.sin(q.t * 9), roll: Math.PI, mode: 'reach', lit: 0.9 }); if (q.t > (q.can ? tune.grab_time : 1.5)) { caught = true; faint('Turn round as soon as you hear a breath behind you.'); }
  }
  function faint(why) { if (chapter.retry && chapter.retry(g, 'faint')) return lose(s); lost = why; quiet(); s.next = []; s.faint = 0.001; timers = []; /* nothing may begin any more */ s.near = null; s.guard = 0; release(); sound('dread'); publish(); }
  function over() { lose(s); leave('over'); ambience(false); portal.ad(lost); }
  function leave(to) { scene = to; release(); if (document.pointerLockElement && to !== 'paper') document.exitPointerLock(); publish(); }
  function release() { down.clear(); fingers.clear(); dragging = false; stick.x = stick.y = 0; stick.run = stick.hold = stick.back = false; showStick(null); }
  const PAUSES = ['pause', 'info', 'notes', 'safe', 'case', 'proof', 'paper'];
  function pause(to = 'pause') { if (scene !== 'play' || s.faint) return; leave(to); stopAudio(); }
  function resume() { if (!PAUSES.includes(scene) || sideways) return; const done = scene === 'paper' && paper && paper.then; scene = 'play'; startAudio(); if (tune.voices) readyVoices(chapter.n); /* they may just have been switched on */ lockMouse(); if (paper) { sound('paper', 0.4); paper = null; } if (done) done(); publish(); }
  function take() { if (scene !== 'paper' || !paper || !chapter.take) return; const id = paper.id; paper.then = () => chapter.take(g, id); resume(); }
  function toTitle() { reset(); leave('title'); }

  // ==== Moving =================================================================================================================
  function blocked(x, z, r = 0.27) {
    const y = s.y, hit = (a, b, c, d, y0, y1) => y + 1.6 > y0 && y + 0.35 < y1 && x > a - r && x < c + r && z > b - r && z < d + r;
    for (const q of view.house.solids) if (hit(...q)) return true; for (const d of view.doors) { const [a, b, c, e, y0, y1] = d.box; if (d.k < 0.55 && hit(a, b, c, e, y0, y1)) return true; }
    for (const k in props) { const p = props[k]; if (p.show && p.solid && hit(p.x - p.solid[0], p.z - p.solid[1], p.x + p.solid[0], p.z + p.solid[1], p.y, p.y + p.solid[2])) return true; }
    if (s.fires) for (const f of s.fires) if (f[4] && Math.abs(f[1] - y) < 1.5 && Math.hypot(x - f[0], z - f[2]) < f[4] + r - 0.17) return true;
    return !!s.gateShut && z > 23.4 && z < 24.4 && y < 1;
  }
  const key = (...k) => k.some(q => down.has(q)), WALK = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
  const canDuck = () => !!(chapter.low && chapter.low(s)), eyes = () => tune.eye - 0.84 * s.low; // bending down: only where a chapter needs it
  function duck() { if (scene !== 'play' || !canDuck() || s.stuck) return; s.duck = !s.duck; learn('duck'); sound('sheet', 0.3); publish(); }
  // Holes in the floor: who runs, jumps over them. Who only walks stops at the edge, and climbs over after a moment
  function leap(dt) { const l = s.leap; l.t += dt; const k = Math.min(1, l.t / l.secs); s.x = mix(l.x0, l.x1, k); s.z = mix(l.z0, l.z1, k); s.y = mix(s.y, floorAt(s.x, s.z, s.y), 1 - Math.exp(-dt * 13)); s.hop = Math.sin(k * Math.PI) * (l.run ? 0.34 : -0.45); if (k >= 1) { s.leap = null; s.hop = 0; s.safe = [s.x, s.z]; sound('step', 1.4); g.shake(0.008, 0.2); } }
  function atHole(dt, X, Z, moving) {
    const q = s.holes.find(q => Math.abs(q.y - s.y) < (q.slope || 0.8) && X > q.x0 - 0.12 && X < q.x1 + 0.12 && Z > q.z0 - 0.12 && Z < q.z1 + 0.12); if (!q) { s.edgeT = 0; return false; }
    const ax = q.axis, a = ax === 'x' ? q.x0 : q.z0, b = ax === 'x' ? q.x1 : q.z1, from = ax === 'x' ? s.x : s.z, go = ax === 'x' ? s.vx : s.vz, to = from < (a + b) / 2 ? b + 0.42 : a - 0.42; if (!moving || go * (to - from) <= 0) return false; const x1 = ax === 'x' ? to : s.x, z1 = ax === 'x' ? s.z : to;
    s.edgeT = (s.edgeT || 0) + dt; if (!s.running && s.edgeT < 0.7) { g.teach('jump', 'A hole! When I run, I jump over it.', 'you', 3); s.vx = s.vz = 0; return true; }
    s.leap = { t: 0, secs: s.running ? 0.42 : 1.3, run: s.running, x0: s.x, z0: s.z, x1, z1 }; s.edgeT = 0; sound('sheet', 0.5); return true; }
  function walk(dt) {
    if (s.leap) return leap(dt);
    let fx = (key('KeyD', 'ArrowRight') ? 1 : 0) - (key('KeyA', 'ArrowLeft') ? 1 : 0) + stick.x, fz = (key('KeyS', 'ArrowDown') ? 1 : 0) - (key('KeyW', 'ArrowUp') ? 1 : 0) + stick.y; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const want = (key('ShiftLeft', 'ShiftRight') || stick.run) && l > 0.4; if (s.breath <= 0) s.tired = true; if (s.breath > 0.4) s.tired = false; s.running = want && !s.tired; walked(s, dt); if (s.running && s.hunt) used(s, 'run', dt); s.breath = clamp(s.breath + (s.running ? -dt / tune.run_time : dt / tune.run_rest));
    const smog = canDuck(); if (smog) s.running = false; const v = s.duck ? tune.duck_speed : smog ? tune.smoke_speed : s.running ? tune.run_speed : tune.walk_speed, c = Math.cos(s.yaw), t = Math.sin(s.yaw), a = 1 - Math.exp(-dt * 10); s.vx = mix(s.vx, (fx * c + fz * t) * v, a); s.vz = mix(s.vz, (fz * c - fx * t) * v, a);
    if (s.holes && atHole(dt, s.x + s.vx * dt * 2, s.z + s.vz * dt * 2, l > 0.3)) return;
    // something was put on this place (a chair, a door): go back to the last free one
    if (blocked(s.x, s.z)) { if (s.safe && !blocked(...s.safe)) [s.x, s.z] = s.safe; else for (let r = 0.15; r < 1.6; r += 0.15) { let ok = false; for (let q = 0; q < 6.28 && !ok; q += 0.4) if (!blocked(s.x + Math.cos(q) * r, s.z + Math.sin(q) * r)) { s.x += Math.cos(q) * r; s.z += Math.sin(q) * r; ok = true; } if (ok) break; } } else s.safe = [s.x, s.z];
    const X = s.x + s.vx * dt, Z = s.z + s.vz * dt, tall = s.hunt && !(s.hunt.gone > 0) && s.hunt, ok = (x, z) => !blocked(x, z) && !(tall && Math.abs(tall.y - s.y) < 1 && Math.hypot(x - tall.x, z - tall.z) < 0.8 && Math.hypot(x - tall.x, z - tall.z) < Math.hypot(s.x - tall.x, s.z - tall.z)) && /* nobody walks through the figure */ Math.abs(floorAt(x, z, s.y) - s.y) < 0.6; if (ok(X, s.z)) s.x = X; else s.vx = 0; if (ok(s.x, Z)) s.z = Z; else s.vz = 0;
    s.y = mix(s.y, floorAt(s.x, s.z, s.y), 1 - Math.exp(-dt * 13)); const speed = Math.hypot(s.vx, s.vz); s.bob += speed * dt; s.moved += speed * dt; const n = Math.floor(s.bob / 0.86);
    if (n !== s.steps) { s.steps = n; const out = s.room === 'outside' && s.z > 10.4; sound(out ? 'grass' : s.running ? 'run' : 'step', 0.8); if (!out && Math.random() < 0.10) sound('board', 0.8); if (s.follow > 0) echo(0.30); }
    if (s.follow > 0) { s.follow -= dt; if (speed < 0.3 && s.still < 0.3 && s.still + dt >= 0.3) { echo(0.05); echo(0.55); } } s.still = speed < 0.3 ? (s.still || 0) + dt : 0;
  }
  const echo = d => g.after(d, () => g.sound('step', 1.3, s.x + Math.sin(s.yaw) * 2.2, s.z + Math.cos(s.yaw) * 2.2));

  // ==== Using things ===========================================================================================================
  // which room is behind a door, seen from where the player stands
  const behind = d => { const r = ROOMS.find(r => r.id === (s.room === d.id ? d.room : d.id)); return r ? r.name : ''; };
  // What has been read can be read again in the same place. ids: the papers and clues of this thing, one after the other
  const oldOnes = q => s.quiet || (s.items[q.id] && !s.items[q.id].show) ? [] : (q.again || [q.clue || q.id]).filter(k => s.clues.includes(k) && chapter.clues[k]);
  function reread(ids) { const [k, ...rest] = ids; if (!k || scene !== 'play' || s.grab || s.faint || s.stuck || s.hide) return; const p = chapter.papers && chapter.papers[k]; if (p) g.open(k, () => rest.length && g.after(0.3, () => reread(rest))); else { sound('paper', 0.6); g.say(chapter.clues[k][1], 'clue', 7); } }
  // Every thing that can be used now, in this room. Those of the story always win over those that have been read
  function usable() { const l = []; for (const q of things) { const room = typeof q.room === 'function' ? q.room() : q.room; if (room && room !== s.room) continue; if (!q.when || q.when()) { l.push([q, !!(q.old && q.old())]); continue; } const ids = oldOnes(q); if (ids.length) l.push([{ ...q, first: 0, push: 0, hold: undefined, label: chapter.papers && chapter.papers[ids[0]] ? 'Read it again' : 'Look at it again', act: () => reread(ids) }, true]); } return l; }
  // The soft light on things near the player: warm for what can be taken or read, blue for a clue about the nun, weak when it has been read
  const NOGLOW = /^(hide|gap|hatch|dig|cupboard|hand)/, GLOW = 4.6;
  function glow(dt) {
    if (s.whoT > 0) s.whoT -= dt; if ((s.glowT = (s.glowT || 0) - dt) > 0) return; s.glowT = 0.15; s.glow = [];
    const known = whoNow(s, chapter.n); if (s.whoN !== undefined && known > s.whoN) s.whoT = 6; s.whoN = known; if (!tune.glow || s.hide) return;
    for (const [q, old] of usable()) { if (q.push || NOGLOW.test(q.id)) continue; const [x, y, z] = q.at(), d = Math.hypot(x - s.x, y - s.y - 1, z - s.z); if (d > GLOW) continue; const her = isHers(chapter.n, q), here = s.near && s.near.id === q.id; s.glow.push({ id: q.id, x, y, z, her, k: clamp((GLOW - d) / 1.4) * (old ? 0.35 : here ? 0.6 : 1) * (tune.glow > 1 ? 1.7 : 1) }); if (!old && d < 3 && s.clock > 8 && !s.line && !s.hunt) g.teach('glow', 'What glows can be taken or read. A blue glow is a clue about her.', 'clue', 5); }
  }
  function look() {
    let best = 0, found = null; const eye = s.y + eyes(), c = Math.cos(s.pitch), dir = [-Math.sin(s.yaw) * c, Math.sin(s.pitch), -Math.cos(s.yaw) * c];
    const test = (q, at, first, far = tune.reach, old = false) => { const dx = at[0] - s.x, dy = at[1] - eye, dz = at[2] - s.z, flat = Math.hypot(dx, dz), l = Math.hypot(dx, dy, dz); if (flat > far || l > far + 0.5) return; const dot = (dx * dir[0] + dy * dir[1] + dz * dir[2]) / l, near = (dx * dir[0] + dz * dir[2]) / (flat || 1) / c; if (dot < (l < 1.1 ? 0.62 : 0.80) && !(near > 0.93 && dot > 0.55)) return; const k = dot * 3 - l * 0.05 + (first ? 0.04 : 0) - (old ? 0.5 : 0); if (k > best) { best = k; found = q; } };
    if (s.back < 0.05 && !s.reach) { for (const [q, old] of usable()) test(q, q.at(), q.first, q.far, old);
      for (const d of view.doors) if (!d.broken && !d.id.startsWith('main') && Math.abs(d.y - s.y) < 0.8) test({ id: 'door_' + d.id, label: d.lock ? 'Try the door' : d.goal > 0.5 ? 'Close the door' : behind(d) ? `Open the door: ${behind(d)}` : 'Open the door', push: 1, at: () => [d.near[0], s.y + 1.1, d.near[1]], act: () => { if (d.lock) { g.sound('locked', 1, d.near[0], d.near[1]); g.say(d.lock, 'you', 2.8); } else { d.goal = d.goal > 0.5 ? 0 : 1; d.rate = 0.9; g.sound(d.goal ? 'door' : 'door_close', 1, d.near[0], d.near[1]); } } }, [d.near[0], s.y + 1.1, d.near[1]], 0, 1.9); }
    s.near = found ? { ...found, label: typeof found.label === 'function' ? found.label() : found.label, act: found.act } : null;
  }
  function hold(dt) { // some things need the button held down: winding the clock
    const q = s.near, on = q && q.hold && !s.back && (down.has('KeyE') || stick.hold); if (on) { s.reach = { at: q.at(), t: 0.27 + 0.05 * Math.sin(s.t * 9), time: 0.6, held: 1, act: () => {} }; q.hold(dt); } s.holding = !!on; }
  // Inside a cupboard: the player only looks out. chapter.hiding says what happens and when it is over
  function hiding(dt) { playing(dt); const h = s.hide; if (!h.told) { h.told = 1; used(s, 'hide'); } h.t += dt; s.vx = s.vz = 0; s.near = null; s.hands = false; s.yaw = h.yaw + clamp(Math.atan2(Math.sin(s.yaw - h.yaw), Math.cos(s.yaw - h.yaw)), -0.45, 0.45); s.pitch = clamp(s.pitch, -0.35, 0.35); chapter.hiding(g, h.t, dt); if (!s.hide) s.hands = true; }
  function use() { if (s.near && s.near.hold) return; if (scene === 'play' && s.hide && s.near && !s.faint) return s.near.act(); /* come out again */ if (scene !== 'play' || s.faint || !s.near || s.reach || s.grab) return; const q = s.near; s.reach = { at: q.at(), t: 0, time: q.push ? 0.6 : 0.55, push: q.push, act: q.act }; }
  // The music box: while it plays, the figure stands still. Then it winds itself up again
  const TUNE = [784, 659, 587, 523, 587, 659, 784, 659, 523, 494, 523, 587, 659, 523, 440, 392, 440, 523, 494, 392];
  function music() { if (scene !== 'play' || !s.hasMusic || s.music > 0 || s.musicWait > 0 || s.stuck || s.grab || s.brace || s.hide) return; s.music = s.musicLen = chapter.musicSecs ? chapter.musicSecs(s) : tune.music_secs * (1 - 0.2 * knowsWay(s, 'music')); s.note = 0; used(s, 'music'); learn('music'); publish(); }
  function playing(dt) { if (s.musicWait > 0) s.musicWait -= dt; if (!(s.music > 0)) return; const n = Math.floor((s.musicLen - s.music) * 2); if (n >= s.note) { s.note = n + 1; note(TUNE[n % TUNE.length]); } if ((s.music -= dt) <= 0) { s.music = 0; s.musicWait = tune.music_wind; sound('click', 0.6); } }
  const tool = k => { if (scene === 'play' && !s.faint && tools.use(k)) learn('used ' + k); publish(); };
  function toggleTorch() { if (scene !== 'play' || s.dead > 0) return; if (s.noTorch) return sound('click'); s.torch = !s.torch; s.askTorch = 0; sound('click'); publish(); }

  // ==== Every frame ============================================================================================================
  function step(dt) {
    s.t += dt; if (cut && cut.name === 'open' && cut.before < 0 && waiting() && (cut.held = (cut.held || 0) + dt) < 4) { s.black = 1; return; } // the first scene waits a moment for its voices
    talking(dt); if (scene !== 'play' && scene !== 'cut') return; if (s.readT && (s.readT.t -= dt) <= 0) s.readT = null; /* a text without a voice also gets the time it takes to read */ const pace = s.spoken ? s.spoken.pace : s.readT ? s.readT.pace : cut && cut.quiet && !mayTalk() ? cut.quiet(cut.t) : 1, slow = dt * pace;
    for (const w of [...tweens]) { w.t += cut ? slow : dt; const k = Math.min(1, w.t / w.secs), e = SMOOTH[w.way](k); for (const q in w.to) w.o[q] = mix(w.from[q], w.to[q], e); if (k >= 1) tweens.splice(tweens.indexOf(w), 1); }
    for (const q of [...timers]) if (timers.includes(q) && (q.t -= slow) <= 0) { timers.splice(timers.indexOf(q), 1); q.f(); if (scene !== 'play' && scene !== 'cut') return; }
    for (const d of view.doors) d.k = d.k < d.goal ? Math.min(d.goal, d.k + dt * d.rate) : Math.max(d.goal, d.k - dt * d.rate);
    if (s.line && (s.line.t -= dt) <= 0) s.line = null; if (s.sign && (s.sign.t -= dt) <= 0) s.sign = null;
    s.flash *= Math.exp(-dt * 7); if (s.again > 0 && (s.again -= dt) <= 0) s.flash = s.flashK * 1.1; if (s.shakeT > 0) s.shakeT -= dt; else s.shake *= Math.exp(-dt * 8); s.guard = Math.max(0, s.guard - dt);
    if (cut) { const c = cut; s.beam = 0; c.t += slow; c.frame(c.t, g); c.before = c.t; if (cut === c && c.t >= c.secs && !s.spoken && !s.readT) endCut(); return; }
    s.clock += dt; const n = roomAt(s.x, s.y + 1, s.z); s.room = n < 0 ? 'outside' : ROOMS[n].id;
    if (s.faint) { s.faint += dt; s.black = clamp((s.faint - 0.6) / 1.4); s.vx = s.vz = 0; if (s.faint > 2.6) return over(); }
    else if (s.grab) held(dt); else if (s.brace) braced(dt); else if (s.stuck) { s.vx = s.vz = 0; s.near = null; } else if (s.hide) hiding(dt);
    else {
      if (s.duck && !canDuck()) s.duck = false; s.low = mix(s.low, s.duck ? 1 : 0, 1 - Math.exp(-dt * 8)); walk(dt); s.back = mix(s.back, key('KeyQ') || stick.back ? 1 : 0, 1 - Math.exp(-dt * 14)); if (s.reach && s.reach.held) s.reach = null; look(); hold(dt); if (scene !== 'play') return;
      if (s.reach && !s.reach.held) { const r = s.reach, before = r.t; r.t += dt; if (before < r.time * 0.42 && r.t >= r.time * 0.42) r.act(); if (r.t >= r.time) s.reach = null; if (scene !== 'play') return; }
      playing(dt); tools.update(dt); chapter.events(g, dt); if (scene !== 'play') return; hunter.update(dt); hunter.pyre(dt); hunter.fade(dt); if (s.grab) return publish(); guide(dt); glow(dt);
      // lightning now and then, always with thunder a little later
      if ((s.nextFlash -= dt) <= 0) { s.nextFlash = 16 + Math.random() * 18; if (!s.quiet && !chapter.deep) { g.lightning(1); const far = 0.7 + Math.random() * 1.6; g.after(far, () => sound('thunder', 1 / (0.6 + far * 0.5))); } }
      // torch and fear
      if (s.dead > 0) s.dead -= dt; const inside = s.room !== 'outside'; if (s.torch && inside && s.step !== 'enter' && !(s.dead > 0)) s.battery = Math.max(0, s.battery - dt / tune.battery_time * (chapter.torch || 1)); const weak = s.battery <= 0, low = s.battery < 0.12 ? 0.75 + 0.25 * Math.sin(s.t * 13) * Math.sin(s.t * 7.7) : 1; s.beam = s.dead > 0 ? 0 : (weak ? tune.torch_weak : 1) * low;
      const lampOn = inside && s.power[{ hall: 0, hallway: 1, living: 2, burnt: 3, dining: 4, kitchen: 5, study: 6, parents: 7, scratched: 8, hideout: 9 }[s.room]] > 0.3, light = s.torch && !(s.dead > 0), easy = tune.easy ? tune.fear_easy : 1, close = s.hunt && s.hunt.near < 5;
      const air = chapter.air ? chapter.air(g) : undefined; if (air !== undefined) s.fear = clamp(s.fear + air * dt * (air > 0 ? easy : 1)); /* smoke and fresh air */ else if (close) s.fear = Math.min(1, s.fear + dt / tune.fear_figure * easy); else if (!inside || lampOn) s.fear = Math.max(0, s.fear - dt / tune.fear_calm); else { const cap = light ? (weak ? tune.fear_weak : tune.fear_torch) : 1, up = dt / tune.fear_dark * easy * (light ? 0.6 : 1); if (s.fear < cap) s.fear = Math.min(cap, s.fear + up); else s.fear = Math.max(cap, s.fear - dt / 30); }
      s.top = Math.max(s.top, s.fear); if (s.fear >= 1) return faint(close ? 'You were near her for too long. Rest where a lamp burns.' : 'You stayed in the dark for too long.');
      s.beat += dt * (1 + s.fear * 1.1); { const by = close ? 1 - s.hunt.near / 6 : 0; s.beat += dt * by * 1.2; if ((s.fear > 0.45 || by > 0.2) && s.beat > 1) { s.beat = 0; sound('heart', Math.max((s.fear - 0.35) * 1.3, by * 0.9)); } }
      // help
      if ((s.idle += dt) > tune.help_after && (s.helped += dt) > 40 && !s.quiet && !close) { s.helped = 0; const h = chapter.help(g); if (h && h[3] && s.idle > tune.help_after * 2 && g.once('help ' + h[3])) g.say(h[3], 'you', 5); if (h && h[2] !== s.room) { g.sound('knock', 0.45, h[0], h[1]); g.sign('A sound comes from the {a}.', h[0], h[1], { a: ROOMS.find(r => r.id === h[2]).name }); } else if (h) { g.sound('bell', 0.4, h[0], h[1]); g.sign('Something is still in this room.', h[0], h[1]); } }
    }
    const speed = Math.min(1, Math.hypot(s.vx, s.vz) / 2), bob = Math.sin(s.bob * 7.3) * 0.016 * speed, f = clamp((s.faint - 0.2) / 1.6); s.camera.x = s.x; s.camera.y = s.y + eyes() + bob + (s.hop || 0) - 0.95 * f * f; s.camera.z = s.z; s.camera.yaw = s.yaw + Math.PI * s.back; s.camera.pitch = s.pitch * (1 - s.back); s.camera.roll = 0.7 * f; s.camera.zoom = s.running ? 4 * speed : 0; if (s.hide && !s.faint) { const h = s.hide; Object.assign(s.camera, { x: h.x, y: h.y + 0.008 * Math.sin(s.t * 1.7), z: h.z }); }
  }

  // ==== What the page shows ====================================================================================================
  // The arrow to the next place. Far away it leads from room to room, in the right room it waits a little, so that there is still something to find
  let mark = null;
  // A small gold star over a hidden clue in this room, or on the door of the next room when a clue is behind it. The arrow never leads to these, and the third star of a chapter needs all of them
  let starBox = null;
  function findStar() {
    s.star = null; if (s.quiet || !chapter.extra) return; let best = 7;
    for (const q of things) { const id = q.clue || q.id; const room = chapter.extra[id]; if (!room || s.clues.includes(id) || (q.clue && !s.photoTurned) || !(q.seen || q.when)()) continue; let [x, y, z] = q.at(); if (room !== s.room) { const o = view.doors.find(o => !o.lock && ((o.id === room && o.room === s.room) || (o.id === s.room && o.room === room)) && Math.hypot(o.near[0] - s.x, o.near[1] - s.z) < 3.6); if (!o) continue; if (o.k < 0.6) [x, y, z] = [o.near[0], o.y + 1.6, o.near[1]]; } const d = Math.hypot(x - s.x, z - s.z); if (chapter.deep && !hunter.clear(s.camera.x, s.camera.y, s.camera.z, x, y, z)) continue; if (d < best) { best = d; s.star = { x, y, z, id }; } }
    if (s.star && best < 4.5 && !s.line) g.teach('star', 'A gold star marks a hidden clue. Find them all for the third star.', 'clue', 4.5);
  }
  function drawStar() {
    if (!starBox) return; const q = scene === 'play' && s.star, c = s && s.camera; let on = !!q && !s.stuck && !s.brace && !s.faint && !s.grab && !s.hide && !(s.near && (s.near.clue || s.near.id) === q.id), x = 0, y = 0;
    if (on) { const dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z, u = Math.sin(c.yaw), v = Math.cos(c.yaw), side = dx * v - dz * u, ahead = -(dx * u + dz * v), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), front = ahead * cp + dy * sp, up = dy * cp - ahead * sp, W = stage.clientWidth, H = stage.clientHeight, k = H / 2 / Math.tan(view.cam.fov * Math.PI / 360); x = W / 2 + side / Math.max(0.01, front) * k; y = H / 2 - up / Math.max(0.01, front) * k; on = front > 0.2 && x > 12 && x < W - 12 && y > 12 && y < H - 12; }
    if (starBox.hidden === on) starBox.hidden = !on; if (on) starBox.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
  function guide(dt) {
    if (s.idle < 0.1) s.sought = {}; const been = s.sought || (s.sought = {}); been[s.room] = (been[s.room] || 0) + dt; /* searching time in each room since the last find */ if ((s.guideT -= dt) > 0) return; s.guideT = 0.2; findStar(); const q = tune.guide && !s.quiet && chapter.guide && chapter.guide(g); if (!q) { s.guide = null; return; }
    const here = q.room === s.room, show = !here || been[s.room] >= (q.wait || 0); if (!show) { s.guide = null; return; } const way = here && Math.hypot(q.x - s.x, q.z - s.z) < 1.9 ? null : hunter.route(q.x, q.floor || 0, q.z), to = way && way.far > 2.5 ? way : q, room = !here && ROOMS.find(r => r.id === q.room), old = s.guide;
    s.guide = { x: to.x, y: to.y, z: to.z, label: room ? room.name : '', way: to === way, px: old ? old.px : to.x, py: old ? old.py : to.y, pz: old ? old.pz : to.z };
  }
  function drawMark(dt) {
    if (!mark) return; const q = scene === 'play' && s.guide, off = !q || s.stuck || s.brace || s.faint || s.grab || s.hide || (s.near && Math.hypot(q.x - s.x, q.z - s.z) < 2.6); if (mark.hidden !== !!off) mark.hidden = !!off; if (off) return;
    const a = 1 - Math.exp(-dt * 7); q.px = mix(q.px, q.x, a); q.py = mix(q.py, q.y, a); q.pz = mix(q.pz, q.z, a); const c = s.camera, dx = q.px - c.x, dy = q.py - c.y, dz = q.pz - c.z, u = Math.sin(c.yaw), v = Math.cos(c.yaw), side = dx * v - dz * u, ahead = -(dx * u + dz * v), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), front = ahead * cp + dy * sp, up = dy * cp - ahead * sp, W = stage.clientWidth, H = stage.clientHeight, k = H / 2 / Math.tan(view.cam.fov * Math.PI / 360);
    let x = W / 2 + side / Math.max(0.01, front) * k, y = H / 2 - up / Math.max(0.01, front) * k, way = 'down'; if (front < 0.1 || x < W * 0.09 || x > W * 0.91) { way = side < 0 ? 'left' : 'right'; x = side < 0 ? W * 0.07 : W * 0.93; y = H * 0.40; } y = clamp(y, H * 0.24, H * 0.62); mark.className = way; mark.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
  function publish() {
    const low = s && scene === 'play' && canDuck() ? s.duck ? 2 : 1 : 0, hint = s && scene === 'play' && !s.faint && !s.grab && !s.brace && !s.stuck && (low === 1 ? 'duck' : s.moved < 1.5 && s.clock > (s.asked.move ? 0.8 : 12) ? 'move' : s.asked.look && s.looked < 0.6 && s.clock > 2 && s.moved > 1.5 && s.clock < 14 ? 'look' : s.askTorch && !s.torch && s.step !== 'enter' && (s.asked.torch || s.fear > 0.3) ? 'torch' : ''); if (s && scene === 'play') { if (s.moved > 1.5) learn('move'); if (s.looked > 0.6) learn('look'); if (s.askTorch === 0 && s.torch) learn('torch'); }
    const u = { scene, touch, sideways, turned, loaded, failed, chapter: chapter.n, name: chapter.name, goal: s && s.step && (chapter.goalNow && chapter.goalNow(s) || chapter.goals[s.step]), tally: s && chapter.tally ? chapter.tally(s) || '' : '', guide: s && s.guide ? s.guide.label : '', paper: scene === 'paper' && paper ? paper.id : '', watchTip: !knows('stare'), watch: s && s.hunt && !(s.hunt.gone > 0) && s.hunt.look && s.hunt.seen > 0 && s.hunt.near < 12 ? Math.round(s.hunt.seen / stareTime(s) * 25) / 25 : -1, turn: !!(s && s.hunt && !(s.hunt.gone > 0) && s.hunt.warn > 0), step: s && s.step, found: s ? s.count : 0, word: s && s.brace && s.brace.word || '', held: !!(s && (s.grab || s.brace)), brace: !!(s && s.brace), can: !!(s && (s.brace ? !(s.brace.wait > 0) : s.grab && s.grab.can && s.grab.t >= 0.35)), pull: s && s.brace ? Math.round((1 - s.brace.k) * 40) / 40 : s && s.grab ? s.grab.n / s.grab.need : 0, left: s && s.brace ? Math.round((1 - s.brace.on / s.brace.secs) * 30) / 30 : s && s.grab ? Math.round((1 - s.grab.t / tune.grab_time) * 30) / 30 : 0, chances: s && s.hunt ? s.chances : -1, tools: s ? tools.show() : '', caught, clues: s ? s.clues.join() : '', near: s && s.near ? s.near.label : '', wind: s && s.near && s.near.hold ? Math.round(s.near.done() * 50) / 50 : -1, hidden: !!(s && s.hide), slit: !!(s && s.hide && s.hide.slit), pages: s && s.pages && chapter.n === 3 ? s.pages.map(i => i + ':' + s.code[i]).join() : '', line: s && s.line ? s.line.text : '', who: s && s.line ? s.line.who : '', n: s && s.line && s.line.vars ? s.line.vars.n : 0, sign: s && s.sign ? s.sign.text : '', signRoom: s && s.sign && s.sign.vars ? s.sign.vars.a : '', side: s && s.sign ? s.sign.side : 0,
      fear: s ? Math.round(s.fear * 40) / 40 : 0, battery: s ? Math.ceil(s.battery * 20) / 20 : 1, torch: !!(s && s.torch), box: s && s.hasMusic ? s.music > 0 ? 2 + Math.round(s.music / s.musicLen * 20) / 20 : s.musicWait > 0 ? Math.round((1 - s.musicWait / tune.music_wind) * 20) / 20 : 1 : -1, duck: low, run: stick.run, tired: !!(s && s.tired), black: s ? Math.round(s.black * 25) / 25 : 0, white: s && s.white ? Math.round(s.white * 25) / 25 : 0, photo: !!(s && s.photo), her: !!(s && s.whoT > 0), proofs: s && Array.isArray(s.placed) ? s.placed.join() : '', faint: !!(s && s.faint), hint: hint || '', lost, edge: tune.edge, text: tune.text_color, size: tune.text_size, stars: result ? result.stars : 0 };
    const q = JSON.stringify(u); if (q === shownText) return; shownText = q; shown = u; for (const f of listeners) f();
  }
  function fit() { const w = innerWidth, h = innerHeight, tall = touch && h > w; if (!tall) turned = false; sideways = tall && !turned; if (sideways) pause(); Object.assign(stage.style, turned ? { width: h + 'px', height: w + 'px', transform: `translateX(${w}px) rotate(90deg)` } : { width: '100%', height: '100%', transform: 'none' }); view.fit(turned ? h : w, turned ? w : h); publish(); }
  const place = e => turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];

  // ==== Keys, mouse and fingers ================================================================================================
  function lockMouse() { if (touch) return; try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch { /* holding the button and dragging still works */ } }
  function turn(dx, dy, k) { if (scene !== 'play' || s.faint || s.grab || s.brace) return; s.yaw -= dx * k * tune.look_speed; s.pitch = clamp(s.pitch - dy * k * tune.look_speed, -1.3, 1.3); s.looked += Math.abs(dx * k) + Math.abs(dy * k); }
  on(window, 'keydown', e => {
    if (e.target.closest && e.target.closest('input')) return; if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code) && scene === 'play') e.preventDefault(); if (e.repeat) { if (scene === 'play' && !s.grab && !s.brace && WALK.includes(e.code)) down.add(e.code); /* still held after a page was closed */ return; }
    if (scene === 'cut' && ['Enter', 'Space'].includes(e.code)) return skip(); if (PAUSES.includes(scene) && ['KeyP', 'KeyN', 'KeyI'].includes(e.code)) return resume(); if (scene !== 'play') return; if (s.grab || s.brace) { if (['KeyE', 'Space', 'Enter'].includes(e.code)) press(); return; } down.add(e.code);
    if (e.code === 'KeyE') use(); else if (e.code === 'KeyF') toggleTorch(); else if (e.code === 'KeyC') duck(); else if (e.code === 'KeyM') music(); else if (/^(Digit|Numpad)[1234]$/.test(e.code)) tool(TOOLS[+e.code.slice(-1) - 1]); else if (e.code === 'KeyN') pause('notes'); else if (e.code === 'KeyI') pause('info'); else if (e.code === 'KeyP') pause();
  });
  on(window, 'keyup', e => down.delete(e.code)); on(window, 'blur', () => release()); on(document, 'visibilitychange', () => { if (document.hidden) { pause(); stopAudio(); } else if (scene === 'cut' || scene === 'won') startAudio(); }); on(document, 'pointerlockchange', () => { if (!document.pointerLockElement) { if (scene === 'play') pause(); } else if (!['play', 'cut', 'paper'].includes(scene)) document.exitPointerLock(); });
  on(stage, 'contextmenu', e => e.preventDefault());
  on(stage, 'pointerdown', e => {
    if (e.pointerType === 'touch' && !touch) { touch = true; fit(); } const b = e.target.closest('button'); if (scene !== 'play') return; startAudio(); if ((s.grab || s.brace) && !(b && ['pause', 'full'].includes(b.id))) { e.preventDefault(); if (!touch && !document.pointerLockElement) lockMouse(); return press(); }
    if (b) { if (e.pointerType === 'touch' || touch) { e.preventDefault(); if (b.id === 'act') { use(); if (s.near && s.near.hold) { stick.hold = true; fingers.set(e.pointerId, { hold: true }); return; } } else if (b.id === 'torch') toggleTorch(); else if (b.id === 'music') music(); else if (b.dataset.tool) tool(b.dataset.tool); else if (b.id === 'run' && canDuck()) duck(); else if (b.id === 'run') { stick.run = !stick.run; publish(); } else if (b.id === 'back') { stick.back = true; fingers.set(e.pointerId, { back: true }); return; } } }
    if (e.pointerType === 'mouse' && !touch) { if (!document.pointerLockElement) { dragging = true; lockMouse(); } return; }
    e.preventDefault(); const [x, y] = place(e), W = turned ? innerHeight : innerWidth, left = !b && x < W * 0.42 && ![...fingers.values()].some(f => f.left); fingers.set(e.pointerId, { x, y, x0: x, y0: y, left }); if (left) showStick(x, y, 0, 0);
  }, { passive: false });
  on(window, 'pointermove', e => {
    if (scene !== 'play') return; if (e.pointerType === 'mouse' && !touch) { if (document.pointerLockElement || dragging) turn(clamp(e.movementX, -300, 300), clamp(e.movementY, -300, 300), 0.0022); return; }
    const f = fingers.get(e.pointerId); if (!f || f.back || f.hold) return; const [x, y] = place(e); if (f.left) { let dx = (x - f.x0) / 52, dy = (y - f.y0) / 52; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick.x = Math.abs(dx) < 0.08 ? 0 : dx; stick.y = Math.abs(dy) < 0.08 ? 0 : dy; showStick(f.x0, f.y0, dx, dy); } else turn(x - f.x, y - f.y, 0.0056); f.x = x; f.y = y;
  });
  const up = e => { dragging = false; const f = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (f && f.back) stick.back = false; if (f && f.hold) stick.hold = false; if (f && f.left) { stick.x = stick.y = 0; showStick(null); } }; on(window, 'pointerup', up); on(window, 'pointercancel', up);
  function showStick(x, y, dx, dy) { if (!stickBox) return; const { pad, home } = stickBox; if (!pad) return; pad.hidden = x === null; if (home) home.hidden = x !== null; if (x !== null) { pad.style.left = x + 'px'; pad.style.top = y + 'px'; pad.firstChild.style.transform = `translate(${dx * 40}px, ${dy * 40}px)`; } }
  on(window, 'resize', fit);

  // ==== The loop ===============================================================================================================
  function titleView(dt) { s.t += dt; s.beam = 0; s.hands = false; s.flash *= Math.exp(-dt * 7); if ((s.nextFlash -= dt) <= 0) { s.nextFlash = 9 + Math.random() * 9; s.flash = 0.6; } s.camera = { x: 0.9 + 0.35 * Math.sin(s.t * 0.07), y: 0.95, z: 21.6 + 0.4 * Math.cos(s.t * 0.05), yaw: 0.06 + 0.02 * Math.sin(s.t * 0.06), pitch: 0.17, roll: 0, zoom: 0 }; }
  function frame(dt) { if (sideways && (scene === 'play' || scene === 'cut')) return publish(); /* the phone stands upright: the story waits */ if (scene === 'play' || scene === 'cut') step(dt); else if (scene === 'title') titleView(dt); if (s && loaded) { portal.play(scene === 'play'); if (scene === 'play' || scene === 'cut') ambience(true, s.fear, s.room === 'outside' && !(cut && cut.name === 'end')); if (scene === 'play' || scene === 'cut') hear(dt); else haunt(null); view.draw(s, dt); drawMark(dt); drawStar(); } publish(); }
  let before = performance.now(), raf, drawn = 0; function loop(now) { raf = requestAnimationFrame(loop); const ms = now - before; before = now; if (document.hidden || frozen) return; if (PAUSES.includes(scene) || scene === 'over' || scene === 'won') { publish(); if (now - drawn < 250) return; drawn = now; } frame(Math.min(0.05, ms / 1000)); if (scene === 'play') view.watch(ms); }
  reset(); s.hands = false; fit();
  view.ready.then(() => { loaded = true; if (tune.voices) fetchVoices((CHAPTERS.find(c => !progress(c.n).done) || CHAPTERS[0]).n); /* the voices of the next chapter come in good time */ portal.load(false); before = performance.now(); publish(); }).catch(e => { console.error(e); failed = String(e && e.message || e); publish(); }); raf = requestAnimationFrame(loop);

  return { ui: { subscribe: f => { listeners.add(f); return () => listeners.delete(f); }, get: () => shown }, begin, pause, resume, toTitle, take, skip, click: () => sound('click', 0.7), use, press, music, tool, setSetting, turnAnyway: () => { turned = true; fit(); }, setMark: q => { mark = q; }, setStar: q => { starBox = q; }, setStick: q => { stickBox = q; }, get result() { return result; }, get chapter() { return chapter; },
    get state() { return s; }, get scene() { return scene; }, view, g, voices: () => state(chapter.n), frame, blocked, things: () => things, usable, freeze: v => { frozen = v; }, numbers: CONFIG, dispose: () => { gone.abort(); cancelAnimationFrame(raf); stopAudio(); view.dispose(); } };
}

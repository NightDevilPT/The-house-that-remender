// The power of the tall man. It grows from chapter to chapter, and from chapter 4 on he learns from the player.
// He remembers what the player does most: looking at him, the music box, hiding, running, shutting doors. That way works a little less each time.
import { tune } from './config.js';
import { keep, recall } from './store.js';

// speed, stare (seconds of looking until he goes), away (until he comes back) and warn (from his breath to his touch) are factors on config.js.
// presses: to break free. blow: he puts out the torch for so many seconds while the player looks at him. dash: he runs a short way while nobody looks
export const POWER = {
  2: { speed: 1.00, stare: 0.90, away: 1.15, warn: 1.15, presses: 10, blow: 0, dash: 0 },
  3: { speed: 1.07, stare: 1.00, away: 1.00, warn: 1.00, presses: 12, blow: 0.45, dash: 0 },
  4: { speed: 1.14, stare: 1.05, away: 0.95, warn: 0.95, presses: 13, blow: 0.55, dash: 1 },
  5: { speed: 1.21, stare: 1.10, away: 0.90, warn: 0.90, presses: 14, blow: 0.60, dash: 1 },
  6: { speed: 1.28, stare: 1.20, away: 0.85, warn: 0.85, presses: 15, blow: 0.65, dash: 1 },
  7: { speed: 1.30, stare: 1.20, away: 0.80, warn: 0.85, presses: 14, blow: 0.60, dash: 1 }, // in the garden
  8: { speed: 1.35, stare: 1.20, away: 0.80, warn: 0.80, presses: 12, blow: 0.65, dash: 1 }, // each time she holds the player she is stronger, see chapters/eight.js
};
const LEARNS = 4, MOST = 3, NAME = 'house-remembers-habits', EACH = { look: 3, music: 2, hide: 2, run: 30, door: 3 }; // so often until he knows it better
const TOLD = { look: 'She knows my eyes now. I must look longer.', music: 'She knows the music now. It holds her shorter.', hide: 'She knows that I hide. She comes back sooner.', run: 'She knows that I run. Now she runs too.', door: 'She knows my doors now. She breaks them faster.' };
export const LEARNED = { look: 'Looking at her takes longer', music: 'The music box holds her shorter', hide: 'She comes back sooner after I hide', run: 'She runs more often', door: 'Doors and cupboards hold her shorter' }; // for the notebook
let lost = {}; // how often the player lost each chapter, since the game was opened: then he forgets a little

export const power = s => POWER[s.look] || POWER[2];
export function startMind(s) { s.mindDid = { look: 0, music: 0, hide: 0, run: 0, door: 0 }; s.mindKnows = {}; s.mindTold = {}; s.mindTell = ''; s.mindTrace = {}; s.mindMercy = lost[s.look] || 0; const old = recall(NAME) || {}; let top = '', k = 1; for (const q in EACH) if ((old[q] || 0) / EACH[q] >= k) { k = old[q] / EACH[q]; top = q; } s.mindHabit = s.look >= LEARNS && top ? { [top]: s.look >= 6 ? 2 : 1 } : {}; count(s); }
function count(s) { if (s.look < LEARNS) return; for (const q in EACH) { const n = Math.max(0, Math.min(MOST, (s.mindHabit[q] || 0) + Math.floor(s.mindDid[q] / EACH[q])) - s.mindMercy), old = s.mindKnows[q] || 0; s.mindKnows[q] = tune.easy ? Math.min(1, n) : n; if (s.mindKnows[q] > old && !s.mindTold[q]) s.mindTell = q; } }
export const knowsWay = (s, q) => (s.mindKnows && s.mindKnows[q]) || 0;
export const known = s => Object.values(s.mindKnows || {}).reduce((a, b) => a + b, 0); // all of it together: so many more eyes open in his face
export function used(s, q, n = 1) { s.mindDid[q] += n; count(s); }
export function lose(s) { lost[s.look] = Math.min(3, (lost[s.look] || 0) + 1); s.mindMercy = lost[s.look]; count(s); }
export function won(s) { lost[s.look] = 0; const old = recall(NAME) || {}, next = {}; for (const q in EACH) next[q] = Math.round(((old[q] || 0) * 0.5 + s.mindDid[q]) * 10) / 10; keep(NAME, next); }
// what the player reads when he has learned something: once for each way in a chapter
export function told(s) { const q = s.mindTell; s.mindTell = ''; if (!q || s.mindTold[q] || !s.mindKnows[q]) return ''; s.mindTold[q] = 1; return TOLD[q]; }

// ---- The numbers of this moment ----
export const stareTime = s => tune.figure_stare * power(s).stare + 0.6 * knowsWay(s, 'look');
export const awayTime = s => tune.figure_away * power(s).away * (1 - 0.13 * knowsWay(s, 'hide'));
export const warnTime = s => tune.figure_warn * power(s).warn;
export const presses = s => Math.round(tune.grab_presses / 12 * power(s).presses * (tune.easy ? 0.8 : 1));
export const holdTime = s => 1 - 0.13 * knowsWay(s, 'door'); // doors and cupboards in chapter 7
export const lookSlows = s => tune.look_slows + 0.06 * knowsWay(s, 'look');
// where the player often walks: a place of 1.5 metres, in seconds
const spot = (x, y, z) => `${Math.round(x / 1.5)},${y > 2 ? 1 : 0},${Math.round(z / 1.5)}`;
export function walked(s, dt) { const k = spot(s.x, s.y, s.z); s.mindTrace[k] = (s.mindTrace[k] || 0) + dt; }
export const often = (s, n) => s.look >= LEARNS && !tune.easy ? s.mindTrace[spot(n.x, n.y, n.z)] || 0 : 0;

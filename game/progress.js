// What stays after closing the game: finished chapters, their stars and best times.
import { keep, recall } from './store.js';
import { SETUP } from './setup.js';

const NAME = 'house-remembers-progress';
const all = () => recall(NAME) || {};
export const progress = n => ({ done: false, stars: 0, best: 0, ...all()[n] });
const before = n => Array.from({ length: n - 1 }, (_, i) => i + 1).every(i => progress(i).done);
export const isOpen = n => SETUP.test || progress(n).done || before(n); // a chapter opens when all chapters before it are complete. A complete one stays open
export function finished(n, secs, stars) {
  const a = all(), p = progress(n), record = !p.best || secs < p.best;
  a[n] = { done: true, stars: Math.max(p.stars, stars), best: record ? secs : p.best }; keep(NAME, a); return { record: record && p.done, best: a[n].best };
}

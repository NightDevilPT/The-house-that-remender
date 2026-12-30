// What the game has already explained to this player. A hint that teaches something comes only the first time, in all chapters together.
import { keep, recall } from './store.js';
const NAME = 'house-remembers-known'; let list = null;
const all = () => list ??= new Set(recall(NAME) || []);
export const knows = k => all().has(k);
export function learn(k) { if (all().has(k)) return; list.add(k); keep(NAME, [...list]); }
export function forget() { list = new Set(); keep(NAME, []); }

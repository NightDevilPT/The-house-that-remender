// The page "Who is she?" in the notebook: one hint of each chapter. It stays after the chapter is complete.
import { progress } from './progress.js';
// chapter, how the player gets it (a clue, or something done in the chapter), text
const HINTS = [
  [1, s => s.clues.includes('letter'), 'A woman in black stood behind the boy at the window.'],
  [1, s => s.done.hole, 'Somebody has dug up the earth under the dead tree.'],
  [2, s => s.tools && s.tools.cross, 'On the back of the cross are two letters: S. M.'],
  [3, s => s.clues.includes('june'), 'People say that a witch was burned in the garden.'],
  [4, s => s.clues.includes('note'), 'The boy opened a box under the tree. He thinks that it is all his fault.'],
  [5, s => s.clues.includes('drawings'), 'In an old drawing she gives medicine to a child. Her face is kind.'],
  [6, s => s.clues.includes('strings'), 'An old photo of a smiling nun: Sister M., who helped us all.'],
  [7, s => s.placed && s.placed.every(Boolean), 'She was no witch. Nobody listened to her.'],
  [7, s => s.clues.includes('marta'), 'Her name is Sister Marta. The boy and his friends opened her box by mistake.'],
];
// where the hint of this chapter can be found, for the notebook
const PLACES = ['On the letter in front of the main door', 'Under the dead tree in the garden', 'On the back of the cross', 'On a torn page of the diary', 'In the child’s note', 'On the drawings in the child’s room', 'On a string of old photos in the walls', 'On the paper at the gate', 'In the box in the garden'];
// the things that glow blue
const HERS = { 1: ['letter', 'hole'], 4: ['note'], 5: ['drawings'], 6: ['strings'], 7: ['photo', 'words', 'crutches'] };
export const isHers = (n, q) => !!(q.her && q.her()) || (HERS[n] || []).includes(q.id);
export const whoNow = (s, n) => HINTS.filter(([c, f]) => c === n && f(s)).length;
export const missing = (s, n) => HINTS.map(([c, f], i) => c === n && !f(s) && !progress(n).done && PLACES[i]).filter(Boolean);
export const who = (s, n) => HINTS.filter(([c, f]) => (c === n ? f(s) || progress(c).done : c < n || progress(c).done)).map(h => h[2]);
export const WHO = HINTS.map(h => h[2]);

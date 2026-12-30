// All chapters. A new chapter is a new file with its goal, tasks, clues, text and events, and one line here.
import { ONE } from './one.js';
import { TWO } from './two.js';
import { THREE } from './three.js';
import { FOUR } from './four.js';
import { FIVE } from './five.js';
import { SIX } from './six.js';
import { SEVEN } from './seven.js';
import { EIGHT } from './eight.js';
export const CHAPTERS = [
  ONE,
  TWO,
  THREE,
  FOUR,
  FIVE,
  SIX,
  SEVEN,
  EIGHT,
];
export const built = n => !!(CHAPTERS[n - 1] && CHAPTERS[n - 1].setup);

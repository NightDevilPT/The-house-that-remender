// What a player can change in Settings. It is saved in the browser, or with the CrazyGames account.
import { CONFIG } from './config.js';
import { EDGE, TEXT, TORCH } from './colors.js';
import { keep, recall } from './store.js';
import { forget } from './known.js';

const LISTS = { edge: EDGE, text_color: TEXT, torch_color: TORCH };
const KEYS = ['edge', 'text_color', 'text_size', 'torch_color', 'brightness', 'sound', 'volume', 'voices', 'scares', 'shaking', 'look_speed', 'easy', 'guide', 'glow'], NAME = 'house-remembers-settings';
const first = Object.fromEntries(KEYS.map(k => [k, CONFIG[k].value]));
const fits = (k, v) => LISTS[k] ? typeof v === 'string' && v in LISTS[k] : typeof v === 'number' && v >= CONFIG[k].min && v <= CONFIG[k].max;

export function setSetting(k, v) { if (!CONFIG[k] || !fits(k, v)) return; CONFIG[k].value = v; save(); }
export function resetSettings() { forget(); for (const k of KEYS) CONFIG[k].value = first[k]; save(); }
function save() { keep(NAME, Object.fromEntries(KEYS.map(k => [k, CONFIG[k].value]))); }
export function loadSettings() { const s = recall(NAME) || {}; for (const k of KEYS) if (fits(k, s[k])) CONFIG[k].value = s[k]; } // anything else in an old save is left out

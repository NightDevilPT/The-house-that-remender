// Keeps small things between visits: with the CrazyGames account when it is there, else in the browser.
import { portal } from './portal.js';

const places = () => [portal.data, (() => { try { return window.localStorage; } catch { return null; } })()].filter(Boolean);
export function keep(name, value) { const t = JSON.stringify(value); for (const p of places()) try { p.setItem(name, t); } catch { /* not saved: the game still works */ } }
export function recall(name) { for (const p of places()) try { const v = JSON.parse(p.getItem(name)); if (v) return v; } catch { /* nothing saved */ } return null; }

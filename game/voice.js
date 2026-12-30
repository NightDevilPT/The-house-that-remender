// The spoken voices: loads the recordings of one chapter and plays one at a time. Which text has a recording, and how long it is,
// says voicelist.js (written by scripts/voices.mjs). engine.js decides when somebody speaks, and holds text and scene until the voice is over.
import { VOICES } from './voicelist.js';
import { VERSION } from './version.js';
import { ears, duck } from './sound.js';

const loads = {}, plain = t => t.replace(/[’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let now = null, store = {}, open = 0, wanted = 0;
// fetches the file of a chapter. It can be called early, long before the chapter begins
export const fetchVoices = n => VOICES[n] ? loads[n] ??= new Promise(ok => { const s = document.createElement('script'); s.src = `game/voice/${n}.js?v=${VERSION}`; s.onload = () => ok(true); s.onerror = () => { delete loads[n]; s.remove(); ok(false); }; document.head.append(s); }) : Promise.resolve(false);
// makes the recordings of this chapter ready to play. Those of the chapter before are dropped
export async function readyVoices(n) {
  const a = ears(); if (!a || wanted === n && (open || Object.keys(store).length)) return; wanted = n; store = {}; open = 1;
  if (await fetchVoices(n) && wanted === n) await Promise.all(Object.entries(window.GAME_VOICE[n]).map(async ([id, b]) => { try { const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); const q = await a.ac.decodeAudioData(u.buffer); if (wanted === n) store[id] = q; } catch { /* this line stays text only */ } }));
  if (wanted === n) open = 0;
}
export const waiting = () => open > 0;
// the recording of a text or of an id: [id, seconds], or null when there is none or it is not loaded
export const voiceOf = (n, key) => { const l = VOICES[n], v = l && (l[key] || l[plain(key)]); return v && store[v[0]] ? v : null; };
export function speak(id) {
  hush(0.06); const { ac, voice } = ears(), s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; s.buffer = store[id]; if (p) s.connect(p).connect(g); else s.connect(g); g.connect(voice);
  const me = now = { s, g, p }; s.onended = () => { g.disconnect(); if (now === me) now = null; }; s.start(); duck(true);
}
export function steer(side) { if (now && now.p) now.p.pan.setTargetAtTime(side, ears().ac.currentTime, 0.1); } // -1 left to 1 right
export function hush(secs = 0.2) { duck(false); if (!now) return; const t = ears().ac.currentTime; now.g.gain.setTargetAtTime(0, t, secs / 3); now.s.stop(t + secs * 1.5); now = null; }
export { duck };
// for the tests: is everything loaded, the texts of the chapter, and the length of each recording
export const state = n => ({ ready: !open && wanted === n && Object.keys(store).length > 0, list: VOICES[n], secs: Object.fromEntries(Object.entries(store).map(([k, b]) => [k, b.duration])) });

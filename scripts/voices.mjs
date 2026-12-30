// The recorded voices. tools/voice/ holds one small sound file for each line, and lines.json says who speaks, the text and how long
// the voice needs (hold). This packs them for each chapter into public/game/voice/<chapter>.js, a script that loads in every browser,
// also in a closed frame, and writes game/voicelist.js: text -> recording. A line that is said in more chapters is packed in each of them.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
const NAMES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], DIR = 'tools/voice/';
const plain = t => t.replace(/[’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); // the same as in game/voice.js
const strings = f => new Set([...readFileSync(f, 'utf8').replace(/g\.sign\('[^']*'/g, '').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => [plain(m[1].replace(/\\/g, '')), m[1]]).flat()); // every text in a file, without the small signs for sounds
export const SCENES = ['c2-01', 'c4-02', 'c4-03', 'c7-15', 'c7-05']; // played by their id: whole scenes, not one line of text
export function voices() {
  const lines = JSON.parse(readFileSync(DIR + 'lines.json', 'utf8')), have = new Set(readdirSync(DIR)), bad = [], list = {}, code = NAMES.map(n => strings(`game/chapters/${n}.js`)); for (const t of strings('game/tools.js')) code[7].add(t); // chapter 8 also uses the texts of the tools
  for (const l of lines) {
    if (!have.has(l.id + '.mp3')) bad.push(`The recording ${l.id}.mp3 is missing`); if (!(l.hold > 0.5)) bad.push(`${l.id} has no length`);
    const scene = SCENES.includes(l.id), t = scene ? l.id : plain(l.text), used = NAMES.map((_, i) => i + 1).filter(n => code[n - 1].has(t));
    if (!used.includes(l.ch)) bad.push(`No text in chapter ${l.ch} says: ${l.text} (${l.id})`);
    for (const n of used) if (l.ch === n || !lines.some(o => o.ch === n && !SCENES.includes(o.id) && plain(o.text) === t)) (list[n] ||= {})[t] = [l.id, l.hold];
  }
  return { list, bad };
}
export function pack() {
  const { list } = voices(), hash = createHash('sha256'); rmSync('public/game/voice', { recursive: true, force: true }); mkdirSync('public/game/voice');
  for (const n in list) { const o = {}; for (const [id] of Object.values(list[n])) o[id] = readFileSync(DIR + id + '.mp3').toString('base64'); const s = `(window.GAME_VOICE=window.GAME_VOICE||{})[${n}]=${JSON.stringify(o)};`; hash.update(s); writeFileSync(`public/game/voice/${n}.js`, s); }
  writeFileSync('game/voicelist.js', `// Written by scripts/voices.mjs: chapter -> text without signs -> [recording, seconds until the last word is over]\nexport const VOICES = ${JSON.stringify(list, null, 1).replace(/\[\s+("[^"]+"),\s+([\d.]+)\s+\]/g, '[$1, $2]').replace(/\n\s+/g, '\n  ')};\n`);
  return hash.digest('hex');
}

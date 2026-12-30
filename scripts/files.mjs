// Some game sites show a game in a closed frame where fetch() is refused. A script still loads there,
// so this packs every picture and model of public/game/ into public/game/files.js. It is only used if fetch fails.
// It also writes game/version.js, which changes when a file changes, so browsers load the new one.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pack } from './voices.mjs';
const all = {}, hash = createHash('sha256');
for (const f of readdirSync('public/game').filter(f => /\.(webp|json)$/.test(f)).sort()) { const b = readFileSync('public/game/' + f); hash.update(f).update(b); all[f] = b.toString('base64'); }
hash.update(pack()); // the voices of each chapter are scripts already
writeFileSync('public/game/files.js', 'window.GAME_FILES=' + JSON.stringify(all) + ';');
writeFileSync('game/version.js', `// Written by scripts/files.mjs\nexport const VERSION = '${hash.digest('hex').slice(0, 8)}';\n`);

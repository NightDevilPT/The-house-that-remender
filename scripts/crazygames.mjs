// Makes dist-crazygames/ from out/. CrazyGames puts the game in a folder it chooses, so every path
// must be relative, and Next.js writes absolute ones ("/_next/..."). This changes them and then
// stops with an error if one is left.
import { cpSync, renameSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const from = 'out', to = 'dist-crazygames';
rmSync(to, { recursive: true, force: true }); cpSync(from, to, { recursive: true });
renameSync(join(to, '_next'), join(to, 'files')); // some game sites refuse names that start with _
rmSync(join(to, '_not-found'), { recursive: true, force: true });
// --small: without the packed copy of all game files (game/files.js). CrazyGames allows fetch, so there every file is needed only once
if (process.argv.includes('--small')) rmSync(join(to, 'game/files.js'), { force: true });
const files = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]);
for (const f of files(to)) if (/(^|\/)(404|_not-found)|\.txt$|\.map$/.test(f.slice(to.length))) rmSync(f); // only for a normal website
let bad = 0, size = 0, later = 0; // later: the voices, loaded chapter by chapter
for (const f of files(to)) {
  if (['.html', '.js', '.css'].includes(extname(f))) {
    const a = readFileSync(f, 'utf8'), css = extname(f) === '.css';
    const b = a.replace(/(["'`(\\])\/_next\//g, css ? '$1../../' : '$1./files/');
    if (a !== b) writeFileSync(f, b);
    const left = b.match(/["'`(]\/_next\//g); if (left) { bad += left.length; console.error(f, left.length, 'absolute paths left'); }
  }
  if (/[/\\]voice[/\\]/.test(f)) later += statSync(f).size; else size += statSync(f).size;
}
const n = files(to).length;
console.log(`${to}: ${n} files (limit 1500), ${(size / 1e6).toFixed(2)} MB (first download limit 20 MB on phones), and ${(later / 1e6).toFixed(2)} MB voices, one chapter at a time`);
if (bad || n > 1500 || size > 20e6) process.exit(1);

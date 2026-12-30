// Looks for mistakes before a build: npm run check. It says what is wrong in plain words and stops the build.
import './env.mjs';
import { voices } from './voices.mjs';
import { registerHooks } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
registerHooks({ resolve(s, c, next) { // the game leaves out ".js", Node does not
  if (s.startsWith('.') && c.parentURL && c.parentURL.includes('/game/') && !/\.m?js$/.test(s)) { const p = fileURLToPath(new URL(s, c.parentURL)); for (const f of [p + '.js', p + '/index.js']) if (existsSync(f)) return next(pathToFileURL(f).href, c); }
  return next(s, c);
} });
const game = n => import(new URL('../game/' + n, import.meta.url).href), bad = [], say = t => bad.push(t);
const [{ SETUP }, { EDGE, TEXT, TORCH }, { CONFIG }, { buildVilla, floorAt, roomAt, ROOMS }, one, { CHAPTERS }] = await Promise.all(['setup.js', 'colors.js', 'config.js', 'villa.js', 'chapters/one.js', 'chapters/index.js'].map(game));

// ---- .env and numbers ----
if (!EDGE[SETUP.edge]) say(`NEXT_PUBLIC_EDGE_COLOR "${SETUP.edge}" does not exist. Possible: ${Object.keys(EDGE)}`);
if (!TEXT[SETUP.text]) say(`NEXT_PUBLIC_TEXT_COLOR "${SETUP.text}" does not exist. Possible: ${Object.keys(TEXT)}`);
if (!TORCH[SETUP.torch]) say(`NEXT_PUBLIC_TORCH_COLOR "${SETUP.torch}" does not exist. Possible: ${Object.keys(TORCH)}`);
if (!['none', 'crazygames'].includes(SETUP.portal)) say(`NEXT_PUBLIC_PORTAL "${SETUP.portal}" does not exist. Possible: none, crazygames`);
for (const [k, c] of Object.entries(CONFIG)) if (c.min !== undefined && !(c.value >= c.min && c.value <= c.max)) say(`${k} is ${c.value}, but ${c.min} to ${c.max} is allowed`);

// ---- Voices: every recording belongs to a text that is really said, and every text is English ----
const { list, bad: mute } = voices(); mute.forEach(say); const spoken = Object.values(list).reduce((n, l) => n + Object.keys(l).length, 0);

// ---- The villa: walk through it with all doors open that a player can open ----
const V = buildVilla(), R = 0.27, S = 0.1, hit = ([a, b, c, d, y0, y1], x, y, z) => y + 1.6 > y0 && y + 0.35 < y1 && x > a - R && x < c + R && z > b - R && z < d + R;
const props = Array.isArray(V.props) ? V.props : Object.values(V.props), prop = id => props.find(p => p.id === id);
const boxes = [...V.solids, ...V.doors.filter(d => d.lock && !d.id.startsWith('main') && !['study', 'parents'].includes(d.id)).map(d => d.box), ...props.filter(p => p.solid && p.show).map(p => [p.x - p.solid[0], p.z - p.solid[1], p.x + p.solid[0], p.z + p.solid[1], p.y, p.y + p.solid[2]])];
const { ONE, OPEN, BATTERIES } = one, start = ONE.start, seen = new Map(), at = v => Math.round(v / S) * S, q = [[at(start.x), floorAt(start.x, start.z, 0), at(start.z)]], id = (x, y, z) => [Math.round(x / S), Math.round(y), Math.round(z / S)].join();
seen.set(id(...q[0]), q[0]);
for (let i = 0; i < q.length && i < 200000; i++) { const [x, y, z] = q[i]; for (const [a, b] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const X = at(x + a), Z = at(z + b), Y = floorAt(X, Z, y), k = id(X, Y, Z); if (seen.has(k) || Math.abs(Y - y) >= 0.6 || boxes.some(s => hit(s, X, Y, Z))) continue; const c = [X, Y, Z]; seen.set(k, c); q.push(c); } }
const been = [...seen.values()], roomOf = ([x, y, z]) => { const n = roomAt(x, y + 1, z); return n < 0 ? 'outside' : ROOMS[n].id; };
const near = (what, room, x, z, far = 1.8) => { if (!been.some(p => roomOf(p) === room && Math.hypot(p[0] - x, p[2] - z) < far)) say(`${what} at ${x.toFixed(2)}, ${z.toFixed(2)} (${room}) cannot be reached`); };
OPEN.forEach(([room, x, , z], i) => near(`Fuse place ${i + 1}`, room, x, z)); BATTERIES.forEach(([room, x, , z], i) => near(`Battery ${i + 1}`, room, x, z));
for (const d of ['drawer1', 'drawer2', 'drawer3', 'drawer4', 'sheet1', 'sheet2', 'sheet3']) { const p = prop(d); if (!p) say(`${d} is missing in the villa`); else near(d, p.room, p.x, p.z); }
{ const { ROOMS: P, HIDE } = await game('chapters/three.js'); for (const r of P) for (const [x, , z] of r.at) near('A diary page', r.room, x, z, 2.1); for (const k in HIDE) near('A place to hide', HIDE[k].room, ...HIDE[k].out, 0.3); near('The diary', 'study', -4.15, -2.78); near('The safe', 'study', -1.9, -4.64, 1.5); }
{ // chapter 4: only over the light boards, from the burnt door to everything the player needs
  const { weak, CELLS } = await game('burnt.js'), step = 0.1, solid = [...V.solids, ...V.doors.filter(d => !['burnt', 'sewing'].includes(d.id)).map(d => d.box), ...props.filter(p => p.solid && p.show).map(p => [p.x - p.solid[0], p.z - p.solid[1], p.x + p.solid[0], p.z + p.solid[1], p.y, p.y + p.solid[2]])], l = [[36, 8]], done = new Set(['36,8']);
  for (let i = 0; i < l.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [l[i][0] + a, l[i][1] + b], [x, z] = n.map(v => v * step); if (done.has(n.join()) || x < 3.4 || weak(x, 3.5, z) || floorAt(x, z, 3.5) !== 3.5 || solid.some(s => hit(s, x, 3.5, z))) continue; done.add(n.join()); l.push(n); }
  for (const [n, x, z, far] of [['The first battery', CELLS[0][0], CELLS[0][2], 1], ['The second battery', CELLS[1][0], CELLS[1][2], 1], ['The recorder', 3.77, 2.85, 1.2], ['The photos', 7.35, 3.25, 1.2], ['The coat', 3.55, -3.4, 1.2]]) if (!l.some(([a, b]) => Math.hypot(a * step - x, b * step - z) < far)) say(`${n} cannot be reached over the light boards`);
}
near('The letter', 'outside', prop('letter').x, prop('letter').z); near('The fuse box', 'kitchen', 2.25, -8.5, 1.9); near('The lines on the wall', 'dining', -1.45, -3.42); near('The stove', 'kitchen', 3.9, -8.3, 2.1);
for (const [i, c] of CHAPTERS.entries()) if (c.n !== i + 1) say(`Chapter ${i + 1} has the number ${c.n}`);

// ---- CrazyGames rules that can be read from the files ----
const all = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? all(d + '/' + e.name) : [d + '/' + e.name]);
for (const f of [...all('app'), ...all('components'), ...all('game')].filter(f => /\.(jsx?|css)$/.test(f))) { const s = readFileSync(f, 'utf8'); if (/[\u0900-\u097f]/.test(s)) say(`${f}: a Hindi letter is left`); if (/equestFullscreen/.test(s) && !(f.endsWith('Full.jsx') && s.includes("NEXT_PUBLIC_PORTAL !== 'crazygames'"))) say(`${f}: a full screen button is not allowed on CrazyGames, the site has its own`); if (/type="(email|password)"/.test(s)) say(`${f}: no own login is allowed on CrazyGames`); if (/\b(blood|gore)\b/i.test(s.replace(/^.*(\/\/|\/\*).*$/gm, ''))) say(`${f}: a word about blood, the game must stay PEGI 12`); }

if (process.argv.includes('--map')) for (let z = -11.2; z < 28; z += 0.2) { let l = ''; for (let x = -8; x < 10.4; x += 0.1) { const n = id(x, 0, z); l += seen.has(n) ? '.' : boxes.some(b => hit(b, x, floorAt(x, z, 0), z)) ? '#' : ' '; } console.log(z.toFixed(1).padStart(5), l); }
if (bad.length) { console.error(bad.map(b => '✗ ' + b).join('\n') + `\n${bad.length} mistakes`); process.exit(1); }
console.log(`All good: ${spoken} places with a voice, ${been.length} places to stand on, rooms you can enter: ${[...new Set(been.map(roomOf))].join(', ')}`);

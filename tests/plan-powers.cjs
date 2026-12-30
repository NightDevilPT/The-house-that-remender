// The powers of the ghost: invisible with burning footprints, on the wall, on the ceiling, her face, and holy water that can break
module.exports = async ({ p, need, shot }) => {
  const r = await p.evaluate(() => { const out = [], say = (ok, t) => out.push([!!ok, t]), g = game.g, s = () => game.state, run = secs => { for (let i = 0; i < secs * 30; i++) { game.frame(1 / 30); if (game.scene === 'paper') game.resume(); } };
    const at = (x, z, yaw, y = 0) => Object.assign(s(), { x, y, z, yaw, pitch: 0, vx: 0, vz: 0, moved: 9, looked: 9, quiet: 0, fear: 0.1, chances: 3, step: 'pages', lastScare: -99, round: '' }), P = () => g.hunter.powers;
    const set = (h, x, z, y = 0) => { g.hunter.wake(9); Object.assign(s().hunt, { x, y, z, gone: 0, hold: 0, met: 1, waits: 0, blown: 1, ...h }); };
    game.begin(4, false); for (const d of game.view.doors) d.lock = ''; g.hunter.map(); s().round = ''; s().grab = null;
    // invisible: not drawn, her steps burn on the floor, and she does not stop when the player looks past her
    at(0, 6.5, Math.PI); set({ veil: 9, found: 0, show: 0 }, 0.2, 0.9); run(1.6); say(s().hunt.veil > 0 && !s().figure, 'nobody can be seen'); say(s().prints.length > 0, 'her footprints burn ' + s().prints.length);
    // the torch on her steps makes her visible
    at(0, 6.5, 0); set({ veil: 9, found: 0, show: 0 }, 0.1, 1.5); s().torch = true; run(1.2); say(s().hunt && !(s().hunt.veil > 0) && s().figure, 'light on her steps makes her visible');
    // water thrown at an invisible ghost
    at(0, 6.5, Math.PI); set({ veil: 9, found: 0, show: 0 }, 0.1, 3.2); s().tools.water = 3; s().waterWait = 0; run(0.1); B.key('Digit2'); run(0.2); say(s().tools.water === 2 && !!s().pyre, 'water finds her and burns her'); B.key('Digit2'); run(0.1); say(s().tools.water === 2, 'a short rest between two throws'); s().waterWait = 0;
    // her face, for a second. No grab. Afterwards she is gone
    game.setSetting('sudden', 0); // the harmless kind; plan-attack tests the grabs
    for (const [ch, turn] of [[4, 0], [4, 1], [8, 0]]) { game.begin(ch, false); s().round = ''; at(0, 6.5, 0); set({}, 0, 2); g.random = () => 0.1; s().tools.water = 5; s().running = true; say(P().face(s().hunt), `chapter ${ch}: her face`); s().running = true; run(0.2); say(s().figure && Math.hypot(s().figure.x - s().x, s().figure.z - s().z) < 1.1, 'right in front'); s().fear = 0.6; run(1.3); say(!s().grab && !s().figure && s().hunt && s().hunt.gone > 0, 'then she is gone'); say(s().tools.water === 3, 'the open bottle breaks, the full one stays ' + s().tools.water); }
    game.begin(4, false); at(0, 6.5, 0); set({}, 0, 2); g.random = () => 0.9; s().tools.water = 3; s().fear = 0; s().running = false; P().face(s().hunt); run(1.4); say(s().tools.water === 3, 'calm hands hold the bottle');
    // while she is away: wall, ceiling, corner
    for (const [kind, ch, x, z, yaw, y] of [['ceiling', 4, 6, 6.6, 0, 0], ['wall', 4, 6.5, 4, 0, 0], ['still', 3, 0, -10, 0, 0], ['ceiling', 4, -5, -1.2, 0, 0]]) { game.begin(ch, false); g.random = () => 0.4; for (const d of game.view.doors) { d.lock = ''; d.k = d.goal = 1; } g.hunter.map(); at(x, z, yaw, y); s().round = ''; run(0.1); at(x, z, yaw, y); g.hunter.wake(20); s().hunt.met = 1; const ok = P().test(kind); let f = 0, d = 9; for (let i = 0; i < 90; i++) { game.frame(1 / 30); at(x, z, yaw, y); if (s().figure) { f++; d = Math.min(d, Math.hypot(s().figure.x - x, s().figure.z - z)); } } say(ok && f > 20, `${kind} in chapter ${ch}: ${ok} ${f}`); run(15); say(!s().figure || !['cling', 'crawl', 'tilt'].includes(s().figure.mode), 'and she goes away again'); say(!s().grab, 'without a grab'); }
    // one bottle: three throws
    game.begin(4, false); const t = game.things().find(q => /^tool/.test(q.id) && q.label === 'Take the holy water'); t.act(); say(s().tools.water === 3, 'one bottle is three throws'); return out; });
  for (const [ok, t] of r) { console.log(ok ? 'ok ' : 'NO ', t); need(ok ? '' : 'wrong', t); }
  const pic = async (name, f) => { await p.evaluate(f); await shot(name); };
  await pic('prints', () => { game.begin(4, false); const s = game.state, g = game.g; s.round = ''; Object.assign(s, { x: 0, y: 0, z: 7, yaw: 0, pitch: -0.25, moved: 9, looked: 9, quiet: 0, step: 'cells' }); g.hunter.wake(9); Object.assign(s.hunt, { x: 0.3, y: 0, z: -1, gone: 0, met: 1, veil: 9, found: -9, show: 0, blown: 1 }); for (let i = 0; i < 95; i++) { s.x = 0; s.z = 7; s.hunt.found = -9; s.hunt.veil = 9; game.frame(1 / 30); } });
  await pic('face', () => { const s = game.state; s.line = s.sign = null; game.g.hunter.powers.face(s.hunt); for (let i = 0; i < 9; i++) game.frame(1 / 30); });
};

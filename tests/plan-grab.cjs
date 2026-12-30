// Chapter 2: the figure touches the player. Break free, get caught, try again. And pictures of the figure and the child
module.exports = async ({ p, run, shot, need, logs }) => {
  const ev = (f, a) => p.evaluate(f, a), wait = n => ev(n => { for (let i = 0; i < n * 30; i++) game.frame(1 / 30); }, n), touch = await ev(() => game.ui.get().touch);
  const start = async (x, z, yaw) => { await ev(([x, z, yaw]) => { game.begin(2, false); const s = game.state; s.x = x; s.z = z; s.yaw = yaw; s.torch = true; s.askTorch = 0; s.step = 'parts'; s.car = 0; }, [x, z, yaw]); await wait(0.2); };
  const put = (x, z) => ev(([x, z]) => { game.g.hunter.wake(0); const s = game.state, h = s.hunt; Object.assign(h, { x, y: 0, z, gone: 0, turn: Math.atan2(s.x - x, s.z - z), warn: 0, met: 2 }); }, [x, z]);
  await start(0, 5.5, 0); await put(0, -1.5); await wait(1); await shot('figure-hallway'); const far = await ev(() => game.state.hunt.z); need(far === -1.5 ? '' : 'it moved while seen ' + far, 'stands still'); await wait(4.5); need(await ev(() => game.state.hunt.gone > 0 ? '' : 'still there'), 'stare');
  await start(6.8, 3, Math.PI / 2 * 1); await put(3.9, 4.6); await wait(0.5); await shot('figure-near');
  await start(0, 5.5, 0); await put(0, 0.5); await wait(2); await shot('keep-looking'); await start(0, 5.5, Math.PI); await put(0, 4); await wait(0.7); await shot('turn-now');
  // turned away: breath, then the touch
  await start(0, 5.5, Math.PI); await put(0, 1.5); let t = await ev(() => { let n = 0; while (!game.state.grab && n < 600) { B.step(); n++; } return n / 30; }); console.log('touched after', t); need(t > 2 && t < 19 ? '' : 'time ' + t, 'touch'); need(await ev(() => B.said.some(x => /breathes/.test(x)) ? '' : 'no'), 'breath');
  await wait(0.2); await shot('grab-1'); await wait(0.5); await shot('grab-2'); await wait(0.3);
  if (touch) { const b = await p.$('#free'); const q = await b.boundingBox(); for (let i = 0; i < 12; i++) await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); } else for (let i = 0; i < 12; i++) { await p.keyboard.press(i % 2 ? 'KeyE' : 'Space'); if (i === 7) { await wait(0.05); await shot('grab-8'); } }
  need(await ev(() => game.state.grab ? 'still held ' + game.state.grab.n : ''), 'free'); const d = await ev(() => Math.hypot(game.state.hunt.x - game.state.x, game.state.hunt.z - game.state.z)); console.log('stands back', d); await wait(0.25); await shot('free'); need(d > 2.8 ? '' : 'too near ' + d, 'pushed');
  await ev(() => { game.state.yaw += Math.PI; }); const a = await ev(() => [game.state.hunt.x, game.state.hunt.z].join()); await wait(3.5); need(a === await ev(() => [game.state.hunt.x, game.state.hunt.z].join()) ? '' : 'moved too early', 'four seconds'); need(await ev(() => game.state.chances === 0 ? '' : 'chances'), 'one chance'); await wait(0.2); await shot('no-chance');
  await ev(() => { let n = 0; while (!game.state.grab && n++ < 900) game.frame(1 / 30); }); need(await ev(() => game.state.grab && !game.state.grab.can ? '' : 'second touch'), 'second touch'); await wait(6); await p.waitForTimeout(200); await shot('caught'); need(await ev(() => game.scene) === 'over' ? '' : 'not over', 'over'); need(logs.some(l => /ad/i.test(l)) ? '' : 'no message', 'ad message');
  await p.click('#again'); await wait(0.5); need(await ev(() => game.state.chances === 1 && game.state.step === 'study' && !game.state.hunt ? '' : 'not fresh'), 'again');
  // too slow
  await start(0, 5.5, Math.PI); await put(0, 3.5); await ev(() => { let n = 0; while (!game.state.grab && n++ < 900) game.frame(1 / 30); }); await wait(9); need(await ev(() => game.scene) === 'over' ? '' : 'not over', 'too slow'); await ev(() => game.begin(2, false));
  // the child
  await ev(() => game.view.peopleReady(['boy'])); await ev(() => { game.g.finish(); }); await wait(3); await shot('child-1'); await wait(3.4); await shot('child-2'); await wait(4); await shot('child-3'); await wait(4); need(await ev(() => game.scene) === 'won' ? '' : 'not won', 'won');
};

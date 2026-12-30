// Chapter 2 on a phone: the winding button is held with a finger, let go, held again. And the player can always pause while it hides
module.exports = async ({ p, shot, need }) => {
  const ev = (f, a) => p.evaluate(f, a), wait = n => ev(n => { for (let i = 0; i < n * 30; i++) game.frame(1 / 30); }, n);
  await ev(() => { game.begin(2, false); const s = game.state, g = game.g; Object.assign(s, { x: 5.75, z: 1.5, yaw: 0, pitch: 0, placed: 3, known: 1 }); g.goal('wind'); g.once('hears'); g.goal('wind'); }); await wait(0.3); await p.waitForTimeout(200);
  const q = await (await p.$('#act')).boundingBox(), at = { x: q.x + q.width / 2, y: q.y + q.height / 2 }, c = await p.context().newCDPSession(p), touch = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l });
  await touch('touchStart', [at]); await wait(3); await shot('winding'); const a = await ev(() => game.state.wound); need(a > 0.27 && a < 0.33 ? '' : a, 'held 3 seconds'); await touch('touchEnd', []); await wait(2); need(await ev(a => game.state.wound === a ? '' : game.state.wound, a), 'let go');
  await touch('touchStart', [at]); await wait(7.3); await touch('touchEnd', []); need(await ev(() => game.state.step === 'ring' ? '' : game.state.step), 'rings after 10 seconds'); await wait(3); need(await ev(() => game.state.step === 'hide' ? '' : game.state.step), 'hide');
  await ev(() => { game.chapter.goIn(game.g); }); await wait(4); await p.waitForTimeout(200); await shot('hiding'); await ev(() => game.pause()); need(await ev(() => game.scene !== 'play' ? '' : 'no pause'), 'pause'); await ev(() => game.resume()); await wait(12); need(await ev(() => game.state.step === 'key' && !game.state.hide ? '' : game.state.step), 'out again');
};

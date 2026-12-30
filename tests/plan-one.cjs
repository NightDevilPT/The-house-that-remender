// Chapter 1 from the first click to "Chapter complete"
module.exports = async ({ p, run, use, shot, bad, need }) => {
  await p.click('#start'); await shot('open'); const ev = (f, a) => p.evaluate(f, a);
  await run(25); need((await ev(() => game.scene)) === 'play' ? '' : await ev(() => game.scene), 'after the opening'); await shot('start');
  await use('letter'); await use('main', 1.5); await run(2); need(await ev(() => B.go(0.2, 4.6, 0.3)), 'inside'); await run(20); await run(4);
  await ev(() => B.key('KeyF')); await shot('torch'); await use('trydoor'); await run(8);
  const h = await ev(() => game.state.hidden); console.log('hidden', JSON.stringify(h));
  const plan = [['hall', ['drawer1', 'drawer2', 'battery0']], ['living', ['photo', 'doll', 'sheet3', 'sheet1', 'sheet2', 'battery1']], ['dining', ['marks', 'battery2']], ['kitchen', ['box', 'stove', 'drawer3', 'drawer4', 'battery3']]];
  for (const [room, l] of plan) for (const id of l) { if (await p.evaluate(id => { const t = game.things().find(t => t.id === id); return t && (!t.when || t.when()); }, id)) await use(id); for (let i = 0; i < 3; i++) { const near = await p.evaluate(i => { const q = game.state.items['fuse' + i]; return q.show && q.room === game.state.room; }, i); if (near && await ev(() => game.state.step === 'fuses')) await use('fuse' + i); } }
  for (let i = 0; i < 3; i++) if (await p.evaluate(i => game.state.items['fuse' + i].show && game.state.step === 'fuses', i)) await use('fuse' + i);
  need(await ev(() => game.state.fuses === 3 ? '' : 'only ' + game.state.fuses), 'fuses');
  for (let i = 0; i < 3; i++) await use('box'); await shot('box'); await use('lever'); const r = await run(40); need(r === 'won' ? '' : r, 'end'); await shot('won');
};

// The full screen button in the menu, on the pause page and, on a phone, while playing
module.exports = async ({ p, run, shot, need }) => {
  const ev = f => p.evaluate(f), full = async (id, want, what) => { await p.click(id); await p.waitForTimeout(500); need(await ev(() => !!document.fullscreenElement) === want ? '' : 'wrong', what); };
  await p.waitForSelector('#open_full'); await shot('menu'); await full('#open_full', true, 'menu on'); await full('#open_full', false, 'menu off');
  await ev(() => document.getElementById('start').click()); await run(1); await ev(() => { game.skip(); game.frame(0.03); }); await p.waitForTimeout(100);
  if (await p.$('#full')) { await full('#full', true, 'playing on'); await shot('playing'); await full('#full', false, 'playing off'); }
  await ev(() => game.pause()); await p.waitForTimeout(150); await full('#open_full', true, 'pause on'); await shot('pause'); await p.click('#resume'); need(await ev(() => game.scene === 'play') ? '' : 'wrong', 'go on in full screen');
};

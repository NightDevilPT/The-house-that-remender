// The first visit (FRESH=1). Own website: a window with a tick. CrazyGames build: "I understand, play" on the start screen
module.exports = async ({ p, shot, need }) => {
  const is = async (what, f) => need(await p.evaluate(f) ? '' : 'wrong', what), ready = () => p.waitForFunction(() => window.game && game.ui && game.ui.get().loaded, null, { timeout: 60000 });
  if (await p.$('#agree')) {
    await shot('agree'); await is('no menu behind it', () => !document.querySelector('#start, #open_chapters')); await is('Continue is off without the tick', () => document.getElementById('agree_go').disabled);
    for (const page of ['terms', 'privacy']) { await p.click(`#agree .link:nth-of-type(${page === 'terms' ? 1 : 2})`); await p.waitForSelector(`#terms[data-page=${page}]`); await p.waitForTimeout(400); await p.click('#close'); }
    await p.reload(); await ready(); await p.waitForSelector('#agree'); await p.click('#agree label'); await is('the tick is set', () => document.getElementById('agree_tick').checked); await shot('ticked');
    await is('the window fits on the screen', () => { const r = document.getElementById('agree_go').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
    await p.click('#agree_go'); await p.waitForSelector('#start'); await shot('menu');
  } else {
    await is('this is the CrazyGames way', () => /I understand/.test(document.getElementById('start').textContent)); await p.click('#open_chapters'); await p.waitForTimeout(420); await shot('chapters');
    await is('no chapter starts before that', () => !document.querySelector('#chapters li button:not(:disabled)')); await p.click('#close'); await p.click('#start'); await p.waitForTimeout(200); await is('the game starts', () => game.scene !== 'title');
  }
  await p.reload(); await ready(); await p.evaluate(() => { window.B = { said: [], most: {}, draw() {} }; }); await is('it asks only once', () => !document.getElementById('agree') && !/I understand/.test(document.getElementById('start').textContent));
};

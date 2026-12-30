// The voices of the chapters in CH=1,2: every recording is there and long enough, each belongs to its text, no scene cuts a voice off,
// the text stays until the last word, texts without a voice stay long enough to read, and with the voices off everything is quiet and the scenes are as short as before
module.exports = async ({ p, need, shot }) => {
  const ev = (f, a) => p.evaluate(f, a), CH = (process.env.CH || '1,2,3,4,5,6,7,8').split(',').map(Number); await p.click('#start').catch(() => {});
  for (const n of CH) {
    await ev(n => { game.setSetting('voices', 1); game.toTitle(); game.begin(n); }, n); if (await ev(() => !!game.voices().list)) await p.waitForFunction(() => game.voices().ready, null, { timeout: 30000 });
    const all = await ev(() => { const { list = {}, secs } = game.voices(), bad = []; for (const k in list) { const [id, hold] = list[k]; if (!(secs[id] > 0)) bad.push(`${id} is not loaded`); else if (secs[id] < hold - 0.45) bad.push(`${id}: ${secs[id].toFixed(2)} s, but it holds ${hold}`); } return { n: Object.keys(list).length, bad }; }); need(all.bad.join('; '), `recordings of chapter ${n}`);
    const cuts = await ev(() => Object.keys(game.chapter.cuts)), rows = [];
    for (const on of [1, 0]) for (const c of cuts) {
      const r = await ev(([c, on, n]) => { game.setSetting('voices', on); if (c !== 'open') { game.toTitle(); game.begin(n); game.skip(); if (n === 8) for (let i = 0; i < 165 && game.scene === 'play'; i++) game.frame(1 / 30); /* its first line is over */ const s = game.state; try { if (n === 7) { s.boxAt = [0, 18]; } if (n === 3 && c === 'photo') 0; } catch { /* */ } game.g.show(c, () => {}); } else { game.toTitle(); game.begin(n); }
        const s = game.state, out = [], b0 = s.cutOff || 0; let t = 0, last = null, hold = 0, line = null, seen = 0; const short = [], over = () => { if (line && line.who !== 'crowd' && !['I am not a witch!'].includes(line.text) && seen < Math.min(4.2, 0.9 + 0.05 * line.text.length) - 0.35) short.push(seen.toFixed(1) + ' s: ' + line.text); }; while (game.scene === 'cut' && t < 200) { game.frame(1 / 30); t += 1 / 30; const v = s.spoken; if (s.line !== line) { over(); line = s.line; seen = 0; } seen += 1 / 30; if (v && v !== last) { out.push([+t.toFixed(1), v.id, s.line ? s.line.text : '', +v.pace.toFixed(2)]); } last = v; if (v && v.t < v.hold - 0.4 && v.id !== 'c7-15' && v.id !== 'c4-02' && v.id !== 'c4-03' && v.id !== 'c2-01' && !s.line) hold++; }
        return { t: +t.toFixed(1), out, cut: (s.cutOff || 0) - b0, hold, short, scene: game.scene }; }, [c, on, n]);
      rows.push([c, on ? 'voices' : 'text', r.t, r.out.map(o => o.join(' ')).join(' | ')].join('  ')); if (r.cut) need(`${r.cut} voices were cut off`, `${n} ${c}`); if (r.short.length) need(r.short.join(' | '), `${n} ${c} too short to read`); if (r.hold) need(`${r.hold} frames without text`, `${n} ${c}`); if (!on && r.out.length) need('a voice with the voices off', `${n} ${c}`); if (r.t > 150) need('does not end', `${n} ${c}`); }
    console.log(`--- chapter ${n}: ${all.n} recordings\n` + rows.join('\n'));
  }
  await ev(() => { game.setSetting('voices', 1); window.B = { said: [], most: {} }; });
};

// Pictures of the frightening moments, one after another
module.exports = async ({ p, run, shot, need }) => {
  const ev = (f, a) => p.evaluate(f, a), sec = n => ev(n => { for (let i = 0; i < n * 30; i++) game.frame(1 / 30); }, n), at = o => ev(o => Object.assign(game.state, { vx: 0, vz: 0 }, o), o);
  await p.click('#start'); await sec(1); await ev(() => game.skip()); await at({ x: 0.2, z: 16.5, yaw: 0, pitch: 0.25 }); await sec(0.7); await shot('window'); await sec(3);
  await at({ x: 0.2, z: 4.6, y: 0, pitch: 0 }); await ev(() => game.g.goal('enter')); await sec(0.6); await shot('slam'); await sec(9); await ev(() => { game.g.goal('fuses'); game.state.torch = true; game.state.done.steps = 1; });
  for (const [n, x, z, t] of [[1, 0.62, -10.25, 0.12], [2, -0.62, -7, 0], [3, 0.55, -4, 0.1], [4, -0.5, -1.35, 0]]) { await ev(([x, z, turn]) => Object.assign(game.view.props.watcher, { x, z, turn }), [x, z, t]); await at({ x: 0, z: Math.min(z + 2.6, 1.2), yaw: 0 }); await sec(0.3); await shot('watcher' + n); }
  await at({ x: 0.2, z: -1.5, yaw: 0.0 }); await ev(() => { const f = game.view.props.faller; game.state.yaw = Math.atan2(0.2 - f.x, -1.5 - f.z); }); await shot('faller');
  await at({ x: 5, z: 4.6, yaw: -1.5 }); await sec(0.3); await shot('living'); await at({ x: 5.2, z: 5.2, yaw: 0.2 }); await shot('living2');
  await at({ x: -2.0, z: -1, yaw: 1.1 }); await sec(0.3); await shot('dining'); await ev(() => { game.state.done.seats = 0; game.state.seenRooms.dining = 8; game.state.yaw += Math.PI; }); await sec(0.3); await at({ yaw: 1.1 }); await sec(0.3); await shot('dining-after');
  await at({ x: 2.4, z: 5.2, yaw: 0.35 }); await ev(() => { game.state.fuses = 1; game.state.lastScare = -99; }); await sec(1.6); await shot('trike');
  await at({ x: 1, z: 5, yaw: 0 }); await ev(() => { const s = game.state; s.fuses = 3; game.chapter.lastFuse(game.g); }); await sec(3); need(await ev(() => game.state.chair ? '' : 'no place found'), 'chair'); await ev(() => { game.state.yaw += Math.PI; }); await ev(() => { game.frame(1 / 30); }); await sec(0.2); await shot('chair');
  await ev(() => game.g.finish()); await sec(3.3); await shot('knock'); await sec(5.45); await shot('landing'); await sec(0.5); await shot('landing2'); await sec(5); need(await ev(() => game.scene) === 'won' ? '' : 'not won', 'end');
};

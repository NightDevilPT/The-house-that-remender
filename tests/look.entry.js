// Only for pictures: the view without the game
import { createView } from '../game/view.js';
const v = createView(document.getElementById('c')); v.sharpness(1); v.fit(innerWidth, innerHeight);
const s = { t: 20, camera: { x: 0, y: 1.6, z: 6, yaw: 0, pitch: 0 }, shake: 0, flash: 0, power: [0, 0, 0, 0, 0, 0], items: {}, torch: true, beam: 1, hands: true, figure: null, fear: 0, vx: 0, vz: 0, bob: 0 };
v.ready.then(() => { window.LOOK = { v, s }; }).catch(e => { document.title = 'ERR ' + e.stack; });

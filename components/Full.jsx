// The full screen button. CrazyGames has its own one and does not allow a second, so their build leaves this out.
import { useEffect, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { T } from '../game/words';

const ours = process.env.NEXT_PUBLIC_PORTAL !== 'crazygames', now = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const can = () => ours && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); // an iPhone has no full screen for web pages
async function turn() {
  if (!ours) return;
  const d = document, e = d.documentElement;
  try {
    if (now()) return void await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    await (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' });
    if (matchMedia('(pointer: coarse)').matches && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); // a phone also turns the picture
  } catch { /* the browser said no: the game goes on in the normal window */ }
}
export default function Full({ small }) {
  const [on, set] = useState(now);
  useEffect(() => { const f = () => set(now()), l = ['fullscreenchange', 'webkitfullscreenchange']; l.forEach(k => document.addEventListener(k, f)); return () => l.forEach(k => document.removeEventListener(k, f)); }, []);
  if (!can()) return null; const P = on ? Minimize : Maximize, word = T(on ? 'Leave full screen' : 'Full screen');
  return <button id={small ? 'full' : 'open_full'} className={small ? '' : 'item'} onClick={turn} aria-label={word}><P size={22} aria-hidden="true" />{!small && <span>{word}</span>}</button>;
}

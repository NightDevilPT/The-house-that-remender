// The only file that talks to CrazyGames. On every other website it does nothing.
// Rules: gameplayStart when play starts or goes on, gameplayStop on a break (not when the player only looks
// at another tab), and their mute switch is stronger than the game's own sound setting. No ads in a test launch.
import { SETUP } from './setup.js';

let sdk = null, playing = false, loading = false; const waiting = new Set();
const call = f => { try { return f(); } catch { /* the game must go on without the SDK */ } };
export const portal = {
  muted: false,
  play(on) { if (on === playing) return; playing = on; if (sdk) call(() => on ? sdk.game.gameplayStart() : sdk.game.gameplayStop()); },
  load(on) { if (on === loading) return; loading = on; if (sdk) call(() => on ? sdk.game.loadingStart() : sdk.game.loadingStop()); },
  // The empty ad function (PRD section 7). It only writes a message, no ad and no SDK. NEXT_PUBLIC_AD_MESSAGE=0 in .env switches it off. The game never waits for it.
  ad(why) { if (SETUP.adNote) console.log(`[Ad] An ad could be shown here (${why}). This is only a message, see NEXT_PUBLIC_AD_MESSAGE in .env`); },
  get data() { return sdk && sdk.data; }, // saves with the player's CrazyGames account
  onReady(f) { if (sdk) f(); else waiting.add(f); return () => waiting.delete(f); },
};
let begun = false;
export function startPortal() {
  if (begun || SETUP.portal !== 'crazygames') return; begun = true;
  const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
  s.onload = async () => {
    try {
      const S = window.CrazyGames.SDK; await S.init(); if (S.environment === 'disabled') return; sdk = S;
      const mute = v => { portal.muted = !!(v && v.muteAudio); }; mute(S.game.settings); call(() => S.game.addSettingsChangeListener(mute));
      if (loading) call(() => S.game.loadingStart()); if (playing) call(() => S.game.gameplayStart()); // what happened before it was ready
      for (const f of waiting) call(f); waiting.clear();
    } catch { sdk = null; }
  };
  document.head.append(s);
}

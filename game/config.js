// Every number a designer would change, with value, min, max and step. All chapters use these.
import { SETUP } from './setup.js';

export const CONFIG = {
  // ---- Player (metres, seconds) ----
  walk_speed: { value: 2.2, min: 1, max: 5, step: 0.1 },
  run_speed: { value: 3.8, min: 2, max: 7, step: 0.1 },
  run_time: { value: 6, min: 1, max: 20, step: 0.5 },          // seconds of running
  run_rest: { value: 8, min: 1, max: 20, step: 0.5 },          // seconds until all breath is back
  duck_speed: { value: 1.3, min: 0.5, max: 3, step: 0.1 },     // bent down under the smoke
  smoke_speed: { value: 1.5, min: 0.5, max: 3, step: 0.1 },    // standing in the smoke
  reach: { value: 2.0, min: 1, max: 3, step: 0.1 },            // how near a thing must be to take it
  eye: { value: 1.56, min: 1, max: 2, step: 0.02 },
  // ---- Fear (0 to 1). When it is full, the player faints ----
  fear_dark: { value: 50, min: 10, max: 200, step: 5 },        // seconds from 0 to full without the torch
  fear_torch: { value: 0.32, min: 0, max: 1, step: 0.02 },     // with the torch fear only goes up to here
  fear_weak: { value: 0.6, min: 0, max: 0.95, step: 0.05 },    // the same with an empty battery
  fear_scare: { value: 0.16, min: 0, max: 0.5, step: 0.01 },   // one sudden scare
  fear_calm: { value: 20, min: 5, max: 60, step: 1 },          // seconds from full to empty in a lit room
  fear_easy: { value: 0.6, min: 0.2, max: 1, step: 0.05 },     // easy mode: fear grows this much slower
  // ---- Torch ----
  battery_time: { value: 150, min: 30, max: 600, step: 10 },   // seconds of light
  battery_more: { value: 0.4, min: 0.1, max: 1, step: 0.05 },  // what a new battery adds
  torch_weak: { value: 0.22, min: 0.05, max: 0.6, step: 0.02 },// light of an empty torch, so the player can always go on
  // ---- The tall figure ----
  figure_speed: { value: SETUP.figureSpeed, min: 0.5, max: 4, step: 0.1 }, // metres per second, only while nobody looks at it
  figure_stare: { value: 5, min: 2, max: 20, step: 0.5 },      // look at it this long and the lights blink: it is gone
  figure_away: { value: 12, min: 3, max: 60, step: 1 },        // about so many seconds until it comes back
  figure_warn: { value: 1.3, min: 0.5, max: 5, step: 0.1 },    // from the breath behind the player to the touch
  fear_figure: { value: 25, min: 5, max: 100, step: 1 },       // seconds from 0 to full when it is within five metres
  wind_time: { value: 10, min: 3, max: 40, step: 1 },          // seconds of holding the button until the clock rings
  figure_rage: { value: 1.35, min: 1, max: 3, step: 0.05 },    // so much faster it comes when the clock has rung
  grab_presses: { value: 12, min: 4, max: 40, step: 1 },
  grab_time: { value: 5, min: 2, max: 15, step: 0.5 },
  grab_near: { value: 0.68, min: 0.3, max: 1.2, step: 0.02 },  // how near it stands then
  grab_down: { value: 0, min: 0, max: 0.8, step: 0.02 },     // it bends down to the player's face
  grab_look: { value: 0.47, min: -0.5, max: 1, step: 0.02 },   // the player looks up into its face
  chances: { value: SETUP.chances, min: 0, max: 9, step: 1 },  // how often a player can break free in one chapter. Easy mode: one more
  brace_press: { value: 0.09, min: 0.02, max: 0.3, step: 0.01 }, // holding a door shut: so much each press pushes it back
  // ---- Chapter 8: she does not stop any more ----
  chase_speed: { value: 3.0, min: 1, max: 5, step: 0.1 },      // running behind the player. The player runs 3.8, for 6 seconds
  chase_burning: { value: 3.3, min: 1, max: 5, step: 0.1 },    // the same when he burns
  look_slows: { value: 0.42, min: 0.1, max: 1, step: 0.02 },   // so much of his speed is left while the player looks at him
  cross_wait: { value: 35, min: 5, max: 120, step: 1 },        // seconds until the cross works again
  name_holds: { value: 6, min: 2, max: 20, step: 0.5 },         // seconds she stands still when the player calls her name (chapter 8)
  water_uses: { value: 3, min: 1, max: 9, step: 1 },          // how often one bottle of holy water can be thrown
  water_wait: { value: 6, min: 0, max: 60, step: 1 },          // seconds between two throws
  water_gone: { value: 32, min: 5, max: 120, step: 1 },        // seconds until she comes back after holy water has burned her
  water_holds: { value: 8, min: 2, max: 30, step: 0.5 },       // seconds holy water holds the tall man
  candle_secs: { value: 25, min: 5, max: 90, step: 1 },        // seconds a blessed candle burns
  candle_wide: { value: 2.1, min: 1, max: 4, step: 0.1 },      // how wide its circle is, in metres
  door_holds: { value: 2.4, min: 0.5, max: 8, step: 0.1 },     // seconds until he has broken a shut door
  cupboard_holds: { value: 3.4, min: 0.5, max: 8, step: 0.1 }, // seconds behind a cupboard on the floor
  burn_time: { value: 30, min: 10, max: 90, step: 1 },         // seconds until the photo has burned
  // ---- Scares and help ----
  scare_gap: { value: 45, min: 10, max: 120, step: 5 },        // seconds between two big scares
  music_secs: { value: 10, min: 4, max: 30, step: 1 },         // so long the music box plays, and the figure stands still
  music_wind: { value: 14, min: 0, max: 60, step: 1 },         // so long it winds itself up again
  help_after: { value: 60, min: 20, max: 200, step: 5 },       // seconds without progress until a sound shows the way. After twice as long a text names the place
  // ---- Settings of the player ----
  look_speed: { value: 1, min: 0.3, max: 2.5, step: 0.1 },
  brightness: { value: SETUP.brightness, min: 0.5, max: 2, step: 0.1 },
  edge: { value: SETUP.edge }, text_color: { value: SETUP.text }, torch_color: { value: SETUP.torch },
  text_size: { value: SETUP.textSize, min: 1, max: 2, step: 1 },
  sound: { value: SETUP.sound, min: 0, max: 1, step: 1 },
  volume: { value: SETUP.volume, min: 0, max: 1, step: 0.05 },
  voices: { value: SETUP.voices, min: 0, max: 1, step: 1 },    // 1: the lines are spoken, 0: only text
  scares: { value: SETUP.scares, min: 0, max: 2, step: 1 },    // 2 normal, 1 fewer, 0 off
  sudden: { value: 1, min: 0, max: 1, step: 1 },               // 1: from chapter 3 on she can run at the player and leap at them. 0: a look always stops her
  shaking: { value: SETUP.shake, min: 0, max: 1, step: 1 },
  guide: { value: SETUP.guide, min: 0, max: 1, step: 1 },      // the arrow to the next place
  glow: { value: SETUP.glow, min: 0, max: 2, step: 1 },        // the soft light on things that can be taken or read: 2 strong, 1 normal, 0 off
  easy: { value: SETUP.easy, min: 0, max: 1, step: 1 },
};
// Read a number: tune.walk_speed. Always the live value.
export const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });

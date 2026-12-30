// Reads the .env file. Next.js puts these values into the build, so each name must be written out in full.
// Without a .env file the safe values below are used.
const num = (v, d) => v === undefined || v === '' || Number.isNaN(+v) ? d : +v;
export const SETUP = {
  portal: process.env.NEXT_PUBLIC_PORTAL || 'none',
  edge: process.env.NEXT_PUBLIC_EDGE_COLOR || 'green',
  text: process.env.NEXT_PUBLIC_TEXT_COLOR || 'white',
  textSize: num(process.env.NEXT_PUBLIC_TEXT_SIZE, 1),
  torch: process.env.NEXT_PUBLIC_TORCH_COLOR || 'warm',
  brightness: num(process.env.NEXT_PUBLIC_BRIGHTNESS, 1),
  sound: num(process.env.NEXT_PUBLIC_SOUND, 1),
  volume: num(process.env.NEXT_PUBLIC_VOLUME, 0.7),
  voices: num(process.env.NEXT_PUBLIC_VOICES, 1),
  scares: num(process.env.NEXT_PUBLIC_SCARES, 2),
  shake: num(process.env.NEXT_PUBLIC_SHAKE, 1),
  guide: num(process.env.NEXT_PUBLIC_GUIDE, 1),
  glow: num(process.env.NEXT_PUBLIC_GLOW, 1),
  easy: num(process.env.NEXT_PUBLIC_EASY, 0),
  figureSpeed: num(process.env.NEXT_PUBLIC_FIGURE_SPEED, 1.4),
  chances: num(process.env.NEXT_PUBLIC_CHANCES, 1),
  adNote: num(process.env.NEXT_PUBLIC_AD_MESSAGE, 1) === 1,
  test: num(process.env.NEXT_PUBLIC_TEST_MODE, 0) === 1,
};

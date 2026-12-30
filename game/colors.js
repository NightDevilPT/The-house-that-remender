// The colours a player can choose in Settings. The start values are in .env.
// EDGE: the light round the screen when fear is high and, in later chapters, when the figure attacks. Red is only
// light and never looks like blood, because CrazyGames asks for PEGI 12.
export const EDGE = {
  green: { name: 'Green', edge: '#0c6a2c', show: '#23904a' },
  dark: { name: 'Dark', edge: '#000000', show: '#23272e' },
  red: { name: 'Red', edge: '#a81616', show: '#d02020' },
  blue: { name: 'Blue', edge: '#0a3f96', show: '#1d5fc4' },
  purple: { name: 'Purple', edge: '#4b1a92', show: '#7a3fd0' },
};
export const TEXT = {
  white: { name: 'White', show: '#f4f1ea' }, yellow: { name: 'Soft yellow', show: '#f6dfa0' }, blue: { name: 'Pale blue', show: '#b9d9ff' }, green: { name: 'Pale green', show: '#c3ecc2' },
};
export const TORCH = {
  warm: { name: 'Warm', light: '#ffe0b4', show: '#ffcf8a' }, white: { name: 'White', light: '#fff6e8', show: '#fff6e8' }, cold: { name: 'Cold blue', light: '#cfe0ff', show: '#a9c8ff' },
};

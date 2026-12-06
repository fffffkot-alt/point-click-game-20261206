// Shared constants for The Lighthouse Keeper's Last Light.
// One canvas, one fixed logical size; the page scales it to the window.
export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  wallDark: '#2a2118',
  wallLight: '#4a3a28',
  floorDark: '#1d150e',
  floorLight: '#3a2c1c',
  wood: '#5a4126',
  woodDark: '#3d2c18',
  brass: '#c9a227',
  brassDark: '#8a6d1a',
  lampGlow: '#ffb347',
  stormSky: '#1c2733',
  seaDark: '#12222e',
  seaLight: '#2e4a5c',
  ink: '#e8ddc8',
  inkDim: '#b8ab8d',
  panel: 'rgba(12, 9, 6, 0.82)',
  panelEdge: '#6b5636',
  red: '#8a2f26',
};

// Hotspot rectangles in the 1280x720 scene (x, y, width, height).
export const HOTSPOTS = {
  portrait: { x: 96, y: 96, w: 150, h: 190 },
  chest: { x: 92, y: 520, w: 250, h: 130 },
  window: { x: 800, y: 70, w: 380, h: 400 },
  keeper: { x: 520, y: 240, w: 170, h: 380 },
};

// The lamp hangs on the wall beside the window; lighting it is the window's job.
export const LAMP = { x: 748, y: 150, w: 46, h: 96 };

export const INVENTORY = {
  // Two slots, drawn at the bottom of the screen.
  slots: [
    { x: 1010, y: 622, w: 116, h: 76 },
    { x: 1140, y: 622, w: 116, h: 76 },
  ],
};

export const DIALOGUE = { x: 24, y: 622, w: 960, h: 76 };

// Deterministic random numbers: the same seed always paints the same rain.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

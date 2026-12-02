// ALPENGLOW — shared constants: stage, physics and the golden-hour palette.
// One art direction lives here; every renderer and the HUD draw from it.

export const VIEW = { w: 1280, h: 800 };
export const PX = 42;                    // screen pixels per world metre
export const FIXED_DT = 1 / 60;

export const PHYS = {
  gravity: 24,                 // m/s^2, gamey and heavy so airs read
  slopePull: 15.5,             // acceleration a full downhill slope gives
  dragK: 0.0105,               // quadratic air drag
  tuckDragCut: 0.45,           // tucking multiplies drag by (1 - this)
  rollResist: 0.55,            // flat-ground decel, m/s^2
  rockResist: 1.9,             // extra decel inside a rock garden
  pedal: 2.6,                  // rider pedalling on the flat
  pumpGain: 5.2,               // energy a well-timed pump adds
  maxLean: 0.62,               // radians of air tilt each way
  leanRate: 3.4,               // rad/s of tilt control
  crashAngle: 0.42,            // landing mismatch past this is a crash
  sketchyAngle: 0.20,          // mismatch past this is only sketchy
  boostAccel: 6.5,
  boostDrain: 26,              // boost units per second spent
  draftRange: 7,               // metres behind a rival that count as drafting
  draftFill: 15,               // boost units per second of clean draft
  shoveRange: 1.7,             // metres of alongside that allow a shove
  shoveCooldown: 2.4,          // seconds between your shoves
};

export const PAL = {
  ink: '#17101d',
  panel: 'rgba(23, 16, 29, 0.78)',
  panelEdge: 'rgba(245, 193, 92, 0.55)',
  cream: '#fdf6e3',
  gold: '#f5c15c',
  amber: '#f2a65a',
  ember: '#e2703a',
  skyTop: '#1f2350',
  skyMid: '#8a4a6d',
  skyLow: '#ef7d3c',
  horizon: '#ffd9a0',
  sun: '#fff3c4',
  farPeak: '#59648c',
  farSnow: '#f7ead6',
  midRidge: '#2e4258',
  midPine: '#1c3538',
  nearRidge: '#20382e',
  snow: '#eef2f5',
  rock: '#8a7a6c',
  rockDark: '#5d5049',
  grass: '#7d9b4e',
  grassDry: '#b3a05c',
  dirt: '#9a6b46',
  track: '#bb8a5c',
  falls: '#cfe8f2',
  foam: '#ffffff',
};

export const DISPLAY_FONT = 'Georgia, "Times New Roman", serif';
export const BODY_FONT = '"Avenir Next", "Segoe UI", Helvetica, Arial, sans-serif';

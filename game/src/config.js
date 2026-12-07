// config.js — the fixed numbers of Lanterns of the Low Tide: canvas size,
// palette, walk speed, and where the permanent UI bands sit.
// One clear job: constants. Nothing here draws or decides story.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 560; // where feet stand in the harbor scene
export const WALK_SPEED = 250; // px per second
export const INVENTORY_Y = 652;
export const INVENTORY_H = 58;
export const DIALOGUE_Y = 566;
export const DIALOGUE_H = 78;

export const PALETTE = {
  skyTop: '#1b1e3f',
  skyMid: '#4a2e5e',
  skyLow: '#c96b3f',
  horizon: '#f2a65e',
  seaDeep: '#16283e',
  seaLight: '#2e5a74',
  sand: '#8a6f4d',
  pierWood: '#5d4128',
  pierWoodLight: '#7a5736',
  boathouse: '#3d2c22',
  boathouseRoof: '#59382a',
  windowWarm: '#ffcf7a',
  lighthouseWhite: '#e8ddc8',
  lighthouseRed: '#a03d2e',
  stone: '#4a4552',
  stoneDark: '#35313e',
  miraCloak: '#2e7f7a',
  miraCloakDark: '#1f5a56',
  bramCoat: '#6b4a2f',
  bramBeard: '#d8cbb2',
  gold: '#ffcf7a',
  ink: '#14101f',
  paper: '#f4ead2',
};

export const ITEM_DEFS = {
  chart: { name: 'Tide Chart', blurb: 'Bram\u2019s chart, inked in a careful hand.' },
  key: { name: 'Brass Key', blurb: 'Heavy, warm from Bram\u2019s pocket.' },
  lamp: { name: 'Oil Lamp', blurb: 'Empty until the barrel fills it.' },
  flint: { name: 'Flint', blurb: 'One good strike is all a wick needs.' },
};

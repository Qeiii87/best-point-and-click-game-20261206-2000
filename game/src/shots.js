// shots.js — the screenshot stagings: a ?shot= query puts the game into a
// chosen moment so the maker's screenshots show the game at its best —
// painted scene, character, hotspots, a dialogue line, two objects in the
// pack. These are real states of the real game, reached through the same
// code the player plays. One clear job: staging screenshots.

import { say, visibleHotspots } from './story.js';

// Each staging sets scene, flags, inventory and a line of dialogue, then
// parks Mira where the shot reads best.
export const SHOTS = {
  // Cover: the harbor, Bram mid-sentence, key and chart in the pack.
  start(state) {
    state.flags.metBram = true;
    state.flags.chartTaken = true;
    state.flags.chartGiven = true;
    state.inventory = ['key', 'chart'];
    state.mira.x = 660;
    state.mira.y = 560;
    state.mira.face = 1;
    say(state, 'Bram', 'You found it! The tides for the whole week, safe. Here — the brass key, as promised. The lighthouse is yours now.');
  },
  // The lamp room: oil in the lamp, flint in hand, the great lamp waiting.
  lamp(state) {
    state.scene = 'beacon';
    state.flags.doorUnlocked = true;
    state.flags.lampTaken = true;
    state.flags.lampFilled = true;
    state.flags.flintTaken = true;
    state.inventory = ['lamp', 'flint'];
    state.mira.x = 560;
    state.mira.y = 560;
    state.mira.face = 1;
    say(state, 'Mira', 'The lamp is full of oil. One strike of the flint and the dark loses.');
  },
  // The ending: the beacon lit, the bay turned to gold.
  lit(state) {
    state.scene = 'beacon';
    state.flags.doorUnlocked = true;
    state.flags.lampTaken = true;
    state.flags.lampFilled = true;
    state.flags.flintTaken = true;
    state.flags.beaconLit = true;
    state.ending = true;
    state.inventory = ['flint', 'key'];
    state.mira.x = 520;
    state.mira.y = 560;
    state.mira.face = 1;
    say(state, 'Mira', 'One strike — the wick catches, the great lamp wakes, and the whole bay turns to gold. The light is back.');
  },
  // The first meeting: Bram asks for his chart, and the chart flutters on its crate.
  meeting(state) {
    state.flags.metBram = true;
    state.inventory = [];
    state.mira.x = 620;
    state.mira.y = 560;
    state.mira.face = -1;
    say(state, 'Bram', 'The tide chart blew clean off my crate, Mira. Fetch it for an old man and I\u2019ll lend you the brass key.');
  },
};

// The hotspot a staging parks the hover on, so its verb label shows in the shot.
export const SHOT_HOVER = {
  start: 'lighthouseDoor',
  lamp: 'beaconLamp',
  lit: 'beaconLamp',
  meeting: 'chart',
};

export function applyShot(state, name) {
  const stage = SHOTS[name];
  if (!stage) return false;
  stage(state);
  const hoverId = SHOT_HOVER[name];
  if (hoverId) {
    const found = visibleHotspots(state).find((h) => h.id === hoverId);
    if (found) state.hover = found;
  }
  return true;
}

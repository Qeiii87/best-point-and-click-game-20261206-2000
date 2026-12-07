// story.js — the story of Lanterns of the Low Tide: its two scenes, every
// hotspot, what each one says and does, and what Bram the ferryman
// remembers. Puzzles are solved from the story, never by combining
// everything with everything: the chart buys the key, the key opens the
// door, the oil fills the lamp, the flint lights it.

import { ITEM_DEFS } from './config.js';

// A fresh game state. main.js owns one of these; shots.js stages one.
export function newGameState() {
  return {
    scene: 'harbor',
    mira: { x: 640, y: 560, targetX: null, walking: false, face: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {},
    dialogue: null,
    hover: null,
    focusIndex: -1,
    ending: false,
    time: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function dropItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

// What Bram says depends on what the player has already done — he remembers.
export function bramLine(state) {
  const f = state.flags;
  if (f.beaconLit) return 'I can see the light from here, Mira. You did it, girl. The fog ships will find us tonight.';
  if (f.doorUnlocked) return 'The lighthouse door sticks something awful. Mind the third step — it creaks like a guilty conscience.';
  if (f.chartGiven) return 'The key\u2019s yours, Mira. The lighthouse has waited a year for a keeper. Don\u2019t keep it waiting longer.';
  if (f.chartTaken) return 'That\u2019s my chart! The tides for the whole week, in my own hand. Hand it over and the brass key is yours.';
  if (f.metBram) return 'The tide chart blew clean off my crate, Mira. Fetch it for an old man and I\u2019ll lend you the brass key.';
  return 'Evening, Mira. The beacon\u2019s been dark a year, and the fog ships come tonight. You\u2019re the only keeper left.';
}

// One hotspot: where it is, what the cursor calls it, when it shows,
// and what happens when Mira reaches it.
export const HOTSPOTS = {
  harbor: [
    {
      id: 'bram', x: 782, y: 500, r: 62, label: 'Bram the ferryman',
      verb: () => 'Talk to',
      visible: () => true,
      act(state) {
        state.flags.metBram = true;
        if (!state.flags.chartGiven && hasItem(state, 'chart')) {
          dropItem(state, 'chart');
          takeItem(state, 'key');
          state.flags.chartGiven = true;
          say(state, 'Bram', 'You found it! The tides for the whole week, safe. Here — the brass key, as promised. The lighthouse is yours now.');
        } else {
          say(state, 'Bram', bramLine(state));
        }
      },
    },
    {
      id: 'chart', x: 322, y: 505, r: 44, label: 'Tide chart',
      verb: () => 'Take the',
      visible: (state) => !state.flags.chartTaken,
      act(state) {
        state.flags.chartTaken = true;
        takeItem(state, 'chart');
        say(state, 'Mira', 'The tide chart — Bram\u2019s handwriting, every tide of the week. He\u2019ll want this back.');
      },
    },
    {
      id: 'boathouse', x: 178, y: 430, r: 70, label: 'Boathouse',
      verb: () => 'Look at the',
      visible: () => true,
      act(state) {
        say(state, 'Mira', 'The boathouse smells of tar and old rope. Father mended nets here before the beacon went dark.');
      },
    },
    {
      id: 'lighthouseDoor', x: 1096, y: 508, r: 58, label: 'Lighthouse door',
      verb: (state) => (state.flags.doorUnlocked ? 'Enter the' : hasItem(state, 'key') ? 'Unlock the' : 'Try the'),
      visible: () => true,
      act(state) {
        if (state.flags.doorUnlocked) {
          enterScene(state, 'beacon');
          return;
        }
        if (hasItem(state, 'key')) {
          state.flags.doorUnlocked = true;
          say(state, 'Mira', 'The brass key turns — stiff, then smooth. The lighthouse door swings open onto cold stone stairs.');
          enterScene(state, 'beacon');
        } else {
          say(state, 'Mira', 'Locked fast. The key hangs with Bram, most likely — everything in this harbor does.');
        }
      },
    },
    {
      id: 'boat', x: 560, y: 512, r: 56, label: 'Bram\u2019s rowboat',
      verb: () => 'Look at the',
      visible: () => true,
      act(state) {
        say(state, 'Mira', 'Bram\u2019s rowboat, tar-black and patient. It has crossed this bay a thousand times and never once complained.');
      },
    },
    {
      id: 'gulls', x: 1010, y: 150, r: 46, label: 'Gulls over the bay',
      verb: () => 'Watch the',
      visible: () => true,
      act(state) {
        say(state, 'Mira', 'The gulls circle where the fog will be thickest tonight. Even the birds know the ships are coming.');
      },
    },
  ],
  beacon: [
    {
      id: 'beaconLamp', x: 640, y: 252, r: 78, label: 'The great lamp',
      verb: (state) => (state.flags.beaconLit ? 'Admire' : state.flags.lampFilled && hasItem(state, 'flint') ? 'Light' : 'Look at'),
      visible: () => true,
      act(state) {
        if (state.flags.beaconLit) {
          say(state, 'Mira', 'It turns, slow and gold, sweeping the bay. The light is back.');
          return;
        }
        if (state.flags.lampFilled && hasItem(state, 'flint')) {
          state.flags.beaconLit = true;
          state.ending = true;
          say(state, 'Mira', 'One strike — the wick catches, the great lamp wakes, and the whole bay turns to gold. The light is back.');
        } else if (!state.flags.lampFilled) {
          say(state, 'Mira', 'The great lamp is dry as bone. Its wick needs oil before any flint will matter.');
        } else {
          say(state, 'Mira', 'The lamp is full of oil now. One strike of flint and the dark loses.');
        }
      },
    },
    {
      id: 'lampTable', x: 298, y: 468, r: 48, label: 'Keeper\u2019s oil lamp',
      verb: () => 'Take the',
      visible: (state) => !state.flags.lampTaken,
      act(state) {
        state.flags.lampTaken = true;
        takeItem(state, 'lamp');
        say(state, 'Mira', 'The keeper\u2019s oil lamp, cold and empty. The barrel by the stairs should still hold fish oil.');
      },
    },
    {
      id: 'oilBarrel', x: 522, y: 516, r: 50, label: 'Oil barrel',
      verb: () => 'Fill the lamp',
      visible: () => true,
      act(state) {
        if (state.flags.lampFilled) {
          say(state, 'Mira', 'The barrel is nearly empty now. Just enough was left — the keeper always kept a little back.');
        } else if (hasItem(state, 'lamp')) {
          state.flags.lampFilled = true;
          say(state, 'Mira', 'Thick fish oil, glugging into the lamp until it brims. It smells of the sea and of work.');
        } else {
          say(state, 'Mira', 'The barrel sloshes with fish oil. I need something to carry it in — the keeper\u2019s lamp, on the table.');
        }
      },
    },
    {
      id: 'flintShelf', x: 926, y: 350, r: 46, label: 'Flint on the shelf',
      verb: () => 'Take the',
      visible: (state) => !state.flags.flintTaken,
      act(state) {
        state.flags.flintTaken = true;
        takeItem(state, 'flint');
        say(state, 'Mira', 'A flint, chipped to a sharp edge. The last keeper left it where a keeper\u2019s hand would find it.');
      },
    },
    {
      id: 'stairsDown', x: 1120, y: 516, r: 52, label: 'Stairs down',
      verb: () => 'Go down the',
      visible: () => true,
      act(state) {
        enterScene(state, 'harbor');
        say(state, 'Mira', 'Back to the harbor air. The fog is already gathering over the water.');
      },
    },
    {
      id: 'keeperLog', x: 160, y: 340, r: 44, label: 'Keeper\u2019s logbook',
      verb: () => 'Read the',
      visible: () => true,
      act(state) {
        say(state, 'Keeper\u2019s log', '\u201cDay 412: the lamp drinks a barrel a week. Day 413: if you are reading this, the light is yours now. Keep it.\u201d');
      },
    },
  ],
};

export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => h.visible(state));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// The cursor's verb line: what answers back when the mouse rests on a hotspot.
export function cursorLabel(state, hotspot) {
  if (!hotspot) return null;
  const verb = hotspot.verb(state);
  if (state.selected) {
    const item = ITEM_DEFS[state.selected];
    return `Use ${item.name} on the ${hotspot.label.toLowerCase()}`;
  }
  return `${verb} ${hotspot.label}`;
}

export function enterScene(state, scene) {
  state.scene = scene;
  state.hover = null;
  state.focusIndex = -1;
  state.mira.targetX = null;
  state.mira.walking = false;
  if (scene === 'beacon') {
    state.mira.x = 1060;
    state.mira.y = 560;
  } else {
    state.mira.x = 1010;
    state.mira.y = 560;
  }
}

export function resetGame(state) {
  const fresh = newGameState();
  Object.assign(state, fresh);
}

export { ITEM_DEFS };

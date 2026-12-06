// The game state and its puzzle: what the keeper knows, what the player
// carries, and what each hotspot answers. Elin remembers what you did —
// her lines change once the key is found, the chest is open, the lamp is lit.
import { HOTSPOTS } from './config.js';
import { playChime, playLampCatch, playThunk } from './audio.js';

export const ITEM_DEFS = {
  letter: {
    name: 'Folded letter',
    hint: 'Tomas\'s last letter — "read it when the storm comes."',
  },
  key: {
    name: 'Brass key',
    hint: 'Small, warm, and smelling faintly of pipe smoke.',
  },
  oil: {
    name: 'Oil can',
    hint: 'Heavy. Enough lamp oil for one long night.',
  },
};

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  WIN: 'win',
};

export function createWorld() {
  return {
    screen: SCREENS.TITLE,
    // Puzzle flags, in the order the story solves them.
    keyFound: false,
    chestOpen: false,
    lampLit: false,
    letterRead: false,
    // The inventory always holds two objects at the moments the screenshots show:
    // the letter, then the key, then the oil can takes the key's place.
    inventory: ['letter'],
    selected: null, // index into inventory, or null
    dialogue: 'Storm\'s been chewing the coast since dusk.',
    speaker: 'Elin',
    hover: null, // hotspot id under the cursor, or 'inventory-0' / 'inventory-1'
    moves: 0,
    wonAt: null,
  };
}

export const HOTSPOT_ORDER = ['portrait', 'chest', 'window', 'keeper'];

export const HOTSPOT_LABELS = {
  portrait: 'Portrait of Tomas',
  chest: 'Locked sea-chest',
  window: 'Rain-streaked window',
  keeper: 'Elin, the keeper',
};

function setDialogue(world, speaker, text) {
  world.speaker = speaker;
  world.dialogue = text;
}

function addItem(world, kind) {
  if (!world.inventory.includes(kind)) world.inventory.push(kind);
}

function removeItem(world, kind) {
  world.inventory = world.inventory.filter((item) => item !== kind);
  if (world.selected !== null && world.selected >= world.inventory.length) world.selected = null;
}

function examinePortrait(world) {
  if (!world.keyFound) {
    world.keyFound = true;
    addItem(world, 'key');
    playChime();
    setDialogue(
      world,
      'Elin',
      'Tomas, painted the year he sailed. He always hid the spare key where I\'d look last — behind his own smile. There it is.',
    );
  } else {
    setDialogue(
      world,
      'Elin',
      'He\'d laugh if he saw me now — sixty years keeping his light, and still losing his key.',
    );
  }
}

function examineChest(world) {
  if (world.chestOpen) {
    setDialogue(world, 'Elin', 'Empty now, save for the smell of tar and old voyages.');
    return;
  }
  if (world.selected !== null && world.inventory[world.selected] === 'key') {
    world.chestOpen = true;
    removeItem(world, 'key');
    addItem(world, 'oil');
    playThunk();
    playChime();
    setDialogue(
      world,
      'Elin',
      'Oil! Enough for the lamp, and then some. Tomas, you old smuggler — you kept it after all.',
    );
  } else if (world.selected !== null) {
    setDialogue(world, 'Elin', 'That won\'t open it. The chest only answers to Tomas\'s key.');
  } else {
    setDialogue(world, 'Elin', 'Locked fast. The key\'s gone walkabout again — Tomas would laugh.');
  }
}

function examineWindow(world) {
  if (world.lampLit) {
    setDialogue(world, 'Elin', 'The beam catches her sails — she\'s turning! The packet lives to see morning.');
    return;
  }
  if (world.selected !== null && world.inventory[world.selected] === 'oil') {
    world.lampLit = true;
    removeItem(world, 'oil');
    world.selected = null;
    playLampCatch();
    setDialogue(
      world,
      'Elin',
      'Burn, you stubborn thing. Burn for them. The lamp is lit — now watch the sea.',
    );
    world.screen = SCREENS.WIN;
    world.wonAt = Date.now();
    return;
  }
  if (world.selected !== null) {
    setDialogue(world, 'Elin', 'Not that. The window wants light, and light wants oil.');
    return;
  }
  if (world.chestOpen) {
    setDialogue(world, 'Elin', 'There she is — the packet, fighting the swell. She needs the light, and the lamp needs oil.');
  } else {
    setDialogue(world, 'Elin', 'A ship out there, beating against the storm. If the lamp stays dark tonight, she goes onto the rocks.');
  }
}

function examineKeeper(world) {
  if (world.lampLit) {
    setDialogue(world, 'Elin', 'Sixty years I\'ve kept this light. Tonight it kept someone else.');
  } else if (world.chestOpen) {
    setDialogue(world, 'Elin', 'Oil in hand, storm at the glass. Tomas used to say a keeper is just a sailor who stayed home.');
  } else if (world.keyFound) {
    setDialogue(world, 'Elin', 'The key\'s found. Now the chest — and then the lamp, before the packet loses the coast.');
  } else {
    setDialogue(world, 'Elin', 'Elin Marrow, keeper of this light for sixty years. The storm won\'t wait, and neither will that ship.');
  }
}

function readLetter(world) {
  world.letterRead = true;
  setDialogue(
    world,
    'Tomas (the letter)',
    '"If the lamp ever fails, the oil is in the chest. The key is behind my smile. — T."',
  );
}

const EXAMINERS = {
  portrait: examinePortrait,
  chest: examineChest,
  window: examineWindow,
  keeper: examineKeeper,
};

// A click on a hotspot: use the selected item on it, or just look at it.
export function activateHotspot(world, id) {
  if (world.screen !== SCREENS.PLAY) return;
  world.moves += 1;
  EXAMINERS[id](world);
}

// A click on an inventory slot: select the object, or read the letter.
export function activateInventory(world, index) {
  if (world.screen !== SCREENS.PLAY) return;
  const kind = world.inventory[index];
  if (!kind) return;
  world.moves += 1;
  if (kind === 'letter') {
    readLetter(world);
    world.selected = null;
    return;
  }
  world.selected = world.selected === index ? null : index;
}

export function startGame(world) {
  world.screen = SCREENS.PLAY;
  setDialogue(
    world,
    'Elin',
    'Storm\'s been chewing the coast since dusk. If the lamp stays dark tonight, the packet goes onto the rocks.',
  );
}

export function restartGame(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.screen = SCREENS.PLAY;
}

// The hotspot rectangle for an id, from the scene layout.
export function hotspotRect(id) {
  return HOTSPOTS[id];
}

// The label the cursor shows over a hotspot, changing with what you carry.
export function hotspotVerb(world, id) {
  if (id === 'portrait') return world.keyFound ? 'Look at the portrait' : 'Look behind the portrait';
  if (id === 'chest') {
    if (world.chestOpen) return 'Look inside the chest';
    if (world.selected !== null && world.inventory[world.selected] === 'key') return 'Unlock the sea-chest';
    return 'Try the sea-chest';
  }
  if (id === 'window') {
    if (world.lampLit) return 'Watch the ship';
    if (world.selected !== null && world.inventory[world.selected] === 'oil') return 'Fill and light the lamp';
    return 'Look out at the storm';
  }
  return 'Talk to Elin';
}

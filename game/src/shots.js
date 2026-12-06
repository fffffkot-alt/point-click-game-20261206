// The screenshot scenes behind ?shot=start|play|lamp|win. Each one reaches its
// frame by playing the real game forward — the same activateHotspot and
// activateInventory calls a mouse click makes — from a fresh world, so the frame
// is what a short game really looks like. Time is frozen, so the same shot
// always renders the same frame.
import { activateHotspot, activateInventory, SCREENS, startGame } from './world.js';

// Run the clicks a player would make to reach each scene.
function playTo(world, steps) {
  for (const step of steps) {
    if (step.hotspot) activateHotspot(world, step.hotspot);
    if (step.slot !== undefined) activateInventory(world, step.slot);
  }
}

export function stageShot(name, world) {
  startGame(world);
  if (name === 'play') {
    // Found the key behind the portrait: letter + brass key in the satchel,
    // and a line of dialogue about Tomas.
    playTo(world, [{ hotspot: 'portrait' }]);
    return { screen: SCREENS.PLAY, frozenTime: 4.2 };
  }
  if (name === 'lamp') {
    // Chest opened with the key, oil in hand, lamp lit: the beam reaches the ship.
    playTo(world, [
      { hotspot: 'portrait' },
      { slot: 1 },
      { hotspot: 'chest' },
      { slot: 1 },
      { hotspot: 'window' },
    ]);
    world.screen = SCREENS.PLAY;
    return { screen: SCREENS.PLAY, frozenTime: 6.8 };
  }
  if (name === 'win') {
    playTo(world, [
      { hotspot: 'portrait' },
      { slot: 1 },
      { hotspot: 'chest' },
      { slot: 1 },
      { hotspot: 'window' },
    ]);
    return { screen: SCREENS.WIN, frozenTime: 8.5 };
  }
  // start: the title over the painted parlour.
  world.screen = SCREENS.TITLE;
  return { screen: SCREENS.TITLE, frozenTime: 2.4 };
}

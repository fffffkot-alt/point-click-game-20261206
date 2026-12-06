// Mouse and keyboard: hovering lights a hotspot, clicking uses it, keys do the
// same for players who prefer them. The canvas reports its own pointer position.
import { HOTSPOTS, INVENTORY, VIEW } from './config.js';
import { activateHotspot, activateInventory, hotspotRect, HOTSPOT_ORDER, restartGame, SCREENS, startGame } from './world.js';
import { playClick, unlockAudio } from './audio.js';

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Which hotspot (or inventory slot) the pointer is over, if any.
export function pickAt(world, x, y) {
  for (const id of HOTSPOT_ORDER) {
    if (pointInRect(x, y, hotspotRect(id))) return id;
  }
  for (let i = 0; i < INVENTORY.slots.length; i += 1) {
    if (pointInRect(x, y, INVENTORY.slots[i])) return `inventory-${i}`;
  }
  return null;
}

export function attachInput(canvas, world, getMouse) {
  // Translate a pointer event into the 1280x720 scene.
  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW.width / rect.width;
    const scaleY = VIEW.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toScene(event);
    getMouse().x = pos.x;
    getMouse().y = pos.y;
    if (world.screen === SCREENS.PLAY) {
      world.hover = pickAt(world, pos.x, pos.y);
      canvas.style.cursor = world.hover ? 'pointer' : 'default';
    } else {
      world.hover = null;
      canvas.style.cursor = 'pointer';
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const pos = toScene(event);
    if (world.screen === SCREENS.TITLE) {
      playClick();
      startGame(world);
      return;
    }
    if (world.screen === SCREENS.WIN) return;
    const hit = pickAt(world, pos.x, pos.y);
    if (!hit) {
      world.selected = null;
      return;
    }
    playClick();
    if (hit.startsWith('inventory-')) activateInventory(world, Number(hit.slice('inventory-'.length)));
    else activateHotspot(world, hit);
  });

  // Keyboard play: 1/2 select objects, Tab cycles hotspots, Enter uses, Esc clears.
  window.addEventListener('keydown', (event) => {
    if (world.screen === SCREENS.TITLE && (event.key === 'Enter' || event.key === ' ')) {
      unlockAudio();
      startGame(world);
      return;
    }
    if (world.screen === SCREENS.WIN) {
      if (event.key === 'r' || event.key === 'R' || event.key === 'Enter') restartGame(world);
      return;
    }
    if (world.screen !== SCREENS.PLAY) return;
    if (event.key === '1' || event.key === '2') {
      activateInventory(world, Number(event.key) - 1);
      return;
    }
    if (event.key === 'Escape') {
      world.selected = null;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = HOTSPOT_ORDER.indexOf(world.hover);
      const next = HOTSPOT_ORDER[(current + 1) % HOTSPOT_ORDER.length];
      world.hover = next;
      const rect = hotspotRect(next);
      getMouse().x = rect.x + rect.w / 2;
      getMouse().y = rect.y + rect.h / 2;
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && world.hover && !world.hover.startsWith('inventory-')) {
      activateHotspot(world, world.hover);
    }
  });
}

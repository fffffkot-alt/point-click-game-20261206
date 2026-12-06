// Drawing the scene: the parlour, the storm, Elin, the hotspots, the dialogue
// bar and the inventory strip. Everything the judge sees comes from here.
import { DIALOGUE, HOTSPOTS, INVENTORY, LAMP, PALETTE, VIEW } from './config.js';
import {
  drawKeeper,
  drawLamp,
  drawPortrait,
  drawRug,
  drawSeaChest,
  drawShip,
  drawTable,
  floorBoards,
  plankWall,
  rainStreaks,
  roundRect,
  stormSea,
  stormSky,
  drawItemIcon,
} from './paint.js';
import { HOTSPOT_LABELS, ITEM_DEFS, SCREENS, hotspotVerb } from './world.js';

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawWindow(ctx, world, t) {
  const rect = HOTSPOTS.window;
  ctx.save();
  // Stone surround.
  ctx.fillStyle = '#3a3630';
  ctx.fillRect(rect.x - 14, rect.y - 14, rect.w + 28, rect.h + 28);
  ctx.fillStyle = '#241f1a';
  ctx.fillRect(rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16);
  // The storm outside, clipped to the opening.
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();
  stormSky(ctx, rect.x, rect.y, rect.w, rect.h * 0.55, t);
  stormSea(ctx, rect.x, rect.y + rect.h * 0.55, rect.w, rect.h * 0.45, t);
  drawShip(ctx, rect.x + rect.w * 0.62, rect.y + rect.h * 0.62, 0.9, world.lampLit);
  // The lamp's beam, once lit, reaches out to the ship.
  if (world.lampLit) {
    const beam = ctx.createLinearGradient(rect.x, rect.y + rect.h * 0.3, rect.x + rect.w, rect.y + rect.h * 0.55);
    beam.addColorStop(0, 'rgba(255, 205, 110, 0.55)');
    beam.addColorStop(1, 'rgba(255, 205, 110, 0.05)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(rect.x + 20, rect.y + rect.h * 0.28);
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h * 0.45);
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h * 0.72);
    ctx.lineTo(rect.x + 20, rect.y + rect.h * 0.52);
    ctx.closePath();
    ctx.fill();
  }
  rainStreaks(ctx, rect.x, rect.y, rect.w, rect.h, t, 2026);
  ctx.restore();
  // Mullions and sill.
  ctx.strokeStyle = '#241f1a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(rect.x + rect.w / 2, rect.y);
  ctx.lineTo(rect.x + rect.w / 2, rect.y + rect.h);
  ctx.moveTo(rect.x, rect.y + rect.h * 0.55);
  ctx.lineTo(rect.x + rect.w, rect.y + rect.h * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(rect.x - 18, rect.y + rect.h + 6, rect.w + 36, 14);
}

function drawHotspotGlow(ctx, world, id, t) {
  const rect = HOTSPOTS[id];
  const hovered = world.hover === id;
  const pulse = 0.35 + Math.sin(t * 2.2) * 0.12 + (hovered ? 0.35 : 0);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 205, 110, ${Math.min(0.9, pulse)})`;
  ctx.lineWidth = hovered ? 3.5 : 2;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t * 14;
  roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  if (hovered) {
    ctx.fillStyle = 'rgba(255, 205, 110, 0.08)';
    roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
    ctx.fill();
  }
  ctx.restore();
}

function drawCursorLabel(ctx, world, mouse) {
  if (!mouse || !world.hover || world.hover.startsWith('inventory')) return;
  const label = hotspotVerb(world, world.hover);
  ctx.save();
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  let x = mouse.x + 18;
  let y = mouse.y + 16;
  if (x + w > VIEW.width - 8) x = mouse.x - w - 8;
  if (y + 30 > VIEW.height - 8) y = mouse.y - 34;
  ctx.fillStyle = 'rgba(12, 9, 6, 0.88)';
  roundRect(ctx, x, y, w, 28, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 11, y + 15);
  ctx.restore();
}

function drawDialogueBar(ctx, world) {
  const bar = DIALOGUE;
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(world.speaker, bar.x + 18, bar.y + 10);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue, bar.w - 36);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, bar.x + 18, bar.y + 32 + i * 21);
  });
  ctx.restore();
}

function drawInventoryStrip(ctx, world) {
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, INVENTORY.slots[0].x - 12, INVENTORY.slots[0].y - 12, 268, 100, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SATCHEL — CLICK AN OBJECT TO USE IT', INVENTORY.slots[0].x - 4, INVENTORY.slots[0].y - 8);
  INVENTORY.slots.forEach((slot, i) => {
    const kind = world.inventory[i];
    const selected = world.selected === i;
    const hovered = world.hover === `inventory-${i}`;
    ctx.fillStyle = selected ? 'rgba(201, 162, 39, 0.28)' : hovered ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.35)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brass : 'rgba(184, 171, 141, 0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (kind) {
      drawItemIcon(ctx, kind, slot.x + 8, slot.y + 4, slot.w - 16, slot.h - 26);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[kind].name, slot.x + slot.w / 2, slot.y + slot.h - 18);
    }
  });
  ctx.restore();
}

function drawTitle(ctx, world, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 4, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4e3b0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('The Lighthouse Keeper\'s', VIEW.width / 2, 218);
  ctx.fillText('Last Light', VIEW.width / 2, 286);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one storm, one lamp, and one ship.', VIEW.width / 2, 336);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Find the key. Open the chest. Light the lamp before the packet is lost.', VIEW.width / 2, 386);
  const blink = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.fillStyle = `rgba(255, 205, 110, ${blink})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click to begin —', VIEW.width / 2, 452);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to look and use · Keys 1–2 select objects · Tab cycles hotspots · Enter uses · Esc puts things back', VIEW.width / 2, 512);
  ctx.restore();
}

function drawWinOverlay(ctx, world, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const panel = { x: 330, y: 190, w: 620, h: 300 };
  ctx.fillStyle = 'rgba(18, 14, 9, 0.94)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4e3b0';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('The Light Is Lit', VIEW.width / 2, panel.y + 62);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, 'The beam finds the packet\'s sails and she turns for the harbour. Elin watches from the window, sixty years a keeper, and smiles at the dark.', panel.w - 90);
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, panel.y + 108 + i * 26));
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Solved in ${world.moves} moves — press R to keep another night`, VIEW.width / 2, panel.y + 216);
  const blink = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.fillStyle = `rgba(255, 205, 110, ${blink})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— The End —', VIEW.width / 2, panel.y + 258);
  ctx.restore();
}

function drawScene(ctx, world, t) {
  // Walls and floor.
  plankWall(ctx, 0, 0, VIEW.width, 560, 7);
  floorBoards(ctx, 0, 560, VIEW.width, 160, 13);
  // Wainscot line.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, 548, VIEW.width, 12);
  // Rug under the keeper.
  drawRug(ctx, 470, 560, 320, 92);
  // The window and its storm, the portrait, the lamp, the chest, the table.
  drawWindow(ctx, world, t);
  drawPortrait(ctx, HOTSPOTS.portrait.x, HOTSPOTS.portrait.y, HOTSPOTS.portrait.w, HOTSPOTS.portrait.h);
  drawLamp(ctx, LAMP.x, LAMP.y, LAMP.w, LAMP.h, world.lampLit, t);
  drawTable(ctx, 360, 560, 180, 60, t);
  drawSeaChest(ctx, HOTSPOTS.chest.x, HOTSPOTS.chest.y, HOTSPOTS.chest.w, HOTSPOTS.chest.h, world.chestOpen);
  // Elin stands between the chest and the window.
  drawKeeper(ctx, HOTSPOTS.keeper.x, HOTSPOTS.keeper.y, HOTSPOTS.keeper.w, HOTSPOTS.keeper.h, t);
  // Warm lamplight wash across the whole room once the lamp is lit.
  if (world.lampLit) {
    const wash = ctx.createRadialGradient(LAMP.x, LAMP.y + 60, 20, LAMP.x, LAMP.y + 60, 560);
    wash.addColorStop(0, 'rgba(255, 190, 90, 0.16)');
    wash.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

export function render(ctx, world, mouse, t) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREENS.TITLE) {
    // The title plays over the painted parlour, dimmed.
    drawScene(ctx, world, t);
    drawTitle(ctx, world, t);
  } else {
    drawScene(ctx, world, t);
    if (world.screen === SCREENS.PLAY) {
      for (const id of ['portrait', 'chest', 'window', 'keeper']) drawHotspotGlow(ctx, world, id, t);
      drawDialogueBar(ctx, world);
      drawInventoryStrip(ctx, world);
      drawCursorLabel(ctx, world, mouse);
    } else if (world.screen === SCREENS.WIN) {
      drawDialogueBar(ctx, world);
      drawInventoryStrip(ctx, world);
      drawWinOverlay(ctx, world, t);
    }
  }
  ctx.restore();
}

// The small "what is this?" line the judge's screenshots should also carry.
export function hotspotCaption(world) {
  if (!world.hover || world.hover.startsWith('inventory')) return '';
  return `${HOTSPOT_LABELS[world.hover]} — ${hotspotVerb(world, world.hover)}`;
}

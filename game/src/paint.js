// Procedural painting: every picture in the game is drawn here with canvas
// gradients, shapes and seeded texture — no image files are loaded.
import { PALETTE, mulberry32 } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankWall(ctx, x, y, w, h, seed) {
  const rng = mulberry32(seed);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, PALETTE.wallLight);
  grad.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const plankH = 46;
  for (let row = y; row < y + h; row += plankH) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, row);
    ctx.lineTo(x + w, row);
    ctx.stroke();
    // Grain: a few faint wavy lines per plank.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 3; g += 1) {
      const gy = row + 8 + rng() * (plankH - 16);
      ctx.beginPath();
      ctx.moveTo(x, gy);
      for (let px = x; px <= x + w; px += 64) ctx.lineTo(px, gy + Math.sin(px * 0.01 + g) * 2);
      ctx.stroke();
    }
    // Knots.
    if (rng() > 0.55) {
      const kx = x + 40 + rng() * (w - 80);
      const ky = row + plankH / 2;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function floorBoards(ctx, x, y, w, h, seed) {
  const rng = mulberry32(seed);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, PALETTE.floorLight);
  grad.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const plankW = 92;
  for (let col = x; col < x + w; col += plankW) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(col, y);
    ctx.lineTo(col, y + h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(col + 4, y);
    ctx.lineTo(col + 4, y + h);
    ctx.stroke();
    if (rng() > 0.6) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(col + plankW / 2, y + 20 + rng() * (h - 40), 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function stormSky(ctx, x, y, w, h, t) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#0e1620');
  grad.addColorStop(0.55, PALETTE.stormSky);
  grad.addColorStop(1, '#31424f');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // Lightning flash, far off: a brief pale wash on a slow cycle.
  const cycle = (t % 9) / 9;
  if (cycle > 0.82 && cycle < 0.9) {
    ctx.fillStyle = `rgba(210, 225, 255, ${(0.9 - cycle) * 1.6})`;
    ctx.fillRect(x, y, w, h);
  }
  // Cloud bellies.
  const rng = mulberry32(77);
  ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
  for (let i = 0; i < 7; i += 1) {
    const cx = x + rng() * w;
    const cy = y + rng() * h * 0.45;
    const rx = 60 + rng() * 110;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, 22 + rng() * 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function stormSea(ctx, x, y, w, h, t) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, PALETTE.seaLight);
  grad.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  const rng = mulberry32(41);
  ctx.strokeStyle = 'rgba(190, 220, 235, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const wy = y + 8 + rng() * (h - 16);
    const phase = rng() * Math.PI * 2;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 18) {
      const yy = wy + Math.sin(px * 0.03 + phase + t * 1.4) * 4;
      if (px === x) ctx.moveTo(px, yy);
      else ctx.lineTo(px, yy);
    }
    ctx.stroke();
  }
}

function drawShip(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#0a0f14';
  // Hull.
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  // Masts and sails, torn by the wind.
  ctx.strokeStyle = '#0a0f14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -52);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, -44);
  ctx.stroke();
  ctx.fillStyle = lit ? '#f4e3b0' : '#c8b898';
  ctx.beginPath();
  ctx.moveTo(-24, -50);
  ctx.lineTo(6, -38);
  ctx.lineTo(-24, -24);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -42);
  ctx.lineTo(44, -32);
  ctx.lineTo(18, -20);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function rainStreaks(ctx, x, y, w, h, t, seed) {
  const rng = mulberry32(seed);
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 46; i += 1) {
    const rx = x + rng() * w;
    const ry = y + rng() * h;
    const speed = 260 + rng() * 160;
    const fall = (ry + t * speed) % h;
    const len = 14 + rng() * 18;
    ctx.beginPath();
    ctx.moveTo(rx, y + fall);
    ctx.lineTo(rx - 4, y + fall + len);
    ctx.stroke();
  }
}

// The portrait of Tomas: a small oil painting of a bearded sailor.
function drawPortrait(ctx, x, y, w, h) {
  ctx.save();
  // Gilt frame.
  const frame = ctx.createLinearGradient(x, y, x + w, y + h);
  frame.addColorStop(0, '#8a6d1a');
  frame.addColorStop(0.5, '#d9b64a');
  frame.addColorStop(1, '#6b5212');
  ctx.fillStyle = frame;
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#1a2b3a';
  ctx.fillRect(x, y, w, h);
  // Head and shoulders.
  const cx = x + w / 2;
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.42, w * 0.2, h * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c99b6d';
  ctx.beginPath();
  ctx.ellipse(cx, y + h * 0.4, w * 0.13, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#6b6b66';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.1, y + h * 0.44);
  ctx.quadraticCurveTo(cx, y + h * 0.62, cx + w * 0.1, y + h * 0.44);
  ctx.quadraticCurveTo(cx + w * 0.07, y + h * 0.56, cx, y + h * 0.58);
  ctx.quadraticCurveTo(cx - w * 0.07, y + h * 0.56, cx - w * 0.1, y + h * 0.44);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.arc(cx - w * 0.05, y + h * 0.38, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.05, y + h * 0.38, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Coat and collar.
  ctx.fillStyle = '#24344a';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.32, y + h);
  ctx.quadraticCurveTo(cx - w * 0.3, y + h * 0.62, cx, y + h * 0.6);
  ctx.quadraticCurveTo(cx + w * 0.3, y + h * 0.62, cx + w * 0.32, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.08, y + h * 0.62);
  ctx.lineTo(cx, y + h * 0.72);
  ctx.lineTo(cx + w * 0.08, y + h * 0.62);
  ctx.closePath();
  ctx.fill();
  // Craquelure: faint age cracks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  const rng = mulberry32(9);
  for (let i = 0; i < 8; i += 1) {
    const sx = x + rng() * w;
    const sy = y + rng() * h;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (rng() - 0.5) * 30, sy + (rng() - 0.5) * 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeaChest(ctx, x, y, w, h, open) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#6b4c2a');
  grad.addColorStop(1, '#3d2c18');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  // Iron bands.
  ctx.fillStyle = '#22201e';
  ctx.fillRect(x + 18, y, 12, h);
  ctx.fillRect(x + w - 30, y, 12, h);
  ctx.fillRect(x, y + h * 0.42, w, 10);
  // Lid line and, when open, the lid swung back and the oil inside.
  if (open) {
    // The open lid: a panel tilted back behind the chest.
    ctx.fillStyle = '#54391f';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 4);
    ctx.lineTo(x + w - 8, y + 4);
    ctx.lineTo(x + w - 22, y - 52);
    ctx.lineTo(x + 22, y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // The dark interior.
    ctx.fillStyle = '#0c0906';
    roundRect(ctx, x + 10, y + 6, w - 20, h * 0.5, 6);
    ctx.fill();
    // The oil can, nestled in straw.
    ctx.fillStyle = '#7a5a22';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.32, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.32, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d1a';
    ctx.fillRect(x + w / 2 - 4, y + h * 0.32 - 22, 8, 14);
  } else {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.3);
    ctx.lineTo(x + w, y + h * 0.3);
    ctx.stroke();
  }
  // Lock plate: on the lid seam when shut, low on the front face once open.
  const plateY = open ? y + h * 0.62 : y + h * 0.28;
  ctx.fillStyle = open ? '#8a6d1a' : '#3a342c';
  roundRect(ctx, x + w / 2 - 16, plateY, 32, 40, 5);
  ctx.fill();
  ctx.fillStyle = '#0c0906';
  ctx.beginPath();
  ctx.arc(x + w / 2, plateY + 18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + w / 2 - 2, plateY + 20, 4, 12);
  ctx.restore();
}

function drawLamp(ctx, x, y, w, h, lit, t) {
  ctx.save();
  // Chain.
  ctx.strokeStyle = '#1c1a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 34);
  ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  if (lit) {
    const flicker = 0.85 + Math.sin(t * 7) * 0.06 + Math.sin(t * 13.7) * 0.05;
    const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.55, 6, x + w / 2, y + h * 0.55, 190 * flicker);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(0.5, 'rgba(255, 170, 60, 0.18)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, y - 160, w + 380, h + 340);
  }
  // Body.
  const brass = ctx.createLinearGradient(x, y, x + w, y + h);
  brass.addColorStop(0, '#d9b64a');
  brass.addColorStop(1, '#8a6d1a');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + w - 6, y);
  ctx.lineTo(x + w - 2, y + 14);
  ctx.lineTo(x + 2, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : 'rgba(200, 215, 230, 0.35)';
  roundRect(ctx, x + 4, y + 16, w - 8, h * 0.55, 6);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.42, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.42, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h * 0.72);
  ctx.lineTo(x + w - 2, y + h * 0.72);
  ctx.lineTo(x + w / 2 + 8, y + h);
  ctx.lineTo(x + w / 2 - 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Elin, the keeper: grey bun, oilskin coat, lantern jaw, standing with her hands
// clasped — readable by silhouette against the wall.
function drawKeeper(ctx, x, y, w, h, t) {
  ctx.save();
  const sway = Math.sin(t * 0.8) * 2;
  ctx.translate(x + sway, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 6, w * 0.42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat: long oilskin, dark mustard.
  const coat = ctx.createLinearGradient(0, 0, w, 0);
  coat.addColorStop(0, '#6b5a1e');
  coat.addColorStop(0.5, '#8a7426');
  coat.addColorStop(1, '#5a4a18');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h * 0.3);
  ctx.quadraticCurveTo(w * 0.2, h * 0.6, w * 0.14, h - 14);
  ctx.lineTo(w * 0.86, h - 14);
  ctx.quadraticCurveTo(w * 0.8, h * 0.6, w * 0.72, h * 0.3);
  ctx.closePath();
  ctx.fill();
  // Coat hem and buttons.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h - 22);
  ctx.lineTo(w * 0.84, h - 22);
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(w / 2, h * (0.38 + i * 0.12), 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shawl over the shoulders.
  ctx.fillStyle = '#4a2f28';
  ctx.beginPath();
  ctx.moveTo(w * 0.26, h * 0.32);
  ctx.quadraticCurveTo(w * 0.5, h * 0.18, w * 0.74, h * 0.32);
  ctx.quadraticCurveTo(w * 0.5, h * 0.44, w * 0.26, h * 0.32);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.16, w * 0.13, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grey bun and hair.
  ctx.fillStyle = '#b8b8b0';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.075, w * 0.12, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.02, w * 0.055, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, lined and tired.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(w / 2 - w * 0.05, h * 0.15, 2.2, 0, Math.PI * 2);
  ctx.arc(w / 2 + w * 0.05, h * 0.15, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Clasped hands: one rounded shape with a finger line down the middle.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.52, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 70, 40, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.52 - 9);
  ctx.lineTo(w / 2, h * 0.52 + 9);
  ctx.stroke();
  ctx.restore();
}

function drawRug(ctx, x, y, w, h) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#5a2a24');
  grad.addColorStop(1, '#3a1a16');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 12, h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 4, h / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTable(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.fillStyle = '#3d2c18';
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = '#2a1e10';
  ctx.fillRect(x + 10, y + 14, 10, h - 14);
  ctx.fillRect(x + w - 20, y + 14, 10, h - 14);
  // A candle, burning low.
  const cx = x + w * 0.3;
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(cx - 5, y - 26, 10, 26);
  const flicker = 0.8 + Math.sin(t * 9) * 0.12 + Math.sin(t * 17.3) * 0.08;
  const glow = ctx.createRadialGradient(cx, y - 34, 2, cx, y - 34, 46 * flicker);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.5)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 46, y - 80, 92, 92);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.ellipse(cx, y - 34, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // A chipped mug, with its handle.
  ctx.fillStyle = '#5a6b7a';
  roundRect(ctx, x + w * 0.62, y - 22, 30, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#5a6b7a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + w * 0.62 + 32, y - 11, 7, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

// Inventory icons, drawn small and legible.
export function drawItemIcon(ctx, kind, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'letter') {
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(8, 12, w - 16, h - 24);
    ctx.strokeStyle = '#8a6d4a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 12, w - 16, h - 24);
    ctx.strokeStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.moveTo(12, 22);
    ctx.lineTo(w - 12, 22);
    ctx.moveTo(12, 30);
    ctx.lineTo(w - 26, 30);
    ctx.moveTo(12, 38);
    ctx.lineTo(w - 16, 38);
    ctx.stroke();
    ctx.fillStyle = '#8a2f26';
    ctx.beginPath();
    ctx.arc(w / 2, h - 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ddc8';
    ctx.font = 'bold 9px serif';
    ctx.textAlign = 'center';
    ctx.fillText('T', w / 2, h - 11);
  } else if (kind === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w * 0.32, h * 0.5, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.32 + 10, h * 0.5);
    ctx.lineTo(w - 10, h * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w - 22, h * 0.5);
    ctx.lineTo(w - 22, h * 0.5 + 12);
    ctx.moveTo(w - 12, h * 0.5);
    ctx.lineTo(w - 12, h * 0.5 + 12);
    ctx.stroke();
  } else if (kind === 'oil') {
    ctx.fillStyle = '#7a5a22';
    roundRect(ctx, 14, 14, w - 28, h - 26, 6);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(w / 2 - 6, 4, 12, 12);
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 13px serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', w / 2, h / 2 + 12);
  }
  ctx.restore();
}

export { plankWall, floorBoards, stormSky, stormSea, drawShip, rainStreaks, drawPortrait, drawSeaChest, drawLamp, drawKeeper, drawRug, drawTable };

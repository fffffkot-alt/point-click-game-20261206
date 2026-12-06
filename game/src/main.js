// Bootstrap and the game loop: fit the 1280x720 canvas to the window, run the
// painted scene at requestAnimationFrame, and honour ?shot= for screenshots.
import { VIEW } from './config.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const mouse = { x: VIEW.width / 2, y: VIEW.height / 2 };

canvas.width = VIEW.width;
canvas.height = VIEW.height;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

attachInput(canvas, world, () => mouse);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let frozenTime = null;
if (shotName) {
  const staged = stageShot(shotName, world);
  frozenTime = staged.frozenTime;
  // The play shot should show the cursor's answer on the window hotspot.
  if (shotName === 'play') {
    world.hover = 'window';
    mouse.x = 990;
    mouse.y = 260;
  }
  if (shotName === 'lamp') {
    world.hover = 'window';
    mouse.x = 990;
    mouse.y = 260;
  }
}

let lastSpoken = '';
function announce() {
  const line = `${world.speaker}: ${world.dialogue}`;
  if (line !== lastSpoken) {
    lastSpoken = line;
    status.textContent = line;
  }
}

const startedAt = performance.now();
function frame(now) {
  const t = frozenTime !== null ? frozenTime : (now - startedAt) / 1000;
  render(ctx, world, mouse, t);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

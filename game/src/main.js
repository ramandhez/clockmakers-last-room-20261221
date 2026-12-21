import { createState, stageHint } from './state.js';
import { drawRoom } from './render-room.js';
import { drawUI } from './render-ui.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
if (!canvas) {
  throw new Error('Canvas element #game not found');
}
const ctx = canvas.getContext('2d');

let state = createState();
const urlParams = new URLSearchParams(window.location.search);
const shot = urlParams.get('shot');
if (shot) {
  applyShot(state, shot);
  state.startedAt = Date.now() - 30000;
}

const hooks = {
  restart: () => {
    state = createState();
    if (shot) {
      applyShot(state, shot);
      state.startedAt = Date.now() - 30000;
    }
  },
  sfx: (name) => sfx(name),
  hint: () => {
    state.message = stageHint(state);
  }
};

attachInput(canvas, state, hooks);

function loop(timestamp) {
  const t = timestamp || performance.now();
  ctx.clearRect(0, 0, 1280, 720);
  drawRoom(ctx, state, t);
  drawUI(ctx, state, t);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

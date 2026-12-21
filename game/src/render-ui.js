import { W, H, PALETTE } from './config.js';
import { stageObjective } from './state.js';

export const UI_RECTS = {
  begin: { x: 540, y: 460, w: 200, h: 50 },
  hint: { x: 1040, y: 15, w: 100, h: 35 },
  restart: { x: 1150, y: 15, w: 110, h: 35 },
};

export function panelRects(state) {
  const rects = [];
  if (!state.panel) return rects;

  if (state.panel === 'note') {
    rects.push({ id: 'panel-close', x: 840, y: 170, w: 40, h: 40, label: 'X' });
  } else if (state.panel === 'safe') {
    rects.push({ id: 'panel-close', x: 870, y: 150, w: 40, h: 40, label: 'X' });
    // Dials: 3 wheels at x: 440, 580, 720, y: 280, w: 120, h: 80
    rects.push({ id: 'dial0', x: 440, y: 280, w: 100, h: 80, label: state.dialValues[0] });
    rects.push({ id: 'dial1', x: 580, y: 280, w: 100, h: 80, label: state.dialValues[1] });
    rects.push({ id: 'dial2', x: 720, y: 280, w: 100, h: 80, label: state.dialValues[2] });
    // Open button
    rects.push({ id: 'safe-open', x: 540, y: 440, w: 200, h: 50, label: 'UNLOCK SAFE' });
  } else if (state.panel === 'keypad') {
    rects.push({ id: 'panel-close', x: 790, y: 140, w: 40, h: 40, label: 'X' });
    // Keypad buttons: 3x4 grid starting around x: 500, y: 260
    const keys = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['C', '0', 'ENTER']
    ];
    let startY = 260;
    for (let r = 0; r < 4; r++) {
      let startX = 510;
      for (let c = 0; c < 3; c++) {
        const val = keys[r][c];
        let w = 70;
        let h = 50;
        if (val === 'ENTER') w = 150;
        rects.push({ id: `keypad-${val.toLowerCase()}`, x: startX, y: startY, w, h, label: val });
        startX += w + 10;
      }
      startY += 60;
    }
  }
  return rects;
}

export function drawUI(ctx, state, t) {
  // 1. Top Bar (y 0..60)
  ctx.fillStyle = '#0f141c';
  ctx.fillRect(0, 0, W, 60);
  ctx.strokeStyle = '#30363d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.lineTo(W, 60);
  ctx.stroke();

  // Title in top bar
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("THE CLOCKMAKER'S LAST ROOM", 20, 30);

  // Objective
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(stageObjective(state), 320, 30);

  // Timer & Moves
  let elapsedMs = state.escaped ? state.winTimeMs : (Date.now() - state.startedAt);
  if (state.showTitle) elapsedMs = 0;
  const totalSec = Math.floor(elapsedMs / 1000);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');

  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`TIME ${mm}:${ss} | MOVES: ${state.moves}`, 1020, 30);

  // HINT Button
  ctx.fillStyle = '#21262d';
  ctx.strokeStyle = '#30363d';
  ctx.fillRect(UI_RECTS.hint.x, UI_RECTS.hint.y, UI_RECTS.hint.w, UI_RECTS.hint.h);
  ctx.strokeRect(UI_RECTS.hint.x, UI_RECTS.hint.y, UI_RECTS.hint.w, UI_RECTS.hint.h);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText("HINT", UI_RECTS.hint.x + UI_RECTS.hint.w / 2, UI_RECTS.hint.y + UI_RECTS.hint.h / 2);

  // RESTART Button
  ctx.fillStyle = '#21262d';
  ctx.strokeStyle = '#30363d';
  ctx.fillRect(UI_RECTS.restart.x, UI_RECTS.restart.y, UI_RECTS.restart.w, UI_RECTS.restart.h);
  ctx.strokeRect(UI_RECTS.restart.x, UI_RECTS.restart.y, UI_RECTS.restart.w, UI_RECTS.restart.h);
  ctx.fillStyle = PALETTE.red;
  ctx.fillText("RESTART", UI_RECTS.restart.x + UI_RECTS.restart.w / 2, UI_RECTS.restart.y + UI_RECTS.restart.h / 2);

  // 2. Message Toast above inventory (y 585..635)
  if (state.message) {
    ctx.fillStyle = 'rgba(13, 17, 23, 0.92)';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1;
    ctx.fillRect(240, 588, 800, 42);
    ctx.strokeRect(240, 588, 800, 42);

    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, 640, 609);
  }

  // 3. Bottom Inventory Bar (y 640..720)
  ctx.fillStyle = '#161b22';
  ctx.fillRect(0, 640, W, 80);
  ctx.strokeStyle = '#30363d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(W, 640);
  ctx.stroke();

  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("INVENTORY", 25, 680);

  // 6 Inventory Slots
  const startX = 140;
  for (let i = 0; i < 6; i++) {
    const sx = startX + i * 110;
    const sy = 648;
    const sw = 96;
    const sh = 64;

    ctx.fillStyle = '#0d1117';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 1.5;
    // Dashed empty or solid slot
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeRect(sx, sy, sw, sh);

    const item = state.inventory[i];
    if (item) {
      // Draw item icon / text
      ctx.fillStyle = PALETTE.brass;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, sx + sw / 2, sy + sh / 2);
    } else {
      ctx.fillStyle = '#21262d';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Slot ${i + 1}`, sx + sw / 2, sy + sh / 2);
    }
  }

  // 4. Modals / Panels
  if (state.panel) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, W, H);

    if (state.panel === 'note') {
      // Torn paper note
      ctx.fillStyle = '#fdfbf7';
      ctx.strokeStyle = '#d4c5b9';
      ctx.lineWidth = 3;
      ctx.fillRect(390, 160, 500, 380);
      ctx.strokeRect(390, 160, 500, 380);

      ctx.fillStyle = '#222';
      ctx.font = 'bold 22px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText("THE CLOCKMAKER'S DIAL CLUE", 640, 190);

      ctx.font = '18px monospace';
      ctx.fillText("Combination for the Wall Safe:", 640, 250);

      ctx.fillStyle = '#8b0000';
      ctx.font = 'bold 28px monospace';
      ctx.fillText("MOON - STAR - SUN", 640, 310);

      ctx.fillStyle = '#555';
      ctx.font = 'italic 16px sans-serif';
      ctx.fillText("\"Align the three celestial symbols as the night dictates.\"", 640, 380);

      // Close button
      drawCloseButton(ctx, 840, 170, 40, 40);
    } else if (state.panel === 'safe') {
      // Wall safe panel
      ctx.fillStyle = PALETTE.panelBg;
      ctx.strokeStyle = PALETTE.panelBorder;
      ctx.lineWidth = 2;
      ctx.fillRect(360, 140, 560, 400);
      ctx.strokeRect(360, 140, 560, 400);

      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText("WALL SAFE COMBINATION", 640, 170);

      ctx.fillStyle = PALETTE.muted;
      ctx.font = '14px sans-serif';
      ctx.fillText("Click each dial to cycle symbols (MOON, STAR, SUN, KEY)", 640, 215);

      // Draw 3 dials
      const rcts = panelRects(state);
      for (const r of rcts) {
        if (r.id.startsWith('dial')) {
          ctx.fillStyle = '#21262d';
          ctx.strokeStyle = PALETTE.brass;
          ctx.lineWidth = 2;
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeRect(r.x, r.y, r.w, r.h);

          ctx.fillStyle = PALETTE.brass;
          ctx.font = 'bold 20px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(r.label, r.x + r.w / 2, r.y + r.h / 2);
        } else if (r.id === 'safe-open') {
          ctx.fillStyle = '#238636';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(r.label, r.x + r.w / 2, r.y + r.h / 2);
        }
      }

      drawCloseButton(ctx, 870, 150, 40, 40);
    } else if (state.panel === 'keypad') {
      // Keypad panel
      ctx.fillStyle = PALETTE.panelBg;
      ctx.strokeStyle = PALETTE.panelBorder;
      ctx.lineWidth = 2;
      ctx.fillRect(440, 120, 400, 480);
      ctx.strokeRect(440, 120, 400, 480);

      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText("DOOR DIGITAL KEYPAD", 640, 145);

      // Display screen
      ctx.fillStyle = '#090d13';
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.fillRect(490, 190, 300, 50);
      ctx.strokeRect(490, 190, 300, 50);

      ctx.fillStyle = PALETTE.green;
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.keypadEntry || '---', 640, 215);

      // Buttons
      const rcts = panelRects(state);
      for (const r of rcts) {
        if (r.id.startsWith('keypad-')) {
          ctx.fillStyle = '#21262d';
          ctx.strokeStyle = '#30363d';
          ctx.lineWidth = 1.5;
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeRect(r.x, r.y, r.w, r.h);

          ctx.fillStyle = PALETTE.text;
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(r.label, r.x + r.w / 2, r.y + r.h / 2);
        }
      }

      drawCloseButton(ctx, 790, 140, 40, 40);
    }
  }

  // 5. Escaped Overlay
  if (state.escaped) {
    ctx.fillStyle = 'rgba(13, 17, 23, 0.92)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = PALETTE.green;
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("YOU ESCAPED!", W / 2, H / 2 - 60);

    const totalSec = Math.floor(state.winTimeMs / 1000);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');

    ctx.fillStyle = PALETTE.text;
    ctx.font = '22px sans-serif';
    ctx.fillText(`Time: ${mm}:${ss}  |  Total Moves: ${state.moves}`, W / 2, H / 2 + 10);

    ctx.fillStyle = PALETTE.muted;
    ctx.font = '16px sans-serif';
    ctx.fillText("Click anywhere or press R to play again", W / 2, H / 2 + 70);
  }

  // 6. Title Screen Overlay
  if (state.showTitle) {
    ctx.fillStyle = 'rgba(13, 17, 23, 0.96)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("THE CLOCKMAKER'S LAST ROOM", W / 2, H / 2 - 90);

    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px sans-serif';
    ctx.fillText("Trapped in the workshop of a master horologist. Three locks bar the door.", W / 2, H / 2 - 30);

    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px sans-serif';
    ctx.fillText("Mouse to investigate & interact • Keyboard for keypad • H for hint • R to restart", W / 2, H / 2 + 20);

    // Begin Button
    ctx.fillStyle = '#238636';
    ctx.strokeStyle = '#2ea043';
    ctx.lineWidth = 2;
    ctx.fillRect(UI_RECTS.begin.x, UI_RECTS.begin.y, UI_RECTS.begin.w, UI_RECTS.begin.h);
    ctx.strokeRect(UI_RECTS.begin.x, UI_RECTS.begin.y, UI_RECTS.begin.w, UI_RECTS.begin.h);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText("BEGIN ESCAPE", UI_RECTS.begin.x + UI_RECTS.begin.w / 2, UI_RECTS.begin.y + UI_RECTS.begin.h / 2);
  }
}

function drawCloseButton(ctx, x, y, w, h) {
  ctx.fillStyle = '#da3633';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#f85149';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('X', x + w / 2, y + h / 2);
}

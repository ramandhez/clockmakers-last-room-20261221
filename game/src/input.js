import { HOTSPOTS, W, H } from './config.js';
import { applyAction, cycleDial, checkSafe, inputKeypadDigit, clearKeypad, submitKeypad, stageHint } from './state.js';
import { UI_RECTS, panelRects } from './render-ui.js';

export function attachInput(canvas, state, hooks) {
  const playSfx = (name) => {
    if (hooks && hooks.sfx) hooks.sfx(name);
  };

  const getCanvasCoords = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = getCanvasCoords(e);
    if (state.showTitle || state.escaped) {
      state.hover = null;
      return;
    }

    if (state.panel) {
      // Check panel rects for hover if needed
      state.hover = null;
      return;
    }

    // Check UI rects
    if (
      (x >= UI_RECTS.hint.x && x <= UI_RECTS.hint.x + UI_RECTS.hint.w && y >= UI_RECTS.hint.y && y <= UI_RECTS.hint.y + UI_RECTS.hint.h) ||
      (x >= UI_RECTS.restart.x && x <= UI_RECTS.restart.x + UI_RECTS.restart.w && y >= UI_RECTS.restart.y && y <= UI_RECTS.restart.y + UI_RECTS.restart.h)
    ) {
      state.hover = 'ui';
      return;
    }

    // Check Hotspots
    let found = null;
    for (const hs of HOTSPOTS) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        found = hs.id;
        break;
      }
    }
    state.hover = found;
  });

  canvas.addEventListener('click', (e) => {
    const { x, y } = getCanvasCoords(e);

    // 1. Title Screen
    if (state.showTitle) {
      if (x >= UI_RECTS.begin.x && x <= UI_RECTS.begin.x + UI_RECTS.begin.w && y >= UI_RECTS.begin.y && y <= UI_RECTS.begin.y + UI_RECTS.begin.h) {
        state.showTitle = false;
        state.startedAt = Date.now();
        playSfx('click');
      }
      return;
    }

    // 2. Escaped screen
    if (state.escaped) {
      if (hooks && hooks.restart) {
        hooks.restart();
      }
      return;
    }

    // 3. Active Panels
    if (state.panel) {
      const pRects = panelRects(state);
      let clickedPanelAction = false;
      for (const r of pRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          clickedPanelAction = true;
          if (r.id === 'panel-close') {
            state.panel = null;
            playSfx('click');
          } else if (r.id.startsWith('dial')) {
            const idx = parseInt(r.id.replace('dial', ''), 10);
            cycleDial(state, idx);
            playSfx('click');
          } else if (r.id === 'safe-open') {
            checkSafe(state, playSfx);
          } else if (r.id.startsWith('keypad-')) {
            const sub = r.id.replace('keypad-', '');
            if (sub === 'clear') {
              clearKeypad(state, playSfx);
            } else if (sub === 'enter') {
              submitKeypad(state, playSfx);
            } else {
              inputKeypadDigit(state, sub, playSfx);
            }
          }
          break;
        }
      }
      if (!clickedPanelAction) {
        // Clicking outside panel closes it
        state.panel = null;
        playSfx('click');
      }
      return;
    }

    // 4. Top Bar UI (Hint / Restart)
    if (x >= UI_RECTS.hint.x && x <= UI_RECTS.hint.x + UI_RECTS.hint.w && y >= UI_RECTS.hint.y && y <= UI_RECTS.hint.y + UI_RECTS.hint.h) {
      if (hooks && hooks.hint) {
        hooks.hint();
      } else {
        state.message = stageHint(state);
      }
      playSfx('click');
      return;
    }

    if (x >= UI_RECTS.restart.x && x <= UI_RECTS.restart.x + UI_RECTS.restart.w && y >= UI_RECTS.restart.y && y <= UI_RECTS.restart.y + UI_RECTS.restart.h) {
      if (hooks && hooks.restart) {
        hooks.restart();
      }
      playSfx('click');
      return;
    }

    // 5. Room Hotspots
    for (const hs of HOTSPOTS) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        applyAction(state, hs.id, playSfx);
        return;
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') {
      if (!state.showTitle && !state.escaped && !state.panel) {
        if (hooks && hooks.hint) {
          hooks.hint();
        } else {
          state.message = stageHint(state);
        }
        playSfx('click');
      }
    } else if (e.key === 'r' || e.key === 'R') {
      if (hooks && hooks.restart) {
        hooks.restart();
      }
      playSfx('click');
    } else if (e.key === 'Escape') {
      if (state.panel) {
        state.panel = null;
        playSfx('click');
      }
    } else if (state.panel === 'keypad') {
      if (e.key >= '0' && e.key <= '9') {
        inputKeypadDigit(state, e.key, playSfx);
      } else if (e.key === 'Backspace') {
        state.keypadEntry = state.keypadEntry.slice(0, -1);
        playSfx('click');
      } else if (e.key === 'Enter') {
        submitKeypad(state, playSfx);
      }
    }
  });
}

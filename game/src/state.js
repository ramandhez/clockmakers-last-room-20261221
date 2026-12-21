export const STAGES = [
  {
    objective: "Search the room to find a way to unlock the desk drawer.",
    hint: "Inspect the corners of the patterned rug on the floor."
  },
  {
    objective: "Unlock the desk drawer with the small key.",
    hint: "Use the small key found under the rug on the desk drawer."
  },
  {
    objective: "Examine the painting and unlock the hidden wall safe.",
    hint: "Read the torn note for the symbol clue: MOON - STAR - SUN."
  },
  {
    objective: "Open the floor vent to find a hidden tool.",
    hint: "Use the screwdriver from the drawer on the floor vent grille."
  },
  {
    objective: "Wind the stopped wall clock using the crank handle.",
    hint: "Use the crank on the stopped clock to reveal the code time."
  },
  {
    objective: "Unlock all three door locks (Padlock, Keypad, Chain) to escape.",
    hint: "Use the brass key on the padlock, enter 742 on the keypad, and slide the chain."
  }
];

export function createState() {
  return {
    showTitle: true,
    escaped: false,
    startedAt: Date.now(),
    winTimeMs: 0,
    moves: 0,
    message: "Three locks. One room. Find a way out.",
    stage: 0,
    inventory: [], // items: { id, name, icon }
    // Flags
    rugLifted: false,
    hasSmallKey: false,
    drawerUnlocked: false,
    drawerOpen: false,
    hasScrewdriver: false,
    hasNote: false,
    paintingMoved: false,
    safeOpen: false,
    hasBrassKey: false,
    ventOpen: false,
    hasCrank: false,
    clockWound: false,
    padlockOpen: false,
    keypadOpen: false,
    chainOpen: false,
    // Panels & UI
    panel: null, // null | 'note' | 'safe' | 'keypad'
    dialValues: ['MOON', 'MOON', 'MOON'], // symbols: MOON, STAR, SUN, KEY
    keypadEntry: '',
    hover: null,
  };
}

export function stageObjective(state) {
  if (state.escaped) return "You successfully escaped the Clockmaker's Room!";
  return STAGES[Math.min(state.stage, STAGES.length - 1)].objective;
}

export function stageHint(state) {
  if (state.escaped) return "You are already free!";
  return STAGES[Math.min(state.stage, STAGES.length - 1)].hint;
}

const SYMBOLS = ['MOON', 'STAR', 'SUN', 'KEY'];

export function applyAction(state, action, audioHook) {
  if (state.escaped) return;
  state.moves++;

  const playSfx = audioHook || (() => {});

  switch (action) {
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true;
        state.message = "You lifted the rug corner and found a small iron key!";
        playSfx('pickup');
      } else if (!state.hasSmallKey) {
        state.hasSmallKey = true;
        state.inventory.push({ id: 'small-key', name: 'Small Key', icon: 'key' });
        state.message = "You picked up the Small Key.";
        if (state.stage === 0) state.stage = 1;
        playSfx('pickup');
      } else {
        state.message = "Nothing else under the rug.";
      }
      break;

    case 'drawer':
      if (!state.drawerUnlocked) {
        if (state.hasSmallKey) {
          state.drawerUnlocked = true;
          state.drawerOpen = true;
          state.message = "You unlocked and opened the desk drawer.";
          playSfx('unlock');
        } else {
          state.message = "The desk drawer is locked tight. You need a small key.";
          playSfx('error');
        }
      } else {
        if (!state.hasScrewdriver || !state.hasNote) {
          state.hasScrewdriver = true;
          state.hasNote = true;
          state.inventory.push({ id: 'screwdriver', name: 'Screwdriver', icon: 'screwdriver' });
          state.inventory.push({ id: 'note', name: 'Torn Note', icon: 'note' });
          state.message = "You retrieved a Screwdriver and a Torn Note from the drawer.";
          if (state.stage === 1) state.stage = 2;
          playSfx('pickup');
        } else {
          state.panel = 'note';
          state.message = "You examine the torn note again.";
          playSfx('click');
        }
      }
      break;

    case 'painting':
      if (!state.paintingMoved) {
        state.paintingMoved = true;
        state.message = "You slid the painting aside, revealing a hidden wall safe!";
        playSfx('unlock');
      } else {
        if (!state.safeOpen) {
          state.panel = 'safe';
          state.message = "You inspect the three symbol dials of the wall safe.";
          playSfx('click');
        } else {
          state.message = "The wall safe is already open.";
        }
      }
      break;

    case 'safe':
      if (state.paintingMoved && !state.safeOpen) {
        state.panel = 'safe';
        playSfx('click');
      } else if (state.safeOpen) {
        if (!state.hasBrassKey) {
          state.hasBrassKey = true;
          state.inventory.push({ id: 'brass-key', name: 'Brass Key', icon: 'brass-key' });
          state.message = "You took the Brass Door Key from the safe!";
          if (state.stage === 2) state.stage = 3;
          playSfx('pickup');
        } else {
          state.message = "The safe is empty now.";
        }
      } else {
        state.message = "Find the safe behind the painting first.";
      }
      break;

    case 'vent':
      if (!state.ventOpen) {
        if (state.hasScrewdriver) {
          state.ventOpen = true;
          state.message = "You unscrewed the vent grille with the screwdriver.";
          playSfx('unlock');
        } else {
          state.message = "The vent grille is screwed shut. You need a tool.";
          playSfx('error');
        }
      } else {
        if (!state.hasCrank) {
          state.hasCrank = true;
          state.inventory.push({ id: 'crank', name: 'Crank Handle', icon: 'crank' });
          state.message = "You reached inside and retrieved a Crank Handle!";
          if (state.stage === 3) state.stage = 4;
          playSfx('pickup');
        } else {
          state.message = "The vent is empty.";
        }
      }
      break;

    case 'clock':
      if (!state.clockWound) {
        if (state.hasCrank) {
          state.clockWound = true;
          state.message = "You inserted the crank and wound the clock! It chimes: 7:42.";
          if (state.stage === 4) state.stage = 5;
          playSfx('chime');
        } else {
          state.message = "The clock is completely stopped. It needs a winding crank.";
          playSfx('error');
        }
      } else {
        state.message = "The clock ticks rhythmically. The face clearly displays 7:42.";
        playSfx('click');
      }
      break;

    case 'plant':
      state.message = "A healthy potted fern. You rustle the leaves, but find nothing.";
      playSfx('click');
      break;

    case 'bookshelf':
      state.message = "An old wooden bookshelf filled with dusty volumes on horology.";
      playSfx('click');
      break;

    case 'padlock':
      if (state.padlockOpen) {
        state.message = "The brass padlock is already open.";
      } else if (state.hasBrassKey) {
        state.padlockOpen = true;
        state.message = "You unlocked the brass padlock with the brass key!";
        playSfx('unlock');
        checkEscape(state, playSfx);
      } else {
        state.message = "A heavy brass padlock secures the door latch. You need a brass key.";
        playSfx('error');
      }
      break;

    case 'keypad':
      if (state.keypadOpen) {
        state.message = "The digital keypad is unlocked.";
      } else {
        state.panel = 'keypad';
        state.message = "Enter the 3-digit code on the door keypad.";
        playSfx('click');
      }
      break;

    case 'chain':
      if (state.chainOpen) {
        state.message = "The chain bolt is already unlatched.";
      } else if (state.padlockOpen && state.keypadOpen) {
        state.chainOpen = true;
        state.message = "You slid open the chain bolt!";
        playSfx('unlock');
        checkEscape(state, playSfx);
      } else {
        state.message = "The chain bolt is jammed. Unlock the padlock and keypad first!";
        playSfx('error');
      }
      break;

    default:
      state.message = "Nothing special happens.";
      break;
  }
}

function checkEscape(state, playSfx) {
  if (state.padlockOpen && state.keypadOpen && state.chainOpen && !state.escaped) {
    state.escaped = true;
    state.winTimeMs = Date.now() - state.startedAt;
    state.message = "The heavy door swings wide open! You escaped!";
    playSfx('win');
  }
}

export function cycleDial(state, index) {
  const current = state.dialValues[index];
  const idx = SYMBOLS.indexOf(current);
  const next = SYMBOLS[(idx + 1) % SYMBOLS.length];
  state.dialValues[index] = next;
}

export function checkSafe(state, playSfx) {
  const [d0, d1, d2] = state.dialValues;
  if (d0 === 'MOON' && d1 === 'STAR' && d2 === 'SUN') {
    state.safeOpen = true;
    state.panel = null;
    state.message = "Click the safe again to retrieve its contents!";
    if (playSfx) playSfx('unlock');
  } else {
    state.message = "The safe dials refuse to turn. Incorrect symbol combination.";
    if (playSfx) playSfx('error');
  }
}

export function inputKeypadDigit(state, digit, playSfx) {
  if (state.keypadEntry.length < 3) {
    state.keypadEntry += digit;
    if (playSfx) playSfx('click');
  }
}

export function clearKeypad(state, playSfx) {
  state.keypadEntry = '';
  if (playSfx) playSfx('click');
}

export function submitKeypad(state, playSfx) {
  if (state.keypadEntry === '742') {
    state.keypadOpen = true;
    state.panel = null;
    state.message = "Correct code! Keypad unlocked.";
    if (playSfx) playSfx('unlock');
    checkEscape(state, playSfx);
  } else {
    state.keypadEntry = '';
    state.message = "Incorrect code. Access denied.";
    if (playSfx) playSfx('error');
  }
}

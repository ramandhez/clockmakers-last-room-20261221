export function applyShot(state, name) {
  if (name === 'start') {
    state.showTitle = false;
    state.message = "Three locks. One room. Find a way out.";
    state.moves = 0;
  } else if (name === 'play') {
    state.showTitle = false;
    state.rugLifted = true;
    state.hasSmallKey = true;
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    state.hasScrewdriver = true;
    state.hasNote = true;
    state.paintingMoved = true;
    state.panel = 'safe';
    state.dialValues = ['MOON', 'STAR', 'KEY'];
    state.inventory = [
      { id: 'small-key', name: 'Small Key', icon: 'key' },
      { id: 'screwdriver', name: 'Screwdriver', icon: 'screwdriver' },
      { id: 'note', name: 'Torn Note', icon: 'note' }
    ];
    state.stage = 2;
    state.moves = 11;
    state.message = "You inspect the three symbol dials of the wall safe.";
  } else if (name === 'end') {
    state.showTitle = false;
    state.escaped = true;
    state.rugLifted = true;
    state.hasSmallKey = true;
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    state.hasScrewdriver = true;
    state.hasNote = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.hasBrassKey = true;
    state.ventOpen = true;
    state.hasCrank = true;
    state.clockWound = true;
    state.padlockOpen = true;
    state.keypadOpen = true;
    state.chainOpen = true;
    state.stage = 5;
    state.moves = 23;
    state.winTimeMs = 45000;
    state.inventory = [
      { id: 'small-key', name: 'Small Key', icon: 'key' },
      { id: 'screwdriver', name: 'Screwdriver', icon: 'screwdriver' },
      { id: 'note', name: 'Torn Note', icon: 'note' },
      { id: 'brass-key', name: 'Brass Key', icon: 'brass-key' },
      { id: 'crank', name: 'Crank Handle', icon: 'crank' }
    ];
    state.message = "The heavy door swings wide open! You escaped!";
  }
}

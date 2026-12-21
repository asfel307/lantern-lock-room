// puzzle-state.js
// The pure logic of Lantern Lock Room: one room, three chained locks, no DOM.
// Lock 1, the desk drawer, needs the brass key hidden in the plant pot.
// Lock 2, the wall safe, needs the four digit keypad code hidden in plain
// sight in the framed harbour painting (count the waves, moons, stars and
// the lantern). Lock 3, the exit door, needs the three symbol dials set to
// the order carved inside the safe lid, then the iron key from the safe.
// This module is imported by the browser game and by the Node solve test,
// so every rule that can refuse the player lives here exactly once.

export const SAFE_CODE = '7241';
export const DIAL_SYMBOLS = ['sun', 'moon', 'star', 'wave', 'key', 'lantern'];
export const DOOR_DIAL_ANSWER = ['moon', 'star', 'wave'];

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Small, warm, smells of soil.' },
  clueNote: { name: 'Drawer Note', blurb: 'Count what the harbour painting shows.' },
  lantern: { name: 'Hand Lantern', blurb: 'Amber light for dark corners.' },
  ironKey: { name: 'Iron Key', blurb: 'Heavy key from the safe. Fits the exit door.' },
};

export function createEscapeRoomState() {
  return {
    inventory: [],
    selectedItem: null,
    plantSearched: false,
    drawerOpen: false,
    noteTaken: false,
    lanternTaken: false,
    safeOpen: false,
    ironKeyTaken: false,
    doorOpen: false,
    escaped: false,
    keypadEntry: '',
    keypadOpen: false,
    dialPanelOpen: false,
    noteOpen: false,
    dials: ['sun', 'sun', 'sun'],
    wrongCodes: 0,
    hintsUsed: 0,
    moves: 0,
    seconds: 0,
    message: 'The door clicked shut behind you. Three locks. One room. Find a way out.',
    objective: 'Search the room for a way to open the first lock.',
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpened(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
}

function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

function refreshObjective(state) {
  if (state.escaped) state.objective = 'You escaped the Lantern Lock Room.';
  else if (!state.plantSearched) state.objective = 'Search the room. Something small is hidden in plain sight.';
  else if (!state.drawerOpen) state.objective = 'Lock 1 of 3: unlock the desk drawer with the brass key.';
  else if (!state.safeOpen) state.objective = 'Lock 2 of 3: open the safe. The code is hidden in plain sight.';
  else if (!state.ironKeyTaken) state.objective = 'Take the iron key from the open safe.';
  else state.objective = 'Lock 3 of 3: set the door dials, then turn the iron key.';
}

function done(state, message) {
  state.moves += 1;
  state.message = message;
  refreshObjective(state);
  return { ok: true, message };
}

function refused(state, message) {
  state.message = message;
  return { ok: false, message };
}

// Clicking the potted fern: the brass key is buried in the soil.
export function searchPlantPot(state) {
  if (state.plantSearched) return refused(state, 'Only soil and roots in the fern pot now.');
  state.plantSearched = true;
  giveItem(state, 'brassKey');
  return done(state, 'Buried in the fern soil: a small BRASS KEY. Someone hid it in plain sight.');
}

// Lock 1: the desk drawer.
export function unlockDeskDrawer(state) {
  if (state.drawerOpen) return refused(state, 'The drawer is already open.');
  if (!hasItem(state, 'brassKey')) return refused(state, 'The desk drawer is locked. It needs a small key.');
  state.drawerOpen = true;
  return done(state, 'Click. Lock 1 of 3 open. Inside the drawer: a folded note.');
}

export function takeDrawerNote(state) {
  if (!state.drawerOpen) return refused(state, 'The drawer is still locked.');
  if (state.noteTaken) return refused(state, 'The drawer is empty now.');
  state.noteTaken = true;
  giveItem(state, 'clueNote');
  state.noteOpen = true;
  return done(state, 'The note reads: count the waves, the moons, the stars, the lantern.');
}

export function takeHandLantern(state) {
  if (state.lanternTaken) return refused(state, 'You already carry the hand lantern.');
  state.lanternTaken = true;
  giveItem(state, 'lantern');
  return done(state, 'You take the hand lantern from the desk. Its light steadies the room.');
}

// Lock 2: the safe keypad. Digits arrive from clicks or the keyboard.
export function openSafeKeypad(state) {
  if (state.safeOpen) return refused(state, 'The safe stands open.');
  state.keypadOpen = true;
  state.dialPanelOpen = false;
  state.noteOpen = false;
  return { ok: true, message: state.message };
}

export function pressKeypadDigit(state, digit) {
  if (!state.keypadOpen || state.safeOpen) return refused(state, 'The keypad is closed.');
  if (!/^[0-9]$/.test(digit)) return refused(state, 'That is not a keypad digit.');
  if (state.keypadEntry.length >= 4) return refused(state, 'Four digits is all the keypad takes. Clear or enter.');
  state.keypadEntry += digit;
  return { ok: true, message: state.message };
}

export function clearKeypadEntry(state) {
  state.keypadEntry = '';
  return { ok: true, message: state.message };
}

export function submitKeypadCode(state) {
  if (!state.keypadOpen) return refused(state, 'The keypad is closed.');
  if (state.keypadEntry.length !== 4) return refused(state, 'The safe wants four digits.');
  if (state.keypadEntry !== SAFE_CODE) {
    state.wrongCodes += 1;
    state.keypadEntry = '';
    return refused(state, 'Buzz. Wrong code. Count the harbour painting again: waves, moons, stars, lantern.');
  }
  state.safeOpen = true;
  state.keypadOpen = false;
  state.keypadEntry = '';
  return done(state, 'Clunk. Lock 2 of 3 open. Inside: an iron key, and symbols carved in the lid.');
}

export function takeIronKey(state) {
  if (!state.safeOpen) return refused(state, 'The safe is still locked.');
  if (state.ironKeyTaken) return refused(state, 'The safe is empty now.');
  state.ironKeyTaken = true;
  giveItem(state, 'ironKey');
  return done(state, 'You take the IRON KEY. The safe lid is carved: moon, star, wave.');
}

// Lock 3: the three symbol dials on the exit door.
export function openDoorDialPanel(state) {
  if (state.doorOpen) return refused(state, 'The door is open. Step through.');
  state.dialPanelOpen = true;
  state.keypadOpen = false;
  state.noteOpen = false;
  return { ok: true, message: state.message };
}

export function cycleDoorDial(state, dialIndex) {
  if (!state.dialPanelOpen) return refused(state, 'Open the door dial panel first.');
  const current = DIAL_SYMBOLS.indexOf(state.dials[dialIndex]);
  state.dials[dialIndex] = DIAL_SYMBOLS[(current + 1) % DIAL_SYMBOLS.length];
  state.moves += 1;
  return { ok: true, message: state.message };
}

export function doorDialsCorrect(state) {
  return state.dials.every((symbol, i) => symbol === DOOR_DIAL_ANSWER[i]);
}

export function unlockExitDoor(state) {
  if (state.doorOpen) return refused(state, 'The door is already open.');
  if (!hasItem(state, 'ironKey')) return refused(state, 'The exit door needs a heavy iron key.');
  if (!doorDialsCorrect(state)) {
    return refused(state, 'The iron key will not turn. The three dials are not set right yet.');
  }
  state.doorOpen = true;
  state.escaped = true;
  state.dialPanelOpen = false;
  return done(state, 'Lock 3 of 3 open. Morning light pours in. You escaped the Lantern Lock Room.');
}

export const HINTS = [
  'Hint: gardeners hide small keys where the soil is soft.',
  'Hint: the drawer note points at the framed harbour painting.',
  'Hint: count in the painting, waves then moons then stars then the lantern.',
  'Hint: the safe lid carving gives the door dial order.',
  'Hint: dials first, iron key second, then the door.',
];

export function askForHint(state) {
  const hint = HINTS[Math.min(state.hintsUsed, HINTS.length - 1)];
  state.hintsUsed += 1;
  state.message = hint;
  return { ok: true, message: hint };
}

export function selectInventoryItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  if (itemId === 'clueNote' && state.selectedItem === 'clueNote') state.noteOpen = true;
  return { ok: true, message: state.message };
}

export function closePanels(state) {
  state.keypadOpen = false;
  state.dialPanelOpen = false;
  state.noteOpen = false;
  return { ok: true, message: state.message };
}

// Deterministic states for the dossier screenshots. Each one is a real,
// reachable point in the chain above, set directly with no randomness.
export function applyShotState(state, shot) {
  if (shot === 'cover' || shot === 'keypad' || shot === 'safe' || shot === 'escape') {
    searchPlantPot(state);
    takeHandLantern(state);
    unlockDeskDrawer(state);
    takeDrawerNote(state);
    state.noteOpen = false;
  }
  if (shot === 'keypad') {
    openSafeKeypad(state);
    pressKeypadDigit(state, '7');
    pressKeypadDigit(state, '2');
    state.message = 'The keypad waits for four digits. The harbour painting holds the code.';
  }
  if (shot === 'safe' || shot === 'escape') {
    openSafeKeypad(state);
    for (const digit of SAFE_CODE) pressKeypadDigit(state, digit);
    submitKeypadCode(state);
    takeIronKey(state);
  }
  if (shot === 'safe') {
    state.message = 'Safe open. Iron key taken. The lid is carved: moon, star, wave.';
  }
  if (shot === 'escape') {
    openDoorDialPanel(state);
    state.dials = [...DOOR_DIAL_ANSWER];
    unlockExitDoor(state);
    state.seconds = 214;
  }
  if (shot === 'cover') {
    state.seconds = 96;
    state.message = 'Lock 1 open. The safe keypad and the harbour painting are next.';
  }
  if (shot === 'keypad') state.seconds = 141;
  if (shot === 'safe') state.seconds = 183;
  refreshObjective(state);
  return state;
}

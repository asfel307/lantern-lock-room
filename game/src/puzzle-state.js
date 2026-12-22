// puzzle-state.js
// The pure logic of Lantern Lock Room: one keeper's room, five chained
// locks, no DOM. Each lock hands the player exactly what the next lock
// needs, so the chain can only be walked in order:
//   Lock 1, the desk drawer, needs the brass key buried in the fern soil.
//     Inside: the drawer note that points at the harbour painting.
//   Lock 2, the wall safe, needs the four digit keypad code counted in
//     the painting (waves, moons, stars, lantern). Inside: the keeper's
//     journal and a silver clasp key.
//   Lock 3, the bookshelf, needs the silver key for its clasp, then the
//     four coloured signal books pressed in the journal's flag order.
//     The secret compartment holds a brass clock gear.
//   Lock 4, the constellation clock, needs the gear installed and its
//     hands set to 11:45, the time the journal says the light went out.
//     The niche under the clock holds the heavy iron key.
//   Lock 5, the exit door, needs the three symbol dials set to the order
//     carved inside the safe lid, then the iron key turned.
// Difficulty (Keeper, Storm or Midnight) sets the par time, the hint
// allowance and the score multiplier. This module is imported by the
// browser game and by the Node solve test, so every rule that can refuse
// the player lives here exactly once.

export const SAFE_CODE = '7241';
export const DIAL_SYMBOLS = ['sun', 'moon', 'star', 'wave', 'key', 'lantern'];
export const DOOR_DIAL_ANSWER = ['moon', 'star', 'wave'];
export const BOOK_COLOURS = ['amber', 'teal', 'crimson', 'violet'];
export const BOOK_ANSWER = ['amber', 'teal', 'crimson', 'violet'];
export const CLOCK_ANSWER = { hour: 11, minute: 45 };
export const TOTAL_LOCKS = 5;

export const DIFFICULTIES = {
  keeper: { id: 'keeper', name: 'Keeper', parSeconds: 600, hints: 8, multiplier: 1,
    blurb: 'A calm watch. 10:00 par, 8 hints, score x1.' },
  storm: { id: 'storm', name: 'Storm', parSeconds: 420, hints: 5, multiplier: 1.5,
    blurb: 'Wind at the shutters. 7:00 par, 5 hints, score x1.5.' },
  midnight: { id: 'midnight', name: 'Midnight', parSeconds: 300, hints: 3, multiplier: 2,
    blurb: 'The light is dying. 5:00 par, 3 hints, score x2.' },
};

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Small, warm, smells of soil.' },
  clueNote: { name: 'Drawer Note', blurb: 'Count what the harbour painting shows.' },
  lantern: { name: 'Hand Lantern', blurb: 'Amber light for dark corners.' },
  silverKey: { name: 'Silver Key', blurb: 'From the safe. Fits the bookshelf clasp.' },
  clockGear: { name: 'Clock Gear', blurb: 'Brass gear from behind the coloured books.' },
  ironKey: { name: 'Iron Key', blurb: 'Heavy key from the clock niche. Fits the exit door.' },
};

export function createEscapeRoomState() {
  return {
    difficulty: null,
    pickerOpen: true,
    inventory: [],
    selectedItem: null,
    plantSearched: false,
    drawerOpen: false,
    noteTaken: false,
    lanternTaken: false,
    safeOpen: false,
    journalTaken: false,
    silverKeyTaken: false,
    booksClaspOpen: false,
    booksOpen: false,
    gearTaken: false,
    gearInstalled: false,
    clockOpen: false,
    ironKeyTaken: false,
    doorOpen: false,
    escaped: false,
    keypadEntry: '',
    keypadOpen: false,
    dialPanelOpen: false,
    noteOpen: false,
    journalOpen: false,
    bookPanelOpen: false,
    clockPanelOpen: false,
    dials: ['sun', 'sun', 'sun'],
    bookProgress: [],
    clockHour: 6,
    clockMinute: 0,
    wrongCodes: 0,
    wrongBooks: 0,
    wrongClock: 0,
    hintsUsed: 0,
    moves: 0,
    seconds: 0,
    animTime: 0,
    message: 'Storm night. The keeper locked his room and vanished. Choose your watch.',
    objective: 'Choose a difficulty to begin: Keeper, Storm or Midnight.',
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpened(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) +
    (state.booksOpen ? 1 : 0) + (state.clockOpen ? 1 : 0) +
    (state.doorOpen ? 1 : 0);
}

export function difficultyOf(state) {
  return DIFFICULTIES[state.difficulty] || DIFFICULTIES.keeper;
}

function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

function refreshObjective(state) {
  if (state.escaped) state.objective = 'You escaped the Lantern Lock Room.';
  else if (!state.difficulty) state.objective = 'Choose a difficulty to begin: Keeper, Storm or Midnight.';
  else if (!state.plantSearched) state.objective = 'Search the room. Something small is hidden in plain sight.';
  else if (!state.drawerOpen) state.objective = 'Lock 1 of 5: unlock the desk drawer with the brass key.';
  else if (!state.safeOpen) state.objective = 'Lock 2 of 5: open the safe. The code is hidden in plain sight.';
  else if (!state.silverKeyTaken) state.objective = 'Take the keeper journal and silver key from the safe.';
  else if (!state.booksOpen) state.objective = 'Lock 3 of 5: silver key, then the coloured books in flag order.';
  else if (!state.gearTaken) state.objective = 'Take the brass clock gear from the bookshelf compartment.';
  else if (!state.clockOpen) state.objective = 'Lock 4 of 5: fit the gear, set the clock to when the light died.';
  else if (!state.ironKeyTaken) state.objective = 'Take the iron key from the clock niche.';
  else state.objective = 'Lock 5 of 5: set the door dials, then turn the iron key.';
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

// The watch begins: difficulty sets par time, hints and score multiplier.
export function chooseDifficulty(state, difficultyId) {
  const chosen = DIFFICULTIES[difficultyId];
  if (!chosen) return refused(state, 'That is not a watch the keeper kept.');
  state.difficulty = chosen.id;
  state.pickerOpen = false;
  return done(state, chosen.name + ' watch. The door clicked shut. Five locks, one room, storm outside.');
}

// Clicking the potted fern: the brass key is buried in the soil.
export function searchPlantPot(state) {
  if (state.plantSearched) return refused(state, 'Only soil and roots in the fern pot now.');
  state.plantSearched = true;
  giveItem(state, 'brassKey');
  return done(state, 'Buried in the fern soil: a small BRASS KEY, hidden in plain sight.');
}

// Lock 1: the desk drawer.
export function unlockDeskDrawer(state) {
  if (state.drawerOpen) return refused(state, 'The drawer is already open.');
  if (!hasItem(state, 'brassKey')) return refused(state, 'The desk drawer is locked. It needs a small key.');
  state.drawerOpen = true;
  return done(state, 'Click. Lock 1 of 5 open. Inside the drawer: a folded note.');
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
  return done(state, 'You take the hand lantern. Its light steadies the room.');
}

// Lock 2: the safe keypad. Digits arrive from clicks or the keyboard.
export function openSafeKeypad(state) {
  if (state.safeOpen) return refused(state, 'The safe stands open.');
  closePanels(state);
  state.keypadOpen = true;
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
    return refused(state, 'Buzz. Wrong code. Count the painting again: waves, moons, stars, lantern.');
  }
  state.safeOpen = true;
  state.keypadOpen = false;
  state.keypadEntry = '';
  return done(state, 'Clunk. Lock 2 of 5 open. Inside: the keeper journal and a silver key.');
}

// The safe holds the story and the next two clues: the journal names the
// signal flag order for the books and the hour the light went out.
export function takeJournalAndSilverKey(state) {
  if (!state.safeOpen) return refused(state, 'The safe is still locked.');
  if (state.silverKeyTaken) return refused(state, 'The safe is empty now. The lid is carved: moon, star, wave.');
  state.journalTaken = true;
  state.silverKeyTaken = true;
  giveItem(state, 'silverKey');
  state.journalOpen = true;
  return done(state, 'You take the SILVER KEY and open the keeper journal.');
}

export function openKeeperJournal(state) {
  if (!state.journalTaken) return refused(state, 'The keeper journal is locked away somewhere.');
  closePanels(state);
  state.journalOpen = true;
  return { ok: true, message: state.message };
}

// Lock 3: the bookshelf. The silver key frees the clasp, then the four
// coloured signal books must be pressed in the journal's flag order.
export function openBookshelfPanel(state) {
  if (state.booksOpen && state.gearTaken) return refused(state, 'The compartment stands open and empty.');
  if (!state.booksClaspOpen) {
    if (!hasItem(state, 'silverKey')) {
      return refused(state, 'A silver clasp locks the coloured books. It needs a silver key.');
    }
    state.booksClaspOpen = true;
    state.message = 'The silver key frees the clasp. Four signal books wait to be pressed.';
  }
  closePanels(state);
  state.bookPanelOpen = true;
  refreshObjective(state);
  return { ok: true, message: state.message };
}

export function pressColouredBook(state, colour) {
  if (!state.bookPanelOpen) return refused(state, 'Open the bookshelf first.');
  if (state.booksOpen) return refused(state, 'The compartment is already open.');
  if (!BOOK_COLOURS.includes(colour)) return refused(state, 'There is no book of that colour.');
  const expected = BOOK_ANSWER[state.bookProgress.length];
  if (colour !== expected) {
    state.wrongBooks += 1;
    state.bookProgress = [];
    return refused(state, 'Thud. Wrong order, the books reset. The journal lists the flag order.');
  }
  state.bookProgress.push(colour);
  if (state.bookProgress.length < BOOK_ANSWER.length) {
    return done(state, 'The ' + colour + ' book sinks in. ' +
      state.bookProgress.length + ' of 4 in flag order.');
  }
  state.booksOpen = true;
  return done(state, 'Whirr. Lock 3 of 5 open. A compartment slides out: a brass clock gear.');
}

export function takeClockGear(state) {
  if (!state.booksOpen) return refused(state, 'The compartment is still shut.');
  if (state.gearTaken) return refused(state, 'The compartment is empty now.');
  state.gearTaken = true;
  giveItem(state, 'clockGear');
  state.bookPanelOpen = false;
  return done(state, 'You take the CLOCK GEAR. The constellation clock is missing one.');
}

// Lock 4: the constellation clock. Fit the gear, then set the hands to
// 11:45, when the journal says the harbour light went out.
export function openClockPanel(state) {
  if (state.clockOpen && state.ironKeyTaken) return refused(state, 'The clock ticks on, niche empty.');
  closePanels(state);
  state.clockPanelOpen = true;
  return { ok: true, message: state.message };
}

export function installClockGear(state) {
  if (!state.clockPanelOpen) return refused(state, 'Open the clock first.');
  if (state.gearInstalled) return refused(state, 'The gear is already fitted.');
  if (!hasItem(state, 'clockGear')) return refused(state, 'The clock has no gear. Its hands will not move.');
  state.gearInstalled = true;
  return done(state, 'The gear seats with a tick. Now the hands can be set.');
}

export function advanceClockHour(state) {
  if (!state.clockPanelOpen) return refused(state, 'Open the clock first.');
  if (!state.gearInstalled) return refused(state, 'No gear, no movement. The hands are frozen.');
  state.clockHour = (state.clockHour % 12) + 1;
  state.moves += 1;
  return { ok: true, message: state.message };
}

export function advanceClockMinute(state) {
  if (!state.clockPanelOpen) return refused(state, 'Open the clock first.');
  if (!state.gearInstalled) return refused(state, 'No gear, no movement. The hands are frozen.');
  state.clockMinute = (state.clockMinute + 15) % 60;
  state.moves += 1;
  return { ok: true, message: state.message };
}

export function clockTimeCorrect(state) {
  return state.clockHour === CLOCK_ANSWER.hour && state.clockMinute === CLOCK_ANSWER.minute;
}

export function submitClockTime(state) {
  if (!state.clockPanelOpen) return refused(state, 'Open the clock first.');
  if (state.clockOpen) return refused(state, 'The niche is already open.');
  if (!state.gearInstalled) return refused(state, 'The clock cannot strike without its gear.');
  if (!clockTimeCorrect(state)) {
    state.wrongClock += 1;
    return refused(state, 'A dull tick. Wrong hour. The journal names when the light died.');
  }
  state.clockOpen = true;
  return done(state, 'Chime. Lock 4 of 5 open. The niche springs wide: a heavy iron key.');
}

export function takeIronKey(state) {
  if (!state.clockOpen) return refused(state, 'The clock niche is still shut.');
  if (state.ironKeyTaken) return refused(state, 'The niche is empty now.');
  state.ironKeyTaken = true;
  giveItem(state, 'ironKey');
  state.clockPanelOpen = false;
  return done(state, 'You take the IRON KEY. The safe lid carved the dial order: moon, star, wave.');
}

// Lock 5: the three symbol dials on the exit door.
export function openDoorDialPanel(state) {
  if (state.doorOpen) return refused(state, 'The door is open. Step through.');
  closePanels(state);
  state.dialPanelOpen = true;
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
  return done(state, 'Lock 5 of 5 open. Dawn over the harbour. The keeper would be proud.');
}

// Score and medal: locks pay, beating par pays, hints and wrong tries
// cost, and the difficulty multiplier scales the whole watch.
export function computeScoreAndMedal(state) {
  const diff = difficultyOf(state);
  const wrongTries = state.wrongCodes + state.wrongBooks + state.wrongClock;
  const lockPoints = locksOpened(state) * 400;
  const timeBonus = Math.max(0, diff.parSeconds - state.seconds) * 5;
  const hintCost = state.hintsUsed * 150;
  const wrongCost = wrongTries * 50;
  const raw = Math.max(500, lockPoints + timeBonus - hintCost - wrongCost);
  const score = Math.round(raw * diff.multiplier);
  let medal = 'Bronze Lantern';
  if (state.seconds <= diff.parSeconds * 0.6 && state.hintsUsed <= 1) medal = 'Gold Lantern';
  else if (state.seconds <= diff.parSeconds) medal = 'Silver Lantern';
  return { score, medal, lockPoints, timeBonus, hintCost, wrongCost, wrongTries,
    multiplier: diff.multiplier, parSeconds: diff.parSeconds };
}

export const HINTS = [
  'Hint: gardeners hide small keys where the soil is soft.',
  'Hint: the drawer note points at the framed harbour painting.',
  'Hint: count in the painting, waves then moons then stars then the lantern.',
  'Hint: the safe holds the journal. Read it before touching the books.',
  'Hint: press the signal books in the journal flag order.',
  'Hint: amber, teal, crimson, violet. The compartment hides a gear.',
  'Hint: fit the gear in the constellation clock above the safe.',
  'Hint: set the clock to 11:45, when the harbour light went out.',
  'Hint: the safe lid carving gives the door dial order.',
  'Hint: moon, star, wave, then turn the iron key.',
];

export function askForHint(state) {
  const allowance = difficultyOf(state).hints;
  if (state.difficulty && state.hintsUsed >= allowance) {
    return refused(state, 'No hints left on this watch. The journal still remembers.');
  }
  const hint = HINTS[Math.min(state.hintsUsed, HINTS.length - 1)];
  state.hintsUsed += 1;
  state.message = hint;
  return { ok: true, message: hint };
}

export function selectInventoryItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  if (itemId === 'clueNote' && state.selectedItem === 'clueNote') {
    closePanels(state);
    state.noteOpen = true;
  }
  if (itemId && ITEMS[itemId]) {
    state.message = ITEMS[itemId].name + '. ' + ITEMS[itemId].blurb;
  }
  return { ok: true, message: state.message };
}

export function closePanels(state) {
  state.keypadOpen = false;
  state.dialPanelOpen = false;
  state.noteOpen = false;
  state.journalOpen = false;
  state.bookPanelOpen = false;
  state.clockPanelOpen = false;
  return { ok: true, message: state.message };
}

export function anyPanelOpen(state) {
  return state.keypadOpen || state.dialPanelOpen || state.noteOpen ||
    state.journalOpen || state.bookPanelOpen || state.clockPanelOpen;
}

// Deterministic states for the dossier screenshots. Each one is a real,
// reachable point in the chain above, set directly with no randomness:
// cover is the difficulty picker over the full five-lock room, books is
// lock 3 mid-sequence, clock is lock 4 with the journal clue card, and
// escape is the open door with score and medal.
export function applyShotState(state, shot) {
  state.animTime = 1.7;
  if (shot === 'cover') {
    state.seconds = 0;
    refreshObjective(state);
    return state;
  }
  chooseDifficulty(state, 'storm');
  searchPlantPot(state);
  takeHandLantern(state);
  unlockDeskDrawer(state);
  takeDrawerNote(state);
  state.noteOpen = false;
  openSafeKeypad(state);
  for (const digit of SAFE_CODE) pressKeypadDigit(state, digit);
  submitKeypadCode(state);
  takeJournalAndSilverKey(state);
  state.journalOpen = false;
  state.hintsUsed = 1;
  if (shot === 'books') {
    openBookshelfPanel(state);
    pressColouredBook(state, 'amber');
    pressColouredBook(state, 'teal');
    state.seconds = 142;
    state.message = 'Two signal books down. The journal flag order holds the rest.';
  }
  if (shot === 'clock' || shot === 'escape') {
    openBookshelfPanel(state);
    for (const colour of BOOK_ANSWER) pressColouredBook(state, colour);
    takeClockGear(state);
    openClockPanel(state);
    installClockGear(state);
    for (let i = 0; i < 5; i++) advanceClockHour(state);
    advanceClockMinute(state);
    advanceClockMinute(state);
  }
  if (shot === 'clock') {
    state.seconds = 198;
    state.message = 'Hands near the hour the light died. One more quarter turn.';
  }
  if (shot === 'escape') {
    advanceClockMinute(state);
    submitClockTime(state);
    takeIronKey(state);
    openDoorDialPanel(state);
    state.dials = [...DOOR_DIAL_ANSWER];
    unlockExitDoor(state);
    state.seconds = 246;
  }
  refreshObjective(state);
  return state;
}

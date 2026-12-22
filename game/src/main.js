// main.js
// Boots Lantern Lock Room: fits the 1280x800 room to the window, routes
// mouse clicks to the difficulty picker, the room hotspots, the five lock
// panels (keypad, signal books, constellation clock, door dials), the
// keeper journal, the inventory slots and the HUD buttons, accepts
// keyboard digits on the keypad, runs the escape timer once a watch is
// chosen, animates the swaying lantern and drifting dust, and renders one
// deterministic frame for each ?shot= screenshot state.

import {
  createEscapeRoomState, applyShotState, chooseDifficulty, searchPlantPot,
  unlockDeskDrawer, takeDrawerNote, takeHandLantern, openSafeKeypad,
  pressKeypadDigit, clearKeypadEntry, submitKeypadCode,
  takeJournalAndSilverKey, openKeeperJournal, openBookshelfPanel,
  pressColouredBook, takeClockGear, openClockPanel, installClockGear,
  advanceClockHour, advanceClockMinute, submitClockTime, takeIronKey,
  openDoorDialPanel, cycleDoorDial, unlockExitDoor, askForHint,
  selectInventoryItem, closePanels, anyPanelOpen,
} from './puzzle-state.js';
import { VIEW_W, VIEW_H, HOTSPOTS, drawEscapeRoom } from './room-rendering.js';
import { drawInventoryBar, inventorySlotRect, INVENTORY_SLOTS } from './inventory-and-clues.js';
import {
  keypadButtons, dialButtons, noteButtons,
  drawSafeKeypadPanel, drawDoorDialPanel, drawDrawerNotePanel,
} from './locks-and-keypad.js';
import { bookButtons, drawBookshelfColourPanel } from './bookshelf-colour-lock.js';
import { clockButtons, drawConstellationClockPanel } from './constellation-clock-lock.js';
import {
  difficultyButtons, journalButtons,
  drawDifficultyPicker, drawKeeperJournalPanel,
} from './keeper-journal-and-score.js';
import {
  JOURNAL_BUTTON, HINT_BUTTON, SOUND_BUTTON, RESTART_BUTTON, PLAY_AGAIN_BUTTON,
  drawHud, drawNarrationStrip, drawEscapeBanner,
} from './hud-and-objective.js';
import {
  playClick, playPickup, playUnlock, playWrongCode, playDialTurn,
  playBookThud, playGearClick, playClockChime, playJournalPage,
  playMedalFanfare, setMuted, isMuted,
} from './audio-feedback.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const shotName = new URLSearchParams(location.search).get('shot');
let state = createEscapeRoomState();
if (shotName) applyShotState(state, shotName);
let hoverId = null;
let hoverLabel = null;

function fitCanvasToWindow() {
  const scale = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * devicePixelRatio);
  canvas.style.width = Math.round(VIEW_W * scale) + 'px';
  canvas.style.height = Math.round(VIEW_H * scale) + 'px';
  canvas.style.left = Math.round((innerWidth - VIEW_W * scale) / 2) + 'px';
  canvas.style.top = Math.round((innerHeight - VIEW_H * scale) / 2) + 'px';
  canvas.style.position = 'fixed';
  render();
}

function render() {
  const scale = canvas.width / VIEW_W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#0b2426';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawEscapeRoom(ctx, state, anyPanelOpen(state) || state.pickerOpen ? null : hoverId);
  drawHud(ctx, state);
  drawInventoryBar(ctx, state);
  if (state.noteOpen) drawDrawerNotePanel(ctx);
  if (state.journalOpen) drawKeeperJournalPanel(ctx, state);
  if (state.keypadOpen) drawSafeKeypadPanel(ctx, state);
  if (state.bookPanelOpen) drawBookshelfColourPanel(ctx, state);
  if (state.clockPanelOpen) drawConstellationClockPanel(ctx, state);
  if (state.dialPanelOpen) drawDoorDialPanel(ctx, state);
  if (state.pickerOpen) drawDifficultyPicker(ctx, state);
  drawEscapeBanner(ctx, state);
  drawNarrationStrip(ctx, state, hoverLabel, !isMuted());
  statusLine.textContent = state.objective + ' ' + state.message;
}

function toRoomCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

function announce(result, sound) {
  if (sound) sound();
  render();
  return result;
}

function clickRoomHotspot(id) {
  if (id === 'plant') {
    const before = state.plantSearched;
    const result = searchPlantPot(state);
    return announce(result, result.ok && !before ? playPickup : playClick);
  }
  if (id === 'lantern') {
    const result = takeHandLantern(state);
    return announce(result, result.ok ? playPickup : playClick);
  }
  if (id === 'drawer') {
    if (!state.drawerOpen) {
      const result = unlockDeskDrawer(state);
      return announce(result, result.ok ? playUnlock : playWrongCode);
    }
    const result = takeDrawerNote(state);
    return announce(result, result.ok ? playPickup : playClick);
  }
  if (id === 'safe') {
    if (!state.safeOpen) {
      openSafeKeypad(state);
      return announce({ ok: true }, playClick);
    }
    const result = takeJournalAndSilverKey(state);
    return announce(result, result.ok ? playJournalPage : playClick);
  }
  if (id === 'bookshelf') {
    if (state.booksOpen && !state.gearTaken) {
      const result = takeClockGear(state);
      return announce(result, result.ok ? playPickup : playClick);
    }
    const result = openBookshelfPanel(state);
    return announce(result, result.ok ? playClick : playWrongCode);
  }
  if (id === 'clock') {
    if (state.clockOpen && !state.ironKeyTaken) {
      const result = takeIronKey(state);
      return announce(result, result.ok ? playPickup : playClick);
    }
    openClockPanel(state);
    return announce({ ok: true }, playClick);
  }
  if (id === 'door') {
    if (state.doorOpen) return announce({ ok: true }, playClick);
    openDoorDialPanel(state);
    return announce({ ok: true }, playClick);
  }
  if (id === 'painting') {
    state.message = 'The harbour painting: count it, and mind the signal flags on the mast.';
    return announce({ ok: true }, playClick);
  }
  if (id === 'coat') {
    state.message = 'The keeper coat, still damp. He meant to come back for it.';
    return announce({ ok: true }, playClick);
  }
  state.message = 'Storm over the harbour. The only way out is the locked door.';
  return announce({ ok: true }, playClick);
}

function clickPanelButton(button) {
  if (button.id === 'panel-close') {
    closePanels(state);
    return announce({ ok: true }, playClick);
  }
  if (button.id.startsWith('difficulty-')) {
    const result = chooseDifficulty(state, button.id.slice(11));
    return announce(result, result.ok ? playUnlock : playWrongCode);
  }
  if (button.id.startsWith('key-')) {
    const label = button.label;
    if (label === 'CLEAR') {
      clearKeypadEntry(state);
      return announce({ ok: true }, playClick);
    }
    if (label === 'ENTER') {
      const result = submitKeypadCode(state);
      return announce(result, result.ok ? playUnlock : playWrongCode);
    }
    pressKeypadDigit(state, label);
    return announce({ ok: true }, playDialTurn);
  }
  if (button.id.startsWith('book-')) {
    const result = pressColouredBook(state, button.id.slice(5));
    return announce(result, result.ok ? (state.booksOpen ? playUnlock : playBookThud) : playWrongCode);
  }
  if (button.id === 'take-gear') {
    const result = takeClockGear(state);
    return announce(result, result.ok ? playPickup : playClick);
  }
  if (button.id === 'install-gear') {
    const result = installClockGear(state);
    return announce(result, result.ok ? playGearClick : playWrongCode);
  }
  if (button.id === 'hour-plus' || button.id === 'minute-plus') {
    const result = button.id === 'hour-plus' ? advanceClockHour(state) : advanceClockMinute(state);
    return announce(result, result.ok ? playDialTurn : playWrongCode);
  }
  if (button.id === 'strike-clock') {
    const result = submitClockTime(state);
    return announce(result, result.ok ? playClockChime : playWrongCode);
  }
  if (button.id === 'take-iron-key') {
    const result = takeIronKey(state);
    return announce(result, result.ok ? playPickup : playClick);
  }
  if (button.id.startsWith('dial-')) {
    cycleDoorDial(state, Number(button.id.slice(5)));
    return announce({ ok: true }, playDialTurn);
  }
  if (button.id === 'turn-key') {
    const result = unlockExitDoor(state);
    return announce(result, result.ok ? playMedalFanfare : playWrongCode);
  }
  return announce({ ok: true }, playClick);
}

function activePanelButtons() {
  if (state.pickerOpen) return difficultyButtons();
  if (state.keypadOpen) return keypadButtons();
  if (state.bookPanelOpen) return bookButtons();
  if (state.clockPanelOpen) {
    // only the buttons the panel actually draws in this state
    return clockButtons().filter((b) => state.clockOpen && !state.ironKeyTaken
      ? b.id === 'take-iron-key' || b.id === 'panel-close'
      : b.id !== 'take-iron-key');
  }
  if (state.dialPanelOpen) return dialButtons();
  if (state.journalOpen) return journalButtons();
  if (state.noteOpen) return noteButtons();
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const point = toRoomCoords(event);
  const spot = HOTSPOTS.find((h) => inside(point, h));
  hoverId = spot ? spot.id : null;
  hoverLabel = spot && !anyPanelOpen(state) && !state.pickerOpen ? spot.label : null;
  render();
});

canvas.addEventListener('click', (event) => {
  const point = toRoomCoords(event);
  if (state.escaped && inside(point, PLAY_AGAIN_BUTTON)) {
    state = createEscapeRoomState();
    return announce({ ok: true }, playClick);
  }
  if (inside(point, RESTART_BUTTON)) {
    state = createEscapeRoomState();
    return announce({ ok: true }, playClick);
  }
  if (inside(point, SOUND_BUTTON)) {
    setMuted(!isMuted());
    return announce({ ok: true }, playClick);
  }
  if (inside(point, JOURNAL_BUTTON)) {
    const result = openKeeperJournal(state);
    return announce(result, result.ok ? playJournalPage : playWrongCode);
  }
  if (inside(point, HINT_BUTTON)) {
    const result = askForHint(state);
    return announce(result, result.ok ? playClick : playWrongCode);
  }
  const panelButtons = activePanelButtons();
  if (panelButtons) {
    const button = panelButtons.find((b) => inside(point, b));
    if (button) return clickPanelButton(button);
    return announce({ ok: true }, playClick);
  }
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    if (inside(point, inventorySlotRect(i)) && state.inventory[i]) {
      selectInventoryItem(state, state.inventory[i]);
      return announce({ ok: true }, playClick);
    }
  }
  const spot = HOTSPOTS.find((h) => inside(point, h));
  if (spot) return clickRoomHotspot(spot.id);
  return announce({ ok: true }, playClick);
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closePanels(state);
    return announce({ ok: true }, playClick);
  }
  if (event.key.toLowerCase() === 'h') {
    askForHint(state);
    return announce({ ok: true }, playClick);
  }
  if (event.key.toLowerCase() === 'j') {
    openKeeperJournal(state);
    return announce({ ok: true }, playJournalPage);
  }
  if (!state.keypadOpen) return;
  if (/^[0-9]$/.test(event.key)) {
    pressKeypadDigit(state, event.key);
    return announce({ ok: true }, playDialTurn);
  }
  if (event.key === 'Backspace') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    return announce({ ok: true }, playClick);
  }
  if (event.key === 'Enter') {
    const result = submitKeypadCode(state);
    return announce(result, result.ok ? playUnlock : playWrongCode);
  }
});

addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

if (!shotName) {
  // the room breathes: lantern sway, dust drift, rain; the timer runs
  // only once a watch is chosen and stops at the open door
  const startedAt = performance.now();
  const animate = () => {
    state.animTime = (performance.now() - startedAt) / 1000;
    render();
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  setInterval(() => {
    if (state.difficulty && !state.escaped) state.seconds += 1;
  }, 1000);
}

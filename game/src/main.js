// main.js
// Boots Lantern Lock Room: fits the 1280x800 room to the window, routes
// mouse clicks to the room hotspots, the keypad and dial panels, the
// inventory slots and the HUD buttons, accepts keyboard digits on the
// keypad, runs the escape timer, and renders one deterministic frame for
// each ?shot= screenshot state with no animation and no randomness.

import {
  createEscapeRoomState, applyShotState, searchPlantPot, unlockDeskDrawer,
  takeDrawerNote, takeHandLantern, openSafeKeypad, pressKeypadDigit,
  clearKeypadEntry, submitKeypadCode, takeIronKey, openDoorDialPanel,
  cycleDoorDial, unlockExitDoor, askForHint, selectInventoryItem, closePanels,
} from './puzzle-state.js';
import { VIEW_W, VIEW_H, HOTSPOTS, drawEscapeRoom } from './room-rendering.js';
import { drawInventoryBar, inventorySlotRect, INVENTORY_SLOTS } from './inventory-and-clues.js';
import {
  keypadButtons, dialButtons, noteButtons,
  drawSafeKeypadPanel, drawDoorDialPanel, drawDrawerNotePanel,
} from './locks-and-keypad.js';
import {
  HINT_BUTTON, RESTART_BUTTON, PLAY_AGAIN_BUTTON,
  drawHud, drawNarrationStrip, drawEscapeBanner,
} from './hud-and-objective.js';
import {
  playClick, playPickup, playUnlock, playWrongCode, playDialTurn, playEscapeFanfare,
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
  drawEscapeRoom(ctx, state, state.keypadOpen || state.dialPanelOpen || state.noteOpen ? null : hoverId);
  drawHud(ctx, state);
  drawNarrationStrip(ctx, state, hoverLabel);
  drawInventoryBar(ctx, state);
  if (state.noteOpen) drawDrawerNotePanel(ctx);
  if (state.keypadOpen) drawSafeKeypadPanel(ctx, state);
  if (state.dialPanelOpen) drawDoorDialPanel(ctx, state);
  drawEscapeBanner(ctx, state);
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
    const result = takeIronKey(state);
    return announce(result, result.ok ? playPickup : playClick);
  }
  if (id === 'door') {
    if (state.doorOpen) return announce({ ok: true }, playClick);
    openDoorDialPanel(state);
    return announce({ ok: true }, playClick);
  }
  if (id === 'painting') {
    state.message = 'The harbour painting: count the waves, the moons, the stars, the lantern.';
    return announce({ ok: true }, playClick);
  }
  if (id === 'bookshelf') {
    state.message = 'Sea charts and tide tables. Nothing hidden between these pages.';
    return announce({ ok: true }, playClick);
  }
  state.message = 'Night over the harbour. The only way out is the locked door.';
  return announce({ ok: true }, playClick);
}

function clickPanelButton(button) {
  if (button.id === 'panel-close') {
    closePanels(state);
    return announce({ ok: true }, playClick);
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
  if (button.id.startsWith('dial-')) {
    cycleDoorDial(state, Number(button.id.slice(5)));
    return announce({ ok: true }, playDialTurn);
  }
  if (button.id === 'turn-key') {
    const result = unlockExitDoor(state);
    return announce(result, result.ok ? playEscapeFanfare : playWrongCode);
  }
  return announce({ ok: true }, playClick);
}

canvas.addEventListener('pointermove', (event) => {
  const point = toRoomCoords(event);
  const spot = HOTSPOTS.find((h) => inside(point, h));
  hoverId = spot ? spot.id : null;
  hoverLabel = spot && !state.keypadOpen && !state.dialPanelOpen && !state.noteOpen
    ? spot.label : null;
  if (shotName === 'cover') hoverLabel = 'Wall safe, keypad lock 2 of 3';
  render();
});

canvas.addEventListener('click', (event) => {
  const point = toRoomCoords(event);
  if (state.escaped && inside(point, PLAY_AGAIN_BUTTON)) {
    state = createEscapeRoomState();
    return announce({ ok: true }, playClick);
  }
  if (inside(point, HINT_BUTTON)) {
    askForHint(state);
    return announce({ ok: true }, playClick);
  }
  if (inside(point, RESTART_BUTTON)) {
    state = createEscapeRoomState();
    return announce({ ok: true }, playClick);
  }
  const panelButtons = state.keypadOpen ? keypadButtons()
    : state.dialPanelOpen ? dialButtons()
      : state.noteOpen ? noteButtons() : null;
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

if (shotName === 'cover') {
  hoverId = 'safe';
  hoverLabel = 'Wall safe, keypad lock 2 of 3';
}

addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

if (!shotName) {
  setInterval(() => {
    if (!state.escaped) {
      state.seconds += 1;
      render();
    }
  }, 1000);
}

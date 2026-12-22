// bookshelf-colour-lock.js
// Lock 3 of 5, the zoom panel: four big coloured signal books the player
// presses in the keeper journal's flag order (amber, teal, crimson,
// violet). The panel shows the journal clue strip, the sequence slots
// filling as correct books sink in, and the secret compartment with the
// brass clock gear once the order is right. A wrong book resets the
// sequence with a thud, which the pure logic in puzzle-state.js decides.

import { roundRect, drawSymbol, BOOK_HEX } from './room-rendering.js';
import { panelShell, drawPanelButton } from './locks-and-keypad.js';
import { BOOK_COLOURS } from './puzzle-state.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const BOOK_PANEL = { x: 240, y: 118, w: 800, h: 522 };

export function bookButtons() {
  const buttons = BOOK_COLOURS.map((colour, i) => ({
    id: 'book-' + colour, label: colour.toUpperCase(),
    x: 312 + i * 172, y: 306, w: 148, h: 176,
  }));
  buttons.push({ id: 'take-gear', label: 'TAKE THE CLOCK GEAR', x: 470, y: 556, w: 340, h: 58 });
  buttons.push({ id: 'panel-close', label: 'X', x: 976, y: 132, w: 48, h: 48 });
  return buttons;
}

export function drawBookshelfColourPanel(ctx, state) {
  panelShell(ctx, BOOK_PANEL, 'THE SIGNAL BOOKS',
    'Lock 3 of 5. Press the coloured books in flag order.');
  // journal clue strip: the flag order, readable without opening the journal
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Keeper journal: "Flags I fly when the light fails:"', 640, 226);
  BOOK_COLOURS.forEach((colour, i) => {
    const cx = 448 + i * 128;
    ctx.fillStyle = BOOK_HEX[colour];
    ctx.beginPath();
    ctx.moveTo(cx - 26, 244); ctx.lineTo(cx + 30, 254); ctx.lineTo(cx - 26, 272);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(colour.toUpperCase(), cx, 284);
    if (i < 3) {
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText('>', cx + 64, 258);
    }
  });
  // the four pressable books
  for (const button of bookButtons()) {
    if (!button.id.startsWith('book-')) continue;
    const colour = button.id.slice(5);
    const pressed = state.bookProgress.includes(colour) || state.booksOpen;
    const y = button.y + (pressed ? 16 : 0);
    roundRect(ctx, button.x, y, button.w, button.h - (pressed ? 16 : 0), 12);
    ctx.fillStyle = BOOK_HEX[colour];
    ctx.fill();
    ctx.lineWidth = pressed ? 6 : 4;
    ctx.strokeStyle = pressed ? AMBER : INK;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,214,0.9)';
    ctx.fillRect(button.x + 14, y + 16, button.w - 28, 6);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(colour[0].toUpperCase(), button.x + button.w / 2, y + 68);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(colour.toUpperCase(), button.x + button.w / 2, y + 114);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(pressed ? 'pressed in' : 'click to press', button.x + button.w / 2, y + 144);
  }
  if (!state.booksOpen) {
    ctx.fillStyle = '#bfe8e2';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.bookProgress.length + ' of 4 in flag order', 640, 516);
    for (let i = 0; i < 4; i++) {
      const cx = 544 + i * 64;
      ctx.fillStyle = state.bookProgress[i] ? BOOK_HEX[state.bookProgress[i]] : '#0b2426';
      ctx.beginPath(); ctx.arc(cx, 562, 22, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = AMBER; ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(state.bookProgress[i] ? state.bookProgress[i][0].toUpperCase() : '?', cx, 563);
    }
  }
  if (state.booksOpen && !state.gearTaken) {
    drawSymbol(ctx, 'gear', 392, 584, 54, AMBER);
    const take = bookButtons().find((b) => b.id === 'take-gear');
    drawPanelButton(ctx, take, '#f2703a', CREAM, 23);
  }
  const close = bookButtons().find((b) => b.id === 'panel-close');
  drawPanelButton(ctx, close, '#a63d2f', CREAM, 24);
}

// locks-and-keypad.js
// The zoom panels for lock 2 and lock 5: the safe keypad panel and the
// exit door symbol dial panel, plus the drawer note close-up. Panels are
// big and centred so a screenshot of one reads at a glance: the keypad
// shows the four digit slots and the clue order, the dial panel shows the
// three symbol dials and the iron key button. The shared panel shell and
// button painter are exported for the bookshelf, clock and journal panels.

import { roundRect, drawSymbol } from './room-rendering.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const KEYPAD_PANEL = { x: 690, y: 128, w: 420, h: 500 };
export const DIAL_PANEL = { x: 660, y: 150, w: 470, h: 440 };
export const NOTE_PANEL = { x: 330, y: 168, w: 620, h: 360 };

export function keypadButtons() {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'ENTER'];
  labels.forEach((label, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    buttons.push({ id: 'key-' + label, label, x: 736 + col * 118, y: 372 + row * 62, w: 104, h: 50 });
  });
  buttons.push({ id: 'panel-close', label: 'X', x: 1046, y: 142, w: 48, h: 48 });
  return buttons;
}

export function dialButtons() {
  const buttons = [];
  for (let i = 0; i < 3; i++) {
    buttons.push({ id: 'dial-' + i, label: 'dial ' + (i + 1), x: 716 + i * 138, y: 300, w: 118, h: 150 });
  }
  buttons.push({ id: 'turn-key', label: 'TURN THE IRON KEY', x: 740, y: 492, w: 310, h: 62 });
  buttons.push({ id: 'panel-close', label: 'X', x: 1066, y: 164, w: 48, h: 48 });
  return buttons;
}

export function noteButtons() {
  return [{ id: 'panel-close', label: 'X', x: 886, y: 182, w: 48, h: 48 }];
}

export function panelShell(ctx, panel, title, subtitle) {
  ctx.fillStyle = 'rgba(6,24,28,0.55)';
  ctx.fillRect(0, 66, 1280, 610);
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fillStyle = '#173f45';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = AMBER;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(title, panel.x + panel.w / 2, panel.y + 42);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText(subtitle, panel.x + panel.w / 2, panel.y + 78);
}

export function drawPanelButton(ctx, button, fill, textColor, fontSize = 26) {
  roundRect(ctx, button.x, button.y, button.w, button.h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = 'bold ' + fontSize + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

export function drawSafeKeypadPanel(ctx, state) {
  panelShell(ctx, KEYPAD_PANEL, 'SAFE KEYPAD', 'Lock 2 of 5. Four digits, count the painting.');
  // clue order icons: waves, moons, stars, lantern
  const clue = [['wave', 'WAVES'], ['moon', 'MOONS'], ['star', 'STARS'], ['lantern', 'LANTERN']];
  clue.forEach(([symbol, word], i) => {
    const cx = 772 + i * 86;
    drawSymbol(ctx, symbol, cx, 258, 44, AMBER);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(word, cx, 292);
    if (i < 3) {
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText('>', cx + 43, 258);
    }
  });
  // digit display slots
  for (let i = 0; i < 4; i++) {
    const x = 764 + i * 76;
    roundRect(ctx, x, 310, 62, 52, 9);
    ctx.fillStyle = '#0b2426';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = AMBER;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.keypadEntry[i] ?? '_', x + 31, 337);
  }
  for (const button of keypadButtons()) {
    if (button.id === 'panel-close') drawPanelButton(ctx, button, '#a63d2f', CREAM, 24);
    else if (button.label === 'ENTER') drawPanelButton(ctx, button, '#256b52', CREAM, 22);
    else if (button.label === 'CLEAR') drawPanelButton(ctx, button, '#7a4a2b', CREAM, 20);
    else drawPanelButton(ctx, button, CREAM, INK, 28);
  }
}

export function drawDoorDialPanel(ctx, state) {
  panelShell(ctx, DIAL_PANEL, 'EXIT DOOR DIALS', 'Lock 5 of 5. Click a dial to turn it.');
  const names = { sun: 'SUN', moon: 'MOON', star: 'STAR', wave: 'WAVE', key: 'KEY', lantern: 'LANTERN' };
  dialButtons().forEach((button) => {
    if (button.id.startsWith('dial-')) {
      const i = Number(button.id.slice(5));
      roundRect(ctx, button.x, button.y, button.w, button.h, 14);
      ctx.fillStyle = '#0b2426';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = AMBER;
      ctx.stroke();
      drawSymbol(ctx, state.dials[i], button.x + button.w / 2, button.y + 58, 74, CREAM);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(names[state.dials[i]], button.x + button.w / 2, button.y + 118);
      ctx.fillStyle = '#bfe8e2';
      ctx.font = '16px Georgia, serif';
      ctx.fillText('click to turn', button.x + button.w / 2, button.y + 140);
    } else if (button.id === 'turn-key') {
      const ready = state.inventory.includes('ironKey');
      drawPanelButton(ctx, button, ready ? '#f2703a' : '#5a6a6e', CREAM, 24);
    } else {
      drawPanelButton(ctx, button, '#a63d2f', CREAM, 24);
    }
  });
  if (!state.inventory.includes('ironKey')) {
    ctx.fillStyle = '#ffb3a0';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('You still need the iron key from the clock niche.', 895, 574);
  }
}

export function drawDrawerNotePanel(ctx) {
  ctx.fillStyle = 'rgba(6,24,28,0.55)';
  ctx.fillRect(0, 66, 1280, 610);
  roundRect(ctx, NOTE_PANEL.x, NOTE_PANEL.y, NOTE_PANEL.w, NOTE_PANEL.h, 14);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#8a5a33';
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('THE DRAWER NOTE', 640, 222);
  ctx.font = '25px Georgia, serif';
  ctx.fillText('The safe code is hiding in plain sight.', 640, 278);
  ctx.fillText('Count what the harbour painting shows:', 640, 318);
  const clue = [['wave', 'waves'], ['moon', 'moons'], ['star', 'stars'], ['lantern', 'lantern']];
  clue.forEach(([symbol, word], i) => {
    const cx = 448 + i * 128;
    drawSymbol(ctx, symbol, cx, 392, 58, '#a63d2f');
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(word, cx, 440);
  });
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('In that order. Four digits. Good luck.', 640, 492);
  for (const button of noteButtons()) drawPanelButton(ctx, button, '#a63d2f', CREAM, 24);
}

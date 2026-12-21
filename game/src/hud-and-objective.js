// hud-and-objective.js
// The heads-up display every screenshot must show: game title, the current
// objective in large type, three lock pips that fill in as locks open, the
// escape timer, a narration strip that says what just happened, and the
// hint and restart buttons. The win banner lives here too.

import { locksOpened } from './puzzle-state.js';
import { HUD_H, roundRect, drawSymbol } from './room-rendering.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const HINT_BUTTON = { id: 'hint', label: 'HINT', x: 1006, y: 656, w: 118, h: 32 };
export const RESTART_BUTTON = { id: 'restart', label: 'RESTART', x: 1136, y: 656, w: 128, h: 32 };
export const PLAY_AGAIN_BUTTON = { id: 'restart', label: 'PLAY AGAIN', x: 440, y: 470, w: 240, h: 58 };

export function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m + ':' + String(s).padStart(2, '0');
}

function drawLockPips(ctx, state) {
  const opened = [state.drawerOpen, state.safeOpen, state.doorOpen];
  const names = ['DRAWER', 'SAFE', 'DOOR'];
  opened.forEach((isOpen, i) => {
    const cx = 934 + i * 62;
    ctx.fillStyle = isOpen ? '#256b52' : '#7a2f22';
    ctx.beginPath();
    ctx.arc(cx, 26, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = AMBER;
    ctx.stroke();
    drawSymbol(ctx, isOpen ? 'star' : 'key', cx, 26, 24, CREAM);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(names[i], cx, 56);
  });
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LOCKS ' + locksOpened(state) + '/3', 812, 26);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#0b2426';
  ctx.fillRect(0, 0, 1280, HUD_H);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, HUD_H - 4, 1280, 4);
  drawSymbol(ctx, 'lantern', 42, 33, 46, AMBER);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('LANTERN LOCK ROOM', 76, 25);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText('one room, three locks, escape', 78, 50);
  // objective, large enough to read in a contact sheet
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('OBJECTIVE', 404, 14);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 19px Georgia, serif';
  const words = state.objective.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + word : word;
    if (ctx.measureText(trial).width > 384 && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, 404, 33 + i * 20));
  drawLockPips(ctx, state);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('TIME', 1256, 16);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(formatTimer(state.seconds), 1256, 42);
}

function drawStripButton(ctx, button) {
  roundRect(ctx, button.x, button.y, button.w, button.h, 8);
  ctx.fillStyle = '#f2703a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

export function drawNarrationStrip(ctx, state, hoverLabel) {
  ctx.fillStyle = 'rgba(11,36,38,0.94)';
  ctx.fillRect(0, 652, 1280, 40);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, 652, 1280, 3);
  ctx.fillStyle = hoverLabel ? '#ffe9a8' : CREAM;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const text = hoverLabel ? '▸ ' + hoverLabel : state.message;
  let shown = text;
  while (ctx.measureText(shown).width > 962 && shown.length > 10) shown = shown.slice(0, -2);
  if (shown !== text) shown = shown.trimEnd() + '…';
  ctx.fillText(shown, 24, 673);
  drawStripButton(ctx, HINT_BUTTON);
  drawStripButton(ctx, RESTART_BUTTON);
}

export function drawEscapeBanner(ctx, state) {
  if (!state.escaped) return;
  roundRect(ctx, 250, 238, 620, 310, 20);
  ctx.fillStyle = 'rgba(23,63,69,0.96)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = AMBER;
  ctx.stroke();
  drawSymbol(ctx, 'sun', 560, 312, 74, AMBER);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('YOU ESCAPED!', 560, 386);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('All three locks open in ' + formatTimer(state.seconds) +
    ' · ' + state.moves + ' moves · ' + state.hintsUsed + ' hints', 560, 434);
  roundRect(ctx, PLAY_AGAIN_BUTTON.x, PLAY_AGAIN_BUTTON.y, PLAY_AGAIN_BUTTON.w, PLAY_AGAIN_BUTTON.h, 12);
  ctx.fillStyle = '#f2703a';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(PLAY_AGAIN_BUTTON.label, 560, 500);
}

// hud-and-objective.js
// The heads-up display every screenshot must show: game title, the chosen
// watch (Keeper, Storm or Midnight) with its score multiplier, the current
// objective in large type, five lock pips that fill in as the chain opens,
// the escape timer against par, a narration strip that says what just
// happened, and the journal, hint, sound and restart buttons. The escape
// banner with final score, medal and statistics lives here too.

import { locksOpened, difficultyOf, computeScoreAndMedal, TOTAL_LOCKS } from './puzzle-state.js';
import { HUD_H, roundRect, drawSymbol } from './room-rendering.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const JOURNAL_BUTTON = { id: 'journal', label: 'JOURNAL', x: 724, y: 656, w: 128, h: 32 };
export const HINT_BUTTON = { id: 'hint', label: 'HINT', x: 860, y: 656, w: 96, h: 32 };
export const SOUND_BUTTON = { id: 'sound', label: 'SOUND', x: 964, y: 656, w: 128, h: 32 };
export const RESTART_BUTTON = { id: 'restart', label: 'RESTART', x: 1100, y: 656, w: 164, h: 32 };
export const PLAY_AGAIN_BUTTON = { id: 'restart', label: 'PLAY AGAIN', x: 520, y: 556, w: 240, h: 58 };

export function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m + ':' + String(s).padStart(2, '0');
}

function drawLockPips(ctx, state) {
  const opened = [state.drawerOpen, state.safeOpen, state.booksOpen, state.clockOpen, state.doorOpen];
  const names = ['DRAWER', 'SAFE', 'BOOKS', 'CLOCK', 'DOOR'];
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LOCKS ' + locksOpened(state) + '/' + TOTAL_LOCKS, 906, 13);
  opened.forEach((isOpen, i) => {
    const cx = 796 + i * 56;
    ctx.fillStyle = isOpen ? '#256b52' : '#7a2f22';
    ctx.beginPath();
    ctx.arc(cx, 34, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = AMBER;
    ctx.stroke();
    if (isOpen) drawSymbol(ctx, 'star', cx, 34, 20, CREAM);
    else {
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(String(i + 1), cx, 35);
    }
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(names[i], cx, 57);
  });
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#0b2426';
  ctx.fillRect(0, 0, 1280, HUD_H);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, HUD_H - 4, 1280, 4);
  drawSymbol(ctx, 'lantern', 40, 33, 46, AMBER);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('LANTERN LOCK ROOM', 72, 24);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#ffb347';
  const watch = state.difficulty
    ? difficultyOf(state).name.toUpperCase() + ' WATCH · SCORE x' + difficultyOf(state).multiplier
    : 'FIVE CHAINED LOCKS · ONE ROOM';
  ctx.fillText(watch, 74, 49);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('OBJECTIVE', 372, 13);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 18px Georgia, serif';
  const words = state.objective.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + word : word;
    if (ctx.measureText(trial).width > 372 && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, 372, 31 + i * 19));
  drawLockPips(ctx, state);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('TIME', 1256, 13);
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText(formatTimer(state.seconds), 1256, 38);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText(state.difficulty ? 'par ' + formatTimer(difficultyOf(state).parSeconds) : 'choose a watch', 1256, 58);
}

function drawStripButton(ctx, button, fill, label) {
  roundRect(ctx, button.x, button.y, button.w, button.h, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label || button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

export function drawNarrationStrip(ctx, state, hoverLabel, soundOn) {
  ctx.fillStyle = 'rgba(11,36,38,0.94)';
  ctx.fillRect(0, 652, 1280, 40);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, 652, 1280, 3);
  ctx.fillStyle = hoverLabel ? '#ffe9a8' : CREAM;
  const text = hoverLabel ? '▸ ' + hoverLabel : state.message;
  let size = 20;
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  while (ctx.measureText(text).width > 688 && size > 15) {
    size -= 1;
    ctx.font = 'bold ' + size + 'px Georgia, serif';
  }
  let shown = text;
  while (ctx.measureText(shown).width > 688 && shown.length > 10) shown = shown.slice(0, -2);
  if (shown !== text) shown = shown.trimEnd() + '…';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(shown, 24, 673);
  drawStripButton(ctx, JOURNAL_BUTTON, state.journalTaken ? '#256b52' : '#5a6a6e');
  const hintsLeft = state.difficulty ? difficultyOf(state).hints - state.hintsUsed : 0;
  drawStripButton(ctx, HINT_BUTTON, '#f2703a',
    state.difficulty ? 'HINT ' + Math.max(0, hintsLeft) : 'HINT');
  drawStripButton(ctx, SOUND_BUTTON, '#173f45', soundOn ? 'SOUND ON' : 'SOUND OFF');
  drawStripButton(ctx, RESTART_BUTTON, '#f2703a');
}

// The ending: dawn door behind, medal, final score and the full record
// of the watch, so the escape screenshot carries the whole result.
export function drawEscapeBanner(ctx, state) {
  if (!state.escaped) return;
  const result = computeScoreAndMedal(state);
  const diff = difficultyOf(state);
  roundRect(ctx, 255, 138, 770, 500, 20);
  ctx.fillStyle = 'rgba(23,63,69,0.95)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = AMBER;
  ctx.stroke();
  drawSymbol(ctx, 'sun', 640, 208, 78, AMBER);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('YOU ESCAPED!', 640, 282);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText('Dawn over the harbour. Somewhere below, a light still burns.', 640, 326);
  // medal disc
  const medalColour = result.medal.startsWith('Gold') ? '#e9b44c'
    : result.medal.startsWith('Silver') ? '#cfd8d3' : '#c47b4a';
  ctx.fillStyle = medalColour;
  ctx.beginPath(); ctx.arc(408, 420, 52, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  drawSymbol(ctx, 'lantern', 408, 420, 62, '#7a4a12');
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(result.medal.toUpperCase(), 408, 496);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('SCORE', 780, 372);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(String(result.score), 780, 424);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText(diff.name + ' watch x' + diff.multiplier + ' · locks ' +
    locksOpened(state) + '/' + TOTAL_LOCKS, 780, 472);
  ctx.fillText('time ' + formatTimer(state.seconds) + ' of par ' + formatTimer(diff.parSeconds) +
    ' · hints ' + state.hintsUsed + ' · moves ' + state.moves, 780, 502);
  roundRect(ctx, PLAY_AGAIN_BUTTON.x, PLAY_AGAIN_BUTTON.y, PLAY_AGAIN_BUTTON.w, PLAY_AGAIN_BUTTON.h, 12);
  ctx.fillStyle = '#f2703a';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(PLAY_AGAIN_BUTTON.label, 640, PLAY_AGAIN_BUTTON.y + 30);
}

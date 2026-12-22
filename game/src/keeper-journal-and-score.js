// keeper-journal-and-score.js
// The keeper's story layer: the difficulty picker that opens the game
// (Keeper, Storm or Midnight, each with its par time, hint allowance and
// score multiplier), the readable two-page journal found in the safe
// that carries the book flag order and the clock hour, and the medal
// names the final score is judged by. Score arithmetic itself lives in
// puzzle-state.js so the Node solve test can verify it.

import { roundRect, drawSymbol, BOOK_HEX } from './room-rendering.js';
import { drawPanelButton } from './locks-and-keypad.js';
import { DIFFICULTIES, BOOK_COLOURS } from './puzzle-state.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const PICKER_PANEL = { x: 150, y: 462, w: 980, h: 186 };
export const JOURNAL_PANEL = { x: 190, y: 100, w: 900, h: 540 };

export function difficultyButtons() {
  return ['keeper', 'storm', 'midnight'].map((id, i) => ({
    id: 'difficulty-' + id, label: DIFFICULTIES[id].name.toUpperCase(),
    x: 182 + i * 322, y: 566, w: 298, h: 68,
  }));
}

export function journalButtons() {
  return [{ id: 'panel-close', label: 'X', x: 1026, y: 114, w: 48, h: 48 }];
}

// The opening band over the room: story hook, the five-lock chain, and
// the three watches to choose from. The lock plaques stay visible above.
export function drawDifficultyPicker(ctx, state) {
  const p = PICKER_PANEL;
  ctx.fillStyle = 'rgba(6,24,28,0.15)';
  ctx.fillRect(0, 66, 1280, 586);
  roundRect(ctx, p.x, p.y, p.w, p.h, 18);
  ctx.fillStyle = 'rgba(23,63,69,0.97)';
  ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = AMBER; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText("THE KEEPER'S LAST WATCH", 640, p.y + 30);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText('Five chained locks: drawer, safe, signal books, constellation clock, exit door.', 640, p.y + 62);
  // chain strip with numbered lock pips
  const names = ['DRAWER', 'SAFE', 'BOOKS', 'CLOCK', 'DOOR'];
  names.forEach((name, i) => {
    const cx = 308 + i * 152;
    ctx.fillStyle = '#7a2f22';
    ctx.beginPath(); ctx.arc(cx, p.y + 88, 15, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = AMBER; ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, p.y + 89);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, cx + 22, p.y + 89);
    if (i < 4) {
      ctx.fillStyle = AMBER;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('>', cx + 122, p.y + 89);
    }
  });
  ctx.textAlign = 'center';
  for (const button of difficultyButtons()) {
    const diff = DIFFICULTIES[button.id.slice(11)];
    const featured = diff.id === 'storm';
    roundRect(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.fillStyle = featured ? '#f2703a' : CREAM;
    ctx.fill();
    ctx.lineWidth = featured ? 5 : 4;
    ctx.strokeStyle = featured ? AMBER : INK;
    ctx.stroke();
    ctx.fillStyle = featured ? CREAM : INK;
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(diff.name.toUpperCase() + '  x' + diff.multiplier, button.x + button.w / 2, button.y + 22);
    ctx.font = '16px Georgia, serif';
    ctx.fillText(diff.blurb.split('. ')[1] || diff.blurb, button.x + button.w / 2, button.y + 48);
  }
}

// Two journal pages: the keeper's last entries, with both late clues
// drawn large, the signal flag order and the hour the light went out.
export function drawKeeperJournalPanel(ctx, state) {
  const p = JOURNAL_PANEL;
  ctx.fillStyle = 'rgba(6,24,28,0.55)';
  ctx.fillRect(0, 66, 1280, 586);
  roundRect(ctx, p.x, p.y, p.w, p.h, 16);
  ctx.fillStyle = '#8a5a33';
  ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = AMBER; ctx.stroke();
  roundRect(ctx, p.x + 24, p.y + 24, 408, p.h - 48, 10);
  ctx.fillStyle = '#fff3d6'; ctx.fill();
  roundRect(ctx, p.x + 468, p.y + 24, 408, p.h - 48, 10);
  ctx.fillStyle = '#fdf6df'; ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText("KEEPER'S JOURNAL", p.x + 228, p.y + 66);
  ctx.font = 'italic 20px Georgia, serif';
  const leftLines = [
    '"Storm night. I locked the room',
    'the way I always do, five locks,',
    'each one feeding the next, and',
    'went down to the harbour light.',
    '',
    'If you are reading this, the',
    'light failed and I did not',
    'come back. Work the chain in',
    'order. Nothing here is wasted."',
  ];
  leftLines.forEach((line, i) => ctx.fillText(line, p.x + 228, p.y + 122 + i * 34));
  drawSymbol(ctx, 'lantern', p.x + 228, p.y + 452, 62, '#a63d2f');
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText('THE TWO CLUES', p.x + 672, p.y + 66);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Signal flags, in the order I fly them:', p.x + 672, p.y + 116);
  BOOK_COLOURS.forEach((colour, i) => {
    const cx = p.x + 540 + i * 92;
    ctx.fillStyle = BOOK_HEX[colour];
    ctx.beginPath();
    ctx.moveTo(cx - 30, p.y + 146); ctx.lineTo(cx + 34, p.y + 158); ctx.lineTo(cx - 30, p.y + 178);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(colour.toUpperCase(), cx, p.y + 204);
  });
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press the books in that order.', p.x + 672, p.y + 244);
  ctx.fillText('The harbour light went out at', p.x + 672, p.y + 306);
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillStyle = '#a63d2f';
  ctx.fillText('11:45', p.x + 672, p.y + 360);
  ctx.fillStyle = INK;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Set the constellation clock to', p.x + 672, p.y + 420);
  ctx.fillText('that hour. The door key sleeps below.', p.x + 672, p.y + 452);
  for (const button of journalButtons()) drawPanelButton(ctx, button, '#a63d2f', CREAM, 24);
}

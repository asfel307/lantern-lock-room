// constellation-clock-lock.js
// Lock 4 of 5, the zoom panel: the keeper's constellation clock, star
// markers for hours, frozen until the brass gear from the bookshelf is
// fitted. The player advances the hour and quarter-hour hands to 11:45,
// the moment the journal says the harbour light went out, and strikes
// the clock. The journal clue card sits inside the panel so the target
// hour is always readable, and the niche with the iron key opens below.

import { roundRect, drawSymbol } from './room-rendering.js';
import { panelShell, drawPanelButton } from './locks-and-keypad.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const CLOCK_PANEL = { x: 220, y: 108, w: 840, h: 534 };

export function clockButtons() {
  return [
    { id: 'install-gear', label: 'FIT THE GEAR', x: 300, y: 540, w: 210, h: 56 },
    { id: 'hour-plus', label: 'HOUR +1', x: 526, y: 540, w: 170, h: 56 },
    { id: 'minute-plus', label: 'MIN +15', x: 712, y: 540, w: 170, h: 56 },
    { id: 'strike-clock', label: 'STRIKE', x: 898, y: 540, w: 140, h: 56 },
    { id: 'take-iron-key', label: 'TAKE THE IRON KEY', x: 470, y: 540, w: 340, h: 56 },
    { id: 'panel-close', label: 'X', x: 996, y: 122, w: 48, h: 48 },
  ];
}

function formatClock(state) {
  return state.clockHour + ':' + String(state.clockMinute).padStart(2, '0');
}

export function drawConstellationClockPanel(ctx, state) {
  panelShell(ctx, CLOCK_PANEL, 'CONSTELLATION CLOCK',
    'Lock 4 of 5. Fit the gear, set the hands, strike the hour.');
  // the clock face, star hour markers
  const cx = 460, cy = 356, r = 138;
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#102a3d';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = AMBER; ctx.stroke();
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    drawSymbol(ctx, 'star', cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26),
      h % 3 === 0 ? 34 : 21, '#ffe9a8');
    if (h % 3 === 0) {
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(h === 0 ? 12 : h), cx + Math.cos(a) * (r - 56), cy + Math.sin(a) * (r - 56));
    }
  }
  const hourAngle = ((state.clockHour % 12) + state.clockMinute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = state.clockMinute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = CREAM; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 72, cy + Math.sin(hourAngle) * 72); ctx.stroke();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 104, cy + Math.sin(minuteAngle) * 104); ctx.stroke();
  ctx.fillStyle = '#f2703a';
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  if (state.gearInstalled) {
    drawSymbol(ctx, 'gear', cx + 108, cy + 108, 52, AMBER);
    ctx.fillStyle = '#bfe8e2';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('gear fitted', cx + 108, cy + 148);
  } else {
    ctx.fillStyle = '#ffb3a0';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('gear missing, hands frozen', cx, cy + r + 34);
  }
  // digital readout of the hands
  roundRect(ctx, cx - 86, 218, 172, 54, 10);
  ctx.fillStyle = '#0b2426'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = AMBER; ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(formatClock(state), cx, 246);
  // journal clue card inside the panel
  roundRect(ctx, 660, 218, 360, 286, 14);
  ctx.fillStyle = '#fff3d6'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#8a5a33'; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('FROM THE JOURNAL', 840, 252);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('"Storm took the harbour light', 840, 300);
  ctx.fillText('at eleven forty-five. I set', 840, 332);
  ctx.fillText('this clock to remember, and', 840, 364);
  ctx.fillText('hid the door key beneath it."', 840, 396);
  drawSymbol(ctx, 'moon', 770, 452, 44, '#a63d2f');
  ctx.fillStyle = INK;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('11:45', 856, 452);
  // niche strip
  if (state.clockOpen && !state.ironKeyTaken) {
    drawSymbol(ctx, 'key', 392, 568, 58, '#d9e6e2');
    const take = clockButtons().find((b) => b.id === 'take-iron-key');
    drawPanelButton(ctx, take, '#f2703a', CREAM, 23);
  } else {
    for (const button of clockButtons()) {
      if (button.id === 'take-iron-key') continue;
      if (button.id === 'panel-close') drawPanelButton(ctx, button, '#a63d2f', CREAM, 24);
      else if (button.id === 'install-gear') {
        drawPanelButton(ctx, button, state.gearInstalled ? '#5a6a6e' : '#256b52', CREAM, 21);
      } else if (button.id === 'strike-clock') drawPanelButton(ctx, button, '#f2703a', CREAM, 23);
      else drawPanelButton(ctx, button, CREAM, INK, 22);
    }
  }
  const close = clockButtons().find((b) => b.id === 'panel-close');
  drawPanelButton(ctx, close, '#a63d2f', CREAM, 24);
}

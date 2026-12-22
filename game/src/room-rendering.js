// room-rendering.js
// Draws the whole escape room in one 1280x800 frame: teal wall, a swaying
// hanging lantern with drifting dust motes in its light, the storm window,
// the harbour painting that hides the safe code and the signal flag order
// in plain sight, and all five locks at once: desk drawer (1), wall safe
// keypad (2), coloured bookshelf (3), constellation clock (4) and the
// exit door symbol dials (5). Every lock carries a numbered plaque so a
// screenshot reads at thumbnail size. All art is flat canvas shapes.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HUD_H = 66;
export const INVENTORY_Y = 692;

export const HOTSPOTS = [
  { id: 'clock', label: 'Constellation clock, lock 4 of 5', x: 812, y: 116, w: 178, h: 208 },
  { id: 'bookshelf', label: 'Coloured bookshelf, lock 3 of 5', x: 556, y: 112, w: 216, h: 262 },
  { id: 'painting', label: 'Harbour painting, clues in plain sight', x: 244, y: 100, w: 280, h: 248 },
  { id: 'safe', label: 'Wall safe, keypad lock 2 of 5', x: 806, y: 372, w: 190, h: 196 },
  { id: 'door', label: 'Exit door, dial lock 5 of 5', x: 1024, y: 104, w: 216, h: 528 },
  { id: 'drawer', label: 'Desk drawer, lock 1 of 5', x: 238, y: 440, w: 232, h: 116 },
  { id: 'lantern', label: 'Hand lantern on the desk', x: 118, y: 346, w: 106, h: 104 },
  { id: 'plant', label: 'Potted fern, search the soil', x: 492, y: 420, w: 128, h: 210 },
  { id: 'coat', label: 'The keeper coat, still damp', x: 676, y: 392, w: 104, h: 238 },
  { id: 'window', label: 'Window, storm over the harbour', x: 36, y: 104, w: 184, h: 246 },
];

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';
const ORANGE = '#f2703a';
export const BOOK_HEX = { amber: '#e9a13b', teal: '#2e8f86', crimson: '#b83a32', violet: '#7a4a9c' };

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function box(ctx, x, y, w, h, fill, strokeWidth = 5) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function labelPlaque(ctx, text, cx, y, fill = '#173f45') {
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  box(ctx, cx - w / 2, y, w, 32, fill, 3);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 17);
}

function lockPlaque(ctx, number, name, cx, y, open) {
  labelPlaque(ctx, 'LOCK ' + number + (open ? ' OPEN · ' : ' · ') + name,
    cx, y, open ? '#256b52' : '#173f45');
}

export function drawSymbol(ctx, symbol, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, size / 7);
  if (symbol === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.44, Math.sin(a) * size * 0.44);
      ctx.lineTo(Math.cos(a) * size * 0.58, Math.sin(a) * size * 0.58);
      ctx.stroke();
    }
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.46, Math.PI * 0.3, Math.PI * 1.7);
    ctx.quadraticCurveTo(-size * 0.04, 0, Math.cos(Math.PI * 0.3) * size * 0.46, Math.sin(Math.PI * 0.3) * size * 0.46);
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size * 0.52 : size * 0.22;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'wave') {
    ctx.lineCap = 'round';
    for (const dy of [-size * 0.22, size * 0.14]) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.52, dy);
      ctx.quadraticCurveTo(-size * 0.26, dy - size * 0.3, 0, dy);
      ctx.quadraticCurveTo(size * 0.26, dy + size * 0.3, size * 0.52, dy);
      ctx.stroke();
    }
  } else if (symbol === 'key') {
    ctx.beginPath(); ctx.arc(-size * 0.24, 0, size * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(size * 0.52, 0);
    ctx.moveTo(size * 0.36, 0); ctx.lineTo(size * 0.36, size * 0.26);
    ctx.moveTo(size * 0.52, 0); ctx.lineTo(size * 0.52, size * 0.34);
    ctx.stroke();
  } else if (symbol === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(size * 0.3, -size * 0.11, size * 0.24, size * 0.22);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#173f45';
    ctx.beginPath(); ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'journal') {
    box(ctx, -size * 0.34, -size * 0.44, size * 0.68, size * 0.88, color, 3);
    ctx.fillStyle = CREAM;
    ctx.fillRect(-size * 0.22, -size * 0.32, size * 0.44, size * 0.64);
    drawSymbol(ctx, 'lantern', 0, 0, size * 0.42, '#a63d2f');
  } else {
    // lantern
    box(ctx, -size * 0.3, -size * 0.42, size * 0.6, size * 0.84, color, 3);
    ctx.fillStyle = '#fff7cf';
    ctx.beginPath(); ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, HUD_H, 0, 560);
  wall.addColorStop(0, '#17545c');
  wall.addColorStop(1, '#0f3d44');
  ctx.fillStyle = wall;
  ctx.fillRect(0, HUD_H, VIEW_W, 560 - HUD_H);
  ctx.fillStyle = '#0b2f35';
  ctx.fillRect(0, 520, VIEW_W, 12);
  ctx.fillStyle = 'rgba(255,243,214,0.16)';
  ctx.fillRect(0, 92, VIEW_W, 4);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(0, 560, VIEW_W, INVENTORY_Y - 560);
  ctx.strokeStyle = 'rgba(40,20,8,0.55)';
  ctx.lineWidth = 3;
  for (let x = -80; x < VIEW_W + 80; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, INVENTORY_Y); ctx.lineTo(x + 70, 560); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 596); ctx.lineTo(VIEW_W, 596); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 638); ctx.lineTo(VIEW_W, 638); ctx.stroke();
  box(ctx, 430, 592, 420, 68, '#a63d2f', 4);
  box(ctx, 452, 604, 376, 44, '#c65a3a', 3);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('~  ~  ~', 640, 627);
}

// The hanging lantern sways on its chain; dust motes drift through the
// warm light so even a still screenshot shows the room is alive.
function drawSwayingLanternAndDust(ctx, state) {
  const t = state.animTime || 0;
  const pivotX = 532, pivotY = HUD_H, chain = 86;
  const angle = Math.sin(t * 1.35) * 0.09;
  const cx = pivotX + Math.sin(angle) * chain;
  const cy = pivotY + Math.cos(angle) * chain;
  const glow = ctx.createRadialGradient(cx, cy + 20, 24, cx, cy + 20, 540);
  glow.addColorStop(0, 'rgba(255,190,90,0.40)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(40, HUD_H, 1200, 560);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(cx, cy - 34); ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  box(ctx, -30, -34, 60, 78, '#8a4b1f', 5);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(0, 5, 23, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.arc(0, 12, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // deterministic dust: fixed seeds, slow drift, brighter near the light
  for (let i = 0; i < 80; i++) {
    const seedX = (i * 173) % 1180 + 50;
    const seedY = (i * 97) % 500 + 96;
    const dx = Math.sin(t * 0.35 + i * 1.7) * 14;
    const dy = Math.cos(t * 0.28 + i * 2.3) * 10;
    const near = Math.max(0, 1 - Math.hypot(seedX - cx, seedY - cy) / 520);
    ctx.fillStyle = 'rgba(255,233,168,' + (0.16 + near * 0.55).toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(seedX + dx, seedY + dy, 1.6 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStormWindow(ctx, state) {
  box(ctx, 36, 104, 184, 246, '#102a3d', 8);
  ctx.fillStyle = '#f6e7bd';
  ctx.beginPath(); ctx.arc(166, 156, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#102a3d';
  ctx.beginPath(); ctx.arc(181, 147, 24, 0, Math.PI * 2); ctx.fill();
  for (const [sx, sy] of [[66, 138], [98, 192], [62, 246], [182, 262]]) {
    drawSymbol(ctx, 'star', sx, sy, 21, '#ffe9a8');
  }
  // rain streaks, slanted by the storm wind
  ctx.strokeStyle = 'rgba(191,232,226,0.65)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  const drift = ((state.animTime || 0) * 60) % 46;
  for (let i = 0; i < 9; i++) {
    const rx = 54 + i * 19;
    const ry = 118 + ((i * 53 + drift) % 190);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 24); ctx.stroke();
  }
  ctx.fillStyle = '#17545c';
  ctx.fillRect(44, 286, 168, 56);
  ctx.strokeStyle = '#bfe8e2'; ctx.lineWidth = 4;
  for (const [wx, wy] of [[72, 306], [128, 322], [180, 304]]) {
    ctx.beginPath(); ctx.moveTo(wx - 20, wy);
    ctx.quadraticCurveTo(wx, wy - 14, wx + 20, wy); ctx.stroke();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(128, 104); ctx.lineTo(128, 350); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 227); ctx.lineTo(220, 227); ctx.stroke();
  labelPlaque(ctx, 'STORM HARBOUR', 128, 70);
}

// The clue in plain sight. Counts, in the drawer note order: seven waves,
// two moons, four stars, one lantern, the safe code. The signal flags on
// the mast fly amber, teal, crimson, violet, the bookshelf order.
function drawHarbourPaintingClue(ctx) {
  box(ctx, 244, 100, 280, 248, '#5d3a1e', 9);
  box(ctx, 260, 116, 248, 216, '#14324a', 3);
  drawSymbol(ctx, 'moon', 302, 154, 42, '#f6e7bd');
  drawSymbol(ctx, 'moon', 466, 148, 34, '#f6e7bd');
  for (const [sx, sy] of [[352, 136], [400, 170], [294, 200], [478, 196]]) {
    drawSymbol(ctx, 'star', sx, sy, 25, '#ffe9a8');
  }
  ctx.fillStyle = '#1b6a72';
  ctx.fillRect(264, 232, 240, 96);
  const waves = [[294, 254], [350, 254], [406, 254], [462, 254], [322, 292], [382, 292], [442, 292]];
  for (const [wx, wy] of waves) drawSymbol(ctx, 'wave', wx, wy, 38, '#dff7f2');
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath();
  ctx.moveTo(356, 234); ctx.lineTo(424, 234); ctx.lineTo(410, 254); ctx.lineTo(368, 254);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(390, 234); ctx.lineTo(390, 190); ctx.stroke();
  drawSymbol(ctx, 'lantern', 390, 178, 32, AMBER);
  // signal flags: amber, teal, crimson, violet
  ctx.strokeStyle = CREAM; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(390, 192); ctx.lineTo(486, 214); ctx.stroke();
  ['amber', 'teal', 'crimson', 'violet'].forEach((colour, i) => {
    const fx = 404 + i * 22, fy = 196 + i * 5;
    ctx.fillStyle = BOOK_HEX[colour];
    ctx.beginPath();
    ctx.moveTo(fx, fy); ctx.lineTo(fx + 20, fy + 4); ctx.lineTo(fx, fy + 16);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  });
  labelPlaque(ctx, 'THE HARBOUR, COUNT IT', 384, 356);
}

// Lock 3 in the room: ordinary books above, the four big signal books in
// the middle, and the secret compartment below the silver clasp.
function drawBookshelfColourLock(ctx, state) {
  lockPlaque(ctx, 3, 'BOOKS', 664, 74, state.booksOpen);
  box(ctx, 556, 112, 216, 262, '#5d3a1e', 7);
  const spineColors = ['#c65a3a', '#e9b44c', '#3f8f7a', '#7a4a8c', '#d96c47', '#2e6f8e', '#a63d2f'];
  for (let i = 0; i < 7; i++) {
    const bx = 570 + i * 27;
    const bh = 42 + ((i * 7) % 12);
    box(ctx, bx, 176 - bh, 21, bh, spineColors[i], 3);
  }
  ctx.fillStyle = '#3d2612';
  ctx.fillRect(564, 176, 200, 8);
  // the four signal books, big and named by colour
  ['amber', 'teal', 'crimson', 'violet'].forEach((colour, i) => {
    const bx = 574 + i * 48;
    const pressed = state.bookProgress.includes(colour) || state.booksOpen;
    box(ctx, bx, pressed ? 202 : 194, 40, 68, BOOK_HEX[colour], 4);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(colour[0].toUpperCase(), bx + 20, (pressed ? 202 : 194) + 24);

  });
  ctx.fillStyle = '#3d2612';
  ctx.fillRect(564, 270, 200, 8);
  // secret compartment with the silver clasp
  box(ctx, 574, 286, 180, 72, state.booksOpen ? '#12262b' : '#6e4525', 5);
  if (state.booksOpen) {
    if (!state.gearTaken) drawSymbol(ctx, 'gear', 664, 322, 56, AMBER);
    else {
      ctx.fillStyle = 'rgba(255,243,214,0.85)';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('gear taken', 664, 322);
    }
  } else {
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SECRET COMPARTMENT', 664, 306);
    drawSymbol(ctx, 'key', 664, 336, 36, state.booksClaspOpen ? '#3f8f7a' : '#d9e6e2');
  }
}

// Lock 4 in the room: a constellation clock, star markers for hours, and
// the niche beneath it that springs open at the journal's hour.
function drawConstellationClockLock(ctx, state) {
  lockPlaque(ctx, 4, 'CLOCK', 901, 74, state.clockOpen);
  const cx = 901, cy = 196, r = 74;
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#102a3d';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = AMBER; ctx.stroke();
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    drawSymbol(ctx, 'star', cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16),
      h % 3 === 0 ? 20 : 13, '#ffe9a8');
  }
  const hourAngle = ((state.clockHour % 12) + state.clockMinute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = state.clockMinute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = CREAM; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 38, cy + Math.sin(hourAngle) * 38); ctx.stroke();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 56, cy + Math.sin(minuteAngle) * 56); ctx.stroke();
  ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  if (state.gearInstalled) drawSymbol(ctx, 'gear', cx + 52, cy + 52, 30, AMBER);
  // niche under the clock
  box(ctx, 826, 282, 150, 42, state.clockOpen ? '#12262b' : '#6e4525', 5);
  if (state.clockOpen && !state.ironKeyTaken) {
    drawSymbol(ctx, 'key', 901, 303, 44, '#d9e6e2');
  } else {
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.clockOpen ? 'NICHE EMPTY' : 'CLOCK NICHE', 901, 304);
  }
}

function drawDeskAndDrawerLock(ctx, state) {
  box(ctx, 84, 438, 404, 26, '#8a5a33', 5);
  box(ctx, 104, 464, 34, 150, '#6e4525', 4);
  box(ctx, 434, 464, 34, 150, '#6e4525', 4);
  box(ctx, 446, 400, 40, 38, ORANGE, 4);
  const open = state.drawerOpen;
  box(ctx, 238, 452, 232, 104, open ? '#a06a3a' : '#7a4a2b', 6);
  box(ctx, 254, 466, 200, 76, open ? '#2b1a0e' : '#8a5a33', 4);
  if (open && !state.noteTaken) {
    box(ctx, 306, 478, 96, 52, CREAM, 3);
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NOTE', 354, 496);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('read me', 354, 516);
  }
  if (open && state.noteTaken) {
    ctx.fillStyle = 'rgba(255,243,214,0.75)';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('drawer empty', 354, 504);
  }
  ctx.fillStyle = open ? '#3f8f7a' : AMBER;
  ctx.beginPath(); ctx.arc(354, 452, 21, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  drawSymbol(ctx, open ? 'star' : 'key', 354, 452, 26, INK);
  lockPlaque(ctx, 1, 'DRAWER', 354, 400, open);
}

function drawHandLantern(ctx, state) {
  if (state.lanternTaken) {
    ctx.fillStyle = 'rgba(255,243,214,0.65)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('(lantern taken)', 171, 428);
    return;
  }
  const flicker = 108 + Math.sin((state.animTime || 0) * 7) * 9;
  const glow = ctx.createRadialGradient(171, 402, 8, 171, 402, flicker);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(50, 290, 240, 220);
  drawSymbol(ctx, 'lantern', 171, 402, 84, '#8a4b1f');
  labelPlaque(ctx, 'LANTERN', 171, 452);
}

function drawPlantPotHiddenKey(ctx, state) {
  ctx.strokeStyle = '#3f9e63';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const leaves = [[-64, -96], [-38, -128], [0, -142], [38, -128], [64, -96], [-84, -58], [84, -58]];
  for (const [dx, dy] of leaves) {
    ctx.beginPath();
    ctx.moveTo(556, 512);
    ctx.quadraticCurveTo(556 + dx * 0.5, 512 + dy * 0.75, 556 + dx, 512 + dy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 5;
  for (const [dx, dy] of leaves) {
    ctx.beginPath();
    ctx.moveTo(556, 512);
    ctx.quadraticCurveTo(556 + dx * 0.4, 512 + dy * 0.6, 556 + dx * 0.8, 512 + dy * 0.9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(500, 512); ctx.lineTo(612, 512); ctx.lineTo(592, 618); ctx.lineTo(520, 618);
  ctx.closePath();
  ctx.fillStyle = '#c65a3a'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  box(ctx, 492, 492, 128, 30, '#a63d2f', 4);
  ctx.fillStyle = '#3d2612';
  ctx.beginPath(); ctx.ellipse(556, 496, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.plantSearched) drawSymbol(ctx, 'key', 586, 494, 30, AMBER);
  labelPlaque(ctx, state.plantSearched ? 'FERN, SEARCHED' : 'POTTED FERN', 556, 616);
}

function drawKeeperCoatStand(ctx) {
  ctx.strokeStyle = '#3d2612';
  ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(728, 398); ctx.lineTo(728, 622); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(690, 622); ctx.lineTo(766, 622); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(728, 410); ctx.lineTo(692, 436); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(728, 410); ctx.lineTo(764, 436); ctx.stroke();
  // the keeper's oilskin coat and sou'wester hat
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(700, 438); ctx.lineTo(756, 438); ctx.lineTo(770, 580);
  ctx.lineTo(686, 580); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(18,38,43,0.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(728, 448); ctx.lineTo(728, 574); ctx.stroke();
  ctx.fillStyle = '#e9b44c';
  ctx.beginPath(); ctx.ellipse(728, 424, 44, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(728, 420, 24, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#e9b44c'; ctx.fill(); ctx.stroke();
  labelPlaque(ctx, 'KEEPER COAT', 728, 600);
}

function drawSafeKeypadLock(ctx, state) {
  lockPlaque(ctx, 2, 'SAFE', 901, 330, state.safeOpen);
  box(ctx, 822, 556, 158, 58, '#5d3a1e', 5);
  box(ctx, 806, 372, 190, 196, '#2e4a52', 8);
  box(ctx, 822, 388, 158, 164, state.safeOpen ? '#12262b' : '#3a5c66', 5);
  if (state.safeOpen) {
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CARVED IN LID', 901, 410);
    drawSymbol(ctx, 'moon', 852, 446, 38, AMBER);
    drawSymbol(ctx, 'star', 901, 446, 38, AMBER);
    drawSymbol(ctx, 'wave', 950, 446, 38, AMBER);
    if (!state.silverKeyTaken) {
      drawSymbol(ctx, 'journal', 862, 506, 52, '#a63d2f');
      drawSymbol(ctx, 'key', 938, 506, 56, '#d9e6e2');
    } else {
      ctx.fillStyle = 'rgba(255,243,214,0.85)';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText('journal + silver key taken', 901, 506);
    }
  } else {
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('KEYPAD', 901, 408);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const kx = 852 + col * 50, ky = 436 + row * 31;
        box(ctx, kx - 19, ky - 13, 38, 26, '#173f45', 3);
        ctx.fillStyle = CREAM;
        ctx.font = 'bold 17px Georgia, serif';
        ctx.fillText(['1','2','3','4','5','6','7','8','9','*','0','#'][row * 3 + col], kx, ky + 1);
      }
    }
  }
}

function drawExitDoorDialLock(ctx, state) {
  const open = state.doorOpen;
  lockPlaque(ctx, 5, 'EXIT DOOR', 1132, 70, open);
  box(ctx, 1024, 104, 216, 528, '#4a2c14', 9);
  if (open) {
    const dawn = ctx.createLinearGradient(0, 120, 0, 620);
    dawn.addColorStop(0, '#ffe9a8');
    dawn.addColorStop(1, '#ffb347');
    ctx.fillStyle = dawn;
    ctx.fillRect(1042, 122, 180, 492);
    drawSymbol(ctx, 'sun', 1132, 220, 92, ORANGE);
    ctx.fillStyle = '#17545c';
    ctx.beginPath();
    ctx.moveTo(1042, 520); ctx.lineTo(1132, 440); ctx.lineTo(1222, 520);
    ctx.lineTo(1222, 614); ctx.lineTo(1042, 614); ctx.closePath(); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('OUT!', 1132, 350);
  } else {
    box(ctx, 1042, 122, 180, 492, '#6e4525', 5);
    ctx.strokeStyle = 'rgba(40,20,8,0.6)';
    ctx.lineWidth = 4;
    for (const px of [1087, 1132, 1177]) {
      ctx.beginPath(); ctx.moveTo(px, 122); ctx.lineTo(px, 614); ctx.stroke();
    }
    box(ctx, 1062, 150, 140, 150, '#7a4a2b', 4);
    box(ctx, 1062, 420, 140, 150, '#7a4a2b', 4);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 1132, 182);
    state.dials.forEach((symbol, i) => {
      const cx = 1078 + i * 54;
      ctx.fillStyle = '#173f45';
      ctx.beginPath(); ctx.arc(cx, 262, 25, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = AMBER; ctx.stroke();
      drawSymbol(ctx, symbol, cx, 262, 34, CREAM);
    });
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('3 DIALS', 1132, 306);
    box(ctx, 1092, 340, 80, 62, '#2e4a52', 4);
    drawSymbol(ctx, 'key', 1132, 371, 44, AMBER);
    ctx.fillStyle = AMBER;
    ctx.beginPath(); ctx.arc(1196, 371, 14, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
}

export function drawEscapeRoom(ctx, state, hoverId) {
  drawWallAndFloor(ctx);
  drawStormWindow(ctx, state);
  drawHarbourPaintingClue(ctx);
  drawBookshelfColourLock(ctx, state);
  drawConstellationClockLock(ctx, state);
  drawDeskAndDrawerLock(ctx, state);
  drawHandLantern(ctx, state);
  drawPlantPotHiddenKey(ctx, state);
  drawKeeperCoatStand(ctx);
  drawSafeKeypadLock(ctx, state);
  drawExitDoorDialLock(ctx, state);
  drawSwayingLanternAndDust(ctx, state);
  // warm vignette so the corners fall off like lamplight
  const vignette = ctx.createRadialGradient(640, 380, 380, 640, 380, 820);
  vignette.addColorStop(0, 'rgba(6,24,28,0)');
  vignette.addColorStop(1, 'rgba(6,24,28,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, HUD_H, VIEW_W, INVENTORY_Y - HUD_H);
  if (hoverId) {
    const spot = HOTSPOTS.find((h) => h.id === hoverId);
    if (spot) {
      ctx.save();
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 5;
      ctx.setLineDash([14, 9]);
      roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
      ctx.stroke();
      ctx.restore();
    }
  }
}

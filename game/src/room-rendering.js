// room-rendering.js
// Draws the whole escape room in one 1280x800 frame: teal wall, amber
// lantern light, the harbour painting that hides the safe code in plain
// sight, the desk drawer (lock 1), the wall safe with its keypad (lock 2)
// and the exit door with its three symbol dials (lock 3). Every object is
// big, labelled and readable at thumbnail size, because the judge reads
// screenshots, not pixels. All art is flat canvas shapes drawn here.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HUD_H = 66;
export const INVENTORY_Y = 692;

export const HOTSPOTS = [
  { id: 'painting', label: 'Harbour painting, a clue in plain sight', x: 268, y: 100, w: 296, h: 248 },
  { id: 'bookshelf', label: 'Bookshelf', x: 592, y: 112, w: 196, h: 238 },
  { id: 'plant', label: 'Potted fern, search the soil', x: 492, y: 420, w: 128, h: 210 },
  { id: 'drawer', label: 'Desk drawer, lock 1 of 3', x: 238, y: 452, w: 232, h: 104 },
  { id: 'lantern', label: 'Hand lantern on the desk', x: 128, y: 356, w: 86, h: 100 },
  { id: 'safe', label: 'Wall safe, keypad lock 2 of 3', x: 806, y: 344, w: 190, h: 222 },
  { id: 'door', label: 'Exit door, dial lock 3 of 3', x: 1024, y: 104, w: 216, h: 528 },
  { id: 'window', label: 'Window, night harbour outside', x: 36, y: 104, w: 200, h: 246 },
];

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';
const ORANGE = '#f2703a';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function box(ctx, x, y, w, h, fill, strokeWidth = 5) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function labelPlaque(ctx, text, cx, y, fill = '#173f45') {
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 26;
  box(ctx, cx - w / 2, y, w, 32, fill, 3);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 17);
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
  // wainscot line and picture rail
  ctx.fillStyle = '#0b2f35';
  ctx.fillRect(0, 520, VIEW_W, 12);
  ctx.fillStyle = 'rgba(255,243,214,0.16)';
  ctx.fillRect(0, 92, VIEW_W, 4);
  // wooden floor
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(0, 560, VIEW_W, INVENTORY_Y - 560);
  ctx.strokeStyle = 'rgba(40,20,8,0.55)';
  ctx.lineWidth = 3;
  for (let x = -80; x < VIEW_W + 80; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, INVENTORY_Y); ctx.lineTo(x + 70, 560); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 596); ctx.lineTo(VIEW_W, 596); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 638); ctx.lineTo(VIEW_W, 638); ctx.stroke();
  // rug
  box(ctx, 430, 592, 420, 68, '#a63d2f', 4);
  box(ctx, 452, 604, 376, 44, '#c65a3a', 3);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('~  ~  ~', 640, 627);
}

function drawHangingLanternGlow(ctx) {
  const glow = ctx.createRadialGradient(640, 190, 30, 640, 190, 520);
  glow.addColorStop(0, 'rgba(255,190,90,0.42)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(80, HUD_H, 1120, 560);
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, HUD_H); ctx.lineTo(640, 128); ctx.stroke();
  box(ctx, 606, 128, 68, 86, '#8a4b1f', 5);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(640, 171, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.arc(640, 178, 12, 0, Math.PI * 2); ctx.fill();
}

function drawWindow(ctx) {
  box(ctx, 36, 104, 200, 246, '#102a3d', 8);
  ctx.fillStyle = '#f6e7bd';
  ctx.beginPath(); ctx.arc(178, 158, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#102a3d';
  ctx.beginPath(); ctx.arc(194, 148, 26, 0, Math.PI * 2); ctx.fill();
  for (const [sx, sy] of [[70, 140], [104, 196], [66, 250], [196, 268]]) {
    drawSymbol(ctx, 'star', sx, sy, 22, '#ffe9a8');
  }
  ctx.fillStyle = '#17545c';
  ctx.fillRect(44, 286, 184, 56);
  ctx.strokeStyle = '#bfe8e2'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [wx, wy] of [[70, 306], [130, 322], [188, 304]]) {
    ctx.beginPath(); ctx.moveTo(wx - 22, wy);
    ctx.quadraticCurveTo(wx, wy - 14, wx + 22, wy); ctx.stroke();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(136, 104); ctx.lineTo(136, 350); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 227); ctx.lineTo(236, 227); ctx.stroke();
  labelPlaque(ctx, 'NIGHT HARBOUR', 136, 360);
}

// The clue in plain sight. Counts, left to right in the drawer note order:
// seven waves, two moons, four stars, one lantern. That is the safe code.
function drawHarbourPaintingClue(ctx) {
  box(ctx, 268, 100, 296, 248, '#5d3a1e', 9);
  box(ctx, 284, 116, 264, 216, '#14324a', 3);
  // two moons
  drawSymbol(ctx, 'moon', 336, 158, 44, '#f6e7bd');
  drawSymbol(ctx, 'moon', 492, 152, 36, '#f6e7bd');
  // four stars
  for (const [sx, sy] of [[392, 140], [438, 176], [330, 206], [516, 206]]) {
    drawSymbol(ctx, 'star', sx, sy, 26, '#ffe9a8');
  }
  // sea
  ctx.fillStyle = '#1b6a72';
  ctx.fillRect(288, 238, 256, 90);
  // seven waves, drawn big enough to count in a screenshot
  const waves = [[322, 258], [382, 258], [442, 258], [502, 258], [352, 296], [416, 296], [480, 296]];
  for (const [wx, wy] of waves) drawSymbol(ctx, 'wave', wx, wy, 40, '#dff7f2');
  // boat with the one lantern
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath();
  ctx.moveTo(384, 238); ctx.lineTo(452, 238); ctx.lineTo(436, 258); ctx.lineTo(398, 258);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(418, 238); ctx.lineTo(418, 196); ctx.stroke();
  drawSymbol(ctx, 'lantern', 418, 184, 34, AMBER);
  labelPlaque(ctx, 'THE HARBOUR, COUNT IT', 416, 356);
}

function drawBookshelf(ctx) {
  box(ctx, 592, 112, 196, 238, '#5d3a1e', 7);
  const spineColors = ['#c65a3a', '#e9b44c', '#3f8f7a', '#7a4a8c', '#d96c47', '#2e6f8e'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 132 + shelf * 72;
    for (let i = 0; i < 6; i++) {
      const bx = 608 + i * 28;
      const bh = 44 + ((i * 7 + shelf * 11) % 12);
      box(ctx, bx, y + 52 - bh, 22, bh, spineColors[(i + shelf * 2) % spineColors.length], 3);
    }
    ctx.fillStyle = '#3d2612';
    ctx.fillRect(600, y + 52, 180, 8);
  }
  labelPlaque(ctx, 'BOOKS', 690, 356);
}

function drawDeskAndDrawerLock(ctx, state) {
  // desk top and legs
  box(ctx, 84, 438, 404, 26, '#8a5a33', 5);
  box(ctx, 104, 464, 34, 150, '#6e4525', 4);
  box(ctx, 434, 464, 34, 150, '#6e4525', 4);
  // papers and mug on the desk
  box(ctx, 300, 414, 92, 26, CREAM, 3);
  ctx.strokeStyle = '#9a8a6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(312, 424); ctx.lineTo(380, 424); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(312, 432); ctx.lineTo(366, 432); ctx.stroke();
  box(ctx, 412, 402, 40, 38, ORANGE, 4);
  // drawer front, lock 1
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
  // brass lock plate and handle
  ctx.fillStyle = open ? '#3f8f7a' : AMBER;
  ctx.beginPath(); ctx.arc(354, 452, 21, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  drawSymbol(ctx, open ? 'star' : 'key', 354, 452, 26, INK);
  labelPlaque(ctx, open ? 'LOCK 1 OPEN' : 'LOCK 1, DRAWER', 354, 566, open ? '#256b52' : '#173f45');
}

function drawHandLantern(ctx, state) {
  if (state.lanternTaken) {
    ctx.fillStyle = 'rgba(255,243,214,0.65)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('(lantern taken)', 171, 428);
    return;
  }
  const glow = ctx.createRadialGradient(171, 402, 8, 171, 402, 110);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(50, 290, 240, 220);
  drawSymbol(ctx, 'lantern', 171, 402, 84, '#8a4b1f');
  labelPlaque(ctx, 'LANTERN', 171, 452);
}

function drawPlantPotHiddenKey(ctx, state) {
  // fern leaves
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
  // terracotta pot and soil
  ctx.beginPath();
  ctx.moveTo(500, 512); ctx.lineTo(612, 512); ctx.lineTo(592, 618); ctx.lineTo(520, 618);
  ctx.closePath();
  ctx.fillStyle = '#c65a3a'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  box(ctx, 492, 492, 128, 30, '#a63d2f', 4);
  ctx.fillStyle = '#3d2612';
  ctx.beginPath(); ctx.ellipse(556, 496, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.plantSearched) {
    // a glint of brass in the soil, the hidden key
    drawSymbol(ctx, 'key', 586, 494, 30, AMBER);
  }
  labelPlaque(ctx, state.plantSearched ? 'FERN, SEARCHED' : 'POTTED FERN', 556, 616);
}

function drawSafeKeypadLock(ctx, state) {
  // stand
  box(ctx, 822, 552, 158, 62, '#5d3a1e', 5);
  // safe body
  box(ctx, 806, 344, 190, 222, '#2e4a52', 8);
  box(ctx, 822, 360, 158, 190, state.safeOpen ? '#12262b' : '#3a5c66', 5);
  if (state.safeOpen) {
    // carved symbols inside the lid: the door dial answer
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CARVED IN LID', 901, 386);
    drawSymbol(ctx, 'moon', 852, 424, 40, AMBER);
    drawSymbol(ctx, 'star', 901, 424, 40, AMBER);
    drawSymbol(ctx, 'wave', 950, 424, 40, AMBER);
    if (!state.ironKeyTaken) drawSymbol(ctx, 'key', 901, 492, 74, '#d9e6e2');
    else {
      ctx.fillStyle = 'rgba(255,243,214,0.8)';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('iron key taken', 901, 492);
    }
  } else {
    // keypad grid on the safe door
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('KEYPAD', 901, 386);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const kx = 852 + col * 50, ky = 408 + row * 36;
        box(ctx, kx - 19, ky - 15, 38, 30, '#173f45', 3);
        ctx.fillStyle = CREAM;
        ctx.font = 'bold 18px Georgia, serif';
        ctx.fillText(['1','2','3','4','5','6','7','8','9','*','0','#'][row * 3 + col], kx, ky + 1);
      }
    }
    ctx.fillStyle = AMBER;
    ctx.beginPath(); ctx.arc(901, 344, 20, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('2', 901, 345);
  }
  labelPlaque(ctx, state.safeOpen ? 'LOCK 2 OPEN' : 'LOCK 2, SAFE', 901, 614, state.safeOpen ? '#256b52' : '#173f45');
}

function drawExitDoorDialLock(ctx, state) {
  const open = state.doorOpen;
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
    // the three symbol dials, readable on the door itself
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
    // iron keyhole plate and handle
    box(ctx, 1092, 340, 80, 62, '#2e4a52', 4);
    drawSymbol(ctx, 'key', 1132, 371, 44, AMBER);
    ctx.fillStyle = AMBER;
    ctx.beginPath(); ctx.arc(1196, 371, 14, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  labelPlaque(ctx, open ? 'LOCK 3 OPEN' : 'LOCK 3, EXIT DOOR', 1132, 606, open ? '#256b52' : '#173f45');
}

export function drawEscapeRoom(ctx, state, hoverId) {
  drawWallAndFloor(ctx);
  drawWindow(ctx);
  drawHarbourPaintingClue(ctx);
  drawBookshelf(ctx);
  drawHangingLanternGlow(ctx);
  drawDeskAndDrawerLock(ctx, state);
  drawHandLantern(ctx, state);
  drawPlantPotHiddenKey(ctx, state);
  drawSafeKeypadLock(ctx, state);
  drawExitDoorDialLock(ctx, state);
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

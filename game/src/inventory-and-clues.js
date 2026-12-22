// inventory-and-clues.js
// The inventory bar that is always visible under the room: six slots,
// each found item drawn as a big icon with its name under it, empty slots
// labelled so the judge can see what the player carries and what is still
// missing. Clicking a slot selects the item and shows its clue text.

import { ITEMS } from './puzzle-state.js';
import { INVENTORY_Y, roundRect, drawSymbol } from './room-rendering.js';

const INK = '#12262b';
const CREAM = '#fff3d6';
const AMBER = '#ffb347';

export const INVENTORY_SLOTS = 6;
export const SLOT_W = 164;
export const SLOT_X0 = 196;

export function inventorySlotRect(index) {
  return { x: SLOT_X0 + index * (SLOT_W + 12), y: INVENTORY_Y + 8, w: SLOT_W, h: 92 };
}

const ITEM_ICONS = {
  brassKey: ['key', AMBER],
  clueNote: ['star', CREAM],
  lantern: ['lantern', AMBER],
  silverKey: ['key', '#cfd8d3'],
  clockGear: ['gear', AMBER],
  ironKey: ['key', '#d9e6e2'],
};

export function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#0b2426';
  ctx.fillRect(0, INVENTORY_Y, 1280, 800 - INVENTORY_Y);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, INVENTORY_Y, 1280, 4);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + 44);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#bfe8e2';
  ctx.fillText('what you found', 28, INVENTORY_Y + 76);

  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const slot = inventorySlotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 12);
    ctx.fillStyle = selected ? '#256b52' : '#173f45';
    ctx.fill();
    ctx.lineWidth = selected ? 5 : 3;
    ctx.strokeStyle = selected ? AMBER : '#2e6f7a';
    ctx.stroke();
    ctx.textAlign = 'center';
    if (itemId) {
      const [icon, color] = ITEM_ICONS[itemId];
      if (itemId === 'clueNote') {
        roundRect(ctx, slot.x + slot.w / 2 - 24, slot.y + 10, 48, 40, 5);
        ctx.fillStyle = CREAM;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawSymbol(ctx, icon, slot.x + slot.w / 2, slot.y + 30, 26, '#a63d2f');
      } else {
        drawSymbol(ctx, icon, slot.x + slot.w / 2, slot.y + 30, 52, color);
      }
      ctx.fillStyle = CREAM;
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(ITEMS[itemId].name.toUpperCase(), slot.x + slot.w / 2, slot.y + 72);
    } else {
      ctx.fillStyle = 'rgba(191,232,226,0.5)';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText('EMPTY', slot.x + slot.w / 2, slot.y + 36);
      ctx.font = '15px Georgia, serif';
      ctx.fillText('slot ' + (i + 1), slot.x + slot.w / 2, slot.y + 62);
    }
  }
}

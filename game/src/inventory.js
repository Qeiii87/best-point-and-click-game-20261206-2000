// inventory.js — the inventory strip: what Mira carries, drawn as little
// painted objects in slots along the bottom, and the click that picks one
// up to use. One clear job: the strip and its objects.

import { ITEM_DEFS, INVENTORY_Y, INVENTORY_H, VIEW_W } from './config.js';

const SLOT = 52;
const GAP = 10;

export function slotRect(index) {
  const total = 5 * (SLOT + GAP) - GAP;
  const x0 = (VIEW_W - total) / 2 + index * (SLOT + GAP);
  return { x: x0, y: INVENTORY_Y + 3, w: SLOT, h: SLOT };
}

export function inventoryHit(state, x, y) {
  for (let i = 0; i < 5; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i] ?? null;
    }
  }
  return undefined;
}

// Each object is drawn as a tiny painted icon, so the strip reads at a glance.
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 40, s / 40);
  if (id === 'chart') {
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.strokeStyle = '#4a6a8a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.bezierCurveTo(0, -9, 6, 3, 9, 0);
    ctx.moveTo(-9, 4);
    ctx.bezierCurveTo(-1, 0, 5, 8, 9, 5);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8a94e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 6);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 6);
    ctx.stroke();
  } else if (id === 'lamp') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(11, 0, 8, 4);
    ctx.fillStyle = '#8a6f3f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf7a';
    ctx.beginPath();
    ctx.ellipse(0, -6, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(0, -10);
    ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(0, -4);
    ctx.lineTo(6, 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.fillStyle = 'rgba(255,207,122,0.25)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 1);
  ctx.fillStyle = '#b8a888';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MIRA\u2019S PACK', 18, INVENTORY_Y + 22);
  ctx.fillStyle = '#8a7f68';
  ctx.font = '11px Georgia, serif';
  ctx.fillText(state.selected ? `holding: ${ITEM_DEFS[state.selected].name} — click a hotspot to use it` : 'click an object, then a hotspot', 18, INVENTORY_Y + 40);
  for (let i = 0; i < 5; i++) {
    const r = slotRect(i);
    const id = state.inventory[i];
    ctx.fillStyle = id ? 'rgba(255,207,122,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = state.selected === id ? '#ffcf7a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = state.selected === id ? 2.5 : 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 - 4, 34);
      ctx.fillStyle = '#e8ddc8';
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, r.x + r.w / 2, r.y + r.h - 6);
    }
  }
}

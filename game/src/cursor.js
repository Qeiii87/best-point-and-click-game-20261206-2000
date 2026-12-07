// cursor.js — the cursor that says what answers back: a little lantern
// that follows the mouse, a verb label over whatever hotspot it rests on,
// and the soft pulsing rings that mark what can be used. One clear job:
// everything the pointer shows.

import { cursorLabel } from './story.js';

export function drawHotspotMarkers(ctx, state, hotspots) {
  for (const h of hotspots) {
    const pulse = 0.55 + Math.sin(state.time * 2.4 + h.x) * 0.25;
    const hovered = state.hover && state.hover.id === h.id;
    const focused = state.focusIndex >= 0 && hotspots[state.focusIndex] === h;
    ctx.save();
    ctx.strokeStyle = hovered || focused ? `rgba(255,207,122,${0.95})` : `rgba(255,207,122,${pulse})`;
    ctx.lineWidth = hovered || focused ? 2.5 : 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = hovered || focused ? 'rgba(255,207,122,0.95)' : `rgba(255,207,122,${pulse})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, hovered || focused ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    // the label of the hovered (or keyboard-focused) hotspot, always readable
    if (hovered || focused) {
      const label = cursorLabel(state, h);
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(1280 - w - 8, h.x - w / 2));
      const ly = h.y - h.r - 34;
      ctx.fillStyle = 'rgba(10,8,20,0.88)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,207,122,0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + w / 2, ly + 18);
    }
    ctx.restore();
  }
}

// A small lantern cursor with the verb riding beside it.
export function drawCursor(ctx, x, y, label) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
  glow.addColorStop(0, 'rgba(255,207,122,0.5)');
  glow.addColorStop(1, 'rgba(255,207,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-22, -22, 44, 44);
  ctx.fillStyle = '#2b2530';
  ctx.fillRect(-4, -8, 8, 14);
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(-2.5, -5, 5, 8);
  ctx.fillStyle = '#2b2530';
  ctx.fillRect(-5, -10, 10, 3);
  ctx.strokeStyle = '#ffcf7a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -11, 3, Math.PI, Math.PI * 2);
  ctx.stroke();
  if (label) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(10,8,20,0.9)';
    ctx.beginPath();
    ctx.roundRect(14, -24, w, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(label, 22, -9);
  }
  ctx.restore();
}

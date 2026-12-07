// character.js — the people: Mira the tide-watcher, who walks where the
// player clicks, and Bram the ferryman, who stands by his boat and
// remembers. One clear job: draw people and move Mira's feet.

import { PALETTE, WALK_SPEED } from './config.js';

// Mira walks toward her target, one small bob per step; arrival is reported
// by returning true on the frame she gets there.
export function updateWalk(state, dt) {
  const m = state.mira;
  if (m.targetX === null) {
    m.walking = false;
    m.bob = 0;
    return false;
  }
  const dx = m.targetX - m.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.targetX = null;
    m.walking = false;
    m.bob = 0;
    return true;
  }
  m.face = dx > 0 ? 1 : -1;
  m.x += Math.sign(dx) * step;
  m.walking = true;
  m.bob += dt * 11;
  return false;
}

// Mira: teal hooded cloak, warm lantern glow, a silhouette that reads at a glance.
export function drawMira(ctx, state) {
  const m = state.mira;
  const bobY = m.walking ? Math.abs(Math.sin(m.bob)) * -4 : 0;
  const x = m.x;
  const y = m.y + bobY;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m.face, 1);
  // lantern glow first, behind her
  const glow = ctx.createRadialGradient(26, -46, 2, 26, -46, 34);
  glow.addColorStop(0, 'rgba(255,207,122,0.55)');
  glow.addColorStop(1, 'rgba(255,207,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-8, -80, 68, 68);
  // cloak
  ctx.fillStyle = PALETTE.miraCloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -44, -10, -58);
  ctx.lineTo(10, -58);
  ctx.quadraticCurveTo(20, -44, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.miraCloakDark;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-10, -58);
  ctx.lineTo(-2, -58);
  ctx.lineTo(-6, 0);
  ctx.closePath();
  ctx.fill();
  // hood and face
  ctx.fillStyle = PALETTE.miraCloak;
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(3, -64, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.miraCloakDark;
  ctx.beginPath();
  ctx.arc(0, -68, 13, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  // arm holding the lantern out
  ctx.strokeStyle = PALETTE.miraCloakDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -46);
  ctx.lineTo(22, -42);
  ctx.stroke();
  ctx.fillStyle = '#2b2530';
  ctx.fillRect(22, -54, 10, 16);
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(24, -51, 6, 10);
  // feet
  const step = m.walking ? Math.sin(m.bob) * 6 : 0;
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.ellipse(-7 + step, -1, 6, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(7 - step, -1, 6, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Bram: broad, bearded, flat cap, arms folded until the player earns his trust.
export function drawBram(ctx, state) {
  const x = 782;
  const y = 560;
  const talk = state.hover && state.hover.id === 'bram';
  ctx.save();
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // coat
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -62, -16, -78);
  ctx.lineTo(16, -78);
  ctx.quadraticCurveTo(30, -62, 26, 0);
  ctx.closePath();
  ctx.fill();
  // folded arms
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.quadraticCurveTo(0, -40, 18, -52);
  ctx.stroke();
  // head, beard, cap
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -88, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(-12, -84);
  ctx.quadraticCurveTo(0, -58, 12, -84);
  ctx.quadraticCurveTo(6, -76, 0, -76);
  ctx.quadraticCurveTo(-6, -76, -12, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d2c1e';
  ctx.beginPath();
  ctx.arc(0, -96, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -100, 32, 6);
  // eyes
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.arc(-5, -90, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -90, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (talk) {
    // a little "!" when he has something to say
    ctx.fillStyle = '#ffcf7a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 26, -104);
  }
  ctx.restore();
}

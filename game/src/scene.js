// scene.js — the painted backgrounds: the harbor at dusk and the inside of
// the lighthouse. Every picture is drawn with canvas shapes and gradients,
// no image files. One clear job: paint the room the player is standing in.

import { PALETTE, VIEW_W, VIEW_H, GROUND_Y } from './config.js';

function sky(ctx, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 430);
  // early stars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const stars = [[90, 60], [210, 34], [340, 80], [470, 44], [620, 66], [760, 30], [900, 58], [1060, 40], [1180, 84], [150, 130], [520, 110], [840, 120]];
  for (const [x, y] of stars) {
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // low sun sinking into the fog bank
  const sun = ctx.createRadialGradient(1010, 330, 8, 1010, 330, 130);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)');
  sun.addColorStop(0.4, 'rgba(242,166,94,0.55)');
  sun.addColorStop(1, 'rgba(242,166,94,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(860, 180, 300, 300);
  ctx.fillStyle = '#ffe3a1';
  ctx.beginPath();
  ctx.arc(1010, 330, 34, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    // the relit beacon washes the sky gold
    const glow = ctx.createLinearGradient(0, 0, 0, 430);
    glow.addColorStop(0, 'rgba(255,207,122,0.10)');
    glow.addColorStop(1, 'rgba(255,207,122,0.28)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_W, 430);
  }
}

function sea(ctx, t) {
  const g = ctx.createLinearGradient(0, 400, 0, 620);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, VIEW_W, 160);
  // sun road on the water
  ctx.fillStyle = 'rgba(255,207,122,0.20)';
  for (let i = 0; i < 7; i++) {
    const w = 120 + i * 26;
    const y = 420 + i * 16;
    ctx.fillRect(1010 - w / 2 + Math.sin(t * 0.7 + i) * 8, y, w, 5);
  }
  // wave strokes
  ctx.strokeStyle = 'rgba(190,220,235,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 430 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) {
      const yy = y + Math.sin(x * 0.02 + t * 1.3 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // fog bank drifting in
  ctx.fillStyle = 'rgba(214,205,226,0.16)';
  for (let i = 0; i < 4; i++) {
    const fx = ((t * 12 + i * 340) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(fx, 470 + i * 18, 190, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function pier(ctx) {
  // wooden pier the characters stand on
  ctx.fillStyle = PALETTE.pierWood;
  ctx.fillRect(0, GROUND_Y - 14, VIEW_W, 26);
  ctx.fillStyle = PALETTE.pierWoodLight;
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.fillRect(x + 2, GROUND_Y - 14, 60, 4);
    ctx.fillRect(x + 2, GROUND_Y + 4, 60, 3);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 30; x < VIEW_W; x += 150) {
    ctx.fillRect(x, GROUND_Y + 12, 14, 46);
  }
  // sand strip below the pier edge
  ctx.fillStyle = PALETTE.sand;
  ctx.fillRect(0, GROUND_Y + 12, VIEW_W, 8);
}

function boathouse(ctx) {
  ctx.fillStyle = PALETTE.boathouse;
  ctx.fillRect(96, 340, 190, 200);
  ctx.fillStyle = PALETTE.boathouseRoof;
  ctx.beginPath();
  ctx.moveTo(80, 344);
  ctx.lineTo(191, 278);
  ctx.lineTo(302, 344);
  ctx.closePath();
  ctx.fill();
  // warm window
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(150, 390, 42, 52);
  ctx.strokeStyle = '#2a1c12';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 390, 42, 52);
  ctx.beginPath();
  ctx.moveTo(171, 390);
  ctx.lineTo(171, 442);
  ctx.moveTo(150, 416);
  ctx.lineTo(192, 416);
  ctx.stroke();
  // door
  ctx.fillStyle = '#241812';
  ctx.fillRect(216, 420, 52, 120);
  ctx.strokeStyle = 'rgba(255,207,122,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(216, 420, 52, 120);
  // rope coils and a crate the chart sits on
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(310, 500, 16, 0, Math.PI * 2);
  ctx.arc(310, 500, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#6e5233';
  ctx.fillRect(292, 516, 62, 44);
  ctx.fillStyle = '#7d5f3d';
  ctx.fillRect(292, 516, 62, 8);
}

function lighthouse(ctx, lit, t) {
  const x = 1062;
  // tower
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - 34, 560);
  ctx.lineTo(x - 22, 210);
  ctx.lineTo(x + 22, 210);
  ctx.lineTo(x + 34, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x - 30, 420);
  ctx.lineTo(x - 26, 330);
  ctx.lineTo(x + 26, 330);
  ctx.lineTo(x + 30, 420);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 25, 268);
  ctx.lineTo(x - 23, 232);
  ctx.lineTo(x + 23, 232);
  ctx.lineTo(x + 25, 268);
  ctx.closePath();
  ctx.fill();
  // lamp room
  ctx.fillStyle = '#2b2530';
  ctx.fillRect(x - 30, 176, 60, 38);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3340';
  ctx.fillRect(x - 22, 182, 44, 26);
  ctx.fillStyle = '#1c1820';
  ctx.beginPath();
  ctx.moveTo(x - 36, 178);
  ctx.lineTo(x, 152);
  ctx.lineTo(x + 36, 178);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(x, 195, x + 420, 195);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 20, 188);
    ctx.lineTo(x + 420, 150 + Math.sin(t * 0.5) * 26);
    ctx.lineTo(x + 420, 232 + Math.sin(t * 0.5) * 26);
    ctx.lineTo(x + 20, 208);
    ctx.closePath();
    ctx.fill();
    const halo = ctx.createRadialGradient(x, 195, 4, x, 195, 90);
    halo.addColorStop(0, 'rgba(255,233,168,0.8)');
    halo.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 90, 105, 180, 180);
  }
  // door
  ctx.fillStyle = '#241812';
  ctx.fillRect(x - 16, 488, 32, 52);
  ctx.strokeStyle = 'rgba(255,207,122,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 16, 488, 32, 52);
}

function gulls(ctx, t) {
  ctx.strokeStyle = 'rgba(30,20,40,0.85)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const gx = 960 + i * 46 + Math.sin(t * 0.6 + i * 2) * 14;
    const gy = 138 + i * 16 + Math.cos(t * 0.9 + i) * 6;
    const flap = Math.sin(t * 5 + i * 2.4) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 12, gy + flap);
    ctx.stroke();
  }
}

function rowboat(ctx, t) {
  ctx.save();
  ctx.translate(560, 512 + Math.sin(t * 1.1) * 3);
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(0, 26, 58, 0);
  ctx.lineTo(46, -12);
  ctx.lineTo(-46, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, -12);
  ctx.lineTo(40, -12);
  ctx.stroke();
  ctx.restore();
}

export function paintHarbor(ctx, state) {
  const t = state.time;
  const lit = !!state.flags.beaconLit;
  sky(ctx, lit);
  sea(ctx, t);
  gulls(ctx, t);
  boathouse(ctx);
  lighthouse(ctx, lit, t);
  rowboat(ctx, t);
  pier(ctx);
  // the tide chart, fluttering on its crate until taken
  if (!state.flags.chartTaken) {
    ctx.save();
    ctx.translate(322, 508);
    ctx.rotate(Math.sin(t * 2) * 0.08 - 0.12);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-18, -13, 36, 26);
    ctx.strokeStyle = '#4a6a8a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.bezierCurveTo(0, -12, 8, 4, 12, 0);
    ctx.moveTo(-12, 5);
    ctx.bezierCurveTo(-2, 0, 6, 10, 12, 6);
    ctx.stroke();
    ctx.restore();
  }
}

export function paintBeaconRoom(ctx, state) {
  const t = state.time;
  const lit = !!state.flags.beaconLit;
  // stone walls
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, lit ? '#5a4a38' : '#3a3444');
  g.addColorStop(1, lit ? '#2e2419' : '#241f2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 640);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 620; y += 74) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let y = 90; y < 620; y += 74) {
    for (let x = ((y / 74) % 2) * 90; x < VIEW_W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 74);
      ctx.stroke();
    }
  }
  // floor
  ctx.fillStyle = lit ? '#4a3a28' : '#322c3a';
  ctx.fillRect(0, 560, VIEW_W, 40);
  // round window with the foggy bay beyond
  ctx.fillStyle = '#8fa3b8';
  ctx.beginPath();
  ctx.arc(640, 150, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffdf9e' : '#5d6f80';
  ctx.beginPath();
  ctx.arc(640, 150, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241f2c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(640, 150, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 92);
  ctx.lineTo(640, 208);
  ctx.moveTo(582, 150);
  ctx.lineTo(698, 150);
  ctx.stroke();
  // the great lamp housing on its brass stand
  ctx.fillStyle = '#6b5a34';
  ctx.fillRect(612, 300, 56, 260);
  ctx.fillStyle = '#8a743f';
  ctx.fillRect(596, 546, 88, 14);
  ctx.fillStyle = '#2b2530';
  ctx.beginPath();
  ctx.arc(640, 252, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#454050';
  ctx.beginPath();
  ctx.arc(640, 252, 48, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const halo = ctx.createRadialGradient(640, 252, 10, 640, 252, 260);
    halo.addColorStop(0, 'rgba(255,233,168,0.5)');
    halo.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(380, -8, 520, 520);
    const flame = 8 + Math.sin(t * 9) * 3;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(640, 252, 14, 22 + flame, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(626, 238, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // keeper's table with the oil lamp
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(238, 480, 120, 12);
  ctx.fillRect(252, 492, 10, 68);
  ctx.fillRect(334, 492, 10, 68);
  if (!state.flags.lampTaken) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(298, 468, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(314, 460, 16, 6);
    ctx.fillStyle = '#8a6f3f';
    ctx.beginPath();
    ctx.ellipse(298, 462, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // oil barrel
  ctx.fillStyle = '#5d4128';
  ctx.beginPath();
  ctx.ellipse(522, 516, 42, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e5233';
  ctx.fillRect(480, 480, 84, 10);
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(480, 508, 84, 6);
  ctx.fillRect(480, 544, 84, 6);
  // shelf with the flint
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(876, 356, 100, 10);
  ctx.fillRect(886, 366, 8, 40);
  ctx.fillRect(958, 366, 8, 40);
  if (!state.flags.flintTaken) {
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.moveTo(916, 356);
    ctx.lineTo(936, 344);
    ctx.lineTo(946, 356);
    ctx.closePath();
    ctx.fill();
  }
  // logbook on its lectern
  ctx.fillStyle = '#3d2c1e';
  ctx.beginPath();
  ctx.moveTo(128, 380);
  ctx.lineTo(192, 380);
  ctx.lineTo(184, 356);
  ctx.lineTo(136, 356);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(140, 356);
  ctx.lineTo(180, 356);
  ctx.lineTo(176, 340);
  ctx.lineTo(144, 340);
  ctx.closePath();
  ctx.fill();
  // stairs down, right side
  ctx.fillStyle = '#2c2530';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1080 + i * 8, 520 - i * 10, 120 - i * 8, 10);
  }
  ctx.fillStyle = '#1c1820';
  ctx.fillRect(1180, 420, 60, 140);
}

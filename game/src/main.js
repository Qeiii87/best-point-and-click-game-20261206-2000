// main.js — the game itself: the loop, the input, and the glue between the
// scene painter, the story, the pack and the cursor. Click a hotspot and
// Mira walks there, then the hotspot answers at once; Tab cycles the
// hotspots, Enter uses one, 1–4 picks an object, Esc closes a line.

import { VIEW_W, VIEW_H, GROUND_Y, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y } from './config.js';
import { newGameState, visibleHotspots, hotspotAt, cursorLabel, say, resetGame } from './story.js';
import { paintHarbor, paintBeaconRoom } from './scene.js';
import { drawMira, drawBram, updateWalk } from './character.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { drawHotspotMarkers, drawCursor } from './cursor.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = newGameState();
const mouse = { x: VIEW_W / 2, y: VIEW_H / 2, inside: false };
let pendingAction = null; // hotspot Mira is walking toward
let titleShown = true;
let lastStepSound = 0;

// A ?shot= query stages a screenshot moment instead of the title card.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  titleShown = false;
  applyShot(state, shotName);
}

function toGameCoords(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * VIEW_W,
    y: ((ev.clientY - r.top) / r.height) * VIEW_H,
  };
}

function walkToAndAct(hotspot) {
  // Walking and using answer at once: Mira walks to the hotspot, and the
  // moment she arrives the hotspot acts — never a click that does nothing.
  const stopX = Math.max(60, Math.min(VIEW_W - 60, hotspot.x - 90 * Math.sign(hotspot.x - state.mira.x || 1)));
  state.mira.targetX = stopX;
  state.mira.face = hotspot.x >= state.mira.x ? 1 : -1;
  pendingAction = hotspot;
  sfx.click();
}

function actNow(hotspot) {
  const before = state.inventory.length;
  const wasLit = state.flags.beaconLit;
  hotspot.act(state);
  if (hotspot.id === 'lighthouseDoor' && state.flags.doorUnlocked && !wasLit) sfx.door();
  else if (state.flags.beaconLit && !wasLit) sfx.beacon();
  else if (state.inventory.length > before) sfx.pickup();
  else if (hotspot.id === 'bram') sfx.talk();
  else sfx.click();
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toGameCoords(ev);
  mouse.x = p.x;
  mouse.y = p.y;
  mouse.inside = true;
  if (!titleShown && !state.ending) {
    state.hover = hotspotAt(state, p.x, p.y);
  }
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  state.hover = null;
});

canvas.addEventListener('click', (ev) => {
  const p = toGameCoords(ev);
  if (titleShown) {
    titleShown = false;
    say(state, 'Bram', 'Evening, Mira. The beacon\u2019s been dark a year, and the fog ships come tonight. You\u2019re the only keeper left.');
    sfx.talk();
    return;
  }
  if (state.ending) {
    resetGame(state);
    titleShown = true;
    return;
  }
  // the inventory strip: pick an object up, or put it back down
  const hit = inventoryHit(state, p.x, p.y);
  if (hit !== undefined) {
    if (hit) {
      state.selected = state.selected === hit ? null : hit;
      sfx.click();
    }
    return;
  }
  // the dialogue bar: click it away
  if (state.dialogue && p.y >= DIALOGUE_Y && p.y <= DIALOGUE_Y + DIALOGUE_H) {
    state.dialogue = null;
    return;
  }
  const hotspot = hotspotAt(state, p.x, p.y);
  if (hotspot) {
    walkToAndAct(hotspot);
    return;
  }
  // an empty click is a walk order, up to the ground line
  if (p.y > GROUND_Y - 130 && p.y < INVENTORY_Y) {
    state.mira.targetX = Math.max(50, Math.min(VIEW_W - 50, p.x));
    state.mira.face = p.x >= state.mira.x ? 1 : -1;
    pendingAction = null;
    sfx.click();
  }
});

document.addEventListener('keydown', (ev) => {
  const hotspots = visibleHotspots(state);
  if (ev.key === 'Escape') {
    state.dialogue = null;
    state.selected = null;
    titleShown = false;
    return;
  }
  if (titleShown) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      titleShown = false;
      say(state, 'Bram', 'Evening, Mira. The beacon\u2019s been dark a year, and the fog ships come tonight. You\u2019re the only keeper left.');
    }
    return;
  }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    if (hotspots.length === 0) return;
    state.focusIndex = (state.focusIndex + 1) % hotspots.length;
    state.hover = hotspots[state.focusIndex];
    sfx.click();
    return;
  }
  if (ev.key === 'Enter') {
    const target = state.focusIndex >= 0 ? hotspots[state.focusIndex] : state.hover;
    if (target) walkToAndAct(target);
    return;
  }
  if (ev.key >= '1' && ev.key <= '4') {
    const id = state.inventory[Number(ev.key) - 1];
    if (id) {
      state.selected = state.selected === id ? null : id;
      sfx.click();
    }
    return;
  }
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    const dir = ev.key === 'ArrowLeft' ? -1 : 1;
    state.mira.targetX = Math.max(50, Math.min(VIEW_W - 50, state.mira.x + dir * 70));
    state.mira.face = dir;
    pendingAction = null;
  }
});

// ---- drawing ----

function drawDialogue() {
  if (!state.dialogue) return;
  const { speaker, text } = state.dialogue;
  ctx.fillStyle = 'rgba(10,8,20,0.88)';
  ctx.fillRect(40, DIALOGUE_Y, VIEW_W - 80, DIALOGUE_H);
  ctx.strokeStyle = 'rgba(255,207,122,0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40.5, DIALOGUE_Y + 0.5, VIEW_W - 81, DIALOGUE_H - 1);
  ctx.fillStyle = '#ffcf7a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker, 62, DIALOGUE_Y + 24);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '17px Georgia, serif';
  wrapText(text, 62, DIALOGUE_Y + 50, VIEW_W - 124, 22);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawTitle() {
  ctx.fillStyle = 'rgba(8,6,16,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffcf7a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lanterns of the Low Tide', VIEW_W / 2, 268);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point and click tale of the last lighthouse keeper', VIEW_W / 2, 308);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#c9bdd8';
  ctx.fillText('The beacon has been dark a year. The fog ships come tonight.', VIEW_W / 2, 352);
  ctx.fillText('Find the tide chart. Earn the brass key. Light the lamp.', VIEW_W / 2, 380);
  const pulse = 0.65 + Math.sin(state.time * 3) * 0.35;
  ctx.fillStyle = `rgba(255,207,122,${pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— click to begin —', VIEW_W / 2, 448);
  ctx.fillStyle = '#8a7f9a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('click to walk & use · Tab cycles hotspots · 1–4 picks an object', VIEW_W / 2, 486);
}

function drawEnding() {
  ctx.fillStyle = 'rgba(8,6,16,0.45)';
  ctx.fillRect(0, 0, VIEW_W, 200);
  ctx.fillStyle = '#ffdf9e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', VIEW_W / 2, 92);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The fog ships will find the harbor tonight — and Mira kept the light.', VIEW_W / 2, 128);
  const pulse = 0.65 + Math.sin(state.time * 3) * 0.35;
  ctx.fillStyle = `rgba(255,207,122,${pulse})`;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('— click anywhere to play again —', VIEW_W / 2, 164);
}

function drawSceneName() {
  ctx.fillStyle = 'rgba(10,8,20,0.6)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  const name = state.scene === 'harbor' ? 'Low Tide Harbor — dusk' : 'Inside the Lighthouse';
  ctx.fillText(name, VIEW_W - 18, 28);
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Mira arrives, then the hotspot answers at once.
  if (state.mira.targetX !== null) {
    const arrived = updateWalk(state, dt);
    if (state.mira.walking && now - lastStepSound > 340) {
      lastStepSound = now;
      sfx.step();
    }
    if (arrived && pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      actNow(action);
    }
  }

  if (state.scene === 'harbor') paintHarbor(ctx, state);
  else paintBeaconRoom(ctx, state);

  if (state.scene === 'harbor') drawBram(ctx, state);
  drawMira(ctx, state);

  const hotspots = visibleHotspots(state);
  if (!state.ending) drawHotspotMarkers(ctx, state, hotspots);
  drawDialogue();
  drawInventory(ctx, state);
  drawSceneName();
  if (state.ending) drawEnding();
  if (titleShown) drawTitle();

  // the cursor, last, so it floats over everything
  if (mouse.inside && !titleShown) {
    const label = state.hover ? cursorLabel(state, state.hover) : null;
    drawCursor(ctx, mouse.x, mouse.y, label);
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// For play-testing from the console and the screenshot driver.
window.__lanterns = { state, visibleHotspots };

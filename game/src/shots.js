import { MODE_OVER, MODE_PLAYING, resetWorld, startRun, stepWorld } from './world.js';

const STEP = 1 / 60;
export function stageShot(name, world) {
  resetWorld(world, 11);
  if (name === 'start') {
    for (let i = 0; i < 90; i += 1) stepWorld(world, emptyInput(), STEP);
    return world;
  }
  startRun(world);
  if (name === 'over') {
    for (let i = 0; i < 60 * 80 && world.mode === MODE_PLAYING && world.wave < 3; i += 1) {
      stepWorld(world, autopilotInput(world), STEP);
    }
    for (let i = 0; i < 60 * 100 && world.mode !== MODE_OVER; i += 1) {
      stepWorld(world, recklessInput(world), STEP);
    }
    for (let i = 0; i < 84; i += 1) stepWorld(world, emptyInput(), STEP);
    return world;
  }
  const targetWave = name === 'risk' ? 5 : 3;
  const maxSteps = 60 * (name === 'risk' ? 110 : 70);
  for (let i = 0; i < maxSteps; i += 1) {
    stepWorld(world, autopilotInput(world), STEP);
    if (world.mode !== MODE_PLAYING) break;
    if (world.wave >= targetWave && world.hazards.length >= 5 && world.seeds.length >= 2) {
      if (name !== 'risk' || world.multiplier >= 3) {
        for (let settle = 0; settle < 78 && world.mode === MODE_PLAYING; settle += 1) {
          stepWorld(world, autopilotInput(world), STEP);
        }
        break;
      }
    }
  }
  return world;
}
function emptyInput() {
  return { moveX: 0, moveY: 0, pointerActive: false, pointerX: 640, pointerY: 360, dash: false, start: false, pause: false, restart: false, mute: false };
}
function autopilotInput(world) {
  const player = world.player;
  let target = null;
  let bestScore = Infinity;
  for (const seed of world.seeds) {
    const seedDistance = Math.hypot(seed.x - player.x, seed.y - player.y);
    const hazardDistance = nearestHazard(world, seed);
    const riskBonus = hazardDistance < 145 ? -55 : 0;
    const score = seedDistance + riskBonus;
    if (score < bestScore) { bestScore = score; target = seed; }
  }
  let dx = target ? target.x - player.x : 640 - player.x;
  let dy = target ? target.y - player.y : 390 - player.y;
  let nearest = Infinity;
  for (const hazard of world.hazards) {
    const hx = player.x - hazard.x;
    const hy = player.y - hazard.y;
    const d = Math.hypot(hx, hy) || 1;
    nearest = Math.min(nearest, d);
    if (d < 165) {
      const weight = (165 - d) / 165;
      dx += (hx / d) * 190 * weight;
      dy += (hy / d) * 190 * weight;
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  const input = emptyInput();
  input.moveX = dx / len;
  input.moveY = dy / len;
  input.pointerActive = true;
  input.pointerX = player.x + input.moveX * 120;
  input.pointerY = player.y + input.moveY * 120;
  input.dash = nearest < 92 && player.dashCooldown <= 0;
  if (input.dash) {
    input.moveX = target ? Math.sign(target.x - player.x) || input.moveX : input.moveX;
    input.moveY = target ? Math.sign(target.y - player.y) || input.moveY : input.moveY;
  }
  return input;
}
function recklessInput(world) {
  const input = emptyInput();
  let target = null;
  let best = Infinity;
  for (const hazard of world.hazards) {
    const d = Math.hypot(hazard.x - world.player.x, hazard.y - world.player.y);
    if (d < best) { best = d; target = hazard; }
  }
  if (target) {
    input.moveX = Math.sign(target.x - world.player.x);
    input.moveY = Math.sign(target.y - world.player.y);
  }
  return input;
}
function nearestHazard(world, point) {
  let best = Infinity;
  for (const hazard of world.hazards) best = Math.min(best, Math.hypot(hazard.x - point.x, hazard.y - point.y));
  return best;
}

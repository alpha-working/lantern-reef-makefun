import { ARENA, TUNING, hazardLimit, hazardSpeed, scoreForDashKill, scoreForSeed, spawnInterval, waveQuota } from './config.js';
import { clamp, createSeededRandom, distance, pickRandom, randomRange } from './random.js';

export const MODE_TITLE = 'title';
export const MODE_PLAYING = 'playing';
export const MODE_PAUSED = 'paused';
export const MODE_OVER = 'over';
const HAZARD_LABELS = { thorn: 'Thorn drifter hit', shard: 'Shard hit', bloom: 'Bloom pulse hit' };

export function createWorld(seed = 1) {
  const world = { seed, random: createSeededRandom(seed), events: [] };
  resetWorld(world, seed);
  return world;
}
export function resetWorld(world, seed = world.seed || 1) {
  world.seed = seed;
  world.random = createSeededRandom(seed);
  world.mode = MODE_TITLE;
  world.time = 0;
  world.score = 0;
  world.best = world.best || 0;
  world.lives = 3;
  world.wave = 1;
  world.quotaCollected = 0;
  world.quotaNeeded = waveQuota(1);
  world.combo = 0;
  world.multiplier = 1;
  world.comboTimer = 0;
  world.nextExtraLife = TUNING.extraLifeEvery;
  world.player = { x: 640, y: 430, vx: 0, vy: 0, radius: TUNING.playerRadius, angle: -Math.PI / 2, dashTime: 0, dashCooldown: 0, dashX: 0, dashY: -1, invulnerable: 0 };
  world.hazards = [];
  world.seeds = [];
  world.particles = [];
  world.floaters = [];
  world.spawnTimer = 0.7;
  world.seedTimer = 0;
  world.shake = 0;
  world.flash = 0;
  world.lastDeathReason = '';
  world.stats = { seeds: 0, kills: 0, nearMisses: 0, maxCombo: 0, wavesCleared: 0 };
  world.events = [];
  for (let i = 0; i < 5; i += 1) spawnSeed(world);
  spawnHazard(world);
  spawnHazard(world);
  return world;
}
export function startRun(world) {
  const best = world.best || 0;
  resetWorld(world, world.seed || 1);
  world.best = best;
  world.mode = MODE_PLAYING;
  world.events.push('start');
  addFloater(world, 640, 300, 'WAVE 1', '#35f1ff', 34);
  return world;
}
export function stepWorld(world, input, dt) {
  const step = clamp(dt || 0, 0, 1 / 20);
  world.events = [];
  if (input.restart) return startRun(world);
  if (world.mode === MODE_TITLE) {
    updateEffects(world, step);
    driftAmbient(world, step);
    if (input.start || input.dash) startRun(world);
    return world;
  }
  if (world.mode === MODE_PAUSED) {
    if (input.pause) world.mode = MODE_PLAYING;
    return world;
  }
  if (world.mode === MODE_OVER) {
    updateEffects(world, step);
    if (input.start) startRun(world);
    return world;
  }
  if (input.pause) {
    world.mode = MODE_PAUSED;
    return world;
  }
  world.time += step;
  updatePlayer(world, input, step);
  updateSpawning(world, step);
  updateHazards(world, step);
  updateCollisions(world);
  updateCombo(world, step);
  updateEffects(world, step);
  return world;
}
export function nearestHazardDistance(world, point = world.player) {
  let best = Infinity;
  for (const hazard of world.hazards) best = Math.min(best, distance(point, hazard));
  return best;
}
export function spawnSeed(world) {
  let x = 640;
  let y = 360;
  for (let tries = 0; tries < 14; tries += 1) {
    x = randomRange(world.random, ARENA.left + 34, ARENA.right - 34);
    y = randomRange(world.random, ARENA.top + 34, ARENA.bottom - 34);
    if (Math.hypot(x - world.player.x, y - world.player.y) > 105) break;
  }
  world.seeds.push({ x, y, radius: TUNING.seedRadius, pulse: randomRange(world.random, 0, Math.PI * 2), age: 0 });
}
export function spawnHazard(world) {
  const side = Math.floor(world.random() * 4);
  const kinds = world.wave >= 3 ? ['thorn', 'thorn', 'shard', 'bloom'] : world.wave >= 2 ? ['thorn', 'thorn', 'shard'] : ['thorn'];
  const kind = pickRandom(world.random, kinds);
  let x = ARENA.left + 30;
  let y = ARENA.top + 30;
  if (side === 0) { x = randomRange(world.random, ARENA.left + 40, ARENA.right - 40); y = ARENA.top + 28; }
  if (side === 1) { x = ARENA.right - 28; y = randomRange(world.random, ARENA.top + 40, ARENA.bottom - 40); }
  if (side === 2) { x = randomRange(world.random, ARENA.left + 40, ARENA.right - 40); y = ARENA.bottom - 28; }
  if (side === 3) { x = ARENA.left + 28; y = randomRange(world.random, ARENA.top + 40, ARENA.bottom - 40); }
  const angle = Math.atan2(world.player.y - y, world.player.x - x) + randomRange(world.random, -0.35, 0.35);
  const speed = hazardSpeed(world.wave) * (kind === 'shard' ? 1.55 : kind === 'bloom' ? 0.72 : 1);
  world.hazards.push({
    x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    radius: kind === 'bloom' ? 25 : kind === 'shard' ? 16 : 21,
    baseRadius: kind === 'bloom' ? 25 : kind === 'shard' ? 16 : 21,
    kind, angle, phase: randomRange(world.random, 0, Math.PI * 2), nearMissed: false, age: 0,
  });
}
function updatePlayer(world, input, dt) {
  const player = world.player;
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.dashTime = Math.max(0, player.dashTime - dt);
  let dx = input.moveX || 0;
  let dy = input.moveY || 0;
  if (dx === 0 && dy === 0 && input.pointerActive) {
    const px = input.pointerX - player.x;
    const py = input.pointerY - player.y;
    const len = Math.hypot(px, py);
    if (len > 16) { dx = px / len; dy = py / len; }
  } else if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  }
  if (dx !== 0 || dy !== 0) player.angle = Math.atan2(dy, dx);
  if (input.dash && player.dashCooldown <= 0) {
    player.dashX = dx || Math.cos(player.angle);
    player.dashY = dy || Math.sin(player.angle);
    player.dashTime = TUNING.dashSeconds;
    player.dashCooldown = TUNING.dashCooldown;
    world.events.push('dash');
    addParticles(world, player.x, player.y, '#35f1ff', 10, 130);
  }
  const dashing = player.dashTime > 0;
  const speed = dashing ? TUNING.dashSpeed : TUNING.playerSpeed;
  player.vx = (dashing ? player.dashX : dx) * speed;
  player.vy = (dashing ? player.dashY : dy) * speed;
  player.x = clamp(player.x + player.vx * dt, ARENA.left + player.radius, ARENA.right - player.radius);
  player.y = clamp(player.y + player.vy * dt, ARENA.top + player.radius, ARENA.bottom - player.radius);
  if (dashing) addParticles(world, player.x, player.y, '#fff3b0', 2, 55);
}
function updateSpawning(world, dt) {
  world.seedTimer -= dt;
  if (world.seedTimer <= 0 && world.seeds.length < 7) {
    spawnSeed(world);
    world.seedTimer = 0.72;
  }
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.hazards.length < hazardLimit(world.wave)) {
    spawnHazard(world);
    world.spawnTimer = spawnInterval(world.wave) * randomRange(world.random, 0.78, 1.22);
  }
}
function updateHazards(world, dt) {
  const player = world.player;
  for (const hazard of world.hazards) {
    hazard.age += dt;
    if (hazard.kind === 'thorn') {
      const want = Math.atan2(player.y - hazard.y, player.x - hazard.x);
      let turn = want - hazard.angle;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      hazard.angle += clamp(turn, -1.7 * dt, 1.7 * dt);
      const speed = hazardSpeed(world.wave);
      hazard.vx = Math.cos(hazard.angle) * speed;
      hazard.vy = Math.sin(hazard.angle) * speed;
    } else if (hazard.kind === 'bloom') {
      hazard.radius = hazard.baseRadius + Math.sin(world.time * 3.1 + hazard.phase) * 4;
    }
    hazard.x += hazard.vx * dt;
    hazard.y += hazard.vy * dt;
    if (hazard.x < ARENA.left + hazard.radius || hazard.x > ARENA.right - hazard.radius) hazard.vx *= -1;
    if (hazard.y < ARENA.top + hazard.radius || hazard.y > ARENA.bottom - hazard.radius) hazard.vy *= -1;
    hazard.x = clamp(hazard.x, ARENA.left + hazard.radius, ARENA.right - hazard.radius);
    hazard.y = clamp(hazard.y, ARENA.top + hazard.radius, ARENA.bottom - hazard.radius);
    const gap = distance(player, hazard) - player.radius - hazard.radius;
    if (!hazard.nearMissed && gap > 0 && gap < 24 && player.dashTime <= 0 && player.invulnerable <= 0) {
      hazard.nearMissed = true;
      world.stats.nearMisses += 1;
      addScore(world, 5 * world.multiplier);
      addFloater(world, player.x, player.y - 34, 'NEAR +', '#35f1ff', 20);
      world.events.push('near');
    }
  }
}
function updateCollisions(world) {
  const player = world.player;
  world.seeds = world.seeds.filter((seed) => {
    seed.age += 1 / 60;
    if (distance(player, seed) <= player.radius + seed.radius + 5) {
      collectSeed(world, seed);
      return false;
    }
    return true;
  });
  const survivors = [];
  for (const hazard of world.hazards) {
    const touching = distance(player, hazard) <= player.radius + hazard.radius - 2;
    if (touching && player.dashTime > 0) {
      killHazard(world, hazard);
    } else if (touching && player.invulnerable <= 0) {
      hitPlayer(world, hazard);
    } else {
      survivors.push(hazard);
    }
    if (world.mode !== MODE_PLAYING) {
      survivors.push(...world.hazards.slice(world.hazards.indexOf(hazard) + 1));
      break;
    }
  }
  world.hazards = survivors;
}
function collectSeed(world, seed) {
  const risky = nearestHazardDistance(world, seed) < 145 || world.player.dashTime > 0;
  world.combo += risky ? 2 : 1;
  world.comboTimer = TUNING.comboWindow;
  world.multiplier = Math.min(8, 1 + Math.floor(world.combo / 4));
  world.stats.maxCombo = Math.max(world.stats.maxCombo, world.combo);
  const points = scoreForSeed(world.multiplier, risky);
  addScore(world, points);
  world.quotaCollected += 1;
  world.stats.seeds += 1;
  addFloater(world, seed.x, seed.y - 18, `+${points}`, risky ? '#fff7ae' : '#ffd166', risky ? 27 : 22);
  addParticles(world, seed.x, seed.y, '#ffd166', risky ? 16 : 9, 150);
  world.events.push(risky ? 'risk' : 'collect');
  if (world.quotaCollected >= world.quotaNeeded) advanceWave(world);
}
function killHazard(world, hazard) {
  world.combo += 2;
  world.comboTimer = TUNING.comboWindow;
  world.multiplier = Math.min(8, 1 + Math.floor(world.combo / 4));
  const points = scoreForDashKill(world.multiplier);
  addScore(world, points);
  world.stats.kills += 1;
  world.stats.maxCombo = Math.max(world.stats.maxCombo, world.combo);
  addFloater(world, hazard.x, hazard.y - 20, `DASH +${points}`, '#35f1ff', 25);
  addParticles(world, hazard.x, hazard.y, hazard.kind === 'shard' ? '#ff7b00' : '#ff2e88', 22, 220);
  world.shake = Math.max(world.shake, 4);
  world.events.push('kill');
}
function hitPlayer(world, hazard) {
  world.lives -= 1;
  world.combo = 0;
  world.multiplier = 1;
  world.comboTimer = 0;
  world.player.invulnerable = TUNING.invulnerableSeconds;
  world.lastDeathReason = HAZARD_LABELS[hazard.kind] || 'Hazard hit';
  world.shake = 12;
  world.flash = 0.22;
  addFloater(world, world.player.x, world.player.y - 38, world.lastDeathReason, '#ff5d73', 24);
  addParticles(world, world.player.x, world.player.y, '#ff5d73', 26, 240);
  world.events.push('hit');
  if (world.lives <= 0) {
    world.mode = MODE_OVER;
    world.best = Math.max(world.best || 0, world.score);
    world.events.push('over');
  }
}
function advanceWave(world) {
  world.stats.wavesCleared += 1;
  world.wave += 1;
  world.quotaCollected = 0;
  world.quotaNeeded = waveQuota(world.wave);
  const bonus = 100 * world.wave;
  addScore(world, bonus);
  addFloater(world, 640, 300, `WAVE ${world.wave}  +${bonus}`, '#35f1ff', 38);
  world.events.push('wave');
  spawnHazard(world);
  if (world.wave >= 3) spawnHazard(world);
}
function addScore(world, points) {
  world.score += points;
  while (world.score >= world.nextExtraLife) {
    if (world.lives < TUNING.maxLives) {
      world.lives += 1;
      addFloater(world, 640, 210, 'EXTRA LIFE', '#7dff8a', 30);
      world.events.push('life');
    }
    world.nextExtraLife += TUNING.extraLifeEvery;
  }
}
function updateCombo(world, dt) {
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
      world.multiplier = 1;
    }
  }
}
function updateEffects(world, dt) {
  world.shake = Math.max(0, world.shake - dt * 28);
  world.flash = Math.max(0, world.flash - dt);
  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.96;
    particle.vy *= 0.96;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((particle) => particle.life > 0);
  for (const floater of world.floaters) {
    floater.y -= dt * 42;
    floater.life -= dt;
  }
  world.floaters = world.floaters.filter((floater) => floater.life > 0);
}
function driftAmbient(world, dt) {
  for (const hazard of world.hazards) {
    hazard.x += hazard.vx * dt * 0.35;
    hazard.y += hazard.vy * dt * 0.35;
    if (hazard.x < ARENA.left + hazard.radius || hazard.x > ARENA.right - hazard.radius) hazard.vx *= -1;
    if (hazard.y < ARENA.top + hazard.radius || hazard.y > ARENA.bottom - hazard.radius) hazard.vy *= -1;
    hazard.x = clamp(hazard.x, ARENA.left + hazard.radius, ARENA.right - hazard.radius);
    hazard.y = clamp(hazard.y, ARENA.top + hazard.radius, ARENA.bottom - hazard.radius);
  }
}
export function addParticles(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = randomRange(world.random, 0, Math.PI * 2);
    const velocity = randomRange(world.random, speed * 0.25, speed);
    world.particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, life: randomRange(world.random, 0.25, 0.7), color, size: randomRange(world.random, 2, 5) });
  }
}
export function addFloater(world, x, y, text, color, size) {
  world.floaters.push({ x, y, text, color, size, life: 1.05 });
}

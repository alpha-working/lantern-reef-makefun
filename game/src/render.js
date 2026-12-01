import { ARENA, COLORS, TUNING, VIEW } from './config.js';
import { MODE_OVER, MODE_PAUSED, MODE_TITLE } from './world.js';

export function drawGame(ctx, world) {
  drawBackground(ctx, world);
  drawSeeds(ctx, world);
  drawHazards(ctx, world);
  drawPlayer(ctx, world);
  drawEffects(ctx, world);
  drawHud(ctx, world);
  if (world.mode === MODE_TITLE) drawTitle(ctx, world);
  if (world.mode === MODE_PAUSED) drawPaused(ctx);
  if (world.mode === MODE_OVER) drawGameOver(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 45, 85, ${Math.min(0.28, world.flash)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
export function drawHud(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 18, 26, 0.88)';
  ctx.fillRect(0, 0, VIEW.width, 104);
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 104);
  ctx.lineTo(VIEW.width, 104);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 34, 28);
  for (let i = 0; i < world.lives; i += 1) drawLifeIcon(ctx, 52 + i * 34, 66);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`x ${world.lives}`, 52 + Math.max(1, world.lives) * 34 + 8, 66);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('SCORE', 640, 24);
  ctx.fillStyle = COLORS.text;
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), 640, 62);
  ctx.fillStyle = world.multiplier > 1 ? COLORS.seedHot : COLORS.muted;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(`MULTIPLIER x${world.multiplier}   SEEDS ${world.quotaCollected}/${world.quotaNeeded}`, 640, 92);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('WAVE', 1246, 28);
  ctx.fillStyle = COLORS.text;
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(String(world.wave), 1246, 66);
  drawDashMeter(ctx, world);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244, 251, 255, 0.78)';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('WASD / arrows or mouse move   ·   Space / click dash   ·   P pause   ·   R restart', 640, 696);
  ctx.restore();
}
function drawBackground(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#062a36');
  gradient.addColorStop(0.55, COLORS.reef);
  gradient.addColorStop(1, COLORS.deep);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.strokeStyle = 'rgba(53, 241, 255, 0.13)';
  ctx.lineWidth = 2;
  for (let x = ARENA.left; x <= ARENA.right; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA.top);
    ctx.lineTo(x, ARENA.bottom);
    ctx.stroke();
  }
  for (let y = ARENA.top; y <= ARENA.bottom; y += 68) {
    ctx.beginPath();
    ctx.moveTo(ARENA.left, y);
    ctx.lineTo(ARENA.right, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.20)';
  ctx.lineWidth = 4;
  ctx.strokeRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  ctx.strokeStyle = 'rgba(53, 241, 255, 0.16)';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(640, 390, 90 + i * 62 + Math.sin(world.time * 0.7 + i) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
function drawPlayer(ctx, world) {
  const player = world.player;
  const blink = player.invulnerable > 0 && Math.floor(world.time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.globalAlpha = blink ? 0.42 : 1;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
  glow.addColorStop(0, 'rgba(255, 243, 176, 0.55)');
  glow.addColorStop(1, 'rgba(255, 243, 176, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(player.angle);
  ctx.fillStyle = COLORS.player;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(-18, -17);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-18, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.playerCore;
  ctx.beginPath();
  ctx.arc(4, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  if (player.dashTime > 0) {
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 30, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();
}
function drawSeeds(ctx, world) {
  for (const seed of world.seeds) {
    const pulse = 1 + Math.sin(world.time * 5 + seed.pulse) * 0.12;
    const risky = world.hazards.some((hazard) => Math.hypot(hazard.x - seed.x, hazard.y - seed.y) < 145);
    ctx.save();
    ctx.translate(seed.x, seed.y);
    ctx.rotate(world.time * 1.7 + seed.pulse);
    ctx.scale(pulse, pulse);
    if (risky) {
      ctx.strokeStyle = COLORS.seedHot;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = risky ? COLORS.seedHot : COLORS.seed;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
function drawHazards(ctx, world) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const hazard of world.hazards) {
    const d = Math.hypot(hazard.x - world.player.x, hazard.y - world.player.y);
    if (d < nearestDistance) { nearestDistance = d; nearest = hazard; }
  }
  for (const hazard of world.hazards) {
    ctx.save();
    ctx.translate(hazard.x, hazard.y);
    if (hazard === nearest) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, hazard.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (hazard.kind === 'shard') drawShard(ctx, hazard);
    else if (hazard.kind === 'bloom') drawBloom(ctx, hazard, world.time);
    else drawThorn(ctx, hazard, world.time);
    ctx.restore();
  }
}
function drawThorn(ctx, hazard, time) {
  ctx.rotate(time * 1.8 + hazard.phase);
  ctx.fillStyle = COLORS.thorn;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const radius = i % 2 === 0 ? hazard.radius : hazard.radius * 0.58;
    const angle = (i / 16) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
}
function drawShard(ctx, hazard) {
  ctx.rotate(hazard.angle);
  ctx.fillStyle = COLORS.shard;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-16, -12);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-16, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
function drawBloom(ctx, hazard, time) {
  ctx.fillStyle = COLORS.bloom;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2 + time * 0.8;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * hazard.radius * 0.55, Math.sin(angle) * hazard.radius * 0.55, hazard.radius * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1454';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
}
function drawEffects(ctx, world) {
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life * 1.6);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const floater of world.floaters) {
    ctx.globalAlpha = Math.min(1, floater.life * 1.8);
    ctx.font = `900 ${floater.size}px system-ui, sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(2, 18, 26, 0.85)';
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}
function drawTitle(ctx, world) {
  drawPanel(ctx, 230, 178, 820, 344);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.seedHot;
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('LANTERN REEF', 640, 244);
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText('Collect ember seeds. Dash through thorns. Chase the risk multiplier.', 640, 302);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText('Move: WASD / arrows / mouse     Dash: Space / click     Pause: P     Restart: R', 640, 352);
  ctx.fillStyle = COLORS.cyan;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', 640, 420);
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(`BEST ${String(world.best || 0).padStart(6, '0')}`, 640, 466);
}
function drawGameOver(ctx, world) {
  drawPanel(ctx, 280, 164, 720, 392);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff5d73';
  ctx.font = '900 66px system-ui, sans-serif';
  ctx.fillText('GAME OVER', 640, 232);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', 640, 286);
  ctx.fillStyle = COLORS.text;
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), 640, 342);
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`WAVE ${world.wave}   ·   SEEDS ${world.stats.seeds}   ·   DASH KILLS ${world.stats.kills}   ·   BEST COMBO ${world.stats.maxCombo}`, 640, 404);
  ctx.fillStyle = COLORS.seedHot;
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(world.lastDeathReason || 'The reef went dark', 640, 444);
  ctx.fillStyle = COLORS.cyan;
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RESTART', 640, 502);
}
function drawPaused(ctx) {
  drawPanel(ctx, 440, 280, 400, 150);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.text;
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', 640, 340);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Press P to resume', 640, 388);
}
function drawPanel(ctx, x, y, width, height) {
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 22);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
function drawLifeIcon(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = COLORS.player;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.playerCore;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawDashMeter(ctx, world) {
  const ready = world.player.dashCooldown <= 0;
  const ratio = ready ? 1 : 1 - world.player.dashCooldown / TUNING.dashCooldown;
  ctx.save();
  ctx.fillStyle = 'rgba(244, 251, 255, 0.18)';
  ctx.fillRect(34, 96, 150, 5);
  ctx.fillStyle = ready ? COLORS.cyan : COLORS.muted;
  ctx.fillRect(34, 96, 150 * ratio, 5);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(ready ? 'DASH READY' : 'DASH', 34, 87);
  ctx.restore();
}

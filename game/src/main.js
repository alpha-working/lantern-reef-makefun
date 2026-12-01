import { VIEW } from './config.js';
import { attachInput, createInput, readInputFrame } from './input.js';
import { createAudio, ensureAudio, playEvent, toggleMute } from './audio.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7) || 7;
const world = createWorld(seed);
const input = createInput();
const audio = createAudio();
let viewScale = 1;
let viewX = 0;
let viewY = 0;
let lastStatus = '';

attachInput(input, canvas, toLogicalPoint);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

if (params.has('shot')) {
  stageShot(params.get('shot'), world);
  drawFrame();
  updateStatus(true);
} else {
  let previous = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - previous) / 1000));
    previous = now;
    const frameInput = readInputFrame(input);
    if (frameInput.mute) toggleMute(audio);
    if (frameInput.start || frameInput.dash) ensureAudio(audio);
    stepWorld(world, frameInput, dt);
    for (const event of world.events) playEvent(audio, event);
    drawFrame();
    updateStatus(false);
    requestAnimationFrame(frame);
  });
}
function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  viewScale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  viewX = (canvas.width - VIEW.width * viewScale) / 2;
  viewY = (canvas.height - VIEW.height * viewScale) / 2;
  if (params.has('shot')) drawFrame();
}
function toLogicalPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return {
    x: ((clientX - rect.left) * dpr - viewX) / viewScale,
    y: ((clientY - rect.top) * dpr - viewY) / viewScale,
  };
}
function drawFrame() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#04141c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const shakeX = world.shake ? Math.sin(world.time * 71) * world.shake : 0;
  const shakeY = world.shake ? Math.cos(world.time * 83) * world.shake * 0.6 : 0;
  ctx.setTransform(viewScale, 0, 0, viewScale, viewX + shakeX * viewScale, viewY + shakeY * viewScale);
  drawGame(ctx, world);
}
function updateStatus(force) {
  const text = `Lantern Reef ${world.mode}. Score ${world.score}. Lives ${world.lives}. Wave ${world.wave}. Multiplier ${world.multiplier}.`;
  if (force || text !== lastStatus) {
    status.textContent = text;
    lastStatus = text;
  }
}

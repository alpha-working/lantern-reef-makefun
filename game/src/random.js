export function createSeededRandom(seed = 1) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function randomRange(random, min, max) {
  return min + (max - min) * random();
}
export function randomInt(random, min, max) {
  return Math.floor(randomRange(random, min, max + 1));
}
export function pickRandom(random, values) {
  return values[Math.floor(random() * values.length) % values.length];
}
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

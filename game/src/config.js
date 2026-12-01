export const VIEW = { width: 1280, height: 720 };
export const ARENA = { left: 54, top: 118, right: 1226, bottom: 664 };
export const COLORS = {
  deep: '#04141c',
  reef: '#07303a',
  reefLine: '#0d5560',
  player: '#fff3b0',
  playerCore: '#ffb703',
  seed: '#ffd166',
  seedHot: '#fff7ae',
  thorn: '#ff2e88',
  shard: '#ff7b00',
  bloom: '#b388ff',
  cyan: '#35f1ff',
  text: '#f4fbff',
  muted: '#a9d6de',
  panel: 'rgba(2, 18, 26, 0.82)',
};
export const TUNING = {
  playerRadius: 18,
  playerSpeed: 330,
  dashSpeed: 760,
  dashSeconds: 0.16,
  dashCooldown: 0.82,
  invulnerableSeconds: 1.25,
  seedRadius: 13,
  comboWindow: 3.2,
  extraLifeEvery: 5000,
  maxLives: 5,
};
export function waveQuota(wave) {
  return 5 + wave * 2;
}
export function hazardLimit(wave) {
  return Math.min(16, 4 + wave * 2);
}
export function spawnInterval(wave) {
  return Math.max(0.55, 1.55 - wave * 0.11);
}
export function hazardSpeed(wave) {
  return 58 + wave * 9;
}
export function scoreForSeed(multiplier, risky) {
  return (risky ? 25 : 10) * multiplier;
}
export function scoreForDashKill(multiplier) {
  return 40 * multiplier;
}

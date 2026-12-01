export function createAudio() {
  return { context: null, muted: false };
}
export function ensureAudio(audio) {
  if (!audio.context && typeof window !== 'undefined' && window.AudioContext) {
    audio.context = new window.AudioContext();
  }
  if (audio.context?.state === 'suspended') audio.context.resume();
}
export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
export function playEvent(audio, event) {
  if (audio.muted) return;
  if (event === 'collect') playTone(audio, 660, 0.07, 'sine', 0.05);
  else if (event === 'risk') playTone(audio, 880, 0.09, 'triangle', 0.06);
  else if (event === 'dash') playTone(audio, 220, 0.08, 'sawtooth', 0.035);
  else if (event === 'kill') playTone(audio, 520, 0.11, 'square', 0.05);
  else if (event === 'hit') playTone(audio, 140, 0.18, 'sawtooth', 0.07);
  else if (event === 'wave') playTone(audio, 740, 0.16, 'triangle', 0.06);
  else if (event === 'life') playTone(audio, 990, 0.16, 'sine', 0.06);
  else if (event === 'over') playTone(audio, 110, 0.35, 'triangle', 0.07);
}
function playTone(audio, frequency, seconds, type, gainValue) {
  ensureAudio(audio);
  if (!audio.context) return;
  const now = audio.context.currentTime;
  const oscillator = audio.context.createOscillator();
  const gain = audio.context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  oscillator.connect(gain).connect(audio.context.destination);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

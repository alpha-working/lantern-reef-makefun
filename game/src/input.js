const MOVE_KEYS = new Set(['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's']);
export function createInput() {
  return {
    keys: new Set(),
    pointerActive: false,
    pointerX: 640,
    pointerY: 360,
    dashQueued: false,
    startQueued: false,
    pauseQueued: false,
    restartQueued: false,
    muteQueued: false,
  };
}
export function attachInput(input, canvas, toLogicalPoint) {
  const keyName = (event) => (event.key.length === 1 ? event.key.toLowerCase() : event.key.toLowerCase());
  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (MOVE_KEYS.has(key) || key === ' ') event.preventDefault();
    if (MOVE_KEYS.has(key)) input.keys.add(key);
    if (event.repeat) return;
    if (key === ' ') {
      input.dashQueued = true;
      input.startQueued = true;
    } else if (key === 'enter') input.startQueued = true;
    else if (key === 'p') input.pauseQueued = true;
    else if (key === 'r') input.restartQueued = true;
    else if (key === 'm') input.muteQueued = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(keyName(event));
  });
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogicalPoint(event.clientX, event.clientY);
    input.pointerActive = true;
    input.pointerX = point.x;
    input.pointerY = point.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogicalPoint(event.clientX, event.clientY);
    input.pointerActive = true;
    input.pointerX = point.x;
    input.pointerY = point.y;
    input.dashQueued = true;
    input.startQueued = true;
    canvas.setPointerCapture?.(event.pointerId);
  });
}
export function readInputFrame(input) {
  const left = input.keys.has('arrowleft') || input.keys.has('a');
  const right = input.keys.has('arrowright') || input.keys.has('d');
  const up = input.keys.has('arrowup') || input.keys.has('w');
  const down = input.keys.has('arrowdown') || input.keys.has('s');
  const frame = {
    moveX: (right ? 1 : 0) - (left ? 1 : 0),
    moveY: (down ? 1 : 0) - (up ? 1 : 0),
    pointerActive: input.pointerActive,
    pointerX: input.pointerX,
    pointerY: input.pointerY,
    dash: input.dashQueued,
    start: input.startQueued,
    pause: input.pauseQueued,
    restart: input.restartQueued,
    mute: input.muteQueued,
  };
  input.dashQueued = false;
  input.startQueued = false;
  input.pauseQueued = false;
  input.restartQueued = false;
  input.muteQueued = false;
  return frame;
}

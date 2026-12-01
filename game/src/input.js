// Keyboard + mouse input. WASD/arrows move, click gathers/attacks or sets a
// walk target, 1/2/3 build, E eats, Space swings the axe, P pauses, M mutes.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_EAT = 'eat';
export const ACTION_SWING = 'swing';
export const ACTION_BUILD_FIRE = 'buildFire';
export const ACTION_BUILD_SHELTER = 'buildShelter';
export const ACTION_BUILD_TORCH = 'buildTorch';

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM, ' ': ACTION_SWING, p: ACTION_PAUSE, P: ACTION_PAUSE,
  Escape: ACTION_PAUSE, e: ACTION_EAT, E: ACTION_EAT,
  1: ACTION_BUILD_FIRE, 2: ACTION_BUILD_SHELTER, 3: ACTION_BUILD_TORCH,
  m: 'mute', M: 'mute',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null; let clickWorld = null;
  const toWorld = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  const onKeyDown = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) pressed.add(KEY_ACTIONS[e.key] || e.key);
    held.add(e.key.toLowerCase());
  };
  const onKeyUp = (e) => held.delete(e.key.toLowerCase());
  const onMouse = (e) => { click = toWorld(e); clickWorld = click; };
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', onMouse);
  return {
    axis() {
      let x = 0; let y = 0;
      if (held.has('a') || held.has('arrowleft')) x -= 1;
      if (held.has('d') || held.has('arrowright')) x += 1;
      if (held.has('w') || held.has('arrowup')) y -= 1;
      if (held.has('s') || held.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
    takeAction(name) { if (pressed.has(name)) { pressed.delete(name); return true; } return false; },
    takeClick() { const c = click; click = null; return c; },
    takeClickWorld() { const c = clickWorld; clickWorld = null; return c; },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('mousedown', onMouse);
    },
  };
}

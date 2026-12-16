const key = 'wisdom.viewport.light';

export function readLight() {
  try { return localStorage.getItem(key) === 'true'; }
  catch { return false; }
}

export function saveLight(enabled) {
  try { localStorage.setItem(key, String(enabled)); }
  catch { /* Remain usable for this session. */ }
}

export function graphics(light) {
  return light ? { dpr: 0.75, shadows: false } : { dpr: [1, 2], shadows: true };
}

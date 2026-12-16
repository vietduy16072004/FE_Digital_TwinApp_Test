export function readViews(key) {
  try {
    const entries = JSON.parse(localStorage.getItem(key));
    const vector = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
    return entries.filter(v => typeof v?.name === 'string' && vector(v.eye) && vector(v.target)
      && v.eye.some((x, i) => x !== v.target[i]));
  } catch { return []; }
}

export function restore(orbit, view) {
  if (!orbit) return;
  orbit.target.fromArray(view.target);
  orbit.object.position.fromArray(view.eye);
  orbit.update();
}

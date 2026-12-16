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

export function reorder(views, index, delta) {
  const target = index + delta;
  if (!views[target] || !views[index]) return views;
  const result = views.slice();
  result.splice(target, 0, ...result.splice(index, 1));
  return result;
}

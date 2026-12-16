function key(user) {
  return 'digital-twin:pins:' + user;
}

export function readPins(user) {
  try {
    const ids = JSON.parse(localStorage.getItem(key(user)));
    if (Array.isArray(ids)) return ids.filter(id => ['number', 'string'].includes(typeof id));
  } catch { /* Storage may be unavailable. */ }
  return [];
}

export function savePins(user, ids) {
  try {
    localStorage.setItem(key(user), JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

export function pinnedFirst(items, pins) {
  const set = new Set(pins);
  return [...items].sort((a, b) => Number(set.has(b.id)) - Number(set.has(a.id)));
}

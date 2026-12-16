export function visibleElements(items, query) {
  const term = query.trim().toLowerCase();
  return items.filter(item => [item.name, item.id, item.type].some(field =>
    String(field ?? '').toLowerCase().includes(term)));
}

const key = 'dt-working-grid';
export const defaults = { visible: true, cell: 1, section: 5 };
export function readGrid() {
  try {
    const grid = JSON.parse(localStorage.getItem(key));
    if (typeof grid.visible === 'boolean' && [0.1, 0.5, 1, 2].includes(grid.cell)
      && [5, 10, 20].includes(grid.section)) return grid;
  } catch { /* Ignore missing browser storage. */ }
  return defaults;
}
export function saveGrid(grid) {
  try { localStorage.setItem(key, JSON.stringify(grid)); } catch { /* Session only. */ }
}

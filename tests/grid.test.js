import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, readGrid, saveGrid } from '../src/components/canvas/grid.js';
test('grid settings reject invalid intervals and restore hidden grids', () => {
  let value = 'broken';
  Object.defineProperty(globalThis, 'localStorage', { value: {
    getItem: () => value, setItem: (_, next) => { value = next; },
  } });
  assert.deepEqual(readGrid(), defaults);
  saveGrid({ visible: false, cell: 0, section: 10 });
  assert.deepEqual(readGrid(), defaults);
  const next = { visible: false, cell: 0.5, section: 10 };
  saveGrid(next);
  assert.deepEqual(readGrid(), next);
});

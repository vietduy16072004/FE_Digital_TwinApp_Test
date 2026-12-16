import { arrange } from '../src/store/alignment.js';
import test from 'node:test';
import assert from 'node:assert/strict';
test('alignment uses the last item and spacing leaves endpoints unchanged', () => {
  const items = [0, 8, 2].map(posX => ({ id: posX, posX }));
  assert.deepEqual(arrange(items, 0, true).map(p => p.position[0]), [4]);
  assert.deepEqual(arrange(items, 0, false).map(p => p.position[0]), [2,2]);
  assert.deepEqual(arrange(items.slice(1), 0, true), []);
  assert.equal(items[2].posX, 2);
});

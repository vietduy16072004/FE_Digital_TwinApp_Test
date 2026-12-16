import test from 'node:test';
import assert from 'node:assert/strict';
import { visibleElements } from '../src/store/elementSearch.js';

test('scene browser searches name, numeric ID and type without changing the scene', () => {
  const items = [{ name: 'North', id: 17, type: 'BOX' }, { id: 'zz', type: 'CONE' }];
  for (const term of [' north ', '17', 'box']) assert.deepEqual(visibleElements(items, term), [items[0]]);
  assert.deepEqual(visibleElements(items, 'missing'), []);
  assert.equal(items.length, 2);
});

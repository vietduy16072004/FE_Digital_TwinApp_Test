import test from 'node:test';
import assert from 'node:assert/strict';
import { reorder } from '../src/components/canvas/bookmarks.js';

test('reorder preserves the original bookmarks and respects endpoints', () => {
  const original = Object.freeze(['A', 'B', 'C']);
  assert.deepEqual(reorder(original, 1, -1), ['B', 'A', 'C']);
  assert.deepEqual(reorder(original, 1, 1), ['A', 'C', 'B']);
  assert.equal(reorder(original, 0, -1), original);
});

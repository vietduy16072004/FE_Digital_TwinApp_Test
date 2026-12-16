import test from 'node:test';
import assert from 'node:assert/strict';
import { readLight, saveLight, graphics } from '../src/components/canvas/graphics.js';

test('light mode reduces pixel density, removes shadows and defaults safely', () => {
  assert.equal(readLight(), false);
  const store = new Map();
  globalThis.localStorage = { getItem: key => store.get(key), setItem: (k, v) => store.set(k, v) };
  try {
    saveLight(true);
    assert.deepEqual(graphics(readLight()), { dpr: 0.75, shadows: false });
    saveLight(false);
    assert.deepEqual(graphics(readLight()), { dpr: [1, 2], shadows: true });
  } finally { delete globalThis.localStorage; }
});

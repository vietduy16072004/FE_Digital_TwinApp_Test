import test from 'node:test';
import assert from 'node:assert/strict';
import { readPins, savePins, pinnedFirst } from '../src/store/pins.js';

test('pin ordering preserves search order and isolates accounts', () => {
  const map = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => map.get(key), setItem: (key, value) => map.set(key, value),
  } });
  const items = [1, 2, 3].map(id => ({ id }));
  assert.equal(savePins('a', [3]), true);
  assert.deepEqual(readPins('b'), []);
  assert.deepEqual(pinnedFirst(items, readPins('a')).map(p => p.id), [3, 1, 2]);
  delete globalThis.localStorage;
  assert.equal(savePins('a', []), false);
  assert.deepEqual(readPins('a'), []);
});

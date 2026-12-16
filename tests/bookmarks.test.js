import { readViews, restore } from '../src/components/canvas/bookmarks.js';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
test('restore skips damaged bookmarks and separates projects', () => {
  const view = { name: 'North', eye: [1,2,3], target: [0,1,0] };
  Object.defineProperty(globalThis, 'localStorage', { value: {
    getItem: key => key === 'a' ? JSON.stringify([view, {}, null]) : 'invalid',
  } });
  assert.deepEqual(readViews('a'), [view]);
  assert.deepEqual(readViews('b'), []);
  const orbit = { object: { position: new Vector3() }, target: new Vector3(), update() {} };
  restore(orbit, view);
  assert.deepEqual(orbit.object.position.toArray(), view.eye);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { meshTransform } from '../src/components/elements/meshTransform.js';

test('flat coordinates work before the first edit', () => {
  assert.deepEqual(meshTransform({ posX: -4, posY: 2, rotZ: 1 }), {
    position: [-4, 2, 0], rotation: [0, 0, 1],
  });
});

test('absolute edits replace previous offsets including resets to zero', () => {
  const element = { posX: 8, posY: 3, rotZ: 1,
    transform: { position: { x: 10, y: 0, z: 1 }, rotation: { z: 0 } } };
  assert.deepEqual(meshTransform(element), { position: [10, 0, 1], rotation: [0, 0, 0] });
});

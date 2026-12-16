import assert from 'node:assert/strict';
import test from 'node:test';
import { grounded } from '../src/components/elements/bounds.js';

test('floor positioning uses rotated geometry without altering X or Z', () => {
  const base = { type: 'CYLINDER', posX: -1, posY: -10, posZ: 4 };
  assert.deepEqual(grounded(base).position, [-1,0.75,4]);
  const rotated = grounded({ ...base, rotZ: Math.PI / 2 });
  assert.ok(Math.abs(rotated.position[1] - 0.5) < 1e-6);
  assert.equal(rotated.rotation[2], Math.PI / 2);
});

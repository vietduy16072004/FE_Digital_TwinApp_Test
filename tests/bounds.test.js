import assert from 'node:assert/strict';
import test from 'node:test';
import { grounded, dimensions, overlaps } from '../src/components/elements/bounds.js';

test('floor positioning uses rotated geometry without altering X or Z', () => {
  const base = { type: 'CYLINDER', posX: -1, posY: -10, posZ: 4 };
  assert.deepEqual(grounded(base).position, [-1,0.75,4]);
  const rotated = grounded({ ...base, rotZ: Math.PI / 2 });
  assert.ok(Math.abs(rotated.position[1] - 0.5) < 1e-6);
  assert.equal(rotated.rotation[2], Math.PI / 2);
});

test('bounds follow rotation rather than the local size', () => {
  const actual = dimensions({ type: 'CYLINDER', rotZ: Math.PI / 2, posY: 4 });
  assert.deepEqual(actual.map(n => n.toFixed(1)), ['1.5','1.0','1.0']);
});

test('overlap checks exclude face contact and separated objects', () => {
  const boxes = [0,1,1.5,4].map((posX,id) => ({ id, posX }));
  assert.deepEqual(overlaps(boxes), [[1,2]]);
});

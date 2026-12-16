import { measurement, useMeasure } from '../src/store/measurement.js';
import { Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
test('point picking measures world distance and starts over on the next point', () => {
  const { start, pick } = useMeasure.getState();
  start('distance');
  pick(new Vector3(-1,0,0));
  pick(new Vector3(2,0,4));
  assert.equal(measurement(useMeasure.getState().points), 5);
  pick(new Vector3());
  assert.equal(measurement(useMeasure.getState().points), null);
});

test('middle vertex angles use degrees and reject zero-length sides', () => {
  const a = [1,2,3], b = [1,0,3], c = [3,0,3];
  assert.equal(measurement([a,b,c], 'angle'), 90);
  assert.equal(measurement([a,a,c], 'angle'), null);
});

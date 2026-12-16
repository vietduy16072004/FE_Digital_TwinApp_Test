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

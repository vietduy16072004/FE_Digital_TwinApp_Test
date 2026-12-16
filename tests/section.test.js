import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { sectionPlane } from '../src/components/elements/section.js';
test('sections clip the positive side of the selected world axis', () => {
  for (const [i, axis] of ['X','Y','Z'].entries()) {
    const plane = sectionPlane(axis, -2);
    assert.ok(plane.distanceToPoint(new Vector3().setComponent(i, -3)) > 0);
    assert.ok(plane.distanceToPoint(new Vector3()) < 0);
  }
  assert.equal(sectionPlane('', 4), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { frameObjects, orient } from '../src/components/canvas/view.js';

test('framing respects viewport aspect and bounds of translated components', () => {
  const camera = new PerspectiveCamera(45, 0.5);
  camera.position.set(0, 0, 10);
  const orbit = { object: camera, target: new Vector3(), update() {} };
  const box = new Mesh(new BoxGeometry(2, 1, 1));
  box.position.x = 8;
  frameObjects(orbit, [box]);
  assert.equal(orbit.target.x, 8);
  const distance = camera.position.z;
  camera.aspect = 2;
  frameObjects(orbit, [box]);
  assert.ok(camera.position.z < distance);
  frameObjects(orbit, [box, new Mesh(box.geometry)]);
  assert.equal(orbit.target.x, 4);
  assert.ok(camera.position.z > distance);
});

test('view presets preserve the orbit center and camera distance', () => {
  const object = new PerspectiveCamera();
  const target = new Vector3(1, 2, 3);
  const distance = object.position.distanceTo(target);
  for (const view of ['top','side','iso','front']) {
    orient({ object, target, update() {} }, view);
    assert.ok(Math.abs(object.position.distanceTo(target) - distance) < 1e-8);
    assert.deepEqual(target.toArray(), [1, 2, 3]);
  }
  assert.equal(object.position.x, 1);
});

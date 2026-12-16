import { Box3, Sphere, Vector3 } from 'three';

export function frameObjects(orbit, objects) {
  const box = new Box3();
  for (const object of objects) box.expandByObject(object, true);
  if (box.isEmpty()) return;
  const { center, radius } = box.getBoundingSphere(new Sphere());
  const camera = orbit.object;
  const halfVertical = camera.getEffectiveFOV() * Math.PI / 360;
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * camera.aspect);
  const distance = 1.15 * Math.max(radius, 0.01) / Math.sin(Math.min(halfVertical, halfHorizontal));
  const direction = new Vector3().subVectors(camera.position, orbit.target).normalize();
  camera.position.copy(center).addScaledVector(direction, distance);
  camera.far = Math.max(camera.far, distance + radius * 2);
  camera.updateProjectionMatrix();
  orbit.target.copy(center);
  orbit.update();
}

export function orient(orbit, view) {
  const axes = { front: [0, 0, 1], side: [1, 0, 0], top: [0, 1, 0.000001], iso: [1, 1, 1] };
  if (!orbit || !axes[view]) return;
  const { object: camera, target } = orbit;
  const distance = camera.position.distanceTo(target);
  camera.position.copy(target).add(new Vector3(...axes[view]).setLength(distance));
  orbit.update();
}

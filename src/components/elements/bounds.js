import { Vector3, Box3, BoxGeometry, ConeGeometry, CylinderGeometry, Mesh } from 'three';
import { meshTransform } from './meshTransform.js';

const shapes = {
  BOX: new BoxGeometry(1, 1, 1),
  CONE: new ConeGeometry(0.5, 1.5, 32),
  CYLINDER: new CylinderGeometry(0.5, 0.5, 1.5, 32),
};

export function worldBounds(element) {
  const mesh = new Mesh(shapes[element.type] ?? shapes.BOX);
  const { position, rotation } = meshTransform(element);
  mesh.position.fromArray(position);
  mesh.rotation.set(...rotation);
  return new Box3().setFromObject(mesh, true);
}

export function grounded(element) {
  const result = meshTransform(element);
  result.position[1] -= worldBounds(element).min.y;
  return result;
}

export function dimensions(item) {
  return worldBounds(item).getSize(new Vector3()).toArray();
}

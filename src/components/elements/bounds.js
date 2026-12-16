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

export function overlaps(items) {
  const boxes = items.map(item => ({ item, box: worldBounds(item) }))
    .sort((a, b) => a.box.min.x - b.box.min.x);
  const pairs = [];
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      if (b.box.min.x >= a.box.max.x) break;
      const size = a.box.clone().intersect(b.box).getSize(new Vector3());
      if (Math.min(...size.toArray()) > 1e-7) pairs.push([a.item.id, b.item.id]);
    }
  }
  return pairs;
}

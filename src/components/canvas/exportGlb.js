import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { meshTransform } from '../elements/meshTransform.js';

export async function exportGlb(elements) {
  const group = new Group();
  const shapes = {
    BOX: new BoxGeometry(1, 1, 1),
    CYLINDER: new CylinderGeometry(0.5, 0.5, 1.5, 32),
    CONE: new ConeGeometry(0.5, 1.5, 32),
  };
  const material = new MeshStandardMaterial({ color: '#94a3b8' });
  try {
    for (const item of elements) {
      const mesh = new Mesh(shapes[item.type] ?? shapes.BOX, material);
      const { position, rotation } = meshTransform(item);
      mesh.name = item.name || String(item.id);
      mesh.position.fromArray(position);
      mesh.rotation.set(...rotation);
      group.add(mesh);
    }
    return await new GLTFExporter().parseAsync(group, { binary: true });
  } finally {
    for (const shape of Object.values(shapes)) shape.dispose();
    material.dispose();
  }
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { exportGlb } from '../src/components/canvas/exportGlb.js';

test('GLB reloads geometry at the model coordinates without editor helpers', async () => {
  globalThis.FileReader = class {
    async readAsArrayBuffer(blob) {
      this.result = await blob.arrayBuffer();
      this.onloadend();
    }
  };
  const bytes = await exportGlb([{ id: 'A', type: 'CONE', posX: 2, rotZ: Math.PI / 2 }]);
  const { scene } = await new GLTFLoader().parseAsync(bytes, '');
  const objects = [];
  scene.traverse(node => { if (node.isMesh) objects.push(node); });
  assert.equal(objects.length, 1);
  assert.equal(objects[0].position.x, 2);
  assert.ok(Math.abs(objects[0].rotation.z - Math.PI / 2) < 1e-6);
});

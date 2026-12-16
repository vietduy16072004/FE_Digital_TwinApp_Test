import { csv } from '../src/components/canvas/exportData.js';
import assert from 'node:assert/strict';
import test from 'node:test';

test('CSV escapes formulas and quotes while retaining negative coordinates and degrees', () => {
  const result = csv([{ id: 3, name: '=A1,"B"', type: 'BOX', posX: -5, rotY: Math.PI, transformError: true }]);
  assert.equal(result.split('\r\n').length, 2);
  assert.match(result, /"BOX",-5,0,0,0,180,0,unsaved$/);
  assert.ok(result.includes("'=A1,"));
  assert.ok(result.includes('""B""'));
});

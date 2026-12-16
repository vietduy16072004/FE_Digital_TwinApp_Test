import { compare, csv, snapshot } from '../src/components/canvas/exportData.js';
import assert from 'node:assert/strict';
import test from 'node:test';

test('CSV escapes formulas and quotes while retaining negative coordinates and degrees', () => {
  const result = csv([{ id: 3, name: '=A1,"B"', type: 'BOX', posX: -5, rotY: Math.PI, transformError: true }]);
  assert.equal(result.split('\r\n').length, 2);
  assert.match(result, /"BOX",-5,0,0,0,180,0,unsaved$/);
  assert.ok(result.includes("'=A1,"));
  assert.ok(result.includes('""B""'));
});

test('snapshot includes only project identity and component fields', () => {
  const result = snapshot(3, [{ id: 1, type: 'BOX', posY: 8, accessToken: 'x', members: ['a'] }]);
  assert.deepEqual(result, { version: 1, projectId: 3, elements: [
    { id: 1, name: '', type: 'BOX', position: [0,8,0], rotation: [0,0,0] },
  ] });
});

test('local comparison rejects foreign, duplicate and malformed input', () => {
  const a = snapshot('demo', [{ id: 1 }, { id: 2 }]);
  const b = snapshot('demo', [{ id: 1, posZ: 3, rotX: 1 }, { id: 3 }]);
  assert.deepEqual(compare(a, b), { added: ['3'], removed: ['2'], moved: ['1'], rotated: ['1'], renamed: [], retyped: [] });
  assert.throws(() => compare({ ...a, projectId: 'other' }, b));
  assert.throws(() => compare({ ...a, elements: [a.elements[0], a.elements[0]] }, b));
  a.elements[0].position = [0];
  assert.throws(() => compare(a, b));
});

test('a component can change both metadata fields without moving', () => {
  const before = snapshot('demo', [{ id: 7, name: 'North', type: 'BOX' }]);
  const after = snapshot('demo', [{ id: 7, name: 'South', type: 'CONE' }]);
  assert.deepEqual(compare(before, after), {
    added: [], removed: [], moved: [], rotated: [], renamed: ['7'], retyped: ['7'],
  });
});

test('renaming alone does not change type or geometry', () => {
  const box = { id: 12, name: 'North', type: 'BOX', posX: 4 };
  const diff = compare(snapshot('demo', [box]), snapshot('demo', [{ ...box, name: 'Cửa Bắc' }]));
  assert.deepEqual(diff, {
    added: [], removed: [], moved: [], rotated: [], renamed: ['12'], retyped: [],
  });
});

test('type changes follow IDs even when identically named components reorder', () => {
  const box = { id: 12, name: 'Panel', type: 'BOX' };
  const other = { ...box, id: 13 };
  const before = snapshot('demo', [box, other]);
  const after = snapshot('demo', [other, { ...box, type: 'CONE' }]);
  assert.deepEqual(compare(before, after), {
    added: [], removed: [], moved: [], rotated: [], renamed: [], retyped: ['12'],
  });
});

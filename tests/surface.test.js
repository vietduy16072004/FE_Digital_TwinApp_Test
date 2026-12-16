import assert from 'node:assert/strict';
import test from 'node:test';
import { appearance } from '../src/components/elements/surface.js';

test('surface modes preserve selection and return to neutral gray', () => {
  assert.notEqual(appearance('type', 'BOX').color, appearance('type', 'CONE').color);
  for (const mode of ['wire', 'solid', 'type']) {
    assert.equal(appearance(mode, 'BOX', true).color, '#3b82f6');
    assert.equal(appearance(mode, 'BOX').wireframe, mode === 'wire');
  }
  assert.equal(appearance('solid', 'BOX').color, '#94a3b8');
});

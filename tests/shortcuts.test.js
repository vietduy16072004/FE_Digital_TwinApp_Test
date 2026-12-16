import test from 'node:test';
import assert from 'node:assert/strict';
import { viewportCommand } from '../src/components/canvas/shortcuts.js';

test('editor shortcuts do not intercept text, composition or modified keys', () => {
  assert.equal(viewportCommand({ key: 'R' }), 'rotate');
  assert.equal(viewportCommand({ key: 'Escape' }), 'clear');
  for (const option of ['metaKey', 'ctrlKey', 'altKey', 'shiftKey', 'repeat', 'isComposing']) {
    assert.equal(viewportCommand({ key: 'g', [option]: true }), undefined);
  }
  assert.equal(viewportCommand({ key: 'f', target: { closest: () => true } }), undefined);
});

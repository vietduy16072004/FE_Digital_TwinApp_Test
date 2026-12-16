import test from 'node:test';
import assert from 'node:assert/strict';
import { capture } from '../src/components/canvas/capture.js';
test('a blocked screenshot restores visible helpers even on failure', () => {
  const guide = { visible: true, userData: { guide: true } };
  const scene = { traverse: fn => fn(guide) };
  const gl = { render() {}, domElement: { toDataURL() {
    assert.equal(guide.visible, false);
    throw new Error('blocked');
  } } };
  assert.throws(() => capture({ gl, scene }, true), /blocked/);
  assert.equal(guide.visible, true);
});

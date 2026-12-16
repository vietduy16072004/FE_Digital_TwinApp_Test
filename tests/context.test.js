import test from 'node:test';
import assert from 'node:assert/strict';
import { monitorContext } from '../src/components/canvas/context.js';

test('monitors creation failure and loss in capture phase and releases both', () => {
  const listeners = new Map();
  const container = {
    addEventListener(key, handler, capture) {
      assert.equal(capture, true);
      listeners.set(key, handler);
    },
    removeEventListener(key, handler, capture) {
      assert.equal(capture, true);
      assert.equal(handler, listeners.get(key));
      listeners.delete(key);
    },
  };
  let errors = 0;
  const stop = monitorContext(container, () => errors++);
  for (const type of ['webglcontextlost', 'webglcontextcreationerror']) {
    const event = new Event(type, { cancelable: true });
    listeners.get(type)(event);
    assert.ok(event.defaultPrevented);
  }
  stop();
  assert.equal(errors, 2);
  assert.equal(listeners.size, 0);
});

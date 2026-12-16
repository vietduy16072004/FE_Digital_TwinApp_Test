import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberWorkspace, restoreWorkspace } from '../src/store/workspace.js';

function setup(t) {
  const entries = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  } });
  t.after(() => { delete globalThis.localStorage; });
  return entries;
}

test('restores only the project summary for the same user', t => {
  setup(t);
  for (const view of ['editor', 'members']) {
    rememberWorkspace('a', view, { id: 42, name: 'Demo', extra: 'unused' });
    assert.deepEqual(restoreWorkspace('a'), { view, project: { id: 42, name: 'Demo' } });
    assert.equal(restoreWorkspace('b').view, 'projects');
  }
  rememberWorkspace(null);
  assert.equal(restoreWorkspace('a').view, 'projects');
});

test('corrupt, unknown and incomplete views recover to the dashboard', t => {
  const cache = setup(t);
  for (const value of ['{', '{"userId":"a","view":"editor"}', '{"userId":"a","view":"other"}']) {
    cache.set('wisdom_dt_workspace', value);
    assert.equal(restoreWorkspace('a').view, 'projects');
  }
});

import store from '../src/store/useConstructionStore.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('isolation never removes geometry and hiding clears selection', () => {
  store.setState({ elements: [{ id: 1 }, { id: 2 }], selectedElementId: 2 });
  const { isolateSelected, hideSelected, showAll } = store.getState();
  isolateSelected();
  assert.deepEqual(store.getState().hidden, [1]);
  hideSelected();
  assert.equal(store.getState().selectedElementId, null);
  showAll();
  assert.equal(store.getState().elements.length, 2);
  assert.deepEqual(store.getState().hidden, []);
});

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

test('locked components reject numerical and pointer edits before sending requests', async () => {
  store.setState({ elements: [{ id: 1 }] });
  const { toggleLock, updateTransform } = store.getState();
  toggleLock(1);
  assert.equal(await updateTransform(1, [1,2,3], [0,0,0]), false);
  assert.deepEqual(store.getState().elements, [{ id: 1, locked: true }]);
  toggleLock(1);
  assert.equal(store.getState().elements[0].locked, false);
});

test('modifier selection keeps a primary component and clears on deselection', () => {
  const { toggleSelection, selectElement } = store.getState();
  store.setState({ elements: [{ id: 1 }, { id: 2 }], selection: [], fetchElementDetails: async () => {} });
  toggleSelection(1);
  toggleSelection(2);
  assert.deepEqual(store.getState().selection, [1, 2]);
  toggleSelection(2);
  assert.equal(store.getState().selectedElementId, 1);
  selectElement(null);
  assert.deepEqual(store.getState().selection, []);
});

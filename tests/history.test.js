import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../src/api/clients.js';
import store from '../src/store/useConstructionStore.js';

test('undo retains its cursor after failure and redo restores the original edit', async t => {
  const put = t.mock.method(api, 'put', async () => ({}));
  store.setState({ elements: [{ id: 'a', posX: 4 }] });
  const { updateTransform, replay } = store.getState();
  await updateTransform('a', [5,0,0], [0,0,0]);
  put.mock.mockImplementationOnce(async () => { throw Error(); });
  await replay(true);
  assert.equal(store.getState().past.length, 1);
  assert.equal(store.getState().elements[0].transform.position.x, 5);
  await replay(true);
  assert.equal(store.getState().elements[0].transform.position.x, 4);
  await replay(false);
  assert.equal(store.getState().elements[0].transform.position.x, 5);
});

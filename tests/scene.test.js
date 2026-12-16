import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../src/api/clients.js';
import store from '../src/store/useConstructionStore.js';

const { fetchElements, selectElement, createElementDetail } = store.getState();

test('late scene loads cannot replace the active project', async t => {
  const old = Promise.withResolvers();
  t.mock.method(api, 'get', url => url.includes('/old/') ? old.promise : { data: [{ id: 2 }] });
  const first = fetchElements('old');
  await fetchElements('new');
  old.resolve({ data: { data: [{ id: 1 }] } });
  await first;
  assert.deepEqual(store.getState().elements, [{ id: 2 }]);
});

test('deselecting an element invalidates its pending details', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'get', () => pending.promise);
  selectElement(42);
  selectElement(null);
  pending.resolve({ data: { data: [{ id: 1 }] } });
  await pending.promise;
  assert.deepEqual(store.getState().currentDetails, []);
});

test('finishing a save after a project switch does not reload old details', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'post', () => pending.promise);
  const get = t.mock.method(api, 'get', async () => ({ data: [] }));
  const saving = createElementDetail(42, { faceName: 'MAIN' });
  await fetchElements('other');
  pending.resolve();
  assert.equal(await saving, true);
  assert.equal(get.mock.callCount(), 1);
  assert.equal(store.getState().selectedElementId, null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../src/api/clients.js';
import store from '../src/store/useProjectStore.js';

const { fetchProjects, resetProjects, createProject, selectProject } = store.getState();
test.beforeEach(resetProjects);

test('logout isolates the next account from a pending list request', async t => {
  const old = Promise.withResolvers();
  const get = t.mock.method(api, 'get', async () => ({ data: { data: [{ id: 2 }] } }));
  get.mock.mockImplementationOnce(() => old.promise);
  selectProject({ id: 1 });
  const request = fetchProjects();
  resetProjects();
  await fetchProjects();
  old.resolve({ data: { data: [{ id: 1 }] } });
  await request;
  assert.deepEqual(store.getState().projects, [{ id: 2 }]);
  assert.equal(store.getState().currentProject, null);
});

test('a delayed create cannot insert a project into a later session', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'post', () => pending.promise);
  const request = createProject('Draft', '');
  resetProjects();
  pending.resolve({ data: { data: { id: 3 } } });
  assert.equal((await request).success, false);
  assert.deepEqual(store.getState().projects, []);
});

test('a failed refresh from an older request cannot replace a valid result', async t => {
  const old = Promise.withResolvers();
  const get = t.mock.method(api, 'get', async () => ({ data: { data: [] } }));
  get.mock.mockImplementationOnce(() => old.promise);
  const request = fetchProjects();
  await fetchProjects();
  old.reject(new Error('offline'));
  await request;
  assert.equal(store.getState().error, null);
});

test('incomplete create responses leave the project list usable', async t => {
  t.mock.method(api, 'post', async () => ({ data: {} }));
  assert.equal((await createProject('Draft', '')).success, false);
  assert.equal(store.getState().loading, false);
  assert.deepEqual(store.getState().projects, []);
});

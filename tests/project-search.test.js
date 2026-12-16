import test from 'node:test';
import assert from 'node:assert/strict';
import { visibleProjects } from '../src/store/projectSearch.js';
import store from '../src/store/useProjectStore.js';
import api from '../src/api/clients.js';

const { fetchProjects, loadMore, resetProjects } = store.getState();
test.beforeEach(resetProjects);

test('accent-insensitive multi-word search spans names, descriptions and IDs', () => {
  const projects = [{ id: 19, name: 'Cầu Đỏ', description: 'Đà Nẵng' }, { id: 20, name: 'Kho' }];
  assert.deepEqual(visibleProjects(projects, ' DA  cau do 19 ', 'default'), [projects[0]]);
  assert.deepEqual(visibleProjects(projects, 'xyz', 'default'), []);
});

test('natural sorting preserves the source list and keeps invalid dates last', () => {
  const items = [{ name: 'A10' }, { name: 'A2', createdAt: '2025-01-01' }, { name: 'A3', createdAt: '2026-01-01' }];
  const names = order => visibleProjects(items, '', order).map(item => item.name);
  assert.deepEqual(names('name'), ['A2', 'A3', 'A10']);
  assert.deepEqual(names('newest'), ['A3', 'A2', 'A10']);
  assert.deepEqual(names('oldest'), ['A2', 'A3', 'A10']);
  assert.deepEqual(names('default'), ['A10', 'A2', 'A3']);
});

test('a failed second page can be retried without losing or duplicating projects', async t => {
  const first = Array.from({ length: 50 }, (_, id) => ({ id }));
  const pages = [];
  t.mock.method(api, 'get', async (_, { params }) => {
    pages.push(params.page);
    if (pages.length === 2) throw new Error('offline');
    return { data: { data: params.page === 1 ? first : [{ id: 49 }, { id: 50 }] } };
  });
  await fetchProjects();
  await loadMore();
  assert.equal(store.getState().projects.length, 50);
  assert.ok(store.getState().error);
  await loadMore();
  await loadMore();
  assert.deepEqual(pages, [1, 2, 2]);
  assert.equal(store.getState().projects.length, 51);
  assert.equal(store.getState().hasMore, false);
  assert.equal(store.getState().error, null);
});

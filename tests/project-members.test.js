import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../src/api/clients.js';
import store from '../src/store/useProjectMemberStore.js';

const { fetchMembers, addMember, removeMember } = store.getState();
const entries = [{ userId: 'shared' }];

test('a late list cannot replace members of the new project', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'get', url => url === '/projects/a/members'
    ? pending.promise : Promise.resolve({ data: entries }));
  const first = fetchMembers('a');
  await fetchMembers('b');
  pending.resolve({ data: { data: [{ userId: 'other' }] } });
  await first;
  assert.deepEqual(store.getState().members, entries);
  assert.equal(store.getState().projectId, 'b');
});

test('failed loads clear prior rows and unexpected payloads show an error', async t => {
  t.mock.method(api, 'get', async () => ({ data: { data: null } }));
  await fetchMembers('missing');
  assert.deepEqual(store.getState().members, []);
  assert.ok(store.getState().error);
  assert.equal(store.getState().loading, false);
});

test('finishing mutations after a switch never changes the new project', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'get', async () => ({ data: { data: entries } }));
  t.mock.method(api, 'post', () => pending.promise);
  t.mock.method(api, 'delete', () => pending.promise);
  await fetchMembers('a');
  const adding = addMember('a', 'new');
  const removing = removeMember('a', 'shared');
  await fetchMembers('b');
  pending.resolve();
  await Promise.all([adding, removing]);
  assert.equal(store.getState().projectId, 'b');
  assert.deepEqual(store.getState().members, entries);
});

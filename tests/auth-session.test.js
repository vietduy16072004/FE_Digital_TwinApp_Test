import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../src/api/clients.js';

const data = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
  removeItem: key => data.delete(key),
} });
globalThis.window = { localStorage: globalThis.localStorage };
const session = { user: { id: 'a' }, accessToken: 'test', isAuthenticated: true };
data.set('auth-storage', JSON.stringify({ state: { ...session, loading: true, error: 'old' }, version: 0 }));
const { default: store } = await import('../src/store/useAuthStore.js');

test('refresh restores the session without stale request flags', () => {
  assert.equal(store.getState().loading, false);
  assert.equal(store.getState().error, null);
  assert.equal(store.getState().user.id, 'a');
  store.setState({ loading: true, error: 'temporary' });
  assert.deepEqual(JSON.parse(data.get('auth-storage')).state, session);
});

test('the last profile request wins even if responses arrive out of order', async t => {
  const pending = Promise.withResolvers();
  const get = t.mock.method(api, 'get', async () => ({ data: { fullName: 'New' } }));
  get.mock.mockImplementationOnce(() => pending.promise);
  const first = store.getState().fetchProfile();
  await store.getState().fetchProfile();
  pending.resolve({ data: { fullName: 'Old' } });
  await first;
  assert.equal(store.getState().user.fullName, 'New');
});

test('late response after logout cannot restore the old profile or storage', async t => {
  const pending = Promise.withResolvers();
  t.mock.method(api, 'get', () => pending.promise);
  const first = store.getState().fetchProfile();
  store.getState().logout();
  pending.resolve({ data: { fullName: 'Old' } });
  await first;
  assert.equal(store.getState().user, null);
  assert.equal(store.getState().loading, false);
  assert.equal(store.getState().error, null);
  assert.equal(data.has('auth-storage'), false);
});

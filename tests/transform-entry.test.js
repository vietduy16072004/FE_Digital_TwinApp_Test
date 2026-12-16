import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../src/api/clients.js';
import store from '../src/store/useConstructionStore.js';
import { shifted, transformInputs, parseTransform } from '../src/components/elements/meshTransform.js';

const element = { id: 'box', posX: 1 / 3, rotY: Math.PI / 2 };
const { updateTransform } = store.getState();

test('editing angles in degrees preserves precision on untouched axes', () => {
  const fields = transformInputs(element);
  assert.equal(fields[4], '90');
  fields[1] = '-4.25';
  fields[4] = '-180';
  assert.deepEqual(parseTransform(fields, element), {
    position: [1 / 3, -4.25, 0], rotation: [0, -Math.PI, 0],
  });
  for (const invalid of ['', '1e999', 'NaN']) {
    fields[3] = invalid;
    assert.equal(parseTransform(fields, element), null);
  }
});

test('failed transforms keep the edit available for retry', async t => {
  store.setState({ elements: [element] });
  const put = t.mock.method(api, 'put', async () => ({}));
  put.mock.mockImplementationOnce(async () => { throw new Error('offline'); });
  const args = ['box', [0, 1, 2], [0, Math.PI, 0]];
  assert.equal(await updateTransform(...args), false);
  const edited = store.getState().elements[0];
  assert.equal(edited.transformError, true);
  assert.equal(edited.transform.rotation.y, Math.PI);
  assert.equal(await updateTransform(...args), true);
  assert.equal(store.getState().elements[0].transformError, false);
  assert.deepEqual(put.mock.calls[1].arguments, ['/elements/box', {
    posX: 0, posY: 1, posZ: 2, rotX: 0, rotY: Math.PI, rotZ: 0,
  }]);
});

test('overlapping saves and late failures do not corrupt a different scene', async t => {
  store.setState({ elements: [element] });
  const pending = Promise.withResolvers();
  const put = t.mock.method(api, 'put', () => pending.promise);
  const args = ['box', [4, 1, 0], [0, 0, 0]];
  const first = updateTransform(...args);
  assert.equal(await updateTransform(...args), false);
  assert.equal(put.mock.callCount(), 1);
  store.setState({ elements: [element], sceneId: store.getState().sceneId + 1 });
  pending.reject(new Error('offline'));
  await first;
  assert.deepEqual(store.getState().elements, [element]);
});

test('snap intervals are positive model units and radians, or null for free movement', () => {
  const { setSnap } = store.getState();
  setSnap('translate', '0.5');
  setSnap('rotate', '90');
  assert.equal(store.getState().rotationSnap, Math.PI / 2);
  const step = store.getState().translationSnap;
  assert.equal(Math.round(-1.4 / step) * step, -1.5);
  setSnap('translate', '0');
  assert.equal(store.getState().translationSnap, null);
});

test('relative moves retain orientation and accept negative offsets', () => {
  const next = shifted({ posX: 2, rotZ: 1 }, ['-3','0','5']);
  assert.deepEqual(next, { position: [-1,0,5], rotation: [0,0,1] });
  assert.equal(shifted({}, ['','0','1']), null);
});

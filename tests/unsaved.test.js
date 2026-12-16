import test from 'node:test';
import assert from 'node:assert/strict';
import { retryFailed, preventLoss, unsaved } from '../src/store/unsaved.js';

test('warn on pending and failed edits until saved', () => {
  const items = [{ savingTransform: true }, { transformError: true }, {}];
  assert.equal(unsaved(items).length, 2);
  let warnings = 0;
  const event = { preventDefault: () => warnings++ };
  for (const item of items) preventLoss(event, [item]);
  assert.equal(warnings, 2);
  items[0].savingTransform = items[1].transformError = false;
  preventLoss(event, items);
  assert.equal(warnings, 2);
});

test('retry skips locks and saves, respects limits and stops on project change', async () => {
  const elements = Array.from({ length: 15 }, (_, id) => ({ id, posX: id, transformError: true }));
  elements[0].locked = true;
  elements[1].savingTransform = true;
  const state = { sceneId: 1, elements, updateTransform: async (id, pos) => id === pos[0] && id !== 2 };
  const results = await retryFailed(() => state);
  assert.equal(results.length, 10);
  assert.deepEqual(results[0], { id: 2, saved: false });
  assert.equal(results[1].saved, true);
  state.updateTransform = async () => { state.sceneId++; return true; };
  assert.equal((await retryFailed(() => state)).length, 1);
});

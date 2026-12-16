import test from 'node:test';
import assert from 'node:assert/strict';
import { preventLoss, unsaved } from '../src/store/unsaved.js';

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

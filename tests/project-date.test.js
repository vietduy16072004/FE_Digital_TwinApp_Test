import test from 'node:test';
import assert from 'node:assert/strict';
import { displayDate } from '../src/store/projectDate.js';
test('both project views tolerate absent or invalid creation dates', () => {
  for (const date of [null, '', 'abc']) assert.equal(displayDate(date), '—');
  assert.match(displayDate('2024-01-02'), /2024/);
});

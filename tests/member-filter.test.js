import { filterMembers } from '../src/store/memberFilter.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('membership filters follow role changes and removal', () => {
  const list = [{ userId: 'ABC', projectRole: 'EDITOR' }, { userId: 15, projectRole: 'ADMIN' }];
  assert.equal(filterMembers(list, ' ab ', 'EDITOR').length, 1);
  list[0].projectRole = 'ADMIN';
  assert.equal(filterMembers(list, 'ab', 'EDITOR').length, 0);
  list.shift();
  assert.equal(filterMembers(list, '15', '').length, 1);
});

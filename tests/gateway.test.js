import assert from 'node:assert/strict';
import test from 'node:test';
import { gatewayUrl } from '../src/api/gatewayUrl.js';

test('gateway supports local development, subpaths and hosted APIs', () => {
  assert.equal(gatewayUrl(), 'http://localhost:3000/api');
  assert.equal(gatewayUrl('  '), 'http://localhost:3000/api');
  assert.equal(gatewayUrl(' /api/v1/ '), '/api/v1');
  assert.equal(gatewayUrl('https://demo.example.org/service/'), 'https://demo.example.org/service');
});

test('invalid gateway settings are rejected at startup', () => {
  for (const value of ['/path?query', '/path#fragment', '//demo.example.org', 'ftp://demo.example.org', 'https://demo.example.org/?q=1', 'bad']) {
    assert.throws(() => gatewayUrl(value));
  }
});

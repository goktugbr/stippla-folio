import test from 'node:test';
import assert from 'node:assert/strict';
import { varsayilanDil } from './dil.js';

test('dil secilmediyse bir kez Turkce', () => {
  assert.equal(varsayilanDil('auto', false), 'tr');
  assert.equal(varsayilanDil(undefined, false), 'tr');
});
test('kullanicinin sectigi dil korunur', () => {
  assert.equal(varsayilanDil('en', false), null);
  assert.equal(varsayilanDil('auto', true), null);
});

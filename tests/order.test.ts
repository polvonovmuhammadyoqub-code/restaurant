import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatOrderPhone, normalizeOrderPhone } from '../src/lib/orderPhone.ts';
import { getOrderTotals } from '../src/lib/orderTotals.ts';

test('formats and normalizes national and international Uzbekistan phone input', () => {
  for (const input of ['90 123 45 67', '+998 (90) 123-45-67', '998901234567']) {
    assert.equal(formatOrderPhone(input), '+998 90 123 45 67');
    assert.equal(normalizeOrderPhone(input), '+998901234567');
  }
});

test('rejects incomplete, foreign, overlong, repeated-digit, and malformed numbers', () => {
  for (const input of ['', '90 123', '+1 650 555 0100', '9001234567', '999999999', '90abc1234567']) {
    assert.equal(normalizeOrderPhone(input), null);
  }
});

test('adds a configured fee only to its currency group', () => {
  const subtotals = [{ amount: 38_000, currency: 'UZS' }, { amount: 12.5, currency: 'EUR' }];
  assert.deepEqual(getOrderTotals(subtotals, { amount: 5_000, currency: 'UZS' }), [
    { amount: 43_000, currency: 'UZS' }, { amount: 12.5, currency: 'EUR' },
  ]);
  assert.deepEqual(getOrderTotals(subtotals, null), subtotals);
  assert.deepEqual(getOrderTotals(subtotals, { amount: 4, currency: 'USD' }), [
    ...subtotals, { amount: 4, currency: 'USD' },
  ]);
});

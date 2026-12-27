import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPay, formatPosted } from './format.ts';

const now = new Date('2026-12-27T00:35:00Z');

test('a pay range gets even spacing and keeps its amounts', () => {
  assert.equal(formatPay('$35,3k- $52k'), '$35,3k – $52k');
  assert.equal(formatPay('OTE $25k - $35k'), 'OTE $25k – $35k');
  assert.equal(formatPay('Not stated'), 'Not stated');
});
test('a date reads as time passed', () => {
  assert.equal(formatPosted('2026-12-27', now), 'Today');
  assert.equal(formatPosted('2026-12-26', now), 'Yesterday');
  assert.equal(formatPosted('2026-12-18', now), '9 days ago');
  assert.equal(formatPosted('2026-12-11', now), '2 weeks ago');
  assert.equal(formatPosted('2026-10-01', now), '2 months ago');
  assert.equal(formatPosted('', now), 'Not stated');
});

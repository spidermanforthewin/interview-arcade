import assert from 'node:assert/strict';
import test from 'node:test';
import { nextStreak } from '../src/progress';

test('streak continues after a consecutive study day', () => {
  assert.equal(nextStreak('2026-08-07', new Date('2026-08-08T12:00:00Z')), 1);
});

test('streak resets after a gap and does not double count today', () => {
  const now = new Date('2026-08-08T12:00:00Z');
  assert.equal(nextStreak('2026-08-04', now), 0);
  assert.equal(nextStreak('2026-08-08', now), -1);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTENT_TARGETS, DIFFICULTY_TARGETS, FORMAT_TARGETS, LANGUAGE_TARGETS, TOTAL_LIBRARY_TARGET } from '../src/contentPlan';

test('the full-library taxonomy is exactly 5,000 reviewed learning units', () => {
  const total = CONTENT_TARGETS.reduce((sum, item) => sum + item.target, 0) + Object.values(LANGUAGE_TARGETS).reduce((sum, count) => sum + count, 0);
  assert.equal(total, TOTAL_LIBRARY_TARGET);
});

test('format and difficulty targets each cover the full launch library', () => {
  assert.equal(Object.values(FORMAT_TARGETS).reduce((sum, count) => sum + count, 0), TOTAL_LIBRARY_TARGET);
  assert.equal(Object.values(DIFFICULTY_TARGETS).reduce((sum, count) => sum + count, 0), TOTAL_LIBRARY_TARGET);
});

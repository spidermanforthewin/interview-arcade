import assert from 'node:assert/strict';
import test from 'node:test';
import { selectPracticeQuestions, updateQuestionStats } from '../src/learning';
import { QUESTIONS } from '../src/content';
import { UserProgress } from '../src/types';

const blank: UserProgress = { answered: {}, history: [], streak: 0 };

test('incorrect answers are placed in the next-day review queue', () => {
  const stats = updateQuestionStats(blank, { 'dsa-01': false }, new Date('2026-08-08T10:00:00Z'));
  assert.equal(stats['dsa-01'].attempts, 1);
  assert.equal(stats['dsa-01'].correct, 0);
  assert.equal(stats['dsa-01'].nextReviewAt.slice(0, 10), '2026-08-09');
});

test('due revision cards are prioritized in a mixed drill', () => {
  const progress: UserProgress = { ...blank, questionStats: { 'dsa-01': { attempts: 1, correct: 0, lastAnsweredAt: '2026-08-01T10:00:00Z', nextReviewAt: '2026-08-02T10:00:00Z' } } };
  const selection = selectPracticeQuestions(QUESTIONS, progress, { category: 'Mixed', count: 5, now: new Date('2026-08-08T10:00:00Z') });
  assert.equal(selection[0].id, 'dsa-01');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_CATEGORIES, QUESTIONS, questionMatchesLanguage, STUDY_LANGUAGES } from '../src/content';

test('every question is valid and has a unique id', () => {
  const ids = new Set<string>();
  for (const question of QUESTIONS) {
    assert.equal(ids.has(question.id), false, `duplicate id: ${question.id}`);
    ids.add(question.id);
    assert.equal(question.options.length, 4, `${question.id} needs four options`);
    assert.ok(question.answer >= 0 && question.answer < question.options.length, `${question.id} answer must reference an option`);
    assert.ok(question.explanation.length > 20, `${question.id} needs a useful explanation`);
  }
});

test('every practice category is represented', () => {
  for (const category of ALL_CATEGORIES) assert.ok(QUESTIONS.some(question => question.category === category), `${category} has no questions`);
});

test('every launch language has code drills and language filtering keeps them', () => {
  for (const language of STUDY_LANGUAGES) {
    const drills = QUESTIONS.filter(question => question.category === 'Code Drills' && question.language === language);
    assert.ok(drills.length >= 3, `${language} needs at least three code drills`);
    assert.ok(drills.every(question => questionMatchesLanguage(question, language)), `${language} drill was filtered out`);
  }
});

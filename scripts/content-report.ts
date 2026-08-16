import { QUESTIONS } from '../src/content';
import { CONTENT_TARGETS, countQuestionsByCategory, countQuestionsByLanguage, DIFFICULTY_TARGETS, FORMAT_TARGETS, LANGUAGE_TARGETS, TOTAL_LIBRARY_TARGET } from '../src/contentPlan';

const categoryCounts = countQuestionsByCategory(QUESTIONS);
const languageCounts = countQuestionsByLanguage(QUESTIONS);
const formatCounts = QUESTIONS.reduce<Record<string, number>>((counts, question) => ({ ...counts, [question.format ?? 'concept_mcq']: (counts[question.format ?? 'concept_mcq'] ?? 0) + 1 }), {});
const difficultyCounts = QUESTIONS.reduce<Record<string, number>>((counts, question) => ({ ...counts, [question.difficulty]: (counts[question.difficulty] ?? 0) + 1 }), {});

function rows(targets: Record<string, number>, actual: Record<string, number>) {
  return Object.entries(targets).map(([name, target]) => ({ name, live: actual[name] ?? 0, target, remaining: Math.max(target - (actual[name] ?? 0), 0) }));
}

console.log(`\nInterview Arcade content report — ${QUESTIONS.length}/${TOTAL_LIBRARY_TARGET} live starter questions\n`);
console.table(CONTENT_TARGETS.map(item => ({ module: item.title, live: item.appCategory ? categoryCounts[item.appCategory] ?? 0 : 0, target: item.target, remaining: Math.max(item.target - (item.appCategory ? categoryCounts[item.appCategory] ?? 0 : 0), 0) })));
console.log('\nLanguage packs'); console.table(rows(LANGUAGE_TARGETS, languageCounts));
console.log('\nQuestion formats'); console.table(rows(FORMAT_TARGETS, formatCounts));
console.log('\nDifficulty'); console.table(rows(DIFFICULTY_TARGETS, difficultyCounts));

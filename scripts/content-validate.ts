import { QUESTIONS } from '../src/content';
import { CONTENT_TARGETS, LANGUAGE_TARGETS, TOTAL_LIBRARY_TARGET } from '../src/contentPlan';
import { Question } from '../src/types';

const errors: string[] = [];
const warnings: string[] = [];
const ids = new Set<string>();

function validate(question: Question) {
  if (!/^[a-z0-9-]+$/.test(question.id)) errors.push(`${question.id}: IDs must use lowercase letters, numbers and hyphens.`);
  if (ids.has(question.id)) errors.push(`${question.id}: duplicate question ID.`);
  ids.add(question.id);
  if (question.options.length !== 4) errors.push(`${question.id}: requires exactly four options.`);
  if (new Set(question.options.map(option => option.trim().toLowerCase())).size !== question.options.length) errors.push(`${question.id}: duplicate option text.`);
  if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length) errors.push(`${question.id}: answer index is invalid.`);
  if (question.prompt.trim().length < 10 && !question.code) errors.push(`${question.id}: prompt is too short.`);
  if (question.explanation.trim().length < 24) errors.push(`${question.id}: explanation is too short.`);
  if (['code_choice', 'output_prediction', 'bug_hunt'].includes(question.format ?? '') && !question.language) warnings.push(`${question.id}: code question should declare a language.`);
  if (question.format === 'output_prediction' && !question.code) errors.push(`${question.id}: output prediction requires a code fixture.`);
  if (/Ã|â€|â€™|â€œ|â€\x9d/.test(`${question.prompt} ${question.explanation} ${question.options.join(' ')}`)) warnings.push(`${question.id}: possible text-encoding damage.`);
}

QUESTIONS.forEach(validate);
const published = QUESTIONS.length;
const planned = CONTENT_TARGETS.reduce((sum, item) => sum + item.target, 0) + Object.values(LANGUAGE_TARGETS).reduce((sum, count) => sum + count, 0);
if (planned !== TOTAL_LIBRARY_TARGET) errors.push(`Editorial taxonomy totals ${planned}, expected ${TOTAL_LIBRARY_TARGET}.`);

if (warnings.length) console.warn(`\nWarnings (${warnings.length})\n${warnings.map(item => `- ${item}`).join('\n')}`);
if (errors.length) {
  console.error(`\nContent validation failed (${errors.length})\n${errors.map(item => `- ${item}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Content schema valid: ${published} offline starter questions. Editorial target: ${TOTAL_LIBRARY_TARGET}.`);
}

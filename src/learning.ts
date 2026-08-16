import { Category, Question, QuestionStat, UserProgress } from './types';

type PracticeOptions = {
  category: Category | 'Mixed';
  count: number;
  now?: Date;
};

const DAY = 86_400_000;

function seededOrder<T>(items: T[], seed: number) {
  return items
    .map((item, index) => ({ item, score: Math.sin((index + 1) * seed * 1.37) * 10_000 }))
    .sort((left, right) => left.score - right.score)
    .map(({ item }) => item);
}

function urgency(question: Question, stats: Record<string, QuestionStat>, now: Date) {
  const stat = stats[question.id];
  if (!stat) return 6;
  const due = new Date(stat.nextReviewAt).getTime() <= now.getTime();
  const accuracy = stat.correct / stat.attempts;
  if (due && accuracy < .7) return 10;
  if (due) return 8;
  if (accuracy < .5) return 5;
  return 1;
}

/** Selects a varied, revision-first queue without repeatedly serving the same cards. */
export function selectPracticeQuestions(candidates: Question[], progress: UserProgress, options: PracticeOptions) {
  const now = options.now ?? new Date();
  const stats = progress.questionStats ?? {};
  const filtered = options.category === 'Mixed' ? candidates : candidates.filter(question => question.category === options.category);
  const seed = now.getFullYear() * 10_000 + (now.getMonth() + 1) * 100 + now.getDate();
  const ordered = seededOrder(filtered, seed).sort((left, right) => urgency(right, stats, now) - urgency(left, stats, now));
  const selected: Question[] = [];
  const difficulties = new Set<string>();
  for (const question of ordered) {
    if (selected.length >= options.count) break;
    const stat = stats[question.id];
    const recentlySeen = stat && now.getTime() - new Date(stat.lastAnsweredAt).getTime() < DAY;
    if (recentlySeen && urgency(question, stats, now) < 8) continue;
    if (selected.length < Math.min(3, options.count) || difficulties.has(question.difficulty) || difficulties.size >= 3) {
      selected.push(question); difficulties.add(question.difficulty);
    }
  }
  for (const question of ordered) if (selected.length < options.count && !selected.some(item => item.id === question.id)) selected.push(question);
  return selected;
}

export function updateQuestionStats(progress: UserProgress, answered: Record<string, boolean>, at = new Date()): Record<string, QuestionStat> {
  const previous = progress.questionStats ?? {};
  const stats = { ...previous };
  for (const [questionId, wasCorrect] of Object.entries(answered)) {
    const current = previous[questionId];
    const attempts = (current?.attempts ?? 0) + 1;
    const correct = (current?.correct ?? 0) + Number(wasCorrect);
    const currentAccuracy = correct / attempts;
    const reviewDays = wasCorrect ? (currentAccuracy >= .8 && attempts >= 2 ? 14 : 3) : 1;
    stats[questionId] = { attempts, correct, lastAnsweredAt: at.toISOString(), nextReviewAt: new Date(at.getTime() + reviewDays * DAY).toISOString() };
  }
  return stats;
}

export function dueReviewCount(progress: UserProgress, now = new Date()) {
  return Object.values(progress.questionStats ?? {}).filter(stat => new Date(stat.nextReviewAt).getTime() <= now.getTime()).length;
}

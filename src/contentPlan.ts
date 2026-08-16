import { Category, Difficulty, Language, Question, QuestionFormat } from './types';

export type ContentTarget = {
  id: string;
  title: string;
  target: number;
  appCategory?: Category;
  notes: string;
};

/**
 * The launch editorial commitment. Counts are deliberately uneven: breadth is
 * useful, but high-demand and cross-cutting interview skills need more depth.
 */
export const CONTENT_TARGETS: ContentTarget[] = [
  { id: 'dsa', title: 'DSA & algorithmic reasoning', target: 600, appCategory: 'DSA', notes: 'Patterns, proof, complexity and implementation trade-offs.' },
  { id: 'dbms-sql', title: 'DBMS & SQL foundations', target: 320, appCategory: 'DBMS', notes: 'Data modelling, queries, transactions and performance.' },
  { id: 'oop-design', title: 'OOP & design principles', target: 250, appCategory: 'OOP', notes: 'Object modelling, SOLID and maintainable code.' },
  { id: 'backend', title: 'Backend, APIs & distributed services', target: 300, appCategory: 'Spring', notes: 'REST, Spring, caching, messaging and service boundaries.' },
  { id: 'system-design', title: 'System design', target: 320, appCategory: 'System Design', notes: 'Capacity, reliability, data and trade-off scenarios.' },
  { id: 'ai-genai', title: 'AI & GenAI engineering', target: 400, appCategory: 'AI & GenAI', notes: 'RAG, agents, evals, safety, cost and production operations.' },
  { id: 'cloud-devops', title: 'Cloud, AWS, DevOps & SRE', target: 360, appCategory: 'Cloud & AWS', notes: 'Well-Architected trade-offs, delivery and incidents.' },
  { id: 'data-ml', title: 'Data, analytics & ML', target: 260, appCategory: 'Data & ML', notes: 'Experiments, modelling, metrics and data reliability.' },
  { id: 'security', title: 'Application & cloud security', target: 240, appCategory: 'Security', notes: 'Threat modelling, OWASP, IAM and secure delivery.' },
  { id: 'web-mobile', title: 'Web & mobile engineering foundations', target: 150, notes: 'Platform fundamentals, accessibility, performance and release quality.' },
  { id: 'behavioral', title: 'Behavioral, HR & communication', target: 180, appCategory: 'Behavioral', notes: 'STAR evidence, collaboration, leadership and role fit.' },
  { id: 'negotiation', title: 'Salary negotiation & offer literacy', target: 80, appCategory: 'Negotiation', notes: 'Compensation research, scripts and offer decisions.' }
];

export const LANGUAGE_TARGETS: Record<Language, number> = {
  Java: 150, JavaScript: 150, TypeScript: 120, Python: 150, 'C#': 110,
  'C++': 120, Go: 100, Kotlin: 90, SQL: 95, Rust: 80, C: 60, Dart: 55,
  Swift: 55, PHP: 55, Ruby: 55, Scala: 50, R: 45
};

export const FORMAT_TARGETS: Record<QuestionFormat, number> = {
  concept_mcq: 1500,
  code_choice: 1150,
  output_prediction: 700,
  bug_hunt: 500,
  complexity: 1150
};

export const DIFFICULTY_TARGETS: Record<Difficulty, number> = {
  Beginner: 1750,
  Intermediate: 2250,
  Advanced: 1000
};

export const TOTAL_LIBRARY_TARGET = 5000;

export function countQuestionsByCategory(questions: Question[]) {
  return questions.reduce<Partial<Record<Category, number>>>((counts, question) => {
    counts[question.category] = (counts[question.category] ?? 0) + 1;
    return counts;
  }, {});
}

export function countQuestionsByLanguage(questions: Question[]) {
  return questions.reduce<Partial<Record<Language, number>>>((counts, question) => {
    if (question.language) counts[question.language] = (counts[question.language] ?? 0) + 1;
    return counts;
  }, {});
}

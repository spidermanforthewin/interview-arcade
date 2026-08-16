export type Category =
  | 'DSA'
  | 'Core Java'
  | 'OOP'
  | 'DBMS'
  | 'Spring'
  | 'AI & GenAI'
  | 'Cloud & AWS'
  | 'Data & ML'
  | 'System Design'
  | 'Security'
  | 'Code Drills'
  | 'Behavioral'
  | 'Negotiation';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type Language =
  | 'Java'
  | 'JavaScript'
  | 'TypeScript'
  | 'Python'
  | 'C#'
  | 'C++'
  | 'SQL'
  | 'Go'
  | 'Kotlin'
  | 'Dart'
  | 'Swift'
  | 'PHP'
  | 'Ruby'
  | 'Rust'
  | 'C'
  | 'Scala'
  | 'R';
export type QuestionFormat = 'concept_mcq' | 'code_choice' | 'output_prediction' | 'bug_hunt' | 'complexity';

export type Question = {
  id: string;
  category: Category;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  language?: Language;
  format?: QuestionFormat;
  code?: string;
};

export type StudySession = {
  date: string;
  correct: number;
  total: number;
  category: Category | 'Mixed';
};

export type TargetRole = 'Software Engineer' | 'Backend Engineer' | 'AI Engineer' | 'Data / ML' | 'Cloud / DevOps' | 'Career Switcher';

export type LearnerProfile = {
  targetRole: TargetRole;
  experienceLevel: 'Student' | 'Fresher' | '1–3 years' | '3+ years';
  dailyGoal: number;
  onboardingComplete: boolean;
};

export type QuestionStat = {
  attempts: number;
  correct: number;
  lastAnsweredAt: string;
  nextReviewAt: string;
};

export type UserProgress = {
  answered: Record<string, boolean>;
  currentQuestionId?: string;
  history: StudySession[];
  streak: number;
  lastStudyDate?: string;
  careerNotes?: Record<string, string>;
  questionStats?: Record<string, QuestionStat>;
  profile?: LearnerProfile;
};

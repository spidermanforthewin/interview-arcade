import { Category, Difficulty, Language, QuestionFormat } from './types';

export type ContentReviewStatus = 'draft' | 'editorial_review' | 'technical_review' | 'published' | 'retired';

export type PackQuestion = {
  id: string;
  revision: number;
  packId: string;
  moduleId: string;
  category: Category;
  topicIds: string[];
  difficulty: Difficulty;
  format: QuestionFormat;
  language?: Language;
  languageVersion?: string;
  prompt: string;
  code?: string;
  options: Array<{ id: string; text: string; code?: string; misconception?: string }>;
  correctOptionId: string;
  explanation: string;
  learningObjective: string;
  tags: string[];
  sourceNotes: Array<{ title: string; url: string; versionOrAccessed: string }>;
  review: {
    status: ContentReviewStatus;
    authoredAt: string;
    editorialReviewedAt?: string;
    technicalReviewedAt?: string;
  };
};

export type ContentPack = {
  id: string;
  version: string;
  title: string;
  moduleId: string;
  language?: Language;
  minimumAppVersion: string;
  questions: PackQuestion[];
};

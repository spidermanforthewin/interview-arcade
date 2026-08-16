import AsyncStorage from '@react-native-async-storage/async-storage';
import { QUESTIONS } from './content';
import { ContentPack, PackQuestion } from './contentSchema';
import { Category, Difficulty, Language, Question, QuestionFormat } from './types';
import { supabase } from './supabase';

const CACHE_KEY = 'interview-arcade-question-bank-v1';
const categories: Category[] = ['DSA', 'Core Java', 'OOP', 'DBMS', 'Spring', 'AI & GenAI', 'Cloud & AWS', 'Data & ML', 'System Design', 'Security', 'Code Drills', 'Behavioral', 'Negotiation'];
const difficulties: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
const formats: QuestionFormat[] = ['concept_mcq', 'code_choice', 'output_prediction', 'bug_hunt', 'complexity'];
const languages: Language[] = ['Java', 'JavaScript', 'TypeScript', 'Python', 'C#', 'C++', 'SQL', 'Go', 'Kotlin', 'Dart', 'Swift', 'PHP', 'Ruby', 'Rust', 'C', 'Scala', 'R'];

function isOneOf<T extends string>(value: unknown, choices: T[]): value is T {
  return typeof value === 'string' && choices.includes(value as T);
}

function toQuestion(item: PackQuestion): Question | null {
  if (!item || !isOneOf(item.category, categories) || !isOneOf(item.difficulty, difficulties) || !isOneOf(item.format, formats)) return null;
  if (item.language && !isOneOf(item.language, languages)) return null;
  if (!Array.isArray(item.options) || item.options.length !== 4 || typeof item.correctOptionId !== 'string') return null;
  const answer = item.options.findIndex(option => option.id === item.correctOptionId);
  if (answer < 0 || !item.id || !item.prompt || !item.explanation) return null;
  return {
    id: item.id,
    category: item.category,
    difficulty: item.difficulty,
    prompt: item.prompt,
    options: item.options.map(option => option.text || option.code || ''),
    answer,
    explanation: item.explanation,
    language: item.language,
    format: item.format,
    code: item.code
  };
}

function mergeQuestions(remote: Question[]) {
  const merged = new Map(QUESTIONS.map(question => [question.id, question]));
  remote.forEach(question => merged.set(question.id, question));
  return [...merged.values()];
}

async function readCache() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed.filter((item): item is Question => Boolean(item && typeof item.id === 'string' && Array.isArray(item.options))) : [];
  } catch {
    return [];
  }
}

/**
 * Keeps the starter bank available offline. When configured, content packs are
 * fetched from Supabase Storage and cached; a failed refresh never blocks study.
 */
export async function loadQuestionBank(): Promise<Question[]> {
  const cached = await readCache();
  const local = cached.length ? mergeQuestions(cached) : QUESTIONS;
  if (!supabase) return local;
  const client = supabase;
  try {
    const { data: release } = await client.from('content_releases').select('id').eq('channel', 'stable').not('published_at', 'is', null).order('published_at', { ascending: false }).limit(1).maybeSingle();
    if (!release) return local;
    const { data: manifests, error } = await client.from('content_packs').select('object_path').eq('release_id', release.id);
    if (error || !manifests?.length) return local;
    const packs = await Promise.all(manifests.map(async manifest => {
      const { data, error: downloadError } = await client.storage.from('content-packs').download(manifest.object_path);
      if (downloadError || !data) return [] as Question[];
      const json: unknown = JSON.parse(await data.text());
      const pack = json as ContentPack;
      return Array.isArray(pack.questions) ? pack.questions.map(toQuestion).filter((question): question is Question => question !== null) : [];
    }));
    const remote = packs.flat();
    if (!remote.length) return local;
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(remote));
    return mergeQuestions(remote);
  } catch {
    return local;
  }
}

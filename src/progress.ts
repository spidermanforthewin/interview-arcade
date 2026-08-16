import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress } from './types';

const STORAGE_KEY = '@interview-arcade/progress-v1';
export const EMPTY_PROGRESS: UserProgress = { answered: {}, history: [], streak: 0 };

export async function loadProgress(): Promise<UserProgress> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return EMPTY_PROGRESS;
  try { return { ...EMPTY_PROGRESS, ...JSON.parse(raw) }; } catch { return EMPTY_PROGRESS; }
}

export async function saveProgress(progress: UserProgress) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function todayKey(date = new Date()) { return date.toISOString().slice(0, 10); }

export function nextStreak(previous?: string, now = new Date()): number {
  const today = todayKey(now);
  if (previous === today) return -1;
  const yesterday = todayKey(new Date(now.getTime() - 86_400_000));
  return previous === yesterday ? 1 : 0;
}

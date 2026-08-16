import { UserProgress } from './types';
import { supabase } from './supabase';

export function mergeProgress(local: UserProgress, remote: UserProgress | null): UserProgress {
  if (!remote) return local;
  const history = [...local.history, ...remote.history]
    .filter((item, index, values) => values.findIndex(other => other.date === item.date && other.category === item.category) === index)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);
  const newestDate = [local.lastStudyDate, remote.lastStudyDate].filter(Boolean).sort().at(-1);
  return {
    ...remote,
    ...local,
    answered: { ...remote.answered, ...local.answered },
    careerNotes: { ...remote.careerNotes, ...local.careerNotes },
    history,
    streak: newestDate === local.lastStudyDate ? local.streak : remote.streak,
    lastStudyDate: newestDate,
    currentQuestionId: local.currentQuestionId ?? remote.currentQuestionId
  };
}

export async function fetchCloudProgress(userId: string): Promise<UserProgress | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('user_progress').select('progress').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return (data?.progress as UserProgress | undefined) ?? null;
}

export async function saveCloudProgress(userId: string, progress: UserProgress) {
  if (!supabase) return;
  const { error } = await supabase.from('user_progress').upsert({ user_id: userId, progress, updated_at: new Date().toISOString() });
  if (error) throw error;
}

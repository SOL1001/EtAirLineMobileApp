import AsyncStorage from '@react-native-async-storage/async-storage';
import {Question} from '../types';

const QUESTIONS_CACHE_KEY = '@ethio_exam_prep/questions_cache_v1';

export type QuestionsCache = {
  questions: Question[];
  storedAt: string; // ISO timestamp
};

export async function loadQuestionsCache(): Promise<QuestionsCache | null> {
  try {
    const raw = await AsyncStorage.getItem(QUESTIONS_CACHE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as QuestionsCache;
    if (!parsed || !Array.isArray(parsed.questions) || !parsed.storedAt) {
      return null;
    }
    return {
      ...parsed,
      questions: parsed.questions.map(question => ({
        ...question,
        images: Array.isArray(question.images) ? question.images : [],
      })),
    };
  } catch {
    return null;
  }
}

export async function saveQuestionsCache(
  questions: Question[],
): Promise<string> {
  const storedAt = new Date().toISOString();
  const payload: QuestionsCache = {questions, storedAt};
  await AsyncStorage.setItem(QUESTIONS_CACHE_KEY, JSON.stringify(payload));
  return storedAt;
}

export async function clearQuestionsCache(): Promise<void> {
  await AsyncStorage.removeItem(QUESTIONS_CACHE_KEY);
}

export function formatStoredAt(iso: string | null): string {
  if (!iso) {
    return 'Not saved yet';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Not saved yet';
  }
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

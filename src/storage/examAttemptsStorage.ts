import AsyncStorage from '@react-native-async-storage/async-storage';
import {ExamAttempt} from '../types';

const KEY = '@ethio_exam_prep/exam_attempts_v1';

export async function loadExamAttempts(): Promise<ExamAttempt[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as ExamAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getExamAttempt(
  attemptId: string,
): Promise<ExamAttempt | null> {
  const attempts = await loadExamAttempts();
  return attempts.find(a => a.id === attemptId) ?? null;
}

export async function saveExamAttempt(
  attempt: ExamAttempt,
): Promise<ExamAttempt[]> {
  const existing = await loadExamAttempts();
  const next = [attempt, ...existing.filter(a => a.id !== attempt.id)].slice(
    0,
    50,
  );
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

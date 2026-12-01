import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_KEY = '@ethio_exam_prep/question_progress_v1';

export type QuestionProgress = {
  completedIds: string[];
};

export async function loadCompletedQuestionIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as QuestionProgress;
    return Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
  } catch {
    return [];
  }
}

export async function markQuestionCompleted(questionId: string): Promise<string[]> {
  const current = await loadCompletedQuestionIds();
  if (current.includes(questionId)) {
    return current;
  }
  const next = [...current, questionId];
  await AsyncStorage.setItem(
    PROGRESS_KEY,
    JSON.stringify({completedIds: next} satisfies QuestionProgress),
  );
  return next;
}

export async function clearQuestionProgress(): Promise<void> {
  await AsyncStorage.removeItem(PROGRESS_KEY);
}

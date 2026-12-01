import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  loadCompletedQuestionIds,
  markQuestionCompleted as persistCompleted,
} from '../storage/progressStorage';
import {Question, QuestionCategory, QuestionSubCategory} from '../types';

type ProgressContextValue = {
  completedIds: Set<string>;
  loaded: boolean;
  markCompleted: (questionId: string) => Promise<void>;
  reload: () => Promise<void>;
  getProgress: (
    questions: Question[],
    filter?: {
      category?: QuestionCategory;
      subCategory?: QuestionSubCategory;
    },
  ) => {total: number; done: number; percent: number};
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({children}: {children: React.ReactNode}) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    const ids = await loadCompletedQuestionIds();
    setCompletedIds(new Set(ids));
    setLoaded(true);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const markCompleted = useCallback(async (questionId: string) => {
    const next = await persistCompleted(questionId);
    setCompletedIds(new Set(next));
  }, []);

  const getProgress = useCallback(
    (
      questions: Question[],
      filter?: {
        category?: QuestionCategory;
        subCategory?: QuestionSubCategory;
      },
    ) => {
      let list = questions;
      if (filter?.category) {
        list = list.filter(q => q.category === filter.category);
      }
      if (filter?.subCategory) {
        list = list.filter(q => q.subCategory === filter.subCategory);
      }
      const total = list.length;
      const done = list.filter(q => completedIds.has(q.id)).length;
      const percent = total === 0 ? 0 : Math.round((done / total) * 100);
      return {total, done, percent};
    },
    [completedIds],
  );

  const value = useMemo(
    () => ({
      completedIds,
      loaded,
      markCompleted,
      reload,
      getProgress,
    }),
    [completedIds, loaded, markCompleted, reload, getProgress],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {fetchApprovedQuestions} from '../api/questions';
import {
  clearQuestionsCache,
  loadQuestionsCache,
  saveQuestionsCache,
} from '../storage/questionsStorage';
import {
  Question,
  QuestionCategory,
  QuestionSubCategory,
} from '../types';
import {isDeviceOnline, subscribeToConnectivity} from '../utils/network';
import {showToast} from '../utils/toast';

type Filter = {
  category?: QuestionCategory;
  subCategory?: QuestionSubCategory;
};

type QuestionsContextValue = {
  questions: Question[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  storedAt: string | null;
  isOffline: boolean;
  /** Increments whenever question data is replaced. */
  revision: number;
  refresh: (options?: {notify?: boolean}) => Promise<void>;
  clearStoredQuestions: () => Promise<void>;
  getByCategory: (category?: QuestionCategory) => Question[];
  getFiltered: (filter?: Filter) => Question[];
};

const QuestionsContext = createContext<QuestionsContextValue | null>(null);

async function loadFromLocalStorage(): Promise<{
  questions: Question[];
  storedAt: string | null;
}> {
  const cache = await loadQuestionsCache();
  if (cache?.questions?.length) {
    return {questions: cache.questions, storedAt: cache.storedAt};
  }
  return {questions: [], storedAt: cache?.storedAt ?? null};
}

export function QuestionsProvider({children}: {children: React.ReactNode}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [storedAt, setStoredAt] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [revision, setRevision] = useState(0);
  const started = useRef(false);
  const wasOnline = useRef<boolean | null>(null);
  const inflight = useRef<Promise<void> | null>(null);

  const applyQuestions = useCallback(
    (items: Question[], nextStoredAt: string | null, offline: boolean) => {
      setQuestions([...items]);
      setStoredAt(nextStoredAt);
      setIsOffline(offline);
      setRevision(v => v + 1);
    },
    [],
  );

  const refresh = useCallback(
    async (options?: {notify?: boolean}) => {
      const notify = options?.notify ?? true;

      if (inflight.current) {
        await inflight.current;
        return;
      }

      const run = (async () => {
        setLoading(true);
        setError(null);

        try {
          const online = await isDeviceOnline();

          if (!online) {
            const local = await loadFromLocalStorage();
            applyQuestions(local.questions, local.storedAt, true);
            wasOnline.current = false;
            if (!local.questions.length) {
              const offlineMsg =
                'You are offline and no saved questions were found.';
              setError(offlineMsg);
              showToast(offlineMsg);
            } else {
              setError(null);
              if (notify) {
                showToast(
                  `Showing ${local.questions.length} saved questions (offline).`,
                );
              }
            }
            return;
          }

          try {
            const items = await fetchApprovedQuestions();
            await clearQuestionsCache();
            const savedAt = await saveQuestionsCache(items);
            applyQuestions(items, savedAt, false);
            wasOnline.current = true;
            setError(null);
            if (notify) {
              showToast(`Updated ${items.length} questions.`);
            }
          } catch (err) {
            const message =
              err instanceof Error ? err.message : 'Failed to load questions';
            showToast(message);
            const local = await loadFromLocalStorage();
            if (local.questions.length) {
              applyQuestions(local.questions, local.storedAt, true);
              setError(message);
            } else {
              applyQuestions([], null, true);
              setError(message);
            }
            wasOnline.current = false;
          }
        } finally {
          setLoading(false);
          setLoaded(true);
        }
      })();

      inflight.current = run;
      try {
        await run;
      } finally {
        if (inflight.current === run) {
          inflight.current = null;
        }
      }
    },
    [applyQuestions],
  );

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;

    (async () => {
      const local = await loadFromLocalStorage();
      if (local.questions.length) {
        applyQuestions(local.questions, local.storedAt, false);
        setLoaded(true);
        setLoading(false);
      }
      await refresh({notify: false});
    })();
  }, [applyQuestions, refresh]);

  useEffect(() => {
    const unsubscribe = subscribeToConnectivity(online => {
      const previouslyOnline = wasOnline.current;
      wasOnline.current = online;

      if (online && previouslyOnline === false) {
        void refresh({notify: true});
      } else if (!online) {
        setIsOffline(true);
      }
    });

    return unsubscribe;
  }, [refresh]);

  const clearStoredQuestions = useCallback(async () => {
    await clearQuestionsCache();
    applyQuestions([], null, isOffline);
    setError(null);
    setLoaded(true);
    setLoading(false);
  }, [applyQuestions, isOffline]);

  const getByCategory = useCallback(
    (category?: QuestionCategory) => {
      if (!category) {
        return questions;
      }
      return questions.filter(q => q.category === category);
    },
    [questions],
  );

  const getFiltered = useCallback(
    (filter?: Filter) => {
      let list = questions;
      if (filter?.category) {
        list = list.filter(q => q.category === filter.category);
      }
      if (filter?.subCategory) {
        list = list.filter(q => q.subCategory === filter.subCategory);
      }
      return list;
    },
    [questions],
  );

  const value = useMemo(
    () => ({
      questions,
      loading,
      error,
      loaded,
      storedAt,
      isOffline,
      revision,
      refresh,
      clearStoredQuestions,
      getByCategory,
      getFiltered,
    }),
    [
      questions,
      loading,
      error,
      loaded,
      storedAt,
      isOffline,
      revision,
      refresh,
      clearStoredQuestions,
      getByCategory,
      getFiltered,
    ],
  );

  return (
    <QuestionsContext.Provider value={value}>
      {children}
    </QuestionsContext.Provider>
  );
}

export function useQuestions() {
  const ctx = useContext(QuestionsContext);
  if (!ctx) {
    throw new Error('useQuestions must be used within QuestionsProvider');
  }
  return ctx;
}

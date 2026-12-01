import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, AppStateStatus} from 'react-native';
import {
  fetchLoginTimer,
  LoginTimerSubscription,
  subscribeLoginTimer,
} from '../api/loginTimer';
import {useAuth} from '../context/AuthContext';
import {
  clearGuestTimer,
  DEFAULT_LOGIN_PROMPT_INTERVAL_MS,
  ensureGuestTimerStarted,
  getGuestElapsedMs,
  getLoginPromptIntervalMs,
  minutesToIntervalMs,
  resetGuestTimer,
  saveLoginPromptIntervalMs,
} from '../storage/guestLoginTimerStorage';
import {showToast} from '../utils/toast';
import {navigationRef} from './navigationRef';

const CHECK_EVERY_MS = 1_000;
const AUTH_SCREENS = new Set(['Login', 'Register', 'ForgotPassword']);

function formatMinutes(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

/**
 * Keeps a live WS to `/api/v1/ws/login-timer` for timer updates (toast).
 * For guests, also prompts Login after that many minutes.
 */
export function LoginPromptGate() {
  const {isAuthenticated, loading} = useAuth();
  const navigatingRef = useRef(false);
  const lastMinutesRef = useRef<number | null>(null);
  const [intervalMs, setIntervalMs] = useState(
    DEFAULT_LOGIN_PROMPT_INTERVAL_MS,
  );

  const applyMinutes = useCallback(
    async (timeMinutes: number, opts?: {toast?: boolean}) => {
      const next = minutesToIntervalMs(timeMinutes);
      await saveLoginPromptIntervalMs(next);
      setIntervalMs(next);

      const prev = lastMinutesRef.current;
      lastMinutesRef.current = timeMinutes;

      if (opts?.toast && prev != null && prev !== timeMinutes) {
        showToast(`Login timer updated to ${formatMinutes(timeMinutes)}.`);
      }
    },
    [],
  );

  const goToLogin = useCallback(async () => {
    if (navigatingRef.current || !navigationRef.isReady()) {
      return;
    }

    const current = navigationRef.getCurrentRoute()?.name;
    if (current && AUTH_SCREENS.has(current)) {
      return;
    }

    navigatingRef.current = true;
    await resetGuestTimer();
    navigationRef.navigate('Login');
    navigatingRef.current = false;
  }, []);

  const tick = useCallback(async () => {
    if (loading || isAuthenticated || navigatingRef.current) {
      return;
    }

    const elapsed = await getGuestElapsedMs();
    if (elapsed >= intervalMs) {
      await goToLogin();
    }
  }, [goToLogin, intervalMs, isAuthenticated, loading]);

  // Always listen for live timer updates so toasts work even when logged in.
  useEffect(() => {
    if (loading) {
      return;
    }

    let cancelled = false;
    let subscription: LoginTimerSubscription | null = null;

    const attachSocket = () => {
      if (
        subscription &&
        subscription.readyState() === WebSocket.OPEN
      ) {
        return;
      }
      subscription?.close();
      subscription = subscribeLoginTimer(event => {
        if (cancelled) {
          return;
        }

        if (event.type === 'login_timer_updated') {
          void applyMinutes(event.time_minutes);
          showToast(
            `Login timer updated to ${formatMinutes(event.time_minutes)}.`,
          );
          return;
        }

        // Snapshot on connect — toast only if the value changed while offline.
        void applyMinutes(event.time_minutes, {toast: true});
      });
    };

    (async () => {
      const cached = await getLoginPromptIntervalMs();
      if (!cancelled) {
        setIntervalMs(cached);
      }

      try {
        const remote = await fetchLoginTimer();
        if (!cancelled) {
          await applyMinutes(remote.time_minutes);
        }
      } catch {
        // Keep cached / default; WS snapshot may still arrive.
      }

      if (!cancelled) {
        attachSocket();
      }
    })();

    const onAppState = (state: AppStateStatus) => {
      if (state === 'active' && !cancelled) {
        attachSocket();
      }
    };
    const appSub = AppState.addEventListener('change', onAppState);

    return () => {
      cancelled = true;
      subscription?.close();
      appSub.remove();
    };
  }, [applyMinutes, loading]);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (isAuthenticated) {
      void clearGuestTimer();
      return;
    }

    void ensureGuestTimerStarted();
    void tick();

    const interval = setInterval(() => {
      void tick();
    }, CHECK_EVERY_MS);

    const onAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        void tick();
      }
    };
    const sub = AppState.addEventListener('change', onAppState);

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [isAuthenticated, loading, tick]);

  return null;
}

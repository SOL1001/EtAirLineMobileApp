import AsyncStorage from '@react-native-async-storage/async-storage';

const STARTED_AT_KEY = '@ethio_exam_prep/guest_login_timer_started_at_v1';
const INTERVAL_KEY = '@ethio_exam_prep/guest_login_timer_interval_ms_v1';

/** Fallback when the API has not been reached yet. */
export const DEFAULT_LOGIN_PROMPT_INTERVAL_MS = 60_000;

export async function getGuestTimerStartedAt(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(STARTED_AT_KEY);
    if (!raw) {
      return null;
    }
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export async function startGuestTimer(now = Date.now()): Promise<number> {
  await AsyncStorage.setItem(STARTED_AT_KEY, String(now));
  return now;
}

export async function ensureGuestTimerStarted(
  now = Date.now(),
): Promise<number> {
  const existing = await getGuestTimerStartedAt();
  if (existing != null) {
    return existing;
  }
  return startGuestTimer(now);
}

export async function resetGuestTimer(now = Date.now()): Promise<number> {
  return startGuestTimer(now);
}

export async function clearGuestTimer(): Promise<void> {
  await AsyncStorage.removeItem(STARTED_AT_KEY);
}

export async function getGuestElapsedMs(now = Date.now()): Promise<number> {
  const startedAt = await ensureGuestTimerStarted(now);
  return Math.max(0, now - startedAt);
}

export function minutesToIntervalMs(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return DEFAULT_LOGIN_PROMPT_INTERVAL_MS;
  }
  return Math.round(minutes * 60_000);
}

export async function getLoginPromptIntervalMs(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(INTERVAL_KEY);
    if (!raw) {
      return DEFAULT_LOGIN_PROMPT_INTERVAL_MS;
    }
    const value = Number(raw);
    return Number.isFinite(value) && value > 0
      ? value
      : DEFAULT_LOGIN_PROMPT_INTERVAL_MS;
  } catch {
    return DEFAULT_LOGIN_PROMPT_INTERVAL_MS;
  }
}

export async function saveLoginPromptIntervalMs(
  intervalMs: number,
): Promise<void> {
  const safe =
    Number.isFinite(intervalMs) && intervalMs > 0
      ? intervalMs
      : DEFAULT_LOGIN_PROMPT_INTERVAL_MS;
  await AsyncStorage.setItem(INTERVAL_KEY, String(safe));
}

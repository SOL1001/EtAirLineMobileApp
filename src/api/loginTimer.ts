import {apiFetch} from './client';
import {toWebSocketUrl} from './config';

export type LoginTimerResponse = {
  time_minutes: number;
  updated_at: string;
};

/** Matches Go hub messages in delivery/ws/login_timer_hub.go */
export type LoginTimerWsEvent = {
  type: 'login_timer' | 'login_timer_updated';
  time_minutes: number;
};

const LOGIN_TIMER_WS_PATH = '/api/v1/ws/login-timer';
const RECONNECT_MS = 3_000;

export async function fetchLoginTimer(): Promise<LoginTimerResponse> {
  return apiFetch<LoginTimerResponse>('/api/v1/login-timer', {
    method: 'GET',
  });
}

export function getLoginTimerWsUrl(): string {
  return toWebSocketUrl(LOGIN_TIMER_WS_PATH);
}

function parseLoginTimerEvent(raw: string): LoginTimerWsEvent | null {
  try {
    const data = JSON.parse(raw) as Partial<LoginTimerWsEvent>;
    if (
      (data.type === 'login_timer' || data.type === 'login_timer_updated') &&
      typeof data.time_minutes === 'number' &&
      Number.isFinite(data.time_minutes)
    ) {
      return {
        type: data.type,
        time_minutes: data.time_minutes,
      };
    }
  } catch {
    // Ignore non-JSON / unexpected frames.
  }
  return null;
}

export type LoginTimerSubscription = {
  close: () => void;
  readyState: () => number;
};

/**
 * Connects to `/api/v1/ws/login-timer`.
 * On connect the Go server sends `{ type: "login_timer", time_minutes }`.
 * Admin updates broadcast `{ type: "login_timer_updated", time_minutes }`.
 */
export function subscribeLoginTimer(
  onEvent: (event: LoginTimerWsEvent) => void,
): LoginTimerSubscription {
  let closed = false;
  let socket: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  const clearReconnect = () => {
    if (reconnectTimer != null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  const detach = (ws: WebSocket | null) => {
    if (!ws) {
      return;
    }
    // Prevent close from scheduling another reconnect while we replace the socket.
    ws.onopen = null;
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;
    try {
      ws.close();
    } catch {
      // ignore
    }
  };

  const scheduleReconnect = () => {
    if (closed || reconnectTimer != null) {
      return;
    }
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, RECONNECT_MS);
  };

  const connect = () => {
    if (closed) {
      return;
    }

    clearReconnect();
    detach(socket);
    socket = null;

    const ws = new WebSocket(getLoginTimerWsUrl());
    socket = ws;

    ws.onmessage = event => {
      const payload =
        typeof event.data === 'string' ? event.data : String(event.data);
      const message = parseLoginTimerEvent(payload);
      if (message) {
        onEvent(message);
      }
    };

    ws.onclose = () => {
      socket = null;
      if (!closed) {
        scheduleReconnect();
      }
    };

    ws.onerror = () => {
      // onclose handles reconnect; avoid calling close() here (can double-fire).
    };
  };

  connect();

  return {
    close: () => {
      closed = true;
      clearReconnect();
      detach(socket);
      socket = null;
    },
    readyState: () => socket?.readyState ?? WebSocket.CLOSED,
  };
}

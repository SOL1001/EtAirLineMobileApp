export const API_BASE_URL = 'https://eterlinebackend.onrender.com';

/** Same host as REST, with ws/wss scheme for WebSocket routes. */
export function toWebSocketUrl(path: string): string {
  const base = API_BASE_URL.replace(/^http/i, 'ws').replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

import {API_BASE_URL} from './config';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type ApiFetchOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  token?: string | null;
};

export async function apiFetch<T>(
  path: string,
  {body, token, headers, ...init}: ApiFetchOptions = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let data: unknown = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as {message: unknown}).message === 'string'
        ? (data as {message: string}).message
        : typeof data === 'object' &&
            data !== null &&
            'error' in data &&
            typeof (data as {error: unknown}).error === 'string'
          ? (data as {error: string}).error
          : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status);
  }

  return data as T;
}

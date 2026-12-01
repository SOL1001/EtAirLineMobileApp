import {AuthResponse, AuthUser} from '../types/auth';
import {apiFetch} from './client';

export async function loginRequest(
  identifier: string,
  password: string,
): Promise<AuthResponse> {
  const value = identifier.trim();
  const body = value.includes('@')
    ? {email: value.toLowerCase(), password}
    : {phone: value, password};

  return apiFetch<AuthResponse>('/api/v1/auth/login', {
    method: 'POST',
    body,
  });
}

export async function registerRequest(input: {
  first_name: string;
  father_name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/api/v1/auth/register', {
    method: 'POST',
    body: input,
  });
}

export async function fetchMe(token: string): Promise<AuthUser> {
  return apiFetch<AuthUser>('/api/v1/auth/me', {
    method: 'GET',
    token,
  });
}

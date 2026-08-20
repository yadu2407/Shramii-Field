import { secureStorage } from '../storage/secureStorage';
import type { TokenPair } from '../types/models';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:3000';
class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function rawRequest<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const text = await response.text();
  const data: unknown = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = typeof data === 'object' && data && 'message' in data ? String((data as { message: unknown }).message) : 'Request failed';
    throw new ApiError(response.status, message);
  }
  return data as T;
}

let refreshInFlight: Promise<TokenPair> | null = null;
async function refresh(): Promise<TokenPair> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const tokens = await secureStorage.getTokens();
      if (!tokens) throw new ApiError(401, 'No session');
      const next = await rawRequest<TokenPair>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken: tokens.refreshToken }) });
      await secureStorage.saveTokens(next);
      return next;
    })().finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const tokens = await secureStorage.getTokens();
  try {
    return await rawRequest<T>(path, init, tokens?.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !tokens) throw error;
    let next: TokenPair;
    try { next = await refresh(); } catch (refreshError) { await secureStorage.clear(); throw refreshError; }
    try {
      return await rawRequest<T>(path, init, next.accessToken);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.status === 401) await secureStorage.clear();
      throw retryError;
    }
  }
}

export { ApiError, API_URL };

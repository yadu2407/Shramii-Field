export const MAX_ATTEMPTS = 5;
export const BASE_DELAY_MS = 1000;

export function isRetryable(error: unknown): boolean {
  const status = typeof error === 'object' && error && 'status' in error ? Number((error as { status: unknown }).status) : undefined;
  return status === undefined || status >= 500;
}

export function nextRetryAt(attempt: number, now = Date.now(), random = Math.random()): number {
  const exponential = BASE_DELAY_MS * 2 ** Math.max(0, attempt - 1);
  const jitter = Math.floor(exponential * 0.25 * random);
  return now + exponential + jitter;
}

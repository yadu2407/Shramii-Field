import { isRetryable, nextRetryAt } from '../sync/retry';
test('unknown/network errors retry', () => expect(isRetryable(new Error('timeout'))).toBe(true));
test('4xx is terminal', () => expect(isRetryable({status:422})).toBe(false));
test('backoff grows exponentially', () => expect(nextRetryAt(2, 0, 0)).toBe(2000));

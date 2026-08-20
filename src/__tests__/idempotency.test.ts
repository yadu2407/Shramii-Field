import { makeIdempotencyKey } from '../utils/id';
test('idempotency keys are unique', () => { const a=makeIdempotencyKey(); const b=makeIdempotencyKey(); expect(a).not.toBe(b); });

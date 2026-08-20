import { outboxStore } from '../storage/outboxStore';
const item = { id:'x', type:'punch' as const, entityId:'p', payload:'{}', status:'queued' as const, attempts:0, nextAttemptAt:0, createdAt:0 };
beforeEach(() => outboxStore.clear());
test('outbox persists an item', () => { outboxStore.put(item); expect(outboxStore.list()).toHaveLength(1); });
test('outbox updates status', () => { outboxStore.put(item); outboxStore.update('x',{status:'syncing'}); expect(outboxStore.list()[0]?.status).toBe('syncing'); });
test('outbox removes item', () => { outboxStore.put(item); outboxStore.remove('x'); expect(outboxStore.list()).toHaveLength(0); });

import { makeId } from '../utils/id';
import { outboxStore } from '../storage/outboxStore';

// Seeded list represents the locally cached checkpoint catalogue. Production would sync this list with a signed version.
const CACHED_CHECKPOINTS = new Set(['CP-001', 'CP-002', 'CP-003', 'CP-004', 'CP-005']);

export function queueCheckpoint(checkpointId: string): boolean {
  if (!CACHED_CHECKPOINTS.has(checkpointId)) return false;
  const id = makeId('checkpoint');
  outboxStore.put({ id, type: 'checkpoint', entityId: checkpointId, payload: JSON.stringify({ checkpointId, scannedAt: new Date().toISOString() }), status: 'queued', attempts: 0, nextAttemptAt: Date.now(), createdAt: Date.now() });
  return true;
}

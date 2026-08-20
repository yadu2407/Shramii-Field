import type {
  IncidentDraft,
  OutboxItem,
  PunchRecord,
  SyncStatus,
} from '../types/models';
import { outboxStore } from '../storage/outboxStore';
import { isRetryable, MAX_ATTEMPTS, nextRetryAt } from './retry';
import { syncApi } from '../api/services';

export interface SyncTransport {
  punch(payload: PunchRecord): Promise<{ serverTimestamp: string }>;
  incident(payload: IncidentDraft): Promise<{ ok: true }>;
  photo(payload: { incidentId: string; uri: string }): Promise<{ ok: true }>;
  checkpoint(payload: { checkpointId: string; scannedAt: string }): Promise<{ ok: true }>;
}

const defaultTransport: SyncTransport = {
  punch: (payload) => syncApi.punch(payload),
  incident: (payload) => syncApi.incident(payload),
  photo: (payload) => syncApi.photo(payload),
  checkpoint: (payload) => syncApi.checkpoint(payload),
};

function parsePayload(item: OutboxItem):
  | PunchRecord
  | IncidentDraft
  | { incidentId: string; uri: string }
  | { checkpointId: string; scannedAt: string } {
  return JSON.parse(item.payload) as
    | PunchRecord
    | IncidentDraft
    | { incidentId: string; uri: string }
    | { checkpointId: string; scannedAt: string };
}

export class SyncEngine {
  private running = false;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly transport: SyncTransport = defaultTransport) {}

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  snapshot(): OutboxItem[] {
    return outboxStore.list();
  }

  async run(now = Date.now()): Promise<void> {
    if (this.running) return;
    this.running = true;

    try {
      let progressed = true;
      while (progressed) {
        progressed = false;
        const candidates = outboxStore
          .list()
          .filter((item) => item.status === 'queued' && item.nextAttemptAt <= now)
          .sort((a, b) => a.createdAt - b.createdAt);

        for (const item of candidates) {
          if (!this.dependencySatisfied(item)) continue;
          progressed = true;
          await this.process(item);
        }
      }
    } finally {
      this.running = false;
      this.emit();
    }
  }

  private dependencySatisfied(item: OutboxItem): boolean {
    if (!item.dependencyId) return true;
    const dependency = outboxStore.list().find((candidate) => candidate.id === item.dependencyId);
    // A missing dependency means it has already been completed and removed.
    return !dependency || dependency.status === 'synced';
  }

  private async process(item: OutboxItem): Promise<void> {
    outboxStore.update(item.id, { status: 'syncing' });
    this.emit();

    try {
      const payload = parsePayload(item);
      switch (item.type) {
        case 'punch': {
          const result = await this.transport.punch(payload as PunchRecord);
          outboxStore.updatePunch(item.entityId, {
            status: 'synced',
            serverTimestamp: result.serverTimestamp,
          });
          break;
        }
        case 'incident':
          await this.transport.incident(payload as IncidentDraft);
          break;
        case 'incident-photo':
          await this.transport.photo(payload as { incidentId: string; uri: string });
          break;
        case 'checkpoint':
          await this.transport.checkpoint(
            payload as { checkpointId: string; scannedAt: string },
          );
          break;
      }

      // Successful jobs are removed from the outbox. Business records such as
      // punches remain locally so the UI can show the final server timestamp.
      outboxStore.remove(item.id);
    } catch (error) {
      const retryable = isRetryable(error);
      const attempts = item.attempts + 1;
      const status: SyncStatus =
        !retryable || attempts >= MAX_ATTEMPTS
          ? retryable
            ? 'dead-letter'
            : 'rejected'
          : 'queued';

      if (item.type === 'punch') {
        const patch =
          status === 'rejected'
            ? {
                status: 'rejected' as const,
                rejectionReason:
                  error instanceof Error ? error.message : 'Validation rejected',
              }
            : status === 'dead-letter'
              ? { status: 'dead-letter' as const }
              : { status: 'queued' as const };
        outboxStore.updatePunch(item.entityId, patch);
      }

      outboxStore.update(item.id, {
        status,
        attempts,
        lastError: error instanceof Error ? error.message : 'Unknown sync error',
        nextAttemptAt: status === 'queued' ? nextRetryAt(attempts) : Number.MAX_SAFE_INTEGER,
      });
    }

    this.emit();
  }
}

export const syncEngine = new SyncEngine();

export type Locale = 'en' | 'hi';
export type PunchKind = 'in' | 'out';
export type SyncStatus = 'queued' | 'syncing' | 'synced' | 'rejected' | 'dead-letter';
export type OutboxType = 'punch' | 'incident' | 'incident-photo' | 'checkpoint';

export interface Coordinate {
  latitude: number;
  longitude: number;
  accuracy: number;
  isMock: boolean;
  capturedAt: string;
}

export interface Site {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export interface RosterRow {
  id: string;
  date: string;
  site: Site;
  shiftStart: string;
  shiftEnd: string;
  supervisor: string;
}

export interface PunchRecord {
  id: string;
  idempotencyKey: string;
  kind: PunchKind;
  rosterId: string;
  siteId: string;
  coordinate: Coordinate;
  selfieUri: string;
  clientTimestamp: string;
  status: SyncStatus;
  serverTimestamp?: string;
  rejectionReason?: string;
}

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';
export interface IncidentDraft {
  id: string;
  category: string;
  description: string;
  severity: IncidentSeverity;
  createdAt: string;
  photoUris: string[];
}

export interface OutboxItem {
  id: string;
  type: OutboxType;
  entityId: string;
  payload: string;
  dependencyId?: string;
  status: Exclude<SyncStatus, 'synced'>;
  attempts: number;
  nextAttemptAt: number;
  lastError?: string;
  createdAt: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

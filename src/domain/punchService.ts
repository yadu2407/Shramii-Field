import * as Location from 'expo-location';
import { makeId, makeIdempotencyKey } from '../utils/id';
import { validateFix } from '../utils/geofence';
import { captureSelfie, copyPrivateMedia } from '../utils/media';
import { outboxStore } from '../storage/outboxStore';
import type { PunchKind, RosterRow } from '../types/models';

export class PunchValidationError extends Error {}

/**
 * Creates the local attendance record first. The network is deliberately not
 * involved here: a punch is a local business event before it becomes a sync job.
 */
export async function createPunch(
  kind: PunchKind,
  roster: RosterRow,
  linkedPunchIn?: { id: string },
): Promise<{ id: string; mock: boolean }> {
  const existing = outboxStore
    .listPunches()
    .find(
      (punch) =>
        punch.rosterId === roster.id &&
        punch.kind === kind &&
        punch.status !== 'rejected' &&
        punch.status !== 'dead-letter',
    );

  if (existing) {
    throw new PunchValidationError(
      kind === 'in' ? 'Punch-in is already recorded for this duty.' : 'Punch-out is already recorded for this duty.',
    );
  }

  if (kind === 'out' && !linkedPunchIn) {
    throw new PunchValidationError('Punch-in is required before punch-out.');
  }

  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new PunchValidationError('Location permission is required.');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const rawPosition = position as unknown as { mocked?: boolean };
  const fix = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy ?? 999,
    isMock: Boolean(rawPosition.mocked),
    capturedAt: new Date().toISOString(),
  };

  const check = validateFix(fix, roster.site);
  if (!check.ok) {
    throw new PunchValidationError(
      check.reason === 'accuracy' ? 'accuracy' : 'outside-geofence',
    );
  }

  const selfie = await captureSelfie();
  if (!selfie) {
    throw new PunchValidationError('Selfie is required.');
  }

  const selfieUri = await copyPrivateMedia(selfie, 'selfie');
  const id = makeId('punch');
  const createdAt = Date.now();
  const punch = {
    id,
    idempotencyKey: makeIdempotencyKey(),
    kind,
    rosterId: roster.id,
    siteId: roster.site.id,
    coordinate: fix,
    selfieUri,
    clientTimestamp: new Date(createdAt).toISOString(),
    status: 'queued' as const,
  };

  // Persist the business record before creating the sync job. If Android kills
  // the process after this point, the outbox can still finish the punch later.
  outboxStore.savePunch(punch);
  outboxStore.put({
    id: `ob_${id}`,
    type: 'punch',
    entityId: id,
    payload: JSON.stringify(punch),
    dependencyId: linkedPunchIn?.id,
    status: 'queued',
    attempts: 0,
    nextAttemptAt: createdAt,
    createdAt,
  });

  return { id, mock: fix.isMock };
}

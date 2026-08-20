import { makeId } from '../utils/id';
import { outboxStore } from '../storage/outboxStore';
import { copyPrivateMedia } from '../utils/media';
import type { IncidentDraft, IncidentSeverity } from '../types/models';

export async function queueIncident(
  category: string,
  description: string,
  severity: IncidentSeverity,
  photoUris: string[],
): Promise<IncidentDraft> {
  const incident: IncidentDraft = {
    id: makeId('incident'),
    category: category.trim(),
    description: description.trim(),
    severity,
    createdAt: new Date().toISOString(),
    photoUris: [],
  };

  // Copy media into the app-private directory before the UI forgets about the
  // temporary camera URI. The photo jobs then point at stable local files.
  for (const [index, uri] of photoUris.slice(0, 3).entries()) {
    incident.photoUris.push(await copyPrivateMedia(uri, `incident_${incident.id}_${index}`));
  }

  outboxStore.saveIncident(incident);

  const parentId = `ob_${incident.id}`;
  const createdAt = Date.now();
  outboxStore.put({
    id: parentId,
    type: 'incident',
    entityId: incident.id,
    payload: JSON.stringify(incident),
    status: 'queued',
    attempts: 0,
    nextAttemptAt: createdAt,
    createdAt,
  });

  incident.photoUris.forEach((uri, index) => {
    outboxStore.put({
      id: `${parentId}_photo_${index}`,
      type: 'incident-photo',
      entityId: `${incident.id}:${index}`,
      payload: JSON.stringify({ incidentId: incident.id, uri }),
      dependencyId: parentId,
      status: 'queued',
      attempts: 0,
      nextAttemptAt: createdAt,
      createdAt: createdAt + index,
    });
  });

  return incident;
}

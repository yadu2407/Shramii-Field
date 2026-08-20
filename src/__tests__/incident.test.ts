import { queueIncident } from '../domain/incidentService';
import { outboxStore } from '../storage/outboxStore';

jest.mock('../utils/media', () => ({
  copyPrivateMedia: async (uri: string) => uri,
}));

beforeEach(() => outboxStore.clear());

test('incident photo jobs depend on incident text', async () => {
  const incident = await queueIncident('Safety', 'Hindi वर्णन', 'high', ['file://a', 'file://b']);
  const items = outboxStore.list();
  const parent = items.find(
    (item) => item.entityId === incident.id && item.type === 'incident',
  );
  const photos = items.filter((item) => item.type === 'incident-photo');

  expect(photos).toHaveLength(2);
  expect(photos.every((item) => item.dependencyId === parent?.id)).toBe(true);
});

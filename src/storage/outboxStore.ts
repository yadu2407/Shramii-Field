import { MMKV } from 'react-native-mmkv';
import type { OutboxItem, PunchRecord, IncidentDraft } from '../types/models';

const db = new MMKV({ id: 'shramii-outbox' });
const OUTBOX = 'outbox';
const PUNCHES = 'punches';
const INCIDENTS = 'incidents';

function read<T>(key: string, fallback: T): T {
  const raw = db.getString(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}
function write<T>(key: string, value: T): void { db.set(key, JSON.stringify(value)); }

export const outboxStore = {
  list(): OutboxItem[] { return read<OutboxItem[]>(OUTBOX, []); },
  put(item: OutboxItem): void {
    const items = outboxStore.list().filter((x) => x.id !== item.id);
    write(OUTBOX, [...items, item]);
  },
  update(id: string, patch: Partial<OutboxItem>): void {
    write(OUTBOX, outboxStore.list().map((x) => x.id === id ? { ...x, ...patch } : x));
  },
  remove(id: string): void { write(OUTBOX, outboxStore.list().filter((x) => x.id !== id)); },
  clear(): void { db.delete(OUTBOX); },
  savePunch(punch: PunchRecord): void {
    const all = read<PunchRecord[]>(PUNCHES, []);
    write(PUNCHES, [...all.filter((x) => x.id !== punch.id), punch]);
  },
  listPunches(): PunchRecord[] { return read<PunchRecord[]>(PUNCHES, []); },
  updatePunch(id: string, patch: Partial<PunchRecord>): void { write(PUNCHES, outboxStore.listPunches().map((x) => x.id === id ? { ...x, ...patch } : x)); },
  saveIncident(incident: IncidentDraft): void {
    const all = read<IncidentDraft[]>(INCIDENTS, []);
    write(INCIDENTS, [...all.filter((x) => x.id !== incident.id), incident]);
  },
  listIncidents(): IncidentDraft[] { return read<IncidentDraft[]>(INCIDENTS, []); },
};

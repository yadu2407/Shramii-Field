import { apiRequest } from './client';
import type { IncidentDraft, PunchRecord, RosterRow, TokenPair } from '../types/models';

export const authApi = {
  requestOtp: (phone: string) => apiRequest<{ ok: true }>('/auth/otp', { method: 'POST', body: JSON.stringify({ phone }) }),
  verifyOtp: (phone: string, otp: string) => apiRequest<TokenPair>('/auth/verify', { method: 'POST', body: JSON.stringify({ phone, otp }) }),
};

export const rosterApi = {
  get: () => apiRequest<RosterRow[]>('/roster'),
};

export const syncApi = {
  punch: (punch: PunchRecord) => apiRequest<{ serverTimestamp: string }>('/punches', { method: 'POST', body: JSON.stringify(punch) }),
  incident: (incident: IncidentDraft) => apiRequest<{ ok: true }>('/incidents', { method: 'POST', body: JSON.stringify(incident) }),
  photo: (payload: { incidentId: string; uri: string }) => apiRequest<{ ok: true }>('/incident-photos', { method: 'POST', body: JSON.stringify(payload) }),
  checkpoint: (payload: { checkpointId: string; scannedAt: string }) => apiRequest<{ ok: true }>('/checkpoints', { method: 'POST', body: JSON.stringify(payload) }),
};

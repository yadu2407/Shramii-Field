import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { rosterApi } from '../api/services';
import type { RosterRow } from '../types/models';

interface RosterState { rows: RosterRow[]; updatedAt: number | null; loading: boolean; hydrate: () => Promise<void>; revalidate: () => Promise<void>; }
const CACHE = 'shramii.roster';
export const useRosterStore = create<RosterState>((set) => ({
  rows: [], updatedAt: null, loading: false,
  hydrate: async () => { const raw = await AsyncStorage.getItem(CACHE); if (raw) { try { const parsed = JSON.parse(raw) as { rows: RosterRow[]; updatedAt: number }; set({ ...parsed }); } catch { await AsyncStorage.removeItem(CACHE); } } },
  revalidate: async () => { set({ loading: true }); try { const rows = await rosterApi.get(); const updatedAt = Date.now(); set({ rows, updatedAt }); await AsyncStorage.setItem(CACHE, JSON.stringify({ rows, updatedAt })); } finally { set({ loading: false }); } },
}));

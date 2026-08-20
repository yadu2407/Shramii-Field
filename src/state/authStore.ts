import { create } from 'zustand';
import { authApi } from '../api/services';
import { secureStorage } from '../storage/secureStorage';

interface AuthState { authenticated: boolean; loading: boolean; phone: string; sendOtp: (phone: string) => Promise<void>; verify: (otp: string) => Promise<void>; hydrate: () => Promise<void>; logout: () => Promise<void>; }
export const useAuthStore = create<AuthState>((set, get) => ({
  authenticated: false, loading: true, phone: '',
  sendOtp: async (phone) => { await authApi.requestOtp(phone); set({ phone }); },
  verify: async (otp) => { set({ loading: true }); const tokens = await authApi.verifyOtp(get().phone, otp); await secureStorage.saveTokens(tokens); set({ authenticated: true, loading: false }); },
  hydrate: async () => { const tokens = await secureStorage.getTokens(); set({ authenticated: Boolean(tokens), loading: false }); },
  logout: async () => { await secureStorage.clear(); set({ authenticated: false }); },
}));

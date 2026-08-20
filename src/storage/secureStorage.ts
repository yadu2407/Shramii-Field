import * as SecureStore from 'expo-secure-store';
import type { TokenPair } from '../types/models';

const ACCESS = 'shramii.access';
const REFRESH = 'shramii.refresh';

export const secureStorage = {
  async saveTokens(tokens: TokenPair): Promise<void> {
    await SecureStore.setItemAsync(ACCESS, tokens.accessToken);
    await SecureStore.setItemAsync(REFRESH, tokens.refreshToken);
  },
  async getTokens(): Promise<TokenPair | null> {
    const accessToken = await SecureStore.getItemAsync(ACCESS);
    const refreshToken = await SecureStore.getItemAsync(REFRESH);
    if (!accessToken || !refreshToken) return null;
    return { accessToken, refreshToken };
  },
  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS);
    await SecureStore.deleteItemAsync(REFRESH);
  },
};

jest.mock('react-native-mmkv', () => {
  const data = new Map<string, string>();
  class MMKV { getString(k: string) { return data.get(k); } set(k: string, v: string) { data.set(k, v); } delete(k: string) { data.delete(k); } }
  return { MMKV };
});
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

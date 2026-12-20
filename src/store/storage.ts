import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/**
 * Single MMKV instance shared by every persisted Zustand store.
 */
export const storage = createMMKV({ id: 'cooknote-storage' });

/**
 * Adapter between Zustand's `persist` middleware and MMKV.
 * Usage in a store: `storage: createJSONStorage(() => zustandStorage)`.
 */
export const zustandStorage: StateStorage = {
  // MMKV returns undefined for a missing key, but Zustand expects null
  getItem: name => storage.getString(name) ?? null,
  setItem: (name, value) => {
    storage.set(name, value);
  },
  removeItem: name => {
    storage.remove(name);
  },
};

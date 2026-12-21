import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage, zustandStorage } from '../src/store/storage';

interface CounterState {
  count: number;
  increment: () => void;
}

function createCounterStore() {
  return create<CounterState>()(
    persist(
      set => ({
        count: 0,
        increment: () => set(state => ({ count: state.count + 1 })),
      }),
      {
        name: 'test-counter',
        storage: createJSONStorage(() => zustandStorage),
        partialize: state => ({ count: state.count }),
      },
    ),
  );
}

describe('MMKV storage adapter (D1)', () => {
  beforeEach(() => {
    storage.clearAll();
  });

  it('returns null when the key does not exist', () => {
    expect(zustandStorage.getItem('missing')).toBeNull();
  });

  it('writes, reads and removes a value', () => {
    zustandStorage.setItem('key', 'value');
    expect(zustandStorage.getItem('key')).toBe('value');

    zustandStorage.removeItem('key');
    expect(zustandStorage.getItem('key')).toBeNull();
  });

  it('restores a persisted Zustand store from MMKV', () => {
    createCounterStore().getState().increment();

    // A new store with the same name simulates an app restart
    const restartedStore = createCounterStore();

    expect(restartedStore.persist.hasHydrated()).toBe(true);
    expect(restartedStore.getState().count).toBe(1);
  });
});

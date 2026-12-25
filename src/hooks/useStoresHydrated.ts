import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useJournalStore } from '../store/useJournalStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useRecipesStore } from '../store/useRecipesStore';
import { useShoppingStore } from '../store/useShoppingStore';
import { useSettingsStore } from '../store/useSettingsStore';

interface PersistedStore {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
}

/** Every persisted store must be listed here, so the app waits for it. */
const PERSISTED_STORES: readonly PersistedStore[] = [
  useAuthStore,
  useRecipesStore,
  useFavoritesStore,
  useJournalStore,
  useShoppingStore,
  useSettingsStore,
];

function areHydrated(stores: readonly PersistedStore[]): boolean {
  return stores.every(store => store.persist.hasHydrated());
}

/**
 * Returns true once all persisted stores have been restored from MMKV.
 * `stores` must keep the same reference between renders.
 */
export function useStoresHydrated(
  stores: readonly PersistedStore[] = PERSISTED_STORES,
): boolean {
  const [hydrated, setHydrated] = useState(() => areHydrated(stores));

  useEffect(() => {
    const update = () => setHydrated(areHydrated(stores));
    const unsubscribers = stores.map(store =>
      store.persist.onFinishHydration(update),
    );
    // A store may have finished between the first render and this effect
    update();

    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, [stores]);

  return hydrated;
}

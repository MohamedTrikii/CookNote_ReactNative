import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  configureRecipeRepository,
  createOneInThreeFailure,
} from '../repositories';
import { zustandStorage } from './storage';

export interface SettingsState {
  /** Development setting: 1 repository request out of 3 fails (C6). */
  simulateErrors: boolean;
}

export interface SettingsActions {
  setSimulateErrors: (enabled: boolean) => void;
}

/** The store talks to the repository, so screens never do. */
function applySimulateErrors(enabled: boolean): void {
  configureRecipeRepository({
    beforeRequest: enabled ? createOneInThreeFailure() : undefined,
  });
}

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    set => ({
      simulateErrors: false,

      setSimulateErrors: enabled => {
        applySimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },
    }),
    {
      name: 'cooknote-settings',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ simulateErrors }) => ({ simulateErrors }),
      version: 1,
      // The setting is kept after a restart: apply it again once read from MMKV.
      onRehydrateStorage: () => state => {
        if (state?.simulateErrors) {
          applySimulateErrors(true);
        }
      },
    },
  ),
);

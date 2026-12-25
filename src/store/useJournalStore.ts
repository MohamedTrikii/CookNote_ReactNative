import { randomUUID } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { JournalEntry, PublicUser } from '../types';
import { zustandStorage } from './storage';
import { useAuthStore } from './useAuthStore';

type UserId = PublicUser['id'];
type EntryId = JournalEntry['id'];

/** What the form gives: the store adds `id` and `createdAt`. */
export type JournalEntryInput = Omit<JournalEntry, 'id' | 'createdAt'>;

export interface JournalState {
  /** Journal of each account, so two accounts share nothing. */
  byUser: Record<UserId, readonly JournalEntry[]>;
}

export interface JournalActions {
  addEntry: (userId: UserId, input: JournalEntryInput) => JournalEntry;
  updateEntry: (
    userId: UserId,
    entryId: EntryId,
    changes: Partial<JournalEntryInput>,
  ) => void;
  deleteEntry: (userId: UserId, entryId: EntryId) => void;
}

const NO_ENTRIES: readonly JournalEntry[] = [];

function checkRating(rating: number): void {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new RangeError('La note doit être un entier de 1 à 5.');
  }
}

/** Derived value: never stored. `null` when the journal is empty. */
export function averageRating(entries: readonly JournalEntry[]): number | null {
  if (entries.length === 0) {
    return null;
  }
  const sum = entries.reduce((total, entry) => total + entry.rating, 0);
  return Math.round((sum / entries.length) * 10) / 10;
}

export const useJournalStore = create<JournalState & JournalActions>()(
  persist(
    set => {
      const update = (
        userId: UserId,
        change: (entries: readonly JournalEntry[]) => readonly JournalEntry[],
      ) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: change(state.byUser[userId] ?? NO_ENTRIES),
          },
        }));

      return {
        byUser: {},

        addEntry: (userId, input) => {
          checkRating(input.rating);
          const entry: JournalEntry = {
            ...input,
            id: randomUUID(),
            createdAt: new Date().toISOString(),
          };
          // Newest entry first
          update(userId, entries => [entry, ...entries]);
          return entry;
        },

        updateEntry: (userId, entryId, changes) => {
          if (changes.rating !== undefined) {
            checkRating(changes.rating);
          }
          update(userId, entries =>
            entries.map(entry =>
              entry.id === entryId
                ? {
                    ...entry,
                    ...changes,
                    id: entry.id,
                    createdAt: entry.createdAt,
                  }
                : entry,
            ),
          );
        },

        deleteEntry: (userId, entryId) =>
          update(userId, entries =>
            entries.filter(entry => entry.id !== entryId),
          ),
      };
    },
    {
      name: 'cooknote-journal',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ byUser }) => ({ byUser }),
      version: 1,
    },
  ),
);

/** Journal of the connected user (empty without a session). */
export const useJournalEntries = (): readonly JournalEntry[] => {
  const userId = useAuthStore(state => state.user?.id);
  return useJournalStore(state =>
    userId ? state.byUser[userId] ?? NO_ENTRIES : NO_ENTRIES,
  );
};

export const useJournalEntry = (entryId: EntryId): JournalEntry | undefined =>
  useJournalEntries().find(entry => entry.id === entryId);

/** Average rating of the connected user, computed by a selector. */
export const useAverageRating = (): number | null => {
  const userId = useAuthStore(state => state.user?.id);
  return useJournalStore(state =>
    averageRating(userId ? state.byUser[userId] ?? NO_ENTRIES : NO_ENTRIES),
  );
};

/** Actions of the journal screens (F9) for the connected user. */
export const useJournalActions = () => {
  const userId = useAuthStore(state => state.user?.id);
  const { addEntry, updateEntry, deleteEntry } = useJournalStore(
    useShallow(state => ({
      addEntry: state.addEntry,
      updateEntry: state.updateEntry,
      deleteEntry: state.deleteEntry,
    })),
  );
  return {
    addEntry: (input: JournalEntryInput): JournalEntry | undefined =>
      userId ? addEntry(userId, input) : undefined,
    updateEntry: (entryId: EntryId, changes: Partial<JournalEntryInput>) => {
      if (userId) {
        updateEntry(userId, entryId, changes);
      }
    },
    deleteEntry: (entryId: EntryId) => {
      if (userId) {
        deleteEntry(userId, entryId);
      }
    },
  };
};

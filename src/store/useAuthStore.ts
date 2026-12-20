import { randomUUID } from 'react-native-quick-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PublicUser, User } from '../types';
import { hashPassword, verifyPassword } from '../utils/password';
import { zustandStorage } from './storage';

export type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface AuthState {
  /** Every account registered on this phone. */
  users: User[];
  /** Current session, or null when nobody is logged in. */
  user: PublicUser | null;
  status: AuthStatus;
  error: string | null;
}

export interface AuthActions {
  /** Creates the account, then opens its session. */
  register: (input: RegisterInput) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Clears the last result, e.g. when switching between Login and Register. */
  resetStatus: () => void;
}

export const AUTH_ERRORS = {
  emailTaken: 'Cet email est déjà utilisé.',
  // Same message for an unknown email and a wrong password
  invalidCredentials: 'Identifiants incorrects.',
  unexpected: 'Une erreur est survenue. Réessayez.',
} as const;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublicUser({ id, name, email, createdAt }: User): PublicUser {
  return { id, name, email, createdAt };
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      users: [],
      user: null,
      status: 'idle',
      error: null,

      register: async ({ name, email, password }) => {
        // Ignore a second tap while a request is running
        if (get().status === 'loading') {
          return;
        }
        set({ status: 'loading', error: null });

        try {
          const normalizedEmail = normalizeEmail(email);
          if (get().users.some(user => user.email === normalizedEmail)) {
            set({ status: 'error', error: AUTH_ERRORS.emailTaken });
            return;
          }

          const newUser: User = {
            id: randomUUID(),
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: await hashPassword(password),
            createdAt: new Date().toISOString(),
          };

          set(state => ({
            users: [...state.users, newUser],
            user: toPublicUser(newUser),
            status: 'success',
          }));
        } catch {
          set({ status: 'error', error: AUTH_ERRORS.unexpected });
        }
      },

      login: async (email, password) => {
        if (get().status === 'loading') {
          return;
        }
        set({ status: 'loading', error: null });

        try {
          const normalizedEmail = normalizeEmail(email);
          const account = get().users.find(
            user => user.email === normalizedEmail,
          );

          if (
            !account ||
            !(await verifyPassword(password, account.passwordHash))
          ) {
            set({ status: 'error', error: AUTH_ERRORS.invalidCredentials });
            return;
          }

          set({ user: toPublicUser(account), status: 'success' });
        } catch {
          set({ status: 'error', error: AUTH_ERRORS.unexpected });
        }
      },

      logout: async () => {
        // Accounts stay on the phone, only the session is closed
        set({ user: null, status: 'idle', error: null });
      },

      resetStatus: () => set({ status: 'idle', error: null }),
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ users, user }) => ({ users, user }),
      version: 1,
    },
  ),
);

export const useIsAuthenticated = (): boolean =>
  useAuthStore(state => state.user !== null);

export const useCurrentUser = (): PublicUser | null =>
  useAuthStore(state => state.user);

import React, {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createMMKV, type MMKV } from 'react-native-mmkv';
import { darkTheme, lightTheme, type Theme, type ThemeMode } from '../theme';

const THEME_STORAGE_KEY = 'theme_mode';

let themeStorage: MMKV | null = null;

function getThemeStorage(): MMKV {
  if (!themeStorage) {
    themeStorage = createMMKV({ id: 'cooknote-theme' });
  }
  return themeStorage;
}

function readStoredThemeMode(): ThemeMode {
  try {
    const saved = getThemeStorage().getString(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function writeStoredThemeMode(mode: ThemeMode): void {
  try {
    getThemeStorage().set(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore persistence errors if native storage is unavailable
  }
}

export interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

export interface ThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
}

/**
 * Provides light/dark theme tokens and persists the user's preference in MMKV.
 */
export function ThemeProvider({
  children,
  initialMode,
}: ThemeProviderProps): React.JSX.Element {
  const [mode, setMode] = useState<ThemeMode>(
    () => initialMode ?? readStoredThemeMode(),
  );

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    writeStoredThemeMode(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setMode(prev => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      writeStoredThemeMode(next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: mode === 'dark' ? darkTheme : lightTheme,
      mode,
      isDark: mode === 'dark',
      setThemeMode,
      toggleTheme,
    }),
    [mode, setThemeMode, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

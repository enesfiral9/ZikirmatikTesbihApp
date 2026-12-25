import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { THEMES, Theme } from '../theme/themes';
import * as repo from '../database/zikirRepository';

interface ThemeState {
  theme: Theme;
  isNightMode: boolean;
}

interface ThemeContextValue {
  theme: Theme;
  isNightMode: boolean;
  bgGradient: [string, string, string];
  accentColor: string;
  rootBgColor: string;
  setTheme: (theme: Theme) => void;
  setNightMode: (enabled: boolean) => void;
  toggleNightMode: () => void;
  refreshTheme: () => Promise<void>;
}

const DEFAULT_THEME = THEMES[0];

const resolveTheme = (themeId: string | null | undefined): Theme =>
  THEMES.find((th) => th.id === themeId) ?? DEFAULT_THEME;

const readInitialThemeSync = (db: SQLiteDatabase): ThemeState => {
  try {
    const rows = db.getAllSync<{ key: string; value: string }>(
      "SELECT key, value FROM settings WHERE key IN ('theme_id', 'night_mode')"
    );
    const map: Record<string, string> = {};
    for (const r of rows) {
      map[r.key] = r.value;
    }
    return {
      theme: resolveTheme(map['theme_id']),
      isNightMode: map['night_mode'] === '1',
    };
  } catch {
    return {
      theme: DEFAULT_THEME,
      isNightMode: false,
    };
  }
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  isNightMode: false,
  bgGradient: DEFAULT_THEME.bgGradient,
  accentColor: DEFAULT_THEME.outerBorder,
  rootBgColor: DEFAULT_THEME.bgGradient[0],
  setTheme: () => {},
  setNightMode: () => {},
  toggleNightMode: () => {},
  refreshTheme: async () => {},
});

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const db = useSQLiteContext();
  const [state, setState] = useState<ThemeState>(() => readInitialThemeSync(db));

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      setState((prev) => ({ ...prev, theme: nextTheme }));
      repo.setThemeId(db, nextTheme.id).catch(() => {});
    },
    [db]
  );

  const setNightMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({ ...prev, isNightMode: enabled }));
      repo.setNightMode(db, enabled).catch(() => {});
    },
    [db]
  );

  const toggleNightMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.isNightMode;
      repo.setNightMode(db, next).catch(() => {});
      return { ...prev, isNightMode: next };
    });
  }, [db]);

  const refreshTheme = useCallback(async () => {
    const [themeId, nightMode] = await Promise.all([
      repo.getThemeId(db),
      repo.getNightMode(db),
    ]);
    setState({
      theme: resolveTheme(themeId),
      isNightMode: nightMode,
    });
  }, [db]);

  const bgGradient = useMemo(
    () =>
      (state.isNightMode
        ? state.theme.nightBgGradient
        : state.theme.bgGradient) as [string, string, string],
    [state.isNightMode, state.theme]
  );

  const accentColor = state.isNightMode
    ? state.theme.nightLcdText
    : state.theme.outerBorder;

  const rootBgColor = bgGradient[0];

  const value = useMemo(
    () => ({
      theme: state.theme,
      isNightMode: state.isNightMode,
      bgGradient,
      accentColor,
      rootBgColor,
      setTheme,
      setNightMode,
      toggleNightMode,
      refreshTheme,
    }),
    [
      state.theme,
      state.isNightMode,
      bgGradient,
      accentColor,
      rootBgColor,
      setTheme,
      setNightMode,
      toggleNightMode,
      refreshTheme,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

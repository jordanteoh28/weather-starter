import { createContext, useContext, useEffect, useState } from 'react';
import type { ThemeId } from '../themes';

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'apple',
  setThemeId: () => {},
});

const STORAGE_KEY = 'weather-theme';

function readStoredTheme(): ThemeId {
  const stored = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
  const valid: ThemeId[] = [
    'apple',
    'sakura',
    'terminal',
    'desert',
    'snowbound',
    'midnight',
    'solar',
    'typhoon',
    'neon',
    'linen',
  ];
  return stored && valid.includes(stored) ? stored : 'apple';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    const id = readStoredTheme();
    document.documentElement.setAttribute('data-theme', id);
    return id;
  });

  const setThemeId = (id: ThemeId) => {
    localStorage.setItem(STORAGE_KEY, id);
    setThemeIdState(id);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
  }, [themeId]);

  return <ThemeContext.Provider value={{ themeId, setThemeId }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

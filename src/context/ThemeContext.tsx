import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  isDark: boolean;
  colors: Record<string, string>;
}

/* ───────────────────────── DARK THEME ───────────────────────── */

const dark = {
  bgPrimary: '#060a12',
  bgSecondary: '#0a0f1e',
  bgCard: '#0d1426',
  bgCardHover: '#111827',

  border: 'rgba(255,255,255,0.06)',
  borderAccent: 'rgba(0,144,255,0.25)',

  textPrimary: '#f0f4ff',
  textSecondary: '#8892a4',
  textMuted: '#3d4a5c',

  accentBlue: '#0090ff',
  accentGreen: '#00d4aa',
  accentRed: '#ff4d6a',
  accentGold: '#fbbf24',
};

/* ───────────────────────── LIGHT THEME ───────────────────────── */

const light = {
  bgPrimary: '#f0f4ff',
  bgSecondary: '#e4eaf8',
  bgCard: '#ffffff',
  bgCardHover: '#f5f8ff',

  border: 'rgba(0,0,0,0.07)',
  borderAccent: 'rgba(0,144,255,0.3)',

  textPrimary: '#080e1a',
  textSecondary: '#4a5568',
  textMuted: '#a0aec0',

  accentBlue: '#0072cc',
  accentGreen: '#00a87e',
  accentRed: '#e0304a',
  accentGold: '#d97706',
};

/* ───────────────────────── CONTEXT ───────────────────────── */

const ThemeCtx = createContext<ThemeContextType>({} as ThemeContextType);

/* ───────────────────────── PROVIDER ───────────────────────── */

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>('dark');

  const isDark = theme === 'dark';
  const colors = isDark ? dark : light;

  const toggleTheme = () =>
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    document.body.className = isDark ? '' : 'light-mode';
    document.body.style.background = colors.bgPrimary;
  }, [theme, isDark, colors.bgPrimary]);

  return (
    <ThemeCtx.Provider value={{ theme, toggleTheme, isDark, colors }}>
      {children}
    </ThemeCtx.Provider>
  );
};

/* ───────────────────────── HOOK ───────────────────────── */

export const useTheme = () => useContext(ThemeCtx);
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// ── Dark/Light mode context ──────────────────────────────────────────────────
interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({ isDark: false, toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Persist preference in localStorage
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('lablink-theme') === 'dark';
  });

  useEffect(() => {
    localStorage.setItem('lablink-theme', isDark ? 'dark' : 'light');
    // Apply class to <html> so Tailwind dark: variants work
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

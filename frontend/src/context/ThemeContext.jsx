'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'hireme-theme';
const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => {} });

/** Runs before first paint (see app/layout) so the saved/system theme never flashes. */
export const themeBootScript = `(function(){var t='dark';try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');if(s==='light'||s==='dark')t=s;else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)t='light';}catch(e){}var r=document.documentElement;r.classList.remove('dark','light');r.classList.add(t);})();`;

function readInitialTheme() {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('light')) return 'light';
  return 'dark';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('dark');

  // Adopt whatever the boot script applied, after hydration.
  useEffect(() => { setTheme(readInitialTheme()); }, []);

  const applyTheme = useCallback((next) => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    root.classList.toggle('dark', next === 'dark');
    root.classList.toggle('light', next === 'light');
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* storage unavailable */ }
    setTimeout(() => root.classList.remove('theme-transition'), 400);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      return next;
    });
  }, [applyTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

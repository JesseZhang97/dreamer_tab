import { useEffect } from 'react';

import { STORAGE_KEYS } from '@/lib/types';
import { useChromeStorage } from './useChromeStorage';

export function useTheme() {
  const [settings, setSettings, state] = useChromeStorage(STORAGE_KEYS.SETTINGS);
  const theme = settings?.theme ?? 'system';

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldUseDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldUseDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);

    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  const setTheme = async (nextTheme: 'system' | 'dark' | 'light') => {
    if (!settings) return;
    await setSettings({
      ...settings,
      theme: nextTheme,
    });
  };

  return {
    theme,
    setTheme,
    loading: state.loading,
    error: state.error,
  };
}

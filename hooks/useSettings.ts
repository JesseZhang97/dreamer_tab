import { STORAGE_KEYS } from '@/lib/types';
import { useChromeStorage } from './useChromeStorage';

export function useSettings() {
  const [settings, setSettings, state] = useChromeStorage(STORAGE_KEYS.SETTINGS);

  return {
    settings,
    loading: state.loading,
    error: state.error,
    setSettings,
    updateSettings: async (updater: Partial<NonNullable<typeof settings>>) => {
      await setSettings((current) => ({
        ...current,
        ...updater,
      }));
    },
  };
}

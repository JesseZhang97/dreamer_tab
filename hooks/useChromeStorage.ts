import { useEffect, useState } from 'react';

import { getStorageValue, setStorageValue } from '@/lib/storage';
import type { StorageShape, StorageValue } from '@/lib/types';

interface StorageState {
  loading: boolean;
  error: string | null;
}

export function useChromeStorage<K extends keyof StorageShape>(key: K) {
  const [value, setValueState] = useState<StorageValue<K> | null>(null);
  const [state, setState] = useState<StorageState>({
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const initialValue = await getStorageValue(key);
        if (!mounted) return;
        setValueState(initialValue);
        setState({ loading: false, error: null });
      } catch (error) {
        if (!mounted) return;
        setState({
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load storage value',
        });
      }
    };

    void load();

    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName !== 'local' || !changes[key] || !mounted) return;
      setValueState(changes[key].newValue as StorageValue<K>);
    };

    chrome.storage.onChanged.addListener(listener);

    return () => {
      mounted = false;
      chrome.storage.onChanged.removeListener(listener);
    };
  }, [key]);

  const setValue = async (
    next:
      | StorageValue<K>
      | ((current: StorageValue<K>) => StorageValue<K>),
  ) => {
    const currentValue = value ?? (await getStorageValue(key));
    const resolved =
      typeof next === 'function'
        ? (next as (current: StorageValue<K>) => StorageValue<K>)(currentValue)
        : next;

    setValueState(resolved);

    try {
      await setStorageValue(key, resolved);
      setState((current) => ({ ...current, error: null }));
    } catch (error) {
      setState((current) => ({
        ...current,
        error: error instanceof Error ? error.message : 'Failed to save storage value',
      }));
      throw error;
    }
  };

  return [value, setValue, state] as const;
}

import { DEFAULT_STORAGE } from './constants';
import type { StorageShape, StorageValue } from './types';

function localArea() {
  if (!chrome?.storage?.local) {
    throw new Error('chrome.storage.local is unavailable');
  }

  return chrome.storage.local;
}

export async function getStorageValue<K extends keyof StorageShape>(
  key: K,
): Promise<StorageValue<K>> {
  const fallback = DEFAULT_STORAGE[key];
  const result = await localArea().get({ [key]: fallback });
  return result[key] as StorageValue<K>;
}

export async function setStorageValue<K extends keyof StorageShape>(
  key: K,
  value: StorageValue<K>,
) {
  await localArea().set({ [key]: value });
}

export async function patchStorageValue<K extends keyof StorageShape>(
  key: K,
  updater: (current: StorageValue<K>) => StorageValue<K>,
) {
  const current = await getStorageValue(key);
  const next = updater(current);
  await setStorageValue(key, next);
  return next;
}

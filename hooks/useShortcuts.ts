import { STORAGE_KEYS, type Shortcut } from '@/lib/types';
import { createId } from '@/lib/utils';
import { resolveShortcutFavicon } from '@/lib/favicon';
import { useChromeStorage } from './useChromeStorage';

export interface ShortcutDraft {
  id?: string;
  title: string;
  url: string;
}

function normalizeShortcutOrder(shortcuts: Shortcut[]) {
  return shortcuts
    .toSorted((left, right) => left.order - right.order)
    .map((shortcut, index) => ({
      ...shortcut,
      order: index,
    }));
}

export function useShortcuts() {
  const [shortcuts, setShortcuts, state] = useChromeStorage(STORAGE_KEYS.SHORTCUTS);
  const sortedShortcuts = normalizeShortcutOrder(shortcuts ?? []);

  const saveShortcut = async (draft: ShortcutDraft) => {
    await setShortcuts((current) => {
      const existing = normalizeShortcutOrder(current ?? []);
      const favicon = resolveShortcutFavicon(draft.url, draft.title);

      if (draft.id) {
        return existing.map((shortcut) =>
          shortcut.id === draft.id
            ? {
                ...shortcut,
                title: draft.title.trim() || 'Untitled',
                url: draft.url.trim(),
                favicon,
              }
            : shortcut,
        );
      }

      return [
        ...existing,
        {
          id: createId(),
          title: draft.title.trim() || 'Untitled',
          url: draft.url.trim(),
          favicon,
          order: existing.length,
        },
      ];
    });
  };

  const deleteShortcut = async (id: string) => {
    await setShortcuts((current) => normalizeShortcutOrder((current ?? []).filter((shortcut) => shortcut.id !== id)));
  };

  const reorderShortcuts = async (activeId: string, overId: string) => {
    if (activeId === overId) return;

    await setShortcuts((current) => {
      const items = normalizeShortcutOrder(current ?? []);
      const oldIndex = items.findIndex((item) => item.id === activeId);
      const newIndex = items.findIndex((item) => item.id === overId);
      if (oldIndex < 0 || newIndex < 0) return items;

      const [moved] = items.splice(oldIndex, 1);
      items.splice(newIndex, 0, moved);
      return normalizeShortcutOrder(items);
    });
  };

  const openShortcut = async (shortcut: Shortcut) => {
    await chrome.tabs.create({ url: shortcut.url });
  };

  return {
    shortcuts: sortedShortcuts,
    loading: state.loading,
    error: state.error,
    saveShortcut,
    deleteShortcut,
    reorderShortcuts,
    openShortcut,
  };
}

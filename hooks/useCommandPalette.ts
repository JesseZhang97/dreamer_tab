import { useDeferredValue, useEffect, useMemo } from 'react';

import { useCommandPaletteContext } from '@/contexts/CommandPaletteContext';
import type { CommandItem } from '@/lib/types';

interface CommandPaletteSources {
  shortcuts: CommandItem[];
  tabGroups: CommandItem[];
  tabs: CommandItem[];
  actions: CommandItem[];
}

export function useCommandPalette(sources: CommandPaletteSources) {
  const context = useCommandPaletteContext();
  const deferredQuery = useDeferredValue(context.query.trim().toLowerCase());

  const items = useMemo(
    () => [...sources.shortcuts, ...sources.tabGroups, ...sources.tabs, ...sources.actions],
    [sources.actions, sources.shortcuts, sources.tabGroups, sources.tabs],
  );

  const filteredItems = useMemo(() => {
    if (!deferredQuery) return items;

    return items.filter((item) => {
      const haystack = [item.label, item.sublabel ?? '', ...(item.keywords ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(deferredQuery);
    });
  }, [deferredQuery, items]);

  useEffect(() => {
    context.setSelectedIndex(0);
  }, [context.setSelectedIndex, deferredQuery]);

  const sections = useMemo(
    () => [
      {
        label: 'Shortcuts',
        items: filteredItems.filter((item) => item.type === 'shortcut'),
      },
      {
        label: 'Groups',
        items: filteredItems.filter((item) => item.type === 'tab_group'),
      },
      {
        label: 'Tabs',
        items: filteredItems.filter((item) => item.type === 'tab'),
      },
      {
        label: 'Actions',
        items: filteredItems.filter((item) => item.type === 'action'),
      },
    ].filter((section) => section.items.length > 0),
    [filteredItems],
  );

  const selectedItem = filteredItems[context.selectedIndex] ?? null;

  const runCommand = async (item: CommandItem) => {
    await item.action();
    context.closePalette();
  };

  return {
    query: context.query,
    open: context.open,
    selectedIndex: context.selectedIndex,
    selectedItem,
    sections,
    items: filteredItems,
    setQuery: context.setQuery,
    setSelectedIndex: context.setSelectedIndex,
    openPalette: context.openPalette,
    closePalette: context.closePalette,
    runCommand,
  };
}

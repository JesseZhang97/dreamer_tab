import { useCallback, useEffect, useMemo, useRef } from 'react';

import {
  captureArchivedGroupFromLiveGroup,
  captureArchivedUngroupedTabs,
  getCurrentWindowLiveGroupId,
  openArchivedTab,
  restoreArchivedGroup as restoreArchivedGroupInChrome,
} from '@/lib/chrome-api';
import { STORAGE_KEYS } from '@/lib/types';
import type { ArchivedGroupList, TabGroupColor, TabGroupSnapshot } from '@/lib/types';
import { createId, toTitleCase } from '@/lib/utils';
import { useChromeStorage } from './useChromeStorage';

function createArchivedGroupList(input: {
  title: string;
  color: TabGroupColor;
  source: ArchivedGroupList['source'];
  tabs: ArchivedGroupList['tabs'];
  createdAt?: number;
}): ArchivedGroupList {
  const timestamp = input.createdAt ?? Date.now();

  return {
    id: createId(),
    title: toTitleCase(input.title) || 'Untitled Group',
    color: input.color,
    createdAt: timestamp,
    updatedAt: timestamp,
    pinned: false,
    tags: [],
    source: input.source,
    tabs: input.tabs,
  };
}

function migrateSnapshot(snapshot: TabGroupSnapshot): ArchivedGroupList {
  return createArchivedGroupList({
    title: snapshot.title || 'Snapshot Import',
    color: snapshot.color,
    source: 'snapshot_migrated',
    createdAt: snapshot.savedAt,
    tabs: snapshot.tabs.map((tab) => ({
      id: createId(),
      title: tab.title,
      url: tab.url,
      favIconUrl: tab.favIconUrl,
    })),
  });
}

function sortArchivedGroups(groups: ArchivedGroupList[]) {
  return [...groups].sort((left, right) => {
    if (left.pinned !== right.pinned) {
      return left.pinned ? -1 : 1;
    }

    return right.updatedAt - left.updatedAt;
  });
}

export function useArchivedGroups() {
  const [lists, setLists, listState] = useChromeStorage(STORAGE_KEYS.ARCHIVED_GROUP_LISTS);
  const [legacySnapshots, setLegacySnapshots, snapshotState] = useChromeStorage(
    STORAGE_KEYS.TAB_GROUP_SNAPSHOTS,
  );
  const migratedRef = useRef(false);

  useEffect(() => {
    if (migratedRef.current || listState.loading || snapshotState.loading) {
      return;
    }

    migratedRef.current = true;

    if ((lists ?? []).length > 0 || (legacySnapshots ?? []).length === 0) {
      return;
    }

    void setLists((current) => [
      ...(current ?? []),
      ...(legacySnapshots ?? []).map(migrateSnapshot),
    ]);
    void setLegacySnapshots([]);
  }, [
    legacySnapshots,
    listState.loading,
    lists,
    setLegacySnapshots,
    setLists,
    snapshotState.loading,
  ]);

  const archivedGroups = useMemo(
    () => sortArchivedGroups(lists ?? []),
    [lists],
  );

  const archiveLiveGroup = useCallback(
    async (groupId: number) => {
      const captured = await captureArchivedGroupFromLiveGroup(groupId);
      const archivedGroup = createArchivedGroupList({
        title: captured.title,
        color: captured.color,
        source: 'live_group',
        tabs: captured.tabs,
      });

      await setLists((current) => [archivedGroup, ...(current ?? [])]);
      return archivedGroup;
    },
    [setLists],
  );

  const archiveCurrentGroup = useCallback(async () => {
    const groupId = await getCurrentWindowLiveGroupId();
    return archiveLiveGroup(groupId);
  }, [archiveLiveGroup]);

  const archiveUngroupedTabs = useCallback(
    async (tabIds?: number[]) => {
      const captured = await captureArchivedUngroupedTabs(tabIds);
      const archivedGroup = createArchivedGroupList({
        title: captured.title,
        color: captured.color,
        source: 'manual_capture',
        tabs: captured.tabs,
      });

      await setLists((current) => [archivedGroup, ...(current ?? [])]);
      return archivedGroup;
    },
    [setLists],
  );

  const restoreArchivedGroup = useCallback(
    async (
      listId: string,
      options?: {
        newWindow?: boolean;
      },
    ) => {
      const target = archivedGroups.find((entry) => entry.id === listId);
      if (!target) {
        throw new Error('Archived group not found.');
      }

      await restoreArchivedGroupInChrome(target, options);
      await setLists((current) =>
        (current ?? []).map((entry) =>
          entry.id === listId
            ? {
                ...entry,
                updatedAt: Date.now(),
              }
            : entry,
        ),
      );
    },
    [archivedGroups, setLists],
  );

  const openArchivedTabAction = useCallback(async (url: string) => {
    await openArchivedTab(url);
  }, []);

  const renameArchivedGroup = useCallback(
    async (listId: string, title: string) => {
      await setLists((current) =>
        (current ?? []).map((entry) =>
          entry.id === listId
            ? {
                ...entry,
                title: toTitleCase(title) || entry.title,
                updatedAt: Date.now(),
              }
            : entry,
        ),
      );
    },
    [setLists],
  );

  const pinArchivedGroup = useCallback(
    async (listId: string, pinned: boolean) => {
      await setLists((current) =>
        (current ?? []).map((entry) =>
          entry.id === listId
            ? {
                ...entry,
                pinned,
                updatedAt: Date.now(),
              }
            : entry,
        ),
      );
    },
    [setLists],
  );

  const tagArchivedGroup = useCallback(
    async (listId: string, tags: string[]) => {
      const normalizedTags = [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];

      await setLists((current) =>
        (current ?? []).map((entry) =>
          entry.id === listId
            ? {
                ...entry,
                tags: normalizedTags,
                updatedAt: Date.now(),
              }
            : entry,
        ),
      );
    },
    [setLists],
  );

  const removeArchivedGroup = useCallback(
    async (listId: string) => {
      await setLists((current) => (current ?? []).filter((entry) => entry.id !== listId));
    },
    [setLists],
  );

  return {
    archivedGroups,
    loading: listState.loading || snapshotState.loading,
    error: listState.error ?? snapshotState.error,
    archiveLiveGroup,
    archiveCurrentGroup,
    archiveUngroupedTabs,
    restoreArchivedGroup,
    openArchivedTab: openArchivedTabAction,
    renameArchivedGroup,
    pinArchivedGroup,
    tagArchivedGroup,
    removeArchivedGroup,
  };
}

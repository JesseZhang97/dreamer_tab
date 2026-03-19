import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  activateTab,
  collapseTabGroup,
  createTabGroup,
  deleteTabGroup,
  getGroupColorOptions,
  getLiveTabGroups,
  moveTabGroup,
  recolorTabGroup,
  renameTabGroup,
  switchToTabGroup,
} from '@/lib/chrome-api';
import type {
  BackgroundMessage,
  LiveTab,
  LiveTabGroup,
  TabGroupColor,
} from '@/lib/types';
import { debounce } from '@/lib/utils';

interface LiveState {
  groups: LiveTabGroup[];
  ungroupedTabs: LiveTab[];
  loading: boolean;
  error: string | null;
}

interface UseTabGroupsResult extends LiveState {
  colorOptions: TabGroupColor[];
  refresh: () => Promise<void>;
  createGroup: (input: {
    title: string;
    color?: TabGroupColor;
    tabIds?: number[];
  }) => Promise<void>;
  renameGroup: (groupId: number, title: string) => Promise<void>;
  recolorGroup: (groupId: number, color: TabGroupColor) => Promise<void>;
  collapseGroup: (groupId: number, collapsed: boolean) => Promise<void>;
  deleteGroup: (groupId: number) => Promise<void>;
  moveGroup: (groupId: number, position: number) => Promise<void>;
  activateTab: (tabId: number) => Promise<void>;
  switchToGroup: (groupId: number) => Promise<void>;
}

function isRelayMessage(message: unknown): message is BackgroundMessage {
  if (!message || typeof message !== 'object' || !('type' in message)) {
    return false;
  }

  return (
    message.type === 'TAB_GROUP_CREATED' ||
    message.type === 'TAB_GROUP_REMOVED' ||
    message.type === 'TAB_GROUP_UPDATED' ||
    message.type === 'TAB_GROUP_MOVED' ||
    message.type === 'TAB_UPDATED' ||
    message.type === 'TAB_REMOVED' ||
    message.type === 'TAB_MOVED' ||
    message.type === 'TAB_CREATED' ||
    message.type === 'TAB_ATTACHED' ||
    message.type === 'TAB_DETACHED'
  );
}

export function useTabGroups(): UseTabGroupsResult {
  const [state, setState] = useState<LiveState>({
    groups: [],
    ungroupedTabs: [],
    loading: true,
    error: null,
  });
  const mountedRef = useRef(true);

  const refreshNow = useCallback(async () => {
    if (!mountedRef.current) {
      return;
    }

    setState((current) => ({ ...current, loading: true, error: null }));

    try {
      const live = await getLiveTabGroups();
      if (!mountedRef.current) {
        return;
      }

      setState({
        groups: live.groups,
        ungroupedTabs: live.ungroupedTabs,
        loading: false,
        error: null,
      });
    } catch (error) {
      if (!mountedRef.current) {
        return;
      }

      setState((current) => ({
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load tab groups',
      }));
    }
  }, []);

  const scheduleRefresh = useMemo(
    () =>
      debounce(() => {
        void refreshNow();
      }, 100),
    [refreshNow],
  );

  useEffect(() => {
    mountedRef.current = true;
    void refreshNow();

    return () => {
      mountedRef.current = false;
      scheduleRefresh.cancel();
    };
  }, [refreshNow, scheduleRefresh]);

  useEffect(() => {
    const listener = (message: unknown) => {
      if (isRelayMessage(message)) {
        scheduleRefresh();
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, [scheduleRefresh]);

  const refresh = useCallback(async () => {
    await refreshNow();
  }, [refreshNow]);

  const createGroup = useCallback(
    async ({
      title,
      color = getGroupColorOptions()[0] ?? 'grey',
      tabIds,
    }: {
      title: string;
      color?: TabGroupColor;
      tabIds?: number[];
    }) => {
      await createTabGroup({
        title,
        color,
        tabIds,
      });
      await refreshNow();
    },
    [refreshNow],
  );

  const renameGroup = useCallback(
    async (groupId: number, title: string) => {
      await renameTabGroup(groupId, title);
      await refreshNow();
    },
    [refreshNow],
  );

  const recolorGroup = useCallback(
    async (groupId: number, color: TabGroupColor) => {
      await recolorTabGroup(groupId, color);
      await refreshNow();
    },
    [refreshNow],
  );

  const collapseGroup = useCallback(
    async (groupId: number, collapsed: boolean) => {
      await collapseTabGroup(groupId, collapsed);
      await refreshNow();
    },
    [refreshNow],
  );

  const deleteGroup = useCallback(
    async (groupId: number) => {
      await deleteTabGroup(groupId);
      await refreshNow();
    },
    [refreshNow],
  );

  const moveGroup = useCallback(
    async (groupId: number, position: number) => {
      await moveTabGroup(groupId, position);
      await refreshNow();
    },
    [refreshNow],
  );

  const activateTabAction = useCallback(
    async (tabId: number) => {
      await activateTab(tabId);
      await refreshNow();
    },
    [refreshNow],
  );

  const switchToGroupAction = useCallback(
    async (groupId: number) => {
      await switchToTabGroup(groupId);
      await refreshNow();
    },
    [refreshNow],
  );

  return {
    groups: state.groups,
    ungroupedTabs: state.ungroupedTabs,
    loading: state.loading,
    error: state.error,
    colorOptions: getGroupColorOptions(),
    refresh,
    createGroup,
    renameGroup,
    recolorGroup,
    collapseGroup,
    deleteGroup,
    moveGroup,
    activateTab: activateTabAction,
    switchToGroup: switchToGroupAction,
  };
}

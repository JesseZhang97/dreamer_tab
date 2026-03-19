import { GROUP_COLOR_ORDER } from '@/lib/constants';
import type {
  ArchivedGroupList,
  ArchivedTab,
  LiveTab,
  LiveTabGroup,
  TabGroupColor,
  TabGroupSnapshot,
} from '@/lib/types';
import { createId, toTitleCase } from '@/lib/utils';

interface QueryResult {
  groups: LiveTabGroup[];
  ungroupedTabs: LiveTab[];
}

const EXTENSION_BASE_URL = chrome.runtime.getURL('');

function isManagedTab(tab: chrome.tabs.Tab) {
  return !tab.url?.startsWith(EXTENSION_BASE_URL);
}

function normalizeTab(tab: chrome.tabs.Tab): LiveTab {
  return {
    id: tab.id ?? -1,
    title: tab.title ?? tab.url ?? 'Untitled Tab',
    url: tab.url ?? '',
    favIconUrl: tab.favIconUrl,
    active: tab.active ?? false,
    pinned: tab.pinned ?? false,
    groupId: tab.groupId ?? chrome.tabGroups.TAB_GROUP_ID_NONE,
    index: tab.index ?? 0,
  };
}

function groupPosition(tabs: LiveTab[]) {
  return tabs.length ? Math.min(...tabs.map((tab) => tab.index)) : Number.MAX_SAFE_INTEGER;
}

function sortTabs(left: LiveTab, right: LiveTab) {
  return left.index - right.index;
}

function sortGroups(left: LiveTabGroup, right: LiveTabGroup) {
  if (left.windowId !== right.windowId) return left.windowId - right.windowId;
  const leftPosition = groupPosition(left.tabs);
  const rightPosition = groupPosition(right.tabs);
  if (leftPosition !== rightPosition) return leftPosition - rightPosition;
  return left.title.localeCompare(right.title);
}

async function queryManagedTabs(queryInfo: chrome.tabs.QueryInfo = {}) {
  const tabs = await chrome.tabs.query(queryInfo);
  return tabs.filter((tab) => tab.id !== undefined && isManagedTab(tab));
}

function normalizeArchivedTab(tab: chrome.tabs.Tab): ArchivedTab {
  return {
    id: createId(),
    title: tab.title ?? tab.url ?? 'Untitled Tab',
    url: tab.url ?? '',
    favIconUrl: tab.favIconUrl,
  };
}

async function queryCurrentWindowManagedTabs() {
  return queryManagedTabs({ currentWindow: true });
}

async function resolveTabIdsForGroup(tabIds?: number[]) {
  if (tabIds && tabIds.length > 0) {
    return tabIds;
  }

  const highlightedTabs = await chrome.tabs.query({
    highlighted: true,
    currentWindow: true,
  });

  const highlightedManaged = highlightedTabs
    .filter((tab) => tab.id !== undefined && isManagedTab(tab))
    .map((tab) => tab.id as number);

  if (highlightedManaged.length > 0) {
    return highlightedManaged;
  }

  const activeTabs = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  const activeManaged = activeTabs.find((tab) => tab.id !== undefined && isManagedTab(tab));
  if (!activeManaged?.id) {
    throw new Error('Select one or more regular tabs before creating a group.');
  }

  return [activeManaged.id];
}

export async function getLiveTabGroups(): Promise<QueryResult> {
  const [groups, profileTabs, currentWindowTabs] = await Promise.all([
    chrome.tabGroups.query({}),
    queryManagedTabs(),
    queryManagedTabs({ currentWindow: true }),
  ]);

  const liveTabs = profileTabs.map(normalizeTab);
  const tabsByGroupId = new Map<number, LiveTab[]>();

  for (const tab of liveTabs) {
    if (tab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) continue;

    const groupTabs = tabsByGroupId.get(tab.groupId) ?? [];
    groupTabs.push(tab);
    tabsByGroupId.set(tab.groupId, groupTabs);
  }

  const liveGroups = groups
    .map((group) => ({
      ...group,
      title: group.title ?? '',
      tabs: (tabsByGroupId.get(group.id) ?? []).slice().sort(sortTabs),
    }))
    .sort(sortGroups);

  return {
    groups: liveGroups,
    ungroupedTabs: currentWindowTabs
      .map(normalizeTab)
      .filter((tab) => tab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE)
      .sort(sortTabs),
  };
}

export async function getCurrentWindowLiveGroupId() {
  const tabs = await queryCurrentWindowManagedTabs();
  const candidate = tabs
    .filter((tab) => (tab.groupId ?? chrome.tabGroups.TAB_GROUP_ID_NONE) !== chrome.tabGroups.TAB_GROUP_ID_NONE)
    .sort((left, right) => (right.lastAccessed ?? 0) - (left.lastAccessed ?? 0))[0];

  if (candidate?.groupId === undefined || candidate.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE) {
    throw new Error('No live tab group found in the current window.');
  }

  return candidate.groupId;
}

export async function captureArchivedGroupFromLiveGroup(groupId: number) {
  const [group, tabs] = await Promise.all([
    chrome.tabGroups.get(groupId),
    chrome.tabs.query({ groupId }),
  ]);

  const archivedTabs = tabs
    .filter((tab) => isManagedTab(tab))
    .map(normalizeArchivedTab);

  if (archivedTabs.length === 0) {
    throw new Error('This tab group does not contain any archivable tabs.');
  }

  return {
    title: group.title?.trim() || 'Untitled Group',
    color: group.color as TabGroupColor,
    tabs: archivedTabs,
  };
}

export async function captureArchivedUngroupedTabs(tabIds?: number[]) {
  const allTabs = await queryCurrentWindowManagedTabs();
  const ungroupedTabs = allTabs
    .filter((tab) => (tab.groupId ?? chrome.tabGroups.TAB_GROUP_ID_NONE) === chrome.tabGroups.TAB_GROUP_ID_NONE)
    .filter((tab) => (tabIds ? tabIds.includes(tab.id as number) : true))
    .sort((left, right) => (left.index ?? 0) - (right.index ?? 0));

  if (ungroupedTabs.length === 0) {
    throw new Error('No ungrouped tabs are available in the current window.');
  }

  return {
    title: tabIds?.length ? 'Selected Ungrouped Tabs' : 'Ungrouped Tabs',
    color: 'grey' as TabGroupColor,
    tabs: ungroupedTabs.map(normalizeArchivedTab),
  };
}

export async function createTabGroup({
  title,
  color,
  tabIds,
}: {
  title: string;
  color: TabGroupColor;
  tabIds?: number[];
}) {
  const resolvedTabIds = (await resolveTabIdsForGroup(tabIds)) as [number, ...number[]];
  const groupId = await chrome.tabs.group({
    tabIds: resolvedTabIds,
  });

  await chrome.tabGroups.update(groupId, {
    title,
    color,
  });

  return groupId;
}

export async function renameTabGroup(groupId: number, title: string) {
  await chrome.tabGroups.update(groupId, { title });
}

export async function recolorTabGroup(groupId: number, color: TabGroupColor) {
  await chrome.tabGroups.update(groupId, { color });
}

export async function collapseTabGroup(groupId: number, collapsed: boolean) {
  await chrome.tabGroups.update(groupId, { collapsed });
}

export async function deleteTabGroup(groupId: number) {
  const groupedTabs = await chrome.tabs.query({ groupId });
  const tabIds = groupedTabs
    .filter((tab): tab is chrome.tabs.Tab & { id: number } => tab.id !== undefined)
    .map((tab) => tab.id);

  if (tabIds.length === 0) {
    return;
  }

  await chrome.tabs.ungroup(tabIds as [number, ...number[]]);
}

export async function moveTabGroup(groupId: number, position: number) {
  await chrome.tabGroups.move(groupId, { index: position });
}

export async function activateTab(tabId: number) {
  const tab = await chrome.tabs.get(tabId);

  if (tab.windowId !== undefined) {
    await chrome.windows.update(tab.windowId, { focused: true });
  }

  await chrome.tabs.update(tabId, { active: true });
}

export async function switchToTabGroup(groupId: number) {
  const groupedTabs = await chrome.tabs.query({ groupId });
  const target = groupedTabs
    .filter((tab): tab is chrome.tabs.Tab & { id: number } => tab.id !== undefined)
    .sort((left, right) => (left.index ?? 0) - (right.index ?? 0))[0];

  if (!target) {
    return;
  }

  await activateTab(target.id);
}

export async function captureTabGroupSnapshot(groupId: number): Promise<TabGroupSnapshot> {
  const group = await chrome.tabGroups.get(groupId);
  const tabs = await chrome.tabs.query({ groupId });

  return {
    id: `group-${groupId}-${Date.now()}`,
    title: group.title ?? '',
    color: group.color as TabGroupColor,
    tabs: tabs
      .filter((tab) => isManagedTab(tab))
      .map((tab) => ({
        title: tab.title ?? tab.url ?? 'Untitled Tab',
        url: tab.url ?? '',
        favIconUrl: tab.favIconUrl,
      })),
    savedAt: Date.now(),
  };
}

function canRestoreUrl(url: string) {
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://');
}

export async function restoreArchivedGroup(
  archivedGroup: ArchivedGroupList,
  options?: {
    newWindow?: boolean;
  },
) {
  const urls = archivedGroup.tabs
    .map((tab) => tab.url)
    .filter((url) => canRestoreUrl(url));

  if (urls.length === 0) {
    throw new Error('Archived group does not contain any restorable tabs.');
  }

  const createdTabIds: number[] = [];

  if (options?.newWindow) {
    const newWindow = await chrome.windows.create({
      url: urls[0],
      focused: true,
    });

    if (!newWindow) {
      throw new Error('Failed to create a new window for this archived group.');
    }

    const targetWindowId = newWindow.id;
    const firstTabId = newWindow.tabs?.[0]?.id;

    if (targetWindowId === undefined) {
      throw new Error('Failed to create a new window for this archived group.');
    }

    if (firstTabId !== undefined) {
      createdTabIds.push(firstTabId);
    }

    for (const url of urls.slice(1)) {
      const createdTab = await chrome.tabs.create({
        windowId: targetWindowId,
        url,
        active: false,
      });

      if (createdTab.id !== undefined) {
        createdTabIds.push(createdTab.id);
      }
    }
  } else {
    for (const url of urls) {
      const createdTab = await chrome.tabs.create({
        url,
        active: false,
      });

      if (createdTab.id !== undefined) {
        createdTabIds.push(createdTab.id);
      }
    }
  }

  if (createdTabIds.length === 0) {
    throw new Error('Failed to restore the archived group.');
  }

  const groupId = await chrome.tabs.group({
    tabIds: createdTabIds as [number, ...number[]],
  });

  await chrome.tabGroups.update(groupId, {
    title: toTitleCase(archivedGroup.title) || 'Untitled Group',
    color: archivedGroup.color,
    collapsed: false,
  });

  return groupId;
}

export async function openArchivedTab(url: string) {
  if (!canRestoreUrl(url)) {
    throw new Error('This archived tab cannot be opened.');
  }

  await chrome.tabs.create({ url });
}

export async function restoreTabGroupSnapshot(snapshot: TabGroupSnapshot) {
  const urls = snapshot.tabs.map((tab) => tab.url).filter((url) => canRestoreUrl(url));

  if (urls.length === 0) {
    throw new Error('Snapshot does not contain any restorable tabs.');
  }

  const createdTabIds: number[] = [];

  for (const url of urls) {
    const tab = await chrome.tabs.create({
      url,
      active: false,
    });

    if (tab.id !== undefined) {
      createdTabIds.push(tab.id);
    }
  }

  const groupId: number = await chrome.tabs.group({
    tabIds: createdTabIds as [number, ...number[]],
  });

  await chrome.tabGroups.update(groupId, {
    title: snapshot.title,
    color: snapshot.color,
  });

  return groupId;
}

export function getGroupColorOptions() {
  return GROUP_COLOR_ORDER;
}

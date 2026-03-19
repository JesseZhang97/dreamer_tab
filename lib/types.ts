export const STORAGE_KEYS = {
  SHORTCUTS: 'shortcuts',
  PROMPT_HISTORY: 'prompt_history',
  LLM_TARGETS: 'llm_targets',
  SETTINGS: 'settings',
  ARCHIVED_GROUP_LISTS: 'archived_group_lists',
  TAB_GROUP_SNAPSHOTS: 'tab_group_snapshots',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export interface Shortcut {
  id: string;
  title: string;
  url: string;
  favicon: string;
  order: number;
}

export interface LLMTarget {
  id: string;
  name: string;
  url: string;
  icon: string;
  queryPattern: string | null;
  order: number;
  enabled: boolean;
  isDefault: boolean;
}

export interface PromptHistoryEntry {
  id: string;
  text: string;
  timestamp: number;
  sentTo: string[];
}

export interface Settings {
  theme: 'system' | 'dark' | 'light';
  sidebarCollapsed: boolean;
  shortcutsColumns: 4 | 6 | 8;
  workspaceSplit: number;
  promptHistoryLimit: number;
  showPromptHistory: boolean;
}

export type TabGroupColor = `${chrome.tabGroups.Color}`;

export interface SnapshotTab {
  title: string;
  url: string;
  favIconUrl?: string;
}

export interface ArchivedTab {
  id: string;
  title: string;
  url: string;
  favIconUrl?: string;
}

export type ArchivedGroupSource =
  | 'live_group'
  | 'manual_capture'
  | 'snapshot_migrated';

export interface ArchivedGroupList {
  id: string;
  title: string;
  color: TabGroupColor;
  createdAt: number;
  updatedAt: number;
  pinned: boolean;
  tags: string[];
  source: ArchivedGroupSource;
  tabs: ArchivedTab[];
}

export interface TabGroupSnapshot {
  id: string;
  title: string;
  color: TabGroupColor;
  tabs: SnapshotTab[];
  savedAt: number;
}

export interface LiveTabGroup {
  id: number;
  title: string;
  color: TabGroupColor;
  collapsed: boolean;
  windowId: number;
  tabs: LiveTab[];
}

export interface LiveTab {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
  active: boolean;
  pinned: boolean;
  groupId: number;
  index: number;
}

export type BackgroundMessage =
  | { type: 'TAB_GROUP_CREATED'; group: chrome.tabGroups.TabGroup }
  | { type: 'TAB_GROUP_REMOVED'; groupId: number }
  | { type: 'TAB_GROUP_UPDATED'; group: chrome.tabGroups.TabGroup }
  | { type: 'TAB_GROUP_MOVED'; group: chrome.tabGroups.TabGroup }
  | { type: 'TAB_UPDATED'; tabId: number }
  | { type: 'TAB_REMOVED'; tabId: number }
  | { type: 'TAB_MOVED'; tabId: number }
  | { type: 'TAB_CREATED'; tab: chrome.tabs.Tab }
  | { type: 'TAB_ATTACHED'; tabId: number }
  | { type: 'TAB_DETACHED'; tabId: number };

export type CommandType = 'shortcut' | 'tab_group' | 'tab' | 'action';

export interface CommandItem {
  id: string;
  type: CommandType;
  label: string;
  sublabel?: string;
  icon?: string;
  action: () => void | Promise<void>;
  keywords?: string[];
}

export interface StorageShape {
  [STORAGE_KEYS.SHORTCUTS]: Shortcut[];
  [STORAGE_KEYS.PROMPT_HISTORY]: PromptHistoryEntry[];
  [STORAGE_KEYS.LLM_TARGETS]: LLMTarget[];
  [STORAGE_KEYS.SETTINGS]: Settings;
  [STORAGE_KEYS.ARCHIVED_GROUP_LISTS]: ArchivedGroupList[];
  [STORAGE_KEYS.TAB_GROUP_SNAPSHOTS]: TabGroupSnapshot[];
}

export type StorageValue<K extends keyof StorageShape> = StorageShape[K];

import type {
  LLMTarget,
  Settings,
  StorageShape,
  TabGroupColor,
} from './types';
import { STORAGE_KEYS } from './types';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  sidebarCollapsed: false,
  shortcutsColumns: 6,
  workspaceSplit: 40,
  promptHistoryLimit: 100,
  showPromptHistory: true,
};

export const DEFAULT_LLM_TARGETS: LLMTarget[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    icon: '◎',
    queryPattern: '?q={prompt}',
    order: 0,
    enabled: true,
    isDefault: true,
  },
  {
    id: 'claude',
    name: 'Claude',
    url: 'https://claude.ai/new',
    icon: '◌',
    queryPattern: null,
    order: 1,
    enabled: true,
    isDefault: true,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com/',
    icon: '✦',
    queryPattern: null,
    order: 2,
    enabled: true,
    isDefault: true,
  },
];

export const GROUP_COLOR_ORDER: TabGroupColor[] = [
  'grey',
  'blue',
  'red',
  'yellow',
  'green',
  'pink',
  'purple',
  'cyan',
  'orange',
];

export const DEFAULT_STORAGE: StorageShape = {
  [STORAGE_KEYS.SHORTCUTS]: [],
  [STORAGE_KEYS.PROMPT_HISTORY]: [],
  [STORAGE_KEYS.LLM_TARGETS]: DEFAULT_LLM_TARGETS,
  [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
  [STORAGE_KEYS.ARCHIVED_GROUP_LISTS]: [],
  [STORAGE_KEYS.TAB_GROUP_SNAPSHOTS]: [],
};

export const KEYBOARD_SHORTCUTS = {
  OPEN_COMMAND_PALETTE: 'k',
  FOCUS_PROMPT: '/',
  SEND_ALL: 'Enter',
} as const;

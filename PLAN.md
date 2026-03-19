# Dreamer Tab — Chrome New Tab Extension

## Context

构建一个 Chrome New Tab 扩展，替换默认新标签页，集成标签组管理、URL 快捷入口、LLM Prompt Hub 和键盘快捷键操作。所有数据本地存储，UI 采用 macOS 原生毛玻璃风格。

**技术栈**: WXT + React + TypeScript + Vite + TailwindCSS v4

---

## Architecture

```
┌────────────────────────────────────────────────────────┐
│  background.ts (Service Worker)                        │
│  - 监听 chrome.tabGroups.* / chrome.tabs.* 事件        │
│  - 通过 chrome.runtime.sendMessage 转发到 newtab       │
│  - 无状态，纯事件中继                                    │
└──────────────────┬─────────────────────────────────────┘
                   │ chrome.runtime.onMessage
                   ▼
┌────────────────────────────────────────────────────────┐
│  newtab/App.tsx (React SPA)                            │
│  ┌──────────┐  ┌────────────────────────────────┐     │
│  │ Sidebar   │  │ Main Area                      │     │
│  │ TabGroups │  │ ShortcutsGrid + PromptHub      │     │
│  └──────────┘  └────────────────────────────────┘     │
│  CommandPalette (overlay, Cmd+K)                       │
└──────────────────┬─────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────┐
│  chrome.storage.local                                  │
│  shortcuts | prompt_history | llm_targets | settings   │
└────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
dreamer-tab/
├── entrypoints/
│   ├── newtab/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   └── App.tsx
│   └── background.ts
├── assets/styles/globals.css        # TailwindCSS v4 @theme tokens
├── components/
│   ├── layout/       (Layout, Sidebar, MainArea)
│   ├── tab-groups/   (TabGroupList, TabGroupItem, TabItem, CreateGroupButton, GroupColorPicker, GroupContextMenu)
│   ├── shortcuts/    (ShortcutsGrid, ShortcutCard, AddShortcutCard, EditShortcutModal)
│   ├── prompt-hub/   (PromptHub, PromptInput, LLMTargetButton, LLMTargetList, EditLLMTargetModal, PromptHistory)
│   ├── command-palette/ (CommandPalette, CommandInput, CommandResults, CommandResultItem)
│   └── ui/           (Modal, Button, Input, Textarea, Toast, GlassCard, IconButton, EmptyState, Skeleton)
├── hooks/
│   ├── useChromeStorage.ts    # 通用 chrome.storage.local hook (带 onChanged 同步)
│   ├── useTabGroups.ts        # 实时标签组数据 (query + 事件驱动刷新)
│   ├── useShortcuts.ts        # 快捷方式 CRUD
│   ├── useLLMTargets.ts       # LLM 目标 CRUD
│   ├── usePromptHistory.ts    # 历史记录 CRUD (自动裁剪)
│   ├── useSettings.ts         # 设置读写
│   ├── useKeyboardShortcuts.ts # 全局键盘监听
│   ├── useCommandPalette.ts   # 命令面板状态 + 搜索聚合
│   ├── useTheme.ts            # Dark/Light/System 主题
│   └── useToast.ts            # Toast 通知
├── lib/
│   ├── types.ts               # 所有 TypeScript 接口
│   ├── constants.ts           # 默认值，LLM 预配置
│   ├── storage.ts             # chrome.storage 类型化帮助函数
│   ├── chrome-api.ts          # tabGroups/tabs API 封装
│   ├── favicon.ts             # Favicon URL + 降级
│   ├── llm.ts                 # LLM 分发逻辑 (URL param vs clipboard)
│   └── utils.ts               # cn(), debounce, nanoid
├── contexts/
│   ├── ToastContext.tsx
│   └── CommandPaletteContext.tsx
├── public/                    # icon-16/48/128.png
├── wxt.config.ts
├── postcss.config.mjs
└── package.json
```

---

## Storage Schema

| Key | Type | Description |
|-----|------|-------------|
| `shortcuts` | `Shortcut[]` | URL 快捷方式 (id, title, url, favicon, order) |
| `prompt_history` | `PromptHistoryEntry[]` | Prompt 历史 (id, text, timestamp, sentTo[]) |
| `llm_targets` | `LLMTarget[]` | LLM 目标配置 (id, name, url, icon, queryPattern, order, enabled) |
| `settings` | `Settings` | 主题、侧边栏状态、列数、历史上限 |
| `tab_group_snapshots` | `TabGroupSnapshot[]` | 标签组快照 (用于跨会话恢复) |

---

## Type Definitions

### `lib/types.ts`

```typescript
// ─── Storage Keys ───────────────────────────────────────
export const STORAGE_KEYS = {
  SHORTCUTS: 'shortcuts',
  PROMPT_HISTORY: 'prompt_history',
  LLM_TARGETS: 'llm_targets',
  SETTINGS: 'settings',
  TAB_GROUP_SNAPSHOTS: 'tab_group_snapshots',
} as const;

// ─── Shortcuts ──────────────────────────────────────────
export interface Shortcut {
  id: string;            // nanoid
  title: string;
  url: string;
  favicon: string;       // URL to favicon image
  order: number;         // sort index for drag-and-drop
}

// ─── LLM Targets ────────────────────────────────────────
export interface LLMTarget {
  id: string;
  name: string;          // e.g., "ChatGPT", "Claude"
  url: string;           // base URL
  icon: string;          // URL or emoji/icon identifier
  queryPattern: string | null;
  // null → open URL + copy prompt to clipboard
  // string → URL template, e.g. "?q={prompt}" appended to url
  order: number;
  enabled: boolean;
  isDefault: boolean;    // marks pre-configured targets (prevent deletion)
}

// ─── Prompt History ─────────────────────────────────────
export interface PromptHistoryEntry {
  id: string;
  text: string;
  timestamp: number;     // Date.now()
  sentTo: string[];      // LLM target IDs that received this prompt
}

// ─── Settings ───────────────────────────────────────────
export interface Settings {
  theme: 'system' | 'dark' | 'light';
  sidebarCollapsed: boolean;
  shortcutsColumns: number;       // 4 | 6 | 8
  promptHistoryLimit: number;     // max entries (default 100)
  showPromptHistory: boolean;
}

// ─── Tab Group Snapshots ────────────────────────────────
export interface TabGroupSnapshot {
  id: string;
  title: string;
  color: chrome.tabGroups.ColorEnum;
  tabs: SnapshotTab[];
  savedAt: number;
}

export interface SnapshotTab {
  title: string;
  url: string;
  favIconUrl?: string;
}

// ─── Live Tab Group (NOT persisted — from Chrome API) ───
export interface LiveTabGroup {
  id: number;            // chrome-assigned, session-scoped
  title: string;
  color: chrome.tabGroups.ColorEnum;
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

// ─── Background → Newtab Messages ──────────────────────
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

// ─── Command Palette ────────────────────────────────────
export type CommandType = 'shortcut' | 'tab_group' | 'tab' | 'action';

export interface CommandItem {
  id: string;
  type: CommandType;
  label: string;
  sublabel?: string;
  icon?: string;
  action: () => void;
  keywords?: string[];
}
```

---

## Key Dependencies

```jsonc
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@dnd-kit/core": "^6.3.0",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.0",
    "nanoid": "^5.0.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "wxt": "^0.20.0",
    "@wxt-dev/module-react": "^1.0.0",
    "typescript": "^5.7.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/chrome": "^0.0.300",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0"
  }
}
```

| Package | Purpose |
|---------|---------|
| `@dnd-kit/*` | 拖拽排序 (快捷方式网格) |
| `nanoid` | 生成唯一 ID |
| `clsx` + `tailwind-merge` | 条件 class 组合 |
| `@wxt-dev/module-react` | WXT React 集成模块 |
| `@tailwindcss/vite` | TailwindCSS v4 Vite 插件 |

---

## Configuration

### `wxt.config.ts`

```typescript
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Dreamer Tab',
    description: 'A beautiful new tab with tab groups, shortcuts, and LLM integration',
    version: '1.0.0',
    permissions: ['tabs', 'tabGroups', 'storage'],
  },
});
```

### `assets/styles/globals.css` (TailwindCSS v4)

```css
@import "tailwindcss";

@theme {
  --font-family-system: -apple-system, BlinkMacSystemFont, "Segoe UI",
    system-ui, Roboto, "Helvetica Neue", Arial, sans-serif;

  /* Glass tokens */
  --color-glass-bg: oklch(1 0 0 / 0.6);
  --color-glass-bg-dark: oklch(0.2 0 0 / 0.6);
  --color-glass-border: oklch(1 0 0 / 0.2);
  --color-glass-border-dark: oklch(1 0 0 / 0.1);
  --shadow-glass: 0 8px 32px oklch(0 0 0 / 0.1);
  --shadow-glass-dark: 0 8px 32px oklch(0 0 0 / 0.3);

  /* Spring animation */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;

  /* Chrome tab group colors */
  --color-group-grey: #5f6368;
  --color-group-blue: #1a73e8;
  --color-group-red: #d93025;
  --color-group-yellow: #f9ab00;
  --color-group-green: #188038;
  --color-group-pink: #d01884;
  --color-group-purple: #a142f4;
  --color-group-cyan: #007b83;
  --color-group-orange: #e8710a;
}

html { font-family: var(--font-family-system); }
body { @apply bg-gradient-to-br from-slate-100 to-slate-200 min-h-screen; }
.dark body { @apply from-slate-900 to-slate-950; }

.glass {
  background: var(--color-glass-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--color-glass-border);
  box-shadow: var(--shadow-glass);
}
.dark .glass {
  background: var(--color-glass-bg-dark);
  border-color: var(--color-glass-border-dark);
  box-shadow: var(--shadow-glass-dark);
}
```

---

## LLM Dispatch Strategy

| LLM | Method | URL Pattern |
|-----|--------|-------------|
| ChatGPT | URL 参数 | `https://chatgpt.com/?q={encoded_prompt}` |
| Claude | 剪贴板 + 打开页面 | `https://claude.ai/new` + 复制到剪贴板 |
| Gemini | 剪贴板 + 打开页面 | `https://gemini.google.com/` + 复制到剪贴板 |
| 自定义 | 用户配置 | queryPattern 为 null 则走剪贴板，否则走 URL 拼接 |

### `lib/llm.ts` 核心逻辑

```typescript
export async function dispatchToTarget(target: LLMTarget, prompt: string) {
  if (target.queryPattern) {
    const encoded = encodeURIComponent(prompt);
    const url = target.url + target.queryPattern.replace('{prompt}', encoded);
    await chrome.tabs.create({ url });
    return { method: 'url_param' as const };
  } else {
    await navigator.clipboard.writeText(prompt);
    await chrome.tabs.create({ url: target.url });
    return { method: 'clipboard' as const };
  }
}

export async function dispatchToAll(
  targets: LLMTarget[],
  prompt: string,
  toast: (msg: string) => void
) {
  const enabled = targets.filter(t => t.enabled);
  let clipboardUsed = false;
  for (const target of enabled) {
    const r = await dispatchToTarget(target, prompt);
    if (r.method === 'clipboard') clipboardUsed = true;
  }
  if (clipboardUsed) {
    toast('Prompt copied to clipboard for LLMs without URL parameter support');
  }
}
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + K` | 打开命令面板 |
| `Cmd/Ctrl + /` | 聚焦 Prompt 输入框 |
| `Cmd/Ctrl + 1-9` | 切换到第 N 个标签组 |
| `Cmd/Ctrl + Enter` | 在 Prompt 输入框中发送到所有 LLM |
| `Esc` | 关闭面板/模态框 |
| `↑↓ + Enter` | 列表导航与执行 |

---

## Background Script Design

### `entrypoints/background.ts`

```typescript
export default defineBackground(() => {
  function relay(message: BackgroundMessage) {
    chrome.runtime.sendMessage(message).catch(() => {
      // No receivers (newtab isn't open). Safe to ignore.
    });
  }

  // Tab Group events
  chrome.tabGroups.onCreated.addListener((g) => relay({ type: 'TAB_GROUP_CREATED', group: g }));
  chrome.tabGroups.onRemoved.addListener((g) => relay({ type: 'TAB_GROUP_REMOVED', groupId: g.id }));
  chrome.tabGroups.onUpdated.addListener((g) => relay({ type: 'TAB_GROUP_UPDATED', group: g }));
  chrome.tabGroups.onMoved.addListener((g)  => relay({ type: 'TAB_GROUP_MOVED', group: g }));

  // Tab events
  chrome.tabs.onCreated.addListener((tab)    => relay({ type: 'TAB_CREATED', tab }));
  chrome.tabs.onRemoved.addListener((tabId)  => relay({ type: 'TAB_REMOVED', tabId }));
  chrome.tabs.onUpdated.addListener((tabId)  => relay({ type: 'TAB_UPDATED', tabId }));
  chrome.tabs.onMoved.addListener((tabId)    => relay({ type: 'TAB_MOVED', tabId }));
  chrome.tabs.onAttached.addListener((tabId) => relay({ type: 'TAB_ATTACHED', tabId }));
  chrome.tabs.onDetached.addListener((tabId) => relay({ type: 'TAB_DETACHED', tabId }));
});
```

**原则**: 无状态，无逻辑，纯事件中继。

---

## Hook Design

### `useChromeStorage<T>(key, defaultValue)` — 核心 Hook

```
Signature: [value, setValue, { loading, error }]

On mount:     chrome.storage.local.get(key) → setState
Listener:     chrome.storage.onChanged → update if key matches
Setter:       Optimistic React update → chrome.storage.local.set()
Cleanup:      Remove onChanged listener
```

### `useTabGroups()` — 实时标签组数据

```
Returns: {
  groups: LiveTabGroup[]        — sorted by position
  ungroupedTabs: LiveTab[]      — tabs with groupId === TAB_GROUP_ID_NONE
  loading: boolean
  createGroup(title, color, tabIds?)
  renameGroup(groupId, title)
  recolorGroup(groupId, color)
  collapseGroup(groupId, collapsed)
  deleteGroup(groupId)
  moveGroup(groupId, position)
  saveSnapshot(groupId)
  restoreSnapshot(snapshotId)
  switchToGroup(groupId)
}

策略: 任何事件 → 100ms 防抖全量 re-query
原因: Tab 事件到达顺序不确定，~50 tabs 查询 <5ms，消除状态不一致
```

### `useCommandPalette()` — 搜索聚合

```
数据源:
1. shortcuts → type: 'shortcut'
2. tab groups → type: 'tab_group'
3. individual tabs → type: 'tab'
4. static actions → type: 'action' (New Group, Add Shortcut, Toggle Theme)

过滤: case-insensitive includes() on label + sublabel + keywords
```

---

## Component Tree

```
App.tsx
├── ThemeProvider
├── ToastProvider
├── CommandPaletteProvider
│
├── Layout.tsx                          [grid: auto 1fr]
│   ├── Sidebar.tsx                     [280px, collapsible]
│   │   ├── <header> Logo + title
│   │   ├── TabGroupList.tsx
│   │   │   ├── TabGroupItem.tsx ×N
│   │   │   │   ├── GroupColorPicker.tsx
│   │   │   │   ├── <h3> title (双击内联编辑)
│   │   │   │   ├── 折叠切换 (chevron)
│   │   │   │   ├── TabItem.tsx ×N
│   │   │   │   └── GroupContextMenu.tsx (右键)
│   │   │   └── "Other Tabs" (未分组)
│   │   ├── CreateGroupButton.tsx
│   │   └── <footer> Collapse toggle
│   │
│   └── MainArea.tsx
│       ├── ShortcutsGrid.tsx           [DndContext + SortableContext]
│       │   ├── ShortcutCard.tsx ×N
│       │   └── AddShortcutCard.tsx
│       │
│       └── PromptHub.tsx
│           ├── PromptInput.tsx
│           ├── LLMTargetList.tsx
│           │   ├── LLMTargetButton.tsx ×N
│           │   ├── "Send to All" button
│           │   └── "Manage Targets" button
│           └── PromptHistory.tsx
│
├── CommandPalette.tsx                  [portal overlay, 640px]
│   ├── CommandInput.tsx
│   └── CommandResults.tsx
│       ├── Section: "Shortcuts"
│       ├── Section: "Tab Groups"
│       ├── Section: "Tabs"
│       └── Section: "Actions"
│
├── EditShortcutModal.tsx
├── EditLLMTargetModal.tsx
└── ToastContainer.tsx
```

---

## Implementation Phases

### Phase 0: 项目脚手架与基础设施
**目标**: 可安装的扩展，渲染毛玻璃风格空壳

1. `pnpm create wxt` (React + TypeScript 模板)
2. 安装所有依赖
3. 配置 TailwindCSS v4 (`@tailwindcss/vite` + `globals.css` @theme tokens)
4. 创建 `entrypoints/newtab/` (index.html, main.tsx, App.tsx)
5. 创建空 `entrypoints/background.ts`
6. 定义所有 TypeScript 类型 (`lib/types.ts`) 和常量 (`lib/constants.ts`)
7. 实现工具函数 (`lib/utils.ts`: cn, debounce)
8. 实现 `useChromeStorage` hook + `lib/storage.ts`
9. 实现 `useTheme` hook (dark/light/system)
10. 构建 `Layout.tsx` 骨架 (侧边栏 + 主区域，两列 grid)
11. 构建基础 UI 组件 (GlassCard, Button, Input, Modal, Textarea)
12. 设置 Toast 通知系统

**验证**: 扩展安装后新标签页显示毛玻璃双栏布局，支持暗色模式切换

---

### Phase 1: 标签组管理
**目标**: 侧边栏完整的标签组 CRUD + 实时同步

1. 实现 `lib/chrome-api.ts` — tabGroups/tabs API 封装
2. 实现 `background.ts` 事件中继
3. 实现 `useTabGroups` hook (全量查询 + 100ms 防抖事件刷新)
4. 构建 TabGroupList / TabGroupItem / TabItem 组件
5. 标签组 折叠/展开、创建、重命名(双击内联编辑)、变色、删除
6. Tab 点击激活 (`chrome.tabs.update({ active: true })`)
7. 实时同步验证 (background 事件 → sidebar 更新)
8. 侧边栏收起/展开 (动画过渡)
9. 未分组 Tabs 区域 ("Other Tabs")

**验证**: Chrome 标签栏操作 ↔ sidebar 双向同步

---

### Phase 2: URL 快捷方式
**目标**: 快捷方式网格 + 完整 CRUD + 拖拽排序

1. 实现 favicon 获取 (`lib/favicon.ts`)
2. 实现 `useShortcuts` hook
3. 构建 ShortcutsGrid (@dnd-kit DndContext + SortableContext)
4. 构建 ShortcutCard (favicon, 标题, hover 编辑/删除)
5. 构建 AddShortcutCard ("+" 占位卡)
6. 构建 EditShortcutModal (标题、URL 输入，实时 favicon 预览)
7. 拖拽排序 → 持久化新顺序
8. 空状态 + hover 动画

**验证**: 添加 → 拖拽排序 → 关闭重开 → 顺序保持

---

### Phase 3: Prompt Hub
**目标**: Prompt 输入 + LLM 分发 + 历史记录

1. 实现 `lib/llm.ts` — dispatch 逻辑
2. 实现 `useLLMTargets` / `usePromptHistory` hooks
3. 构建 PromptInput (自动调高 textarea)
4. 构建 LLMTargetButton / LLMTargetList
5. Dispatch: ChatGPT → URL 参数；Claude/Gemini → 剪贴板 + toast
6. 构建 PromptHistory (可折叠列表, 点击重填)
7. 构建 EditLLMTargetModal (自定义 LLM 配置)
8. `Cmd+Enter` → 发送到所有已启用 LLM

**验证**: 各 LLM 分别发送 → Send All → 历史记录 → 自定义 LLM 添加

---

### Phase 4: 键盘快捷键 & 命令面板
**目标**: Raycast/Spotlight 风格命令面板
**依赖**: Phase 1 + 2 + 3

1. 实现 `useKeyboardShortcuts` (全局 keydown, Cmd/Ctrl 标准化)
2. 实现 `useCommandPalette` (状态 + 搜索聚合)
3. 构建 CommandPalette overlay (portal, backdrop blur)
4. 构建 CommandInput + CommandResults
5. 接线: Cmd+K, Cmd+/, Cmd+1-9, Esc
6. 箭头导航 + Enter 执行
7. 开关动画

**验证**: Cmd+K → 搜索 → 箭头 + Enter 全链路

---

### Phase 5: 打磨与边界情况
**目标**: 生产级 UX

1. Spring 动画
2. 加载骨架屏
3. ErrorBoundary
4. 空状态设计
5. 标签组快照 保存/恢复
6. 存储容量监控
7. 响应式布局
8. 键盘焦点指示器
9. Favicon 降级

---

## Phase Dependency Graph

```
Phase 0 ─── 基础设施
  │
  ├──► Phase 1 (标签组)     ┐
  ├──► Phase 2 (快捷方式)   ├──► Phase 4 (键盘 & 命令面板)
  ├──► Phase 3 (Prompt Hub) ┘
  │
  └──────────────────────────────► Phase 5 (打磨)
```

Phase 1/2/3 相互独立，可并行开发。

---

## Key Technical Decisions

### Tab Group IDs 是 Session-Scoped
Chrome 分配的 group ID 在浏览器重启后会变。因此:
- 实时操作使用 `chrome.tabGroups.query()` 返回的当前 ID
- `Cmd+1-9` 按位置排序映射
- 快照保存 `{title, color, tabs[{url}]}`，恢复时重新创建

### 100ms 防抖全量 Re-query
Tab 事件在批量操作时会快速连续触发。100ms 防抖 + 全量 re-query (~50 tabs <5ms) 比增量更新可靠。

### 剪贴板 Edge Case
"Send All" 时多个目标使用剪贴板，只有最后一次 `writeText` 生效。因为 prompt 相同，一条 toast 即可。

---

## Verification Checklist

- [ ] 扩展加载到 `chrome://extensions` → 新标签页渲染正常
- [ ] 标签组 创建/重命名/变色/折叠/删除 → Chrome ↔ Sidebar 双向同步
- [ ] 快捷方式 添加/编辑/删除/拖拽排序 → 关闭重开持久化
- [ ] Prompt 分别发送到各 LLM → Send All → 历史记录 → 自定义 LLM
- [ ] Cmd+K → 搜索 → 箭头 + Enter → Cmd+/ → Cmd+2 → Esc 全链路
- [ ] 暗色模式切换 → 毛玻璃效果正确
- [ ] 完全关闭 Chrome → 重开 → 数据完整
- [ ] 两个新标签页并排 → 一个添加快捷方式 → 另一个自动出现

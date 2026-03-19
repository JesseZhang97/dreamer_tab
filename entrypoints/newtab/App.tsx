import { useMemo } from 'react';

import { CommandPalette } from '@/components/command-palette/CommandPalette';
import { Layout } from '@/components/layout/Layout';
import { MainArea } from '@/components/layout/MainArea';
import { ShortcutsGrid } from '@/components/shortcuts/ShortcutsGrid';
import { GroupsPanel } from '@/components/tab-groups/GroupsPanel';
import { CommandPaletteProvider, useCommandPaletteContext } from '@/contexts/CommandPaletteContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { useArchivedGroups } from '@/hooks/useArchivedGroups';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useSettings } from '@/hooks/useSettings';
import { useShortcuts } from '@/hooks/useShortcuts';
import { useTabGroups } from '@/hooks/useTabGroups';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import type { CommandItem } from '@/lib/types';

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2 rounded-full bg-white/55 p-1 dark:bg-white/7">
      {(['system', 'light', 'dark'] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={`rounded-full px-3 py-2 text-xs font-medium transition ${
            theme === option
              ? 'bg-[color:var(--color-accent)] text-slate-950'
              : 'text-[color:var(--color-ink-soft)] dark:text-white/60'
          }`}
          onClick={() => void setTheme(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function AppShell() {
  const { settings, updateSettings } = useSettings();
  const themeController = useTheme();
  const tabGroups = useTabGroups();
  const archivedGroups = useArchivedGroups();
  const shortcuts = useShortcuts();
  const palette = useCommandPaletteContext();
  const { pushToast } = useToast();

  const commandSources = useMemo<{
    shortcuts: CommandItem[];
    tabGroups: CommandItem[];
    tabs: CommandItem[];
    actions: CommandItem[];
  }>(
    () => ({
      shortcuts: shortcuts.shortcuts.map((shortcut) => ({
        id: `shortcut-${shortcut.id}`,
        type: 'shortcut',
        label: shortcut.title,
        sublabel: shortcut.url,
        keywords: [shortcut.url],
        action: () => shortcuts.openShortcut(shortcut),
      })),
      tabGroups: archivedGroups.archivedGroups.map((group) => ({
        id: `archived-group-${group.id}`,
        type: 'tab_group',
        label: group.title,
        sublabel: `${group.tabs.length} tabs · ${group.pinned ? 'Pinned' : 'Archive'}`,
        keywords: [group.color, ...group.tags],
        action: () => archivedGroups.restoreArchivedGroup(group.id),
      })),
      tabs: [...tabGroups.groups.flatMap((group) => group.tabs), ...tabGroups.ungroupedTabs].map((tab) => ({
        id: `tab-${tab.id}`,
        type: 'tab',
        label: tab.title,
        sublabel: tab.url,
        keywords: [tab.url],
        action: () => tabGroups.activateTab(tab.id),
      })),
      actions: [
        {
          id: 'action-add-shortcut',
          type: 'action',
          label: 'Add Shortcut',
          keywords: ['shortcut', 'new'],
          action: () => {
            window.dispatchEvent(new Event('dreamer:add-shortcut'));
          },
        },
        {
          id: 'action-archive-current-group',
          type: 'action',
          label: 'Archive Current Group',
          keywords: ['group', 'archive', 'current'],
          action: async () => {
            await archivedGroups.archiveCurrentGroup();
            pushToast({ title: 'Current group archived' });
          },
        },
        {
          id: 'action-archive-ungrouped-tabs',
          type: 'action',
          label: 'Archive Ungrouped Tabs',
          keywords: ['archive', 'ungrouped', 'tabs'],
          action: async () => {
            await archivedGroups.archiveUngroupedTabs();
            pushToast({ title: 'Ungrouped tabs archived' });
          },
        },
        {
          id: 'action-toggle-theme',
          type: 'action',
          label: `Switch to ${
            themeController.theme === 'dark'
              ? 'light'
              : themeController.theme === 'light'
                ? 'system'
                : 'dark'
          } theme`,
          keywords: ['theme', 'appearance'],
          action: () =>
            themeController.setTheme(
              themeController.theme === 'dark'
                ? 'light'
                : themeController.theme === 'light'
                  ? 'system'
                  : 'dark',
            ),
        },
      ],
    }),
    [archivedGroups, pushToast, shortcuts, tabGroups, themeController],
  );

  useKeyboardShortcuts({
    commandPaletteOpen: palette.open,
    onOpenPalette: palette.openPalette,
    onClosePalette: palette.closePalette,
    onSwitchToGroupIndex: (index) => {
      const group = tabGroups.groups[index];
      if (!group) return;
      void tabGroups.switchToGroup(group.id);
    },
  });

  return (
    <Layout
      workspace={
        <MainArea
          shortcuts={<ShortcutsGrid />}
          groups={
            <GroupsPanel
              archivedGroups={archivedGroups.archivedGroups}
              liveGroups={tabGroups.groups}
              ungroupedTabs={tabGroups.ungroupedTabs}
              loading={archivedGroups.loading || tabGroups.loading}
              error={archivedGroups.error ?? tabGroups.error}
              onArchiveCurrentGroup={() => {
                void archivedGroups.archiveCurrentGroup().then(
                  () => {
                    pushToast({ title: 'Current group archived' });
                  },
                  (error) => {
                    pushToast({
                      title: 'Archive failed',
                      description: error instanceof Error ? error.message : 'Unknown error',
                      tone: 'danger',
                    });
                  },
                );
              }}
              onArchiveLiveGroup={(groupId) => {
                void archivedGroups.archiveLiveGroup(groupId).then(
                  () => {
                    pushToast({ title: 'Live group archived' });
                  },
                  (error) => {
                    pushToast({
                      title: 'Archive failed',
                      description: error instanceof Error ? error.message : 'Unknown error',
                      tone: 'danger',
                    });
                  },
                );
              }}
              onArchiveUngroupedTabs={() => {
                void archivedGroups.archiveUngroupedTabs().then(
                  () => {
                    pushToast({ title: 'Ungrouped tabs archived' });
                  },
                  (error) => {
                    pushToast({
                      title: 'Archive failed',
                      description: error instanceof Error ? error.message : 'Unknown error',
                      tone: 'danger',
                    });
                  },
                );
              }}
              onRestoreArchivedGroup={(groupId, options) => {
                void archivedGroups.restoreArchivedGroup(groupId, options).then(
                  () => {
                    pushToast({ title: options?.newWindow ? 'Group restored in new window' : 'Group restored' });
                  },
                  (error) => {
                    pushToast({
                      title: 'Restore failed',
                      description: error instanceof Error ? error.message : 'Unknown error',
                      tone: 'danger',
                    });
                  },
                );
              }}
              onOpenArchivedTab={(url) => {
                void archivedGroups.openArchivedTab(url).catch((error) => {
                  pushToast({
                    title: 'Open failed',
                    description: error instanceof Error ? error.message : 'Unknown error',
                    tone: 'danger',
                  });
                });
              }}
              onRenameArchivedGroup={(groupId, title) => {
                void archivedGroups.renameArchivedGroup(groupId, title);
              }}
              onPinArchivedGroup={(groupId, pinned) => {
                void archivedGroups.pinArchivedGroup(groupId, pinned);
              }}
              onTagArchivedGroup={(groupId, tags) => {
                void archivedGroups.tagArchivedGroup(groupId, tags);
              }}
              onRemoveArchivedGroup={(groupId) => {
                void archivedGroups.removeArchivedGroup(groupId);
                pushToast({ title: 'Archived group removed' });
              }}
              onSwitchToLiveGroup={(groupId) => {
                void tabGroups.switchToGroup(groupId);
              }}
            />
          }
          splitRatio={settings?.workspaceSplit ?? 40}
          toolbar={<ThemeToggle />}
          onSplitRatioChange={(ratio) => {
            void updateSettings({ workspaceSplit: ratio });
          }}
        />
      }
      overlay={<CommandPalette sources={commandSources} />}
    />
  );
}

export function App() {
  return (
    <ToastProvider>
      <CommandPaletteProvider>
        <AppShell />
      </CommandPaletteProvider>
    </ToastProvider>
  );
}

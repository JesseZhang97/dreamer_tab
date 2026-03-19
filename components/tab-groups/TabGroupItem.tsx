import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { GroupColorPicker } from '@/components/tab-groups/GroupColorPicker';
import { GroupContextMenu } from '@/components/tab-groups/GroupContextMenu';
import { TabItem } from '@/components/tab-groups/TabItem';
import type { LiveTabGroup, TabGroupColor } from '@/lib/types';

interface TabGroupItemProps {
  group: LiveTabGroup;
  position: number;
  colorOptions: TabGroupColor[];
  onRename: (groupId: number, title: string) => void;
  onRecolor: (groupId: number, color: TabGroupColor) => void;
  onCollapse: (groupId: number, collapsed: boolean) => void;
  onDelete: (groupId: number) => void;
  onMove: (groupId: number, position: number) => void;
  onSaveSnapshot: (groupId: number) => void;
  onSwitchToGroup: (groupId: number) => void;
  onActivateTab: (tabId: number) => void;
}

export function TabGroupItem({
  group,
  position,
  colorOptions,
  onRename,
  onRecolor,
  onCollapse,
  onDelete,
  onMove,
  onSaveSnapshot,
  onSwitchToGroup,
  onActivateTab,
}: TabGroupItemProps) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(group.title);
  const isTop = position === 0;

  useEffect(() => {
    setDraftTitle(group.title);
  }, [group.title]);

  const submitRename = () => {
    const nextTitle = draftTitle.trim();
    if (!nextTitle || nextTitle === group.title) {
      setEditing(false);
      setDraftTitle(group.title);
      return;
    }

    onRename(group.id, nextTitle);
    setEditing(false);
  };

  return (
    <section className="space-y-3 rounded-[26px] border border-white/25 bg-white/40 p-4 dark:border-white/10 dark:bg-white/6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: `var(--color-group-${group.color})` }}
            />
            <span className="rounded-full border border-white/20 bg-white/35 px-2.5 py-1 text-[10px] uppercase tracking-[0.24em] text-[color:var(--color-ink-soft)] dark:border-white/10 dark:bg-white/6 dark:text-white/45">
              Window {group.windowId}
            </span>
          </div>
          {editing ? (
            <Input
              value={draftTitle}
              autoFocus
              onChange={(event) => setDraftTitle(event.target.value)}
              onBlur={submitRename}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  submitRename();
                }
                if (event.key === 'Escape') {
                  setEditing(false);
                  setDraftTitle(group.title);
                }
              }}
            />
          ) : (
            <button
              type="button"
              className="block text-left"
              onDoubleClick={() => setEditing(true)}
            >
              <h3 className="font-[var(--font-family-display)] text-2xl font-semibold leading-tight">
                {group.title || 'Untitled Group'}
              </h3>
              <p className="mt-1 text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">
                {group.tabs.length} tab{group.tabs.length === 1 ? '' : 's'}
              </p>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:max-w-[40%] xl:justify-end">
          <Button variant="ghost" className="h-9 px-3 text-xs" onClick={() => onSwitchToGroup(group.id)}>
            Jump
          </Button>
          <Button
            variant="ghost"
            className="h-9 px-3 text-xs"
            onClick={() => onCollapse(group.id, !group.collapsed)}
          >
            {group.collapsed ? 'Expand' : 'Collapse'}
          </Button>
          <Button
            variant="ghost"
            className="h-9 px-3 text-xs"
            disabled={isTop}
            onClick={() => onMove(group.id, 0)}
          >
            Top
          </Button>
        </div>
      </div>

      <GroupColorPicker
        value={group.color}
        colors={colorOptions}
        onChange={(color) => onRecolor(group.id, color)}
      />

      <GroupContextMenu
        onSaveSnapshot={() => onSaveSnapshot(group.id)}
        onCollapseToggle={() => onCollapse(group.id, !group.collapsed)}
        onDelete={() => onDelete(group.id)}
        onSwitchToGroup={() => onSwitchToGroup(group.id)}
      />

      {!group.collapsed ? (
        group.tabs.length > 0 ? (
          <div className="space-y-2">
            {group.tabs.map((tab) => (
              <TabItem key={tab.id} tab={tab} onActivate={onActivateTab} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No tabs in this group"
            description="The live query is in sync, but the group currently has no tabs."
            className="bg-white/25 dark:bg-white/4"
          />
        )
      ) : null}
    </section>
  );
}

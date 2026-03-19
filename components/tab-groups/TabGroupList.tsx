import { EmptyState } from '@/components/ui/EmptyState';
import type { LiveTab, LiveTabGroup, TabGroupColor } from '@/lib/types';
import { TabGroupItem } from '@/components/tab-groups/TabGroupItem';
import { TabItem } from '@/components/tab-groups/TabItem';

interface TabGroupListProps {
  groups: LiveTabGroup[];
  ungroupedTabs: LiveTab[];
  colorOptions: TabGroupColor[];
  onRenameGroup: (groupId: number, title: string) => void;
  onRecolorGroup: (groupId: number, color: TabGroupColor) => void;
  onCollapseGroup: (groupId: number, collapsed: boolean) => void;
  onDeleteGroup: (groupId: number) => void;
  onMoveGroup: (groupId: number, position: number) => void;
  onSaveSnapshot: (groupId: number) => void;
  onSwitchToGroup: (groupId: number) => void;
  onActivateTab: (tabId: number) => void;
}

export function TabGroupList({
  groups,
  ungroupedTabs,
  colorOptions,
  onRenameGroup,
  onRecolorGroup,
  onCollapseGroup,
  onDeleteGroup,
  onMoveGroup,
  onSaveSnapshot,
  onSwitchToGroup,
  onActivateTab,
}: TabGroupListProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-[26px] border border-white/25 bg-white/40 p-4 dark:border-white/10 dark:bg-white/6">
        <div className="mb-3">
          <h3 className="font-[var(--font-family-display)] text-2xl font-semibold">Groups</h3>
          <p className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">
            Open tab groups across the current Chrome profile.
          </p>
        </div>

        <div className="space-y-4">
          {groups.length > 0 ? (
            groups.map((group, index) => (
              <TabGroupItem
                key={group.id}
                group={group}
                position={index}
                colorOptions={colorOptions}
                onRename={onRenameGroup}
                onRecolor={onRecolorGroup}
                onCollapse={onCollapseGroup}
                onDelete={onDeleteGroup}
                onMove={onMoveGroup}
                onSaveSnapshot={onSaveSnapshot}
                onSwitchToGroup={onSwitchToGroup}
                onActivateTab={onActivateTab}
              />
            ))
          ) : (
            <EmptyState
              title="No groups yet"
              description="Open tab groups from this Chrome profile will appear here."
              icon="◐"
              className="bg-white/25 dark:bg-white/4"
            />
          )}
        </div>
      </section>

      <section className="rounded-[26px] border border-white/25 bg-white/40 p-4 dark:border-white/10 dark:bg-white/6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-[var(--font-family-display)] text-2xl font-semibold">Other Tabs</h3>
            <p className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">
              Ungrouped tabs in the current window.
            </p>
          </div>
        </div>

        {ungroupedTabs.length > 0 ? (
          <div className="space-y-2">
            {ungroupedTabs.map((tab) => (
              <TabItem key={tab.id} tab={tab} onActivate={onActivateTab} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No ungrouped tabs"
            description="Everything in the current query is already grouped."
            className="bg-white/25 dark:bg-white/4"
          />
        )}
      </section>
    </div>
  );
}

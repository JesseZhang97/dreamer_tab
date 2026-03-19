import { Button } from '@/components/ui/Button';
import type { LiveTab, LiveTabGroup, TabGroupColor, TabGroupSnapshot } from '@/lib/types';
import { CreateGroupButton } from '@/components/tab-groups/CreateGroupButton';
import { TabGroupList } from '@/components/tab-groups/TabGroupList';
import { TabGroupSnapshots } from '@/components/tab-groups/TabGroupSnapshots';

interface TabGroupsPanelProps {
  groups: LiveTabGroup[];
  ungroupedTabs: LiveTab[];
  snapshots: TabGroupSnapshot[];
  colorOptions: TabGroupColor[];
  loading: boolean;
  error: string | null;
  onCreateGroup: () => void;
  onRenameGroup: (groupId: number, title: string) => void;
  onRecolorGroup: (groupId: number, color: TabGroupColor) => void;
  onCollapseGroup: (groupId: number, collapsed: boolean) => void;
  onDeleteGroup: (groupId: number) => void;
  onMoveGroup: (groupId: number, position: number) => void;
  onSaveSnapshot: (groupId: number) => void;
  onRestoreSnapshot: (snapshotId: string) => void;
  onSwitchToGroup: (groupId: number) => void;
  onActivateTab: (tabId: number) => void;
}

export function TabGroupsPanel({
  groups,
  ungroupedTabs,
  snapshots,
  colorOptions,
  loading,
  error,
  onCreateGroup,
  onRenameGroup,
  onRecolorGroup,
  onCollapseGroup,
  onDeleteGroup,
  onMoveGroup,
  onSaveSnapshot,
  onRestoreSnapshot,
  onSwitchToGroup,
  onActivateTab,
}: TabGroupsPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <CreateGroupButton onCreate={onCreateGroup} />
        <Button
          variant="secondary"
          className="shrink-0"
          disabled={snapshots.length === 0}
          onClick={() => {
            if (snapshots.length === 0) return;
            onRestoreSnapshot(snapshots[0].id);
          }}
        >
          Restore Latest
        </Button>
      </div>

      {error ? (
        <div className="rounded-[24px] border border-[color:var(--color-danger)]/25 bg-[color:var(--color-danger)]/8 px-4 py-3 text-sm text-[color:var(--color-danger)]">
          {error}
        </div>
      ) : null}

      <TabGroupList
        groups={groups}
        ungroupedTabs={ungroupedTabs}
        colorOptions={colorOptions}
        onRenameGroup={onRenameGroup}
        onRecolorGroup={onRecolorGroup}
        onCollapseGroup={onCollapseGroup}
        onDeleteGroup={onDeleteGroup}
        onMoveGroup={onMoveGroup}
        onSaveSnapshot={onSaveSnapshot}
        onSwitchToGroup={onSwitchToGroup}
        onActivateTab={onActivateTab}
      />

      <TabGroupSnapshots snapshots={snapshots} onRestore={onRestoreSnapshot} />

      {loading ? <div className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">Refreshing…</div> : null}
    </div>
  );
}

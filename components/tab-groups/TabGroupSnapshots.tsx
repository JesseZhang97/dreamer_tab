import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatRelativeTime } from '@/lib/utils';
import type { TabGroupSnapshot } from '@/lib/types';

interface TabGroupSnapshotsProps {
  snapshots: TabGroupSnapshot[];
  onRestore: (snapshotId: string) => void;
}

export function TabGroupSnapshots({ snapshots, onRestore }: TabGroupSnapshotsProps) {
  return (
    <section className="glass-subtle rounded-[26px] p-4">
      <div className="mb-3">
        <h3 className="font-[var(--font-family-display)] text-2xl font-semibold tracking-[-0.03em]">Snapshots</h3>
        <p className="text-sm text-[color:var(--color-ink-soft)]">
          Saved group layouts stay local to this browser.
        </p>
      </div>

      {snapshots.length > 0 ? (
        <div className="space-y-2">
          {snapshots.map((snapshot) => (
            <div
              key={snapshot.id}
              className="glass-row flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{snapshot.title || 'Untitled Snapshot'}</div>
                <div className="text-xs text-[color:var(--color-ink-soft)]">
                  {snapshot.tabs.length} tab{snapshot.tabs.length === 1 ? '' : 's'} ·{' '}
                  {formatRelativeTime(snapshot.savedAt)}
                </div>
              </div>
              <Button variant="secondary" className="h-9 px-3 text-xs" onClick={() => onRestore(snapshot.id)}>
                Restore
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No snapshots yet"
          description="Use the group actions to capture a layout snapshot."
          className="bg-white/18"
        />
      )}
    </section>
  );
}

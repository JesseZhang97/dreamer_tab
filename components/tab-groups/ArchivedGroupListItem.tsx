import { useEffect, useState } from 'react';

import { ArchivedTabRow } from '@/components/tab-groups/ArchivedTabRow';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { ArchivedGroupList } from '@/lib/types';

interface ArchivedGroupListItemProps {
  archivedGroup: ArchivedGroupList;
  onRestore: (listId: string, options?: { newWindow?: boolean }) => void;
  onOpenTab: (url: string) => void;
  onRename: (listId: string, title: string) => void;
  onPin: (listId: string, pinned: boolean) => void;
  onEditTags: (archivedGroup: ArchivedGroupList) => void;
  onRemove: (listId: string) => void;
}

const SOURCE_LABELS: Record<ArchivedGroupList['source'], string> = {
  live_group: 'Live',
  manual_capture: 'Capture',
  snapshot_migrated: 'Migrated',
};

export function ArchivedGroupListItem({
  archivedGroup,
  onRestore,
  onOpenTab,
  onRename,
  onPin,
  onEditTags,
  onRemove,
}: ArchivedGroupListItemProps) {
  const [expanded, setExpanded] = useState(archivedGroup.pinned);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(archivedGroup.title);

  useEffect(() => {
    setDraftTitle(archivedGroup.title);
  }, [archivedGroup.title]);

  const submitRename = () => {
    const nextTitle = draftTitle.trim();
    setEditing(false);

    if (!nextTitle || nextTitle === archivedGroup.title) {
      setDraftTitle(archivedGroup.title);
      return;
    }

    onRename(archivedGroup.id, nextTitle);
  };

  return (
    <section className="rounded-[26px] border border-white/20 bg-white/32 p-4 transition dark:border-white/10 dark:bg-white/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: `var(--color-group-${archivedGroup.color})` }}
            />
            <span className="rounded-full border border-white/20 bg-white/45 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-ink-soft)] dark:border-white/10 dark:bg-white/8 dark:text-white/45">
              {SOURCE_LABELS[archivedGroup.source]}
            </span>
            <span className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">
              {archivedGroup.tabs.length} tabs
            </span>
            <span className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">
              Updated {formatRelativeTime(archivedGroup.updatedAt)}
            </span>
          </div>

          {editing ? (
            <Input
              value={draftTitle}
              autoFocus
              className="h-11"
              onBlur={submitRename}
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  submitRename();
                }

                if (event.key === 'Escape') {
                  setEditing(false);
                  setDraftTitle(archivedGroup.title);
                }
              }}
            />
          ) : (
            <button type="button" className="block text-left" onDoubleClick={() => setEditing(true)}>
              <h3 className="truncate font-[var(--font-family-display)] text-2xl font-semibold leading-tight">
                {archivedGroup.title}
              </h3>
            </button>
          )}

          {archivedGroup.tags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {archivedGroup.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[color:var(--color-accent)]/12 px-2.5 py-1 text-[11px] font-medium text-[color:var(--color-accent-strong)] dark:bg-[color:var(--color-accent)]/18 dark:text-[color:var(--color-accent)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => setExpanded((current) => !current)}>
            {expanded ? 'Fold' : 'Open'}
          </Button>
          <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => onPin(archivedGroup.id, !archivedGroup.pinned)}>
            {archivedGroup.pinned ? 'Unpin' : 'Pin'}
          </Button>
          <Button variant="secondary" className="h-8 px-3 text-[11px]" onClick={() => onRestore(archivedGroup.id)}>
            Restore
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => onRestore(archivedGroup.id, { newWindow: true })}>
          New Window
        </Button>
        <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => onEditTags(archivedGroup)}>
          Tags
        </Button>
        <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => setEditing(true)}>
          Rename
        </Button>
        <Button variant="ghost" className="h-8 px-3 text-[11px] text-[color:var(--color-danger)]" onClick={() => onRemove(archivedGroup.id)}>
          Delete
        </Button>
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-200',
          expanded ? 'mt-4 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 border-t border-white/15 pt-4 dark:border-white/10">
            {archivedGroup.tabs.map((tab) => (
              <ArchivedTabRow key={tab.id} tab={tab} onOpen={onOpenTab} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

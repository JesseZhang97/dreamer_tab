import { useDeferredValue, useMemo, useState } from 'react';

import { ArchivedGroupListItem } from '@/components/tab-groups/ArchivedGroupListItem';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { ArchivedGroupList, LiveTab, LiveTabGroup } from '@/lib/types';

interface GroupsPanelProps {
  archivedGroups: ArchivedGroupList[];
  liveGroups: LiveTabGroup[];
  ungroupedTabs: LiveTab[];
  loading: boolean;
  error: string | null;
  onArchiveCurrentGroup: () => void;
  onArchiveLiveGroup: (groupId: number) => void;
  onArchiveUngroupedTabs: () => void;
  onRestoreArchivedGroup: (listId: string, options?: { newWindow?: boolean }) => void;
  onOpenArchivedTab: (url: string) => void;
  onRenameArchivedGroup: (listId: string, title: string) => void;
  onPinArchivedGroup: (listId: string, pinned: boolean) => void;
  onTagArchivedGroup: (listId: string, tags: string[]) => void;
  onRemoveArchivedGroup: (listId: string) => void;
  onSwitchToLiveGroup: (groupId: number) => void;
}

type FilterMode = 'all' | 'pinned';

export function GroupsPanel({
  archivedGroups,
  liveGroups,
  ungroupedTabs,
  loading,
  error,
  onArchiveCurrentGroup,
  onArchiveLiveGroup,
  onArchiveUngroupedTabs,
  onRestoreArchivedGroup,
  onOpenArchivedTab,
  onRenameArchivedGroup,
  onPinArchivedGroup,
  onTagArchivedGroup,
  onRemoveArchivedGroup,
  onSwitchToLiveGroup,
}: GroupsPanelProps) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [tagDraft, setTagDraft] = useState('');
  const [tagEditorGroup, setTagEditorGroup] = useState<ArchivedGroupList | null>(null);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const tags = useMemo(
    () =>
      [...new Set(archivedGroups.flatMap((group) => group.tags))]
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right)),
    [archivedGroups],
  );

  const filteredGroups = useMemo(() => {
    return archivedGroups.filter((group) => {
      if (filterMode === 'pinned' && !group.pinned) {
        return false;
      }

      if (activeTag && !group.tags.includes(activeTag)) {
        return false;
      }

      if (!deferredQuery) {
        return true;
      }

      const haystack = [
        group.title,
        group.source,
        ...group.tags,
        ...group.tabs.map((tab) => `${tab.title} ${tab.url}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(deferredQuery);
    });
  }, [activeTag, archivedGroups, deferredQuery, filterMode]);

  const openTagEditor = (group: ArchivedGroupList) => {
    setTagEditorGroup(group);
    setTagDraft(group.tags.join(', '));
  };

  const submitTags = () => {
    if (!tagEditorGroup) {
      return;
    }

    const tags = tagDraft
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);

    onTagArchivedGroup(tagEditorGroup.id, tags);
    setTagEditorGroup(null);
    setTagDraft('');
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-[36ch] text-sm leading-6 text-[color:var(--color-ink-soft)] dark:text-white/55">
            Archive live groups into a searchable stack, then restore any session when you need it.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="h-10 px-4 text-xs" onClick={onArchiveCurrentGroup}>
              Archive Current Group
            </Button>
            <Button
              variant="ghost"
              className="h-10 px-4 text-xs"
              disabled={ungroupedTabs.length === 0}
              onClick={onArchiveUngroupedTabs}
            >
              Archive Ungrouped
            </Button>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto]">
          <Input
            value={query}
            placeholder="Search archived groups, tabs, or tags…"
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="flex items-center gap-2">
            <Button
              variant={filterMode === 'all' ? 'primary' : 'ghost'}
              className="h-11 px-4 text-xs"
              onClick={() => setFilterMode('all')}
            >
              All
            </Button>
            <Button
              variant={filterMode === 'pinned' ? 'primary' : 'ghost'}
              className="h-11 px-4 text-xs"
              onClick={() => setFilterMode('pinned')}
            >
              Pinned
            </Button>
          </div>
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant={activeTag === null ? 'secondary' : 'ghost'}
              className="h-8 px-3 text-[11px]"
              onClick={() => setActiveTag(null)}
            >
              All Tags
            </Button>
            {tags.map((tag) => (
              <Button
                key={tag}
                variant={activeTag === tag ? 'secondary' : 'ghost'}
                className="h-8 px-3 text-[11px]"
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              >
                #{tag}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      <section className="rounded-[24px] border border-white/20 bg-white/25 p-3 dark:border-white/10 dark:bg-white/4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-[var(--font-family-display)] text-2xl font-semibold">Live Imports</h3>
            <p className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/50">
              Pull open groups into the archive without losing the live session.
            </p>
          </div>
          <span className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">
            {liveGroups.length} groups
          </span>
        </div>

        {liveGroups.length > 0 ? (
          <div className="space-y-2">
            {liveGroups.map((group) => (
              <div
                key={group.id}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/40 px-3 py-2 dark:border-white/10 dark:bg-white/5"
              >
                <span
                  className="inline-flex h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: `var(--color-group-${group.color})` }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {group.title || 'Untitled Group'}
                  </div>
                  <div className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">
                    Window {group.windowId} · {group.tabs.length} tabs
                  </div>
                </div>
                <Button variant="ghost" className="h-8 px-3 text-[11px]" onClick={() => onSwitchToLiveGroup(group.id)}>
                  Jump
                </Button>
                <Button variant="secondary" className="h-8 px-3 text-[11px]" onClick={() => onArchiveLiveGroup(group.id)}>
                  Archive
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No live groups"
            description="Create or reopen a Chrome tab group and it will appear here."
            className="bg-white/20 dark:bg-white/4"
          />
        )}
      </section>

      {error ? (
        <div className="rounded-[22px] border border-[color:var(--color-danger)]/25 bg-[color:var(--color-danger)]/8 px-4 py-3 text-sm text-[color:var(--color-danger)]">
          {error}
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {filteredGroups.length > 0 ? (
          <div className="space-y-3">
            {filteredGroups.map((group) => (
              <ArchivedGroupListItem
                key={group.id}
                archivedGroup={group}
                onRestore={onRestoreArchivedGroup}
                onOpenTab={onOpenArchivedTab}
                onRename={onRenameArchivedGroup}
                onPin={onPinArchivedGroup}
                onEditTags={openTagEditor}
                onRemove={onRemoveArchivedGroup}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={loading ? 'Loading groups…' : 'No archived groups yet'}
            description={
              loading
                ? 'Fetching live sources and migrated archives.'
                : 'Archive a live group or capture ungrouped tabs to start building your stack.'
            }
            icon="≣"
            className="bg-white/20 dark:bg-white/4"
          />
        )}
      </div>

      <Modal
        open={tagEditorGroup !== null}
        title="Edit Group Tags"
        description="Use commas to separate tags. Tags become quick filters in the Groups column."
        onClose={() => setTagEditorGroup(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setTagEditorGroup(null)}>
              Cancel
            </Button>
            <Button onClick={submitTags}>Save Tags</Button>
          </>
        }
      >
        <Input
          value={tagDraft}
          placeholder="research, reading, handoff"
          onChange={(event) => setTagDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              submitTags();
            }
          }}
        />
      </Modal>
    </div>
  );
}

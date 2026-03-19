import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useEffect, useMemo, useState } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { STORAGE_KEYS, type Shortcut } from '@/lib/types';
import { useChromeStorage } from '@/hooks/useChromeStorage';
import { useToast } from '@/hooks/useToast';
import { useShortcuts } from '@/hooks/useShortcuts';
import { AddShortcutCard } from './AddShortcutCard';
import { EditShortcutModal } from './EditShortcutModal';
import { ShortcutCard } from './ShortcutCard';

export function ShortcutsGrid() {
  const { shortcuts, loading, error, deleteShortcut, openShortcut, reorderShortcuts, saveShortcut } =
    useShortcuts();
  const [settings] = useChromeStorage(STORAGE_KEYS.SETTINGS);
  const { pushToast } = useToast();
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpenShortcutComposer = () => {
      setEditingShortcut(null);
      setOpen(true);
    };

    window.addEventListener('dreamer:add-shortcut', onOpenShortcutComposer as EventListener);
    return () =>
      window.removeEventListener('dreamer:add-shortcut', onOpenShortcutComposer as EventListener);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const gridClassName = useMemo(() => {
    switch (settings?.shortcutsColumns) {
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';
      case 8:
        return 'grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6 3xl:grid-cols-8';
      case 6:
      default:
        return 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-6';
    }
  }, [settings?.shortcutsColumns]);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    void reorderShortcuts(String(active.id), String(over.id));
  };

  return (
    <>
      {loading ? <div className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">Loading shortcuts...</div> : null}
      {error ? <EmptyState title="Shortcuts unavailable" description={error} icon="!" /> : null}
      {!loading && !error && shortcuts.length === 0 ? (
        <EmptyState
          title="Plant your first shortcut"
          description="Add a favorite URL here and keep it synced across every new-tab page."
          icon="↗"
          className="mb-4"
        />
      ) : null}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={shortcuts.map((shortcut) => shortcut.id)} strategy={rectSortingStrategy}>
          <div className={`grid gap-4 ${gridClassName}`}>
            {shortcuts.map((shortcut) => (
              <ShortcutCard
                key={shortcut.id}
                shortcut={shortcut}
                onOpen={(item) => {
                  void openShortcut(item);
                }}
                onEdit={(item) => {
                  setEditingShortcut(item);
                  setOpen(true);
                }}
                onDelete={(id) => {
                  void deleteShortcut(id);
                  pushToast({ title: 'Shortcut removed' });
                }}
              />
            ))}
            <AddShortcutCard
              onClick={() => {
                setEditingShortcut(null);
                setOpen(true);
              }}
            />
          </div>
        </SortableContext>
      </DndContext>

      <EditShortcutModal
        open={open}
        shortcut={editingShortcut}
        onClose={() => setOpen(false)}
        onSubmit={async (draft) => {
          await saveShortcut(draft);
          pushToast({
            title: editingShortcut ? 'Shortcut updated' : 'Shortcut added',
            description: draft.title || draft.url,
          });
        }}
      />
    </>
  );
}

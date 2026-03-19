import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { Button } from '@/components/ui/Button';
import type { Shortcut } from '@/lib/types';

interface ShortcutCardProps {
  shortcut: Shortcut;
  onOpen: (shortcut: Shortcut) => void;
  onEdit: (shortcut: Shortcut) => void;
  onDelete: (id: string) => void;
}

export function ShortcutCard({ shortcut, onOpen, onEdit, onDelete }: ShortcutCardProps) {
  const sortable = useSortable({ id: shortcut.id });
  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
  };

  return (
    <div
      ref={sortable.setNodeRef}
      style={style}
      className="group relative flex flex-col items-center text-center transition duration-200 hover:-translate-y-1"
    >
      <button
        type="button"
        className="focus-ring flex w-full flex-col items-center gap-3 rounded-[32px] px-3 py-2 text-center"
        onClick={() => onOpen(shortcut)}
      >
        <div
          className="glass-subtle flex h-[76px] w-[76px] items-center justify-center rounded-[24px] transition duration-200 group-hover:scale-[1.04] group-hover:shadow-[0_20px_46px_oklch(0.58_0.012_240_/_0.16)]"
          {...sortable.attributes}
          {...sortable.listeners}
        >
          <img src={shortcut.favicon} alt="" className="h-10 w-10 rounded-2xl object-contain" />
        </div>
        <div className="min-w-0 max-w-full">
          <div className="truncate text-sm font-medium tracking-[0.01em] text-[color:var(--color-accent-strong)]">
            {shortcut.title}
          </div>
        </div>
      </button>

      <div className="pointer-events-none absolute left-1/2 top-[14px] z-10 flex -translate-x-1/2 gap-2 opacity-0 transition duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <Button
          variant="secondary"
          className="h-8 px-3 py-0 text-[11px]"
          onClick={() => onEdit(shortcut)}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          className="h-8 px-3 py-0 text-[11px]"
          onClick={() => onDelete(shortcut.id)}
        >
          Remove
        </Button>
      </div>
    </div>
  );
}

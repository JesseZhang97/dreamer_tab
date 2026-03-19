import type { CommandItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CommandResultItemProps {
  item: CommandItem;
  selected: boolean;
  onMouseEnter: () => void;
  onSelect: () => void;
}

export function CommandResultItem({
  item,
  selected,
  onMouseEnter,
  onSelect,
}: CommandResultItemProps) {
  return (
    <button
      type="button"
      className={cn(
        'focus-ring flex w-full items-center justify-between gap-4 rounded-2xl border px-3 py-3 text-left transition',
        selected
          ? 'glass-chip-active border-transparent'
          : 'border-transparent hover:bg-white/44 hover:border-white/35',
      )}
      onMouseEnter={onMouseEnter}
      onClick={onSelect}
    >
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{item.label}</div>
        {item.sublabel ? <div className="truncate text-xs opacity-70">{item.sublabel}</div> : null}
      </div>
      <div className="text-xs uppercase tracking-[0.24em] opacity-65">{item.type.replace('_', ' ')}</div>
    </button>
  );
}

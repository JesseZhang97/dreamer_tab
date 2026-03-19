import type { CommandItem } from '@/lib/types';

import { CommandResultItem } from './CommandResultItem';

interface CommandResultsProps {
  sections: Array<{
    label: string;
    items: CommandItem[];
  }>;
  items: CommandItem[];
  selectedIndex: number;
  onHover: (index: number) => void;
  onSelect: (item: CommandItem) => void;
}

export function CommandResults({
  sections,
  items,
  selectedIndex,
  onHover,
  onSelect,
}: CommandResultsProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/30 px-4 py-10 text-center text-sm text-[color:var(--color-ink-soft)] dark:border-white/10 dark:text-white/55">
        No commands match this query.
      </div>
    );
  }

  let cursor = 0;

  return (
    <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
      {sections.map((section) => (
        <section key={section.label}>
          <div className="mb-2 text-xs uppercase tracking-[0.24em] text-[color:var(--color-ink-soft)] dark:text-white/50">
            {section.label}
          </div>
          <div className="space-y-1">
            {section.items.map((item) => {
              const absoluteIndex = cursor++;
              return (
                <CommandResultItem
                  key={item.id}
                  item={item}
                  selected={absoluteIndex === selectedIndex}
                  onMouseEnter={() => onHover(absoluteIndex)}
                  onSelect={() => onSelect(item)}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

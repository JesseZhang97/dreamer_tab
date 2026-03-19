import { createPortal } from 'react-dom';

import { useCommandPalette } from '@/hooks/useCommandPalette';
import type { CommandItem } from '@/lib/types';
import { CommandInput } from './CommandInput';
import { CommandResults } from './CommandResults';

interface CommandPaletteProps {
  sources: {
    shortcuts: CommandItem[];
    tabGroups: CommandItem[];
    tabs: CommandItem[];
    actions: CommandItem[];
  };
}

export function CommandPalette({ sources }: CommandPaletteProps) {
  const palette = useCommandPalette(sources);

  if (!palette.open) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/18 px-4 pt-[10vh] backdrop-blur-md dark:bg-black/45"
      onClick={palette.closePalette}
      role="presentation"
    >
      <div
        className="glass-panel w-full max-w-2xl rounded-[32px] border border-white/30 p-4 shadow-[0_40px_120px_oklch(0_0_0_/_0.24)]"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <CommandInput
          value={palette.query}
          onChange={palette.setQuery}
          onArrowDown={() =>
            palette.setSelectedIndex(
              Math.min(palette.selectedIndex + 1, Math.max(palette.items.length - 1, 0)),
            )
          }
          onArrowUp={() => palette.setSelectedIndex(Math.max(palette.selectedIndex - 1, 0))}
          onEnter={() => {
            if (palette.selectedItem) {
              void palette.runCommand(palette.selectedItem);
            }
          }}
          onEscape={palette.closePalette}
        />
        <div className="mt-4">
          <CommandResults
            sections={palette.sections}
            items={palette.items}
            selectedIndex={palette.selectedIndex}
            onHover={palette.setSelectedIndex}
            onSelect={(item) => {
              void palette.runCommand(item);
            }}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

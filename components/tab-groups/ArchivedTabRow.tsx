import { Button } from '@/components/ui/Button';
import type { ArchivedTab } from '@/lib/types';

interface ArchivedTabRowProps {
  tab: ArchivedTab;
  onOpen: (url: string) => void;
}

export function ArchivedTabRow({ tab, onOpen }: ArchivedTabRowProps) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/35 px-3 py-2 text-left transition hover:bg-white/55 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/9"
      onClick={() => onOpen(tab.url)}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/75 dark:bg-white/10">
        {tab.favIconUrl ? (
          <img
            src={tab.favIconUrl}
            alt=""
            className="h-5 w-5 object-contain"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">◌</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{tab.title}</div>
        <div className="truncate text-xs text-[color:var(--color-ink-soft)] dark:text-white/45">
          {tab.url}
        </div>
      </div>

      <Button variant="ghost" className="h-8 shrink-0 px-2 text-[11px]">
        Open
      </Button>
    </button>
  );
}

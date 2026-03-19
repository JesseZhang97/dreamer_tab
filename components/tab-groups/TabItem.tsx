import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';
import type { LiveTab } from '@/lib/types';

interface TabItemProps {
  tab: LiveTab;
  onActivate: (tabId: number) => void;
}

export function TabItem({ tab, onActivate }: TabItemProps) {
  return (
    <button
      type="button"
      className={cn(
        'group flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-all duration-[var(--duration-fast)] ease-[var(--ease-spring)]',
        tab.active
          ? 'border-[color:var(--color-accent)]/40 bg-[color:var(--color-accent)]/10'
          : 'border-white/20 bg-white/40 hover:bg-white/65 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10',
      )}
      onClick={() => void onActivate(tab.id)}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/70 text-sm dark:bg-white/10">
        {tab.favIconUrl ? (
          <img
            src={tab.favIconUrl}
            alt=""
            className="h-5 w-5 object-contain"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span>◌</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{tab.title}</div>
        <div className="truncate text-xs text-[color:var(--color-ink-soft)] dark:text-white/50">
          {tab.url || 'No URL'}
        </div>
      </div>
      <IconButton
        className={cn('h-8 w-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100', tab.pinned && 'opacity-100')}
        aria-label={tab.pinned ? 'Pinned tab' : 'Activate tab'}
      >
        {tab.pinned ? '📌' : '↗'}
      </IconButton>
    </button>
  );
}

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
          ? 'glass-chip border-[color:var(--color-accent-strong)]/14 bg-white/68'
          : 'glass-row hover:bg-white/62',
      )}
      onClick={() => void onActivate(tab.id)}
    >
      <div className="glass-subtle flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm">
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
        <div className="truncate text-xs text-[color:var(--color-ink-soft)]">{tab.url || 'No URL'}</div>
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

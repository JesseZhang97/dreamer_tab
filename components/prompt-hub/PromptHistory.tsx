import { Button } from '@/components/ui/Button';
import type { PromptHistoryEntry } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';

interface PromptHistoryProps {
  history: PromptHistoryEntry[];
  expanded: boolean;
  onToggle: () => void;
  onSelect: (entry: PromptHistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function PromptHistory({
  history,
  expanded,
  onToggle,
  onSelect,
  onDelete,
  onClear,
}: PromptHistoryProps) {
  return (
    <section className="rounded-[24px] border border-white/30 bg-white/32 p-4 dark:border-white/10 dark:bg-white/4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="text-left"
          onClick={onToggle}
        >
          <div className="text-xs uppercase tracking-[0.24em] text-[color:var(--color-ink-soft)] dark:text-white/50">
            Prompt History
          </div>
          <div className="mt-1 font-[var(--font-family-display)] text-2xl font-semibold">
            {expanded ? 'Recent Dispatches' : 'Collapsed'}
          </div>
        </button>
        {history.length > 0 ? (
          <Button variant="ghost" className="px-3 py-2 text-xs" onClick={onClear}>
            Clear
          </Button>
        ) : null}
      </div>
      {expanded ? (
        <div className="mt-4 space-y-2">
          {history.length === 0 ? (
            <div className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">
              Dispatch a prompt and it will land here.
            </div>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-white/25 bg-white/45 p-3 dark:border-white/10 dark:bg-white/6"
              >
                <button type="button" className="w-full text-left" onClick={() => onSelect(entry)}>
                  <div className="line-clamp-2 text-sm leading-6">{entry.text}</div>
                  <div className="mt-2 text-xs uppercase tracking-[0.2em] text-[color:var(--color-ink-soft)] dark:text-white/50">
                    {formatRelativeTime(entry.timestamp)}
                  </div>
                </button>
                <div className="mt-3 flex justify-end">
                  <Button variant="ghost" className="px-3 py-2 text-xs" onClick={() => onDelete(entry.id)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}
    </section>
  );
}

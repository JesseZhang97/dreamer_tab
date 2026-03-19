import { Button } from '@/components/ui/Button';
import type { LLMTarget } from '@/lib/types';

interface LLMTargetButtonProps {
  target: LLMTarget;
  onSend: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (target: LLMTarget) => void;
  onDelete: (id: string) => void;
}

export function LLMTargetButton({
  target,
  onSend,
  onToggle,
  onEdit,
  onDelete,
}: LLMTargetButtonProps) {
  return (
    <div className="rounded-[24px] border border-white/30 bg-white/40 p-4 dark:border-white/10 dark:bg-white/4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/30 bg-white/75 text-xl dark:border-white/10 dark:bg-white/10">
            {target.icon}
          </div>
          <div>
            <div className="font-medium">{target.name}</div>
            <div className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/55">
              {target.queryPattern ? 'URL param dispatch' : 'Clipboard dispatch'}
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`rounded-full px-3 py-2 text-xs uppercase tracking-[0.2em] ${
            target.enabled
              ? 'bg-[color:var(--color-accent)] text-slate-950'
              : 'bg-white/55 text-[color:var(--color-ink-soft)] dark:bg-white/8 dark:text-white/55'
          }`}
          onClick={() => onToggle(target.id)}
        >
          {target.enabled ? 'On' : 'Off'}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" className="px-3 py-2 text-xs" onClick={() => onSend(target.id)}>
          Send
        </Button>
        <Button variant="ghost" className="px-3 py-2 text-xs" onClick={() => onEdit(target)}>
          Edit
        </Button>
        {!target.isDefault ? (
          <Button variant="ghost" className="px-3 py-2 text-xs" onClick={() => onDelete(target.id)}>
            Remove
          </Button>
        ) : null}
      </div>
    </div>
  );
}

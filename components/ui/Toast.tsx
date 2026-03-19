import type { ToastItem } from '@/contexts/ToastContext';

import { cn } from '@/lib/utils';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto glass-panel rounded-[24px] border px-4 py-4 text-sm shadow-[0_18px_50px_oklch(0_0_0_/_0.16)]',
            toast.tone === 'danger'
              ? 'border-[color:var(--color-danger)]/30'
              : 'border-white/30',
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-medium">{toast.title}</div>
              {toast.description ? (
                <div className="mt-1 text-[color:var(--color-ink-soft)] dark:text-white/60">
                  {toast.description}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="text-xs text-[color:var(--color-ink-soft)] dark:text-white/60"
              onClick={() => onDismiss(toast.id)}
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

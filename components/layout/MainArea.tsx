import { useEffect, useRef, useState, type ReactNode } from 'react';

import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

interface MainAreaProps {
  shortcuts: ReactNode;
  groups: ReactNode;
  splitRatio: number;
  toolbar?: ReactNode;
  onSplitRatioChange: (ratio: number) => void;
}

const MIN_SPLIT_RATIO = 28;
const MAX_SPLIT_RATIO = 72;

function clampSplitRatio(ratio: number) {
  return Math.min(MAX_SPLIT_RATIO, Math.max(MIN_SPLIT_RATIO, Math.round(ratio)));
}

export function MainArea({
  shortcuts,
  groups,
  splitRatio,
  toolbar,
  onSplitRatioChange,
}: MainAreaProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [draftSplitRatio, setDraftSplitRatio] = useState(clampSplitRatio(splitRatio));
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    setDraftSplitRatio(clampSplitRatio(splitRatio));
  }, [splitRatio]);

  const startDragging = (pointerClientX: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const updateRatio = (clientX: number) => {
      const bounds = container.getBoundingClientRect();
      if (bounds.width <= 0) {
        return;
      }

      const nextRatio = clampSplitRatio(((clientX - bounds.left) / bounds.width) * 100);
      setDraftSplitRatio(nextRatio);
      return nextRatio;
    };

    setDragging(true);
    const initialRatio = updateRatio(pointerClientX);

    const handlePointerMove = (event: PointerEvent) => {
      updateRatio(event.clientX);
    };

    const handlePointerUp = (event: PointerEvent) => {
      const finalRatio = updateRatio(event.clientX) ?? initialRatio ?? draftSplitRatio;
      setDragging(false);
      onSplitRatioChange(finalRatio);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp, { once: true });
  };

  return (
    <main
      ref={containerRef}
      className={cn(
        'flex min-h-[calc(100vh-3rem)] flex-col gap-5 xl:grid xl:items-stretch',
        dragging && 'select-none',
      )}
      style={{
        gridTemplateColumns: `minmax(320px, calc(${draftSplitRatio}% - 6px)) 12px minmax(420px, calc(${100 - draftSplitRatio}% - 6px))`,
      }}
    >
      <GlassCard className="flex min-h-[calc(100vh-3rem)] flex-col overflow-hidden px-6 py-6 sm:px-7">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="max-w-[24rem]">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[color:var(--color-ink-soft)]">
              Quick Access
            </p>
            <h2 className="mt-3 font-[var(--font-family-display)] text-4xl font-semibold tracking-[-0.05em] text-[color:var(--color-accent-strong)] sm:text-[2.85rem]">
              Shortcut Garden
            </h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--color-ink-soft)]">
              A calm launch surface for the links you open constantly.
            </p>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{shortcuts}</div>
      </GlassCard>

      <div className="relative hidden xl:flex xl:items-stretch">
        <div
          className={cn(
            'group absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 rounded-full transition',
            dragging ? 'bg-[color:var(--color-accent)]/12' : 'bg-transparent',
          )}
        >
          <button
            type="button"
            aria-label="Resize columns"
            className="focus-ring absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 cursor-col-resize rounded-full"
            onPointerDown={(event) => {
              event.preventDefault();
              startDragging(event.clientX);
            }}
          />
          <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-24 w-[5px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[color:var(--color-ink-soft)]/16 transition group-hover:bg-[color:var(--color-accent-strong)]/42" />
        </div>
      </div>

      <GlassCard className="flex min-h-[calc(100vh-3rem)] flex-col overflow-hidden px-6 py-6 sm:px-7">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="max-w-[30rem]">
            <p className="text-[11px] uppercase tracking-[0.34em] text-[color:var(--color-ink-soft)]">
              Groups Archive
            </p>
            <h2 className="mt-3 font-[var(--font-family-display)] text-4xl font-semibold tracking-[-0.05em] text-[color:var(--color-accent-strong)] sm:text-[2.85rem]">
              Stacked Sessions
            </h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--color-ink-soft)]">
              Restore captured browsing sessions with a quieter, more focused archive view.
            </p>
          </div>
          {toolbar}
        </div>
        <div className="min-h-0 flex-1">{groups}</div>
      </GlassCard>
    </main>
  );
}

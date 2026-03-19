import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-[26px] border border-dashed border-white/35 bg-white/35 px-5 py-6 text-left dark:border-white/10 dark:bg-white/4',
        className,
      )}
    >
      {icon ? <div className="mb-3 text-lg text-[color:var(--color-accent)]">{icon}</div> : null}
      <h3 className="font-[var(--font-family-display)] text-2xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[color:var(--color-ink-soft)] dark:text-white/60">
        {description}
      </p>
    </div>
  );
}

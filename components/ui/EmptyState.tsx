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
        'glass-subtle rounded-[26px] border border-dashed px-5 py-6 text-left',
        className,
      )}
    >
      {icon ? <div className="mb-3 text-lg text-[color:var(--color-accent-strong)]">{icon}</div> : null}
      <h3 className="font-[var(--font-family-display)] text-2xl font-semibold tracking-[-0.03em]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[color:var(--color-ink-soft)]">{description}</p>
    </div>
  );
}

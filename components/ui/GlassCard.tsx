import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export function GlassCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'glass-panel rounded-[var(--radius-card)] px-5 py-5 text-[color:var(--color-ink)]',
        className,
      )}
      {...props}
    />
  );
}

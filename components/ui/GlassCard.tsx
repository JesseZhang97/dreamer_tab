import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export function GlassCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'glass-panel rounded-[var(--radius-card)] border border-white/30 px-5 py-5 text-[color:var(--color-ink)] dark:text-white',
        className,
      )}
      {...props}
    />
  );
}

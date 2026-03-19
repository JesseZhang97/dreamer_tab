import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export function IconButton({
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/55 text-[color:var(--color-ink)] transition-all duration-[var(--duration-fast)] ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-white/75 dark:bg-white/6 dark:text-white dark:hover:bg-white/12',
        className,
      )}
      {...props}
    />
  );
}

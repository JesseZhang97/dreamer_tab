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
        'focus-ring glass-chip inline-flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--color-ink)] transition-all duration-[var(--duration-fast)] ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:text-[color:var(--color-accent-strong)]',
        className,
      )}
      {...props}
    />
  );
}

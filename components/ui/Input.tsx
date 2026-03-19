import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'focus-ring w-full rounded-2xl border border-white/35 bg-white/65 px-4 py-3 text-sm text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-soft)] dark:border-white/8 dark:bg-white/6 dark:text-white dark:placeholder:text-white/45',
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = 'Input';

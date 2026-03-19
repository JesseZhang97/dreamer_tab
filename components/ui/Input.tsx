import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'focus-ring glass-input w-full rounded-[22px] px-4 py-3 text-sm text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-soft)]',
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = 'Input';

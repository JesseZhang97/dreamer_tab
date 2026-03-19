import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'focus-ring min-h-[132px] w-full resize-none rounded-[24px] border border-white/35 bg-white/65 px-4 py-4 text-sm leading-6 text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-soft)] dark:border-white/8 dark:bg-white/6 dark:text-white dark:placeholder:text-white/45',
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = 'Textarea';

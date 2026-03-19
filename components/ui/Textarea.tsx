import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'focus-ring glass-input min-h-[132px] w-full resize-none rounded-[24px] px-4 py-4 text-sm leading-6 text-[color:var(--color-ink)] placeholder:text-[color:var(--color-ink-soft)]',
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = 'Textarea';

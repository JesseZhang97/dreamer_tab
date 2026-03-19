import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[color:var(--color-accent)] text-slate-950 shadow-[0_18px_36px_oklch(0.73_0.14_186_/_0.28)] hover:bg-[color:var(--color-accent-strong)]',
  secondary:
    'bg-white/60 text-[color:var(--color-ink)] hover:bg-white/80 dark:bg-white/8 dark:text-white dark:hover:bg-white/14',
  ghost:
    'bg-transparent text-[color:var(--color-ink-soft)] hover:bg-white/40 dark:text-white/75 dark:hover:bg-white/8',
  danger:
    'bg-[color:var(--color-danger)] text-white hover:brightness-110',
};

export function Button({
  className,
  variant = 'primary',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'focus-ring inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-medium transition-transform duration-[var(--duration-fast)] ease-[var(--ease-spring)] hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    />
  );
}

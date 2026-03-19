import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'border-[color:var(--color-accent-strong)] bg-[color:var(--color-accent-strong)] text-white shadow-[0_18px_40px_oklch(0.16_0.004_250_/_0.22)] hover:bg-[color:var(--color-accent)] hover:border-[color:var(--color-accent)]',
  secondary:
    'glass-chip text-[color:var(--color-ink)] hover:bg-white/78',
  ghost:
    'border-[color:oklch(0.2_0.01_250_/_0.08)] bg-white/22 text-[color:var(--color-ink-soft)] shadow-[inset_0_1px_0_oklch(1_0_0_/_0.54)] hover:bg-white/48 hover:text-[color:var(--color-ink)]',
  danger:
    'border-[color:var(--color-danger)]/18 bg-[color:var(--color-danger)]/12 text-[color:var(--color-danger)] hover:bg-[color:var(--color-danger)]/18',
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
        'focus-ring inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-transform duration-[var(--duration-fast)] ease-[var(--ease-spring)] hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45',
        VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    />
  );
}

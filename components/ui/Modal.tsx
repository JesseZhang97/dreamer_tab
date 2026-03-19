import type { PropsWithChildren, ReactNode } from 'react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils';

interface ModalProps extends PropsWithChildren {
  open: boolean;
  title: string;
  description?: string;
  footer?: ReactNode;
  onClose: () => void;
}

export function Modal({
  open,
  title,
  description,
  footer,
  onClose,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/20 px-4 backdrop-blur-md dark:bg-black/45"
      role="presentation"
      onClick={onClose}
    >
      <div
        className={cn(
          'glass-panel w-full max-w-xl rounded-[var(--radius-panel)] border border-white/30 p-6 text-[color:var(--color-ink)] shadow-[0_30px_120px_oklch(0_0_0_/_0.24)] dark:text-white',
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 space-y-2">
          <h2 id="modal-title" className="font-[var(--font-family-display)] text-3xl font-semibold">
            {title}
          </h2>
          {description ? (
            <p className="text-sm leading-6 text-[color:var(--color-ink-soft)] dark:text-white/60">
              {description}
            </p>
          ) : null}
        </div>
        <div className="space-y-4">{children}</div>
        {footer ? <div className="mt-6 flex justify-end gap-3">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

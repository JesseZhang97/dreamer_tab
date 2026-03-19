import type { PropsWithChildren, ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface SidebarProps extends PropsWithChildren {
  collapsed: boolean;
  onToggle: () => void;
  header?: ReactNode;
  footer?: ReactNode;
}

export function Sidebar({ collapsed, onToggle, header, footer, children }: SidebarProps) {
  return (
    <aside
      className={cn(
        'glass-panel flex min-h-[calc(100vh-3rem)] flex-col rounded-[var(--radius-panel)] border border-white/30 p-4 transition-all duration-[var(--duration-normal)] ease-[var(--ease-spring)]',
        collapsed ? 'w-[94px]' : 'w-full max-w-[320px]',
      )}
    >
      <div className="mb-5 flex min-h-16 items-center justify-between gap-3">
        <div className={cn('min-w-0', collapsed && 'hidden')}>{header}</div>
        <Button variant="ghost" className="h-11 shrink-0 px-3" onClick={onToggle}>
          {collapsed ? 'Expand' : 'Collapse'}
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">{children}</div>
      {footer ? <div className="mt-4">{footer}</div> : null}
    </aside>
  );
}

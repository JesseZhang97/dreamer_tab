import type { PropsWithChildren, ReactNode } from 'react';

interface LayoutProps {
  workspace: ReactNode;
  overlay?: ReactNode;
}

export function Layout({ workspace, overlay }: PropsWithChildren<LayoutProps>) {
  return (
    <div className="relative min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-[color:var(--color-warm)]/25 blur-3xl" />
        <div className="absolute bottom-8 right-0 h-80 w-80 rounded-full bg-[color:var(--color-accent)]/20 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1800px]">
        {workspace}
      </div>

      {overlay}
    </div>
  );
}

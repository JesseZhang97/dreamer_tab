import type { PropsWithChildren, ReactNode } from 'react';

interface LayoutProps {
  workspace: ReactNode;
  overlay?: ReactNode;
}

export function Layout({ workspace, overlay }: PropsWithChildren<LayoutProps>) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10%] top-[-6%] h-[34rem] w-[34rem] rounded-full bg-[color:var(--color-warm)]/80 blur-[120px]" />
        <div className="absolute right-[-8%] top-[10%] h-[32rem] w-[32rem] rounded-full bg-[color:var(--color-cool)]/72 blur-[140px]" />
        <div className="absolute bottom-[-14%] left-[24%] h-[28rem] w-[38rem] rounded-full bg-[oklch(0.97_0.018_200_/_0.56)] blur-[150px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.2),rgba(255,255,255,0))]" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.18),transparent_35%,rgba(255,255,255,0.12)_62%,transparent_82%)] opacity-80" />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_0%,transparent_52%,rgba(182,190,208,0.2)_100%)]" />

      <div className="relative z-10 mx-auto max-w-[1800px]">
        {workspace}
      </div>

      {overlay}
    </div>
  );
}

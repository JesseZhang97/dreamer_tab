import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-2xl bg-gradient-to-r from-white/25 via-white/55 to-white/25 dark:from-white/5 dark:via-white/10 dark:to-white/5',
        className,
      )}
    />
  );
}

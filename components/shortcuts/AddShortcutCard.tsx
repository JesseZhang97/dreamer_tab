interface AddShortcutCardProps {
  onClick: () => void;
}

export function AddShortcutCard({ onClick }: AddShortcutCardProps) {
  return (
    <button
      type="button"
      className="focus-ring group flex flex-col items-center gap-3 rounded-[32px] px-3 py-2 text-center transition duration-200 hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="glass-subtle flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-dashed text-4xl leading-none text-[color:var(--color-ink-soft)] transition duration-200 group-hover:scale-[1.04] group-hover:text-[color:var(--color-accent-strong)]">
        +
      </div>
      <div className="text-sm font-medium tracking-[0.01em] text-[color:var(--color-accent-strong)]">
        Add Shortcut
      </div>
    </button>
  );
}

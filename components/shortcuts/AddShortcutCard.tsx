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
      <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-dashed border-white/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.7),rgba(243,246,251,0.5))] text-4xl leading-none text-slate-500 shadow-[0_14px_34px_rgba(10,18,28,0.12)] transition duration-200 group-hover:scale-[1.04] group-hover:text-slate-700 group-hover:shadow-[0_18px_44px_rgba(10,18,28,0.18)] dark:border-white/15 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.05))] dark:text-white/55 dark:group-hover:text-white/80">
        +
      </div>
      <div className="text-sm font-medium tracking-[0.01em] text-slate-700 drop-shadow-[0_1px_2px_rgba(255,255,255,0.55)] dark:text-white/80">
        Add Shortcut
      </div>
    </button>
  );
}

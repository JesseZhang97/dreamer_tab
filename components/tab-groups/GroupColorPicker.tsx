import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { TabGroupColor } from '@/lib/types';

interface GroupColorPickerProps {
  value: TabGroupColor;
  colors: TabGroupColor[];
  onChange: (color: TabGroupColor) => void;
}

export function GroupColorPicker({ value, colors, onChange }: GroupColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((color) => (
        <Button
          key={color}
          type="button"
          variant="ghost"
          className={cn(
            'h-9 px-3 text-xs capitalize',
            value === color && 'glass-chip border-[color:var(--color-accent-strong)]/14 bg-white/70 text-[color:var(--color-accent-strong)]',
          )}
          onClick={() => onChange(color)}
        >
          <span
            className="mr-2 inline-flex h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: `var(--color-group-${color})` }}
          />
          {color}
        </Button>
      ))}
    </div>
  );
}

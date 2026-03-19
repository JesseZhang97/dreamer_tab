import { useEffect, useRef } from 'react';

import { Input } from '@/components/ui/Input';

interface CommandInputProps {
  value: string;
  onChange: (value: string) => void;
  onArrowDown: () => void;
  onArrowUp: () => void;
  onEnter: () => void;
  onEscape: () => void;
}

export function CommandInput({
  value,
  onChange,
  onArrowDown,
  onArrowUp,
  onEnter,
  onEscape,
}: CommandInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <Input
      ref={inputRef}
      value={value}
      placeholder="Search shortcuts, tab groups, tabs, and actions..."
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          onArrowDown();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          onArrowUp();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          onEnter();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          onEscape();
        }
      }}
    />
  );
}

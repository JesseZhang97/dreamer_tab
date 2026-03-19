import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSendAll: () => void;
}

export function PromptInput({ value, onChange, onSendAll }: PromptInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = '0px';
    textarea.style.height = `${Math.max(132, textarea.scrollHeight)}px`;
  }, [value]);

  return (
    <div className="space-y-3">
      <Textarea
        id="dreamer-prompt-input"
        ref={textareaRef}
        rows={5}
        value={value}
        placeholder="Draft a prompt once, send it everywhere."
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault();
            onSendAll();
          }
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs uppercase tracking-[0.24em] text-[color:var(--color-ink-soft)] dark:text-white/50">
          Cmd/Ctrl + Enter sends to all enabled targets
        </div>
        <Button onClick={onSendAll}>Send to All</Button>
      </div>
    </div>
  );
}

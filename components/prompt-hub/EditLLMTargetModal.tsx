import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { LLMTarget } from '@/lib/types';

interface EditLLMTargetModalProps {
  open: boolean;
  target?: LLMTarget | null;
  onClose: () => void;
  onSubmit: (draft: {
    id?: string;
    name: string;
    url: string;
    icon: string;
    queryPattern: string | null;
  }) => Promise<void>;
}

export function EditLLMTargetModal({ open, target, onClose, onSubmit }: EditLLMTargetModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('https://');
  const [icon, setIcon] = useState('◎');
  const [queryPattern, setQueryPattern] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(target?.name ?? '');
    setUrl(target?.url ?? 'https://');
    setIcon(target?.icon ?? '◎');
    setQueryPattern(target?.queryPattern ?? '');
  }, [open, target]);

  return (
    <Modal
      open={open}
      title={target ? 'Edit LLM Target' : 'Add LLM Target'}
      description="Use `{prompt}` inside the query pattern to inject the encoded prompt into the target URL."
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              void onSubmit({
                id: target?.id,
                name,
                url,
                icon,
                queryPattern: queryPattern.trim() || null,
              }).then(onClose);
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Input value={name} placeholder="Perplexity" onChange={(event) => setName(event.target.value)} />
        <Input value={url} placeholder="https://example.com/" onChange={(event) => setUrl(event.target.value)} />
        <Input value={icon} placeholder="◎" onChange={(event) => setIcon(event.target.value)} />
        <Input
          value={queryPattern}
          placeholder="?q={prompt}"
          onChange={(event) => setQueryPattern(event.target.value)}
        />
      </div>
    </Modal>
  );
}

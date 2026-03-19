import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { getFallbackFavicon, isValidShortcutUrl, resolveShortcutFavicon } from '@/lib/favicon';
import type { Shortcut } from '@/lib/types';

interface EditShortcutModalProps {
  open: boolean;
  shortcut?: Shortcut | null;
  onClose: () => void;
  onSubmit: (draft: { id?: string; title: string; url: string }) => Promise<void>;
}

export function EditShortcutModal({ open, shortcut, onClose, onSubmit }: EditShortcutModalProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('https://');

  useEffect(() => {
    if (!open) return;
    setTitle(shortcut?.title ?? '');
    setUrl(shortcut?.url ?? 'https://');
  }, [open, shortcut]);

  const preview = useMemo(() => {
    if (!url) return getFallbackFavicon(title);
    return resolveShortcutFavicon(url, title);
  }, [title, url]);

  const isValid = isValidShortcutUrl(url);

  return (
    <Modal
      open={open}
      title={shortcut ? 'Edit Shortcut' : 'Add Shortcut'}
      description="Pin a destination into the shortcut garden."
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!isValid}
            onClick={() => {
              void onSubmit({ id: shortcut?.id, title, url }).then(onClose);
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-[24px] border border-white/30 bg-white/35 p-4 dark:border-white/10 dark:bg-white/4">
        <img src={preview} alt="" className="h-12 w-12 rounded-2xl" />
        <div>
          <div className="font-medium">{title.trim() || 'Untitled shortcut'}</div>
          <div className="text-sm text-[color:var(--color-ink-soft)] dark:text-white/60">
            {isValid ? url : 'Enter a valid https:// or http:// URL'}
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <Input value={title} placeholder="Linear, Docs, Notion..." onChange={(event) => setTitle(event.target.value)} />
        <Input value={url} placeholder="https://example.com" onChange={(event) => setUrl(event.target.value)} />
      </div>
    </Modal>
  );
}

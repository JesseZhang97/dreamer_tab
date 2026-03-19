import { useEffect } from 'react';

interface KeyboardShortcutsOptions {
  commandPaletteOpen: boolean;
  onOpenPalette: () => void;
  onClosePalette: () => void;
  onFocusPrompt?: () => void;
  onSwitchToGroupIndex: (index: number) => void;
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function useKeyboardShortcuts({
  commandPaletteOpen,
  onOpenPalette,
  onClosePalette,
  onFocusPrompt,
  onSwitchToGroupIndex,
}: KeyboardShortcutsOptions) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const commandPressed = event.metaKey || event.ctrlKey;
      const editable = isEditableTarget(event.target);

      if (commandPressed && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenPalette();
        return;
      }

      if (commandPressed && event.key === '/') {
        if (onFocusPrompt) {
          event.preventDefault();
          onFocusPrompt();
          return;
        }
      }

      if (commandPressed && /^[1-9]$/.test(event.key) && !editable) {
        event.preventDefault();
        onSwitchToGroupIndex(Number(event.key) - 1);
        return;
      }

      if (event.key === 'Escape' && commandPaletteOpen) {
        event.preventDefault();
        onClosePalette();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, onClosePalette, onFocusPrompt, onOpenPalette, onSwitchToGroupIndex]);
}

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';

interface GroupContextMenuProps {
  onSaveSnapshot: () => void;
  onCollapseToggle: () => void;
  onDelete: () => void;
  onSwitchToGroup: () => void;
  children?: ReactNode;
}

export function GroupContextMenu({
  onSaveSnapshot,
  onCollapseToggle,
  onDelete,
  onSwitchToGroup,
  children,
}: GroupContextMenuProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {children}
      <Button variant="ghost" className="h-9 px-3 text-xs" onClick={onSwitchToGroup}>
        Jump
      </Button>
      <Button variant="ghost" className="h-9 px-3 text-xs" onClick={onSaveSnapshot}>
        Snapshot
      </Button>
      <Button variant="ghost" className="h-9 px-3 text-xs" onClick={onCollapseToggle}>
        Toggle
      </Button>
      <Button variant="danger" className="h-9 px-3 text-xs" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}

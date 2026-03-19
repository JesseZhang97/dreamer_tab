import type { LLMTarget } from '@/lib/types';

import { Button } from '@/components/ui/Button';
import { LLMTargetButton } from './LLMTargetButton';

interface LLMTargetListProps {
  targets: LLMTarget[];
  onSendAll: () => void;
  onSendOne: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (target: LLMTarget) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}

export function LLMTargetList({
  targets,
  onSendAll,
  onSendOne,
  onToggle,
  onEdit,
  onDelete,
  onCreate,
}: LLMTargetListProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onSendAll}>
          Dispatch Enabled
        </Button>
        <Button variant="ghost" onClick={onCreate}>
          Add Target
        </Button>
      </div>
      <div className="grid gap-3">
        {targets.map((target) => (
          <LLMTargetButton
            key={target.id}
            target={target}
            onSend={onSendOne}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

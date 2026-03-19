import { Button } from '@/components/ui/Button';

interface CreateGroupButtonProps {
  onCreate: () => void;
}

export function CreateGroupButton({ onCreate }: CreateGroupButtonProps) {
  return (
    <Button type="button" onClick={onCreate} className="w-full">
      New Group
    </Button>
  );
}

import { DEFAULT_LLM_TARGETS } from '@/lib/constants';
import { STORAGE_KEYS, type LLMTarget } from '@/lib/types';
import { createId } from '@/lib/utils';
import { useChromeStorage } from './useChromeStorage';

export interface LLMTargetDraft {
  id?: string;
  name: string;
  url: string;
  icon: string;
  queryPattern: string | null;
}

function normalizeTargets(targets: LLMTarget[]) {
  return targets
    .toSorted((left, right) => left.order - right.order)
    .map((target, index) => ({
      ...target,
      order: index,
    }));
}

export function useLLMTargets() {
  const [targets, setTargets, state] = useChromeStorage(STORAGE_KEYS.LLM_TARGETS);
  const normalizedTargets = normalizeTargets(targets ?? DEFAULT_LLM_TARGETS);

  const saveTarget = async (draft: LLMTargetDraft) => {
    await setTargets((current) => {
      const existing = normalizeTargets(current ?? DEFAULT_LLM_TARGETS);

      if (draft.id) {
        return existing.map((target) =>
          target.id === draft.id
            ? {
                ...target,
                name: draft.name.trim() || 'Custom target',
                url: draft.url.trim(),
                icon: draft.icon.trim() || '◎',
                queryPattern: draft.queryPattern?.trim() || null,
              }
            : target,
        );
      }

      return [
        ...existing,
        {
          id: createId(),
          name: draft.name.trim() || 'Custom target',
          url: draft.url.trim(),
          icon: draft.icon.trim() || '◎',
          queryPattern: draft.queryPattern?.trim() || null,
          order: existing.length,
          enabled: true,
          isDefault: false,
        },
      ];
    });
  };

  const deleteTarget = async (id: string) => {
    await setTargets((current) => {
      const existing = current ?? DEFAULT_LLM_TARGETS;
      const target = existing.find((entry) => entry.id === id);
      if (target?.isDefault) return existing;
      return normalizeTargets(existing.filter((entry) => entry.id !== id));
    });
  };

  const toggleTarget = async (id: string) => {
    await setTargets((current) =>
      normalizeTargets((current ?? DEFAULT_LLM_TARGETS).map((target) => (
        target.id === id ? { ...target, enabled: !target.enabled } : target
      ))),
    );
  };

  return {
    targets: normalizedTargets,
    loading: state.loading,
    error: state.error,
    saveTarget,
    deleteTarget,
    toggleTarget,
  };
}

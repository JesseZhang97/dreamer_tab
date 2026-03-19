import { STORAGE_KEYS } from '@/lib/types';
import { createId } from '@/lib/utils';
import { useChromeStorage } from './useChromeStorage';
import { useSettings } from './useSettings';

export function usePromptHistory() {
  const [history, setHistory, state] = useChromeStorage(STORAGE_KEYS.PROMPT_HISTORY);
  const { settings } = useSettings();

  const entries = (history ?? []).toSorted((left, right) => right.timestamp - left.timestamp);
  const limit = settings?.promptHistoryLimit ?? 100;

  const addHistoryEntry = async (text: string, sentTo: string[]) => {
    const normalizedText = text.trim();
    if (!normalizedText) return;

    await setHistory((current) =>
      [
        {
          id: createId(),
          text: normalizedText,
          timestamp: Date.now(),
          sentTo,
        },
        ...(current ?? []).filter((entry) => entry.text !== normalizedText),
      ].slice(0, limit),
    );
  };

  const removeHistoryEntry = async (id: string) => {
    await setHistory((current) => (current ?? []).filter((entry) => entry.id !== id));
  };

  const clearHistory = async () => {
    await setHistory([]);
  };

  return {
    history: entries,
    loading: state.loading,
    error: state.error,
    addHistoryEntry,
    removeHistoryEntry,
    clearHistory,
  };
}

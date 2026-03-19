import { useState } from 'react';

import { dispatchToAll, dispatchToTarget } from '@/lib/llm';
import type { LLMTarget } from '@/lib/types';
import { useLLMTargets } from '@/hooks/useLLMTargets';
import { usePromptHistory } from '@/hooks/usePromptHistory';
import { useSettings } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import { EditLLMTargetModal } from './EditLLMTargetModal';
import { LLMTargetList } from './LLMTargetList';
import { PromptHistory } from './PromptHistory';
import { PromptInput } from './PromptInput';

export function PromptHub() {
  const [prompt, setPrompt] = useState('');
  const [editingTarget, setEditingTarget] = useState<LLMTarget | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const { targets, saveTarget, toggleTarget, deleteTarget } = useLLMTargets();
  const { history, addHistoryEntry, removeHistoryEntry, clearHistory } = usePromptHistory();
  const { settings, setSettings } = useSettings();
  const { pushToast } = useToast();

  const sendAll = async () => {
    try {
      const result = await dispatchToAll(targets, prompt);
      if (result.dispatchedCount === 0) {
        pushToast({ title: 'No enabled LLM targets' });
        return;
      }

      await addHistoryEntry(prompt, targets.filter((target) => target.enabled).map((target) => target.id));
      pushToast({
        title: `Prompt sent to ${result.dispatchedCount} target${result.dispatchedCount === 1 ? '' : 's'}`,
        description: result.usedClipboard ? 'Clipboard was used for at least one target.' : undefined,
      });
    } catch (error) {
      pushToast({
        title: 'Dispatch failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        tone: 'danger',
      });
    }
  };

  const sendOne = async (id: string) => {
    const target = targets.find((entry) => entry.id === id);
    if (!target) return;

    try {
      await dispatchToTarget(target, prompt);
      await addHistoryEntry(prompt, [target.id]);
      pushToast({
        title: `Sent to ${target.name}`,
        description: target.queryPattern ? 'Opened with URL parameters.' : 'Copied prompt to clipboard first.',
      });
    } catch (error) {
      pushToast({
        title: `Could not send to ${target.name}`,
        description: error instanceof Error ? error.message : 'Unknown error',
        tone: 'danger',
      });
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="space-y-4">
        <PromptInput value={prompt} onChange={setPrompt} onSendAll={() => void sendAll()} />
        <PromptHistory
          history={history}
          expanded={settings?.showPromptHistory ?? true}
          onToggle={() => {
            if (!settings) return;
            void setSettings({
              ...settings,
              showPromptHistory: !settings.showPromptHistory,
            });
          }}
          onSelect={(entry) => setPrompt(entry.text)}
          onDelete={(id) => {
            void removeHistoryEntry(id);
          }}
          onClear={() => {
            void clearHistory();
          }}
        />
      </div>

      <LLMTargetList
        targets={targets}
        onSendAll={() => void sendAll()}
        onSendOne={(id) => void sendOne(id)}
        onToggle={(id) => {
          void toggleTarget(id);
        }}
        onEdit={(target) => {
          setEditingTarget(target);
          setOpenModal(true);
        }}
        onDelete={(id) => {
          void deleteTarget(id);
          pushToast({ title: 'Target removed' });
        }}
        onCreate={() => {
          setEditingTarget(null);
          setOpenModal(true);
        }}
      />

      <EditLLMTargetModal
        open={openModal}
        target={editingTarget}
        onClose={() => setOpenModal(false)}
        onSubmit={async (draft) => {
          await saveTarget(draft);
          pushToast({ title: editingTarget ? 'Target updated' : 'Target added' });
        }}
      />
    </div>
  );
}

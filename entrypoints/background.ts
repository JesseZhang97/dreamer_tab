import type { BackgroundMessage } from '@/lib/types';

export default defineBackground(() => {
  function relay(message: BackgroundMessage) {
    chrome.runtime.sendMessage(message).catch(() => {
      // Safe when no new-tab page is listening.
    });
  }

  chrome.tabGroups.onCreated.addListener((group) => relay({ type: 'TAB_GROUP_CREATED', group }));
  chrome.tabGroups.onRemoved.addListener((group) => relay({ type: 'TAB_GROUP_REMOVED', groupId: group.id }));
  chrome.tabGroups.onUpdated.addListener((group) => relay({ type: 'TAB_GROUP_UPDATED', group }));
  chrome.tabGroups.onMoved.addListener((group) => relay({ type: 'TAB_GROUP_MOVED', group }));

  chrome.tabs.onCreated.addListener((tab) => relay({ type: 'TAB_CREATED', tab }));
  chrome.tabs.onRemoved.addListener((tabId) => relay({ type: 'TAB_REMOVED', tabId }));
  chrome.tabs.onUpdated.addListener((tabId) => relay({ type: 'TAB_UPDATED', tabId }));
  chrome.tabs.onMoved.addListener((tabId) => relay({ type: 'TAB_MOVED', tabId }));
  chrome.tabs.onAttached.addListener((tabId) => relay({ type: 'TAB_ATTACHED', tabId }));
  chrome.tabs.onDetached.addListener((tabId) => relay({ type: 'TAB_DETACHED', tabId }));
});

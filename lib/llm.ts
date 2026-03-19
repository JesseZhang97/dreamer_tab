import type { LLMTarget } from './types';

export async function copyPromptToClipboard(prompt: string) {
  if (!navigator.clipboard?.writeText) {
    throw new Error('Clipboard access is unavailable in this browser context');
  }

  await navigator.clipboard.writeText(prompt);
}

function buildTargetUrl(target: LLMTarget, prompt: string) {
  if (!target.queryPattern) return target.url;
  const encodedPrompt = encodeURIComponent(prompt);
  return target.url + target.queryPattern.replace('{prompt}', encodedPrompt);
}

export async function dispatchToTarget(target: LLMTarget, prompt: string) {
  if (!prompt.trim()) {
    throw new Error('Prompt is empty');
  }

  if (target.queryPattern) {
    await chrome.tabs.create({ url: buildTargetUrl(target, prompt) });
    return { method: 'url_param' as const };
  }

  await copyPromptToClipboard(prompt);
  await chrome.tabs.create({ url: target.url });
  return { method: 'clipboard' as const };
}

export async function dispatchToAll(targets: LLMTarget[], prompt: string) {
  const enabledTargets = targets.filter((target) => target.enabled);
  let usedClipboard = false;

  for (const target of enabledTargets) {
    const result = await dispatchToTarget(target, prompt);
    if (result.method === 'clipboard') {
      usedClipboard = true;
    }
  }

  return {
    usedClipboard,
    dispatchedCount: enabledTargets.length,
  };
}

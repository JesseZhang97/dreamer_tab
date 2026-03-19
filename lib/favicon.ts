function escapeSvg(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function isValidShortcutUrl(value: string) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function getFallbackFavicon(title: string) {
  const initial = escapeSvg(title.trim().charAt(0).toUpperCase() || '•');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="18" fill="rgba(26,149,158,0.18)"/><text x="32" y="38" text-anchor="middle" font-size="28" font-family="Georgia,serif" fill="rgb(28,53,64)">${initial}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getChromeFaviconUrl(pageUrl: string, size = 32) {
  return `${chrome.runtime.getURL('/_favicon/')}?pageUrl=${encodeURIComponent(pageUrl)}&size=${size}`;
}

export function resolveShortcutFavicon(url: string, title: string) {
  if (!isValidShortcutUrl(url)) {
    return getFallbackFavicon(title);
  }

  return getChromeFaviconUrl(url);
}

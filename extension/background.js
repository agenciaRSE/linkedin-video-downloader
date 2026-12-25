const isLinkedInMedia = (url) => {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && hostname.endsWith('.licdn.com');
  } catch {
    return false;
  }
};

async function getSize(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', credentials: 'omit' });
    return res.ok ? { url, size: Number(res.headers.get('content-length')) || 0 } : null;
  } catch {
    return null;
  }
}

function toFilename(name) {
  const clean = String(name ?? '')
    .normalize('NFKC') // las «negritas» Unicode de LinkedIn pasan a letras normales
    .replace(/[\\/:*?"<>|~%\p{C}\p{Extended_Pictographic}\u{FE0F}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const short = Array.from(clean).slice(0, 110).join('').replace(/^[. ]+|[. ]+$/g, '');
  return `${short || chrome.i18n.getMessage('fallbackName')}.mp4`;
}

async function download({ urls, name }) {
  // LinkedIn publica el mismo vídeo en varias calidades: el que más pesa es el mejor.
  const files = (await Promise.all(urls.filter(isLinkedInMedia).map(getSize))).filter(Boolean);
  if (!files.length) return { error: chrome.i18n.getMessage('expired') };
  const { url } = files.reduce((best, f) => (f.size > best.size ? f : best));
  const options = { url, conflictAction: 'uniquify' };
  try {
    await chrome.downloads.download({ ...options, filename: toFilename(name) });
  } catch {
    await chrome.downloads.download({ ...options, filename: toFilename('') });
  }
  return {};
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  download(message).then(sendResponse, () => sendResponse({ error: chrome.i18n.getMessage('failed') }));
  return true;
});

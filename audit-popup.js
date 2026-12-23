async function openAudit(start) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(chrome.runtime.getURL('audit.html'));
  if (tab?.url && /^https:\/\/(www\.)?yilmu\.com\/dashboard\?/.test(tab.url)) url.searchParams.set('base', tab.url);
  if (start) url.searchParams.set('mula', '1');
  await chrome.tabs.create({ url: url.href });
  window.close();
}
document.getElementById('auditOpen').addEventListener('click', () => openAudit(false));
document.getElementById('auditStart').addEventListener('click', () => openAudit(true));

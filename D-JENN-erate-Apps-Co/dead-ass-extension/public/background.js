chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== 'matchCount') return;
  const tabId = sender.tab?.id;
  if (tabId == null) return;
  chrome.action.setBadgeBackgroundColor({ color: '#e11d48' });
  chrome.action.setBadgeText({
    tabId,
    text: message.count > 0 ? String(message.count) : '',
  });
});

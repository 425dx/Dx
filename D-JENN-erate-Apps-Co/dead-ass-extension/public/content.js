(() => {
  const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  const BANNER_ID = 'deadass-ext-banner';
  const TEXT_ID = 'deadass-ext-text';

  let watched = [];
  let matches = [];
  let banner = null;

  function clearBanner() {
    if (banner) {
      banner.remove();
      banner = null;
    }
  }

  function showBanner(found) {
    if (!banner) {
      banner = document.createElement('div');
      banner.id = BANNER_ID;
      banner.style.cssText =
        'position:fixed;top:16px;right:16px;z-index:2147483647;max-width:340px;padding:12px 14px;' +
        'border-radius:12px;background:#0f172a;color:#fff;font:14px/1.4 system-ui,sans-serif;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.35);display:flex;gap:12px;align-items:flex-start;';

      const text = document.createElement('span');
      text.id = TEXT_ID;

      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = '×';
      close.setAttribute('aria-label', 'Dismiss');
      close.style.cssText =
        'all:unset;cursor:pointer;color:#fda4af;font-size:18px;line-height:1;';
      close.addEventListener('click', clearBanner);

      banner.append(text, close);
      (document.body || document.documentElement).appendChild(banner);
    }

    const label = found.length === 1 ? 'email' : 'emails';
    banner.querySelector('#' + TEXT_ID).textContent =
      'D.E.A.D@$$: this page shows ' + found.length + ' of your watched ' + label + ': ' + found.join(', ');
  }

  function report(count) {
    chrome.runtime.sendMessage({ type: 'matchCount', count }).catch(() => {});
  }

  function scan() {
    if (!watched.length) {
      matches = [];
      clearBanner();
      report(0);
      return;
    }

    const text = document.body ? document.body.innerText : '';
    const found = new Set();
    for (const email of text.match(EMAIL_RE) || []) {
      const lower = email.toLowerCase();
      if (watched.includes(lower)) found.add(lower);
    }

    matches = [...found];
    if (matches.length) showBanner(matches);
    else clearBanner();
    report(matches.length);
  }

  async function loadWatchList() {
    const result = await chrome.storage.local.get({ watchedEmails: [] });
    watched = (result.watchedEmails || []).map((entry) => String(entry).toLowerCase());
    scan();
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.watchedEmails) loadWatchList();
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'scan') {
      scan();
      sendResponse({ matches });
    }
    return true;
  });

  loadWatchList();
})();

// Brand splash shown when the hub opens: /brand/intro.mp4, then /brand/logo.png, then the DJ mark.
(function initSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const video = document.getElementById('splash-video');
  const logo = document.getElementById('splash-logo');
  const mark = document.getElementById('splash-mark');
  let finished = false;
  let timer = null;

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    splash.classList.add('splash--leaving');
    window.setTimeout(() => splash.remove(), 460);
  }

  function arm(ms) {
    window.clearTimeout(timer);
    timer = window.setTimeout(finish, ms);
  }

  function show(stage) {
    video.hidden = stage !== 'video';
    logo.hidden = stage !== 'image';
    mark.hidden = stage !== 'mark';
    if (stage === 'video') {
      arm(12000);
      video.src = '/brand/intro.mp4';
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    } else if (stage === 'image') {
      arm(2400);
      logo.src = '/brand/logo.png';
    } else {
      arm(2000);
    }
  }

  splash.addEventListener('click', finish);
  video.addEventListener('ended', finish);
  video.addEventListener('error', () => {
    if (!finished && !video.hidden) show('image');
  });
  logo.addEventListener('error', () => {
    if (!finished && !logo.hidden) show('mark');
  });
  show('video');
})();

const META = {
  'im-rich-bitch-core': {
    icon: '₿',
    accent: '#f7931a',
    tag: 'Flutter app',
    blurb: 'Mining dashboard: hashrate, shares, uptime and your own public wallet list. Fee 0%.',
    preview: '/previews/im-rich-bitch-core.png',
    open: 'Open dashboard',
  },
  'da-og-guardian': {
    icon: '◎',
    accent: '#2dd4bf',
    tag: 'Flutter app',
    blurb: 'Device dashboard for cameras, GPS, Bluetooth and RF sensors. Sample devices.',
    preview: '/previews/da-og-guardian.png',
    open: 'Open devices',
  },
  'x-act-le': {
    icon: '▣',
    accent: '#60a5fa',
    tag: 'Web app + API',
    blurb: 'Phone-shaped tenant shell. Create tenants and manage members kept apart by tenant.',
    preview: '/previews/x-act-le.png',
    open: 'Open shell',
  },
  'dead-ass-extension': {
    icon: '!',
    accent: '#fb7185',
    tag: 'Chrome extension',
    blurb: 'Warns you when a page shows an email you watch. Checks stay on your device.',
    preview: '/previews/dead-ass-extension-popup.png',
    open: 'Open guide',
  },
};

const appsEl = document.getElementById('apps');
const statusLine = document.getElementById('status-line');
const statusDot = document.getElementById('status-dot');
const lanPanel = document.getElementById('lan-panel');
const lanList = document.getElementById('lan-list');
const shareUrl = document.getElementById('share-url');
const copyBtn = document.getElementById('copy-link');
const copyText = document.getElementById('copy-text');

shareUrl.textContent = window.location.origin + '/';

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.origin + '/');
    copyText.textContent = 'Copied';
  } catch {
    copyText.textContent = 'Select and copy';
  }
  setTimeout(() => {
    copyText.textContent = 'Copy link';
  }, 1600);
});

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderApps(apps) {
  appsEl.replaceChildren();
  for (const app of apps) {
    const meta = META[app.slug] || { icon: '•', accent: '#f7931a', tag: 'App', blurb: '', preview: '', open: 'Open' };
    const card = el('a', 'card');
    card.href = app.url;
    card.style.setProperty('--accent', meta.accent);
    card.setAttribute('aria-label', `${app.name} — ${meta.open}`);

    const media = el('div', 'card__media');
    if (meta.preview) {
      const img = document.createElement('img');
      img.src = meta.preview;
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      media.appendChild(img);
    }
    media.appendChild(el('span', 'card__icon', meta.icon));
    card.appendChild(media);

    const body = el('div', 'card__body');
    body.appendChild(el('span', 'card__tag', meta.tag));
    body.appendChild(el('h3', 'card__name', app.name));
    body.appendChild(el('p', 'card__blurb', meta.blurb));

    if (!app.ready && app.note) body.appendChild(el('p', 'card__note', app.note));

    const foot = el('div', 'card__foot');
    const pill = el('span', `pill ${app.ready ? 'ready' : 'warn'}`, app.ready ? 'Ready' : 'Needs build');
    foot.appendChild(pill);
    foot.appendChild(el('span', 'open', `${meta.open} →`));
    body.appendChild(foot);
    card.appendChild(body);
    appsEl.appendChild(card);
  }
}

function setStatus(text, ok) {
  statusLine.textContent = text;
  statusDot.className = `dot ${ok ? 'ok' : 'warn'}`;
}

async function load() {
  try {
    const res = await fetch('/api/hub/status', { cache: 'no-store' });
    if (!res.ok) throw new Error(`Status request failed (${res.status})`);
    const data = await res.json();
    renderApps(data.apps);
    const ready = data.apps.filter((app) => app.ready).length;
    setStatus(`${ready} of ${data.apps.length} apps ready on this hub`, ready === data.apps.length);

    const lan = (data.lan || []).filter((url) => !url.includes('127.0.0.1'));
    if (lan.length) {
      lanList.replaceChildren(
        ...lan.map((url) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = url + '/';
          a.textContent = url;
          li.appendChild(a);
          return li;
        }),
      );
      lanPanel.hidden = false;
    } else {
      lanPanel.hidden = true;
    }
  } catch (err) {
    appsEl.replaceChildren(el('p', 'hint', `Could not load app status: ${err.message}`));
    setStatus('Hub server not responding', false);
  }
}

document.getElementById('refresh').addEventListener('click', load);
load();
setInterval(load, 20000);

// D*JENNerate APPS.Co default splash (plain HTML template).
// Shows brand/intro.mp4 muted, then brand/logo.png, then the "DJ" mark.
// Click or tap skips. Ends when the video ends or after 12 seconds.
// Paths are relative to the HTML page: serve brand/intro.mp4 and brand/logo.png next to it.
(function initBrandSplash() {
  const splash = document.getElementById('brand-splash');
  if (!splash) return;
  const video = splash.querySelector('[data-brand-video]');
  const logo = splash.querySelector('[data-brand-logo]');
  const mark = splash.querySelector('[data-brand-mark]');
  const appName = splash.getAttribute('data-app');
  const appLabel = splash.querySelector('[data-brand-app]');
  if (appName && appLabel) appLabel.textContent = appName;
  let finished = false;
  let timer = null;

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    splash.classList.add('brand-splash--leaving');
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
      video.src = 'brand/intro.mp4';
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    } else if (stage === 'image') {
      arm(2400);
      logo.src = 'brand/logo.png';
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

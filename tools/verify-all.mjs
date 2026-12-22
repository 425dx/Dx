// Verifies the preview hub and all five app types in Chromium, and refreshes previews/.
//   cd tools && npm run verify
//
// - Starts a temporary hub on VERIFY_PORT (default 3100) with the X ACT LE API on VERIFY_API_PORT (default 8789).
// - Checks both Flutter web builds, the 20X suite static web apps (splash, click to skip, app stage
//   renders, screenshot), X ACT LE (UI + proxied API), and the Chrome extension (loads dist/ unpacked,
//   adds a watched email, checks the banner and the badge on a test page). The dashboard check runs
//   last so hub.png shows the fresh app previews.
// - Saves screenshots to previews/.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brandSplashProblems } from './brand-splash.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const extDist = path.join(repoRoot, 'D-JENN-erate-Apps-Co', 'dead-ass-extension', 'dist');
const previewsDir = path.join(repoRoot, 'previews');
fs.mkdirSync(previewsDir, { recursive: true });

const HUB_PORT = Number(process.env.VERIFY_PORT || 3100);
const API_PORT = Number(process.env.VERIFY_API_PORT || 8789);
const HUB_URL = `http://127.0.0.1:${HUB_PORT}`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const results = [];
async function check(name, fn) {
  try {
    const note = await fn();
    results.push({ name, ok: true, note: note || '' });
    console.log(`  PASS  ${name}${note ? ` — ${note}` : ''}`);
  } catch (err) {
    const note = String(err.message || err).split('\n')[0];
    results.push({ name, ok: false, note });
    console.log(`  FAIL  ${name} — ${note}`);
  }
}

async function waitForHub(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${HUB_URL}/api/hub/status`);
      if (res.ok) return await res.json();
    } catch {
      // not up yet
    }
    await sleep(250);
  }
  throw new Error('The hub did not start. Check that node tools/hub/server.mjs runs.');
}

const chromiumArgs = [
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--enable-unsafe-swiftshader',
  '--use-gl=angle',
  '--use-angle=swiftshader',
];

async function launchChromium() {
  try {
    return await chromium.launch({ headless: true, channel: 'chromium', args: chromiumArgs });
  } catch {
    try {
      return await chromium.launch({ headless: true, args: chromiumArgs });
    } catch (err) {
      throw new Error(
        `Chromium could not start. Run "cd tools && npx playwright install chromium" ` +
          `(on Linux also "sudo npx playwright install-deps chromium"). ${String(err.message).split('\n')[0]}`,
      );
    }
  }
}

const hubProc = spawn(process.execPath, [path.join(__dirname, 'hub', 'server.mjs')], {
  env: { ...process.env, PORT: String(HUB_PORT), API_PORT: String(API_PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});
hubProc.stdout.on('data', (data) => {
  for (const line of String(data).split('\n').filter(Boolean)) console.log(`[hub] ${line}`);
});
hubProc.stderr.on('data', (data) => process.stderr.write(`[hub] ${data}`));

let browser = null;

try {
  console.log('Starting checks...');
  const status = await waitForHub();
  await sleep(900); // let the X ACT LE API child come up
  const brandVideo = Boolean(status.brand && status.brand.video);

  for (const app of status.apps) {
    await check(`hub status: ${app.slug}`, async () => {
      assert(app.ready, app.note || 'App is not ready. Run: node tools/build-all.mjs');
      return 'ready';
    });
  }

  await check('brand splash rule: D*JENNerate animation template in every app', async () => {
    const problems = brandSplashProblems();
    assert(problems.length === 0, problems.join('; '));
    return 'template synced; intro.mp4 + logo.png in every built app';
  });

  browser = await launchChromium();

  for (const slug of ['im-rich-bitch-core', 'da-og-guardian']) {
    await check(`flutter app: ${slug}`, async () => {
      const page = await browser.newPage({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 2 });
      const errors = [];
      page.on('pageerror', (err) => errors.push(String(err)));
      await page.goto(`${HUB_URL}/apps/${slug}/`, { waitUntil: 'load', timeout: 30000 });
      await page.waitForSelector('flutter-view', { timeout: 25000 });
      await sleep(brandVideo ? 13000 : 4600); // brand splash closes, then app
      await page.screenshot({ path: path.join(previewsDir, `${slug}.png`) });
      assert(errors.length === 0, `page error: ${errors[0]}`);
      await page.close();
      return 'rendered, screenshot saved';
    });
  }

  const staticApps = status.apps.filter((app) => app.kind === 'static');
  for (const app of staticApps) {
    await check(`static app: ${app.slug}`, async () => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      const errors = [];
      page.on('pageerror', (err) => errors.push(String(err)));
      await page.goto(`${HUB_URL}/apps/${app.slug}/`, { waitUntil: 'load', timeout: 30000 });
      await page.waitForSelector('.brand-splash', { timeout: 8000 });
      const videoSrc = await page.locator('.brand-splash video').getAttribute('src');
      assert(
        videoSrc && videoSrc.includes('brand/intro.mp4'),
        `splash video src: ${videoSrc} (expected brand/intro.mp4)`,
      );
      const splashApp = await page.locator('.brand-splash').getAttribute('data-app');
      assert(splashApp === app.name, `splash app name "${splashApp}" does not match "${app.name}"`);
      await page.click('.brand-splash');
      await page.waitForSelector('.brand-splash', { state: 'detached', timeout: 5000 });
      const heading = page.locator('#activeAppStage h1');
      await heading.waitFor({ timeout: 15000 });
      const title = (await heading.innerText()).trim();
      assert(title === app.name, `app stage title "${title}" does not match "${app.name}"`);
      await sleep(400);
      await page.screenshot({ path: path.join(previewsDir, `${app.slug}.png`) });
      assert(errors.length === 0, `page error: ${errors[0]}`);
      await page.close();
      return 'splash skipped, app stage rendered, screenshot saved';
    });
  }

  await check('x-act-le: UI and API through the hub', async () => {
    const page = await browser.newPage({ viewport: { width: 900, height: 940 }, deviceScaleFactor: 2 });
    await page.goto(`${HUB_URL}/apps/x-act-le/`, { waitUntil: 'load' });
    await page.waitForSelector('.brand-splash', { timeout: 5000 });
    await page.waitForSelector('.brand-splash', { state: 'detached', timeout: 16000 });
    await page.waitForSelector('.chip', { timeout: 10000 });
    const chips = await page.locator('.chip').allInnerTexts();
    assert(
      chips.some((text) => text.includes('Northwind')),
      `tenant chips missing seed data: ${chips.join(', ')}`,
    );
    await sleep(300);
    await page.screenshot({ path: path.join(previewsDir, 'x-act-le.png') });
    await page.close();

    const created = await fetch(`${HUB_URL}/apps/x-act-le/api/tenants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Verify Temp', plan: 'starter' }),
    });
    assert(created.status === 201, `create tenant failed (${created.status})`);
    const tenant = await created.json();
    const removed = await fetch(`${HUB_URL}/apps/x-act-le/api/tenants/${tenant.id}`, {
      method: 'DELETE',
    });
    assert(removed.ok, `delete tenant failed (${removed.status})`);
    return `${chips.length} tenants listed, create/delete via hub API ok`;
  });

  await check('chrome extension: unpacked load, popup, banner, badge', async () => {
    const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'djennerate-ext-'));
    const testServer = http.createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(
        '<!doctype html><html><head><meta charset="utf-8"><title>Test page</title></head>' +
          '<body style="font-family: system-ui; padding: 40px;"><h1>Profile page</h1>' +
          '<p>Contact: test@example.com</p></body></html>',
      );
    });
    await new Promise((resolve) => testServer.listen(0, '127.0.0.1', resolve));
    const testPort = testServer.address().port;
    let context = null;
    try {
      context = await chromium.launchPersistentContext(profileDir, {
        channel: 'chromium',
        headless: true,
        args: [
          ...chromiumArgs,
          `--disable-extensions-except=${extDist}`,
          `--load-extension=${extDist}`,
        ],
        viewport: { width: 420, height: 680 },
        deviceScaleFactor: 2,
      });

      let [worker] = context.serviceWorkers();
      if (!worker) worker = await context.waitForEvent('serviceworker', { timeout: 15000 });
      const extensionId = new URL(worker.url()).host;

      const popup = await context.newPage();
      await popup.goto(`chrome-extension://${extensionId}/popup.html`);
      await popup.waitForSelector('.brand-splash', { timeout: 8000 });
      const splashSrc = await popup.locator('.brand-splash video').getAttribute('src');
      assert(
        splashSrc && splashSrc.endsWith('brand/intro.mp4'),
        `extension popup splash video src: ${splashSrc}`,
      );
      await popup.click('.brand-splash');
      await popup.waitForSelector('.brand-splash', { state: 'detached', timeout: 5000 });
      await popup.waitForSelector('#watch-email');
      await popup.fill('#watch-email', 'test@example.com');
      await popup.click('button[type=submit]');
      await popup.waitForSelector('text=test@example.com');
      const items = await popup.locator('ul li').count();
      assert(items === 1, `expected 1 watched email, found ${items}`);
      await popup.waitForTimeout(700);
      await popup.screenshot({ path: path.join(previewsDir, 'dead-ass-extension-popup.png') });

      const testPage = await context.newPage();
      await testPage.goto(`http://127.0.0.1:${testPort}/`);
      await testPage.waitForSelector('#deadass-ext-banner', { timeout: 8000 });
      const bannerText = (await testPage.textContent('#deadass-ext-text')) || '';
      assert(
        bannerText.includes('test@example.com'),
        `banner did not mention the watched email: ${bannerText}`,
      );
      await testPage.screenshot({ path: path.join(previewsDir, 'dead-ass-extension-banner.png') });

      const badges = await worker.evaluate(async () => {
        const tabs = await chrome.tabs.query({});
        const out = [];
        for (const tab of tabs) out.push(await chrome.action.getBadgeText({ tabId: tab.id }));
        return out;
      });
      assert(badges.includes('1'), `toolbar badge did not show 1: ${JSON.stringify(badges)}`);
      return `popup watch list: ${items}, banner and badge ok`;
    } finally {
      if (context) await context.close().catch(() => {});
      testServer.close();
      fs.rmSync(profileDir, { recursive: true, force: true });
    }
  });
  await check('hub dashboard', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(`${HUB_URL}/`, { waitUntil: 'load' });
    await page.waitForSelector('#splash', { timeout: 4000 });
    await page.waitForSelector('#splash', { state: 'detached', timeout: 16000 });
    await page.waitForSelector('.card', { timeout: 10000 });
    const cards = await page.locator('.card').count();
    const expected = status.apps.length;
    assert(cards === expected, `expected ${expected} app cards, found ${cards}`);
    const statusText = await page.locator('#status-line').innerText();
    assert(statusText.includes(`${expected} of ${expected} apps ready`), `status line: ${statusText}`);
    await sleep(600); // card preview images load
    await page.screenshot({ path: path.join(previewsDir, 'hub.png'), fullPage: true });
    await page.close();
    return `${cards} app cards`;
  });
} catch (err) {
  results.push({ name: 'verify runner', ok: false, note: String(err.message || err) });
  console.error(`\nFAILED: ${err.message || err}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  hubProc.kill('SIGTERM');
  await sleep(400);
}

const failed = results.filter((item) => !item.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots are in previews/.`);
if (failed.length) {
  for (const item of failed) console.log(`  FAILED: ${item.name} — ${item.note}`);
  process.exitCode = 1;
}

// Preview Hub: serves the dashboard and every app from one port.
//   node tools/hub/server.mjs            -> http://localhost:3000
//   PORT=8080 node tools/hub/server.mjs  -> another port
//
// Apps are discovered from D-JENN-erate-Apps-Co/<slug>/ on every request (see tools/brand-splash.mjs):
//   pubspec.yaml              -> Flutter web app, served from build/web
//   public/manifest.json      -> Chrome extension, served from dist/ with an install guide page
//   server/index.js           -> web app with its own API: dist/ plus /api proxied to the app server
//   src/app.html              -> static HTML app (own build script inlines the brand splash), served from dist/
//   package.json (other)      -> web app, served from dist/
// Optional app info: <slug>/hub.json { name, tag, blurb, icon, accent, preview, open }.
//
// Routes:
//   /                          hub dashboard
//   /apps/<slug>/              app (Flutter, web, extension guide)
//   /apps/<slug>/api/...       API passthrough for apps that have server/index.js
//   /downloads/<slug>.zip      unpacked extension as a zip
//   /previews/<file>           screenshots
//   /brand/<file>              company logo / intro video
//   /api/hub/status            app status and access URLs
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { brandDir, companyDir, discoverApps } from '../brand-splash.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toolsDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(toolsDir, '..');
const publicDir = path.join(__dirname, 'public');
const previewsDir = path.join(repoRoot, 'previews');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const API_PORT = Number(process.env.API_PORT || 8787);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const DEFAULT_TAGS = {
  flutter: 'Flutter app',
  extension: 'Chrome extension',
  api: 'Web app + API',
  static: 'Static web app',
  web: 'Web app',
};

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function prettifyName(text) {
  return String(text)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

// App display name: hub.json, then the splash appName in the app source, then the manifest name.
function sourceAppName(app) {
  if (app.kind === 'flutter') {
    const main = path.join(app.dir, 'lib', 'main.dart');
    if (fs.existsSync(main)) {
      const match = fs.readFileSync(main, 'utf8').match(/appName:\s*'([^']+)'/);
      if (match) return match[1];
    }
    const pubspec = fs.readFileSync(path.join(app.dir, 'pubspec.yaml'), 'utf8');
    const match = pubspec.match(/^name:\s*(\S+)/m);
    return match ? match[1] : null;
  }
  const pkg = readJson(path.join(app.dir, 'package.json')) || {};
  const srcDir = path.join(app.dir, 'src');
  if (fs.existsSync(srcDir)) {
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = entry.name;
      if (!entry.isFile() || !/\.(jsx?|tsx?)$/.test(name) || name === 'BrandSplash.jsx') continue;
      const match = fs.readFileSync(path.join(srcDir, name), 'utf8').match(/<BrandSplash[^>]*?appName="([^"]+)"/);
      if (match) return match[1];
    }
  }
  return pkg.name || null;
}

function describeApp(app) {
  const hub = readJson(path.join(app.dir, 'hub.json')) || {};
  const rawName = hub.name || sourceAppName(app) || app.slug;
  const name = /[_-]/.test(rawName) ? prettifyName(rawName) : rawName;
  const previewFile = path.join(previewsDir, `${app.slug}.png`);
  return {
    slug: app.slug,
    name,
    kind: app.kind,
    dir: app.dir,
    webDir: app.kind === 'flutter' ? path.join(app.dir, 'build', 'web') : path.join(app.dir, 'dist'),
    distDir: path.join(app.dir, 'dist'),
    icon: hub.icon || '•',
    accent: hub.accent || '#f7931a',
    tag: hub.tag || DEFAULT_TAGS[app.kind] || 'App',
    blurb: hub.blurb || '',
    preview: hub.preview !== undefined ? hub.preview : fs.existsSync(previewFile) ? `/previews/${app.slug}.png` : '',
    open: hub.open || (app.kind === 'extension' ? 'Open guide' : 'Open'),
  };
}

function getApps() {
  return discoverApps().map(describeApp);
}

function sendText(res, status, text) {
  const body = Buffer.from(String(text), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
  });
  res.end(body);
}

function sendJson(res, status, data) {
  const body = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendFile(res, filePath, req, cacheControl = 'no-cache') {
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': data.length,
    'Cache-Control': cacheControl,
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}

function serveStaticDir(rootDir, relPath, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendText(res, 405, 'Method not allowed');
  let decoded;
  try {
    decoded = decodeURIComponent(relPath);
  } catch {
    return sendText(res, 400, 'Bad request');
  }
  if (decoded.includes('\0')) return sendText(res, 400, 'Bad request');

  let filePath = path.resolve(rootDir, '.' + path.sep + decoded);
  if (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep)) {
    return sendText(res, 403, 'Forbidden');
  }

  let stat = null;
  try {
    stat = fs.statSync(filePath);
  } catch {
    stat = null;
  }

  if (stat && stat.isDirectory()) {
    const indexFile = path.join(filePath, 'index.html');
    if (!fs.existsSync(indexFile)) return sendText(res, 404, 'Not found');
    filePath = indexFile;
  } else if (!stat) {
    const indexFile = path.join(rootDir, 'index.html');
    if (!fs.existsSync(indexFile)) {
      return sendText(res, 404, 'This app is not built yet. Run: node tools/build-all.mjs');
    }
    filePath = indexFile;
  }

  const ext = path.extname(filePath).toLowerCase();
  const cache = ext === '.html' || ext === '.js' || ext === '.json' ? 'no-cache' : 'public, max-age=3600';
  sendFile(res, filePath, req, cache);
}

// Extension guide page: tools/hub/public/extension.html with the app slug and name filled in.
function serveExtensionGuide(app, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendText(res, 405, 'Method not allowed');
  const template = fs.readFileSync(path.join(publicDir, 'extension.html'), 'utf8');
  const html = template
    .replaceAll('dead-ass-extension', () => app.slug)
    .replaceAll('D.E.A.D@$$', () => app.name);
  const body = Buffer.from(html, 'utf8');
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

function isApiUp(port) {
  return new Promise((resolve) => {
    const req = http.get(
      { host: '127.0.0.1', port, path: '/api/tenants', timeout: 800 },
      (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      },
    );
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

function proxyApi(req, res, apiPath, port) {
  const proxyReq = http.request(
    {
      host: '127.0.0.1',
      port,
      path: `/api${apiPath}`,
      method: req.method,
      headers: { ...req.headers, host: `127.0.0.1:${port}` },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      sendJson(res, 502, { error: 'The app API is not running. Restart the hub: node tools/hub/server.mjs' });
    } else {
      res.end();
    }
  });
  req.pipe(proxyReq);
}

// Minimal ZIP writer (deflate + UTF-8 names) so extensions can be downloaded without extra packages.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const time =
    ((date.getHours() & 0x1f) << 11) |
    ((date.getMinutes() & 0x3f) << 5) |
    ((date.getSeconds() >> 1) & 0x1f);
  const day =
    (((date.getFullYear() - 1980) & 0x7f) << 9) |
    (((date.getMonth() + 1) & 0x0f) << 5) |
    (date.getDate() & 0x1f);
  return { time, day };
}

function listFiles(dir, base = '', out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) listFiles(full, rel, out);
    else if (entry.isFile()) out.push({ full, rel });
  }
  return out;
}

function buildZip(rootDir) {
  const files = listFiles(rootDir);
  const localParts = [];
  const centralParts = [];
  const { time, day } = dosDateTime(new Date());
  let offset = 0;

  for (const file of files) {
    const data = fs.readFileSync(file.full);
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = compressed.length < data.length;
    const payload = useDeflate ? compressed : data;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(data);
    const name = Buffer.from(file.rel, 'utf8');

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, payload);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);

    offset += local.length + name.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, end]);
}

function lanUrls() {
  const urls = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const addr of list || []) {
      if (addr.family === 'IPv4' && !addr.internal) urls.push(`http://${addr.address}:${PORT}`);
    }
  }
  return urls;
}

// Each app with server/index.js gets its own port: API_PORT, API_PORT + 1, ...
function apiPortFor(apps, slug) {
  const slugs = apps.filter((app) => app.kind === 'api').map((app) => app.slug);
  const index = slugs.indexOf(slug);
  return API_PORT + (index < 0 ? 0 : index);
}

const apiProcs = new Map(); // slug -> { proc, port }
let shuttingDown = false;

function startApi(app, port) {
  const proc = spawn(process.execPath, ['server/index.js'], {
    cwd: app.dir,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  apiProcs.set(app.slug, { proc, port });
  proc.stdout.on('data', (data) => {
    for (const line of String(data).split('\n').filter(Boolean)) console.log(`[${app.slug}] ${line}`);
  });
  proc.stderr.on('data', (data) => {
    process.stderr.write(`[${app.slug}] ${data}`);
  });
  proc.on('error', (err) => {
    console.error(`[${app.slug}] could not start: ${err.message}`);
  });
  proc.on('exit', (code) => {
    apiProcs.delete(app.slug);
    if (!shuttingDown) {
      console.error(`[${app.slug}] API stopped (code ${code}). Restarting in 2 seconds.`);
      setTimeout(() => {
        if (!shuttingDown) ensureApis(getApps());
      }, 2000);
    }
  });
}

// Start an API server for every discovered app that has one. New apps start without a hub restart.
function ensureApis(apps) {
  for (const app of apps) {
    if (app.kind !== 'api' || apiProcs.has(app.slug)) continue;
    if (!fs.existsSync(path.join(app.dir, 'server', 'index.js'))) continue;
    startApi(app, apiPortFor(apps, app.slug));
  }
}

async function statusPayload(req) {
  const apps = getApps();
  ensureApis(apps);
  const apiUp = new Map();
  for (const app of apps.filter((item) => item.kind === 'api')) {
    apiUp.set(app.slug, await isApiUp(apiPortFor(apps, app.slug)));
  }
  const list = apps.map((app) => {
    let ready = false;
    let note = '';
    if (app.kind === 'extension') {
      ready = fs.existsSync(path.join(app.distDir, 'manifest.json'));
      if (!ready) note = `Build it: node tools/build-all.mjs ${app.slug}`;
    } else if (app.kind === 'api') {
      const built = fs.existsSync(path.join(app.webDir, 'index.html'));
      const up = apiUp.get(app.slug);
      ready = built && up;
      if (!built) note = `Build it: node tools/build-all.mjs ${app.slug}`;
      else if (!up) note = 'API is not running yet. Restart the hub.';
    } else {
      ready = fs.existsSync(path.join(app.webDir, 'index.html'));
      if (!ready) note = `Build it: node tools/build-all.mjs ${app.slug}`;
    }
    return {
      slug: app.slug,
      name: app.name,
      kind: app.kind,
      ready,
      note,
      url: `/apps/${app.slug}/`,
      icon: app.icon,
      accent: app.accent,
      tag: app.tag,
      blurb: app.blurb,
      preview: app.preview,
      open: app.open,
    };
  });
  const brand = {
    logo: fs.existsSync(path.join(brandDir, 'logo.png')),
    video:
      fs.existsSync(path.join(brandDir, 'intro.mp4')) ||
      fs.existsSync(path.join(brandDir, 'intro.webm')),
  };
  return {
    name: 'D*JENNerate APPS.Co Preview Hub',
    port: PORT,
    host: req.headers.host || `localhost:${PORT}`,
    lan: lanUrls(),
    brand,
    apps: list,
  };
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/api/hub/status') {
    return sendJson(res, 200, await statusPayload(req));
  }

  if (pathname === '/' || pathname === '/index.html') {
    return serveStaticDir(publicDir, 'index.html', req, res);
  }

  if (pathname === '/hub.css' || pathname === '/hub.js' || pathname === '/extension.html') {
    return serveStaticDir(publicDir, pathname.slice(1), req, res);
  }

  if (pathname === '/previews' || pathname.startsWith('/previews/')) {
    return serveStaticDir(previewsDir, pathname.slice('/previews/'.length), req, res);
  }

  if (pathname === '/brand' || pathname.startsWith('/brand/')) {
    return serveStaticDir(brandDir, pathname.slice('/brand/'.length), req, res);
  }

  const apps = getApps();
  ensureApis(apps);

  const zipMatch = pathname.match(/^\/downloads\/([^/]+)\.zip$/);
  if (zipMatch) {
    const extApp = apps.find((app) => app.kind === 'extension' && app.slug === zipMatch[1]);
    if (!extApp) return sendText(res, 404, 'Not found');
    if (!fs.existsSync(path.join(extApp.distDir, 'manifest.json'))) {
      return sendText(res, 503, `The extension is not built yet. Run: node tools/build-all.mjs ${extApp.slug}`);
    }
    const zip = buildZip(extApp.distDir);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${extApp.slug}.zip"`,
      'Content-Length': zip.length,
      'Cache-Control': 'no-store',
    });
    return res.end(zip);
  }

  const app = apps.find((item) => pathname === `/apps/${item.slug}` || pathname.startsWith(`/apps/${item.slug}/`));
  if (app) {
    const base = `/apps/${app.slug}/`;
    if (pathname === `/apps/${app.slug}`) {
      res.writeHead(308, { Location: base });
      return res.end();
    }
    const rest = pathname.slice(base.length);

    if (app.kind === 'extension') {
      // Guide page at /apps/<slug>/, raw unpacked extension files under /apps/<slug>/dist/.
      if (rest === 'dist' || rest.startsWith('dist/')) {
        return serveStaticDir(app.distDir, rest.slice('dist/'.length), req, res);
      }
      return serveExtensionGuide(app, req, res);
    }

    if (app.kind === 'api' && (rest === 'api' || rest.startsWith('api/'))) {
      return proxyApi(req, res, '/' + rest.slice(4), apiPortFor(apps, app.slug));
    }

    return serveStaticDir(app.webDir, rest, req, res);
  }

  return sendText(res, 404, 'Not found');
}

startApiForBoot();

function startApiForBoot() {
  ensureApis(getApps());
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) sendText(res, 500, 'Server error');
    else res.end();
  });
});

server.listen(PORT, HOST, () => {
  console.log(`\nD*JENNerate APPS.Co Preview Hub`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const url of lanUrls()) console.log(`  Network: ${url}`);
  const apis = getApps().filter((app) => app.kind === 'api');
  for (const app of apis) console.log(`  ${app.slug} API on 127.0.0.1:${apiPortFor(getApps(), app.slug)}`);
  console.log('');
});

function shutdown() {
  shuttingDown = true;
  for (const { proc } of apiProcs.values()) {
    if (proc && !proc.killed) proc.kill();
  }
  apiProcs.clear();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 600).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

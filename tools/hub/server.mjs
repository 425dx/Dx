// Preview Hub: serves the dashboard and all four apps from one port.
//   node tools/hub/server.mjs            -> http://localhost:3000
//   PORT=8080 node tools/hub/server.mjs  -> another port
//
// Routes:
//   /                              hub dashboard
//   /apps/im-rich-bitch-core/      Flutter web build
//   /apps/da-og-guardian/          Flutter web build
//   /apps/x-act-le/                React shell + proxied API (/apps/x-act-le/api/...)
//   /apps/dead-ass-extension/      extension guide page
//   /downloads/dead-ass-extension.zip
//   /previews/<file>               screenshots
//   /brand/<file>                  company logo / intro video
//   /api/hub/status                app status and access URLs
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toolsDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(toolsDir, '..');
const companyDir = path.join(repoRoot, 'D-JENN-erate-Apps-Co');
const publicDir = path.join(__dirname, 'public');
const previewsDir = path.join(repoRoot, 'previews');
const brandDir = path.join(companyDir, 'brand');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const API_PORT = Number(process.env.API_PORT || 8787);

const APPS = [
  {
    slug: 'im-rich-bitch-core',
    name: 'I.M R.I.C.H Bit.C.H',
    kind: 'flutter',
    webDir: path.join(companyDir, 'im-rich-bitch-core', 'build', 'web'),
  },
  {
    slug: 'da-og-guardian',
    name: 'Da OG',
    kind: 'flutter',
    webDir: path.join(companyDir, 'da-og-guardian', 'build', 'web'),
  },
  {
    slug: 'x-act-le',
    name: 'X ACT LE',
    kind: 'x-act-le',
    webDir: path.join(companyDir, 'x-act-le', 'dist'),
  },
  {
    slug: 'dead-ass-extension',
    name: 'D.E.A.D@$$',
    kind: 'extension',
    distDir: path.join(companyDir, 'dead-ass-extension', 'dist'),
  },
];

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
};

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

function isApiUp() {
  return new Promise((resolve) => {
    const req = http.get(
      { host: '127.0.0.1', port: API_PORT, path: '/api/tenants', timeout: 800 },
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

function proxyXactApi(req, res, apiPath) {
  const proxyReq = http.request(
    {
      host: '127.0.0.1',
      port: API_PORT,
      path: `/api${apiPath}`,
      method: req.method,
      headers: { ...req.headers, host: `127.0.0.1:${API_PORT}` },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on('error', () => {
    if (!res.headersSent) {
      sendJson(res, 502, { error: 'X ACT LE API is not running. Start the hub with: node tools/hub/server.mjs' });
    } else {
      res.end();
    }
  });
  req.pipe(proxyReq);
}

// Minimal ZIP writer (deflate + UTF-8 names) so the extension can be downloaded without extra packages.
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

async function statusPayload(req) {
  const apiUp = await isApiUp();
  const apps = [];
  for (const app of APPS) {
    let ready = false;
    let note = '';
    let url = `/apps/${app.slug}/`;
    if (app.kind === 'flutter') {
      ready = fs.existsSync(path.join(app.webDir, 'index.html'));
      if (!ready) note = `Build it: node tools/build-all.mjs ${app.slug}`;
    } else if (app.kind === 'x-act-le') {
      const built = fs.existsSync(path.join(app.webDir, 'index.html'));
      ready = built && apiUp;
      if (!built) note = 'Build it: node tools/build-all.mjs x-act-le';
      else if (!apiUp) note = 'API is not running yet. Restart the hub.';
    } else if (app.kind === 'extension') {
      ready = fs.existsSync(path.join(app.distDir, 'manifest.json'));
      if (!ready) note = 'Build it: node tools/build-all.mjs dead-ass-extension';
      url = '/apps/dead-ass-extension/';
    }
    apps.push({ slug: app.slug, name: app.name, kind: app.kind, ready, note, url });
  }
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
    apps,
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

  if (pathname === '/downloads/dead-ass-extension.zip') {
    const extApp = APPS.find((app) => app.slug === 'dead-ass-extension');
    if (!fs.existsSync(path.join(extApp.distDir, 'manifest.json'))) {
      return sendText(res, 503, 'The extension is not built yet. Run: node tools/build-all.mjs dead-ass-extension');
    }
    const zip = buildZip(extApp.distDir);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="dead-ass-extension.zip"',
      'Content-Length': zip.length,
      'Cache-Control': 'no-store',
    });
    return res.end(zip);
  }

  if (pathname === '/apps/dead-ass-extension' || pathname === '/apps/dead-ass-extension/') {
    return serveStaticDir(publicDir, 'extension.html', req, res);
  }
  if (pathname === '/apps/dead-ass-extension/dist' || pathname.startsWith('/apps/dead-ass-extension/dist/')) {
    // Raw files of the unpacked extension, handy for loading on another machine.
    const extApp = APPS.find((app) => app.slug === 'dead-ass-extension');
    return serveStaticDir(extApp.distDir, pathname.slice('/apps/dead-ass-extension/dist/'.length), req, res);
  }

  const app = APPS.find((item) => pathname === `/apps/${item.slug}` || pathname.startsWith(`/apps/${item.slug}/`));
  if (app) {
    const base = `/apps/${app.slug}/`;
    if (pathname === `/apps/${app.slug}`) {
      res.writeHead(308, { Location: base });
      return res.end();
    }
    const rest = pathname.slice(base.length);

    if (app.kind === 'extension') {
      return serveStaticDir(publicDir, 'extension.html', req, res);
    }

    if (app.kind === 'x-act-le' && (rest === 'api' || rest.startsWith('api/'))) {
      return proxyXactApi(req, res, '/' + rest.slice(4));
    }

    return serveStaticDir(app.webDir, rest, req, res);
  }

  return sendText(res, 404, 'Not found');
}

// X ACT LE API child process (started on an internal port, killed with the hub).
let xactProc = null;
let shuttingDown = false;

function startXact() {
  xactProc = spawn(process.execPath, ['server/index.js'], {
    cwd: path.join(companyDir, 'x-act-le'),
    env: { ...process.env, PORT: String(API_PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  xactProc.stdout.on('data', (data) => {
    for (const line of String(data).split('\n').filter(Boolean)) console.log(`[x-act-le] ${line}`);
  });
  xactProc.stderr.on('data', (data) => {
    process.stderr.write(`[x-act-le] ${data}`);
  });
  xactProc.on('error', (err) => {
    console.error(`[x-act-le] could not start: ${err.message}`);
  });
  xactProc.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`[x-act-le] API stopped (code ${code}). Restarting in 2 seconds.`);
      setTimeout(startXact, 2000);
    }
  });
}

startXact();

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
  console.log(`  X ACT LE API on 127.0.0.1:${API_PORT}\n`);
});

function shutdown() {
  shuttingDown = true;
  if (xactProc && !xactProc.killed) xactProc.kill();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 600).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

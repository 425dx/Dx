import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const dataDir = path.join(root, 'data');
const dbPath = path.join(dataDir, 'xactle.db');
const port = Number(process.env.PORT || 3000);

fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS tenants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    plan TEXT NOT NULL DEFAULT 'starter',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (tenant_id, email)
  );
`);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = new Set(['owner', 'admin', 'member']);
const PLANS = new Set(['starter', 'pro']);

const countTenants = db.prepare('SELECT COUNT(*) AS n FROM tenants');
if (countTenants.get().n === 0) {
  const seedTenant = db.prepare('INSERT INTO tenants (name, plan) VALUES (?, ?)');
  const seedMember = db.prepare(
    'INSERT INTO members (tenant_id, name, email, role) VALUES (?, ?, ?, ?)',
  );
  const a = seedTenant.run('Northwind', 'pro').lastInsertRowid;
  seedMember.run(a, 'Ada Lovelace', 'ada@northwind.test', 'owner');
  seedMember.run(a, 'Grace Hopper', 'grace@northwind.test', 'member');
  const b = seedTenant.run('Solo Dev', 'starter').lastInsertRowid;
  seedMember.run(b, 'Sam Rivera', 'sam@solo.test', 'owner');
}

const listTenants = db.prepare(`
  SELECT t.id, t.name, t.plan, t.created_at,
         (SELECT COUNT(*) FROM members m WHERE m.tenant_id = t.id) AS member_count
  FROM tenants t
  ORDER BY t.id
`);
const getTenant = db.prepare('SELECT id, name, plan, created_at FROM tenants WHERE id = ?');
const insertTenant = db.prepare('INSERT INTO tenants (name, plan) VALUES (?, ?)');
const deleteTenantStmt = db.prepare('DELETE FROM tenants WHERE id = ?');
const listMembers = db.prepare(
  'SELECT id, tenant_id, name, email, role, created_at FROM members WHERE tenant_id = ? ORDER BY id',
);
const insertMember = db.prepare(
  'INSERT INTO members (tenant_id, name, email, role) VALUES (?, ?, ?, ?)',
);
const deleteMemberStmt = db.prepare('DELETE FROM members WHERE tenant_id = ? AND id = ?');

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function parseId(value) {
  if (!/^\d+$/.test(value)) return null;
  return Number(value);
}

function tenantView(id) {
  const tenant = getTenant.get(id);
  if (!tenant) return null;
  return { tenant, members: listMembers.all(id) };
}

async function handleApi(req, res, segments) {
  const method = req.method;

  if (segments[0] !== 'tenants') return sendJson(res, 404, { error: 'Not found.' });
  segments = segments.slice(1);

  if (segments.length === 0) {
    if (method === 'GET') return sendJson(res, 200, listTenants.all());
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    const body = await readJson(req);
    const name = String(body.name ?? '').trim();
    const plan = String(body.plan ?? 'starter').trim().toLowerCase();
    if (!name) return sendJson(res, 400, { error: 'Tenant name is required.' });
    if (name.length > 60) return sendJson(res, 400, { error: 'Tenant name is too long.' });
    if (!PLANS.has(plan)) return sendJson(res, 400, { error: 'Unknown plan.' });
    try {
      const info = insertTenant.run(name, plan);
      return sendJson(res, 201, getTenant.get(info.lastInsertRowid));
    } catch (err) {
      if (String(err.message).includes('UNIQUE')) {
        return sendJson(res, 409, { error: 'A tenant with that name already exists.' });
      }
      throw err;
    }
  }

  const tenantId = parseId(segments[0]);
  if (tenantId == null) return sendJson(res, 400, { error: 'Invalid tenant id.' });

  if (segments.length === 1) {
    if (method === 'GET') {
      const view = tenantView(tenantId);
      if (!view) return sendJson(res, 404, { error: 'Tenant not found.' });
      return sendJson(res, 200, view);
    }
    if (method === 'DELETE') {
      const result = deleteTenantStmt.run(tenantId);
      if (result.changes === 0) return sendJson(res, 404, { error: 'Tenant not found.' });
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  if (segments[1] !== 'members') return sendJson(res, 404, { error: 'Not found.' });

  if (segments.length === 2) {
    if (method === 'GET') {
      if (!getTenant.get(tenantId)) return sendJson(res, 404, { error: 'Tenant not found.' });
      return sendJson(res, 200, listMembers.all(tenantId));
    }
    if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!getTenant.get(tenantId)) return sendJson(res, 404, { error: 'Tenant not found.' });
    const body = await readJson(req);
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const role = String(body.role ?? 'member').trim().toLowerCase();
    if (!name) return sendJson(res, 400, { error: 'Member name is required.' });
    if (!EMAIL_RE.test(email)) return sendJson(res, 400, { error: 'Enter a valid email address.' });
    if (!ROLES.has(role)) return sendJson(res, 400, { error: 'Unknown role.' });
    try {
      const info = insertMember.run(tenantId, name, email, role);
      const row = db
        .prepare('SELECT id, tenant_id, name, email, role, created_at FROM members WHERE id = ?')
        .get(info.lastInsertRowid);
      return sendJson(res, 201, row);
    } catch (err) {
      if (String(err.message).includes('UNIQUE')) {
        return sendJson(res, 409, { error: 'That email is already a member of this tenant.' });
      }
      throw err;
    }
  }

  if (segments.length === 3) {
    if (method !== 'DELETE') return sendJson(res, 405, { error: 'Method not allowed' });
    const memberId = parseId(segments[2]);
    if (memberId == null) return sendJson(res, 400, { error: 'Invalid member id.' });
    const result = deleteMemberStmt.run(tenantId, memberId);
    if (result.changes === 0) return sendJson(res, 404, { error: 'Member not found.' });
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'Not found.' });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

function serveStatic(req, res, urlPath) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method not allowed');
  }
  let relative = decodeURIComponent(urlPath).replace(/^\/+/, '');
  if (relative === '' || relative.endsWith('/')) relative += 'index.html';
  let filePath = path.resolve(distDir, relative);
  if (!filePath.startsWith(distDir + path.sep) && filePath !== distDir) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const indexFile = path.join(distDir, 'index.html');
    if (!fs.existsSync(indexFile)) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Frontend is not built yet. Run "npm run build" first.');
    }
    filePath = indexFile;
  }
  const ext = path.extname(filePath).toLowerCase();
  const data = fs.readFileSync(filePath);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': data.length,
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;

  try {
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      const rest = pathname === '/api' ? '' : pathname.slice('/api/'.length);
      const segments = rest
        .split('/')
        .filter(Boolean)
        .map((part) => decodeURIComponent(part));
      await handleApi(req, res, segments);
      return;
    }
    serveStatic(req, res, pathname);
  } catch (err) {
    const status = err.message === 'Invalid JSON body' ? 400 : 500;
    if (!res.headersSent) sendJson(res, status, { error: err.message || 'Server error' });
    else res.end();
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`X ACT LE server running at http://localhost:${port}`);
});

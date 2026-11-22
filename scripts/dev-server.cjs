#!/usr/bin/env node
// Local dev server: serves static files and runs /api/* handlers. No dependencies.
// Usage: npm run dev  ->  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 1024 * 1024;
// Static files are served only from these folders, plus top-level pages and feeds. Everything else
// (.env, .git, node_modules, api, scripts, package.json, ...) is never served.
const PUBLIC_DIRS = new Set(['assets', 'css', 'js', 'reviews', 'data']);
const PUBLIC_ROOT_EXT = new Set(['.html', '.xml', '.txt']);
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

if (typeof process.loadEnvFile !== 'function') {
  console.error('Node 20.12 or newer is required for npm run dev (process.loadEnvFile).');
  process.exit(1);
}
try {
  process.loadEnvFile(path.join(ROOT, '.env'));
  console.warn('Loaded .env. API routes use the credentials in it, so contact and newsletter calls send real email. Use a test mailbox and database.');
} catch {
  console.warn('No .env file loaded. API routes that need credentials will fail.');
}
process.env.BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2',
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) { reject(new Error('Body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const name = url.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/i.test(name) || name.startsWith('_lib')) {
    return sendJson(res, 404, { error: 'Not found' });
  }
  const file = path.join(ROOT, 'api', `${name}.js`);
  if (!fs.existsSync(file)) return sendJson(res, 404, { error: 'Not found' });

  try {
    const raw = await readBody(req);
    const type = req.headers['content-type'] || '';
    if (type.includes('application/json')) req.body = raw ? JSON.parse(raw) : {};
    else if (type.includes('application/x-www-form-urlencoded')) req.body = Object.fromEntries(new URLSearchParams(raw));
    else req.body = raw;
  } catch {
    return sendJson(res, 400, { error: 'Invalid request body' });
  }
  req.query = Object.fromEntries(url.searchParams);

  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
    return res;
  };
  res.send = (data) => res.end(data);
  res.redirect = (a, b) => {
    const [code, location] = typeof a === 'number' ? [a, b] : [307, a];
    res.statusCode = code;
    res.setHeader('Location', location);
    res.end();
  };

  try {
    // Fresh import each time so edits to handlers apply without a restart.
    const mod = await import(`${pathToFileURL(file).href}?t=${Date.now()}`);
    await mod.default(req, res);
  } catch (err) {
    console.error(`API error in /api/${name}:`, err);
    if (!res.headersSent) sendJson(res, 500, { error: 'Internal server error' });
  }
}

function sendJson(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function isPublic(file) {
  // Decide on the fully resolved path, so encoded separators and ".." can't bypass the check.
  const rel = path.relative(ROOT, file);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;
  const parts = rel.split(path.sep);
  if (parts.some((p) => p.startsWith('.'))) return false;
  if (parts.length === 1) return PUBLIC_ROOT_EXT.has(path.extname(rel).toLowerCase());
  return PUBLIC_DIRS.has(parts[0]);
}

function resolveStatic(pathname) {
  const clean = decodeURIComponent(pathname);
  if (clean.includes('\0')) return null;
  const base = path.resolve(ROOT, '.' + path.posix.sep + clean);
  const candidates = clean.endsWith('/') ? [path.join(base, 'index.html')] : [base, `${base}.html`, path.join(base, 'index.html')];
  return candidates.find((c) => isPublic(c) && fs.existsSync(c) && fs.statSync(c).isFile()) || null;
}

const server = http.createServer(async (req, res) => {
  // Reject unexpected Host headers (DNS rebinding) and malformed request targets.
  if (!ALLOWED_HOSTS.has(String(req.headers.host || '').toLowerCase())) {
    return sendJson(res, 403, { error: 'Forbidden host' });
  }
  let url;
  try { url = new URL(req.url, `http://localhost:${PORT}`); } catch { return sendJson(res, 400, { error: 'Bad request' }); }
  if (req.url.startsWith('//')) return sendJson(res, 400, { error: 'Bad request' });

  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);

  let file;
  try { file = resolveStatic(url.pathname); } catch { file = null; }
  if (!file) {
    const notFound = path.join(ROOT, '404.html');
    res.statusCode = 404;
    res.setHeader('Content-Type', MIME['.html']);
    return res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not found');
  }
  res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  const stream = fs.createReadStream(file);
  stream.on('error', (err) => { console.error('Static file error:', err.message); if (!res.headersSent) res.statusCode = 500; res.end(); });
  stream.pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.warn(`Dev server running at http://localhost:${PORT}`);
});

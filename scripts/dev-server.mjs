import { createReadStream, readFileSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIRECTORY = path.resolve(SCRIPT_DIRECTORY, '..', 'public');
const PREVIEW_DIRECTORY = process.argv.includes('--built') ? path.resolve(SCRIPT_DIRECTORY, '..', 'dist') : PUBLIC_DIRECTORY;
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.gif', 'image/gif'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
  ['.webp', 'image/webp']
]);

function readHeaderRules(publicDirectory) {
  const rules = [];
  for (const line of readFileSync(path.join(publicDirectory, '_headers'), 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (!/^\s/.test(line)) rules.push({ pattern: line.trim(), headers: {} });
    else {
      const separator = line.indexOf(':');
      if (separator < 0 || !rules.length) throw new Error('Invalid static header configuration.');
      rules.at(-1).headers[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
    }
  }
  return rules;
}

function headersFor(pathname, rules) {
  const headers = { 'Cache-Control': 'no-cache' };
  for (const rule of rules) {
    const matches = process.platform === 'win32'
      ? rule.pattern.toLowerCase() === pathname.toLowerCase()
      : rule.pattern === pathname;
    if (rule.pattern === '/*' || matches) Object.assign(headers, rule.headers);
  }
  return headers;
}

function isInsideDirectory(root, filePath) {
  const relative = path.relative(root, filePath);
  return relative === '' || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`));
}

function isBlockedPath(pathname) {
  return pathname.includes(':') || pathname.split(/[\\/]/).some((segment) => segment.startsWith('.') || ['_headers', '_redirects'].includes(segment.toLowerCase()));
}

async function resolvePublicFile(pathname, publicDirectory) {
  if (isBlockedPath(pathname)) return null;
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  let filePath = path.resolve(publicDirectory, `.${requestedPath}`);
  if (!isInsideDirectory(publicDirectory, filePath)) return null;

  try {
    const root = await realpath(publicDirectory);
    filePath = await realpath(filePath);
    if (!isInsideDirectory(root, filePath) || isBlockedPath(path.relative(root, filePath))) return null;
    const fileStats = await stat(filePath);
    if (fileStats.isDirectory()) {
      filePath = await realpath(path.join(filePath, 'index.html'));
      if (!isInsideDirectory(root, filePath) || isBlockedPath(path.relative(root, filePath))) return null;
      if (!(await stat(filePath)).isFile()) return null;
    } else if (!fileStats.isFile()) return null;
    return filePath;
  } catch {
    return null;
  }
}

function sendText(response, requestMethod, statusCode, body, headers) {
  response.writeHead(statusCode, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(requestMethod === 'HEAD' ? undefined : body);
}

function streamFile(response, requestMethod, filePath, headers, statusCode = 200) {
  const fileHeaders = { ...headers, 'Content-Type': MIME_TYPES.get(path.extname(filePath).toLowerCase()) || 'application/octet-stream' };
  if (requestMethod === 'HEAD') {
    response.writeHead(statusCode, fileHeaders);
    response.end();
    return;
  }
  const stream = createReadStream(filePath);
  stream.once('open', () => {
    response.writeHead(statusCode, fileHeaders);
    stream.pipe(response);
  });
  stream.once('error', (error) => {
    if (response.headersSent) response.destroy();
    else sendText(response, requestMethod, error.code === 'ENOENT' ? 404 : 500, 'Unable to load this page.', headers);
  });
  response.once('close', () => stream.destroy());
}

export function createPreviewServer({ publicDirectory = PREVIEW_DIRECTORY } = {}) {
  const headerRules = readHeaderRules(publicDirectory);
  const redirects = new Map();
  try {
    for (const line of readFileSync(path.join(publicDirectory, '_redirects'), 'utf8').split(/\r?\n/)) {
      if (!line.trim() || line.trimStart().startsWith('#')) continue;
      const [from, to, status] = line.trim().split(/\s+/);
      if (!from.startsWith('/') || !to.startsWith('/') || to.startsWith('//') || ![301, 302, 303, 307, 308].includes(Number(status))) throw new Error('Invalid local redirect configuration.');
      redirects.set(from, { to, status: Number(status) });
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return createServer(async (request, response) => {
    let headers = headersFor('/', headerRules);
    try {
      if (!['GET', 'HEAD'].includes(request.method || '')) {
        sendText(response, request.method, 405, 'Method Not Allowed', { ...headers, Allow: 'GET, HEAD' });
        return;
      }

      let pathname;
      try {
        pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
        if (pathname.includes('\0')) throw new Error('Invalid path');
      } catch {
        sendText(response, request.method, 400, 'Bad Request', headers);
        return;
      }
      headers = headersFor(pathname, headerRules);

      const redirect = redirects.get(pathname);
      if (redirect) {
        response.writeHead(redirect.status, { ...headers, Location: redirect.to + new URL(request.url, 'http://localhost').search });
        response.end();
        return;
      }

      const filePath = await resolvePublicFile(pathname, path.resolve(publicDirectory));
      if (filePath) {
        streamFile(response, request.method, filePath, headers);
        return;
      }

      const notFound = await resolvePublicFile('/404.html', path.resolve(publicDirectory));
      if (notFound) streamFile(response, request.method, notFound, headers, 404);
      else sendText(response, request.method, 404, 'Not Found', headers);
    } catch {
      sendText(response, request.method, 500, 'Unable to load this page.', headers);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = createPreviewServer();
  server.listen(PORT, HOST, () => {
    console.log(`O Refúgio preview: http://${HOST}:${PORT}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close(() => process.exit(0)));
  }
}

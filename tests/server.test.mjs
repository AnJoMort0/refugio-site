import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, symlink, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPreviewServer } from '../scripts/dev-server.mjs';

const testDirectory = fileURLToPath(new URL('../temp/audit/', import.meta.url));
let server, base, fixture;
before(async () => {
  await mkdir(testDirectory, { recursive: true });
  fixture = await mkdtemp(path.join(testDirectory, 'server-fixture-'));
  await mkdir(path.join(fixture, 'public'));
  await mkdir(path.join(fixture, 'outside'));
  await mkdir(path.join(fixture, 'public/.private'));
  await writeFile(path.join(fixture, 'public/.private/secret.txt'), 'PRIVATE FIXTURE MUST NOT BE SERVED');
  await writeFile(path.join(fixture, 'outside/secret.txt'), 'MUST NOT BE SERVED');
  await writeFile(path.join(fixture, 'public/index.html'), '<h1>Fixture</h1>');
  await writeFile(path.join(fixture, 'public/404.html'), '<h1>Missing</h1>');
  await writeFile(path.join(fixture, 'public/_headers'), await readFile(new URL('../public/_headers', import.meta.url), 'utf8'));
  await writeFile(path.join(fixture, 'public/_redirects'), '/ /index.html 302\n');
  for (const name of ['qr.html', 'reserva-enviada.html', 'obrigado.html']) {
    await writeFile(path.join(fixture, 'public', name), `<h1>Private fixture: ${name}</h1>`);
  }
  await symlink(path.join(fixture, 'outside'), path.join(fixture, 'public/escape'), process.platform === 'win32' ? 'junction' : 'dir');
  await symlink(path.join(fixture, 'public/.private'), path.join(fixture, 'public/private-alias'), process.platform === 'win32' ? 'junction' : 'dir');
  server = createPreviewServer({ publicDirectory: path.join(fixture, 'public') });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (fixture && path.resolve(fixture).startsWith(path.resolve(testDirectory) + path.sep)) await rm(fixture, { recursive: true, force: true });
});

test('preview serves headers, honors HEAD, and rejects writes without echoing input', async () => {
  const redirect = await fetch(base + '/?lang=en', { redirect: 'manual' });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get('location'), '/index.html?lang=en');
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.match(response.headers.get('content-security-policy'), /object-src 'none'/);
  assert.equal((await fetch(base, { method: 'HEAD' })).status, 200);
  assert.equal(await (await fetch(base, { method: 'HEAD' })).text(), '');
  const write = await fetch(base, { method: 'POST', body: 'private-message' });
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('allow'), 'GET, HEAD');
  assert.ok(!(await write.text()).includes('private-message'));
});

test('unknown paths, dotfiles, encoded traversal and escaping symlinks cannot disclose files', async () => {
  for (const requestPath of ['/missing', '/.git/config', '/_headers', '/_HeAdErS', '/_redirects', '/index.html:secret', '/%2e%2e%5coutside%5csecret.txt', '/escape/secret.txt', '/private-alias/secret.txt']) {
    const response = await fetch(base + requestPath);
    assert.equal(response.status, 404, requestPath);
    assert.equal(await response.text(), '<h1>Missing</h1>', requestPath);
  }
  assert.equal((await fetch(base + '/%00')).status, 400);
  assert.equal((await fetch(base + '/%ZZ')).status, 400);
});

test('private confirmation and guest responses are never cacheable', async () => {
  for (const requestPath of ['/qr.html', '/reserva-enviada.html', '/obrigado.html']) {
    const response = await fetch(base + requestPath);
    assert.equal(response.status, 200, requestPath);
    assert.equal(await response.text(), `<h1>Private fixture: ${requestPath.slice(1)}</h1>`);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    if (process.platform === 'win32') {
      const alias = await fetch(base + requestPath.toUpperCase());
      assert.equal(alias.status, 200);
      assert.equal(alias.headers.get('cache-control'), 'no-store', 'Windows filename casing must not bypass private-page policy');
    }
  }
});

test('each preview reads the header configuration from its own asset directory', async () => {
  const directory = path.join(fixture, 'alternate-public');
  await mkdir(directory);
  await writeFile(path.join(directory, 'index.html'), '<h1>Alternate fixture</h1>');
  await writeFile(path.join(directory, '_headers'), '/*\n  X-Preview-Fixture: alternate\n');
  const alternate = createPreviewServer({ publicDirectory: directory });
  try {
    await new Promise((resolve) => alternate.listen(0, '127.0.0.1', resolve));
    const response = await fetch(`http://127.0.0.1:${alternate.address().port}/`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-preview-fixture'), 'alternate');
    assert.equal((await fetch(base)).headers.get('x-preview-fixture'), null);
  } finally {
    await new Promise((resolve) => alternate.close(resolve));
  }
});

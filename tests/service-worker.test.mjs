import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../public/admin-sw.js', import.meta.url), 'utf8');
const origin = 'https://prototype.test';
const assetUrl = `${origin}/js/admin/admin-auth.js`;

function openWorker() {
  const handlers = new Map();
  const entries = new Map();
  let network = async () => new Response('Public shell asset');
  const keyFor = reference => new URL(typeof reference === 'string' ? reference : reference.url, origin).href;
  const cache = {
    async match(reference) { return entries.get(keyFor(reference))?.clone(); },
    async put(reference, response) { entries.set(keyFor(reference), response.clone()); },
    async delete(reference) { return entries.delete(keyFor(reference)); }
  };
  runInNewContext(source, {
    URL, Request, Response,
    self: {
      registration: { scope: `${origin}/` },
      location: { origin },
      addEventListener(type, handler) { handlers.set(type, handler); }
    },
    caches: { async open() { return cache; } },
    fetch: request => network(request)
  });
  return {
    setNetwork(handler) { network = handler; },
    dispatch(request) {
      let intercepted;
      handlers.get('fetch')({ request, respondWith(response) { intercepted = response; } });
      return intercepted;
    }
  };
}

for (const policy of ['private, max-age=3600', 'no-store']) {
  test(`a ${policy} response cannot be replayed from the offline shell cache`, async () => {
    const worker = openWorker();
    const request = new Request(assetUrl);
    assert.equal(await (await worker.dispatch(request)).text(), 'Public shell asset');

    worker.setNetwork(async () => { throw new TypeError('Offline'); });
    assert.equal(await (await worker.dispatch(request)).text(), 'Public shell asset');

    worker.setNetwork(async () => new Response('Synthetic private response', { headers: { 'Cache-Control': policy } }));
    assert.equal(await (await worker.dispatch(request)).text(), 'Synthetic private response');
    worker.setNetwork(async () => { throw new TypeError('Offline'); });
    const offline = await worker.dispatch(request);
    assert.equal(offline.status, 503);
    assert.equal(offline.headers.get('cache-control'), 'no-store');
    assert.ok(!(await offline.text()).includes('Synthetic private response'));
  });
}

test('authorized, modifying and non-shell requests remain outside offline interception', () => {
  const worker = openWorker();
  const requests = [
    new Request(assetUrl, { headers: { Authorization: 'Synthetic test authorization' } }),
    new Request(assetUrl, { method: 'POST', body: 'Synthetic test mutation' }),
    new Request(`${origin}/api/private`),
    new Request(`${origin}/qr.html`),
    new Request(`${origin}/reserva-enviada.html`),
    new Request('https://external.test/js/admin/admin-auth.js')
  ];
  for (const request of requests) assert.equal(worker.dispatch(request), undefined, request.url);
});

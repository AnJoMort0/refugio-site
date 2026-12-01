import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminRepository } from '../public/js/admin/admin-store.js';
import { createInitialAdminState } from '../public/js/admin/admin-seed.js';
import { getAvailableUsers, getStoredSession } from '../public/js/admin/admin-auth.js';
import { can, requirePermission } from '../public/js/admin/admin-permissions.js';
import { saveBookingReceipt, readBookingReceipt, removePersonalQuery } from '../public/js/services/prototype-storage.js';
import { loadGuestStayContext } from '../public/js/services/guest-stay-provider.js';
import { addDays, formatDateKey, getPropertyDateKey, parseDateKey } from '../public/js/utils/date.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
}
const stateKey = 'refugio-admin-prototype-state-v1';
const sessionKey = 'refugio-admin-session-v1';

test('invalid and incompatible snapshots are rejected without overwriting their original bytes', async () => {
  const storage = memoryStorage();
  globalThis.localStorage = storage;
  const repository = createAdminRepository();
  for (const original of [
    '{broken',
    JSON.stringify({ ...createInitialAdminState(), version: -1 }),
    JSON.stringify({ ...createInitialAdminState(), guests: [null] }),
    JSON.stringify({ ...createInitialAdminState(), property: [] }),
    JSON.stringify({ ...createInitialAdminState(), pricing: [] }),
    JSON.stringify({ ...createInitialAdminState(), guests: [[]] })
  ]) {
    storage.setItem(stateKey, original);
    await assert.rejects(repository.load(), /preservado/);
    assert.equal(storage.getItem(stateKey), original);
    if (original !== '{broken') {
      await assert.rejects(repository.save(JSON.parse(original)), /formato válido/);
      assert.equal(storage.getItem(stateKey), original);
    }
  }
});

test('a failed save leaves the persisted snapshot unchanged and reports failure', async () => {
  const storage = memoryStorage();
  globalThis.localStorage = storage;
  const repository = createAdminRepository();
  const state = await repository.load();
  const original = storage.getItem(stateKey);
  state.reservations[0].contact.name = 'Changed';
  storage.setItem = () => { throw new Error('Quota exceeded'); };
  await assert.rejects(repository.save(state), /guardar/);
  assert.equal(storage.getItem(stateKey), original);
});

test('malformed, expired and role-edited prototype sessions are denied', () => {
  const storage = memoryStorage();
  globalThis.localStorage = storage;
  const user = getAvailableUsers()[0];
  const valid = { user, createdAt: new Date(Date.now() - 1000).toISOString(), expiresAt: new Date(Date.now() + 60000).toISOString() };
  for (const session of [{ ...valid, expiresAt: 'invalid' }, { ...valid, createdAt: null }, { ...valid, expiresAt: new Date(0).toISOString() }, { ...valid, user: { ...user, role: 'employee' } }]) {
    storage.setItem(sessionKey, JSON.stringify(session));
    assert.equal(getStoredSession(), null);
    assert.equal(storage.getItem(sessionKey), null);
  }
  storage.setItem(sessionKey, JSON.stringify({ ...valid, user: { ...user, displayName: 'Altered' } }));
  assert.equal(getStoredSession().user.displayName, user.displayName);
});

test('employee capabilities reject financial and owner-only operations', () => {
  const employee = getAvailableUsers().find((user) => user.role === 'employee');
  const owner = getAvailableUsers().find((user) => user.role === 'owner');
  assert.doesNotThrow(() => requirePermission(owner, 'reservations:override-conflict'));
  assert.equal(can(employee, 'reservations:operations'), true);
  for (const permission of ['pricing:write', 'employees:manage', 'reports:view', 'data:export', 'reservations:override-conflict']) {
    assert.throws(() => requirePermission(employee, permission));
  }
  assert.throws(() => requirePermission(null, 'reservations:view'));
});

test('confirmation receipts expire and do not require personal URL parameters', () => {
  const storage = memoryStorage();
  saveBookingReceipt(new URLSearchParams({ contact_email: 'test@example.com', reservation_total: '280' }), storage);
  assert.equal(readBookingReceipt(storage).get('reservation_total'), '280');
  const receiptKey = 'refugio-demo-booking-receipt-v1';
  const receipt = JSON.parse(storage.getItem(receiptKey));
  storage.setItem(receiptKey, JSON.stringify({ ...receipt, createdAt: Date.now() - 31 * 60 * 1000 }));
  assert.equal([...readBookingReceipt(storage)].length, 0);
  let destination;
  removePersonalQuery({ href: 'https://review.example/contacto.html?email=test@example.com&message=private&context=requested#mensagem' }, { replaceState: (_, __, url) => { destination = url; } });
  assert.equal(destination, '/contacto.html?context=requested#mensagem');
});

test('guest stay exposes only the current guest-safe projection', async () => {
  const storage = memoryStorage();
  globalThis.localStorage = storage;
  const state = createInitialAdminState();
  const today = getPropertyDateKey();
  state.reservations = [{
    id: 'PRIVATE-ID', status: 'checked_in', guestId: state.guests[0].id,
    stay: { checkIn: today, checkOut: formatDateKey(addDays(parseDateKey(today), 2)) },
    contact: { name: 'Synthetic Guest', email: 'private@example.com' }, guests: { adults: 2, children: 0 },
    notes: { internal: 'private note' }, paymentStatus: 'paid', extras: {}
  }];
  storage.setItem(stateKey, JSON.stringify(state));
  const context = await loadGuestStayContext();
  assert.equal(context.personalised, true);
  assert.equal(context.stay.guestName, 'Synthetic Guest');
  assert.equal(context.stay.checkIn, today);
  assert.deepEqual(Object.keys(context.stay).sort(), ['adults', 'bikes', 'checkIn', 'checkInTime', 'checkOut', 'checkOutTime', 'children', 'guestName', 'preferredLanguage'].sort());
  assert.ok(!JSON.stringify(context).includes('private@example.com'));
  assert.ok(!JSON.stringify(context).includes('private note'));
});

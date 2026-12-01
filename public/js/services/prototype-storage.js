// Temporary browser persistence. Replacement contracts: docs/prototype-backends.md.
export const ADMIN_STORAGE_KEY = 'refugio-admin-prototype-state-v1';
const RECEIPT_KEY = 'refugio-demo-booking-receipt-v1';
const RECEIPT_LIFETIME_MS = 30 * 60 * 1000;

export function saveBookingReceipt(params, storage = sessionStorage) {
  storage.setItem(RECEIPT_KEY, JSON.stringify({
    createdAt: Date.now(),
    entries: [...params.entries()]
  }));
}

export function readBookingReceipt(storage = sessionStorage) {
  try {
    const receipt = JSON.parse(storage.getItem(RECEIPT_KEY) || 'null');
    const age = Date.now() - receipt?.createdAt;
    if (!Number.isFinite(age) || age < 0 || age > RECEIPT_LIFETIME_MS || !Array.isArray(receipt?.entries)) {
      storage.removeItem(RECEIPT_KEY);
      return new URLSearchParams();
    }
    return new URLSearchParams(receipt.entries);
  } catch {
    return new URLSearchParams();
  }
}

export function clearBookingReceipt(storage = sessionStorage) {
  storage.removeItem(RECEIPT_KEY);
}

export function removePersonalQuery(location = window.location, history = window.history) {
  const url = new URL(location.href);
  const allowed = new Set(['lang', 'context', 'topic', 'contact_language']);
  for (const key of [...url.searchParams.keys()]) {
    if (!allowed.has(key)) url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.replaceState(null, '', url.pathname + url.search + url.hash);
}
